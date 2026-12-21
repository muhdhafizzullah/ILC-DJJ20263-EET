const fs = require('fs');
const path = require('path');
const { getHead, getHeader, getFooter, getCommonScripts } = require('./build_helpers');
const { DOMAINS, EFFICIENCY_PATTERNS } = require('./build_diagnostic_bank');
const { TOPIC_DIAGNOSTICS } = require('./build_topic_diagnostics_bank');

const extraCss = `
  .td-wrap { max-width: 1080px; width: 100%; margin: 1.5rem auto; padding: 0 1.25rem; flex: 1; }
  .td-card {
    background: #FFFFFF; border: 1px solid #C9D3E0; border-radius: 12px;
    padding: 1.25rem 1.4rem; margin-bottom: 1.25rem; box-shadow: var(--shadow-sm);
  }
  .td-card h2 { color: #0B2A4A; font-size: 1.12rem; margin: 0 0 0.7rem; border-bottom: 2px solid #E0A526; padding-bottom: 0.35rem; }
  .td-gate-banner {
    display: none; background: #FFFBEB; border: 2px solid #F59E0B; border-left: 6px solid #D97706;
    border-radius: 10px; padding: 0.9rem 1.1rem; margin-bottom: 1.1rem; color: #78350F; font-size: 0.9rem; font-weight: 700;
  }
  .td-pathway {
    display: flex; flex-wrap: wrap; align-items: center; gap: 0.45rem;
    background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 10px; padding: 0.75rem 0.95rem; margin-bottom: 1.1rem;
  }
  .td-path-node { background: #EFF6FB; border: 1px solid #BFDBFE; color: #0B2A4A; font-size: 0.78rem; font-weight: 700; padding: 4px 9px; border-radius: 7px; }
  .td-timer-bar {
    position: sticky; top: 68px; z-index: 95; background: #0B2A4A; color: #FFFFFF;
    border-radius: 10px; padding: 0.75rem 1.15rem; margin-bottom: 1rem;
    display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem;
    border-bottom: 3px solid #E0A526; box-shadow: 0 6px 18px rgba(11,42,74,0.22);
  }
  .td-clock { font-size: 1.3rem; font-weight: 800; color: #FFE6A8; font-variant-numeric: tabular-nums; }
  .td-seq-dots { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 1rem; }
  .td-dot { min-width: 34px; height: 30px; border-radius: 6px; border: 1.5px solid #CBD5E1; background: #F1F5F9; color: #475569; font-size: 0.78rem; font-weight: 800; cursor: pointer; }
  .td-dot.active { background: #0B2A4A; color: #FFE6A8; border-color: #0B2A4A; }
  .td-dot.done { background: #DCFCE7; color: #166534; border-color: #86EFAC; }
  .td-dot.unable { background: #FEF3C7; color: #92400E; border-color: #FCD34D; }
  .td-dot:disabled { opacity: 0.45; cursor: not-allowed; }
  .td-q-card {
    background: #FFFFFF; border: 1.5px solid #C9D3E0; border-radius: 12px;
    padding: 1.2rem 1.35rem; margin-bottom: 1.1rem; box-shadow: var(--shadow-sm);
    page-break-inside: avoid; break-inside: avoid;
  }
  .td-q-card.seq-hidden { display: none; }
  .td-q-head { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; border-bottom: 1.5px solid #E2E8F0; padding-bottom: 0.5rem; margin-bottom: 0.75rem; }
  .td-q-id { background: #0B2A4A; color: #FFE6A8; font-weight: 800; font-size: 0.82rem; padding: 3px 10px; border-radius: 999px; }
  .td-tag { font-size: 0.74rem; font-weight: 700; padding: 2px 8px; border-radius: 999px; background: #EFF6FB; color: #1F5FA8; border: 1px solid #BFDBFE; }
  .td-parts-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(215px, 1fr)); gap: 0.65rem; margin: 0.75rem 0; }
  .td-part-box { background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 8px; padding: 0.55rem 0.7rem; }
  .td-part-box label { display: block; font-size: 0.79rem; font-weight: 700; color: #0B2A4A; margin-bottom: 0.28rem; }
  .td-part-row { display: flex; align-items: center; gap: 0.4rem; }
  .td-part-row input { flex: 1; padding: 0.42rem 0.6rem; border: 1.5px solid #94A3B8; border-radius: 6px; font-size: 0.9rem; font-weight: 600; }
  .math-kb-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; margin: 0.4rem 0 0.6rem; padding: 0.42rem 0.58rem; background: #EFF6FB; border: 1px solid #BFDBFE; border-radius: 8px; }
  .math-kb-lbl { font-size: 0.73rem; font-weight: 800; color: #0B2A4A; margin-right: 4px; }
  .math-kb-btn { background: #FFFFFF; color: #0B2A4A; border: 1px solid #93C5FD; border-radius: 6px; padding: 3px 8px; font-size: 0.8rem; font-weight: 700; cursor: pointer; line-height: 1.3; }
  .math-kb-btn:hover { background: #1F5FA8; color: #FFFFFF; border-color: #1F5FA8; }
  .td-unit { font-size: 0.8rem; font-weight: 800; color: #1F5FA8; background: #E0F2FE; padding: 4px 8px; border-radius: 6px; }
  .td-work { width: 100%; min-height: 58px; padding: 0.5rem 0.7rem; border: 1.5px solid #CBD5E1; border-radius: 8px; font-family: inherit; font-size: 0.86rem; margin-top: 0.35rem; }
  .td-actions { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.6rem; margin-top: 0.9rem; padding-top: 0.75rem; border-top: 1.5px solid #E2E8F0; }
  .td-math { font-size: 1.05rem; font-weight: 700; color: #0B2A4A; background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 0.55rem 0.9rem; display: inline-block; margin: 0.35rem 0; }
  .td-staff-key { display: none; background: #F0FDF4; border: 1.5px solid #86EFAC; border-radius: 8px; padding: 0.65rem 0.85rem; margin-top: 0.65rem; font-size: 0.82rem; color: #14532D; }
  .td-result-box { display: none; background: #FFFFFF; border: 2px solid #16A34A; border-radius: 14px; padding: 1.35rem; margin-top: 1.25rem; }
  .print-only-header, .print-only-footer, .print-work-lines { display: none; }

  @page { size: A4 portrait; margin: 13mm 14mm 15mm 14mm; }
  @media print {
    .site-header, .nav-bar, .student-bar-wrapper, .site-footer, #search-modal,
    .no-print, .td-timer-bar, .td-seq-dots, .td-actions, .td-parts-grid, .td-work,
    .td-gate-banner, #td-submit-bar, #td-result-box, .td-staff-key { display: none !important; }
    body { background: #FFFFFF !important; color: #000 !important; font-size: 9.8pt; }
    .td-wrap { max-width: 100% !important; margin: 0 !important; padding: 0 !important; }
    .print-only-header, .print-only-footer { display: block !important; border: 1.8px solid #0B2A4A; padding: 10px 14px; border-radius: 6px; margin-bottom: 10px; page-break-inside: avoid; }
    .td-q-card { display: block !important; border: 1px solid #64748B !important; box-shadow: none !important; padding: 8px 11px !important; margin-bottom: 9px !important; }
    .print-work-lines {
      display: block !important; position: relative; height: 82px; margin-top: 6px; padding: 4px 8px;
      border: 1px solid #94A3B8; border-radius: 4px;
      background-image: repeating-linear-gradient(to bottom, transparent 0, transparent 22px, #CBD5E1 22px, #CBD5E1 23px);
      font-size: 8pt; color: #64748B; -webkit-print-color-adjust: exact; print-color-adjust: exact;
    }
    .print-mark-box { position: absolute; right: 6px; bottom: 4px; background: #FFF; border: 1px solid #64748B; border-radius: 3px; padding: 1px 6px; font-size: 8pt; font-weight: 700; color: #0B2A4A; }
    #td-workspace { display: block !important; }
    #td-briefing { display: none !important; }
  }
`;

