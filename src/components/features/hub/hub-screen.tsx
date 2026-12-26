"use client";
import { Icon } from '@/components/icons'
import { ScreenHeading } from '@/components/layout/screen-heading'
import { CourseCard } from '@/components/features/courses/course-card'
import { catalog as demoCatalog, stored, type Course, type Note, type Profile } from '@/lib/demo-data'
import { gpaSavedKey, type GpaState } from '@/lib/gpa'
import { btn, gold, quiet } from '@/lib/ui-styles'

export function HubScreen({
  catalog = demoCatalog,
  profile,
  lastNote,
  recentNotes,
  days,
  examDateLabel,
  saved,
  onToggleBookmark,
  onOpenNote,
  onOpenCourse,
  onNavigate,
  onSelectTool,
}: {
  catalog?: Course[]
  profile: Profile
  lastNote: Note
  recentNotes: string[]
  days: number
  examDateLabel: string
  saved: string[]
  onToggleBookmark: (code: string) => void
  onOpenNote: (note: Note) => void
  onOpenCourse: (c: Course, tab?: number) => void
  onNavigate: (to: 'cbt') => void
  onSelectTool: (tool: 'CGPA calculator' | 'Offline library') => void
}) {
  const { school, department, level, semester } = profile
  const pinned = catalog.filter(c => saved.includes(c.code) && c.level === level && c.semester === semester && (c.school === 'All' || c.school === school))
  const gpaScope = { school, department, level, semester }
  const gpaSaved = stored<{ state?: GpaState }>(gpaSavedKey(gpaScope), {})
  const target = gpaSaved.state?.target.cgpa
  const highCreditCourses = catalog.filter(c => c.units >= 3 && c.level === level && c.semester === semester)
  return <>
    <ScreenHeading label={`${school} / ${level}`} title="My Hub" desc={`${department} · ${semester} semester`} monoLabel />
    <article className="mb-3 flex min-h-12 items-center justify-between gap-3 rounded-xl border border-gold/60 bg-warm px-3 py-2 text-warm-ink"><span className="flex items-center gap-2 text-xs font-extrabold tracking-wider"><Icon name="clock" size={16} /> EXAM COUNTDOWN</span><span className="text-sm font-extrabold tabular-nums">{days} days · {examDateLabel}</span></article>
    <div className="grid gap-3 @min-[620px]:grid-cols-[minmax(0,1.4fr)_minmax(220px,.6fr)]">
      <article className="relative isolate grid content-start justify-items-start gap-2 rounded-2xl border border-indigo-400/30 bg-[linear-gradient(125deg,#1e1b4b,#3b2d73)] p-4 text-white sm:p-5"><span className="inline-flex items-center gap-2 rounded-full border border-indigo-300/40 bg-[#504285] px-2.5 py-1 text-xs font-extrabold"><Icon name="book" size={14} /> CONTINUE STUDYING</span><div><h3 className="text-lg leading-snug font-extrabold">{lastNote.title}</h3><p className="mt-1 text-xs text-indigo-100">{lastNote.courseCode ?? 'MTH101'} · {recentNotes.length ? 'Last opened note' : 'Study note'}</p></div><button className={`${gold} min-h-9 py-1.5`} onClick={() => onOpenNote(lastNote)}>Resume reading <Icon name="arrow" size={16} /></button></article>
      <article className={`${quiet} rounded-2xl border border-line bg-paper p-4`}><h3 className="mb-2 font-extrabold text-ink">Weak topics</h3><div className="flex flex-wrap gap-1.5"><span className="rounded-full bg-error px-2 py-1 text-xs font-bold text-error-ink">Limits</span><span className="rounded-full bg-warm px-2 py-1 text-xs font-bold text-warm-ink">Sets</span></div><button className={`${btn} mt-3 w-full justify-center`} onClick={() => onNavigate('cbt')}>Fix weak topics</button></article>
    </div>
    <div className="mt-4 grid grid-cols-2 gap-2 @min-[760px]:grid-cols-4">{[{ label: 'CBT practice', icon: 'zap', action: () => onNavigate('cbt') }, { label: 'Past questions', icon: 'file', action: () => onOpenCourse(catalog[0], 1) }, { label: 'CGPA calculator', icon: 'tools', action: () => onSelectTool('CGPA calculator') }, { label: 'Offline downloads', icon: 'download', action: () => onSelectTool('Offline library') }].map(t => <button className={`${btn} justify-start bg-paper text-left`} key={t.label} onClick={t.action}><span className="shrink-0"><Icon name={t.icon} /></span>{t.label}</button>)}</div>
    {(target || highCreditCourses.length > 0) && <section className="mt-4 rounded-2xl border border-line bg-paper p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-extrabold">Grade strategy</h3>{target ? <span className="rounded-full bg-success px-2.5 py-1 text-xs font-bold text-success-ink">Target CGPA {target}</span> : <span className="text-xs text-muted">Set a target in Tools</span>}</div>{highCreditCourses.length > 0 && <p className="mt-2 text-sm text-muted">Protect your CGPA in high-impact 3-unit courses: {highCreditCourses.map(c => c.code).join(', ')}.</p>}</section>}
    <h3 className="mt-5 mb-2 font-extrabold">Pinned this semester</h3><div className="grid gap-3 @min-[580px]:grid-cols-2">{pinned.map(c => <CourseCard key={c.code} c={c} saved={saved.includes(c.code)} onToggleBookmark={() => onToggleBookmark(c.code)} onOpen={() => onOpenCourse(c)} />)}</div>
    {!pinned.length && <p className={quiet}>No pinned demo courses for this profile.</p>}
  </>
}
