"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CartItem, useCart } from "./Cart";

export default function AddToCart({ item, compact = false, buyNow = false }: { item: CartItem; compact?: boolean; buyNow?: boolean }) {
  const cart = useCart();
  const router = useRouter();
  const inCart = cart.has(item.id);
  const size = compact ? "!px-3 !py-1.5 !text-xs" : "w-full !py-3";
  if (buyNow) return (
    <button onClick={() => { cart.add(item); router.push("/cart"); }} className={`btn-gold ${size}`}>Buy now</button>
  );
  if (inCart) return <Link href="/cart" className={`btn-ghost ${size}`}>✓ In cart</Link>;
  return <button onClick={() => cart.add(item)} className={`btn-ink ${size}`}>+ Add to cart</button>;
}
