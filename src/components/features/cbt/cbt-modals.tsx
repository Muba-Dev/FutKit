"use client";
import { SelectField } from '@/components/ui/select-field'
import { btn, primary, quiet } from '@/lib/ui-styles'

export function CbtSetupBody({
  setupMode,
  onModeChange,
  size,
  onSizeChange,
  onStart,
}: {
  setupMode: string
  onModeChange: (v: string) => void
  size: string
  onSizeChange: (v: string) => void
  onStart: () => void
}) {
  return <form className="grid gap-3" onSubmit={e => { e.preventDefault(); onStart() }}>
    <SelectField label="Test mode" value={setupMode} items={['Practice mode', 'Exam mode', 'Retake missed questions']} change={onModeChange} />
    <p className={quiet}>{setupMode === 'Practice mode'
      ? 'View an explanation immediately after answering.'
      : setupMode === 'Exam mode'
        ? 'One minute per question, no instant feedback, and automatic submission at 0:00. The timer keeps running even if you close this tab. Explanations appear after you submit.'
        : 'Revisit questions you missed in previous attempts, with instant explanations.'}</p>
    <SelectField label="Number of questions" value={size} items={['1', '2', '3']} change={onSizeChange} />
    <button className={primary}>Start test</button>
  </form>
}

export function CbtSubmitBody({ unanswered, examMode = false, onBack, onSubmit }: { unanswered: number; examMode?: boolean; onBack: () => void; onSubmit: () => void }) {
  return <>
    <p className={`mb-3 ${quiet}`}>{unanswered} unanswered. You can go back or submit now.</p>
    {examMode && <p className="mb-4 rounded-xl border border-gold/50 bg-warm p-3 text-xs font-bold text-warm-ink">Exam mode: answers and explanations are hidden until you submit. This cannot be undone.</p>}
    <div className="flex flex-wrap gap-2"><button className={btn} onClick={onBack}>Go back</button><button className={primary} onClick={onSubmit}>Submit and review</button></div>
  </>
}
