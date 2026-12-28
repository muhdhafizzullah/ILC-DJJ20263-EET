const fs = require('fs');
const path = require('path');
const { getHead, getHeader, getFooter, getCommonScripts } = require('./build_helpers');
const { QUESTION_BANK, solveQuestion } = require('./build_tutorial1_1_bank');

// Pre-compute exact engineering solutions for all 40 questions at build time
const BANK_WITH_SOLUTIONS = QUESTION_BANK.map(q => ({
  ...q,
  sol: solveQuestion(q)
}));

const extraCss = `
  .tut-wrap { max-width: 1120px; width: 100%; margin: 1.5rem auto; padding: 0 1.25rem; flex: 1; }
  .tut-card {
    background: #FFFFFF; border: 1px solid #C9D3E0; border-radius: 12px;
    padding: 1.3rem 1.45rem; margin-bottom: 1.35rem; box-shadow: var(--shadow-sm);
  }
  .tut-card h2 {
    color: #0B2A4A; font-size: 1.15rem; margin: 0 0 0.75rem;
    border-bottom: 2px solid #E0A526; padding-bottom: 0.35rem;
  }
  .tut-staff-bar {
    background: linear-gradient(135deg, #0B2A4A, #163C6B); color: #FFFFFF;
    border-radius: 12px; padding: 1.1rem 1.35rem; margin-bottom: 1.35rem;
    border-left: 5px solid #E0A526; display: none;
  }
  .tut-staff-row { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem; }
  .tut-lock-box {
    background: #FFFBEB; border: 2px dashed #D97706; border-radius: 14px;
    padding: 2.2rem 1.5rem; text-align: center; margin: 1.5rem 0;
  }
  .tut-timer-bar {
    position: sticky; top: 68px; z-index: 95;
    background: #0B2A4A; color: #FFFFFF; border-radius: 10px;
    padding: 0.75rem 1.15rem; margin-bottom: 1.25rem;
    display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem;
    box-shadow: 0 6px 18px rgba(11,42,74,0.22); border-bottom: 3px solid #E0A526;
  }
  .tut-timer-clock {
    font-size: 1.35rem; font-weight: 800; color: #FFE6A8; font-variant-numeric: tabular-nums;
  }
  .tut-timer-clock.urgent { color: #FCA5A5; animation: tutPulse 1s infinite; }
  @keyframes tutPulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.55; } }

  .tut-q-card {
    background: #FFFFFF; border: 1.5px solid #C9D3E0; border-radius: 12px;
    padding: 1.25rem 1.4rem; margin-bottom: 1.4rem; box-shadow: var(--shadow-sm);
  }
  .tut-q-head {
    display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;
    border-bottom: 1.5px solid #E2E8F0; padding-bottom: 0.55rem; margin-bottom: 0.85rem;
  }
  .tut-q-badge {
    background: #0B2A4A; color: #FFE6A8; font-weight: 800; font-size: 0.82rem;
    padding: 3px 10px; border-radius: 999px;
  }
  .tut-q-status {
    font-size: 0.8rem; font-weight: 700; padding: 3px 10px; border-radius: 999px;
    background: #F1F5F9; color: #475569;
  }
  .tut-q-status.graded { background: #DCFCE7; color: #166534; }
  .tut-q-status.flagged { background: #FEE2E2; color: #991B1B; }
  .tut-svg-wrap {
    background: #F8FAFC; border: 1px solid #D8E2EE; border-radius: 10px;
    padding: 0.75rem; margin: 0.85rem 0; text-align: center; overflow-x: auto;
  }
  .tut-upload-box {
    background: #F8FAFC; border: 1.5px dashed #94A3B8; border-radius: 10px;
    padding: 0.9rem 1rem; margin-top: 0.85rem;
  }
  .tut-upload-row { display: flex; gap: 0.65rem; flex-wrap: wrap; align-items: center; }
  .tut-preview-img {
    max-width: 240px; max-height: 180px; border-radius: 8px; border: 1px solid #CBD5E1;
    margin-top: 0.65rem; display: none; object-fit: contain; background: #FFF;
  }
  .tut-feedback {
    margin-top: 0.75rem; padding: 0.85rem 1rem; border-radius: 8px;
    font-size: 0.86rem; line-height: 1.55; display: none;
  }
  .tut-feedback.ok { background: #ECFDF5; border: 1px solid #86EFAC; color: #14532D; }
  .tut-feedback.warn { background: #FFFBEB; border: 1px solid #FCD34D; color: #78350F; }
  .tut-feedback.ai-alert { background: #FEF2F2; border: 2px solid #DC2626; color: #7F1D1D; }
  .tut-ai-banner {
    background: #DC2626; color: #FFFFFF; padding: 0.5rem 0.75rem; border-radius: 6px;
    font-weight: 800; font-size: 0.84rem; margin-bottom: 0.5rem;
  }
  .tut-rules-grid {
    display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 0.75rem; margin: 0.85rem 0 1rem;
  }
  .tut-rule-pill {
    background: #F8FAFC; border: 1px solid #D8E2EE; border-left: 4px solid #1F5FA8;
    border-radius: 8px; padding: 0.65rem 0.85rem; font-size: 0.84rem; color: #1E293B;
  }
`;

