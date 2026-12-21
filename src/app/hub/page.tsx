import Link from "next/link";
import { ArrowRight, Clock, FileText, PlayCircle, Sparkles } from "lucide-react";
import { CourseCard } from "@/components/course-card";
import { getCoursesFor } from "@/lib/data";

export const metadata = { title: "My Hub" };

export default function HubPage() {
  // Demo defaults; wire to saved profile (localStorage/Supabase profile) next.
  const profile = { level: "200L", semester: "1st" as const, school: "SICT", dept: "Computer Science" };
  const pinned = getCoursesFor(profile.level, profile.semester, profile.school);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-300 mb-2">Personalized dashboard</p>
          <h1 className="text-3xl font-extrabold tracking-tight">Good morning, Mubarak 👋</h1>
          <p className="text-[var(--muted)] mt-1">Here’s your {profile.level} {profile.dept}, {profile.semester} Semester study hub.</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <span className="badge-navy">{profile.level}</span>
          <span className="badge-navy">{profile.dept}</span>
          <span className="badge-green">{profile.semester} Semester</span>
        </div>
      </div>

      <div className="bg-gradient-to-r from-indigo-600 to-[#1E1B4B] text-white rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
        <div>
          <p className="font-bold flex items-center gap-2"><Sparkles size={16} className="text-amber-300" /> MTH101 test is in 3 days</p>
          <p className="text-indigo-100 text-sm mt-1">You’ve completed 40% of the Algebra practice set.</p>
        </div>
        <Link href="/cbt/mth101" className="inline-flex items-center justify-center rounded-xl bg-white text-[#1E1B4B] px-4 h-10 font-bold text-sm hover:bg-indigo-50 transition-colors">Practice now</Link>
      </div>

      <div className="grid lg:grid-cols-[1.5fr_1fr] gap-5">
        <div className="card p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[var(--soft)] mb-1">Continue studying</p>
              <h2 className="text-xl font-extrabold">MTH101 — General Mathematics I</h2>
            </div>
            <span className="badge-amber">In progress</span>
          </div>
          <p className="text-[var(--muted)] mb-4">Last opened: <span className="font-semibold text-[var(--text)]">Algebra — Sets &amp; Number Systems</span></p>
          <div className="mb-4">
            <div className="flex justify-between text-sm mb-2"><span className="text-[var(--muted)]">Course progress</span><span className="font-bold text-indigo-600 dark:text-indigo-300">40%</span></div>
            <div className="h-2.5 bg-[var(--bg-subtle)] rounded-full overflow-hidden"><div className="h-full w-[40%] bg-gradient-to-r from-indigo-600 to-indigo-400 rounded-full" /></div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/courses/mth101" className="btn-primary"><FileText size={16} /> Resume notes</Link>
            <Link href="/cbt/mth101" className="btn-outline"><PlayCircle size={16} /> Solve PQs</Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {[
            { href: "/courses/mth101", title: "Practice CBT", desc: "Timed exam simulation", icon: PlayCircle, color: "text-indigo-600 bg-indigo-50 dark:bg-indigo-950/40" },
            { href: "/courses?filter=pq", title: "Past Questions", desc: "Solved by session", icon: BookOpen, color: "text-amber-600 bg-amber-50 dark:bg-amber-950/30" },
            { href: "/courses?filter=notes", title: "Lecture Notes", desc: "Readable summaries", icon: FileText, color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30" },
            { href: "/library", title: "Offline Library", desc: "Saved for later", icon: Clock, color: "text-sky-600 bg-sky-50 dark:bg-sky-950/30" },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <Link key={t.title} href={t.href} className="card p-4 hover:-translate-y-0.5 hover:shadow-lg transition-all flex flex-col gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${t.color}`}><Icon size={20} /></div>
                <div><div className="font-bold text-sm">{t.title}</div><div className="text-xs text-[var(--soft)] mt-0.5">{t.desc}</div></div>
              </Link>
            );
          })}
        </div>
      </div>

      <div>
        <div className="flex items-end justify-between gap-4 mb-4">
          <div>
            <h2 className="text-xl font-extrabold">Pinned courses</h2>
            <p className="text-sm text-[var(--muted)]">Based on your selection: {profile.level} • {profile.dept} • {profile.semester} Semester.</p>
          </div>
          <Link href="/courses" className="btn-ghost text-indigo-600 dark:text-indigo-300">All courses <ArrowRight size={16} /></Link>
        </div>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {pinned.map((c) => <CourseCard key={c.code} course={c} />)}
        </div>
      </div>
    </div>
  );
}
