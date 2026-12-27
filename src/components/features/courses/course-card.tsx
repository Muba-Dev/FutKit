"use client";
import { Icon } from '@/components/icons'
import { FutKitBadge } from '@/components/ui/futkit-badge'
import type { Course } from '@/lib/demo-data'
import { btn, card, quiet, tag } from '@/lib/ui-styles'

export function CourseCard({
  c,
  saved,
  materialCount,
  onToggleBookmark,
  onOpen,
}: {
  c: Course
  saved: boolean
  materialCount?: number
  onToggleBookmark: () => void
  onOpen: () => void
}) {
  const files = materialCount ?? 0
  return <article className={`${card} relative grid content-start gap-2 overflow-hidden pt-5 motion-safe:transition-shadow hover:shadow-md sm:pt-6`}>
    <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-1 ${c.cbt ? 'bg-emerald' : c.school === 'SICT' ? 'bg-indigo-400' : 'bg-gold'}`} />
    <div className="flex items-center justify-between gap-2"><span className={`${tag} font-mono`}>{c.code}</span><button title={saved ? `Remove ${c.code} from pinned courses` : `Pin ${c.code} to My Hub`} className={`${btn} w-11 px-0 ${saved ? 'border-brand-active bg-brand-active text-white [[data-theme=dark]_&]:text-brand' : 'bg-paper text-muted hover:bg-soft'}`} aria-label={saved ? `Remove bookmark for ${c.code}` : `Bookmark ${c.code}`} aria-pressed={saved} onClick={onToggleBookmark}><Icon name={saved ? 'check' : 'bookmark'} /></button></div>
    <h3 className="text-lg font-extrabold tracking-tight">{c.title}</h3><p className={quiet}>{c.units} units · {files > 0 ? `${files} verified file${files === 1 ? '' : 's'}` : c.cbt ? 'Starter CBT available' : 'No verified files yet'}</p>
    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2"><FutKitBadge tone={c.cbt ? 'green' : 'neutral'}>{c.cbt ? <><Icon name="zap" size={13} /> CBT available</> : 'No CBT yet'}</FutKitBadge><button onClick={onOpen} className={btn}>Open course <Icon name="arrow" size={15} /></button></div>
  </article>
}
