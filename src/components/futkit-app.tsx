"use client";
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Icon } from '@/components/icons'
import { SiteFooter } from '@/components/layout/site-footer'
import { SiteHeader } from '@/components/layout/site-header'
import { StudentNav } from '@/components/layout/student-nav'
import { CourseDetailScreen } from '@/components/features/courses/course-detail-screen'
import { CoursesScreen, type CourseFilter } from '@/components/features/courses/courses-screen'
import { CbtScreen } from '@/components/features/cbt/cbt-screen'
import { CbtSetupBody, CbtSubmitBody } from '@/components/features/cbt/cbt-modals'
import { LandingScreen } from '@/components/features/home/landing-screen'
import { ProfileSwitcher } from '@/components/features/home/profile-switcher'
import { HubScreen } from '@/components/features/hub/hub-screen'
import { ToolsScreen } from '@/components/features/tools/tools-screen'
import { Modal } from '@/components/ui/dialog'
import {
  emptyFilter, notes, questions, restoreCbt, routeForScreen, saveLocal, screens, stored, write,
  type CbtSnapshot, type Course, type MistakeBankEntry, type Note, type Profile, type Question, type Screen,
} from '@/lib/demo-data'
import { aggregateTopicScores, questionKey, readCbtHistory, saveCbtHistory, scoreTopics, type AttemptRecord } from '@/lib/cbt-history'
import { createCbtRandomSeed, prepareCbtExam } from '@/lib/cbt/question-bank'
import { getResumeTarget, type ResumeTarget } from '@/lib/reader-offline'
import { searchCourses } from '@/lib/search'
import { useCbtQuestionBank } from '@/hooks/use-cbt-question-bank'
import { useLiveData } from '@/hooks/use-live-data'
import { createClient } from '@/lib/supabase/client'
import { createCbtQuestionReport } from '@/lib/supabase/cbt-questions'

