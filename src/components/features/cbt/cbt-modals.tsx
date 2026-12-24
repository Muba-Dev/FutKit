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
    <p className={quiet}>{setupMode === 'Practice mode' ? 'View an explanation immediately after answering.' : 'One minute per question. The timer keeps running when the tab is closed.'}</p>
    <SelectField label="Number of questions" value={size} items={['1', '2', '3']} change={onSizeChange} />
    <button className={primary}>Start test</button>
  </form>
}

export function CbtSubmitBody({ unanswered, onBack, onSubmit }: { unanswered: number; onBack: () => void; onSubmit: () => void }) {
  return <>
    <p className={`mb-4 ${quiet}`}>{unanswered} unanswered. You can go back or submit now.</p>
    <div className="flex flex-wrap gap-2"><button className={btn} onClick={onBack}>Go back</button><button className={primary} onClick={onSubmit}>Submit and review</button></div>
  </>
}
