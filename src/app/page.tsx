import Link from "next/link";
import { ArrowRight, BookOpen, CircleCheckBig, ShieldCheck, WifiOff, Sparkles } from "lucide-react";
import { CourseCard } from "@/components/course-card";
import { COURSES } from "@/lib/data";

const featured = COURSES.slice(0, 4);

export default function HomePage() {
  return (
    <div className="space-y-12">
      <section className="grid lg:grid-cols-[1.1fr_.9fr] gap-10 items-center py-4 lg:py-8">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 text-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-200 dark:border-indigo-800 px-3 py-1.5 text-xs font-bold mb-5">
            <Sparkles size={14} /> Built for FUTMINNA students
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-[1.1] mb-5">
            Study smarter at <span className="text-indigo-600 dark:text-indigo-300">FUTMINNA</span>.
          </h1>
          <p className="text-lg text-[var(--muted)] max-w-2xl mb-7">
            Find your level, department, and semester in seconds. Get lecture notes, solved past questions, and CBT practice — all in one clean hub.
          </p>
          <div className="flex flex-wrap gap-3 mb-8">
            <Link href="/hub" className="btn-primary">Open My Hub <ArrowRight size={16} /></Link>
            <Link href="/courses" className="btn-outline">Browse Courses</Link>
          </div>
          <div className="grid sm:grid-cols-3 gap-4 text-sm">
            <div className="flex gap-3"><ShieldCheck className="text-emerald-600 shrink-0" size={20} /><div><div className="font-semibold">Verified materials</div><div className="text-[var(--soft)]">Trusted course uploads</div></div></div>
            <div className="flex gap-3"><CircleCheckBig className="text-indigo-600 shrink-0" size={20} /><div><div className="font-semibold">CBT practice</div><div className="text-[var(--soft)]">Real exam simulation</div></div></div>
            <div className="flex gap-3"><WifiOff className="text-amber-600 shrink-0" size={20} /><div><div className="font-semibold">Offline ready</div><div className="text-[var(--soft)]">Save notes for later</div></div></div>
          </div>
        </div>

        <div className="card p-6 md:p-7">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-xl font-extrabold">Personalize your hub</h2>
              <p className="text-sm text-[var(--muted)] mt-1">Get relevant courses instantly. No account required.</p>
            </div>
            <span className="badge-green">30 sec</span>
          </div>
          <div className="space-y-4">
            <label className="block">
              <span className="text-sm font-semibold mb-1.5 block">School</span>
              <select className="input" defaultValue="SICT">
                <option>SICT</option><option>SEET</option><option>SPS</option><option>SLS</option><option>SET</option><option>SSTE</option>
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-semibold mb-1.5 block">Department</span>
              <select className="input" defaultValue="Computer Science">
                <option>Computer Science</option><option>Cyber Security Science</option><option>Information Technology</option><option>Software Engineering</option>
              </select>
            </label>
            <div>
              <span className="text-sm font-semibold mb-2 block">Level</span>
              <div className="flex flex-wrap gap-2">
                {["100L", "200L", "300L", "400L", "500L"].map((l) => (
                  <span key={l} className={l === "200L" ? "px-3 py-2 rounded-lg bg-indigo-600 text-white text-sm font-bold" : "px-3 py-2 rounded-lg border bg-[var(--bg-elev)] text-sm font-semibold text-[var(--muted)]"}>{l}</span>
                ))}
              </div>
            </div>
            <div>
              <span className="text-sm font-semibold mb-2 block">Semester</span>
              <div className="grid grid-cols-2 gap-2">
                <span className="px-3 py-2 rounded-lg bg-indigo-600 text-white text-sm font-bold text-center">1st Semester</span>
                <span className="px-3 py-2 rounded-lg border bg-[var(--bg-elev)] text-sm font-semibold text-[var(--muted)] text-center">2nd Semester</span>
              </div>
            </div>
            <Link href="/hub" className="btn-primary w-full mt-2">Take me to my hub <ArrowRight size={16} /></Link>
            <p className="text-xs text-[var(--soft)] text-center">Demo scaffold — preferences will be saved locally in the full implementation.</p>
          </div>
        </div>
      </section>

      <section>
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-300 mb-2">Popular right now</p>
            <h2 className="text-2xl font-extrabold tracking-tight">Start with core courses</h2>
            <p className="text-[var(--muted)] mt-1">Notes, past questions, and CBT practice for common FUTMINNA courses.</p>
          </div>
          <Link href="/courses" className="btn-ghost text-indigo-600 dark:text-indigo-300">View all <ArrowRight size={16} /></Link>
        </div>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {featured.map((c) => <CourseCard key={c.code} course={c} />)}
        </div>
      </section>

      <section className="card p-6 md:p-8 grid md:grid-cols-3 gap-6">
        <div>
          <div className="w-11 h-11 rounded-xl bg-indigo-100 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-200 flex items-center justify-center mb-3"><BookOpen size={20} /></div>
          <h3 className="font-bold mb-1">Course hubs</h3>
          <p className="text-sm text-[var(--muted)]">Every course gets one place for notes, past questions, CBT, and revision sheets.</p>
        </div>
        <div>
          <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-200 flex items-center justify-center mb-3"><CircleCheckBig size={20} /></div>
          <h3 className="font-bold mb-1">Real CBT feel</h3>
          <p className="text-sm text-[var(--muted)]">Timed practice, instant scoring, explanations, and weak-topic review.</p>
        </div>
        <div>
          <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-200 flex items-center justify-center mb-3"><WifiOff size={20} /></div>
          <h3 className="font-bold mb-1">Offline library</h3>
          <p className="text-sm text-[var(--muted)]">Save materials for low-data study and keep your key resources close.</p>
        </div>
      </section>
    </div>
  );
}
