import Link from "next/link";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="ink-grain mt-24 text-parchment-100">
      <div className="container-x grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-sm text-sm text-ink-300">A CAC-registered research support institute. Every expert is credential-checked, rated, and paid only when you approve their work.</p>
        </div>
        <div className="text-sm">
          <p className="eyebrow mb-3 !text-gold-400">Platform</p>
          <ul className="space-y-2 text-ink-300">
            <li><Link href="/experts">Find an expert</Link></li><li><Link href="/rescue">Rescue Desk</Link></li>
            <li><Link href="/vault">Research Vault</Link></li><li><Link href="/experts/apply">Become an expert</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="eyebrow mb-3 !text-gold-400">Talk to us</p>
          <ul className="space-y-2 text-ink-300">
            <li><a href="https://wa.me/2348073196432">WhatsApp: 0807 319 6432</a></li>
            <li>hello@eliteresearch.ng</li><li>Ibadan · Lagos · Remote</li>
          </ul>
        </div>
      </div>
      <div className="hairline opacity-40" />
      <p className="container-x py-5 text-xs text-ink-300">© {new Date().getFullYear()} Elite Research Institute. Research guidance, analysis and editing — use outputs in line with your institution&apos;s academic integrity policy.</p>
    </footer>
  );
}
