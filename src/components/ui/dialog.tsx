"use client";
import { useEffect, useRef, type ReactNode } from 'react'
import { btn } from '@/lib/ui-styles'

export function Modal({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    const trigger = document.activeElement
    dialog?.showModal()
    return () => { dialog?.close(); if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true }) }
  }, [])
  return <dialog ref={ref} aria-label={title} onCancel={e => { e.preventDefault(); close() }} className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-md overflow-auto rounded-2xl border border-line bg-paper p-5 text-ink shadow-xl backdrop:bg-black/50">
    <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-xl font-extrabold">{title}</h2><button className={btn} onClick={close} aria-label="Close dialog">×</button></div>{children}
  </dialog>
}