function buildTopicDiagnosticPage(td) {
  const t = td.topicNum;
  const qCards = td.questions.map((q, idx) => {
    const domName = DOMAINS[q.domain] ? DOMAINS[q.domain].name : q.domain;
    const layerLbl = q.layer === 1 ? 'Layer 1: Prerequisite' : (q.layer === 2 ? 'Layer 2: Concept' : 'Layer 3: Application');
    const targetMin = (q.expectedTimeSec / 60).toFixed(1).replace(/\.0$/, '');
    const partsHtml = q.parts.map(p => `
      <div class="td-part-box">
        <label for="inp-${q.id}-${p.key}">${p.label}</label>
        <div class="td-part-row">
          <input type="text" autocomplete="off" spellcheck="false" id="inp-${q.id}-${p.key}" data-qid="${q.id}" placeholder="e.g. 3/4, 2.5, 5², 4.5×10^-3">
          ${p.unit ? `<span class="td-unit">${p.unit}</span>` : ''}
        </div>
      </div>`).join('');

    return `
      <article class="td-q-card" id="card-${q.id}" data-idx="${idx}" data-qid="${q.id}">
        <div class="td-q-head">
          <div style="display:flex; align-items:center; gap:0.4rem; flex-wrap:wrap;">
            <span class="td-q-id">Q${q.num} (${q.id})</span>
            <span class="td-tag">Domain ${q.domain}: ${domName}</span>
            <span class="td-tag" style="background:#FEF3C7; color:#92400E; border-color:#FCD34D;">${q.bloom}</span>
            <span class="td-tag no-print" style="background:#F1F5F9; color:#334155; border-color:#CBD5E1;">${layerLbl} &bull; Target ${targetMin} min</span>
          </div>
          <span class="td-tag" style="background:#DCFCE7; color:#166534; border-color:#86EFAC;">${q.marks} Marks</span>
        </div>
        <div>${q.promptHtml}</div>
        ${q.diagramSvg || ''}
        <div class="td-parts-grid">${partsHtml}</div>
        <div class="math-kb-bar no-print" data-qid="${q.id}" role="toolbar" aria-label="Math symbols keypad">
          <span class="math-kb-lbl">⌨️ Math Symbols:</span>
          <button type="button" class="math-kb-btn" data-ins="/" title="Fraction (a/b)">a/b (/)</button>
          <button type="button" class="math-kb-btn" data-ins="÷" title="Division">÷</button>
          <button type="button" class="math-kb-btn" data-ins="×" title="Multiply">×</button>
          <button type="button" class="math-kb-btn" data-ins="²" title="Squared (power of 2)">x²</button>
          <button type="button" class="math-kb-btn" data-ins="³" title="Cubed (power of 3)">x³</button>
          <button type="button" class="math-kb-btn" data-ins="^" title="Power / Exponent">^</button>
          <button type="button" class="math-kb-btn" data-ins="√(" title="Square Root">√( )</button>
          <button type="button" class="math-kb-btn" data-ins="()" data-cur="-1" title="Brackets">( )</button>
          <button type="button" class="math-kb-btn" data-ins="×10^" title="Scientific Notation">×10^</button>
          <button type="button" class="math-kb-btn" data-ins="π" title="Pi">π</button>
          <button type="button" class="math-kb-btn" data-ins="±" title="Plus-Minus">±</button>
          <button type="button" class="math-kb-btn" data-ins="°" title="Degree">°</button>
          <button type="button" class="math-kb-btn" data-ins="Ω" title="Ohm">Ω</button>
          <button type="button" class="math-kb-btn" data-ins="μ" title="Micro">μ</button>
          <button type="button" class="math-kb-btn" data-ins="∠" title="Angle">∠</button>
        </div>
        <div class="no-print">
          <label for="work-${q.id}" style="font-size:0.79rem; font-weight:700; color:#334155;">Working Steps (Required for Method Marks &amp; Error Diagnosis):</label>
          <textarea id="work-${q.id}" class="td-work" data-qid="${q.id}" placeholder="Show formula, unit conversion, substitution, and SI unit..."></textarea>
          <div id="unable-msg-${q.id}" style="display:none; margin-top:0.4rem; font-size:0.8rem; font-weight:700; color:#92400E;">Marked as "Unable to answer" — you can still return and attempt it before submitting.</div>
          <div class="td-staff-key">
            <strong>🛡️ Staff/Admin Key:</strong> ${q.answerSummary}
            ${q.solutionHtml}
          </div>
          <div class="td-actions">
            <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
              <button type="button" class="sim-btn btn-td-prev" data-idx="${idx}" style="background:#E2E8F0; color:#0B2A4A; font-size:0.82rem;"${idx === 0 ? ' disabled' : ''}>&larr; Previous</button>
              <button type="button" class="sim-btn btn-td-unable" data-idx="${idx}" data-qid="${q.id}" style="background:#FFFBEB; color:#92400E; border:1.5px solid #F59E0B; font-size:0.82rem;">⏭️ Unable to Answer</button>
            </div>
            <div style="display:flex; align-items:center; gap:0.65rem;">
              <span id="qtime-${q.id}" style="font-size:0.79rem; font-weight:700; color:#475569;">Time on Q${q.num}: 0s</span>
              <button type="button" class="sim-btn btn-td-next" data-idx="${idx}" data-qid="${q.id}" style="background:#1F5FA8; color:#FFFFFF; font-size:0.83rem; font-weight:800;">${idx + 1 < td.questions.length ? 'Save &amp; Next &rarr;' : 'Finish &amp; Submit &rarr;'}</button>
            </div>
          </div>
        </div>
        <div class="print-work-lines">Working &amp; Final Answer (show formula, unit conversion &amp; SI unit):<span class="print-mark-box">Marks: _____ / ${q.marks}</span></div>
      </article>`;
  }).join('\n');

  const pathwayHtml = td.pathway.map((p, i) =>
    `<span class="td-path-node">${i + 1}. ${p}</span>${i < td.pathway.length - 1 ? '<span style="font-weight:800; color:#E0A526;">&rarr;</span>' : ''}`
  ).join('');

  const html = `${getHead(`Topic ${t}.0 Diagnostic Assessment`, extraCss)}
<body>
  ${getHeader(`topic${t}`)}

  <main id="main-content" class="td-wrap">
    <div class="print-only-header">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #0B2A4A; padding-bottom:6px; margin-bottom:8px;">
        <div>
          <div style="font-size:11pt; font-weight:800; color:#0B2A4A;">POLITEKNIK MERLIMAU MELAKA &bull; JKM &bull; DJJ20263</div>
          <div style="font-size:10.5pt; font-weight:700; color:#1F5FA8;">${td.title.toUpperCase()}</div>
        </div>
        <div style="text-align:right; font-size:9pt;">
          <div><strong>Duration:</strong> ${td.durationMin} Minutes</div>
          <div><strong>Questions:</strong> ${td.questions.length} &bull; <strong>Marks:</strong> ${td.totalMarks}</div>
        </div>
      </div>
      <div style="display:grid; grid-template-columns:2fr 1.2fr 1fr; gap:8px; font-size:9pt;">
        <div><strong>Name:</strong> ______________________________</div>
        <div><strong>Matric No.:</strong> _________________</div>
        <div><strong>Class:</strong> __________</div>
      </div>
    </div>

    <div class="no-print" style="margin-bottom:0.85rem; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
      <a href="topic${t}.html" style="font-size:0.88rem; font-weight:700; color:#1F5FA8; text-decoration:none;">&larr; Back to Topic ${t}.0 Notes</a>
      <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
        <button type="button" id="btn-print-td" class="sim-btn" style="background:#0B2A4A; color:#FFF; font-size:0.82rem;">🖨️ Print Topic ${t} Diagnostic Paper</button>
        <a href="diagnostic.html" class="sim-btn" style="background:#EFF6FB; color:#0B2A4A; border:1px solid #BFDBFE; text-decoration:none; font-size:0.82rem;">🧭 Overall 28-Q Diagnostic</a>
      </div>
    </div>

    <div id="td-gate-banner" class="td-gate-banner no-print"></div>

    <div class="topic-header no-print">
      <span class="topic-badge">🧭 END-OF-TOPIC DIAGNOSTIC &bull; TOPIC ${t}.0${td.nextTopic ? ` &bull; REQUIRED TO UNLOCK TOPIC ${td.nextTopic}.0` : ''}</span>
      <h1 class="topic-title">${td.title}</h1>
      <p class="topic-meta">${td.subtitle} &bull; ${td.questions.length} Questions &bull; ${td.totalMarks} Marks &bull; ${td.durationMin} Minutes.</p>
    </div>

    <div class="td-pathway no-print">
      <strong style="font-size:0.8rem; color:#0B2A4A; margin-right:0.25rem;">🔗 Topic ${t} Prerequisite Pathway:</strong>
      ${pathwayHtml}
    </div>

    <section id="td-briefing" class="td-card no-print">
      <h2>📋 Topic ${t}.0 Diagnostic Gate Instructions</h2>
      <p style="font-size:0.9rem; color:#334155; margin-bottom:0.85rem; line-height:1.55;">
        Complete all <strong>${td.questions.length} sequential questions</strong> (${td.totalMarks} marks, ${td.durationMin} minutes) to diagnose your mathematical &amp; engineering readiness for Topic ${t}.0.
        ${td.nextTopic ? `<strong>Submitting this diagnostic automatically unlocks Topic ${td.nextTopic}.0</strong> (even if you find some questions difficult — click <em>Unable to Answer</em> if stuck so your lecturer can see exactly where to help).` : 'Submitting this final Topic 5.0 diagnostic completes your full DJJ20263 topic diagnostic track.'}
      </p>
      <div id="td-done-pill" style="display:none; margin-bottom:0.85rem; padding:0.65rem 0.9rem; background:#ECFDF5; border:1.5px solid #86EFAC; border-radius:8px; color:#166534; font-weight:700; font-size:0.88rem;"></div>
      <div style="display:flex; gap:0.75rem; flex-wrap:wrap; align-items:center;">
        <button type="button" id="btn-start-td" class="sim-btn" style="background:#1F5FA8; color:#FFFFFF; font-size:0.96rem; padding:0.7rem 1.35rem; font-weight:800;">▶️ Start Topic ${t}.0 Diagnostic (${td.durationMin} min)</button>
        ${td.nextTopic ? `<a id="btn-skip-unlocked" href="${td.nextUrl}" class="sim-btn" style="display:none; background:#16A34A; color:#FFFFFF; text-decoration:none; font-weight:800;">🔓 Continue to Topic ${td.nextTopic}.0 &rarr;</a>` : ''}
      </div>
    </section>

    <section id="td-workspace" style="display:none;">
      <div class="td-timer-bar no-print">
        <div>
          <div style="font-size:0.74rem; color:#CBDDF2; font-weight:700;">TOPIC ${t}.0 DIAGNOSTIC &bull; SEQUENTIAL TIMED MODE</div>
          <div id="td-prog-txt" style="font-size:0.9rem; font-weight:700;">Question 1 / ${td.questions.length}</div>
        </div>
        <div id="td-clock" class="td-clock">${td.durationMin}:00</div>
      </div>

      <div id="td-dots" class="td-seq-dots no-print"></div>

      ${qCards}

      <div id="td-submit-bar" class="td-card no-print" style="border:2px solid #0B2A4A; background:#EFF6FB;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.85rem;">
          <div>
            <strong style="color:#0B2A4A; font-size:1rem;">Submit Topic ${t}.0 Diagnostic${td.nextTopic ? ` &amp; Unlock Topic ${td.nextTopic}.0` : ''}</strong>
            <div style="font-size:0.84rem; color:#334155;">Your responses, working steps, and per-question timing will be logged for lecturer diagnostic review.</div>
          </div>
          <button type="button" id="btn-submit-td" class="sim-btn" style="background:#16A34A; color:#FFFFFF; font-size:0.98rem; padding:0.72rem 1.4rem; font-weight:800;">📤 Submit &amp; Complete Topic ${t} Diagnostic</button>
        </div>
        <div id="td-submit-msg" style="margin-top:0.55rem; font-size:0.86rem; font-weight:700;"></div>
      </div>

      <section id="td-result-box" class="td-result-box no-print"></section>

      <div class="print-only-footer">
        <div style="text-align:center; font-weight:800; color:#0B2A4A; font-size:9pt;">&mdash; END OF TOPIC ${t}.0 DIAGNOSTIC PAPER &mdash; &nbsp;&nbsp; Total Marks: ______ / ${td.totalMarks}</div>
      </div>
    </section>
  </main>

  ${getFooter()}
  ${getCommonScripts()}
  <script>
    (function() {
      var TOPIC_NUM = ${t};
      var NEXT_TOPIC = ${td.nextTopic ? td.nextTopic : 'null'};
      var NEXT_URL = ${JSON.stringify(td.nextUrl)};
      var DURATION_SEC = ${td.durationMin * 60};
      var TOTAL_MARKS = ${td.totalMarks};
      var QUESTIONS = ${JSON.stringify(td.questions.map(q => ({
        id: q.id, num: q.num, layer: q.layer, domain: q.domain, bloom: q.bloom,
        marks: q.marks, expectedTimeSec: q.expectedTimeSec, parts: q.parts, likelyErrorTags: q.likelyErrorTags
      })))};

      var profile = (window.EETAuth && window.EETAuth.getSession()) || null;
      var isStaff = !!(window.EETAuth && window.EETAuth.isStaffOrAdmin(profile));
      var curIdx = 0;
      var maxIdx = 0;
      var qTime = {};
      var unableMap = {};
      var timerId = null;
      var remSec = DURATION_SEC;
      QUESTIONS.forEach(function(q) { qTime[q.id] = 0; unableMap[q.id] = false; });

      function parseNum(raw) {
        if (raw == null) return NaN;
        var s = String(raw).trim();
        if (!s) return NaN;
        var supMap = { '⁰':'0', '¹':'1', '²':'2', '³':'3', '⁴':'4', '⁵':'5', '⁶':'6', '⁷':'7', '⁸':'8', '⁹':'9', '⁻':'-', '⁺':'+' };
        s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g, function(m) {
          var out = '';
          for (var i = 0; i < m.length; i++) out += supMap[m[i]] || '';
          return '^(' + out + ')';
        });
        s = s.replace(/,/g, '').replace(/\\s+/g, '');
        s = s.replace(/÷/g, '/').replace(/[×·]/g, '*').replace(/[−–]/g, '-');
        s = s.replace(/[xX*]10\\^[(]?(-?\\d+)[)]?/g, 'e$1');
        s = s.replace(/√[(]/g, 'Math.sqrt(').replace(/√(\\d+(?:\\.\\d+)?)/g, 'Math.sqrt($1)');
        s = s.replace(/sqrt[(]/gi, 'Math.sqrt(');
        s = s.replace(/(\\d)(π)/g, '$1*Math.PI').replace(/π/g, 'Math.PI');
        s = s.replace(/(\\d+(?:\\.\\d+)?|[(][^()]+[)])\\^([(]?-?\\d+(?:\\.\\d+)?[)]?)/g, 'Math.pow($1,$2)');
        s = s.replace(/\\^/g, '**');
        s = s.replace(/(?:Ω|ohm|°|%|Hz|kHz|MHz|mV|kV|mA|kA|mW|kW|MW|mH|uH|μH|mF|uF|μF|nF|pF|kΩ|MΩ|V|A|W|J|s)$/i, '');
        var checkSafe = s.replace(/Math\\.sqrt|Math\\.PI|Math\\.pow/g, '');
        if (!checkSafe || !/^[0-9+\\-*/().,eE]+$/.test(checkSafe)) {
          var fv = parseFloat(s);
          return isNaN(fv) ? NaN : fv;
        }
        try {
          var res = Function('"use strict"; return (' + s + ');')();
          return (typeof res === 'number' && isFinite(res)) ? res : NaN;
        } catch (e) {
          var fv2 = parseFloat(s);
          return isNaN(fv2) ? NaN : fv2;
        }
      }

      function hasResp(q) {
        var any = q.parts.some(function(p) {
          var el = document.getElementById('inp-' + q.id + '-' + p.key);
          return el && el.value.trim() !== '';
        });
        var w = document.getElementById('work-' + q.id);
        return any || !!(w && w.value.trim() !== '');
      }

      function renderDots() {
        var wrap = document.getElementById('td-dots');
        if (!wrap) return;
        wrap.innerHTML = QUESTIONS.map(function(q, i) {
          var cls = 'td-dot';
          if (i === curIdx) cls += ' active';
          else if (unableMap[q.id]) cls += ' unable';
          else if (hasResp(q)) cls += ' done';
          return '<button type="button" class="' + cls + '" data-i="' + i + '"' + (i > maxIdx ? ' disabled' : '') + '>Q' + q.num + '</button>';
        }).join('');
        wrap.querySelectorAll('.td-dot').forEach(function(b) {
          b.addEventListener('click', function() {
            var idx = parseInt(b.getAttribute('data-i'), 10);
            if (!isNaN(idx) && idx <= maxIdx) showQ(idx);
          });
        });
      }

      function showQ(idx) {
        curIdx = Math.max(0, Math.min(QUESTIONS.length - 1, idx));
        if (curIdx > maxIdx) maxIdx = curIdx;
        document.querySelectorAll('.td-q-card').forEach(function(c) {
          c.classList.toggle('seq-hidden', parseInt(c.getAttribute('data-idx'), 10) !== curIdx);
        });
        var doneCount = QUESTIONS.filter(function(q) { return hasResp(q) || unableMap[q.id]; }).length;
        var pt = document.getElementById('td-prog-txt');
        if (pt) pt.textContent = 'Question ' + (curIdx + 1) + ' / ' + QUESTIONS.length + ' • Completed: ' + doneCount + ' / ' + QUESTIONS.length;
        renderDots();
      }

      function startClock() {
        if (timerId) clearInterval(timerId);
        timerId = setInterval(function() {
          if (document.visibilityState !== 'visible') return;
          remSec = Math.max(0, remSec - 1);
          var m = Math.floor(remSec / 60), s = remSec % 60;
          var clk = document.getElementById('td-clock');
          if (clk) clk.textContent = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
          var q = QUESTIONS[curIdx];
          if (q) {
            qTime[q.id] = (qTime[q.id] || 0) + 1;
            var qt = document.getElementById('qtime-' + q.id);
            if (qt) qt.textContent = 'Time on Q' + q.num + ': ' + qTime[q.id] + 's';
          }
          if (remSec === 0) clearInterval(timerId);
        }, 1000);
      }

      function evaluateAndSubmit() {
        var totalGot = 0;
        var weakSkills = [];
        var unableCount = 0;
        var totalTimeSec = 0;

        QUESTIONS.forEach(function(q) {
          var matched = 0;
          q.parts.forEach(function(p) {
            var el = document.getElementById('inp-' + q.id + '-' + p.key);
            var v = parseNum(el ? el.value : '');
            if (!isNaN(v)) {
              var tol = Math.max(Math.abs(p.expectedNum) * ((p.tolPct || 1) / 100), 1e-6);
              if (Math.abs(v - p.expectedNum) <= tol) matched++;
            }
          });
          var got = q.parts.length ? Math.round((matched / q.parts.length) * q.marks * 2) / 2 : 0;
          totalGot += got;
          totalTimeSec += (qTime[q.id] || 0);
          if (unableMap[q.id]) unableCount++;
          if (got < q.marks * 0.6) weakSkills.push(q.id + ' (Domain ' + q.domain + ')');
        });

        var pct = Math.round((totalGot / TOTAL_MARKS) * 100);

        // Unlock next topic for this student immediately on submission!
        if (window.EETAuth && window.EETAuth.markTopicDiagnosticDone) {
          window.EETAuth.markTopicDiagnosticDone(TOPIC_NUM, {
            score: totalGot,
            maxMarks: TOTAL_MARKS,
            pct: pct,
            unableCount: unableCount,
            totalTimeSec: totalTimeSec,
            completedAt: new Date().toISOString()
          });
        }

        // Sync summary to Google Sheets
        var msg = document.getElementById('td-submit-msg');
        if (window.EETTracker && profile && profile.matric) {
          var scoreStr = totalGot + '/' + TOTAL_MARKS + ' (' + pct + '%) | Unable: ' + unableCount + ' | Time: ' + Math.floor(totalTimeSec / 60) + 'm ' + (totalTimeSec % 60) + 's';
          window.EETTracker.sendProgressToCloud(TOPIC_NUM, scoreStr, {
            activity: 'Topic Diagnostic',
            progress: '100% (Topic ' + TOPIC_NUM + ' Diagnostic)',
            detail: 'Diagnostic Gate Completed | Weak: ' + (weakSkills.slice(0, 3).join(', ') || 'None')
          }).then(function(res) {
            if (msg) {
              msg.textContent = (res && !res.local) ? '✓ Recorded to Google Sheets!' : '✓ Recorded locally on this device.';
              msg.style.color = '#166534';
            }
          }).catch(function() {});
        }

        var box = document.getElementById('td-result-box');
        if (box) {
          box.innerHTML = '<h2 style="color:#166534; margin:0 0 0.5rem;">✅ Topic ' + TOPIC_NUM + '.0 Diagnostic Completed!</h2>'
            + '<p style="font-size:0.9rem; color:#1E293B; margin-bottom:0.75rem;"><strong>Preliminary Score:</strong> ' + totalGot + ' / ' + TOTAL_MARKS + ' (' + pct + '%) &bull; <strong>Time Taken:</strong> ' + Math.floor(totalTimeSec / 60) + 'm ' + (totalTimeSec % 60) + 's &bull; <strong>Diagnostic Only</strong> (not an official course grade).</p>'
            + (weakSkills.length
                ? ('<p style="font-size:0.86rem; color:#92400E; background:#FFFBEB; padding:0.65rem 0.85rem; border-radius:8px; border-left:4px solid #D97706;"><strong>🎯 Areas to Review with Your Lecturer:</strong> ' + weakSkills.join(', ') + '.</p>')
                : '<p style="font-size:0.86rem; color:#166534; background:#ECFDF5; padding:0.65rem 0.85rem; border-radius:8px;"><strong>🌟 Solid Readiness:</strong> You demonstrated strong mathematical &amp; engineering readiness for Topic ' + TOPIC_NUM + '.0!</p>')
            + '<div style="margin-top:1rem; display:flex; gap:0.7rem; flex-wrap:wrap;">'
            + (NEXT_TOPIC
                ? ('<a href="' + NEXT_URL + '" class="sim-btn" style="background:#16A34A; color:#FFFFFF; text-decoration:none; font-size:0.98rem; padding:0.7rem 1.35rem; font-weight:800;">🔓 Topic ' + NEXT_TOPIC + '.0 Unlocked — Continue to Topic ' + NEXT_TOPIC + '.0 &rarr;</a>')
                : '<a href="index.html" class="sim-btn" style="background:#0B2A4A; color:#FFFFFF; text-decoration:none; font-weight:800;">🏠 Return to Course Overview</a>')
            + '</div>';
          box.style.display = 'block';
          box.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }

      document.addEventListener('DOMContentLoaded', function() {
        if (window.EETTracker) window.EETTracker.init();

        // Show redirect explanation if student was gated from Next Topic
        try {
          var lockedTarget = new URLSearchParams(window.location.search).get('locked_target');
          if (lockedTarget) {
            var gb = document.getElementById('td-gate-banner');
            if (gb) {
              gb.style.display = 'block';
              gb.textContent = '🔒 Topic Progression Gate: Please complete this Topic ' + TOPIC_NUM + '.0 Diagnostic Assessment first to unlock Topic ' + (TOPIC_NUM + 1) + '.0.';
            }
          }
        } catch (e) {}

        // Show staff answer keys only for admin/staff
        if (isStaff) {
          document.querySelectorAll('.td-staff-key').forEach(function(el) { el.style.display = 'block'; });
        }

        // Check if already completed by this student
        if (window.EETAuth && window.EETAuth.isTopicDiagnosticDone && window.EETAuth.isTopicDiagnosticDone(TOPIC_NUM)) {
          var dp = document.getElementById('td-done-pill');
          if (dp) {
            dp.style.display = 'block';
            dp.textContent = '✓ You have already completed Topic ' + TOPIC_NUM + '.0 Diagnostic.' + (NEXT_TOPIC ? (' Topic ' + NEXT_TOPIC + '.0 is unlocked!') : '');
          }
          var skipBtn = document.getElementById('btn-skip-unlocked');
          if (skipBtn) skipBtn.style.display = 'inline-flex';
        }

        document.getElementById('btn-print-td').addEventListener('click', function() { window.print(); });
        document.getElementById('btn-start-td').addEventListener('click', function() {
          document.getElementById('td-briefing').style.display = 'none';
          document.getElementById('td-workspace').style.display = 'block';
          showQ(0);
          startClock();
        });

        document.querySelectorAll('.btn-td-prev').forEach(function(b) {
          b.addEventListener('click', function() {
            var idx = parseInt(b.getAttribute('data-idx'), 10);
            if (idx > 0) showQ(idx - 1);
          });
        });

        document.querySelectorAll('.btn-td-unable').forEach(function(b) {
          b.addEventListener('click', function() {
            var idx = parseInt(b.getAttribute('data-idx'), 10);
            var qid = b.getAttribute('data-qid');
            unableMap[qid] = true;
            var um = document.getElementById('unable-msg-' + qid);
            if (um) um.style.display = 'block';
            if (idx + 1 < QUESTIONS.length) showQ(idx + 1);
            else { renderDots(); document.getElementById('td-submit-bar').scrollIntoView({ behavior: 'smooth' }); }
          });
        });

        document.querySelectorAll('.btn-td-next').forEach(function(b) {
          b.addEventListener('click', function() {
            var idx = parseInt(b.getAttribute('data-idx'), 10);
            var qid = b.getAttribute('data-qid');
            var q = QUESTIONS[idx];
            if (!hasResp(q) && !unableMap[qid]) {
              alert('Please enter an answer / working step, or click "Unable to Answer" before proceeding.');
              return;
            }
            if (hasResp(q)) {
              unableMap[qid] = false;
              var um = document.getElementById('unable-msg-' + qid);
              if (um) um.style.display = 'none';
            }
            if (idx + 1 < QUESTIONS.length) showQ(idx + 1);
            else { renderDots(); document.getElementById('td-submit-bar').scrollIntoView({ behavior: 'smooth' }); }
          });
        });

        var lastFocusedTd = {};
        document.querySelectorAll('.td-part-row input, .td-work').forEach(function(el) {
          el.addEventListener('focus', function() {
            var qid = el.getAttribute('data-qid');
            if (qid) lastFocusedTd[qid] = el;
          });
        });
        document.querySelectorAll('.math-kb-bar .math-kb-btn').forEach(function(btn) {
          btn.addEventListener('mousedown', function(ev) { ev.preventDefault(); });
          btn.addEventListener('click', function() {
            var bar = btn.closest('.math-kb-bar');
            var qid = bar ? bar.getAttribute('data-qid') : '';
            var target = (qid && lastFocusedTd[qid]) || (bar && bar.closest('.td-q-card') && bar.closest('.td-q-card').querySelector('.td-part-row input, .td-work'));
            if (!target) return;
            target.focus();
            var ins = btn.getAttribute('data-ins') || '';
            var curOff = parseInt(btn.getAttribute('data-cur') || '0', 10);
            var start = target.selectionStart != null ? target.selectionStart : target.value.length;
            var end = target.selectionEnd != null ? target.selectionEnd : target.value.length;
            target.value = target.value.slice(0, start) + ins + target.value.slice(end);
            var pos = start + ins.length + curOff;
            if (target.setSelectionRange) target.setSelectionRange(pos, pos);
            target.dispatchEvent(new Event('input', { bubbles: true }));
          });
        });

        document.getElementById('btn-submit-td').addEventListener('click', function() {
          var incomplete = QUESTIONS.filter(function(q) { return !hasResp(q) && !unableMap[q.id]; }).length;
          if (incomplete > 0 && !confirm('You still have ' + incomplete + ' unvisited question(s). Submit Topic ' + TOPIC_NUM + '.0 Diagnostic now?')) return;
          if (timerId) clearInterval(timerId);
          evaluateAndSubmit();
        });
      });
    })();
  </script>
</body>
</html>`;

  const outFile = `topic${t}_diagnostic.html`;
  fs.writeFileSync(path.join(__dirname, '..', outFile), html, 'utf8');
  console.log(`Generated ${outFile} (${td.questions.length} Qs, ${td.totalMarks} marks, ${td.durationMin} min) successfully.`);
}

Object.values(TOPIC_DIAGNOSTICS).forEach(buildTopicDiagnosticPage);
