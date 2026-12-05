"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";

export default function LoginForm({ google }: { google: boolean }) {
  const sp = useSearchParams();
  const next = sp.get("next") ?? "/dashboard";
  const [mode, setMode] = useState<"phone" | "email">("phone");
  const [target, setTarget] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const ref = sp.get("ref") ?? (typeof window !== "undefined" ? localStorage.getItem("elite_ref") ?? "" : "");
  if (typeof window !== "undefined" && sp.get("ref")) localStorage.setItem("elite_ref", sp.get("ref")!);

  async function send() {
    setBusy(true); setMsg("");
    const r = await fetch("/api/auth/otp", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ target }) });
    const d = await r.json(); setBusy(false);
    if (r.ok) { setSent(true); setMsg(`We sent a 6-digit code to ${target}.`); } else setMsg(d.error);
  }
  async function verify() {
    setBusy(true);
    const r = await signIn("otp", { target, code, ref, redirect: false });
    setBusy(false);
    if (r?.ok) window.location.href = next; else setMsg("That code is wrong or has expired.");
  }

  return (
    <div className="card w-full max-w-md p-8">
      <h1 className="text-3xl font-semibold">Welcome to Elite</h1>
      <p className="mt-1 text-sm text-ink-500">No password needed. We'll send you a one-time code.</p>
      {google && (
        <>
          <button onClick={() => signIn("google", { callbackUrl: next })} className="btn-ghost mt-6 w-full !py-3">
            <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
            Continue with Google
          </button>
          <div className="my-6 flex items-center gap-3 text-xs text-ink-300"><span className="h-px flex-1 bg-ink-900/10" />or<span className="h-px flex-1 bg-ink-900/10" /></div>
        </>
      )}
      <div className="mb-4 grid grid-cols-2 rounded-full bg-parchment-200 p-1 text-sm font-semibold">
        {(["phone", "email"] as const).map((m) => (
          <button key={m} onClick={() => { setMode(m); setSent(false); setTarget(""); }} className={`rounded-full py-2 ${mode === m ? "bg-white shadow-card" : "text-ink-500"}`}>{m === "phone" ? "Phone (SMS)" : "Email"}</button>
        ))}
      </div>
      {!sent ? (
        <form onSubmit={(e) => { e.preventDefault(); send(); }} className="space-y-3">
          <input className="input" value={target} onChange={(e) => setTarget(e.target.value)} type={mode === "email" ? "email" : "tel"} placeholder={mode === "email" ? "you@school.edu.ng" : "0803 123 4567"} required />
          <button disabled={busy} className="btn-ink w-full !py-3">{busy ? "Sending…" : "Send code"}</button>
        </form>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); verify(); }} className="space-y-3">
          <input className="input text-center font-mono text-2xl tracking-[0.5em]" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" placeholder="••••••" autoFocus />
          <button disabled={busy || code.length !== 6} className="btn-gold w-full !py-3">{busy ? "Checking…" : "Verify & continue"}</button>
          <button type="button" onClick={() => setSent(false)} className="w-full text-xs text-ink-500">Use a different {mode}</button>
        </form>
      )}
      {msg && <p className="mt-4 text-center text-sm text-ink-700">{msg}</p>}
    </div>
  );
}
