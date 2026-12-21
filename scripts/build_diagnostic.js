const fs = require('fs');
const path = require('path');
const { getHead, getHeader, getFooter, getCommonScripts } = require('./build_helpers');
const { DOMAINS, ERROR_TAGS, DIAGNOSTIC_QUESTIONS, INTERVENTIONS } = require('./build_diagnostic_bank');

// Strip answer keys from the student-facing embedded metadata? We keep expectedNum + tolerance
// for preliminary client-side diagnostic tagging (matching tutorial1_1.html pattern), while
// keeping full worked solutions & marking rubrics exclusively in diagnostic_analytics.html (staff/admin gated).
const STUDENT_QUESTIONS = DIAGNOSTIC_QUESTIONS.map(q => ({
  id: q.id,
  num: q.num,
  section: q.section,
  domain: q.domain,
  bloom: q.bloom,
  marks: q.marks,
  layer: q.layer || 1,
  topicTag: q.topicTag || '',
  expectedTimeSec: q.expectedTimeSec || 90,
  stepsCount: q.stepsCount || 2,
  prereqIds: q.prereqIds || [],
  skill: q.skill,
  subject: q.subject,
  promptHtml: q.promptHtml,
  diagramSvg: q.diagramSvg || '',
  parts: q.parts,
  likelyErrorTags: q.likelyErrorTags
}));

const extraCss = `
  .diag-wrap { max-width: 1120px; width: 100%; margin: 1.5rem auto; padding: 0 1.25rem; flex: 1; }
  .diag-card {
    background: #FFFFFF; border: 1px solid #C9D3E0; border-radius: 12px;
    padding: 1.3rem 1.45rem; margin-bottom: 1.35rem; box-shadow: var(--shadow-sm);
  }
  .diag-card h2 {
    color: #0B2A4A; font-size: 1.15rem; margin: 0 0 0.75rem;
    border-bottom: 2px solid #E0A526; padding-bottom: 0.35rem;
  }
  .diag-staff-bar {
    background: linear-gradient(135deg, #0B2A4A, #163C6B); color: #FFFFFF;
    border-radius: 12px; padding: 1.1rem 1.35rem; margin-bottom: 1.35rem;
    border-left: 5px solid #E0A526; display: none;
  }
  .diag-staff-row { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem; }
  .diag-lock-box {
    background: #FFFBEB; border: 2px dashed #D97706; border-radius: 14px;
    padding: 2.2rem 1.5rem; text-align: center; margin: 1.5rem 0;
  }
  .diag-timer-bar {
    position: sticky; top: 68px; z-index: 95;
    background: #0B2A4A; color: #FFFFFF; border-radius: 10px;
    padding: 0.75rem 1.15rem; margin-bottom: 1.25rem;
    display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem;
    box-shadow: 0 6px 18px rgba(11,42,74,0.22); border-bottom: 3px solid #E0A526;
  }
  .diag-timer-clock { font-size: 1.35rem; font-weight: 800; color: #FFE6A8; font-variant-numeric: tabular-nums; }
  .diag-timer-clock.urgent { color: #FCA5A5; }
  .diag-sec-banner {
    background: linear-gradient(135deg, #0B2A4A 0%, #1F5FA8 100%);
    color: #FFFFFF; border-radius: 10px; padding: 0.95rem 1.25rem;
    margin: 1.5rem 0 1rem; border-left: 5px solid #E0A526;
  }
  .diag-sec-banner h2 { color: #FFFFFF; margin: 0 0 0.2rem; font-size: 1.18rem; border: none; padding: 0; }
  .diag-sec-banner p { margin: 0; font-size: 0.86rem; color: #DCE9F7; }
  .diag-q-card {
    background: #FFFFFF; border: 1.5px solid #C9D3E0; border-radius: 12px;
    padding: 1.2rem 1.35rem; margin-bottom: 1.15rem; box-shadow: var(--shadow-sm);
    page-break-inside: avoid;
  }
  .diag-q-head {
    display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;
    border-bottom: 1.5px solid #E2E8F0; padding-bottom: 0.5rem; margin-bottom: 0.8rem;
  }
  .diag-q-id { background: #0B2A4A; color: #FFE6A8; font-weight: 800; font-size: 0.82rem; padding: 3px 10px; border-radius: 999px; }
  .diag-tag { font-size: 0.75rem; font-weight: 700; padding: 2px 8px; border-radius: 999px; background: #EFF6FB; color: #1F5FA8; border: 1px solid #BFDBFE; }
  .diag-tag-bloom { background: #FEF3C7; color: #92400E; border-color: #FCD34D; }
  .diag-tag-marks { background: #DCFCE7; color: #166534; border-color: #86EFAC; }
  .diag-math { font-size: 1.08rem; font-weight: 700; color: #0B2A4A; background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 0.65rem 1rem; display: inline-block; margin: 0.4rem 0; }
  .diag-parts-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 0.7rem; margin: 0.8rem 0; }
  .diag-part-box { background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 8px; padding: 0.6rem 0.75rem; }
  .diag-part-box label { display: block; font-size: 0.8rem; font-weight: 700; color: #0B2A4A; margin-bottom: 0.3rem; }
  .diag-part-row { display: flex; align-items: center; gap: 0.45rem; }
  .diag-part-row input { flex: 1; padding: 0.45rem 0.6rem; border: 1.5px solid #94A3B8; border-radius: 6px; font-size: 0.92rem; font-weight: 600; }
  .math-kb-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; margin: 0.45rem 0 0.65rem; padding: 0.45rem 0.6rem; background: #EFF6FB; border: 1px solid #BFDBFE; border-radius: 8px; }
  .math-kb-lbl { font-size: 0.74rem; font-weight: 800; color: #0B2A4A; margin-right: 4px; }
  .math-kb-btn { background: #FFFFFF; color: #0B2A4A; border: 1px solid #93C5FD; border-radius: 6px; padding: 3px 9px; font-size: 0.82rem; font-weight: 700; cursor: pointer; line-height: 1.3; transition: background 0.12s, border-color 0.12s; }
  .math-kb-btn:hover { background: #1F5FA8; color: #FFFFFF; border-color: #1F5FA8; }
  .diag-unit-pill { font-size: 0.82rem; font-weight: 800; color: #1F5FA8; background: #E0F2FE; padding: 4px 8px; border-radius: 6px; white-space: nowrap; }
  .diag-work-area { width: 100%; min-height: 62px; padding: 0.55rem 0.75rem; border: 1.5px solid #CBD5E1; border-radius: 8px; font-family: inherit; font-size: 0.88rem; margin-top: 0.4rem; }
  .diag-ocr-row { display: flex; flex-wrap: wrap; align-items: center; gap: 0.6rem; margin-top: 0.55rem; padding: 0.55rem 0.75rem; background: #F8FAFC; border: 1px dashed #94A3B8; border-radius: 8px; font-size: 0.8rem; }
  .diag-rules-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 0.75rem; margin: 0.85rem 0 1rem; }
  .diag-rule-pill { background: #F8FAFC; border: 1px solid #D8E2EE; border-left: 4px solid #1F5FA8; border-radius: 8px; padding: 0.65rem 0.85rem; font-size: 0.84rem; color: #1E293B; }
  .diag-result-box { background: #FFFFFF; border: 2px solid #1F5FA8; border-radius: 14px; padding: 1.4rem; margin-top: 1.5rem; display: none; }
  .diag-dom-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 0.8rem; margin: 1rem 0; }
  .diag-dom-card { background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 10px; padding: 0.8rem 0.95rem; }
  .diag-seq-bar {
    background: #FFFFFF; border: 1px solid #C9D3E0; border-radius: 10px;
    padding: 0.75rem 1rem; margin-bottom: 1rem; box-shadow: var(--shadow-sm);
  }
  .diag-seq-dots { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 0.55rem; }
  .diag-seq-dot {
    min-width: 32px; height: 28px; border-radius: 6px; border: 1.5px solid #CBD5E1;
    background: #F1F5F9; color: #475569; font-size: 0.75rem; font-weight: 800; cursor: pointer;
  }
  .diag-seq-dot.active { background: #0B2A4A; color: #FFE6A8; border-color: #0B2A4A; }
  .diag-seq-dot.done { background: #DCFCE7; color: #166534; border-color: #86EFAC; }
  .diag-seq-dot.unable { background: #FEF3C7; color: #92400E; border-color: #FCD34D; }
  .diag-seq-dot:disabled { opacity: 0.45; cursor: not-allowed; }
  .diag-q-card.seq-hidden, .diag-sec-banner.seq-hidden { display: none; }
  .diag-q-actions {
    display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.65rem;
    margin-top: 0.95rem; padding-top: 0.8rem; border-top: 1.5px solid #E2E8F0;
  }
  .diag-unable-badge {
    display: none; margin-top: 0.5rem; padding: 0.45rem 0.75rem; border-radius: 7px;
    background: #FFFBEB; border: 1px solid #FCD34D; color: #92400E; font-size: 0.82rem; font-weight: 700;
  }
  .print-only-header { display: none; }
  .print-only-footer { display: none; }
  .print-work-lines { display: none; }

  @page { size: A4 portrait; margin: 13mm 14mm 15mm 14mm; }

  @media print {
    .site-header, .nav-bar, .student-bar-wrapper, .site-footer, #search-modal,
    .diag-staff-bar, .diag-timer-bar, .diag-ocr-row, .no-print, #diag-submit-bar,
    #diag-result-box { display: none !important; }
    body { background: #FFFFFF !important; color: #000000 !important; font-size: 9.8pt; line-height: 1.42; }
    .diag-wrap { max-width: 100% !important; margin: 0 !important; padding: 0 !important; }
    .print-only-header {
      display: block !important; border: 2px solid #0B2A4A; padding: 10px 14px;
      margin-bottom: 12px; border-radius: 6px; page-break-inside: avoid; break-inside: avoid;
    }
    .print-only-footer {
      display: block !important; margin-top: 14px; padding: 10px 14px;
      border: 1.5px solid #0B2A4A; border-radius: 6px; page-break-inside: avoid; break-inside: avoid;
    }
    .diag-sec-banner {
      background: #EEF2F6 !important; color: #0B2A4A !important;
      border: 1.5px solid #0B2A4A !important; border-left: 5px solid #0B2A4A !important;
      padding: 7px 11px !important; margin: 8px 0 10px !important;
      page-break-after: avoid !important; break-after: avoid !important;
      -webkit-print-color-adjust: exact; print-color-adjust: exact;
    }
    .diag-sec-banner.diag-sec-b {
      page-break-before: always !important; break-before: page !important;
      margin-top: 0 !important;
    }
    .diag-sec-banner h2 { color: #0B2A4A !important; font-size: 11pt !important; margin: 0 0 2px !important; }
    .diag-sec-banner p { color: #334155 !important; font-size: 8.6pt !important; }
    .diag-q-card {
      border: 1px solid #64748B !important; border-radius: 6px !important;
      box-shadow: none !important; padding: 8px 11px !important; margin-bottom: 9px !important;
      page-break-inside: avoid !important; break-inside: avoid !important;
    }
    .diag-q-head { padding-bottom: 4px !important; margin-bottom: 6px !important; border-bottom: 1px solid #CBD5E1 !important; }
    .diag-q-id { background: #0B2A4A !important; color: #FFFFFF !important; font-size: 8.5pt !important; padding: 2px 8px !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .diag-tag { font-size: 7.5pt !important; padding: 1px 6px !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .diag-math { padding: 4px 8px !important; font-size: 9.8pt !important; margin: 3px 0 !important; }
    .diagram-frame { margin: 4px 0 6px !important; padding: 4px !important; border: 1px solid #CBD5E1 !important; text-align: center; }
    .diagram-frame svg { max-height: 165px !important; width: auto !important; max-width: 100% !important; }
    .print-work-lines {
      display: block !important; position: relative;
      height: 76px; margin-top: 6px; padding: 4px 8px;
      border: 1px solid #94A3B8; border-radius: 4px;
      background-image: repeating-linear-gradient(to bottom, transparent 0, transparent 22px, #CBD5E1 22px, #CBD5E1 23px);
      font-size: 8pt; color: #64748B;
      -webkit-print-color-adjust: exact; print-color-adjust: exact;
    }
    .print-work-lines.tall { height: 102px; }
    .print-mark-box {
      position: absolute; right: 6px; bottom: 4px;
      background: #FFFFFF; border: 1px solid #64748B; border-radius: 3px;
      padding: 1px 6px; font-size: 8pt; font-weight: 700; color: #0B2A4A;
    }
    .diag-parts-grid, .diag-work-area, .diag-seq-bar, .diag-q-actions, .diag-unable-badge { display: none !important; }
    .diag-q-card, .diag-sec-banner { display: block !important; }
    #diag-test-workspace { display: block !important; }
    #student-locked-view, #diag-briefing { display: none !important; }
  }
`;

