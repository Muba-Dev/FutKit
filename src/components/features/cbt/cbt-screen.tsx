"use client";
import { Icon } from '@/components/icons'
import { ScreenHeading } from '@/components/layout/screen-heading'
import { FutKitBadge } from '@/components/ui/futkit-badge'
import type { Question } from '@/lib/demo-data'
import { btn, card, primary, quiet, tag } from '@/lib/ui-styles'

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
}) {
  if (stage === 'intro') return <>
    <ScreenHeading label="CBT simulator" title="Practice for MTH101" desc="Choose instant feedback or a timed test." />
    <article className={card}><h3 className="font-extrabold">Elementary Mathematics I</h3><p className={`my-2 ${quiet}`}>Starter questions · Topic-tagged for weak-topic diagnosis</p><div className="flex flex-wrap gap-2"><button className={primary} onClick={onConfigure}>Configure test <Icon name="arrow" size={16} /></button>{mistakeCount > 0 && <button className={btn} onClick={onRetakeMissed}>Retake missed questions <FutKitBadge tone="red">{mistakeCount}</FutKitBadge></button>}</div></article>
  </>

  if (stage === 'active') {
    const q = test[idx]
    return <>
      <div className={`${card} sticky top-0 z-20 mb-4 flex flex-wrap items-center justify-between gap-2`}><span className={tag}>MTH101 · {mode}</span>{mode === 'Exam mode' && <span role="timer" className={`flex items-center gap-1.5 rounded-full px-3 py-2 font-mono text-sm font-bold ${seconds <= 30 ? 'bg-error text-error-ink' : 'bg-warm text-warm-ink'}`} aria-label={`${seconds} seconds remaining`}><Icon name="clock" size={16} />{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</span>}<button className={btn} onClick={onFinish}>Finish test</button></div>
      <div className="grid items-start gap-3 @min-[670px]:grid-cols-[minmax(0,1fr)_205px]">
        <article className={card}><p className={quiet}>Question {idx + 1} of {test.length} · {q.topic}</p><h1 className="my-3 text-xl font-extrabold">{q.prompt}</h1>{q.topic === 'Limits' && <div className="mb-4 flex items-center justify-center gap-3 rounded-xl bg-soft p-4 font-serif text-xl" role="img" aria-label="Limit as x approaches 2 of x squared minus 4 divided by x minus 2"><span aria-hidden="true" className="grid text-center leading-none">lim<span className="text-sm">x → 2</span></span><span aria-hidden="true" className="grid text-center"><span className="border-b px-2">x² − 4</span><span>x − 2</span></span></div>}<div role="group" aria-label="Answer options" className="grid gap-2">{q.options.map((o, i) => { const selected = answers[idx] === i; return <button key={o} aria-pressed={selected} className={`${btn} min-h-13 justify-start text-left ${selected ? 'border-ink bg-soft ring-1 ring-ink' : ''}`} onClick={() => onSelectAnswer(i)}><span className={tag}>{'ABCD'[i]}</span>{o}{selected && <span className="ml-auto"><Icon name="check" /></span>}</button> })}</div>
          {mode === 'Practice mode' && answers[idx] !== undefined && <p className={`mt-3 ${quiet}`} role="status"><b>{answers[idx] === q.answer ? 'Correct.' : 'Not quite.'}</b> {q.explain}</p>}
          <div className="mt-4 flex flex-wrap gap-2"><button className={`${btn} disabled:opacity-50`} disabled={idx === 0} onClick={onPrevious}>Previous</button><button className={`${btn} ${flags.includes(idx) ? 'bg-warm text-warm-ink' : ''}`} aria-pressed={flags.includes(idx)} onClick={onToggleFlag}><Icon name="flag" size={16} />{flags.includes(idx) ? 'Unflag' : 'Flag'}</button><button className={`${primary} ml-auto`} onClick={onNext}>{idx + 1 < test.length ? 'Next' : 'Finish'} <Icon name="arrow" size={15} /></button></div>
        </article>
        <aside className={card}><h3 className="font-extrabold">Question navigator</h3><p className={`mt-1 ${quiet}`}>{Object.keys(answers).length}/{test.length} answered</p><div className="my-3 grid grid-cols-[repeat(auto-fit,44px)] gap-2">{test.map((_, i) => <button key={i} className={`${btn} px-1 ${flags.includes(i) ? 'bg-warm text-warm-ink' : answers[i] !== undefined ? 'bg-success text-success-ink' : 'bg-canvas'} ${i === idx ? 'ring-2 ring-ink ring-offset-1 ring-offset-paper' : ''}`} aria-current={i === idx ? 'step' : undefined} aria-label={`Question ${i + 1}, ${answers[i] === undefined ? 'unanswered' : 'answered'}${flags.includes(i) ? ', flagged' : ''}`} onClick={() => onGoTo(i)}>{i + 1}{flags.includes(i) ? '⚑' : answers[i] !== undefined ? '✓' : ''}</button>)}</div><div className="flex flex-wrap gap-1.5"><FutKitBadge tone="green">✓ Answered</FutKitBadge><FutKitBadge tone="gold">⚑ Flagged</FutKitBadge><FutKitBadge>Unanswered</FutKitBadge></div></aside>
      </div>
    </>
  }

  return <>
    <ScreenHeading label="FUTKIT · CBT results" title={sampleReview ? 'Sample practice review' : 'Your practice review'} desc={sampleReview ? 'This example does not count toward your attempt history.' : 'Use the breakdown to decide what to study next.'} />
    <div className="grid gap-3 @min-[640px]:grid-cols-2"><article className={card}><FutKitBadge tone={score >= 40 ? 'green' : 'red'}>{score >= 70 ? 'A' : score >= 60 ? 'B' : score >= 50 ? 'C' : score >= 45 ? 'D' : score >= 40 ? 'E' : 'F'} · {score >= 40 ? 'Pass' : 'Needs practice'}</FutKitBadge><p className="my-2 text-5xl font-extrabold tracking-tight">{score}%</p><p className={quiet}>{test.length - missed.length} of {test.length} correct · Sample grading</p><div className="mt-3 flex flex-wrap gap-1.5"><FutKitBadge tone="green">{test.length - missed.length} correct</FutKitBadge><FutKitBadge tone="red">{Object.keys(answers).length - (test.length - missed.length)} incorrect</FutKitBadge><FutKitBadge tone="gold">{test.length - Object.keys(answers).length} unanswered</FutKitBadge></div></article><article className={card}><h3 className="mb-2 font-extrabold">Accuracy by topic</h3>{[...new Set(test.map(x => x.topic))].map(t => { const total = test.filter(x => x.topic === t).length; const correct = total - missed.filter(x => x.topic === t).length; const percent = Math.round(correct * 100 / total); return <div className="flex items-center justify-between gap-2 border-b border-line py-2 text-sm last:border-0" key={t}><div><b>{t}</b><p className={quiet}>{percent}% accuracy</p></div><FutKitBadge tone={percent >= 70 ? 'green' : percent >= 40 ? 'gold' : 'red'}>{correct}/{total}</FutKitBadge></div> })}{[...new Set(test.map(x => x.topic))].filter(t => missed.some(x => x.topic === t)).slice(0,1).map(t => <button key={t} className={`${primary} mt-3 w-full`} onClick={() => onFixWeakTopic(t)}>Fix weak topics now · {t}</button>)}</article></div>
    <article className={`${card} mt-3`}><h3 className="font-extrabold">Review wrong answers</h3>{test.map((x, i) => answers[i] === x.answer ? null : <div key={x.topic} className="mt-3 border-t border-line pt-3"><p className="font-bold">{x.prompt}</p><p className={quiet}>Your answer: {x.options[answers[i]] ?? 'Unanswered'} · Correct: {x.options[x.answer]}</p><p className={`mt-1 ${quiet}`}>{x.explain}</p></div>)}{!missed.length && <p className={quiet}>No missed questions. All answers were correct.</p>}<div className="mt-4 flex flex-wrap gap-2">{missed.length > 0 && <button className={primary} onClick={onRetakeFailed}>Retake failed questions</button>}<button className={btn} onClick={onNewTest}>Start a new test</button></div></article>
  </>
}
