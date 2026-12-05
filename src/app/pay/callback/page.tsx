"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

function Inner() {
  const sp = useSearchParams();
  const [state, setState] = useState("Confirming your payment…");
  useEffect(() => {
    const ref = sp.get("reference");
    fetch(`/api/payments/verify?reference=${ref}`).then((r) => r.json()).then((d) => {
      if (!d.ok) return setState("We couldn't confirm this payment yet. If you were debited, it will reflect within minutes.");
      setState(d.store ? "Payment received. Your documents are in your library." : "Payment received. Your money is held safely in escrow.");
      setTimeout(() => (window.location.href = d.store ? "/library?paid=1" : d.requestId ? `/dashboard/r/${d.requestId}` : "/dashboard"), 1500);
    });
  }, [sp]);
  return <p className="serif text-2xl">{state}</p>;
}
export default function Callback() {
  return <div className="container-x py-24 text-center"><Suspense><Inner /></Suspense></div>;
}
