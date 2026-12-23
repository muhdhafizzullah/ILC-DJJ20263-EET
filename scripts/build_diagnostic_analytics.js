const fs = require('fs');
const path = require('path');
const { getHead, getHeader, getFooter, getCommonScripts } = require('./build_helpers');
const { DOMAINS, ERROR_TAGS, EFFICIENCY_PATTERNS, PREREQUISITE_PATHWAYS, INTERVENTIONS, DIAGNOSTIC_QUESTIONS } = require('./build_diagnostic_bank');

const extraCss = `
  .da-wrap { max-width: 1320px; width: 100%; margin: 1.5rem auto; padding: 0 1.25rem; flex: 1; }
  .da-tabs { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1.25rem; border-bottom: 2px solid #C9D3E0; padding-bottom: 0.6rem; }
  .da-tab-btn {
    padding: 0.6rem 1.05rem; border: 1.5px solid #C9D3E0; background: #F8FAFC; color: #0B2A4A;
    border-radius: 8px; font-weight: 800; font-size: 0.85rem; cursor: pointer; transition: all 0.15s ease;
  }
  .da-tab-btn:hover { border-color: #1F5FA8; background: #EFF6FB; }
  .da-tab-btn.active { background: #0B2A4A; color: #FFE6A8; border-color: #0B2A4A; }
  .da-panel { display: none; }
  .da-panel.active { display: block; }
  .da-card {
    background: #FFFFFF; border: 1px solid #C9D3E0; border-radius: 12px;
    padding: 1.25rem 1.4rem; margin-bottom: 1.25rem; box-shadow: var(--shadow-sm);
  }
  .da-card h2 {
    color: #0B2A4A; font-size: 1.12rem; margin: 0 0 0.85rem;
    border-bottom: 2px solid #E0A526; padding-bottom: 0.35rem;
  }
  .da-kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 1rem; margin-bottom: 1.25rem; }
  .da-kpi {
    background: linear-gradient(135deg, #0B2A4A 0%, #1F5FA8 100%);
    color: #FFFFFF; border-radius: 12px; padding: 1rem 1.15rem;
    border-bottom: 4px solid #E0A526; box-shadow: var(--shadow-sm);
  }
  .da-kpi-val { font-size: 1.7rem; font-weight: 800; color: #FFE6A8; }
  .da-kpi-lbl { font-size: 0.84rem; font-weight: 700; margin-top: 0.2rem; }
  .da-kpi-sub { font-size: 0.76rem; color: #CBDDF2; margin-top: 0.2rem; }
  .da-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1.2rem; }
  @media (max-width: 900px) { .da-grid-2 { grid-template-columns: 1fr; } }
  .da-bar-row { margin-bottom: 0.72rem; }
  .da-bar-head { display: flex; justify-content: space-between; font-size: 0.82rem; font-weight: 700; color: #0B2A4A; margin-bottom: 0.22rem; gap: 0.5rem; }
  .da-bar-track { background: #E8EEF5; border-radius: 999px; height: 12px; overflow: hidden; }
  .da-bar-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, #0B2A4A, #1F5FA8); transition: width 0.3s ease; }
  .da-table { width: 100%; border-collapse: collapse; font-size: 0.83rem; }
  .da-table th { background: #0B2A4A; color: #FFFFFF; padding: 0.6rem 0.55rem; text-align: left; font-weight: 700; }
  .da-table td { padding: 0.55rem; border-bottom: 1px solid #E2E8F0; vertical-align: top; }
  .da-pill { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 0.74rem; font-weight: 700; white-space: nowrap; }
  .da-pill-ok { background: #DCFCE7; color: #166534; border: 1px solid #86EFAC; }
  .da-pill-mid { background: #FEF3C7; color: #92400E; border: 1px solid #FCD34D; }
  .da-pill-weak { background: #FEE2E2; color: #991B1B; border: 1px solid #FCA5A5; }
  .da-pill-muted { background: #F1F5F9; color: #475569; border: 1px solid #CBD5E1; }
  .da-tag-chip { display: inline-block; background: #EFF6FB; color: #1F5FA8; border: 1px solid #BFDBFE; border-radius: 6px; padding: 2px 6px; font-size: 0.72rem; font-weight: 700; margin: 2px 3px 2px 0; }
  .da-scheme-q { border: 1px solid #CBD5E1; border-radius: 10px; padding: 1rem 1.15rem; margin-bottom: 0.9rem; background: #FFFFFF; page-break-inside: avoid; }
  .da-scheme-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 0.65rem; margin: 0.6rem 0; }
  .da-scheme-box { background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 0.6rem 0.75rem; font-size: 0.83rem; }
  .da-review-row { border: 1px solid #CBD5E1; border-radius: 10px; padding: 0.9rem 1rem; margin-bottom: 0.75rem; background: #F8FAFC; }
  .da-review-row.flagged { border-left: 5px solid #D97706; background: #FFFBEB; }
  .da-ctrl-bar { display: flex; flex-wrap: wrap; gap: 0.65rem; align-items: center; margin-bottom: 1rem; }
  .da-input { padding: 0.45rem 0.65rem; border: 1.5px solid #CBD5E1; border-radius: 7px; font-size: 0.86rem; font-weight: 600; }

  @media print {
    .site-header, .nav-bar, .student-bar-wrapper, .site-footer, #search-modal, .da-tabs, .no-print { display: none !important; }
    .da-wrap { max-width: 100% !important; margin: 0 !important; padding: 0 !important; }
    .da-card { box-shadow: none !important; border: 1px solid #94A3B8 !important; }
  }
`;

function renderAnswerSchemeHtml() {
  return DIAGNOSTIC_QUESTIONS.map(q => `
    <div class="da-scheme-q">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; border-bottom:1.5px solid #E2E8F0; padding-bottom:0.45rem; margin-bottom:0.65rem;">
        <div>
          <strong style="color:#0B2A4A; font-size:0.98rem;">${q.id} (Q${q.num}) &bull; Section ${q.section}</strong>
          <span class="da-tag-chip">Domain ${q.domain}: ${DOMAINS[q.domain].name}</span>
          <span class="da-pill da-pill-mid">${q.bloom}</span>
          <span class="da-pill da-pill-muted">${q.subject}</span>
        </div>
        <span class="da-pill da-pill-ok">${q.marks} Marks (${q.rubric.methodMarks}M + ${q.rubric.finalMarks}A)</span>
      </div>
      <div style="font-size:0.87rem; margin-bottom:0.55rem;"><strong>Question:</strong> ${q.promptHtml}</div>
      <div class="da-scheme-grid">
        <div class="da-scheme-box"><strong>Formula / Principle:</strong><br>${q.formulaUsed}</div>
        <div class="da-scheme-box"><strong>Unit Conversion:</strong><br>${q.unitConversion}</div>
        <div class="da-scheme-box"><strong>Correct Answer:</strong><br><strong style="color:#166534;">${q.correctAnswerSummary}</strong></div>
      </div>
      <div class="da-scheme-box" style="margin-bottom:0.55rem;"><strong>Step-by-Step Worked Solution:</strong>${q.workedSolutionHtml}</div>
      <div class="da-scheme-grid">
        <div class="da-scheme-box"><strong>Marking Allocation (Positive Marking):</strong><ul style="margin:0.3rem 0 0 1.1rem;">${q.rubric.breakdown.map(b => `<li>${b}</li>`).join('')}</ul></div>
        <div class="da-scheme-box"><strong>Acceptable Alternative Methods:</strong><br>${q.alternativeMethods}<br><br><strong>Common Mistakes:</strong><br>${q.commonMistakes}</div>
        <div class="da-scheme-box"><strong>Expected Error Tags:</strong><br>${q.likelyErrorTags.map(t => `<span class="da-tag-chip">${t}</span>`).join('')}</div>
      </div>
    </div>`).join('\n');
}

