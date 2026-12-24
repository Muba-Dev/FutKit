import type { ReactNode } from 'react'
import { tag } from '@/lib/ui-styles'

export function FutKitBadge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'green' | 'gold' | 'red' }) {
  return <span className={`${tag} ${tone === 'green' ? 'bg-success text-success-ink ring-1 ring-inset ring-emerald/40' : tone === 'gold' ? 'bg-warm text-warm-ink ring-1 ring-inset ring-gold/45' : tone === 'red' ? 'bg-error text-error-ink' : ''}`}>{children}</span>
}
