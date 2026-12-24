"use client";
import { field } from '@/lib/ui-styles'
import {
  HANDBOOK_DISCLAIMER,
  RETAKE_POLICY_OPTIONS,
  type GpaPrior,
  type GpaSummary,
  type RetakePolicyMode,
} from '@/lib/gpa'

export function GpaPriorPanel({
  open,
  onToggle,
  prior,
  onChange,
  retakePolicy,
  onRetakePolicyChange,
  summary,
}: {
  open: boolean
  onToggle: () => void
  prior: GpaPrior
  onChange: (patch: Partial<GpaPrior>) => void
  retakePolicy: RetakePolicyMode
  onRetakePolicyChange: (mode: RetakePolicyMode) => void
  summary: GpaSummary
}) {
  const hasPrior = summary.priorUnits > 0
  const activeOption = RETAKE_POLICY_OPTIONS.find(o => o.mode === retakePolicy)

  return (
    <section className="rounded-2xl border border-line bg-paper p-3 shadow-[0_2px_4px_#0f172a05] sm:p-4">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="prior-cgpa-panel"
        onClick={onToggle}
        className="flex min-h-9 w-full items-center justify-between gap-2 text-left text-sm font-extrabold sm:min-h-10"
      >
        <span>Carryover / prior cumulative units &amp; CGPA</span>
        <span aria-hidden="true" className={`text-base text-muted transition-transform ${open ? 'rotate-180' : ''}`}>⌄</span>
      </button>
      <p className="mt-0.5 text-[11px] text-muted">
        {hasPrior ? `${(summary.priorPoints / summary.priorUnits).toFixed(2)} CGPA over ${summary.priorUnits} prior units applied` : 'For returning students — leave empty if this is your first semester'}
      </p>
      {open && (
        <div id="prior-cgpa-panel" className="mt-3 grid gap-2 border-t border-line pt-3 @min-[480px]:grid-cols-2">
          <label className="grid gap-1 text-xs font-bold text-muted">
            Prior CGPA (0.00 – 5.00)
            <input
              aria-label="Prior cumulative CGPA"
              inputMode="decimal"
              placeholder="e.g. 3.75"
              className={`${field} min-h-9 text-sm sm:min-h-10`}
              value={prior.cgpa}
              aria-invalid={summary.priorCgpaInvalid}
              onChange={e => onChange({ cgpa: e.target.value })}
            />
          </label>
          <label className="grid gap-1 text-xs font-bold text-muted">
            Prior cumulative units
            <input
              aria-label="Prior cumulative credit units"
              inputMode="numeric"
              placeholder="e.g. 36"
              className={`${field} min-h-9 text-sm sm:min-h-10`}
              value={prior.units}
              aria-invalid={summary.priorUnitsInvalid}
              onChange={e => onChange({ units: e.target.value })}
            />
          </label>
          {(summary.priorIncomplete || summary.priorCgpaInvalid || summary.priorUnitsInvalid) && (
            <p role="alert" className="rounded-lg bg-warm px-2.5 py-1.5 text-xs font-semibold text-warm-ink @min-[480px]:col-span-2">
              Enter both a valid prior CGPA (0.00–5.00) and whole prior units to include them in your CGPA.
            </p>
          )}

          <div className="grid gap-1.5 border-t border-line pt-2.5 @min-[480px]:col-span-2">
            <p className="text-xs font-extrabold">Carryover / retake handling</p>
            <div role="radiogroup" aria-label="Carryover and retake handling" className="grid gap-1.5 @min-[480px]:grid-cols-2">
              {RETAKE_POLICY_OPTIONS.map(option => (
                <label key={option.mode} className={`flex cursor-pointer items-start gap-2 rounded-lg border p-2 text-[11px] ${retakePolicy === option.mode ? 'border-brand bg-soft/70' : 'border-line'}`}>
                  <input
                    type="radio"
                    name="retake-policy"
                    value={option.mode}
                    checked={retakePolicy === option.mode}
                    onChange={() => onRetakePolicyChange(option.mode)}
                    className="mt-0.5 accent-[var(--color-brand-active)]"
                  />
                  <span>
                    <span className="block font-bold text-ink">{option.label}</span>
                    <span className="block text-muted">{option.hint}</span>
                  </span>
                </label>
              ))}
            </div>
            <p className="text-[11px] text-muted">
              {activeOption?.hint} {HANDBOOK_DISCLAIMER}.
            </p>
          </div>
        </div>
      )}
    </section>
  )
}
