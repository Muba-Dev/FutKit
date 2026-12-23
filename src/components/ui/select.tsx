import * as React from 'react';
import { cn } from '@/lib/utils';

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(function Select({ className, children, ...props }, ref) {
  return <select ref={ref} className={cn('min-h-11 w-full min-w-0 rounded-lg border border-line bg-paper px-3 text-sm text-ink', className)} {...props}>{children}</select>;
});
