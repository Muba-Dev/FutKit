"use client";
import { Icon } from '@/components/icons'
import { FutKitBadge } from '@/components/ui/futkit-badge'
import type { Course } from '@/lib/demo-data'
import { btn, card, quiet, tag } from '@/lib/ui-styles'

export function CourseCard({
  c,
  saved,
  onToggleBookmark,
  onOpen,
}: {
  c: Course
  saved: boolean
  onToggleBookmark: () => void
  onOpen: () => void
}) {
  return <article className={`${card} relative grid content-start gap-2 overflow-hidden pt-5 motion-safe:transition-shadow hover:shadow-md sm:pt-6`}>
    <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-1 ${c.cbt ? 'bg-emerald' : c.school === 'SICT' ? 'bg-indigo-400' : 'bg-gold'}`} />
    <div className="flex items-center justify-between gap-2"><span className={`${tag} font-mono`}>{c.code}</span><button className={`${btn} w-11 px-0 ${saved ? 'bg-soft' : ''}`} aria-label={`Bookmark ${c.code}`} aria-pressed={saved} onClick={onToggleBookmark}><Icon name={saved ? 'check' : 'bookmark'} /></button></div>
    <h3 className="text-lg font-extrabold tracking-tight">{c.title}</h3><p className={quiet}>{c.units} units · {c.cbt ? '2 notes · 2 solved papers' : '0 notes · 0 solved papers'}</p>
    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2"><FutKitBadge tone={c.cbt ? 'green' : 'neutral'}>{c.cbt ? <><Icon name="zap" size={13} /> CBT available</> : 'No CBT yet'}</FutKitBadge><button onClick={onOpen} className={btn}>Open course <Icon name="arrow" size={15} /></button></div>
  </article>
}
