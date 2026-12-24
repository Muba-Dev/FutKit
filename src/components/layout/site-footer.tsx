"use client";
import { Icon } from '@/components/icons'
import type { Screen } from '@/lib/demo-data'
import { btn } from '@/lib/ui-styles'

export function SiteFooter({ onNavigate }: { onNavigate: (to: Screen) => void }) {
  return <footer className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-sm text-muted">
    <span className="inline-flex items-center gap-2"><img src="/futminna-mark.jpg" width={22} height={22} alt="FUTMINNA context mark" className="size-[22px] rounded bg-paper object-contain" /><span><strong className="text-ink">FUTKIT</strong> · Independent study companion for FUTMINNA students</span></span>
    <button className={btn} onClick={() => onNavigate('rep')}><Icon name="upload" size={16} /> Course rep portal</button>
  </footer>
}
