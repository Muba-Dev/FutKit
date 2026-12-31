"use client";
import { Icon } from '@/components/icons'
import { ScreenHeading } from '@/components/layout/screen-heading'
import { FutKitBadge } from '@/components/ui/futkit-badge'
import { CourseCard } from '@/components/features/courses/course-card'
import { catalog as demoCatalog, stored, type Course, type Note, type Profile } from '@/lib/demo-data'
import type { TopicScore } from '@/lib/cbt-history'
import type { ResumeTarget } from '@/lib/reader-offline'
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
  materialCounts = {},
  resumeTarget,
  weakTopics = [],
  attemptCount = 0,
  returning = false,
  onToggleBookmark,
  onOpenNote,
  onOpenCourse,
  onResumeFile,
  onFixWeakTopic,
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
  materialCounts?: Record<string, number>
  resumeTarget: ResumeTarget | null
  weakTopics?: TopicScore[]
  attemptCount?: number
  returning?: boolean
  onToggleBookmark: (code: string) => void
  onOpenNote: (note: Note) => void
  onOpenCourse: (c: Course, tab?: number) => void
  onResumeFile: (target: ResumeTarget) => void
  onFixWeakTopic: (topic: string) => void
  onNavigate: (to: 'cbt') => void
  onSelectTool: (tool: 'CGPA calculator' | 'Offline library') => void
}) {
  const { school, department, level, semester } = profile
  const pinned = catalog.filter(c => saved.includes(c.code) && c.level === level && c.semester === semester && (c.school === 'All' || c.school === school))
  const otherPinned = catalog.filter(c => saved.includes(c.code) && !pinned.includes(c))
  const gpaScope = { school, department, level, semester }
  const gpaSaved = stored<{ state?: GpaState }>(gpaSavedKey(gpaScope), {})
  const target = gpaSaved.state?.target.cgpa
  const highCreditCourses = catalog.filter(c => c.units >= 3 && c.level === level && c.semester === semester)
  const verifiedCount = Object.values(materialCounts).reduce((sum, n) => sum + n, 0)
  return <>
    <ScreenHeading
      label={`${school} / ${level}`}
      title={returning ? 'Welcome back to My Hub' : 'Start here · My Hub'}
      desc={returning
        ? `${department} · ${semester} semester · Pick up where you left off`
        : `${department} · ${semester} semester · Pin courses and resume your study files`}
      monoLabel
    />
    <article className="mb-3 flex min-h-12 flex-wrap items-center justify-between gap-2 rounded-xl border border-gold/60 bg-warm px-3 py-2 text-warm-ink"><span className="flex items-center gap-2 text-xs font-extrabold tracking-wider"><Icon name="clock" size={16} /> EXAM COUNTDOWN</span><span className="text-sm font-extrabold tabular-nums">{days} days · {examDateLabel}</span></article>
    <div className="grid gap-3 @min-[620px]:grid-cols-[minmax(0,1.4fr)_minmax(220px,.6fr)]">
      <article className="relative isolate grid content-start justify-items-start gap-2 rounded-2xl border border-indigo-400/30 bg-[linear-gradient(125deg,#1e1b4b,#3b2d73)] p-4 text-white sm:p-5">
        <span className="inline-flex items-center gap-2 rounded-full border border-indigo-300/40 bg-[#504285] px-2.5 py-1 text-xs font-extrabold"><Icon name={resumeTarget ? 'file' : 'book'} size={14} /> {resumeTarget ? 'CONTINUE READING' : 'CONTINUE STUDYING'}</span>
        <div>
          <h3 className="text-lg leading-snug font-extrabold">{resumeTarget ? resumeTarget.title : lastNote.title}</h3>
          <p className="mt-1 text-xs text-indigo-100">{resumeTarget
            ? `${resumeTarget.courseCode || 'Verified file'} · Page ${resumeTarget.lastPage} of ${resumeTarget.totalPages || '?'} · Full original file`
            : `${lastNote.courseCode ?? 'MTH101'} · ${recentNotes.length ? 'Last opened note' : 'Study note'}`}</p>
        </div>
        {resumeTarget
          ? <button className={`${gold} min-h-9 py-1.5`} onClick={() => onResumeFile(resumeTarget)}>Resume page {resumeTarget.lastPage} <Icon name="arrow" size={16} /></button>
          : <button className={`${gold} min-h-9 py-1.5`} onClick={() => onOpenNote(lastNote)}>Resume reading <Icon name="arrow" size={16} /></button>}
        {resumeTarget && recentNotes.length > 0 && <button className="text-xs font-bold text-indigo-100 underline underline-offset-2" onClick={() => onOpenNote(lastNote)}>Or open your last note: {lastNote.title}</button>}
      </article>
      <article className={`${quiet} rounded-2xl border border-line bg-paper p-4`}>
        <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-extrabold text-ink">Topic scorecard</h3><FutKitBadge tone={attemptCount ? 'green' : 'neutral'}>{attemptCount} {attemptCount === 1 ? 'attempt' : 'attempts'}</FutKitBadge></div>
        {weakTopics.length
          ? <>
            <p className="mt-1 text-xs">From your CBT results — weakest first:</p>
            <div className="mt-2 flex flex-wrap gap-1.5">{weakTopics.map(t => <button key={t.topic} title={`${t.topic}: ${t.percent}% accuracy (${t.correct}/${t.total})`} className="rounded-full bg-error px-2 py-1 text-xs font-bold text-error-ink hover:opacity-80" onClick={() => onFixWeakTopic(t.topic)}>{t.topic} · {t.percent}%</button>)}</div>
            <button className={`${btn} mt-3 w-full justify-center`} onClick={() => onNavigate('cbt')}>Practice weak topics</button>
          </>
          : <>
            <p className="mt-2 text-xs">Complete a CBT to see your topic accuracy and target the topics you missed.</p>
            <button className={`${btn} mt-3 w-full justify-center`} onClick={() => onNavigate('cbt')}>Take a quick CBT</button>
          </>}
      </article>
    </div>
    <div className="mt-3 grid grid-cols-3 gap-2">
      {[{ label: 'Verified files', value: verifiedCount }, { label: 'Pinned courses', value: saved.length }, { label: 'CBT attempts', value: attemptCount }].map(s => <div key={s.label} className="rounded-xl border border-line bg-paper px-3 py-2 text-center"><p className="text-lg font-extrabold tabular-nums">{s.value}</p><p className="text-[11px] font-bold text-muted">{s.label}</p></div>)}
    </div>
    <div className="mt-3 grid grid-cols-2 gap-2 @min-[760px]:grid-cols-4">{(() => {
      const focusCourse = pinned[0] ?? otherPinned[0] ?? catalog.find(c => (materialCounts[c.code] ?? 0) > 0) ?? catalog.find(c => c.cbt) ?? catalog[0]
      return [{ label: 'CBT practice', icon: 'zap', action: () => onOpenCourse(focusCourse, 2) }, { label: 'Past questions', icon: 'file', action: () => onOpenCourse(focusCourse, 1) }, { label: 'CGPA calculator', icon: 'tools', action: () => onSelectTool('CGPA calculator') }, { label: 'Offline downloads', icon: 'download', action: () => onSelectTool('Offline library') }].map(t => <button className={`${btn} justify-start bg-paper text-left`} key={t.label} onClick={t.action}><span className="shrink-0"><Icon name={t.icon} /></span>{t.label}</button>)
    })()}</div>
    {(target || highCreditCourses.length > 0) && <section className="mt-4 rounded-2xl border border-line bg-paper p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-extrabold">Grade strategy</h3>{target ? <span className="rounded-full bg-success px-2.5 py-1 text-xs font-bold text-success-ink">Target CGPA {target}</span> : <span className="text-xs text-muted">Set a target in Tools</span>}</div>{highCreditCourses.length > 0 && <p className="mt-2 text-sm text-muted">Protect your CGPA in high-impact 3-unit courses: {highCreditCourses.map(c => c.code).join(', ')}.</p>}</section>}
    <h3 className="mt-5 mb-2 font-extrabold">Pinned this semester</h3>
    <div className="grid gap-3 @min-[580px]:grid-cols-2">{pinned.map(c => <CourseCard key={c.code} c={c} saved={saved.includes(c.code)} materialCount={materialCounts[c.code]} onToggleBookmark={() => onToggleBookmark(c.code)} onOpen={() => onOpenCourse(c)} />)}</div>
    {!pinned.length && <p className={quiet}>No pinned courses for {level}, {semester} semester yet. Browse the course directory and tap the bookmark on any course.</p>}
    {otherPinned.length > 0 && <>
      <h3 className="mt-4 mb-2 font-extrabold">Other pinned courses</h3>
      <div className="grid gap-3 @min-[580px]:grid-cols-2">{otherPinned.map(c => <CourseCard key={c.code} c={c} saved materialCount={materialCounts[c.code]} onToggleBookmark={() => onToggleBookmark(c.code)} onOpen={() => onOpenCourse(c)} />)}</div>
    </>}
  </>
}