function renderQuestionCards() {
  const secA = STUDENT_QUESTIONS.filter(q => q.section === 'A');
  const secB = STUDENT_QUESTIONS.filter(q => q.section === 'B');

  const renderOne = q => {
    const domName = DOMAINS[q.domain] ? DOMAINS[q.domain].name : q.domain;
    const partsHtml = q.parts.map(p => `
      <div class="diag-part-box">
        <label for="inp-${q.id}-${p.key}">${p.label}</label>
        <div class="diag-part-row">
          <input type="text" autocomplete="off" spellcheck="false" id="inp-${q.id}-${p.key}" data-qid="${q.id}" data-part="${p.key}" placeholder="e.g. 3/4, 2.5, 5², 4.5×10^-3">
          ${p.unit ? `<span class="diag-unit-pill">${p.unit}</span>` : ''}
        </div>
      </div>`).join('');

    const layerLbl = q.layer === 1 ? 'Layer 1: Prerequisite' : (q.layer === 2 ? 'Layer 2: Concept' : 'Layer 3: Application');
    const targetMin = (q.expectedTimeSec / 60).toFixed(1).replace(/\.0$/, '');
    return `
      <article class="diag-q-card" id="card-${q.id}" data-qid="${q.id}" data-idx="${q.num - 1}" data-domain="${q.domain}" data-bloom="${q.bloom}" data-marks="${q.marks}">
        <div class="diag-q-head">
          <div style="display:flex; align-items:center; gap:0.45rem; flex-wrap:wrap;">
            <span class="diag-q-id">Question ${q.num} (${q.id})</span>
            <span class="diag-tag">Domain ${q.domain}: ${domName}</span>
            <span class="diag-tag diag-tag-bloom">${q.bloom}</span>
            <span class="diag-tag no-print" style="background:#F1F5F9; color:#334155; border-color:#CBD5E1;">${layerLbl} &bull; Target ${targetMin} min</span>
          </div>
          <span class="diag-tag diag-tag-marks">${q.marks} Marks</span>
        </div>
        <div class="diag-q-prompt">${q.promptHtml}</div>
        ${q.diagramSvg}
        <div class="diag-parts-grid">${partsHtml}</div>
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
          <label for="work-${q.id}" style="font-size:0.8rem; font-weight:700; color:#334155;">Step-by-Step Working (Required for Method Marks &amp; Error Diagnosis):</label>
          <textarea id="work-${q.id}" class="diag-work-area" data-qid="${q.id}" placeholder="Show your formula, unit conversion, substitution, and final unit..."></textarea>
          <div class="diag-ocr-row">
            <strong>📷 Optional Handwritten Working Scan:</strong>
            <input type="file" accept="image/*" id="scan-${q.id}" data-qid="${q.id}" class="diag-scan-input" style="font-size:0.78rem;">
            <span id="ocr-stat-${q.id}" style="color:#475569; font-weight:600;">No photo attached</span>
            <div id="scan-prev-${q.id}" style="width:100%; margin-top:4px; display:none;"></div>
          </div>
          <div class="diag-unable-badge" id="unable-badge-${q.id}">Marked as "Unable to answer" — you may still return and attempt it before final submission.</div>
          <div class="diag-q-actions">
            <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
              <button type="button" class="sim-btn btn-q-prev" data-idx="${q.num - 1}" style="background:#E2E8F0; color:#0B2A4A; font-size:0.82rem;"${q.num === 1 ? ' disabled' : ''}>&larr; Previous</button>
              <button type="button" class="sim-btn btn-q-unable" data-qid="${q.id}" data-idx="${q.num - 1}" style="background:#FFFBEB; color:#92400E; border:1.5px solid #F59E0B; font-size:0.82rem;">⏭️ Unable to Answer</button>
            </div>
            <div style="display:flex; align-items:center; gap:0.65rem;">
              <span class="q-live-time" id="qtime-${q.id}" style="font-size:0.8rem; font-weight:700; color:#475569;">Time on Q${q.num}: 0s</span>
              <button type="button" class="sim-btn btn-q-next" data-qid="${q.id}" data-idx="${q.num - 1}" style="background:#1F5FA8; color:#FFFFFF; font-size:0.84rem; font-weight:800;">${q.num < 28 ? 'Save &amp; Next Question &rarr;' : 'Finish &amp; Review Submission &rarr;'}</button>
            </div>
          </div>
        </div>
        <div class="print-work-lines${q.section === 'B' || q.marks >= 4 ? ' tall' : ''}">Working &amp; Final Answer (show formula, unit conversion, and SI unit):<span class="print-mark-box">Marks: _____ / ${q.marks}</span></div>
      </article>`;
  };

  return `
    <div class="diag-sec-banner diag-sec-a">
      <h2>SECTION A: MATHEMATICAL FOUNDATION (Questions 1–18 &bull; 50 Marks)</h2>
      <p>Domains A–F: Number Sense, Powers &amp; SI Prefixes, Algebra &amp; Formula Rearrangement, Engineering Unit Conversion, Formula Application, and Graph Reading.</p>
    </div>
    ${secA.map(renderOne).join('\n')}
    <div class="diag-sec-banner diag-sec-b">
      <h2>SECTION B: ENGINEERING MATHEMATICAL APPLICATIONS (Questions 19–28 &bull; 50 Marks)</h2>
      <p>Domain G: Authentic calculations across DJJ20263 Electrical &amp; Electronic Technology and DBS10042 Engineering Science.</p>
    </div>
    ${secB.map(renderOne).join('\n')}
    <div class="print-only-footer">
      <div style="text-align:center; font-weight:800; color:#0B2A4A; font-size:9.5pt; letter-spacing:0.06em; margin-bottom:8px;">&mdash; END OF DIAGNOSTIC QUESTION PAPER &mdash;</div>
      <div style="display:grid; grid-template-columns:1fr 1fr 1fr 1.4fr; gap:8px; font-size:8.8pt; border-top:1px solid #CBD5E1; padding-top:8px;">
        <div><strong>Section A:</strong> ______ / 50</div>
        <div><strong>Section B:</strong> ______ / 50</div>
        <div><strong>Total:</strong> ______ / 100</div>
        <div><strong>Checked by:</strong> ___________________</div>
      </div>
    </div>
  `;
}

