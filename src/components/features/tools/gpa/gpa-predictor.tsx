"use client";
import { Icon } from '@/components/icons'
import { field } from '@/lib/ui-styles'
import type { GpaTarget, PredictionResult } from '@/lib/gpa'

const toneClasses: Record<PredictionResult['tone'], string> = {
  valid: 'border-emerald/40 bg-success text-success-ink',
  warning: 'border-gold/50 bg-warm text-warm-ink',
  unreachable: 'border-error-ink/30 bg-error text-error-ink',
  invalid: 'border-error-ink/30 bg-error text-error-ink',
}

export function GpaPredictor({
  target,
  onChange,
  prediction,
}: {
  target: GpaTarget
  onChange: (patch: Partial<GpaTarget>) => void
  prediction: PredictionResult
}) {
  return (
    <section aria-label="Target CGPA predictor" className="rounded-2xl border border-line bg-paper p-3 shadow-[0_2px_4px_#0f172a05] sm:p-4">
      <h3 className="mb-2 flex items-center gap-2 text-sm font-extrabold sm:text-base">
        <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-warm text-warm-ink"><Icon name="flag" size={15} /></span>
        Target CGPA predictor
      </h3>
      <div className="grid grid-cols-2 items-end gap-2">
        <label className="grid gap-1 text-xs font-bold text-muted">
          Desired CGPA
          <input
            aria-label="Desired CGPA"
            inputMode="decimal"
            placeholder="4.50"
            className={`${field} min-h-9 text-sm sm:min-h-10`}
            value={target.cgpa}
            aria-invalid={prediction.targetInvalid}
            aria-describedby="cgpa-prediction"
            onChange={e => onChange({ cgpa: e.target.value })}
          />
        </label>
        <label className="grid gap-1 text-xs font-bold text-muted">
          Remaining units
          <input
            aria-label="Remaining credit units"
            inputMode="numeric"
            placeholder="18"
            className={`${field} min-h-9 text-sm sm:min-h-10`}
            value={target.remainingUnits}
            aria-invalid={prediction.unitsInvalid}
            aria-describedby="cgpa-prediction"
            onChange={e => onChange({ remainingUnits: e.target.value })}
          />
        </label>
      </div>
      <div id="cgpa-prediction" role="status" className={`mt-2.5 rounded-xl border p-2.5 text-xs sm:text-sm ${toneClasses[prediction.tone]}`}>
        <p className="font-extrabold">{prediction.label}</p>
        <p className="mt-0.5 leading-snug">{prediction.detail}</p>
        {prediction.tone === 'valid' && prediction.requiredGpa !== null && (
          <p className="mt-1.5 text-[11px] font-semibold opacity-80">
            Your best possible CGPA with these units: {prediction.maxAttainableCgpa?.toFixed(2) ?? '—'} / 5.00
          </p>
        )}
      </div>
    </section>
  )
}
