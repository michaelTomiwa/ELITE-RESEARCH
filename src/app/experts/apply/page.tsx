"use client";
import { useState } from "react";
import { SERVICE_LABEL, TIER_LABEL } from "@/lib/format";
import { FIELDS } from "@/lib/triageFields";

export default function Apply() {
  const [f, setF] = useState({ title: "Dr.", displayName: "", tier: "DOCTOR", headline: "", bio: "", fields: [] as string[], services: [] as string[], yearsExp: 5, publications: 0 });
  const [done, setDone] = useState("");
  const toggle = (k: "fields" | "services", v: string) => setF((s) => ({ ...s, [k]: s[k].includes(v) ? s[k].filter((x) => x !== v) : [...s[k], v] }));
  async function submit() {
    const r = await fetch("/api/experts/apply", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(f) });
    if (r.status === 401) { window.location.href = "/login?next=/experts/apply"; return; }
    const d = await r.json(); setDone(r.ok ? "Application received. Elite will verify your credentials and contact you within 48 hours." : d.error);
  }
  if (done) return <div className="container-x py-24 text-center"><p className="serif text-2xl">{done}</p></div>;
  return (
    <div className="container-x max-w-2xl py-14">
      <p className="eyebrow">Join the board</p>
      <h1 className="mt-2 text-4xl font-semibold">Apply as an Elite expert</h1>
      <div className="card mt-8 space-y-4 p-6">
        <div className="grid grid-cols-[110px_1fr] gap-3">
          <select className="input" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })}>{["Prof.", "Dr.", "M.Sc.", "M.A.", "B.Sc."].map((t) => <option key={t}>{t}</option>)}</select>
          <input className="input" placeholder="Full name" value={f.displayName} onChange={(e) => setF({ ...f, displayName: e.target.value })} />
        </div>
        <select className="input" value={f.tier} onChange={(e) => setF({ ...f, tier: e.target.value })}>{Object.entries(TIER_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <input className="input" placeholder="Headline, e.g. PhD Public Health · quantitative methods" value={f.headline} onChange={(e) => setF({ ...f, headline: e.target.value })} />
        <textarea className="input min-h-32" placeholder="Your bio: experience, supervision record, strengths" value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} />
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm">Years of experience<input type="number" className="input mt-1" value={f.yearsExp} onChange={(e) => setF({ ...f, yearsExp: +e.target.value })} /></label>
          <label className="text-sm">Publications<input type="number" className="input mt-1" value={f.publications} onChange={(e) => setF({ ...f, publications: +e.target.value })} /></label>
        </div>
        <p className="text-sm font-semibold">Fields</p>
        <div className="flex flex-wrap gap-2">{FIELDS.map((x) => <button key={x} type="button" onClick={() => toggle("fields", x)} className={f.fields.includes(x) ? "btn-ink !py-1.5 !text-xs" : "btn-ghost !py-1.5 !text-xs"}>{x}</button>)}</div>
        <p className="text-sm font-semibold">Services</p>
        <div className="flex flex-wrap gap-2">{Object.entries(SERVICE_LABEL).map(([k, v]) => <button key={k} type="button" onClick={() => toggle("services", k)} className={f.services.includes(k) ? "btn-ink !py-1.5 !text-xs" : "btn-ghost !py-1.5 !text-xs"}>{v}</button>)}</div>
        <button onClick={submit} className="btn-gold w-full !py-3">Submit for verification</button>
      </div>
    </div>
  );
}
