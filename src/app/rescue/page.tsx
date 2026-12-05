import Link from "next/link";

const STEPS = [
  ["Tell us what's gone", "Which chapters, what the topic was, your department, your supervisor's last comments."],
  ["Send any fragments", "Old drafts, WhatsApp or email attachments, printouts (snap them), questionnaires, SPSS files, your reference list. Any of these helps."],
  ["We rebuild from them", "An Elite Rescue desk led by a doctorate holder or professor rebuilds the work to match your approved topic and objectives."],
  ["Review stage by stage", "Chapters come back one at a time through escrow milestones, with SMS alerts at every step."],
];

export default function Rescue() {
  return (
    <>
      <section className="ink-grain text-parchment-50">
        <div className="container-x py-20">
          <span className="chip bg-ember-600 text-white">Rescue Desk · open 24/7</span>
          <h1 className="mt-5 max-w-3xl text-5xl font-semibold leading-tight md:text-6xl">Lost your research? It isn't over yet.</h1>
          <p className="mt-5 max-w-2xl text-lg text-ink-300">Stolen laptop, corrupted flash drive, a file that won't open, a draft overwritten by mistake. Elite's Rescue Desk rebuilds lost projects from whatever pieces you still have.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/start?service=RESCUE" className="btn-gold !px-7 !py-3.5 text-base">Start a rescue →</Link>
            <a href="https://wa.me/2348073196432?text=RESCUE" className="btn !border !border-white/25 !px-6 !py-3.5 text-base text-parchment-50">WhatsApp the Rescue line</a>
          </div>
        </div>
      </section>
      <section className="container-x py-16">
        <ol className="grid gap-5 md:grid-cols-4">
          {STEPS.map(([t, d], i) => (
            <li key={t} className="card p-6"><span className="font-mono text-gold-600">0{i + 1}</span><h3 className="mt-4 text-lg font-semibold">{t}</h3><p className="mt-2 text-sm text-ink-700">{d}</p></li>
          ))}
        </ol>
        <div className="card mt-10 grid gap-6 p-8 md:grid-cols-2">
          <div><h2 className="text-2xl font-semibold">Before you do anything else</h2><p className="mt-2 text-sm text-ink-700">These quick checks often recover the file without any rebuilding.</p></div>
          <ul className="list-disc space-y-2 pl-5 text-sm text-ink-700">
            <li>Search your email and WhatsApp for any attachment ending in .docx</li>
            <li>Check Google Drive, OneDrive and your phone's Downloads folder</li>
            <li>In Word, open File → Info → Manage Document → Recover Unsaved Documents</li>
            <li>Stop writing to a corrupted flash drive. Bring it to us as it is.</li>
          </ul>
        </div>
      </section>
    </>
  );
}
