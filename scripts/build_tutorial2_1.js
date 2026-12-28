const fs = require('fs');
const path = require('path');
const { getHead, getHeader, getFooter, getCommonScripts } = require('./build_helpers');
const { TUTORIAL_2_1_BANK } = require('./build_tutorial2_1_bank');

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
  .tut-q-type {
    background: #EFF6FF; color: #1E40AF; font-weight: 700; font-size: 0.76rem;
    padding: 2px 9px; border-radius: 999px; border: 1px solid #BFDBFE;
  }
  .tut-q-status {
    font-size: 0.8rem; font-weight: 700; padding: 3px 10px; border-radius: 999px;
    background: #F1F5F9; color: #475569;
  }
  .tut-q-status.graded { background: #DCFCE7; color: #166534; }
  .tut-q-status.flagged { background: #FEE2E2; color: #991B1B; }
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

const html = `${getHead('Tutorial 2.1 — Electromagnetism & Electrostatics Assessment (Topic 2)', extraCss)}
<body>
  ${getHeader('topic2')}

  <main id="main-content" class="tut-wrap">
    <div style="margin-bottom:0.85rem;">
      <a href="topic2.html" style="font-size:0.88rem; font-weight:700; color:#1F5FA8; text-decoration:none;">&larr; Back to Topic 2: Electromagnetisms and Electrostatic</a>
    </div>

    <div class="topic-header">
      <span class="topic-badge">📝 TOPIC 2 ASSESSMENT &bull; DJJ20263</span>
      <h1 class="topic-title">Tutorial 2.1: Individual Electromagnetism &amp; Electrostatics Assessment</h1>
      <p class="topic-meta">5 unique randomized questions per student (100-question bank across Sections 2.1–2.4) &bull; 60-minute timed assessment &bull; Manual paper working upload &amp; automated OCR + AI integrity verification.</p>
    </div>

    <!-- ADMIN / STAFF RELEASE CONTROL PANEL -->
    <section id="staff-release-panel" class="tut-staff-bar" aria-label="Lecturer release control">
      <div class="tut-staff-row">
        <div>
          <div style="font-size:0.8rem; font-weight:800; color:#FFE6A8; letter-spacing:0.04em;">🛡️ LECTURER / ADMIN RELEASE CONTROL (ADMIN &amp; STAFF ONLY)</div>
          <div id="staff-release-status" style="font-size:1rem; font-weight:700; margin-top:0.2rem;">⏳ Checking Tutorial 2.1 release status...</div>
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
      <h2 style="color:#92400E; margin:0 0 0.5rem; font-size:1.3rem;">Tutorial 2.1 Is Currently Locked</h2>
      <p id="student-lock-reason" style="color:#78350F; max-width:560px; margin:0 auto 1rem; font-size:0.93rem;">
        Your lecturer (Admin / Staff) has not released <strong>Tutorial 2.1</strong> yet. Please wait for your lecturer&rsquo;s instruction during the tutorial session, then click refresh below.
      </p>
      <button type="button" id="btn-recheck-lock" class="sim-btn" style="background:#0B2A4A; color:#FFF;">🔄 Check Release Status</button>
    </section>

    <!-- PRE-START BRIEFING CARD -->
    <section id="tutorial-briefing" class="tut-card" style="display:none;">
      <h2>📋 Assessment Instructions &amp; Integrity Policy</h2>
      <div id="student-id-banner" style="font-size:0.9rem; color:#0B2A4A; font-weight:700; margin-bottom:0.65rem;"></div>
      <div class="tut-rules-grid">
        <div class="tut-rule-pill"><strong>🎲 5 Unique Questions:</strong> Assigned uniquely from your Matric Number across all 5 syllabus groups (2.1, 2.2, 2.3, 2.4.1–2.4.6, 2.4.7–2.4.8) from a 100-question bank.</div>
        <div class="tut-rule-pill"><strong>⏱️ 60-Minute Limit:</strong> You have <strong>1 hour (60:00)</strong> once you click Start. Refreshing the page does not reset the timer.</div>
        <div class="tut-rule-pill"><strong>📊 10.0 Marks / Question (50.0 Marks Total):</strong> Graded on technical accuracy, formulas, numerical substitution, SI units, and clear manual working.</div>
        <div class="tut-rule-pill" style="border-left-color:#DC2626;"><strong>🛡️ Handwritten Gate Check:</strong> Typed, copy-pasted, AI-generated, or screenshot submissions return <strong><code>REJECT_NOT_HANDWRITTEN</code> (0 marks)</strong> and incur AI integrity penalties.</div>
      </div>

      <div style="background:#FEF2F2; border:1.5px solid #FCA5A5; border-left:5px solid #DC2626; border-radius:10px; padding:0.85rem 1.05rem; margin-bottom:1rem; font-size:0.86rem; color:#7F1D1D; line-height:1.55;">
        <div style="font-weight:800; font-size:0.92rem; margin-bottom:0.35rem; color:#991B1B;">✍️ Submission Rule (Handwritten Only) &amp; Pre-Grading Gate Check</div>
        <p style="margin:0 0 0.45rem;"><strong>Typed, copy-pasted, LaTeX-rendered, or digitally typeset solutions will be rejected (<code>REJECT_NOT_HANDWRITTEN</code>, score 0).</strong> Write your complete solution neatly by hand on <strong>A4 / foolscap paper (blue or black pen)</strong>, then upload 1 clear photo per question. Every sheet must include:</p>
        <ol style="margin:0 0 0 1.25rem; padding:0;">
          <li><strong>Full Name, Matric No., Date &amp; Initials</strong> written clearly at the top corner of the page.</li>
          <li>Clear <strong>step-by-step formula &rarr; unit conversion &rarr; numerical substitution &rarr; boxed final answer with SI unit</strong> (for calculations) or clear structured engineering points / diagrams (for theory).</li>
          <li>AI-generated boilerplate text or digital screenshots are automatically flagged and penalized.</li>
        </ol>
      </div>

      <div style="display:flex; gap:0.75rem; flex-wrap:wrap; align-items:center;">
        <button type="button" id="btn-start-tutorial" class="sim-btn" style="background:#16A34A; color:#FFF; font-size:0.98rem; padding:0.65rem 1.35rem; font-weight:800;">▶️ Start 60-Minute Tutorial 2.1</button>
        <button type="button" id="btn-download-sheet-pre" class="sim-btn" style="background:#0B2A4A; color:#FFE6A8; font-weight:700;">📥 Download My Question Sheet (Printable)</button>
      </div>
    </section>

    <!-- ACTIVE WORKSPACE -->
    <div id="tutorial-workspace" style="display:none;">
      <div class="tut-timer-bar">
        <div>
          <div style="font-size:0.76rem; color:#CBD5E1; font-weight:700;">TIME REMAINING (1 HOUR LIMIT)</div>
          <div id="tut-timer-display" class="tut-timer-clock">60:00</div>
        </div>
        <div id="tut-score-live" style="font-size:0.92rem; font-weight:800; color:#FFFFFF;">Graded: 0 / 5 &bull; Score: 0.0 / 50.0 (0%)</div>
        <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
          <button type="button" id="btn-download-sheet" class="sim-btn" style="background:#E0A526; color:#0B2A4A; font-weight:800;">📥 Download Question Sheet</button>
          <button type="button" id="btn-final-submit" class="sim-btn" style="background:#16A34A; color:#FFF; font-weight:800;">☁️ Submit Final Score</button>
        </div>
      </div>

      <div id="questions-container"></div>

      <!-- FINAL SUMMARY CARD -->
      <section id="final-summary-card" class="tut-card" style="display:none; border-left:5px solid #16A34A;">
        <h2>✅ Tutorial 2.1 Submission Summary</h2>
        <div id="final-summary-body" style="font-size:0.92rem; line-height:1.65;"></div>
        <div style="margin-top:0.85rem; display:flex; gap:0.6rem; flex-wrap:wrap;">
          <button type="button" id="btn-download-report" class="sim-btn" style="background:#0B2A4A; color:#FFE6A8; font-weight:700;">📥 Download Submission Report (Printable)</button>
          <button type="button" id="btn-new-random-set" class="sim-btn" style="background:#7C3AED; color:#FFF; font-weight:800;">🎲 Generate New Random Set (Extra Practice)</button>
        </div>
      </section>
    </div>

    <!-- LECTURER-ONLY OFFICIAL ANSWER KEY (NEVER SHOWN TO STUDENTS) -->
    <section id="staff-answer-key" class="tut-card" style="display:none; border-left:5px solid #E0A526; background:#FFFDF5;">
      <h2>🔑 Official Answer Scheme (Lecturer / Admin Reference Only)</h2>
      <p style="font-size:0.84rem; color:#78350F; margin-bottom:0.75rem;">Visible only to Admin &amp; Staff accounts for the currently displayed 5-question student set.</p>
      <div id="staff-answer-body" style="font-size:0.86rem; line-height:1.6;"></div>
    </section>
  </main>

  ${getFooter()}
  ${getCommonScripts()}
  <script src="https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js"></script>
  <script>
    const TUT21_BANK = ${JSON.stringify(TUTORIAL_2_1_BANK)};

    document.addEventListener('DOMContentLoaded', () => {
      const user = window.EETAuth ? window.EETAuth.getSession() : null;
      const role = user ? String(user.role || 'student').toLowerCase() : 'student';
      const isStaffOrAdmin = (role === 'admin' || role === 'staff');
      const userEmail = user ? String(user.email || 'guest').toLowerCase() : 'guest';
      const userName = user ? String(user.name || 'STUDENT').toUpperCase() : 'STUDENT';
      let activeMatric = user ? String(user.matric || userEmail).toUpperCase() : 'DEMO001';
      const userClass = user ? String(user.student_class || user.studentClass || 'DKM').toUpperCase() : 'DKM';
      const endpoint = window.EETAuth ? window.EETAuth.getApiUrl() : '';
      const token = (user && user.token) || '';

      const START_KEY = 'djj20263_tut21_start_v1::' + userEmail;
      const STATE_KEY = 'djj20263_tut21_state_v1::' + userEmail;
      const DURATION_SEC = 3600;

      let tutorialEnabled = false;
      let assignedSet = [];
      let gradedMap = {};
      let timerInterval = null;
      let timeExpired = false;

      function fnv1aHash(str) {
        let h = 2166136261;
        for (let i = 0; i < str.length; i++) {
          h ^= str.charCodeAt(i);
          h = Math.imul(h, 16777619);
        }
        return h >>> 0;
      }

      function mulberry32(seed) {
        let a = seed >>> 0;
        return function () {
          a |= 0;
          a = (a + 0x6D2B79F5) | 0;
          let t = Math.imul(a ^ (a >>> 15), 1 | a);
          t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
      }

      function pickFiveQuestions(matricStr) {
        const clean = String(matricStr || 'STUDENT').trim().toUpperCase();
        const rng = mulberry32(fnv1aHash('DJJ20263-TUT2.1::' + clean));
        const groups = ['G1', 'G2', 'G3', 'G4', 'G5'];
        return groups.map((g) => {
          const pool = TUT21_BANK.filter((q) => q.group === g);
          const idx = Math.floor(rng() * pool.length);
          return pool[idx];
        });
      }

      function escapeHtml(s) {
        return String(s || '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');
      }

      function loadSavedState() {
        try {
          const raw = localStorage.getItem(STATE_KEY);
          if (raw) gradedMap = JSON.parse(raw) || {};
        } catch (e) { gradedMap = {}; }
      }

      function saveState() {
        try { localStorage.setItem(STATE_KEY, JSON.stringify(gradedMap)); } catch (e) {}
      }

      function analyzeImageHeuristics(imgEl) {
        const c = document.createElement('canvas');
        const w = Math.min(320, imgEl.naturalWidth || 320);
        const h = Math.min(320, imgEl.naturalHeight || 320);
        c.width = w; c.height = h;
        const ctx = c.getContext('2d');
        ctx.drawImage(imgEl, 0, 0, w, h);
        const data = ctx.getImageData(0, 0, w, h).data;
        let pureWhite = 0, darkPix = 0, total = w * h;
        let lumSum = 0, lumSq = 0;
        for (let i = 0; i < data.length; i += 4) {
          const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
          lumSum += lum;
          lumSq += lum * lum;
          if (lum > 248) pureWhite++;
          if (lum < 85) darkPix++;
        }
        const mean = lumSum / total;
        const std = Math.sqrt(Math.max(0, lumSq / total - mean * mean));
        const pureWhiteRatio = pureWhite / total;
        const isScreenshot = (pureWhiteRatio > 0.78 && std < 58);
        const isBlurryOrBlank = (std < 14 || darkPix / total < 0.004);
        return { isScreenshot, isBlurryOrBlank, pureWhiteRatio, std };
      }

      function detectAIPhrases(text) {
        const lower = String(text || '').toLowerCase();
        const flags = [];
        const markers = [
          'as an ai', 'certainly!', 'here is the step', 'let us break this down',
          'in conclusion', 'chatgpt', 'openai', 'gemini', 'claude', 'solution:'
        ];
        markers.forEach((m) => {
          if (lower.includes(m)) flags.push('Detected digital/AI phrase: "' + m + '"');
        });
        return flags;
      }

      function gradeSubmission(q, ocrText, imgMeta) {
        const cleanText = String(ocrText || '').trim();
        const lower = cleanText.toLowerCase();
        const flags = [];

        if (imgMeta.isBlurryOrBlank || cleanText.length < 10) {
          return {
            rejected: true,
            status: 'REJECT_UNREADABLE',
            marks: 0,
            aiFlag: false,
            flags: ['Photo is too blurry, dark, or blank to read handwritten working. Please upload a clearer photo.']
          };
        }

        const aiPhrases = detectAIPhrases(cleanText);
        if (imgMeta.isScreenshot || aiPhrases.length >= 2) {
          return {
            rejected: true,
            status: 'REJECT_NOT_HANDWRITTEN',
            marks: 0,
            aiFlag: true,
            flags: [
              'REJECT_NOT_HANDWRITTEN: Image resembles a digital screenshot, typed document, or AI-generated output.',
              ...aiPhrases
            ]
          };
        }

        // Match keywords from official answer scheme
        const kws = Array.isArray(q.keywords) ? q.keywords : [];
        let matched = 0;
        kws.forEach((kw) => {
          if (lower.includes(String(kw).toLowerCase())) matched++;
        });
        const ratio = kws.length > 0 ? (matched / kws.length) : 0;

        // Base content mark (max 7.0) + Working/Structure (2.0) + Identity/Neatness (1.0)
        let contentMarks = Math.round(ratio * 14) / 2; // 0..7.0 in 0.5 steps
        if (matched >= 1 && contentMarks < 2.0) contentMarks = 2.0;

        const hasFormulaOrSteps = /=|formula|step|therefore|because|since|->|[/*]/i.test(cleanText) || cleanText.length > 55;
        const workingMarks = hasFormulaOrSteps ? 2.0 : 1.0;

        const hasUnitsOrIdentity = /(v|a|w|j|h|wb|t|hz|ohm|mf|uf|nf|mh|mwb|name|date|dkm|pmm)/i.test(cleanText);
        const disciplineMarks = hasUnitsOrIdentity ? 1.0 : 0.5;

        let total = Math.min(10.0, contentMarks + workingMarks + disciplineMarks);
        let aiFlag = false;

        if (aiPhrases.length === 1) {
          aiFlag = true;
          total = Math.max(0, +(total * 0.5).toFixed(1));
          flags.push('AI Integrity Penalty (-50%): ' + aiPhrases[0]);
        }

        return {
          rejected: false,
          status: aiFlag ? 'GRADED_AI_PENALTY' : 'GRADED',
          marks: +total.toFixed(1),
          matched,
          totalKw: kws.length,
          aiFlag,
          flags
        };
      }

      function updateLiveScore() {
        let count = 0;
        let sum = 0;
        let aiFlags = 0;
        assignedSet.forEach((q) => {
          const g = gradedMap[q.id];
          if (g) {
            count++;
            sum += Number(g.marks || 0);
            if (g.aiFlag || g.status === 'REJECT_NOT_HANDWRITTEN') aiFlags++;
          }
        });
        const pct = Math.round((sum / 50) * 100);
        const el = document.getElementById('tut-score-live');
        if (el) {
          el.textContent = 'Graded: ' + count + ' / 5 • Score: ' + sum.toFixed(1) + ' / 50.0 (' + pct + '%)' + (aiFlags > 0 ? ' • ⚠️ AI/Gate Flags: ' + aiFlags : '');
        }
        return { count, sum, pct, aiFlags };
      }

      function renderStaffAnswerKey() {
        const keyPanel = document.getElementById('staff-answer-key');
        const keyBody = document.getElementById('staff-answer-body');
        if (!isStaffOrAdmin || !keyPanel || !keyBody) return;
        keyPanel.style.display = 'block';
        keyBody.innerHTML = assignedSet.map((q, idx) => (
          '<div style="padding:0.65rem 0.85rem; border:1px solid #FDE68A; background:#FFFFFF; border-radius:8px; margin-bottom:0.6rem;">' +
            '<div style="font-weight:800; color:#0B2A4A; margin-bottom:0.25rem;">Q' + (idx + 1) + ' [' + escapeHtml(q.id) + ' &bull; Bank #' + q.no + ' &bull; ' + escapeHtml(q.subtopic) + ']</div>' +
            '<div style="color:#166534;"><strong>Official Answer:</strong> ' + escapeHtml(q.answer) + '</div>' +
          '</div>'
        )).join('');
      }

      function renderQuestions() {
        const container = document.getElementById('questions-container');
        if (!container) return;
        container.innerHTML = assignedSet.map((q, idx) => {
          const saved = gradedMap[q.id];
          const statusCls = saved ? (saved.aiFlag || saved.rejected ? 'flagged' : 'graded') : '';
          const statusTxt = saved ? (saved.rejected ? saved.status + ' (0.0/10)' : 'Graded: ' + saved.marks.toFixed(1) + ' / 10.0') : 'Not uploaded yet';
          return (
            '<article class="tut-q-card" data-qid="' + escapeHtml(q.id) + '">' +
              '<div class="tut-q-head">' +
                '<div style="display:flex; gap:0.45rem; align-items:center; flex-wrap:wrap;">' +
                  '<span class="tut-q-badge">Question ' + (idx + 1) + ' of 5 &bull; ' + escapeHtml(q.id) + '</span>' +
                  '<span class="tut-q-type">' + escapeHtml(q.subtopic) + ' (' + (q.type === 'calc' ? 'Calculation' : 'Concept / Theory') + ')</span>' +
                '</div>' +
                '<span class="tut-q-status ' + statusCls + '" id="status-' + escapeHtml(q.id) + '">' + escapeHtml(statusTxt) + '</span>' +
              '</div>' +
              '<p style="font-size:0.97rem; color:#0F172A; line-height:1.6; margin:0 0 0.75rem;"><strong>Q' + (idx + 1) + '.</strong> ' + escapeHtml(q.prompt) + '</p>' +
              '<div class="tut-upload-box">' +
                '<div style="font-size:0.82rem; font-weight:700; color:#0B2A4A; margin-bottom:0.5rem;">📸 Upload Handwritten Paper Solution for Q' + (idx + 1) + ' (Max 10.0 Marks)</div>' +
                '<div class="tut-upload-row">' +
                  '<input type="file" accept="image/*" id="file-' + escapeHtml(q.id) + '" style="font-size:0.84rem;">' +
                  '<button type="button" class="sim-btn btn-scan-q" data-qid="' + escapeHtml(q.id) + '" style="background:#1F5FA8; color:#FFF; font-weight:700;">🔍 Scan &amp; Grade Q' + (idx + 1) + '</button>' +
                '</div>' +
                '<img id="prev-' + escapeHtml(q.id) + '" class="tut-preview-img" alt="Handwritten solution preview">' +
                '<div id="fb-' + escapeHtml(q.id) + '" class="tut-feedback"></div>' +
              '</div>' +
            '</article>'
          );
        }).join('');

        // Bind preview & scan handlers
        assignedSet.forEach((q) => {
          const fInput = document.getElementById('file-' + q.id);
          const prevImg = document.getElementById('prev-' + q.id);
          const fbEl = document.getElementById('fb-' + q.id);
          const stEl = document.getElementById('status-' + q.id);

          if (gradedMap[q.id] && fbEl) {
            renderFeedbackBox(fbEl, gradedMap[q.id]);
          }

          if (fInput) {
            fInput.addEventListener('change', () => {
              const file = fInput.files && fInput.files[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = (ev) => {
                prevImg.src = ev.target.result;
                prevImg.style.display = 'block';
              };
              reader.readAsDataURL(file);
            });
          }

          const scanBtn = container.querySelector('.btn-scan-q[data-qid="' + q.id + '"]');
          if (scanBtn) {
            scanBtn.addEventListener('click', async () => {
              if (timeExpired && !isStaffOrAdmin) {
                alert('Time is up (60:00). Please submit your current graded work.');
                return;
              }
              const file = fInput && fInput.files && fInput.files[0];
              if (!file) {
                alert('Please select or snap a clear photo of your handwritten solution first.');
                return;
              }
              scanBtn.disabled = true;
              scanBtn.textContent = '⏳ Scanning handwriting...';
              fbEl.style.display = 'block';
              fbEl.className = 'tut-feedback warn';
              fbEl.innerHTML = '⏳ Running OCR handwriting &amp; AI integrity check...';
              try {
                if (!prevImg.complete || !prevImg.naturalWidth) {
                  await new Promise((res) => { prevImg.onload = res; setTimeout(res, 400); });
                }
                const imgMeta = analyzeImageHeuristics(prevImg);
                let ocrText = '';
                if (typeof Tesseract !== 'undefined') {
                  const res = await Tesseract.recognize(file, 'eng');
                  ocrText = (res && res.data && res.data.text) ? res.data.text : '';
                }
                const result = gradeSubmission(q, ocrText, imgMeta);
                gradedMap[q.id] = {
                  ...result,
                  qid: q.id,
                  subtopic: q.subtopic,
                  timestamp: new Date().toISOString()
                };
                saveState();
                renderFeedbackBox(fbEl, gradedMap[q.id]);
                stEl.className = 'tut-q-status ' + (result.aiFlag || result.rejected ? 'flagged' : 'graded');
                stEl.textContent = result.rejected ? (result.status + ' (0.0/10)') : ('Graded: ' + result.marks.toFixed(1) + ' / 10.0');
                updateLiveScore();
              } catch (err) {
                fbEl.className = 'tut-feedback warn';
                fbEl.textContent = 'OCR scan error: ' + err.message + '. Please retry with a clearer photo.';
              } finally {
                scanBtn.disabled = false;
                scanBtn.textContent = '🔍 Scan & Grade';
              }
            });
          }
        });

        renderStaffAnswerKey();
        updateLiveScore();
      }

      function renderFeedbackBox(fbEl, g) {
        fbEl.style.display = 'block';
        if (g.rejected || g.aiFlag) {
          fbEl.className = 'tut-feedback ai-alert';
          fbEl.innerHTML =
            '<div class="tut-ai-banner">🚨 INTEGRITY / GATE CHECK ALERT: ' + escapeHtml(g.status) + '</div>' +
            '<div><strong>Awarded Mark:</strong> ' + Number(g.marks || 0).toFixed(1) + ' / 10.0</div>' +
            '<ul style="margin:0.35rem 0 0 1.2rem;">' + (g.flags || []).map((f) => '<li>' + escapeHtml(f) + '</li>').join('') + '</ul>';
        } else {
          fbEl.className = 'tut-feedback ok';
          fbEl.innerHTML =
            '<strong>✅ Handwritten Gate Check Passed &bull; Score: ' + Number(g.marks || 0).toFixed(1) + ' / 10.0</strong><br>' +
            'Key concept/value checkpoints matched: ' + (g.matched || 0) + ' / ' + (g.totalKw || 0) + '. Working &amp; SI unit checks recorded.';
        }
      }

      function startTimer() {
        let startTs = Number(localStorage.getItem(START_KEY) || 0);
        if (!startTs) {
          startTs = Date.now();
          localStorage.setItem(START_KEY, String(startTs));
        }
        const clockEl = document.getElementById('tut-timer-display');
        function tick() {
          const elapsed = Math.floor((Date.now() - startTs) / 1000);
          const rem = Math.max(0, DURATION_SEC - elapsed);
          const m = Math.floor(rem / 60);
          const s = rem % 60;
          if (clockEl) {
            clockEl.textContent = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
            if (rem <= 300) clockEl.classList.add('urgent');
          }
          if (rem <= 0) {
            timeExpired = true;
            clearInterval(timerInterval);
          }
        }
        tick();
        if (timerInterval) clearInterval(timerInterval);
        timerInterval = setInterval(tick, 1000);
      }

      function openPrintableSheet() {
        const win = window.open('', '_blank', 'width=860,height=920');
        if (!win) { alert('Please allow pop-ups to download/print your question sheet.'); return; }
        const qRows = assignedSet.map((q, idx) => (
          '<div style="border:1px solid #CBD5E1; border-radius:8px; padding:12px 14px; margin-bottom:12px;">' +
            '<div style="font-weight:800; color:#0B2A4A; margin-bottom:4px;">Question ' + (idx + 1) + ' [' + escapeHtml(q.id) + ' &bull; ' + escapeHtml(q.subtopic) + '] — 10 Marks</div>' +
            '<div style="font-size:14px; line-height:1.55;">' + escapeHtml(q.prompt) + '</div>' +
          '</div>'
        )).join('');
        win.document.write(
          '<!DOCTYPE html><html><head><title>Tutorial 2.1 Question Sheet — ' + escapeHtml(activeMatric) + '</title></head>' +
          '<body style="font-family:system-ui,sans-serif; padding:24px; color:#0F172A;">' +
          '<h2 style="margin:0 0 4px; color:#0B2A4A;">DJJ20263 — Tutorial 2.1 (Electromagnetism &amp; Electrostatics)</h2>' +
          '<p style="margin:0 0 14px; font-size:13px; color:#475569;"><strong>Student:</strong> ' + escapeHtml(userName) + ' &bull; <strong>Matric:</strong> ' + escapeHtml(activeMatric) + ' &bull; <strong>Class:</strong> ' + escapeHtml(userClass) + ' &bull; <strong>Time Limit:</strong> 60 Minutes (Handwritten Only)</p>' +
          qRows +
          '<script>window.onload=function(){window.print();};<\\/script></body></html>'
        );
        win.document.close();
      }

      async function submitFinalScore() {
        const stats = updateLiveScore();
        if (stats.count < 5 && !confirm('You have graded ' + stats.count + ' of 5 questions. Submit final score now?')) return;
        const btn = document.getElementById('btn-final-submit');
        btn.disabled = true;
        btn.textContent = '⏳ Saving to Google Sheets...';
        const integrityTxt = stats.aiFlags > 0 ? ('AI/Gate Flags: ' + stats.aiFlags) : 'Integrity Clean';
        const summaryEl = document.getElementById('final-summary-card');
        const bodyEl = document.getElementById('final-summary-body');
        try {
          if (!endpoint) throw new Error('Google Sheets connection is not configured. Your score was not saved.');
          const payload = {
            action: 'log_activity',
            token: token,
            email: userEmail,
            name: userName,
            matric: activeMatric,
            student_class: userClass,
            activity: 'Tutorial 2.1 Submission',
            topic: 'Topic 2',
            progress: Math.round((stats.count / 5) * 100) + '% (Tutorial 2.1)',
            score: stats.sum.toFixed(1) + '/50 (' + stats.pct + '%)',
            detail: 'Set: ' + assignedSet.map((q) => q.id).join(', ') + ' | ' + integrityTxt
          };
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
            body: JSON.stringify(payload)
          });
          const data = await res.json();
          if (!data || !data.ok) throw new Error((data && data.error) || 'Failed to save record.');
          summaryEl.style.display = 'block';
          bodyEl.innerHTML =
            '<strong>Student:</strong> ' + escapeHtml(userName) + ' (' + escapeHtml(activeMatric) + ' &bull; ' + escapeHtml(userClass) + ')<br>' +
            '<strong>Final Score:</strong> ' + stats.sum.toFixed(1) + ' / 50.0 (' + stats.pct + '%)<br>' +
            '<strong>Integrity Status:</strong> ' + escapeHtml(integrityTxt) + '<br>' +
            '<strong>Assigned Question IDs:</strong> ' + assignedSet.map((q) => q.id).join(', ') + '<br>' +
            '<span style="color:#166534; font-weight:700;">☁️ Recorded successfully to Google Sheets (Rekod_Kemajuan_Kuiz).</span>';
          summaryEl.scrollIntoView({ behavior: 'smooth' });
        } catch (err) {
          alert('Submission error: ' + err.message);
        } finally {
          btn.disabled = false;
          btn.textContent = '☁️ Submit Final Score';
        }
      }

      let currentSchedule = { open: false, enabled: false, session_code: '', session_label: '', start_date: '', end_date: '', reason: '' };
      let activeSessionsList = [];
      let practiceRound = 0;
      let customSeed = '';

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

      async function checkReleaseStatus() {
        const statusEl = document.getElementById('staff-release-status');
        const toggleBtn = document.getElementById('btn-toggle-release');
        const lockView = document.getElementById('student-locked-view');
        const briefView = document.getElementById('tutorial-briefing');
        const workView = document.getElementById('tutorial-workspace');

        if (isStaffOrAdmin) {
          document.getElementById('staff-release-panel').style.display = 'block';
        }

        try {
          if (endpoint) {
            const r = await fetch(endpoint + '?action=get_settings');
            const j = await r.json();
            if (j && j.ok) {
              tutorialEnabled = !!j.tutorial_2_1_enabled;
              if (j.tutorial_schedules && j.tutorial_schedules['2.1']) currentSchedule = j.tutorial_schedules['2.1'];
              if (Array.isArray(j.active_sessions)) { activeSessionsList = j.active_sessions; populateScheduleControls(); }
            }
          }
        } catch (e) {}

        if (statusEl && toggleBtn) {
          const schedSummary = (currentSchedule.start_date || currentSchedule.end_date)
            ? (' • Schedule: ' + (currentSchedule.session_label || currentSchedule.session_code || 'Custom') + ' (' + (currentSchedule.start_date || 'Any') + ' → ' + (currentSchedule.end_date || 'Any') + ')')
            : '';
          statusEl.textContent = tutorialEnabled
            ? ('🟢 Tutorial 2.1 is OPEN' + schedSummary)
            : ('🔴 Tutorial 2.1 is LOCKED (' + (currentSchedule.reason || 'Locked by lecturer') + ')' + schedSummary);
          toggleBtn.textContent = tutorialEnabled ? '🔒 Lock from Students' : '🔓 Unlock for Students';
          toggleBtn.style.background = tutorialEnabled ? '#DC2626' : '#16A34A';
          toggleBtn.style.color = '#FFFFFF';
        }

        if (!tutorialEnabled && !isStaffOrAdmin) {
          lockView.style.display = 'block';
          const reasonEl = document.getElementById('student-lock-reason');
          if (reasonEl && currentSchedule && currentSchedule.reason && currentSchedule.reason !== 'Locked by lecturer') {
            reasonEl.innerHTML = '<strong>📅 Schedule Notice:</strong> ' + currentSchedule.reason + '<br>Please return during the active tutorial period or check with your lecturer.';
          }
          briefView.style.display = 'none';
          workView.style.display = 'none';
          return;
        }

        lockView.style.display = 'none';
        assignedSet = pickFiveQuestions(customSeed || activeMatric);
        loadSavedState();
        const pracTag = practiceRound > 0 ? (' • 🎲 Extra Practice Set #' + practiceRound) : '';
        document.getElementById('student-id-banner').textContent =
          'Assigned to: ' + userName + ' (' + activeMatric + ' • ' + userClass + pracTag + ') — Unique Set: ' + assignedSet.map((q) => q.id).join(', ');

        if (localStorage.getItem(START_KEY) || isStaffOrAdmin) {
          briefView.style.display = 'block';
          workView.style.display = 'block';
          renderQuestions();
          if (localStorage.getItem(START_KEY)) startTimer();
        } else {
          briefView.style.display = 'block';
          workView.style.display = 'none';
        }
      }

      const btnNewRandom = document.getElementById('btn-new-random-set');
      if (btnNewRandom) {
        btnNewRandom.addEventListener('click', () => {
          if (!confirm('Generate a brand-new random set of 5 questions from the 100-question bank for extra practice? (Your previous submitted score remains safely recorded.)')) return;
          practiceRound++;
          customSeed = activeMatric + '#PRACTICE-' + practiceRound + '-' + Date.now();
          try { localStorage.removeItem(STATE_KEY); localStorage.setItem(START_KEY, String(Date.now())); } catch (e) {}
          document.getElementById('final-summary-card').style.display = 'none';
          assignedSet = pickFiveQuestions(customSeed);
          document.getElementById('student-id-banner').textContent =
            'Assigned to: ' + userName + ' (' + activeMatric + ' • ' + userClass + ' • 🎲 Extra Practice Set #' + practiceRound + ') — Unique Set: ' + assignedSet.map((q) => q.id).join(', ');
          renderQuestions();
          startTimer();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      }

      const selSched = document.getElementById('tut-sched-session');
      if (selSched) {
        selSched.addEventListener('change', () => {
          const picked = activeSessionsList.find(s => s.session_code === selSched.value);
          if (picked) {
            if (picked.start_date) document.getElementById('tut-sched-start').value = picked.start_date;
            if (picked.end_date) document.getElementById('tut-sched-end').value = picked.end_date;
          }
        });
      }
      if (isStaffOrAdmin) {
        const saveSched = async (payloadObj, okTxt) => {
          const msgEl = document.getElementById('staff-release-msg');
          msgEl.textContent = '⏳ Saving Tutorial 2.1 schedule...';
          try {
            const res = await fetch(endpoint, {
              method: 'POST',
              headers: { 'Content-Type': 'text/plain; charset=utf-8' },
              body: JSON.stringify(Object.assign({ action: 'staff_set_tutorial_access', token: token, tutorial_id: '2.1' }, payloadObj))
            });
            const data = await res.json();
            if (!data || !data.ok) throw new Error((data && data.error) || 'Update failed.');
            msgEl.textContent = okTxt;
            checkReleaseStatus();
          } catch (err) { msgEl.textContent = '❌ Error: ' + err.message; }
        };
        document.getElementById('btn-save-sched').addEventListener('click', () => {
          saveSched({
            enabled: true,
            session_code: document.getElementById('tut-sched-session').value,
            start_date: document.getElementById('tut-sched-start').value,
            end_date: document.getElementById('tut-sched-end').value
          }, '✅ Schedule saved! Tutorial 2.1 opens automatically within the configured period.');
        });
        document.getElementById('btn-clear-sched').addEventListener('click', () => {
          saveSched({ enabled: tutorialEnabled, clear_schedule: true }, '✅ Schedule cleared (manual Lock/Unlock mode).');
        });
      }

      document.getElementById('btn-recheck-lock').addEventListener('click', checkReleaseStatus);
      document.getElementById('btn-download-sheet-pre').addEventListener('click', openPrintableSheet);
      document.getElementById('btn-download-sheet').addEventListener('click', openPrintableSheet);
      document.getElementById('btn-download-report').addEventListener('click', () => window.print());
      document.getElementById('btn-final-submit').addEventListener('click', submitFinalScore);
      document.getElementById('btn-start-tutorial').addEventListener('click', () => {
        document.getElementById('tutorial-workspace').style.display = 'block';
        renderQuestions();
        startTimer();
        document.getElementById('tutorial-workspace').scrollIntoView({ behavior: 'smooth' });
      });

      if (isStaffOrAdmin) {
        document.getElementById('btn-toggle-release').addEventListener('click', async () => {
          const msgEl = document.getElementById('staff-release-msg');
          msgEl.textContent = '⏳ Updating Tutorial 2.1 release status...';
          try {
            const res = await fetch(endpoint, {
              method: 'POST',
              headers: { 'Content-Type': 'text/plain; charset=utf-8' },
              body: JSON.stringify({
                action: 'staff_set_tutorial_access',
                token: token,
                tutorial_id: '2.1',
                enabled: !tutorialEnabled
              })
            });
            const data = await res.json();
            if (!data || !data.ok) throw new Error((data && data.error) || 'Update failed.');
            tutorialEnabled = !tutorialEnabled;
            msgEl.textContent = tutorialEnabled
              ? '✅ Tutorial 2.1 unlocked for students.'
              : '🔒 Tutorial 2.1 locked from students.';
            checkReleaseStatus();
          } catch (err) {
            msgEl.textContent = '❌ Error: ' + err.message;
          }
        });

        document.getElementById('btn-staff-preview').addEventListener('click', () => {
          const m = (document.getElementById('staff-preview-matric').value || '').trim().toUpperCase();
          if (m) activeMatric = m;
          assignedSet = pickFiveQuestions(activeMatric);
          document.getElementById('tutorial-workspace').style.display = 'block';
          document.getElementById('student-id-banner').textContent =
            'Previewing Matric: ' + activeMatric + ' — Unique Set: ' + assignedSet.map((q) => q.id).join(', ');
          renderQuestions();
        });
      }

      checkReleaseStatus();
    });
  </script>
</body>
</html>`;

fs.writeFileSync(path.join(__dirname, '..', 'tutorial2_1.html'), html, 'utf8');
console.log('Generated tutorial2_1.html successfully with ' + TUTORIAL_2_1_BANK.length + ' questions.');
