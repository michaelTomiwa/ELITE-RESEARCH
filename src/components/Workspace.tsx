"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { naira, SERVICE_LABEL, STATUS_LABEL } from "@/lib/format";
import { directUpload } from "@/lib/upload";

export interface WsData {
  request: { id: string; ref: string; title: string; brief: string; service: string; field: string; level: string; status: string; urgency: string; deadline: string; quoteNgn: number };
  viewerRole: "client" | "expert" | "admin";
  milestones: { id: string; order: number; title: string; amountNgn: number; status: string }[];
  events: { id: string; kind: string; note: string | null; createdAt: string }[];
  files: { id: string; name: string; kind: string; sizeBytes: number }[];
  expert: { title: string; displayName: string; tier: string } | null;
}
interface Msg { id: string; body: string; isBot: boolean; senderId: string | null; senderName?: string | null; senderRole?: string | null; createdAt: string }

const MS_STYLE: Record<string, string> = {
  PENDING: "bg-parchment-200 text-ink-700", FUNDED: "bg-gold-100 text-gold-600", SUBMITTED: "bg-ink-900 text-gold-400",
  RELEASED: "bg-emerald-100 text-emerald-600", REFUNDED: "bg-ember-100 text-ember-600",
};

function Countdown({ to }: { to: string }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const ms = Math.max(0, new Date(to).getTime() - now);
  const d = Math.floor(ms / 864e5), h = Math.floor((ms % 864e5) / 36e5), m = Math.floor((ms % 36e5) / 6e4), s = Math.floor((ms % 6e4) / 1e3);
  return <span className="font-mono tabular-nums">{d > 0 && `${d}d `}{String(h).padStart(2, "0")}:{String(m).padStart(2, "0")}:{String(s).padStart(2, "0")}</span>;
}

