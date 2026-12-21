chunk = r"""
    /* TOOLS */
    .tools-grid { display:grid; grid-template-columns:1.2fr .8fr; gap:20px; align-items:start; }
    .tool-card { padding:24px; }
    .tool-card h3 { font-size:20px; font-weight:800; margin-bottom:6px; }
    .tool-card > p { font-size:14px; color:var(--text-muted); margin-bottom:20px; }
    .cgpa-table { width:100%; border-collapse:separate; border-spacing:0 10px; margin-bottom:10px; }
    .cgpa-table th { text-align:left; font-size:12px; font-weight:700; color:var(--text-soft); padding:0 8px; }
    .cgpa-table td { padding:0 4px; }
    .cgpa-table .input, .cgpa-table select.input { height:44px; }
    .cgpa-result { margin-top:18px; padding:20px; border-radius:14px; background:linear-gradient(135deg,#EEF2FF,#E0E7FF); border:1px solid #C7D2FE; display:flex; align-items:center; justify-content:space-between; gap:16px; flex-wrap:wrap; }
    html[data-theme="dark"] .cgpa-result { background:linear-gradient(135deg,#18244A,#1E2B5A); border-color:#34406A; }
    .cgpa-result .label { font-size:13px; color:var(--text-muted); font-weight:600; margin-bottom:4px; }
    .cgpa-result .value { font-size:32px; font-weight:800; font-family:var(--mono); color:var(--text); }
    .cgpa-result .note { font-size:13px; color:var(--text-muted); max-width:280px; line-height:1.7; }
    .target-box { margin-top:14px; padding:16px; border-radius:12px; background:var(--amber-soft); border:1px solid #FDE68A; font-size:14px; color:#92400E; line-height:1.7; }
    html[data-theme="dark"] .target-box { color:#FCD34D; border-color:#5C4513; }

    /* LIBRARY / OFFLINE */
    .library-list { display:flex; flex-direction:column; gap:12px; }
    .lib-item { padding:16px 18px; border:1px solid var(--border); border-radius:14px; background:var(--bg-elev); display:flex; align-items:center; gap:16px; }
    .lib-meta { flex:1; min-width:0; }
    .lib-title { font-size:15px; font-weight:700; margin-bottom:4px; }
    .lib-sub { font-size:12px; color:var(--text-soft); }
    .storage-bar { margin-top:18px; }
    .storage-head { display:flex; justify-content:space-between; font-size:13px; margin-bottom:8px; }
    .storage-head span:first-child { color:var(--text-muted); font-weight:600; }
    .storage-head span:last-child { color:var(--text); font-weight:700; font-family:var(--mono); }
    .storage-track { height:10px; background:#E2E8F0; border-radius:999px; overflow:hidden; }
    html[data-theme="dark"] .storage-track { background:#24324A; }
    .storage-fill { height:100%; width:24%; background:linear-gradient(90deg,#6366F1,#F59E0B); border-radius:999px; }
    .toggle-row { display:flex; align-items:center; justify-content:space-between; gap:16px; padding:14px 0; border-top:1px solid var(--border); margin-top:14px; }
    .toggle-row:first-of-type { border-top:none; margin-top:0; padding-top:0; }
    .toggle-row h4 { font-size:14px; font-weight:700; margin-bottom:2px; }
    .toggle-row p { font-size:12px; color:var(--text-soft); }
    .toggle { width:46px; height:26px; background:#CBD5E1; border-radius:999px; position:relative; cursor:pointer; transition:all var(--transition); flex-shrink:0; border:none; }
    .toggle::after { content:''; position:absolute; width:20px; height:20px; background:#fff; border-radius:50%; top:3px; left:3px; transition:all var(--transition); box-shadow:0 1px 2px rgba(0,0,0,.2); }
    .toggle.on { background:#4F46E5; }
    .toggle.on::after { left:23px; }

    /* ADMIN */
    .admin-grid { display:grid; grid-template-columns:1fr 1fr; gap:20px; align-items:start; }
    .upload-zone { border:2px dashed #C7D2FE; background:#F8FAFF; border-radius:18px; padding:36px 24px; text-align:center; margin-bottom:20px; transition:all var(--transition); }
    html[data-theme="dark"] .upload-zone { background:#151F35; border-color:#34406A; }
    .upload-zone:hover { border-color:#818CF8; background:#EEF2FF; }
    html[data-theme="dark"] .upload-zone:hover { background:#18244A; }
    .upload-zone .uz-icon { width:56px; height:56px; border-radius:16px; background:#EEF2FF; color:#4F46E5; display:flex; align-items:center; justify-content:center; margin:0 auto 14px; }
    html[data-theme="dark"] .upload-zone .uz-icon { background:#1E2642; color:#A5B4FC; }
    .upload-zone h4 { font-size:16px; font-weight:800; margin-bottom:6px; }
    .upload-zone p { font-size:13px; color:var(--text-muted); margin-bottom:16px; }
    .admin-form { display:grid; grid-template-columns:1fr 1fr; gap:14px; }
    .admin-form .full { grid-column:1 / -1; }
    .table-wrap { overflow-x:auto; }
    table.admin-table { width:100%; border-collapse:collapse; font-size:14px; }
    table.admin-table th { text-align:left; padding:12px 10px; font-size:12px; font-weight:700; color:var(--text-soft); text-transform:uppercase; letter-spacing:.04em; border-bottom:1px solid var(--border); }
    table.admin-table td { padding:14px 10px; border-bottom:1px solid var(--border); color:var(--text); vertical-align:middle; }
    table.admin-table tr:last-child td { border-bottom:none; }
    .status { display:inline-flex; align-items:center; gap:6px; padding:5px 10px; border-radius:999px; font-size:11px; font-weight:700; }
    .status.published { background:var(--emerald-soft); color:#065F46; }
    .status.pending { background:var(--amber-soft); color:#92400E; }
    html[data-theme="dark"] .status.published { color:#6EE7B7; }
    html[data-theme="dark"] .status.pending { color:#FCD34D; }

    /* FOOTER / MISC */
    .footer-note { margin-top:32px; padding:20px 0; border-top:1px solid var(--border); display:flex; justify-content:space-between; gap:16px; flex-wrap:wrap; font-size:13px; color:var(--text-soft); }
    .footer-note a { color:#4F46E5; font-weight:600; }
    html[data-theme="dark"] .footer-note a { color:#A5B4FC; }
    .kbd-hint { font-size:12px; color:var(--text-soft); }

    /* MOBILE BOTTOM NAV */
    .bottom-nav {
      display:none; position:fixed; bottom:0; left:0; right:0; background:rgba(255,255,255,.94);
      backdrop-filter:blur(10px); border-top:1px solid var(--border); padding:8px 10px calc(8px + env(safe-area-inset-bottom));
      z-index:50; justify-content:space-around; align-items:center;
    }
    html[data-theme="dark"] .bottom-nav { background:rgba(17,27,46,.94); }
    .bnav-item { display:flex; flex-direction:column; align-items:center; gap:4px; padding:8px 10px; border-radius:12px; color:var(--text-soft); font-size:10px; font-weight:700; min-width:64px; }
    .bnav-item svg { width:22px; height:22px; }
    .bnav-item.active { color:#4F46E5; background:#EEF2FF; }
    html[data-theme="dark"] .bnav-item.active { color:#A5B4FC; background:#1E2642; }

    /* RESPONSIVE */
    @media (max-width: 1180px) {
      .hero { grid-template-columns:1fr; }
      .hub-grid { grid-template-columns:1fr; }
      .course-grid { grid-template-columns:repeat(2,1fr); }
      .cbt-active { grid-template-columns:1fr; }
      .cbt-side { position:static; }
      .results-wrap { grid-template-columns:1fr; }
      .tools-grid { grid-template-columns:1fr; }
      .admin-grid { grid-template-columns:1fr; }
    }
    @media (max-width: 860px) {
      .app { grid-template-columns:1fr; }
      .sidebar { display:none; }
      .topbar { padding:0 18px; height:68px; }
      .topbar-search { display:none; }
      .mobile-brand { display:flex; }
      .content { padding:20px 18px calc(96px + env(safe-area-inset-bottom)); }
      .stats-grid { grid-template-columns:repeat(2,1fr); }
      .course-grid { grid-template-columns:1fr; }
      .bottom-nav { display:flex; }
      .hero-main { padding:28px 22px; }
      .form-grid { grid-template-columns:1fr; }
      .cbt-launch { grid-template-columns:1fr; }
      .mode-options { grid-template-columns:1fr; }
      .admin-form { grid-template-columns:1fr; }
      .q-text { font-size:18px; }
    }
    @media (max-width: 420px) {
      .stats-grid { grid-template-columns:1fr 1fr; gap:10px; }
      .stat-card { padding:14px; gap:10px; }
      .stat-icon { width:40px; height:40px; }
      .stat-value { font-size:20px; }
      .quick-tiles { grid-template-columns:1fr 1fr; gap:10px; }
      .quick-tile { padding:16px; min-height:110px; }
      .hero h1 { font-size:30px; }
      .btn.hide-mobile { display:none; }
    }
  </style>
</head>
"""
open('prototype/index.html','a',encoding='utf-8').write(chunk)
print('ok')
