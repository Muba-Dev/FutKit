import { useEffect, useRef, useState, type ReactNode } from 'react'

const icons: Record<string, string> = {
  book:'M3 4h6a3 3 0 0 1 3 3v14a4 4 0 0 0-4-4H3z M21 4h-6a3 3 0 0 0-3 3v14a4 4 0 0 1 4-4h5z',
  grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z', layers:'m12 3 9 5-9 5-9-5z M3 12l9 5 9-5 M3 16l9 5 9-5',
  arrow:'M4 12h15m-6-6 6 6-6 6', search:'M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z', home:'m3 10 9-7 9 7v11h-6v-7H9v7H3z',
  zap:'m13 2-9 12h7l-1 8 10-12h-7z', tools:'M4 3h16v18H4z M7 8h10 M8 12h1m6 0h1m-8 5h1m6 0h1',
  desktop:'M2 3h20v14H2z M8 21h8m-4-4v4', phone:'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm4 17h2',
  bookmark:'M6 3h12v18l-6-4-6 4z', download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5', file:'M5 2h9l5 5v15H5z M14 2v6h5M8 12h8m-8 4h8',
  upload:'M12 16V4m-5 5 5-5 5 5M4 16v5h16v-5', check:'m4 12 5 5L20 6', moon:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z', clock:'M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  cap:'m2 9 10-5 10 5-10 5z M6 11v5c4 3 8 3 12 0v-5 M22 9v6', user:'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z', flag:'M5 22V3m0 1c5-5 9 5 15 0v11c-6 5-10-5-15 0', sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1m-2 6a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z', offline:'M3 3l18 18M2 8a16 16 0 0 1 3-2m4-1a16 16 0 0 1 13 3M5 12a11 11 0 0 1 5-2m4 0a11 11 0 0 1 5 2m-11 4a6 6 0 0 1 8 0m-4 4h.01',
}
function Icon({ name, size = 18 }: {name:string; size?:number}) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[name]}/></svg> }
const btn = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line px-3.5 text-sm font-bold hover:bg-soft'
const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-active px-4 text-sm font-bold text-white hover:bg-[#352d6b] [[data-theme=dark]_&]:text-brand [[data-theme=dark]_&]:hover:bg-indigo-200'
const gold = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gold px-4 text-sm font-extrabold text-[#241500] hover:bg-amber-400'
const field = 'min-h-11 w-full min-w-0 rounded-lg border border-line bg-paper px-3 text-sm text-ink'
const card = 'rounded-2xl border border-line bg-paper p-4 shadow-[0_2px_4px_#0f172a05] sm:p-5'
const quiet = 'text-sm text-muted'
const tag = 'inline-flex items-center gap-1.5 rounded-full bg-soft px-2.5 py-1 text-xs font-extrabold'
const navItems = [{name:'My Hub',to:'hub',icon:'grid'},{name:'Courses',to:'courses',icon:'book'},{name:'CBT',to:'cbt',icon:'zap'},{name:'Tools',to:'tools',icon:'tools'}] as const
const emptyFilter = {school:'All schools',level:'All levels',semester:'All semesters'}
const brandMark = `${import.meta.env.BASE_URL}futkit.svg`
function stored<T,>(key:string,fallback:T):T {
  try {
    const current=localStorage.getItem(`futkit:${key}`)
    const previous=current===null?localStorage.getItem(`fut-study:${key}`):null
    if(previous!==null) localStorage.setItem(`futkit:${key}`,previous)
    const value=current??previous
    return value===null?fallback:JSON.parse(value)
  } catch { return fallback }
}
function saveLocal(key:string,value:unknown) {
  try {localStorage.setItem(`futkit:${key}`,JSON.stringify(value));return ''}
  catch(error) {
    return error instanceof DOMException && (error.name==='QuotaExceededError'||error.name==='NS_ERROR_DOM_QUOTA_REACHED')
      ? 'Browser storage is full. Remove saved items or free up browser storage, then try again.'
      : 'Browser storage is unavailable. Allow site storage in your browser and try again.'
  }
}
function write(key:string,value:unknown) {return !saveLocal(key,value)}
function Badge({children,tone='neutral'}:{children:ReactNode;tone?:'neutral'|'green'|'gold'|'red'}) {
  return <span className={`${tag} ${tone==='green'?'bg-success text-success-ink ring-1 ring-inset ring-emerald/40':tone==='gold'?'bg-warm text-warm-ink ring-1 ring-inset ring-gold/45':tone==='red'?'bg-error text-error-ink':''}`}>{children}</span>
}
function FilterPill({children,active,click}:{children:ReactNode;active:boolean;click:()=>void}) {
  return <button aria-pressed={active} onClick={click} className={`${btn} rounded-full ${active?'border-ink bg-soft':'bg-paper text-muted'}`}>{children}</button>
}
function StudyArt() {
  return <svg aria-hidden="true" viewBox="0 0 490 320" className="w-full max-w-[505px]" fill="none">
    <defs><pattern id="hero-grid" width="23" height="23" patternUnits="userSpaceOnUse"><path d="M23 0H0v23" stroke="#b3a5ff" strokeOpacity=".23"/></pattern><linearGradient id="hero-sheet" x2="1" y2="1"><stop stopColor="#fff"/><stop offset="1" stopColor="#e5defe"/></linearGradient><linearGradient id="hero-orbit" x2="1" y2="1"><stop stopColor="#bba6ff"/><stop offset="1" stopColor="#f8c36a"/></linearGradient></defs>
    <rect x="36" y="14" width="415" height="282" rx="24" fill="url(#hero-grid)"/><ellipse cx="245" cy="273" rx="168" ry="28" fill="#161234" opacity=".6"/><ellipse cx="247" cy="156" rx="194" ry="77" transform="rotate(-25 247 156)" stroke="url(#hero-orbit)" strokeOpacity=".75"/><circle cx="247" cy="156" r="114" stroke="#ae9bea" strokeDasharray="4 7"/><circle cx="247" cy="156" r="92" fill="#524388" opacity=".5"/><circle cx="391" cy="81" r="4" fill="#f9c96a"/><circle cx="108" cy="120" r="3" fill="#a7f3d0"/><circle cx="298" cy="262" r="3" fill="#d8c5ff"/>
    <path d="M66 136V85h54m261 112v49h-49" stroke="#9d8ad8" strokeWidth="2" strokeDasharray="5 7"/>
    <g transform="rotate(-12 235 156)"><rect x="140" y="49" width="178" height="215" rx="17" fill="#a997e0"/><rect x="148" y="43" width="178" height="215" rx="17" fill="url(#hero-sheet)"/><rect x="168" y="64" width="73" height="24" rx="6" fill="#ded7fa"/><text x="178" y="81" fontFamily="monospace" fontWeight="bold" fontSize="13" fill="#332767">MTH101</text><path d="M169 109h120m-120 15h83m-83 16h103" stroke="#a89acb" strokeWidth="4" strokeLinecap="round"/><rect x="167" y="156" width="138" height="74" rx="10" fill="#ece6fc"/><path d="M185 213h103m-92 8v-52" stroke="#b2a5d5" strokeWidth="1.5"/><path d="M187 207q23-41 47-13t51-18" stroke="#664ca5" strokeWidth="3" strokeLinecap="round"/><circle cx="285" cy="176" r="4" fill="#f59e0b"/></g>
    <g transform="rotate(8 361 198)"><rect x="307" y="149" width="132" height="93" rx="13" fill="#403376" stroke="#8f7abd"/><circle cx="334" cy="177" r="13" fill="#f59e0b"/><path d="m328 177 4 4 8-8" stroke="#2a1c44" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><text x="354" y="182" fill="white" fontFamily="system-ui" fontWeight="700" fontSize="14">CBT</text><path d="M322 210h101" stroke="#6b5a9c" strokeWidth="6" strokeLinecap="round"/><path d="M322 210h74" stroke="#6ee7b7" strokeWidth="6" strokeLinecap="round"/></g>
    <g transform="rotate(-7 97 208)"><rect x="49" y="186" width="105" height="45" rx="12" fill="#f8d993"/><path d="M69 197v14m-5-5 5 5 5-5m-12 7v5h14v-5" stroke="#51300b" strokeWidth="1.7" strokeLinecap="round"/><text x="85" y="213" fill="#51300b" fontFamily="system-ui" fontWeight="800" fontSize="13">NOTES</text></g><path d="M373 41c0 10 5 15 15 15-10 0-15 5-15 15 0-10-5-15-15-15 10 0 15-5 15-15Z" fill="#f6bf57"/><path d="M101 255v17m-8-8h16m310-141v14m-7-7h14" stroke="#cdbfff" strokeWidth="2" strokeLinecap="round"/>
  </svg>
}
const schools = ['SEET','SICT','SIPET','SET','SPS','SLS','SAAT','SSTE','SIT']
const departments: Record<string,string[]> = { SEET:['Electrical Engineering','Mechanical Engineering'], SICT:['Computer Science','Cyber Security'], SIPET:['Chemical Engineering','Agricultural Engineering'], SET:['Architecture','Estate Management'], SPS:['Mathematics','Physics'], SLS:['Biochemistry','Microbiology'], SAAT:['Agriculture','Food Science'], SSTE:['Science Education','Technology Education'], SIT:['Information Technology','Library and Information Technology'] }
const levels = ['100L','200L','300L','400L','500L']
const catalog = [
  {code:'MTH101', title:'Elementary Mathematics I', units:3, level:'100L', semester:'1st', school:'All', cbt:true},
  {code:'COS101', title:'Introduction to Computer Science', units:3, level:'100L', semester:'1st', school:'SICT', cbt:false},
  {code:'CHM101', title:'General Chemistry I', units:3, level:'100L', semester:'1st', school:'SPS', cbt:false},
  {code:'PHY102', title:'General Physics II', units:2, level:'100L', semester:'2nd', school:'All', cbt:false},
  {code:'CSC201', title:'Computer Programming I', units:3, level:'200L', semester:'1st', school:'SICT', cbt:false},
]
const notes = [{id:'limits',title:'Limits and continuity',week:'Week 04 · Lecture notes',body:'A limit describes the value a function approaches as its input approaches a point. For a continuous function, substitute the input directly to find the limit.\n\nWorked example: Find the limit of (x² − 4)/(x − 2) as x approaches 2. Direct substitution gives 0/0. Factor the numerator as (x − 2)(x + 2), then cancel x − 2 for x ≠ 2. The expression approaches 4.'},{id:'algebra',title:'Sets and algebra',week:'Week 02 · Revision handout',body:'A set is a collection of distinct objects. The intersection A ∩ B contains only the elements shared by both sets, while the union A ∪ B includes every element from either set.\n\nWorked example: If A = {1, 2, 3} and B = {2, 3, 4}, then A ∩ B = {2, 3} and A ∪ B = {1, 2, 3, 4}.'}]
function noteSize(note:typeof notes[number]) {return `${new TextEncoder().encode(note.body).length} B`}
const questions = [
  {topic:'Limits', prompt:'Evaluate the following limit.', options:['2','3','4','The limit does not exist'], answer:2, explain:'Factor x² − 4 as (x − 2)(x + 2). For x ≠ 2, cancel x − 2 and take the limit of x + 2, which is 4.'},
  {topic:'Algebra', prompt:'If 3x − 5 = 10, what is x?', options:['3','5','10','15'], answer:1, explain:'Add 5 to both sides and divide by 3: x = 15 ÷ 3 = 5.'},
  {topic:'Sets', prompt:'Find A ∩ B if A = {1, 2, 3} and B = {2, 3, 4}.', options:['{1, 4}','{1, 2, 3, 4}','{3, 4}','{2, 3}'], answer:3, explain:'The intersection contains only the elements that appear in both sets: 2 and 3.'},
]
const screens = [
  {id:'landing',name:'Landing',icon:'home',desc:'Search first. No account.'},
  {id:'hub',name:'My Hub',icon:'grid',desc:'Resume and see what’s next.'},
  {id:'courses',name:'Course directory',icon:'layers',desc:'Find the right semester.'},
  {id:'course',name:'Course hub',icon:'book',desc:'Four ways to study.'},
  {id:'cbt',name:'CBT simulator',icon:'zap',desc:'Set up, test, review.'},
  {id:'tools',name:'Student tools',icon:'tools',desc:'CGPA and offline library.'},
  {id:'rep',name:'Rep portal',icon:'upload',desc:'Separate staff entry.'},
] as const
type Screen = typeof screens[number]['id']
const tabs = ['Notes & handouts','Solved questions','CBT practice','Revision sheet']
const seed = [{code:'MTH101',units:3,grade:'A'},{code:'COS101',units:3,grade:'B'}]
const gradePoints: Record<string,number> = {A:5,B:4,C:3,D:2,E:1,F:0}

function predictCgpa(targetInput:string, unitsInput:string, credits:number, points:number) {
  const target=Number(targetInput)
  const units=Number(unitsInput)
  const invalidTarget=!targetInput.trim()||!Number.isFinite(target)||target<0||target>5
  const invalidUnits=!Number.isSafeInteger(units)||units<1
  if(invalidTarget) return {invalidTarget,invalidUnits,tone:'invalid',label:'Enter a target from 0.00 to 5.00.',detail:'5.00 is the highest possible cumulative GPA.'}
  if(invalidUnits) return {invalidTarget,invalidUnits,tone:'invalid',label:'Enter at least 1 whole credit unit.',detail:'Use the total units you plan to take next semester.'}
  const max=(points+5*units)/(credits+units)
  const need=(target*(credits+units)-points)/units
  if(need>5+1e-9) {
    const attainable=Math.floor((max+1e-9)*100)/100
    return {invalidTarget,invalidUnits,tone:'unreachable',label:'Target not reachable next semester',detail:`Even with a 5.00 next semester, the highest two-decimal target you can reach is ${attainable.toFixed(2)} with ${units} units.`}
  }
  const minimum=Math.min(5,Math.ceil((Math.max(0,need)-1e-9)*100)/100)
  return {invalidTarget,invalidUnits,tone:'valid',label:`${minimum.toFixed(2)} / 5.00 required`,detail:'Minimum next-semester GPA, rounded up to two decimals.'}
}

function Modal({title, children, close}:{title:string; children:ReactNode;close:()=>void}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog=ref.current
    const trigger=document.activeElement
    dialog?.showModal()
    return ()=>{dialog?.close();if(trigger instanceof HTMLElement&&trigger.isConnected)trigger.focus({preventScroll:true})}
  },[])
  return <dialog ref={ref} aria-label={title} onCancel={e=>{e.preventDefault();close()}} className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-md overflow-auto rounded-2xl border border-line bg-paper p-5 text-ink shadow-xl backdrop:bg-black/50">
    <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-xl font-extrabold">{title}</h2><button className={btn} onClick={close} aria-label="Close dialog">×</button></div>{children}
  </dialog>
}
function Select({label,value,items,change}:{label:string;value:string;items:string[];change:(s:string)=>void}) {
  return <label className="grid gap-1.5 text-sm font-semibold">{label}<select className={field} value={value} onChange={e=>change(e.target.value)}>{items.map(i=><option key={i}>{i}</option>)}</select></label>
}
type Profile = {school:string;department:string;level:string;semester:string}
function ProfileSwitcher({profile,apply,close}:{profile:Profile;apply:(next:Profile)=>void;close:()=>void}) {
  const [draft,setDraft]=useState(profile)
  return <Modal title="Switch department & level" close={close}>
    <p className={`mb-4 ${quiet}`}>Choose which semester and department to show in My Hub. No login required.</p>
    <form className="grid gap-3" onSubmit={e=>{e.preventDefault();apply(draft)}}>
      <Select label="School / faculty" value={draft.school} items={schools} change={school=>setDraft({...draft,school,department:departments[school][0]})}/>
      <Select label="Department" value={draft.department} items={departments[draft.school]} change={department=>setDraft({...draft,department})}/>
      <Select label="Level" value={draft.level} items={levels} change={level=>setDraft({...draft,level})}/>
      <Select label="Semester" value={draft.semester} items={['1st','2nd']} change={semester=>setDraft({...draft,semester})}/>
      <button className={gold}>Apply to My Hub <Icon name="arrow" size={16}/></button>
    </form>
  </Modal>
}
type CbtRun = {items:number[];idx:number;answers:Record<number,number>;flags:number[];mode:string;deadline:number;stage:'active'|'results'}
type CbtSnapshot = {run:CbtRun|null;attempts:number[]}
function restoreCbt():CbtSnapshot {
  const state=stored<CbtSnapshot>('cbt',{run:null,attempts:[]})
  const run=state?.run
  const attempts=Array.isArray(state?.attempts)?state.attempts.filter(n=>Number.isFinite(n)&&n>=0&&n<=100):[]
  if(!run||!Array.isArray(run.items)||!run.items.length||!run.items.every(i=>Number.isInteger(i)&&questions[i])||
    !run.answers||!Array.isArray(run.flags)||!Number.isInteger(run.idx)||run.idx<0||run.idx>=run.items.length||
    !['Practice mode','Exam mode'].includes(run.mode)||!Number.isFinite(run.deadline)||!['active','results'].includes(run.stage)) return {run:null,attempts}
  return {run,attempts}
}
type RepDraft = {id:string;title:string;course:string;session:string;semester:string;status:'Draft'|'Ready for review';kind:'PDF'|'CBT';fileName?:string;bytes?:number;question?:string;answer?:string}
function CourseRepDrafts() {
  const [drafts,setDrafts]=useState<RepDraft[]>(()=>stored('rep-drafts',[]))
  const [code,setCode]=useState('')
  const [session,setSession]=useState('')
  const [semester,setSemester]=useState('')
  const [title,setTitle]=useState('')
  const [kind,setKind]=useState<'PDF'|'CBT'>('PDF')
  const [status,setStatus]=useState<RepDraft['status']>('Draft')
  const [file,setFile]=useState<File|null>(null)
  const [question,setQuestion]=useState('')
  const [answer,setAnswer]=useState('')
  const [error,setError]=useState('')
  const [message,setMessage]=useState('')
  const [busy,setBusy]=useState(false)
  const fileInput=useRef<HTMLInputElement>(null)
  const course=catalog.find(item=>item.code===code.trim().toUpperCase())
  async function createDraft() {
    setError('');setMessage('')
    const fail=(text:string)=>setError(text)
    const year=/^(\d{4})\/(\d{4})$/.exec(session.trim())
    if(!course)return fail('Choose a course code from the catalog.')
    if(!year||Number(year[2])!==Number(year[1])+1)return fail('Enter two consecutive years, such as 2025/2026.')
    if(semester!==course.semester)return fail(`Select the ${course.semester} semester for ${course.code}.`)
    if(title.trim().length<3)return fail('Enter a title of at least 3 characters.')
    if(kind==='CBT'&&(!question.trim()||!answer.trim()))return fail('Enter both a question and its correct answer.')
    let attachment: Pick<RepDraft,'fileName'|'bytes'>={}
    if(kind==='PDF'){
      if(!file||!/\.pdf$/i.test(file.name)||!file.size||file.size>10*1024*1024)return fail('Choose a non-empty PDF up to 10 MB.')
      setBusy(true)
      try {
        if(await file.slice(0,5).text()!=='%PDF-')return fail('This file does not have a valid PDF header. Choose another PDF.')
        attachment={fileName:file.name,bytes:file.size}
      } catch {return fail('The PDF could not be read. Select it again.')}
      finally {setBusy(false)}
    }
    const next:RepDraft[]=[{id:crypto.randomUUID(),title:title.trim(),course:course.code,session:session.trim(),semester,status,kind,...attachment,...(kind==='CBT'?{question:question.trim(),answer:answer.trim()}: {})},...drafts]
    const storageError=saveLocal('rep-drafts',next)
    if(storageError)return fail(storageError)
    setDrafts(next);setTitle('');setQuestion('');setAnswer('');setFile(null)
    if(fileInput.current)fileInput.current.value=''
    setMessage('Draft saved in this browser. Nothing was uploaded or verified.')
  }
  return <div className="grid gap-3 @min-[720px]:grid-cols-2">
    <form noValidate className={`${card} grid gap-3`} onSubmit={e=>{e.preventDefault();void createDraft()}}>
      <h2 className="text-lg font-extrabold">New resource draft</h2>
      <div className="grid grid-cols-2 gap-2">
        <Select label="Course code" value={code} items={['',...catalog.map(item=>item.code)]} change={value=>{setCode(value);setSemester(catalog.find(item=>item.code===value)?.semester??'')}}/>
        <label className="grid gap-1.5 text-sm font-bold">Academic session<input className={field} value={session} placeholder="2025/2026" maxLength={9} onChange={e=>setSession(e.target.value)}/></label>
        <Select label="Semester" value={semester} items={['','1st','2nd']} change={setSemester}/>
        <Select label="Draft status" value={status} items={['Draft','Ready for review']} change={value=>setStatus(value as RepDraft['status'])}/>
      </div>
      <label className="grid gap-1.5 text-sm font-bold">Resource title<input className={field} value={title} maxLength={100} onChange={e=>setTitle(e.target.value)}/></label>
      <Select label="Resource type" value={kind} items={['PDF','CBT']} change={value=>setKind(value as RepDraft['kind'])}/>
      {kind==='PDF'?<label className="grid min-h-24 cursor-pointer place-items-center gap-1 break-all rounded-xl border border-dashed border-muted bg-soft p-3 text-center text-sm font-bold focus-within:outline" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();setFile(e.dataTransfer.files[0]??null)}}><Icon name="upload"/>{file?.name??'Drop or select one PDF (up to 10 MB)'}<input ref={fileInput} type="file" accept=".pdf,application/pdf" className="sr-only" onChange={e=>setFile(e.target.files?.[0]??null)}/></label>:<>
        <label className="grid gap-1.5 text-sm font-bold">Question<textarea className={`${field} py-2`} maxLength={500} value={question} onChange={e=>setQuestion(e.target.value)}/></label>
        <label className="grid gap-1.5 text-sm font-bold">Correct answer<input className={field} maxLength={200} value={answer} onChange={e=>setAnswer(e.target.value)}/></label>
      </>}
      <button disabled={busy} className={primary}>{busy?'Checking PDF…':'Save local draft'}</button>
      {error&&<p role="alert" className="rounded-xl bg-error p-3 text-sm font-bold text-error-ink">{error}</p>}{message&&<p role="status" className={quiet}>{message}</p>}
    </form>
    <div className="grid content-start gap-3">
      <section className={card}><h2 className="font-extrabold">Local drafts</h2><p className={`mt-1 ${quiet}`}>PDF drafts retain file details only; the file itself is not stored or uploaded.</p>{drafts.length? <ul className="mt-2 divide-y divide-line">{drafts.map(item=><li key={item.id} className="grid justify-items-start gap-1 py-3 text-sm"><Badge tone="gold">Unverified · {item.status}</Badge><strong className="break-all">{item.title}</strong><span className={quiet}>{item.course} · {item.session} · {item.semester} semester · {item.kind}</span>{item.fileName&&<span className={`break-all ${quiet}`}>{item.fileName} · {Math.ceil((item.bytes??0)/1024)} KB</span>}{item.question&&<details><summary className="min-h-11 cursor-pointer py-2 font-bold">View question draft</summary><p>{item.question}</p><p className={quiet}>Correct answer: {item.answer}</p></details>}</li>)}</ul>:<p className={`mt-2 ${quiet}`}>No local drafts yet.</p>}</section>
      <section className={card}><h2 className="font-extrabold">Catalog examples</h2><div className="mt-2 flex flex-wrap items-center gap-2"><Badge>Sample content</Badge><span className={quiet}>MTH101 · Limits and continuity</span></div></section>
      <section className={card}><h2 className="font-extrabold">Verified uploads</h2><p className={`mt-1 ${quiet}`}>None. This version cannot verify or publish materials.</p></section>
    </div>
  </div>
}
function App() {
  const [restored] = useState(restoreCbt)
  const [screen,setScreen] = useState<Screen>(restored.run?.stage==='active'?'cbt':'landing')
  const [dark,setDark] = useState(()=>stored('dark',false))
  const [profile,setProfile] = useState<Profile>(()=>stored('profile',{school:stored('school','SICT'),department:stored('department','Computer Science'),level:stored('level','100L'),semester:stored('semester','1st')}))
  const {school,department,level,semester}=profile
  const [profileError,setProfileError]=useState('')
  const [filter,setFilter] = useState(emptyFilter)
  const [query,setQuery] = useState('')
  const [course,setCourse] = useState(catalog[0])
  const [tab,setTab] = useState(0)
  const [saved,setSaved] = useState(()=>stored('bookmarks',['MTH101']))
  const [offline,setOffline] = useState<Record<string,string>>(()=>stored('offline',{}))
  const [recentNotes,setRecentNotes] = useState<string[]>(()=>stored('recent-notes',[]))
  const [saving,setSaving] = useState('')
  const [offlineMessage,setOfflineMessage] = useState('')
  const [offlineError,setOfflineError] = useState('')
  const [online,setOnline] = useState(()=>navigator.onLine)
  const [searchFocus,setSearchFocus] = useState(false)
  const deadline = useRef(restored.run?.deadline??0)
  const completed = useRef(restored.run?.stage==='results')
  const sampleReview = useRef(false)
  const [cbtError,setCbtError] = useState('')
  const [lastNote,setLastNote] = useState(()=>notes.find(note=>note.id===recentNotes[0])??notes[0])
  const [dialog,setDialog] = useState<'profile'|'notes'|'setup'|'submit'|null>(null)
  const [mode,setMode] = useState(restored.run?.mode??'Practice mode')
  const [setupMode,setSetupMode] = useState('Practice mode')
  const [size,setSize] = useState('3')
  const [stage,setStage] = useState<'intro'|'active'|'results'>(restored.run?.stage??'intro')
  const [test,setTest] = useState(()=>restored.run?.items.map(i=>questions[i])??questions)
  const [idx,setIdx] = useState(restored.run?.idx??0)
  const [answers,setAnswers] = useState<Record<number,number>>(restored.run?.answers??{})
  const [flags,setFlags] = useState<number[]>(restored.run?.flags??[])
  const [seconds,setSeconds] = useState(()=>Math.max(0,Math.ceil((deadline.current-Date.now())/1000)))
  const [attempts,setAttempts] = useState(restored.attempts)
  const [tool,setTool] = useState('CGPA calculator')
  const [grades,setGrades] = useState(seed)
  const [target,setTarget] = useState('4.50')
  const [future,setFuture] = useState('18')
  const preview = useRef<HTMLElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const [jump,setJump] = useState(false)
  const searchBox = useRef<HTMLInputElement>(null)
  const q = test[idx]
  const missed = test.filter((item,i)=>answers[i]!==item.answer)
  const score = Math.round(100*(test.length-missed.length)/test.length)
  const credits = grades.reduce((sum,g)=>sum+g.units,0)
  const points = grades.reduce((sum,g)=>sum+g.units*gradePoints[g.grade],0)
  const prediction = predictCgpa(target,future,credits,points)
  const searchMatches = catalog.filter(c=>`${c.code} ${c.title} ${c.code==='MTH101'?'limits continuity algebra sets past questions':''}`.toLowerCase().includes(query.trim().toLowerCase()))
  const matches = searchMatches.filter(c=>(filter.school==='All schools'||c.school==='All'||c.school===filter.school)&&(filter.level==='All levels'||c.level===filter.level)&&(filter.semester==='All semesters'||c.semester===filter.semester))
  const examDate = useRef(new Date(Date.now()+14*86400000))
  const days = Math.max(0, Math.ceil((examDate.current.getTime()-Date.now())/86400000))
  function navigate(to:Screen, scroll=true) {
    if(to!==screen)setSearchFocus(false)
    setScreen(to)
    setJump(scroll)
    if (scroll && to===screen) {preview.current?.scrollIntoView({block:'start'});heading.current?.focus({preventScroll:true})}
  }
  useEffect(()=>{if(jump){preview.current?.scrollIntoView({block:'start'});heading.current?.focus({preventScroll:true});setJump(false)}},[screen,jump])
  useEffect(()=>{write('dark',dark)},[dark])
  useEffect(()=>{write('bookmarks',saved)},[saved])
  useEffect(()=>{
    const update=()=>setOnline(navigator.onLine)
    window.addEventListener('online',update);window.addEventListener('offline',update)
    return ()=>{window.removeEventListener('online',update);window.removeEventListener('offline',update)}
  },[])
  useEffect(()=>{
    if(stage!=='active'||mode!=='Exam mode') return
    const timer=window.setInterval(()=>setSeconds(Math.max(0,Math.ceil((deadline.current-Date.now())/1000))),250)
    return ()=>window.clearInterval(timer)
  },[stage,mode])
  useEffect(()=>{
    if(stage==='active'&&mode==='Exam mode'&&seconds===0&&!completed.current){completed.current=true;setDialog(null);setStage('results');setAttempts(a=>[...a,score])}
  },[seconds,stage,mode,score])
  useEffect(()=>{
    if(stage==='intro'||sampleReview.current)return
    const snapshot:CbtSnapshot={run:{items:test.map(item=>questions.indexOf(item)),idx,answers,flags,mode,deadline:deadline.current,stage},attempts}
    setCbtError(saveLocal('cbt',snapshot))
  },[test,idx,answers,flags,mode,stage,attempts])
  function start(items:typeof questions, nextMode=setupMode) {completed.current=false;sampleReview.current=false;deadline.current=Date.now()+items.length*60000;setMode(nextMode);setTest(items);setIdx(0);setAnswers({});setFlags([]);setSeconds(items.length*60);setDialog(null);setStage('active');navigate('cbt')}
  function submit() {if(completed.current)return;completed.current=true;setAttempts(a=>[...a,score]);setStage('results');setDialog(null);setJump(true)}
  function review() {
    if(stage==='intro'){sampleReview.current=true;setTest(questions);setIdx(0);setAnswers({0:2,1:0,2:3});setStage('results')}
    navigate('cbt')
  }
  function openCourse(c:typeof course, t=0) {setCourse(c);setTab(t);navigate('course')}
  function openNote(note:typeof lastNote){
    setLastNote(note);setDialog('notes')
    if(recentNotes[0]===note.id)return
    const next=[note.id,...recentNotes.filter(id=>id!==note.id)]
    setOfflineError(saveLocal('recent-notes',next))
    setRecentNotes(next)
  }
  function browse() {setQuery('');setFilter(emptyFilter);navigate('courses')}
  async function saveNote(note:typeof lastNote) {
    if (saving) return
    setSaving(note.id);setOfflineMessage('');setOfflineError('')
    await new Promise(resolve=>window.setTimeout(resolve,250))
    const next={...offline,[note.id]:note.body}
    const error=saveLocal('offline',next)
    if(!error){setOffline(next);setOfflineMessage(`${note.title} is available offline on this device.`)}
    else setOfflineError(error)
    setSaving('')
  }
  function removeNote(id:string) {
    const next={...offline};delete next[id]
    setOfflineMessage('')
    const error=saveLocal('offline',next)
    setOfflineError(error)
    if(!error){setOffline(next);setOfflineMessage('Removed from your saved notes.')}
  }
  function toggle(list:string[],item:string,set:(s:string[])=>void){set(list.includes(item)?list.filter(x=>x!==item):[...list,item])}
  function CourseCard({c}:{c:typeof course}) {
    return <article className={`${card} relative grid content-start gap-2 overflow-hidden pt-5 motion-safe:transition-shadow hover:shadow-md sm:pt-6`}>
      <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-1 ${c.cbt?'bg-emerald':c.school==='SICT'?'bg-indigo-400':'bg-gold'}`}/>
      <div className="flex items-center justify-between gap-2"><span className={`${tag} font-mono`}>{c.code}</span><button className={`${btn} w-11 px-0 ${saved.includes(c.code)?'bg-soft':''}`} aria-label={`Bookmark ${c.code}`} aria-pressed={saved.includes(c.code)} onClick={()=>toggle(saved,c.code,setSaved)}><Icon name={saved.includes(c.code)?'check':'bookmark'}/></button></div>
      <h3 className="text-lg font-extrabold tracking-tight">{c.title}</h3><p className={quiet}>{c.units} units · {c.cbt?'2 notes · 2 solved papers':'0 notes · 0 solved papers'}</p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2"><Badge tone={c.cbt?'green':'neutral'}>{c.cbt?<><Icon name="zap" size={13}/> CBT available</>:'No CBT yet'}</Badge><button onClick={()=>openCourse(c)} className={btn}>Open course <Icon name="arrow" size={15}/></button></div>
    </article>
  }
  const head = (label:string,title:string,desc:string)=><div className="mb-4 sm:mb-6"><span className={`${tag} ${label===course.code?'font-mono':'uppercase tracking-widest'}`}>{label}</span><h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:mt-3 sm:text-4xl">{title}</h1><p className={`mt-1 sm:mt-2 ${quiet}`}>{desc}</p></div>
  const testing=screen==='cbt'&&stage==='active'
  function navigation(mobile:boolean){
    return <nav aria-label={mobile?'Mobile student navigation':'Student navigation'} className={mobile?'fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] md:hidden':'hidden items-center gap-1 md:flex'}>
      {navItems.map(n=>{const active=screen===n.to||(screen==='course'&&n.to==='courses');return <button key={n.to} aria-current={active?'page':undefined} onClick={()=>n.to==='courses'?browse():navigate(n.to)} className={`relative flex items-center justify-center gap-1 text-sm font-bold hover:bg-soft ${mobile?'min-h-16 flex-col':'min-h-11 rounded-xl px-3 lg:px-4'} ${active?'bg-soft text-brand-active':'text-muted'}`}>{mobile&&active&&<span aria-hidden="true" className="absolute inset-x-0 top-0 mx-auto h-[3px] w-9 rounded-b bg-brand-active"/>}<span className={mobile?`grid h-7 w-11 place-items-center rounded-full ${active?'bg-brand-active text-white [[data-theme=dark]_&]:text-brand':''}`:''}><Icon name={n.icon} size={18}/></span>{!mobile&&n.to==='cbt'?'CBT Practice':n.name}</button>})}
    </nav>
  }
  return <div data-theme={dark?'dark':'light'} className="min-h-screen bg-canvas text-ink">
    {!testing&&<header className="sticky top-0 z-30 border-b border-line bg-paper">
      <div className="mx-auto flex min-h-[70px] max-w-[1280px] items-center justify-between gap-2 px-4 sm:px-8">
        <button onClick={()=>navigate('landing')} aria-label="FUTKIT home" className="flex min-h-11 shrink-0 items-center gap-2.5 text-left"><img src={brandMark} width="40" height="40" alt="" className="size-10" onError={e=>{e.currentTarget.hidden=true}}/><span><strong className="block text-xl leading-tight font-extrabold tracking-tight">FUTKIT</strong><span className="block text-xs font-bold text-muted">FUTMINNA Student Study Hub</span></span></button>
        {navigation(false)}
        <div className="flex items-center gap-1.5 sm:gap-2"><button onClick={()=>setDark(!dark)} aria-label="Dark mode" aria-pressed={dark} className={`${btn} w-11 px-0`}><Icon name={dark?'sun':'moon'}/></button><button onClick={()=>setDialog('profile')} aria-label="Switch department and level" aria-haspopup="dialog" className={`${btn} bg-soft max-sm:w-11 max-sm:px-0`}><Icon name="user"/><span className="hidden sm:inline">{school} · {level}</span></button></div>
      </div>
    </header>}
    <main ref={preview} className="@container mx-auto min-h-[75vh] max-w-[1280px] scroll-mt-[70px] px-4 pt-5 pb-24 sm:px-8 sm:pt-8 md:pb-12">
      <h2 ref={heading} tabIndex={-1} className="sr-only">{screens.find(s=>s.id===screen)?.name}</h2>
      {!online&&<div role="status" className="mb-4 flex items-center gap-2 rounded-xl bg-warm px-3 py-2 text-sm font-bold text-warm-ink"><Icon name="offline" size={17}/> You’re offline. Open your saved or recently read notes in the Offline Library.</div>}
      {screen==='cbt'&&cbtError&&<p role="alert" className="mb-4 rounded-xl bg-error p-3 text-sm font-bold text-error-ink">CBT progress was not saved. {cbtError}</p>}
      {screen==='hub'&&profileError&&<p role="alert" className="mb-4 rounded-xl bg-error p-3 text-sm font-bold text-error-ink">Your new profile applies to this session only. {profileError}</p>}
      {screen==='course'&&offlineError&&<p role="alert" className="mb-4 rounded-xl bg-error p-3 text-sm font-bold text-error-ink">{offlineError}</p>}
                {screen==='landing'&&<>
                  <section className="relative isolate grid items-center rounded-[28px] bg-[radial-gradient(ellipse_at_88%_15%,#53408d_0%,#2d245d_40%,#1a1744_77%)] px-5 py-7 text-white shadow-[0_14px_40px_-22px_#31256780] @min-[750px]:grid-cols-[1.18fr_1fr] @min-[750px]:px-11 @min-[750px]:py-10">
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]"><div className="absolute -top-40 -right-34 size-[420px] rounded-full border border-indigo-300/25 shadow-[0_0_0_27px_#c7bafa14,0_0_0_58px_#c7bafa12,0_0_0_90px_#c7bafa12]"/><div className="absolute inset-x-0 bottom-0 h-1 bg-linear-to-r from-amber-300 via-violet-400 to-emerald-300"/></div>
                    <div className="relative z-10 min-w-0">
                      <span className="inline-flex items-center gap-2 rounded-full border border-[#8674b7] bg-[#3b3066] px-3 py-1.5 text-xs font-extrabold tracking-wider text-amber-200"><Icon name="cap" size={16}/> BUILT FOR FUTMINNA STUDENTS</span>
                      <h1 className="mt-4 text-[clamp(2.35rem,5vw,4.35rem)] leading-[1.08] font-extrabold tracking-[-.055em]">Study smarter.<br/><span className="text-[#ffcf72]">Walk in ready.</span></h1>
                      <p className="mt-4 max-w-md text-[15px] leading-7 text-indigo-100 sm:text-base">Find lecture notes, solved past questions, and CBT practice for your courses. No login needed.</p>
                      <form role="search" className="relative mt-5" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setSearchFocus(false)}} onSubmit={e=>{e.preventDefault();setFilter(emptyFilter);navigate('courses')}}>
                        <div className="flex items-center gap-1 rounded-xl bg-white p-1.5 text-[#1e1b4b] shadow-lg"><label className="flex min-w-0 flex-1 items-center gap-2 pl-2"><Icon name="search" size={18}/><span className="sr-only">Search course code, topic, or past question</span><input ref={searchBox} type="search" className="min-h-11 min-w-0 flex-1 rounded bg-white text-sm text-slate-900 placeholder:text-slate-600" placeholder="Search CHM101, a topic, or past questions" value={query} onFocus={()=>setSearchFocus(true)} onKeyDown={e=>{if(e.key==='Escape')setSearchFocus(false)}} onChange={e=>{setQuery(e.target.value);setSearchFocus(true)}}/></label><button className={gold}>Search</button></div>
                        {searchFocus&&query.trim()&&<div className="absolute z-20 mt-2 w-full rounded-xl border border-line bg-paper p-2 text-ink shadow-lg" aria-label="Matching courses">{searchMatches.length?searchMatches.map(c=><button type="button" key={c.code} onClick={()=>openCourse(c)} className="flex min-h-11 w-full items-center gap-2 rounded-lg px-2 text-left text-sm font-bold hover:bg-soft"><span className={`${tag} font-mono`}>{c.code}</span>{c.title}</button>):<p role="status" className="p-2 text-sm">No catalogue matches. Try a course code.</p>}</div>}
                      </form>
                      <div className="mt-2 flex flex-wrap items-center gap-x-2 text-sm text-indigo-100"><span className="mr-1">Try:</span>{catalog.slice(0,3).map(c=><button key={c.code} className="group min-h-11 font-mono font-bold" onClick={()=>openCourse(c)}><span className="rounded-lg border border-indigo-300/45 bg-[#393166] px-2 py-1.5 text-indigo-50 group-hover:bg-[#534582]">{c.code}</span></button>)}</div>
                    </div>
                    <div className="hidden justify-center @min-[750px]:flex"><StudyArt/></div>
                  </section>
                  <section className={`${card} mt-4 flex flex-wrap items-center justify-between gap-3 border-s-4 border-s-gold`}><div className="flex items-center gap-3"><span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-warm text-warm-ink"><Icon name="user" size={21}/></span><div><h2 className="text-base font-extrabold sm:text-lg">Set My Department &amp; Level</h2><p className={`mt-0.5 ${quiet}`}>Choose your school, department, level, and semester to make My Hub yours.</p></div></div><button className={`${gold} max-sm:w-full`} onClick={()=>setDialog('profile')}>Personalize my hub <Icon name="arrow" size={17}/></button></section>
                  <section aria-label="Study shortcuts" className="mt-4 grid gap-2 @min-[690px]:grid-cols-3 @min-[690px]:gap-3">
                    {[
                      {title:'Lecture notes',detail:'Start with MTH101',icon:'book',tone:'bg-soft text-brand-active',action:()=>openCourse(catalog[0])},
                      {title:'Solved questions',detail:'See worked solutions',icon:'file',tone:'bg-success text-success-ink',action:()=>openCourse(catalog[0],1)},
                      {title:'CBT practice',detail:'Try a practice test',icon:'zap',tone:'bg-warm text-warm-ink',action:()=>navigate('cbt')},
                    ].map(item=><button key={item.title} onClick={item.action} className={`${card} group flex min-h-16 items-center gap-3 py-2.5 text-left hover:border-brand-active sm:py-3`}><span className={`grid size-10 shrink-0 place-items-center rounded-xl ${item.tone}`}><Icon name={item.icon}/></span><span className="min-w-0 flex-1"><strong className="block text-sm">{item.title}</strong><span className={`block ${quiet}`}>{item.detail}</span></span><span className="shrink-0 text-brand-active motion-safe:transition-transform group-hover:translate-x-0.5"><Icon name="arrow" size={16}/></span></button>)}
                  </section>
                  <section aria-labelledby="flow" className="mt-8"><p className="text-xs font-extrabold tracking-[.15em] text-muted">01 / JOURNEY MAP</p><h2 id="flow" className="mt-1 text-2xl font-extrabold tracking-tight">From discovery to revision</h2>
                    <ol className="mt-4 grid rounded-2xl border border-line bg-paper p-2 @min-[750px]:grid-cols-5 @min-[750px]:p-3">
                      {[{name:'Discover',detail:'Find a course or topic',icon:'search',action:()=>{searchBox.current?.scrollIntoView({block:'center'});searchBox.current?.focus()}},{name:'Personalize',detail:'Set up your semester',icon:'user',action:()=>setDialog('profile')},{name:'Study',detail:'Read notes and solutions',icon:'book',action:()=>openCourse(catalog[0])},{name:'Practice',detail:'Start a CBT session',icon:'zap',action:()=>navigate('cbt')},{name:'Review',detail:'Open the CBT scorecard',icon:'check',action:review}].map((s,i)=><li key={s.name} className="relative min-w-0">{i<4&&<span aria-hidden="true" className="absolute top-10 left-[32px] h-full border-l border-dashed border-line @min-[750px]:top-[29px] @min-[750px]:left-[56px] @min-[750px]:h-0 @min-[750px]:w-[calc(100%-46px)] @min-[750px]:border-t @min-[750px]:border-l-0"/>}<button onClick={s.action} className="relative flex min-h-16 w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-soft @min-[750px]:flex-col @min-[750px]:items-start"><span className={`grid size-11 shrink-0 place-items-center rounded-xl ${i===0?'bg-[#1e1b4b] text-white':i===3?'bg-warm text-warm-ink':i===4?'bg-success text-success-ink':'bg-soft text-ink'}`}><Icon name={s.icon}/></span><span><strong className="block text-sm">0{i+1} · {s.name}</strong><span className={`block ${quiet}`}>{s.detail}</span></span></button></li>)}
                    </ol>
                  </section>
                  <div className="mt-8 flex flex-wrap items-end justify-between gap-2"><div><p className="text-xs font-extrabold tracking-[.15em] text-muted">02 / COURSE CATALOG</p><h2 className="mt-1 text-2xl font-extrabold tracking-tight">Start with a course</h2></div><button className={btn} onClick={browse}>Browse all courses <Icon name="arrow" size={15}/></button></div>
                  <div className="mt-2 grid gap-3 @min-[600px]:grid-cols-2 @min-[880px]:grid-cols-3">{catalog.slice(0,3).map(c=><CourseCard key={c.code} c={c}/>)}</div>
                </>}
                {screen==='hub'&&<>
                  {head(`${school} / ${level}`,'My Hub',`${department} · ${semester} semester`)}
                  <div className="grid gap-3 @min-[620px]:grid-cols-2">
                    <article className="relative isolate grid content-start justify-items-start gap-3 rounded-2xl border border-indigo-400/30 bg-[linear-gradient(125deg,#1e1b4b,#3b2d73)] p-5 text-white sm:p-6"><div aria-hidden="true" className="pointer-events-none absolute right-4 bottom-3 -z-10 rotate-[-12deg] text-indigo-300/20"><Icon name="book" size={115}/></div><span className="inline-flex items-center gap-2 rounded-full border border-indigo-300/40 bg-[#504285] px-3 py-1 text-xs leading-5 font-extrabold text-white"><Icon name="book" size={14}/> CONTINUE STUDYING</span><div><h3 className="text-xl leading-snug font-extrabold">{lastNote.title}</h3><p className="mt-1 text-sm leading-5 text-indigo-100">MTH101 · {recentNotes.length?'Last opened note':'Study note'}</p></div><button className={gold} onClick={()=>openNote(lastNote)}>Resume reading <Icon name="arrow" size={16}/></button></article>
                    <article className="relative isolate grid content-start justify-items-start gap-3 rounded-2xl border border-gold/60 bg-warm p-5 text-warm-ink sm:p-6"><div aria-hidden="true" className="pointer-events-none absolute right-3 bottom-3 -z-10 text-gold/22"><Icon name="clock" size={102}/></div><span className="inline-flex items-center gap-2 text-xs leading-5 font-extrabold tracking-wider"><Icon name="clock" size={16}/> EXAM COUNTDOWN</span><h3 className="text-3xl leading-tight font-extrabold tabular-nums">{days} <span className="text-xl leading-snug">days to exams</span></h3><p className="max-w-sm text-sm leading-6">Planning example: {examDate.current.toLocaleDateString('en-NG',{day:'numeric',month:'short',year:'numeric'})}. Check the official timetable for your dates.</p></article>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-2 @min-[760px]:grid-cols-4">{[{label:'CBT practice',icon:'zap',action:()=>navigate('cbt')},{label:'Past questions',icon:'file',action:()=>openCourse(catalog[0],1)},{label:'CGPA calculator',icon:'tools',action:()=>{setTool('CGPA calculator');navigate('tools')}},{label:'Offline downloads',icon:'download',action:()=>{setTool('Offline library');navigate('tools')}}].map(t=><button className={`${btn} justify-start bg-paper text-left`} key={t.label} onClick={t.action}><span className="shrink-0"><Icon name={t.icon}/></span>{t.label}</button>)}</div>
                  <h3 className="mt-5 mb-2 font-extrabold">Pinned this semester</h3><div className="grid gap-3 @min-[580px]:grid-cols-2">{catalog.filter(c=>saved.includes(c.code)&&c.level===level&&c.semester===semester&&(c.school==='All'||c.school===school)).map(c=><CourseCard key={c.code} c={c}/>)}</div>
                  {!catalog.some(c=>saved.includes(c.code)&&c.level===level&&c.semester===semester&&(c.school==='All'||c.school===school))&&<p className={quiet}>No pinned demo courses for this profile.</p>}
                </>}
                {screen==='courses'&&<>
                  {head('Course directory','Find your courses','Filter the demo catalog by level, school and semester.')}
                  <label className="mb-3 block"><span className="sr-only">Search courses</span><input type="search" placeholder="Search by code, title or topic" className={field} value={query} onChange={e=>setQuery(e.target.value)}/></label>
                  {([{key:'level',items:['All levels',...levels]},{key:'school',items:['All schools',...schools]},{key:'semester',items:['All semesters','1st','2nd']}] as const).map(g=><div key={g.key} role="group" aria-label={`Filter by ${g.key}`} className="mb-2 flex flex-wrap gap-1.5">{g.items.map(v=><FilterPill key={v} active={filter[g.key]===v} click={()=>setFilter({...filter,[g.key]:v})}>{v}</FilterPill>)}</div>)}
                  <p className={`my-3 ${quiet}`} role="status">{matches.length} {matches.length===1?'course':'courses'}</p>
                  <div className="grid gap-3 @min-[590px]:grid-cols-2 @min-[880px]:grid-cols-3">{matches.map(c=><CourseCard key={c.code} c={c}/>)}</div>{!matches.length&&<div className={card}>No demo courses match these filters. <button className={btn} onClick={browse}>Clear filters</button></div>}
                </>}
                {screen==='course'&&<>
                  {head(course.code,course.title,`FUTKIT course hub · ${course.level} · ${course.semester} semester · ${course.units} credit units`)}
                  <div role="group" aria-label="Course sections" className="mb-5 grid grid-cols-2 gap-1 rounded-2xl border border-line bg-paper p-1.5 @min-[690px]:grid-cols-4">{tabs.map((t,i)=><button key={t} aria-pressed={i===tab} onClick={()=>setTab(i)} className={`flex min-h-12 items-center justify-center gap-2 rounded-xl px-2 text-sm font-extrabold ${i===tab?'bg-brand-active text-white [[data-theme=dark]_&]:text-brand':'text-muted hover:bg-soft'}`}><span className="hidden shrink-0 sm:inline"><Icon name={['file','book','zap','layers'][i]} size={16}/></span>{t}</button>)}</div>
                  {!course.cbt?<div className={card}>No sample content for {course.code}. Open MTH101 to try all four sections. <button className={btn} onClick={()=>openCourse(catalog[0],tab)}>Open MTH101</button></div>:<>
                    {tab===0&&<div className="grid gap-3">{notes.map(n=><article key={n.id} className={`${card} flex flex-wrap items-center justify-between gap-3`}><div className="flex items-center gap-3"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-soft"><Icon name="file"/></span><div><h3 className="font-extrabold">{n.title}</h3><p className={quiet}>{n.week} · {noteSize(n)}</p></div></div><div className="flex flex-wrap items-center gap-2"><button className={btn} onClick={()=>openNote(n)}>{online?'Read online':'Read note'}</button>{offline[n.id]?<Badge tone="green"><Icon name="check" size={15}/> Saved offline</Badge>:<button className={btn} disabled={!!saving} onClick={()=>void saveNote(n)}><Icon name="download"/>{saving===n.id?'Saving…':'Save offline'}</button>}</div></article>)}<p role="status" className={quiet}>{offlineMessage}</p></div>}
                    {tab===1&&<div className="grid gap-3">{['2023/24','2022/23'].map((year,i)=><details className={`${card} group`} key={year}><summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 py-2 font-extrabold"><span>{year} academic session</span><span className="text-sm text-muted group-open:hidden">View solution +</span><span className="hidden text-sm text-muted group-open:inline">Hide solution −</span></summary><div className="mt-3 rounded-xl bg-soft p-4"><p>{i===0?'Evaluate the limit of (x² − 4)/(x − 2) as x → 2.':questions[i].prompt}</p><p className={`mt-2 ${quiet}`}>{questions[i].explain}</p></div></details>)}</div>}
                    {tab===2&&<article className={card}><h3 className="font-bold">MTH101 question bank</h3><p className={`my-2 ${quiet}`}>{questions.length} demo questions · Average score: {attempts.length?`${Math.round(attempts.reduce((a,b)=>a+b,0)/attempts.length)}%`:'No attempts yet'}</p><button className={primary} onClick={()=>{navigate('cbt');if(stage==='intro')setDialog('setup')}}>{stage==='active'?'Resume test':stage==='results'?'Open results':'Set up practice'}</button></article>}
                    {tab===3&&<div className="grid gap-3 @min-[610px]:grid-cols-3">{[{title:'Continuous functions',rule:'lim x → a f(x) = f(a)'},{title:'Quadratic roots',rule:'x = (−b ± √(b² − 4ac)) / 2a'},{title:'Intersection',rule:'A ∩ B = {x : x ∈ A and x ∈ B}'}].map(f=><article key={f.title} className={card}><h3 className="font-bold">{f.title}</h3><p className="mt-2 break-words font-mono text-sm">{f.rule}</p></article>)}</div>}
                  </>}
                </>}
                {screen==='cbt'&&stage==='intro'&&<>{head('CBT simulator','Practice for MTH101','Choose instant feedback or a timed test.')}<article className={card}><h3 className="font-extrabold">Elementary Mathematics I</h3><p className={`my-2 ${quiet}`}>3 demo questions · Limits, algebra and sets</p><button className={primary} onClick={()=>setDialog('setup')}>Configure test <Icon name="arrow" size={16}/></button></article></>}
                {screen==='cbt'&&stage==='active'&&<>
                  <div className={`${card} sticky top-0 z-20 mb-4 flex flex-wrap items-center justify-between gap-2`}><span className={tag}>MTH101 · {mode}</span>{mode==='Exam mode'&&<span role="timer" className={`flex items-center gap-1.5 rounded-full px-3 py-2 font-mono text-sm font-bold ${seconds<=30?'bg-error text-error-ink':'bg-warm text-warm-ink'}`} aria-label={`${seconds} seconds remaining`}><Icon name="clock" size={16}/>{Math.floor(seconds/60)}:{String(seconds%60).padStart(2,'0')}</span>}<button className={btn} onClick={()=>setDialog('submit')}>Finish test</button></div>
                  <div className="grid items-start gap-3 @min-[670px]:grid-cols-[minmax(0,1fr)_205px]">
                    <article className={card}><p className={quiet}>Question {idx+1} of {test.length} · {q.topic}</p><h1 className="my-3 text-xl font-extrabold">{q.prompt}</h1>{q.topic==='Limits'&&<div className="mb-4 flex items-center justify-center gap-3 rounded-xl bg-soft p-4 font-serif text-xl" role="img" aria-label="Limit as x approaches 2 of x squared minus 4 divided by x minus 2"><span aria-hidden="true" className="grid text-center leading-none">lim<span className="text-sm">x → 2</span></span><span aria-hidden="true" className="grid text-center"><span className="border-b px-2">x² − 4</span><span>x − 2</span></span></div>}<div role="group" aria-label="Answer options" className="grid gap-2">{q.options.map((o,i)=>{const selected=answers[idx]===i;return <button key={o} aria-pressed={selected} className={`${btn} min-h-13 justify-start text-left ${selected?'border-ink bg-soft ring-1 ring-ink':''}`} onClick={()=>setAnswers({...answers,[idx]:i})}><span className={tag}>{'ABCD'[i]}</span>{o}{selected&&<span className="ml-auto"><Icon name="check"/></span>}</button>})}</div>
                      {mode==='Practice mode'&&answers[idx]!==undefined&&<p className={`mt-3 ${quiet}`} role="status"><b>{answers[idx]===q.answer?'Correct.':'Not quite.'}</b> {q.explain}</p>}
                      <div className="mt-4 flex flex-wrap gap-2"><button className={`${btn} disabled:opacity-50`} disabled={idx===0} onClick={()=>setIdx(idx-1)}>Previous</button><button className={`${btn} ${flags.includes(idx)?'bg-warm text-warm-ink':''}`} aria-pressed={flags.includes(idx)} onClick={()=>setFlags(flags.includes(idx)?flags.filter(f=>f!==idx):[...flags,idx])}><Icon name="flag" size={16}/>{flags.includes(idx)?'Unflag':'Flag'}</button><button className={`${primary} ml-auto`} onClick={()=>idx+1<test.length?setIdx(idx+1):setDialog('submit')}>{idx+1<test.length?'Next':'Finish'} <Icon name="arrow" size={15}/></button></div>
                    </article>
                    <aside className={card}><h3 className="font-extrabold">Question navigator</h3><p className={`mt-1 ${quiet}`}>{Object.keys(answers).length}/{test.length} answered</p><div className="my-3 grid grid-cols-[repeat(auto-fit,44px)] gap-2">{test.map((_,i)=><button key={i} className={`${btn} px-1 ${flags.includes(i)?'bg-warm text-warm-ink':answers[i]!==undefined?'bg-success text-success-ink':'bg-canvas'} ${i===idx?'ring-2 ring-ink ring-offset-1 ring-offset-paper':''}`} aria-current={i===idx?'step':undefined} aria-label={`Question ${i+1}, ${answers[i]===undefined?'unanswered':'answered'}${flags.includes(i)?', flagged':''}`} onClick={()=>setIdx(i)}>{i+1}{flags.includes(i)?'⚑':answers[i]!==undefined?'✓':''}</button>)}</div><div className="flex flex-wrap gap-1.5"><Badge tone="green">✓ Answered</Badge><Badge tone="gold">⚑ Flagged</Badge><Badge>Unanswered</Badge></div></aside>
                  </div>
                </>}
                {screen==='cbt'&&stage==='results'&&<>
                  {head('FUTKIT · CBT results',sampleReview.current?'Sample practice review':'Your practice review',sampleReview.current?'This example does not count toward your attempt history.':'Use the breakdown to decide what to study next.')}
                  <div className="grid gap-3 @min-[640px]:grid-cols-2"><article className={card}><Badge tone={score>=40?'green':'red'}>{score>=70?'A':score>=60?'B':score>=50?'C':score>=45?'D':score>=40?'E':'F'} · {score>=40?'Pass':'Needs practice'}</Badge><p className="my-2 text-5xl font-extrabold tracking-tight">{score}%</p><p className={quiet}>{test.length-missed.length} of {test.length} correct · Sample grading</p><div className="mt-3 flex flex-wrap gap-1.5"><Badge tone="green">{test.length-missed.length} correct</Badge><Badge tone="red">{Object.keys(answers).length-(test.length-missed.length)} incorrect</Badge><Badge tone="gold">{test.length-Object.keys(answers).length} unanswered</Badge></div></article><article className={card}><h3 className="mb-2 font-extrabold">Topic breakdown</h3>{[...new Set(test.map(x=>x.topic))].map(t=>{const total=test.filter(x=>x.topic===t).length;const correct=total-missed.filter(x=>x.topic===t).length;return <div className="flex items-center justify-between gap-2 border-b border-line py-2 text-sm last:border-0" key={t}><span>{t}</span><Badge tone={correct===total?'green':correct===0?'red':'gold'}>{correct}/{total} correct</Badge></div>})}</article></div>
                  <article className={`${card} mt-3`}><h3 className="font-extrabold">Review wrong answers</h3>{test.map((x,i)=>answers[i]===x.answer?null:<div key={x.topic} className="mt-3 border-t border-line pt-3"><p className="font-bold">{x.prompt}</p><p className={quiet}>Your answer: {x.options[answers[i]]??'Unanswered'} · Correct: {x.options[x.answer]}</p><p className={`mt-1 ${quiet}`}>{x.explain}</p></div>)}{!missed.length&&<p className={quiet}>No missed questions. All answers were correct.</p>}<div className="mt-4 flex flex-wrap gap-2">{missed.length>0&&<button className={primary} onClick={()=>start(missed,'Practice mode')}>Retake failed questions</button>}<button className={btn} onClick={()=>setDialog('setup')}>Start a new test</button></div></article>
                </>}
                {screen==='tools'&&<>
                  {head('FUTKIT · Student tools','Tools for your semester','Plan your grades and find your saved study materials.')}
                  <div role="group" aria-label="Student tools" className="mb-3 flex flex-wrap gap-2">{['CGPA calculator','Offline library'].map(t=><button key={t} aria-pressed={tool===t} className={tool===t?primary:btn} onClick={()=>setTool(t)}>{t}</button>)}</div>
                  {tool==='CGPA calculator'?<div className="grid gap-3 @min-[760px]:grid-cols-[1.45fr_1fr]">
                    <article className={`${card} max-sm:p-3`}>
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-soft px-3 py-2 sm:mb-4">
                        <h3 className="text-2xl font-extrabold tabular-nums text-brand-active sm:text-3xl">{credits?(points/credits).toFixed(2):'—'} <span className="text-sm text-muted">/ 5.00 CGPA</span></h3>
                        <Badge tone={credits?'green':'neutral'}>{credits} credit units</Badge>
                      </div>
                      {grades.length>0&&<div className="grid grid-cols-[minmax(0,1fr)_62px_68px_44px] gap-x-1.5 gap-y-1.5 sm:grid-cols-[minmax(0,1fr)_minmax(76px,.48fr)_minmax(80px,.55fr)_44px] sm:gap-2">
                        <div aria-hidden="true" className="contents text-sm font-bold text-muted"><span>Course</span><span>Units</span><span>Grade</span><span/></div>
                        {grades.map((g,i)=><div className="contents" key={i}>
                          <input aria-label={`Course ${i+1} code`} className={`${field} px-2 font-mono`} value={g.code} onChange={e=>setGrades(grades.map((r,j)=>i===j?{...r,code:e.target.value}:r))}/>
                          <input aria-label={`Course ${i+1} units`} type="number" min="1" max="30" className={`${field} px-2`} value={g.units||''} onChange={e=>setGrades(grades.map((r,j)=>i===j?{...r,units:Math.trunc(Math.min(30,Math.max(0,Number(e.target.value))))}:r))}/>
                          <select aria-label={`Course ${i+1} grade`} className={`${field} px-2`} value={g.grade} onChange={e=>setGrades(grades.map((r,j)=>i===j?{...r,grade:e.target.value}:r))}>{Object.keys(gradePoints).map(g=><option key={g}>{g}</option>)}</select>
                          <button className={`${btn} w-11 px-0`} aria-label={`Remove course ${i+1}`} onClick={()=>setGrades(grades.filter((_,j)=>i!==j))}>×</button>
                        </div>)}
                      </div>}
                      <button className={`${btn} mt-2 sm:mt-4`} onClick={()=>setGrades([...grades,{code:'',units:3,grade:'A'}])}>+ Add course</button>
                    </article>
                    <article className={`${card} grid content-start gap-2 max-sm:p-3 sm:gap-3`}>
                      <h3 className="flex items-center gap-2 text-base font-extrabold sm:text-lg"><span className="grid size-7 shrink-0 place-items-center rounded-lg bg-warm text-warm-ink"><Icon name="flag" size={15}/></span>Target CGPA predictor</h3>
                      <div className="grid grid-cols-2 items-end gap-2">
                        <label className="grid gap-1 text-sm font-bold">Target CGPA<input className={`${field} aria-invalid:border-error-ink`} type="number" min="0" max="5" step=".01" value={target} aria-invalid={prediction.invalidTarget} aria-describedby="cgpa-prediction" onChange={e=>setTarget(e.target.value)}/></label>
                        <label className="grid gap-1 text-sm font-bold">Next semester units<input className={`${field} aria-invalid:border-error-ink`} min="1" step="1" type="number" value={future} aria-invalid={prediction.invalidUnits} aria-describedby="cgpa-prediction" onChange={e=>setFuture(e.target.value)}/></label>
                      </div>
                      <div id="cgpa-prediction" role="status" className={`rounded-xl border p-2.5 text-sm sm:p-3 ${prediction.tone==='invalid'?'border-error-ink/30 bg-error text-error-ink':'border-gold/50 bg-warm text-warm-ink'}`}><p className="font-extrabold">{prediction.label}</p><p className="mt-0.5">{prediction.detail}</p></div>
                    </article>
                  </div>:<article className={card}><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-lg font-extrabold">FUTKIT Offline Library</h3><Badge tone={Object.keys(offline).length?'green':'neutral'}>{Object.keys(offline).length} saved</Badge></div><p className={`mt-1 ${quiet}`}>Saved notes and recently opened built-in notes are available on this browser after FUTKIT is cached.</p>
                    {offlineError&&<p role="alert" className="mt-3 rounded-xl bg-error p-3 text-sm font-bold text-error-ink">{offlineError}</p>}
                    <p role="status" className={quiet}>{offlineMessage}</p>
                    {notes.filter(n=>offline[n.id]||recentNotes.includes(n.id)).map(n=><div key={n.id} className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3"><div><p className="mb-1 font-extrabold">{n.title}</p><Badge tone={offline[n.id]?'green':'neutral'}><Icon name={offline[n.id]?'check':'clock'} size={14}/>{offline[n.id]?'Saved offline':'Recently opened'}</Badge></div><div className="flex flex-wrap gap-2"><button className={btn} onClick={()=>openNote(n)}>Read</button>{offline[n.id]?<button className={btn} onClick={()=>removeNote(n.id)}>Unsave</button>:<button className={btn} disabled={!!saving} onClick={()=>void saveNote(n)}>{saving===n.id?'Saving…':'Save offline'}</button>}</div></div>)}
                    {!Object.keys(offline).length&&!recentNotes.length&&<div className="mt-4 rounded-xl bg-soft p-4"><p className="font-bold">No saved or recently opened notes</p><button className={`${btn} mt-2`} onClick={()=>openCourse(catalog[0])}>Find study notes</button></div>}
                  </article>}
                </>}
                {screen==='rep'&&<>
                  {head('Course rep portal','Stage course resources','Prepare local drafts. They are not verified, uploaded, or published.')}
                  <CourseRepDrafts/>
                </>}
              {!testing&&<footer className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-sm text-muted"><span><strong className="text-ink">FUTKIT</strong> · Independent study companion for FUTMINNA students</span><button className={btn} onClick={()=>navigate('rep')}><Icon name="upload" size={16}/> Course rep portal</button></footer>}
              {!testing&&navigation(true)}
              {dialog==='profile'&&<ProfileSwitcher profile={profile} close={()=>setDialog(null)} apply={next=>{setProfile(next);setProfileError(saveLocal('profile',next));setDialog(null);navigate('hub')}}/>}
              {dialog==='notes'&&<Modal title={lastNote.title} close={()=>setDialog(null)}><p className="mb-3 font-mono text-sm font-bold">MTH101 · {lastNote.week}</p><p className="whitespace-pre-line text-sm leading-7">{offline[lastNote.id]??lastNote.body}</p></Modal>}
              {dialog==='setup'&&<Modal title="Set up your CBT" close={()=>setDialog(null)}><form className="grid gap-3" onSubmit={e=>{e.preventDefault();start(questions.slice(0,Number(size)))}}><Select label="Test mode" value={setupMode} items={['Practice mode','Exam mode']} change={setSetupMode}/><p className={quiet}>{setupMode==='Practice mode'?'View an explanation immediately after answering.':'One minute per question. The timer keeps running when the tab is closed.'}</p><Select label="Number of questions" value={size} items={['1','2','3']} change={setSize}/><button className={primary}>Start test</button></form></Modal>}
              {dialog==='submit'&&<Modal title="Submit your test?" close={()=>setDialog(null)}><p className={`mb-4 ${quiet}`}>{test.length-Object.keys(answers).length} unanswered. You can go back or submit now.</p><div className="flex flex-wrap gap-2"><button className={btn} onClick={()=>setDialog(null)}>Go back</button><button className={primary} onClick={submit}>Submit and review</button></div></Modal>}
    </main>
  </div>
}

export default App
