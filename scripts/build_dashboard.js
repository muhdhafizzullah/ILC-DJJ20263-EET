const fs = require('fs');
const path = require('path');
const { getHead, getHeader, getFooter, getCommonScripts } = require('./build_helpers');

const codeGsContent = fs.readFileSync(path.join(__dirname, '..', 'google-sheets', 'Code.gs'), 'utf8');

const extraCss = `
  .dash-wrap { max-width: 1260px; width: 100%; margin: 1.5rem auto; padding: 0 1.25rem; flex: 1; }
  .dash-card {
    background: #FFFFFF; border: 1px solid #C9D3E0; border-radius: 12px;
    padding: 1.35rem 1.5rem; margin-bottom: 1.5rem; box-shadow: var(--shadow-sm);
    scroll-margin-top: 84px;
  }
  .dash-card h2 { color: #0B2A4A; font-size: 1.2rem; margin-bottom: 0.75rem; border-bottom: 2px solid #E0A526; padding-bottom: 0.35rem; }
  .kpi-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 1rem; margin-bottom: 1rem; }
  .kpi-box {
    background: linear-gradient(135deg, #0B2A4A, #1F5FA8); color: #FFFFFF;
    border-radius: 10px; padding: 1rem 1.2rem; border-bottom: 4px solid #E0A526;
  }
  .kpi-val { font-size: 1.75rem; font-weight: 800; color: #FFE6A8; }
  .kpi-lbl { font-size: 0.82rem; color: #DCE9F7; }
  .quick-menu-bar {
    display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center;
    background: #F1F5F9; border: 1px solid #CBD5E1; border-radius: 10px;
    padding: 0.65rem 0.9rem; margin-bottom: 1.5rem;
  }
  .quick-menu-lbl { font-size: 0.78rem; font-weight: 800; color: #0B2A4A; text-transform: uppercase; letter-spacing: 0.04em; margin-right: 0.25rem; }
  .quick-menu-link {
    display: inline-flex; align-items: center; gap: 0.3rem;
    background: #FFFFFF; color: #0B2A4A; border: 1px solid #CBD5E1;
    border-radius: 999px; padding: 0.34rem 0.78rem; font-size: 0.81rem;
    font-weight: 700; text-decoration: none; transition: all 0.15s ease;
  }
  .quick-menu-link:hover { background: #0B2A4A; color: #FFFFFF; border-color: #0B2A4A; }
  .mode-indicator {
    display: inline-flex; align-items: center; gap: 0.35rem;
    padding: 0.25rem 0.72rem; border-radius: 999px; font-size: 0.76rem; font-weight: 800;
    background: #E0F2FE; color: #0369A1; border: 1px solid #BAE6FD;
  }
  .mode-indicator.editing {
    background: #FEF3C7; color: #92400E; border-color: #FCD34D;
  }
  .cls-picker-box {
    background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 9px;
    padding: 0.75rem 0.9rem; margin-bottom: 0.85rem;
  }
  .cls-chip-list {
    display: flex; flex-wrap: wrap; gap: 0.45rem; align-items: center; margin-top: 0.45rem;
  }
  .cls-chip {
    display: inline-flex; align-items: center; gap: 0.32rem;
    background: #FFFFFF; border: 1px solid #CBD5E1; border-radius: 999px;
    padding: 0.25rem 0.65rem; font-size: 0.8rem; font-weight: 700; color: #0B2A4A; cursor: pointer;
  }
  .cls-chip.all-chip { background: #EDE9FE; border-color: #C4B5FD; color: #5B21B6; }
  .quick-assign-bar {
    display: flex; flex-wrap: wrap; gap: 0.6rem; align-items: flex-end;
    background: #F5F3FF; border: 1px solid #DDD6FE; border-radius: 10px;
    padding: 0.85rem 1rem; margin-top: 1rem;
  }
  .quick-assign-bar .qa-field { display: flex; flex-direction: column; gap: 0.25rem; min-width: 190px; flex: 1; }
  .quick-assign-bar label { font-size: 0.78rem; font-weight: 800; color: #4C1D95; }
  .quick-assign-bar select, .quick-assign-bar input {
    padding: 0.48rem 0.65rem; border: 1.5px solid #C4B5FD; border-radius: 7px; font-size: 0.86rem; background: #FFFFFF;
  }
  .url-row { display: flex; gap: 0.65rem; flex-wrap: wrap; align-items: center; }
  .url-input { flex: 1; min-width: 260px; padding: 0.65rem 0.85rem; border: 1.5px solid #C9D3E0; border-radius: 8px; font-size: 0.92rem; }
  .action-btn-group { display: flex; gap: 0.35rem; flex-wrap: wrap; align-items: center; }
  .btn-mini { padding: 4px 8px !important; font-size: 0.76rem !important; border-radius: 6px !important; white-space: nowrap; }
  .eet-modal-backdrop {
    position: fixed; inset: 0; background: rgba(11, 42, 74, 0.58);
    display: none; align-items: center; justify-content: center; z-index: 2000; padding: 1rem;
  }
  .eet-modal-backdrop.open { display: flex; }
  .eet-modal {
    background: #FFFFFF; border-radius: 14px; max-width: 540px; width: 100%;
    padding: 1.4rem 1.5rem; box-shadow: 0 20px 45px rgba(11,42,74,0.32);
    border-top: 5px solid #0B2A4A; max-height: 92vh; overflow-y: auto;
  }
  .eet-modal h3 { color: #0B2A4A; margin: 0 0 0.85rem; font-size: 1.15rem; }
  .modal-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
  .modal-field { display: flex; flex-direction: column; gap: 0.28rem; margin-bottom: 0.75rem; }
  .modal-field label { font-size: 0.82rem; font-weight: 700; color: #0B2A4A; }
  .modal-field input, .modal-field select {
    padding: 0.55rem 0.7rem; border: 1.5px solid #C9D3E0; border-radius: 8px; font-size: 0.9rem;
  }
  .modal-field input:focus, .modal-field select:focus { outline: none; border-color: #1F5FA8; }
  .modal-actions { display: flex; justify-content: flex-end; gap: 0.6rem; margin-top: 1rem; flex-wrap: wrap; }
  /* Clean Table Pagination & Row Limit Bar */
  .dash-pager {
    display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap;
    gap: 0.65rem; margin-top: 0.75rem; padding-top: 0.65rem; border-top: 1px solid #E2E8F0;
    font-size: 0.82rem; color: #475569;
  }
  .pager-left { display: flex; align-items: center; gap: 0.55rem; flex-wrap: wrap; }
  .pager-limit {
    padding: 0.3rem 0.55rem; border: 1px solid #CBD5E1; border-radius: 6px;
    font-size: 0.82rem; font-weight: 700; color: #0B2A4A; background: #FFFFFF; cursor: pointer;
  }
  .pager-nav { display: inline-flex; align-items: center; gap: 0.28rem; flex-wrap: wrap; }
  .pager-btn {
    min-width: 31px; height: 30px; padding: 0 8px; border: 1px solid #CBD5E1;
    background: #FFFFFF; color: #0B2A4A; border-radius: 6px; font-size: 0.8rem;
    font-weight: 700; cursor: pointer; transition: all 0.12s ease;
  }
  .pager-btn:hover:not(:disabled):not(.active) { background: #EFF6FF; border-color: #1F5FA8; }
  .pager-btn.active { background: #0B2A4A; color: #FFE6A8; border-color: #0B2A4A; }
  .pager-btn:disabled { opacity: 0.45; cursor: not-allowed; }
  .pager-ellipsis { padding: 0 4px; color: #64748B; font-weight: 700; }
  @media (max-width: 560px) { .modal-grid { grid-template-columns: 1fr; } }
`;

