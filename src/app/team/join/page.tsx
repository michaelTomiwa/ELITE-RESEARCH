"use client";
import { useState } from "react";
import { SERVICE_LABEL, TIER_LABEL } from "@/lib/format";
import { FIELDS } from "@/lib/triageFields";

export default function Join() {
  const [f, setF] = useState({ realName: "", tier: "DOCTOR", headline: "", bio: "", fields: [] as string[], services: [] as string[], yearsExp: 5, publications: 0 });
  const [done, setDone] = useState("");
  const [err, setErr] = useState("");
  const toggle = (k: "fields" | "services", v: string) => setF((s) => ({ ...s, [k]: s[k].includes(v) ? s[k].filter((x) => x !== v) : [...s[k], v] }));
  async function submit() {
    setErr("");
    const r = await fetch("/api/experts/apply", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(f) });
    if (r.status === 401) { window.location.href = "/login?next=/team/join"; return; }
    const d = await r.json();
    if (r.ok) setDone("Application received. Elite will review your credentials and contact you within 48 hours."); else setErr(d.error ?? "Please complete every field.");
  }
  if (done) return <div className="container-x py-24 text-center"><p className="serif text-2xl">{done}</p></div>;
  return (
    <div className="container-x max-w-2xl py-14">
      <p className="eyebrow">Work with Elite</p>
      <h1 className="mt-2 text-4xl font-semibold">Join the Elite Research Team</h1>
      <p className="mt-3 text-ink-700">We recruit professors, doctorate holders, masters-level researchers and analysts. Approved members work under an Elite codename. Your name is never shown to clients.</p>
      <div className="card mt-8 space-y-4 p-6">
        <input className="input" placeholder="Full name (private, only Elite sees this)" value={f.realName} onChange={(e) => setF({ ...f, realName: e.target.value })} />
        <select className="input" value={f.tier} onChange={(e) => setF({ ...f, tier: e.target.value })}>{Object.entries(TIER_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <input className="input" placeholder="Your speciality, e.g. Quantitative methods in public health" value={f.headline} onChange={(e) => setF({ ...f, headline: e.target.value })} />
        <textarea className="input min-h-32" placeholder="Experience: degrees, supervision record, tools (SPSS, R, Stata…), strengths" value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} />
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm">Years of experience<input type="number" className="input mt-1" value={f.yearsExp} onChange={(e) => setF({ ...f, yearsExp: +e.target.value })} /></label>
          <label className="text-sm">Publications<input type="number" className="input mt-1" value={f.publications} onChange={(e) => setF({ ...f, publications: +e.target.value })} /></label>
        </div>
        <p className="text-sm font-semibold">Fields</p>
        <div className="flex flex-wrap gap-2">{FIELDS.map((x) => <button key={x} type="button" onClick={() => toggle("fields", x)} className={f.fields.includes(x) ? "btn-ink !py-1.5 !text-xs" : "btn-ghost !py-1.5 !text-xs"}>{x}</button>)}</div>
        <p className="text-sm font-semibold">What you can handle</p>
        <div className="flex flex-wrap gap-2">{Object.entries(SERVICE_LABEL).map(([k, v]) => <button key={k} type="button" onClick={() => toggle("services", k)} className={f.services.includes(k) ? "btn-ink !py-1.5 !text-xs" : "btn-ghost !py-1.5 !text-xs"}>{v}</button>)}</div>
        {err && <p className="text-sm text-ember-600">{err}</p>}
        <button onClick={submit} className="btn-gold w-full !py-3">Send application</button>
      </div>
    </div>
  );
}
