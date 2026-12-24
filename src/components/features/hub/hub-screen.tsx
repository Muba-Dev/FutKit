"use client";
import { Icon } from '@/components/icons'
import { ScreenHeading } from '@/components/layout/screen-heading'
import { CourseCard } from '@/components/features/courses/course-card'
import { catalog, type Course, type Note, type Profile } from '@/lib/demo-data'
import { btn, gold, quiet } from '@/lib/ui-styles'

export function HubScreen({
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
  return <>
    <ScreenHeading label={`${school} / ${level}`} title="My Hub" desc={`${department} · ${semester} semester`} monoLabel />
    <div className="grid gap-3 @min-[620px]:grid-cols-2">
      <article className="relative isolate grid content-start justify-items-start gap-3 rounded-2xl border border-indigo-400/30 bg-[linear-gradient(125deg,#1e1b4b,#3b2d73)] p-5 text-white sm:p-6"><div aria-hidden="true" className="pointer-events-none absolute right-4 bottom-3 -z-10 rotate-[-12deg] text-indigo-300/20"><Icon name="book" size={115} /></div><span className="inline-flex items-center gap-2 rounded-full border border-indigo-300/40 bg-[#504285] px-3 py-1 text-xs leading-5 font-extrabold text-white"><Icon name="book" size={14} /> CONTINUE STUDYING</span><div><h3 className="text-xl leading-snug font-extrabold">{lastNote.title}</h3><p className="mt-1 text-sm leading-5 text-indigo-100">MTH101 · {recentNotes.length ? 'Last opened note' : 'Study note'}</p></div><button className={gold} onClick={() => onOpenNote(lastNote)}>Resume reading <Icon name="arrow" size={16} /></button></article>
      <article className="relative isolate grid content-start justify-items-start gap-3 rounded-2xl border border-gold/60 bg-warm p-5 text-warm-ink sm:p-6"><div aria-hidden="true" className="pointer-events-none absolute right-3 bottom-3 -z-10 text-gold/22"><Icon name="clock" size={102} /></div><span className="inline-flex items-center gap-2 text-xs leading-5 font-extrabold tracking-wider"><Icon name="clock" size={16} /> EXAM COUNTDOWN</span><h3 className="text-3xl leading-tight font-extrabold tabular-nums">{days} <span className="text-xl leading-snug">days to exams</span></h3><p className="max-w-sm text-sm leading-6">Planning example: {examDateLabel}. Check the official timetable for your dates.</p></article>
    </div>
    <div className="mt-4 grid grid-cols-2 gap-2 @min-[760px]:grid-cols-4">{[{ label: 'CBT practice', icon: 'zap', action: () => onNavigate('cbt') }, { label: 'Past questions', icon: 'file', action: () => onOpenCourse(catalog[0], 1) }, { label: 'CGPA calculator', icon: 'tools', action: () => onSelectTool('CGPA calculator') }, { label: 'Offline downloads', icon: 'download', action: () => onSelectTool('Offline library') }].map(t => <button className={`${btn} justify-start bg-paper text-left`} key={t.label} onClick={t.action}><span className="shrink-0"><Icon name={t.icon} /></span>{t.label}</button>)}</div>
    <h3 className="mt-5 mb-2 font-extrabold">Pinned this semester</h3><div className="grid gap-3 @min-[580px]:grid-cols-2">{pinned.map(c => <CourseCard key={c.code} c={c} saved={saved.includes(c.code)} onToggleBookmark={() => onToggleBookmark(c.code)} onOpen={() => onOpenCourse(c)} />)}</div>
    {!pinned.length && <p className={quiet}>No pinned demo courses for this profile.</p>}
  </>
}
