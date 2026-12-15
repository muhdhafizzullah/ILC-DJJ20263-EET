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
      <div id="staff-release-msg" style="margin-top:0.55rem; font-size:0.84rem; font-weight:700; color:#FFE6A8;"></div>
    </section>

    <!-- LOCKED STATE FOR STUDENTS -->
    <section id="student-locked-view" class="tut-lock-box" style="display:none;">
      <div style="font-size:2.6rem; margin-bottom:0.5rem;">🔒</div>
      <h2 style="color:#92400E; margin:0 0 0.5rem; font-size:1.3rem;">Tutorial 1.1 Is Currently Locked</h2>
      <p style="color:#78350F; max-width:560px; margin:0 auto 1rem; font-size:0.93rem;">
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
        <div class="tut-rule-pill"><strong>📊 10 Marks / Question (50 Marks Total):</strong> 5 criteria &times; 2 marks each (R<sub>T</sub>, Currents, Voltages, Power, Energy) with ECF &amp; unit rules.</div>
        <div class="tut-rule-pill" style="border-left-color:#DC2626;"><strong>🛡️ AI &amp; Digital Cheat Detection:</strong> Screenshots, AI-generated solutions, or duplicate images trigger an <strong>AI Integrity Flag</strong> and an automatic <strong>50% mark deduction</strong>.</div>
      </div>

      <div style="background:#FEF2F2; border:1.5px solid #FCA5A5; border-left:5px solid #DC2626; border-radius:10px; padding:0.85rem 1.05rem; margin-bottom:1rem; font-size:0.86rem; color:#7F1D1D; line-height:1.55;">
        <div style="font-weight:800; font-size:0.92rem; margin-bottom:0.35rem; color:#991B1B;">✍️ Submission Rule (Handwritten Only)</div>
        <p style="margin:0 0 0.45rem;"><strong>Typed, copy-pasted, or digitally typeset solutions will not be graded.</strong> Write your complete solution neatly by hand on <strong>A4 / foolscap paper (blue or black pen)</strong>, then submit the physical sheet or a single clear scan/photo. For <strong>every question</strong>, you must include:</p>
        <ol style="margin:0 0 0 1.25rem; padding:0;">
          <li>A quick <strong>hand-drawn circuit sketch</strong> labeling V<sub>S</sub>, every resistor value with its prefix, and arrows for branch currents (I<sub>T</sub>, I<sub>A</sub>, I<sub>B</sub>).</li>
          <li>A short <strong>Unit Conversion box</strong> before substituting numbers (e.g., k&Omega; &rarr; &times; 10<sup>3</sup> &Omega;, 1 min = 60 s).</li>
          <li>Step-by-step <strong>formula &rarr; numerical substitution &rarr; final answer</strong> with correct SI prefix boxed clearly.</li>
          <li>One short handwritten line at the end verifying <strong>KCL</strong> (I<sub>T</sub> = &Sigma;I<sub>branch</sub>) or <strong>power balance</strong> (P<sub>T</sub> = &Sigma;P<sub>R</sub>).</li>
        </ol>
      </div>

      <details style="margin-bottom:1rem; background:#F8FAFC; border:1px solid #C9D3E0; border-radius:10px; padding:0.75rem 1rem;">
        <summary style="cursor:pointer; font-weight:800; color:#0B2A4A; font-size:0.9rem;">📋 View Official Marking Rubric (10 Marks per Question) &amp; ECF Policy</summary>
        <div class="eet-table-wrap" style="margin-top:0.75rem;">
          <table class="eet-table" style="font-size:0.82rem;">
            <thead>
              <tr><th>Criterion</th><th>Excellent (2 Marks)</th><th>Partial (1 Mark)</th><th>Needs Improvement (0 Marks)</th></tr>
            </thead>
            <tbody>
              <tr><td><strong>1. Total Resistance (R<sub>T</sub>)</strong></td><td>Correctly reduces all series/parallel groups &amp; states R<sub>T</sub> with accurate unit (&Omega; or k&Omega;).</td><td>Correct reduction method, minor arithmetic slip or missing/wrong unit.</td><td>Incorrect formula or no valid attempt.</td></tr>
              <tr><td><strong>2. Currents (I<sub>T</sub>, branch &amp; component)</strong></td><td>Applies Ohm&rsquo;s law (I = V<sub>S</sub>/R<sub>T</sub>) &amp; current division/KCL for every branch &amp; resistor with units (A or mA).</td><td>Finds I<sub>T</sub> or most branch currents with minor division/carry-through slip.</td><td>Fails to find I<sub>T</sub> or misapplies series/parallel current rules.</td></tr>
              <tr><td><strong>3. Voltages (section, branch &amp; component)</strong></td><td>Applies Ohm&rsquo;s law (V = IR) &amp; KVL/voltage division for every section &amp; resistor with units (V).</td><td>Correct method across sections with one minor error or missing drop.</td><td>Confuses parallel node voltages with series drops or no attempt.</td></tr>
              <tr><td><strong>4. Power (P<sub>T</sub> &amp; each resistor)</strong></td><td>Computes power for every resistor (P = VI, I<sup>2</sup>R, V<sup>2</sup>/R) &amp; verifies P<sub>T</sub> with units (W or mW).</td><td>Accurate formula used, omits one component or minor rounding/unit slip.</td><td>Wrong power formula or missing calculations.</td></tr>
              <tr><td><strong>5. Energy (E<sub>T</sub> &amp; each resistor)</strong></td><td>Converts time t to seconds where needed &amp; computes E = Pt for every resistor and E<sub>T</sub> in joules (J).</td><td>Correct E = Pt formula, forgets minute-to-second conversion or omits one resistor.</td><td>Wrong energy formula or no valid attempt.</td></tr>
            </tbody>
          </table>
        </div>
        <ul style="margin:0.65rem 0 0 1.2rem; font-size:0.82rem; color:#334155; line-height:1.55;">
          <li><strong>Error-Carried-Forward (ECF):</strong> If R<sub>T</sub> is wrong in Criterion 1, marks are deducted there only; subsequent criteria still earn credit if applied consistently.</li>
          <li><strong>Units &amp; Rounding:</strong> Exact fractions or decimals rounded to &ge; 2 decimal places accepted (e.g., 4/3 A &approx; 1.33 A). Max <strong>-1 mark per question</strong> deducted if units are repeatedly omitted or prefixed incorrectly.</li>
          <li><strong>Total Score:</strong> 5 questions &times; 10 marks = <strong>50 marks</strong> &rarr; Percentage = (Marks Earned / 50) &times; 100%.</li>
        </ul>
      </details>
      <div style="display:flex; gap:0.65rem; flex-wrap:wrap; align-items:center;">
        <button type="button" id="btn-start-tutorial" class="sim-btn" style="background:#16A34A; color:#FFF; font-size:0.98rem; padding:0.7rem 1.35rem;">▶ Start Tutorial 1.1 (Begin 60-Minute Timer)</button>
        <button type="button" id="btn-download-sheet-pre" class="sim-btn" style="background:#1F5FA8; color:#FFF; display:none;">📥 Download Question Sheet (PDF / Print)</button>
      </div>
    </section>

    <!-- ACTIVE TUTORIAL WORKSPACE -->
    <div id="tutorial-workspace" style="display:none;">
      <div class="tut-timer-bar">
        <div style="display:flex; align-items:center; gap:0.85rem; flex-wrap:wrap;">
          <span>⏱️ Time Remaining: <span id="tut-clock" class="tut-timer-clock">60:00</span></span>
          <span id="tut-progress-pill" style="background:rgba(255,255,255,0.16); padding:3px 10px; border-radius:999px; font-size:0.82rem; font-weight:700;">Uploaded: 0/5 &bull; Score: 0/50 (0%)</span>
        </div>
        <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
          <button type="button" id="btn-download-sheet" class="sim-btn" style="background:#E0A526; color:#0B2A4A; font-weight:800; padding:0.45rem 0.9rem; font-size:0.84rem;">📥 Download Question Sheet</button>
          <button type="button" id="btn-download-report" class="sim-btn" style="background:#1F5FA8; color:#FFF; padding:0.45rem 0.9rem; font-size:0.84rem;">📄 Download Report</button>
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
          <button type="button" id="btn-download-report-bottom" class="sim-btn" style="background:#0B2A4A; color:#FFF;">📥 Download Submission Receipt</button>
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
      const AI_PENALTY_RATIO = 0.5; // 50% mark deduction when AI/digital cheat is flagged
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

      function gradeQuestionFromOcr(q, ocrText, ocrConfidence, pixelStats, isDuplicateHash) {
        const nums = extractNumbersFromOcr(ocrText);
        const s = q.sol;
        const txt = String(ocrText || '');

        // Official 10-Mark Rubric: 5 criteria x 2 marks each (0 = Needs Improvement, 1 = Partial, 2 = Excellent)
        // 1. Total Resistance (RT)
        const hasRT = matchValueInNums(nums, s.RT, true);
        const hasOhmUnit = /ohm|kohm|Ω|kΩ|\\bko\\b/i.test(txt);
        const mRT = hasRT ? (hasOhmUnit ? 2 : 1) : 0;

        // 2. Currents (IT + branch/component currents)
        const hasIT = matchValueInNums(nums, s.IT, true);
        const branchCurrents = [s.I1, s.I2, s.I3, s.I4, s.I5].filter(v => v !== null && typeof v !== 'undefined' && Math.abs(v - s.IT) > 1e-6);
        const hasBranchI = branchCurrents.some(v => matchValueInNums(nums, v, true));
        const mI = (hasIT && hasBranchI) ? 2 : ((hasIT || hasBranchI) ? 1 : 0);

        // 3. Voltages (section, branch & component voltages)
        const vVals = Array.from(new Set([s.V1, s.V2, s.V3, s.V4, s.V5].filter(v => v !== null && typeof v !== 'undefined').map(v => Number(v.toFixed(2)))));
        const vHits = vVals.filter(v => matchValueInNums(nums, v, false)).length;
        const mV = vHits >= 2 ? 2 : (vHits === 1 ? 1 : 0);

        // 4. Power (PT & individual resistor powers)
        const hasPT = matchValueInNums(nums, s.PT, true);
        const compPowers = [s.P1, s.P2, s.P3, s.P4, s.P5].filter(v => v !== null && typeof v !== 'undefined');
        const hasCompP = compPowers.some(v => matchValueInNums(nums, v, true));
        const mP = (hasPT && hasCompP) ? 2 : ((hasPT || hasCompP) ? 1 : 0);

        // 5. Energy (ET & individual resistor energies)
        const hasET = matchValueInNums(nums, s.ET, true);
        const compEnergies = [s.E1, s.E2, s.E3, s.E4, s.E5].filter(v => v !== null && typeof v !== 'undefined');
        const hasCompE = compEnergies.some(v => matchValueInNums(nums, v, true));
        const mE = (hasET && hasCompE) ? 2 : ((hasET || hasCompE) ? 1 : 0);

        let earnedBeforeUnit = mRT + mI + mV + mP + mE; // max 10

        // Units rule: deduct at most 1 mark per question if units are repeatedly omitted
        const unitHits = [
          /ohm|kohm|Ω/i.test(txt),
          /\\b\\d+(?:\\.\\d+)?\\s*m?a\\b/i.test(txt),
          /\\b\\d+(?:\\.\\d+)?\\s*v\\b/i.test(txt),
          /\\b\\d+(?:\\.\\d+)?\\s*m?w\\b/i.test(txt),
          /\\b\\d+(?:\\.\\d+)?\\s*j\\b/i.test(txt)
        ].filter(Boolean).length;
        const unitPenalty = (earnedBeforeUnit >= 4 && unitHits < 2) ? 1 : 0;
        const rawMarks = Math.max(0, earnedBeforeUnit - unitPenalty);

        // AI / Digital Integrity checks
        const aiReasons = [];
        AI_PHRASE_PATTERNS.forEach(re => {
          if (re.test(txt)) aiReasons.push('AI/LLM boilerplate phrasing detected in uploaded working');
        });
        if (pixelStats.whiteRatio > 0.74 && pixelStats.brightStd < 3.5) {
          aiReasons.push('Digital screenshot / flat computer-rendered white canvas detected (no natural paper texture)');
        }
        const wordCount = txt.trim().split(/\\s+/).filter(Boolean).length;
        if (ocrConfidence >= 93 && wordCount >= 25 && pixelStats.brightStd < 6.5) {
          aiReasons.push('Uniform computer-typed font detected instead of handwritten working');
        }
        if (isDuplicateHash) {
          aiReasons.push('Duplicate image file reused from another question');
        }

        const uniqueReasons = Array.from(new Set(aiReasons));
        const aiFlagged = uniqueReasons.length > 0;
        const finalMarks = aiFlagged ? Math.round(rawMarks * (1 - AI_PENALTY_RATIO)) : rawMarks;
        const deducted = rawMarks - finalMarks;

        return {
          rawMarks,
          finalMarks,
          deducted,
          unitPenalty,
          aiFlagged,
          aiReasons: uniqueReasons,
          breakdown: { mRT, mI, mV, mP, mE },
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
        const pct = Math.round((totalMarks / 50) * 100);
        progressPill.textContent = 'Uploaded: ' + uploaded + '/5 • Score: ' + totalMarks + '/50 (' + pct + '%)' + (aiFlags > 0 ? (' • ⚠️ ' + aiFlags + ' AI Flag') : '');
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

              const result = gradeQuestionFromOcr(q, ocrText, ocrConf, pixelStats, isDup);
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
        const tag2 = (m, lbl) => {
          const score = typeof m === 'number' ? m : (m ? 2 : 0);
          const icon = score === 2 ? '✅' : (score === 1 ? '🟡' : '❌');
          return icon + ' ' + lbl + ': <strong>' + score + '/2</strong>';
        };
        const details = [
          tag2(b.mRT, 'R<sub>T</sub>'),
          tag2(b.mI, 'Currents'),
          tag2(b.mV, 'Voltages'),
          tag2(b.mP, 'Power'),
          tag2(b.mE, 'Energy')
        ].join(' &nbsp;|&nbsp; ');
        const unitNote = res.unitPenalty ? ' <span style="color:#B45309; font-weight:700;">(-1 mark: repeated missing/wrong units)</span>' : '';

        if (res.aiFlagged) {
          fbEl.className = 'tut-feedback ai-alert';
          fbEl.innerHTML =
            '<div class="tut-ai-banner">⚠️ AI / DIGITAL CHEAT DETECTED &mdash; 50% MARK DEDUCTION APPLIED (-' + res.deducted + ' marks)</div>' +
            '<div><strong>Detected Signals:</strong> ' + res.aiReasons.map(escHtml).join('; ') + '.</div>' +
            '<div style="margin-top:0.35rem;"><strong>Rubric (10 Marks):</strong> ' + details + unitNote + '</div>' +
            '<div style="margin-top:0.35rem;"><strong>Raw Marks:</strong> ' + res.rawMarks + '/10 &rarr; <strong>Final Awarded: ' + res.finalMarks + '/10</strong> (logged with Integrity Flag).</div>';
        } else {
          fbEl.className = res.finalMarks >= 6 ? 'tut-feedback ok' : 'tut-feedback warn';
          fbEl.innerHTML =
            '<div><strong>✓ Handwritten Paper Verified (Integrity Clean)</strong> &bull; OCR Confidence: ' + res.ocrConfidence + '%</div>' +
            '<div style="margin-top:0.35rem;"><strong>Rubric (10 Marks):</strong> ' + details + unitNote + '</div>' +
            '<div style="margin-top:0.35rem;"><strong>Awarded Score: ' + res.finalMarks + ' / 10 marks</strong></div>';
        }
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

        const elapsedSec = state.startedAt ? Math.min(DURATION_SEC, Math.floor((Date.now() - state.startedAt) / 1000)) : 0;
        const timeStr = EETTracker.formatDuration ? EETTracker.formatDuration(elapsedSec) : (Math.floor(elapsedSec / 60) + 'm');
        const flagTag = sum.aiFlags > 0 ? (' | AI_FLAGGED (' + sum.aiFlags + ' Qs - 50% Penalty)') : ' | Integrity Clean';
        const scoreStr = 'Tutorial 1.1: ' + sum.totalMarks + '/50 (' + sum.pct + '% • ' + sum.uploaded + '/5 Qs) | Time: ' + timeStr + flagTag;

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
          const rubStr = a ? ('R_T:' + (b.mRT || 0) + '/2, I:' + (b.mI || 0) + '/2, V:' + (b.mV || 0) + '/2, P:' + (b.mP || 0) + '/2, E:' + (b.mE || 0) + '/2' + (a.unitPenalty ? ' (-1 unit)' : '')) : '-';
          return '<tr><td>Q' + (idx + 1) + ' (' + escHtml(q.id) + ')</td><td>' + rubStr + '</td><td>' + (a ? (a.rawMarks + '/10') : 'Not uploaded') + '</td><td>' +
            (a ? (a.aiFlagged ? ('⚠️ AI Flagged (-' + a.deducted + ')') : '✓ Clean') : '-') + '</td><td><strong>' +
            (a ? (a.finalMarks + '/10') : '0/10') + '</strong></td></tr>';
        }).join('');
        const htmlDoc =
          '<h1>DJJ20263 TUTORIAL 1.1 &mdash; SUBMISSION REPORT</h1>' +
          '<div class="meta"><strong>Name:</strong> ' + escHtml(String(profile.name || '').toUpperCase()) + ' &nbsp;|&nbsp; <strong>Matric No.:</strong> ' + escHtml(activeMatric) + ' &nbsp;|&nbsp; <strong>Date:</strong> ' + escHtml(new Date().toLocaleString('en-MY')) + '</div>' +
          '<table border="1" cellspacing="0" cellpadding="8" style="width:100%; border-collapse:collapse; font-size:12.5px;">' +
          '<tr style="background:#0B2A4A; color:#FFF;"><th>Question</th><th>Rubric Breakdown (5 &times; 2 Marks)</th><th>Raw Marks</th><th>AI / Integrity Check</th><th>Final Marks</th></tr>' +
          rows +
          '<tr style="background:#F1F5F9;"><td colspan="4"><strong>TOTAL SCORE (Percentage = Marks / 50 &times; 100%)</strong></td><td><strong>' + sum.totalMarks + ' / 50 (' + sum.pct + '%)</strong></td></tr></table>';
        openPrintableHtml('DJJ20263_Tutorial_1_1_Report_' + activeMatric, htmlDoc);
      }

      document.getElementById('btn-download-sheet').addEventListener('click', downloadQuestionSheet);
      document.getElementById('btn-download-sheet-pre').addEventListener('click', downloadQuestionSheet);
      document.getElementById('btn-download-report').addEventListener('click', downloadSubmissionReport);
      document.getElementById('btn-download-report-bottom').addEventListener('click', downloadSubmissionReport);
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

      function refreshViewForRole() {
        assignedQuestions = pickQuestionsForMatric(activeMatric);
        const banner = document.getElementById('student-id-banner');
        if (banner) {
          banner.textContent = 'Assigned Set for ' + String(profile.name || 'User').toUpperCase() + ' (' + activeMatric + '): [' + assignedQuestions.map(q => q.id).join(', ') + ']';
        }

        if (isStaff) {
          staffPanel.style.display = 'block';
          staffStatus.textContent = isUnlocked
            ? '🔓 UNLOCKED — Students can currently view and attempt Tutorial 1.1'
            : '🔒 LOCKED — Hidden from students until you click Unlock';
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
            refreshViewForRole();
          })
          .catch(() => {
            isUnlocked = false;
            refreshViewForRole();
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
