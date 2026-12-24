"use client";
import { field } from '@/lib/ui-styles'

export function SelectField({ label, value, items, change }: { label: string; value: string; items: string[]; change: (s: string) => void }) {
  return <label className="grid gap-1.5 text-sm font-semibold">{label}<select className={field} value={value} onChange={e => change(e.target.value)}>{items.map(i => <option key={i}>{i}</option>)}</select></label>
}
