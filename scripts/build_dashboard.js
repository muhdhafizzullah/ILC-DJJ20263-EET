const fs = require('fs');
const path = require('path');
const { getHead, getHeader, getFooter, getCommonScripts } = require('./build_helpers');

const codeGsContent = fs.readFileSync(path.join(__dirname, '..', 'google-sheets', 'Code.gs'), 'utf8');

const extraCss = `
  .dash-wrap { max-width: 1260px; width: 100%; margin: 1.5rem auto; padding: 0 1.25rem; flex: 1; }
  .dash-card {
    background: #FFFFFF; border: 1px solid #C9D3E0; border-radius: 12px;
    padding: 1.35rem 1.5rem; margin-bottom: 1.5rem; box-shadow: var(--shadow-sm);
  }
  .dash-card h2 { color: #0B2A4A; font-size: 1.2rem; margin-bottom: 0.75rem; border-bottom: 2px solid #E0A526; padding-bottom: 0.35rem; }
  .kpi-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 1rem; margin-bottom: 1.5rem; }
  .kpi-box {
    background: linear-gradient(135deg, #0B2A4A, #1F5FA8); color: #FFFFFF;
    border-radius: 10px; padding: 1rem 1.2rem; border-bottom: 4px solid #E0A526;
  }
  .kpi-val { font-size: 1.75rem; font-weight: 800; color: #FFE6A8; }
  .kpi-lbl { font-size: 0.82rem; color: #DCE9F7; }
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
  @media (max-width: 560px) { .modal-grid { grid-template-columns: 1fr; } }
`;

