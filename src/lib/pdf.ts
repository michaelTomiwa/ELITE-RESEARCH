// PDF tools for the Document Store (pure JS, so they run on Vercel functions).
import { degrees, PDFDocument, rgb, StandardFonts } from "pdf-lib";

const INK = rgb(0.043, 0.122, 0.227), GOLD = rgb(0.788, 0.635, 0.153);

export async function pageCount(bytes: Uint8Array) {
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  return doc.getPageCount();
}

/** Stamp every page with the buyer's licence line, plus a faint diagonal mark. */
export async function stampLicence(bytes: Uint8Array, l: { buyer: string; ref: string; date: Date }) {
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const line = `Licensed to ${l.buyer} · Order ${l.ref} · ${l.date.toISOString().slice(0, 10)} · Elite Research Institute · For reference only, not for resale or submission`;
  for (const page of doc.getPages()) {
    const { width, height } = page.getSize();
    const size = Math.min(7, (width - 40) / (line.length * 0.5));
    page.drawText(line, { x: 20, y: 12, size, font, color: INK, opacity: 0.75 });
    page.drawText("ELITE RESEARCH INSTITUTE", {
      x: width * 0.16, y: height * 0.3, size: Math.min(width, height) / 13, font: bold, color: GOLD, opacity: 0.07, rotate: degrees(35),
    });
  }
  doc.setProducer("Elite Research Institute");
  doc.setSubject(`Licensed to ${l.buyer} (${l.ref})`);
  return doc.save();
}

/** First `n` pages, marked PREVIEW, plus a closing page pointing to the full document. */
export async function buildPreview(bytes: Uint8Array, n: number, title: string, url: string) {
  const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const out = await PDFDocument.create();
  const take = Math.min(n, src.getPageCount());
  const pages = await out.copyPages(src, Array.from({ length: take }, (_, i) => i));
  const bold = await out.embedFont(StandardFonts.HelveticaBold);
  const font = await out.embedFont(StandardFonts.Helvetica);
  for (const p of pages) {
    out.addPage(p);
    const { width, height } = p.getSize();
    p.drawText("PREVIEW", { x: width * 0.18, y: height * 0.32, size: Math.min(width, height) / 6, font: bold, color: GOLD, opacity: 0.18, rotate: degrees(35) });
    p.drawText(`Free preview · Elite Research Institute · ${url}`, { x: 20, y: 12, size: 7, font, color: INK, opacity: 0.8 });
  }
  const end = out.addPage([595, 842]);
  end.drawRectangle({ x: 0, y: 0, width: 595, height: 842, color: INK });
  end.drawText("End of free preview", { x: 60, y: 560, size: 30, font: bold, color: rgb(0.97, 0.95, 0.92) });
  const words = title.split(" "); let lineTxt = "", y = 510;
  for (const w of words) {
    if ((lineTxt + " " + w).length > 52) { end.drawText(lineTxt.trim(), { x: 60, y, size: 14, font, color: GOLD }); y -= 22; lineTxt = ""; }
    lineTxt += " " + w;
  }
  end.drawText(lineTxt.trim(), { x: 60, y, size: 14, font, color: GOLD });
  end.drawText("Get the complete document at", { x: 60, y: y - 60, size: 13, font, color: rgb(0.85, 0.87, 0.92) });
  end.drawText(url, { x: 60, y: y - 82, size: 13, font: bold, color: rgb(0.97, 0.95, 0.92) });
  return { bytes: await out.save(), pages: src.getPageCount() };
}

/** A clean sample PDF, used by the seed so the demo store has real files to buy and download. */
export async function samplePdf(title: string, chapters: string[], abstract: string) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.TimesRoman);
  const bold = await doc.embedFont(StandardFonts.TimesRomanBold);
  const cover = doc.addPage([595, 842]);
  cover.drawText("SAMPLE DOCUMENT · ELITE RESEARCH INSTITUTE", { x: 60, y: 760, size: 10, font: bold, color: GOLD });
  wrap(title, 40).forEach((t, i) => cover.drawText(t, { x: 60, y: 680 - i * 30, size: 24, font: bold, color: INK }));
  wrap(abstract, 85).forEach((t, i) => cover.drawText(t, { x: 60, y: 520 - i * 18, size: 12, font, color: INK }));
  for (const ch of chapters) {
    const p = doc.addPage([595, 842]);
    p.drawText(ch, { x: 60, y: 760, size: 18, font: bold, color: INK });
    const body = "This is placeholder text in a sample store document. Replace it from Admin, Store with your real, licensed material. ".repeat(14);
    wrap(body, 88).forEach((t, i) => p.drawText(t, { x: 60, y: 720 - i * 17, size: 11, font, color: INK }));
  }
  return doc.save();
}

function wrap(s: string, max: number) {
  const out: string[] = []; let cur = "";
  for (const w of s.split(/\s+/)) { if ((cur + " " + w).trim().length > max) { out.push(cur.trim()); cur = ""; } cur += " " + w; }
  if (cur.trim()) out.push(cur.trim());
  return out;
}
