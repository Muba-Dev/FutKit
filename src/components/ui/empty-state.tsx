import { Button } from './button';

export function EmptyState({ title, description, actionLabel, onAction }: { title: string; description: string; actionLabel?: string; onAction?: () => void; }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-soft/50 p-6 text-center">
      <h3 className="text-base font-extrabold text-ink">{title}</h3>
      <p className="mt-1 text-sm text-muted">{description}</p>
      {actionLabel && onAction && <Button className="mt-4" onClick={onAction}>{actionLabel}</Button>}
    </div>
  );
}