// Route/state shell: keeps the Figma design intact while composing real feature components.
function App({ initialScreen, initialTool }: { initialScreen?: Screen; initialTool?: 'CGPA calculator' | 'Offline library' }) {
  const router = useRouter()
  const pathname = usePathname()
  const live = useLiveData()
  const catalog = live.courses
  const [restored] = useState(restoreCbt)
  const restoredLocalItems = restored.run?.items.map(i => questions[i]).filter((q): q is Question => Boolean(q)) ?? []
  const canRestoreRun = restoredLocalItems.length === (restored.run?.items.length ?? 0) && restoredLocalItems.length > 0
  const [screen, setScreen] = useState<Screen>(initialScreen ?? (canRestoreRun && restored.run?.stage === 'active' ? 'cbt' : 'landing'))
  const [dark, setDark] = useState(() => stored('dark', false))
  const [returning, setReturning] = useState(() => stored('visited', false))
  const [profile, setProfile] = useState<Profile>(() => stored('profile', { school: stored('school', 'SICT'), department: stored('department', 'Computer Science'), level: stored('level', '100L'), semester: stored('semester', '1st') }))
  const { school, department, level, semester } = profile
  const [profileError, setProfileError] = useState('')
  const [filter, setFilter] = useState<CourseFilter>(emptyFilter)
  const [query, setQuery] = useState('')
  const [course, setCourse] = useState<Course>(() => {
    const code = /^\/(?:courses|cbt)\/([^/]+)$/i.exec(pathname ?? '')?.[1]
    return catalog.find(c => c.code.toLowerCase() === decodeURIComponent(code ?? '').toLowerCase()) ?? catalog[0]
  })
  const [tab, setTab] = useState(0)
  const [saved, setSaved] = useState<string[]>(() => stored('bookmarks', ['MTH101']))
  const [offline, setOffline] = useState<Record<string, string>>(() => stored('offline', {}))
  const [recentNotes, setRecentNotes] = useState<string[]>(() => stored('recent-notes', []))
  const [saving, setSaving] = useState('')
  const [offlineMessage, setOfflineMessage] = useState('')
  const [offlineError, setOfflineError] = useState('')
  const [online, setOnline] = useState(() => navigator.onLine)
  const [searchFocus, setSearchFocus] = useState(false)
  const deadline = useRef(canRestoreRun ? (restored.run?.deadline ?? 0) : 0)
  const completed = useRef(canRestoreRun ? (restored.run?.stage === 'results') : false)
  const sampleReview = useRef(false)
  const [cbtError, setCbtError] = useState('')
  const [lastNote, setLastNote] = useState<Note>(() => notes.find(note => note.id === recentNotes[0]) ?? notes[0])
  const [dialog, setDialog] = useState<'profile' | 'notes' | 'setup' | 'submit' | null>(null)
  const [mode, setMode] = useState(restored.run?.mode ?? 'Practice mode')
  const [setupMode, setSetupMode] = useState('Practice mode')
  const [showFeedback, setShowFeedback] = useState(restored.run?.showFeedback ?? true)
  const [size, setSize] = useState('40')
  const [stage, setStage] = useState<'intro' | 'active' | 'results'>(canRestoreRun ? (restored.run?.stage ?? 'intro') : 'intro')
  const [test, setTest] = useState<Question[]>(() => {
    if (canRestoreRun) return restoredLocalItems
    return questions.filter(q => (q.courseCode ?? 'MTH101') === 'MTH101')
  })
  const [idx, setIdx] = useState(canRestoreRun ? (restored.run?.idx ?? 0) : 0)
  const [answers, setAnswers] = useState<Record<number, number>>(canRestoreRun ? (restored.run?.answers ?? {}) : {})
  const [flags, setFlags] = useState<number[]>(canRestoreRun ? (restored.run?.flags ?? []) : [])
  const [seconds, setSeconds] = useState(() => Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000)))
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [attempts, setAttempts] = useState(restored.attempts)
  const [cbtHistory, setCbtHistory] = useState<AttemptRecord[]>(readCbtHistory)
  const [autoSubmitted, setAutoSubmitted] = useState(false)
  const [cbtSeed, setCbtSeed] = useState(restored.run?.seed ?? '')
  const [reportNotice, setReportNotice] = useState('')
  const [resumeTarget, setResumeTarget] = useState<ResumeTarget | null>(null)
  const [mistakeBank, setMistakeBank] = useState<MistakeBankEntry[]>(() => {
    const value = stored<MistakeBankEntry[]>('mistake-bank', [])
    return Array.isArray(value) ? value.filter(entry => entry?.question && Number.isFinite(entry.streak)) : []
  })
  const [tool, setTool] = useState<'CGPA calculator' | 'Offline library'>(initialTool ?? 'CGPA calculator')
  const preview = useRef<HTMLElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const [jump, setJump] = useState(false)
  const searchBox = useRef<HTMLInputElement>(null)
  const missed = test.filter((item, i) => answers[i] !== item.answer)
  const score = test.length ? Math.round(100 * (test.length - missed.length) / test.length) : 0
  const examDate = useRef(new Date(Date.now() + 14 * 86400000))
  const days = Math.max(0, Math.ceil((examDate.current.getTime() - Date.now()) / 86400000))

  const materialSources = useMemo(() => live.materials.map(m => ({
    courseCode: m.courses?.code,
    title: m.title,
    topic: m.topic,
  })), [live.materials])
  const materialCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const m of live.materials) {
      const code = m.courses?.code
      if (code) counts[code] = (counts[code] ?? 0) + 1
    }
    return counts
  }, [live.materials])
  const searchCatalog = (courses: Course[]) => searchCourses(query, courses, materialSources)
  const searchMatches = searchCatalog(catalog)
  const matches = searchCatalog(catalog.filter(c =>
    (filter.school === 'All schools' || c.school === 'All' || c.school === filter.school) &&
    (filter.level === 'All levels' || c.level === filter.level) &&
    (filter.semester === 'All semesters' || c.semester === filter.semester)
  ))
  const questionBank = useCbtQuestionBank(course.id ?? null, course.code)
  const activeQuestions = questionBank.questions
  const topicScores = useMemo(() => aggregateTopicScores(cbtHistory.filter(h => !h.courseCode || h.courseCode === course.code)), [cbtHistory, course.code])
  const weakTopics = topicScores.filter(t => t.percent < 70).slice(0, 3)

  function navigate(to: Screen, scroll = true, courseCode = course.code) {
    if (to !== screen) setSearchFocus(false)
    setScreen(to)
    setJump(scroll)
    if (scroll && to === screen) { preview.current?.scrollIntoView({ block: 'start' }); heading.current?.focus({ preventScroll: true }) }
    const targetRoute = to === 'tools' ? (tool === 'Offline library' ? '/library' : '/tools')
      : to === 'course' ? `/courses/${courseCode}`
      : to === 'cbt' ? `/cbt/${courseCode}`
      : routeForScreen[to]
    if (targetRoute && pathname !== targetRoute) router.push(targetRoute)
  }
  useEffect(() => { if (jump) { preview.current?.scrollIntoView({ block: 'start' }); heading.current?.focus({ preventScroll: true }); setJump(false) } }, [screen, jump])
  useEffect(() => { write('dark', dark) }, [dark])
  useEffect(() => { write('bookmarks', saved) }, [saved])
  useEffect(() => {
    if (!returning) write('visited', true)
    setResumeTarget(getResumeTarget())
  }, [returning])
  useEffect(() => {
    const code = /^\/(?:courses|cbt)\/([^/]+)$/i.exec(pathname ?? '')?.[1]
    if (!code) return
    const found = catalog.find(c => c.code.toLowerCase() === decodeURIComponent(code).toLowerCase())
    if (found) setCourse(found)
  }, [pathname, catalog])
  useEffect(() => {
    const update = () => { setOnline(navigator.onLine); setResumeTarget(getResumeTarget()) }
    window.addEventListener('online', update); window.addEventListener('offline', update)
    return () => { window.removeEventListener('online', update); window.removeEventListener('offline', update) }
  }, [])
  useEffect(() => {
    if (stage !== 'active' || mode !== 'Exam mode') return
    const timer = window.setInterval(() => setSeconds(Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000))), 250)
    return () => window.clearInterval(timer)
  }, [stage, mode])
  useEffect(() => {
    if (screen !== 'cbt' || stage !== 'active' || mode !== 'Practice mode') return
    const timer = window.setInterval(() => setElapsedSeconds(value => value + 1), 1000)
    return () => window.clearInterval(timer)
  }, [screen, stage, mode])
  useEffect(() => {
    if (stage === 'active' && mode === 'Exam mode' && seconds === 0 && !completed.current) finishTest(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seconds, stage, mode])
  useEffect(() => {
    if (stage === 'intro' || sampleReview.current) return
    const items = test.map(item => {
      const byId = item.id ? activeQuestions.findIndex(q => q.id === item.id) : -1
      if (byId >= 0) return byId
      const localIndex = questions.findIndex(q => (q.id && item.id && q.id === item.id) || q.prompt === item.prompt)
      return localIndex
    }).filter(i => i >= 0)
    const questionIds = test.map(item => item.id).filter((id): id is string => Boolean(id))
    const snapshot: CbtSnapshot = { run: { items, questionIds, idx, answers, flags, mode, showFeedback, deadline: deadline.current, stage, seed: cbtSeed || undefined, courseCode: course.code }, attempts }
    setCbtError(saveLocal('cbt', snapshot))
  }, [test, idx, answers, flags, mode, showFeedback, stage, attempts, cbtSeed, activeQuestions, course.code])

  function courseQuestions(code = course.code) {
    return (code === course.code ? activeQuestions : questions.filter(q => (q.courseCode ?? 'MTH101') === code)) as Question[]
  }
  function start(items: Question[], nextMode = setupMode, seed = createCbtRandomSeed(), timeLimitSeconds = items.length * 60) {
    if (!items.length) return
    completed.current = false; sampleReview.current = false; setAutoSubmitted(false)
    setCbtSeed(seed)
    deadline.current = Date.now() + timeLimitSeconds * 1000
    setMode(nextMode); setTest(items); setIdx(0); setAnswers({}); setFlags([]); setElapsedSeconds(0)
    setSeconds(timeLimitSeconds); setDialog(null); setStage('active'); navigate('cbt', true, course.code)
  }
  function updateMistakeBank() {
    const next = mistakeBank.map(entry => ({ ...entry }))
    test.forEach((question, i) => {
      const entryIndex = next.findIndex(entry => entry.question.id === question.id || (!entry.question.id && entry.question.prompt === question.prompt))
      if (answers[i] === question.answer) {
        if (entryIndex >= 0) {
          const streak = next[entryIndex].streak + 1
          if (streak >= 2) next.splice(entryIndex, 1)
          else next[entryIndex] = { ...next[entryIndex], streak }
        }
      } else if (entryIndex >= 0) {
        next[entryIndex] = { ...next[entryIndex], streak: 0 }
      } else {
        next.unshift({ question, streak: 0 })
      }
    })
    setMistakeBank(next)
    saveLocal('mistake-bank', next)
  }
  function recordAttempt(wasAutoSubmitted: boolean) {
    if (sampleReview.current) return
    const record: AttemptRecord = {
      at: new Date().toISOString(),
      courseCode: course.code,
      mode,
      score,
      total: test.length,
      autoSubmitted: wasAutoSubmitted,
      seed: cbtSeed || undefined,
      topics: scoreTopics(test, missed),
      missed: missed.map(questionKey),
    }
    const next = [record, ...cbtHistory].slice(0, 30)
    setCbtHistory(next)
    saveCbtHistory(next)
  }
  function finishTest(wasAutoSubmitted = false) {
    if (completed.current) return
    completed.current = true
    setAutoSubmitted(wasAutoSubmitted)
    setAttempts(a => [...a, score])
    updateMistakeBank()
    recordAttempt(wasAutoSubmitted)
    setStage('results')
    setDialog(null)
    setJump(true)
  }
  function requestFinish() {
    const unanswered = test.length - Object.keys(answers).length
    if (unanswered > 0 || flags.length > 0) {
      setDialog('submit')
      return
    }
    finishTest(false)
  }
  function review() {
    if (stage === 'intro') {
      const pool = courseQuestions()
      const sample = pool.slice(0, Math.min(3, pool.length))
      if (!sample.length) { navigate('cbt', true, course.code); return }
      sampleReview.current = true
      setCbtSeed('sample-review')
      setTest(sample)
      setIdx(0)
      const demoAnswers = sample.reduce<Record<number, number>>((acc, item, i) => {
        acc[i] = i === 0 ? item.answer : (item.answer === 0 ? 1 : 0)
        return acc
      }, {})
      setAnswers(demoAnswers)
      setStage('results')
    }
    navigate('cbt', true, course.code)
  }
  function openCourse(c: Course, t = 0) { setCourse(c); setTab(t); navigate('course', true, c.code) }
  function openNote(note: Note) {
    setLastNote(note); setDialog('notes')
    if (recentNotes[0] === note.id) return
    const next = [note.id, ...recentNotes.filter(id => id !== note.id)]
    setOfflineError(saveLocal('recent-notes', next))
    setRecentNotes(next)
  }
  function browse() { setQuery(''); setFilter(emptyFilter); navigate('courses') }
  async function saveNote(note: Note) {
    if (saving) return
    setSaving(note.id); setOfflineMessage(''); setOfflineError('')
    await new Promise(resolve => window.setTimeout(resolve, 250))
    const next = { ...offline, [note.id]: note.body }
    const error = saveLocal('offline', next)
    if (!error) { setOffline(next); setOfflineMessage(`${note.title} is available offline on this device.`) }
    else setOfflineError(error)
    setSaving('')
  }
  function removeNote(id: string) {
    const next = { ...offline }; delete next[id]
    setOfflineMessage('')
    const error = saveLocal('offline', next)
    setOfflineError(error)
    if (!error) { setOffline(next); setOfflineMessage('Removed from your saved notes.') }
  }
  function toggle(list: string[], item: string, set: (s: string[]) => void) { set(list.includes(item) ? list.filter(x => x !== item) : [...list, item]) }
  function selectTool(next: 'CGPA calculator' | 'Offline library', scroll = true) { setTool(next); navigate('tools', scroll) }
  function retakeMissed() {
    const items = mistakeBank.map(entry => entry.question).filter(q => (q.courseCode ?? 'MTH101') === course.code).slice(0, 5)
    if (items.length) start(items, 'Practice mode')
  }
  function fixWeakTopic(topic: string) {
    const note = notes.find(item => item.topic === topic && (item.courseCode ?? 'MTH101') === course.code)
      ?? notes.find(item => item.topic === topic)
      ?? notes.find(item => (item.courseCode ?? 'MTH101') === course.code)
      ?? notes[0]
    openNote(note)
    const pool = courseQuestions().filter(item => item.topic === topic)
    const base = pool.length ? pool : courseQuestions()
    const drill = Array.from({ length: Math.min(5, Math.max(base.length, 1)) }, (_, i) => base[i % base.length]).filter(Boolean)
    start(drill, 'Practice mode')
  }

  async function reportQuestion(question: Question) {
    const q = question as Question & { sourceMaterialId?: string }
    const id = q.id
    if (!id) { setReportNotice('This local practice question cannot be reported yet. Publish it to the verified question bank first.'); return }
    const client = createClient()
    if (!client) { setReportNotice('Connect Supabase to report question issues.'); return }
    const { data: { user } } = await client.auth.getUser()
    if (!user) { setReportNotice('Sign in with a FUTKIT account to report a question issue. (Student sign-in is optional; study access remains open.)'); return }
    const reasonInput = window.prompt('Report issue: enter one of answer_key, question_text, options, explanation, other', 'answer_key')
    if (!reasonInput) return
    const reason = ['answer_key','question_text','options','explanation','other'].includes(reasonInput) ? reasonInput as 'answer_key'|'question_text'|'options'|'explanation'|'other' : 'other'
    const details = window.prompt('Optional details for the admin reviewer (source/reference):', '') ?? ''
    try {
      await createCbtQuestionReport(client, id, user.id, reason, details)
      setReportNotice('Question issue reported. An administrator will review it.')
    } catch (error) {
      setReportNotice(error instanceof Error ? error.message : 'Could not report this question.')
    }
  }
  function resumeFile(target: ResumeTarget) {
    const code = target.courseCode || 'MTH101'
    router.push(`/courses/${encodeURIComponent(code)}/read/${encodeURIComponent(target.id)}?page=${target.lastPage}`)
  }

  const testing = screen === 'cbt' && stage === 'active'
  const renderDialog = (): ReactNode => {
    if (dialog === 'profile') return <ProfileSwitcher profile={profile} close={() => setDialog(null)} apply={next => { setProfile(next); setProfileError(saveLocal('profile', next)); setDialog(null); navigate('hub') }} />
    if (dialog === 'notes') return <Modal title={lastNote.title} close={() => setDialog(null)}><p className="mb-3 font-mono text-sm font-bold">{lastNote.courseCode ?? 'MTH101'} · {lastNote.week}</p><p className="whitespace-pre-line text-sm leading-7">{offline[lastNote.id] ?? lastNote.body}</p></Modal>
    if (dialog === 'setup') return <Modal title={`Set up ${course.code} CBT`} close={() => setDialog(null)}><CbtSetupBody setupMode={setupMode} onModeChange={setSetupMode} size={size} onSizeChange={setSize} showFeedback={showFeedback} onShowFeedbackChange={setShowFeedback} maxQuestions={Math.max(1, courseQuestions().length)} onStart={() => {
      if (setupMode === 'Retake missed questions') retakeMissed()
      else {
        const pool = courseQuestions()
        if (setupMode === 'Exam mode') {
          const blueprint = questionBank.blueprint
            ? { ...questionBank.blueprint, questionCount: Math.min(Math.max(1, Number(size) || questionBank.blueprint.questionCount), pool.length || 1) }
            : { courseId: course.id ?? course.code, questionCount: Math.max(1, Math.min(Number(size) || 40, pool.length || 1)), timeLimitMinutes: Math.max(1, Math.min(Number(size) || 40, pool.length || 1)), shuffleQuestions: true, shuffleOptions: false }
          const prepared = prepareCbtExam(pool, blueprint, createCbtRandomSeed())
          start(prepared.questions, setupMode, prepared.seed, prepared.timeLimitSeconds)
        } else {
          const count = Math.max(1, Math.min(Number(size) || pool.length, pool.length || 1))
          start(pool.slice(0, count), setupMode, createCbtRandomSeed(), count * 60)
        }
      }
    }} /></Modal>
    if (dialog === 'submit') return <Modal title={mode === 'Exam mode' ? 'Submit your exam?' : 'Submit your test?'} close={() => setDialog(null)}><CbtSubmitBody unanswered={test.length - Object.keys(answers).length} flagged={flags.length} examMode={mode === 'Exam mode'} onBack={() => setDialog(null)} onSubmit={() => finishTest(false)} /></Modal>
    return null
  }

  return <div data-theme={dark ? 'dark' : 'light'} className="min-h-screen bg-canvas text-ink">
    {!testing && <SiteHeader screen={screen} dark={dark} school={school} level={level} onHome={() => navigate('landing')} onBrowse={browse} onNavigate={to => navigate(to)} onToggleDark={() => setDark(!dark)} onOpenProfile={() => setDialog('profile')} />}
    <main ref={preview} className="@container mx-auto min-h-[75vh] max-w-[1280px] scroll-mt-[70px] px-4 pt-5 pb-24 sm:px-8 sm:pt-8 md:pb-12">
      <h2 ref={heading} tabIndex={-1} className="sr-only">{screens.find(s => s.id === screen)?.name}</h2>
      {!online && <div role="status" className="mb-4 flex items-center gap-2 rounded-xl bg-warm px-3 py-2 text-sm font-bold text-warm-ink"><Icon name="offline" size={17} /> You’re offline. Open your saved or recently read notes in the Offline Library.</div>}
      {screen === 'cbt' && cbtError && <p role="alert" className="mb-4 rounded-xl bg-error p-3 text-sm font-bold text-error-ink">CBT progress was not saved. {cbtError}</p>}
      {screen === 'hub' && profileError && <p role="alert" className="mb-4 rounded-xl bg-error p-3 text-sm font-bold text-error-ink">Your new profile applies to this session only. {profileError}</p>}
      {screen === 'course' && offlineError && <p role="alert" className="mb-4 rounded-xl bg-error p-3 text-sm font-bold text-error-ink">{offlineError}</p>}

      {screen === 'landing' && <LandingScreen catalog={catalog} query={query} onQueryChange={setQuery} searchFocus={searchFocus} onSearchFocusChange={setSearchFocus} searchBox={searchBox} searchMatches={searchMatches} materialCounts={materialCounts} saved={saved} onToggleBookmark={code => toggle(saved, code, setSaved)} onSubmitSearch={() => { setFilter(emptyFilter); navigate('courses') }} onOpenCourse={openCourse} onNavigate={to => navigate(to)} onOpenProfile={() => setDialog('profile')} onBrowse={browse} onReview={review} onFocusSearch={() => { searchBox.current?.scrollIntoView({ block: 'center' }); searchBox.current?.focus() }} />}

      {screen === 'hub' && <HubScreen catalog={catalog} profile={profile} lastNote={lastNote} recentNotes={recentNotes} days={days} examDateLabel={examDate.current.toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })} saved={saved} materialCounts={materialCounts} resumeTarget={resumeTarget} weakTopics={weakTopics} attemptCount={cbtHistory.length} returning={returning} onToggleBookmark={code => toggle(saved, code, setSaved)} onOpenNote={openNote} onOpenCourse={openCourse} onResumeFile={resumeFile} onFixWeakTopic={fixWeakTopic} onNavigate={to => navigate(to)} onSelectTool={selectTool} />}

      {screen === 'courses' && <CoursesScreen query={query} onQueryChange={setQuery} filter={filter} onFilterChange={setFilter} matches={matches} materialCounts={materialCounts} saved={saved} onToggleBookmark={code => toggle(saved, code, setSaved)} onOpenCourse={c => openCourse(c)} onBrowse={browse} />}

      {screen === 'course' && <CourseDetailScreen catalog={catalog} liveMaterials={live.materials.filter(m => m.courses?.code === course.code)} course={course} tab={tab} onTabChange={setTab} offline={offline} saving={saving} offlineMessage={offlineMessage} attempts={attempts} cbtStage={stage} onOpenCourse={openCourse} onOpenNote={openNote} onSaveNote={saveNote} onPractice={() => { navigate('cbt'); if (stage === 'intro') setDialog('setup') }} onBrowse={browse} />}

      {screen === 'cbt' && questionBank.error && <p role="alert" className="mb-4 rounded-xl bg-error p-3 text-sm font-bold text-error-ink">{questionBank.error}</p>}
      {screen === 'cbt' && reportNotice && <p role="status" className="mb-4 rounded-xl bg-soft p-3 text-sm font-bold text-ink">{reportNotice}</p>}
      {screen === 'cbt' && <CbtScreen courseCode={course.code} courseTitle={course.title} questionCount={courseQuestions().length} availableCourses={catalog.map(c => ({ code: c.code, title: c.title, cbt: c.cbt }))} onSelectCourse={code => { const found = catalog.find(c => c.code === code); if (found) { setCourse(found); setStage('intro'); setDialog(null); setReportNotice(''); navigate('cbt', true, found.code) } }} stage={stage} mode={mode} seconds={seconds} elapsedSeconds={elapsedSeconds} showFeedback={showFeedback} test={test} idx={idx} answers={answers} flags={flags} missed={missed} score={score} sampleReview={sampleReview.current} mistakeCount={mistakeBank.filter(e => (e.question.courseCode ?? 'MTH101') === course.code).length} history={cbtHistory.filter(h => !h.courseCode || h.courseCode === course.code)} topicScores={topicScores} autoSubmitted={autoSubmitted} questionSource={questionBank.source} questionNotice={questionBank.notice} onConfigure={() => setDialog('setup')} onFinish={requestFinish} onSelectAnswer={i => setAnswers({ ...answers, [idx]: i })} onPrevious={() => setIdx(idx - 1)} onNext={() => idx + 1 < test.length ? setIdx(idx + 1) : requestFinish()} onToggleFlag={() => setFlags(flags.includes(idx) ? flags.filter(f => f !== idx) : [...flags, idx])} onGoTo={setIdx} onReview={review} onRetakeFailed={() => start(missed, 'Practice mode')} onRetakeMissed={retakeMissed} onFixWeakTopic={fixWeakTopic} onNewTest={() => setDialog('setup')} onReportQuestion={q => void reportQuestion(q)} />}

      {screen === 'tools' && <ToolsScreen catalog={catalog} tool={tool} onSelectTool={selectTool} scope={profile} offline={offline} recentNotes={recentNotes} offlineMessage={offlineMessage} offlineError={offlineError} saving={saving} onOpenNote={openNote} onSaveNote={saveNote} onRemoveNote={removeNote} onOpenCourse={c => openCourse(c)} />}

      {screen === 'rep' && <section className="rounded-2xl border border-line bg-paper p-5 shadow-sm">
        <h1 className="text-2xl font-extrabold tracking-tight">Resource management is restricted</h1>
        <p className="mt-2 text-sm text-muted">Only administrators can upload, review, and publish study resources. Sign in through the administrator console to manage the library.</p>
      </section>}

      {!testing && <SiteFooter />}
      {!testing && <StudentNav mobile screen={screen} onBrowse={browse} onNavigate={to => navigate(to)} />}
      {renderDialog()}
    </main>
  </div>
}

export function FutKitApp({ initialScreen, initialTool }: { initialScreen?: Screen; initialTool?: 'CGPA calculator' | 'Offline library' }) { return <App initialScreen={initialScreen} initialTool={initialTool} />; }
export default App
