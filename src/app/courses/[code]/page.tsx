import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, FileText, FlaskConical, PlayCircle, Download, Bookmark } from "lucide-react";
import { getCourse } from "@/lib/data";
import { Math } from "@/components/math";

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const course = getCourse(code);
  return { title: course ? `${course.code} — ${course.title}` : "Course" };
}

export default async function CoursePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const course = getCourse(code);
  if (!course) return notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-[var(--soft)]">
        <Link href="/courses" className="hover:text-[var(--text)] inline-flex items-center gap-1"><ArrowLeft size={14} /> Courses</Link>
        <span>/</span>
        <span>{course.level}</span>
        <span>/</span>
        <span className="font-mono font-semibold text-[var(--text)]">{course.code}</span>
      </div>

      <div className="card p-6 md:p-7">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
          <div>
            <div className="flex flex-wrap gap-2 mb-3">
              <span className="badge-navy">{course.level}</span>
              <span className="badge-amber">{course.semester} Semester</span>
              <span className="badge-green">Verified materials</span>
            </div>
            <p className="font-mono text-sm font-bold text-indigo-600 dark:text-indigo-300 mb-1">{course.code}</p>
            <h1 className="text-3xl font-extrabold tracking-tight mb-2">{course.title}</h1>
            <p className="text-[var(--muted)]">Lecture notes, solved past questions, and CBT practice — organized in one place.</p>
            <div className="flex flex-wrap gap-x-5 gap-y-2 mt-4 text-sm text-[var(--muted)]">
              <span className="inline-flex items-center gap-2"><FileText size={16} className="text-[var(--soft)]" /> {course.materials} materials</span>
              <span className="inline-flex items-center gap-2"><BookOpen size={16} className="text-[var(--soft)]" /> {course.pqs} past questions</span>
              <span className="inline-flex items-center gap-2"><FlaskConical size={16} className="text-[var(--soft)]" /> {course.units} credit units</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button className="btn-outline"><Bookmark size={16} /> Bookmark</button>
            <Link href={`/cbt/${course.code.toLowerCase()}`} className="btn-primary"><PlayCircle size={16} /> Start CBT Practice</Link>
          </div>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        {["Notes", "Past Questions", "CBT Practice", "Revision Sheet"].map((t, i) => (
          <button key={t} className={i === 0 ? "px-4 py-2.5 rounded-xl bg-indigo-50 text-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-200 font-bold text-sm border border-indigo-200 dark:border-indigo-800" : "px-4 py-2.5 rounded-xl text-[var(--muted)] font-semibold text-sm hover:bg-[var(--bg-subtle)]"}>
            {t}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-[1.7fr_1fr] gap-5">
        <div className="space-y-4">
          <div className="card p-6">
            <h2 className="text-lg font-extrabold mb-2">Topic: Sets &amp; Number Systems</h2>
            <p className="text-[var(--muted)] mb-4">A set is a well-defined collection of distinct objects. In {course.code}, this topic forms the base for relations, functions, and algebraic manipulation.</p>
            <div className="bg-[var(--bg-subtle)] border rounded-xl p-4">
              <p className="text-xs font-bold uppercase tracking-widest text-[var(--soft)] mb-2">Example (KaTeX)</p>
              <Math expression={"A \\cup B = \\{x : x \\in A \\lor x \\in B\\}"} block />
              <Math expression={"n(A \\cup B)=n(A)+n(B)-n(A \\cap B)"} block />
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="text-lg font-extrabold">Lecture notes</h2>
              <span className="text-sm text-[var(--soft)]">Demo content</span>
            </div>
            <div className="space-y-3">
              {[
                { title: "Week 1 — Sets and Number Systems", meta: "PDF • 2.4 MB • Verified", action: "Download" },
                { title: "Week 2 — Quadratic Equations", meta: "PDF • 1.8 MB • Verified", action: "Download" },
                { title: "Formula Sheet — Algebra", meta: "PDF • 0.6 MB • Verified", action: "Save offline" },
              ].map((m) => (
                <div key={m.title} className="flex items-center justify-between gap-4 p-4 border rounded-xl bg-[var(--bg-subtle)]">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-indigo-100 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-200 flex items-center justify-center shrink-0"><FileText size={18} /></div>
                    <div className="min-w-0">
                      <div className="font-semibold text-sm truncate">{m.title}</div>
                      <div className="text-xs text-[var(--soft)] mt-0.5">{m.meta}</div>
                    </div>
                  </div>
                  <button className="btn-outline h-9 px-3 text-xs shrink-0"><Download size={14} /> {m.action}</button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="card p-5">
            <h3 className="font-bold mb-3">CBT readiness</h3>
            <div className="flex justify-between text-sm mb-2"><span className="text-[var(--muted)]">Practice progress</span><span className="font-bold text-indigo-600 dark:text-indigo-300">40%</span></div>
            <div className="h-2.5 bg-[var(--bg-subtle)] rounded-full overflow-hidden mb-4"><div className="h-full w-[40%] bg-gradient-to-r from-indigo-600 to-indigo-400 rounded-full" /></div>
            <Link href={`/cbt/${course.code.toLowerCase()}`} className="btn-primary w-full"><PlayCircle size={16} /> Practice this course</Link>
          </div>
          <div className="card p-5">
            <h3 className="font-bold mb-3">Past questions</h3>
            <div className="space-y-2 text-sm">
              {["2023/2024 — Solved", "2022/2023 — Solved", "2021/2022 — Solved"].map((s) => (
                <div key={s} className="flex items-center justify-between p-3 rounded-lg bg-[var(--bg-subtle)] border">
                  <span className="font-medium">{s}</span>
                  <span className="text-indigo-600 dark:text-indigo-300 font-semibold">Open</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
