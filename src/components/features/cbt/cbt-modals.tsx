"use client";
import { SelectField } from '@/components/ui/select-field'
import { btn, primary, quiet } from '@/lib/ui-styles'

export function CbtSetupBody({
  setupMode,
  onModeChange,
  size,
  onSizeChange,
  showFeedback,
  onShowFeedbackChange,
  onStart,
  maxQuestions = 3,
}: {
  setupMode: string
  onModeChange: (v: string) => void
  size: string
  onSizeChange: (v: string) => void
  showFeedback: boolean
  onShowFeedbackChange: (v: boolean) => void
  onStart: () => void
  maxQuestions?: number
}) {
  const counts = Array.from({ length: Math.max(1, maxQuestions) }, (_, i) => String(i + 1))
  return <form className="grid gap-3" onSubmit={e => { e.preventDefault(); onStart() }}>
    <SelectField label="Test mode" value={setupMode} items={['Practice mode', 'Exam mode', 'Retake missed questions']} change={onModeChange} />
    <p className={quiet}>{setupMode === 'Practice mode'
      ? 'Choose whether to see correctness and an explanation immediately after answering.'
      : setupMode === 'Exam mode'
        ? 'One minute per question, no instant feedback, and automatic submission at 0:00. The timer keeps running even if you close this tab. Explanations appear after you submit.'
        : 'Revisit questions you missed in previous attempts, with instant explanations.'}</p>
    {setupMode === 'Practice mode' && <label className="flex items-start gap-2 rounded-xl border border-line p-3 text-sm font-semibold">
      <input type="checkbox" className="mt-0.5 size-4 accent-brand-active" checked={showFeedback} onChange={e => onShowFeedbackChange(e.target.checked)} />
      <span>Show correctness and explanation after each answer</span>
    </label>}
    <SelectField label="Number of questions" value={counts.includes(size) ? size : counts[counts.length - 1]} items={counts} change={onSizeChange} />
    <p className={quiet}>100L practice · 40 questions max per course · 1 minute per question in Exam mode (auto-submit at 0:00). Practice mode also uses timed flow; explanations show as configured.</p>
    <button className={primary}>Start test</button>
  </form>
}

export function CbtSubmitBody({ unanswered, flagged, examMode = false, onBack, onSubmit }: { unanswered: number; flagged: number; examMode?: boolean; onBack: () => void; onSubmit: () => void }) {
  const concerns = [
    unanswered > 0 && `${unanswered} unanswered ${unanswered === 1 ? 'question' : 'questions'}`,
    flagged > 0 && `${flagged} flagged ${flagged === 1 ? 'question' : 'questions'}`,
  ].filter(Boolean)
  return <>
    <p className={`mb-3 ${quiet}`}>{concerns.length
      ? `You have ${concerns.join(' and ')}. Are you sure you want to finish?`
      : 'All questions are answered and none are flagged. Are you ready to submit?'}</p>
    {examMode && <p className="mb-4 rounded-xl border border-gold/50 bg-warm p-3 text-xs font-bold text-warm-ink">Exam mode: answers and explanations are hidden until you submit. This cannot be undone.</p>}
    <div className="flex flex-wrap gap-2"><button className={btn} onClick={onBack}>Go back</button><button className={primary} onClick={onSubmit}>{concerns.length ? 'Submit anyway' : 'Submit and review'}</button></div>
  </>
}
