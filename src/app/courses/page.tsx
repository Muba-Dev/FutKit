import { CourseCard } from "@/components/course-card";
import { COURSES, LEVELS } from "@/lib/data";

export const metadata = { title: "Courses" };

export default function CoursesPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-300 mb-2">Course directory</p>
        <h1 className="text-3xl font-extrabold tracking-tight">Find your course</h1>
        <p className="text-[var(--muted)] mt-1">Browse by level, school, or semester. Open a course to access notes, PQs, and CBT.</p>
      </div>

      <div className="card p-4 flex flex-col md:flex-row gap-3 md:items-center">
        <input className="input md:max-w-sm" placeholder="Filter by code or title (wire client filter next)..." aria-label="Filter courses" />
        <div className="flex gap-2 flex-wrap">
          <span className="px-3 py-2 rounded-lg bg-indigo-600 text-white text-sm font-bold">All</span>
          {LEVELS.map((l) => (
            <span key={l} className="px-3 py-2 rounded-lg border bg-[var(--bg-elev)] text-sm font-semibold text-[var(--muted)]">{l}</span>
          ))}
        </div>
        <div className="md:ml-auto text-sm text-[var(--soft)]">{COURSES.length} courses</div>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {COURSES.map((c) => <CourseCard key={c.code} course={c} />)}
      </div>
    </div>
  );
}
