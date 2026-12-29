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
  getCommonScripts
};
