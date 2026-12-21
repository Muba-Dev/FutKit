export const metadata = { title: "Tools" };

const rows = [
  { code: "CSC201", units: 3, grade: "A" },
  { code: "MTH201", units: 3, grade: "B" },
  { code: "STA201", units: 2, grade: "A" },
  { code: "GST211", units: 2, grade: "A" },
];

export default function ToolsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-300 mb-2">Academic tools</p>
        <h1 className="text-3xl font-extrabold tracking-tight">CGPA Calculator</h1>
        <p className="text-[var(--muted)] mt-1">Calculate your GPA quickly. Target planner can be added next.</p>
      </div>

      <div className="grid lg:grid-cols-[1.5fr_1fr] gap-5">
        <div className="card p-6">
          <h2 className="font-bold text-lg mb-4">Semester courses</h2>
          <div className="space-y-3">
            <div className="grid grid-cols-[1.2fr_.6fr_.8fr] gap-3 text-xs font-bold uppercase tracking-wider text-[var(--soft)] px-1">
              <span>Course</span><span>Units</span><span>Grade</span>
            </div>
            {rows.map((r) => (
              <div key={r.code} className="grid grid-cols-[1.2fr_.6fr_.8fr] gap-3">
                <input className="input font-mono" defaultValue={r.code} />
                <input className="input" defaultValue={r.units} />
                <select className="input" defaultValue={r.grade}>
                  {["A", "B", "C", "D", "E", "F"].map((g) => <option key={g}>{g}</option>)}
                </select>
              </div>
            ))}
          </div>
          <button className="btn-primary mt-5">Calculate GPA (wire up next)</button>
        </div>

        <div className="card p-6">
          <p className="text-sm font-semibold text-[var(--soft)] mb-2">Estimated GPA</p>
          <div className="text-5xl font-extrabold tracking-tight text-indigo-700 dark:text-indigo-300">4.60</div>
          <p className="text-[var(--muted)] mt-2">First Class standing (demo value).</p>
          <div className="mt-6 p-4 rounded-xl bg-[var(--bg-subtle)] border">
            <p className="font-semibold mb-1">What to build next</p>
            <ul className="text-sm text-[var(--muted)] list-disc pl-5 space-y-1">
              <li>Live GPA calculation</li>
              <li>CGPA across semesters</li>
              <li>Target GPA planner</li>
              <li>Save results to profile (Supabase)</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
