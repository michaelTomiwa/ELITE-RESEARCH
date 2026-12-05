"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { SERVICE_LABEL, TIER_LABEL } from "@/lib/format";
import { FIELDS } from "@/lib/triageFields";

interface Member {
  id: string; title: string; codename: string; tier: string; headline: string; fields: string[]; realName: string; contact: string;
  load: string; baseRateNgn: number; responseMins: number; maxActiveJobs: number; verified: boolean; available: boolean; rating: string;
}
const isPending = (c: string) => /^P[A-Z0-9]{5}$/.test(c);

async function call(url: string, method: string, body: object) {
  const r = await fetch(url, { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error ?? "Failed");
  return d;
}

function Row({ m }: { m: Member }) {
  const router = useRouter();
  const [v, setV] = useState({ codename: isPending(m.codename) ? "" : m.codename, baseRateNgn: m.baseRateNgn, maxActiveJobs: m.maxActiveJobs, responseMins: m.responseMins, tier: m.tier });
  const patch = (body: object) => call(`/api/admin/experts/${m.id}`, "PATCH", body).then(() => router.refresh()).catch((e) => alert(e.message));
  return (
    <tr className="border-b border-ink-900/[0.05] align-top last:border-0">
      <td className="p-3">
        <div className="flex items-center gap-2">
          <select className="input !w-auto !px-2 !py-1.5" value={v.tier} onChange={(e) => { setV({ ...v, tier: e.target.value }); patch({ tier: e.target.value }); }}>
            {Object.entries(TIER_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
          <input className="input !w-14 !px-2 !py-1.5 text-center font-semibold uppercase" maxLength={2} placeholder="A" value={v.codename}
            onChange={(e) => setV({ ...v, codename: e.target.value.toUpperCase().replace(/[^A-Z]/g, "") })}
            onBlur={() => v.codename && v.codename !== m.codename && patch({ codename: v.codename })} />
        </div>
        <p className="mt-1 text-xs text-ink-500">{m.headline}</p>
      </td>
      <td className="p-3"><p className="font-medium">{m.realName || "—"}</p><p className="text-xs text-ink-500">{m.contact}</p></td>
      <td className="p-3 text-xs text-ink-700">{m.fields.join(", ")}</td>
      <td className="p-3"><input type="number" className="input !w-28 !py-1.5" value={v.baseRateNgn} onChange={(e) => setV({ ...v, baseRateNgn: +e.target.value })} onBlur={() => patch({ baseRateNgn: v.baseRateNgn })} /></td>
      <td className="p-3"><span className="text-xs text-ink-500">{m.load} jobs · max</span><input type="number" className="input mt-1 !w-16 !py-1.5" value={v.maxActiveJobs} onChange={(e) => setV({ ...v, maxActiveJobs: +e.target.value })} onBlur={() => patch({ maxActiveJobs: v.maxActiveJobs })} /></td>
      <td className="p-3 text-xs">{m.rating}</td>
      <td className="p-3">
        {m.verified ? (
          <button onClick={() => patch({ available: !m.available })} className={m.available ? "chip bg-emerald-100 text-emerald-600" : "chip bg-parchment-200 text-ink-700"}>{m.available ? "● Taking work" : "○ Paused"}</button>
        ) : (
          <button onClick={() => patch({ verified: true, available: true, ...(v.codename ? { codename: v.codename } : {}) })} className="chip bg-gold-500 text-ink-950">Approve</button>
        )}
      </td>
    </tr>
  );
}

function AddMember() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ email: "", realName: "", tier: "DOCTOR", codename: "", headline: "", bio: "", fields: [] as string[], services: [] as string[], baseRateNgn: 45000, maxActiveJobs: 5, responseMins: 30 });
  const [msg, setMsg] = useState("");
  const toggle = (k: "fields" | "services", x: string) => setF((s) => ({ ...s, [k]: s[k].includes(x) ? s[k].filter((y) => y !== x) : [...s[k], x] }));
  async function save() {
    setMsg("");
    try { await call("/api/admin/team", "POST", f); setOpen(false); router.refresh(); }
    catch (e: any) { setMsg(e.message === "Failed" ? "Check every field: codename is one or two letters, bio at least 20 characters." : e.message); }
  }
  if (!open) return <button onClick={() => setOpen(true)} className="btn-gold">+ Add team member</button>;
  return (
    <div className="card mt-4 space-y-3 p-6">
      <p className="serif text-xl font-semibold">New team member</p>
      <p className="text-sm text-ink-500">The real name and email stay private. Clients only see the tier title and codename (for example, Dr. C). The member signs in with this email to see their desk.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <input className="input" placeholder="Real full name (private)" value={f.realName} onChange={(e) => setF({ ...f, realName: e.target.value })} />
        <input className="input" placeholder="Login email (private)" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <select className="input" value={f.tier} onChange={(e) => setF({ ...f, tier: e.target.value })}>{Object.entries(TIER_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        <input className="input uppercase" maxLength={2} placeholder="Codename letter, e.g. C" value={f.codename} onChange={(e) => setF({ ...f, codename: e.target.value.toUpperCase().replace(/[^A-Z]/g, "") })} />
      </div>
      <input className="input" placeholder="Desk headline, e.g. Quantitative methods & statistics desk" value={f.headline} onChange={(e) => setF({ ...f, headline: e.target.value })} />
      <textarea className="input min-h-24" placeholder="What this desk handles (shown publicly, no personal details)" value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} />
      <div className="grid grid-cols-3 gap-3 text-sm">
        <label>Starting rate (₦)<input type="number" className="input mt-1" value={f.baseRateNgn} onChange={(e) => setF({ ...f, baseRateNgn: +e.target.value })} /></label>
        <label>Max active jobs<input type="number" className="input mt-1" value={f.maxActiveJobs} onChange={(e) => setF({ ...f, maxActiveJobs: +e.target.value })} /></label>
        <label>Target reply (min)<input type="number" className="input mt-1" value={f.responseMins} onChange={(e) => setF({ ...f, responseMins: +e.target.value })} /></label>
      </div>
      <p className="text-sm font-semibold">Fields</p>
      <div className="flex flex-wrap gap-2">{FIELDS.map((x) => <button key={x} type="button" onClick={() => toggle("fields", x)} className={f.fields.includes(x) ? "btn-ink !py-1.5 !text-xs" : "btn-ghost !py-1.5 !text-xs"}>{x}</button>)}</div>
      <p className="text-sm font-semibold">Services</p>
      <div className="flex flex-wrap gap-2">{Object.entries(SERVICE_LABEL).map(([k, l]) => <button key={k} type="button" onClick={() => toggle("services", k)} className={f.services.includes(k) ? "btn-ink !py-1.5 !text-xs" : "btn-ghost !py-1.5 !text-xs"}>{l}</button>)}</div>
      {msg && <p className="text-sm text-ember-600">{msg}</p>}
      <div className="flex gap-2"><button onClick={save} className="btn-gold">Save member</button><button onClick={() => setOpen(false)} className="btn-ghost">Cancel</button></div>
    </div>
  );
}

export default function TeamAdmin({ members }: { members: Member[] }) {
  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-2xl font-semibold">The Elite Research Team</h2><p className="text-sm text-ink-500">Only you can see real names. Clients see tier and codename only.</p></div>
        <AddMember />
      </div>
      <div className="card mt-4 overflow-x-auto">
        <table className="w-full min-w-[980px] text-sm">
          <thead><tr className="border-b text-left text-xs text-ink-500"><th className="p-3">Public codename</th><th className="p-3">Real identity (private)</th><th className="p-3">Fields</th><th className="p-3">Starting rate ₦</th><th className="p-3">Capacity</th><th className="p-3">Reviews</th><th className="p-3">Status</th></tr></thead>
          <tbody>{members.map((m) => <Row key={m.id} m={m} />)}</tbody>
        </table>
        {!members.length && <p className="p-6 text-center text-sm text-ink-500">No team members yet. Add your first desk.</p>}
      </div>
    </div>
  );
}
