import { HANDBOOK_DISCLAIMER, type CgpaClassification, type CgpaTone, type GpaSummary } from '@/lib/gpa'

const toneClasses: Record<CgpaTone, string> = {
  emerald: 'bg-success text-success-ink ring-1 ring-inset ring-emerald/40',
  indigo: 'bg-class-indigo text-class-indigo-ink ring-1 ring-inset ring-indigo-400/40',
  amber: 'bg-warm text-warm-ink ring-1 ring-inset ring-gold/45',
  slate: 'bg-class-slate text-class-slate-ink ring-1 ring-inset ring-line',
  rose: 'bg-error text-error-ink ring-1 ring-inset ring-rose-400/40',
}

export function ClassificationPill({ classification }: { classification: CgpaClassification }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-extrabold sm:text-xs ${toneClasses[classification.tone]}`}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {classification.label}
    </span>
  )
}

function Metric({ label, value, suffix, accent = false }: { label: string; value: string; suffix: string; accent?: boolean }) {
  return (
    <div className="rounded-xl border border-line/70 bg-soft/55 px-3 py-2">
      <p className="text-[11px] font-bold text-muted">{label}</p>
      <p className={`mt-0.5 text-xl leading-tight font-extrabold tabular-nums sm:text-2xl ${accent ? 'text-brand-active' : 'text-ink'}`}>
        {value}
        <span className="ml-1 text-[11px] font-bold text-muted">{suffix}</span>
      </p>
    </div>
  )
}

export function GpaSummaryStrip({ summary }: { summary: GpaSummary }) {
  return (
    <section aria-label="GPA and CGPA summary" className="rounded-2xl border border-line bg-paper p-3 shadow-[0_2px_4px_#0f172a05] sm:p-4">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] font-extrabold uppercase tracking-widest text-muted">At a glance · 5.00 scale</p>
        <ClassificationPill classification={summary.classification} />
      </div>
      <div className="grid grid-cols-2 gap-2 @min-[560px]:grid-cols-3">
        <Metric label="Semester GPA" value={summary.semesterGpa !== null ? summary.semesterGpa.toFixed(2) : '—'} suffix="/ 5.00" accent />
        <Metric label="Cumulative CGPA" value={summary.cgpa !== null ? summary.cgpa.toFixed(2) : '—'} suffix="/ 5.00" accent />
        <Metric label="Total units" value={String(summary.cumulativeUnits)} suffix="units" />
      </div>
      {summary.priorUnits > 0 && (
        <p className="mt-2 text-[11px] text-muted">
          Includes {(summary.priorPoints / summary.priorUnits).toFixed(2)} CGPA from {summary.priorUnits} prior units.
        </p>
      )}
      <p className="mt-1.5 text-[11px] text-muted">Classification bands are {HANDBOOK_DISCLAIMER.toLowerCase()}.</p>
    </section>
  )
}
