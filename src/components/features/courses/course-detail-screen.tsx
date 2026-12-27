"use client";
import { useState } from 'react'
import { Icon } from '@/components/icons'
import { ScreenHeading } from '@/components/layout/screen-heading'
import { FutKitBadge } from '@/components/ui/futkit-badge'
import { catalog as demoCatalog, noteSize, notes, questions, tabs, type Course, type Note } from '@/lib/demo-data'
import type { DbMaterial } from '@/lib/supabase/queries'
import { MaterialCardActions } from '@/components/features/courses/material-card-actions'
import { btn, card, primary, quiet } from '@/lib/ui-styles'

function fileSizeLabel(bytes: number | null | undefined) {
  if (!bytes) return ''
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function CourseEmptyState({
  icon,
  title,
  description,
  primaryLabel,
  onPrimary,
  secondaryLabel,
  onSecondary,
}: {
  icon: string
  title: string
  description: string
  primaryLabel?: string
  onPrimary?: () => void
  secondaryLabel?: string
  onSecondary?: () => void
}) {
  return <div className="rounded-2xl border border-dashed border-line bg-soft/50 p-6 text-center">
    <span className="mx-auto grid size-12 place-items-center rounded-xl bg-paper text-muted"><Icon name={icon} size={22} /></span>
    <h3 className="mt-3 text-base font-extrabold">{title}</h3>
    <p className={`mx-auto mt-1 max-w-md ${quiet}`}>{description}</p>
    <div className="mt-4 flex flex-wrap justify-center gap-2">
      {primaryLabel && onPrimary && <button className={primary} onClick={onPrimary}>{primaryLabel}</button>}
      {secondaryLabel && onSecondary && <button className={btn} onClick={onSecondary}>{secondaryLabel}</button>}
    </div>
  </div>
}

export function CourseDetailScreen({
  catalog = demoCatalog,
  liveMaterials = [],
  course,
  tab,
  onTabChange,
  offline,
  saving,
  offlineMessage,
  attempts,
  cbtStage,
  onOpenCourse,
  onOpenNote,
  onSaveNote,
  onPractice,
  onBrowse,
}: {
  catalog?: Course[]
  liveMaterials?: DbMaterial[]
  course: Course
  tab: number
  onTabChange: (tab: number) => void
  offline: Record<string, string>
  saving: string
  offlineMessage: string
  attempts: number[]
  cbtStage: 'intro' | 'active' | 'results'
  onOpenCourse: (c: Course, tab?: number) => void
  onOpenNote: (note: Note) => void
  onSaveNote: (note: Note) => void
  onPractice: () => void
  onBrowse: () => void
}) {
  const [hintOpen, setHintOpen] = useState<Record<string, boolean>>({})
  const [solutionOpen, setSolutionOpen] = useState<Record<string, boolean>>({})
  const courseNotes = notes.filter(n => n.courseCode ? n.courseCode === course.code : course.code === 'MTH101')
  const courseQuestions = questions.filter(q => q.courseCode ? q.courseCode === course.code : course.code === 'MTH101')
  const verifiedFiles = liveMaterials.filter(m =>
    tab === 0 ? m.type === 'note' || m.type === 'revision' : tab === 1 && m.type === 'past_question'
  )
  const starter = catalog.find(c => c.code === 'MTH101') ?? catalog[0]
  const pastQuestions = courseQuestions.length === 0 ? [] : [
    { id: 'pq-2024', year: '2023/24', prompt: course.code === 'MTH101' ? 'Evaluate lim(x→2) (x² − 4)/(x − 2).' : course.code === 'COS101' ? 'Convert decimal 13 to binary.' : 'Calculate the mass of 2 mol of CO₂ (Mr = 44).', hint: course.code === 'MTH101' ? 'Look for a common factor; direct substitution gives 0/0.' : course.code === 'COS101' ? 'Repeatedly divide by 2 and retain remainders.' : 'Use mass = amount × molar mass.', solution: course.code === 'MTH101' ? 'Factor x² − 4 = (x − 2)(x + 2). Cancel x − 2, then substitute x = 2 to obtain 4.' : course.code === 'COS101' ? 'Division remainders for 13 are 1, 0, 1, 1. Reading upward gives 1101₂.' : 'Use mass = amount × molar mass = 2 × 44 = 88 g.' },
    { id: 'pq-2023', year: '2022/23', prompt: courseQuestions[1]?.prompt ?? 'Explain the main idea from the starter topic.', hint: 'Identify the key definition or formula before substituting values.', solution: courseQuestions[1]?.explain ?? 'Use the worked definition in the lecture note.' },
  ]
  return <>
    <ScreenHeading label={course.code} title={course.title} desc={`FUTKIT course hub · ${course.level} · ${course.semester} semester · ${course.units} credit units`} monoLabel />
    <div role="group" aria-label="Course sections" className="mb-5 grid grid-cols-2 gap-1 rounded-2xl border border-line bg-paper p-1.5 @min-[690px]:grid-cols-4">{tabs.map((t, i) => <button key={t} aria-pressed={i === tab} onClick={() => onTabChange(i)} className={`flex min-h-12 items-center justify-center gap-2 rounded-xl px-2 text-sm font-extrabold ${i === tab ? 'bg-brand-active text-white [[data-theme=dark]_&]:text-brand' : 'text-muted hover:bg-soft'}`}><span className="hidden shrink-0 sm:inline"><Icon name={['file', 'book', 'zap', 'layers'][i]} size={16} /></span>{t}</button>)}</div>
    {tab === 0 && <div className="grid gap-3">
      {courseNotes.map(n => <article key={n.id} className={`${card} flex flex-wrap items-center justify-between gap-3`}><div className="flex items-center gap-3"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-soft"><Icon name="file" /></span><div><h3 className="font-extrabold">{n.title}</h3><p className={quiet}>{n.week} · {n.topic ? `${n.topic} · ` : ''}{noteSize(n)}</p></div></div><div className="flex flex-wrap items-center gap-2"><button className={btn} onClick={() => onOpenNote(n)}>{offline[n.id] ? 'Read saved note' : 'Read summary'}</button>{offline[n.id] ? <FutKitBadge tone="green"><Icon name="check" size={15} /> Saved offline</FutKitBadge> : <button className={btn} disabled={!!saving} onClick={() => void onSaveNote(n)}><Icon name="download" />{saving === n.id ? 'Saving…' : 'Save offline'}</button>}</div></article>)}
      {verifiedFiles.length > 0 && <div className="grid gap-2 border-t border-line pt-3">
        <p className="text-xs font-extrabold uppercase tracking-wider text-muted">Verified FUTKIT library files</p>
        {verifiedFiles.map(m => <article key={m.id} className={`${card} flex flex-wrap items-center justify-between gap-3`}>
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-soft"><Icon name="file" /></span>
            <div className="min-w-0">
              <h3 className="break-words font-extrabold">{m.title}</h3>
              <p className={quiet}>{[
                m.session,
                m.semester ? `${m.semester} semester` : '',
                m.topic,
                fileSizeLabel(m.file_size_bytes),
              ].filter(Boolean).join(' · ') || 'Verified study resource'}</p>
            </div>
          </div>
          <MaterialCardActions material={m} courseCode={course.code} />
        </article>)}
      </div>}
      {!courseNotes.length && !verifiedFiles.length && <CourseEmptyState
        icon="file"
        title={`No verified notes for ${course.code} yet`}
        description="Verified lecture notes and handouts for this course will appear here as soon as a course rep uploads them and an admin checks them."
        primaryLabel="Check solved questions"
        onPrimary={() => onTabChange(1)}
        secondaryLabel="Browse courses"
        onSecondary={onBrowse}
      />}
      <p role="status" className={quiet}>{offlineMessage}</p>
    </div>}
    {tab === 1 && <div className="grid gap-3">{pastQuestions.map(pq => <article className={`${card} grid gap-3`} key={pq.id}><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-extrabold">{pq.year} solved paper</h3><FutKitBadge tone="gold">{courseQuestions.find(q => q.prompt === pq.prompt)?.topic ?? courseQuestions[0]?.topic ?? 'General'}</FutKitBadge></div><p className="text-sm font-bold">{pq.prompt}</p><button className={btn} aria-expanded={!!hintOpen[pq.id]} onClick={() => setHintOpen(v => ({ ...v, [pq.id]: !v[pq.id] }))}>{hintOpen[pq.id] ? 'Hide hint' : 'Show hint first'}</button>{hintOpen[pq.id] && <p className="rounded-xl bg-warm p-3 text-sm text-warm-ink"><b>Hint:</b> {pq.hint}</p>}<button className={primary} aria-expanded={!!solutionOpen[pq.id]} onClick={() => setSolutionOpen(v => ({ ...v, [pq.id]: !v[pq.id] }))}>{solutionOpen[pq.id] ? 'Hide step-by-step solution' : 'Reveal full step-by-step solution'}</button>{solutionOpen[pq.id] && <div className="rounded-xl bg-soft p-4 text-sm leading-7"><b>Step-by-step:</b> {pq.solution}</div>}</article>)}
      {verifiedFiles.length > 0 && <div className="grid gap-2 border-t border-line pt-3">
        <p className="text-xs font-extrabold uppercase tracking-wider text-muted">Verified past-question papers</p>
        {verifiedFiles.map(m => <article key={m.id} className={`${card} flex flex-wrap items-center justify-between gap-3`}>
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-soft"><Icon name="book" /></span>
            <div className="min-w-0">
              <h3 className="break-words font-extrabold">{m.title}</h3>
              <p className={quiet}>{[
                m.session,
                m.semester ? `${m.semester} semester` : '',
                m.topic,
                fileSizeLabel(m.file_size_bytes),
              ].filter(Boolean).join(' · ') || 'Verified past question'}</p>
            </div>
          </div>
          <MaterialCardActions material={m} courseCode={course.code} />
        </article>)}
      </div>}
      {!pastQuestions.length && !verifiedFiles.length && <CourseEmptyState
        icon="book"
        title={`No solved past questions for ${course.code} yet`}
        description="When verified past-question papers are uploaded for this course, you can read them inline or save them offline here."
        primaryLabel="Check notes & handouts"
        onPrimary={() => onTabChange(0)}
        secondaryLabel="Browse courses"
        onSecondary={onBrowse}
      />}
    </div>}
    {tab === 2 && (courseQuestions.length > 0 ? <article className={card}><h3 className="font-bold">{course.code} question bank</h3><p className={`my-2 ${quiet}`}>{courseQuestions.length} starter CBT questions · {courseQuestions.map(q => q.topic).filter((v, i, a) => a.indexOf(v) === i).join(', ')}{attempts.length > 0 ? ` · ${attempts.length} attempts recorded` : ''}</p><button className={primary} onClick={onPractice}>{cbtStage === 'active' ? 'Resume test' : cbtStage === 'results' ? 'Open results' : 'Set up practice'}</button></article> : <CourseEmptyState
      icon="zap"
      title={`No CBT questions for ${course.code} yet`}
      description="This course does not have a starter question bank. Try the MTH101 CBT simulator while verified questions are prepared."
      primaryLabel={`Try ${starter?.code ?? 'MTH101'} CBT`}
      onPrimary={() => onOpenCourse(starter ?? catalog[0], 2)}
      secondaryLabel="Browse courses"
      onSecondary={onBrowse}
    />)}
    {tab === 3 && (course.code === 'MTH101' ? <div className="grid gap-3 @min-[610px]:grid-cols-3">{[{ title: 'Continuous functions', rule: 'lim x → a f(x) = f(a)' }, { title: 'Quadratic roots', rule: 'x = (−b ± √(b² − 4ac)) / 2a' }, { title: 'Intersection', rule: 'A ∩ B = {x : x ∈ A and x ∈ B}' }].map(f => <article key={f.title} className={card}><h3 className="font-bold">{f.title}</h3><p className="mt-2 break-words font-mono text-sm">{f.rule}</p></article>)}</div> : <CourseEmptyState
      icon="layers"
      title={`No revision sheet for ${course.code} yet`}
      description="Revision sheets are uploaded by course reps and published after admin verification. Check Notes & handouts for anything already verified."
      primaryLabel="Check notes & handouts"
      onPrimary={() => onTabChange(0)}
      secondaryLabel="Browse courses"
      onSecondary={onBrowse}
    />)}
  </>
}
