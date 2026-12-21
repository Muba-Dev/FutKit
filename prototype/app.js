const COURSES = [
  {code:'MTH101', title:'Elementary Mathematics I', units:3, level:'100L', sem:'1st', school:'SPS', notes:12, pq:8, cbt:true},
  {code:'CHM101', title:'General Chemistry I', units:3, level:'100L', sem:'1st', school:'SPS', notes:10, pq:6, cbt:true},
  {code:'PHY101', title:'General Physics I', units:3, level:'100L', sem:'1st', school:'SPS', notes:9, pq:7, cbt:true},
  {code:'COS101', title:'Introduction to Computing', units:2, level:'100L', sem:'1st', school:'SICT', notes:8, pq:5, cbt:true},
  {code:'GST110', title:'Use of English & Communication', units:2, level:'100L', sem:'1st', school:'SLS', notes:6, pq:4, cbt:false},
  {code:'BIO101', title:'General Biology I', units:3, level:'100L', sem:'1st', school:'SLS', notes:11, pq:6, cbt:true},
  {code:'MTH201', title:'Mathematical Methods I', units:3, level:'200L', sem:'1st', school:'SPS', notes:14, pq:9, cbt:true},
  {code:'COS201', title:'Computer Programming II', units:3, level:'200L', sem:'1st', school:'SICT', notes:10, pq:5, cbt:true},
  {code:'STA201', title:'Probability & Statistics II', units:2, level:'200L', sem:'1st', school:'SPS', notes:7, pq:6, cbt:true},
  {code:'CSC203', title:'Data Structures & Algorithms', units:3, level:'200L', sem:'2nd', school:'SICT', notes:13, pq:7, cbt:true},
  {code:'CPT211', title:'Object-Oriented Programming', units:3, level:'200L', sem:'1st', school:'SICT', notes:9, pq:4, cbt:true},
  {code:'MTH301', title:'Complex Analysis I', units:3, level:'300L', sem:'1st', school:'SPS', notes:8, pq:5, cbt:false}
];
const CBT_QUESTIONS = [
  {q:'If <span class="math">log₂(x) = 3</span>, find <span class="math">x</span>.', opts:['6','8','9','16'], ans:1, exp:'log₂(x)=3 means 2³ = x, so x = 8.'},
  {q:'Simplify: <span class="math">(2x + 3) + (4x - 5)</span>.', opts:['6x - 2','6x + 2','2x - 2','6x - 8'], ans:0, exp:'Combine like terms: 2x+4x=6x and 3+(-5)=-2, so 6x - 2.'},
  {q:'The value of <span class="math">sin(30°)</span> is:', opts:['1/2','√3/2','1','0'], ans:0, exp:'sin(30°) = 1/2 is a standard trigonometric value.'},
  {q:'If <span class="math">A = {1,2,3}</span> and <span class="math">B = {2,3,4}</span>, find <span class="math">A ∩ B</span>.', opts:['{1,2,3,4}','{2,3}','{1,4}','∅'], ans:1, exp:'Intersection contains elements common to both sets: {2,3}.'},
  {q:'Solve for <span class="math">x</span>: <span class="math">2x - 4 = 10</span>.', opts:['3','5','7','14'], ans:2, exp:'2x = 14, therefore x = 7.'},
  {q:'Which of these is a prime number?', opts:['9','15','17','21'], ans:2, exp:'17 is only divisible by 1 and itself.'},
  {q:'The derivative of <span class="math">x²</span> is:', opts:['x','2x','x²','2'], ans:1, exp:'Using power rule: d/dx(x²)=2x.'},
  {q:'Evaluate <span class="math">log₁₀(1000)</span>.', opts:['2','3','10','100'], ans:1, exp:'10³ = 1000, so log₁₀(1000)=3.'},
  {q:'If <span class="math">f(x)=2x+1</span>, find <span class="math">f(3)</span>.', opts:['5','6','7','8'], ans:2, exp:'f(3)=2(3)+1=7.'},
  {q:'The quadratic formula is:', opts:['(-b ± √(b²-4ac))/2a','(-b ± √(b²+4ac))/2a','(b ± √(b²-4ac))/2a','(-b ± √(b²-4ac))/a'], ans:0, exp:'For ax²+bx+c=0, x = (-b ± √(b²-4ac)) / 2a.'}
];
let state = { level:'200L', sem:'1st', dept:'Computer Science', school:'SICT', dirLevel:'all',
  cbt:{ mode:'practice', count:20, index:0, answers:{}, flagged:{}, started:false, submitted:false, timeLeft:1200, timer:null, questions:[] } };

