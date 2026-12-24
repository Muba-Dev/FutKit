export function FutminnaContext({ compact = false }: { compact?: boolean }) {
  return (
    <div className="inline-flex min-w-0 max-w-full items-center gap-2.5 rounded-xl border border-line bg-soft/60 px-2.5 py-1.5">
      <img
        src="/futminna-mark.jpg"
        width={32}
        height={32}
        alt="FUTMINNA logo — FUTKIT is an independent student companion, not an official university portal"
        className="size-8 shrink-0 rounded-lg bg-paper object-contain"
      />
      <div className="min-w-0">
        <p className="truncate text-xs leading-tight font-extrabold text-ink">Built for FUTMINNA students</p>
        {!compact && (
          <p className="mt-0.5 text-[11px] leading-tight text-muted">
            Independent study companion for FUTMINNA students
          </p>
        )}
      </div>
    </div>
  );
}
