"use client";
import { useState } from "react";
export default function CopyLink({ url }: { url: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button onClick={() => { navigator.clipboard.writeText(url); setOk(true); setTimeout(() => setOk(false), 1500); }} className="mt-4 w-full truncate rounded-xl border border-dashed border-gold-500 bg-gold-100/50 px-3 py-2.5 text-left font-mono text-xs">
      {ok ? "Copied ✓" : url}
    </button>
  );
}
