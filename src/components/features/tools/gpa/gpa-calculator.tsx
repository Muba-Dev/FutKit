"use client";
import { useState } from 'react'
import { Icon } from '@/components/icons'
import { btn, primary } from '@/lib/ui-styles'
import { FutminnaContext } from '@/components/features/tools/futminna-context'
import { GpaCourseTable } from './gpa-course-table'
import { GpaPredictor } from './gpa-predictor'
import { GpaPriorPanel } from './gpa-prior-panel'
import { GpaSummaryStrip } from './gpa-summary-strip'
import type { GpaCalculator } from '@/hooks/use-gpa-calculator'

function savedLabel(iso: string | null): string {
  if (!iso) return 'Not saved yet'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'Saved on this device'
  return `Saved ${date.toLocaleDateString('en-NG', { day: 'numeric', month: 'short' })} · ${date.toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' })}`
}

export function GpaCalculator({ calc }: { calc: GpaCalculator }) {
  const [priorOpen, setPriorOpen] = useState(false)
  const { state, summary, prediction, savedAt, message, storageError, setMessage } = calc
  const toneClass = message?.tone === 'error' ? 'bg-error text-error-ink'
    : message?.tone === 'success' ? 'bg-success text-success-ink'
    : 'bg-soft text-ink'

  return (
    <div className="grid gap-3 @min-[880px]:gap-4">
      <GpaSummaryStrip summary={summary} />

      <div className="grid items-start gap-3 @min-[880px]:grid-cols-[1.2fr_0.9fr] @min-[880px]:gap-4">
        <div className="grid gap-3 @min-[880px]:gap-4">
          <GpaCourseTable
            courses={state.courses}
            invalidUnits={summary.invalidCourseUnits}
            onCodeChange={(id, code) => calc.updateCourse(id, { code })}
            onUnitsChange={calc.setCourseUnits}
            onGradeChange={(id, grade) => calc.updateCourse(id, { grade })}
            onAdd={calc.addCourse}
            onRemove={calc.removeCourse}
          />
          <GpaPriorPanel
            open={priorOpen}
            onToggle={() => setPriorOpen(value => !value)}
            prior={state.prior}
            onChange={calc.updatePrior}
            retakePolicy={state.retakePolicy}
            onRetakePolicyChange={calc.updateRetakePolicy}
            summary={summary}
          />
        </div>

        <div className="grid gap-3 @min-[880px]:gap-4">
          <GpaPredictor target={state.target} onChange={calc.updateTarget} prediction={prediction} />

          <section aria-label="Calculator actions" className="rounded-2xl border border-line bg-paper p-3 shadow-[0_2px_4px_#0f172a05] sm:p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
              <h3 className="text-sm font-extrabold">Your workspace</h3>
              <span className="text-[11px] font-semibold text-muted">{savedLabel(savedAt)}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={`${primary} min-h-9 flex-1 px-3 text-xs sm:min-h-10 sm:text-sm`} onClick={calc.saveToHub}>
                <Icon name="check" size={15} /> Save to Hub
              </button>
              <button type="button" className={`${btn} min-h-9 flex-1 px-3 text-xs sm:min-h-10 sm:text-sm`} onClick={() => void calc.copySummary()}>
                Copy summary
              </button>
              <button type="button" className={`${btn} min-h-9 flex-1 px-3 text-xs sm:min-h-10 sm:text-sm`} onClick={calc.downloadSummary}>
                <Icon name="download" size={15} /> Export .txt
              </button>
              <button type="button" className={`${btn} min-h-9 px-3 text-xs text-muted sm:min-h-10 sm:text-sm`} onClick={calc.reset}>
                Reset
              </button>
            </div>
            {(storageError || message) && (
              <p role="status" className={`mt-2 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${storageError ? 'bg-error text-error-ink' : toneClass}`}>
                {storageError || message?.text}
                {message && !storageError && (
                  <button type="button" aria-label="Dismiss message" className="ml-2 underline opacity-70 hover:opacity-100" onClick={() => setMessage(null)}>×</button>
                )}
              </p>
            )}
          </section>

          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <p className="text-[11px] leading-relaxed text-muted">
              Calculations use the FUTMINNA 5.00 scale (A=5 … F=0). Saved per profile on this device.
            </p>
            <FutminnaContext compact />
          </div>
        </div>
      </div>
    </div>
  )
}