function showScreen(name, btn) {
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  const el = document.getElementById('screen-'+name); if(el) el.classList.add('active');
  document.querySelectorAll('.nav-item[data-screen]').forEach(n=>n.classList.toggle('active', n.dataset.screen===name));
  document.querySelectorAll('.bnav-item[data-screen]').forEach(n=>n.classList.toggle('active', n.dataset.screen===name));
  if(name==='courses') renderCourses();
  if(name==='hub') renderHub();
  if(name==='home') renderHome();
  window.scrollTo({top:0, behavior:'smooth'});
}
function toast(msg){
  const t=document.getElementById('toast'); t.textContent=msg; t.style.opacity='1'; t.style.transform='translateX(-50%) translateY(0)';
  clearTimeout(window.__toast); window.__toast=setTimeout(()=>{t.style.opacity='0'; t.style.transform='translateX(-50%) translateY(20px)';}, 2200);
}
function toggleTheme(){
  const html=document.documentElement; const next=html.getAttribute('data-theme')==='dark'?'light':'dark';
  html.setAttribute('data-theme',next); localStorage.setItem('fk-theme',next); syncThemeIcon(); syncDarkToggle();
}
function syncThemeIcon(){
  const isDark=document.documentElement.getAttribute('data-theme')==='dark'; const icon=document.getElementById('themeIcon');
  if(icon) icon.innerHTML=isDark
    ? '<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>'
    : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
}
function syncDarkToggle(){ const t=document.getElementById('darkToggle'); if(t) t.classList.toggle('on', document.documentElement.getAttribute('data-theme')==='dark'); }
(function(){ const saved=localStorage.getItem('fk-theme'); if(saved) document.documentElement.setAttribute('data-theme',saved); syncThemeIcon(); setTimeout(syncDarkToggle,0); })();

function pickLevel(btn){ document.querySelectorAll('.level-pill').forEach(b=>b.classList.remove('active')); btn.classList.add('active'); state.level=btn.dataset.level; }
function pickSem(btn){ document.querySelectorAll('.sem-btn').forEach(b=>b.classList.remove('active')); btn.classList.add('active'); state.sem=btn.dataset.sem; }
function personalize(){
  state.school=document.getElementById('pSchool').value; state.dept=document.getElementById('pDept').value;
  localStorage.setItem('fk-profile', JSON.stringify({level:state.level, sem:state.sem, dept:state.dept, school:state.school}));
  applyProfile(); showScreen('hub', null); toast('Your hub is personalized for ' + state.level + ' ' + state.dept + '.');
}
function applyProfile(){
  const map={ctxDept:state.dept, ctxLevel:state.level, ctxSem:state.sem+' Semester'};
  for(const id in map){ const el=document.getElementById(id); if(el) el.textContent=map[id]; }
  const line=document.getElementById('hubContextLine'); if(line) line.textContent = state.level+' • '+state.dept+' • '+state.sem+' Semester';
  document.querySelectorAll('.level-pill').forEach(b=>b.classList.toggle('active', b.dataset.level===state.level));
  document.querySelectorAll('.sem-btn').forEach(b=>b.classList.toggle('active', b.dataset.sem===state.sem));
  const ps=document.getElementById('pSchool'); if(ps) ps.value=state.school;
  const pd=document.getElementById('pDept'); if(pd) pd.value=state.dept;
}
(function(){ try{ const p=JSON.parse(localStorage.getItem('fk-profile')); if(p) Object.assign(state,p);}catch(e){} applyProfile(); })();

function syncSearch(v){ const g=document.getElementById('globalSearch'); if(g && g.value!==v) g.value=v; }
function handleGlobalSearch(v){ const h=document.getElementById('heroSearch'); if(h && h.value!==v) h.value=v; const cs=document.getElementById('courseSearch'); if(cs) cs.value=v; }
function searchAndGo(){ const v=document.getElementById('heroSearch').value.trim(); const cs=document.getElementById('courseSearch'); if(cs) cs.value=v; showScreen('courses',null); renderCourses(); }
function quickSearch(code){ document.getElementById('heroSearch').value=code; syncSearch(code); searchAndGo(); }

