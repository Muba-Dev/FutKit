"use client";
import { Icon } from '@/components/icons'
import { StudentNav } from '@/components/layout/student-nav'
import { brandMark, type Screen } from '@/lib/demo-data'
import { btn } from '@/lib/ui-styles'

export function SiteHeader({
  screen,
  dark,
  school,
  level,
  onHome,
  onBrowse,
  onNavigate,
  onToggleDark,
  onOpenProfile,
}: {
  screen: Screen
  dark: boolean
  school: string
  level: string
  onHome: () => void
  onBrowse: () => void
  onNavigate: (to: Screen) => void
  onToggleDark: () => void
  onOpenProfile: () => void
}) {
  return <header className="sticky top-0 z-30 border-b border-line bg-paper">
    <div className="mx-auto flex min-h-[70px] max-w-[1280px] items-center justify-between gap-2 px-4 sm:px-8">
      <button onClick={onHome} aria-label="FUTKIT home" className="flex min-h-11 shrink-0 items-center gap-2.5 text-left">
        <img src={brandMark} width="40" height="40" alt="" className="size-10" onError={e => { e.currentTarget.hidden = true }} />
        <span><strong className="block text-xl leading-tight font-extrabold tracking-tight">FUTKIT</strong><span className="hidden text-xs font-bold text-muted min-[360px]:block">FUTMINNA Student Study Hub</span></span>
      </button>
      <StudentNav mobile={false} screen={screen} onBrowse={onBrowse} onNavigate={onNavigate} />
      <div className="flex items-center gap-1.5 sm:gap-2">
        <button onClick={onToggleDark} aria-label="Dark mode" aria-pressed={dark} className={`${btn} w-11 px-0`}><Icon name={dark ? 'sun' : 'moon'} /></button>
        <button onClick={onOpenProfile} aria-label="Switch department and level" aria-haspopup="dialog" className={`${btn} bg-soft max-lg:w-11 max-lg:px-0`}><Icon name="user" /><span className="hidden lg:inline">{school} · {level}</span></button>
      </div>
    </div>
  </header>
}
