rest = r"""
        <!-- ==================== OFFLINE LIBRARY ==================== -->
        <section class="screen" id="screen-library">
          <div class="section-head">
            <div>
              <div class="section-label"><span class="dot"></span> Offline library</div>
              <h2>Saved for offline reading</h2>
              <p>Access your downloaded notes and past questions even without internet.</p>
            </div>
            <button class="btn btn-outline" onclick="showScreen('courses',null)">Browse courses</button>
          </div>
          <div class="tools-grid">
            <div class="card tool-card">
              <h3>Downloaded files</h3>
              <p>These files are available on this device.</p>
              <div class="library-list" id="libraryList">
                <div class="lib-item">
                  <div class="res-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg></div>
                  <div class="lib-meta"><div class="lib-title">MTH101 — Set Theory & Functions</div><div class="lib-sub">PDF • 2.4 MB • Saved 2 days ago</div></div>
                  <button class="btn btn-ghost btn-sm" onclick="removeLibItem(this)">Remove</button>
                </div>
                <div class="lib-item">
                  <div class="res-icon green"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg></div>
                  <div class="lib-meta"><div class="lib-title">CHM101 — Atomic Structure (Handout)</div><div class="lib-sub">PDF • 1.8 MB • Saved 3 days ago</div></div>
                  <button class="btn btn-ghost btn-sm" onclick="removeLibItem(this)">Remove</button>
                </div>
                <div class="lib-item">
                  <div class="res-icon amber"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg></div>
                  <div class="lib-meta"><div class="lib-title">PHY101 — 2023/2024 Past Questions</div><div class="lib-sub">PDF • 1.2 MB • Saved 1 week ago</div></div>
                  <button class="btn btn-ghost btn-sm" onclick="removeLibItem(this)">Remove</button>
                </div>
              </div>
            </div>
            <div class="card tool-card">
              <h3>Storage & settings</h3>
              <p>Manage downloads and data usage.</p>
              <div class="storage-bar">
                <div class="storage-head"><span>Storage used</span><span>24 MB / 100 MB</span></div>
                <div class="storage-track"><div class="storage-fill"></div></div>
              </div>
              <div style="height:16px;"></div>
              <div class="toggle-row">
                <div><h4>Low-data mode</h4><p>Load lighter pages and avoid heavy previews.</p></div>
                <button class="toggle on" id="lowDataToggle" onclick="this.classList.toggle('on')"></button>
              </div>
              <div class="toggle-row">
                <div><h4>Auto-save opened notes</h4><p>Keep recently opened notes available offline.</p></div>
                <button class="toggle" id="autoSaveToggle" onclick="this.classList.toggle('on')"></button>
              </div>
              <div class="toggle-row">
                <div><h4>Dark mode</h4><p>Easier on the eyes for night reading.</p></div>
                <button class="toggle" id="darkToggle" onclick="toggleTheme();"></button>
              </div>
              <div style="margin-top:18px; padding:16px; border-radius:12px; background:var(--bg-subtle); border:1px solid var(--border); font-size:13px; color:var(--text-muted); line-height:1.7;">
                <strong style="color:var(--text);">PWA ready:</strong> When installed, FutKit can open your saved library and recent course pages even on poor network.
              </div>
            </div>
          </div>
        </section>

        <!-- ==================== ADMIN PORTAL ==================== -->
        <section class="screen" id="screen-admin">
          <div class="section-head">
            <div>
              <div class="section-label"><span class="dot"></span> Course Rep / Admin</div>
              <h2>Upload Portal</h2>
              <p>Upload verified materials, tag them correctly, and manage the CBT question bank.</p>
            </div>
            <span class="badge badge-green">Verified Rep</span>
          </div>
          <div class="admin-grid">
            <div class="card tool-card">
              <h3>Upload material</h3>
              <p>Add lecture notes or past questions for your department.</p>
              <div class="upload-zone">
                <div class="uz-icon"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5"/><path d="M12 3v12"/></svg></div>
                <h4>Drag & drop PDFs here</h4>
                <p>PDF, DOCX, or images. Max 20MB per file.</p>
                <button class="btn btn-outline btn-sm">Choose file</button>
              </div>
              <div class="admin-form">
                <div class="field"><label class="field-label">Course code</label><input class="input" placeholder="e.g. MTH101" /></div>
                <div class="field"><label class="field-label">Course title</label><input class="input" placeholder="e.g. Elementary Mathematics I" /></div>
                <div class="field"><label class="field-label">School</label><select class="input"><option>SICT</option><option>SEET</option><option>SPS</option><option>SLS</option></select></div>
                <div class="field"><label class="field-label">Department</label><select class="input"><option>Computer Science</option><option>Cyber Security</option><option>All departments</option></select></div>
                <div class="field"><label class="field-label">Level</label><select class="input"><option>100L</option><option>200L</option><option>300L</option><option>400L</option><option>500L</option></select></div>
                <div class="field"><label class="field-label">Semester</label><select class="input"><option>1st Semester</option><option>2nd Semester</option></select></div>
                <div class="field"><label class="field-label">Session / Year</label><input class="input" placeholder="e.g. 2023/2024" /></div>
                <div class="field"><label class="field-label">Material type</label><select class="input"><option>Lecture note</option><option>Past question</option><option>Handout</option><option>Revision sheet</option></select></div>
                <div class="field full" style="margin-top:6px;"><button class="btn btn-primary" onclick="fakeUpload()">Submit for review</button> <span class="muted" style="font-size:13px; margin-left:10px;">Uploads are reviewed before publishing.</span></div>
              </div>
            </div>
            <div class="card tool-card">
              <h3>Recent uploads</h3>
              <p>Track what you've submitted and its status.</p>
              <div class="table-wrap">
                <table class="admin-table">
                  <thead><tr><th>File</th><th>Course</th><th>Type</th><th>Status</th></tr></thead>
                  <tbody id="uploadsTable">
                    <tr><td><strong>Linear Algebra Note.pdf</strong><div style="font-size:12px;color:var(--text-soft);">2.4 MB</div></td><td class="mono">MTH201</td><td>Note</td><td><span class="status published">Published</span></td></tr>
                    <tr><td><strong>COS201 PQ 2023.pdf</strong><div style="font-size:12px;color:var(--text-soft);">1.1 MB</div></td><td class="mono">COS201</td><td>Past Q</td><td><span class="status published">Published</span></td></tr>
                    <tr><td><strong>STA201 Handout.pdf</strong><div style="font-size:12px;color:var(--text-soft);">860 KB</div></td><td class="mono">STA201</td><td>Handout</td><td><span class="status pending">Pending</span></td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        <div class="footer-note">
          <div><strong style="color:var(--text);">FutKit</strong> — FUTMINNA Academic Hub. <span class="muted">Designed to be fast, clear, and student-first.</span></div>
          <div class="kbd-hint">Prototype: click nav items to explore screens • <a href="javascript:void(0)" onclick="toggleTheme()">Toggle dark mode</a></div>
        </div>
      </main>
    </div>
  </div>

  <!-- MOBILE BOTTOM NAV -->
  <nav class="bottom-nav">
    <button class="bnav-item active" data-screen="home" onclick="showScreen('home',this)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg><span>Home</span></button>
    <button class="bnav-item" data-screen="courses" onclick="showScreen('courses',this)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg><span>Courses</span></button>
    <button class="bnav-item" data-screen="cbt" onclick="showScreen('cbt',this)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-5"/></svg><span>CBT</span></button>
    <button class="bnav-item" data-screen="tools" onclick="showScreen('tools',this)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg><span>Tools</span></button>
    <button class="bnav-item" data-screen="library" onclick="showScreen('library',this)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v12"/><path d="m8 11 4 4 4-4"/><path d="M4 17v2h16v-2"/></svg><span>Library</span></button>
  </nav>

  <!-- CBT SETUP MODAL -->
  <div class="modal-overlay" id="cbtModal">
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="cbtModalTitle">
      <div class="modal-head">
        <div>
          <h2 id="cbtModalTitle">Start CBT Practice</h2>
          <p id="cbtModalSub">MTH101 — Elementary Mathematics I</p>
        </div>
        <button class="btn-icon" onclick="closeCbtSetup()" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
      </div>
      <div class="field-label">Mode</div>
      <div class="mode-options">
        <button class="mode-option selected" id="modePractice" onclick="setMode('practice')">
          <div class="mo-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg></div>
          <h4>Practice mode</h4>
          <p>See the correct answer and explanation immediately.</p>
        </button>
        <button class="mode-option" id="modeExam" onclick="setMode('exam')">
          <div class="mo-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg></div>
          <h4>Exam mode</h4>
          <p>Strict timer, no hints until you submit.</p>
        </button>
      </div>
      <div class="field-label">Number of questions</div>
      <div class="count-pills">
        <button class="count-pill" onclick="setCount(this,10)">10</button>
        <button class="count-pill active" onclick="setCount(this,20)">20</button>
        <button class="count-pill" onclick="setCount(this,40)">40</button>
        <button class="count-pill" onclick="setCount(this,60)">All</button>
      </div>
      <div class="modal-foot">
        <button class="btn btn-ghost" onclick="closeCbtSetup()">Cancel</button>
        <button class="btn btn-primary" onclick="startCbt()">Start CBT</button>
      </div>
    </div>
  </div>

  <div id="toast" style="position:fixed; bottom:90px; left:50%; transform:translateX(-50%) translateY(20px); background:#1E1B4B; color:#fff; padding:12px 18px; border-radius:12px; font-size:14px; font-weight:600; box-shadow:0 10px 24px rgba(0,0,0,.2); opacity:0; pointer-events:none; transition:all .2s ease; z-index:200; max-width:min(560px, calc(100vw - 40px)); text-align:center;"></div>
"""
open('prototype/index.html','a',encoding='utf-8').write(rest)
print('ok')
