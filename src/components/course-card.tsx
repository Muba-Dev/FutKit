import Link from "next/link";
import { BookOpen, FileText, FlaskConical } from "lucide-react";
import type { Course } from "@/lib/data";

export function CourseCard({ course }: { course: Course }) {
  return (
    <Link href={`/courses/${course.code.toLowerCase()}`} className="card p-5 block hover:-translate-y-0.5 hover:shadow-lg transition-all">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <div className="font-mono text-[13px] font-bold text-indigo-600 dark:text-indigo-300 mb-1">{course.code}</div>
          <h3 className="font-bold text-[15px] leading-snug">{course.title}</h3>
        </div>
        <span className="badge-navy shrink-0">{course.level}</span>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-[var(--soft)] mb-4">
        <span className="inline-flex items-center gap-1.5"><FileText size={14} /> {course.materials} materials</span>
        <span className="inline-flex items-center gap-1.5"><BookOpen size={14} /> {course.pqs} PQs</span>
        <span className="inline-flex items-center gap-1.5"><FlaskConical size={14} /> {course.units} units</span>
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className={course.hasCbt ? "badge-green" : "badge-amber"}>{course.hasCbt ? "CBT ready" : "Notes ready"}</span>
        <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-300">Open course →</span>
      </div>
    </Link>
  );
}
