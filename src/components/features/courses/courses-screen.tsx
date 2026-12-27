"use client";
import { ScreenHeading } from '@/components/layout/screen-heading'
import { CourseCard } from '@/components/features/courses/course-card'
import { FilterPill } from '@/components/ui/filter-pill'
import { levels, schools, type Course } from '@/lib/demo-data'
import type { RankedCourse } from '@/lib/search'
import { btn, card, field, quiet } from '@/lib/ui-styles'

export type CourseFilter = { school: string; level: string; semester: string }

export function CoursesScreen({
  query,
  onQueryChange,
  filter,
  onFilterChange,
  matches,
  materialCounts = {},
  saved,
  onToggleBookmark,
  onOpenCourse,
  onBrowse,
}: {
  query: string
  onQueryChange: (value: string) => void
  filter: CourseFilter
  onFilterChange: (next: CourseFilter) => void
  matches: RankedCourse<Course>[]
  materialCounts?: Record<string, number>
  saved: string[]
  onToggleBookmark: (code: string) => void
  onOpenCourse: (c: Course) => void
  onBrowse: () => void
}) {
  return <>
    <ScreenHeading label="Course directory" title="Find your courses" desc="Search by code, title, or topic — small typos and missing spaces are fine." />
    <label className="mb-3 block"><span className="sr-only">Search courses</span><input type="search" placeholder="e.g. MTH101, elementary math, chm 101" className={field} value={query} onChange={e => onQueryChange(e.target.value)} /></label>
    {([{ key: 'level', items: ['All levels', ...levels] }, { key: 'school', items: ['All schools', ...schools] }, { key: 'semester', items: ['All semesters', '1st', '2nd'] }] as const).map(g => <div key={g.key} role="group" aria-label={`Filter by ${g.key}`} className="mb-2 flex flex-wrap gap-1.5">{g.items.map(v => <FilterPill key={v} active={filter[g.key] === v} click={() => onFilterChange({ ...filter, [g.key]: v })}>{v}</FilterPill>)}</div>)}
    <p className={`my-3 ${quiet}`} role="status">{matches.length} {matches.length === 1 ? 'course' : 'courses'}{query.trim() ? ' matching your search' : ''}</p>
    <div className="grid gap-3 @min-[590px]:grid-cols-2 @min-[880px]:grid-cols-3">{matches.map(({ course, reason }) => <div key={course.code} className="grid gap-1">
      <CourseCard c={course} saved={saved.includes(course.code)} materialCount={materialCounts[course.code]} onToggleBookmark={() => onToggleBookmark(course.code)} onOpen={() => onOpenCourse(course)} />
      {query.trim() && <p className="px-1 text-[11px] font-bold text-muted">{reason}</p>}
    </div>)}</div>
    {!matches.length && <div className={card}>No courses match “{query.trim()}”. <button className={btn} onClick={onBrowse}>Clear filters</button></div>}
  </>
}