const html = `${getHead('Tutorial 1.1 — Individual DC Network Assessment (Topic 1)', extraCss)}
<body>
  ${getHeader('topic1')}

  <main id="main-content" class="tut-wrap">
    <div style="margin-bottom:0.85rem;">
      <a href="topic1.html" style="font-size:0.88rem; font-weight:700; color:#1F5FA8; text-decoration:none;">&larr; Back to Topic 1: Basic Electrical Principles</a>
    </div>

    <div class="topic-header">
      <span class="topic-badge">📝 TOPIC 1 ASSESSMENT &bull; DJJ20263</span>
      <h1 class="topic-title">Tutorial 1.1: Individual DC Resistor Network Assessment</h1>
      <p class="topic-meta">5 unique randomized DC circuit problems per student (1 per topology) &bull; 60-minute timed assessment &bull; Manual paper working upload &amp; automated OCR + AI integrity verification.</p>
    </div>

    <!-- ADMIN / STAFF RELEASE CONTROL PANEL -->
    <section id="staff-release-panel" class="tut-staff-bar" aria-label="Lecturer release control">
      <div class="tut-staff-row">
        <div>
          <div style="font-size:0.8rem; font-weight:800; color:#FFE6A8; letter-spacing:0.04em;">🛡️ LECTURER / ADMIN RELEASE CONTROL (ADMIN &amp; STAFF ONLY)</div>
          <div id="staff-release-status" style="font-size:1rem; font-weight:700; margin-top:0.2rem;">⏳ Checking Tutorial 1.1 release status...</div>
        </div>
        <div style="display:flex; gap:0.55rem; flex-wrap:wrap; align-items:center;">
          <button type="button" id="btn-toggle-release" class="sim-btn" style="background:#E0A526; color:#0B2A4A; font-weight:800;">🔓 Unlock for Students</button>
          <input type="text" id="staff-preview-matric" placeholder="Preview Matric (optional)" style="padding:0.45rem 0.7rem; border-radius:6px; border:none; font-size:0.84rem; text-transform:uppercase; width:180px;">
          <button type="button" id="btn-staff-preview" class="sim-btn" style="background:#1F5FA8; color:#FFF;">👁️ Preview Set</button>
        </div>
      </div>
      <div style="margin-top:0.65rem; padding-top:0.6rem; border-top:1px solid rgba(255,255,255,0.18); display:flex; flex-wrap:wrap; gap:0.5rem; align-items:center; font-size:0.8rem;">
        <strong style="color:#FFE6A8;">📅 Session / Period Schedule:</strong>
        <select id="tut-sched-session" style="padding:0.35rem 0.55rem; border-radius:6px; border:none; font-size:0.8rem; max-width:220px;">
          <option value="">-- Custom Dates / No Session --</option>
        </select>
        <label style="color:#E2E8F0;">From: <input type="date" id="tut-sched-start" style="padding:0.3rem 0.45rem; border-radius:6px; border:none; font-size:0.8rem;"></label>
        <label style="color:#E2E8F0;">Until: <input type="date" id="tut-sched-end" style="padding:0.3rem 0.45rem; border-radius:6px; border:none; font-size:0.8rem;"></label>
        <button type="button" id="btn-save-sched" class="sim-btn" style="background:#16A34A; color:#FFF; padding:0.36rem 0.75rem; font-size:0.78rem; font-weight:800;">💾 Save Schedule &amp; Open</button>
        <button type="button" id="btn-clear-sched" class="sim-btn" style="background:#475569; color:#FFF; padding:0.36rem 0.7rem; font-size:0.78rem;">✖ Clear Dates</button>
      </div>
      <div id="staff-release-msg" style="margin-top:0.55rem; font-size:0.84rem; font-weight:700; color:#FFE6A8;"></div>
    </section>

    <!-- LOCKED STATE FOR STUDENTS -->
    <section id="student-locked-view" class="tut-lock-box" style="display:none;">
      <div style="font-size:2.6rem; margin-bottom:0.5rem;">🔒</div>
      <h2 style="color:#92400E; margin:0 0 0.5rem; font-size:1.3rem;">Tutorial 1.1 Is Currently Locked</h2>
      <p id="student-lock-reason" style="color:#78350F; max-width:560px; margin:0 auto 1rem; font-size:0.93rem;">
        Your lecturer (Admin / Staff) has not released <strong>Tutorial 1.1</strong> yet. Please wait for your lecturer&rsquo;s instruction during the tutorial session, then click refresh below.
      </p>
      <button type="button" id="btn-recheck-lock" class="sim-btn" style="background:#0B2A4A; color:#FFF;">🔄 Check Release Status</button>
    </section>

    <!-- PRE-START BRIEFING CARD (ONCE UNLOCKED) -->
    <section id="tutorial-briefing" class="tut-card" style="display:none;">
      <h2>📋 Assessment Instructions &amp; Integrity Policy</h2>
      <div id="student-id-banner" style="font-size:0.9rem; color:#0B2A4A; font-weight:700; margin-bottom:0.65rem;"></div>
      <div class="tut-rules-grid">
        <div class="tut-rule-pill"><strong>🎲 5 Unique Questions:</strong> Assigned uniquely from your Matric Number across 5 distinct DC topologies (100-question bank).</div>
        <div class="tut-rule-pill"><strong>⏱️ 60-Minute Limit:</strong> You have <strong>1 hour (60:00)</strong> once you click Start. Refreshing the page does not reset the timer.</div>
        <div class="tut-rule-pill"><strong>📊 10.0 Marks / Question (50.0 Marks Total):</strong> Graded across <strong>C1–C8</strong> (R<sub>T</sub>, I, V, P, E, Working Steps, Unit Conversion Box, SI Prefix Discipline) with ECF.</div>
        <div class="tut-rule-pill" style="border-left-color:#DC2626;"><strong>🛡️ Handwritten Gate Check:</strong> Typed, copy-pasted, AI-generated, or screenshot submissions return <strong><code>REJECT_NOT_HANDWRITTEN</code> (0 marks)</strong> and must be resubmitted by hand.</div>
      </div>

      <div style="background:#FEF2F2; border:1.5px solid #FCA5A5; border-left:5px solid #DC2626; border-radius:10px; padding:0.85rem 1.05rem; margin-bottom:1rem; font-size:0.86rem; color:#7F1D1D; line-height:1.55;">
        <div style="font-weight:800; font-size:0.92rem; margin-bottom:0.35rem; color:#991B1B;">✍️ Submission Rule (Handwritten Only) &amp; Pre-Grading Gate Check</div>
        <p style="margin:0 0 0.45rem;"><strong>Typed, copy-pasted, LaTeX-rendered, or digitally typeset solutions will be rejected (<code>REJECT_NOT_HANDWRITTEN</code>, score 0).</strong> Write your complete solution neatly by hand on <strong>A4 / foolscap paper (blue or black pen)</strong>, then submit the physical sheet or a single clear scan/photo. For <strong>every question</strong>, the grader verifies:</p>
        <ol style="margin:0 0 0 1.25rem; padding:0;">
          <li><strong>Name, Date &amp; Initials</strong> written clearly on the page.</li>
          <li>A quick <strong>hand-drawn circuit sketch</strong> labeling V<sub>S</sub>, every resistor value with its SI prefix, and arrows for branch currents (I<sub>T</sub>, I<sub>A</sub>, I<sub>B</sub>).</li>
          <li>A short <strong>Unit Conversion box</strong> before substituting numbers (e.g., k&Omega; &rarr; &times; 10<sup>3</sup> &Omega;, mA &rarr; &times; 10<sup>-3</sup> A, mW &rarr; &times; 10<sup>-3</sup> W, 1 min = 60 s).</li>
          <li>Step-by-step <strong>formula &rarr; numerical substitution &rarr; final answer</strong> with correct SI prefix boxed clearly (0 marks for C6 if answer appears without working).</li>
          <li>One short handwritten line at the end verifying <strong>KCL</strong> (I<sub>T</sub> = &Sigma;I<sub>branch</sub>) or <strong>power balance</strong> (P<sub>T</sub> = &Sigma;P<sub>R</sub>).</li>
        </ol>
      </div>

      <details style="margin-bottom:1rem; background:#F8FAFC; border:1px solid #C9D3E0; border-radius:10px; padding:0.75rem 1rem;">
        <summary style="cursor:pointer; font-weight:800; color:#0B2A4A; font-size:0.9rem;">📋 View Official C1–C8 Marking Rubric (10.0 Marks per Question) &amp; ECF Policy</summary>
        <div class="eet-table-wrap" style="margin-top:0.75rem;">
          <table class="eet-table" style="font-size:0.82rem;">
            <thead>
              <tr><th>Criterion</th><th>Max Marks</th><th>Scoring Scale &amp; Requirements</th></tr>
            </thead>
            <tbody>
              <tr><td><strong>C1. Total Resistance (R<sub>T</sub>)</strong></td><td><strong>1.5</strong></td><td><code>0 / 0.5 / 1.0 / 1.5</code> &mdash; Accurate series/parallel reduction &amp; final R<sub>T</sub> with unit (&Omega; or k&Omega;).</td></tr>
              <tr><td><strong>C2. Currents (I<sub>T</sub>, branch, resistor)</strong></td><td><strong>1.5</strong></td><td><code>0 / 0.5 / 1.0 / 1.5</code> &mdash; Ohm&rsquo;s law (I = V<sub>S</sub>/R<sub>T</sub>) &amp; current division / KCL for every branch &amp; resistor (A or mA).</td></tr>
              <tr><td><strong>C3. Voltages (section, branch, resistor)</strong></td><td><strong>1.5</strong></td><td><code>0 / 0.5 / 1.0 / 1.5</code> &mdash; Ohm&rsquo;s law (V = IR) &amp; KVL / voltage division for every section &amp; resistor (V).</td></tr>
              <tr><td><strong>C4. Power (P<sub>T</sub> &amp; each resistor)</strong></td><td><strong>1.5</strong></td><td><code>0 / 0.5 / 1.0 / 1.5</code> &mdash; P = VI, I<sup>2</sup>R, or V<sup>2</sup>/R for every resistor &amp; verified P<sub>T</sub> (W or mW).</td></tr>
              <tr><td><strong>C5. Energy (E<sub>T</sub> &amp; each resistor)</strong></td><td><strong>1.0</strong></td><td><code>0 / 0.5 / 1.0</code> &mdash; Time converted to seconds &amp; E = Pt for every resistor and E<sub>T</sub> in joules (J).</td></tr>
              <tr><td><strong>C6. Working Steps &amp; Sketch</strong></td><td><strong>1.0</strong></td><td><code>0 / 0.5 / 1.0</code> &mdash; Formula &rarr; substitution &rarr; boxed answer + labeled sketch. <strong>0 marks</strong> if final answer appears without working.</td></tr>
              <tr><td><strong>C7. Unit Conversion Box</strong></td><td><strong>1.0</strong></td><td><code>0 / 0.5 / 1.0</code> &mdash; Explicit conversion box (k&Omega; &rarr; &times;10<sup>3</sup> &Omega;, mA &rarr; &times;10<sup>-3</sup> A, mW &rarr; &times;10<sup>-3</sup> W, min &rarr; &times;60 s).</td></tr>
              <tr><td><strong>C8. SI Prefix &amp; Case Discipline</strong></td><td><strong>1.0</strong></td><td><code>0 / 0.5 / 1.0</code> &mdash; Correct &Omega;/k&Omega;, A/mA, V, W/mW, J. Flags errors like V/k&Omega; written as A, V&middot;mA as W, or mW&middot;s as J without &times;10<sup>-3</sup>.</td></tr>
            </tbody>
          </table>
        </div>
        <ul style="margin:0.65rem 0 0 1.2rem; font-size:0.82rem; color:#334155; line-height:1.55;">
          <li><strong>Error-Carried-Forward (ECF):</strong> Deduct only at the criterion where the first arithmetic error occurs; full credit downstream when formulas and conversions match the carried value.</li>
          <li><strong>Rounding:</strong> Exact fractions or decimals rounded to &ge; 2 decimal places accepted (e.g., 4/3 A &approx; 1.33 A).</li>
          <li><strong>Verification Line:</strong> Include 1 handwritten line verifying KCL (I<sub>T</sub> = &Sigma;I<sub>branch</sub>) or power balance (P<sub>T</sub> = &Sigma;P<sub>R</sub>).</li>
          <li><strong>Total Score:</strong> 5 questions &times; 10.0 marks = <strong>50.0 marks</strong> &rarr; Percentage = (Marks Earned / 50) &times; 100%.</li>
        </ul>
        <div style="margin-top:0.65rem;">
          <a href="assets/data/rubric-dc-series-parallel-8c-v1.json" download="rubric-dc-series-parallel-8c-v1.json" class="sim-btn" style="background:#0B2A4A; color:#FFE6A8; text-decoration:none; font-size:0.78rem; padding:4px 10px; display:inline-block;">📥 Download Official Rubric Schema (<code>ilc-dc-series-parallel-8c-v1.json</code>)</a>
        </div>
      </details>
      <div style="display:flex; gap:0.75rem; flex-wrap:wrap; align-items:center;">
        <button type="button" id="btn-start-tutorial" class="sim-btn" style="background:#16A34A; color:#FFF; font-size:0.98rem; padding:0.65rem 1.35rem; font-weight:800;">▶️ Start 60-Minute Tutorial 1.1</button>
        <button type="button" id="btn-download-sheet-pre" class="sim-btn" style="background:#0B2A4A; color:#FFE6A8; font-weight:700;">📥 Download My Question Sheet (Printable)</button>
      </div>
    </section>

    <!-- ACTIVE TUTORIAL WORKSPACE -->
    <div id="tutorial-workspace" style="display:none;">
      <div class="tut-timer-bar">
        <div>
          <div style="font-size:0.76rem; color:#CBD5E1; font-weight:700;">TIME REMAINING (1 HOUR LIMIT)</div>
          <div id="tut-clock" class="tut-timer-clock">60:00</div>
        </div>
        <div id="tut-progress-pill" style="font-size:0.92rem; font-weight:800; color:#FFFFFF;">Uploaded: 0 / 5 &bull; Score: 0.0 / 50.0 (0%)</div>
        <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
          <button type="button" id="btn-download-sheet" class="sim-btn" style="background:#E0A526; color:#0B2A4A; font-weight:800;">📥 Download Question Sheet</button>
          <button type="button" id="btn-download-report" class="sim-btn" style="background:#1F5FA8; color:#FFF; font-weight:700;">📄 Download Report</button>
        </div>
      </div>

      <div id="tut-questions-list"></div>

      <section class="tut-card" style="border-left:5px solid #16A34A;">
        <h2>📤 Finalize &amp; Submit Tutorial 1.1</h2>
        <p style="font-size:0.9rem; color:#475569; margin-bottom:0.85rem;">
          Upload and scan your handwritten working for all <strong>5 questions</strong> before the 60-minute timer expires, then click below to record your official score and integrity report to Google Sheets.
        </p>
        <div style="display:flex; gap:0.65rem; flex-wrap:wrap; align-items:center;">
          <button type="button" id="btn-final-submit" class="sim-btn" style="background:#16A34A; color:#FFF; font-size:0.95rem;">✅ Submit Final Tutorial 1.1 Score</button>
          <button type="button" id="btn-new-random-set" class="sim-btn" style="background:#7C3AED; color:#FFF; font-size:0.92rem; font-weight:800; display:none;">🎲 Generate New Random Set (Extra Practice)</button>
          <button type="button" id="btn-download-report-bottom" class="sim-btn" style="background:#0B2A4A; color:#FFF;">📥 Download Submission Receipt</button>
          <button type="button" id="btn-download-json" class="sim-btn" style="background:#1F5FA8; color:#FFF;">📦 Download JSON Records</button>
        </div>
        <div id="tut-final-status" style="margin-top:0.75rem; font-size:0.9rem; font-weight:700;"></div>
      </section>
    </div>
  </main>

  ${getFooter()}
  ${getCommonScripts()}
  <script src="https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js"></script>
  <script>
    const TUT11_BANK = ${JSON.stringify(BANK_WITH_SOLUTIONS)};

    document.addEventListener('DOMContentLoaded', () => {
      EETTracker.init();

      const DURATION_SEC = 3600; // 60 minutes
      const AI_PENALTY_RATIO = 1.0; // REJECT_NOT_HANDWRITTEN -> score 0.0 (resubmission required)
      const profile = EETTracker.getProfile() || {};
      const isStaff = !!(window.EETAuth && window.EETAuth.isStaffOrAdmin());
      const acctKey = String(profile.email || profile.matric || 'guest').trim().toLowerCase();
      const STATE_KEY = 'djj20263_tut1_1::' + acctKey;

      const staffPanel = document.getElementById('staff-release-panel');
      const staffStatus = document.getElementById('staff-release-status');
      const btnToggleRelease = document.getElementById('btn-toggle-release');
      const staffMsg = document.getElementById('staff-release-msg');
      const previewMatricInput = document.getElementById('staff-preview-matric');
      const btnStaffPreview = document.getElementById('btn-staff-preview');

      const lockedView = document.getElementById('student-locked-view');
      const briefingCard = document.getElementById('tutorial-briefing');
      const workspace = document.getElementById('tutorial-workspace');
      const qListEl = document.getElementById('tut-questions-list');
      const clockEl = document.getElementById('tut-clock');
      const progressPill = document.getElementById('tut-progress-pill');
      const finalStatus = document.getElementById('tut-final-status');

      let isUnlocked = false;
      let activeMatric = String(profile.matric || 'STUDENT').trim().toUpperCase();
      let assignedQuestions = [];
      let timerInterval = null;
      let state = loadState();

      function loadState() {
        try {
          const raw = localStorage.getItem(STATE_KEY);
          if (raw) return JSON.parse(raw);
        } catch (e) {}
        return { startedAt: null, submitted: false, answers: {}, hashes: {} };
      }

      function saveState() {
        try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch (e) {}
      }

      function escHtml(v) {
        return String(v == null ? '' : v)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');
      }

      function fmtR(val) {
        if (val >= 1000) {
          const k = val / 1000;
          return (Number.isInteger(k) ? k : Number(k.toFixed(2))) + ' k&Omega;';
        }
        return (Number.isInteger(val) ? val : Number(val.toFixed(2))) + ' &Omega;';
      }

      function fmtRPlain(val) {
        if (val >= 1000) {
          const k = val / 1000;
          return (Number.isInteger(k) ? k : Number(k.toFixed(2))) + ' kΩ';
        }
        return (Number.isInteger(val) ? val : Number(val.toFixed(2))) + ' Ω';
      }

      // Deterministic FNV-1a hash from Matric No. -> 5 unique questions (1 from each topology A-E)
      function hashStr(str) {
        let h = 2166136261;
        for (let i = 0; i < str.length; i++) {
          h ^= str.charCodeAt(i);
          h = Math.imul(h, 16777619);
        }
        return h >>> 0;
      }

      function pickQuestionsForMatric(matricStr) {
        const clean = String(matricStr || 'STUDENT').trim().toUpperCase();
        const allTopos = ['series_3par', 'two_par_blocks', 'ser_par_ser', 'ladder_2sec', 'two_par_ser', 'five_res_split'];
        // Deterministically choose 5 distinct topologies out of 6, then 1 question from each
        const dropIdx = hashStr(clean + '::DJJ20263::TUT11::DROP_TOPO') % allTopos.length;
        const chosenTopos = allTopos.filter((_, i) => i !== dropIdx);
        return chosenTopos.map((tp, idx) => {
          const pool = TUT11_BANK.filter(q => q.topo === tp);
          const h = hashStr(clean + '::DJJ20263::TUT11::' + tp + '::' + idx);
          return pool[h % pool.length];
        });
      }

      // 90-degree orthogonal closed-loop SVG schematics (zero wires shorting across DC battery plates)
      function renderSchematicSvg(q) {
        const vLbl = q.Vs + ' V DC';
        const r1 = fmtRPlain(q.R1), r2 = fmtRPlain(q.R2), r3 = fmtRPlain(q.R3), r4 = fmtRPlain(q.R4);
        const bat =
          '<line x1="48" y1="36" x2="48" y2="96" stroke="#0B2A4A" stroke-width="2.4"/>' +
          '<line x1="34" y1="96" x2="62" y2="96" stroke="#0B2A4A" stroke-width="3.2"/>' +
          '<line x1="40" y1="112" x2="56" y2="112" stroke="#0B2A4A" stroke-width="2.4"/>' +
          '<line x1="48" y1="112" x2="48" y2="184" stroke="#0B2A4A" stroke-width="2.4"/>' +
          '<text x="20" y="92" font-size="11" font-weight="700" fill="#16A34A">+</text>' +
          '<text x="22" y="122" font-size="12" font-weight="700" fill="#DC2626">-</text>' +
          '<text x="48" y="204" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0B2A4A">' + vLbl + '</text>';

        function rBoxH(x, y, name, val) {
          return '<rect x="' + x + '" y="' + (y - 11) + '" width="64" height="22" rx="4" fill="#EFF6FF" stroke="#1F5FA8" stroke-width="2"/>' +
            '<text x="' + (x + 32) + '" y="' + (y + 4) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0B2A4A">' + name + '</text>' +
            '<text x="' + (x + 32) + '" y="' + (y - 16) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#1E3A5F">' + val + '</text>';
        }

        function rBoxV(x, y, name, val) {
          return '<rect x="' + (x - 16) + '" y="' + y + '" width="32" height="54" rx="4" fill="#EFF6FF" stroke="#1F5FA8" stroke-width="2"/>' +
            '<text x="' + x + '" y="' + (y + 31) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0B2A4A">' + name + '</text>' +
            '<text x="' + (x + 22) + '" y="' + (y + 31) + '" text-anchor="start" font-size="10" font-weight="700" fill="#1E3A5F">' + val + '</text>';
        }

        let body = '';
        if (q.topo === 'series_3par') {
          body =
            '<line x1="48" y1="36" x2="108" y2="36" stroke="#0B2A4A" stroke-width="2.4"/>' +
            rBoxH(108, 36, 'R1', r1) +
            '<line x1="172" y1="36" x2="430" y2="36" stroke="#0B2A4A" stroke-width="2.4"/>' +
            '<line x1="48" y1="184" x2="430" y2="184" stroke="#0B2A4A" stroke-width="2.4"/>' +
            '<line x1="230" y1="36" x2="230" y2="82" stroke="#0B2A4A" stroke-width="2.2"/>' +
            rBoxV(230, 82, 'R2', r2) +
            '<line x1="230" y1="136" x2="230" y2="184" stroke="#0B2A4A" stroke-width="2.2"/>' +
            '<line x1="330" y1="36" x2="330" y2="82" stroke="#0B2A4A" stroke-width="2.2"/>' +
            rBoxV(330, 82, 'R3', r3) +
            '<line x1="330" y1="136" x2="330" y2="184" stroke="#0B2A4A" stroke-width="2.2"/>' +
            '<line x1="430" y1="36" x2="430" y2="82" stroke="#0B2A4A" stroke-width="2.2"/>' +
            rBoxV(430, 82, 'R4', r4) +
            '<line x1="430" y1="136" x2="430" y2="184" stroke="#0B2A4A" stroke-width="2.2"/>' +
            '<circle cx="230" cy="36" r="3.5" fill="#0B2A4A"/><circle cx="330" cy="36" r="3.5" fill="#0B2A4A"/>' +
            '<circle cx="230" cy="184" r="3.5" fill="#0B2A4A"/><circle cx="330" cy="184" r="3.5" fill="#0B2A4A"/>';
        } else if (q.topo === 'two_par_blocks') {
          body =
            '<line x1="48" y1="36" x2="110" y2="36" stroke="#0B2A4A" stroke-width="2.4"/>' +
            '<line x1="110" y1="36" x2="110" y2="90" stroke="#0B2A4A" stroke-width="2.2"/>' +
            '<line x1="110" y1="36" x2="145" y2="36" stroke="#0B2A4A" stroke-width="2.2"/>' +
            rBoxH(145, 36, 'R1', r1) +
            '<line x1="209" y1="36" x2="245" y2="36" stroke="#0B2A4A" stroke-width="2.2"/>' +
            '<line x1="110" y1="90" x2="145" y2="90" stroke="#0B2A4A" stroke-width="2.2"/>' +
            rBoxH(145, 90, 'R2', r2) +
            '<line x1="209" y1="90" x2="245" y2="90" stroke="#0B2A4A" stroke-width="2.2"/>' +
            '<line x1="245" y1="36" x2="245" y2="90" stroke="#0B2A4A" stroke-width="2.2"/>' +
            '<line x1="245" y1="62" x2="295" y2="62" stroke="#0B2A4A" stroke-width="2.4"/>' +
            '<line x1="295" y1="36" x2="295" y2="90" stroke="#0B2A4A" stroke-width="2.2"/>' +
            '<line x1="295" y1="36" x2="330" y2="36" stroke="#0B2A4A" stroke-width="2.2"/>' +
            rBoxH(330, 36, 'R3', r3) +
            '<line x1="394" y1="36" x2="430" y2="36" stroke="#0B2A4A" stroke-width="2.2"/>' +
            '<line x1="295" y1="90" x2="330" y2="90" stroke="#0B2A4A" stroke-width="2.2"/>' +
            rBoxH(330, 90, 'R4', r4) +
            '<line x1="394" y1="90" x2="430" y2="90" stroke="#0B2A4A" stroke-width="2.2"/>' +
            '<line x1="430" y1="36" x2="430" y2="184" stroke="#0B2A4A" stroke-width="2.4"/>' +
            '<line x1="48" y1="184" x2="430" y2="184" stroke="#0B2A4A" stroke-width="2.4"/>' +
            '<circle cx="110" cy="36" r="3.5" fill="#0B2A4A"/><circle cx="245" cy="62" r="3.5" fill="#0B2A4A"/>' +
            '<circle cx="295" cy="62" r="3.5" fill="#0B2A4A"/><circle cx="430" cy="90" r="3.5" fill="#0B2A4A"/>';
        } else if (q.topo === 'ser_par_ser') {
          body =
            '<line x1="48" y1="36" x2="108" y2="36" stroke="#0B2A4A" stroke-width="2.4"/>' +
            rBoxH(108, 36, 'R1', r1) +
            '<line x1="172" y1="36" x2="390" y2="36" stroke="#0B2A4A" stroke-width="2.4"/>' +
            '<line x1="265" y1="36" x2="265" y2="82" stroke="#0B2A4A" stroke-width="2.2"/>' +
            rBoxV(265, 82, 'R2', r2) +
            '<line x1="265" y1="136" x2="265" y2="184" stroke="#0B2A4A" stroke-width="2.2"/>' +
            '<line x1="390" y1="36" x2="390" y2="82" stroke="#0B2A4A" stroke-width="2.2"/>' +
            rBoxV(390, 82, 'R3', r3) +
            '<line x1="390" y1="136" x2="390" y2="184" stroke="#0B2A4A" stroke-width="2.2"/>' +
            '<line x1="265" y1="184" x2="390" y2="184" stroke="#0B2A4A" stroke-width="2.4"/>' +
            '<line x1="172" y1="184" x2="265" y2="184" stroke="#0B2A4A" stroke-width="2.4"/>' +
            rBoxH(108, 184, 'R4', r4) +
            '<line x1="48" y1="184" x2="108" y2="184" stroke="#0B2A4A" stroke-width="2.4"/>' +
            '<circle cx="265" cy="36" r="3.5" fill="#0B2A4A"/><circle cx="265" cy="184" r="3.5" fill="#0B2A4A"/>';
        } else if (q.topo === 'ladder_2sec') {
          body =
            '<line x1="48" y1="36" x2="108" y2="36" stroke="#0B2A4A" stroke-width="2.4"/>' +
            rBoxH(108, 36, 'R1', r1) +
            '<line x1="172" y1="36" x2="305" y2="36" stroke="#0B2A4A" stroke-width="2.4"/>' +
            '<line x1="230" y1="36" x2="230" y2="82" stroke="#0B2A4A" stroke-width="2.2"/>' +
            rBoxV(230, 82, 'R2', r2) +
            '<line x1="230" y1="136" x2="230" y2="184" stroke="#0B2A4A" stroke-width="2.2"/>' +
            rBoxH(305, 36, 'R3', r3) +
            '<line x1="369" y1="36" x2="425" y2="36" stroke="#0B2A4A" stroke-width="2.4"/>' +
            '<line x1="425" y1="36" x2="425" y2="82" stroke="#0B2A4A" stroke-width="2.2"/>' +
            rBoxV(425, 82, 'R4', r4) +
            '<line x1="425" y1="136" x2="425" y2="184" stroke="#0B2A4A" stroke-width="2.2"/>' +
            '<line x1="48" y1="184" x2="425" y2="184" stroke="#0B2A4A" stroke-width="2.4"/>' +
            '<circle cx="230" cy="36" r="3.5" fill="#0B2A4A"/><circle cx="230" cy="184" r="3.5" fill="#0B2A4A"/>';
        } else if (q.topo === 'five_res_split') {
          const r5 = fmtRPlain(q.R5);
          body =
            '<line x1="48" y1="36" x2="96" y2="36" stroke="#0B2A4A" stroke-width="2.4"/>' +
            rBoxH(96, 36, 'R1', r1) +
            '<line x1="160" y1="36" x2="415" y2="36" stroke="#0B2A4A" stroke-width="2.4"/>' +
            '<line x1="48" y1="184" x2="415" y2="184" stroke="#0B2A4A" stroke-width="2.4"/>' +
            '<line x1="255" y1="36" x2="255" y2="52" stroke="#0B2A4A" stroke-width="2.2"/>' +
            rBoxV(255, 52, 'R2', r2) +
            '<line x1="255" y1="106" x2="255" y2="118" stroke="#0B2A4A" stroke-width="2.2"/>' +
            rBoxV(255, 118, 'R3', r3) +
            '<line x1="255" y1="172" x2="255" y2="184" stroke="#0B2A4A" stroke-width="2.2"/>' +
            '<line x1="415" y1="36" x2="415" y2="52" stroke="#0B2A4A" stroke-width="2.2"/>' +
            rBoxV(415, 52, 'R4', r4) +
            '<line x1="415" y1="106" x2="415" y2="118" stroke="#0B2A4A" stroke-width="2.2"/>' +
            rBoxV(415, 118, 'R5', r5) +
            '<line x1="415" y1="172" x2="415" y2="184" stroke="#0B2A4A" stroke-width="2.2"/>' +
            '<circle cx="255" cy="36" r="3.5" fill="#0B2A4A"/><circle cx="255" cy="184" r="3.5" fill="#0B2A4A"/>';
        } else {
          // two_par_ser
          body =
            '<line x1="48" y1="36" x2="415" y2="36" stroke="#0B2A4A" stroke-width="2.4"/>' +
            '<line x1="48" y1="184" x2="415" y2="184" stroke="#0B2A4A" stroke-width="2.4"/>' +
            '<line x1="215" y1="36" x2="215" y2="52" stroke="#0B2A4A" stroke-width="2.2"/>' +
            rBoxV(215, 52, 'R1', r1) +
            '<line x1="215" y1="106" x2="215" y2="118" stroke="#0B2A4A" stroke-width="2.2"/>' +
            rBoxV(215, 118, 'R2', r2) +
            '<line x1="215" y1="172" x2="215" y2="184" stroke="#0B2A4A" stroke-width="2.2"/>' +
            '<line x1="415" y1="36" x2="415" y2="52" stroke="#0B2A4A" stroke-width="2.2"/>' +
            rBoxV(415, 52, 'R3', r3) +
            '<line x1="415" y1="106" x2="415" y2="118" stroke="#0B2A4A" stroke-width="2.2"/>' +
            rBoxV(415, 118, 'R4', r4) +
            '<line x1="415" y1="172" x2="415" y2="184" stroke="#0B2A4A" stroke-width="2.2"/>' +
            '<circle cx="215" cy="36" r="3.5" fill="#0B2A4A"/><circle cx="215" cy="184" r="3.5" fill="#0B2A4A"/>';
        }

        return '<svg viewBox="0 0 520 218" width="100%" style="max-width:520px; height:auto;" role="img" aria-label="DC Circuit Diagram ' + q.id + '">' +
          bat + body +
          '<text x="508" y="206" text-anchor="end" font-size="10.5" font-weight="700" fill="#475569">Duration: t = ' + q.t + ' s</text>' +
        '</svg>';
      }

      // === AI / DIGITAL SCREENSHOT INTEGRITY DETECTOR ===
      const AI_PHRASE_PATTERNS = [
        /\\bcertainly\\b/i,
        /here is the step[- ]by[- ]step/i,
        /step\\s*1\\s*:\\s*identify/i,
        /let'?s calculate/i,
        /chatgpt|openai|gemini|claude|deepseek|copilot|photomath|symbolab|wolfram|mathway/i,
        /to find the total resistance,? we/i,
        /as shown in the circuit above/i
      ];

      function analyzeImagePixels(dataUrl) {
        return new Promise(resolve => {
          const img = new Image();
          img.onload = () => {
            const c = document.createElement('canvas');
            const w = Math.min(320, img.width || 320);
            const h = Math.max(1, Math.round((img.height || 240) * (w / (img.width || 320))));
            c.width = w; c.height = h;
            const ctx = c.getContext('2d');
            ctx.drawImage(img, 0, 0, w, h);
            const d = ctx.getImageData(0, 0, w, h).data;
            let pureWhite = 0, pureBlack = 0, brightSum = 0, brightSq = 0, brightCnt = 0;
            const total = w * h;
            for (let i = 0; i < d.length; i += 4) {
              const r = d[i], g = d[i + 1], b = d[i + 2];
              const lum = 0.299 * r + 0.587 * g + 0.114 * b;
              if (r >= 252 && g >= 252 && b >= 252) pureWhite++;
              if (r <= 12 && g <= 12 && b <= 12) pureBlack++;
              if (lum >= 220) { brightSum += lum; brightSq += lum * lum; brightCnt++; }
            }
            const whiteRatio = pureWhite / total;
            const meanBright = brightCnt ? (brightSum / brightCnt) : 0;
            const brightVar = brightCnt ? Math.max(0, (brightSq / brightCnt) - meanBright * meanBright) : 99;
            const brightStd = Math.sqrt(brightVar);
            resolve({ width: img.width, height: img.height, whiteRatio, blackRatio: pureBlack / total, brightStd });
          };
          img.onerror = () => resolve({ width: 0, height: 0, whiteRatio: 0, blackRatio: 0, brightStd: 10 });
          img.src = dataUrl;
        });
      }

      async function sha256DataUrl(str) {
        if (window.EETAuth && window.EETAuth.sha256Hex) return window.EETAuth.sha256Hex(str.slice(0, 60000));
        return String(hashStr(str.slice(0, 60000)));
      }

      function extractNumbersFromOcr(text) {
        const cleaned = String(text || '').replace(/,/g, '.');
        const matches = cleaned.match(/\\d+(?:\\.\\d+)?/g) || [];
        return matches.map(Number).filter(n => !isNaN(n));
      }

      function matchValueInNums(nums, targetVal, allowMilliKilo) {
        const candidates = [targetVal];
        if (allowMilliKilo) {
          if (targetVal >= 1000) candidates.push(targetVal / 1000); // kOhm
          if (targetVal < 1 && targetVal > 0) candidates.push(targetVal * 1000); // mA, mW, mJ
        }
        return candidates.some(t => {
          const tol = Math.max(0.08, Math.abs(t) * 0.045);
          return nums.some(n => Math.abs(n - t) <= tol);
        });
      }

      function gradeQuestionFromOcr(q, qNo, ocrText, ocrConfidence, pixelStats, isDuplicateHash) {
        const nums = extractNumbersFromOcr(ocrText);
        const s = q.sol;
        const txt = String(ocrText || '');
        const wordCount = txt.trim().split(/\\s+/).filter(Boolean).length;

        // === GATE CHECK 1: Handwritten-Only Verification (REJECT_NOT_HANDWRITTEN -> 0 marks) ===
        const aiReasons = [];
        AI_PHRASE_PATTERNS.forEach(re => {
          if (re.test(txt)) aiReasons.push('AI/LLM boilerplate text detected');
        });
        if (pixelStats.whiteRatio > 0.74 && pixelStats.brightStd < 3.5) {
          aiReasons.push('Digital screenshot / flat computer-rendered white canvas (not photographed paper)');
        }
        if (ocrConfidence >= 93 && wordCount >= 25 && pixelStats.brightStd < 6.5) {
          aiReasons.push('Uniform computer-typed / LaTeX-rendered text detected instead of handwriting');
        }
        if (isDuplicateHash) {
          aiReasons.push('Duplicate image reused from another question');
        }
        const uniqueReasons = Array.from(new Set(aiReasons));
        const aiFlagged = uniqueReasons.length > 0;

        // === GATE CHECKS 2 & 3: Sketch, Name/Date/Initials, Final KCL/Power Balance ===
        const missingItems = [];
        const errorCodes = [];
        const hasSketchLabels = /\\br\\s*1\\b/i.test(txt) && /\\br\\s*2\\b/i.test(txt) && (/\\bi\\s*[tab12]\\b/i.test(txt) || /\\bv\\s*s?\\b/i.test(txt));
        if (!hasSketchLabels) {
          errorCodes.push('FLAG_MISSING_SKETCH');
          missingItems.push('Hand-drawn circuit sketch labels (V_S, R1..R4 with prefixes, branch current arrows I_T/I_A/I_B)');
        }
        const hasNameDate = /\\b(202[4-9]|\\d{1,2}[\\/\\-]\\d{1,2}[\\/\\-]\\d{2,4})\\b/.test(txt) || (profile.matric && txt.toUpperCase().includes(String(profile.matric).toUpperCase().slice(0, 6)));
        if (!hasNameDate) {
          errorCodes.push('FLAG_MISSING_IDENTITY');
          missingItems.push('Name, date, and initials on page');
        }
        const hasVerifyLine = /kcl|power\\s*balance|check|verify|p1\\s*\\+|i1\\s*\\+|i2\\s*\\+|sum/i.test(txt);
        if (!hasVerifyLine) {
          errorCodes.push('ERR_MISSING_CHECK_LINE');
          missingItems.push('Final 1-line verification check (KCL I_T = sum I_branch or power balance P_T = sum P_R)');
        }

        if (aiFlagged) {
          const rejRecord = {
            rubric_id: 'ilc-dc-series-parallel-8c-v1',
            question_no: qNo,
            handwritten_pass: false,
            sketch_present: hasSketchLabels,
            conversion_box_present: false,
            scores: {
              C1_RT: 0, C2_I: 0, C3_V: 0, C4_P: 0,
              C5_E: 0, C6_steps: 0, C7_conversion: 0, C8_prefix: 0
            },
            total_mark: 0.0,
            error_codes: ['REJECT_NOT_HANDWRITTEN'],
            flags: ['REJECT_NOT_HANDWRITTEN'].concat(uniqueReasons)
          };
          return {
            status: 'REJECT_NOT_HANDWRITTEN',
            rawMarks: 0,
            finalMarks: 0,
            deducted: 0,
            aiFlagged: true,
            aiReasons: uniqueReasons,
            missingItems,
            prefixFlags: [],
            breakdown: { c1: 0, c2: 0, c3: 0, c4: 0, c5: 0, c6: 0, c7: 0, c8: 0 },
            record: rejRecord,
            ocrConfidence: Math.round(ocrConfidence || 0),
            wordCount
          };
        }

        // === C1-C8 SCORING PER QUESTION (Total = 10.0 marks, 0.5-mark increments) ===
        const hasOhmUnit = /ohm|kohm|Ω|kΩ/i.test(txt);
        const hasCurrUnit = /\\b\\d+(?:\\.\\d+)?\\s*m?a\\b/i.test(txt);
        const hasVoltUnit = /\\b\\d+(?:\\.\\d+)?\\s*v\\b/i.test(txt);
        const hasPowUnit = /\\b\\d+(?:\\.\\d+)?\\s*m?w\\b/i.test(txt);
        const hasEngUnit = /\\b\\d+(?:\\.\\d+)?\\s*j\\b/i.test(txt);

        const hasRT = matchValueInNums(nums, s.RT, true);
        const c1 = hasRT ? (hasOhmUnit ? 1.5 : 1.0) : (/r\\s*[tpab]\\s*=/i.test(txt) ? 0.5 : 0);

        const hasIT = matchValueInNums(nums, s.IT, true);
        const branchCurrents = [s.I1, s.I2, s.I3, s.I4, s.I5].filter(v => v !== null && typeof v !== 'undefined' && Math.abs(v - s.IT) > 1e-6);
        const hasBranchI = branchCurrents.some(v => matchValueInNums(nums, v, true));
        const c2 = (hasIT && hasBranchI) ? (hasCurrUnit ? 1.5 : 1.0) : ((hasIT || hasBranchI) ? (hasCurrUnit ? 1.0 : 0.5) : 0);

        const vVals = Array.from(new Set([s.V1, s.V2, s.V3, s.V4, s.V5].filter(v => v !== null && typeof v !== 'undefined').map(v => Number(v.toFixed(2)))));
        const vHits = vVals.filter(v => matchValueInNums(nums, v, false)).length;
        const c3 = vHits >= 2 ? (hasVoltUnit ? 1.5 : 1.0) : (vHits === 1 ? (hasVoltUnit ? 1.0 : 0.5) : 0);

        const hasPT = matchValueInNums(nums, s.PT, true);
        const compPowers = [s.P1, s.P2, s.P3, s.P4, s.P5].filter(v => v !== null && typeof v !== 'undefined');
        const hasCompP = compPowers.some(v => matchValueInNums(nums, v, true));
        const c4 = (hasPT && hasCompP) ? (hasPowUnit ? 1.5 : 1.0) : ((hasPT || hasCompP) ? (hasPowUnit ? 1.0 : 0.5) : 0);

        const hasET = matchValueInNums(nums, s.ET, true);
        const compEnergies = [s.E1, s.E2, s.E3, s.E4, s.E5].filter(v => v !== null && typeof v !== 'undefined');
        const hasCompE = compEnergies.some(v => matchValueInNums(nums, v, true));
        const c5 = (hasET && hasCompE) ? (hasEngUnit ? 1.0 : 0.5) : ((hasET || hasCompE) ? 0.5 : 0);

        const eqMatches = (txt.match(/=/g) || []).length;
        const opMatches = (txt.match(/[+\\-\\*\\/×]/g) || []).length;
        const c6 = (eqMatches >= 3 && opMatches >= 2 && hasSketchLabels && hasVerifyLine) ? 1.0 : ((eqMatches >= 2 && opMatches >= 1) ? 0.5 : 0);
        if (c6 === 0) {
          errorCodes.push('ERR_NO_WORKING_STEPS');
          missingItems.push('Step-by-step formula -> substitution working (0 marks awarded for C6)');
        }

        const needsConv = (q.R1 >= 1000 || q.R2 >= 1000 || q.t >= 60);
        const hasConvBox = /10\\^?3|1000|10\\^?-3|0\\.001|60\\s*s|unit\\s*conv|kohm\\s*=|ma\\s*=/i.test(txt);
        const c7 = hasConvBox ? 1.0 : (!needsConv && (hasOhmUnit && hasCurrUnit) ? 1.0 : (hasOhmUnit || hasCurrUnit ? 0.5 : 0));
        if (q.t >= 60 && !/60|120/.test(txt)) {
          errorCodes.push('ERR_TIME_NOT_SECONDS');
          missingItems.push('Time in minutes was not converted to seconds (1 min = 60 s)');
        }
        if (needsConv && !hasConvBox) missingItems.push('Unit Conversion box (e.g., kOhm -> x10^3 Ohm, mA -> x10^-3 A, min -> x60 s)');

        const prefixFlags = [];
        const isKiloCircuit = q.R1 >= 1000 || q.R2 >= 1000;
        if (isKiloCircuit && hasCurrUnit && !/\\b\\d+(?:\\.\\d+)?\\s*ma\\b/i.test(txt) && !/0\\.0\\d+\\s*a\\b/i.test(txt)) {
          errorCodes.push('ERR_V_OVER_KOHM_AS_A');
          prefixFlags.push('V / kOhm current was written as A instead of mA (missing x10^-3 factor)');
        }
        if (isKiloCircuit && hasPowUnit && !/\\b\\d+(?:\\.\\d+)?\\s*mw\\b/i.test(txt) && !/0\\.\\d+\\s*w\\b/i.test(txt)) {
          errorCodes.push('ERR_V_TIMES_MA_AS_W');
          prefixFlags.push('V * mA power was written as W instead of mW');
        }
        if (isKiloCircuit && hasEngUnit && matchValueInNums(nums, s.ET * 1000, false) && !matchValueInNums(nums, s.ET, false)) {
          errorCodes.push('ERR_MW_TIMES_S_AS_J');
          prefixFlags.push('mW multiplied by seconds was written directly as J without x10^-3 factor');
        }
        const unitCount = [hasOhmUnit, hasCurrUnit, hasVoltUnit, hasPowUnit, hasEngUnit].filter(Boolean).length;
        const c8 = (prefixFlags.length === 0 && unitCount >= 4) ? 1.0 : ((prefixFlags.length <= 1 && unitCount >= 2) ? 0.5 : 0);
        if (c8 < 1.0 && !errorCodes.includes('ERR_SI_CASE_OR_MISSING_UNIT')) {
          errorCodes.push('ERR_SI_CASE_OR_MISSING_UNIT');
        }

        const finalMarks = +(c1 + c2 + c3 + c4 + c5 + c6 + c7 + c8).toFixed(1);
        const allFlags = prefixFlags.concat(missingItems);

        const structuredRecord = {
          rubric_id: 'ilc-dc-series-parallel-8c-v1',
          question_no: qNo,
          handwritten_pass: true,
          sketch_present: hasSketchLabels,
          conversion_box_present: hasConvBox,
          scores: {
            C1_RT: c1,
            C2_I: c2,
            C3_V: c3,
            C4_P: c4,
            C5_E: c5,
            C6_steps: c6,
            C7_conversion: c7,
            C8_prefix: c8
          },
          total_mark: finalMarks,
          error_codes: Array.from(new Set(errorCodes)),
          flags: allFlags
        };

        return {
          status: 'GRADED',
          rawMarks: finalMarks,
          finalMarks,
          deducted: 0,
          aiFlagged: false,
          aiReasons: [],
          missingItems,
          prefixFlags,
          breakdown: { c1, c2, c3, c4, c5, c6, c7, c8 },
          record: structuredRecord,
          ocrConfidence: Math.round(ocrConfidence || 0),
          wordCount
        };
      }

      function updateScoreSummary() {
        let uploaded = 0, totalMarks = 0, aiFlags = 0;
        assignedQuestions.forEach((q) => {
          const ans = state.answers[q.id];
          if (ans) {
            uploaded++;
            totalMarks += Number(ans.finalMarks || 0);
            if (ans.aiFlagged) aiFlags++;
          }
        });
        totalMarks = +totalMarks.toFixed(1);
        const pct = Math.round((totalMarks / 50) * 100);
        progressPill.textContent = 'Uploaded: ' + uploaded + '/5 • Score: ' + totalMarks.toFixed(1) + '/50 (' + pct + '%)' + (aiFlags > 0 ? (' • ⚠️ ' + aiFlags + ' Rejected') : '');
        return { uploaded, totalMarks, pct, aiFlags };
      }

      function fmtUnit(val, unit, milliUnit) {
        const num = Number(val);
        if (milliUnit && Math.abs(num) < 1 && Math.abs(num) > 0) {
          const mv = num * 1000;
          return (Number.isInteger(Number(mv.toFixed(2))) ? Number(mv.toFixed(2)) : Number(mv.toFixed(2))) + ' ' + milliUnit;
        }
        return Number(num.toFixed(2)) + ' ' + unit;
      }

      function renderStaffAnswerKey(q) {
        if (!isStaff) return '';
        const s = q.sol;
        const has5 = s.I5 !== null && typeof s.I5 !== 'undefined';
        return '<details style="margin-top:0.75rem; background:#FFFBEB; border:1px solid #FCD34D; border-radius:8px; padding:0.6rem 0.85rem; font-size:0.82rem; color:#78350F;">' +
          '<summary style="cursor:pointer; font-weight:800; color:#92400E;">🔑 Official Answer Key (Admin / Staff Only — Hidden from Students)</summary>' +
          '<div style="margin-top:0.5rem; line-height:1.6;">' +
            '<div><strong>Resistance:</strong> R<sub>T</sub> = ' + fmtR(s.RT) + '</div>' +
            '<div><strong>Currents:</strong> I<sub>T</sub> = ' + fmtUnit(s.IT, 'A', 'mA') + ', I<sub>1</sub> = ' + fmtUnit(s.I1, 'A', 'mA') + ', I<sub>2</sub> = ' + fmtUnit(s.I2, 'A', 'mA') + ', I<sub>3</sub> = ' + fmtUnit(s.I3, 'A', 'mA') + ', I<sub>4</sub> = ' + fmtUnit(s.I4, 'A', 'mA') + (has5 ? (', I<sub>5</sub> = ' + fmtUnit(s.I5, 'A', 'mA')) : '') + '</div>' +
            '<div><strong>Voltages:</strong> V<sub>1</sub> = ' + fmtUnit(s.V1, 'V') + ', V<sub>2</sub> = ' + fmtUnit(s.V2, 'V') + ', V<sub>3</sub> = ' + fmtUnit(s.V3, 'V') + ', V<sub>4</sub> = ' + fmtUnit(s.V4, 'V') + (has5 ? (', V<sub>5</sub> = ' + fmtUnit(s.V5, 'V')) : '') + '</div>' +
            '<div><strong>Power:</strong> P<sub>1</sub> = ' + fmtUnit(s.P1, 'W', 'mW') + ', P<sub>2</sub> = ' + fmtUnit(s.P2, 'W', 'mW') + ', P<sub>3</sub> = ' + fmtUnit(s.P3, 'W', 'mW') + ', P<sub>4</sub> = ' + fmtUnit(s.P4, 'W', 'mW') + (has5 ? (', P<sub>5</sub> = ' + fmtUnit(s.P5, 'W', 'mW')) : '') + ', <strong>P<sub>T</sub> = ' + fmtUnit(s.PT, 'W', 'mW') + '</strong></div>' +
            '<div><strong>Energy (' + q.t + ' s):</strong> E<sub>1</sub> = ' + fmtUnit(s.E1, 'J') + ', E<sub>2</sub> = ' + fmtUnit(s.E2, 'J') + ', E<sub>3</sub> = ' + fmtUnit(s.E3, 'J') + ', E<sub>4</sub> = ' + fmtUnit(s.E4, 'J') + (has5 ? (', E<sub>5</sub> = ' + fmtUnit(s.E5, 'J')) : '') + ', <strong>E<sub>T</sub> = ' + fmtUnit(s.ET, 'J') + '</strong></div>' +
          '</div>' +
        '</details>';
      }

      function renderQuestions() {
        qListEl.innerHTML = assignedQuestions.map((q, idx) => {
          const ans = state.answers[q.id];
          const statusCls = ans ? (ans.aiFlagged ? 'flagged' : 'graded') : '';
          const statusTxt = ans
            ? (ans.aiFlagged ? ('⚠️ AI Flagged • ' + ans.finalMarks + '/10') : ('✓ Graded • ' + ans.finalMarks + '/10'))
            : 'Pending Paper Upload';
          return '<article class="tut-q-card" id="tut-q-' + q.id + '">' +
            '<div class="tut-q-head">' +
              '<span class="tut-q-badge">Question ' + (idx + 1) + ' of 5 &bull; Code ' + escHtml(q.id) + ' (10 Marks)</span>' +
              '<span class="tut-q-status ' + statusCls + '" id="status-' + q.id + '">' + statusTxt + '</span>' +
            '</div>' +
            '<p style="font-size:0.94rem; line-height:1.65; color:#1E293B; margin:0 0 0.5rem;">' + q.prompt + '</p>' +
            '<div class="tut-svg-wrap">' + renderSchematicSvg(q) + '</div>' +
            renderStaffAnswerKey(q) +
            '<div class="tut-upload-box">' +
              '<div style="font-size:0.83rem; font-weight:800; color:#0B2A4A; margin-bottom:0.25rem;">📸 Upload Handwritten Paper Working for Question ' + (idx + 1) + ' (A4/Foolscap, Blue/Black Pen Only):</div>' +
              '<div style="font-size:0.76rem; color:#475569; margin-bottom:0.45rem;">Must include: (1) Hand-drawn circuit sketch + current arrows &bull; (2) Unit Conversion box &bull; (3) Formula &rarr; Substitution &rarr; Boxed SI answer &bull; (4) KCL or Power balance check.</div>' +
              '<div class="tut-upload-row">' +
                '<input type="file" accept="image/*" id="file-' + q.id + '" class="tut-file-input" data-qid="' + q.id + '">' +
                '<button type="button" class="sim-btn btn-scan-q" data-qid="' + q.id + '" style="background:#1F5FA8; color:#FFF;">🔍 Scan &amp; Check Q' + (idx + 1) + '</button>' +
              '</div>' +
              '<img id="prev-' + q.id + '" class="tut-preview-img" alt="Uploaded working preview for Question ' + (idx + 1) + '">' +
              '<div id="fb-' + q.id + '" class="tut-feedback"></div>' +
            '</div>' +
          '</article>';
        }).join('');

        // Restore saved feedback & bind upload/scan handlers
        assignedQuestions.forEach((q, idx) => {
          const fileInput = document.getElementById('file-' + q.id);
          const prevImg = document.getElementById('prev-' + q.id);
          const scanBtn = qListEl.querySelector('.btn-scan-q[data-qid="' + q.id + '"]');
          const fbEl = document.getElementById('fb-' + q.id);
          let currentDataUrl = '';

          if (state.answers[q.id]) {
            showQuestionFeedback(q, state.answers[q.id], fbEl);
          }

          fileInput.addEventListener('change', () => {
            const f = fileInput.files && fileInput.files[0];
            if (!f) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
              currentDataUrl = ev.target.result;
              prevImg.src = currentDataUrl;
              prevImg.style.display = 'block';
            };
            reader.readAsDataURL(f);
          });

          scanBtn.addEventListener('click', async () => {
            if (state.submitted && !isStaff) {
              alert('Tutorial 1.1 has already been submitted or time has expired.');
              return;
            }
            if (!currentDataUrl) {
              alert('Please choose or capture a photo of your handwritten working for Question ' + (idx + 1) + ' first.');
              return;
            }
            scanBtn.disabled = true;
            scanBtn.textContent = '⏳ Scanning OCR & AI Integrity...';
            fbEl.style.display = 'block';
            fbEl.className = 'tut-feedback warn';
            fbEl.innerHTML = '⏳ Running handwritten OCR scan and AI/digital integrity analysis...';

            try {
              const [pixelStats, imgHash] = await Promise.all([
                analyzeImagePixels(currentDataUrl),
                sha256DataUrl(currentDataUrl)
              ]);
              const isDup = Object.keys(state.hashes || {}).some(k => k !== q.id && state.hashes[k] === imgHash);

              let ocrText = '';
              let ocrConf = 0;
              if (typeof Tesseract !== 'undefined' && Tesseract.recognize) {
                const res = await Tesseract.recognize(currentDataUrl, 'eng');
                ocrText = (res && res.data && res.data.text) || '';
                ocrConf = (res && res.data && res.data.confidence) || 0;
              }

              const result = gradeQuestionFromOcr(q, idx + 1, ocrText, ocrConf, pixelStats, isDup);
              state.answers[q.id] = { ...result, timestamp: new Date().toLocaleTimeString('en-MY') };
              if (!state.hashes) state.hashes = {};
              state.hashes[q.id] = imgHash;
              saveState();

              showQuestionFeedback(q, state.answers[q.id], fbEl);
              const stEl = document.getElementById('status-' + q.id);
              if (stEl) {
                stEl.className = 'tut-q-status ' + (result.aiFlagged ? 'flagged' : 'graded');
                stEl.textContent = result.aiFlagged
                  ? ('⚠️ AI Flagged • ' + result.finalMarks + '/10')
                  : ('✓ Graded • ' + result.finalMarks + '/10');
              }
              updateScoreSummary();
            } catch (err) {
              fbEl.className = 'tut-feedback warn';
              fbEl.innerHTML = '✗ Scan error: ' + escHtml(err.message || err);
            } finally {
              scanBtn.disabled = false;
              scanBtn.textContent = '🔍 Re-Scan Q' + (idx + 1);
            }
          });
        });

        updateScoreSummary();
      }

      function showQuestionFeedback(q, res, fbEl) {
        fbEl.style.display = 'block';
        const b = res.breakdown || {};
        const jsonBlock = res.record
          ? '<details style="margin-top:0.5rem;"><summary style="cursor:pointer; font-size:0.78rem; font-weight:700; color:#1F5FA8;">📋 View Structured JSON Record</summary>' +
            '<pre style="background:#0F172A; color:#E2E8F0; padding:0.65rem; border-radius:6px; font-size:0.74rem; overflow:auto; margin:0.35rem 0 0;">' + escHtml(JSON.stringify(res.record, null, 2)) + '</pre></details>'
          : '';

        if (res.aiFlagged || res.status === 'REJECT_NOT_HANDWRITTEN') {
          fbEl.className = 'tut-feedback ai-alert';
          fbEl.innerHTML =
            '<div class="tut-ai-banner">🚫 STATUS: REJECT_NOT_HANDWRITTEN &mdash; SCORE: 0.0 / 10.0 MARKS</div>' +
            '<div><strong>Gate Check Failed:</strong> ' + res.aiReasons.map(escHtml).join('; ') + '.</div>' +
            '<div style="margin-top:0.35rem;"><strong>Action Required:</strong> Write your complete solution neatly by hand on A4/foolscap paper (blue or black pen) with circuit sketch, name/date/initials, unit conversion box, and KCL/power balance check, then re-upload a clear photo.</div>' +
            jsonBlock;
          return;
        }
        const fmtC = (val, max, lbl) => {
          const v = Number(val || 0);
          const icon = v >= max ? '✅' : (v > 0 ? '🟡' : '❌');
          return icon + ' ' + lbl + ': <strong>' + v.toFixed(1) + '/' + max.toFixed(1) + '</strong>';
        };
        const row1 = [fmtC(b.c1, 1.5, 'C1 R<sub>T</sub>'), fmtC(b.c2, 1.5, 'C2 I'), fmtC(b.c3, 1.5, 'C3 V'), fmtC(b.c4, 1.5, 'C4 P')].join(' &nbsp;|&nbsp; ');
        const row2 = [fmtC(b.c5, 1.0, 'C5 E'), fmtC(b.c6, 1.0, 'C6 Working'), fmtC(b.c7, 1.0, 'C7 Conv. Box'), fmtC(b.c8, 1.0, 'C8 SI Prefix')].join(' &nbsp;|&nbsp; ');
        const prefixWarn = (res.prefixFlags && res.prefixFlags.length)
          ? '<div style="margin-top:0.35rem; color:#B45309;"><strong>⚠️ SI Prefix Flags:</strong> ' + res.prefixFlags.map(escHtml).join('; ') + '</div>'
          : '';
        const missNote = (res.missingItems && res.missingItems.length)
          ? '<div style="margin-top:0.35rem; color:#475569;"><strong>Missing / Checklist Notes:</strong> ' + res.missingItems.map(escHtml).join(' &bull; ') + '</div>'
          : '<div style="margin-top:0.35rem; color:#166534;"><strong>✓ All Gate &amp; Verification Items Detected</strong> (Sketch, Name/Date, KCL/Power Balance).</div>';

        fbEl.className = res.finalMarks >= 6 ? 'tut-feedback ok' : 'tut-feedback warn';
        fbEl.innerHTML =
          '<div><strong>✓ Handwritten Paper Verified (Gate Passed)</strong> &bull; OCR Confidence: ' + res.ocrConfidence + '%</div>' +
          '<div style="margin-top:0.35rem;">' + row1 + '</div>' +
          '<div style="margin-top:0.2rem;">' + row2 + '</div>' +
          prefixWarn + missNote +
          '<div style="margin-top:0.4rem;"><strong>Awarded Score: ' + Number(res.finalMarks).toFixed(1) + ' / 10.0 marks</strong></div>' +
          jsonBlock;
      }

      function lockUploadsOnExpire() {
        document.querySelectorAll('.tut-file-input, .btn-scan-q').forEach(el => { el.disabled = true; });
      }

      function startClock() {
        if (timerInterval) clearInterval(timerInterval);
        function tick() {
          if (!state.startedAt) return;
          const elapsed = Math.floor((Date.now() - state.startedAt) / 1000);
          const left = Math.max(0, DURATION_SEC - elapsed);
          const m = Math.floor(left / 60);
          const s = left % 60;
          clockEl.textContent = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
          if (left <= 300) clockEl.classList.add('urgent');
          else clockEl.classList.remove('urgent');
          if (left === 0 && !state.submitted) {
            clearInterval(timerInterval);
            lockUploadsOnExpire();
            submitFinalScore(true);
          }
        }
        tick();
        timerInterval = setInterval(tick, 1000);
      }

      function submitFinalScore(autoExpired) {
        const sum = updateScoreSummary();
        if (!autoExpired && sum.uploaded < 5 && !isStaff) {
          if (!confirm('You have only uploaded ' + sum.uploaded + ' of 5 questions. Submit anyway?')) return;
        }
        state.submitted = true;
        saveState();
        if (!isStaff) lockUploadsOnExpire();
        const btnRandAfter = document.getElementById('btn-new-random-set');
        if (btnRandAfter) btnRandAfter.style.display = 'inline-block';

        const elapsedSec = state.startedAt ? Math.min(DURATION_SEC, Math.floor((Date.now() - state.startedAt) / 1000)) : 0;
        const timeStr = EETTracker.formatDuration ? EETTracker.formatDuration(elapsedSec) : (Math.floor(elapsedSec / 60) + 'm');
        const flagTag = sum.aiFlags > 0 ? (' | REJECT_NOT_HANDWRITTEN (' + sum.aiFlags + ' Qs)') : ' | Integrity Clean';
        const scoreStr = 'Tutorial 1.1: ' + sum.totalMarks.toFixed(1) + '/50 (' + sum.pct + '% • ' + sum.uploaded + '/5 Qs) | Time: ' + timeStr + flagTag;

        finalStatus.style.color = '#1F5FA8';
        finalStatus.textContent = '⏳ Submitting Tutorial 1.1 marks to Google Sheets...';

        EETTracker.sendProgressToCloud('1', scoreStr, {
          activity: 'Tutorial 1.1',
          detail: 'Set [' + assignedQuestions.map(q => q.id).join(',') + ']' + (autoExpired ? ' (Auto-submitted at 60:00)' : '')
        }).then(res => {
          if (res && res.ok) {
            finalStatus.style.color = sum.aiFlags > 0 ? '#B91C1C' : '#166534';
            finalStatus.textContent = '✓ Tutorial 1.1 submitted! Final Score: ' + sum.totalMarks + '/50 (' + sum.pct + '%)' + (sum.aiFlags > 0 ? ' (⚠️ AI Integrity Flag recorded)' : '');
          } else {
            finalStatus.style.color = '#B45309';
            finalStatus.textContent = '⚠️ Saved locally (' + sum.totalMarks + '/50 • ' + sum.pct + '%). Ensure internet connection and retry if needed.';
          }
        });
      }

      // === DOWNLOAD PRINTABLE QUESTION SHEET & SUBMISSION REPORT ===
      function openPrintableHtml(title, bodyHtml) {
        const w = window.open('', '_blank', 'width=920,height=780');
        if (!w) { alert('Please allow pop-ups to download/print the PDF sheet.'); return; }
        w.document.write('<!DOCTYPE html><html><head><meta charset="UTF-8"><title>' + escHtml(title) + '</title>' +
          '<style>body{font-family:Arial,sans-serif;color:#0F172A;margin:24px;line-height:1.5;}' +
          'h1{color:#0B2A4A;font-size:18px;margin:0 0 4px;} .meta{font-size:12px;color:#334155;border-bottom:2px solid #0B2A4A;padding-bottom:8px;margin-bottom:14px;}' +
          '.qblk{border:1px solid #CBD5E1;border-radius:8px;padding:12px;margin-bottom:14px;page-break-inside:avoid;}' +
          '.qh{font-weight:700;color:#0B2A4A;margin-bottom:6px;} .svgc{text-align:center;margin:8px 0;}' +
          '@media print{.noprint{display:none;}}</style></head><body>' +
          '<div class="noprint" style="margin-bottom:12px;"><button onclick="window.print()" style="padding:8px 16px;background:#0B2A4A;color:#FFF;border:none;border-radius:6px;font-weight:700;cursor:pointer;">🖨️ Print / Save as PDF</button></div>' +
          bodyHtml + '</body></html>');
        w.document.close();
      }

      function downloadQuestionSheet() {
        const stuName = String(profile.name || 'STUDENT').toUpperCase();
        const stuCls = String(profile.studentClass || '-').toUpperCase();
        const qBlocks = assignedQuestions.map((q, idx) =>
          '<div class="qblk"><div class="qh">Question ' + (idx + 1) + ' (Code: ' + escHtml(q.id) + ' &bull; 10 Marks: 5 Criteria &times; 2 Marks)</div>' +
          '<p style="margin:0 0 8px; font-size:13px;">' + q.prompt + '</p>' +
          '<div class="svgc">' + renderSchematicSvg(q) + '</div></div>'
        ).join('');
        const htmlDoc =
          '<h1>POLITEKNIK MERLIMAU MELAKA &mdash; DJJ20263 TUTORIAL 1.1</h1>' +
          '<div class="meta"><strong>Name:</strong> ' + escHtml(stuName) + ' &nbsp;|&nbsp; <strong>Matric No.:</strong> ' + escHtml(activeMatric) + ' &nbsp;|&nbsp; <strong>Class:</strong> ' + escHtml(stuCls) + ' &nbsp;|&nbsp; <strong>Time Limit:</strong> 60 Minutes &nbsp;|&nbsp; <strong>Total:</strong> 50 Marks (10 Marks/Q) &nbsp;|&nbsp; <strong>Set:</strong> ' + assignedQuestions.map(q => q.id).join('-') + '</div>' +
          '<div style="background:#FEF2F2; border:1px solid #FCA5A5; border-left:4px solid #DC2626; padding:8px 10px; margin-bottom:12px; font-size:11.5px; color:#7F1D1D;">' +
            '<strong>Submission Rule (Handwritten Only):</strong> Typed, copy-pasted, or digitally typeset solutions will not be graded. Write neatly by hand on A4/foolscap paper (blue or black pen) and upload 1 clear scan/photo per question. For every question include: ' +
            '(1) hand-drawn circuit sketch labeling V<sub>S</sub>, resistor values with prefixes &amp; current arrows (I<sub>T</sub>, I<sub>A</sub>, I<sub>B</sub>); ' +
            '(2) short Unit Conversion box (e.g., k&Omega; &rarr; &times;10<sup>3</sup> &Omega;, 1 min = 60 s); ' +
            '(3) step-by-step formula &rarr; substitution &rarr; boxed final answer with SI prefix; and ' +
            '(4) one verification line for KCL (I<sub>T</sub> = &Sigma;I<sub>branch</sub>) or power balance (P<sub>T</sub> = &Sigma;P<sub>R</sub>). AI/screenshot submissions incur a 50% deduction.' +
          '</div>' +
          qBlocks;
        openPrintableHtml('DJJ20263_Tutorial_1_1_' + activeMatric, htmlDoc);
      }

      function downloadSubmissionReport() {
        const sum = updateScoreSummary();
        const rows = assignedQuestions.map((q, idx) => {
          const a = state.answers[q.id];
          const b = (a && a.breakdown) || {};
          const rubStr = a
            ? (a.aiFlagged ? 'REJECT_NOT_HANDWRITTEN' : ('C1:' + (b.c1 || 0) + ' C2:' + (b.c2 || 0) + ' C3:' + (b.c3 || 0) + ' C4:' + (b.c4 || 0) + ' C5:' + (b.c5 || 0) + ' C6:' + (b.c6 || 0) + ' C7:' + (b.c7 || 0) + ' C8:' + (b.c8 || 0)))
            : '-';
          return '<tr><td>Q' + (idx + 1) + ' (' + escHtml(q.id) + ')</td><td>' + rubStr + '</td><td>' +
            (a ? (a.aiFlagged ? '🚫 REJECT_NOT_HANDWRITTEN' : '✓ Handwritten OK') : 'Not uploaded') + '</td><td><strong>' +
            (a ? (Number(a.finalMarks).toFixed(1) + '/10.0') : '0.0/10.0') + '</strong></td></tr>';
        }).join('');
        const htmlDoc =
          '<h1>DJJ20263 TUTORIAL 1.1 &mdash; SUBMISSION REPORT</h1>' +
          '<div class="meta"><strong>Name:</strong> ' + escHtml(String(profile.name || '').toUpperCase()) + ' &nbsp;|&nbsp; <strong>Matric No.:</strong> ' + escHtml(activeMatric) + ' &nbsp;|&nbsp; <strong>Date:</strong> ' + escHtml(new Date().toLocaleString('en-MY')) + '</div>' +
          '<table border="1" cellspacing="0" cellpadding="8" style="width:100%; border-collapse:collapse; font-size:12px;">' +
          '<tr style="background:#0B2A4A; color:#FFF;"><th>Question</th><th>C1–C8 Rubric Breakdown (10.0 Marks)</th><th>Gate Check</th><th>Final Marks</th></tr>' +
          rows +
          '<tr style="background:#F1F5F9;"><td colspan="3"><strong>TOTAL SCORE (Percentage = Marks / 50 &times; 100%)</strong></td><td><strong>' + sum.totalMarks.toFixed(1) + ' / 50.0 (' + sum.pct + '%)</strong></td></tr></table>';
        openPrintableHtml('DJJ20263_Tutorial_1_1_Report_' + activeMatric, htmlDoc);
      }

      function downloadJsonRecords() {
        const records = assignedQuestions.map((q, idx) => {
          const a = state.answers[q.id];
          if (a && a.record) return a.record;
          return {
            question_no: idx + 1,
            handwritten_pass: false,
            sketch_present: false,
            conversion_box_present: false,
            scores: { C1_RT: 0, C2_I: 0, C3_V: 0, C4_P: 0, C5_E: 0, C6_steps: 0, C7_conversion: 0, C8_prefix: 0 },
            total_mark: 0.0,
            flags: ['Not uploaded']
          };
        });
        const sum = updateScoreSummary();
        const payload = {
          course: 'DJJ20263',
          assessment: 'Tutorial 1.1',
          student_name: String(profile.name || '').toUpperCase(),
          matric: activeMatric,
          student_class: String(profile.studentClass || '').toUpperCase(),
          total_mark: sum.totalMarks,
          max_mark: 50.0,
          percentage: sum.pct,
          generated_at: new Date().toISOString(),
          questions: records
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8;' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'DJJ20263_Tutorial_1_1_' + activeMatric + '.json';
        a.click();
      }

      document.getElementById('btn-download-sheet').addEventListener('click', downloadQuestionSheet);
      document.getElementById('btn-download-sheet-pre').addEventListener('click', downloadQuestionSheet);
      document.getElementById('btn-download-report').addEventListener('click', downloadSubmissionReport);
      document.getElementById('btn-download-report-bottom').addEventListener('click', downloadSubmissionReport);
      document.getElementById('btn-download-json').addEventListener('click', downloadJsonRecords);
      document.getElementById('btn-final-submit').addEventListener('click', () => submitFinalScore(false));

      document.getElementById('btn-start-tutorial').addEventListener('click', () => {
        if (!state.startedAt) {
          state.startedAt = Date.now();
          saveState();
        }
        briefingCard.style.display = 'none';
        workspace.style.display = 'block';
        renderQuestions();
        startClock();
      });

      let currentSchedule = { open: false, enabled: false, session_code: '', session_label: '', start_date: '', end_date: '', reason: '' };
      let activeSessionsList = [];

      function refreshViewForRole() {
        const seedStr = (state && state.customSeed) ? state.customSeed : activeMatric;
        assignedQuestions = pickQuestionsForMatric(seedStr);
        const banner = document.getElementById('student-id-banner');
        if (banner) {
          const pracTag = (state && state.practiceRound > 0) ? (' • 🎲 Extra Practice Set #' + state.practiceRound) : '';
          banner.textContent = 'Assigned Set for ' + String(profile.name || 'User').toUpperCase() + ' (' + activeMatric + pracTag + '): [' + assignedQuestions.map(q => q.id).join(', ') + ']';
        }
        const btnRand = document.getElementById('btn-new-random-set');
        if (btnRand) {
          btnRand.style.display = (isStaff || (state && state.submitted)) ? 'inline-block' : 'none';
        }

        if (isStaff) {
          staffPanel.style.display = 'block';
          const schedSummary = (currentSchedule.start_date || currentSchedule.end_date)
            ? (' • Schedule: ' + (currentSchedule.session_label || currentSchedule.session_code || 'Custom') + ' (' + (currentSchedule.start_date || 'Any') + ' → ' + (currentSchedule.end_date || 'Any') + ')')
            : '';
          staffStatus.textContent = isUnlocked
            ? ('🔓 OPEN FOR STUDENTS' + schedSummary)
            : ('🔒 LOCKED (' + (currentSchedule.reason || 'Locked by lecturer') + ')' + schedSummary);
          btnToggleRelease.textContent = isUnlocked ? '🔒 Lock Tutorial 1.1' : '🔓 Unlock for Students';
          btnToggleRelease.style.background = isUnlocked ? '#DC2626' : '#16A34A';
          btnToggleRelease.style.color = '#FFFFFF';
          lockedView.style.display = 'none';
          briefingCard.style.display = 'none';
          workspace.style.display = 'block';
          clockEl.textContent = 'PREVIEW';
          renderQuestions();
          return;
        }

        if (!isUnlocked) {
          lockedView.style.display = 'block';
          const reasonEl = document.getElementById('student-lock-reason');
          if (reasonEl && currentSchedule && currentSchedule.reason && currentSchedule.reason !== 'Locked by lecturer') {
            reasonEl.innerHTML = '<strong>📅 Schedule Notice:</strong> ' + currentSchedule.reason + '<br>Please return during the active tutorial period or check with your lecturer.';
          }
          briefingCard.style.display = 'none';
          workspace.style.display = 'none';
          return;
        }

        lockedView.style.display = 'none';
        if (state.startedAt) {
          briefingCard.style.display = 'none';
          workspace.style.display = 'block';
          renderQuestions();
          startClock();
          if (state.submitted) lockUploadsOnExpire();
        } else {
          briefingCard.style.display = 'block';
          workspace.style.display = 'none';
        }
      }

      function populateScheduleControls() {
        const sel = document.getElementById('tut-sched-session');
        const inpS = document.getElementById('tut-sched-start');
        const inpE = document.getElementById('tut-sched-end');
        if (sel) {
          sel.innerHTML = '<option value="">-- Custom Dates / No Session --</option>' +
            activeSessionsList.map(s => '<option value="' + s.session_code + '">' + (s.label || s.session_code) + ' (' + (s.start_date || '?') + ' to ' + (s.end_date || '?') + ')</option>').join('');
          if (currentSchedule.session_code) sel.value = currentSchedule.session_code;
        }
        if (inpS) inpS.value = currentSchedule.start_date || '';
        if (inpE) inpE.value = currentSchedule.end_date || '';
      }

      function fetchReleaseStatus() {
        const url = EETTracker.getScriptUrl();
        if (!url) {
          isUnlocked = false;
          refreshViewForRole();
          return;
        }
        fetch(url + '?action=get_settings')
          .then(r => r.json())
          .then(d => {
            isUnlocked = !!(d && d.tutorial_1_1_enabled === true);
            if (d && d.tutorial_schedules && d.tutorial_schedules['1.1']) {
              currentSchedule = d.tutorial_schedules['1.1'];
            }
            if (d && Array.isArray(d.active_sessions)) {
              activeSessionsList = d.active_sessions;
              populateScheduleControls();
            }
            refreshViewForRole();
          })
          .catch(() => {
            isUnlocked = false;
            refreshViewForRole();
          });
      }

      const selSched = document.getElementById('tut-sched-session');
      if (selSched) {
        selSched.addEventListener('change', () => {
          const picked = activeSessionsList.find(s => s.session_code === selSched.value);
          if (picked) {
            const inpS = document.getElementById('tut-sched-start');
            const inpE = document.getElementById('tut-sched-end');
            if (inpS && picked.start_date) inpS.value = picked.start_date;
            if (inpE && picked.end_date) inpE.value = picked.end_date;
          }
        });
      }

      function saveTutorialSchedule(payloadObj, okMsg) {
        const url = EETTracker.getScriptUrl();
        if (!url) return;
        staffMsg.textContent = '⏳ Saving Tutorial 1.1 schedule to Google Apps Script...';
        fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
          body: JSON.stringify(Object.assign({
            action: 'staff_set_tutorial_access',
            token: profile.token || '',
            tutorial_id: '1.1'
          }, payloadObj))
        })
          .then(r => r.json())
          .then(res => {
            if (!res || !res.ok) {
              staffMsg.textContent = '✗ ' + ((res && res.error) || 'Failed — ensure the latest Code.gs is deployed as a New version.');
              return;
            }
            isUnlocked = !!res.tutorial_1_1_enabled;
            if (res.schedule) { currentSchedule = res.schedule; populateScheduleControls(); }
            staffMsg.textContent = okMsg;
            refreshViewForRole();
          })
          .catch(() => { staffMsg.textContent = '✗ Connection error saving schedule.'; });
      }

      const btnSaveSched = document.getElementById('btn-save-sched');
      if (btnSaveSched) {
        btnSaveSched.addEventListener('click', () => {
          const sc = (document.getElementById('tut-sched-session') || {}).value || '';
          const sd = (document.getElementById('tut-sched-start') || {}).value || '';
          const ed = (document.getElementById('tut-sched-end') || {}).value || '';
          saveTutorialSchedule({ enabled: true, session_code: sc, start_date: sd, end_date: ed }, '✓ Schedule saved! Tutorial 1.1 will open automatically within the set period.');
        });
      }

      const btnClearSched = document.getElementById('btn-clear-sched');
      if (btnClearSched) {
        btnClearSched.addEventListener('click', () => {
          saveTutorialSchedule({ enabled: isUnlocked, clear_schedule: true }, '✓ Date schedule cleared (manual Lock/Unlock mode).');
        });
      }

      const btnNewRandom = document.getElementById('btn-new-random-set');
      if (btnNewRandom) {
        btnNewRandom.addEventListener('click', () => {
          if (!confirm('Generate a brand-new random set of 5 questions from the 100-question bank for extra practice? (Your previous submitted score remains safely recorded.)')) return;
          state.practiceRound = (state.practiceRound || 0) + 1;
          state.customSeed = activeMatric + '#PRACTICE-' + state.practiceRound + '-' + Date.now();
          state.startedAt = Date.now();
          state.submitted = false;
          state.answers = {};
          state.hashes = {};
          saveState();
          finalStatus.textContent = '🎲 Loaded Extra Practice Set #' + state.practiceRound + '! Good luck!';
          finalStatus.style.color = '#7C3AED';
          refreshViewForRole();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      }

      if (btnToggleRelease) {
        btnToggleRelease.addEventListener('click', () => {
          const url = EETTracker.getScriptUrl();
          if (!url) return;
          const nextState = !isUnlocked;
          staffMsg.textContent = '⏳ Updating Tutorial 1.1 release status on Google Apps Script...';
          fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
            body: JSON.stringify({
              action: 'staff_set_tutorial_access',
              token: profile.token || '',
              tutorial_id: '1.1',
              enabled: nextState
            })
          })
            .then(r => r.json())
            .then(res => {
              if (!res || !res.ok) {
                staffMsg.textContent = '✗ ' + ((res && res.error) || 'Failed — ensure the latest Code.gs is deployed as a New version.');
                return;
              }
              isUnlocked = !!res.tutorial_1_1_enabled;
              staffMsg.textContent = isUnlocked
                ? '✓ Tutorial 1.1 is now UNLOCKED for students!'
                : '✓ Tutorial 1.1 is now LOCKED for students.';
              refreshViewForRole();
            })
            .catch(() => {
              staffMsg.textContent = '✗ Connection error updating release status.';
            });
        });
      }

      if (btnStaffPreview) {
        btnStaffPreview.addEventListener('click', () => {
          const custom = previewMatricInput.value.trim().toUpperCase();
          activeMatric = custom || String(profile.matric || 'JMHZ').toUpperCase();
          refreshViewForRole();
        });
      }

      document.getElementById('btn-recheck-lock').addEventListener('click', fetchReleaseStatus);
      fetchReleaseStatus();
    });
  </script>
</body>
</html>`;

fs.writeFileSync(path.join(__dirname, '..', 'tutorial1_1.html'), html, 'utf8');
console.log('Generated tutorial1_1.html (40-Q Randomized Bank, 60-min Timer, OCR + AI Detection) successfully.');