function courseCard(c){
  const saved=isBookmarked(c.code);
  return `<div class="course-card" onclick="openCourse('${c.code}')">
    <div class="course-card-top">
      <span class="course-code">${c.code}</span>
      <button class="bookmark-btn ${saved?'saved':''}" onclick="event.stopPropagation(); toggleBookmark('${c.code}', this)" aria-label="Bookmark">
        <svg viewBox="0 0 24 24" fill="${saved?'currentColor':'none'}" stroke="currentColor" stroke-width="2"><path d="m19 21-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
      </button>
    </div>
    <h3>${c.title}</h3>
    <div class="course-meta"><span>${c.units} Units</span><span class="sep"></span><span>${c.level}</span><span class="sep"></span><span>${c.sem} Sem</span></div>
    <div class="course-badges"><span class="badge badge-navy">Notes</span><span class="badge badge-amber">PQ</span>${c.cbt?'<span class="badge badge-green">CBT</span>':''}</div>
    <div class="course-card-foot">
      <div class="resource-counts"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>${c.notes} notes</span><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M9 9h6v6H9z"/></svg>${c.pq} PQs</span></div>
      <span class="open-link">Open <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6"/></svg></span>
    </div>
  </div>`;
}
function renderHome(){ const grid=document.getElementById('homeCourseGrid'); if(grid) grid.innerHTML = COURSES.filter(c=>['MTH101','CHM101','COS101','PHY101','GST110','BIO101'].includes(c.code)).map(courseCard).join(''); }
function renderHub(){ const grid=document.getElementById('hubCourseGrid'); if(!grid) return; let picks = COURSES.filter(c=>c.level===state.level); if(picks.length<3) picks = COURSES.filter(c=>c.level===state.level||c.level==='200L'); grid.innerHTML = picks.slice(0,4).map(courseCard).join(''); applyProfile(); }
function pickDirLevel(btn){ document.querySelectorAll('#dirLevelPills .filter-pill').forEach(b=>b.classList.remove('active')); btn.classList.add('active'); state.dirLevel=btn.dataset.level; renderCourses(); }
function renderCourses(){
  const q=(document.getElementById('courseSearch').value||'').toLowerCase().trim();
  const school=document.getElementById('filterSchool').value; const sem=document.getElementById('filterSem').value; const level=state.dirLevel;
  const list=COURSES.filter(c=>{
    if(q && !(c.code.toLowerCase().includes(q)||c.title.toLowerCase().includes(q))) return false;
    if(school!=='all' && c.school!==school) return false;
    if(sem!=='all' && c.sem!==sem) return false;
    if(level!=='all' && c.level!==level) return false;
    return true;
  });
  const grid=document.getElementById('courseDirectoryGrid'); if(grid) grid.innerHTML=list.map(courseCard).join('');
  const nr=document.getElementById('noResults'); if(nr) nr.style.display=list.length?'none':'block';
}
function getBookmarks(){ try{return JSON.parse(localStorage.getItem('fk-bookmarks')||'[]');}catch(e){return[];} }
function isBookmarked(code){ return getBookmarks().includes(code); }
function toggleBookmark(code, btn){
  let b=getBookmarks(); if(b.includes(code)) b=b.filter(x=>x!==code); else b.push(code);
  localStorage.setItem('fk-bookmarks', JSON.stringify(b));
  const saved=b.includes(code); btn.classList.toggle('saved', saved);
  btn.querySelector('svg').setAttribute('fill', saved?'currentColor':'none');
  toast(saved? code+' bookmarked':'Bookmark removed');
}
function toggleCourseBookmark(){
  const code=document.getElementById('chCode').textContent.trim();
  let b=getBookmarks(); const saved=!b.includes(code); if(saved) b.push(code); else b=b.filter(x=>x!==code);
  localStorage.setItem('fk-bookmarks', JSON.stringify(b));
  document.getElementById('bookmarkCourseLabel').textContent=saved?'Bookmarked':'Bookmark';
  toast(saved? code+' saved to your hub':'Bookmark removed'); renderHome(); renderCourses(); renderHub();
}
function openCourse(code, tab){
  const c=COURSES.find(x=>x.code===code)||COURSES[0];
  document.getElementById('crumbCode').textContent=c.code;
  document.getElementById('crumbLevel').textContent=c.level;
  document.getElementById('chCode').textContent=c.code;
  document.getElementById('chTitle').textContent=c.title;
  document.getElementById('chUnits').textContent=c.units+' Credit Units';
  document.getElementById('chLevelBadge').textContent=c.level+' • '+c.sem+' Semester';
  document.getElementById('bookmarkCourseLabel').textContent=isBookmarked(c.code)?'Bookmarked':'Bookmark';
  document.getElementById('cbtModalSub').textContent=c.code+' — '+c.title;
  document.getElementById('cbtCourseTitle').textContent=c.code+' — '+c.title;
  showScreen('course', null);
  if(tab==='pq') switchTab('pq', document.querySelector('[data-tab="pq"]'));
  else switchTab('notes', document.querySelector('[data-tab="notes"]'));
}
function switchTab(name, btn){ document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active')); document.querySelectorAll('.tab-panel').forEach(p=>p.classList.remove('active')); if(btn) btn.classList.add('active'); const panel=document.getElementById('tab-'+name); if(panel) panel.classList.add('active'); }
function toggleSolutions(btn){ const body=btn.closest('.pq-session').querySelectorAll('.solution'); const anyHidden=Array.from(body).some(s=>!s.classList.contains('show')); body.forEach(s=>s.classList.toggle('show', anyHidden)); btn.textContent=anyHidden?'Hide solutions':'Show solutions'; }
function saveOffline(name){ const list=document.getElementById('libraryList'); const item=document.createElement('div'); item.className='lib-item'; item.innerHTML=`<div class="res-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg></div><div class="lib-meta"><div class="lib-title">${name}</div><div class="lib-sub">PDF • Saved just now • Available offline</div></div><button class="btn btn-ghost btn-sm" onclick="removeLibItem(this)">Remove</button>`; list.prepend(item); toast('Saved for offline: '+name); }
function removeLibItem(btn){ btn.closest('.lib-item').remove(); toast('Removed from offline library'); }

function openCbtSetup(){ document.getElementById('cbtModal').classList.add('show'); }
function closeCbtSetup(){ document.getElementById('cbtModal').classList.remove('show'); }
function setMode(mode){ state.cbt.mode=mode; document.getElementById('modePractice').classList.toggle('selected', mode==='practice'); document.getElementById('modeExam').classList.toggle('selected', mode==='exam'); }
function setCount(btn,n){ document.querySelectorAll('.count-pill').forEach(b=>b.classList.remove('active')); btn.classList.add('active'); state.cbt.count=n; }
function startCbt(){
  closeCbtSetup();
  const count = Math.min(state.cbt.count===60?10:state.cbt.count, 10);
  let qs=[]; while(qs.length<count) qs=qs.concat(CBT_QUESTIONS); qs=qs.slice(0,count);
  state.cbt.questions=qs; state.cbt.index=0; state.cbt.answers={}; state.cbt.flagged={}; state.cbt.submitted=false; state.cbt.started=true; state.cbt.timeLeft=count*60;
  document.getElementById('cbtLaunch').style.display='none'; document.getElementById('cbtResults').style.display='none'; document.getElementById('cbtActive').style.display='block';
  document.getElementById('modeBadge').textContent = state.cbt.mode==='exam'?'Exam mode':'Practice mode';
  renderQuestion(); renderGrid(); startTimer(); showScreen('cbt', null);
  toast(state.cbt.mode==='exam'?'Exam started. Good luck!':'Practice mode: answers show instantly.');
}
function startTimer(){ clearInterval(state.cbt.timer); const tick=()=>{ const m=Math.floor(state.cbt.timeLeft/60); const s=state.cbt.timeLeft%60; const el=document.getElementById('timerText'); if(el) el.textContent=m+':'+String(s).padStart(2,'0'); if(state.cbt.timeLeft<=0){ clearInterval(state.cbt.timer); submitCbt(); } if(state.cbt.timeLeft>0) state.cbt.timeLeft--; }; tick(); state.cbt.timer=setInterval(tick,1000); }
function renderQuestion(){
  const qs=state.cbt.questions; const i=state.cbt.index; const q=qs[i]; if(!q) return;
  document.getElementById('qCounter').textContent='Q '+(i+1)+'/'+qs.length;
  document.getElementById('qText').innerHTML=q.q;
  const wrap=document.getElementById('optionsWrap'); wrap.innerHTML='';
  const letters=['A','B','C','D'];
  q.opts.forEach((opt,idx)=>{
    const btn=document.createElement('button'); btn.className='option'; btn.onclick=()=>selectOption(idx);
    const selected=state.cbt.answers[i]===idx; if(selected) btn.classList.add('selected');
    if(state.cbt.mode==='practice' && state.cbt.answers[i]!==undefined){ if(idx===q.ans) btn.classList.add('correct'); else if(selected) btn.classList.add('wrong'); }
    btn.innerHTML=`<span class="opt-letter">${letters[idx]}</span><span class="opt-text">${opt}</span>`; wrap.appendChild(btn);
  });
  const fb=document.getElementById('instantFeedback');
  if(state.cbt.mode==='practice' && state.cbt.answers[i]!==undefined){ const correct=state.cbt.answers[i]===q.ans; fb.style.display='block'; fb.style.background=correct?'var(--emerald-soft)':'var(--red-soft)'; fb.style.border='1px solid '+(correct?'#A7F3D0':'#FECACA'); fb.style.color=correct?'#065F46':'#991B1B'; fb.innerHTML=(correct?'<strong>Correct.</strong> ':'<strong>Not quite.</strong> ')+q.exp; } else { fb.style.display='none'; fb.innerHTML=''; }
  const flagged=!!state.cbt.flagged[i]; document.getElementById('flagBtn').classList.toggle('flagged', flagged); document.getElementById('flagLabel').textContent=flagged?'Flagged':'Flag';
  renderGrid();
}
function selectOption(idx){ if(state.cbt.submitted) return; const i=state.cbt.index; if(state.cbt.mode==='practice' && state.cbt.answers[i]!==undefined) return; state.cbt.answers[i]=idx; renderQuestion(); }
function renderGrid(){ const grid=document.getElementById('qGrid'); grid.innerHTML=''; state.cbt.questions.forEach((_,i)=>{ const b=document.createElement('button'); b.className='q-dot'; b.textContent=i+1; if(i===state.cbt.index) b.classList.add('current'); else if(state.cbt.flagged[i]) b.classList.add('flagged'); else if(state.cbt.answers[i]!==undefined) b.classList.add('answered'); b.onclick=()=>{state.cbt.index=i; renderQuestion();}; grid.appendChild(b); }); const p=document.getElementById('progressText'); if(p) p.textContent=Object.keys(state.cbt.answers).length+'/'+state.cbt.questions.length; }
function nextQuestion(){ if(state.cbt.index < state.cbt.questions.length-1){ state.cbt.index++; renderQuestion(); } }
function prevQuestion(){ if(state.cbt.index > 0){ state.cbt.index--; renderQuestion(); } }
function toggleFlag(){ const i=state.cbt.index; state.cbt.flagged[i]=!state.cbt.flagged[i]; renderQuestion(); }
function submitCbt(){
  clearInterval(state.cbt.timer); state.cbt.submitted=true;
  const qs=state.cbt.questions; let correct=0,wrong=0,skipped=0;
  qs.forEach((q,i)=>{ if(state.cbt.answers[i]===undefined) skipped++; else if(state.cbt.answers[i]===q.ans) correct++; else wrong++; });
  const pct=Math.round((correct/qs.length)*100);
  document.getElementById('cbtActive').style.display='none'; document.getElementById('cbtResults').style.display='block';
  document.querySelector('.score-ring').style.setProperty('--score', pct);
  document.querySelector('.score-ring .pct').textContent=pct+'%';
  const grade=pct>=70?'A':pct>=60?'B':pct>=50?'C':pct>=45?'D':'F';
  const msg=pct>=70?'Excellent work':pct>=60?'Good work':pct>=50?'Fair effort':'Keep practicing';
  document.querySelector('.grade-badge').textContent='Grade: '+grade+' • '+msg;
  const stats=document.querySelectorAll('.score-stat .v'); stats[0].textContent=correct; stats[1].textContent=wrong; stats[2].textContent=skipped;
  const review=document.querySelector('.review-list'); review.innerHTML='';
  qs.forEach((q,i)=>{ if(state.cbt.answers[i]!==q.ans){ const letters=['A','B','C','D']; const your=state.cbt.answers[i]; const div=document.createElement('div'); div.className='review-item'; div.innerHTML=`<div class="rq">Q${i+1}. ${q.q}</div><div class="ans wrong">Your answer: ${your===undefined?'Skipped':letters[your]+'. '+q.opts[your]}</div><div class="ans right">Correct answer: ${letters[q.ans]}. ${q.opts[q.ans]}</div><div class="exp"><strong style="color:var(--text);">Explanation:</strong> ${q.exp}</div>`; review.appendChild(div);} });
  if(!review.children.length) review.innerHTML='<div style="color:var(--text-muted);">Perfect score — no wrong answers to review.</div>';
  window.scrollTo({top:0,behavior:'smooth'});
}
function showCbtResultsDemo(){ document.getElementById('cbtLaunch').style.display='none'; document.getElementById('cbtActive').style.display='none'; document.getElementById('cbtResults').style.display='block'; window.scrollTo({top:0,behavior:'smooth'}); }
function resetCbt(){ clearInterval(state.cbt.timer); document.getElementById('cbtResults').style.display='none'; document.getElementById('cbtActive').style.display='none'; document.getElementById('cbtLaunch').style.display='grid'; }
function retakeWrong(){ resetCbt(); openCbtSetup(); toast('Set up a new session to retake questions.'); }

function calcCGPA(){
  const rows=document.querySelectorAll('#cgpaBody tr'); let totalUnits=0,totalPoints=0;
  rows.forEach(r=>{ const u=parseFloat(r.querySelector('.unit-sel').value)||0; const g=parseFloat(r.querySelector('.grade-sel').value)||0; totalUnits+=u; totalPoints+=u*g; const pt=r.querySelector('td:last-child'); if(pt) pt.textContent=(u*g); });
  const gpa=totalUnits?(totalPoints/totalUnits):0; document.getElementById('cgpaValue').textContent=gpa.toFixed(2);
  const note=document.getElementById('cgpaNote');
  if(gpa>=4.5) note.textContent='Excellent. You are in First Class range — keep it up.';
  else if(gpa>=3.5) note.textContent='Very good (Second Class Upper range). A small push can take you higher.';
  else if(gpa>=2.4) note.textContent='Good effort (Second Class Lower range). Focus on high-unit courses.';
  else note.textContent='You can improve. Prioritize your high-unit courses and practice consistently.';
  const target=4.5, assumedNext=18; const needed=((target*(totalUnits+assumedNext))-totalPoints)/assumedNext;
  document.getElementById('targetBox').innerHTML='<strong>Target CGPA Predictor:</strong> To reach a <span class="mono">'+target.toFixed(2)+'</span> CGPA next semester (assuming '+assumedNext+' units), you need an average of about <span class="mono">'+Math.max(0,Math.min(5,needed)).toFixed(2)+'</span> GPA.';
}
function addCgpaRow(){ const tr=document.createElement('tr'); tr.innerHTML=`<td><input class="input" placeholder="Course code" /></td><td><select class="input unit-sel" onchange="calcCGPA()"><option>1</option><option>2</option><option selected>3</option><option>4</option><option>5</option><option>6</option></select></td><td><select class="input grade-sel" onchange="calcCGPA()"><option value="5">A</option><option value="4" selected>B</option><option value="3">C</option><option value="2">D</option><option value="1">E</option><option value="0">F</option></select></td><td class="mono" style="padding-left:12px; color:var(--text-muted); font-size:14px;">12</td>`; document.getElementById('cgpaBody').appendChild(tr); calcCGPA(); }
function resetCgpa(){ document.getElementById('cgpaBody').innerHTML=`<tr><td><input class="input" value="MTH201" /></td><td><select class="input unit-sel" onchange="calcCGPA()"><option>1</option><option>2</option><option selected>3</option><option>4</option><option>5</option><option>6</option></select></td><td><select class="input grade-sel" onchange="calcCGPA()"><option value="5">A</option><option value="4" selected>B</option><option value="3">C</option><option value="2">D</option><option value="1">E</option><option value="0">F</option></select></td><td class="mono" style="padding-left:12px; color:var(--text-muted); font-size:14px;">12</td></tr><tr><td><input class="input" value="COS201" /></td><td><select class="input unit-sel" onchange="calcCGPA()"><option>1</option><option>2</option><option selected>3</option><option>4</option><option>5</option><option>6</option></select></td><td><select class="input grade-sel" onchange="calcCGPA()"><option value="5" selected>A</option><option value="4">B</option><option value="3">C</option><option value="2">D</option><option value="1">E</option><option value="0">F</option></select></td><td class="mono" style="padding-left:12px; color:var(--text-muted); font-size:14px;">15</td></tr>`; calcCGPA(); }
function fakeUpload(){ toast('Upload submitted for review (demo).'); }

renderHome(); renderHub(); renderCourses(); calcCGPA();
document.addEventListener('keydown', (e)=>{ if(e.key==='/' && !['INPUT','SELECT','TEXTAREA'].includes(document.activeElement.tagName)){ e.preventDefault(); const gs=document.getElementById('globalSearch'); if(gs) gs.focus(); } if(e.key==='Escape') closeCbtSetup(); });