const html = `${getHead('Lecturer Diagnostic Analytics, Marking & Answer Scheme', extraCss)}
<body>
  ${getHeader('diagnostic')}

  <main id="main-content" class="da-wrap">
    <div class="no-print" style="margin-bottom:0.85rem; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
      <a href="diagnostic.html" style="font-size:0.88rem; font-weight:700; color:#1F5FA8; text-decoration:none;">&larr; Back to Diagnostic Test Page</a>
      <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
        <button type="button" id="btn-refresh-cloud" class="sim-btn" style="background:#0B2A4A; color:#FFF; font-size:0.83rem;">🔄 Refresh Cloud Data</button>
        <button type="button" id="btn-export-csv" class="sim-btn" style="background:#16A34A; color:#FFF; font-size:0.83rem;">📥 Export Cohort CSV (Excel)</button>
        <button type="button" id="btn-export-json" class="sim-btn" style="background:#1F5FA8; color:#FFF; font-size:0.83rem;">💾 Export Audit JSON</button>
        <button type="button" id="btn-print-active" class="sim-btn" style="background:#E0A526; color:#0B2A4A; font-size:0.83rem; font-weight:800;">🖨️ Print Current View</button>
      </div>
    </div>

    <div class="topic-header">
      <span class="topic-badge">🛡️ LECTURER PORTAL (ADMIN &amp; STAFF ONLY) &bull; DJJ20263 DIAGNOSTIC SYSTEM</span>
      <h1 class="topic-title">📊 Diagnostic Analytics, Scan-Based Marking, Answer Scheme &amp; Intervention</h1>
      <p class="topic-meta">Complete lecturer workspace for the 28-question (100-mark) Engineering Mathematics Readiness Diagnostic: Cohort Analytics (34-student DKM Pembuatan cohort), Individual Diagnostic Reports (Reports 1–3), Scan-Based Marking &amp; Audit Trail, Full Marking Rubric, and 4-Tier Targeted Intervention.</p>
    </div>

    <div id="da-status-bar" class="no-print" style="margin-bottom:0.9rem; font-size:0.86rem; font-weight:700; color:#1F5FA8;">⏳ Loading diagnostic submissions...</div>

    <!-- 5-TAB NAVIGATION -->
    <nav class="da-tabs no-print" aria-label="Diagnostic portal tabs">
      <button type="button" class="da-tab-btn active" data-tab="cohort">1. Cohort Analytics (Deliverable F)</button>
      <button type="button" class="da-tab-btn" data-tab="individual">2. Individual Reports 1–3 (Deliverable F)</button>
      <button type="button" class="da-tab-btn" data-tab="marking">3. Scan Marking &amp; Review Queue (Deliverable E)</button>
      <button type="button" class="da-tab-btn" data-tab="scheme">4. Answer Scheme &amp; Rubric (Deliverable D)</button>
      <button type="button" class="da-tab-btn" data-tab="intervention">5. Targeted Intervention Plan (Deliverable G)</button>
      <button type="button" class="da-tab-btn" data-tab="matrix">6. Prerequisite Map &amp; Diagnostic Matrix (Outputs B &amp; F)</button>
    </nav>

    <!-- TAB 1: COHORT ANALYTICS -->
    <section id="tab-cohort" class="da-panel active">
      <div class="da-kpi-grid">
        <div class="da-kpi"><div class="da-kpi-val" id="kpi-count">0</div><div class="da-kpi-lbl">Diagnostic Scripts Recorded</div><div class="da-kpi-sub">Target Cohort: 34 DKM (Pembuatan)</div></div>
        <div class="da-kpi"><div class="da-kpi-val" id="kpi-mean-med">&mdash;</div><div class="da-kpi-lbl">Mean / Median Marks</div><div class="da-kpi-sub">Out of 100 Marks (Diagnostic Only)</div></div>
        <div class="da-kpi"><div class="da-kpi-val" id="kpi-attention">0</div><div class="da-kpi-lbl">Requiring Serious Attention</div><div class="da-kpi-sub">High-priority or hidden critical gap</div></div>
        <div class="da-kpi"><div class="da-kpi-val" id="kpi-flags">0</div><div class="da-kpi-lbl">Pending Human Review Flags</div><div class="da-kpi-sub">Low OCR confidence or method check</div></div>
      </div>

      <div id="cohort-hidden-alert" class="da-card" style="display:none; border-left:5px solid #D97706; background:#FFFBEB;"></div>

      <div class="da-grid-2">
        <div class="da-card">
          <h2>Performance by Mathematical Domain (Domains A–G)</h2>
          <div id="chart-domains"></div>
        </div>
        <div class="da-card">
          <h2>Bloom&rsquo;s Taxonomy &amp; Score Distribution</h2>
          <div id="chart-bloom" style="margin-bottom:1.1rem;"></div>
          <h3 style="font-size:0.92rem; color:#0B2A4A; margin:0 0 0.5rem;">Score Band Distribution</h3>
          <div id="chart-dist"></div>
        </div>
      </div>

      <div class="da-grid-2">
        <div class="da-card">
          <h2>Most Frequent Error Types (19-Tag Framework)</h2>
          <div id="chart-errors"></div>
        </div>
        <div class="da-card">
          <h2>Engineering Application Breakdown (Questions D19–D28)</h2>
          <div id="chart-apps"></div>
        </div>
      </div>

      <div class="da-grid-2">
        <div class="da-card">
          <h2>Accuracy vs Completion Time (7 Efficiency Patterns)</h2>
          <div id="chart-efficiency"></div>
        </div>
        <div class="da-card">
          <h2>Prerequisite Dependency Breakdown Across Cohort</h2>
          <div id="chart-pathways"></div>
        </div>
      </div>

      <div class="da-card">
        <h2>Cohort Student Readiness Table (Click any student to open Individual Reports 1–3)</h2>
        <div style="overflow-x:auto;">
          <table class="da-table">
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Name</th>
                <th>Class</th>
                <th>Total / 100</th>
                <th>Foundation / 50</th>
                <th>Application / 50</th>
                <th>Top Error Tags</th>
                <th>Support Priority</th>
                <th>Review Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody id="cohort-tbody"></tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- TAB 2: INDIVIDUAL STUDENT REPORTS (REPORTS 1, 2, 3) -->
    <section id="tab-individual" class="da-panel">
      <div class="da-card no-print">
        <div class="da-ctrl-bar">
          <label for="sel-ind-student" style="font-weight:800; color:#0B2A4A;">Select Student:</label>
          <select id="sel-ind-student" class="da-input" style="min-width:280px;"></select>
        </div>
      </div>
      <div id="ind-report-container"></div>
    </section>

    <!-- TAB 3: SCAN-BASED MARKING, HUMAN REVIEW & AUDIT TRAIL -->
    <section id="tab-marking" class="da-panel">
      <div class="da-card">
        <h2>📷 Register / Upload Scanned Student Answer Script (Manual or OCR-Assisted)</h2>
        <p style="font-size:0.85rem; color:#475569; margin-bottom:0.85rem;">
          Use this form to record a printed examination paper or scanned script. Original student responses are never overwritten; low-confidence OCR (&lt;75%) is automatically flagged for human verification.
        </p>
        <div class="da-ctrl-bar">
          <input type="text" id="new-sid" class="da-input" placeholder="Student ID / Matric No." style="text-transform:uppercase;">
          <input type="text" id="new-sname" class="da-input" placeholder="Student Full Name" style="text-transform:uppercase; min-width:220px;">
          <input type="text" id="new-sclass" class="da-input" placeholder="Class (e.g. DKM2A)" style="text-transform:uppercase; width:140px;">
          <input type="file" id="new-scan-file" accept="image/*" class="da-input">
          <button type="button" id="btn-create-script" class="sim-btn" style="background:#1F5FA8; color:#FFF;">➕ Open Marking Sheet</button>
        </div>
        <div id="new-scan-status" style="font-size:0.84rem; font-weight:700; color:#1F5FA8;"></div>
      </div>

      <div class="da-card">
        <h2>🔍 Question-Level Marking, Error Tagging &amp; Human Review Audit Trail</h2>
        <div class="da-ctrl-bar">
          <label for="sel-rev-student" style="font-weight:800; color:#0B2A4A;">Reviewing Script:</label>
          <select id="sel-rev-student" class="da-input" style="min-width:280px;"></select>
          <label style="font-size:0.84rem; font-weight:700; display:flex; align-items:center; gap:0.35rem;">
            <input type="checkbox" id="chk-flagged-only"> Show flagged questions only
          </label>
          <button type="button" id="btn-save-review" class="sim-btn" style="background:#16A34A; color:#FFF; font-weight:800;">💾 Save Reviewed Marks &amp; Audit Trail</button>
        </div>
        <div id="rev-save-msg" style="margin-bottom:0.75rem; font-size:0.86rem; font-weight:700;"></div>
        <div id="rev-questions-wrap"></div>
      </div>
    </section>

    <!-- TAB 4: ANSWER SCHEME & MARKING RUBRIC (DELIVERABLE D) -->
    <section id="tab-scheme" class="da-panel">
      <div class="da-card">
        <h2>📘 Official Marking Policy (Positive Marking &amp; Follow-Through)</h2>
        <ul style="margin-left:1.25rem; font-size:0.88rem; line-height:1.6;">
          <li><strong>Positive Marking:</strong> Award method marks (<strong>M</strong>) wherever the mathematical approach is valid, even if a subsequent arithmetic slip occurs.</li>
          <li><strong>Follow-Through Marking:</strong> Do not penalise the same underlying error repeatedly across sub-parts (e.g., an incorrect R<sub>T</sub> carried accurately into I<sub>T</sub> = V<sub>T</sub> / R<sub>T</sub>).</li>
          <li><strong>Distinguishable Errors:</strong> Record missing units (<code>UNIT_OMISSION</code>), unit conversion failures (<code>UNIT_CONVERSION_ERROR</code>), sign errors (<code>SIGN_ERROR</code>), and wrong formula selection (<code>FORMULA_SELECTION_ERROR</code>) separately.</li>
          <li><strong>Blueprint Verification:</strong> 28 Questions (18 Foundation + 10 Application) &bull; 100 Marks &bull; Bloom&rsquo;s C1=4, C2=7, C3=13, C4=4 &bull; Zero fabricated psychometric statistics (reliability/validity require live pilot data).</li>
        </ul>
      </div>
      ${renderAnswerSchemeHtml()}
    </section>

    <!-- TAB 5: TARGETED INTERVENTION FRAMEWORK (DELIVERABLE G) -->
    <section id="tab-intervention" class="da-panel">
      <div class="da-card">
        <h2>🎯 4-Tier Evidence-Linked Academic Intervention Plan</h2>
        <p style="font-size:0.88rem; color:#334155; margin-bottom:1rem;">
          Interventions below are matched dynamically to the actual error tags and weak domains recorded in your cohort. Students are assigned only to clinics matching their evidenced barriers &mdash; never one-size-fits-all remediation.
        </p>
        <div id="intervention-board"></div>
      </div>
    </section>

    <!-- TAB 6: PREREQUISITE DEPENDENCY MAP & QUESTION-LEVEL DIAGNOSTIC MATRIX -->
    <section id="tab-matrix" class="da-panel">
      <div class="da-card">
        <h2>🔗 Prerequisite Dependency Pathways (DJJ20263 Topics 1, 2, 3 &amp; 5 / Engineering Science)</h2>
        <p style="font-size:0.86rem; color:#334155; margin-bottom:1rem;">
          Each pathway shows the exact prerequisite chain tested before engineering application. When a student struggles on a Topic application question, inspect the earliest weak node in the chain below to pinpoint the root mathematical barrier.
        </p>
        ${PREREQUISITE_PATHWAYS.map(pw => `
          <div class="da-scheme-q">
            <div style="font-weight:800; color:#0B2A4A; margin-bottom:0.55rem;">${pw.title} <span class="da-pill da-pill-muted">${pw.topic}</span></div>
            <div style="display:flex; flex-wrap:wrap; align-items:center; gap:0.45rem;">
              ${pw.chain.map((st, idx) => `
                <div style="background:#F8FAFC; border:1.5px solid #BFDBFE; border-radius:8px; padding:0.45rem 0.7rem; font-size:0.79rem; min-width:170px; flex:1;">
                  <div style="font-weight:800; color:#1F5FA8;">Step ${st.step}: ${st.qids.join(', ')}</div>
                  <div style="font-weight:700; color:#0B2A4A;">${st.skill}</div>
                  <div style="color:#475569; font-size:0.74rem; margin-top:2px;">${st.why}</div>
                </div>
                ${idx < pw.chain.length - 1 ? '<span style="font-weight:800; color:#E0A526; font-size:1.1rem;">&rarr;</span>' : ''}
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>

      <div class="da-card">
        <h2>📋 Question-Level Diagnostic Matrix (28 Qs &bull; 100 Marks &bull; 52 min Target + 8 min Review = 60 min)</h2>
        <div style="overflow-x:auto;">
          <table class="da-table">
            <thead>
              <tr>
                <th>QID</th>
                <th>Layer</th>
                <th>Domain</th>
                <th>Bloom</th>
                <th>Marks</th>
                <th>Target Time</th>
                <th>Prerequisite QIDs</th>
                <th>Topic / Skill Assessed</th>
                <th>Primary Error Tags</th>
              </tr>
            </thead>
            <tbody>
              ${DIAGNOSTIC_QUESTIONS.map(q => `
                <tr>
                  <td><strong>${q.id}</strong></td>
                  <td><span class="da-pill ${q.layer === 1 ? 'da-pill-muted' : (q.layer === 2 ? 'da-pill-mid' : 'da-pill-ok')}">L${q.layer}</span></td>
                  <td>${q.domain}</td>
                  <td>${q.bloom}</td>
                  <td>${q.marks}</td>
                  <td>${(q.expectedTimeSec / 60).toFixed(1).replace(/\.0$/, '')} min</td>
                  <td>${(q.prereqIds && q.prereqIds.length) ? q.prereqIds.join(', ') : '<em>Root</em>'}</td>
                  <td><strong>${q.topicTag || ''}</strong>: ${q.skill}</td>
                  <td>${q.likelyErrorTags.map(t => `<span class="da-tag-chip">${t}</span>`).join('')}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  </main>

  ${getFooter()}
  ${getCommonScripts()}
  <script src="https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js"></script>
  <script>
    (function() {
      var QUESTIONS = ${JSON.stringify(DIAGNOSTIC_QUESTIONS.map(q => ({
        id: q.id, num: q.num, section: q.section, domain: q.domain, bloom: q.bloom,
        layer: q.layer || 1, expectedTimeSec: q.expectedTimeSec || 90, prereqIds: q.prereqIds || [],
        marks: q.marks, skill: q.skill, subject: q.subject, correctAnswerSummary: q.correctAnswerSummary,
        likelyErrorTags: q.likelyErrorTags
      })))};
      var DOMAINS = ${JSON.stringify(DOMAINS)};
      var ERROR_TAGS = ${JSON.stringify(ERROR_TAGS)};
      var EFFICIENCY_PATTERNS = ${JSON.stringify(EFFICIENCY_PATTERNS)};
      var PREREQUISITE_PATHWAYS = ${JSON.stringify(PREREQUISITE_PATHWAYS)};
      var INTERVENTIONS = ${JSON.stringify(INTERVENTIONS)};
      var LOCAL_STORE_KEY = 'djj20263_diagnostic_submissions_v1';

      var submissions = [];
      var profile = (window.EETAuth && window.EETAuth.getSession()) || null;

      function escHtml(s) {
        return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      }

      // Submissions come from students' browsers, so treat every field as untrusted before display
      function cleanSubmission(raw) {
        if (!raw || typeof raw !== 'object' || !raw.studentId) return null;
        function str(v, max) { return (v == null || typeof v === 'object') ? '' : String(v).slice(0, max); }
        function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
        function numOrNull(v) { return (v == null || v === '' || !isFinite(Number(v))) ? null : Number(v); }
        function url(v) { var s = str(v, 2000); return /^https:\\/\\//i.test(s) ? s : ''; }
        var out = Object.assign({}, raw);
        out.studentId = str(raw.studentId, 60);
        out.studentName = str(raw.studentName, 200);
        out.studentClass = str(raw.studentClass, 60);
        out.submittedAt = str(raw.submittedAt, 60);
        out.ocrAvgConfidence = numOrNull(raw.ocrAvgConfidence);
        out.questions = (Array.isArray(raw.questions) ? raw.questions : []).map(function(q) {
          var meta = q && QUESTIONS.find(function(x) { return x.id === q.qid; });
          if (!meta) return null;
          return Object.assign({}, q, {
            qid: meta.id, domain: meta.domain, bloom: meta.bloom,
            maxMarks: meta.marks,
            awardedMarks: Math.max(0, Math.min(meta.marks, num(q.awardedMarks))),
            actualTimeSec: numOrNull(q.actualTimeSec),
            expectedTimeSec: numOrNull(q.expectedTimeSec),
            ocrConfidence: numOrNull(q.ocrConfidence),
            rawResponses: (q.rawResponses && typeof q.rawResponses === 'object') ? q.rawResponses : {},
            workingText: str(q.workingText, 20000),
            ocrText: str(q.ocrText, 20000),
            scanImageUrl: url(q.scanImageUrl),
            scanViewUrl: url(q.scanViewUrl),
            errorTags: (Array.isArray(q.errorTags) ? q.errorTags : []).filter(function(t) { return typeof t === 'string' && /^[A-Z0-9_]{1,60}$/.test(t); }),
            reviewedBy: str(q.reviewedBy, 300),
            reviewerNote: str(q.reviewerNote, 5000)
          });
        }).filter(Boolean);
        return out;
      }

      function computeStats(sub) {
        var dom = {};
        var bloom = { C1: { got: 0, max: 0 }, C2: { got: 0, max: 0 }, C3: { got: 0, max: 0 }, C4: { got: 0, max: 0 } };
        Object.keys(DOMAINS).forEach(function(k) { dom[k] = { got: 0, max: 0, qCount: 0, attempted: 0 }; });
        var foundGot = 0, appGot = 0, totalGot = 0, flags = 0;
        var tagCounts = {};

        (sub.questions || []).forEach(function(qr) {
          var qMeta = QUESTIONS.find(function(x) { return x.id === qr.qid; }) || {};
          var m = Number(qr.awardedMarks) || 0;
          var mx = Number(qr.maxMarks || qMeta.marks) || 0;
          var d = qr.domain || qMeta.domain || 'G';
          var b = qr.bloom || qMeta.bloom || 'C3';
          totalGot += m;
          if (qMeta.section === 'A') foundGot += m; else appGot += m;
          if (dom[d]) {
            dom[d].got += m; dom[d].max += mx; dom[d].qCount += 1;
            var hasResp = (qr.workingText && qr.workingText.trim().length > 0) ||
              (qr.rawResponses && Object.values(qr.rawResponses).some(function(v) { return String(v || '').trim() !== ''; })) ||
              m > 0;
            if (hasResp) dom[d].attempted += 1;
          }
          if (bloom[b]) { bloom[b].got += m; bloom[b].max += mx; }
          if (qr.needsReview) flags++;
          (qr.errorTags || []).forEach(function(t) { tagCounts[t] = (tagCounts[t] || 0) + 1; });
        });

        var domPct = {};
        Object.keys(dom).forEach(function(k) {
          domPct[k] = dom[k].max > 0 ? Math.round((dom[k].got / dom[k].max) * 100) : 0;
        });

        // Risk & hidden-weakness evaluation (never relies on total marks alone)
        var criticalWeakDomains = ['A', 'B', 'C', 'D'].filter(function(k) { return domPct[k] < 50; });
        var hiddenGap = (totalGot >= 50 && criticalWeakDomains.length > 0);
        var priority = 'Monitor & Reinforce';
        if (totalGot < 45 || criticalWeakDomains.length >= 2) priority = 'High Priority Support';
        else if (totalGot < 65 || hiddenGap || domPct.G < 50) priority = 'Targeted Support';

        sub.totalMarks = Math.round(totalGot * 10) / 10;
        sub.pct = sub.totalMarks;
        sub.foundMarks = Math.round(foundGot * 10) / 10;
        sub.appMarks = Math.round(appGot * 10) / 10;
        sub.domainScores = dom;
        sub.domainPct = domPct;
        sub.bloomScores = bloom;
        sub.tagCounts = tagCounts;
        sub.reviewFlags = flags;
        sub.criticalWeakDomains = criticalWeakDomains;
        sub.hiddenGap = hiddenGap;
        sub.priority = priority;
        return sub;
      }

      function loadAllSubmissions() {
        var statusEl = document.getElementById('da-status-bar');
        var localList = [];
        try { localList = JSON.parse(localStorage.getItem(LOCAL_STORE_KEY) || '[]'); } catch (e) {}
        localList = (Array.isArray(localList) ? localList : []).map(cleanSubmission).filter(Boolean);

        var apiUrl = (window.EETAuth && window.EETAuth.getApiUrl()) || '';
        if (!apiUrl || !profile || !profile.token) {
          submissions = localList.map(computeStats);
          if (statusEl) statusEl.textContent = 'Loaded ' + submissions.length + ' diagnostic script(s) from local device storage.';
          renderAllViews();
          return;
        }

        if (statusEl) statusEl.textContent = '⏳ Syncing diagnostic submissions from Google Sheets...';
        fetch(apiUrl + '?action=list_diagnostics&token=' + encodeURIComponent(profile.token))
          .then(function(r) { return r.json(); })
          .then(function(res) {
            var merged = {};
            localList.forEach(function(s) { merged[s.studentId] = s; });
            if (res && res.ok && Array.isArray(res.diagnostics)) {
              res.diagnostics.forEach(function(row) {
                try {
                  var parsed = cleanSubmission(typeof row.payloadJson === 'string' ? JSON.parse(row.payloadJson) : row);
                  if (parsed && parsed.studentId) merged[parsed.studentId] = parsed;
                } catch (e) {}
              });
            }
            submissions = Object.values(merged).map(computeStats);
            submissions.sort(function(a, b) { return String(a.studentId).localeCompare(String(b.studentId)); });
            if (statusEl) statusEl.textContent = '✓ Loaded ' + submissions.length + ' diagnostic script(s) (Cloud + Local synced).';
            renderAllViews();
          })
          .catch(function() {
            submissions = localList.map(computeStats);
            if (statusEl) statusEl.textContent = 'Loaded ' + submissions.length + ' diagnostic script(s) from local storage (cloud endpoint unavailable).';
            renderAllViews();
          });
      }

      function saveLocalList() {
        try { localStorage.setItem(LOCAL_STORE_KEY, JSON.stringify(submissions)); } catch (e) {}
      }

      function renderBar(label, pct, subText, color) {
        var fillStyle = color ? ('width:' + pct + '%; background:' + color + ';') : ('width:' + pct + '%;');
        return '<div class="da-bar-row">'
          + '<div class="da-bar-head"><span>' + label + '</span><span>' + subText + '</span></div>'
          + '<div class="da-bar-track"><div class="da-bar-fill" style="' + fillStyle + '"></div></div>'
          + '</div>';
      }

      function renderCohortTab() {
        var n = submissions.length;
        document.getElementById('kpi-count').textContent = String(n);
        if (n === 0) {
          document.getElementById('kpi-mean-med').textContent = '0 / 0';
          document.getElementById('kpi-attention').textContent = '0';
          document.getElementById('kpi-flags').textContent = '0';
          document.getElementById('cohort-hidden-alert').style.display = 'none';
          document.getElementById('chart-domains').innerHTML = '<p style="color:#64748B; font-size:0.88rem;">No diagnostic scripts recorded yet. Students can submit via <strong>diagnostic.html</strong>, or lecturers can enter scanned papers in Tab 3.</p>';
          document.getElementById('chart-bloom').innerHTML = '<p style="color:#64748B; font-size:0.88rem;">Awaiting submissions.</p>';
          document.getElementById('chart-dist').innerHTML = '';
          document.getElementById('chart-errors').innerHTML = '<p style="color:#64748B; font-size:0.88rem;">Awaiting submissions.</p>';
          document.getElementById('chart-apps').innerHTML = '<p style="color:#64748B; font-size:0.88rem;">Awaiting submissions.</p>';
          document.getElementById('chart-efficiency').innerHTML = '<p style="color:#64748B; font-size:0.88rem;">Awaiting submissions.</p>';
          document.getElementById('chart-pathways').innerHTML = '<p style="color:#64748B; font-size:0.88rem;">Awaiting submissions.</p>';
          document.getElementById('cohort-tbody').innerHTML = '<tr><td colspan="10" style="text-align:center; color:#64748B; padding:1.5rem;">No diagnostic records yet. Zero dummy records are seeded.</td></tr>';
          return;
        }

        var scores = submissions.map(function(s) { return s.totalMarks; }).sort(function(a, b) { return a - b; });
        var mean = Math.round((scores.reduce(function(a, b) { return a + b; }, 0) / n) * 10) / 10;
        var mid = Math.floor(n / 2);
        var median = n % 2 === 1 ? scores[mid] : Math.round(((scores[mid - 1] + scores[mid]) / 2) * 10) / 10;
        var attnCount = submissions.filter(function(s) { return s.priority === 'High Priority Support' || s.hiddenGap; }).length;
        var totalFlags = submissions.reduce(function(s, x) { return s + (x.reviewFlags || 0); }, 0);

        document.getElementById('kpi-mean-med').textContent = mean + ' / ' + median;
        document.getElementById('kpi-attention').textContent = String(attnCount);
        document.getElementById('kpi-flags').textContent = String(totalFlags);

        // Hidden-weakness callout
        var hiddenList = submissions.filter(function(s) { return s.hiddenGap; });
        var alertEl = document.getElementById('cohort-hidden-alert');
        if (hiddenList.length > 0) {
          alertEl.style.display = 'block';
          alertEl.innerHTML = '<strong>⚠️ Hidden Critical Weakness Alert (' + hiddenList.length + ' student(s)):</strong> '
            + 'These students achieved &ge;50% overall yet scored &lt;50% in critical prerequisite domains (Units, SI Prefixes, Algebra, or Number Sense): '
            + hiddenList.map(function(s) { return '<strong>' + escHtml(s.studentId) + '</strong> (Weak: Domain ' + s.criticalWeakDomains.join(', ') + ')'; }).join('; ') + '.';
        } else {
          alertEl.style.display = 'none';
        }

        // Domain A-G chart
        document.getElementById('chart-domains').innerHTML = Object.keys(DOMAINS).map(function(dKey) {
          var avg = Math.round(submissions.reduce(function(s, x) { return s + (x.domainPct[dKey] || 0); }, 0) / n);
          var col = avg >= 75 ? '#16A34A' : (avg >= 50 ? '#D97706' : '#DC2626');
          return renderBar('Domain ' + dKey + ': ' + DOMAINS[dKey].name, avg, avg + '%', col);
        }).join('');

        // Bloom C1-C4 chart
        document.getElementById('chart-bloom').innerHTML = ['C1', 'C2', 'C3', 'C4'].map(function(b) {
          var got = submissions.reduce(function(s, x) { return s + (x.bloomScores[b] ? x.bloomScores[b].got : 0); }, 0);
          var mx = submissions.reduce(function(s, x) { return s + (x.bloomScores[b] ? x.bloomScores[b].max : 0); }, 0);
          var pct = mx > 0 ? Math.round((got / mx) * 100) : 0;
          return renderBar('Bloom ' + b, pct, pct + '%', '#1F5FA8');
        }).join('');

        // Score distribution
        var bands = [
          { lbl: '75–100 (Strong Readiness)', count: submissions.filter(function(s) { return s.totalMarks >= 75; }).length, col: '#16A34A' },
          { lbl: '50–74 (Developing Readiness)', count: submissions.filter(function(s) { return s.totalMarks >= 50 && s.totalMarks < 75; }).length, col: '#D97706' },
          { lbl: '0–49 (Serious Support Needed)', count: submissions.filter(function(s) { return s.totalMarks < 50; }).length, col: '#DC2626' }
        ];
        document.getElementById('chart-dist').innerHTML = bands.map(function(bd) {
          var pct = Math.round((bd.count / n) * 100);
          return renderBar(bd.lbl, pct, bd.count + ' student(s) (' + pct + '%)', bd.col);
        }).join('');

        // Most frequent error tags
        var globalTags = {};
        submissions.forEach(function(s) {
          Object.keys(s.tagCounts || {}).forEach(function(t) { globalTags[t] = (globalTags[t] || 0) + s.tagCounts[t]; });
        });
        var sortedTags = Object.entries(globalTags).sort(function(a, b) { return b[1] - a[1]; }).slice(0, 8);
        var maxTag = sortedTags.length ? sortedTags[0][1] : 1;
        document.getElementById('chart-errors').innerHTML = sortedTags.length
          ? sortedTags.map(function(pair) {
              return renderBar(escHtml(pair[0]), Math.round((pair[1] / maxTag) * 100), pair[1] + ' occurrence(s)', '#B45309');
            }).join('')
          : '<p style="color:#64748B; font-size:0.86rem;">No error tags recorded yet.</p>';

        // Application questions D19-D28
        var appQs = QUESTIONS.filter(function(q) { return q.section === 'B'; });
        document.getElementById('chart-apps').innerHTML = appQs.map(function(q) {
          var got = 0, mx = 0;
          submissions.forEach(function(s) {
            var qr = (s.questions || []).find(function(x) { return x.qid === q.id; });
            if (qr) { got += Number(qr.awardedMarks) || 0; mx += q.marks; }
          });
          var pct = mx > 0 ? Math.round((got / mx) * 100) : 0;
          var col = pct >= 70 ? '#16A34A' : (pct >= 45 ? '#D97706' : '#DC2626');
          return renderBar(q.id + ': ' + q.skill.slice(0, 44), pct, pct + '%', col);
        }).join('');

        // 7 Efficiency Patterns across cohort
        var effCounts = {};
        var totalQInst = 0;
        submissions.forEach(function(s) {
          (s.questions || []).forEach(function(qr) {
            if (qr.efficiencyPattern) {
              effCounts[qr.efficiencyPattern] = (effCounts[qr.efficiencyPattern] || 0) + 1;
              totalQInst++;
            }
          });
        });
        document.getElementById('chart-efficiency').innerHTML = totalQInst > 0
          ? EFFICIENCY_PATTERNS.map(function(ep) {
              var c = effCounts[ep.id] || 0;
              var p = Math.round((c / totalQInst) * 100);
              var col = ep.tone === 'ok' ? '#16A34A' : (ep.tone === 'mid' ? '#D97706' : '#DC2626');
              return renderBar(ep.label, p, c + ' (' + p + '%)', col);
            }).join('')
          : '<p style="color:#64748B; font-size:0.86rem;">Question-level timing data will appear once students submit in digital timed mode.</p>';

        // Prerequisite pathway breakdown across cohort
        document.getElementById('chart-pathways').innerHTML = PREREQUISITE_PATHWAYS.map(function(pw) {
          var weakAtEarliest = 0;
          submissions.forEach(function(s) {
            var broke = pw.chain.some(function(st, idx) {
              if (idx === pw.chain.length - 1) return false;
              var got = 0, mx = 0;
              st.qids.forEach(function(qid) {
                var qr = (s.questions || []).find(function(x) { return x.qid === qid; });
                if (qr) { got += Number(qr.awardedMarks) || 0; mx += Number(qr.maxMarks) || 0; }
              });
              return mx > 0 && (got / mx) < 0.5;
            });
            if (broke) weakAtEarliest++;
          });
          var pct = Math.round((weakAtEarliest / n) * 100);
          var col = pct >= 50 ? '#DC2626' : (pct >= 25 ? '#D97706' : '#16A34A');
          return renderBar(pw.topic + ' Prerequisite Breakdown', pct, weakAtEarliest + '/' + n + ' students (' + pct + '%)', col);
        }).join('');

        // Cohort table
        document.getElementById('cohort-tbody').innerHTML = submissions.map(function(s) {
          var topT = Object.entries(s.tagCounts || {}).sort(function(a, b) { return b[1] - a[1]; }).slice(0, 2).map(function(x) { return x[0]; });
          var pCls = s.priority === 'High Priority Support' ? 'da-pill-weak' : (s.priority === 'Targeted Support' ? 'da-pill-mid' : 'da-pill-ok');
          return '<tr>'
            + '<td><strong>' + escHtml(s.studentId) + '</strong></td>'
            + '<td>' + escHtml(s.studentName) + '</td>'
            + '<td>' + escHtml(s.studentClass) + '</td>'
            + '<td><strong>' + s.totalMarks + '</strong></td>'
            + '<td>' + s.foundMarks + ' / 50</td>'
            + '<td>' + s.appMarks + ' / 50</td>'
            + '<td>' + (topT.length ? topT.map(function(t) { return '<span class="da-tag-chip">' + escHtml(t) + '</span>'; }).join('') : '&mdash;') + '</td>'
            + '<td><span class="da-pill ' + pCls + '">' + s.priority + (s.hiddenGap ? ' (Hidden Gap)' : '') + '</span></td>'
            + '<td>' + (s.reviewFlags > 0 ? ('<span class="da-pill da-pill-mid">' + s.reviewFlags + ' flag(s)</span>') : '<span class="da-pill da-pill-ok">Verified</span>') + '</td>'
            + '<td><button type="button" class="sim-btn btn-open-ind" data-sid="' + escHtml(s.studentId) + '" style="padding:3px 9px; font-size:0.76rem; background:#1F5FA8; color:#FFF;">View Reports</button></td>'
            + '</tr>';
        }).join('');

        document.querySelectorAll('.btn-open-ind').forEach(function(btn) {
          btn.addEventListener('click', function() {
            var sid = btn.getAttribute('data-sid');
            document.getElementById('sel-ind-student').value = sid;
            renderIndividualTab(sid);
            switchTab('individual');
          });
        });
      }

      function populateSelectors() {
        ['sel-ind-student', 'sel-rev-student'].forEach(function(id) {
          var sel = document.getElementById(id);
          if (!sel) return;
          var prev = sel.value;
          sel.innerHTML = submissions.length
            ? submissions.map(function(s) {
                return '<option value="' + escHtml(s.studentId) + '">' + escHtml(s.studentId + ' — ' + s.studentName + ' (' + s.totalMarks + '/100)') + '</option>';
              }).join('')
            : '<option value="">No scripts available</option>';
          if (prev && submissions.some(function(s) { return s.studentId === prev; })) sel.value = prev;
        });
      }

      function renderIndividualTab(sid) {
        var wrap = document.getElementById('ind-report-container');
        var sub = submissions.find(function(s) { return s.studentId === sid; }) || submissions[0];
        if (!sub) {
          wrap.innerHTML = '<div class="da-card"><p style="color:#64748B;">No student scripts available yet. Submit a test or create a scanned marking sheet in Tab 3.</p></div>';
          return;
        }

        // Report 2: Competency Profile A-G
        var compRows = Object.keys(DOMAINS).map(function(dKey) {
          var ds = sub.domainScores[dKey];
          var pct = sub.domainPct[dKey];
          var status = ds.attempted < 2 ? 'Insufficient evidence' : (pct >= 75 ? 'Demonstrated competency' : (pct >= 50 ? 'Developing competency' : 'Weak competency'));
          var cls = status === 'Demonstrated competency' ? 'da-pill-ok' : (status === 'Developing competency' ? 'da-pill-mid' : (status === 'Weak competency' ? 'da-pill-weak' : 'da-pill-muted'));
          return '<tr><td><strong>Domain ' + dKey + '</strong></td><td>' + DOMAINS[dKey].name + '</td><td>' + ds.got + ' / ' + ds.max + ' (' + pct + '%)</td><td>' + ds.attempted + ' / ' + ds.qCount + ' Qs</td><td><span class="da-pill ' + cls + '">' + status + '</span></td></tr>';
        }).join('');

        // Report 3: Evidence-based Risk & Intervention
        var evidenceBullets = [];
        evidenceBullets.push('Overall diagnostic performance: <strong>' + sub.totalMarks + ' / 100</strong> (Foundation ' + sub.foundMarks + '/50, Engineering Application ' + sub.appMarks + '/50).');
        if (sub.criticalWeakDomains.length) {
          evidenceBullets.push('Critical prerequisite weakness (&lt;50%) in: <strong>' + sub.criticalWeakDomains.map(function(k) { return 'Domain ' + k + ' (' + DOMAINS[k].name + ': ' + sub.domainPct[k] + '%)'; }).join(', ') + '</strong>.');
        }
        var topErrors = Object.entries(sub.tagCounts || {}).sort(function(a, b) { return b[1] - a[1]; }).slice(0, 5);
        if (topErrors.length) {
          evidenceBullets.push('Repeated error patterns: ' + topErrors.map(function(e) { return '<code>' + escHtml(e[0]) + '</code> (&times;' + e[1] + ')'; }).join(', ') + '.');
        }
        if (sub.hiddenGap) {
          evidenceBullets.push('<strong>Hidden-Gap Flag:</strong> Moderate overall score masks a critical prerequisite weakness that may impede DJJ20263 Topic 2 calculations.');
        }

        // Earliest confirmed prerequisite breakdown per pathway
        var pathwayHtml = PREREQUISITE_PATHWAYS.map(function(pw) {
          var earliest = null;
          pw.chain.forEach(function(st) {
            if (earliest) return;
            var got = 0, mx = 0;
            st.qids.forEach(function(qid) {
              var qr = (sub.questions || []).find(function(x) { return x.qid === qid; });
              if (qr) { got += Number(qr.awardedMarks) || 0; mx += Number(qr.maxMarks) || 0; }
            });
            if (mx > 0 && (got / mx) < 0.5) {
              earliest = { step: st.step, skill: st.skill, qids: st.qids.join(', '), pct: Math.round((got / mx) * 100) };
            }
          });
          return '<div style="font-size:0.83rem; margin-bottom:0.35rem;"><strong>' + pw.topic + ':</strong> '
            + (earliest
                ? ('<span class="da-pill da-pill-weak">Breaks at Step ' + earliest.step + ' (' + earliest.qids + ' — ' + earliest.pct + '%)</span> ' + earliest.skill)
                : '<span class="da-pill da-pill-ok">Pathway Intact (&ge;50% at every step)</span>')
            + '</div>';
        }).join('');

        var matchedInterventions = INTERVENTIONS.filter(function(iv) {
          if (iv.tier === 4) return true;
          var domHit = iv.domains.some(function(d) { return (sub.domainPct[d] || 0) < 65; });
          var tagHit = iv.errorTags.some(function(t) { return (sub.tagCounts[t] || 0) > 0; });
          return domHit || tagHit;
        });

        wrap.innerHTML = ''
          + '<div class="da-card">'
          + '<h2>Report 1: Individual Diagnostic Report &mdash; ' + escHtml(sub.studentId) + ' (' + escHtml(sub.studentName) + ')</h2>'
          + '<p style="font-size:0.84rem; color:#475569; margin-bottom:0.8rem;">Class: <strong>' + escHtml(sub.studentClass) + '</strong> &bull; Submitted: ' + escHtml(sub.submittedAt || '-') + ' &bull; Avg OCR Confidence: <strong>' + (sub.ocrAvgConfidence != null ? sub.ocrAvgConfidence + '%' : 'N/A (Typed)') + '</strong> &bull; Review Flags: <strong>' + sub.reviewFlags + '</strong></p>'
          + '<div class="da-grid-2">'
          + '<div>'
          + '<h3 style="font-size:0.9rem; color:#0B2A4A; margin:0 0 0.45rem;">Bloom&rsquo;s Cognitive-Level Performance</h3>'
          + ['C1', 'C2', 'C3', 'C4'].map(function(b) {
              var bs = sub.bloomScores[b];
              var p = bs.max > 0 ? Math.round((bs.got / bs.max) * 100) : 0;
              return renderBar('Bloom ' + b, p, bs.got + ' / ' + bs.max + ' (' + p + '%)', '#1F5FA8');
            }).join('')
          + '</div>'
          + '<div>'
          + '<h3 style="font-size:0.9rem; color:#0B2A4A; margin:0 0 0.45rem;">Identified Error Tags</h3>'
          + (topErrors.length ? topErrors.map(function(e) { return '<span class="da-tag-chip">' + escHtml(e[0]) + ' (&times;' + e[1] + ')</span>'; }).join('') : '<p style="color:#166534; font-size:0.86rem;">No recurring error tags recorded.</p>')
          + '</div></div>'
          + '<div style="overflow-x:auto; margin-top:0.85rem;"><table class="da-table"><thead><tr><th>QID</th><th>Domain</th><th>Bloom</th><th>Marks</th><th>Time (Actual / Target) &amp; Efficiency</th><th>Student Response &amp; Working Evidence</th><th>Error Tags</th><th>Review</th></tr></thead><tbody>'
          + (sub.questions || []).map(function(qr) {
              var respStr = qr.rawResponses ? Object.entries(qr.rawResponses).map(function(p) { return p[0] + '=' + (p[1] || '-'); }).join(', ') : '';
              var epMeta = EFFICIENCY_PATTERNS.find(function(e) { return e.id === qr.efficiencyPattern; });
              var epCls = epMeta ? (epMeta.tone === 'ok' ? 'da-pill-ok' : (epMeta.tone === 'mid' ? 'da-pill-mid' : 'da-pill-weak')) : 'da-pill-muted';
              var timeCell = (qr.actualTimeSec != null ? (qr.actualTimeSec + 's') : '—') + ' / ' + (qr.expectedTimeSec || '—') + 's'
                + (epMeta ? ('<br><span class="da-pill ' + epCls + '">' + epMeta.label + '</span>') : '');
              return '<tr><td><strong>' + qr.qid + '</strong></td><td>' + qr.domain + '</td><td>' + qr.bloom + '</td><td><strong>' + qr.awardedMarks + '/' + qr.maxMarks + '</strong></td>'
                + '<td style="font-size:0.77rem;">' + timeCell + '</td>'
                + '<td style="font-size:0.79rem;"><div>' + escHtml(respStr) + (qr.unableToAnswer ? ' <span class="da-pill da-pill-mid">Unable to Answer</span>' : '') + '</div>' + (qr.workingText ? ('<div style="color:#475569;">Work: ' + escHtml(qr.workingText.slice(0, 140)) + '</div>') : '') + '</td>'
                + '<td>' + (qr.errorTags || []).map(function(t) { return '<span class="da-tag-chip">' + escHtml(t) + '</span>'; }).join('') + '</td>'
                + '<td>' + (qr.needsReview ? '<span class="da-pill da-pill-mid">Review</span>' : '<span class="da-pill da-pill-ok">OK</span>') + '</td></tr>';
            }).join('')
          + '</tbody></table></div></div>'

          + '<div class="da-card"><h2>Report 2: Mathematical Competency Profile (Domains A–G)</h2>'
          + '<table class="da-table"><thead><tr><th>Domain</th><th>Competency Area</th><th>Score</th><th>Evidence</th><th>Competency Status</th></tr></thead><tbody>' + compRows + '</tbody></table></div>'

          + '<div class="da-card"><h2>Report 3: Student Intervention, Earliest Prerequisite Breakdown &amp; Support Analysis</h2>'
          + '<p style="font-size:0.86rem; margin-bottom:0.6rem;"><strong>Support Priority:</strong> <span class="da-pill ' + (sub.priority === 'High Priority Support' ? 'da-pill-weak' : (sub.priority === 'Targeted Support' ? 'da-pill-mid' : 'da-pill-ok')) + '">' + sub.priority + '</span> &nbsp; <span style="color:#64748B;">(Diagnostic guidance only &mdash; NOT an official course grade; never displayed publicly.)</span></p>'
          + '<div style="background:#F8FAFC; border:1px solid #CBD5E1; border-radius:8px; padding:0.75rem 0.9rem; margin-bottom:0.75rem;"><div style="font-weight:800; color:#0B2A4A; font-size:0.86rem; margin-bottom:0.4rem;">🔗 Earliest Confirmed Prerequisite Breakdown by DJJ20263 Pathway:</div>' + pathwayHtml + '</div>'
          + '<ul style="margin-left:1.25rem; font-size:0.86rem; line-height:1.6;">' + evidenceBullets.map(function(b) { return '<li>' + b + '</li>'; }).join('') + '</ul>'
          + '<h3 style="font-size:0.92rem; color:#0B2A4A; margin:0.85rem 0 0.45rem;">Recommended Personalised Support Actions:</h3>'
          + matchedInterventions.map(function(iv) {
              return '<div style="background:#F8FAFC; border-left:4px solid #1F5FA8; padding:0.65rem 0.9rem; border-radius:6px; margin-bottom:0.55rem; font-size:0.84rem;">'
                + '<strong>' + iv.tierLabel + ' &mdash; ' + iv.title + '</strong>'
                + '<ul style="margin:0.3rem 0 0 1.1rem;">' + iv.actions.map(function(a) { return '<li>' + a + '</li>'; }).join('') + '</ul></div>';
            }).join('')
          + '</div>';
      }

      function renderMarkingTab(sid) {
        var wrap = document.getElementById('rev-questions-wrap');
        var sub = submissions.find(function(s) { return s.studentId === sid; }) || submissions[0];
        if (!sub) {
          wrap.innerHTML = '<p style="color:#64748B; font-size:0.88rem;">Select or create a student script above to begin question-level marking and error tagging.</p>';
          return;
        }
        var flaggedOnly = document.getElementById('chk-flagged-only').checked;
        var list = (sub.questions || []).filter(function(qr) { return !flaggedOnly || qr.needsReview; });

        wrap.innerHTML = list.map(function(qr) {
          var qMeta = QUESTIONS.find(function(x) { return x.id === qr.qid; }) || {};
          var respStr = qr.rawResponses ? Object.entries(qr.rawResponses).map(function(p) { return p[0] + ': ' + (p[1] || '(blank)'); }).join(' | ') : '(Paper script)';
          var tagChecks = ERROR_TAGS.map(function(et) {
            var checked = (qr.errorTags || []).indexOf(et.tag) !== -1 ? ' checked' : '';
            return '<label style="display:inline-flex; align-items:center; gap:3px; font-size:0.74rem; margin:2px 6px 2px 0; cursor:pointer;">'
              + '<input type="checkbox" class="rev-tag-chk" data-qid="' + qr.qid + '" value="' + et.tag + '"' + checked + '> ' + et.tag + '</label>';
          }).join('');

          var selectedTags = qr.errorTags || [];
          var selectedChips = selectedTags.length
            ? selectedTags.map(function(t) { return '<span class="da-tag-chip">' + escHtml(t) + '</span>'; }).join('')
            : '<span style="font-size:0.75rem; color:#64748B;">None tagged</span>';

          var scanPhotoHtml = '';
          if (qr.scanImageUrl) {
            var openUrl = qr.scanViewUrl || qr.scanImageUrl;
            scanPhotoHtml = '<div style="margin-top:0.5rem; padding:0.55rem; background:#FFFFFF; border:1px solid #CBD5E1; border-radius:8px;">'
              + '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.35rem;">'
              + '<strong style="font-size:0.78rem; color:#0B2A4A;">📷 Student Handwritten Working Photo</strong>'
              + '<a href="' + escHtml(openUrl) + '" target="_blank" rel="noopener" style="font-size:0.76rem; font-weight:700; color:#1F5FA8; text-decoration:underline;">Open Full Image &nearr;</a>'
              + '</div>'
              + '<a href="' + escHtml(openUrl) + '" target="_blank" rel="noopener">'
              + '<img src="' + escHtml(qr.scanImageUrl) + '" alt="Student handwritten working for ' + qr.qid + '" loading="lazy" style="max-width:100%; max-height:260px; border-radius:6px; border:1px solid #E2E8F0; display:block;">'
              + '</a></div>';
          }

          var ocrHtml = '';
          if (qr.ocrText) {
            var confNum = qr.ocrConfidence != null ? Number(qr.ocrConfidence) : 0;
            if (confNum < 55) {
              ocrHtml = '<details style="margin-top:0.4rem; font-size:0.77rem; color:#92400E; background:#FFFBEB; border:1px solid #FDE68A; border-radius:6px; padding:4px 8px;">'
                + '<summary style="cursor:pointer; font-weight:700;">⚠️ Low OCR confidence (' + confNum + '%) — Unreadable handwriting (click to view raw OCR)</summary>'
                + '<div style="margin-top:4px; color:#475569; word-break:break-word;">' + escHtml(qr.ocrText) + '</div>'
                + '</details>';
            } else {
              ocrHtml = '<div style="margin-top:0.35rem;"><strong>Extracted OCR (' + confNum + '%):</strong> ' + escHtml(qr.ocrText) + '</div>';
            }
          }

          return '<div class="da-review-row' + (qr.needsReview ? ' flagged' : '') + '" data-qid="' + qr.qid + '">'
            + '<div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.45rem;">'
            + '<div><strong>' + qr.qid + ' (Q' + (qMeta.num || '') + ')</strong> &bull; Domain ' + qr.domain + ' &bull; ' + qr.bloom + ' &bull; <span style="color:#166534; font-weight:700;">Key: ' + escHtml(qMeta.correctAnswerSummary || '') + '</span></div>'
            + '<div style="display:flex; align-items:center; gap:0.5rem;">'
            + '<label style="font-size:0.8rem; font-weight:800;">Marks (0–' + qr.maxMarks + '):</label>'
            + '<input type="number" step="0.5" min="0" max="' + qr.maxMarks + '" class="da-input rev-marks-inp" data-qid="' + qr.qid + '" value="' + qr.awardedMarks + '" style="width:78px;">'
            + '<label style="font-size:0.78rem; font-weight:700;"><input type="checkbox" class="rev-flag-chk" data-qid="' + qr.qid + '"' + (qr.needsReview ? ' checked' : '') + '> Needs Review</label>'
            + '</div></div>'
            + '<div style="font-size:0.81rem; color:#334155; margin-bottom:0.45rem;">'
            + '<strong>Original Response (Preserved):</strong> ' + escHtml(respStr)
            + (qr.workingText ? ('<br><strong>Written Working:</strong> ' + escHtml(qr.workingText)) : '')
            + scanPhotoHtml
            + ocrHtml
            + '</div>'
            + '<details style="margin-bottom:0.45rem; background:#F8FAFC; border:1px solid #CBD5E1; border-radius:6px; padding:5px 9px;">'
            + '<summary style="cursor:pointer; font-size:0.78rem; font-weight:700; color:#0B2A4A;">🏷️ Error Tags (' + selectedTags.length + ' selected) &nbsp; ' + selectedChips + '</summary>'
            + '<div style="margin-top:0.45rem; padding-top:0.4rem; border-top:1px solid #E2E8F0;">' + tagChecks + '</div>'
            + '</details>'
            + '<input type="text" class="da-input rev-note-inp" data-qid="' + qr.qid + '" value="' + escHtml(qr.reviewerNote || '') + '" placeholder="Lecturer marking rationale / follow-through note..." style="width:100%; font-size:0.8rem;">'
            + (qr.reviewedBy ? ('<div style="font-size:0.74rem; color:#475569; margin-top:0.3rem;">Audit: Reviewed by ' + escHtml(qr.reviewedBy) + '</div>') : '')
            + '</div>';
        }).join('');
      }

      function renderInterventionTab() {
        var board = document.getElementById('intervention-board');
        board.innerHTML = INTERVENTIONS.map(function(iv) {
          var matchedStudents = submissions.filter(function(s) {
            if (iv.tier === 4) return s.priority !== 'Monitor & Reinforce';
            var dHit = iv.domains.some(function(d) { return (s.domainPct[d] || 0) < 60; });
            var tHit = iv.errorTags.some(function(t) { return (s.tagCounts[t] || 0) > 0; });
            return dHit || tHit;
          });
          return '<div class="da-scheme-q">'
            + '<div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.45rem;">'
            + '<div><span class="da-pill da-pill-mid">' + iv.tierLabel + '</span> <strong style="color:#0B2A4A; margin-left:0.35rem;">' + iv.title + '</strong></div>'
            + '<span class="da-pill ' + (matchedStudents.length > 0 ? 'da-pill-weak' : 'da-pill-ok') + '">' + matchedStudents.length + ' student(s) matched</span>'
            + '</div>'
            + '<div style="font-size:0.8rem; color:#475569; margin-bottom:0.45rem;"><strong>Target Domains:</strong> ' + iv.domains.join(', ') + (iv.errorTags.length ? (' &bull; <strong>Triggered by Error Tags:</strong> ' + iv.errorTags.join(', ')) : '') + '</div>'
            + '<ul style="margin:0.3rem 0 0.6rem 1.2rem; font-size:0.85rem; line-height:1.55;">' + iv.actions.map(function(a) { return '<li>' + a + '</li>'; }).join('') + '</ul>'
            + (matchedStudents.length
                ? ('<div style="font-size:0.81rem; background:#FFFBEB; padding:0.5rem 0.75rem; border-radius:6px;"><strong>Recommended Students (Confidential Lecturer View):</strong> ' + matchedStudents.map(function(s) { return escHtml(s.studentId + ' (' + s.totalMarks + '%)'); }).join(', ') + '</div>')
                : '<div style="font-size:0.8rem; color:#64748B;">No students currently flagged for this clinic.</div>')
            + '</div>';
        }).join('');
      }

      function renderAllViews() {
        populateSelectors();
        renderCohortTab();
        renderIndividualTab(document.getElementById('sel-ind-student').value);
        renderMarkingTab(document.getElementById('sel-rev-student').value);
        renderInterventionTab();
      }

      function switchTab(tabName) {
        document.querySelectorAll('.da-tab-btn').forEach(function(b) {
          b.classList.toggle('active', b.getAttribute('data-tab') === tabName);
        });
        document.querySelectorAll('.da-panel').forEach(function(p) {
          p.classList.toggle('active', p.id === 'tab-' + tabName);
        });
      }

      function exportCsv() {
        var headers = ['StudentID', 'Name', 'Class', 'TotalMarks', 'Foundation50', 'Application50', 'DomA%', 'DomB%', 'DomC%', 'DomD%', 'DomE%', 'DomF%', 'DomG%', 'SupportPriority', 'HiddenGap', 'ReviewFlags', 'TopErrorTags'];
        var rows = [headers.join(',')];
        submissions.forEach(function(s) {
          var tags = Object.entries(s.tagCounts || {}).sort(function(a, b) { return b[1] - a[1]; }).slice(0, 4).map(function(x) { return x[0] + ':' + x[1]; }).join('; ');
          var cols = [
            s.studentId, s.studentName, s.studentClass, s.totalMarks, s.foundMarks, s.appMarks,
            s.domainPct.A, s.domainPct.B, s.domainPct.C, s.domainPct.D, s.domainPct.E, s.domainPct.F, s.domainPct.G,
            s.priority, s.hiddenGap ? 'YES' : 'NO', s.reviewFlags, tags
          ].map(function(v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; });
          rows.push(cols.join(','));
        });
        var blob = new Blob([rows.join('\\r\\n')], { type: 'text/csv;charset=utf-8;' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'DJJ20263_Diagnostic_Cohort_Analytics.csv';
        a.click();
      }

      function exportJson() {
        var blob = new Blob([JSON.stringify(submissions, null, 2)], { type: 'application/json' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'DJJ20263_Diagnostic_Audit_Trail.json';
        a.click();
      }

      document.addEventListener('DOMContentLoaded', function() {
        if (window.EETTracker) window.EETTracker.init();

        document.querySelectorAll('.da-tab-btn').forEach(function(btn) {
          btn.addEventListener('click', function() { switchTab(btn.getAttribute('data-tab')); });
        });

        document.getElementById('sel-ind-student').addEventListener('change', function(e) { renderIndividualTab(e.target.value); });
        document.getElementById('sel-rev-student').addEventListener('change', function(e) { renderMarkingTab(e.target.value); });
        document.getElementById('chk-flagged-only').addEventListener('change', function() { renderMarkingTab(document.getElementById('sel-rev-student').value); });

        document.getElementById('btn-refresh-cloud').addEventListener('click', loadAllSubmissions);
        document.getElementById('btn-export-csv').addEventListener('click', exportCsv);
        document.getElementById('btn-export-json').addEventListener('click', exportJson);
        document.getElementById('btn-print-active').addEventListener('click', function() { window.print(); });

        // Create blank / OCR-scanned script for printed paper marking
        document.getElementById('btn-create-script').addEventListener('click', function() {
          var sid = document.getElementById('new-sid').value.trim().toUpperCase();
          var sname = document.getElementById('new-sname').value.trim().toUpperCase() || 'STUDENT';
          var sclass = document.getElementById('new-sclass').value.trim().toUpperCase() || 'DKM';
          var statEl = document.getElementById('new-scan-status');
          if (!sid) { statEl.textContent = '⚠️ Please enter Student ID / Matric No. first.'; statEl.style.color = '#DC2626'; return; }

          var scanFile = document.getElementById('new-scan-file').files && document.getElementById('new-scan-file').files[0];
          function finalizeCreate(ocrText, ocrConf) {
            var existing = submissions.find(function(x) { return x.studentId === sid; });
            if (!existing) {
              existing = {
                id: 'SCAN-' + Date.now(),
                submittedAt: new Date().toISOString(),
                studentId: sid,
                studentName: sname,
                studentClass: sclass,
                ocrAvgConfidence: ocrConf,
                questions: QUESTIONS.map(function(q) {
                  return {
                    qid: q.id, domain: q.domain, bloom: q.bloom, maxMarks: q.marks,
                    prelimMarks: 0, awardedMarks: 0, rawResponses: {},
                    workingText: '', ocrText: ocrText || '', ocrConfidence: ocrConf,
                    errorTags: [], needsReview: true, reviewedBy: '', reviewerNote: ''
                  };
                })
              };
              submissions.push(computeStats(existing));
              saveLocalList();
            }
            renderAllViews();
            document.getElementById('sel-rev-student').value = sid;
            renderMarkingTab(sid);
            statEl.textContent = '✓ Opened marking sheet for ' + sid + (ocrConf !== null ? (' (OCR confidence: ' + ocrConf + '%)') : '');
            statEl.style.color = '#166534';
          }

          if (scanFile && typeof Tesseract !== 'undefined') {
            statEl.textContent = '⏳ Running OCR on uploaded answer script...';
            statEl.style.color = '#1F5FA8';
            Tesseract.recognize(scanFile, 'eng')
              .then(function(res) {
                var c = Math.round((res && res.data && res.data.confidence) || 0);
                var t = ((res && res.data && res.data.text) || '').replace(/\\s+/g, ' ').trim().slice(0, 600);
                finalizeCreate(t, c);
              })
              .catch(function() { finalizeCreate('[OCR unreadable - manual grading required]', 0); });
          } else {
            finalizeCreate('', null);
          }
        });

        // Save reviewed marks & audit trail
        document.getElementById('btn-save-review').addEventListener('click', function() {
          var sid = document.getElementById('sel-rev-student').value;
          var sub = submissions.find(function(x) { return x.studentId === sid; });
          var msgEl = document.getElementById('rev-save-msg');
          if (!sub) return;
          var reviewer = (profile && (profile.name || profile.matric)) ? (profile.name + ' (' + new Date().toLocaleString() + ')') : 'LECTURER';

          document.querySelectorAll('.da-review-row').forEach(function(row) {
            var qid = row.getAttribute('data-qid');
            var qr = (sub.questions || []).find(function(x) { return x.qid === qid; });
            if (!qr) return;
            var mInp = row.querySelector('.rev-marks-inp');
            var fChk = row.querySelector('.rev-flag-chk');
            var nInp = row.querySelector('.rev-note-inp');
            if (mInp) qr.awardedMarks = Math.max(0, Math.min(qr.maxMarks, parseFloat(mInp.value) || 0));
            if (fChk) qr.needsReview = !!fChk.checked;
            if (nInp) qr.reviewerNote = nInp.value.trim();
            var checkedTags = [];
            row.querySelectorAll('.rev-tag-chk:checked').forEach(function(c) { checkedTags.push(c.value); });
            qr.errorTags = checkedTags;
            qr.reviewedBy = reviewer;
          });

          computeStats(sub);
          saveLocalList();
          renderAllViews();
          if (msgEl) { msgEl.textContent = '✓ Saved reviewed marks & audit trail for ' + sub.studentId + ' (' + sub.totalMarks + '/100).'; msgEl.style.color = '#166534'; }

          // Sync review update to Google Sheets if staff token available
          var apiUrl = (window.EETAuth && window.EETAuth.getApiUrl()) || '';
          if (apiUrl && profile && profile.token) {
            fetch(apiUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'text/plain; charset=utf-8' },
              body: JSON.stringify({
                action: 'staff_save_diagnostic_review',
                token: profile.token,
                matric: sub.studentId,
                name: sub.studentName,
                studentClass: sub.studentClass,
                score: sub.totalMarks + '/100 (' + sub.priority + ')',
                payloadJson: JSON.stringify(sub)
              })
            }).catch(function() {});
          }
        });

        loadAllSubmissions();
      });
    })();
  </script>
</body>
</html>`;

fs.writeFileSync(path.join(__dirname, '..', 'diagnostic_analytics.html'), html, 'utf8');
console.log('Generated diagnostic_analytics.html successfully.');
