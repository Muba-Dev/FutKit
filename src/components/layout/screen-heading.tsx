import { quiet, tag } from '@/lib/ui-styles'

export function ScreenHeading({ label, title, desc, monoLabel = false }: { label: string; title: string; desc: string; monoLabel?: boolean }) {
  return <div className="mb-4 sm:mb-6"><span className={`${tag} ${monoLabel ? 'font-mono' : 'uppercase tracking-widest'}`}>{label}</span><h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:mt-3 sm:text-4xl">{title}</h1><p className={`mt-1 sm:mt-2 ${quiet}`}>{desc}</p></div>
}
