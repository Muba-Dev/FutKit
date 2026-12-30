"use client";
import { Icon } from '@/components/icons'
import { navItems, type Screen } from '@/lib/demo-data'

export function StudentNav({
  mobile,
  screen,
  onBrowse,
  onNavigate,
}: {
  mobile: boolean
  screen: Screen
  onBrowse: () => void
  onNavigate: (to: Screen) => void
}) {
  return <nav aria-label={mobile ? 'Mobile student navigation' : 'Student navigation'} className={mobile ? 'fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-paper/95 px-2 pb-[env(safe-area-inset-bottom)] pt-1 shadow-[0_-8px_24px_#1e1b4b0d] backdrop-blur lg:hidden' : 'hidden items-center gap-1 rounded-2xl border border-line bg-soft/60 p-1 lg:flex'}>
    {navItems.map(n => {
      const active = screen === n.to || (screen === 'course' && n.to === 'courses')
      return <button key={n.to} aria-current={active ? 'page' : undefined} onClick={() => n.to === 'courses' ? onBrowse() : onNavigate(n.to)} className={`relative flex items-center justify-center gap-1.5 text-sm font-semibold transition-colors hover:bg-soft ${mobile ? 'min-h-16 flex-col px-1' : 'min-h-10 rounded-xl px-3.5 lg:px-4'} ${active ? (mobile ? 'text-brand-active' : 'bg-paper text-brand-active shadow-sm') : 'text-muted'}`}>
        {mobile && active && <span aria-hidden="true" className="absolute inset-x-3 top-0 h-[3px] rounded-b-full bg-brand-active" />}
        <span className={mobile ? `grid size-8 place-items-center rounded-xl ${active ? 'bg-soft text-brand-active' : ''}` : ''}><Icon name={n.icon} size={18} /></span>
        <span className={mobile ? 'text-[11px] leading-none tracking-tight' : ''}>{n.name}</span>
      </button>
    })}
  </nav>
}
