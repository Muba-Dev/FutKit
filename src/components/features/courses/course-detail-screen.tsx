"use client";
import { Icon } from '@/components/icons'
import { ScreenHeading } from '@/components/layout/screen-heading'
import { FutKitBadge } from '@/components/ui/futkit-badge'
import { catalog, noteSize, notes, questions, tabs, type Course, type Note } from '@/lib/demo-data'
import { btn, card, primary, quiet } from '@/lib/ui-styles'

export function CourseDetailScreen({
  course,
  tab,
  onTabChange,
  online,
  offline,
  saving,
  offlineMessage,
  attempts,
  cbtStage,
  onOpenCourse,
  onOpenNote,
  onSaveNote,
  onPractice,
}: {
  course: Course
  tab: number
  onTabChange: (tab: number) => void
  online: boolean
  offline: Record<string, string>
  saving: string
  offlineMessage: string
  attempts: number[]
  cbtStage: 'intro' | 'active' | 'results'
  onOpenCourse: (c: Course, tab?: number) => void
  onOpenNote: (note: Note) => void
  onSaveNote: (note: Note) => void
  onPractice: () => void
}) {
  return <>
    <ScreenHeading label={course.code} title={course.title} desc={`FUTKIT course hub · ${course.level} · ${course.semester} semester · ${course.units} credit units`} monoLabel />
    <div role="group" aria-label="Course sections" className="mb-5 grid grid-cols-2 gap-1 rounded-2xl border border-line bg-paper p-1.5 @min-[690px]:grid-cols-4">{tabs.map((t, i) => <button key={t} aria-pressed={i === tab} onClick={() => onTabChange(i)} className={`flex min-h-12 items-center justify-center gap-2 rounded-xl px-2 text-sm font-extrabold ${i === tab ? 'bg-brand-active text-white [[data-theme=dark]_&]:text-brand' : 'text-muted hover:bg-soft'}`}><span className="hidden shrink-0 sm:inline"><Icon name={['file', 'book', 'zap', 'layers'][i]} size={16} /></span>{t}</button>)}</div>
    {!course.cbt ? <div className={card}>No sample content for {course.code}. Open MTH101 to try all four sections. <button className={btn} onClick={() => onOpenCourse(catalog[0], tab)}>Open MTH101</button></div> : <>
      {tab === 0 && <div className="grid gap-3">
        {notes.map(n => <article key={n.id} className={`${card} flex flex-wrap items-center justify-between gap-3`}><div className="flex items-center gap-3"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-soft"><Icon name="file" /></span><div><h3 className="font-extrabold">{n.title}</h3><p className={quiet}>{n.week} · {noteSize(n)}</p></div></div><div className="flex flex-wrap items-center gap-2"><button className={btn} onClick={() => onOpenNote(n)}>{online ? 'Read online' : 'Read note'}</button>{offline[n.id] ? <FutKitBadge tone="green"><Icon name="check" size={15} /> Saved offline</FutKitBadge> : <button className={btn} disabled={!!saving} onClick={() => void onSaveNote(n)}><Icon name="download" />{saving === n.id ? 'Saving…' : 'Save offline'}</button>}</div></article>)}
        <p role="status" className={quiet}>{offlineMessage}</p>
      </div>}
      {tab === 1 && <div className="grid gap-3">{['2023/24', '2022/23'].map((year, i) => <details className={`${card} group`} key={year}><summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 py-2 font-extrabold"><span>{year} academic session</span><span className="text-sm text-muted group-open:hidden">View solution +</span><span className="hidden text-sm text-muted group-open:inline">Hide solution −</span></summary><div className="mt-3 rounded-xl bg-soft p-4"><p>{i === 0 ? 'Evaluate the limit of (x² − 4)/(x − 2) as x → 2.' : questions[i].prompt}</p><p className={`mt-2 ${quiet}`}>{questions[i].explain}</p></div></details>)}</div>}
      {tab === 2 && <article className={card}><h3 className="font-bold">MTH101 question bank</h3><p className={`my-2 ${quiet}`}>{questions.length} demo questions · Average score: {attempts.length ? `${Math.round(attempts.reduce((a, b) => a + b, 0) / attempts.length)}%` : 'No attempts yet'}</p><button className={primary} onClick={onPractice}>{cbtStage === 'active' ? 'Resume test' : cbtStage === 'results' ? 'Open results' : 'Set up practice'}</button></article>}
      {tab === 3 && <div className="grid gap-3 @min-[610px]:grid-cols-3">{[{ title: 'Continuous functions', rule: 'lim x → a f(x) = f(a)' }, { title: 'Quadratic roots', rule: 'x = (−b ± √(b² − 4ac)) / 2a' }, { title: 'Intersection', rule: 'A ∩ B = {x : x ∈ A and x ∈ B}' }].map(f => <article key={f.title} className={card}><h3 className="font-bold">{f.title}</h3><p className="mt-2 break-words font-mono text-sm">{f.rule}</p></article>)}</div>}
    </>}
  </>
}
