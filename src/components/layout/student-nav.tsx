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
  return <nav aria-label={mobile ? 'Mobile student navigation' : 'Student navigation'} className={mobile ? 'fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] md:hidden' : 'hidden items-center gap-1 md:flex'}>
    {navItems.map(n => {
      const active = screen === n.to || (screen === 'course' && n.to === 'courses')
      return <button key={n.to} aria-current={active ? 'page' : undefined} onClick={() => n.to === 'courses' ? onBrowse() : onNavigate(n.to)} className={`relative flex items-center justify-center gap-1 text-sm font-bold hover:bg-soft ${mobile ? 'min-h-16 flex-col' : 'min-h-11 rounded-xl px-3 lg:px-4'} ${active ? 'bg-soft text-brand-active' : 'text-muted'}`}>
        {mobile && active && <span aria-hidden="true" className="absolute inset-x-0 top-0 mx-auto h-[3px] w-9 rounded-b bg-brand-active" />}
        <span className={mobile ? `grid h-7 w-11 place-items-center rounded-full ${active ? 'bg-brand-active text-white [[data-theme=dark]_&]:text-brand' : ''}` : ''}><Icon name={n.icon} size={18} /></span>
        {!mobile && n.to === 'cbt' ? 'CBT Practice' : n.name}
      </button>
    })}
  </nav>
}
