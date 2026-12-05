"use client";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import Logo from "./Logo";

export default function Navbar() {
  const { data } = useSession();
  return (
    <header className="sticky top-0 z-40 border-b border-ink-900/[0.06] bg-parchment-50/85 backdrop-blur">
      <div className="container-x flex h-16 items-center justify-between">
        <Link href="/"><Logo /></Link>
        <nav className="hidden items-center gap-7 text-sm font-medium text-ink-700 md:flex">
          <Link href="/experts" className="hover:text-ink-900">Experts</Link>
          <Link href="/rescue" className="hover:text-ink-900">Rescue Desk</Link>
          <Link href="/vault" className="hover:text-ink-900">Research Vault</Link>
          <Link href="/#pricing" className="hover:text-ink-900">Pricing</Link>
        </nav>
        <div className="flex items-center gap-2">
          {data?.user ? (
            <>
              <Link href="/dashboard" className="btn-ghost">Dashboard</Link>
              <button onClick={() => signOut()} className="hidden text-sm text-ink-500 sm:block">Sign out</button>
            </>
          ) : (
            <Link href="/login" className="hidden text-sm font-semibold text-ink-700 sm:block">Sign in</Link>
          )}
          <Link href="/start" className="btn-gold">Get matched</Link>
        </div>
      </div>
    </header>
  );
}
