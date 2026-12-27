"use client";
import { Icon } from '@/components/icons'
import { ScreenHeading } from '@/components/layout/screen-heading'
import { FutKitBadge } from '@/components/ui/futkit-badge'
import type { AttemptRecord, TopicScore } from '@/lib/cbt-history'
import type { Question } from '@/lib/demo-data'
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
  stage,
  mode,
  seconds,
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
  mistakeCount,
  history = [],
  topicScores = [],
  autoSubmitted = false,
}: {
  stage: 'intro' | 'active' | 'results'
  mode: string
  seconds: number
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
  mistakeCount: number
  history?: AttemptRecord[]
  topicScores?: TopicScore[]
  autoSubmitted?: boolean
}) {
  if (stage === 'intro') return <>
    <ScreenHeading label="CBT simulator" title="Practice for MTH101" desc="Choose instant feedback or a timed exam with no immediate answers." />
    <article className={card}><h3 className="font-extrabold">Elementary Mathematics I</h3><p className={`my-2 ${quiet}`}>Starter questions · Topic-tagged for weak-topic diagnosis</p><div className="flex flex-wrap gap-2"><button className={primary} onClick={onConfigure}>Configure test <Icon name="arrow" size={16} /></button>{mistakeCount > 0 && <button className={btn} onClick={onRetakeMissed}>Retake missed questions <FutKitBadge tone="red">{mistakeCount}</FutKitBadge></button>}{history.length > 0 && <button className={btn} onClick={onReview}>View last results</button>}</div></article>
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
    return <>
      <div className={`${card} sticky top-0 z-20 mb-4 flex flex-wrap items-center justify-between gap-2`}><span className={tag}>MTH101 · {mode}</span>{exam && <span role="timer" className={`flex items-center gap-1.5 rounded-full px-3 py-2 font-mono text-sm font-bold ${seconds <= 30 ? 'bg-error text-error-ink' : 'bg-warm text-warm-ink'}`} aria-label={`${seconds} seconds remaining`}><Icon name="clock" size={16} />{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</span>}<button className={btn} onClick={onFinish}>Finish test</button></div>
      {exam && <p role="status" className="mb-3 flex items-center gap-2 rounded-xl border border-gold/50 bg-warm px-3 py-2 text-xs font-bold text-warm-ink"><Icon name="clock" size={16} /> Exam mode: 1 minute per question, no instant feedback, and automatic submission at 0:00. The timer keeps running even if you close this tab.</p>}
      <div className="grid items-start gap-3 @min-[670px]:grid-cols-[minmax(0,1fr)_205px]">
        <article className={card}><p className={quiet}>Question {idx + 1} of {test.length} · {q.topic}</p><h1 className="my-3 text-xl font-extrabold">{q.prompt}</h1>{q.topic === 'Limits' && <div className="mb-4 flex items-center justify-center gap-3 rounded-xl bg-soft p-4 font-serif text-xl" role="img" aria-label="Limit as x approaches 2 of x squared minus 4 divided by x minus 2"><span aria-hidden="true" className="grid text-center leading-none">lim<span className="text-sm">x → 2</span></span><span aria-hidden="true" className="grid text-center"><span className="border-b px-2">x² − 4</span><span>x − 2</span></span></div>}<div role="group" aria-label="Answer options" className="grid gap-2">{q.options.map((o, i) => { const selected = answers[idx] === i; return <button key={o} aria-pressed={selected} className={`${btn} min-h-13 justify-start text-left ${selected ? 'border-ink bg-soft ring-1 ring-ink' : ''}`} onClick={() => onSelectAnswer(i)}><span className={tag}>{'ABCD'[i]}</span>{o}{selected && <span className="ml-auto"><Icon name="check" /></span>}</button> })}</div>
          {!exam && answers[idx] !== undefined && <p className={`mt-3 ${quiet}`} role="status"><b>{answers[idx] === q.answer ? 'Correct.' : 'Not quite.'}</b> {q.explain}</p>}
          <div className="mt-4 flex flex-wrap gap-2"><button className={`${btn} disabled:opacity-50`} disabled={idx === 0} onClick={onPrevious}>Previous</button><button className={`${btn} ${flags.includes(idx) ? 'bg-warm text-warm-ink' : ''}`} aria-pressed={flags.includes(idx)} onClick={onToggleFlag}><Icon name="flag" size={16} />{flags.includes(idx) ? 'Unflag' : 'Flag'}</button><button className={`${primary} ml-auto`} onClick={onNext}>{idx + 1 < test.length ? 'Next' : 'Finish'} <Icon name="arrow" size={15} /></button></div>
        </article>
        <aside className={card}><h3 className="font-extrabold">Question navigator</h3><p className={`mt-1 ${quiet}`}>{Object.keys(answers).length}/{test.length} answered</p><div className="my-3 grid grid-cols-[repeat(auto-fit,44px)] gap-2">{test.map((_, i) => <button key={i} className={`${btn} px-1 ${flags.includes(i) ? 'bg-warm text-warm-ink' : answers[i] !== undefined ? 'bg-success text-success-ink' : 'bg-canvas'} ${i === idx ? 'ring-2 ring-ink ring-offset-1 ring-offset-paper' : ''}`} aria-current={i === idx ? 'step' : undefined} aria-label={`Question ${i + 1}, ${answers[i] === undefined ? 'unanswered' : 'answered'}${flags.includes(i) ? ', flagged' : ''}`} onClick={() => onGoTo(i)}>{i + 1}{flags.includes(i) ? '⚑' : answers[i] !== undefined ? '✓' : ''}</button>)}</div><div className="flex flex-wrap gap-1.5"><FutKitBadge tone="green">✓ Answered</FutKitBadge><FutKitBadge tone="gold">⚑ Flagged</FutKitBadge><FutKitBadge>Unanswered</FutKitBadge></div></aside>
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
      {test.map((x, i) => answers[i] === x.answer ? null : <div key={x.id ?? x.prompt} className="mt-3 border-t border-line pt-3"><p className="font-bold">{x.prompt}</p><p className={quiet}>{x.topic} · Your answer: {x.options[answers[i]] ?? 'Unanswered'} · Correct: {x.options[x.answer]}</p><p className={`mt-1 ${quiet}`}>{x.explain}</p></div>)}
      {!missed.length && <p className={quiet}>No missed questions. All answers were correct.</p>}
      <div className="mt-4 flex flex-wrap gap-2">{missed.length > 0 && <button className={primary} onClick={onRetakeFailed}>Retake failed questions</button>}{mistakeCount > 0 && <button className={btn} onClick={onRetakeMissed}>Missed Questions bank ({mistakeCount})</button>}<button className={btn} onClick={onNewTest}>Start a new test</button></div>
    </article>
  </>
}
