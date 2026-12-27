"use client";
import type { RefObject } from 'react'
import { Icon } from '@/components/icons'
import { CourseCard } from '@/components/features/courses/course-card'
import { StudyArt } from '@/components/features/home/study-art'
import { catalog as demoCatalog, type Course, type Screen } from '@/lib/demo-data'
import type { RankedCourse } from '@/lib/search'
import { btn, card, gold, quiet, tag } from '@/lib/ui-styles'

export function LandingScreen({
  catalog = demoCatalog,
  query,
  onQueryChange,
  searchFocus,
  onSearchFocusChange,
  searchBox,
  searchMatches,
  materialCounts = {},
  saved,
  onToggleBookmark,
  onSubmitSearch,
  onOpenCourse,
  onNavigate,
  onOpenProfile,
  onBrowse,
  onReview,
  onFocusSearch,
}: {
  catalog?: Course[]
  query: string
  onQueryChange: (value: string) => void
  searchFocus: boolean
  onSearchFocusChange: (value: boolean) => void
  searchBox: RefObject<HTMLInputElement | null>
  searchMatches: RankedCourse<Course>[]
  materialCounts?: Record<string, number>
  saved: string[]
  onToggleBookmark: (code: string) => void
  onSubmitSearch: () => void
  onOpenCourse: (c: Course, tab?: number) => void
  onNavigate: (to: Screen) => void
  onOpenProfile: () => void
  onBrowse: () => void
  onReview: () => void
  onFocusSearch: () => void
}) {
  return <>
    <section className="relative isolate grid items-center rounded-[28px] bg-[radial-gradient(ellipse_at_88%_15%,#53408d_0%,#2d245d_40%,#1a1744_77%)] px-5 py-7 text-white shadow-[0_14px_40px_-22px_#31256780] @min-[750px]:grid-cols-[1.18fr_1fr] @min-[750px]:px-11 @min-[750px]:py-10">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]"><div className="absolute -top-40 -right-34 size-[420px] rounded-full border border-indigo-300/25 shadow-[0_0_0_27px_#c7bafa14,0_0_0_58px_#c7bafa12,0_0_0_90px_#c7bafa12]" /><div className="absolute inset-x-0 bottom-0 h-1 bg-linear-to-r from-amber-300 via-violet-400 to-emerald-300" /></div>
      <div className="relative z-10 min-w-0">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#8674b7] bg-[#3b3066] px-3 py-1.5 text-xs font-extrabold tracking-wider text-amber-200"><Icon name="cap" size={16} /> BUILT FOR FUTMINNA STUDENTS</span>
        <h1 className="mt-4 text-[clamp(2.35rem,5vw,4.35rem)] leading-[1.08] font-extrabold tracking-[-.055em]">Study smarter.<br /><span className="text-[#ffcf72]">Walk in ready.</span></h1>
        <p className="mt-4 max-w-md text-[15px] leading-7 text-indigo-100 sm:text-base">Find lecture notes, solved past questions, and CBT practice for your courses. No login needed.</p>
        <form role="search" className="relative mt-5" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) onSearchFocusChange(false) }} onSubmit={e => { e.preventDefault(); onSubmitSearch() }}>
          <div className="flex items-center gap-1 rounded-xl bg-white p-1.5 text-[#1e1b4b] shadow-lg"><label className="flex min-w-0 flex-1 items-center gap-2 pl-2"><Icon name="search" size={18} /><span className="sr-only">Search course code, topic, or past question</span><input ref={searchBox} type="search" className="min-h-11 min-w-0 flex-1 rounded bg-white text-sm text-slate-900 placeholder:text-slate-600" placeholder="Search CHM101, a topic, or past questions" value={query} onFocus={() => onSearchFocusChange(true)} onKeyDown={e => { if (e.key === 'Escape') onSearchFocusChange(false) }} onChange={e => { onQueryChange(e.target.value); onSearchFocusChange(true) }} /></label><button className={gold}>Search</button></div>
          {searchFocus && query.trim() && <div className="absolute z-20 mt-2 max-h-72 w-full overflow-y-auto rounded-xl border border-line bg-paper p-2 text-ink shadow-lg" aria-label="Matching courses">{searchMatches.length ? searchMatches.slice(0, 8).map(({ course: c, reason }) => <button type="button" key={c.code} onClick={() => onOpenCourse(c)} className="flex min-h-11 w-full items-center gap-2 rounded-lg px-2 text-left text-sm font-bold hover:bg-soft"><span className={`${tag} font-mono`}>{c.code}</span><span className="min-w-0 flex-1 truncate">{c.title}</span><span className="shrink-0 text-[11px] font-bold text-muted">{reason}</span></button>) : <p role="status" className="p-2 text-sm">No catalogue matches. Try a course code or topic.</p>}</div>}
        </form>
        <div className="mt-2 flex flex-wrap items-center gap-x-2 text-sm text-indigo-100"><span className="mr-1">Try:</span>{catalog.slice(0, 3).map(c => <button key={c.code} className="group min-h-11 font-mono font-bold" onClick={() => onOpenCourse(c)}><span className="rounded-lg border border-indigo-300/45 bg-[#393166] px-2 py-1.5 text-indigo-50 group-hover:bg-[#534582]">{c.code}</span></button>)}</div>
      </div>
      <div className="hidden justify-center @min-[750px]:flex"><StudyArt /></div>
    </section>
    <section className={`${card} mt-4 flex flex-wrap items-center justify-between gap-3 border-s-4 border-s-gold`}><div className="flex items-center gap-3"><span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-warm text-warm-ink"><Icon name="user" size={21} /></span><div><h2 className="text-base font-extrabold sm:text-lg">Set My Department &amp; Level</h2><p className={`mt-0.5 ${quiet}`}>Choose your school, department, level, and semester to make My Hub yours.</p></div></div><button className={`${gold} max-sm:w-full`} onClick={onOpenProfile}>Personalize my hub <Icon name="arrow" size={17} /></button></section>
    <section aria-label="Study shortcuts" className="mt-4 grid gap-2 @min-[690px]:grid-cols-3 @min-[690px]:gap-3">
      {[
        { title: 'Lecture notes', detail: 'Start with MTH101', icon: 'book', tone: 'bg-soft text-brand-active', action: () => onOpenCourse(catalog[0]) },
        { title: 'Solved questions', detail: 'See worked solutions', icon: 'file', tone: 'bg-success text-success-ink', action: () => onOpenCourse(catalog[0], 1) },
        { title: 'CBT practice', detail: 'Try a practice test', icon: 'zap', tone: 'bg-warm text-warm-ink', action: () => onNavigate('cbt') },
      ].map(item => <button key={item.title} onClick={item.action} className={`${card} group flex min-h-16 items-center gap-3 py-2.5 text-left hover:border-brand-active sm:py-3`}><span className={`grid size-10 shrink-0 place-items-center rounded-xl ${item.tone}`}><Icon name={item.icon} /></span><span className="min-w-0 flex-1"><strong className="block text-sm">{item.title}</strong><span className={`block ${quiet}`}>{item.detail}</span></span><span className="shrink-0 text-brand-active motion-safe:transition-transform group-hover:translate-x-0.5"><Icon name="arrow" size={16} /></span></button>)}
    </section>
    <section aria-labelledby="flow" className="mt-8"><p className="text-xs font-extrabold tracking-[.15em] text-muted">01 / JOURNEY MAP</p><h2 id="flow" className="mt-1 text-2xl font-extrabold tracking-tight">From discovery to revision</h2>
      <ol className="mt-4 grid rounded-2xl border border-line bg-paper p-2 @min-[750px]:grid-cols-5 @min-[750px]:p-3">
        {[{ name: 'Discover', detail: 'Find a course or topic', icon: 'search', action: onFocusSearch }, { name: 'Personalize', detail: 'Set up your semester', icon: 'user', action: onOpenProfile }, { name: 'Study', detail: 'Read notes and solutions', icon: 'book', action: () => onOpenCourse(catalog[0]) }, { name: 'Practice', detail: 'Start a CBT session', icon: 'zap', action: () => onNavigate('cbt') }, { name: 'Review', detail: 'Open the CBT scorecard', icon: 'check', action: onReview }].map((s, i) => <li key={s.name} className="relative min-w-0">{i < 4 && <span aria-hidden="true" className="absolute top-10 left-[32px] h-full border-l border-dashed border-line @min-[750px]:top-[29px] @min-[750px]:left-[56px] @min-[750px]:h-0 @min-[750px]:w-[calc(100%-46px)] @min-[750px]:border-t @min-[750px]:border-l-0" />}<button onClick={s.action} className="relative flex min-h-16 w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-soft @min-[750px]:flex-col @min-[750px]:items-start"><span className={`grid size-11 shrink-0 place-items-center rounded-xl ${i === 0 ? 'bg-[#1e1b4b] text-white' : i === 3 ? 'bg-warm text-warm-ink' : i === 4 ? 'bg-success text-success-ink' : 'bg-soft text-ink'}`}><Icon name={s.icon} /></span><span><strong className="block text-sm">0{i + 1} · {s.name}</strong><span className={`block ${quiet}`}>{s.detail}</span></span></button></li>)}
      </ol>
    </section>
    <div className="mt-8 flex flex-wrap items-end justify-between gap-2"><div><p className="text-xs font-extrabold tracking-[.15em] text-muted">02 / COURSE CATALOG</p><h2 className="mt-1 text-2xl font-extrabold tracking-tight">Start with a course</h2></div><button className={btn} onClick={onBrowse}>Browse all courses <Icon name="arrow" size={15} /></button></div>
    <div className="mt-2 grid gap-3 @min-[600px]:grid-cols-2 @min-[880px]:grid-cols-3">{catalog.slice(0, 3).map(c => <CourseCard key={c.code} c={c} saved={saved.includes(c.code)} materialCount={materialCounts[c.code]} onToggleBookmark={() => onToggleBookmark(c.code)} onOpen={() => onOpenCourse(c)} />)}</div>
  </>
}
