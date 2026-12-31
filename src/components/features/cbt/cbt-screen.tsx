"use client";
import { useEffect } from 'react'
import { Icon } from '@/components/icons'
import { ScreenHeading } from '@/components/layout/screen-heading'
import { FutKitBadge } from '@/components/ui/futkit-badge'
import type { AttemptRecord, TopicScore } from '@/lib/cbt-history'
import type { Question } from '@/lib/demo-data'
import { sourceReviewHref, type SourcedCbtQuestion } from '@/lib/cbt/question-bank'
import { btn, card, primary, quiet, tag } from '@/lib/ui-styles'

function ScoreRow({ entry, cumulative }: { entry: TopicScore; cumulative?: boolean }) {
  const tone = entry.percent >= 70 ? 'green' : entry.percent >= 40 ? 'gold' : 'red'
  return <div className="border-b border-line py-2 last:border-0">
    <div className="flex items-center justify-between gap-2 text-sm">
      <div><b>{entry.topic}</b><p className={quiet}>{cumulative ? 'Across recent attempts' : 'This test'} · {entry.percent}% accuracy</p></div>
      <FutKitBadge tone={tone}>{entry.correct}/{entry.total}</FutKitBadge>
    </div>
    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-soft" role="progressbar" aria-label={`${entry.topic} accuracy`} aria-valuenow={entry.percent} aria-valuemin={0} aria-valuemax={100}>
      <div className={`h-full rounded-full ${entry.percent >= 70 ? 'bg-emerald' : entry.percent >= 40 ? 'bg-gold' : 'bg-error'}`} style={{ width: `${entry.percent}%` }} />
    </div>
  </div>
}

