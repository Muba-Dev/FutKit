"use client";
import type { ReactNode } from 'react'
import { btn } from '@/lib/ui-styles'

export function FilterPill({ children, active, click }: { children: ReactNode; active: boolean; click: () => void }) {
  return <button aria-pressed={active} onClick={click} className={`${btn} rounded-full ${active ? 'border-ink bg-soft' : 'bg-paper text-muted'}`}>{children}</button>
}