export default function Workspace({ id, initial, demoMessages, meId }: { id: string; initial?: WsData; demoMessages?: Msg[]; meId?: string }) {
  const demo = !!initial;
  const [data, setData] = useState<WsData | null>(initial ?? null);
  const [msgs, setMsgs] = useState<Msg[]>(demoMessages ?? []);
  const [text, setText] = useState("");
  const [uploading, setUploading] = useState("");
  const last = useRef<string | null>(null);
  const bottom = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    if (demo) return;
    const r = await fetch(`/api/requests/${id}`); if (r.ok) setData(await r.json());
  }, [id, demo]);
  const poll = useCallback(async () => {
    if (demo) return;
    const r = await fetch(`/api/requests/${id}/messages${last.current ? `?after=${encodeURIComponent(last.current)}` : ""}`);
    if (!r.ok) return;
    const rows: Msg[] = await r.json();
    if (rows.length) { last.current = rows[rows.length - 1].createdAt; setMsgs((m) => [...m, ...rows.filter((x) => !m.some((y) => y.id === x.id))]); }
  }, [id, demo]);
  useEffect(() => { load(); poll(); const t = setInterval(poll, 3000); const u = setInterval(load, 15000); return () => { clearInterval(t); clearInterval(u); }; }, [load, poll]);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { const b = box.current; if (b) b.scrollTop = b.scrollHeight; }, [msgs.length]);

  async function send() {
    if (!text.trim()) return;
    const body = text; setText("");
    if (demo) { setMsgs((m) => [...m, { id: String(Date.now()), body, isBot: false, senderId: meId ?? "me", createdAt: new Date().toISOString() }]); return; }
    await fetch(`/api/requests/${id}/messages`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ body }) });
    poll();
  }
  async function act(mid: string, action: string) {
    if (demo) return alert("Demo mode: connect the database to enable payments.");
    const note = action === "revise" ? prompt("What should be changed?") ?? "" : undefined;
    const r = await fetch(`/api/milestones/${mid}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ action, note }) });
    const d = await r.json();
    if (d.url) window.location.href = d.url; else if (!r.ok) alert(d.error); else load();
  }
  async function upload(f: File) {
    if (demo) return;
    setUploading(f.name);
    try {
      const key = await directUpload(f, { purpose: "request", requestId: id });
      const r = await fetch("/api/files", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ key, name: f.name, mime: f.type || "application/octet-stream", requestId: id, kind: data?.viewerRole === "expert" ? "delivery" : "upload" }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "Upload failed");
      await fetch(`/api/requests/${id}/messages`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ body: `📎 Shared a file: ${d.name}`, fileId: d.id }) });
      load(); poll();
    } catch (e: any) { alert(e.message); } finally { setUploading(""); }
  }

  if (!data) return <p className="py-20 text-center text-ink-500">Loading workspace…</p>;
  const r = data.request;
  const role = data.viewerRole;
  const paid = data.milestones.filter((m) => m.status === "RELEASED").reduce((a, m) => a + m.amountNgn, 0);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      {/* Chat */}
      <section className="card flex h-[calc(100vh-10rem)] min-h-[560px] flex-col overflow-hidden">
        <header className="flex items-center justify-between gap-3 border-b border-ink-900/[0.07] px-5 py-4">
          <div className="min-w-0">
            <p className="font-mono text-xs text-gold-600">{r.ref} · {SERVICE_LABEL[r.service]}</p>
            <h1 className="serif truncate text-lg font-semibold">{r.title}</h1>
          </div>
          <span className="chip shrink-0 bg-ink-900 text-parchment-50">{STATUS_LABEL[r.status]}</span>
        </header>
        <div ref={box} className="flex-1 space-y-3 overflow-y-auto bg-parchment-50 p-5">
          {msgs.map((m) => {
            const mine = m.senderId === meId;
            if (m.isBot) return <p key={m.id} className="mx-auto max-w-md rounded-xl border border-gold-500/30 bg-gold-100/60 px-4 py-2.5 text-center text-xs text-ink-700">✦ {m.body}</p>;
            return (
              <div key={m.id} className={`flex ${mine ? "justify-end" : ""}`}>
                <div className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm ${mine ? "rounded-tr-sm bg-ink-900 text-parchment-50" : "rounded-tl-sm bg-white shadow-card"}`}>
                  {!mine && <p className="mb-0.5 text-[11px] font-semibold text-gold-600">{m.senderName ?? (m.senderRole === "EXPERT" ? "Elite Team" : "Client")}</p>}
                  <p className="whitespace-pre-wrap">{m.body}</p>
                  <p className={`mt-1 text-[10px] ${mine ? "text-ink-300" : "text-ink-500"}`}>{new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
                </div>
              </div>
            );
          })}
          <div ref={bottom} />
        </div>
        <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex items-center gap-2 border-t border-ink-900/[0.07] bg-white p-3">
          <label className="btn-ghost !h-11 !w-11 !p-0 cursor-pointer" title="Attach file">📎<input type="file" hidden disabled={!!uploading} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) upload(f); }} /></label>
          <input value={text} onChange={(e) => setText(e.target.value)} className="input !rounded-full" placeholder={uploading ? `Uploading ${uploading}…` : "Write a message… (phone numbers and emails are hidden automatically)"} />
          <button className="btn-gold !rounded-full">Send</button>
        </form>
      </section>

      {/* Side panel */}
      <aside className="space-y-5">
        <div className="card overflow-hidden">
          <div className="ink-grain p-5 text-parchment-50">
            <p className="text-xs text-ink-300">Time to deadline</p>
            <p className="serif mt-1 text-3xl"><Countdown to={r.deadline} /></p>
            <p className="mt-2 text-xs text-ink-300">{r.urgency.toLowerCase()} lane · {r.level} · {r.field}</p>
          </div>
          <p className="px-5 py-3 text-sm">{data.expert ? <>Elite Team: <b>{data.expert.title} {data.expert.displayName}</b></> : <span className="text-ink-500">Elite is assigning your team desk…</span>}</p>
        </div>

        <div className="card p-5">
          <div className="flex items-baseline justify-between"><p className="eyebrow">Escrow milestones</p><p className="font-mono text-sm">{naira(paid)} / {naira(r.quoteNgn)}</p></div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-parchment-200"><div className="h-full bg-gold-500 transition-all" style={{ width: `${(paid / r.quoteNgn) * 100}%` }} /></div>
          <ol className="mt-4 space-y-3">
            {data.milestones.map((m) => (
              <li key={m.id} className="rounded-xl border border-ink-900/[0.07] p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium">{m.order}. {m.title}</p>
                  <span className={`chip shrink-0 ${MS_STYLE[m.status]}`}>{m.status.toLowerCase()}</span>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="font-mono text-sm">{naira(m.amountNgn)}</span>
                  {role === "client" && m.status === "PENDING" && <button onClick={() => act(m.id, "pay")} className="btn-gold !px-3 !py-1.5 !text-xs">Fund via Paystack</button>}
                  {role === "client" && m.status === "SUBMITTED" && (
                    <span className="flex gap-1.5"><button onClick={() => act(m.id, "revise")} className="btn-ghost !px-3 !py-1.5 !text-xs">Changes</button><button onClick={() => act(m.id, "release")} className="btn-ink !px-3 !py-1.5 !text-xs">Approve</button></span>
                  )}
                  {role === "expert" && m.status === "FUNDED" && <button onClick={() => act(m.id, "submit")} className="btn-ink !px-3 !py-1.5 !text-xs">Mark delivered</button>}
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="card p-5">
          <p className="eyebrow">Files</p>
          {data.files.length ? <ul className="mt-3 space-y-2 text-sm">{data.files.map((f) => (
            <li key={f.id}><a href={`/api/files/${f.id}`} className="flex justify-between hover:text-gold-600"><span className="truncate">{f.kind === "delivery" ? "📘" : "📄"} {f.name}</span><span className="text-ink-500">{Math.ceil(f.sizeBytes / 1024)} KB</span></a></li>
          ))}</ul> : <p className="mt-2 text-sm text-ink-500">No files yet. Use 📎 in the chat to share one (up to 50 MB).</p>}
        </div>

        <div className="card p-5">
          <p className="eyebrow">Timeline</p>
          <ol className="mt-3 space-y-3 border-l border-gold-500/40 pl-4">
            {data.events.map((e) => (
              <li key={e.id} className="relative text-sm"><span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-gold-500" />
                <p className="font-medium capitalize">{e.kind.replace(/_/g, " ").toLowerCase()}</p>
                <p className="text-xs text-ink-500">{new Date(e.createdAt).toLocaleString()}</p></li>
            ))}
          </ol>
        </div>
      </aside>
    </div>
  );
}
