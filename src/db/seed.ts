// npm run db:seed — loads the sample experts & vault items. Replace with real, consented profiles.
import { db, schema } from "./index";
import { DEMO_EXPERTS, DEMO_VAULT } from "../lib/demo";
import { newId, referralCode } from "../lib/ids";

async function main() {
  const d = db();
  for (const x of DEMO_EXPERTS) {
    const uid = newId();
    await d.insert(schema.users).values({ id: uid, name: `${x.title} ${x.displayName}`, email: `${x.slug}@experts.eliteresearch.ng`, role: "EXPERT", referralCode: referralCode() });
    const { id, initials, ...rest } = x;
    await d.insert(schema.experts).values({ ...rest, id: newId(), userId: uid, fields: JSON.stringify(x.fields), services: JSON.stringify(x.services) });
  }
  for (const v of DEMO_VAULT) await d.insert(schema.vaultItems).values({ ...v, id: newId(), filePath: `vault/${v.slug}.pdf` });
  console.log("Seeded", DEMO_EXPERTS.length, "experts and", DEMO_VAULT.length, "vault items");
  process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });
