import * as React from 'react';
import { cn } from '@/lib/utils';

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function Input({ className, ...props }, ref) {
  return <input ref={ref} className={cn('min-h-11 w-full min-w-0 rounded-lg border border-line bg-paper px-3 text-sm text-ink placeholder:text-muted/70 focus:outline-none', className)} {...props} />;
});
