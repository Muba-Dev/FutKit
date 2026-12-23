import * as React from 'react';
import { cn } from '@/lib/utils';

type Tone = 'neutral' | 'green' | 'gold' | 'red';
const tones: Record<Tone, string> = {
  neutral: 'bg-soft text-ink',
  green: 'bg-success text-success-ink ring-1 ring-inset ring-emerald/40',
  gold: 'bg-warm text-warm-ink ring-1 ring-inset ring-gold/45',
  red: 'bg-error text-error-ink',
};

export function Badge({ className, tone = 'neutral', ...props }: React.HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-extrabold', tones[tone], className)} {...props} />;
}