const html = `${getHead('Admin Dashboard (Admin Only)', extraCss)}
<body>
  ${getHeader('')}

  <main id="main-content" class="dash-wrap">
    <div class="topic-header">
      <span class="topic-badge" id="dash-role-pill">🛡️ ADMIN ACCESS ONLY &bull; DJJ20263</span>
      <h1 class="topic-title">📊 Admin Dashboard &amp; User Management</h1>
      <p class="topic-meta">Restricted to Course Administrators. Manage dynamic class access codes, add/edit/remove users, assign user roles, and monitor quiz &amp; topic progress directly from Google Sheets.</p>
    </div>

    <!-- 4 Top KPI Cards -->
    <div class="kpi-row">
      <div class="kpi-box"><div class="kpi-val" id="kpi-students">0</div><div class="kpi-lbl">Registered Students</div></div>
      <div class="kpi-box"><div class="kpi-val" id="kpi-records">0</div><div class="kpi-lbl">Quiz &amp; Practice Records</div></div>
      <div class="kpi-box"><div class="kpi-val" id="kpi-classes">0</div><div class="kpi-lbl">Active Classes</div><div id="kpi-classes-list" style="font-size:0.74rem; color:#FDE68A; margin-top:4px; line-height:1.3;"></div></div>
      <div class="kpi-box"><div class="kpi-val" id="kpi-active-codes">0</div><div class="kpi-lbl">Active Access Codes</div></div>
    </div>

    <!-- Section 1: Google Sheets Endpoint Configuration -->
    <section class="dash-card">
      <h2>1. Google Sheets Connection (Apps Script Web App URL)</h2>
      <p style="font-size:0.9rem; color:#4A5B70; margin-bottom:0.75rem;">
        Paste your Google Apps Script <strong>Web App URL</strong> (<code>/exec</code>) below, then click <strong>Save &amp; Load Data</strong>. Share the <strong>Copy Student Registration Link</strong> with your class so students connect automatically to your Google Sheet.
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

    <!-- Section 1A-2: Academic Session & Semester Batch Expiry Manager -->
    <section class="dash-card" style="border-left:5px solid #7C3AED;">
      <h2>📅 Academic Session &amp; Semester Expiry Control (Tab: Academic_Sessions)</h2>
      <p style="font-size:0.9rem; color:#4A5B70; margin-bottom:0.85rem;">
        Define each academic session&rsquo;s <strong>Start Date</strong> and <strong>End Date</strong> (e.g., 14 lecture weeks). Once the semester ends (or if you close the session), all linked Access Codes expire automatically and <strong>students registered under that batch can no longer log in</strong>. Staff &amp; Admin are never affected.
      </p>
      <div class="sim-controls" style="margin-bottom:0.85rem;">
        <div class="sim-field"><label for="sess-code">Session Code</label><input type="text" id="sess-code" value="SESI II : 2026/2027" placeholder="e.g., SESI II : 2026/2027" style="text-transform:uppercase; font-weight:700;"></div>
        <div class="sim-field"><label for="sess-label">Session Description</label><input type="text" id="sess-label" value="SESI II : 2026/2027 (14 Lecture Weeks)" placeholder="e.g., SESI II : 2026/2027 (14 Weeks)"></div>
        <div class="sim-field"><label for="sess-start">Semester Start Date</label><input type="date" id="sess-start"></div>
        <div class="sim-field"><label for="sess-end">Semester End Date</label><input type="date" id="sess-end"></div>
      </div>
      <div style="display:flex; gap:0.6rem; flex-wrap:wrap; margin-bottom:0.75rem;">
        <button type="button" class="sim-btn" id="btn-save-session" style="background:#7C3AED; color:#FFFFFF;">💾 Save Academic Session</button>
        <button type="button" class="sim-btn" id="btn-assign-existing-session" style="background:#0F766E; color:#FFFFFF; font-weight:800;">👥 Assign All Existing Students &amp; Codes to This Session</button>
      </div>
      <div id="sess-msg" style="font-size:0.86rem; font-weight:700; margin-bottom:0.85rem;"></div>
      <div class="eet-table-wrap">
        <table class="eet-table">
          <thead>
            <tr><th>Session Code</th><th>Description</th><th>Start Date</th><th>End Date</th><th>Status</th><th>Action</th></tr>
          </thead>
          <tbody id="tb-sessions">
            <tr><td colspan="6" style="text-align:center; color:#5B6675;">Load live data above to view Academic Sessions.</td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Section 1B: Dynamic Student Access Code Manager -->
    <section class="dash-card" style="border-left:5px solid #E0A526;">
      <h2>🔑 Student Access Code Manager (Tab: Access_Codes)</h2>
      <p style="font-size:0.9rem; color:#4A5B70; margin-bottom:0.85rem;">
        Define your own custom Access Code, class label, linked Academic Session, and expiry date/time. Students can <strong>only register and log in</strong> while their Access Code and linked Academic Session are active.
      </p>
      <div class="sim-controls" style="margin-bottom:0.85rem;">
        <div class="sim-field"><label for="ac-code">Custom Access Code</label><input type="text" id="ac-code" placeholder="e.g., EET-DKM2A" style="text-transform:uppercase; font-weight:700;"></div>
        <div class="sim-field"><label for="ac-label">Label / Class</label><input type="text" id="ac-label" placeholder="e.g., DKM2A Session II 2025/2026"></div>
        <div class="sim-field">
          <label for="ac-session">Academic Session (Optional)</label>
          <select id="ac-session"><option value="">— No Linked Session —</option></select>
        </div>
        <div class="sim-field">
          <label for="ac-exp">Expiry Date &amp; Time</label>
          <input type="datetime-local" id="ac-exp">
        </div>
      </div>
      <button type="button" class="sim-btn" id="btn-create-code" style="background:#E0A526; color:#0B2A4A; margin-bottom:0.75rem;">➕ Create / Update Access Code</button>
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
    <section class="dash-card">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.75rem; margin-bottom:0.85rem;">
        <h2 style="margin:0; border:none; padding:0;">2. 🎓 Registered Students List (Students Only)</h2>
        <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
          <input type="text" id="filter-student" placeholder="Search name / matric / class..." style="padding:0.45rem 0.75rem; border:1px solid #C9D3E0; border-radius:6px; font-size:0.88rem;">
          <button type="button" class="sim-btn admin-only-el" id="btn-add-student" style="background:#16A34A; color:#FFF; display:none;">➕ Add User</button>
          <button type="button" class="sim-btn" id="btn-export-csv" style="background:#0B2A4A; color:#FFF;">📥 Export CSV (Students)</button>
        </div>
      </div>
      <div id="user-mgmt-msg" style="font-size:0.86rem; font-weight:700; margin-bottom:0.6rem;"></div>
      <div class="eet-table-wrap">
        <table class="eet-table">
          <thead>
            <tr><th>#</th><th>Matric No.</th><th>Full Name</th><th>Email</th><th>Class</th><th>Status</th><th>Action</th></tr>
          </thead>
          <tbody id="studentsTbody">
            <tr><td colspan="7" style="text-align:center; color:#5B6675;">Enter your Google Apps Script Web App URL above to load registered students.</td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Section 3: Registered Admin & Staff List (Separate Table) -->
    <section class="dash-card" style="border-left:5px solid #1F5FA8;">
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
    <section class="dash-card">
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
    </section>

    <!-- Section 5: EET Chatbot Question Logs & Guardrail Audit -->
    <section class="dash-card" style="border-left:5px solid #0E7490;">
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
    </section>

    <!-- Section 6: 2-Minute Setup Guide with 1-Click Copy Code.gs -->
    <section class="dash-card">
      <h2>6. ⚙️ Google Sheet Setup Guide (2 Minutes) + <code>Code.gs</code></h2>
      <ol style="margin-left:1.25rem; font-size:0.92rem; line-height:1.65; margin-bottom:1rem;">
        <li>Open <a href="https://sheets.new" target="_blank" rel="noopener">Google Sheets (sheets.new)</a> and name the spreadsheet <strong>DJJ20263_Student_Records_PMM</strong>.</li>
        <li>Click <strong>Extensions &rarr; Apps Script</strong>.</li>
        <li>Delete any existing code, click <strong>📋 Copy Code.gs</strong> below, paste it into the editor, and press <strong>Save (Ctrl+S)</strong>.</li>
        <li>Click <strong>Deploy &rarr; New deployment &rarr; Select type: Web app</strong> &rarr; <em>Execute as: Me</em> &rarr; <em>Who has access: <strong>Anyone</strong></em> &rarr; click <strong>Deploy</strong>.</li>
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
            <label for="ucm-password" id="ucm-pw-label">Password (optional — leave blank to auto-generate)</label>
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
      }

      let allUsersMap = {};
      let allStudents = [];
      let allStaff = [];
      let allRecords = [];
      let allCodes = [];
      let allChatbotLogs = [];
      const tbChatbot = document.getElementById('tb-chatbot-logs');
      const filterCbStatus = document.getElementById('filter-cb-status');
      const filterCbQuery = document.getElementById('filter-cb-query');

      function escHtml(v) {
        return String(v == null ? '' : v)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');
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

      function renderCodesTable() {
        if (!allCodes || allCodes.length === 0) {
          tbCodes.innerHTML = '<tr><td colspan="5" style="text-align:center; color:#5B6675;">No Access Codes created yet. Create your first code above!</td></tr>';
          document.getElementById('kpi-active-codes').textContent = '0';
          return;
        }
        let activeCount = 0;
        tbCodes.innerHTML = allCodes.slice().reverse().map(c => {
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
          const expStr = isNaN(expMs) ? c.expires_at : new Date(expMs).toLocaleString('en-MY');
          return \`<tr>
            <td><strong>\${c.code}</strong>\${c.session_code ? ('<br><span style="font-size:0.74rem; color:#7C3AED; font-weight:700;">📅 ' + escHtml(c.session_code) + '</span>') : ''}</td>
            <td>\${c.label || '-'}</td>
            <td>\${expStr}</td>
            <td>\${badge}</td>
            <td><button type="button" class="sim-btn btn-toggle-code" data-code="\${c.code}" data-next="\${nextState}" style="padding:4px 10px; font-size:0.78rem;">\${btnLbl}</button></td>
          </tr>\`;
        }).join('');
        document.getElementById('kpi-active-codes').textContent = activeCount;

        document.querySelectorAll('.btn-toggle-code').forEach(btn => {
          btn.addEventListener('click', () => {
            const url = EETTracker.getScriptUrl();
            if (!url) return;
            const code = btn.getAttribute('data-code');
            const status = btn.getAttribute('data-next');
            acMsg.style.color = '#1F5FA8';
            acMsg.textContent = '⏳ Updating status for code ' + code + '...';
            fetch(url, {
              method: 'POST',
              headers: { 'Content-Type': 'text/plain; charset=utf-8' },
              body: JSON.stringify({ token: currentSession.token || '', action: 'toggle_code', code, status })
            }).then(r => r.json()).then(res => {
              if (!res || !res.ok) { acMsg.style.color = '#991B1B'; acMsg.textContent = '✗ Failed to update code status.'; return; }
              acMsg.style.color = '#166534';
              acMsg.textContent = '✓ Code ' + code + ' status changed to ' + status.toUpperCase() + '!';
              loadDashboard();
            });
          });
        });
      }

      // Set default expiry picker to +24 hours
      const expInput = document.getElementById('ac-exp');
      if (expInput) {
        const d = new Date(Date.now() + 24 * 3600000);
        const pad = n => String(n).padStart(2, '0');
        expInput.value = \`\${d.getFullYear()}-\${pad(d.getMonth() + 1)}-\${pad(d.getDate())}T\${pad(d.getHours())}:\${pad(d.getMinutes())}\`;
      }

      document.getElementById('btn-create-code').addEventListener('click', () => {
        const url = urlInput.value.trim();
        if (!url || !url.startsWith('https://script.google.com/')) {
          acMsg.style.color = '#991B1B';
          acMsg.textContent = '✗ Please enter and save your Google Apps Script Web App URL in Section 1 first.';
          return;
        }
        EETTracker.setScriptUrl(url);
        const code = document.getElementById('ac-code').value.trim().toUpperCase();
        const label = document.getElementById('ac-label').value.trim() || 'DJJ20263 Class';
        const session_code = (document.getElementById('ac-session') ? document.getElementById('ac-session').value : '').trim().toUpperCase();
        const expVal = expInput ? expInput.value : '';
        if (!code) {
          acMsg.style.color = '#991B1B';
          acMsg.textContent = '✗ Please enter a custom Access Code (e.g., EET-DKM2A).';
          return;
        }
        const expires_at = expVal ? new Date(expVal).toISOString() : new Date(Date.now() + 24 * 3600000).toISOString();
        acMsg.style.color = '#1F5FA8';
        acMsg.textContent = '⏳ Saving access code ' + code + ' to Google Sheet...';
        fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
          body: JSON.stringify({ token: currentSession.token || '', action: 'create_code', code, label, session_code, expires_at })
        })
          .then(r => r.json())
          .then(res => {
            if (!res || !res.ok) {
              acMsg.style.color = '#991B1B';
              acMsg.textContent = '✗ Failed to create code: ' + ((res && res.error) || 'Ensure Apps Script is deployed as a New version.');
              return;
            }
            acMsg.style.color = '#166534';
            acMsg.textContent = '✓ Access Code "' + code + '" saved to Google Sheet! Refreshing list...';
            document.getElementById('ac-code').value = '';
            loadDashboard();
          })
          .catch(() => {
            acMsg.style.color = '#991B1B';
            acMsg.textContent = '✗ Could not reach Apps Script. Verify your Web App URL and deployment.';
          });
      });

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
          ucmPwLabel.textContent = 'Password (optional — leave blank to auto-generate)';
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
          ucmPwLabel.textContent = 'New Password (optional — leave blank to keep current password)';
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

      ucmForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!isAdmin) return;
        const url = EETTracker.getScriptUrl();
        if (!url || !url.startsWith('https://script.google.com/')) {
          ucmMsg.style.color = '#991B1B';
          ucmMsg.textContent = '✗ Please save your Google Apps Script Web App URL in Section 1 first.';
          return;
        }
        const mode = ucmMode.value;
        const payload = {
          token: currentSession.token || '',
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

        fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
          body: JSON.stringify(payload)
        })
          .then(r => r.json())
          .then(res => {
            ucmSaveBtn.disabled = false;
            if (!res || !res.ok) {
              ucmMsg.style.color = '#991B1B';
              const errMsg = (res && res.error) || 'Failed. Ensure the latest Code.gs (Section 5) is deployed as a New version.';
              ucmMsg.textContent = '✗ ' + errMsg;
              return;
            }
            closeUserModal();
            if (userMgmtMsg) {
              userMgmtMsg.style.color = '#166534';
              userMgmtMsg.textContent = mode === 'add'
                ? \`✓ User \${payload.name} (\${payload.matric}) added as \${payload.role.toUpperCase()}!\` + (res.temp_password ? \` Temporary Password: \${res.temp_password}\` : '')
                : \`✓ Updated \${payload.name} (\${payload.matric}) — Role: \${payload.role.toUpperCase()}, Status: \${payload.status.toUpperCase()}.\`;
            }
            loadDashboard();
          })
          .catch(() => {
            ucmSaveBtn.disabled = false;
            ucmMsg.style.color = '#991B1B';
            ucmMsg.textContent = '✗ Connection error. Check Web App URL and re-deploy latest Code.gs if needed.';
          });
      });

      function bindUserActionButtons(containerEl) {
        if (!containerEl) return;
        containerEl.querySelectorAll('.btn-admin-reset').forEach(btn => {
          btn.addEventListener('click', () => {
            const email = btn.getAttribute('data-email');
            const matric = btn.getAttribute('data-matric');
            const sendMail = confirm(\`Reset password for \${matric} (\${email})?\\n\\nClick OK to email a temporary password directly to the user (or Cancel to abort).\`);
            if (!sendMail) return;
            const url = EETTracker.getScriptUrl();
            fetch(url, {
              method: 'POST',
              headers: { 'Content-Type': 'text/plain; charset=utf-8' },
              body: JSON.stringify({ token: currentSession.token || '', action: 'admin_reset_password', email, matric, send_email: true })
            }).then(r => r.json()).then(res => {
              if (res && res.ok) {
                alert(\`✓ Password for \${matric} has been reset!\\nTemporary Password: \${res.temp_password}\\n(Email notification sent if the address is valid.)\`);
              } else {
                alert('✗ Reset failed: ' + ((res && res.error) || 'Server error.'));
              }
            });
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
          btn.addEventListener('click', () => {
            const email = btn.getAttribute('data-email');
            const matric = btn.getAttribute('data-matric');
            const name = btn.getAttribute('data-name');
            if (!confirm(\`Permanently remove user \${name} (\${matric} / \${email}) from Google Sheets?\\n\\nThis action cannot be undone.\`)) return;
            const url = EETTracker.getScriptUrl();
            if (userMgmtMsg) {
              userMgmtMsg.style.color = '#1F5FA8';
              userMgmtMsg.textContent = \`⏳ Removing \${name} (\${matric})...\`;
            }
            fetch(url, {
              method: 'POST',
              headers: { 'Content-Type': 'text/plain; charset=utf-8' },
              body: JSON.stringify({
                token: currentSession.token || '',
                action: 'admin_delete_user',
                actor_email: currentSession.email || '',
                actor_matric: currentSession.matric || '',
                email,
                matric
              })
            }).then(r => r.json()).then(res => {
              if (res && res.ok) {
                if (userMgmtMsg) {
                  userMgmtMsg.style.color = '#166534';
                  userMgmtMsg.textContent = \`✓ User \${name} (\${matric}) removed successfully.\`;
                }
                loadDashboard();
              } else {
                const errText = (res && res.error) || 'Failed to remove user. Ensure latest Code.gs is deployed as a New version.';
                if (userMgmtMsg) { userMgmtMsg.style.color = '#991B1B'; userMgmtMsg.textContent = '✗ ' + errText; }
                alert('✗ ' + errText);
              }
            }).catch(() => {
              alert('✗ Connection error while removing user.');
            });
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
        const filtered = allStudents.filter(s =>
          String(s.name).toLowerCase().includes(q) ||
          String(s.matric).toLowerCase().includes(q) ||
          String(s.studentClass).toLowerCase().includes(q)
        );
        if (allStudents.length === 0) {
          studentsTbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:#5B6675;">No registered students yet.</td></tr>';
        } else if (filtered.length === 0) {
          studentsTbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:#5B6675;">No students match your search query.</td></tr>';
        } else {
          studentsTbody.innerHTML = filtered.map((s, idx) => {
            const key = 'stu_' + idx + '_' + (s.email || s.matric);
            allUsersMap[key] = s;
            return \`
            <tr>
              <td>\${idx + 1}</td>
              <td><strong>\${escHtml(s.matric)}</strong></td><td>\${escHtml(s.name)}</td>
              <td>\${escHtml(s.email || '-')}</td><td>\${escHtml(s.studentClass || '-')}</td>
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

      function renderRecordsTable(query = '') {
        const q = query.trim().toLowerCase();
        const filtered = allRecords.filter(r =>
          String(r.matric).toLowerCase().includes(q) ||
          String(r.name).toLowerCase().includes(q) ||
          String(r.studentClass).toLowerCase().includes(q) ||
          String(r.topic).toLowerCase().includes(q)
        );
        if (allRecords.length === 0) {
          tbRecords.innerHTML = '<tr><td colspan="7" style="text-align:center; color:#5B6675;">No quiz or progress submissions yet.</td></tr>';
        } else if (filtered.length === 0) {
          tbRecords.innerHTML = '<tr><td colspan="7" style="text-align:center; color:#5B6675;">No records match your search query.</td></tr>';
        } else {
          tbRecords.innerHTML = filtered.slice().reverse().map(r => {
            const progDisplay = String(r.progress == null ? '' : r.progress).includes('%') ? r.progress : (r.progress + '%');
            return \`
            <tr>
              <td>\${escHtml(r.timestamp || '-')}</td><td><strong>\${escHtml(String(r.matric || '').toUpperCase())}</strong></td>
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
          return;
        }
        if (filtered.length === 0) {
          tbChatbot.innerHTML = '<tr><td colspan="7" style="text-align:center; color:#5B6675;">No chatbot logs match your filter.</td></tr>';
          return;
        }
        tbChatbot.innerHTML = filtered.map(l => {
          const st = String(l.status || 'ANSWERED').toUpperCase();
          let bg = '#DCFCE7', fg = '#166534';
          if (st === 'UNANSWERED') { bg = '#FEF3C7'; fg = '#92400E'; }
          else if (st.indexOf('BLOCKED') === 0) { bg = '#FEE2E2'; fg = '#991B1B'; }
          return \`<tr>
            <td style="white-space:nowrap; font-size:0.8rem;">\${escHtml(l.timestamp || '-')}</td>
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
      const btnExportCb = document.getElementById('btn-export-chatbot-csv');
      if (btnExportCb) {
        btnExportCb.addEventListener('click', () => {
          if (!allChatbotLogs.length) return alert('No chatbot logs to export yet.');
          const rows = [['Timestamp', 'Email', 'Name', 'Matric', 'Class', 'Page', 'Question', 'Status', 'Matched Topic', 'Bot Reply Summary']];
          allChatbotLogs.forEach(l => {
            rows.push([l.timestamp || '', l.email || '', l.name || '', l.matric || '', l.studentClass || '', l.page || '', l.question || '', l.status || '', l.matchedTopic || '', l.botReply || '']);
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
              acMsg.textContent = '⚠️ Your Apps Script deployment is running an older version (missing Access_Codes tab). Copy Code.gs from Section 5 and deploy a New version!';
              allCodes = [];
            } else {
              allCodes = data.codes || [];
            }
            const allSessions = data.sessions || [];
            if (typeof renderSessionsTable === 'function') renderSessionsTable(allSessions);
            allChatbotLogs = data.chatbotLogs || [];
            renderChatbotLogs();
            const classCounts = {};
            allStudents.forEach(s => {
              if (String(s.status || 'active').toLowerCase() === 'suspended') return;
              const norm = String(s.studentClass || '').replace(/[\\s\\-]+/g, '').toUpperCase();
              if (!norm || norm === 'JKM' || norm === 'JKMPMM') return;
              classCounts[norm] = (classCounts[norm] || 0) + 1;
            });
            const classNames = Object.keys(classCounts).sort();
            document.getElementById('kpi-students').textContent = allStudents.length;
            document.getElementById('kpi-records').textContent = allRecords.length;
            document.getElementById('kpi-classes').textContent = classNames.length;
            const clsListEl = document.getElementById('kpi-classes-list');
            if (clsListEl) {
              clsListEl.textContent = classNames.length ? classNames.map(c => \`\${c} (\${classCounts[c]})\`).join(' • ') : 'No active classes';
            }
            renderCodesTable();
            renderStudentsAndStaff(filterInput.value);
            renderRecordsTable(filterRecordInput.value);
            statusEl.style.color = '#166534';
            statusEl.textContent = \`✓ Synced successfully! (\${allStudents.length} students, \${allStaff.length} admin/staff, \${allRecords.length} quiz/progress records)\`;
            if (acMsg && acMsg.textContent && acMsg.textContent.includes('Refreshing list')) {
              acMsg.textContent = acMsg.textContent.replace('Refreshing list...', 'List updated!');
            }
          })
          .catch(err => {
            statusEl.style.color = '#991B1B';
            statusEl.textContent = '✗ Failed to load data: ' + err;
          });
      }

      // === Academic Session Manager ===
      const tbSessions = document.getElementById('tb-sessions');
      const sessMsg = document.getElementById('sess-msg');
      const acSessionSel = document.getElementById('ac-session');
      let cachedSessions = [];

      function renderSessionsTable(list) {
        cachedSessions = list || [];
        if (acSessionSel) {
          const prev = acSessionSel.value;
          acSessionSel.innerHTML = '<option value="">— No Linked Session —</option>' + cachedSessions.map(s =>
            \`<option value="\${escHtml(s.session_code)}">\${escHtml(s.session_code)} (\${escHtml(s.start_date)} to \${escHtml(s.end_date)})</option>\`
          ).join('');
          if (prev) acSessionSel.value = prev;
        }
        if (!tbSessions) return;
        if (!cachedSessions.length) {
          tbSessions.innerHTML = '<tr><td colspan="6" style="text-align:center; color:#5B6675;">No academic sessions created yet. Add one above to enforce semester expiry.</td></tr>';
          return;
        }
        const todayIso = new Date().toISOString().slice(0, 10);
        tbSessions.innerHTML = cachedSessions.map(s => {
          const isPast = s.end_date && todayIso > s.end_date;
          const isOpen = String(s.status || '').toLowerCase() === 'active' && !isPast;
          const stBadge = isOpen
            ? '<span class="badge-live" style="background:#DCFCE7; color:#166534;">ACTIVE</span>'
            : (isPast
                ? '<span class="badge-live" style="background:#FEE2E2; color:#991B1B;">EXPIRED</span>'
                : '<span class="badge-live" style="background:#FEF3C7; color:#92400E;">CLOSED</span>');
          const nextAction = String(s.status || '').toLowerCase() === 'active' ? 'closed' : 'active';
          const btnLbl = nextAction === 'closed' ? '🔒 Close Batch' : '🔓 Re-open';
          return \`<tr>
            <td><strong>\${escHtml(s.session_code)}</strong></td>
            <td>\${escHtml(s.label)}</td>
            <td>\${escHtml(s.start_date)}</td>
            <td><strong>\${escHtml(s.end_date)}</strong></td>
            <td>\${stBadge}</td>
            <td><button type="button" class="sim-btn btn-tog-sess" data-sc="\${escHtml(s.session_code)}" data-st="\${nextAction}" style="padding:3px 9px; font-size:0.78rem; background:#0B2A4A; color:#FFF;">\${btnLbl}</button></td>
          </tr>\`;
        }).join('');
        tbSessions.querySelectorAll('.btn-tog-sess').forEach(b => {
          b.addEventListener('click', () => {
            const url = urlInput.value.trim();
            const sc = b.getAttribute('data-sc');
            const st = b.getAttribute('data-st');
            fetch(url, {
              method: 'POST',
              headers: { 'Content-Type': 'text/plain; charset=utf-8' },
              body: JSON.stringify({ token: currentSession.token || '', action: 'admin_toggle_session', session_code: sc, status: st })
            }).then(r => r.json()).then(res => {
              if (res && res.ok) {
                sessMsg.style.color = '#166534';
                sessMsg.textContent = '✓ Session ' + sc + ' updated to ' + st.toUpperCase() + '.';
                loadDashboard();
              } else {
                sessMsg.style.color = '#991B1B';
                sessMsg.textContent = '✗ ' + ((res && res.error) || 'Failed to toggle session.');
              }
            });
          });
        });
      }

      if (acSessionSel) {
        acSessionSel.addEventListener('change', () => {
          const hit = cachedSessions.find(s => s.session_code === acSessionSel.value);
          if (hit && hit.end_date && expInput) {
            expInput.value = hit.end_date + 'T23:59';
          }
        });
      }

      const btnSaveSess = document.getElementById('btn-save-session');
      if (btnSaveSess) {
        btnSaveSess.addEventListener('click', () => {
          const url = urlInput.value.trim();
          const session_code = document.getElementById('sess-code').value.trim().toUpperCase();
          const label = document.getElementById('sess-label').value.trim() || session_code;
          const start_date = document.getElementById('sess-start').value;
          const end_date = document.getElementById('sess-end').value;
          if (!url || !session_code || !start_date || !end_date) {
            sessMsg.style.color = '#991B1B';
            sessMsg.textContent = '✗ Session Code, Start Date, and End Date are required.';
            return;
          }
          sessMsg.style.color = '#1F5FA8';
          sessMsg.textContent = '⏳ Saving academic session ' + session_code + '...';
          fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
            body: JSON.stringify({ token: currentSession.token || '', action: 'admin_save_session', session_code, label, start_date, end_date, status: 'active' })
          }).then(r => r.json()).then(res => {
            if (res && res.ok) {
              sessMsg.style.color = '#166534';
              sessMsg.textContent = '✓ Academic Session ' + session_code + ' (' + start_date + ' to ' + end_date + ') saved!';
              document.getElementById('sess-code').value = '';
              document.getElementById('sess-label').value = '';
              loadDashboard();
            } else {
              sessMsg.style.color = '#991B1B';
              sessMsg.textContent = '✗ ' + ((res && res.error) || 'Failed to save session. Redeploy Code.gs as a New version.');
            }
          }).catch(() => {
            sessMsg.style.color = '#991B1B';
            sessMsg.textContent = '✗ Could not reach Apps Script.';
          });
        });
      }

      const btnAssignExisting = document.getElementById('btn-assign-existing-session');
      if (btnAssignExisting) {
        btnAssignExisting.addEventListener('click', () => {
          const url = urlInput.value.trim();
          const session_code = document.getElementById('sess-code').value.trim().toUpperCase();
          const label = document.getElementById('sess-label').value.trim() || session_code;
          const start_date = document.getElementById('sess-start').value;
          const end_date = document.getElementById('sess-end').value;
          if (!url || !session_code || !start_date || !end_date) {
            sessMsg.style.color = '#991B1B';
            sessMsg.textContent = '✗ Please enter Session Code, Start Date, and End Date before assigning existing students.';
            return;
          }
          if (!confirm('Assign all currently registered students and unlinked Access Codes to "' + session_code + '" (' + start_date + ' to ' + end_date + ')?')) return;
          sessMsg.style.color = '#1F5FA8';
          sessMsg.textContent = '⏳ Linking existing students & access codes to ' + session_code + '...';
          fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
            body: JSON.stringify({ token: currentSession.token || '', action: 'admin_assign_existing_to_session', session_code, label, start_date, end_date })
          }).then(r => r.json()).then(res => {
            if (res && res.ok) {
              sessMsg.style.color = '#166534';
              sessMsg.textContent = '✓ Assigned ' + res.updatedStudents + ' registered student(s) and linked ' + res.updatedCodes + ' access code(s) to ' + res.session_code + '!';
              loadDashboard();
            } else {
              sessMsg.style.color = '#991B1B';
              sessMsg.textContent = '✗ ' + ((res && res.error) || 'Failed to assign existing students. Redeploy Code.gs as a New version.');
            }
          }).catch(() => {
            sessMsg.style.color = '#991B1B';
            sessMsg.textContent = '✗ Could not reach Apps Script.';
          });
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
            })
            .catch(() => {});
        }
        idleSaveBtn.addEventListener('click', () => {
          const minutes = parseInt(idleInput.value, 10);
          if (isNaN(minutes) || minutes < 5 || minutes > 1440) {
            idleMsg.style.color = '#991B1B';
            idleMsg.textContent = '✗ Please enter a whole number of minutes between 5 and 1440.';
            return;
          }
          const url = EETTracker.getScriptUrl();
          if (!url || !url.startsWith('https://script.google.com/')) {
            idleMsg.style.color = '#991B1B';
            idleMsg.textContent = '✗ Please save your Google Apps Script Web App URL in Section 1 first.';
            return;
          }
          idleSaveBtn.disabled = true;
          idleMsg.style.color = '#1F5FA8';
          idleMsg.textContent = '⏳ Saving auto-logout period...';
          fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
            body: JSON.stringify({
              token: currentSession.token || '',
              action: 'admin_set_idle_timeout',
              actor_email: currentSession.email || '',
              actor_matric: currentSession.matric || '',
              minutes
            })
          })
            .then(r => r.json())
            .then(res => {
              idleSaveBtn.disabled = false;
              if (!res || !res.ok) {
                idleMsg.style.color = '#991B1B';
                idleMsg.textContent = '✗ ' + ((res && res.error) || 'Failed. Ensure the latest Code.gs (Section 5) is deployed as a New version.');
                return;
              }
              if (window.EETAuth && window.EETAuth.setIdleMinutes) window.EETAuth.setIdleMinutes(res.idle_logout_min);
              idleMsg.style.color = '#166534';
              idleMsg.textContent = \`✓ Auto-logout period set to \${res.idle_logout_min} minutes.\`;
            })
            .catch(() => {
              idleSaveBtn.disabled = false;
              idleMsg.style.color = '#991B1B';
              idleMsg.textContent = '✗ Connection error. Check Web App URL and re-deploy latest Code.gs if needed.';
            });
        });
      }

      document.getElementById('btn-save-gs').addEventListener('click', loadDashboard);
      document.getElementById('btn-reload-all').addEventListener('click', loadDashboard);
      filterInput.addEventListener('input', (e) => renderStudentsAndStaff(e.target.value));
      filterRecordInput.addEventListener('input', (e) => renderRecordsTable(e.target.value));

      document.getElementById('btn-copy-invite').addEventListener('click', () => {
        const url = urlInput.value.trim();
        if (!url || !url.startsWith('https://script.google.com/')) {
          alert('Please paste and save your Google Apps Script Web App URL first!');
          return;
        }
        const base = window.location.origin + window.location.pathname.replace('lecturer_dashboard.html', 'login.html');
        const invite = base + '?api=' + encodeURIComponent(url);
        if (navigator.clipboard) {
          navigator.clipboard.writeText(invite).then(() => {
            statusEl.style.color = '#166534';
            statusEl.textContent = '✓ Student Registration Link (Auto-Sync Google Sheet) copied! Share it in your class WhatsApp group.';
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
        const header = 'Registered At,Matric No,Full Name,Email,Class,Access Code,Last Active';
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
        const lines = allRecords.map(r => [r.timestamp || '', r.matric, '"' + String(r.name).replace(/"/g, '""') + '"', r.studentClass || '', '"' + String(r.topic).replace(/"/g, '""') + '"', r.progress, '"' + String(r.score).replace(/"/g, '""') + '"'].join(','));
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
console.log('Generated lecturer_dashboard.html (100% English + Separate Student/Staff Tables) successfully.');
