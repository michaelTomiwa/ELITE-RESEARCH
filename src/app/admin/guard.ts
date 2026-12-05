import { redirect } from "next/navigation";
import { hasDb } from "@/db";
import { currentUser } from "@/lib/auth";

export async function requireAdmin() {
  if (!hasDb()) redirect("/dashboard");
  const user = await currentUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "ADMIN") redirect("/dashboard");
  return user;
}
