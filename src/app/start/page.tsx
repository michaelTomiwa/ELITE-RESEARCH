import { Suspense } from "react";
import ConciergeChat from "@/components/ConciergeChat";

export default function Start() {
  return (
    <div className="container-x grid gap-10 py-10 lg:grid-cols-[1fr_340px]">
      <Suspense><ConciergeChat /></Suspense>
      <aside className="hidden space-y-5 lg:block">
        <div className="card p-5">
          <p className="eyebrow">Your protection</p>
          <ul className="mt-3 space-y-3 text-sm text-ink-700">
            <li>🔒 <b>Escrow:</b> each stage is paid out only when you approve it.</li>
            <li>🎓 <b>In-house:</b> your project is handled by the Elite Research Team, not strangers.</li>
            <li>📲 <b>Alerts:</b> SMS and email updates at every step.</li>
            <li>🤝 <b>Private:</b> contact details stay masked in chat.</li>
          </ul>
        </div>
        <div className="card bg-ink-900 p-5 text-parchment-50">
          <p className="serif text-lg">Would you rather talk to a person?</p>
          <a href="https://wa.me/2348073196432" className="btn-gold mt-3 w-full">WhatsApp Elite</a>
        </div>
      </aside>
    </div>
  );
}