const html = `${getHead('Admin Dashboard (Admin Only)', extraCss)}
<body>
  ${getHeader('')}

  <main id="main-content" class="dash-wrap">
    <div class="topic-header">
      <span class="topic-badge" id="dash-role-pill">🛡️ ADMIN ACCESS ONLY &bull; DJJ20263</span>
      <h1 class="topic-title">📊 Admin Dashboard &amp; User Management</h1>
      <p class="topic-meta">Restricted to Course Administrators. Manage academic sessions, dynamic class access codes, add/edit/remove users, assign user roles, and monitor quiz &amp; topic progress directly from Google Sheets.</p>
    </div>

    <!-- 4 Top KPI Cards -->
    <div class="kpi-row">
      <div class="kpi-box"><div class="kpi-val" id="kpi-students">0</div><div class="kpi-lbl">Registered Students</div></div>
      <div class="kpi-box"><div class="kpi-val" id="kpi-records">0</div><div class="kpi-lbl">Quiz &amp; Practice Records</div></div>
      <div class="kpi-box"><div class="kpi-val" id="kpi-classes">0</div><div class="kpi-lbl">Active Classes</div><div id="kpi-classes-list" style="font-size:0.74rem; color:#FDE68A; margin-top:4px; line-height:1.3;"></div></div>
      <div class="kpi-box"><div class="kpi-val" id="kpi-active-codes">0</div><div class="kpi-lbl">Active Access Codes</div></div>
    </div>

    <!-- Quick Dashboard Jump Menu -->
    <nav class="quick-menu-bar" aria-label="Quick Dashboard Menu">
      <span class="quick-menu-lbl">⚡ Quick Menu:</span>
      <a href="#sec-topic-lock" class="quick-menu-link">🔓 Topic Locks</a>
      <a href="#sec-sessions" class="quick-menu-link">📅 Student Sessions</a>
      <a href="#sec-codes" class="quick-menu-link">🔑 Access Codes</a>
      <a href="#sec-students" class="quick-menu-link">🎓 Students</a>
      <a href="#sec-staff" class="quick-menu-link">🛡️ Staff &amp; Admin</a>
      <a href="#sec-records" class="quick-menu-link">📈 Progress Records</a>
      <a href="#sec-chatbot" class="quick-menu-link">🤖 Chatbot Logs</a>
      <a href="#sec-login-logs" class="quick-menu-link">🔐 Login Logs</a>
      <a href="#sec-setup" class="quick-menu-link">⚙️ Setup Guide</a>
      <button type="button" id="btn-top-pdf-report" class="sim-btn btn-mini" style="background:#DC2626; color:#FFFFFF; font-weight:800; margin-left:auto;">📄 Student Progress Report (PDF)</button>
    </nav>

    <!-- Section 1: Google Sheets Endpoint Configuration -->
    <section class="dash-card" id="sec-connection">
      <h2>1. Google Sheets Connection (Apps Script Web App URL)</h2>
      <p style="font-size:0.9rem; color:#4A5B70; margin-bottom:0.75rem;">
        Paste your Google Apps Script <strong>Web App URL</strong> (<code>/exec</code>) below, then click <strong>Save &amp; Load Data</strong>. Share the <strong>Copy Student Registration Link</strong> with your class. Students always connect to the official URL in <code>assets/js/auth-config.js</code>; a different URL saved here is used only in this browser.
      </p>
      <div class="url-row">
        <input type="url" id="gs-url-input" class="url-input" placeholder="https://script.google.com/macros/s/AKfycb.../exec">
        <button type="button" class="sim-btn" id="btn-save-gs" style="background:#16A34A; color:#FFF;">💾 Save &amp; Load Data</button>
        <button type="button" class="sim-btn" id="btn-reload-all" style="background:#0B2A4A; color:#FFF;">🔄 Reload All Data</button>
        <button type="button" class="sim-btn" id="btn-copy-invite" style="background:#1F5FA8; color:#FFF;">🔗 Copy Student Registration Link</button>
      </div>
      <div id="gs-status" style="margin-top:0.65rem; font-size:0.88rem; font-weight:700;"></div>
    </section>

    <!-- Section 1A: Admin-only Idle Auto-Logout Period -->
    <section class="dash-card" id="idle-logout-card" style="border-left:5px solid #0B2A4A; display:none;">
      <h2>⏱️ Auto-Logout After Inactivity (Admin Only)</h2>
      <p style="font-size:0.9rem; color:#4A5B70; margin-bottom:0.85rem;">
        Students, staff and admins are logged out automatically after this many minutes with no mouse, keyboard, scroll or touch activity (default <strong>30 minutes</strong>, allowed 5 to 1440). Browsers pick up a new value within about 10 minutes.
      </p>
      <div class="sim-controls" style="margin-bottom:0.85rem;">
        <div class="sim-field"><label for="idle-min">Idle Period (minutes)</label><input type="number" id="idle-min" min="5" max="1440" step="1" value="30" style="font-weight:700;"></div>
      </div>
      <button type="button" class="sim-btn" id="btn-save-idle" style="margin-bottom:0.75rem;">💾 Save Auto-Logout Period</button>
      <div id="idle-msg" style="font-size:0.86rem; font-weight:700;"></div>
    </section>

    <!-- Section 1A-1: Admin-only Topic Lock / Unlock Control -->
    <section class="dash-card" id="sec-topic-lock" style="border-left:5px solid #0E7490; display:none;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.6rem; margin-bottom:0.65rem; border-bottom:2px solid #E0A526; padding-bottom:0.45rem;">
        <h2 style="margin:0; border:none; padding:0;">🔓 Topic Lock &amp; Sequential Access Control (Admin Only)</h2>
        <span id="tl-mode-badge" class="mode-indicator">MODE: SEQUENTIAL LOCK</span>
      </div>
      <p style="font-size:0.9rem; color:#4A5B70; margin-bottom:0.85rem;">
        Control whether students must unlock Topics 2.0&ndash;5.0 sequentially (by completing sections &amp; End-of-Topic Diagnostics) or access topics freely. You can also <strong>Force Unlock</strong> or <strong>Force Lock</strong> individual topics. Staff &amp; Admin always have full access. Student browsers pick up changes within ~2 minutes (or immediately on refresh).
      </p>
      <div style="margin-bottom:0.75rem; max-width:520px;">
        <div class="sim-field" style="margin:0;">
          <label for="tl-master-mode">Master Topic Access Mode</label>
          <select id="tl-master-mode" style="font-weight:700; width:100%;">
            <option value="sequential">🔒 Sequential Lock (Complete Topic N before Topic N+1)</option>
            <option value="open">🔓 Open Access (Unlock All Topics 1.0 – 5.0)</option>
          </select>
        </div>
      </div>
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:0.75rem; align-items:end; margin-bottom:0.9rem;">
        <div class="sim-field" style="margin:0;">
          <label for="tl-t2">Topic 2.0 - Electromagnetism</label>
          <select id="tl-t2" style="width:100%;">
            <option value="auto">Follow Master (Auto)</option>
            <option value="unlocked">🔓 Force Unlock</option>
            <option value="locked">⛔ Force Lock</option>
          </select>
        </div>
        <div class="sim-field" style="margin:0;">
          <label for="tl-t3">Topic 3.0 - Machines &amp; Drives</label>
          <select id="tl-t3" style="width:100%;">
            <option value="auto">Follow Master (Auto)</option>
            <option value="unlocked">🔓 Force Unlock</option>
            <option value="locked">⛔ Force Lock</option>
          </select>
        </div>
        <div class="sim-field" style="margin:0;">
          <label for="tl-t4">Topic 4.0 - Automation &amp; Logic</label>
          <select id="tl-t4" style="width:100%;">
            <option value="auto">Follow Master (Auto)</option>
            <option value="unlocked">🔓 Force Unlock</option>
            <option value="locked">⛔ Force Lock</option>
          </select>
        </div>
        <div class="sim-field" style="margin:0;">
          <label for="tl-t5">Topic 5.0 - Practical &amp; Safety</label>
          <select id="tl-t5" style="width:100%;">
            <option value="auto">Follow Master (Auto)</option>
            <option value="unlocked">🔓 Force Unlock</option>
            <option value="locked">⛔ Force Lock</option>
          </select>
        </div>
      </div>
      <div style="display:flex; flex-wrap:wrap; gap:0.55rem; margin-bottom:0.65rem;">
        <button type="button" class="sim-btn" id="btn-save-topic-locks" style="background:#0B2A4A; color:#FFE6A8; font-weight:800;">💾 Save Topic Lock Settings</button>
        <button type="button" class="sim-btn" id="btn-tl-unlock-all" style="background:#166534; color:#FFFFFF; font-weight:700;">🔓 Preset: Unlock All Topics (1–5)</button>
        <button type="button" class="sim-btn" id="btn-tl-seq-reset" style="background:#B45309; color:#FFFFFF; font-weight:700;">🔒 Preset: Sequential Lock (Default)</button>
      </div>
      <div id="tl-msg" style="font-size:0.86rem; font-weight:700;"></div>
    </section>

    <!-- Section 1A-2: Academic Session & Semester Batch Expiry Manager -->
    <section class="dash-card" id="sec-sessions" style="border-left:5px solid #7C3AED;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.6rem; margin-bottom:0.75rem; border-bottom:2px solid #E0A526; padding-bottom:0.45rem;">
        <h2 style="margin:0; border:none; padding:0;">📅 Student Academic Session Manager (Tab: Academic_Sessions)</h2>
        <div style="display:flex; align-items:center; gap:0.5rem; flex-wrap:wrap;">
          <span id="sess-mode-pill" class="mode-indicator">MODE: ADD NEW SESSION</span>
          <button type="button" class="sim-btn btn-mini admin-only-el" id="btn-new-session" style="background:#7C3AED; color:#FFFFFF; display:none;">➕ Add New Session</button>
        </div>
      </div>
      <p style="font-size:0.9rem; color:#4A5B70; margin-bottom:0.85rem;">
        Create, edit, or remove academic sessions with exact <strong>YYYY-MM-DD Start Date &amp; End Date</strong> and target class assignments. Once a session ends or is set to <strong>Closed</strong>, students in that cohort can no longer log in. Staff &amp; Admin are never affected.
      </p>

      <div id="sess-admin-form-wrap" class="admin-only-block" style="display:none;">
        <input type="hidden" id="sess-orig-code" value="">
        <div class="sim-controls" style="margin-bottom:0.75rem;">
          <div class="sim-field">
            <label for="sess-code">Session Code</label>
            <input type="text" id="sess-code" placeholder="e.g., SESI-2-2026-2027" style="text-transform:uppercase; font-weight:700;">
          </div>
          <div class="sim-field">
            <label for="sess-label">Session Description / Label</label>
            <input type="text" id="sess-label" placeholder="e.g., Session II 2026/2027 (14 Lecture Weeks)">
          </div>
          <div class="sim-field">
            <label for="sess-start">Semester Start Date</label>
            <input type="date" id="sess-start">
          </div>
          <div class="sim-field">
            <label for="sess-end">Semester End Date</label>
            <input type="date" id="sess-end">
          </div>
          <div class="sim-field">
            <label for="sess-status">Session Status</label>
            <select id="sess-status">
              <option value="active">Active (Students Allowed)</option>
              <option value="closed">Closed (Block Cohort Login)</option>
            </select>
          </div>
        </div>

        <!-- Dynamic Target Class Picker -->
        <div class="cls-picker-box">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
            <span style="font-size:0.82rem; font-weight:800; color:#0B2A4A;">🎯 Target Class(es) for This Session:</span>
            <span style="font-size:0.77rem; color:#475569;">Select ALL CLASSES, tick active classes, or type new class code(s)</span>
          </div>
          <div class="cls-chip-list">
            <label class="cls-chip all-chip">
              <input type="checkbox" id="sess-cls-all" checked>
              <span>ALL CLASSES</span>
            </label>
            <span id="sess-cls-checkboxes" style="display:inline-flex; flex-wrap:wrap; gap:0.45rem;"></span>
            <input type="text" id="sess-cls-manual" placeholder="Type new class code(s), e.g. DKM2A, DTP2C" style="padding:0.28rem 0.65rem; border:1px solid #CBD5E1; border-radius:999px; font-size:0.8rem; min-width:235px; text-transform:uppercase;">
          </div>
        </div>

        <div style="display:flex; gap:0.6rem; flex-wrap:wrap; margin-bottom:0.75rem;">
          <button type="button" class="sim-btn" id="btn-save-session" style="background:#7C3AED; color:#FFFFFF;">💾 Create Academic Session</button>
          <button type="button" class="sim-btn" id="btn-cancel-sess-edit" style="background:#E2E8F0; color:#0B2A4A; display:none;">✖ Cancel Edit</button>
        </div>
      </div>

      <div id="sess-msg" style="font-size:0.86rem; font-weight:700; margin-bottom:0.85rem;"></div>

      <div class="eet-table-wrap">
        <table class="eet-table">
          <thead>
            <tr><th>Session Code</th><th>Description</th><th>Target Class(es)</th><th>Start Date</th><th>End Date</th><th>Status</th><th>Action</th></tr>
          </thead>
          <tbody id="tb-sessions">
            <tr><td colspan="7" style="text-align:center; color:#5B6675;">Load live data above to view Academic Sessions.</td></tr>
          </tbody>
        </table>
      </div>

      <!-- Quick Assign Any Session to a Specific Class Bar -->
      <div id="sess-quick-assign-wrap" class="quick-assign-bar admin-only-block" style="display:none;">
        <div class="qa-field">
          <label for="qa-session">⚡ Quick Assign Any Session</label>
          <select id="qa-session"><option value="">-- Select Session --</option></select>
        </div>
        <div class="qa-field">
          <label for="qa-target">To Target Class / Student Scope</label>
          <select id="qa-target">
            <option value="__ALL_OVERWRITE__">ALL CLASSES (All Students)</option>
            <option value="__ALL_UNASSIGNED__">ALL CLASSES (Unassigned)</option>
          </select>
        </div>
        <div class="qa-field" id="qa-custom-wrap" style="display:none; max-width:210px;">
          <label for="qa-custom-cls">Custom Class Code(s)</label>
          <input type="text" id="qa-custom-cls" placeholder="e.g., DTP2C" style="text-transform:uppercase; font-weight:700;">
        </div>
        <button type="button" class="sim-btn" id="btn-qa-assign" style="background:#0F766E; color:#FFFFFF; font-weight:800;">👥 Assign Session Now</button>
      </div>
    </section>

    <!-- Section 1B: Dynamic Student Access Code Manager -->
    <section class="dash-card" id="sec-codes" style="border-left:5px solid #E0A526;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.6rem; margin-bottom:0.75rem; border-bottom:2px solid #E0A526; padding-bottom:0.45rem;">
        <h2 style="margin:0; border:none; padding:0;">🔑 Student Access Code Manager (Tab: Access_Codes)</h2>
        <div style="display:flex; align-items:center; gap:0.5rem; flex-wrap:wrap;">
          <span id="ac-mode-pill" class="mode-indicator">MODE: ADD NEW CODE</span>
          <button type="button" class="sim-btn btn-mini" id="btn-new-code" style="background:#0B2A4A; color:#FFFFFF;">➕ Add New Code</button>
        </div>
      </div>
      <p style="font-size:0.9rem; color:#4A5B70; margin-bottom:0.85rem;">
        Add, edit, enable/disable, or permanently remove Student Access Codes. Link codes to an Academic Session so cohort access expires automatically at the end of the semester.
      </p>

      <input type="hidden" id="ac-orig-code" value="">
      <datalist id="ac-class-datalist"></datalist>

      <div class="sim-controls" style="margin-bottom:0.85rem;">
        <div class="sim-field">
          <label for="ac-code">Custom Access Code</label>
          <input type="text" id="ac-code" placeholder="e.g., EET-DKM2A" style="text-transform:uppercase; font-weight:700;">
        </div>
        <div class="sim-field">
          <label for="ac-label">Label / Class</label>
          <input type="text" id="ac-label" list="ac-class-datalist" placeholder="e.g., DTP2C or DKM2A">
        </div>
        <div class="sim-field">
          <label for="ac-session">Academic Session (Optional)</label>
          <select id="ac-session"><option value="">-- No Linked Session --</option></select>
        </div>
        <div class="sim-field">
          <label for="ac-exp">Expiry Date &amp; Time</label>
          <input type="datetime-local" id="ac-exp">
        </div>
        <div class="sim-field">
          <label for="ac-status">Code Status</label>
          <select id="ac-status">
            <option value="active">Active</option>
            <option value="disabled">Disabled</option>
          </select>
        </div>
      </div>
      <div style="display:flex; gap:0.6rem; flex-wrap:wrap; margin-bottom:0.75rem;">
        <button type="button" class="sim-btn" id="btn-create-code" style="background:#E0A526; color:#0B2A4A;">➕ Create Access Code</button>
        <button type="button" class="sim-btn" id="btn-cancel-code-edit" style="background:#E2E8F0; color:#0B2A4A; display:none;">✖ Cancel Edit</button>
      </div>
      <div id="ac-msg" style="font-size:0.86rem; font-weight:700; margin-bottom:0.85rem;"></div>

      <div class="eet-table-wrap">
        <table class="eet-table">
          <thead>
            <tr><th>Access Code</th><th>Label / Class</th><th>Expires At</th><th>Status</th><th>Action</th></tr>
          </thead>
          <tbody id="tb-codes">
            <tr><td colspan="5" style="text-align:center; color:#5B6675;">Connect your Web App URL above to view and manage Access Codes.</td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Section 2: Registered Students List (Students Only) -->
    <section class="dash-card" id="sec-students">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.75rem; margin-bottom:0.85rem;">
        <h2 style="margin:0; border:none; padding:0;">2. 🎓 Registered Students List (Students Only)</h2>
        <div style="display:flex; gap:0.5rem; flex-wrap:wrap; align-items:center;">
          <select id="filter-student-class" style="padding:0.45rem 0.65rem; border:1px solid #C9D3E0; border-radius:6px; font-size:0.86rem; font-weight:700; color:#0B2A4A;">
            <option value="">All Classes</option>
          </select>
          <input type="text" id="filter-student" placeholder="Search name / matric / class / session..." style="padding:0.45rem 0.75rem; border:1px solid #C9D3E0; border-radius:6px; font-size:0.88rem;">
          <button type="button" class="sim-btn admin-only-el" id="btn-add-student" style="background:#16A34A; color:#FFF; display:none;">➕ Add User</button>
          <button type="button" class="sim-btn" id="btn-export-pdf-report" style="background:#DC2626; color:#FFF; font-weight:800;">📄 Progress Report (PDF)</button>
          <button type="button" class="sim-btn" id="btn-export-csv" style="background:#0B2A4A; color:#FFF;">📥 Export CSV</button>
        </div>
      </div>
      <div id="user-mgmt-msg" style="font-size:0.86rem; font-weight:700; margin-bottom:0.6rem;"></div>
      <div class="eet-table-wrap">
        <table class="eet-table">
          <thead>
            <tr><th>#</th><th>Matric No.</th><th>Full Name</th><th>Email</th><th>Class &amp; Session</th><th>Status</th><th>Action</th></tr>
          </thead>
          <tbody id="studentsTbody">
            <tr><td colspan="7" style="text-align:center; color:#5B6675;">Enter your Google Apps Script Web App URL above to load registered students.</td></tr>
          </tbody>
        </table>
      </div>
      <div id="pager-students" class="dash-pager"></div>
    </section>

    <!-- Section 3: Registered Admin & Staff List (Separate Table) -->
    <section class="dash-card" id="sec-staff" style="border-left:5px solid #1F5FA8;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.75rem; margin-bottom:0.85rem;">
        <h2 style="margin:0; border:none; padding:0;">3. 🛡️ Registered Admin &amp; Staff List (Separate Table)</h2>
        <button type="button" class="sim-btn admin-only-el" id="btn-add-staff" style="background:#1F5FA8; color:#FFF; display:none;">➕ Add Staff / Admin</button>
      </div>
      <div class="eet-table-wrap">
        <table class="eet-table">
          <thead>
            <tr><th>#</th><th>Staff Code</th><th>Full Name</th><th>Email</th><th>Dept / Unit</th><th>Role &amp; Status</th><th>Action</th></tr>
          </thead>
          <tbody id="staffTbody">
            <tr><td colspan="7" style="text-align:center; color:#5B6675;">No admin or staff records loaded yet.</td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Section 4: Topic Progress & Quiz Score Records -->
    <section class="dash-card" id="sec-records">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.75rem; margin-bottom:0.85rem;">
        <h2 style="margin:0; border:none; padding:0;">4. 📈 Topic Progress &amp; Quiz Score Records (Tab: Rekod_Kemajuan_Kuiz)</h2>
        <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
          <input type="text" id="filter-record" placeholder="Search matric / name / topic..." style="padding:0.45rem 0.75rem; border:1px solid #C9D3E0; border-radius:6px; font-size:0.88rem;">
          <a href="student_analytics.html" class="sim-btn" style="background:#1F5FA8; color:#FFF; text-decoration:none;">📈 Student Analytics</a>
          <button type="button" class="sim-btn" id="btn-export-records-csv" style="background:#16A34A; color:#FFF;">📥 Export CSV</button>
        </div>
      </div>
      <div class="eet-table-wrap">
        <table class="eet-table">
          <thead>
            <tr><th>Submitted At</th><th>Matric No.</th><th>Student Name</th><th>Class</th><th>Topic</th><th>Progress / Activity</th><th>Quiz / Practice Score</th></tr>
          </thead>
          <tbody id="tb-records">
            <tr><td colspan="7" style="text-align:center; color:#5B6675;">No records loaded yet.</td></tr>
          </tbody>
        </table>
      </div>
      <div id="pager-records" class="dash-pager"></div>
    </section>

    <!-- Section 5: EET Chatbot Question Logs & Guardrail Audit -->
    <section class="dash-card" id="sec-chatbot" style="border-left:5px solid #0E7490;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.75rem; margin-bottom:0.85rem;">
        <h2 style="margin:0; border:none; padding:0;">5. 🤖 EET Chatbot Question Logs &amp; Guardrail Audit (Tab: Chatbot_Logs)</h2>
        <div style="display:flex; gap:0.5rem; flex-wrap:wrap; align-items:center;">
          <select id="filter-cb-status" style="padding:0.45rem 0.65rem; border:1px solid #C9D3E0; border-radius:6px; font-size:0.85rem;">
            <option value="">All Statuses</option>
            <option value="ANSWERED_AI">✨ Answered (Gemini AI)</option>
            <option value="ANSWERED">✅ Answered (Built-in KB)</option>
            <option value="UNANSWERED">📝 Needs Follow-Up</option>
            <option value="BLOCKED_SENSITIVE">🔒 Blocked: Sensitive/PII</option>
            <option value="BLOCKED_OFFTOPIC">🚫 Blocked: Off-Topic</option>
            <option value="BLOCKED_EXAM_GUARD">🛡️ Blocked: Exam Guard</option>
          </select>
          <input type="text" id="filter-cb-query" placeholder="Search student / question / topic..." style="padding:0.45rem 0.75rem; border:1px solid #C9D3E0; border-radius:6px; font-size:0.85rem;">
          <button type="button" class="sim-btn" id="btn-export-chatbot-csv" style="background:#0E7490; color:#FFF;">📥 Export Chatbot CSV</button>
        </div>
      </div>
      <div style="background:#ECFEFF; border:1px solid #A5F3FC; border-radius:8px; padding:0.65rem 0.9rem; margin-bottom:0.85rem; font-size:0.82rem; color:#155E75; line-height:1.5;">
        <strong>✨ Gemini AI Setup (Account: <code>muhdhafizzullah@pmm.edu.my</code>):</strong>
        1. Create a free API key at <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" style="color:#0E7490; font-weight:700;">Google AI Studio</a> using <code>muhdhafizzullah@pmm.edu.my</code> &rarr;
        2. Open Apps Script &rarr; <strong>Project Settings (⚙️)</strong> &rarr; <strong>Script Properties</strong> &rarr; Add Property <code>GEMINI_API_KEY</code> &rarr;
        3. Deploy latest <code>Code.gs</code> as a <strong>New version</strong>. (Never paste the API key into HTML or JS; if unset, the chatbot automatically uses the built-in DJJ20263 Knowledge Base.)
      </div>
      <div style="display:flex; flex-wrap:wrap; gap:0.65rem; margin-bottom:0.85rem; font-size:0.83rem; font-weight:700;">
        <span style="background:#F1F5F9; color:#0B2A4A; padding:4px 10px; border-radius:999px;">Total Questions: <strong id="cb-kpi-total">0</strong></span>
        <span style="background:#DCFCE7; color:#166534; padding:4px 10px; border-radius:999px;">✅ Answered (EET): <strong id="cb-kpi-answered">0</strong></span>
        <span style="background:#FEF3C7; color:#92400E; padding:4px 10px; border-radius:999px;">📝 Needs Follow-Up: <strong id="cb-kpi-unanswered">0</strong></span>
        <span style="background:#FEE2E2; color:#991B1B; padding:4px 10px; border-radius:999px;">🛡️ Blocked (Sensitive / Off-Topic / Exam): <strong id="cb-kpi-blocked">0</strong></span>
      </div>
      <div class="eet-table-wrap">
        <table class="eet-table">
          <thead>
            <tr><th>Timestamp</th><th>Student</th><th>Page</th><th>Question (PII-Redacted)</th><th>Status</th><th>Topic / Guardrail</th><th>Bot Response Summary</th></tr>
          </thead>
          <tbody id="tb-chatbot-logs">
            <tr><td colspan="7" style="text-align:center; color:#5B6675;">No chatbot logs loaded yet.</td></tr>
          </tbody>
        </table>
      </div>
      <div id="pager-chatbot" class="dash-pager"></div>
    </section>

    <!-- Section 6: Student Login & Registration Attempt Monitor (Tab: Login_Logs) -->
    <section class="dash-card" id="sec-login-logs" style="border-left:5px solid #991B1B;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.75rem; margin-bottom:0.85rem;">
        <h2 style="margin:0; border:none; padding:0;">6. 🔐 Login &amp; Registration Attempt Monitor (Tab: Login_Logs)</h2>
        <div style="display:flex; gap:0.5rem; flex-wrap:wrap; align-items:center;">
          <select id="filter-ll-status" style="padding:0.45rem 0.65rem; border:1px solid #C9D3E0; border-radius:6px; font-size:0.85rem;">
            <option value="FAILED" selected>🚫 Failed Attempts Only</option>
            <option value="">All Attempts (Success &amp; Failed)</option>
            <option value="SUCCESS">✅ Successful Only</option>
            <option value="WRONG_PW">🔑 Incorrect Password</option>
            <option value="NOT_FOUND">❓ Account Not Found</option>
            <option value="CODE_TAC">⚠️ Access Code / TAC / Session</option>
          </select>
          <input type="text" id="filter-ll-query" placeholder="Search matric / email / reason..." style="padding:0.45rem 0.75rem; border:1px solid #C9D3E0; border-radius:6px; font-size:0.85rem;">
          <button type="button" class="sim-btn" id="btn-export-login-csv" style="background:#991B1B; color:#FFF;">📥 Export Login CSV</button>
        </div>
      </div>
      <p style="font-size:0.83rem; color:#475569; margin-bottom:0.75rem;">Tracks student login, registration, and password-reset attempts (passwords are <strong>never</strong> stored) so you can spot students who are stuck with wrong passwords, expired codes, or unregistered emails.</p>
      <div style="display:flex; flex-wrap:wrap; gap:0.65rem; margin-bottom:0.85rem; font-size:0.83rem; font-weight:700;">
        <span style="background:#F1F5F9; color:#0B2A4A; padding:4px 10px; border-radius:999px;">Total Logged: <strong id="ll-kpi-total">0</strong></span>
        <span style="background:#FEE2E2; color:#991B1B; padding:4px 10px; border-radius:999px;">🚫 Failed Attempts: <strong id="ll-kpi-failed">0</strong></span>
        <span style="background:#FEF3C7; color:#92400E; padding:4px 10px; border-radius:999px;">🔑 Wrong Password: <strong id="ll-kpi-pw">0</strong></span>
        <span style="background:#FFEDD5; color:#9A3412; padding:4px 10px; border-radius:999px;">❓ Not Registered: <strong id="ll-kpi-notfound">0</strong></span>
        <span style="background:#DCFCE7; color:#166534; padding:4px 10px; border-radius:999px;">✅ Successful: <strong id="ll-kpi-ok">0</strong></span>
      </div>
      <div class="eet-table-wrap">
        <table class="eet-table">
          <thead>
            <tr><th>Timestamp</th><th>Action</th><th>Identifier Typed</th><th>Status</th><th>Reason / Error</th><th>Matched Account</th></tr>
          </thead>
          <tbody id="tb-login-logs">
            <tr><td colspan="6" style="text-align:center; color:#5B6675;">No login attempt logs loaded yet (deploy latest Code.gs as New version to start recording).</td></tr>
          </tbody>
        </table>
      </div>
      <div id="pager-login" class="dash-pager"></div>
    </section>

    <!-- Section 7: 2-Minute Setup Guide with 1-Click Copy Code.gs -->
    <section class="dash-card" id="sec-setup">
      <h2>7. ⚙️ Google Sheet Setup Guide (2 Minutes) + <code>Code.gs</code></h2>
      <ol style="margin-left:1.25rem; font-size:0.92rem; line-height:1.65; margin-bottom:1rem;">
        <li>Open <a href="https://sheets.new" target="_blank" rel="noopener">Google Sheets (sheets.new)</a> and name the spreadsheet <strong>DJJ20263_Student_Records_PMM</strong>.</li>
        <li>Click <strong>Extensions &rarr; Apps Script</strong>.</li>
        <li>Delete any existing code, click <strong>📋 Copy Code.gs</strong> below, paste it into the editor, and press <strong>Save (Ctrl+S)</strong>.</li>
        <li>Click <strong>Deploy &rarr; Manage deployments &rarr; Edit (pencil icon) &rarr; Version: New version &rarr; Deploy</strong> (or <em>New deployment &rarr; Web app &rarr; Execute as: Me &rarr; Who has access: Anyone</em>).</li>
        <li>Copy the <strong>Web App URL</strong> (ending in <code>/exec</code>) and paste it into Section 1 above!</li>
      </ol>
      <button type="button" class="sim-btn" id="btn-copy-codegs" style="margin-bottom:0.75rem;">📋 Copy Code.gs</button>
      <pre id="codegs-pre" style="background:#0F172A; color:#E2E8F0; padding:1rem; border-radius:8px; max-height:260px; overflow:auto; font-size:0.8rem; line-height:1.45;"></pre>
    </section>

    <!-- Admin-Only Add / Edit / Assign Role User Modal -->
    <div id="user-crud-modal" class="eet-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="ucm-title">
      <div class="eet-modal">
        <h3 id="ucm-title">➕ Add New User</h3>
        <form id="ucm-form">
          <input type="hidden" id="ucm-mode" value="add">
          <input type="hidden" id="ucm-orig-email" value="">
          <input type="hidden" id="ucm-orig-matric" value="">

          <div class="modal-field">
            <label for="ucm-name">Full Name</label>
            <input type="text" id="ucm-name" placeholder="e.g., Ahmad Syafiq bin Razak" style="text-transform:uppercase;" required>
          </div>

          <div class="modal-grid">
            <div class="modal-field">
              <label for="ucm-matric">Matric No. / Staff Code</label>
              <input type="text" id="ucm-matric" placeholder="e.g., 14DKM25F1001 or JKM02" style="text-transform:uppercase;" required>
            </div>
            <div class="modal-field">
              <label for="ucm-class">Class / Department</label>
              <input type="text" id="ucm-class" placeholder="e.g., DKM2A or JKM PMM" style="text-transform:uppercase;">
            </div>
          </div>

          <div class="modal-field">
            <label for="ucm-email">Email Address</label>
            <input type="email" id="ucm-email" placeholder="user@pmm.edu.my or student@gmail.com" required>
          </div>

          <div class="modal-grid">
            <div class="modal-field">
              <label for="ucm-role">User Level / Role</label>
              <select id="ucm-role" required>
                <option value="student">Student</option>
                <option value="staff">Staff (Lecturer)</option>
                <option value="admin">Admin</option>
                <option value="admin,staff">Admin + Staff</option>
              </select>
            </div>
            <div class="modal-field">
              <label for="ucm-status">Account Status</label>
              <select id="ucm-status" required>
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
          </div>

          <div class="modal-field">
            <label for="ucm-password" id="ucm-pw-label">Password (optional - leave blank to auto-generate)</label>
            <input type="text" id="ucm-password" placeholder="Min. 6 characters (optional)">
          </div>

          <label id="ucm-sendmail-wrap" style="display:flex; align-items:center; gap:0.5rem; font-size:0.86rem; color:#0B2A4A; margin-top:0.25rem; cursor:pointer;">
            <input type="checkbox" id="ucm-sendmail" checked>
            <span>Email login credentials to the user</span>
          </label>

          <div id="ucm-msg" style="margin-top:0.65rem; font-size:0.85rem; font-weight:700;"></div>

          <div class="modal-actions">
            <button type="button" class="sim-btn" id="ucm-cancel" style="background:#E2E8F0; color:#0B2A4A;">Cancel</button>
            <button type="submit" class="sim-btn" id="ucm-save" style="background:#16A34A; color:#FFF;">💾 Save User</button>
          </div>
        </form>
      </div>
    </div>
  </main>

  ${getFooter()}
  ${getCommonScripts()}
  <script>
    const CODE_GS_SOURCE = ${JSON.stringify(codeGsContent)};
    document.addEventListener('DOMContentLoaded', () => {
      EETTracker.init();
      document.getElementById('codegs-pre').textContent = CODE_GS_SOURCE;

      const urlInput = document.getElementById('gs-url-input');
      const statusEl = document.getElementById('gs-status');
      const studentsTbody = document.getElementById('studentsTbody');
      const staffTbody = document.getElementById('staffTbody');
      const tbRecords = document.getElementById('tb-records');
      const tbCodes = document.getElementById('tb-codes');
      const acMsg = document.getElementById('ac-msg');
      const userMgmtMsg = document.getElementById('user-mgmt-msg');
      const filterInput = document.getElementById('filter-student');
      const filterRecordInput = document.getElementById('filter-record');

      const currentSession = (window.EETAuth && window.EETAuth.getSession()) || {};
      const isAdmin = !!(window.EETAuth && window.EETAuth.isAdmin());
      const rolePill = document.getElementById('dash-role-pill');
      if (rolePill) {
        rolePill.textContent = isAdmin
          ? '🛡️ ADMIN MODE (FULL USER MANAGEMENT) • DJJ20263'
          : '👨‍🏫 STAFF MODE (VIEW & ACCESS CODES) • DJJ20263';
      }
      if (isAdmin) {
        document.querySelectorAll('.admin-only-el').forEach(el => { el.style.display = 'inline-flex'; });
        document.querySelectorAll('.admin-only-block').forEach(el => { el.style.display = ''; });
      }

      let allUsersMap = {};
      let allStudents = [];
      let allStaff = [];
      let allRecords = [];
      let allCodes = [];
      let allChatbotLogs = [];
      let allLoginLogs = [];
      let activeClassCounts = {};
      let cachedSessions = [];

      const tbChatbot = document.getElementById('tb-chatbot-logs');
      const filterCbStatus = document.getElementById('filter-cb-status');
      const filterCbQuery = document.getElementById('filter-cb-query');
      const tbLoginLogs = document.getElementById('tb-login-logs');
      const filterLlStatus = document.getElementById('filter-ll-status');
      const filterLlQuery = document.getElementById('filter-ll-query');
      const filterStudentClass = document.getElementById('filter-student-class');

      // Reusable Pagination State (default 10 rows/page for tidy tables)
      const pagerState = {
        students: { page: 1, limit: 10 },
        records:  { page: 1, limit: 10 },
        chatbot:  { page: 1, limit: 10 },
        login:    { page: 1, limit: 10 }
      };

      function paginateItems(containerId, items, stateKey, rerenderFn) {
        const st = pagerState[stateKey];
        const total = items.length;
        const limitVal = st.limit === 'ALL' ? Math.max(1, total) : Number(st.limit || 10);
        const totalPages = Math.max(1, Math.ceil(total / limitVal));
        if (st.page > totalPages) st.page = totalPages;
        if (st.page < 1) st.page = 1;
        const startIdx = (st.page - 1) * limitVal;
        const endIdx = Math.min(total, startIdx + limitVal);
        const slice = items.slice(startIdx, endIdx);

        const el = document.getElementById(containerId);
        if (el) {
          if (total === 0) {
            el.innerHTML = '';
          } else {
            // Build numbered page list with ellipsis for large page counts
            const pageNums = [];
            for (let p = 1; p <= totalPages; p++) {
              if (p === 1 || p === totalPages || (p >= st.page - 2 && p <= st.page + 2)) {
                pageNums.push(p);
              } else if (pageNums[pageNums.length - 1] !== '...') {
                pageNums.push('...');
              }
            }
            const btnsHtml = pageNums.map(p => {
              if (p === '...') return '<span class="pager-ellipsis">...</span>';
              return '<button type="button" class="pager-btn' + (p === st.page ? ' active' : '') + '" data-pg="' + p + '">' + p + '</button>';
            }).join('');

            const limOpts = [10, 25, 50, 'ALL'].map(v => {
              const sel = String(st.limit) === String(v) ? ' selected' : '';
              return '<option value="' + v + '"' + sel + '>' + (v === 'ALL' ? 'All (' + total + ')' : v + ' rows') + '</option>';
            }).join('');

            el.innerHTML =
              '<div class="pager-left">' +
                '<span>Showing <strong>' + (startIdx + 1) + '-' + endIdx + '</strong> of <strong>' + total + '</strong> entries</span>' +
                '<label style="display:inline-flex; align-items:center; gap:0.35rem;">Show: <select class="pager-limit">' + limOpts + '</select></label>' +
              '</div>' +
              '<div class="pager-nav">' +
                '<button type="button" class="pager-btn" data-pg="' + (st.page - 1) + '"' + (st.page <= 1 ? ' disabled' : '') + '>&laquo; Prev</button>' +
                btnsHtml +
                '<button type="button" class="pager-btn" data-pg="' + (st.page + 1) + '"' + (st.page >= totalPages ? ' disabled' : '') + '>Next &raquo;</button>' +
              '</div>';

            const selEl = el.querySelector('.pager-limit');
            if (selEl) {
              selEl.addEventListener('change', () => {
                st.limit = selEl.value === 'ALL' ? 'ALL' : parseInt(selEl.value, 10);
                st.page = 1;
                rerenderFn();
              });
            }
            el.querySelectorAll('.pager-btn[data-pg]').forEach(btn => {
              btn.addEventListener('click', () => {
                const targetPg = parseInt(btn.getAttribute('data-pg'), 10);
                if (!isNaN(targetPg) && targetPg >= 1 && targetPg <= totalPages && targetPg !== st.page) {
                  st.page = targetPg;
                  rerenderFn();
                }
              });
            });
          }
        }
        return { slice, startIdx };
      }

      function escHtml(v) {
        return String(v == null ? '' : v)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');
      }

      function normalizeSessionCodeClient(raw) {
        return String(raw || '').trim().toUpperCase().replace(/\\s+/g, '-').replace(/[^A-Z0-9_-]/g, '');
      }

      function normalizeClassCodeClient(raw) {
        return String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      }

      function getTodayMyYmd() {
        try {
          const parts = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Asia/Kuala_Lumpur',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
          }).formatToParts(new Date());
          const y = (parts.find(p => p.type === 'year') || {}).value;
          const m = (parts.find(p => p.type === 'month') || {}).value;
          const d = (parts.find(p => p.type === 'day') || {}).value;
          if (y && m && d) return \`\${y}-\${m}-\${d}\`;
        } catch (e) {}
        return new Date().toISOString().slice(0, 10);
      }

      function formatMyTimestamp(raw) {
        if (!raw) return '-';
        const s = String(raw).trim();
        if (!s) return '-';
        if (/^\\d{4}-\\d{2}-\\d{2}\\s+\\d{2}:\\d{2}(:\\d{2})?$/.test(s)) return s;
        const d = new Date(s);
        if (isNaN(d.getTime())) return s;
        try {
          const parts = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Asia/Kuala_Lumpur',
            year: 'numeric', month: '2-digit', day: '2-digit',
            hour: '2-digit', minute: '2-digit', second: '2-digit',
            hour12: false
          }).formatToParts(d);
          const getP = t => (parts.find(p => p.type === t) || {}).value || '00';
          const hh = getP('hour') === '24' ? '00' : getP('hour');
          return \`\${getP('year')}-\${getP('month')}-\${getP('day')} \${hh}:\${getP('minute')}:\${getP('second')}\`;
        } catch (e) {
          return s;
        }
      }

      function toLocalDatetimeInputVal(rawIso) {
        const ms = Date.parse(String(rawIso || ''));
        const d = isNaN(ms) ? new Date(Date.now() + 24 * 3600000) : new Date(ms);
        const pad = n => String(n).padStart(2, '0');
        return \`\${d.getFullYear()}-\${pad(d.getMonth() + 1)}-\${pad(d.getDate())}T\${pad(d.getHours())}:\${pad(d.getMinutes())}\`;
      }

      async function postDashApi(payload) {
        const url = (urlInput.value || EETTracker.getScriptUrl() || '').trim();
        if (!url || !url.startsWith('https://script.google.com/')) {
          throw new Error('Please enter and save a valid Google Apps Script Web App URL (/exec) in Section 1 first.');
        }
        EETTracker.setScriptUrl(url);
        let resp;
        try {
          resp = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
            body: JSON.stringify(Object.assign({ token: currentSession.token || '' }, payload))
          });
        } catch (netErr) {
          throw new Error('Network error reaching Google Apps Script. Check your internet connection and Web App URL ("Who has access: Anyone").');
        }
        const rawText = await resp.text();
        let data;
        try {
          data = JSON.parse(rawText);
        } catch (parseErr) {
          throw new Error('Server returned an unexpected non-JSON response (HTTP ' + resp.status + '). Copy the latest Code.gs from Section 6 and Deploy as a New version.');
        }
        if (!data || !data.ok) {
          throw new Error((data && data.error) || 'Server rejected the request. Copy the latest Code.gs from Section 6 and Deploy as a New version.');
        }
        return data;
      }

      function normalizeRoleClient(rawRole) {
        const parts = String(rawRole || 'student').toLowerCase().split(',').map(s => s.trim());
        const hasA = parts.includes('admin');
        const hasS = parts.includes('staff');
        if (hasA && hasS) return 'admin,staff';
        if (hasA) return 'admin';
        if (hasS) return 'staff';
        return 'student';
      }

      function isPrimaryAdminUser(u) {
        const em = String((u && u.email) || '').trim().toLowerCase();
        const mc = String((u && u.matric) || '').trim().toUpperCase();
        return em === 'muhdhafizzullah@pmm.edu.my' || mc === 'JMHZ';
      }

      function isSelfUser(u) {
        const em = String((u && u.email) || '').trim().toLowerCase();
        const mc = String((u && u.matric) || '').trim().toUpperCase();
        const myEm = String(currentSession.email || '').trim().toLowerCase();
        const myMc = String(currentSession.matric || '').trim().toUpperCase();
        return (myEm && em === myEm) || (myMc && mc === myMc);
      }

      function isStaffUser(u) {
        const roleStr = String((u && u.role) || '').toLowerCase();
        const codeStr = String((u && u.accessCode) || '').trim().toUpperCase();
        return /\\b(admin|staff)\\b/.test(roleStr) || codeStr === 'ADMIN' || codeStr === 'STAFF';
      }

      const savedUrl = EETTracker.getScriptUrl();
      if (savedUrl) urlInput.value = savedUrl;

      // =========================================================
      // STUDENT ACCESS CODE MANAGER (ADD, EDIT, TOGGLE & REMOVE)
      // =========================================================
      const acOrigInput = document.getElementById('ac-orig-code');
      const acCodeInput = document.getElementById('ac-code');
      const acLabelInput = document.getElementById('ac-label');
      const acSessionSel = document.getElementById('ac-session');
      const expInput = document.getElementById('ac-exp');
      const acStatusSel = document.getElementById('ac-status');
      const acModePill = document.getElementById('ac-mode-pill');
      const btnCreateCode = document.getElementById('btn-create-code');
      const btnCancelCodeEdit = document.getElementById('btn-cancel-code-edit');
      const btnNewCode = document.getElementById('btn-new-code');

      function resetCodeFormToAdd(focusField) {
        if (acOrigInput) acOrigInput.value = '';
        if (acCodeInput) acCodeInput.value = '';
        if (acLabelInput) acLabelInput.value = '';
        if (acSessionSel) acSessionSel.value = '';
        if (acStatusSel) acStatusSel.value = 'active';
        if (expInput) expInput.value = toLocalDatetimeInputVal('');
        if (acModePill) {
          acModePill.textContent = 'MODE: ADD NEW CODE';
          acModePill.classList.remove('editing');
        }
        if (btnCreateCode) btnCreateCode.textContent = '➕ Create Access Code';
        if (btnCancelCodeEdit) btnCancelCodeEdit.style.display = 'none';
        if (focusField && acCodeInput) acCodeInput.focus();
      }

      function startEditCode(cObj) {
        if (!cObj) return;
        acOrigInput.value = String(cObj.code || '').trim().toUpperCase();
        acCodeInput.value = String(cObj.code || '').trim().toUpperCase();
        acLabelInput.value = String(cObj.label || '').trim();
        if (acSessionSel) {
          const normSc = normalizeSessionCodeClient(cObj.session_code || '');
          const matchOpt = Array.from(acSessionSel.options).find(o => o.value === cObj.session_code || normalizeSessionCodeClient(o.value) === normSc);
          acSessionSel.value = matchOpt ? matchOpt.value : '';
        }
        if (expInput) expInput.value = toLocalDatetimeInputVal(cObj.expires_at);
        if (acStatusSel) acStatusSel.value = String(cObj.status || 'active').toLowerCase() === 'disabled' ? 'disabled' : 'active';
        if (acModePill) {
          acModePill.textContent = 'MODE: EDITING ' + acOrigInput.value;
          acModePill.classList.add('editing');
        }
        if (btnCreateCode) btnCreateCode.textContent = '💾 Save Code Changes';
        if (btnCancelCodeEdit) btnCancelCodeEdit.style.display = 'inline-flex';
        const secCodes = document.getElementById('sec-codes');
        if (secCodes) secCodes.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setTimeout(() => { if (acCodeInput) acCodeInput.focus(); }, 120);
      }

      resetCodeFormToAdd(false);
      if (btnNewCode) btnNewCode.addEventListener('click', () => { acMsg.textContent = ''; resetCodeFormToAdd(true); });
      if (btnCancelCodeEdit) btnCancelCodeEdit.addEventListener('click', () => { acMsg.textContent = ''; resetCodeFormToAdd(false); });

      function updateClassSuggestionsUI() {
        const classNames = Object.keys(activeClassCounts).sort();
        const dl = document.getElementById('ac-class-datalist');
        if (dl) {
          dl.innerHTML = classNames.map(cn => \`<option value="\${escHtml(cn)}">\${escHtml(cn)} (\${activeClassCounts[cn]} students)</option>\`).join('');
        }

        // Rebuild dynamic checkboxes in Session Form while preserving checked state
        const boxWrap = document.getElementById('sess-cls-checkboxes');
        const allChk = document.getElementById('sess-cls-all');
        if (boxWrap) {
          const prevChecked = new Set(Array.from(boxWrap.querySelectorAll('input.sess-cls-item:checked')).map(i => i.value));
          boxWrap.innerHTML = classNames.map(cn => {
            const checkedAttr = prevChecked.has(cn) ? ' checked' : '';
            return \`<label class="cls-chip"><input type="checkbox" class="sess-cls-item" value="\${escHtml(cn)}"\${checkedAttr}><span>\${escHtml(cn)} (\${activeClassCounts[cn]})</span></label>\`;
          }).join('');
          boxWrap.querySelectorAll('input.sess-cls-item').forEach(chk => {
            chk.addEventListener('change', () => {
              if (chk.checked && allChk) allChk.checked = false;
              const anyChecked = boxWrap.querySelectorAll('input.sess-cls-item:checked').length > 0;
              const manualVal = (document.getElementById('sess-cls-manual').value || '').trim();
              if (!anyChecked && !manualVal && allChk) allChk.checked = true;
            });
          });
        }

        // Rebuild Quick Assign class dropdown options
        const qaTarget = document.getElementById('qa-target');
        if (qaTarget) {
          const prevVal = qaTarget.value;
          let opts = '<option value="__ALL_OVERWRITE__">ALL CLASSES (All Students)</option>' +
                     '<option value="__ALL_UNASSIGNED__">ALL CLASSES (Unassigned)</option>';
          classNames.forEach(cn => {
            opts += \`<option value="CLS:\${escHtml(cn)}">Class \${escHtml(cn)} (\${activeClassCounts[cn]} student\${activeClassCounts[cn] === 1 ? '' : 's'})</option>\`;
          });
          opts += '<option value="__CUSTOM__">Custom Class Code(s)...</option>';
          qaTarget.innerHTML = opts;
          if (prevVal && Array.from(qaTarget.options).some(o => o.value === prevVal)) {
            qaTarget.value = prevVal;
          }
        }
      }

      function renderCodesTable() {
        if (!allCodes || allCodes.length === 0) {
          tbCodes.innerHTML = '<tr><td colspan="5" style="text-align:center; color:#5B6675;">No Access Codes created yet. Create your first code above!</td></tr>';
          document.getElementById('kpi-active-codes').textContent = '0';
          return;
        }
        let activeCount = 0;
        const reversedCodes = allCodes.slice().reverse();
        tbCodes.innerHTML = reversedCodes.map((c, rIdx) => {
          const expMs = Date.parse(String(c.expires_at));
          const isExp = isNaN(expMs) || Date.now() > expMs;
          const isActive = String(c.status).toLowerCase() === 'active' && !isExp;
          if (isActive) activeCount++;
          const badge = isActive
            ? '<span style="background:#DCFCE7; color:#166534; padding:2px 8px; border-radius:999px; font-weight:700; font-size:0.78rem;">ACTIVE</span>'
            : (isExp
              ? '<span style="background:#FEF3C7; color:#92400E; padding:2px 8px; border-radius:999px; font-weight:700; font-size:0.78rem;">EXPIRED</span>'
              : '<span style="background:#FEE2E2; color:#991B1B; padding:2px 8px; border-radius:999px; font-weight:700; font-size:0.78rem;">DISABLED</span>');
          const nextState = String(c.status).toLowerCase() === 'active' ? 'disabled' : 'active';
          const btnLbl = nextState === 'disabled' ? '🚫 Disable' : '✅ Enable';
          const expStr = isNaN(expMs) ? escHtml(c.expires_at || '-') : escHtml(new Date(expMs).toLocaleString('en-MY'));
          return \`<tr>
            <td><strong>\${escHtml(c.code)}</strong>\${c.session_code ? ('<br><span style="font-size:0.74rem; color:#7C3AED; font-weight:700;">📅 ' + escHtml(c.session_code) + '</span>') : ''}</td>
            <td>\${escHtml(c.label || '-')}</td>
            <td>\${expStr}</td>
            <td>\${badge}</td>
            <td>
              <div class="action-btn-group">
                <button type="button" class="sim-btn btn-mini btn-edit-code" data-ridx="\${rIdx}" style="background:#1F5FA8; color:#FFF;">✏️ Edit</button>
                <button type="button" class="sim-btn btn-mini btn-toggle-code" data-code="\${escHtml(c.code)}" data-next="\${nextState}" style="background:#0B2A4A; color:#FFF;">\${btnLbl}</button>
                <button type="button" class="sim-btn btn-mini btn-remove-code" data-code="\${escHtml(c.code)}" style="background:#DC2626; color:#FFF;">🗑️ Remove</button>
              </div>
            </td>
          </tr>\`;
        }).join('');
        document.getElementById('kpi-active-codes').textContent = activeCount;

        tbCodes.querySelectorAll('.btn-edit-code').forEach(btn => {
          btn.addEventListener('click', () => {
            const item = reversedCodes[parseInt(btn.getAttribute('data-ridx'), 10)];
            if (item) startEditCode(item);
          });
        });

        tbCodes.querySelectorAll('.btn-toggle-code').forEach(btn => {
          btn.addEventListener('click', async () => {
            const code = btn.getAttribute('data-code');
            const status = btn.getAttribute('data-next');
            acMsg.style.color = '#1F5FA8';
            acMsg.textContent = '⏳ Updating status for code ' + code + '...';
            try {
              await postDashApi({ action: 'admin_toggle_access_code', code, status });
              acMsg.style.color = '#166534';
              acMsg.textContent = '✓ Code ' + code + ' status changed to ' + status.toUpperCase() + '!';
              loadDashboard();
            } catch (err) {
              acMsg.style.color = '#991B1B';
              acMsg.textContent = '✗ ' + err.message;
            }
          });
        });

        tbCodes.querySelectorAll('.btn-remove-code').forEach(btn => {
          btn.addEventListener('click', async () => {
            const code = btn.getAttribute('data-code');
            if (!confirm('Permanently remove Access Code "' + code + '" from Google Sheets?\\n\\nStudents will no longer be able to register with this code.')) return;
            acMsg.style.color = '#1F5FA8';
            acMsg.textContent = '⏳ Removing Access Code ' + code + '...';
            try {
              await postDashApi({ action: 'admin_remove_access_code', code });
              acMsg.style.color = '#166534';
              acMsg.textContent = '✓ Access Code "' + code + '" removed permanently.';
              if (acOrigInput.value === code) resetCodeFormToAdd(false);
              loadDashboard();
            } catch (err) {
              acMsg.style.color = '#991B1B';
              acMsg.textContent = '✗ ' + err.message;
            }
          });
        });
      }

      btnCreateCode.addEventListener('click', async () => {
        const origCode = (acOrigInput.value || '').trim().toUpperCase();
        const isEditing = !!origCode;
        const code = (acCodeInput.value || '').trim().toUpperCase();
        const label = (acLabelInput.value || '').trim() || 'DJJ20263 Class';
        const session_code = acSessionSel ? normalizeSessionCodeClient(acSessionSel.value) : '';
        const status = acStatusSel ? acStatusSel.value : 'active';
        const expVal = expInput ? expInput.value : '';
        if (!code) {
          acMsg.style.color = '#991B1B';
          acMsg.textContent = '✗ Please enter a custom Access Code (e.g., EET-DKM2A).';
          return;
        }
        const parsedD = expVal ? new Date(expVal) : new Date(Date.now() + 24 * 3600000);
        if (isNaN(parsedD.getTime())) {
          acMsg.style.color = '#991B1B';
          acMsg.textContent = '✗ Please select a valid Expiry Date & Time.';
          return;
        }
        const expires_at = parsedD.toISOString();
        btnCreateCode.disabled = true;
        acMsg.style.color = '#1F5FA8';
        acMsg.textContent = isEditing
          ? ('⏳ Updating Access Code ' + origCode + '...')
          : ('⏳ Creating Access Code ' + code + '...');
        try {
          await postDashApi({
            action: isEditing ? 'admin_edit_access_code' : 'admin_create_access_code',
            original_code: origCode,
            code,
            label,
            session_code,
            expires_at,
            status
          });
          acMsg.style.color = '#166534';
          acMsg.textContent = isEditing
            ? ('✓ Access Code "' + code + '" updated! Refreshing list...')
            : ('✓ Access Code "' + code + '" created! Refreshing list...');
          resetCodeFormToAdd(false);
          loadDashboard();
        } catch (err) {
          acMsg.style.color = '#991B1B';
          acMsg.textContent = '✗ ' + err.message;
        } finally {
          btnCreateCode.disabled = false;
        }
      });

      // =========================================================
      // STUDENT ACADEMIC SESSION MANAGER (ADD, EDIT, ASSIGN, REMOVE)
      // =========================================================
      const tbSessions = document.getElementById('tb-sessions');
      const sessMsg = document.getElementById('sess-msg');
      const sessOrigInput = document.getElementById('sess-orig-code');
      const sessCodeInput = document.getElementById('sess-code');
      const sessLabelInput = document.getElementById('sess-label');
      const sessStartInput = document.getElementById('sess-start');
      const sessEndInput = document.getElementById('sess-end');
      const sessStatusSel = document.getElementById('sess-status');
      const sessClsAll = document.getElementById('sess-cls-all');
      const sessClsManual = document.getElementById('sess-cls-manual');
      const sessModePill = document.getElementById('sess-mode-pill');
      const btnSaveSess = document.getElementById('btn-save-session');
      const btnCancelSessEdit = document.getElementById('btn-cancel-sess-edit');
      const btnNewSess = document.getElementById('btn-new-session');
      const qaSessionSel = document.getElementById('qa-session');
      const qaTargetSel = document.getElementById('qa-target');
      const qaCustomWrap = document.getElementById('qa-custom-wrap');
      const qaCustomInput = document.getElementById('qa-custom-cls');
      const btnQaAssign = document.getElementById('btn-qa-assign');

      if (sessClsAll) {
        sessClsAll.addEventListener('change', () => {
          if (sessClsAll.checked) {
            document.querySelectorAll('input.sess-cls-item').forEach(c => { c.checked = false; });
            if (sessClsManual) sessClsManual.value = '';
          }
        });
      }
      if (sessClsManual) {
        sessClsManual.addEventListener('input', () => {
          if (sessClsManual.value.trim() && sessClsAll) sessClsAll.checked = false;
        });
      }
      if (sessCodeInput) {
        sessCodeInput.addEventListener('blur', () => {
          if (sessCodeInput.value.trim()) {
            sessCodeInput.value = normalizeSessionCodeClient(sessCodeInput.value);
          }
        });
      }
      if (qaTargetSel) {
        qaTargetSel.addEventListener('change', () => {
          if (qaCustomWrap) qaCustomWrap.style.display = qaTargetSel.value === '__CUSTOM__' ? 'flex' : 'none';
        });
      }

      function getSelectedTargetClassesFromForm() {
        if (sessClsAll && sessClsAll.checked) return 'ALL';
        const picked = [];
        const seen = new Set();
        document.querySelectorAll('input.sess-cls-item:checked').forEach(c => {
          const v = normalizeClassCodeClient(c.value);
          if (v && !seen.has(v)) { seen.add(v); picked.push(v); }
        });
        if (sessClsManual && sessClsManual.value.trim()) {
          sessClsManual.value.split(/[,;]+/).forEach(tok => {
            const v = normalizeClassCodeClient(tok);
            if (v && v !== 'ALL' && v !== 'ALLCLASSES' && !seen.has(v)) {
              seen.add(v);
              picked.push(v);
            }
          });
        }
        return picked.length ? picked.join(',') : 'ALL';
      }

      function setTargetClassesInForm(rawTc) {
        const tc = String(rawTc || 'ALL').trim().toUpperCase();
        const allBoxes = Array.from(document.querySelectorAll('input.sess-cls-item'));
        allBoxes.forEach(c => { c.checked = false; });
        if (sessClsManual) sessClsManual.value = '';
        if (!tc || tc === 'ALL') {
          if (sessClsAll) sessClsAll.checked = true;
          return;
        }
        if (sessClsAll) sessClsAll.checked = false;
        const known = new Set(allBoxes.map(b => b.value));
        const extras = [];
        tc.split(',').map(x => normalizeClassCodeClient(x)).filter(Boolean).forEach(cls => {
          if (known.has(cls)) {
            const box = allBoxes.find(b => b.value === cls);
            if (box) box.checked = true;
          } else {
            extras.push(cls);
          }
        });
        if (sessClsManual && extras.length) sessClsManual.value = extras.join(', ');
      }

      function resetSessionFormToAdd(focusField) {
        if (sessOrigInput) sessOrigInput.value = '';
        if (sessCodeInput) sessCodeInput.value = '';
        if (sessLabelInput) sessLabelInput.value = '';
        if (sessStartInput) sessStartInput.value = getTodayMyYmd();
        if (sessEndInput) {
          const endD = new Date(Date.now() + 98 * 86400000); // ~14 lecture weeks default
          sessEndInput.value = endD.toISOString().slice(0, 10);
        }
        if (sessStatusSel) sessStatusSel.value = 'active';
        setTargetClassesInForm('ALL');
        if (sessModePill) {
          sessModePill.textContent = 'MODE: ADD NEW SESSION';
          sessModePill.classList.remove('editing');
        }
        if (btnSaveSess) btnSaveSess.textContent = '💾 Create Academic Session';
        if (btnCancelSessEdit) btnCancelSessEdit.style.display = 'none';
        if (focusField && sessCodeInput) sessCodeInput.focus();
      }

      function startEditSession(sObj) {
        if (!sObj || !isAdmin) return;
        const rawOrig = String(sObj.session_code || '').trim();
        sessOrigInput.value = rawOrig;
        sessCodeInput.value = normalizeSessionCodeClient(rawOrig) || rawOrig;
        sessLabelInput.value = String(sObj.label || '').trim();
        sessStartInput.value = /^\\d{4}-\\d{2}-\\d{2}$/.test(String(sObj.start_date || '')) ? sObj.start_date : '';
        sessEndInput.value = /^\\d{4}-\\d{2}-\\d{2}$/.test(String(sObj.end_date || '')) ? sObj.end_date : '';
        sessStatusSel.value = String(sObj.status || 'active').toLowerCase() === 'closed' ? 'closed' : 'active';
        setTargetClassesInForm(sObj.target_classes || 'ALL');
        if (sessModePill) {
          sessModePill.textContent = 'MODE: EDITING ' + sessCodeInput.value;
          sessModePill.classList.add('editing');
        }
        if (btnSaveSess) btnSaveSess.textContent = '💾 Update Academic Session';
        if (btnCancelSessEdit) btnCancelSessEdit.style.display = 'inline-flex';
        const secSess = document.getElementById('sec-sessions');
        if (secSess) secSess.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setTimeout(() => { if (sessCodeInput) sessCodeInput.focus(); }, 120);
      }

      resetSessionFormToAdd(false);
      if (btnNewSess) btnNewSess.addEventListener('click', () => { sessMsg.textContent = ''; resetSessionFormToAdd(true); });
      if (btnCancelSessEdit) btnCancelSessEdit.addEventListener('click', () => { sessMsg.textContent = ''; resetSessionFormToAdd(false); });

      function formatTargetClassesBadges(tcRaw) {
        const tc = String(tcRaw || 'ALL').trim().toUpperCase();
        if (!tc || tc === 'ALL') {
          return '<span style="background:#EDE9FE; color:#5B21B6; padding:2px 8px; border-radius:999px; font-weight:800; font-size:0.74rem;">ALL CLASSES</span>';
        }
        return tc.split(',').filter(Boolean).map(c =>
          \`<span style="background:#DBEAFE; color:#1E40AF; padding:2px 7px; border-radius:999px; font-weight:700; font-size:0.74rem; margin-right:3px; display:inline-block;">\${escHtml(c)}</span>\`
        ).join('');
      }

      function renderSessionsTable(list) {
        cachedSessions = list || [];
        if (acSessionSel) {
          const prev = acSessionSel.value;
          acSessionSel.innerHTML = '<option value="">-- No Linked Session --</option>' + cachedSessions.map(s => {
            const normCode = normalizeSessionCodeClient(s.session_code) || s.session_code;
            return \`<option value="\${escHtml(normCode)}">\${escHtml(normCode)} (\${escHtml(s.start_date || '?')} to \${escHtml(s.end_date || '?')})</option>\`;
          }).join('');
          if (prev && Array.from(acSessionSel.options).some(o => o.value === prev)) acSessionSel.value = prev;
        }
        if (qaSessionSel) {
          const prevQa = qaSessionSel.value;
          qaSessionSel.innerHTML = '<option value="">-- Select Session --</option>' + cachedSessions.map(s => {
            const normCode = normalizeSessionCodeClient(s.session_code) || s.session_code;
            return \`<option value="\${escHtml(normCode)}">\${escHtml(normCode)} - \${escHtml(s.label || '')}</option>\`;
          }).join('');
          if (prevQa && Array.from(qaSessionSel.options).some(o => o.value === prevQa)) {
            qaSessionSel.value = prevQa;
          } else if (cachedSessions.length === 1) {
            qaSessionSel.value = normalizeSessionCodeClient(cachedSessions[0].session_code) || cachedSessions[0].session_code;
          }
        }
        if (!tbSessions) return;
        if (!cachedSessions.length) {
          tbSessions.innerHTML = '<tr><td colspan="7" style="text-align:center; color:#5B6675;">No academic sessions created yet. Add one above to manage semester cohort access.</td></tr>';
          return;
        }
        const todayYmd = getTodayMyYmd();
        tbSessions.innerHTML = cachedSessions.map((s, idx) => {
          const sdOk = /^\\d{4}-\\d{2}-\\d{2}$/.test(String(s.start_date || ''));
          const edOk = /^\\d{4}-\\d{2}-\\d{2}$/.test(String(s.end_date || ''));
          const isClosed = String(s.status || 'active').toLowerCase() !== 'active';
          const isPast = edOk && todayYmd > s.end_date;
          const isFuture = sdOk && todayYmd < s.start_date;
          let stBadge;
          if (isClosed) {
            stBadge = '<span style="background:#FEF3C7; color:#92400E; padding:2px 8px; border-radius:999px; font-weight:800; font-size:0.75rem;">CLOSED</span>';
          } else if (isPast) {
            stBadge = '<span style="background:#FEE2E2; color:#991B1B; padding:2px 8px; border-radius:999px; font-weight:800; font-size:0.75rem;">EXPIRED</span>';
          } else if (isFuture) {
            stBadge = '<span style="background:#E0F2FE; color:#0369A1; padding:2px 8px; border-radius:999px; font-weight:800; font-size:0.75rem;">UPCOMING</span>';
          } else {
            stBadge = '<span style="background:#DCFCE7; color:#166534; padding:2px 8px; border-radius:999px; font-weight:800; font-size:0.75rem;">ACTIVE</span>';
          }

          const tc = String(s.target_classes || 'ALL').trim().toUpperCase() || 'ALL';
          const nextAction = isClosed ? 'active' : 'closed';
          const togLbl = nextAction === 'closed' ? '🔒 Close' : '🔓 Reopen';
          const assignLbl = tc === 'ALL' ? '👥 Assign All' : '👥 Assign Class';
          const dateWarn = (!sdOk || !edOk)
            ? '<br><span style="font-size:0.72rem; color:#DC2626; font-weight:700;">⚠️ Click Edit &amp; Update to fix date format</span>'
            : '';

          const actionsHtml = isAdmin
            ? \`<div class="action-btn-group">
                <button type="button" class="sim-btn btn-mini btn-edit-sess" data-idx="\${idx}" style="background:#1F5FA8; color:#FFF;">✏️ Edit</button>
                <button type="button" class="sim-btn btn-mini btn-tog-sess" data-sc="\${escHtml(s.session_code)}" data-st="\${nextAction}" style="background:#0B2A4A; color:#FFF;">\${togLbl}</button>
                <button type="button" class="sim-btn btn-mini btn-assign-sess" data-idx="\${idx}" style="background:#0F766E; color:#FFF;">\${assignLbl}</button>
                <button type="button" class="sim-btn btn-mini btn-remove-sess" data-sc="\${escHtml(s.session_code)}" style="background:#DC2626; color:#FFF;">🗑️ Remove</button>
              </div>\`
            : '<span style="font-size:0.78rem; color:#64748B;">Admin Only</span>';

          return \`<tr>
            <td><strong>\${escHtml(s.session_code)}</strong></td>
            <td>\${escHtml(s.label || s.session_code)}\${dateWarn}</td>
            <td>\${formatTargetClassesBadges(tc)}</td>
            <td>\${escHtml(s.start_date || '-')}</td>
            <td><strong>\${escHtml(s.end_date || '-')}</strong></td>
            <td>\${stBadge}</td>
            <td>\${actionsHtml}</td>
          </tr>\`;
        }).join('');

        if (!isAdmin) return;

        tbSessions.querySelectorAll('.btn-edit-sess').forEach(b => {
          b.addEventListener('click', () => {
            const sObj = cachedSessions[parseInt(b.getAttribute('data-idx'), 10)];
            if (sObj) startEditSession(sObj);
          });
        });

        tbSessions.querySelectorAll('.btn-tog-sess').forEach(b => {
          b.addEventListener('click', async () => {
            const sc = b.getAttribute('data-sc');
            const st = b.getAttribute('data-st');
            sessMsg.style.color = '#1F5FA8';
            sessMsg.textContent = '⏳ Updating session ' + sc + ' to ' + st.toUpperCase() + '...';
            try {
              const res = await postDashApi({ action: 'admin_toggle_session', session_code: sc, status: st });
              sessMsg.style.color = '#166534';
              sessMsg.textContent = '✓ Session ' + (res.session_code || sc) + ' updated to ' + st.toUpperCase() + '.';
              loadDashboard();
            } catch (err) {
              sessMsg.style.color = '#991B1B';
              sessMsg.textContent = '✗ ' + err.message;
            }
          });
        });

        tbSessions.querySelectorAll('.btn-assign-sess').forEach(b => {
          b.addEventListener('click', async () => {
            const sObj = cachedSessions[parseInt(b.getAttribute('data-idx'), 10)];
            if (!sObj) return;
            const tc = String(sObj.target_classes || 'ALL').trim().toUpperCase() || 'ALL';
            const scopeDesc = tc === 'ALL' ? 'ALL registered students' : ('students in class(es): ' + tc);
            if (!confirm('Assign ' + scopeDesc + ' to Academic Session "' + sObj.session_code + '" (overwriting old registration codes / previous sessions)?')) return;
            sessMsg.style.color = '#1F5FA8';
            sessMsg.textContent = '⏳ Assigning ' + scopeDesc + ' to ' + sObj.session_code + '...';
            try {
              const res = await postDashApi({
                action: 'admin_assign_all_session',
                session_code: sObj.session_code,
                target_classes: tc,
                overwrite: true,
                link_unlinked_codes: tc === 'ALL'
              });
              sessMsg.style.color = '#166534';
              sessMsg.textContent = '✓ ' + (res.message || ('Assigned ' + res.assigned + ' student(s) to ' + res.session_code + '.'));
              loadDashboard();
            } catch (err) {
              sessMsg.style.color = '#991B1B';
              sessMsg.textContent = '✗ ' + err.message;
            }
          });
        });

        tbSessions.querySelectorAll('.btn-remove-sess').forEach(b => {
          b.addEventListener('click', async () => {
            const sc = b.getAttribute('data-sc');
            if (!confirm('Remove Academic Session "' + sc + '"?\\n\\nThis deletes the session row and unlinks its session reference from Users and Access_Codes (student accounts and progress records are NOT deleted).')) return;
            sessMsg.style.color = '#1F5FA8';
            sessMsg.textContent = '⏳ Removing Academic Session ' + sc + '...';
            try {
              const res = await postDashApi({ action: 'admin_remove_session', session_code: sc });
              sessMsg.style.color = '#166534';
              sessMsg.textContent = '✓ Removed session ' + (res.deleted || sc) + ' (unlinked ' + (res.unlinkedUsers || 0) + ' student(s) and ' + (res.unlinkedCodes || 0) + ' access code(s)).';
              if (sessOrigInput.value === sc || normalizeSessionCodeClient(sessOrigInput.value) === normalizeSessionCodeClient(sc)) {
                resetSessionFormToAdd(false);
              }
              loadDashboard();
            } catch (err) {
              sessMsg.style.color = '#991B1B';
              sessMsg.textContent = '✗ ' + err.message;
            }
          });
        });
      }

      if (acSessionSel) {
        acSessionSel.addEventListener('change', () => {
          const hit = cachedSessions.find(s => normalizeSessionCodeClient(s.session_code) === normalizeSessionCodeClient(acSessionSel.value));
          if (hit && /^\\d{4}-\\d{2}-\\d{2}$/.test(String(hit.end_date || '')) && expInput) {
            expInput.value = hit.end_date + 'T23:59';
          }
        });
      }

      if (btnSaveSess) {
        btnSaveSess.addEventListener('click', async () => {
          if (!isAdmin) return;
          const origSc = (sessOrigInput.value || '').trim();
          const isEditing = !!origSc;
          const session_code = normalizeSessionCodeClient(sessCodeInput.value);
          const label = (sessLabelInput.value || '').trim() || session_code;
          const start_date = (sessStartInput.value || '').trim();
          const end_date = (sessEndInput.value || '').trim();
          const status = sessStatusSel ? sessStatusSel.value : 'active';
          const target_classes = getSelectedTargetClassesFromForm();

          if (!session_code || !start_date || !end_date) {
            sessMsg.style.color = '#991B1B';
            sessMsg.textContent = '✗ Session Code, Start Date, and End Date are required.';
            return;
          }
          if (start_date > end_date) {
            sessMsg.style.color = '#991B1B';
            sessMsg.textContent = '✗ Semester Start Date cannot be later than Semester End Date.';
            return;
          }
          sessCodeInput.value = session_code;
          btnSaveSess.disabled = true;
          sessMsg.style.color = '#1F5FA8';
          sessMsg.textContent = isEditing
            ? ('⏳ Updating academic session ' + session_code + '...')
            : ('⏳ Creating academic session ' + session_code + '...');
          try {
            const res = await postDashApi({
              action: isEditing ? 'admin_edit_session' : 'admin_create_session',
              original_session_code: origSc,
              session_code,
              label,
              start_date,
              end_date,
              status,
              target_classes
            });
            let cascadeInfo = '';
            if ((res.cascadedCodes || 0) > 0 || (res.cascadedUsers || 0) > 0) {
              cascadeInfo = \` (cascaded rename to \${res.cascadedUsers || 0} student(s) & \${res.cascadedCodes || 0} code(s))\`;
            }
            sessMsg.style.color = '#166534';
            sessMsg.textContent = \`✓ Academic Session \${res.session_code} (\${res.start_date} to \${res.end_date}, Target: \${res.target_classes}) saved!\${cascadeInfo}\`;
            resetSessionFormToAdd(false);
            loadDashboard();
          } catch (err) {
            sessMsg.style.color = '#991B1B';
            sessMsg.textContent = '✗ ' + err.message;
          } finally {
            btnSaveSess.disabled = false;
          }
        });
      }

      if (btnQaAssign) {
        btnQaAssign.addEventListener('click', async () => {
          if (!isAdmin) return;
          const sc = qaSessionSel ? normalizeSessionCodeClient(qaSessionSel.value) : '';
          if (!sc) {
            sessMsg.style.color = '#991B1B';
            sessMsg.textContent = '✗ Please select an Academic Session in the Quick Assign bar first.';
            return;
          }
          const selVal = qaTargetSel ? qaTargetSel.value : '__ALL_OVERWRITE__';
          let target_classes = 'ALL';
          let overwrite = true;
          let targetDesc = 'ALL CLASSES (All Students)';

          if (selVal === '__ALL_UNASSIGNED__') {
            target_classes = 'ALL';
            overwrite = false;
            targetDesc = 'ALL CLASSES (Unassigned Students Only)';
          } else if (selVal.startsWith('CLS:')) {
            target_classes = selVal.slice(4);
            overwrite = true;
            targetDesc = 'Class ' + target_classes;
          } else if (selVal === '__CUSTOM__') {
            const customClean = (qaCustomInput ? qaCustomInput.value : '')
              .split(/[,;]+/)
              .map(x => normalizeClassCodeClient(x))
              .filter(Boolean)
              .join(',');
            if (!customClean) {
              sessMsg.style.color = '#991B1B';
              sessMsg.textContent = '✗ Please type at least one Custom Class Code (e.g., DTP2C).';
              return;
            }
            target_classes = customClean;
            overwrite = true;
            targetDesc = 'Class(es) ' + customClean;
          }

          if (!confirm('Assign Academic Session "' + sc + '" to ' + targetDesc + '?')) return;
          btnQaAssign.disabled = true;
          sessMsg.style.color = '#1F5FA8';
          sessMsg.textContent = '⏳ Assigning ' + sc + ' to ' + targetDesc + '...';
          try {
            const res = await postDashApi({
              action: 'admin_assign_all_session',
              session_code: sc,
              target_classes,
              overwrite
            });
            sessMsg.style.color = '#166534';
            sessMsg.textContent = '✓ ' + (res.message || ('Assigned ' + res.assigned + ' student(s) to ' + res.session_code + '.'));
            loadDashboard();
          } catch (err) {
            sessMsg.style.color = '#991B1B';
            sessMsg.textContent = '✗ ' + err.message;
          } finally {
            btnQaAssign.disabled = false;
          }
        });
      }

      // === ADMIN USER CRUD MODAL (ADD / EDIT / ASSIGN ROLE / REMOVE) ===
      const ucmModal = document.getElementById('user-crud-modal');
      const ucmForm = document.getElementById('ucm-form');
      const ucmTitle = document.getElementById('ucm-title');
      const ucmMode = document.getElementById('ucm-mode');
      const ucmOrigEmail = document.getElementById('ucm-orig-email');
      const ucmOrigMatric = document.getElementById('ucm-orig-matric');
      const ucmName = document.getElementById('ucm-name');
      const ucmMatric = document.getElementById('ucm-matric');
      const ucmClass = document.getElementById('ucm-class');
      const ucmEmail = document.getElementById('ucm-email');
      const ucmRole = document.getElementById('ucm-role');
      const ucmStatus = document.getElementById('ucm-status');
      const ucmPw = document.getElementById('ucm-password');
      const ucmPwLabel = document.getElementById('ucm-pw-label');
      const ucmSendMailWrap = document.getElementById('ucm-sendmail-wrap');
      const ucmSendMail = document.getElementById('ucm-sendmail');
      const ucmMsg = document.getElementById('ucm-msg');
      const ucmSaveBtn = document.getElementById('ucm-save');

      function openUserModal(mode, userObj, defaultRole) {
        if (!isAdmin) return;
        ucmMode.value = mode;
        ucmMsg.textContent = '';
        ucmPw.value = '';
        if (mode === 'add') {
          ucmTitle.textContent = defaultRole === 'staff' ? '➕ Add New Staff / Admin' : '➕ Add New User';
          ucmOrigEmail.value = '';
          ucmOrigMatric.value = '';
          ucmName.value = '';
          ucmMatric.value = '';
          ucmClass.value = defaultRole === 'staff' ? 'JKM PMM' : '';
          ucmEmail.value = '';
          ucmRole.value = defaultRole || 'student';
          ucmStatus.value = 'active';
          ucmPwLabel.textContent = 'Password (optional - leave blank to auto-generate)';
          ucmSendMailWrap.style.display = 'flex';
          ucmSendMail.checked = true;
          ucmSaveBtn.textContent = '➕ Create User';
        } else {
          ucmTitle.textContent = '✏️ Edit User & Assign Role';
          ucmOrigEmail.value = userObj.email || '';
          ucmOrigMatric.value = userObj.matric || '';
          ucmName.value = userObj.name || '';
          ucmMatric.value = userObj.matric || '';
          ucmClass.value = userObj.studentClass || '';
          ucmEmail.value = userObj.email || '';
          ucmRole.value = normalizeRoleClient(userObj.role);
          ucmStatus.value = String(userObj.status || 'active').toLowerCase() === 'suspended' ? 'suspended' : 'active';
          ucmPwLabel.textContent = 'New Password (optional - leave blank to keep current password)';
          ucmSendMailWrap.style.display = 'none';
          ucmSaveBtn.textContent = '💾 Save Changes';
        }
        ucmModal.classList.add('open');
        setTimeout(() => ucmName.focus(), 50);
      }

      function closeUserModal() {
        ucmModal.classList.remove('open');
      }

      ['ucm-name', 'ucm-matric', 'ucm-class'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('input', () => {
          const s = el.selectionStart, e = el.selectionEnd;
          const up = el.value.toUpperCase();
          if (el.value !== up) {
            el.value = up;
            if (s != null && e != null) el.setSelectionRange(s, e);
          }
        });
      });

      const btnAddStudent = document.getElementById('btn-add-student');
      const btnAddStaff = document.getElementById('btn-add-staff');
      if (btnAddStudent) btnAddStudent.addEventListener('click', () => openUserModal('add', null, 'student'));
      if (btnAddStaff) btnAddStaff.addEventListener('click', () => openUserModal('add', null, 'staff'));
      document.getElementById('ucm-cancel').addEventListener('click', closeUserModal);
      ucmModal.addEventListener('click', (e) => { if (e.target === ucmModal) closeUserModal(); });

      ucmForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!isAdmin) return;
        const mode = ucmMode.value;
        const payload = {
          action: mode === 'add' ? 'admin_add_user' : 'admin_edit_user',
          actor_email: currentSession.email || '',
          actor_matric: currentSession.matric || '',
          original_email: ucmOrigEmail.value,
          original_matric: ucmOrigMatric.value,
          name: ucmName.value.trim().toUpperCase(),
          matric: ucmMatric.value.trim().toUpperCase(),
          student_class: ucmRole.value === 'student'
            ? ucmClass.value.toUpperCase().replace(/[^A-Z0-9]/g, '')
            : ucmClass.value.trim().toUpperCase(),
          email: ucmEmail.value.trim().toLowerCase(),
          role: ucmRole.value,
          status: ucmStatus.value
        };
        const pwVal = ucmPw.value.trim();
        if (mode === 'add') {
          if (pwVal) payload.password = pwVal;
          payload.send_email = !!ucmSendMail.checked;
        } else if (pwVal) {
          payload.new_password = pwVal;
        }

        ucmSaveBtn.disabled = true;
        ucmMsg.style.color = '#1F5FA8';
        ucmMsg.textContent = mode === 'add' ? '⏳ Creating user account...' : '⏳ Saving user updates...';

        try {
          const res = await postDashApi(payload);
          closeUserModal();
          if (userMgmtMsg) {
            userMgmtMsg.style.color = '#166534';
            userMgmtMsg.textContent = mode === 'add'
              ? \`✓ User \${payload.name} (\${payload.matric}) added as \${payload.role.toUpperCase()}!\` + (res.temp_password ? \` Temporary Password: \${res.temp_password}\` : '')
              : \`✓ Updated \${payload.name} (\${payload.matric}) - Role: \${payload.role.toUpperCase()}, Status: \${payload.status.toUpperCase()}.\`;
          }
          loadDashboard();
        } catch (err) {
          ucmMsg.style.color = '#991B1B';
          ucmMsg.textContent = '✗ ' + err.message;
        } finally {
          ucmSaveBtn.disabled = false;
        }
      });

      function bindUserActionButtons(containerEl) {
        if (!containerEl) return;
        containerEl.querySelectorAll('.btn-admin-reset').forEach(btn => {
          btn.addEventListener('click', async () => {
            const email = btn.getAttribute('data-email');
            const matric = btn.getAttribute('data-matric');
            const sendMail = confirm(\`Reset password for \${matric} (\${email})?\\n\\nClick OK to email a temporary password directly to the user (or Cancel to abort).\`);
            if (!sendMail) return;
            try {
              const res = await postDashApi({ action: 'admin_reset_password', email, matric, send_email: true });
              alert(\`✓ Password for \${matric} has been reset!\\nTemporary Password: \${res.temp_password}\\n(Email notification sent if the address is valid.)\`);
            } catch (err) {
              alert('✗ Reset failed: ' + err.message);
            }
          });
        });

        if (!isAdmin) return;

        containerEl.querySelectorAll('.btn-admin-edit').forEach(btn => {
          btn.addEventListener('click', () => {
            const key = btn.getAttribute('data-key');
            const u = allUsersMap[key];
            if (u) openUserModal('edit', u);
          });
        });

        containerEl.querySelectorAll('.btn-admin-delete').forEach(btn => {
          btn.addEventListener('click', async () => {
            const email = btn.getAttribute('data-email');
            const matric = btn.getAttribute('data-matric');
            const name = btn.getAttribute('data-name');
            if (!confirm(\`Permanently remove user \${name} (\${matric} / \${email}) from Google Sheets?\\n\\nThis action cannot be undone.\`)) return;
            if (userMgmtMsg) {
              userMgmtMsg.style.color = '#1F5FA8';
              userMgmtMsg.textContent = \`⏳ Removing \${name} (\${matric})...\`;
            }
            try {
              await postDashApi({
                action: 'admin_delete_user',
                actor_email: currentSession.email || '',
                actor_matric: currentSession.matric || '',
                email,
                matric
              });
              if (userMgmtMsg) {
                userMgmtMsg.style.color = '#166534';
                userMgmtMsg.textContent = \`✓ User \${name} (\${matric}) removed successfully.\`;
              }
              loadDashboard();
            } catch (err) {
              if (userMgmtMsg) { userMgmtMsg.style.color = '#991B1B'; userMgmtMsg.textContent = '✗ ' + err.message; }
              alert('✗ ' + err.message);
            }
          });
        });
      }

      function renderStatusBadge(status) {
        const isSusp = String(status || 'active').toLowerCase() === 'suspended';
        return isSusp
          ? '<span style="background:#FEE2E2; color:#991B1B; padding:2px 7px; border-radius:999px; font-weight:700; font-size:0.72rem;">SUSPENDED</span>'
          : '<span style="background:#DCFCE7; color:#166534; padding:2px 7px; border-radius:999px; font-weight:700; font-size:0.72rem;">ACTIVE</span>';
      }

      function renderUserActions(u, key) {
        const safeEmail = escHtml(u.email || '');
        const safeMatric = escHtml(u.matric || '');
        const safeName = escHtml(u.name || '');
        const resetBtn = \`<button type="button" class="sim-btn btn-mini btn-admin-reset" data-email="\${safeEmail}" data-matric="\${safeMatric}" style="background:#0B2A4A; color:#FFF;">🔑 Reset PW</button>\`;
        if (!isAdmin) return \`<div class="action-btn-group">\${resetBtn}</div>\`;
        const editBtn = \`<button type="button" class="sim-btn btn-mini btn-admin-edit" data-key="\${escHtml(key)}" style="background:#1F5FA8; color:#FFF;">✏️ Edit / Role</button>\`;
        const canDelete = !isPrimaryAdminUser(u) && !isSelfUser(u);
        const delBtn = canDelete
          ? \`<button type="button" class="sim-btn btn-mini btn-admin-delete" data-email="\${safeEmail}" data-matric="\${safeMatric}" data-name="\${safeName}" style="background:#DC2626; color:#FFF;">🗑️ Remove</button>\`
          : '';
        return \`<div class="action-btn-group">\${editBtn}\${resetBtn}\${delBtn}</div>\`;
      }

      function renderStudentsAndStaff(query = '') {
        allUsersMap = {};
        const q = query.trim().toLowerCase();
        const clsFilter = (filterStudentClass && filterStudentClass.value) ? filterStudentClass.value : '';
        const filtered = allStudents
          .filter(s => {
            if (clsFilter && normalizeClassCodeClient(s.studentClass) !== clsFilter) return false;
            if (!q) return true;
            return String(s.name).toLowerCase().includes(q) ||
              String(s.matric).toLowerCase().includes(q) ||
              String(s.studentClass).toLowerCase().includes(q) ||
              String(s.accessCode || '').toLowerCase().includes(q);
          })
          .sort((a, b) => String(a.matric || '').localeCompare(String(b.matric || ''), undefined, { numeric: true, sensitivity: 'base' }));

        if (allStudents.length === 0) {
          studentsTbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:#5B6675;">No registered students yet.</td></tr>';
          paginateItems('pager-students', [], 'students', () => renderStudentsAndStaff(filterInput.value));
        } else if (filtered.length === 0) {
          studentsTbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:#5B6675;">No students match your search query.</td></tr>';
          paginateItems('pager-students', [], 'students', () => renderStudentsAndStaff(filterInput.value));
        } else {
          const { slice, startIdx } = paginateItems('pager-students', filtered, 'students', () => renderStudentsAndStaff(filterInput.value));
          studentsTbody.innerHTML = slice.map((s, idx) => {
            const absIdx = startIdx + idx;
            const key = 'stu_' + absIdx + '_' + (s.email || s.matric);
            allUsersMap[key] = s;
            const sessTag = s.accessCode
              ? \`<br><span style="font-size:0.72rem; color:#7C3AED; font-weight:700;">📅 \${escHtml(s.accessCode)}</span>\`
              : '';
            return \`
            <tr>
              <td>\${absIdx + 1}</td>
              <td><strong>\${escHtml(s.matric)}</strong></td><td>\${escHtml(s.name)}</td>
              <td>\${escHtml(s.email || '-')}</td><td><strong>\${escHtml(s.studentClass || '-')}</strong>\${sessTag}</td>
              <td>\${renderStatusBadge(s.status)}</td>
              <td>\${renderUserActions(s, key)}</td>
            </tr>\`;
          }).join('');
          bindUserActionButtons(studentsTbody);
        }

        if (allStaff.length === 0) {
          staffTbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:#5B6675;">No registered admin or staff accounts found.</td></tr>';
        } else {
          staffTbody.innerHTML = allStaff.map((u, idx) => {
            const key = 'stf_' + idx + '_' + (u.email || u.matric);
            allUsersMap[key] = u;
            const roleBadges = String(u.role || 'staff').split(',').map(r => r.trim().toUpperCase()).filter(Boolean).map(r => {
              const bg = r === 'ADMIN' ? '#FEF3C7' : '#DBEAFE';
              const fg = r === 'ADMIN' ? '#92400E' : '#1E40AF';
              return \`<span style="background:\${bg}; color:\${fg}; padding:2px 7px; border-radius:999px; font-weight:700; font-size:0.72rem; margin-right:4px;">\${escHtml(r)}</span>\`;
            }).join('');
            return \`
            <tr>
              <td>\${idx + 1}</td>
              <td><strong>\${escHtml(u.matric)}</strong></td><td>\${escHtml(u.name)}</td>
              <td>\${escHtml(u.email || '-')}</td><td>\${escHtml(u.studentClass || 'JKM PMM')}</td>
              <td>\${roleBadges} \${renderStatusBadge(u.status)}</td>
              <td>\${renderUserActions(u, key)}</td>
            </tr>\`;
          }).join('');
          bindUserActionButtons(staffTbody);
        }
      }

      if (filterStudentClass) {
        filterStudentClass.addEventListener('change', () => {
          pagerState.students.page = 1;
          renderStudentsAndStaff(filterInput.value);
        });
      }

      function renderRecordsTable(query = '') {
        const q = query.trim().toLowerCase();
        const filtered = allRecords.filter(r =>
          String(r.matric).toLowerCase().includes(q) ||
          String(r.name).toLowerCase().includes(q) ||
          String(r.studentClass).toLowerCase().includes(q) ||
          String(r.topic).toLowerCase().includes(q)
        ).slice().reverse();
        if (allRecords.length === 0) {
          tbRecords.innerHTML = '<tr><td colspan="7" style="text-align:center; color:#5B6675;">No quiz or progress submissions yet.</td></tr>';
          paginateItems('pager-records', [], 'records', () => renderRecordsTable(filterRecordInput.value));
        } else if (filtered.length === 0) {
          tbRecords.innerHTML = '<tr><td colspan="7" style="text-align:center; color:#5B6675;">No records match your search query.</td></tr>';
          paginateItems('pager-records', [], 'records', () => renderRecordsTable(filterRecordInput.value));
        } else {
          const { slice } = paginateItems('pager-records', filtered, 'records', () => renderRecordsTable(filterRecordInput.value));
          tbRecords.innerHTML = slice.map(r => {
            const progDisplay = String(r.progress == null ? '' : r.progress).includes('%') ? r.progress : (r.progress + '%');
            return \`
            <tr>
              <td style="white-space:nowrap;">\${escHtml(formatMyTimestamp(r.timestamp))}</td><td><strong>\${escHtml(String(r.matric || '').toUpperCase())}</strong></td>
              <td>\${escHtml(String(r.name || '').toUpperCase())}</td><td>\${escHtml(String(r.studentClass || '').toUpperCase())}</td>
              <td>\${escHtml(r.topic)}</td><td>\${escHtml(progDisplay)}</td><td><strong>\${escHtml(r.score)}</strong></td>
            </tr>\`;
          }).join('');
        }
      }

      function renderChatbotLogs() {
        if (!tbChatbot) return;
        const stFilter = (filterCbStatus && filterCbStatus.value) ? filterCbStatus.value.toUpperCase() : '';
        const q = (filterCbQuery && filterCbQuery.value) ? filterCbQuery.value.trim().toLowerCase() : '';
        let ansCnt = 0, unansCnt = 0, blkCnt = 0;
        allChatbotLogs.forEach(l => {
          const st = String(l.status || '').toUpperCase();
          if (st === 'ANSWERED' || st === 'ANSWERED_AI') ansCnt++;
          else if (st === 'UNANSWERED') unansCnt++;
          else if (st.indexOf('BLOCKED') === 0) blkCnt++;
        });
        const kTot = document.getElementById('cb-kpi-total');
        const kAns = document.getElementById('cb-kpi-answered');
        const kUna = document.getElementById('cb-kpi-unanswered');
        const kBlk = document.getElementById('cb-kpi-blocked');
        if (kTot) kTot.textContent = allChatbotLogs.length;
        if (kAns) kAns.textContent = ansCnt;
        if (kUna) kUna.textContent = unansCnt;
        if (kBlk) kBlk.textContent = blkCnt;

        const filtered = allChatbotLogs.filter(l => {
          const st = String(l.status || '').toUpperCase();
          if (stFilter && st !== stFilter) return false;
          if (!q) return true;
          const hay = (String(l.matric || '') + ' ' + String(l.name || '') + ' ' + String(l.studentClass || '') + ' ' + String(l.question || '') + ' ' + String(l.matchedTopic || '') + ' ' + String(l.page || '')).toLowerCase();
          return hay.indexOf(q) !== -1;
        });

        if (allChatbotLogs.length === 0) {
          tbChatbot.innerHTML = '<tr><td colspan="7" style="text-align:center; color:#5B6675;">No student chatbot questions logged yet (ensure latest Code.gs is deployed).</td></tr>';
          paginateItems('pager-chatbot', [], 'chatbot', renderChatbotLogs);
          return;
        }
        if (filtered.length === 0) {
          tbChatbot.innerHTML = '<tr><td colspan="7" style="text-align:center; color:#5B6675;">No chatbot logs match your filter.</td></tr>';
          paginateItems('pager-chatbot', [], 'chatbot', renderChatbotLogs);
          return;
        }
        const { slice: cbSlice } = paginateItems('pager-chatbot', filtered, 'chatbot', renderChatbotLogs);
        tbChatbot.innerHTML = cbSlice.map(l => {
          const st = String(l.status || 'ANSWERED').toUpperCase();
          let bg = '#DCFCE7', fg = '#166534';
          if (st === 'UNANSWERED') { bg = '#FEF3C7'; fg = '#92400E'; }
          else if (st.indexOf('BLOCKED') === 0) { bg = '#FEE2E2'; fg = '#991B1B'; }
          return \`<tr>
            <td style="white-space:nowrap; font-size:0.8rem;">\${escHtml(formatMyTimestamp(l.timestamp))}</td>
            <td><strong>\${escHtml(String(l.matric || 'GUEST').toUpperCase())}</strong><br><span style="font-size:0.78rem; color:#475569;">\${escHtml(String(l.name || '').toUpperCase())}\${l.studentClass ? (' (' + escHtml(String(l.studentClass).toUpperCase()) + ')') : ''}</span></td>
            <td style="font-size:0.8rem;">\${escHtml(l.page || '-')}</td>
            <td style="max-width:260px; font-weight:600; color:#0F172A;">\${escHtml(l.question || '-')}</td>
            <td><span style="background:\${bg}; color:\${fg}; padding:2px 8px; border-radius:999px; font-weight:700; font-size:0.73rem; white-space:nowrap;">\${escHtml(st)}</span></td>
            <td style="font-size:0.8rem;">\${escHtml(l.matchedTopic || '-')}</td>
            <td style="font-size:0.8rem; color:#475569; max-width:220px;">\${escHtml(l.botReply || '-')}</td>
          </tr>\`;
        }).join('');
      }

      if (filterCbStatus) filterCbStatus.addEventListener('change', renderChatbotLogs);
      if (filterCbQuery) filterCbQuery.addEventListener('input', renderChatbotLogs);

      function renderLoginLogs() {
        if (!tbLoginLogs) return;
        const stFilter = (filterLlStatus && filterLlStatus.value) ? filterLlStatus.value : '';
        const q = (filterLlQuery && filterLlQuery.value) ? filterLlQuery.value.trim().toLowerCase() : '';
        let failCnt = 0, okCnt = 0, pwCnt = 0, nfCnt = 0;
        allLoginLogs.forEach(l => {
          const st = String(l.status || '').toUpperCase();
          const rsn = String(l.reason || '').toLowerCase();
          if (st === 'FAILED') {
            failCnt++;
            if (rsn.indexOf('incorrect password') !== -1) pwCnt++;
            if (rsn.indexOf('not found') !== -1) nfCnt++;
          } else if (st === 'SUCCESS') {
            okCnt++;
          }
        });
        const setK = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
        setK('ll-kpi-total', allLoginLogs.length);
        setK('ll-kpi-failed', failCnt);
        setK('ll-kpi-pw', pwCnt);
        setK('ll-kpi-notfound', nfCnt);
        setK('ll-kpi-ok', okCnt);

        const filtered = allLoginLogs.filter(l => {
          const st = String(l.status || '').toUpperCase();
          const rsn = String(l.reason || '').toLowerCase();
          if (stFilter === 'FAILED' && st !== 'FAILED') return false;
          if (stFilter === 'SUCCESS' && st !== 'SUCCESS') return false;
          if (stFilter === 'WRONG_PW' && rsn.indexOf('incorrect password') === -1) return false;
          if (stFilter === 'NOT_FOUND' && rsn.indexOf('not found') === -1) return false;
          if (stFilter === 'CODE_TAC' && !(rsn.indexOf('code') !== -1 || rsn.indexOf('tac') !== -1 || rsn.indexOf('session') !== -1 || rsn.indexOf('expired') !== -1)) return false;
          if (!q) return true;
          const hay = (String(l.identifier || '') + ' ' + String(l.reason || '') + ' ' + String(l.matchedName || '') + ' ' + String(l.matchedClass || '') + ' ' + String(l.action || '')).toLowerCase();
          return hay.indexOf(q) !== -1;
        });

        if (allLoginLogs.length === 0) {
          tbLoginLogs.innerHTML = '<tr><td colspan="6" style="text-align:center; color:#5B6675;">No login or registration attempts logged yet (deploy latest Code.gs as New version to start recording).</td></tr>';
          paginateItems('pager-login', [], 'login', renderLoginLogs);
          return;
        }
        if (filtered.length === 0) {
          tbLoginLogs.innerHTML = '<tr><td colspan="6" style="text-align:center; color:#5B6675;">No login attempts match your current filter.</td></tr>';
          paginateItems('pager-login', [], 'login', renderLoginLogs);
          return;
        }
        const { slice: llSlice } = paginateItems('pager-login', filtered, 'login', renderLoginLogs);
        tbLoginLogs.innerHTML = llSlice.map(l => {
          const st = String(l.status || 'FAILED').toUpperCase();
          const isFail = st === 'FAILED';
          const bg = isFail ? '#FEE2E2' : '#DCFCE7';
          const fg = isFail ? '#991B1B' : '#166534';
          const matched = l.matchedName
            ? '<strong>' + escHtml(String(l.matchedName).toUpperCase()) + '</strong>' + (l.matchedClass ? ('<br><span style="font-size:0.78rem; color:#475569;">' + escHtml(String(l.matchedClass).toUpperCase()) + '</span>') : '')
            : '<span style="color:#94A3B8; font-size:0.8rem;">-</span>';
          return \`<tr>
            <td style="white-space:nowrap; font-size:0.8rem;">\${escHtml(formatMyTimestamp(l.timestamp))}</td>
            <td style="font-size:0.8rem; font-weight:700;">\${escHtml(l.action || 'login')}</td>
            <td style="font-family:monospace; font-size:0.84rem; font-weight:700; color:#0B2A4A;">\${escHtml(l.identifier || '-')}</td>
            <td><span style="background:\${bg}; color:\${fg}; padding:2px 8px; border-radius:999px; font-weight:700; font-size:0.73rem;">\${escHtml(st)}</span></td>
            <td style="font-size:0.83rem; color:\${isFail ? '#991B1B' : '#166534'}; font-weight:600;">\${escHtml(l.reason || '-')}</td>
            <td>\${matched}</td>
          </tr>\`;
        }).join('');
      }

      if (filterLlStatus) filterLlStatus.addEventListener('change', renderLoginLogs);
      if (filterLlQuery) filterLlQuery.addEventListener('input', renderLoginLogs);
      const btnExportLl = document.getElementById('btn-export-login-csv');
      if (btnExportLl) {
        btnExportLl.addEventListener('click', () => {
          if (!allLoginLogs.length) return alert('No login logs to export yet.');
          const rows = [['Timestamp', 'Action', 'Identifier', 'Status', 'Reason', 'Matched Name', 'Matched Class', 'Role']];
          allLoginLogs.forEach(l => {
            rows.push([formatMyTimestamp(l.timestamp), l.action || '', l.identifier || '', l.status || '', l.reason || '', l.matchedName || '', l.matchedClass || '', l.role || '']);
          });
          const csv = rows.map(r => r.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\\n');
          const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'DJJ20263_Login_Logs_' + new Date().toISOString().slice(0, 10) + '.csv';
          a.click();
        });
      }
      const btnExportCb = document.getElementById('btn-export-chatbot-csv');
      if (btnExportCb) {
        btnExportCb.addEventListener('click', () => {
          if (!allChatbotLogs.length) return alert('No chatbot logs to export yet.');
          const rows = [['Timestamp', 'Email', 'Name', 'Matric', 'Class', 'Page', 'Question', 'Status', 'Matched Topic', 'Bot Reply Summary']];
          allChatbotLogs.forEach(l => {
            rows.push([formatMyTimestamp(l.timestamp), l.email || '', l.name || '', l.matric || '', l.studentClass || '', l.page || '', l.question || '', l.status || '', l.matchedTopic || '', l.botReply || '']);
          });
          const csv = rows.map(r => r.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\\n');
          const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'DJJ20263_Chatbot_Logs_' + new Date().toISOString().slice(0, 10) + '.csv';
          a.click();
        });
      }

      function loadDashboard() {
        const url = urlInput.value.trim();
        if (!url || !url.startsWith('http')) {
          statusEl.style.color = '#991B1B';
          statusEl.textContent = '✗ Please enter a valid Google Apps Script Web App URL.';
          return;
        }
        EETTracker.setScriptUrl(url);
        statusEl.style.color = '#1F5FA8';
        statusEl.textContent = '⏳ Loading live data from Google Sheets...';

        EETTracker.fetchDashboardData()
          .then(data => {
            if (data && data.unauthorized) {
              throw new Error('Session not verified by the server. Please Logout and log in again ONLINE as Staff/Admin (offline login cannot load student data).');
            }
            if (!data || !data.ok) throw new Error((data && data.error) || 'Invalid server response');
            const rawUsers = data.users || data.students || [];
            allStaff = rawUsers.filter(isStaffUser);
            allStudents = rawUsers.filter(u => !isStaffUser(u));
            allRecords = data.records || [];
            if (typeof data.codes === 'undefined') {
              acMsg.style.color = '#B45309';
              acMsg.textContent = '⚠️ Your Apps Script deployment is running an older version (missing Access_Codes tab). Copy Code.gs from Section 6 and deploy a New version!';
              allCodes = [];
            } else {
              allCodes = data.codes || [];
            }

            activeClassCounts = {};
            allStudents.forEach(s => {
              if (String(s.status || 'active').toLowerCase() === 'suspended') return;
              const norm = normalizeClassCodeClient(s.studentClass);
              if (!norm || norm === 'JKM' || norm === 'JKMPMM') return;
              activeClassCounts[norm] = (activeClassCounts[norm] || 0) + 1;
            });
            const classNames = Object.keys(activeClassCounts).sort();
            document.getElementById('kpi-students').textContent = allStudents.length;
            document.getElementById('kpi-records').textContent = allRecords.length;
            document.getElementById('kpi-classes').textContent = classNames.length;
            const clsListEl = document.getElementById('kpi-classes-list');
            if (clsListEl) {
              clsListEl.textContent = classNames.length ? classNames.map(c => \`\${c} (\${activeClassCounts[c]})\`).join(' • ') : 'No active classes';
            }
            if (filterStudentClass) {
              const prevCls = filterStudentClass.value;
              filterStudentClass.innerHTML = '<option value="">All Classes (' + allStudents.length + ')</option>' +
                classNames.map(c => '<option value="' + escHtml(c) + '">' + escHtml(c) + ' (' + activeClassCounts[c] + ')</option>').join('');
              if (prevCls && classNames.includes(prevCls)) filterStudentClass.value = prevCls;
            }

            updateClassSuggestionsUI();
            renderSessionsTable(data.sessions || []);
            allChatbotLogs = data.chatbotLogs || [];
            renderChatbotLogs();
            allLoginLogs = data.loginLogs || [];
            renderLoginLogs();
            renderCodesTable();
            renderStudentsAndStaff(filterInput.value);
            renderRecordsTable(filterRecordInput.value);

            statusEl.style.color = '#166534';
            statusEl.textContent = \`✓ Synced successfully! (\${allStudents.length} students, \${allStaff.length} admin/staff, \${(data.sessions || []).length} session(s), \${allRecords.length} quiz/progress records)\`;
            if (acMsg && acMsg.textContent && acMsg.textContent.includes('Refreshing list')) {
              acMsg.textContent = acMsg.textContent.replace('Refreshing list...', 'List updated!');
            }
          })
          .catch(err => {
            statusEl.style.color = '#991B1B';
            statusEl.textContent = '✗ Failed to load data: ' + (err && err.message ? err.message : err);
          });
      }

      // === Admin-only Idle Auto-Logout Period ===
      const idleCard = document.getElementById('idle-logout-card');
      const idleInput = document.getElementById('idle-min');
      const idleMsg = document.getElementById('idle-msg');
      const idleSaveBtn = document.getElementById('btn-save-idle');
      if (isAdmin && idleCard) {
        idleCard.style.display = 'block';
        if (window.EETAuth && window.EETAuth.getIdleMinutes) idleInput.value = window.EETAuth.getIdleMinutes();
        const idleUrl = EETTracker.getScriptUrl();
        if (idleUrl && idleUrl.startsWith('https://script.google.com/')) {
          fetch(\`\${idleUrl}?action=get_settings\`)
            .then(r => r.json())
            .then(res => {
              if (res && res.ok && res.idle_logout_min) {
                idleInput.value = res.idle_logout_min;
                if (window.EETAuth && window.EETAuth.setIdleMinutes) window.EETAuth.setIdleMinutes(res.idle_logout_min);
              }
              if (res && res.ok && res.topic_locks && typeof applyTopicLockUi === 'function') {
                applyTopicLockUi(res.topic_locks);
                if (window.EETAuth && window.EETAuth.setTopicLocks) window.EETAuth.setTopicLocks(res.topic_locks);
              }
            })
            .catch(() => {});
        }
        idleSaveBtn.addEventListener('click', async () => {
          const minutes = parseInt(idleInput.value, 10);
          if (isNaN(minutes) || minutes < 5 || minutes > 1440) {
            idleMsg.style.color = '#991B1B';
            idleMsg.textContent = '✗ Please enter a whole number of minutes between 5 and 1440.';
            return;
          }
          idleSaveBtn.disabled = true;
          idleMsg.style.color = '#1F5FA8';
          idleMsg.textContent = '⏳ Saving auto-logout period...';
          try {
            const res = await postDashApi({
              action: 'admin_set_idle_timeout',
              actor_email: currentSession.email || '',
              actor_matric: currentSession.matric || '',
              minutes
            });
            if (window.EETAuth && window.EETAuth.setIdleMinutes) window.EETAuth.setIdleMinutes(res.idle_logout_min);
            idleMsg.style.color = '#166534';
            idleMsg.textContent = \`✓ Auto-logout period set to \${res.idle_logout_min} minutes.\`;
          } catch (err) {
            idleMsg.style.color = '#991B1B';
            idleMsg.textContent = '✗ ' + err.message;
          } finally {
            idleSaveBtn.disabled = false;
          }
        });
      }

      // === Admin-only Topic Lock / Unlock Control ===
      const tlCard = document.getElementById('sec-topic-lock');
      const tlMode = document.getElementById('tl-master-mode');
      const tlBadge = document.getElementById('tl-mode-badge');
      const tlSelects = {
        '2': document.getElementById('tl-t2'),
        '3': document.getElementById('tl-t3'),
        '4': document.getElementById('tl-t4'),
        '5': document.getElementById('tl-t5')
      };
      const tlSaveBtn = document.getElementById('btn-save-topic-locks');
      const tlUnlockAllBtn = document.getElementById('btn-tl-unlock-all');
      const tlSeqResetBtn = document.getElementById('btn-tl-seq-reset');
      const tlMsg = document.getElementById('tl-msg');

      function applyTopicLockUi(cfg) {
        if (!cfg || !tlMode) return;
        tlMode.value = cfg.mode === 'open' ? 'open' : 'sequential';
        ['2', '3', '4', '5'].forEach(k => {
          if (tlSelects[k]) tlSelects[k].value = (cfg.topics && cfg.topics[k]) ? cfg.topics[k] : 'auto';
        });
        if (tlBadge) {
          const isOpen = tlMode.value === 'open';
          tlBadge.textContent = isOpen ? 'MODE: OPEN ACCESS (ALL UNLOCKED)' : 'MODE: SEQUENTIAL LOCK';
          tlBadge.style.background = isOpen ? '#DCFCE7' : '#FEF3C7';
          tlBadge.style.color = isOpen ? '#166534' : '#92400E';
        }
      }

      if (isAdmin && tlCard) {
        tlCard.style.display = 'block';
        if (window.EETAuth && window.EETAuth.getTopicLocks) {
          applyTopicLockUi(window.EETAuth.getTopicLocks());
        }
      }

      if (tlMode) {
        tlMode.addEventListener('change', () => {
          applyTopicLockUi({
            mode: tlMode.value,
            topics: {
              '2': tlSelects['2'] ? tlSelects['2'].value : 'auto',
              '3': tlSelects['3'] ? tlSelects['3'].value : 'auto',
              '4': tlSelects['4'] ? tlSelects['4'].value : 'auto',
              '5': tlSelects['5'] ? tlSelects['5'].value : 'auto'
            }
          });
        });
      }

      async function saveTopicLocks(customCfg) {
        if (!tlSaveBtn || !tlMsg) return;
        const payloadCfg = customCfg || {
          mode: tlMode ? tlMode.value : 'sequential',
          topics: {
            '2': tlSelects['2'] ? tlSelects['2'].value : 'auto',
            '3': tlSelects['3'] ? tlSelects['3'].value : 'auto',
            '4': tlSelects['4'] ? tlSelects['4'].value : 'auto',
            '5': tlSelects['5'] ? tlSelects['5'].value : 'auto'
          }
        };
        applyTopicLockUi(payloadCfg);
        tlSaveBtn.disabled = true;
        tlMsg.style.color = '#1F5FA8';
        tlMsg.textContent = '⏳ Saving topic lock settings to Google Sheets...';
        try {
          const res = await postDashApi({
            action: 'admin_set_topic_locks',
            topic_locks: payloadCfg
          });
          if (res && res.topic_locks) {
            applyTopicLockUi(res.topic_locks);
            if (window.EETAuth && window.EETAuth.setTopicLocks) window.EETAuth.setTopicLocks(res.topic_locks);
          }
          tlMsg.style.color = '#166534';
          tlMsg.textContent = payloadCfg.mode === 'open'
            ? '✓ Saved! All Topics (1.0 – 5.0) are now UNLOCKED for students (subject to any individual Force Lock).'
            : '✓ Saved! Sequential Topic Lock mode is active (subject to any individual Force Unlock/Lock).';
        } catch (err) {
          tlMsg.style.color = '#991B1B';
          tlMsg.textContent = '✗ ' + err.message;
        } finally {
          tlSaveBtn.disabled = false;
        }
      }

      if (tlSaveBtn) tlSaveBtn.addEventListener('click', () => saveTopicLocks());
      if (tlUnlockAllBtn) tlUnlockAllBtn.addEventListener('click', () => saveTopicLocks({ mode: 'open', topics: { '2': 'auto', '3': 'auto', '4': 'auto', '5': 'auto' } }));
      if (tlSeqResetBtn) tlSeqResetBtn.addEventListener('click', () => saveTopicLocks({ mode: 'sequential', topics: { '2': 'auto', '3': 'auto', '4': 'auto', '5': 'auto' } }));

      document.getElementById('btn-save-gs').addEventListener('click', loadDashboard);
      document.getElementById('btn-reload-all').addEventListener('click', loadDashboard);
      filterInput.addEventListener('input', (e) => { pagerState.students.page = 1; renderStudentsAndStaff(e.target.value); });
      filterRecordInput.addEventListener('input', (e) => { pagerState.records.page = 1; renderRecordsTable(e.target.value); });

      // === PADLET-READY STUDENT PROGRESS REPORT (PDF / PRINT VIEW) ===
      function extractTopicNumFromRec(topicStr) {
        const m = String(topicStr || '').match(/([1-5])/);
        return m ? parseInt(m[1], 10) : 0;
      }
      function extractPctFromRec(progStr, scoreStr) {
        const pM = String(progStr || '').match(/(\d+(?:\.\d+)?)\s*%/);
        if (pM) return Math.min(100, Math.round(parseFloat(pM[1])));
        const pN = parseFloat(progStr);
        if (!isNaN(pN) && pN >= 0 && pN <= 100) return Math.round(pN);
        const sM = String(scoreStr || '').match(/(\d+(?:\.\d+)?)\s*%/);
        if (sM) return Math.min(100, Math.round(parseFloat(sM[1])));
        return 0;
      }

      function openStudentProgressPdf() {
        if (!allStudents || allStudents.length === 0) {
          alert('No student data loaded yet. Click "Reload All Data" first.');
          return;
        }
        const selectedCls = (filterStudentClass && filterStudentClass.value) ? filterStudentClass.value : '';
        const targetStudents = allStudents
          .filter(s => !selectedCls || normalizeClassCodeClient(s.studentClass) === selectedCls)
          .sort((a, b) => String(a.matric || '').localeCompare(String(b.matric || ''), undefined, { numeric: true, sensitivity: 'base' }));

        if (targetStudents.length === 0) {
          alert('No students found for the selected class filter.');
          return;
        }

        // Aggregate per-student T1..T5 progress and activity counts from allRecords
        const recByMatric = {};
        allRecords.forEach(r => {
          const mat = String(r.matric || '').trim().toUpperCase();
          if (!mat) return;
          if (!recByMatric[mat]) recByMatric[mat] = { count: 0, topics: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }, lastTs: '' };
          recByMatric[mat].count++;
          const tn = extractTopicNumFromRec(r.topic);
          if (tn >= 1 && tn <= 5) {
            const pct = extractPctFromRec(r.progress, r.score);
            if (pct > recByMatric[mat].topics[tn]) recByMatric[mat].topics[tn] = pct;
          }
          if (r.timestamp) recByMatric[mat].lastTs = formatMyTimestamp(r.timestamp);
        });

        let activeCount = 0;
        let sumOverall = 0;
        let totalActivities = 0;

        const rowsData = targetStudents.map((s, idx) => {
          const mat = String(s.matric || '').trim().toUpperCase();
          const info = recByMatric[mat] || { count: 0, topics: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }, lastTs: '' };
          const t = info.topics;
          const overall = Math.round((t[1] + t[2] + t[3] + t[4] + t[5]) / 5);
          if (info.count > 0 || overall > 0) activeCount++;
          sumOverall += overall;
          totalActivities += info.count;

          let statusLbl = 'Not Started', stBg = '#F1F5F9', stFg = '#475569';
          if (overall >= 80) { statusLbl = 'Excellent'; stBg = '#DCFCE7'; stFg = '#166534'; }
          else if (overall >= 40) { statusLbl = 'On Track'; stBg = '#DBEAFE'; stFg = '#1E40AF'; }
          else if (info.count > 0 || overall > 0) { statusLbl = 'In Progress'; stBg = '#FEF3C7'; stFg = '#92400E'; }

          return { idx: idx + 1, matric: mat, name: String(s.name || '').toUpperCase(), cls: String(s.studentClass || '-').toUpperCase(), t, overall, count: info.count, statusLbl, stBg, stFg };
        });

        const avgOverall = rowsData.length ? Math.round(sumOverall / rowsData.length) : 0;
        const notStartedCount = rowsData.length - activeCount;
        const generatedAt = new Date().toLocaleString('en-MY', { dateStyle: 'medium', timeStyle: 'short' });
        const scopeLabel = selectedCls ? ('Class: ' + selectedCls) : 'All Registered Classes';
        const logoAbs = new URL('assets/img/pmm-logo.png', window.location.href).href;

        const tableHtml = rowsData.map(r => {
          const cellPct = (v) => v > 0 ? ('<strong>' + v + '%</strong>') : '<span style="color:#94A3B8;">0%</span>';
          const barColor = r.overall >= 80 ? '#16A34A' : (r.overall >= 40 ? '#2563EB' : (r.overall > 0 ? '#D97706' : '#CBD5E1'));
          return '<tr>' +
            '<td style="text-align:center;">' + r.idx + '</td>' +
            '<td style="font-weight:800; white-space:nowrap;">' + escHtml(r.matric) + '</td>' +
            '<td style="font-weight:600;">' + escHtml(r.name) + '</td>' +
            '<td style="text-align:center; font-weight:700;">' + escHtml(r.cls) + '</td>' +
            '<td style="text-align:center;">' + cellPct(r.t[1]) + '</td>' +
            '<td style="text-align:center;">' + cellPct(r.t[2]) + '</td>' +
            '<td style="text-align:center;">' + cellPct(r.t[3]) + '</td>' +
            '<td style="text-align:center;">' + cellPct(r.t[4]) + '</td>' +
            '<td style="text-align:center;">' + cellPct(r.t[5]) + '</td>' +
            '<td style="min-width:115px;">' +
              '<div style="display:flex; align-items:center; gap:6px;">' +
                '<div style="flex:1; height:8px; background:#E2E8F0; border-radius:999px; overflow:hidden;"><div style="width:' + r.overall + '%; height:100%; background:' + barColor + ';"></div></div>' +
                '<span style="font-weight:800; font-size:11px; min-width:30px; text-align:right;">' + r.overall + '%</span>' +
              '</div>' +
            '</td>' +
            '<td style="text-align:center; font-weight:700;">' + r.count + '</td>' +
            '<td style="text-align:center;"><span style="background:' + r.stBg + '; color:' + r.stFg + '; padding:2px 8px; border-radius:999px; font-weight:800; font-size:10.5px; white-space:nowrap;">' + r.statusLbl + '</span></td>' +
          '</tr>';
        }).join('');

        const win = window.open('', '_blank');
        if (!win) { alert('Popup blocked! Please allow popups for this site to generate the PDF report.'); return; }

        const pdfHtml = '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">' +
          '<title>DJJ20263 Student Progress Report (' + escHtml(scopeLabel) + ')</title>' +
          '<style>' +
            '@page { size: A4 landscape; margin: 11mm; }' +
            'body { font-family: "Segoe UI", Arial, sans-serif; color: #0F172A; margin: 0; padding: 16px; background: #F8FAFC; }' +
            '.no-print { display: flex; justify-content: space-between; align-items: center; background: #0B2A4A; color: #FFF; padding: 10px 16px; border-radius: 8px; margin-bottom: 14px; }' +
            '.no-print button { background: #E0A526; color: #0B2A4A; border: none; border-radius: 6px; padding: 8px 16px; font-weight: 800; font-size: 13px; cursor: pointer; }' +
            '.sheet { background: #FFF; border: 1px solid #CBD5E1; border-radius: 10px; padding: 16px 18px; }' +
            '.hdr { display: flex; align-items: center; justify-content: space-between; border-bottom: 3px solid #0B2A4A; padding-bottom: 10px; margin-bottom: 12px; gap: 12px; }' +
            '.hdr-left { display: flex; align-items: center; gap: 12px; }' +
            '.hdr img { height: 48px; }' +
            '.hdr h1 { margin: 0; font-size: 17px; color: #0B2A4A; }' +
            '.hdr p { margin: 2px 0 0; font-size: 12px; color: #475569; }' +
            '.kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 14px; }' +
            '.kpi { background: #F8FAFC; border: 1px solid #CBD5E1; border-top: 3px solid #1F5FA8; border-radius: 8px; padding: 8px 10px; text-align: center; }' +
            '.kpi-v { font-size: 20px; font-weight: 900; color: #0B2A4A; }' +
            '.kpi-l { font-size: 11px; color: #475569; font-weight: 700; }' +
            'table { width: 100%; border-collapse: collapse; font-size: 11.5px; }' +
            'th { background: #0B2A4A; color: #FFF; padding: 7px 6px; text-align: left; font-weight: 700; }' +
            'td { padding: 6px 6px; border-bottom: 1px solid #E2E8F0; }' +
            'tr:nth-child(even) td { background: #F8FAFC; }' +
            '.ftr { margin-top: 12px; font-size: 10.5px; color: #64748B; display: flex; justify-content: space-between; border-top: 1px solid #E2E8F0; padding-top: 8px; }' +
            '@media print { body { background: #FFF; padding: 0; } .no-print { display: none !important; } .sheet { border: none; padding: 0; } * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; } }' +
          '</style></head><body>' +
          '<div class="no-print"><div><strong>📄 Padlet-Ready Student Progress Report</strong> - Choose "Save as PDF" in the print dialog to upload cleanly to Padlet.</div><button type="button" onclick="window.print()">🖨️ Save as PDF / Print</button></div>' +
          '<div class="sheet">' +
            '<div class="hdr">' +
              '<div class="hdr-left"><img src="' + escHtml(logoAbs) + '" alt="PMM"><div><h1>DJJ20263 Electrical &amp; Electronic Technology - Student Progress Report</h1><p>Politeknik Merlimau Melaka (PMM) &bull; Department of Mechanical Engineering (JKM) &bull; <strong>' + escHtml(scopeLabel) + '</strong></p></div></div>' +
              '<div style="text-align:right; font-size:11.5px; color:#475569;"><strong>Generated:</strong><br>' + escHtml(generatedAt) + '</div>' +
            '</div>' +
            '<div class="kpis">' +
              '<div class="kpi"><div class="kpi-v">' + rowsData.length + '</div><div class="kpi-l">Registered Students</div></div>' +
              '<div class="kpi" style="border-top-color:#16A34A;"><div class="kpi-v" style="color:#166534;">' + activeCount + '</div><div class="kpi-l">Active on ILC (' + Math.round((activeCount / rowsData.length) * 100) + '%)</div></div>' +
              '<div class="kpi" style="border-top-color:#D97706;"><div class="kpi-v" style="color:#92400E;">' + notStartedCount + '</div><div class="kpi-l">Not Yet Started</div></div>' +
              '<div class="kpi" style="border-top-color:#7C3AED;"><div class="kpi-v" style="color:#5B21B6;">' + avgOverall + '%</div><div class="kpi-l">Class Avg Progress (' + totalActivities + ' logs)</div></div>' +
            '</div>' +
            '<table><thead><tr>' +
              '<th style="text-align:center;">#</th><th>Matric No.</th><th>Full Name</th><th style="text-align:center;">Class</th>' +
              '<th style="text-align:center;">T1</th><th style="text-align:center;">T2</th><th style="text-align:center;">T3</th><th style="text-align:center;">T4</th><th style="text-align:center;">T5</th>' +
              '<th>Overall Progress</th><th style="text-align:center;">Logs</th><th style="text-align:center;">Status</th>' +
            '</tr></thead><tbody>' + tableHtml + '</tbody></table>' +
            '<div class="ftr"><span>ILC DJJ20263 - Interactive Learning Course (Politeknik Merlimau Melaka)</span><span>Privacy Notice: Student emails omitted for safe classroom / Padlet display.</span></div>' +
          '</div></body></html>';

        win.document.open();
        win.document.write(pdfHtml);
        win.document.close();
      }

      const btnPdfTop = document.getElementById('btn-top-pdf-report');
      const btnPdfSec = document.getElementById('btn-export-pdf-report');
      if (btnPdfTop) btnPdfTop.addEventListener('click', openStudentProgressPdf);
      if (btnPdfSec) btnPdfSec.addEventListener('click', openStudentProgressPdf);

      document.getElementById('btn-copy-invite').addEventListener('click', () => {
        const url = urlInput.value.trim();
        if (!url || !url.startsWith('https://script.google.com/')) {
          alert('Please paste and save your Google Apps Script Web App URL first!');
          return;
        }
        const base = window.location.origin + window.location.pathname.replace('lecturer_dashboard.html', 'login.html');
        const official = (window.EET_AUTH_CONFIG || {}).DEFAULT_WEB_APP_URL || '';
        if (url !== official) {
          alert('This Web App URL is only used in your own browser. Students always use the official URL in assets/js/auth-config.js, so update DEFAULT_WEB_APP_URL there first.');
          return;
        }
        const invite = base;
        if (navigator.clipboard) {
          navigator.clipboard.writeText(invite).then(() => {
            statusEl.style.color = '#166534';
            statusEl.textContent = '✓ Student Registration Link copied! Share it in your class WhatsApp group.';
          });
        } else {
          prompt('Copy this registration link for students:', invite);
        }
      });

      document.getElementById('btn-copy-codegs').addEventListener('click', () => {
        if (navigator.clipboard) {
          navigator.clipboard.writeText(CODE_GS_SOURCE).then(() => {
            const b = document.getElementById('btn-copy-codegs');
            b.textContent = '✓ Code.gs Copied!';
            setTimeout(() => { b.textContent = '📋 Copy Code.gs'; }, 2200);
          });
        }
      });

      document.getElementById('btn-export-csv').addEventListener('click', () => {
        if (allStudents.length === 0) { alert('No student data to export.'); return; }
        const header = 'Registered At,Matric No,Full Name,Email,Class,Session / Access Code,Last Active';
        const lines = allStudents.map(s => [s.registeredAt, s.matric, '"' + String(s.name).replace(/"/g, '""') + '"', s.email || '', s.studentClass || '', s.accessCode || '', s.lastActive || ''].join(','));
        const blob = new Blob([header + '\\n' + lines.join('\\n')], { type: 'text/csv;charset=utf-8;' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'DJJ20263_Registered_Students.csv';
        a.click();
      });

      document.getElementById('btn-export-records-csv').addEventListener('click', () => {
        if (allRecords.length === 0) { alert('No progress or quiz records to export.'); return; }
        const header = 'Submitted At,Matric No,Student Name,Class,Topic,Progress (%),Score';
        const lines = allRecords.map(r => [formatMyTimestamp(r.timestamp), r.matric, '"' + String(r.name).replace(/"/g, '""') + '"', r.studentClass || '', '"' + String(r.topic).replace(/"/g, '""') + '"', r.progress, '"' + String(r.score).replace(/"/g, '""') + '"'].join(','));
        const blob = new Blob([header + '\\n' + lines.join('\\n')], { type: 'text/csv;charset=utf-8;' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'DJJ20263_Progress_Quiz_Records.csv';
        a.click();
      });

      if (savedUrl) loadDashboard();
    });
  </script>
</body>
</html>`;

fs.writeFileSync(path.join(__dirname, '..', 'lecturer_dashboard.html'), html, 'utf8');
console.log('Generated lecturer_dashboard.html (100% English + Session/Code CRUD + Separate Student/Staff Tables) successfully.');
