const fs = require('fs');
const path = require('path');

function getHead(title, extraStyle = '') {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} | DJJ20263 – Electrical &amp; Electronic Technology</title>
  <link rel="stylesheet" href="assets/css/style.css">
  <link rel="stylesheet" href="assets/css/components.css">
  <link rel="stylesheet" href="assets/css/eet-extras.css">
  <script src="assets/js/auth-config.js"></script>
  <script src="assets/js/auth.js"></script>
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

function getCommonScripts() {
  return `
  <script src="assets/js/search-data.js"></script>
  <script src="assets/js/tracker.js"></script>
  <script src="assets/js/quiz.js"></script>
  <script src="assets/js/simulators.js"></script>
  <script src="assets/js/graph-engine.js"></script>
  <script src="assets/js/labs-canvas.js"></script>
  <script src="assets/js/calc-checker.js"></script>
  <script src="assets/js/app.js"></script>
  <script src="assets/js/eet-chatbot.js"></script>`;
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
  getCommonScripts
};
