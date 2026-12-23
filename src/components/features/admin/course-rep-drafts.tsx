"use client";
import { useRef, useState } from 'react'
import { Icon } from '@/components/icons'

const btn = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line px-3.5 text-sm font-bold hover:bg-soft'
const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-active px-4 text-sm font-bold text-white hover:bg-[#352d6b] [[data-theme=dark]_&]:text-brand [[data-theme=dark]_&]:hover:bg-indigo-200'
const field = 'min-h-11 w-full min-w-0 rounded-lg border border-line bg-paper px-3 text-sm text-ink'
const card = 'rounded-2xl border border-line bg-paper p-4 shadow-[0_2px_4px_#0f172a05] sm:p-5'
const quiet = 'text-sm text-muted'
const tag = 'inline-flex items-center gap-1.5 rounded-full bg-soft px-2.5 py-1 text-xs font-extrabold'
function Badge({children,tone='neutral'}:{children:React.ReactNode;tone?:'neutral'|'green'|'gold'|'red'}) {
  return <span className={`${tag} ${tone==='green'?'bg-success text-success-ink ring-1 ring-inset ring-emerald/40':tone==='gold'?'bg-warm text-warm-ink ring-1 ring-inset ring-gold/45':tone==='red'?'bg-error text-error-ink':''}`}>{children}</span>
}
function Select({label,value,items,change}:{label:string;value:string;items:string[];change:(s:string)=>void}) {
  return <label className="grid gap-1.5 text-sm font-semibold">{label}<select className={field} value={value} onChange={e=>change(e.target.value)}>{items.map(i=><option key={i}>{i}</option>)}</select></label>
}
const catalog = [
  {code:'MTH101', title:'Elementary Mathematics I', units:3, level:'100L', semester:'1st', school:'All', cbt:true},
  {code:'COS101', title:'Introduction to Computer Science', units:3, level:'100L', semester:'1st', school:'SICT', cbt:false},
  {code:'CHM101', title:'General Chemistry I', units:3, level:'100L', semester:'1st', school:'SPS', cbt:false},
  {code:'PHY102', title:'General Physics II', units:2, level:'100L', semester:'2nd', school:'All', cbt:false},
  {code:'CSC201', title:'Computer Programming I', units:3, level:'200L', semester:'1st', school:'SICT', cbt:false},
]
function stored<T,>(key:string,fallback:T):T {
  try { const value=localStorage.getItem(`futkit:${key}`); return value===null?fallback:JSON.parse(value) } catch { return fallback }
}
function saveLocal(key:string,value:unknown) {
  try {localStorage.setItem(`futkit:${key}`,JSON.stringify(value));return ''}
  catch(error) {
    return error instanceof DOMException && (error.name==='QuotaExceededError'||error.name==='NS_ERROR_DOM_QUOTA_REACHED')
      ? 'Browser storage is full. Remove saved items or free up browser storage, then try again.'
      : 'Browser storage is unavailable. Allow site storage in your browser and try again.'
  }
}
type RepDraft = {id:string;title:string;course:string;session:string;semester:string;status:'Draft'|'Ready for review';kind:'PDF'|'CBT';fileName?:string;bytes?:number;question?:string;answer?:string}

export function CourseRepDrafts() {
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
