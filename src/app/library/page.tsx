import { Download, FileText, WifiOff } from "lucide-react";

export const metadata = { title: "Offline Library" };

const items = [
  { name: "MTH101 — Sets & Number Systems.pdf", meta: "2.4 MB • Saved 2 days ago", status: "Saved" },
  { name: "CSC201 — Intro to Programming.pdf", meta: "3.1 MB • Saved 1 week ago", status: "Saved" },
  { name: "PHY101 — Mechanics Summary.pdf", meta: "1.2 MB • Syncing...", status: "Syncing" },
];

export default function LibraryPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-300 mb-2">Offline library</p>
        <h1 className="text-3xl font-extrabold tracking-tight">Saved materials</h1>
        <p className="text-[var(--muted)] mt-1">Access downloaded notes and PQs with low data. (PWA caching to be wired with Serwist.)</p>
      </div>

      <div className="card p-5 flex items-start gap-3 border-amber-200 bg-amber-50/60 dark:bg-amber-950/20 dark:border-amber-900">
        <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-200 flex items-center justify-center shrink-0"><WifiOff size={18} /></div>
        <div>
          <p className="font-bold">Built for low-data study</p>
          <p className="text-sm text-[var(--muted)]">The production version will cache the app shell and let students explicitly save PDFs for offline use.</p>
        </div>
      </div>

      <div className="card p-6">
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.name} className="flex items-center justify-between gap-4 p-4 border rounded-xl bg-[var(--bg-subtle)]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-indigo-100 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-200 flex items-center justify-center shrink-0"><FileText size={18} /></div>
                <div className="min-w-0">
                  <div className="font-semibold text-sm truncate">{item.name}</div>
                  <div className="text-xs text-[var(--soft)] mt-0.5">{item.meta}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={item.status === "Saved" ? "badge-green" : "badge-amber"}>{item.status}</span>
                <button className="btn-outline h-9 px-3 text-xs"><Download size={14} /> Open</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
