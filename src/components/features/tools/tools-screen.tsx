"use client";
import { Icon } from '@/components/icons'
import { ScreenHeading } from '@/components/layout/screen-heading'
import { FutKitBadge } from '@/components/ui/futkit-badge'
import { BackupRestore } from '@/components/features/tools/backup-restore'
import { FutminnaContext } from '@/components/features/tools/futminna-context'
import { GpaCalculator } from '@/components/features/tools/gpa/gpa-calculator'
import { useGpaCalculator, type GpaScope } from '@/hooks/use-gpa-calculator'
import { catalog as demoCatalog, notes, type Course, type Note } from '@/lib/demo-data'
import { btn, card, primary, quiet } from '@/lib/ui-styles'
import { usePathname, useRouter } from 'next/navigation'

export function ToolsScreen({
  catalog = demoCatalog,
  tool,
  onSelectTool,
  scope,
  offline,
  recentNotes,
  offlineMessage,
  offlineError,
  saving,
  onOpenNote,
  onSaveNote,
  onRemoveNote,
  onOpenCourse,
}: {
  catalog?: Course[]
  tool: 'CGPA calculator' | 'Offline library'
  onSelectTool: (tool: 'CGPA calculator' | 'Offline library') => void
  scope: GpaScope
  offline: Record<string, string>
  recentNotes: string[]
  offlineMessage: string
  offlineError: string
  saving: string
  onOpenNote: (note: Note) => void
  onSaveNote: (note: Note) => void
  onRemoveNote: (id: string) => void
  onOpenCourse: (c: Course) => void
}) {
  const router = useRouter()
  const pathname = usePathname()
  const calc = useGpaCalculator(scope)

  return <>
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3 sm:mb-6">
      <ScreenHeading label="FUTKIT · Student tools" title="Tools for your semester" desc="Plan your grades and find your saved study materials." />
      <FutminnaContext />
    </div>
    <div role="group" aria-label="Student tools" className="mb-3 flex flex-wrap gap-2">{['CGPA calculator', 'Offline library'].map(t => <button key={t} aria-pressed={tool === t} className={tool === t ? primary : btn} onClick={() => { onSelectTool(t as 'CGPA calculator' | 'Offline library'); const targetRoute = t === 'Offline library' ? '/library' : '/tools'; if (pathname !== targetRoute) router.push(targetRoute) }}>{t}</button>)}</div>
    {tool === 'CGPA calculator' ? <GpaCalculator calc={calc} /> : <article className={card}><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-lg font-extrabold">FUTKIT Offline Library</h3><FutKitBadge tone={Object.keys(offline).length ? 'green' : 'neutral'}>{Object.keys(offline).length} saved</FutKitBadge></div><p className={`mt-1 ${quiet}`}>Saved notes and recently opened built-in notes are available on this browser after FUTKIT is cached.</p>
      {offlineError && <p role="alert" className="mt-3 rounded-xl bg-error p-3 text-sm font-bold text-error-ink">{offlineError}</p>}
      <p role="status" className={quiet}>{offlineMessage}</p>
      {notes.filter(n => offline[n.id] || recentNotes.includes(n.id)).map(n => <div key={n.id} className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3"><div><p className="mb-1 font-extrabold">{n.title}</p><FutKitBadge tone={offline[n.id] ? 'green' : 'neutral'}><Icon name={offline[n.id] ? 'check' : 'clock'} size={14} />{offline[n.id] ? 'Saved offline' : 'Recently opened'}</FutKitBadge></div><div className="flex flex-wrap gap-2"><button className={btn} onClick={() => onOpenNote(n)}>Read</button>{offline[n.id] ? <button className={btn} onClick={() => onRemoveNote(n.id)}>Unsave</button> : <button className={btn} disabled={!!saving} onClick={() => void onSaveNote(n)}>{saving === n.id ? 'Saving…' : 'Save offline'}</button>}</div></div>)}
      {!Object.keys(offline).length && !recentNotes.length && <div className="mt-4 rounded-xl bg-soft p-4"><p className="font-bold">No saved or recently opened notes</p><button className={`${btn} mt-2`} onClick={() => onOpenCourse(catalog[0])}>Find study notes</button></div>}
    </article>}
    {tool === 'Offline library' && <BackupRestore />}
  </>
}
