import Link from "next/link";

export function SiteFooter() {
  return <footer className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-sm text-muted">
    <span className="inline-flex items-center gap-2"><img src="/futminna-mark.jpg" width={22} height={22} alt="" className="size-[22px] rounded bg-paper object-contain" /><span><strong className="text-ink">FUTKIT</strong> · Independent study companion for FUTMINNA students</span></span>
    <div className="flex items-center gap-4 text-xs font-semibold">
      <span>Study resources · CBT practice · Student tools</span>
      <Link href="/admin" className="rounded-lg px-2 py-2 text-muted hover:bg-soft hover:text-ink focus-visible:outline">Admin console</Link>
    </div>
  </footer>
}
