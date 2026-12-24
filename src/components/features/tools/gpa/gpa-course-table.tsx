"use client";
import { Icon } from '@/components/icons'
import { btn } from '@/lib/ui-styles'
import { GPA_GRADES, type GpaCourse, type GpaGrade } from '@/lib/gpa'

const rowGrid = 'grid grid-cols-[minmax(0,1fr)_44px_52px_34px] items-center gap-1.5 @min-[600px]:grid-cols-[minmax(0,1fr)_76px_76px_38px] @min-[600px]:gap-2'
const cell = 'min-h-9 w-full min-w-0 rounded-lg border border-line bg-paper px-2 text-sm text-ink sm:min-h-10'

export function GpaCourseTable({
  courses,
  invalidUnits,
  onCodeChange,
  onUnitsChange,
  onGradeChange,
  onAdd,
  onRemove,
}: {
  courses: GpaCourse[]
  invalidUnits: boolean
  onCodeChange: (id: string, code: string) => void
  onUnitsChange: (id: string, units: string) => void
  onGradeChange: (id: string, grade: GpaGrade) => void
  onAdd: () => void
  onRemove: (id: string) => void
}) {
  return (
    <section aria-label="Semester courses" className="rounded-2xl border border-line bg-paper p-3 shadow-[0_2px_4px_#0f172a05] sm:p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-sm font-extrabold sm:text-base">Semester courses</h3>
        <span className="text-[11px] font-bold text-muted">A=5 · B=4 · C=3 · D=2 · E=1 · F=0</span>
      </div>
      <div aria-hidden="true" className={`${rowGrid} mb-1 hidden px-0.5 text-[11px] font-bold text-muted @min-[600px]:grid`}>
        <span>Course code</span><span>Units</span><span>Grade</span><span />
      </div>
      <div className="grid gap-1.5 sm:gap-2">
        {courses.map((course, i) => (
          <div className={rowGrid} key={course.id}>
            <input
              aria-label={`Course ${i + 1} code`}
              placeholder="MTH101"
              maxLength={16}
              className={`${cell} font-mono uppercase`}
              value={course.code}
              onChange={e => onCodeChange(course.id, e.target.value.toUpperCase())}
            />
            <input
              aria-label={`Course ${i + 1} credit units`}
              inputMode="numeric"
              placeholder="3"
              className={`${cell} text-center tabular-nums`}
              value={course.units}
              onChange={e => onUnitsChange(course.id, e.target.value)}
            />
            <select
              aria-label={`Course ${i + 1} grade`}
              className={`${cell} px-1 text-center font-bold`}
              value={course.grade}
              onChange={e => onGradeChange(course.id, e.target.value as GpaGrade)}
            >
              {GPA_GRADES.map(grade => <option key={grade} value={grade}>{grade}</option>)}
            </select>
            <button
              type="button"
              aria-label={`Remove course ${i + 1}`}
              onClick={() => onRemove(course.id)}
              className="inline-flex min-h-9 w-full items-center justify-center rounded-lg border border-line text-muted hover:bg-error hover:text-error-ink sm:min-h-10"
            >
              <Icon name="trash" size={15} />
            </button>
          </div>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <button type="button" className={`${btn} min-h-9 px-3 text-xs sm:min-h-10 sm:text-sm`} onClick={onAdd}>+ Add course</button>
        <span className="text-[11px] text-muted">{courses.length} {courses.length === 1 ? 'row' : 'rows'}</span>
      </div>
      {invalidUnits && (
        <p role="alert" className="mt-2 rounded-lg bg-error px-2.5 py-1.5 text-xs font-semibold text-error-ink">
          One or more unit values are invalid. Use whole numbers from 0 to 30.
        </p>
      )}
      <p className="mt-2 text-[11px] text-muted">Units left blank or set to 0 are excluded from your GPA.</p>
    </section>
  )
}