const html = `${getHead('Engineering Mathematics Readiness Diagnostic Assessment', extraCss)}
<body>
  ${getHeader('diagnostic')}

  <main id="main-content" class="diag-wrap">
    <!-- PRINT-ONLY OFFICIAL EXAM PAPER HEADER (DELIVERABLE C) -->
    <div class="print-only-header">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #0B2A4A; padding-bottom:8px; margin-bottom:8px;">
        <div>
          <div style="font-size:12pt; font-weight:800; color:#0B2A4A;">POLITEKNIK MERLIMAU MELAKA &bull; DEPARTMENT OF MECHANICAL ENGINEERING (JKM)</div>
          <div style="font-size:11pt; font-weight:700;">DJJ20263 – ELECTRICAL AND ELECTRONIC TECHNOLOGY</div>
          <div style="font-size:10pt; font-weight:700; color:#1F5FA8;">ENGINEERING MATHEMATICS COMPETENCY &amp; READINESS DIAGNOSTIC ASSESSMENT</div>
        </div>
        <div style="text-align:right; font-size:9.5pt;">
          <div><strong>Duration:</strong> 60 Minutes</div>
          <div><strong>Questions:</strong> 28 (18 + 10)</div>
          <div><strong>Total Marks:</strong> 100</div>
        </div>
      </div>
      <div style="display:grid; grid-template-columns:2fr 1.2fr 1fr; gap:10px; font-size:9.5pt; margin-bottom:8px;">
        <div><strong>Student Name:</strong> ____________________________________</div>
        <div><strong>Matric No.:</strong> ___________________</div>
        <div><strong>Class:</strong> ____________</div>
      </div>
      <div style="font-size:9pt; color:#334155;">
        <strong>Instructions:</strong> Answer ALL 28 questions. Show ALL working steps, unit conversions, and SI units clearly. Method marks are awarded for valid mathematical approaches. This diagnostic is NOT an official course grade; it identifies specific mathematical skills where targeted support will help you succeed in DJJ20263.
      </div>
    </div>

    <div class="no-print" style="margin-bottom:0.85rem; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
      <a href="index.html" style="font-size:0.88rem; font-weight:700; color:#1F5FA8; text-decoration:none;">&larr; Back to Course Overview</a>
      <button type="button" id="btn-print-paper" class="sim-btn" style="background:#0B2A4A; color:#FFFFFF; font-size:0.84rem;">🖨️ Print Official Exam Paper (28 Qs)</button>
    </div>

    <div class="topic-header no-print">
      <span class="topic-badge">🧭 ENGINEERING READINESS DIAGNOSTIC &bull; DJJ20263</span>
      <h1 class="topic-title">Engineering Mathematics Competency &amp; Readiness Diagnostic</h1>
      <p class="topic-meta">28 structured questions (18 Mathematical Foundation + 10 Engineering Application) &bull; 100 Marks &bull; 50–60 Minutes &bull; Designed to identify specific mathematical barriers and provide targeted support (not a pass/fail course grade).</p>
    </div>

    <!-- STAFF / ADMIN RELEASE & ANALYTICS BAR -->
    <section id="staff-release-panel" class="diag-staff-bar no-print" aria-label="Lecturer diagnostic controls">
      <div class="diag-staff-row">
        <div>
          <div style="font-size:0.8rem; font-weight:800; color:#FFE6A8; letter-spacing:0.04em;">🛡️ LECTURER / ADMIN DIAGNOSTIC CONTROL (STAFF &amp; ADMIN ONLY)</div>
          <div id="staff-release-status" style="font-size:0.98rem; font-weight:700; margin-top:0.2rem;">⏳ Checking diagnostic release status...</div>
        </div>
        <div style="display:flex; gap:0.55rem; flex-wrap:wrap; align-items:center;">
          <button type="button" id="btn-toggle-release" class="sim-btn" style="background:#E0A526; color:#0B2A4A; font-weight:800;">🔓 Unlock for Students</button>
          <a href="diagnostic_analytics.html" class="sim-btn" style="background:#16A34A; color:#FFFFFF; text-decoration:none; font-weight:800;">📊 Open Lecturer Analytics, Marking &amp; Answer Scheme</a>
        </div>
      </div>
      <div id="staff-release-msg" style="margin-top:0.5rem; font-size:0.84rem; font-weight:700; color:#FFE6A8;"></div>
    </section>

    <!-- STUDENT LOCKED VIEW -->
    <section id="student-locked-view" class="diag-lock-box no-print" style="display:none;">
      <div style="font-size:2.5rem; margin-bottom:0.5rem;">🔒</div>
      <h2 style="color:#92400E; margin:0 0 0.5rem; font-size:1.3rem;">Diagnostic Assessment Is Currently Locked</h2>
      <p style="color:#78350F; max-width:560px; margin:0 auto 1rem; font-size:0.93rem;">
        Your lecturer has not opened the <strong>Engineering Mathematics Readiness Diagnostic</strong> yet. Please wait for your lecturer&rsquo;s instruction, then click Refresh Status below.
      </p>
      <button type="button" id="btn-recheck-lock" class="sim-btn" style="background:#0B2A4A; color:#FFF;">🔄 Check Release Status</button>
    </section>

    <!-- PRE-START BRIEFING -->
    <section id="diag-briefing" class="diag-card no-print" style="display:none;">
      <h2>📋 Diagnostic Briefing &amp; Instructions</h2>
      <div id="student-id-banner" style="font-size:0.92rem; color:#0B2A4A; font-weight:700; margin-bottom:0.65rem;"></div>
      <div class="diag-rules-grid">
        <div class="diag-rule-pill"><strong>📐 28 Questions (100 Marks):</strong> Section A has <strong>18 Mathematical Foundation</strong> questions (50 marks); Section B has <strong>10 Engineering Application</strong> questions (50 marks).</div>
        <div class="diag-rule-pill"><strong>⏱️ 60-Minute Duration:</strong> Recommended 50–60 minutes. Show your working steps clearly so your lecturer can award method marks and identify exact difficulties.</div>
        <div class="diag-rule-pill"><strong>📷 Typed or Handwritten Scan:</strong> Enter your final answers and working steps, or upload clear photos of your handwritten working (OCR-assisted with lecturer verification).</div>
        <div class="diag-rule-pill" style="border-left-color:#16A34A;"><strong>💚 Supportive Purpose:</strong> This is <strong>NOT</strong> an official pass/fail exam grade. It helps your lecturer provide targeted workshops in SI prefixes, algebra, and circuits.</div>
      </div>
      <div style="display:flex; gap:0.75rem; flex-wrap:wrap; align-items:center;">
        <button type="button" id="btn-start-diag" class="sim-btn" style="background:#1F5FA8; color:#FFFFFF; font-size:1rem; padding:0.75rem 1.4rem; font-weight:800;">▶️ Start 60-Minute Diagnostic Assessment</button>
        <span style="font-size:0.84rem; color:#475569;">Scientific calculator allowed. Standard SI units required.</span>
      </div>
    </section>

    <!-- ACTIVE WORKSPACE -->
    <section id="diag-test-workspace" style="display:none;">
      <div class="diag-timer-bar no-print">
        <div>
          <div style="font-size:0.76rem; color:#CBDDF2; font-weight:700;">ENGINEERING MATHEMATICS READINESS DIAGNOSTIC &bull; SEQUENTIAL TIMED MODE</div>
          <div id="diag-progress-txt" style="font-size:0.9rem; font-weight:700;">Question 1 / 28 &bull; Completed: 0 / 28</div>
        </div>
        <div style="display:flex; align-items:center; gap:1rem; flex-wrap:wrap;">
          <div id="diag-timer-clock" class="diag-timer-clock">60:00</div>
          <button type="button" id="btn-save-draft" class="sim-btn" style="background:#1F5FA8; color:#FFF; font-size:0.82rem;">💾 Save Draft</button>
        </div>
      </div>

      <div class="diag-seq-bar no-print" id="diag-seq-bar">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; font-size:0.82rem; color:#334155;">
          <span><strong>Sequential Progress:</strong> Enter an answer or click <em>Unable to Answer</em> to unlock the next question. No hints or answers are shown during the test.</span>
          <span style="font-size:0.76rem;"><strong>Legend:</strong> <span style="color:#166534;">■ Answered</span> &bull; <span style="color:#92400E;">■ Unable</span> &bull; <span style="color:#0B2A4A;">■ Current</span></span>
        </div>
        <div class="diag-seq-dots" id="diag-seq-dots"></div>
      </div>

      ${renderQuestionCards()}

      <div id="diag-submit-bar" class="diag-card no-print" style="border:2px solid #0B2A4A; background:#EFF6FB;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem;">
          <div>
            <strong style="color:#0B2A4A; font-size:1.05rem;">Ready to Submit Your Diagnostic Script?</strong>
            <div style="font-size:0.85rem; color:#334155;">Your original responses, working steps, and any scanned working images are preserved for lecturer review (low-confidence OCR entries are automatically flagged for human verification).</div>
          </div>
          <button type="button" id="btn-submit-diag" class="sim-btn" style="background:#16A34A; color:#FFFFFF; font-size:1rem; padding:0.75rem 1.5rem; font-weight:800;">📤 Submit Diagnostic Assessment</button>
        </div>
        <div id="diag-submit-msg" style="margin-top:0.65rem; font-size:0.88rem; font-weight:700;"></div>
      </div>

      <!-- PERSONAL SUPPORTIVE FEEDBACK (NON-HUMILIATING) -->
      <section id="diag-result-box" class="diag-result-box no-print">
        <h2 style="color:#0B2A4A; margin:0 0 0.5rem;">✅ Diagnostic Submission Recorded — Preliminary Readiness Profile</h2>
        <p style="font-size:0.88rem; color:#334155; margin-bottom:1rem;">
          Thank you for completing the diagnostic. Remember: this is <strong>not a course grade</strong>. Your lecturer will review your written working for method marks and any flagged OCR scans before finalizing your support plan.
        </p>
        <div id="diag-result-summary"></div>
        <div id="diag-result-domains" class="diag-dom-grid"></div>
        <div id="diag-result-next" style="margin-top:1rem; padding:0.9rem 1rem; background:#EFF6FB; border-left:4px solid #1F5FA8; border-radius:8px; font-size:0.88rem;"></div>
      </section>
    </section>
  </main>

  ${getFooter()}
  ${getCommonScripts()}
  <script src="https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js"></script>
  <script>
    (function() {
      var QUESTIONS = ${JSON.stringify(STUDENT_QUESTIONS)};
      var DOMAINS = ${JSON.stringify(DOMAINS)};
      var INTERVENTIONS = ${JSON.stringify(INTERVENTIONS)};
      var DURATION_SEC = 3600;
      var LOCAL_STORE_KEY = 'djj20263_diagnostic_submissions_v1';
      var DRAFT_KEY_PREFIX = 'djj20263_diagnostic_draft_';
      var OCR_CONFIDENCE_THRESHOLD = 75;

      var profile = (window.EETAuth && window.EETAuth.getSession()) || null;
      var isStaff = !!(window.EETAuth && window.EETAuth.isStaffOrAdmin(profile));
      var timerInterval = null;
      var endTimeMs = 0;
      var scanDataByQ = {};
      var isReleased = false;
      var currentIdx = 0;
      var maxUnlockedIdx = 0;
      var qTimeSec = {};
      var unableByQ = {};
      QUESTIONS.forEach(function(q) { qTimeSec[q.id] = 0; unableByQ[q.id] = false; });

      function hasTypedAnswer(q) {
        return q.parts.some(function(p) {
          var el = document.getElementById('inp-' + q.id + '-' + p.key);
          return el && el.value.trim() !== '';
        });
      }

      function hasQuestionResponse(q) {
        var anyVal = hasTypedAnswer(q);
        var wEl = document.getElementById('work-' + q.id);
        return anyVal || !!(wEl && wEl.value.trim() !== '') || !!scanDataByQ[q.id];
      }

      function renderSeqNavigator() {
        var dotsEl = document.getElementById('diag-seq-dots');
        if (!dotsEl) return;
        dotsEl.innerHTML = QUESTIONS.map(function(q, idx) {
          var cls = 'diag-seq-dot';
          if (idx === currentIdx) cls += ' active';
          else if (unableByQ[q.id]) cls += ' unable';
          else if (hasQuestionResponse(q)) cls += ' done';
          var dis = idx > maxUnlockedIdx ? ' disabled' : '';
          return '<button type="button" class="' + cls + '" data-idx="' + idx + '"' + dis + '>' + q.num + '</button>';
        }).join('');
        dotsEl.querySelectorAll('.diag-seq-dot').forEach(function(b) {
          b.addEventListener('click', function() {
            var target = parseInt(b.getAttribute('data-idx'), 10);
            if (!isNaN(target) && target <= maxUnlockedIdx) showQuestion(target);
          });
        });
      }

      function showQuestion(idx) {
        currentIdx = Math.max(0, Math.min(QUESTIONS.length - 1, idx));
        if (currentIdx > maxUnlockedIdx) maxUnlockedIdx = currentIdx;
        var activeQ = QUESTIONS[currentIdx];
        document.querySelectorAll('.diag-q-card').forEach(function(c) {
          var cIdx = parseInt(c.getAttribute('data-idx'), 10);
          c.classList.toggle('seq-hidden', cIdx !== currentIdx);
        });
        var secA = document.querySelector('.diag-sec-a');
        var secB = document.querySelector('.diag-sec-b');
        if (secA) secA.classList.toggle('seq-hidden', activeQ.section !== 'A');
        if (secB) secB.classList.toggle('seq-hidden', activeQ.section !== 'B');
        renderSeqNavigator();
        updateAnsweredCounter();
      }

      function getDraftKey() {
        var id = (profile && (profile.matric || profile.email)) ? String(profile.matric || profile.email).toUpperCase() : 'ANON';
        return DRAFT_KEY_PREFIX + id;
      }

      function parseNumericInput(raw) {
        if (raw === null || raw === undefined) return NaN;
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

      function updateAnsweredCounter() {
        var answered = 0;
        QUESTIONS.forEach(function(q) {
          if (hasQuestionResponse(q) || unableByQ[q.id]) answered++;
        });
        var el = document.getElementById('diag-progress-txt');
        if (el) el.textContent = 'Question ' + (currentIdx + 1) + ' / ' + QUESTIONS.length + ' • Completed: ' + answered + ' / ' + QUESTIONS.length;
      }

      function saveDraft() {
        var draft = { savedAt: Date.now(), endTimeMs: endTimeMs, currentIdx: currentIdx, maxUnlockedIdx: maxUnlockedIdx, qTimeSec: qTimeSec, unableByQ: unableByQ, answers: {}, workings: {} };
        QUESTIONS.forEach(function(q) {
          draft.answers[q.id] = {};
          q.parts.forEach(function(p) {
            var el = document.getElementById('inp-' + q.id + '-' + p.key);
            if (el) draft.answers[q.id][p.key] = el.value;
          });
          var w = document.getElementById('work-' + q.id);
          if (w) draft.workings[q.id] = w.value;
        });
        try { localStorage.setItem(getDraftKey(), JSON.stringify(draft)); } catch (e) {}
        updateAnsweredCounter();
      }

      function loadDraft() {
        try {
          var raw = localStorage.getItem(getDraftKey());
          if (!raw) return null;
          var draft = JSON.parse(raw);
          if (draft.qTimeSec) Object.assign(qTimeSec, draft.qTimeSec);
          if (draft.unableByQ) Object.assign(unableByQ, draft.unableByQ);
          if (typeof draft.maxUnlockedIdx === 'number') maxUnlockedIdx = Math.min(QUESTIONS.length - 1, Math.max(0, draft.maxUnlockedIdx));
          if (typeof draft.currentIdx === 'number') currentIdx = Math.min(maxUnlockedIdx, Math.max(0, draft.currentIdx));
          QUESTIONS.forEach(function(q) {
            if (draft.answers && draft.answers[q.id]) {
              q.parts.forEach(function(p) {
                var el = document.getElementById('inp-' + q.id + '-' + p.key);
                if (el && draft.answers[q.id][p.key] !== undefined) el.value = draft.answers[q.id][p.key];
              });
            }
            var w = document.getElementById('work-' + q.id);
            if (w && draft.workings && draft.workings[q.id] !== undefined) w.value = draft.workings[q.id];
            var ub = document.getElementById('unable-badge-' + q.id);
            if (ub && unableByQ[q.id]) ub.style.display = 'block';
          });
          updateAnsweredCounter();
          return draft;
        } catch (e) { return null; }
      }

      function startTimer(existingEnd) {
        endTimeMs = (existingEnd && existingEnd > Date.now()) ? existingEnd : (Date.now() + DURATION_SEC * 1000);
        saveDraft();
        if (timerInterval) clearInterval(timerInterval);
        function tick() {
          var rem = Math.max(0, Math.floor((endTimeMs - Date.now()) / 1000));
          var m = Math.floor(rem / 60);
          var s = rem % 60;
          var clk = document.getElementById('diag-timer-clock');
          if (clk) {
            clk.textContent = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
            if (rem <= 300) clk.classList.add('urgent');
          }
          // Per-question active timer (only when tab is visible)
          if (document.visibilityState === 'visible' && document.getElementById('diag-test-workspace').style.display === 'block') {
            var activeQ = QUESTIONS[currentIdx];
            if (activeQ) {
              qTimeSec[activeQ.id] = (qTimeSec[activeQ.id] || 0) + 1;
              var qtEl = document.getElementById('qtime-' + activeQ.id);
              if (qtEl) qtEl.textContent = 'Time on Q' + activeQ.num + ': ' + qTimeSec[activeQ.id] + 's';
            }
          }
          if (rem === 0) {
            clearInterval(timerInterval);
            var msg = document.getElementById('diag-submit-msg');
            if (msg) { msg.textContent = '⏰ Time is up (60:00). Please click Submit Diagnostic Assessment now.'; msg.style.color = '#DC2626'; }
          }
        }
        tick();
        timerInterval = setInterval(tick, 1000);
      }

      function evaluatePreliminary() {
        var qResults = [];
        var domainScores = {};
        var bloomScores = { C1: { got: 0, max: 0 }, C2: { got: 0, max: 0 }, C3: { got: 0, max: 0 }, C4: { got: 0, max: 0 } };
        Object.keys(DOMAINS).forEach(function(d) { domainScores[d] = { got: 0, max: 0, qCount: 0, answered: 0 }; });

        var totalGot = 0;
        var reviewFlags = 0;
        var tagCounts = {};

        QUESTIONS.forEach(function(q) {
          var partMatches = 0;
          var rawResponses = {};
          var inferredTags = [];
          var wEl = document.getElementById('work-' + q.id);
          var workingText = wEl ? wEl.value.trim() : '';
          var scanInfo = scanDataByQ[q.id] || null;
          var combinedWork = workingText + (scanInfo && scanInfo.ocrText ? (' [OCR: ' + scanInfo.ocrText + ']') : '');

          var anyEntered = false;
          q.parts.forEach(function(p) {
            var el = document.getElementById('inp-' + q.id + '-' + p.key);
            var rawVal = el ? el.value.trim() : '';
            rawResponses[p.key] = rawVal;
            if (rawVal !== '') anyEntered = true;
            var numVal = parseNumericInput(rawVal);
            if (!isNaN(numVal)) {
              var exp = p.expectedNum;
              var tol = Math.max(Math.abs(exp) * ((p.tolPct || 1) / 100), 1e-6);
              if (Math.abs(numVal - exp) <= tol) {
                partMatches++;
              } else {
                // Evidence-based preliminary error tagging (never guesses without numeric pattern)
                if (exp !== 0 && Math.abs(numVal + exp) <= tol) {
                  inferredTags.push('SIGN_ERROR');
                } else if (exp !== 0 && (Math.abs(numVal / exp - 1000) < 1 || Math.abs(exp / numVal - 1000) < 1 || Math.abs(numVal / exp - 1e6) < 10 || Math.abs(exp / numVal - 1e6) < 10)) {
                  inferredTags.push(q.domain === 'D' ? 'UNIT_CONVERSION_ERROR' : 'SI_PREFIX_ERROR');
                } else if (exp !== 0 && Math.abs(numVal - (1 / exp)) <= Math.max(Math.abs(1 / exp) * 0.02, 1e-4)) {
                  inferredTags.push('FRACTION_ERROR');
                }
              }
            }
          });

          var prelimScore = q.parts.length > 0 ? Math.round((partMatches / q.parts.length) * q.marks * 2) / 2 : 0;
          var ocrLowConf = !!(scanInfo && scanInfo.confidence < OCR_CONFIDENCE_THRESHOLD);
          var needsReview = ocrLowConf || (q.bloom === 'C4') || (partMatches < q.parts.length && combinedWork.length > 10);
          if (!anyEntered || (partMatches < q.parts.length && combinedWork.length < 5)) {
            inferredTags.push('INCOMPLETE_WORKING');
          }
          // Deduplicate tags
          var uniqueTags = [];
          inferredTags.forEach(function(t) { if (uniqueTags.indexOf(t) === -1) uniqueTags.push(t); });
          uniqueTags.forEach(function(t) { tagCounts[t] = (tagCounts[t] || 0) + 1; });

          if (needsReview) reviewFlags++;
          totalGot += prelimScore;
          domainScores[q.domain].got += prelimScore;
          domainScores[q.domain].max += q.marks;
          domainScores[q.domain].qCount += 1;
          if (anyEntered) domainScores[q.domain].answered += 1;
          bloomScores[q.bloom].got += prelimScore;
          bloomScores[q.bloom].max += q.marks;

          var actualSec = qTimeSec[q.id] || 0;
          var expSec = q.expectedTimeSec || 90;
          var isUnable = !!unableByQ[q.id] || (!anyEntered && combinedWork.length < 3);
          var effPattern = 'ACCURATE_EFFICIENT';
          if (isUnable) {
            effPattern = 'UNABLE_TO_INITIATE';
          } else if (partMatches === q.parts.length) {
            if (combinedWork.length < 5 && q.marks >= 3) effPattern = 'UNSUPPORTED_WORKING';
            else if (actualSec > expSec * 1.25) effPattern = 'ACCURATE_SLOW';
            else effPattern = 'ACCURATE_EFFICIENT';
          } else if (partMatches > 0 || combinedWork.length >= 12) {
            effPattern = actualSec > expSec * 1.25 ? 'SLOW_INACCURATE' : 'METHOD_OK_CALC_ERR';
          } else {
            effPattern = actualSec < expSec * 0.6 ? 'FAST_INACCURATE' : 'SLOW_INACCURATE';
          }

          qResults.push({
            qid: q.id,
            domain: q.domain,
            bloom: q.bloom,
            layer: q.layer || 1,
            maxMarks: q.marks,
            prelimMarks: prelimScore,
            awardedMarks: prelimScore,
            expectedTimeSec: expSec,
            actualTimeSec: actualSec,
            unableToAnswer: isUnable,
            efficiencyPattern: effPattern,
            rawResponses: rawResponses,
            workingText: workingText,
            scanImageUrl: scanInfo ? (scanInfo.imageUrl || '') : '',
            scanViewUrl: scanInfo ? (scanInfo.viewUrl || '') : '',
            ocrText: scanInfo ? scanInfo.ocrText : '',
            ocrConfidence: scanInfo ? scanInfo.confidence : null,
            errorTags: uniqueTags,
            needsReview: needsReview,
            reviewedBy: '',
            reviewerNote: ''
          });
        });

        var avgConf = 100;
        var scanList = qResults.filter(function(r) { return r.ocrConfidence !== null; });
        if (scanList.length > 0) {
          avgConf = Math.round(scanList.reduce(function(s, r) { return s + r.ocrConfidence; }, 0) / scanList.length);
        }

        return {
          id: 'DIAG-' + Date.now(),
          submittedAt: new Date().toISOString(),
          studentId: profile ? String(profile.matric || 'UNKNOWN').toUpperCase() : 'UNKNOWN',
          studentName: profile ? String(profile.name || 'STUDENT').toUpperCase() : 'STUDENT',
          studentClass: profile ? String(profile.studentClass || 'DKM').toUpperCase() : 'DKM',
          studentEmail: profile ? String(profile.email || '') : '',
          totalMarks: Math.round(totalGot * 10) / 10,
          maxMarks: 100,
          pct: Math.round(totalGot * 10) / 10,
          domainScores: domainScores,
          bloomScores: bloomScores,
          tagCounts: tagCounts,
          reviewFlags: reviewFlags,
          ocrAvgConfidence: avgConf,
          status: reviewFlags > 0 ? 'PENDING_LECTURER_REVIEW' : 'PRELIMINARY_AUTO_CHECKED',
          questions: qResults
        };
      }

      function renderStudentFeedback(sub) {
        var box = document.getElementById('diag-result-box');
        var sumEl = document.getElementById('diag-result-summary');
        var domEl = document.getElementById('diag-result-domains');
        var nextEl = document.getElementById('diag-result-next');
        if (!box) return;

        sumEl.innerHTML = '<div style="display:flex; gap:1rem; flex-wrap:wrap; margin-bottom:0.8rem;">'
          + '<div style="background:#0B2A4A; color:#FFE6A8; padding:0.7rem 1.1rem; border-radius:10px; font-weight:800;">Preliminary Score: ' + sub.totalMarks + ' / 100 (' + sub.pct + '%)</div>'
          + '<div style="background:#EFF6FB; color:#0B2A4A; padding:0.7rem 1.1rem; border-radius:10px; font-weight:700;">Questions Flagged for Lecturer Method-Mark Review: ' + sub.reviewFlags + '</div>'
          + '</div>';

        var weakDomains = [];
        domEl.innerHTML = Object.keys(DOMAINS).map(function(dKey) {
          var ds = sub.domainScores[dKey];
          var dPct = ds.max > 0 ? Math.round((ds.got / ds.max) * 100) : 0;
          var statusLbl = ds.answered < 2 ? 'Insufficient Evidence' : (dPct >= 75 ? 'Demonstrated' : (dPct >= 50 ? 'Developing' : 'Needs Support'));
          var col = statusLbl === 'Demonstrated' ? '#166534' : (statusLbl === 'Developing' ? '#92400E' : '#991B1B');
          if (statusLbl === 'Needs Support') weakDomains.push('Domain ' + dKey + ': ' + DOMAINS[dKey].name);
          return '<div class="diag-dom-card">'
            + '<div style="font-size:0.78rem; font-weight:800; color:#1F5FA8;">DOMAIN ' + dKey + '</div>'
            + '<div style="font-size:0.9rem; font-weight:800; color:#0B2A4A; margin:0.15rem 0;">' + DOMAINS[dKey].name + '</div>'
            + '<div style="font-size:0.84rem; font-weight:700; color:' + col + ';">' + ds.got + ' / ' + ds.max + ' (' + dPct + '%) &bull; ' + statusLbl + '</div>'
            + '</div>';
        }).join('');

        if (weakDomains.length > 0) {
          nextEl.innerHTML = '<strong>🎯 Recommended Focus Areas Before Topic 2:</strong> ' + weakDomains.join('; ') + '. Your lecturer will use this profile to provide guided step-by-step practice.';
        } else {
          nextEl.innerHTML = '<strong>🌟 Good Mathematical Readiness:</strong> You demonstrated solid foundations across core domains. Your lecturer will review your written working for full confirmation.';
        }
        box.style.display = 'block';
        box.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }

      function saveSubmissionLocal(sub) {
        try {
          var arr = JSON.parse(localStorage.getItem(LOCAL_STORE_KEY) || '[]');
          arr = arr.filter(function(x) { return x.studentId !== sub.studentId; });
          arr.push(sub);
          localStorage.setItem(LOCAL_STORE_KEY, JSON.stringify(arr));
        } catch (e) {}
      }

      function syncSubmissionCloud(sub) {
        var apiUrl = (window.EETAuth && window.EETAuth.getApiUrl()) || '';
        if (!apiUrl || apiUrl.indexOf('https://script.google.com/') !== 0) {
          return Promise.resolve({ ok: true, local: true });
        }
        return fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
          body: JSON.stringify({
            action: 'submit_diagnostic',
            matric: sub.studentId,
            name: sub.studentName,
            studentClass: sub.studentClass,
            topic: 'Diagnostic Assessment (28 Qs)',
            progress: '100% (Diagnostic)',
            score: sub.totalMarks + '/100 (' + sub.pct + '%) | Flags: ' + sub.reviewFlags,
            payloadJson: JSON.stringify(sub)
          })
        }).then(function(r) { return r.json(); }).catch(function() { return { ok: false, local: true }; });
      }

      function checkReleaseStatus() {
        var apiUrl = (window.EETAuth && window.EETAuth.getApiUrl()) || '';
        var staffStatus = document.getElementById('staff-release-status');
        var toggleBtn = document.getElementById('btn-toggle-release');

        function applyState(enabled) {
          isReleased = !!enabled;
          if (staffStatus) {
            staffStatus.textContent = isReleased
              ? '✅ UNLOCKED — Students can currently access the Diagnostic Assessment.'
              : '🔒 LOCKED — Students cannot open the Diagnostic Assessment yet.';
          }
          if (toggleBtn) {
            toggleBtn.textContent = isReleased ? '🔒 Lock for Students' : '🔓 Unlock for Students';
          }
          if (isStaff || isReleased) {
            document.getElementById('student-locked-view').style.display = 'none';
            if (document.getElementById('diag-test-workspace').style.display !== 'block') {
              document.getElementById('diag-briefing').style.display = 'block';
            }
          } else {
            document.getElementById('student-locked-view').style.display = 'block';
            document.getElementById('diag-briefing').style.display = 'none';
            document.getElementById('diag-test-workspace').style.display = 'none';
          }
        }

        if (!apiUrl || apiUrl.indexOf('https://script.google.com/') !== 0) {
          applyState(true);
          return;
        }
        fetch(apiUrl + '?action=get_settings')
          .then(function(r) { return r.json(); })
          .then(function(res) {
            if (res && res.ok && typeof res.diagnostic_1_enabled !== 'undefined') {
              applyState(res.diagnostic_1_enabled);
            } else {
              // If Code.gs has not yet been redeployed with diagnostic_1_enabled, default open for pilot
              applyState(true);
            }
          })
          .catch(function() { applyState(true); });
      }

      document.addEventListener('DOMContentLoaded', function() {
        if (window.EETTracker) window.EETTracker.init();

        var idBanner = document.getElementById('student-id-banner');
        if (idBanner && profile) {
          idBanner.textContent = 'Candidate: ' + (profile.name || 'STUDENT') + ' (' + (profile.matric || 'PMM') + ') • Class: ' + (profile.studentClass || 'DKM');
        }

        if (isStaff) {
          var sp = document.getElementById('staff-release-panel');
          if (sp) sp.style.display = 'block';
        }

        var btnToggle = document.getElementById('btn-toggle-release');
        if (btnToggle) {
          btnToggle.addEventListener('click', function() {
            var apiUrl = (window.EETAuth && window.EETAuth.getApiUrl()) || '';
            var msgEl = document.getElementById('staff-release-msg');
            if (!apiUrl || !profile || !profile.token) {
              if (msgEl) msgEl.textContent = '⚠️ Staff cloud token required to toggle remote lock. Redeploy Code.gs to enable cloud lock.';
              return;
            }
            var nextState = !isReleased;
            btnToggle.disabled = true;
            fetch(apiUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'text/plain; charset=utf-8' },
              body: JSON.stringify({ action: 'staff_set_tutorial_access', token: profile.token, tutorial_id: 'diagnostic_1', enabled: nextState })
            })
              .then(function(r) { return r.json(); })
              .then(function(res) {
                btnToggle.disabled = false;
                if (res && res.ok) {
                  if (msgEl) msgEl.textContent = nextState ? '✓ Diagnostic Assessment unlocked for students.' : '✓ Diagnostic Assessment locked for students.';
                  checkReleaseStatus();
                } else {
                  if (msgEl) msgEl.textContent = '✗ ' + ((res && res.error) || 'Could not update release state.');
                }
              })
              .catch(function() { btnToggle.disabled = false; });
          });
        }

        var btnRecheck = document.getElementById('btn-recheck-lock');
        if (btnRecheck) btnRecheck.addEventListener('click', checkReleaseStatus);

        var btnPrint = document.getElementById('btn-print-paper');
        if (btnPrint) btnPrint.addEventListener('click', function() { window.print(); });

        var btnStart = document.getElementById('btn-start-diag');
        if (btnStart) {
          btnStart.addEventListener('click', function() {
            document.getElementById('diag-briefing').style.display = 'none';
            document.getElementById('diag-test-workspace').style.display = 'block';
            var draft = loadDraft();
            showQuestion(draft ? currentIdx : 0);
            startTimer(draft ? draft.endTimeMs : 0);
          });
        }

        document.querySelectorAll('.btn-q-prev').forEach(function(btn) {
          btn.addEventListener('click', function() {
            var idx = parseInt(btn.getAttribute('data-idx'), 10);
            if (idx > 0) { saveDraft(); showQuestion(idx - 1); }
          });
        });

        document.querySelectorAll('.btn-q-unable').forEach(function(btn) {
          btn.addEventListener('click', function() {
            var qid = btn.getAttribute('data-qid');
            var idx = parseInt(btn.getAttribute('data-idx'), 10);
            unableByQ[qid] = true;
            var ub = document.getElementById('unable-badge-' + qid);
            if (ub) ub.style.display = 'block';
            saveDraft();
            if (idx + 1 < QUESTIONS.length) showQuestion(idx + 1);
            else {
              renderSeqNavigator();
              document.getElementById('diag-submit-bar').scrollIntoView({ behavior: 'smooth' });
            }
          });
        });

        document.querySelectorAll('.btn-q-next').forEach(function(btn) {
          btn.addEventListener('click', function() {
            var qid = btn.getAttribute('data-qid');
            var idx = parseInt(btn.getAttribute('data-idx'), 10);
            var q = QUESTIONS[idx];
            if (!hasTypedAnswer(q) && !unableByQ[qid]) {
              alert('Please type your final answer in the answer box(es) above (use the ⌨️ Math Symbols bar for fractions, division, or powers) — or click "Unable to Answer" before proceeding.');
              return;
            }
            if (hasTypedAnswer(q)) {
              unableByQ[qid] = false;
              var ub = document.getElementById('unable-badge-' + qid);
              if (ub) ub.style.display = 'none';
            }
            saveDraft();
            if (idx + 1 < QUESTIONS.length) showQuestion(idx + 1);
            else {
              renderSeqNavigator();
              document.getElementById('diag-submit-bar').scrollIntoView({ behavior: 'smooth' });
            }
          });
        });

        var btnSave = document.getElementById('btn-save-draft');
        if (btnSave) {
          btnSave.addEventListener('click', function() {
            saveDraft();
            btnSave.textContent = '✓ Saved';
            setTimeout(function() { btnSave.textContent = '💾 Save Draft'; }, 1500);
          });
        }

        var lastFocusedByQ = {};
        document.querySelectorAll('.diag-part-row input, .diag-work-area').forEach(function(el) {
          el.addEventListener('input', updateAnsweredCounter);
          el.addEventListener('focus', function() {
            var qid = el.getAttribute('data-qid');
            if (qid) lastFocusedByQ[qid] = el;
          });
        });
        document.querySelectorAll('.math-kb-bar .math-kb-btn').forEach(function(btn) {
          btn.addEventListener('mousedown', function(ev) { ev.preventDefault(); });
          btn.addEventListener('click', function() {
            var bar = btn.closest('.math-kb-bar');
            var qid = bar ? bar.getAttribute('data-qid') : '';
            var target = (qid && lastFocusedByQ[qid]) || (bar && bar.closest('.diag-q-card') && bar.closest('.diag-q-card').querySelector('.diag-part-row input, .diag-work-area'));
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

        function compressImageToJpeg(file, maxW, quality) {
          return new Promise(function(resolve, reject) {
            var reader = new FileReader();
            reader.onload = function(ev) {
              var img = new Image();
              img.onload = function() {
                var scale = img.width > maxW ? (maxW / img.width) : 1;
                var w = Math.max(1, Math.round(img.width * scale));
                var h = Math.max(1, Math.round(img.height * scale));
                var cv = document.createElement('canvas');
                cv.width = w; cv.height = h;
                cv.getContext('2d').drawImage(img, 0, 0, w, h);
                var dataUrl = cv.toDataURL('image/jpeg', quality);
                resolve({ dataUrl: dataUrl, base64: dataUrl.split(',')[1] || '' });
              };
              img.onerror = reject;
              img.src = ev.target.result;
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
          });
        }

        // Optional handwritten scan upload to Google Drive + OCR
        document.querySelectorAll('.diag-scan-input').forEach(function(inp) {
          inp.addEventListener('change', function() {
            var qid = inp.getAttribute('data-qid');
            var statEl = document.getElementById('ocr-stat-' + qid);
            var prevEl = document.getElementById('scan-prev-' + qid);
            var file = inp.files && inp.files[0];
            if (!file) return;
            if (!scanDataByQ[qid]) scanDataByQ[qid] = { ocrText: '', confidence: 0, imageUrl: '', viewUrl: '' };
            if (statEl) { statEl.textContent = '⏳ Uploading photo for lecturer review...'; statEl.style.color = '#1F5FA8'; }

            compressImageToJpeg(file, 1000, 0.72).then(function(comp) {
              if (prevEl) {
                prevEl.style.display = 'block';
                prevEl.innerHTML = '<img src="' + comp.dataUrl + '" alt="Uploaded working preview" style="max-height:110px; border-radius:6px; border:1px solid #CBD5E1; margin-top:2px;">';
              }
              var url = (window.EETTracker && EETTracker.getScriptUrl) ? EETTracker.getScriptUrl() : '';
              var mat = (profile && profile.matric) ? String(profile.matric).toUpperCase() : 'STUDENT';
              if (url && url.indexOf('https://script.google.com/') === 0) {
                return fetch(url, {
                  method: 'POST',
                  headers: { 'Content-Type': 'text/plain; charset=utf-8' },
                  body: JSON.stringify({ action: 'upload_diagnostic_scan', matric: mat, qid: qid, image_b64: comp.base64, mime_type: 'image/jpeg' })
                }).then(function(r) { return r.json(); }).then(function(res) {
                  if (res && res.ok && res.thumbUrl) {
                    scanDataByQ[qid].imageUrl = res.thumbUrl;
                    scanDataByQ[qid].viewUrl = res.viewUrl || res.thumbUrl;
                    if (statEl) { statEl.textContent = '✓ Photo saved to Lecturer Review Portal'; statEl.style.color = '#166534'; }
                  } else {
                    if (statEl) { statEl.textContent = '⚠️ Photo attached locally (redeploy Code.gs for Drive cloud view)'; statEl.style.color = '#B45309'; }
                  }
                }).catch(function() {
                  if (statEl) { statEl.textContent = '⚠️ Photo attached locally (cloud upload offline)'; statEl.style.color = '#B45309'; }
                });
              }
            }).catch(function() {
              if (statEl) { statEl.textContent = '⚠️ Could not read image file'; statEl.style.color = '#DC2626'; }
            });

            if (typeof Tesseract !== 'undefined') {
              Tesseract.recognize(file, 'eng')
                .then(function(res) {
                  var conf = Math.round((res && res.data && res.data.confidence) || 0);
                  var txt = ((res && res.data && res.data.text) || '').replace(/\\s+/g, ' ').trim().slice(0, 400);
                  scanDataByQ[qid].ocrText = txt;
                  scanDataByQ[qid].confidence = conf;
                })
                .catch(function() {
                  scanDataByQ[qid].ocrText = '[OCR unreadable]';
                  scanDataByQ[qid].confidence = 0;
                });
            }
          });
        });

        var btnSubmit = document.getElementById('btn-submit-diag');
        if (btnSubmit) {
          btnSubmit.addEventListener('click', function() {
            if (!confirm('Submit your Diagnostic Assessment now? Your original answers and working steps will be saved for lecturer review.')) return;
            saveDraft();
            var sub = evaluatePreliminary();
            saveSubmissionLocal(sub);
            var msg = document.getElementById('diag-submit-msg');
            btnSubmit.disabled = true;
            btnSubmit.textContent = '⏳ Submitting...';
            syncSubmissionCloud(sub).then(function(res) {
              btnSubmit.disabled = false;
              btnSubmit.textContent = '✓ Submitted';
              if (msg) {
                msg.textContent = (res && !res.local)
                  ? '✓ Diagnostic script saved to Google Sheets and local device!'
                  : '✓ Diagnostic script saved locally on this device (connect Google Sheets for cloud sync).';
                msg.style.color = '#166534';
              }
              renderStudentFeedback(sub);
            });
          });
        }

        checkReleaseStatus();
      });
    })();
  </script>
</body>
</html>`;

fs.writeFileSync(path.join(__dirname, '..', 'diagnostic.html'), html, 'utf8');
console.log('Generated diagnostic.html successfully.');
