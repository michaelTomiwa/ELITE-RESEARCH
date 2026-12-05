"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import Logo from "./Logo";
import { useCart } from "./Cart";

const LINKS = [["/store", "Document Store"], ["/team", "Our Team"], ["/rescue", "Rescue Desk"], ["/#pricing", "Pricing"]] as const;

function CartIcon() {
  const { items } = useCart();
  return (
    <Link href="/cart" aria-label={`Cart, ${items.length} items`} className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink-900/15 bg-white/60 hover:border-ink-900/40">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
      {items.length > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold-500 px-1 text-[11px] font-bold text-ink-950">{items.length}</span>}
    </Link>
  );
}

export default function Navbar() {
  const { data } = useSession();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const role = (data?.user as any)?.role;
  const active = (href: string) => href !== "/#pricing" && path.startsWith(href);
  return (
    <header className="sticky top-0 z-40 border-b border-ink-900/[0.06] bg-parchment-50/85 backdrop-blur">
      <div className="container-x flex h-16 items-center justify-between gap-3">
        <Link href="/" onClick={() => setOpen(false)}><Logo /></Link>
        <nav className="hidden items-center gap-7 text-sm font-medium text-ink-700 lg:flex">
          {LINKS.map(([h, l]) => <Link key={h} href={h} className={active(h) ? "text-ink-900 underline decoration-gold-500 decoration-2 underline-offset-8" : "hover:text-ink-900"}>{l}</Link>)}
        </nav>
        <div className="flex items-center gap-2">
          <CartIcon />
          {data?.user ? (
            <>
              <Link href="/library" className="hidden text-sm font-semibold text-ink-700 hover:text-ink-900 md:block">My library</Link>
              <Link href={role === "ADMIN" ? "/admin" : "/dashboard"} className="btn-ghost hidden sm:inline-flex">{role === "ADMIN" ? "Admin" : "Dashboard"}</Link>
              <button onClick={() => signOut()} className="hidden text-sm text-ink-500 xl:block">Sign out</button>
            </>
          ) : (
            <Link href="/login" className="hidden text-sm font-semibold text-ink-700 sm:block">Sign in</Link>
          )}
          <Link href="/start" className="btn-gold hidden sm:inline-flex">Get help now</Link>
          <button onClick={() => setOpen(!open)} className="btn-ghost !h-10 !w-10 !p-0 lg:hidden" aria-label="Menu" aria-expanded={open}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d={open ? "M6 6l12 12M18 6 6 18" : "M4 7h16M4 12h16M4 17h16"} /></svg>
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-ink-900/[0.06] bg-parchment-50 lg:hidden" onClick={() => setOpen(false)}>
          <div className="container-x grid gap-1 py-3 text-[15px] font-medium">
            {LINKS.map(([h, l]) => <Link key={h} href={h} className="rounded-lg px-3 py-2.5 hover:bg-white">{l}</Link>)}
            {data?.user ? (
              <>
                <Link href="/library" className="rounded-lg px-3 py-2.5 hover:bg-white">My library</Link>
                <Link href="/dashboard" className="rounded-lg px-3 py-2.5 hover:bg-white">My requests</Link>
                {role === "ADMIN" && <Link href="/admin" className="rounded-lg px-3 py-2.5 hover:bg-white">Admin</Link>}
                <button onClick={() => signOut()} className="rounded-lg px-3 py-2.5 text-left text-ink-500 hover:bg-white">Sign out</button>
              </>
            ) : <Link href="/login" className="rounded-lg px-3 py-2.5 hover:bg-white">Sign in</Link>}
            <Link href="/start" className="btn-gold mt-2">Get help now</Link>
          </div>
        </nav>
      )}
    </header>
  );
}
