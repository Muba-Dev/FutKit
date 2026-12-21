import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, CheckCircle2 } from "lucide-react";
import { getCourse } from "@/lib/data";
import { Math } from "@/components/math";

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const course = getCourse(code);
  return { title: course ? `${course.code} CBT Practice` : "CBT Practice" };
}

const sampleQuestion = {
  prompt: "If the universal set U = {1,2,3,4,5,6}, A = {1,2,3}, B = {3,4,5}, find A ∪ B.",
  options: ["{1,2,3}", "{3,4,5}", "{1,2,3,4,5}", "{1,2,3,4,5,6}"],
  correct: 2,
  explanation: "The union contains elements that are in A or B (or both).",
  latex: "A \\cup B = \\{1,2,3,4,5\\}",
};

export default async function CbtPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const course = getCourse(code);
  if (!course) return notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-[var(--soft)]">
        <Link href={`/courses/${course.code.toLowerCase()}`} className="hover:text-[var(--text)] inline-flex items-center gap-1"><ArrowLeft size={14} /> {course.code}</Link>
        <span>/</span>
        <span>CBT Practice</span>
      </div>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-300 mb-2">CBT Simulator</p>
          <h1 className="text-3xl font-extrabold tracking-tight">{course.code} — {course.title}</h1>
          <p className="text-[var(--muted)] mt-1">Practice by topic, time yourself, and review explanations. (Interactive engine will be wired to Supabase questions.)</p>
        </div>
        <span className={course.hasCbt ? "badge-green" : "badge-amber"}>{course.hasCbt ? "CBT ready" : "CBT coming soon"}</span>
      </div>

      <div className="grid lg:grid-cols-[260px_1fr] gap-5">
        <aside className="card p-5 h-fit">
          <h2 className="font-bold mb-4">Setup</h2>
          <div className="space-y-4">
            <label className="block">
              <span className="text-sm font-semibold mb-1.5 block">Mode</span>
              <select className="input"><option>Practice mode</option><option>Exam mode</option></select>
            </label>
            <label className="block">
              <span className="text-sm font-semibold mb-1.5 block">Questions</span>
              <select className="input" defaultValue="20"><option>10</option><option>20</option><option>40</option></select>
            </label>
            <label className="block">
              <span className="text-sm font-semibold mb-1.5 block">Time</span>
              <select className="input" defaultValue="15 minutes"><option>10 minutes</option><option>15 minutes</option><option>30 minutes</option></select>
            </label>
            <button className="btn-primary w-full">Start practice (demo)</button>
          </div>
        </aside>

        <div className="space-y-5">
          <div className="card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[var(--soft)] mb-1">Question 3 of 20</p>
                <h2 className="text-xl font-extrabold">Algebra — Sets</h2>
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-950/30 dark:text-amber-200 dark:border-amber-800 font-mono font-bold text-sm">
                <Clock size={16} /> 12:45
              </div>
            </div>

            <p className="text-[17px] leading-relaxed mb-5">{sampleQuestion.prompt}</p>
            <div className="space-y-3">
              {sampleQuestion.options.map((opt, i) => {
                const selected = i === sampleQuestion.correct;
                return (
                  <label key={opt} className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer ${selected ? "border-indigo-400 bg-indigo-50 dark:bg-indigo-950/30" : "hover:bg-[var(--bg-subtle)]"}`}>
                    <span className={`w-7 h-7 rounded-full border flex items-center justify-center text-xs font-bold shrink-0 ${selected ? "bg-indigo-600 text-white border-indigo-600" : "text-[var(--soft)]"}`}>{String.fromCharCode(65 + i)}</span>
                    <span className="font-medium">{opt}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="card p-6 border-emerald-200 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/10">
            <p className="font-bold text-emerald-800 dark:text-emerald-200 flex items-center gap-2 mb-2"><CheckCircle2 size={18} /> Correct answer explanation</p>
            <p className="text-[var(--muted)] mb-3">{sampleQuestion.explanation}</p>
            <div className="bg-white/70 dark:bg-black/10 rounded-lg p-3 border">
              <Math expression={sampleQuestion.latex} block />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
