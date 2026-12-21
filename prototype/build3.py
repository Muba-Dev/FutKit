html = r"""
        <!-- ==================== TOOLS ==================== (already added? no, tools was added) -->
"""
# We'll just append the JS directly.
js = r"""
  <script>
    // ---------------- DATA ----------------
    const COURSES = [
      {code:'MTH101', title:'Elementary Mathematics I', units:3, level:'100L', sem:'1st', school:'SPS', notes:12, pq:8, cbt:true, color:'navy'},
      {code:'CHM101', title:'General Chemistry I', units:3, level:'100L', sem:'1st', school:'SPS', notes:10, pq:6, cbt:true, color:'green'},
      {code:'PHY101', title:'General Physics I', units:3, level:'100L', sem:'1st', school:'SPS', notes:9, pq:7, cbt:true, color:'amber'},
      {code:'COS101', title:'Introduction to Computing', units:2, level:'100L', sem:'1st', school:'SICT', notes:8, pq:5, cbt:true, color:'navy'},
      {code:'GST110', title:'Use of English & Communication', units:2, level:'100L', sem:'1st', school:'SLS', notes:6, pq:4, cbt:false, color:'purple'},
      {code:'BIO101', title:'General Biology I', units:3, level:'100L', sem:'1st', school:'SLS', notes:11, pq:6, cbt:true, color:'green'},
      {code:'MTH201', title:'Mathematical Methods I', units:3, level:'200L', sem:'1st', school:'SPS', notes:14, pq:9, cbt:true, color:'navy'},
      {code:'COS201', title:'Computer Programming II', units:3, level:'200L', sem:'1st', school:'SICT', notes:10, pq:5, cbt:true, color:'navy'},
      {code:'STA201', title:'Probability & Statistics II', units:2, level:'200L', sem:'1st', school:'SPS', notes:7, pq:6, cbt:true, color:'amber'},
      {code:'CSC203', title:'Data Structures & Algorithms', units:3, level:'200L', sem:'2nd', school:'SICT', notes:13, pq:7, cbt:true, color:'navy'},
      {code:'CPT211', title:'Object-Oriented Programming', units:3, level:'200L', sem:'1st', school:'SICT', notes:9, pq:4, cbt:true, color:'green'},
      {code:'MTH301', title:'Complex Analysis I', units:3, level:'300L', sem:'1st', school:'SPS', notes:8, pq:5, cbt:false, color:'purple'},
    ];

    const CBT_QUESTIONS = [
      {q:'If <span class="math">log₂(x) = 3</span>, find <span class="math">x</span>.', opts:['6','8','9','16'], ans:1, exp:'log₂(x)=3 means 2³ = x, so x = 8.'},
      {q:'Simplify: <span class="math">(2x + 3) + (4x - 5)</span>.', opts:['6x - 2','6x + 2','2x - 2','6x - 8'], ans:0, exp:'Combine like terms: 2x+4x=6x and 3+(-5)=-2, so 6x - 2.'},
      {q:'The value of <span class="math">sin(30°)</span> is:', opts:['1/2','√3/2','1','0'], ans:0, exp:'sin(30°) = 1/2.'},
      {q:'If <span class="math">A = {1,2,3}</span> and <span class="math">B = {2,3,4}</span>, find <span class="math">A ∩ B</span>.', opts:['{1,2,3,4}','{2,3}','{1,4}','{ }'], ans:1, exp:'Intersection contains elements common to both sets: {2,3}.'},
      {q:'Solve for <span class="math">x</span>: <span class="math">2x - 4 = 10</span>.', opts:['3','5','7','14'], ans:2, exp:'2x = 14, therefore x = 7.'}
    ];

    // ---------------- STATE ----------------
    let state = {
      level: '200L', sem: '1st', dept: 'Computer Science', school: 'SICT',
      dirLevel: 'all',
      cbt: { mode:'practice', count:20, index:0, answers:{}, flagged:{}, started:false, submitted:false, timeLeft:20*60, timer:null }
    };

    // ---------------- NAV / SCREENS ----------------
    function showScreen(name, btn) {
      document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
      const el = document.getElementById('screen-' + name);
      if (el) el.classList.add('active');
      // update navs
      document.querySelectorAll('.nav-item[data-screen]').forEach(n => n.classList.toggle('active', n.dataset.screen === name));
      document.querySelectorAll('.bnav-item[data-screen]').forEach(n => n.classList.toggle('active', n.dataset.screen === name));
      // if a non-nav button triggered, sync nav
      if (btn && btn.dataset && btn.dataset.screen) {
        document.querySelectorAll('.nav-item[data-screen]').forEach(n => n.classList.toggle('active', n.dataset.screen === btn.dataset.screen));
        document.querySelectorAll('.bnav-item[data-screen]').forEach(n => n.classList.toggle('active', n.dataset.screen === btn.dataset.screen));
      } else {
        // best-effort sync
        document.querySelectorAll('.nav-item[data-screen]').forEach(n => n.classList.toggle('active', n.dataset.screen === name));
        document.querySelectorAll('.bnav-item[data-screen]').forEach(n => n.classList.toggle('active', n.dataset.screen === name));
      }
      if (name === 'courses') renderCourses();
      if (name === 'hub') renderHub();
      if (name === 'home') renderHome();
      window.scrollTo({top:0, behavior:'smooth'});
    }

    // ---------------- THEME ----------------
    function toggleTheme() {
      const html = document.documentElement;
      const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      html.setAttribute('data-theme', next);
      localStorage.setItem('fk-theme', next);
      syncThemeIcon();
      syncDarkToggle();
    }
    function syncThemeIcon() {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      const icon = document.getElementById('themeIcon');
      if (icon) icon.innerHTML = isDark
        ? '<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>'
        : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
    }
    function syncDarkToggle() {
      const t = document.getElementById('darkToggle');
      if (t) t.classList.toggle('on', document.documentElement.getAttribute('data-theme') === 'dark');
    }
    (function initTheme(){
      const saved = localStorage.getItem('fk-theme');
      if (saved) document.documentElement.setAttribute('data-theme', saved);
      syncThemeIcon();
      setTimeout(syncDarkToggle, 0);
    })();

    // ---------------- PERSONALIZATION ----------------
    function pickLevel(btn) {
      document.querySelectorAll('.level-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.level = btn.dataset.level;
    }
    function pickSem(btn) {
      document.querySelectorAll('.sem-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.sem = btn.dataset.sem;
    }
    function personalize() {
      state.school = document.getElementById('pSchool').value;
      state.dept = document.getElementById('pDept').value;
      localStorage.setItem('fk-profile', JSON.stringify({level:state.level, sem:state.sem, dept:state.dept, school:state.school}));
      applyProfile();
      showScreen('hub', null);
    }
    function applyProfile() {
      const ctxDept = document.getElementById('ctxDept');
      const ctxLevel = document.getElementById('ctxLevel');
      const ctxSem = document.getElementById('ctxSem');
      const line = document.getElementById('hubContextLine');
      if (ctxDept) ctxDept.textContent = state.dept;
      if (ctxLevel) ctxLevel.textContent = state.level;
      if (ctxSem) ctxSem.textContent = state.sem + ' Semester';
      if (line) line.textContent = state.level + ' • ' + state.dept + ' • ' + state.sem + ' Semester';
      // also sync personalize card
      document.querySelectorAll('.level-pill').forEach(b => b.classList.toggle('active', b.dataset.level === state.level));
      document.querySelectorAll('.sem-btn').forEach(b => b.classList.toggle('active', b.dataset.sem === state.sem));
      const pSchool = document.getElementById('pSchool'); if (pSchool) pSchool.value = state.school;
      const pDept = document.getElementById('pDept'); if (pDept) { /* keep if exists */ }
    }
    (function loadProfile(){
      try {
        const p = JSON.parse(localStorage.getItem('fk-profile'));
        if (p) { Object.assign(state, p); }
      } catch(e) {}
      applyProfile();
    })();
"""
open('prototype/index.html','a',encoding='utf-8').write(js)
print('ok')
