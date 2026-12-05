"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORY_LABEL, DOC_CATEGORIES } from "@/lib/storeLabels";
import { FIELDS } from "@/lib/triageFields";
import { naira } from "@/lib/format";
import { directUpload } from "@/lib/upload";

interface Doc { id: string; slug: string; title: string; category: string; level: string; priceNgn: number; sales: number; downloads: number; published: boolean; featured: boolean; preview: boolean; format: string; pages: number }

async function patch(id: string, body: object) {
  const r = await fetch(`/api/admin/documents/${id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) alert("Update failed");
}

function Row({ d }: { d: Doc }) {
  const router = useRouter();
  const [price, setPrice] = useState(d.priceNgn);
  const flip = async (k: "published" | "featured") => { await patch(d.id, { [k]: !d[k] }); router.refresh(); };
  return (
    <tr className="border-b border-ink-900/[0.05] last:border-0">
      <td className="p-3"><a href={`/store/${d.slug}`} target="_blank" className="font-medium hover:text-gold-600">{d.title}</a><p className="text-xs text-ink-500">{CATEGORY_LABEL[d.category as keyof typeof CATEGORY_LABEL]} · {d.level} · {d.format}{d.pages ? ` · ${d.pages} pp` : ""}{d.preview ? " · preview ✓" : ""}</p></td>
      <td className="p-3"><input type="number" className="input !w-28 !py-1.5" value={price} onChange={(e) => setPrice(+e.target.value)} onBlur={() => price !== d.priceNgn && patch(d.id, { priceNgn: price }).then(() => router.refresh())} /></td>
      <td className="p-3 text-right font-mono">{d.sales}</td>
      <td className="p-3 text-right font-mono">{naira(d.sales * d.priceNgn)}</td>
      <td className="p-3 text-right font-mono">{d.downloads}</td>
      <td className="p-3"><button onClick={() => flip("featured")} className={d.featured ? "chip bg-gold-100 text-gold-600" : "chip border border-ink-900/10 text-ink-500"}>{d.featured ? "★ Featured" : "☆ Feature"}</button></td>
      <td className="p-3"><button onClick={() => flip("published")} className={d.published ? "chip bg-emerald-100 text-emerald-600" : "chip bg-parchment-200 text-ink-700"}>{d.published ? "● Live" : "○ Hidden"}</button></td>
    </tr>
  );
}

function AddDocument() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [f, setF] = useState({ title: "", category: "PROJECT", field: FIELDS[0], level: "BSc", year: new Date().getFullYear(), priceNgn: 3000, abstract: "", contents: "", previewPages: 3, featured: false });
  const [state, setState] = useState("");
  async function save() {
    if (!file) return setState("Choose the document file first.");
    try {
      setState("Uploading file…");
      const key = await directUpload(file, { purpose: "document" });
      setState("Creating the listing and free preview…");
      const r = await fetch("/api/admin/documents", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...f, key, fileName: file.name }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "Check the title (5+ characters) and description (20+ characters).");
      setState(""); setOpen(false); setFile(null); router.refresh();
    } catch (e: any) { setState(e.message); }
  }
  if (!open) return <button onClick={() => setOpen(true)} className="btn-gold">+ Add document</button>;
  return (
    <div className="card mt-4 space-y-3 p-6">
      <p className="serif text-xl font-semibold">New store document</p>
      <label className="block rounded-xl border-2 border-dashed border-ink-900/15 bg-parchment-50 p-5 text-center text-sm hover:border-gold-500">
        <input type="file" hidden accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.ppt,.pptx,.sav,.zip,.txt" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        {file ? <span className="font-semibold">{file.name} · {(file.size / 1048576).toFixed(1)} MB</span> : <span>Click to choose the file (PDF recommended, up to 50 MB). PDFs get a free preview and a buyer stamp automatically.</span>}
      </label>
      <input className="input" placeholder="Title" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
      <div className="grid gap-3 sm:grid-cols-4">
        <select className="input" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{DOC_CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}</select>
        <select className="input" value={f.field} onChange={(e) => setF({ ...f, field: e.target.value })}>{FIELDS.map((x) => <option key={x}>{x}</option>)}</select>
        <select className="input" value={f.level} onChange={(e) => setF({ ...f, level: e.target.value })}>{["OND", "HND", "BSc", "PGD", "MSc", "PhD"].map((x) => <option key={x}>{x}</option>)}</select>
        <input type="number" className="input" value={f.year} onChange={(e) => setF({ ...f, year: +e.target.value })} />
      </div>
      <textarea className="input min-h-24" placeholder="Description buyers will read" value={f.abstract} onChange={(e) => setF({ ...f, abstract: e.target.value })} />
      <textarea className="input min-h-24 font-mono text-xs" placeholder={"What's inside: one line each\nChapter One: Introduction\nChapter Two: Literature Review"} value={f.contents} onChange={(e) => setF({ ...f, contents: e.target.value })} />
      <div className="grid grid-cols-3 gap-3 text-sm">
        <label>Price (₦)<input type="number" className="input mt-1" value={f.priceNgn} onChange={(e) => setF({ ...f, priceNgn: +e.target.value })} /></label>
        <label>Free preview pages<input type="number" min={0} max={20} className="input mt-1" value={f.previewPages} onChange={(e) => setF({ ...f, previewPages: +e.target.value })} /></label>
        <label className="flex items-end gap-2 pb-3"><input type="checkbox" checked={f.featured} onChange={(e) => setF({ ...f, featured: e.target.checked })} /> Feature on the homepage</label>
      </div>
      {state && <p className="text-sm text-ink-700">{state}</p>}
      <div className="flex gap-2"><button onClick={save} className="btn-gold">Publish</button><button onClick={() => setOpen(false)} className="btn-ghost">Cancel</button></div>
    </div>
  );
}

export default function StoreAdmin({ docs }: { docs: Doc[] }) {
  const revenue = docs.reduce((a, d) => a + d.sales * d.priceNgn, 0);
  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-2xl font-semibold">Document Store</h2><p className="text-sm text-ink-500">{docs.length} documents · {docs.reduce((a, d) => a + d.sales, 0)} sales · {naira(revenue)} at current prices</p></div>
        <AddDocument />
      </div>
      <div className="card mt-4 overflow-x-auto">
        <table className="w-full min-w-[860px] text-sm">
          <thead><tr className="border-b text-left text-xs text-ink-500"><th className="p-3">Document</th><th className="p-3">Price ₦</th><th className="p-3 text-right">Sales</th><th className="p-3 text-right">Revenue</th><th className="p-3 text-right">Downloads</th><th className="p-3">Homepage</th><th className="p-3">Status</th></tr></thead>
          <tbody>{docs.map((d) => <Row key={d.id} d={d} />)}</tbody>
        </table>
        {!docs.length && <p className="p-6 text-center text-sm text-ink-500">No documents yet. Add your first one.</p>}
      </div>
    </div>
  );
}
