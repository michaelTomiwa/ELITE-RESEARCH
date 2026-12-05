"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { Avatar } from "./TeamCard";
import { naira, SERVICE_LABEL, TIER_LABEL } from "@/lib/format";

type Msg = { from: "bot" | "me"; text: string };
type Step = "brief" | "level" | "deadline" | "tier" | "matching" | "results";
interface Match {
  score: number; reasons: string[];
  expert: { id: string; slug: string; title: string; displayName: string; tier: string; headline: string; rating: number; reviewsCount: number; responseMins: number; initials: string };
  quote: { total: number; urgency: string };
}

const DEADLINES: [string, number][] = [["Within 12 hours", 12], ["Tomorrow", 30], ["In 3 days", 72], ["In a week", 168], ["2 weeks+", 336]];
const TIER_PICK: [string, string | null][] = [["Whoever fits best", null], ["A Professor", "PROFESSOR"], ["A Doctorate holder", "DOCTOR"], ["Masters level", "MASTERS"]];

export default function ConciergeChat() {
  const sp = useSearchParams();
  const router = useRouter();
  const { status } = useSession();
  const rescue = sp.get("service") === "RESCUE";
  const [msgs, setMsgs] = useState<Msg[]>([{ from: "bot", text: rescue
    ? "I'm sorry about your work. Tell me what happened, what the project is about, and anything you still have, like old drafts, WhatsApp copies, printouts or your supervisor's comments. We can rebuild from fragments."
    : "Hello, I'm the Elite Concierge. Tell me what you're working on and where you're stuck. A sentence or two is enough." }]);
  const [step, setStep] = useState<Step>("brief");
  const [input, setInput] = useState("");
  const [job, setJob] = useState({ text: "", level: sp.get("level") ?? "", hours: Number(sp.get("hours") ?? 0), tierWanted: null as string | null });
  const [result, setResult] = useState<{ triage: { field: string; service: string }; urgency: string; shortlist: Match[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { const b = box.current; if (b) b.scrollTo({ top: b.scrollHeight, behavior: "smooth" }); }, [msgs, step, result]);

  const say = (from: Msg["from"], text: string) => setMsgs((m) => [...m, { from, text }]);
  const bot = (text: string, delay = 450) => new Promise<void>((r) => setTimeout(() => { say("bot", text); r(); }, delay));

  async function submitBrief() {
    if (input.trim().length < 10) return;
    const text = rescue ? `[LOST WORK] ${input}` : input;
    say("me", input); setInput(""); setJob((j) => ({ ...j, text }));
    await bot("Got it. What level is this for?"); setStep("level");
  }
  async function pickLevel(l: string) { say("me", l); setJob((j) => ({ ...j, level: l })); await bot("When is it due?"); setStep("deadline"); }
  async function pickDeadline(label: string, h: number) {
    say("me", label); setJob((j) => ({ ...j, hours: h }));
    await bot(h <= 24 ? "Understood. That's our emergency lane, so I'll prioritise team desks that reply within 20 minutes. What level of the Elite team would you like on it?" : "What level of the Elite team would you like on it?");
    setStep("tier");
  }
  async function pickTier(label: string, t: string | null) {
    say("me", label); const j = { ...job, tierWanted: t }; setJob(j); setStep("matching");
    await bot("Checking every Elite team desk for field, seniority, capacity and speed…", 250);
    const res = await fetch("/api/concierge", { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ text: j.text, level: j.level, tierWanted: t, deadline: new Date(Date.now() + j.hours * 36e5) }) });
    const data = await res.json();
    if (!res.ok) { await bot(data.error ?? "Something went wrong. Please try again."); setStep("brief"); return; }
    setResult(data);
    await bot(data.shortlist.length
      ? `This looks like ${SERVICE_LABEL[data.triage.service]?.toLowerCase()} in ${data.triage.field}. Here are the Elite team desks best placed to handle it, each with a fixed price:`
      : "Every suitable desk is fully booked right now. Continue anyway and Elite will assign your project by hand within the hour.", 500);
    setStep("results");
  }

  async function choose(expertId?: string) {
    if (!result) return;
    const payload = {
      title: job.text.replace("[LOST WORK] ", "").slice(0, 90), brief: job.text, service: result.triage.service, field: result.triage.field,
      level: job.level, deadline: new Date(Date.now() + job.hours * 36e5).toISOString(), tierWanted: job.tierWanted, expertId,
    };
    if (status !== "authenticated") {
      sessionStorage.setItem("elite_draft", JSON.stringify(payload));
      router.push("/login?next=/start?resume=1"); return;
    }
    await createRequest(payload);
  }
  async function createRequest(payload: unknown) {
    setBusy(true);
    const res = await fetch("/api/requests", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
    const data = await res.json(); setBusy(false);
    if (res.ok) { sessionStorage.removeItem("elite_draft"); router.push(`/dashboard/r/${data.id}`); }
    else say("bot", data.error ?? "Couldn't create the request.");
  }
  useEffect(() => {
    const d = sp.get("resume") && status === "authenticated" ? sessionStorage.getItem("elite_draft") : null;
    if (d) { say("bot", "Welcome back. I'm opening your workspace now…"); createRequest(JSON.parse(d)); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const Chips = ({ items, on }: { items: [string, any][]; on: (l: string, v: any) => void }) => (
    <div className="rise flex flex-wrap gap-2 pl-11">{items.map(([l, v]) => <button key={l} onClick={() => on(l, v)} className="btn-ghost !py-2 !text-[13px]">{l}</button>)}</div>
  );

  return (
    <div className="card flex h-[calc(100vh-11rem)] min-h-[560px] flex-col overflow-hidden">
      <div className="ink-grain flex items-center gap-3 px-5 py-4 text-parchment-50">
        <span className="serif flex h-9 w-9 items-center justify-center rounded-full bg-gold-500 font-bold text-ink-950">E</span>
        <div><p className="font-semibold leading-tight">Elite Concierge</p><p className="text-xs text-ink-300"><span className="live-dot mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-emerald-600 align-middle" />routes your project in under 2 minutes</p></div>
      </div>
      <div ref={box} className="flex-1 space-y-4 overflow-y-auto bg-parchment-50 p-5">
        {msgs.map((m, i) => m.from === "bot" ? (
          <div key={i} className="rise flex gap-3"><span className="serif mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink-900 text-sm font-bold text-gold-400">E</span>
            <p className="max-w-[85%] rounded-2xl rounded-tl-sm bg-white px-4 py-3 text-sm leading-relaxed shadow-card">{m.text}</p></div>
        ) : (
          <p key={i} className="rise ml-auto max-w-[80%] rounded-2xl rounded-tr-sm bg-ink-900 px-4 py-3 text-sm text-parchment-50">{m.text}</p>
        ))}
        {step === "level" && <Chips items={["OND", "HND", "BSc", "PGD", "MSc", "PhD"].map((l) => [l, l])} on={(l) => pickLevel(l)} />}
        {step === "deadline" && <Chips items={DEADLINES} on={pickDeadline} />}
        {step === "tier" && <Chips items={TIER_PICK} on={pickTier} />}
        {step === "matching" && <p className="pl-11 text-sm text-ink-500 animate-pulse">Matching…</p>}
        {step === "results" && result && (
          <div className="space-y-3 pl-11">
            {result.shortlist.map((m, i) => (
              <div key={m.expert.id} className={`rise card p-4 ${i === 0 ? "border-gold-500/60 ring-4 ring-gold-100" : ""}`} style={{ animationDelay: `${i * 0.08}s` }}>
                <div className="flex items-center gap-3">
                  <Avatar initials={m.expert.initials} tier={m.expert.tier} title={m.expert.title} size={44} />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{m.expert.title} {m.expert.displayName} {i === 0 && <span className="chip ml-1 bg-gold-500 text-ink-950">Best match</span>}</p>
                    <p className="text-xs text-ink-500">{TIER_LABEL[m.expert.tier]} · Elite Research Team · replies ~{m.expert.responseMins < 60 ? `${m.expert.responseMins}m` : `${Math.round(m.expert.responseMins / 60)}h`}</p>
                  </div>
                  <div className="text-right"><p className="font-mono text-lg font-semibold">{naira(m.quote.total)}</p><p className="text-[11px] text-ink-500">Match {m.score}/100</p></div>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">{m.reasons.map((r) => <span key={r} className="chip bg-emerald-100 text-emerald-600">✓ {r}</span>)}</div>
                <button disabled={busy} onClick={() => choose(m.expert.id)} className={`${i === 0 ? "btn-gold" : "btn-ghost"} mt-3 w-full`}>Continue with {m.expert.title} {m.expert.displayName}</button>
              </div>
            ))}
            {!result.shortlist.length && <button onClick={() => choose()} className="btn-gold w-full">Continue, and Elite will assign the right desk</button>}
          </div>
        )}
        <div ref={end} />
      </div>
      {step === "brief" && (
        <form onSubmit={(e) => { e.preventDefault(); submitBrief(); }} className="flex gap-2 border-t border-ink-900/[0.07] bg-white p-3">
          <input value={input} onChange={(e) => setInput(e.target.value)} className="input !rounded-full" placeholder={rescue ? "e.g. My laptop crashed and I lost Chapters 1–4…" : "e.g. I need help running SPSS for my Chapter Four on ICT and secretarial efficiency…"} />
          <button className="btn-gold !rounded-full !px-5" aria-label="Send">Send</button>
        </form>
      )}
    </div>
  );
}
