export const icons: Record<string, string> = {
  book:'M3 4h6a3 3 0 0 1 3 3v14a4 4 0 0 0-4-4H3z M21 4h-6a3 3 0 0 0-3 3v14a4 4 0 0 1 4-4h5z',
  grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z', layers:'m12 3 9 5-9 5-9-5z M3 12l9 5 9-5 M3 16l9 5 9-5',
  arrow:'M4 12h15m-6-6 6 6-6 6', search:'M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z', home:'m3 10 9-7 9 7v11h-6v-7H9v7H3z',
  zap:'m13 2-9 12h7l-1 8 10-12h-7z', tools:'M4 3h16v18H4z M7 8h10 M8 12h1m6 0h1m-8 5h1m6 0h1',
  desktop:'M2 3h20v14H2z M8 21h8m-4-4v4', phone:'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm4 17h2',
  bookmark:'M6 3h12v18l-6-4-6 4z', download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5', file:'M5 2h9l5 5v15H5z M14 2v6h5M8 12h8m-8 4h8',
  upload:'M12 16V4m-5 5 5-5 5 5M4 16v5h16v-5', check:'m4 12 5 5L20 6', moon:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z', clock:'M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  cap:'m2 9 10-5 10 5-10 5z M6 11v5c4 3 8 3 12 0v-5 M22 9v6',
  trash:'M4 7h16M10 4h4m-8 3 1 13h10l1-13M10 11v6m4-6v6', user:'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z', flag:'M5 22V3m0 1c5-5 9 5 15 0v11c-6 5-10-5-15 0', sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1m-2 6a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z', offline:'M3 3l18 18M2 8a16 16 0 0 1 3-2m4-1a16 16 0 0 1 13 3M5 12a11 11 0 0 1 5-2m4 0a11 11 0 0 1 5 2m-11 4a6 6 0 0 1 8 0m-4 4h.01',
}

export function Icon({ name, size = 18 }: { name: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={icons[name]} />
    </svg>
  )
}
