const fs = require('fs');
const path = require('path');

function getHead(title, extraStyle = '') {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} | DJJ20263 – Electrical &amp; Electronic Technology</title>
  <link rel="stylesheet" href="assets/css/style.css?v=20261231b">
  <link rel="stylesheet" href="assets/css/components.css?v=20261231b">
  <link rel="stylesheet" href="assets/css/eet-extras.css?v=20261231b">
  <script src="assets/js/auth-config.js?v=20261231b"></script>
  <script src="assets/js/auth.js?v=20261231b"></script>
  ${extraStyle ? `<style>${extraStyle}</style>` : ''}
</head>`;
}

function getHeader(activePage = '') {
  return `
  <a href="#main-content" class="skip-link" style="position:absolute;left:-9999px;top:0;background:#14304E;color:#FFF;padding:8px 14px;z-index:9999;" onfocus="this.style.left='8px'" onblur="this.style.left='-9999px'">Skip to main content</a>
  <header class="site-header">
    <div class="header-container">
      <a href="index.html" class="header-brand">
        <div class="header-title-box">
          <h1>DJJ20263 – Electrical &amp; Electronic Technology</h1>
          <div class="header-subtitle">Interactive Learning Course • Department of Mechanical Engineering • Politeknik Merlimau Melaka</div>
        </div>
      </a>
      <div class="header-right">
        <div class="header-search">
          <input type="text" id="global-search-input" class="search-input" placeholder="Search notes (Press /)..." aria-label="Search notes">
          <span class="search-icon">🔍</span>
        </div>
        <div class="eet-notif-wrap" id="eet-notif-wrap">
          <button type="button" id="eet-notif-btn" class="eet-notif-btn" aria-label="Course Notifications" aria-expanded="false" title="Course Updates &amp; Additional Notes">
            <span class="eet-notif-bell-icon" aria-hidden="true">🔔</span>
            <span id="eet-notif-badge" class="eet-notif-badge">0</span>
          </button>
          <div id="eet-notif-panel" class="eet-notif-panel" role="region" aria-label="Course Notifications">
            <div class="eet-notif-hdr">
              <span class="eet-notif-hdr-title">🔔 Course Updates</span>
              <div class="eet-notif-hdr-actions">
                <button type="button" id="eet-notif-markall" class="eet-notif-markall" title="Mark all unread notifications as read">✓ Mark all read</button>
                <button type="button" id="eet-notif-delread" class="eet-notif-delread" style="display:none;" title="Permanently delete all read notifications">🗑️ Delete read</button>
              </div>
            </div>
            <ul id="eet-notif-list" class="eet-notif-list"></ul>
          </div>
        </div>
        <img src="assets/img/pmm-logo.png" alt="Politeknik Merlimau Melaka Logo" class="header-logo">
      </div>
    </div>
  </header>
  <nav class="nav-bar">
    <div class="nav-container">
      <ul class="nav-links">
        <li><a href="index.html" class="${activePage === 'home' ? 'active' : ''}">Overview</a></li>
        <li><a href="topic1.html" class="${activePage === 'topic1' ? 'active' : ''}">Topic 1: Intro E&amp;E</a></li>
        <li><a href="topic2.html" class="${activePage === 'topic2' ? 'active' : ''}">Topic 2: Electromagnetism</a></li>
        <li><a href="topic3.html" class="${activePage === 'topic3' ? 'active' : ''}">Topic 3: Motor &amp; Gen</a></li>
        <li><a href="topic4.html" class="${activePage === 'topic4' ? 'active' : ''}">Topic 4: Automation</a></li>
        <li><a href="topic5.html" class="${activePage === 'topic5' ? 'active' : ''}">Topic 5: Practical</a></li>
        <li><a href="diagnostic.html" class="${activePage === 'diagnostic' ? 'active' : ''}" style="color:#86EFAC; font-weight:700;">🧭 Diagnostic</a></li>
        <li><a href="my_achievements.html" class="${activePage === 'achievements' ? 'active' : ''}" style="color:#FDE68A; font-weight:700;">🏅 My Progress</a></li>
        <li><a href="calculator_guide.html" class="${activePage === 'calculator' ? 'active' : ''}" style="color:#BAE6FD; font-weight:700;">🧮 fx-570EX Guide</a></li>
        <li><a href="interactive_slides.html" style="color:#E1AB37; font-weight:700;">📡 Live Slides</a></li>
        <li><a href="glossary.html" class="${activePage === 'glossary' ? 'active' : ''}">Glossary</a></li>
        <li><a href="login.html" style="color:#93C5FD; font-weight:700;">🔐 Login Portal</a></li>
      </ul>
    </div>
  </nav>

  <!-- User Session Status Bar -->
  <div class="student-bar-wrapper">
    <div class="student-bar-container" id="student-status-bar">
      <div class="student-info">
        <span>👤 Checking user session...</span>
      </div>
    </div>
  </div>`;
}

function getFooter() {
  return `
  <footer class="site-footer">
    <div class="footer-container">
      <div class="footer-code">DJJ20263 – Electrical and Electronic Technology | Politeknik Merlimau Melaka</div>
      <div>Department of Mechanical Engineering (JKM) • Signed Course Outline Dated 04.08.2025 • Credit Value: 3</div>
      <div class="footer-sub">Interactive Learning Course • Mobile-First • Google Sites Embed Ready</div>
    </div>
  </footer>

  <!-- Search Modal -->
  <div id="search-modal" class="search-modal">
    <div class="search-modal-box">
      <div class="search-modal-header">
        <span>🔍</span>
        <input type="text" id="modal-search-input" class="search-modal-input" placeholder="Type keyword to search topics, formulas, symbols, and glossary...">
        <button id="modal-search-close" class="search-modal-close" aria-label="Close search">&times;</button>
      </div>
      <ul id="modal-search-results" class="search-results-list"></ul>
    </div>
  </div>`;
}

function calcStep(title, note, lines) {
  const rendered = (lines || []).map((ln, idx) => {
    const isLast = idx === lines.length - 1;
    return `<div class="calc-line${isLast ? ' calc-ans' : ''}">${ln}</div>`;
  }).join('');
  return `<div class="calc-step"><div class="calc-step-head">${title}</div>${note ? `<div class="calc-step-note">${note}</div>` : ''}<div class="calc-lines">${rendered}</div></div>`;
}

function formatWorkedExample({ id, title, level, diagram = '', problem, given, required, formula, steps, answer, interpretation }) {
  const lvlClass = level === 'Basic' ? 'level-basic' : (level === 'Intermediate' ? 'level-inter' : 'level-chal');
  return `
  <div class="worked-example" id="${id}">
    <div class="we-header">
      <span class="we-title">Worked Example: ${title} <span class="auth-badge badge-example">Lecturer-Created Example</span></span>
      <span class="we-level ${lvlClass}">${level}</span>
    </div>
    <div class="we-body">
      <div class="we-problem">${problem}</div>
      ${diagram}
      <button type="button" class="we-steps-toggle">Show Step-by-Step Solution</button>
      <div class="we-solution">
        <div class="we-grid">
          <div class="we-box"><strong>Given (with Units &amp; Conversions)</strong>${given}</div>
          <div class="we-box"><strong>Required</strong>${required}</div>
          <div class="we-box"><strong>Formula</strong>${formula}</div>
        </div>
        <div class="we-box" style="margin-bottom:0.5rem;">
          <strong>Step-by-Step Calculation <span style="font-weight:600; font-size:0.78rem; color:#1F5FA8;">(Always write Equation &rarr; Substitute Values &rarr; Final Answer with SI Unit)</span></strong>
          ${steps}
          <div style="margin-top:0.45rem; font-size:0.78rem;"><a href="calculator_guide.html" style="color:#1F5FA8; font-weight:700; text-decoration:none;">🧮 Need help keying powers of 10 or fractions? Open Casio fx-570EX &amp; SI Prefix Guide &rarr;</a></div>
        </div>
        <div class="we-ans">Final Answer: ${answer}</div>
        <div class="we-interp"><strong>Engineering Interpretation:</strong> ${interpretation}</div>
      </div>
    </div>
  </div>`;
}

function formatSyncCard(topicId) {
  const nextTopic = Number(topicId) < 5 ? Number(topicId) + 1 : null;
  const gateText = nextTopic
    ? `Mandatory end-of-topic diagnostic checkpoint: complete this Topic ${topicId}.0 Diagnostic Assessment to unlock <strong>Topic ${nextTopic}.0</strong>.`
    : `Final end-of-topic diagnostic checkpoint: complete this Topic ${topicId}.0 Diagnostic Assessment to finish your full DJJ20263 diagnostic track.`;
  return `
  <div class="card-sync-progress">
    <div class="sync-info">
      <strong>📤 Submit Progress &amp; Score to Lecturer</strong>
      <span>Click to submit your Topic ${topicId}.0 completion progress and quiz score to your lecturer's Google Sheet.</span>
      <div id="sync-status-${topicId}" class="sync-status-msg"></div>
    </div>
    <button type="button" class="btn-send-progress" id="btn-sync-${topicId}">
      <span>📤 Submit Progress to Lecturer</span>
    </button>
  </div>
  <div class="card-sync-progress" style="margin-top:1rem; background:linear-gradient(135deg, #ECFDF5 0%, #EFF6FB 100%); border:2px solid #16A34A; border-left:6px solid #0B2A4A;">
    <div class="sync-info">
      <strong style="color:#0B2A4A;">🧭 Topic ${topicId}.0 End-of-Topic Diagnostic Assessment${nextTopic ? ` (Required to Unlock Topic ${nextTopic}.0)` : ''}</strong>
      <span style="color:#1E293B;">${gateText}</span>
      <div id="topic-diag-status-${topicId}" style="margin-top:0.35rem; font-size:0.82rem; font-weight:700; color:#1F5FA8;"></div>
    </div>
    <a href="topic${topicId}_diagnostic.html" id="btn-topic-diag-${topicId}" class="btn-send-progress" style="background:#0B2A4A; color:#FFE6A8; text-decoration:none; display:inline-flex; align-items:center; justify-content:center;">
      <span>🧭 Take Topic ${topicId}.0 Diagnostic &rarr;</span>
    </a>
  </div>`;
}

function formatSlideDeckBar(deckKey, pdfFile, label) {
  return `
  <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.75rem; background:#EFF6FB; border:1px solid #C9D3E0; border-left:4px solid #1E69AA; border-radius:8px; padding:0.75rem 1rem; margin-bottom:1.25rem;">
    <div style="font-size:0.9rem; color:#0B2A4A;">
      <strong>📄 Official Lecture Slides:</strong> ${label}
    </div>
    <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
      <a href="interactive_slides.html?deck=${deckKey}" class="sim-btn" style="background:#14304E; color:#FFFFFF; text-decoration:none; padding:6px 12px; font-size:0.84rem;">📡 Open in Live Slides (8K PDF)</a>
      <a href="assets/slides/${pdfFile}" download class="sim-btn" style="background:#E0A526; color:#0B2A4A; text-decoration:none; padding:6px 12px; font-size:0.84rem;">📥 Download PDF</a>
    </div>
  </div>`;
}

function formatResistorColorCodeLab(prefix = 'reslab') {
  const rows = [
    { key: 'black',  name: 'Black',  hex: '#111827', d1: null, d2: 0, d3: 0, mult: 0,  multLbl: '&times;1 &Omega; (10<sup>0</sup>)',   tol: null, tolLbl: '&mdash;' },
    { key: 'brown',  name: 'Brown',  hex: '#78350F', d1: 1,    d2: 1, d3: 1, mult: 1,  multLbl: '&times;10 &Omega; (10<sup>1</sup>)',  tol: 1,    tolLbl: '&plusmn;1%' },
    { key: 'red',    name: 'Red',    hex: '#DC2626', d1: 2,    d2: 2, d3: 2, mult: 2,  multLbl: '&times;100 &Omega; (10<sup>2</sup>)', tol: 2,    tolLbl: '&plusmn;2%' },
    { key: 'orange', name: 'Orange', hex: '#EA580C', d1: 3,    d2: 3, d3: 3, mult: 3,  multLbl: '&times;1 k&Omega; (10<sup>3</sup>)',  tol: null, tolLbl: '&mdash;' },
    { key: 'yellow', name: 'Yellow', hex: '#EAB308', d1: 4,    d2: 4, d3: 4, mult: 4,  multLbl: '&times;10 k&Omega; (10<sup>4</sup>)', tol: null, tolLbl: '&mdash;' },
    { key: 'green',  name: 'Green',  hex: '#16A34A', d1: 5,    d2: 5, d3: 5, mult: 5,  multLbl: '&times;100 k&Omega; (10<sup>5</sup>)',tol: 0.5,  tolLbl: '&plusmn;0.5%' },
    { key: 'blue',   name: 'Blue',   hex: '#2563EB', d1: 6,    d2: 6, d3: 6, mult: 6,  multLbl: '&times;1 M&Omega; (10<sup>6</sup>)',  tol: 0.25, tolLbl: '&plusmn;0.25%' },
    { key: 'violet', name: 'Violet', hex: '#7C3AED', d1: 7,    d2: 7, d3: 7, mult: 7,  multLbl: '&times;10 M&Omega; (10<sup>7</sup>)', tol: 0.1,  tolLbl: '&plusmn;0.1%' },
    { key: 'grey',   name: 'Grey',   hex: '#6B7280', d1: 8,    d2: 8, d3: 8, mult: null, multLbl: '&mdash;',                             tol: 0.05, tolLbl: '&plusmn;0.05%' },
    { key: 'white',  name: 'White',  hex: '#F8FAFC', d1: 9,    d2: 9, d3: 9, mult: null, multLbl: '&mdash;',                             tol: null, tolLbl: '&mdash;' },
    { key: 'gold',   name: 'Gold',   hex: '#C9A227', d1: null, d2: null, d3: null, mult: -1, multLbl: '&times;0.1 &Omega; (10<sup>&minus;1</sup>)', tol: 5,  tolLbl: '&plusmn;5%' },
    { key: 'silver', name: 'Silver', hex: '#94A3B8', d1: null, d2: null, d3: null, mult: -2, multLbl: '&times;0.01 &Omega; (10<sup>&minus;2</sup>)',tol: 10, tolLbl: '&plusmn;10%' }
  ];

  const tableRows = rows.map(r => {
    const btn = (band, val, label) => val === null
      ? `<span class="res-na">&mdash;</span>`
      : `<button type="button" class="res-pick-btn" data-band="${band}" data-val="${val}" data-color="${r.key}">${label}</button>`;
    return `
      <tr>
        <td class="res-swatch-cell"><span class="res-swatch" style="background:${r.hex};"></span>${r.name}</td>
        <td>${btn('b1', r.d1, r.d1)}</td>
        <td>${btn('b2', r.d2, r.d2)}</td>
        <td class="res-band3-col hidden-col">${btn('b3', r.d3, r.d3)}</td>
        <td>${btn('mult', r.mult, r.multLbl)}</td>
        <td>${btn('tol', r.tol, r.tolLbl)}</td>
      </tr>`;
  }).join('');

  return `
  <div class="res-lab-root" data-res-lab="${prefix}">
    <div class="res-lab-top">
      <div class="res-lab-top-title">🎨 Interactive Resistor Colour Code Table &amp; Component Simulator (IEC 60062)</div>
      <div class="res-mode-btns" role="group" aria-label="Resistor Band Mode">
        <button type="button" class="res-mode-btn active" data-mode="4">4-Band (Carbon Film)</button>
        <button type="button" class="res-mode-btn" data-mode="5">5-Band (Precision Metal)</button>
      </div>
    </div>
    <div class="res-lab-body">
      <!-- Clear "How to Read a Resistor" 4-Step Guide -->
      <div style="background:#EFF6FF; border:1px solid #93C5FD; border-left:4px solid #1F5FA8; border-radius:8px; padding:0.65rem 0.85rem; margin-bottom:0.85rem; font-size:0.84rem; color:#0B2A4A; line-height:1.5;">
        <strong>📖 How to Read a Resistor (4 Simple Steps):</strong>
        <strong>1. Orient:</strong> Hold the resistor with the <strong>Gold/Silver tolerance band (wider gap) on the RIGHT</strong>. &nbsp;
        <strong>2. Digits:</strong> Read Band 1 &amp; Band 2 (or 1–3 for 5-band) from left to right. &nbsp;
        <strong>3. Multiply:</strong> Multiply by the Multiplier band (<strong>&times;10<sup>n</sup> &Omega;</strong>). &nbsp;
        <strong>4. Tolerance:</strong> Apply the last band (<strong>&plusmn;%</strong>) to find the acceptable DMM range.
      </div>
      <!-- Live Interactive Axial Resistor SVG -->
      <div class="res-stage">
        <svg class="res-svg" viewBox="0 0 560 132" style="width:100%; max-width:540px; height:auto; display:block; margin:0 auto;" role="img" aria-label="Interactive Axial Resistor Component with Colour Bands">
          <defs>
            <linearGradient id="${prefix}-lead" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#E2E8F0"/>
              <stop offset="45%" stop-color="#94A3B8"/>
              <stop offset="100%" stop-color="#475569"/>
            </linearGradient>
            <linearGradient id="${prefix}-body4" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#FEF3C7"/>
              <stop offset="45%" stop-color="#F3D9A4"/>
              <stop offset="100%" stop-color="#C99E52"/>
            </linearGradient>
            <linearGradient id="${prefix}-body5" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#93C5FD"/>
              <stop offset="45%" stop-color="#60A5FA"/>
              <stop offset="100%" stop-color="#2563EB"/>
            </linearGradient>
          </defs>
          <!-- Metallic Axial Leads (split cleanly at body ends) -->
          <rect x="12" y="51" width="106" height="10" rx="3" fill="url(#${prefix}-lead)" stroke="#475569" stroke-width="1"/>
          <rect x="442" y="51" width="106" height="10" rx="3" fill="url(#${prefix}-lead)" stroke="#475569" stroke-width="1"/>
          <!-- Contoured Ceramic Resistor Body -->
          <path class="res-body-path" d="M 118,22 Q 118,14 134,14 L 166,14 Q 178,14 186,21 L 374,21 Q 382,14 394,14 L 426,14 Q 442,14 442,22 L 442,90 Q 442,98 426,98 L 394,98 Q 382,98 374,91 L 186,91 Q 178,98 166,98 L 134,98 Q 118,98 118,90 Z" fill="url(#${prefix}-body4)" stroke="#78350F" stroke-width="2.2"/>
          <!-- Top Gloss Highlight -->
          <path d="M 134,20 L 164,20 Q 176,20 184,26 L 376,26 Q 384,20 396,20 L 426,20" fill="none" stroke="rgba(255,255,255,0.65)" stroke-width="3.5" stroke-linecap="round"/>
          <!-- Interactive Colour Bands -->
          <rect class="res-svg-b1" x="150" y="15" width="22" height="82" rx="2" fill="#78350F" stroke="rgba(15,23,42,0.3)" stroke-width="1" style="cursor:pointer;"/>
          <rect class="res-svg-b2" x="206" y="22" width="22" height="68" rx="1" fill="#111827" stroke="rgba(15,23,42,0.3)" stroke-width="1" style="cursor:pointer;"/>
          <rect class="res-svg-b3" x="256" y="22" width="22" height="68" rx="1" fill="#111827" stroke="rgba(15,23,42,0.3)" stroke-width="1" style="cursor:pointer; display:none;"/>
          <rect class="res-svg-mult" x="262" y="22" width="22" height="68" rx="1" fill="#DC2626" stroke="rgba(15,23,42,0.3)" stroke-width="1" style="cursor:pointer;"/>
          <rect class="res-svg-tol" x="392" y="15" width="22" height="82" rx="2" fill="#C9A227" stroke="rgba(15,23,42,0.3)" stroke-width="1" style="cursor:pointer;"/>
          <!-- Callout Labels Beneath Each Band -->
          <g font-family="system-ui,-apple-system,sans-serif" font-size="11" font-weight="800" text-anchor="middle" fill="#0B2A4A">
            <text class="res-lbl-b1" x="161" y="118">1st: 1</text>
            <text class="res-lbl-b2" x="217" y="118">2nd: 0</text>
            <text class="res-lbl-b3" x="267" y="118" style="display:none;">3rd: 0</text>
            <text class="res-lbl-mult" x="273" y="118">Mult: &times;10&sup2;</text>
            <text class="res-lbl-tol" x="403" y="118">Tol: &plusmn;5%</text>
          </g>
        </svg>
        <div class="res-stage-hint">💡 <strong>Two-Way Interactive:</strong> Type a resistance value below to auto-paint the resistor, OR click any colour in the table (or click a band on the resistor) to decode its ohm value.</div>
      </div>

      <!-- Live Ohm Value Readout KPIs -->
      <div class="res-readout-bar">
        <div class="res-kpi">
          <div class="res-kpi-main res-out-nominal">1.00 k&Omega; &plusmn;5%</div>
          <div class="res-kpi-sub">Nominal Resistance &amp; Tolerance</div>
        </div>
        <div class="res-kpi" style="background:#1E3A8A;">
          <div class="res-kpi-main res-out-ohms">1,000 &Omega;</div>
          <div class="res-kpi-sub">Exact Base Value in Ohms (&Omega;)</div>
        </div>
        <div class="res-kpi" style="background:#14532D;">
          <div class="res-kpi-main res-out-range" style="font-size:1.12rem;">950.0 &Omega; &ndash; 1,050.0 &Omega;</div>
          <div class="res-kpi-sub">Acceptable Lab DMM Range</div>
        </div>
      </div>

      <!-- Value-to-Colour Input Panel -->
      <div class="res-val-panel">
        <div class="res-val-row">
          <div>
            <label for="${prefix}-val-num">Enter Resistance Value (Value &rarr; Colour)</label>
            <input type="number" id="${prefix}-val-num" class="res-val-num" value="1" min="0.01" max="999" step="any" style="width:130px;">
          </div>
          <div>
            <label for="${prefix}-val-unit">Unit</label>
            <select id="${prefix}-val-unit" class="res-val-unit">
              <option value="1">&Omega; (Ohms)</option>
              <option value="1000" selected>k&Omega; (Kilohms)</option>
              <option value="1000000">M&Omega; (Megohms)</option>
            </select>
          </div>
          <div>
            <label for="${prefix}-val-tol">Tolerance</label>
            <select id="${prefix}-val-tol" class="res-val-tol">
              <option value="1">Brown (&plusmn;1%)</option>
              <option value="2">Red (&plusmn;2%)</option>
              <option value="0.5">Green (&plusmn;0.5%)</option>
              <option value="5" selected>Gold (&plusmn;5%)</option>
              <option value="10">Silver (&plusmn;10%)</option>
            </select>
          </div>
          <div>
            <button type="button" class="sim-btn res-apply-val" style="background:#1F5FA8; color:#FFFFFF; font-weight:800; padding:0.5rem 0.95rem;">Apply Value &rarr; Paint Bands</button>
          </div>
        </div>
        <div class="res-presets">
          <span style="font-size:0.78rem; font-weight:800; color:#475569;">Common Lab Resistors:</span>
          <button type="button" class="res-preset-btn" data-ohms="220">220 &Omega; (LED)</button>
          <button type="button" class="res-preset-btn" data-ohms="330">330 &Omega;</button>
          <button type="button" class="res-preset-btn" data-ohms="1000">1 k&Omega;</button>
          <button type="button" class="res-preset-btn" data-ohms="4700">4.7 k&Omega;</button>
          <button type="button" class="res-preset-btn" data-ohms="10000">10 k&Omega; (Pull-Up)</button>
          <button type="button" class="res-preset-btn" data-ohms="100000">100 k&Omega;</button>
          <button type="button" class="res-preset-btn" data-ohms="1000000">1 M&Omega;</button>
        </div>
        <div class="res-val-msg" style="font-size:0.8rem; color:#B45309; font-weight:700; margin-top:0.45rem; min-height:1rem;"></div>
      </div>

      <!-- Vertical Step-by-Step Formula Working -->
      <div class="res-working-box"></div>

      <!-- Interactive Colour Code Reference Table -->
      <div class="res-table-wrap">
        <table class="res-cc-table">
          <thead>
            <tr>
              <th style="text-align:left; padding-left:0.65rem;">Colour</th>
              <th>Band 1<br><span style="font-weight:400; font-size:0.72rem;">(1st Digit)</span></th>
              <th>Band 2<br><span style="font-weight:400; font-size:0.72rem;">(2nd Digit)</span></th>
              <th class="res-band3-col hidden-col">Band 3<br><span style="font-weight:400; font-size:0.72rem;">(3rd Digit)</span></th>
              <th>Multiplier<br><span style="font-weight:400; font-size:0.72rem;">(&times;10<sup>n</sup>)</span></th>
              <th>Tolerance<br><span style="font-weight:400; font-size:0.72rem;">(&plusmn;%)</span></th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>
      </div>
    </div>
  </div>`;
}

function formatCapacitorCodeLab(prefix = 'caplab') {
  const digitRows = [
    { d: 0, mult: 0, multLbl: '&times;1 pF (10<sup>0</sup>)',       tolCode: 'F', tolVal: 1,  tolLbl: 'F (&plusmn;1%)' },
    { d: 1, mult: 1, multLbl: '&times;10 pF (10<sup>1</sup>)',      tolCode: 'G', tolVal: 2,  tolLbl: 'G (&plusmn;2%)' },
    { d: 2, mult: 2, multLbl: '&times;100 pF (10<sup>2</sup>)',     tolCode: 'J', tolVal: 5,  tolLbl: 'J (&plusmn;5%)' },
    { d: 3, mult: 3, multLbl: '&times;1,000 pF = 1 nF (10<sup>3</sup>)', tolCode: 'K', tolVal: 10, tolLbl: 'K (&plusmn;10%)' },
    { d: 4, mult: 4, multLbl: '&times;10,000 pF = 10 nF (10<sup>4</sup>)', tolCode: 'M', tolVal: 20, tolLbl: 'M (&plusmn;20%)' },
    { d: 5, mult: 5, multLbl: '&times;100,000 pF = 100 nF (10<sup>5</sup>)', tolCode: null, tolVal: null, tolLbl: '&mdash;' },
    { d: 6, mult: 6, multLbl: '&times;1,000,000 pF = 1 &mu;F (10<sup>6</sup>)', tolCode: null, tolVal: null, tolLbl: '&mdash;' },
    { d: 7, mult: null, multLbl: '&mdash;', tolCode: null, tolVal: null, tolLbl: '&mdash;' },
    { d: 8, mult: null, multLbl: '&mdash;', tolCode: null, tolVal: null, tolLbl: '&mdash;' },
    { d: 9, mult: null, multLbl: '&mdash;', tolCode: null, tolVal: null, tolLbl: '&mdash;' }
  ];

  const tableRows = digitRows.map(r => {
    const btn = (part, val, label) => val === null
      ? `<span class="res-na">&mdash;</span>`
      : `<button type="button" class="res-pick-btn cap-pick-btn" data-part="${part}" data-val="${val}">${label}</button>`;
    return `
      <tr>
        <td style="font-weight:800; color:#0B2A4A;">${r.d}</td>
        <td>${r.d === 0 ? '<span class="res-na">&mdash;</span>' : btn('d1', r.d, r.d)}</td>
        <td>${btn('d2', r.d, r.d)}</td>
        <td>${btn('mult', r.mult, r.multLbl)}</td>
        <td>${r.tolCode ? `<button type="button" class="res-pick-btn cap-pick-btn" data-part="tol" data-val="${r.tolCode}">${r.tolLbl}</button>` : '<span class="res-na">&mdash;</span>'}</td>
      </tr>`;
  }).join('');

  return `
  <div class="res-lab-root cap-lab-root" data-cap-lab="${prefix}">
    <div class="res-lab-top" style="background:linear-gradient(135deg,#0F4C5C 0%,#0E7490 100%);">
      <div class="res-lab-top-title">🔋 Interactive Capacitor Code Table &amp; Component Simulator (Ceramic EIA 3-Digit &amp; Electrolytic)</div>
      <div class="res-mode-btns" role="group" aria-label="Capacitor Type Mode">
        <button type="button" class="res-mode-btn cap-mode-btn active" data-mode="ceramic">Ceramic Disc (3-Digit EIA)</button>
        <button type="button" class="res-mode-btn cap-mode-btn" data-mode="electro">Electrolytic (Polarised &mu;F)</button>
      </div>
    </div>
    <div class="res-lab-body">
      <!-- Clear "How to Read a Capacitor" Guide -->
      <div style="background:#ECFEFF; border:1px solid #67E8F9; border-left:4px solid #0E7490; border-radius:8px; padding:0.65rem 0.85rem; margin-bottom:0.85rem; font-size:0.84rem; color:#0B2A4A; line-height:1.5;">
        <strong>📖 How to Read a Capacitor:</strong>
        <strong>Ceramic Disc (3-Digit EIA, e.g. <code>104K</code>):</strong> Take the <strong>1st &amp; 2nd digits</strong> (<code>10</code>), add the <strong>3rd digit number of zeros</strong> (<code>4</code> zeros &rarr; <code>100,000 pF</code>), convert to nF (&divide;1,000 = <code>100 nF</code>) or &mu;F (&divide;1,000,000 = <code>0.1 &mu;F</code>), and read the letter for tolerance (<code>J=&plusmn;5%, K=&plusmn;10%, M=&plusmn;20%</code>). &nbsp;
        <strong>Electrolytic:</strong> Read <strong>&mu;F</strong> and <strong>V DC</strong> directly; the <strong>grey stripe &amp; shorter leg = Negative (&minus;)</strong>.
      </div>
      <!-- Live Interactive Capacitor SVG -->
      <div class="res-stage">
        <!-- Ceramic Disc SVG -->
        <svg class="cap-svg-ceramic" viewBox="0 0 420 155" style="width:100%; max-width:390px; height:auto; display:block; margin:0 auto;" role="img" aria-label="Interactive Ceramic Disc Capacitor Component">
          <defs>
            <radialGradient id="${prefix}-disc" cx="38%" cy="32%" r="65%">
              <stop offset="0%" stop-color="#FDBA74"/>
              <stop offset="55%" stop-color="#EA580C"/>
              <stop offset="100%" stop-color="#9A3412"/>
            </radialGradient>
            <linearGradient id="${prefix}-clead" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#94A3B8"/>
              <stop offset="50%" stop-color="#E2E8F0"/>
              <stop offset="100%" stop-color="#64748B"/>
            </linearGradient>
          </defs>
          <!-- Two bottom metallic leads (non-polarised, equal length) -->
          <rect x="182" y="102" width="7" height="44" rx="2" fill="url(#${prefix}-clead)" stroke="#475569" stroke-width="1"/>
          <rect x="231" y="102" width="7" height="44" rx="2" fill="url(#${prefix}-clead)" stroke="#475569" stroke-width="1"/>
          <!-- Epoxy lead shoulders -->
          <ellipse cx="185" cy="102" rx="8" ry="6" fill="#C2410C"/>
          <ellipse cx="235" cy="102" rx="8" ry="6" fill="#C2410C"/>
          <!-- Ceramic Disc Body -->
          <circle cx="210" cy="60" r="48" fill="url(#${prefix}-disc)" stroke="#7C2D12" stroke-width="2.5"/>
          <ellipse cx="194" cy="40" rx="18" ry="10" fill="rgba(255,255,255,0.22)" transform="rotate(-25 194 40)"/>
          <!-- Printed 3-Digit EIA Code + Tolerance Letter -->
          <text class="cap-disc-code" x="210" y="64" text-anchor="middle" font-family="monospace,sans-serif" font-size="25" font-weight="900" fill="#1E1B18" letter-spacing="1.5">104K</text>
          <line x1="178" y1="74" x2="242" y2="74" stroke="#1E1B18" stroke-width="2"/>
          <text x="210" y="90" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10" font-weight="800" fill="#1E1B18">50V CERAMIC</text>
          <!-- Side Callout Annotations -->
          <g font-family="system-ui,sans-serif" font-size="11" font-weight="700" fill="#0B2A4A">
            <text x="86" y="46" text-anchor="end">Non-Polarised</text>
            <text x="86" y="62" text-anchor="end" font-size="10" fill="#475569">(Insert either way)</text>
            <text x="334" y="46" text-anchor="start">Base Unit = pF</text>
            <text x="334" y="62" text-anchor="start" font-size="10" fill="#475569">(10&#8315;&sup1;&sup2; Farad)</text>
          </g>
        </svg>

        <!-- Electrolytic Cylindrical SVG (hidden initially) -->
        <svg class="cap-svg-electro" viewBox="0 0 420 158" style="width:100%; max-width:390px; height:auto; display:none; margin:0 auto;" role="img" aria-label="Interactive Polarised Electrolytic Capacitor Component">
          <defs>
            <linearGradient id="${prefix}-ebody" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#1E3A8A"/>
              <stop offset="35%" stop-color="#2563EB"/>
              <stop offset="72%" stop-color="#1D4ED8"/>
              <stop offset="100%" stop-color="#172554"/>
            </linearGradient>
          </defs>
          <!-- Positive longer lead (left) and Negative shorter lead (right) -->
          <rect x="180" y="106" width="7" height="46" rx="2" fill="#94A3B8" stroke="#475569" stroke-width="1"/>
          <rect x="233" y="106" width="7" height="34" rx="2" fill="#94A3B8" stroke="#475569" stroke-width="1"/>
          <text x="166" y="144" font-size="15" font-weight="900" fill="#DC2626">+</text>
          <text x="248" y="138" font-size="16" font-weight="900" fill="#1E293B">&minus;</text>
          <!-- Aluminium Can Top -->
          <ellipse cx="210" cy="22" rx="46" ry="10" fill="#CBD5E1" stroke="#475569" stroke-width="1.8"/>
          <!-- Cylindrical Body -->
          <path d="M 164,22 L 164,100 A 46,10 0 0 0 256,100 L 256,22 A 46,10 0 0 1 164,22 Z" fill="url(#${prefix}-ebody)" stroke="#0F172A" stroke-width="2"/>
          <!-- Negative Metallic Stripe on Right -->
          <rect x="234" y="25" width="16" height="78" fill="#E2E8F0" opacity="0.92"/>
          <g font-family="system-ui,sans-serif" font-size="13" font-weight="900" fill="#0F172A" text-anchor="middle">
            <text x="242" y="45">&minus;</text>
            <text x="242" y="68">&minus;</text>
            <text x="242" y="91">&minus;</text>
          </g>
          <!-- Printed Capacitance & Voltage Rating -->
          <text class="cap-el-val" x="198" y="58" text-anchor="middle" font-family="system-ui,sans-serif" font-size="17" font-weight="900" fill="#FFFFFF">100 &mu;F</text>
          <text class="cap-el-volt" x="198" y="80" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" font-weight="800" fill="#FFE6A8">25 V DC</text>
          <!-- Callout Annotations -->
          <g font-family="system-ui,sans-serif" font-size="11" font-weight="700">
            <text x="148" y="64" text-anchor="end" fill="#DC2626">Long Lead = (+)</text>
            <text x="148" y="79" text-anchor="end" font-size="10" fill="#475569">Anode</text>
            <text x="272" y="64" text-anchor="start" fill="#0B2A4A">Grey Stripe = (&minus;)</text>
            <text x="272" y="79" text-anchor="start" font-size="10" fill="#475569">Short Lead / Cathode</text>
          </g>
        </svg>

        <div class="res-stage-hint">💡 <strong>Two-Way Interactive:</strong> Enter a capacitance value below to print the code onto the capacitor, OR click digits in the EIA code table to decode pF / nF / &mu;F!</div>
      </div>

      <!-- Live Capacitance Readout KPIs -->
      <div class="res-readout-bar">
        <div class="res-kpi" style="background:#0F4C5C;">
          <div class="res-kpi-main cap-out-code">104K</div>
          <div class="res-kpi-sub cap-out-code-sub">Printed Ceramic EIA Code</div>
        </div>
        <div class="res-kpi" style="background:#1E3A8A;">
          <div class="res-kpi-main cap-out-main">100 nF (0.10 &mu;F)</div>
          <div class="res-kpi-sub">Standard Engineering Value</div>
        </div>
        <div class="res-kpi" style="background:#14532D;">
          <div class="res-kpi-main cap-out-extra" style="font-size:1.12rem;">100,000 pF &plusmn;10%</div>
          <div class="res-kpi-sub cap-out-extra-sub">Base Picofarads &amp; Tolerance</div>
        </div>
      </div>

      <!-- Value-to-Code Input Panel -->
      <div class="res-val-panel">
        <div class="res-val-row">
          <div>
            <label for="${prefix}-val-num">Enter Capacitance Value (Value &rarr; Code)</label>
            <input type="number" id="${prefix}-val-num" class="cap-val-num" value="100" min="1" max="10000" step="any" style="width:130px;">
          </div>
          <div>
            <label for="${prefix}-val-unit">Unit</label>
            <select id="${prefix}-val-unit" class="cap-val-unit">
              <option value="1">pF (Picofarads)</option>
              <option value="1000" selected>nF (Nanofarads)</option>
              <option value="1000000">&mu;F (Microfarads)</option>
            </select>
          </div>
          <div class="cap-volt-wrap" style="display:none;">
            <label for="${prefix}-val-volt">Voltage Rating</label>
            <select id="${prefix}-val-volt" class="cap-val-volt">
              <option value="16">16 V DC</option>
              <option value="25" selected>25 V DC</option>
              <option value="35">35 V DC</option>
              <option value="50">50 V DC</option>
            </select>
          </div>
          <div>
            <button type="button" class="sim-btn cap-apply-val" style="background:#0E7490; color:#FFFFFF; font-weight:800; padding:0.5rem 0.95rem;">Apply Value &rarr; Print Code</button>
          </div>
        </div>
        <div class="res-presets cap-presets-ceramic">
          <span style="font-size:0.78rem; font-weight:800; color:#475569;">Common Ceramic Codes:</span>
          <button type="button" class="res-preset-btn cap-preset-btn" data-pf="100">101 (100 pF)</button>
          <button type="button" class="res-preset-btn cap-preset-btn" data-pf="1000">102 (1 nF)</button>
          <button type="button" class="res-preset-btn cap-preset-btn" data-pf="10000">103 (10 nF)</button>
          <button type="button" class="res-preset-btn cap-preset-btn" data-pf="47000">473 (47 nF)</button>
          <button type="button" class="res-preset-btn cap-preset-btn" data-pf="100000">104 (100 nF / 0.1 &mu;F)</button>
          <button type="button" class="res-preset-btn cap-preset-btn" data-pf="470000">474 (470 nF / 0.47 &mu;F)</button>
        </div>
        <div class="res-presets cap-presets-electro" style="display:none;">
          <span style="font-size:0.78rem; font-weight:800; color:#475569;">Common Electrolytic Values:</span>
          <button type="button" class="res-preset-btn cap-el-preset" data-uf="1">1 &mu;F</button>
          <button type="button" class="res-preset-btn cap-el-preset" data-uf="10">10 &mu;F</button>
          <button type="button" class="res-preset-btn cap-el-preset" data-uf="47">47 &mu;F</button>
          <button type="button" class="res-preset-btn cap-el-preset" data-uf="100">100 &mu;F</button>
          <button type="button" class="res-preset-btn cap-el-preset" data-uf="470">470 &mu;F</button>
          <button type="button" class="res-preset-btn cap-el-preset" data-uf="1000">1000 &mu;F (Filter)</button>
          <button type="button" class="res-preset-btn cap-el-preset" data-uf="2200">2200 &mu;F (PSU)</button>
        </div>
        <div class="cap-val-msg" style="font-size:0.8rem; color:#B45309; font-weight:700; margin-top:0.45rem; min-height:1rem;"></div>
      </div>

      <!-- Vertical Step-by-Step Working -->
      <div class="cap-working-box"></div>

      <!-- Interactive 3-Digit Ceramic Code Table -->
      <div class="res-table-wrap cap-table-wrap">
        <table class="res-cc-table">
          <thead>
            <tr>
              <th>Digit</th>
              <th>1st Digit</th>
              <th>2nd Digit</th>
              <th>3rd Digit Multiplier<br><span style="font-weight:400; font-size:0.72rem;">(&times;10<sup>n</sup> pF)</span></th>
              <th>Tolerance Letter<br><span style="font-weight:400; font-size:0.72rem;">(Optional 4th Char)</span></th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>
      </div>
    </div>
  </div>`;
}

function formatInductorCodeLab(prefix = 'indlab') {
  const codeRows = [
    { d: '0', c1: null, c2: '0', mult: 0,  multLbl: '&times;1 &mu;H (10<sup>0</sup>)',           tol: 'J', tolLbl: 'J (&plusmn;5%)' },
    { d: '1', c1: '1',  c2: '1', mult: 1,  multLbl: '&times;10 &mu;H (10<sup>1</sup>)',          tol: 'K', tolLbl: 'K (&plusmn;10%)' },
    { d: '2', c1: '2',  c2: '2', mult: 2,  multLbl: '&times;100 &mu;H (10<sup>2</sup>)',         tol: 'M', tolLbl: 'M (&plusmn;20%)' },
    { d: '3', c1: '3',  c2: '3', mult: 3,  multLbl: '&times;1,000 &mu;H = 1 mH (10<sup>3</sup>)',tol: 'F', tolLbl: 'F (&plusmn;1%)' },
    { d: '4', c1: '4',  c2: '4', mult: 4,  multLbl: '&times;10 mH (10<sup>4</sup> &mu;H)',       tol: 'G', tolLbl: 'G (&plusmn;2%)' },
    { d: '5', c1: '5',  c2: '5', mult: null, multLbl: '&mdash;', tol: null, tolLbl: '&mdash;' },
    { d: '6', c1: '6',  c2: '6', mult: null, multLbl: '&mdash;', tol: null, tolLbl: '&mdash;' },
    { d: '7', c1: '7',  c2: '7', mult: null, multLbl: '&mdash;', tol: null, tolLbl: '&mdash;' },
    { d: '8', c1: '8',  c2: '8', mult: null, multLbl: '&mdash;', tol: null, tolLbl: '&mdash;' },
    { d: '9', c1: '9',  c2: '9', mult: null, multLbl: '&mdash;', tol: null, tolLbl: '&mdash;' },
    { d: 'R (Decimal)', c1: null, c2: 'R', mult: -1, multLbl: 'Decimal Point (e.g. 4R7 = 4.7 &mu;H)', tol: null, tolLbl: '&mdash;' }
  ];

  const drumTableRows = codeRows.map(r => {
    const btn = (part, val, label) => val === null
      ? `<span class="res-na">&mdash;</span>`
      : `<button type="button" class="res-pick-btn ind-code-btn" data-part="${part}" data-val="${val}">${label}</button>`;
    return `
      <tr>
        <td style="font-weight:800; color:#0B2A4A;">${r.d}</td>
        <td>${btn('d1', r.c1, r.c1)}</td>
        <td>${btn('d2', r.c2, r.c2 === 'R' ? 'R (decimal)' : r.c2)}</td>
        <td>${btn('mult', r.mult, r.multLbl)}</td>
        <td>${r.tol ? `<button type="button" class="res-pick-btn ind-code-btn" data-part="tol" data-val="${r.tol}">${r.tolLbl}</button>` : '<span class="res-na">&mdash;</span>'}</td>
      </tr>`;
  }).join('');

  const axialRows = [
    { key: 'black',  name: 'Black',  hex: '#111827', d1: 0,    d2: 0,    mult: 0,    multLbl: '&times;1 &mu;H (10<sup>0</sup>)',    tol: null, tolLbl: '&mdash;' },
    { key: 'brown',  name: 'Brown',  hex: '#78350F', d1: 1,    d2: 1,    mult: 1,    multLbl: '&times;10 &mu;H (10<sup>1</sup>)',   tol: 1,    tolLbl: '&plusmn;1%' },
    { key: 'red',    name: 'Red',    hex: '#DC2626', d1: 2,    d2: 2,    mult: 2,    multLbl: '&times;100 &mu;H (10<sup>2</sup>)',  tol: 2,    tolLbl: '&plusmn;2%' },
    { key: 'orange', name: 'Orange', hex: '#EA580C', d1: 3,    d2: 3,    mult: 3,    multLbl: '&times;1,000 &mu;H = 1 mH',            tol: null, tolLbl: '&mdash;' },
    { key: 'yellow', name: 'Yellow', hex: '#EAB308', d1: 4,    d2: 4,    mult: 4,    multLbl: '&times;10 mH (10<sup>4</sup> &mu;H)',tol: null, tolLbl: '&mdash;' },
    { key: 'green',  name: 'Green',  hex: '#16A34A', d1: 5,    d2: 5,    mult: null, multLbl: '&mdash;',                            tol: null, tolLbl: '&mdash;' },
    { key: 'blue',   name: 'Blue',   hex: '#2563EB', d1: 6,    d2: 6,    mult: null, multLbl: '&mdash;',                            tol: null, tolLbl: '&mdash;' },
    { key: 'violet', name: 'Violet', hex: '#7C3AED', d1: 7,    d2: 7,    mult: null, multLbl: '&mdash;',                            tol: null, tolLbl: '&mdash;' },
    { key: 'grey',   name: 'Grey',   hex: '#6B7280', d1: 8,    d2: 8,    mult: null, multLbl: '&mdash;',                            tol: null, tolLbl: '&mdash;' },
    { key: 'white',  name: 'White',  hex: '#F8FAFC', d1: 9,    d2: 9,    mult: null, multLbl: '&mdash;',                            tol: null, tolLbl: '&mdash;' },
    { key: 'gold',   name: 'Gold',   hex: '#C9A227', d1: null, d2: 'R',  mult: -1,   multLbl: '&times;0.1 &mu;H / Decimal Point',   tol: 5,    tolLbl: '&plusmn;5%' },
    { key: 'silver', name: 'Silver', hex: '#94A3B8', d1: null, d2: null, mult: null, multLbl: 'Double-Width MIL-Spec ID Band',      tol: 10,   tolLbl: '&plusmn;10%' }
  ];

  const axialTableRows = axialRows.map(r => {
    const btn = (band, val, label) => val === null
      ? `<span class="res-na">&mdash;</span>`
      : `<button type="button" class="res-pick-btn ind-ax-btn" data-band="${band}" data-val="${val}" data-color="${r.key}">${label}</button>`;
    return `
      <tr>
        <td class="res-swatch-cell"><span class="res-swatch" style="background:${r.hex};"></span>${r.name}</td>
        <td>${btn('b1', r.d1, r.d1)}</td>
        <td>${btn('b2', r.d2, r.d2 === 'R' ? 'Decimal (.)' : r.d2)}</td>
        <td>${btn('mult', r.mult, r.multLbl)}</td>
        <td>${btn('tol', r.tol, r.tolLbl)}</td>
      </tr>`;
  }).join('');

  return `
  <div class="res-lab-root ind-lab-root" data-ind-lab="${prefix}">
    <div class="res-lab-top" style="background:linear-gradient(135deg,#14532D 0%,#15803D 100%);">
      <div class="res-lab-top-title">🧲 Interactive Inductor Reading &amp; Winding Simulator (Drum 3-Digit, Coil Formula &amp; MIL Axial)</div>
      <div class="res-mode-btns" role="group" aria-label="Inductor Identification Method">
        <button type="button" class="res-mode-btn ind-mode-btn active" data-mode="drum">1. Copper Drum / SMD Code</button>
        <button type="button" class="res-mode-btn ind-mode-btn" data-mode="coil">2. Coil Geometry (L = &mu;N&sup2;A/l)</button>
        <button type="button" class="res-mode-btn ind-mode-btn" data-mode="axial">3. MIL Axial Colour Code</button>
      </div>
    </div>
    <div class="res-lab-body">
      <!-- Clear "How to Read an Inductor" Guide -->
      <div style="background:#F0FDF4; border:1px solid #86EFAC; border-left:4px solid #15803D; border-radius:8px; padding:0.65rem 0.85rem; margin-bottom:0.85rem; font-size:0.84rem; color:#0B2A4A; line-height:1.5;">
        <strong>📖 How to Determine an Inductor&rsquo;s Value (Different from a Resistor!):</strong>
        <strong>1. Drum / SMD 3-Digit Code (Most Common):</strong> Base unit is <strong>&mu;H</strong>. First 2 digits = value, 3rd digit = zeros (<code>101 = 10 &times; 10&sup1; = 100 &mu;H</code>); letter <strong><code>R</code> = decimal point</strong> (<code>4R7 = 4.7 &mu;H</code>). &nbsp;
        <strong>2. Unmarked Copper Coil:</strong> Calculate from physical turns &amp; core using <strong>L = &mu;<sub>0</sub>&mu;<sub>r</sub>N&sup2;A / l</strong> (or measure with an LCR meter). &nbsp;
        <strong>3. MIL Axial Colour Code:</strong> Identified by a <strong>double-width Silver band</strong> on the left, base unit <strong>&mu;H</strong>, and <strong>Gold = decimal point</strong>!
      </div>

      <!-- Live Interactive Inductor Visual Stage -->
      <div class="res-stage">
        <!-- MODE 1 (DEFAULT): Realistic Copper-Wound Ferrite Drum Inductor SVG -->
        <svg class="ind-svg-drum" viewBox="0 0 460 162" style="width:100%; max-width:430px; height:auto; display:block; margin:0 auto;" role="img" aria-label="Interactive Copper-Wound Ferrite Drum Inductor with Printed 3-Digit Code">
          <defs>
            <linearGradient id="${prefix}-ferrite" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#1E293B"/>
              <stop offset="45%" stop-color="#475569"/>
              <stop offset="100%" stop-color="#0F172A"/>
            </linearGradient>
            <linearGradient id="${prefix}-copper" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#9A3412"/>
              <stop offset="35%" stop-color="#F97316"/>
              <stop offset="65%" stop-color="#FB923C"/>
              <stop offset="100%" stop-color="#7C2D12"/>
            </linearGradient>
          </defs>
          <!-- Two Radial Wire Leads -->
          <rect x="196" y="116" width="7" height="36" rx="2" fill="#94A3B8" stroke="#475569" stroke-width="1"/>
          <rect x="257" y="116" width="7" height="36" rx="2" fill="#94A3B8" stroke="#475569" stroke-width="1"/>
          <!-- Bottom Ferrite Flange -->
          <rect x="166" y="102" width="128" height="16" rx="5" fill="url(#${prefix}-ferrite)" stroke="#0F172A" stroke-width="2"/>
          <!-- Visible Copper Wire Windings Around Core -->
          <g stroke="#7C2D12" stroke-width="1.2">
            <rect x="178" y="48" width="104" height="9" rx="4" fill="url(#${prefix}-copper)"/>
            <rect x="178" y="57" width="104" height="9" rx="4" fill="url(#${prefix}-copper)"/>
            <rect x="178" y="66" width="104" height="9" rx="4" fill="url(#${prefix}-copper)"/>
            <rect x="178" y="75" width="104" height="9" rx="4" fill="url(#${prefix}-copper)"/>
            <rect x="178" y="84" width="104" height="9" rx="4" fill="url(#${prefix}-copper)"/>
            <rect x="178" y="93" width="104" height="9" rx="4" fill="url(#${prefix}-copper)"/>
          </g>
          <!-- Top Ferrite Cap with Printed 3-Digit Code -->
          <rect x="166" y="16" width="128" height="34" rx="7" fill="url(#${prefix}-ferrite)" stroke="#0F172A" stroke-width="2"/>
          <text class="ind-drum-code" x="230" y="40" text-anchor="middle" font-family="monospace,sans-serif" font-size="23" font-weight="900" fill="#F8FAFC" letter-spacing="3">101K</text>
          <!-- Callout Annotations -->
          <g font-family="system-ui,sans-serif" font-size="11" font-weight="700" fill="#0B2A4A">
            <text x="154" y="37" text-anchor="end">Printed Code</text>
            <text x="154" y="51" text-anchor="end" font-size="10" fill="#475569">(Base Unit = &mu;H)</text>
            <text x="154" y="80" text-anchor="end" fill="#C2410C">Enamelled Copper</text>
            <text x="154" y="94" text-anchor="end" font-size="10" fill="#475569">Coil Windings</text>
            <text x="306" y="37" text-anchor="start">Ferrite Drum Core</text>
            <text x="306" y="51" text-anchor="start" font-size="10" fill="#475569">(High &mu;r concentrates flux)</text>
            <text x="306" y="80" text-anchor="start">Non-Polarised</text>
            <text x="306" y="94" text-anchor="start" font-size="10" fill="#475569">(Insert either way)</text>
          </g>
        </svg>

        <!-- MODE 2: Physical Solenoid Copper Coil Geometry SVG (hidden initially) -->
        <svg class="ind-svg-coil" viewBox="0 0 540 148" style="width:100%; max-width:520px; height:auto; display:none; margin:0 auto;" role="img" aria-label="Interactive Copper Solenoid Coil Geometry Visual">
          <rect class="ind-coil-core" x="108" y="44" width="324" height="52" rx="8" fill="#64748B" stroke="#1E293B" stroke-width="2"/>
          <g class="ind-coil-windings"></g>
          <text class="ind-coil-caption" x="270" y="132" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11.5" font-weight="800" fill="#0B2A4A">N = 50 turns | Ferrite Core (&mu;r = 500) | A = 50 mm&sup2; | l = 25 mm</text>
        </svg>

        <!-- MODE 3: Axial MIL-Spec 5-Band Inductor SVG (Double-Width Silver Band on Left!) -->
        <svg class="ind-svg-axial" viewBox="0 0 560 132" style="width:100%; max-width:540px; height:auto; display:none; margin:0 auto;" role="img" aria-label="Interactive MIL-Spec Axial Inductor with Double-Width Silver Identifier Band">
          <defs>
            <linearGradient id="${prefix}-ilead" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#E2E8F0"/><stop offset="50%" stop-color="#94A3B8"/><stop offset="100%" stop-color="#475569"/>
            </linearGradient>
            <linearGradient id="${prefix}-ibody" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#86EFAC"/><stop offset="50%" stop-color="#4ADE80"/><stop offset="100%" stop-color="#15803D"/>
            </linearGradient>
          </defs>
          <rect x="12" y="51" width="106" height="10" rx="3" fill="url(#${prefix}-ilead)" stroke="#475569" stroke-width="1"/>
          <rect x="442" y="51" width="106" height="10" rx="3" fill="url(#${prefix}-ilead)" stroke="#475569" stroke-width="1"/>
          <rect x="118" y="16" width="324" height="80" rx="22" fill="url(#${prefix}-ibody)" stroke="#14532D" stroke-width="2.4"/>
          <!-- Double-Width Silver MIL-Spec Identifier Band on Left -->
          <rect x="140" y="17" width="36" height="78" fill="#CBD5E1" stroke="#475569" stroke-width="1.2"/>
          <rect class="ind-svg-b1" x="200" y="17" width="20" height="78" fill="#78350F" stroke="rgba(15,23,42,0.3)" stroke-width="1" style="cursor:pointer;"/>
          <rect class="ind-svg-b2" x="246" y="17" width="20" height="78" fill="#111827" stroke="rgba(15,23,42,0.3)" stroke-width="1" style="cursor:pointer;"/>
          <rect class="ind-svg-mult" x="292" y="17" width="20" height="78" fill="#78350F" stroke="rgba(15,23,42,0.3)" stroke-width="1" style="cursor:pointer;"/>
          <rect class="ind-svg-tol" x="386" y="17" width="20" height="78" fill="#94A3B8" stroke="rgba(15,23,42,0.3)" stroke-width="1" style="cursor:pointer;"/>
          <g font-family="system-ui,-apple-system,sans-serif" font-size="10.5" font-weight="800" text-anchor="middle" fill="#0B2A4A">
            <text x="158" y="118" fill="#475569">MIL ID</text>
            <text class="ind-lbl-b1" x="210" y="118">1st: 1</text>
            <text class="ind-lbl-b2" x="256" y="118">2nd: 0</text>
            <text class="ind-lbl-mult" x="302" y="118">Mult: &times;10&sup1;</text>
            <text class="ind-lbl-tol" x="396" y="118">Tol: &plusmn;10%</text>
          </g>
        </svg>
      </div>

      <!-- Live Inductance Readout KPIs -->
      <div class="res-readout-bar">
        <div class="res-kpi" style="background:#14532D;">
          <div class="res-kpi-main ind-out-nominal">100 &mu;H &plusmn;10%</div>
          <div class="res-kpi-sub">Nominal Inductance &amp; Tolerance</div>
        </div>
        <div class="res-kpi" style="background:#1E3A8A;">
          <div class="res-kpi-main ind-out-henry">0.100 mH (1.0 &times; 10<sup>&minus;4</sup> H)</div>
          <div class="res-kpi-sub">Converted Value in mH &amp; Henry (H)</div>
        </div>
        <div class="res-kpi" style="background:#0B2A4A;">
          <div class="res-kpi-main ind-out-code" style="font-size:1.25rem;">Code: 101K</div>
          <div class="res-kpi-sub ind-out-range">Lab Range: 90.0 &mu;H &ndash; 110.0 &mu;H</div>
        </div>
      </div>

      <!-- Value-to-Code Input Panel (Shown in Drum & Axial Modes) -->
      <div class="res-val-panel ind-val-panel">
        <div class="res-val-row">
          <div>
            <label for="${prefix}-val-num">Enter Inductance Value (Value &rarr; Code)</label>
            <input type="number" id="${prefix}-val-num" class="ind-val-num" value="100" min="0.1" max="99000" step="any" style="width:130px;">
          </div>
          <div>
            <label for="${prefix}-val-unit">Unit</label>
            <select id="${prefix}-val-unit" class="ind-val-unit">
              <option value="1" selected>&mu;H (Microhenries)</option>
              <option value="1000">mH (Millihenries)</option>
            </select>
          </div>
          <div>
            <button type="button" class="sim-btn ind-apply-val" style="background:#15803D; color:#FFFFFF; font-weight:800; padding:0.5rem 0.95rem;">Apply Value &rarr; Update Inductor</button>
          </div>
        </div>
        <div class="res-presets">
          <span style="font-size:0.78rem; font-weight:800; color:#475569;">Common Lab Inductors:</span>
          <button type="button" class="res-preset-btn ind-preset-btn" data-uh="2.2">2.2 &mu;H (2R2)</button>
          <button type="button" class="res-preset-btn ind-preset-btn" data-uh="4.7">4.7 &mu;H (4R7)</button>
          <button type="button" class="res-preset-btn ind-preset-btn" data-uh="10">10 &mu;H (100)</button>
          <button type="button" class="res-preset-btn ind-preset-btn" data-uh="47">47 &mu;H (470)</button>
          <button type="button" class="res-preset-btn ind-preset-btn" data-uh="100">100 &mu;H (101)</button>
          <button type="button" class="res-preset-btn ind-preset-btn" data-uh="470">470 &mu;H (471)</button>
          <button type="button" class="res-preset-btn ind-preset-btn" data-uh="1000">1 mH (102)</button>
          <button type="button" class="res-preset-btn ind-preset-btn" data-uh="10000">10 mH (103)</button>
        </div>
        <div class="ind-val-msg" style="font-size:0.8rem; color:#B45309; font-weight:700; margin-top:0.45rem; min-height:1rem;"></div>
      </div>

      <!-- Physical Coil Geometry Controls (Shown in Mode 2: Coil Formula) -->
      <div class="res-val-panel ind-coil-panel" style="display:none;">
        <div class="res-val-row">
          <div>
            <label for="${prefix}-coil-n">Turns (N): <strong class="ind-coil-n-lbl">50</strong></label>
            <input type="range" id="${prefix}-coil-n" class="ind-coil-n" min="10" max="200" step="5" value="50" style="width:140px;">
          </div>
          <div>
            <label for="${prefix}-coil-ur">Core Material (&mu;<sub>r</sub>)</label>
            <select id="${prefix}-coil-ur" class="ind-coil-ur">
              <option value="1">Air Core (&mu;r = 1)</option>
              <option value="75">Iron Powder (&mu;r = 75)</option>
              <option value="500" selected>Ferrite Core (&mu;r = 500)</option>
              <option value="2000">Silicon Steel (&mu;r = 2000)</option>
            </select>
          </div>
          <div>
            <label for="${prefix}-coil-a">Core Area A (mm&sup2;)</label>
            <input type="number" id="${prefix}-coil-a" class="ind-coil-a" value="50" min="5" max="500" step="5" style="width:95px;">
          </div>
          <div>
            <label for="${prefix}-coil-l">Coil Length l (mm)</label>
            <input type="number" id="${prefix}-coil-l" class="ind-coil-l" value="25" min="5" max="200" step="5" style="width:95px;">
          </div>
        </div>
      </div>

      <!-- Vertical Step-by-Step Formula Working -->
      <div class="ind-working-box"></div>

      <!-- Mode 1 Table: 3-Digit & R-Decimal Inductor Code Table -->
      <div class="res-table-wrap ind-drum-table-wrap">
        <table class="res-cc-table">
          <thead>
            <tr>
              <th>Symbol</th>
              <th>1st Char<br><span style="font-weight:400; font-size:0.72rem;">(1st Digit)</span></th>
              <th>2nd Char<br><span style="font-weight:400; font-size:0.72rem;">(2nd Digit or &lsquo;R&rsquo;)</span></th>
              <th>3rd Digit Multiplier<br><span style="font-weight:400; font-size:0.72rem;">(&times;10<sup>n</sup> &mu;H)</span></th>
              <th>Tolerance Letter<br><span style="font-weight:400; font-size:0.72rem;">(Optional 4th Char)</span></th>
            </tr>
          </thead>
          <tbody>
            ${drumTableRows}
          </tbody>
        </table>
      </div>

      <!-- Mode 3 Table: MIL-Spec Axial Inductor Colour Code Table (hidden initially) -->
      <div class="res-table-wrap ind-axial-table-wrap" style="display:none;">
        <table class="res-cc-table">
          <thead>
            <tr>
              <th style="text-align:left; padding-left:0.65rem;">Colour</th>
              <th>Band 1<br><span style="font-weight:400; font-size:0.72rem;">(1st Digit)</span></th>
              <th>Band 2<br><span style="font-weight:400; font-size:0.72rem;">(2nd Digit or &lsquo;.&rsquo;)</span></th>
              <th>Multiplier<br><span style="font-weight:400; font-size:0.72rem;">(&times;10<sup>n</sup> &mu;H)</span></th>
              <th>Tolerance<br><span style="font-weight:400; font-size:0.72rem;">(&plusmn;%)</span></th>
            </tr>
          </thead>
          <tbody>
            ${axialTableRows}
          </tbody>
        </table>
      </div>
    </div>
  </div>`;
}

function getCommonScripts() {
  return `
  <script src="assets/js/search-data.js?v=20261231b"></script>
  <script src="assets/js/tracker.js?v=20261231b"></script>
  <script src="assets/js/quiz.js?v=20261231b"></script>
  <script src="assets/js/simulators.js?v=20261231b"></script>
  <script src="assets/js/graph-engine.js?v=20261231b"></script>
  <script src="assets/js/labs-canvas.js?v=20261231b"></script>
  <script src="assets/js/calc-checker.js?v=20261231b"></script>
  <script src="assets/js/app.js?v=20261231b"></script>
  <script src="assets/js/eet-chatbot.js?v=20261231b"></script>`;
}

module.exports = {
  getHead,
  getHeader,
  getFooter,
  calcStep,
  formatWorkedExample,
  formatSyncCard,
  formatSlideDeckBar,
  formatResistorColorCodeLab,
  formatCapacitorCodeLab,
  formatInductorCodeLab,
  getCommonScripts
};
