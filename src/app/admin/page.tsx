import { Shield, UploadCloud } from "lucide-react";

export const metadata = { title: "Admin Portal" };

export default function AdminPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-300 mb-2">Restricted workspace</p>
        <h1 className="text-3xl font-extrabold tracking-tight">Course Rep / Admin Portal</h1>
        <p className="text-[var(--muted)] mt-1">Upload and manage verified materials. This route should be protected by Supabase Auth + role checks.</p>
      </div>

      <div className="card p-5 flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-200 flex items-center justify-center shrink-0"><Shield size={18} /></div>
        <div>
          <p className="font-bold">Role-based access (to wire)</p>
          <p className="text-sm text-[var(--muted)]">Only users with <span className="font-mono">role = rep|admin</span> in <span className="font-mono">profiles</span> should access this page. Enforce with RLS and server-side checks.</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1.1fr_.9fr] gap-5">
        <div className="card p-6">
          <h2 className="font-bold text-lg mb-4">Upload material</h2>
          <div className="space-y-4">
            <label className="block"><span className="text-sm font-semibold mb-1.5 block">Course</span><select className="input"><option>MTH101 — General Mathematics I</option><option>CSC201 — Computer Programming I</option><option>PHY101 — General Physics I</option></select></label>
            <label className="block"><span className="text-sm font-semibold mb-1.5 block">Material type</span><select className="input"><option>Lecture note (PDF)</option><option>Past question</option><option>Revision sheet</option></select></label>
            <label className="block"><span className="text-sm font-semibold mb-1.5 block">Title</span><input className="input" placeholder="e.g. Week 3 - Quadratic Equations" /></label>
            <label className="block"><span className="text-sm font-semibold mb-1.5 block">File</span><input className="input py-2.5" type="file" /></label>
            <button className="btn-primary"><UploadCloud size={16} /> Upload (connect Supabase Storage)</button>
          </div>
        </div>
        <div className="card p-6">
          <h2 className="font-bold text-lg mb-4">Recent uploads</h2>
          <div className="space-y-3 text-sm">
            {["MTH101 Week 2 note — pending review", "CSC201 PQ 2022/2023 — published", "PHY101 Formula sheet — published"].map((t) => (
              <div key={t} className="p-3 rounded-xl border bg-[var(--bg-subtle)]">{t}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