export function CbtScreen({
  courseCode,
  courseTitle,
  questionCount,
  availableCourses,
  onSelectCourse,
  stage,
  mode,
  seconds,
  elapsedSeconds,
  showFeedback,
  test,
  idx,
  answers,
  flags,
  missed,
  score,
  sampleReview,
  onConfigure,
  onFinish,
  onSelectAnswer,
  onPrevious,
  onNext,
  onToggleFlag,
  onGoTo,
  onReview,
  onRetakeFailed,
  onRetakeMissed,
  onFixWeakTopic,
  onNewTest,
  onReportQuestion,
  mistakeCount,
  history = [],
  topicScores = [],
  autoSubmitted = false,
  questionSource = 'local',
  questionNotice = '',
}: {
  courseCode: string
  courseTitle: string
  questionCount: number
  availableCourses: Array<{ code: string; title: string; cbt: boolean }>
  onSelectCourse: (code: string) => void
  stage: 'intro' | 'active' | 'results'
  mode: string
  seconds: number
  elapsedSeconds: number
  showFeedback: boolean
  test: Question[]
  idx: number
  answers: Record<number, number>
  flags: number[]
  missed: Question[]
  score: number
  sampleReview: boolean
  onConfigure: () => void
  onFinish: () => void
  onSelectAnswer: (i: number) => void
  onPrevious: () => void
  onNext: () => void
  onToggleFlag: () => void
  onGoTo: (i: number) => void
  onReview: () => void
  onRetakeFailed: () => void
  onRetakeMissed: () => void
  onFixWeakTopic: (topic: string) => void
  onNewTest: () => void
  onReportQuestion: (question: Question) => void
  mistakeCount: number
  history?: AttemptRecord[]
  topicScores?: TopicScore[]
  autoSubmitted?: boolean
  questionSource?: 'supabase' | 'local'
  questionNotice?: string
}) {
  useEffect(() => {
    if (stage !== 'active') return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      const target = event.target
      if (target instanceof HTMLElement && (
        target.isContentEditable ||
        target.closest('input, textarea, select, [contenteditable="true"], dialog[open]')
      )) return

      const key = event.key.toLowerCase()
      if (/^[1-4]$/.test(key) || /^[a-d]$/.test(key)) {
        const optionIndex = /^[1-4]$/.test(key) ? Number(key) - 1 : key.charCodeAt(0) - 97
        if (optionIndex < test[idx]?.options.length) {
          event.preventDefault()
          onSelectAnswer(optionIndex)
        }
      } else if (key === 'f') {
        event.preventDefault()
        onToggleFlag()
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        if (idx > 0) onPrevious()
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        onNext()
      } else if (event.key === 'Enter' && answers[idx] !== undefined) {
        if (target instanceof HTMLElement && target.closest('button, a')) return
        event.preventDefault()
        onNext()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [stage, test, idx, answers, onSelectAnswer, onToggleFlag, onPrevious, onNext])

  if (stage === 'intro') return <>
    <ScreenHeading label="CBT simulator" title={`Practice for ${courseCode}`} desc="Choose instant feedback or a timed exam with no immediate answers. Built for FUTMINNA 100L courses." />
    <article className={card}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-extrabold">{courseTitle}</h3>
          <p className={`my-2 ${quiet}`}>{questionCount} question{questionCount === 1 ? '' : 's'} available · 1 minute/question exam mode · 40-question 100L practice target</p>
        </div>
        <label className="grid gap-1 text-xs font-bold text-muted">
          Course
          <select className="min-h-10 rounded-xl border border-line bg-paper px-3 text-sm font-semibold text-ink" value={courseCode} onChange={e => onSelectCourse(e.target.value)}>
            {availableCourses.filter(c => c.cbt).map(c => <option key={c.code} value={c.code}>{c.code} · {c.title}</option>)}
          </select>
        </label>
      </div>
      <div className="flex flex-wrap gap-2">
        <button className={primary} disabled={questionCount === 0} onClick={onConfigure}>Configure test <Icon name="arrow" size={16} /></button>
        {mistakeCount > 0 && <button className={btn} onClick={onRetakeMissed}>Retake missed questions <FutKitBadge tone="red">{mistakeCount}</FutKitBadge></button>}
        {history.length > 0 && <button className={btn} onClick={onReview}>View last results</button>}
      </div>
      {questionSource === 'local' && <p className="mt-3 rounded-xl border border-gold/40 bg-warm/60 p-3 text-xs font-bold text-warm-ink">{questionNotice || 'Showing local starter practice questions (draft/unverified). Verified Supabase questions will be used automatically when published for this course.'}{courseCode === 'MTH101' ? ' MTH101 is blocked for publication until the mapped source is confirmed (the current guide identifies MAT111, not MTH101).' : ''}</p>}
      {questionSource === 'supabase' && <p className="mt-3 rounded-xl border border-line bg-paper-2 p-3 text-xs font-bold text-muted">Verified question bank loaded from Supabase.</p>}
      {questionCount === 0 && <p className="mt-3 rounded-xl bg-warm p-3 text-sm font-bold text-warm-ink">No CBT questions are loaded for this course yet. Add a verified 100L question bank for this course to enable practice.</p>}
    </article>
    {topicScores.length > 0 && <article className={`${card} mt-3`}>
      <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-extrabold">Topic scorecard</h3><FutKitBadge tone="neutral">{history.length} recorded {history.length === 1 ? 'attempt' : 'attempts'}</FutKitBadge></div>
      <p className={`mb-2 ${quiet}`}>Accuracy across your recent CBT attempts. Weak topics are listed first.</p>
      {topicScores.map(entry => <ScoreRow key={entry.topic} entry={entry} cumulative />)}
      <div className="mt-3 flex flex-wrap gap-2"><button className={primary} onClick={() => onFixWeakTopic(topicScores[0].topic)}>Drill {topicScores[0].topic}</button>{mistakeCount > 0 && <button className={btn} onClick={onRetakeMissed}>Missed Questions ({mistakeCount})</button>}</div>
    </article>}
  </>

  if (stage === 'active') {
    const q = test[idx]
    const exam = mode === 'Exam mode'
    const answeredCount = Object.keys(answers).length
    const progress = test.length ? Math.round(answeredCount / test.length * 100) : 0
    const displaySeconds = exam ? seconds : elapsedSeconds
    return <>
      <header className={`${card} sticky top-0 z-20 mb-4`}>
        <div className="grid items-center gap-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          <div className="min-w-0">
            <span className={tag}>{courseCode} · {mode}</span>
            <p className={`mt-1 text-xs ${quiet}`}>Question {idx + 1} of {test.length}</p>
          </div>
          <span
            role="timer"
            className={`flex w-fit items-center gap-1.5 rounded-full px-3 py-2 font-mono text-sm font-bold ${exam && seconds <= 30 ? 'bg-error text-error-ink' : 'bg-soft text-ink'}`}
            aria-label={exam ? `${seconds} seconds remaining` : `${elapsedSeconds} seconds elapsed`}
          >
            <Icon name="clock" size={16} />
            {exam ? 'Left' : 'Elapsed'} {Math.floor(displaySeconds / 60)}:{String(displaySeconds % 60).padStart(2, '0')}
          </span>
          <button className={`${btn} sm:justify-self-end`} onClick={onFinish}>Finish test</button>
        </div>
        <div className="mt-3">
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs font-bold">
            <span role="status">{answeredCount}/{test.length} answered · {flags.length} flagged</span>
            <span className={quiet}>{progress}% complete</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-soft" role="progressbar" aria-label="Test completion" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full rounded-full bg-brand-active transition-[width]" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </header>
      {exam && <p role="status" className="mb-3 flex items-center gap-2 rounded-xl border border-gold/50 bg-warm px-3 py-2 text-xs font-bold text-warm-ink"><Icon name="clock" size={16} /> Exam mode: 1 minute per question, no instant feedback, and automatic submission at 0:00. The timer keeps running even if you close this tab.</p>}
      <div className="grid items-start gap-3 md:grid-cols-[minmax(0,7fr)_minmax(13rem,3fr)]">
        <article className={card}><p className={quiet}>{q.topic}</p><h1 className="my-3 text-xl font-extrabold">{q.prompt}</h1>{q.topic === 'Limits' && <div className="mb-4 flex items-center justify-center gap-3 rounded-xl bg-soft p-4 font-serif text-xl" role="img" aria-label="Limit as x approaches 2 of x squared minus 4 divided by x minus 2"><span aria-hidden="true" className="grid text-center leading-none">lim<span className="text-sm">x → 2</span></span><span aria-hidden="true" className="grid text-center"><span className="border-b px-2">x² − 4</span><span>x − 2</span></span></div>}<div role="group" aria-label="Answer options" className="grid gap-2">{q.options.map((o, i) => { const selected = answers[idx] === i; const correct = i === q.answer; const showResult = !exam && showFeedback && answers[idx] !== undefined && (selected || correct); return <button key={`${q.id ?? q.prompt}-${i}`} aria-pressed={selected} className={`${btn} min-h-12 w-full !justify-start gap-3 px-4 py-3 text-left ${showResult ? correct ? 'border-emerald-500 bg-success text-success-ink' : 'border-rose-400 bg-error text-error-ink' : selected ? 'border-ink bg-soft ring-1 ring-ink' : ''}`} onClick={() => onSelectAnswer(i)}><span className={`grid size-8 shrink-0 place-items-center rounded-full border text-xs font-extrabold ${showResult ? correct ? 'border-emerald-600 bg-white/70' : 'border-rose-500 bg-white/70' : 'border-line bg-paper text-muted'}`}>{'ABCD'[i]}</span><span className="min-w-0 flex-1 text-left leading-6">{o}</span>{selected && showResult && <span className="shrink-0">{correct ? <Icon name="check" /> : '×'}</span>}</button> })}</div>
          {!exam && showFeedback && answers[idx] !== undefined && <p className={`mt-3 rounded-xl p-3 text-sm leading-6 ${answers[idx] === q.answer ? 'bg-success text-success-ink' : 'bg-error text-error-ink'}`} role="status"><b>{answers[idx] === q.answer ? 'Correct.' : 'Not quite.'}</b> {q.explain}</p>}
          <div className="mt-4 flex flex-wrap gap-2"><button className={`${btn} disabled:opacity-50`} disabled={idx === 0} onClick={onPrevious}>Previous</button><button className={`${btn} ${flags.includes(idx) ? 'border-gold bg-warm font-extrabold text-warm-ink ring-1 ring-gold/70' : ''}`} aria-pressed={flags.includes(idx)} onClick={onToggleFlag}><Icon name="flag" size={16} />{flags.includes(idx) ? 'Flagged' : 'Flag'}</button><button className={`${primary} ml-auto`} onClick={onNext}>{idx + 1 < test.length ? 'Next' : 'Finish'} <Icon name="arrow" size={15} /></button></div>
          <p className={`mt-3 text-xs ${quiet}`}>Keyboard: A–D or 1–4 answer · F flag · ← / → navigate · Enter next</p>
        </article>
        <aside className={`${card} md:sticky md:top-28 md:self-start`}>
          <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-extrabold">Question navigator</h2><FutKitBadge tone="neutral">{test.length} total</FutKitBadge></div>
          <p className={`mt-1 ${quiet}`}>{answeredCount}/{test.length} answered · {flags.length} flagged</p>
          <div className="my-3 grid grid-cols-[repeat(auto-fit,minmax(2.75rem,1fr))] gap-2">{test.map((_, i) => {
            const flagged = flags.includes(i)
            const answered = answers[i] !== undefined
            return <button key={i} className={`min-h-11 rounded-xl border px-1 text-sm font-extrabold transition-colors ${flagged ? 'border-gold bg-warm text-warm-ink ring-1 ring-gold/70' : answered ? 'border-emerald-300 bg-success text-success-ink' : 'border-line bg-canvas text-muted'} ${i === idx ? 'outline outline-2 outline-offset-2 outline-ink' : ''}`} aria-current={i === idx ? 'step' : undefined} aria-label={`Question ${i + 1}, ${answered ? 'answered' : 'unanswered'}${flagged ? ', flagged' : ''}`} onClick={() => onGoTo(i)}>{i + 1}{flagged ? ' ⚑' : answered ? ' ✓' : ''}</button>
          })}</div>
          <div className="flex flex-wrap gap-1.5"><FutKitBadge tone="green">✓ Answered</FutKitBadge><FutKitBadge tone="gold">⚑ Flagged</FutKitBadge><FutKitBadge>Unanswered</FutKitBadge></div>
        </aside>
      </div>
    </>
  }

  const thisTestTopics = [...new Set(test.map(x => x.topic))].map(t => {
    const total = test.filter(x => x.topic === t).length
    const correct = total - missed.filter(x => x.topic === t).length
    return { topic: t, total, correct, percent: total ? Math.round(correct * 100 / total) : 0 }
  })
  const weak = thisTestTopics.filter(t => t.percent < 70).sort((a, b) => a.percent - b.percent)[0]
  return <>
    <ScreenHeading label="FUTKIT · CBT results" title={sampleReview ? 'Sample practice review' : 'Your practice review'} desc={sampleReview ? 'This example does not count toward your attempt history.' : 'Use the topic scorecard and missed questions to decide what to study next.'} />
    {autoSubmitted && <p role="status" className="mb-3 flex items-center gap-2 rounded-xl border border-gold/60 bg-warm px-3 py-2 text-sm font-bold text-warm-ink"><Icon name="clock" size={17} /> Time expired — your Exam mode test was submitted automatically.</p>}
    <div className="grid gap-3 @min-[640px]:grid-cols-2"><article className={card}><FutKitBadge tone={score >= 40 ? 'green' : 'red'}>{score >= 70 ? 'A' : score >= 60 ? 'B' : score >= 50 ? 'C' : score >= 45 ? 'D' : score >= 40 ? 'E' : 'F'} · {score >= 40 ? 'Pass' : 'Needs practice'}</FutKitBadge><p className="my-2 text-5xl font-extrabold tracking-tight">{score}%</p><p className={quiet}>{test.length - missed.length} of {test.length} correct · {mode} · Sample grading</p><div className="mt-3 flex flex-wrap gap-1.5"><FutKitBadge tone="green">{test.length - missed.length} correct</FutKitBadge><FutKitBadge tone="red">{Object.keys(answers).length - (test.length - missed.length)} incorrect</FutKitBadge><FutKitBadge tone="gold">{test.length - Object.keys(answers).length} unanswered</FutKitBadge></div></article><article className={card}><h3 className="mb-2 font-extrabold">Topic scorecard · this test</h3>{thisTestTopics.map(t => <ScoreRow key={t.topic} entry={t} />)}{weak && <button className={`${primary} mt-3 w-full`} onClick={() => onFixWeakTopic(weak.topic)}>Fix weak topics now · {weak.topic}</button>}</article></div>
    {topicScores.length > 0 && <article className={`${card} mt-3`}><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-extrabold">Topic scorecard · cumulative</h3><FutKitBadge tone="neutral">Last {Math.min(history.length, 10)} attempts</FutKitBadge></div><p className={`mb-1 ${quiet}`}>Your weakest topics across recent attempts appear first.</p>{topicScores.map(t => <ScoreRow key={t.topic} entry={t} cumulative />)}</article>}
    <article className={`${card} mt-3`}>
      <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-extrabold">Missed Questions</h3><FutKitBadge tone={missed.length ? 'red' : 'green'}>{missed.length} {missed.length === 1 ? 'question' : 'questions'}</FutKitBadge></div>
      {test.map((x, i) => {
        if (answers[i] === x.answer) return null
        const q = x as SourcedCbtQuestion
        const sourceHref = q.sourceMaterialId ? sourceReviewHref(q.courseCode ?? courseCode, q.sourceMaterialId, q.sourcePage) : null
        return <div key={x.id ?? x.prompt} className="mt-3 border-t border-line pt-3"><p className="font-bold">{x.prompt}</p><p className={quiet}>{x.topic} · Your answer: {x.options[answers[i]] ?? 'Unanswered'} · Correct: {x.options[x.answer]}</p><p className={`mt-1 ${quiet}`}>{x.explain}</p><div className="mt-2 flex flex-wrap gap-2">{sourceHref && <a className="text-xs font-bold underline" href={sourceHref} target="_blank" rel="noreferrer">Review source material</a>}<button type="button" className="text-xs font-bold underline text-muted hover:text-ink" onClick={() => onReportQuestion(x)}>Report issue</button></div></div>
      })}
      {!missed.length && <p className={quiet}>No missed questions. All answers were correct.</p>}
      <div className="mt-4 flex flex-wrap gap-2">{missed.length > 0 && <button className={primary} onClick={onRetakeFailed}>Retake failed questions</button>}{mistakeCount > 0 && <button className={btn} onClick={onRetakeMissed}>Missed Questions bank ({mistakeCount})</button>}<button className={btn} onClick={onNewTest}>Start a new test</button></div>
    </article>
  </>
}
