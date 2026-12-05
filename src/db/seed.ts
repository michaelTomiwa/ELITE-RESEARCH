// npm run db:seed — loads Elite's team desks (codenames) and the SAMPLE store documents.
// Safe to re-run: existing rows (by slug) are skipped.
import { eq } from "drizzle-orm";
import { db, schema } from "./index";
import { DEMO_DOCS, DEMO_EXPERTS } from "../lib/demo";
import { newId, referralCode } from "../lib/ids";
import { buildPreview, samplePdf } from "../lib/pdf";
import { putObject } from "../lib/storage";

async function main() {
  const d = db();
  let team = 0, docs = 0;
  for (const x of DEMO_EXPERTS) {
    const [exists] = await d.select({ id: schema.experts.id }).from(schema.experts).where(eq(schema.experts.slug, x.slug)).limit(1);
    if (exists) continue;
    // Placeholder login for the desk. In Admin → Team, change it to the real member's email.
    const uid = newId();
    await d.insert(schema.users).values({ id: uid, name: `Team desk ${x.title} ${x.displayName}`, email: `${x.slug}@team.eliteresearch.ng`, role: "EXPERT", referralCode: referralCode() });
    const { id, initials, ...rest } = x;
    await d.insert(schema.experts).values({ ...rest, id: newId(), userId: uid, fields: JSON.stringify(x.fields), services: JSON.stringify(x.services) });
    team++;
  }
  const site = process.env.APP_URL ?? "eliteresearch.ng";
  for (const doc of DEMO_DOCS) {
    const [exists] = await d.select({ id: schema.documents.id }).from(schema.documents).where(eq(schema.documents.slug, doc.slug)).limit(1);
    if (exists) continue;
    const pdf = await samplePdf(doc.title, doc.contents, doc.abstract);
    const key = `documents/${doc.slug}/${doc.slug}.pdf`;
    await putObject(key, pdf, "application/pdf");
    const preview = await buildPreview(pdf, 2, doc.title, `${site.replace(/^https?:\/\//, "")}/store/${doc.slug}`);
    const previewKey = `previews/${doc.slug}.pdf`;
    await putObject(previewKey, preview.bytes, "application/pdf");
    await d.insert(schema.documents).values({
      id: newId(), slug: doc.slug, title: doc.title, category: doc.category, field: doc.field, level: doc.level, year: doc.year,
      priceNgn: doc.priceNgn, abstract: doc.abstract, contents: doc.contents.join("\n"), featured: !!doc.featured,
      pages: preview.pages, format: "PDF", filePath: key, fileName: `${doc.slug}.pdf`, fileSize: pdf.length, previewPath: previewKey,
    });
    docs++;
  }
  console.log(`Seeded ${team} team desks and ${docs} sample documents`);
  process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });
