import * as React from 'react';
import { cn } from '@/lib/utils';

type Variant = 'primary' | 'secondary' | 'gold' | 'ghost' | 'danger';
type Size = 'sm' | 'md';

const variants: Record<Variant, string> = {
  primary: 'bg-brand-active text-white hover:bg-[#352d6b] [[data-theme=dark]_&]:text-brand [[data-theme=dark]_&]:hover:bg-indigo-200 border-transparent',
  secondary: 'border-line bg-paper text-ink hover:bg-soft',
  gold: 'bg-gold text-[#241500] hover:bg-amber-400 border-transparent font-extrabold',
  ghost: 'border-transparent bg-transparent text-muted hover:bg-soft hover:text-ink',
  danger: 'bg-error text-error-ink border-error-ink/20 hover:opacity-90',
};

const sizes: Record<Size, string> = {
  sm: 'min-h-9 px-3 text-xs',
  md: 'min-h-11 px-4 text-sm',
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export function Button({ className, variant = 'secondary', size = 'md', type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn('inline-flex items-center justify-center gap-2 rounded-xl border font-bold transition-colors disabled:opacity-50 disabled:pointer-events-none', variants[variant], sizes[size], className)}
      {...props}
    />
  );
}
