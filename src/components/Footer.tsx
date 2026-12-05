import Link from "next/link";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="ink-grain mt-24 text-parchment-100">
      <div className="container-x grid gap-10 py-14 md:grid-cols-5">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-sm text-sm text-ink-300">Research support delivered by the Elite Research Team: professors, doctorate holders, masters-level researchers and analysts, all working for Elite. One institute, one standard, paid only when you approve the work.</p>
        </div>
        <div className="text-sm">
          <p className="eyebrow mb-3 !text-gold-400">Services</p>
          <ul className="space-y-2 text-ink-300">
            <li><Link href="/start">Get help with a project</Link></li><li><Link href="/rescue">Rescue Desk</Link></li>
            <li><Link href="/team">Our Team</Link></li><li><Link href="/#pricing">Pricing</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="eyebrow mb-3 !text-gold-400">Store</p>
          <ul className="space-y-2 text-ink-300">
            <li><Link href="/store">All documents</Link></li><li><Link href="/store?category=TEMPLATE">Templates</Link></li>
            <li><Link href="/store?category=GUIDE">Guides</Link></li><li><Link href="/library">My library</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="eyebrow mb-3 !text-gold-400">Talk to us</p>
          <ul className="space-y-2 text-ink-300">
            <li><a href="https://wa.me/2348073196432">WhatsApp: 0807 319 6432</a></li>
            <li>hello@eliteresearch.ng</li><li>Ibadan · Lagos · Remote</li>
            <li><Link href="/team/join">Work with Elite</Link></li>
          </ul>
        </div>
      </div>
      <div className="hairline opacity-40" />
      <p className="container-x py-5 text-xs text-ink-300">© {new Date().getFullYear()} Elite Research Institute. Research guidance, analysis, editing and reference materials. Use them in line with your institution&apos;s academic integrity policy.</p>
    </footer>
  );
}
