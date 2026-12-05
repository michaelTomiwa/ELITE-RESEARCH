import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { route, json, fail } from "@/lib/api";
import { newId } from "@/lib/ids";
import { initializePayment } from "@/lib/paystack";

// POST /api/vault/:id — buy reference access to a Vault item
export const POST = route<{ id: string }>(async ({ user, params }) => {
  const [item] = await db().select().from(schema.vaultItems).where(eq(schema.vaultItems.id, params.id)).limit(1);
  if (!item) return fail("Not found", 404);
  const [u] = await db().select().from(schema.users).where(eq(schema.users.id, user.id)).limit(1);
  const reference = `ERV_${newId().slice(0, 12)}`;
  await db().insert(schema.payments).values({ id: newId(), userId: user.id, vaultItemId: item.id, reference, amountNgn: item.priceNgn });
  const url = await initializePayment({ email: u?.email ?? `${u?.phone}@clients.eliteresearch.ng`, amountNgn: item.priceNgn, reference, callbackUrl: `${process.env.APP_URL}/pay/callback` });
  return json({ url });
});
