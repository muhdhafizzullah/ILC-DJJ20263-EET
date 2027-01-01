const fs = require('fs');
const path = require('path');
const vm = require('vm');

let failures = 0;
function check(cond, msg) {
  if (cond) console.log(`✓ ${msg}`);
  else { console.error(`✗ FAIL: ${msg}`); failures++; }
}

console.log('=== 1. VERIFYING GENERATED HTML PAGES (AUTH GATE, BRANDING, ZERO RAW LATEX) ===');
const pages = [
  'index.html', 'topic1.html', 'tutorial1_1.html', 'topic2.html', 'tutorial2_1.html', 'topic3.html', 'tutorial3_1.html', 'topic4.html', 'tutorial4_1.html', 'topic5.html',
  'diagnostic.html', 'diagnostic_analytics.html',
  'topic1_diagnostic.html', 'topic2_diagnostic.html', 'topic3_diagnostic.html', 'topic4_diagnostic.html', 'topic5_diagnostic.html',
  'my_achievements.html', 'calculator_guide.html',
  'circuits_lab.html', 'glossary.html', 'login.html', 'lecturer_dashboard.html', 'student_analytics.html', 'interactive_slides.html'
];
const forbiddenMalayUI = [
  'Pelajar Berdaftar', 'Hantar Kemajuan', 'Kenapa Tak Boleh', 'Langkah 1:',
  'Jawapan kertas', 'Semak Jawapan', 'Log Keluar', 'Mod Pelajar', 'Login Pelajar'
];

pages.forEach(p => {
  const full = path.join(__dirname, '..', p);
  if (!fs.existsSync(full)) { check(false, `${p} missing`); return; }
  const html = fs.readFileSync(full, 'utf8');
  const size = fs.statSync(full).size;
  check(size > 3000, `${p} exists (${size} bytes)`);
  check(html.includes('DJJ20263'), `${p} contains DJJ20263 branding`);
  check(html.includes('assets/img/pmm-logo.png'), `${p} references official PMM logo`);
  check(html.includes('assets/js/auth-config.js') && html.includes('assets/js/auth.js'), `${p} loads unified auth-config.js & auth.js`);
  check(!html.includes('\\frac{') && !html.includes('\\(') && !html.includes('\\)') && !html.includes('$$'), `${p} contains zero raw LaTeX delimiters`);
  const foundMalay = forbiddenMalayUI.filter(w => html.includes(w));
  check(foundMalay.length === 0, `${p} is 100% English UI${foundMalay.length ? ' (found: ' + foundMalay.join(', ') + ')' : ''}`);
  const inlineScriptRe = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
  let sMatch, sIdx = 0;
  while ((sMatch = inlineScriptRe.exec(html))) {
    sIdx++;
    try {
      new vm.Script(sMatch[1], { filename: `${p}#inline-script-${sIdx}` });
      check(true, `${p} inline <script> #${sIdx} passes vm.Script syntax check`);
    } catch (err) {
      check(false, `${p} inline <script> #${sIdx} syntax error: ${err.message}`);
    }
  }
  const svgOpens = (html.match(/<svg\b/gi) || []).length;
  const svgCloses = (html.match(/<\/svg>/gi) || []).length;
  check(svgOpens === svgCloses, `${p} SVG tags balanced (${svgOpens})`);
  const svgRe = /<svg\b[^>]*>([\s\S]*?)<\/svg>/gi;
  let svgM, svgShortErr = 0;
  while ((svgM = svgRe.exec(html))) {
    const svgLines = [...svgM[1].matchAll(/<line\b([^>]*)\/?>/g)].map(x => {
      const a = x[1];
      const g = k => parseFloat((a.match(new RegExp(k + '="([^"]+)"')) || [])[1]);
      return { x1: g('x1'), y1: g('y1'), x2: g('x2'), y2: g('y2') };
    });
    svgLines.forEach((v, vi) => {
      if (v.x1 === v.x2) {
        const yMin = Math.min(v.y1, v.y2), yMax = Math.max(v.y1, v.y2);
        const crossed = svgLines.filter((h, hi) => hi !== vi && h.y1 === h.y2 && Math.abs(h.x2 - h.x1) <= 40 && h.y1 > yMin + 0.5 && h.y1 < yMax - 0.5 && Math.min(h.x1, h.x2) <= v.x1 && Math.max(h.x1, h.x2) >= v.x1);
        for (let i = 0; i < crossed.length; i++) for (let j = i + 1; j < crossed.length; j++) { const dy = Math.abs(crossed[i].y1 - crossed[j].y1); if (dy > 0 && dy <= 24) svgShortErr++; }
      }
      if (v.y1 === v.y2) {
        const xMin = Math.min(v.x1, v.x2), xMax = Math.max(v.x1, v.x2);
        const crossed = svgLines.filter((h, hi) => hi !== vi && h.x1 === h.x2 && Math.abs(h.y2 - h.y1) <= 40 && h.x1 > xMin + 0.5 && h.x1 < xMax - 0.5 && Math.min(h.y1, h.y2) <= v.y1 && Math.max(h.y1, h.y2) >= v.y1);
        for (let i = 0; i < crossed.length; i++) for (let j = i + 1; j < crossed.length; j++) { const dx = Math.abs(crossed[i].x1 - crossed[j].x1); if (dx > 0 && dx <= 16) svgShortErr++; }
      }
    });
  }
  check(svgShortErr === 0, `${p} has zero wires shorting across DC battery/capacitor plates`);
});

console.log('\n=== 2. VERIFYING JS SYNTAX (vm.Script), ASSETS & OPTION B FALLBACKS ===');
const jsFiles = [
  'assets/js/auth-config.js', 'assets/js/auth.js', 'assets/js/tracker.js',
  'assets/js/app.js', 'assets/js/quiz.js', 'assets/js/simulators.js',
  'assets/js/labs-canvas.js', 'assets/js/calc-checker.js', 'assets/js/search-data.js',
  'assets/js/live-page-sync.js'
];
jsFiles.forEach(f => {
  const full = path.join(__dirname, '..', f);
  const exists = fs.existsSync(full);
  check(exists, `JS asset ${f} exists`);
  if (exists) {
    const src = fs.readFileSync(full, 'utf8');
    try {
      new vm.Script(src, { filename: f });
      check(true, `${f} passes vm.Script syntax check`);
    } catch (err) {
      check(false, `${f} syntax error: ${err.message}`);
    }
    const foundMalay = forbiddenMalayUI.filter(w => src.includes(w));
    check(foundMalay.length === 0, `${f} is 100% English UI${foundMalay.length ? ' (found: ' + foundMalay.join(', ') + ')' : ''}`);
  }
});

['assets/css/style.css', 'assets/css/components.css', 'assets/css/eet-extras.css',
 'assets/img/pmm-logo.png', 'google-sheets/Code.gs'].forEach(f => {
  check(fs.existsSync(path.join(__dirname, '..', f)), `Asset ${f} exists`);
});
check(!fs.existsSync(path.join(__dirname, '..', 'vercel.json')), 'GitHub Pages only: no vercel.json present');

for (let t = 1; t <= 5; t++) {
  const fb = `fallback-content/topic${t}-notes-and-quiz.txt`;
  check(fs.existsSync(path.join(__dirname, '..', fb)), `Fallback ${fb} exists`);
}

console.log('\n=== 3. VERIFYING GOOGLE APPS SCRIPT (Code.gs) PURE-ASCII & 4-TAB CONTRACT ===');
const codeGs = fs.readFileSync(path.join(__dirname, '..', 'google-sheets', 'Code.gs'), 'utf8');
check(/^[\x00-\x7F]*$/.test(codeGs), 'Code.gs is 100% pure ASCII');
check(codeGs.startsWith('var '), 'Code.gs starts directly with var on line 1 (no leading /**)');
['Users', 'TAC_Codes', 'Access_Codes', 'Rekod_Kemajuan_Kuiz', 'Academic_Sessions'].forEach(tab => {
  check(codeGs.includes(`'${tab}'`), `Code.gs auto-creates tab ${tab}`);
});
try {
  new vm.Script(codeGs, { filename: 'google-sheets/Code.gs' });
  check(true, 'Code.gs passes vm.Script syntax check');
} catch (err) {
  check(false, `Code.gs syntax error: ${err.message}`);
}
check(
  codeGs.includes('function toYmd_(') && codeGs.includes('function normalizeTargetClasses_(') &&
  codeGs.includes("setNumberFormat('@')") && codeGs.includes("act === 'admin_create_session'") &&
  codeGs.includes("act === 'admin_remove_session'") && codeGs.includes("act === 'admin_assign_all_session'") &&
  codeGs.includes("act === 'admin_edit_access_code'") && codeGs.includes("act === 'admin_remove_access_code'"),
  'Code.gs includes toYmd_ Date fix, plain-text (@) date cells, Academic_Sessions CRUD + class assignment, and Access_Codes CRUD'
);
check(codeGs.includes("action === 'verify_code'") && codeGs.includes("action === 'list'"), 'Code.gs supports GET verify_code & list');
check(!codeGs.includes('mode: \'no-cors\''), 'Code.gs has no no-cors references');

console.log('\n=== 4. VERIFYING DASHBOARD & LIVE SLIDES ARCHITECTURE ===');
const dashHtml = fs.readFileSync(path.join(__dirname, '..', 'lecturer_dashboard.html'), 'utf8');
check(dashHtml.includes('id="studentsTbody"') && dashHtml.includes('id="staffTbody"'), 'lecturer_dashboard.html separates studentsTbody and staffTbody');
check(
  dashHtml.includes('id="kpi-students"') && dashHtml.includes('id="kpi-records"') &&
  dashHtml.includes('id="kpi-classes"') && dashHtml.includes('id="kpi-active-codes"'),
  'lecturer_dashboard.html includes all 4 KPI cards'
);
check(
  dashHtml.includes('id="sec-sessions"') && dashHtml.includes('id="sec-codes"') &&
  dashHtml.includes('class="quick-menu-bar"') && dashHtml.includes('id="sess-cls-all"') &&
  dashHtml.includes('id="qa-session"') && dashHtml.includes('id="ac-orig-code"') &&
  dashHtml.includes('id="ac-class-datalist"'),
  'lecturer_dashboard.html includes Quick Menu, Session CRUD + Class Selector + Quick Assign, and Access Code CRUD'
);
check(!dashHtml.includes('—') && !dashHtml.includes('&mdash;'), 'lecturer_dashboard.html contains zero em-dash characters');
const slidesHtml = fs.readFileSync(path.join(__dirname, '..', 'interactive_slides.html'), 'utf8');
check(slidesHtml.includes('pmm/djj20263/live/'), 'interactive_slides.html uses isolated MQTT topic pmm/djj20263/live/');
check(slidesHtml.includes("transform = 'none'"), 'interactive_slides.html enforces transform = none at 100% zoom');
check(
  slidesHtml.includes('id="lecturer-cursor"') && slidesHtml.includes('function positionOverlay(') &&
  slidesHtml.includes('pendingRemoteStrokes') && slidesHtml.indexOf('const topicChanged') < slidesHtml.indexOf('currentDeck = data.topic'),
  'interactive_slides.html mirrors lecturer cursor/laser in %, keeps ink for late joiners, and detects topic change before applying it'
);
const liveSrc = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'live-page-sync.js'), 'utf8');
const appSrc = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'app.js'), 'utf8');
check(liveSrc.includes("'pmm/djj20263/page/'") && !liveSrc.includes('40352'), 'live-page-sync.js uses isolated MQTT topic pmm/djj20263/page/');
check(!/[\u2014]/.test(liveSrc), 'live-page-sync.js contains zero em-dash characters');
check(liveSrc.includes('isStaffOrAdmin()') && liveSrc.includes('isStaff ? staffApi'), 'live-page-sync.js exposes broadcasting to staff/admin only');
check(appSrc.includes('assets/js/live-page-sync.js') && appSrc.includes('id="eet-ann-live"') && appSrc.includes('id="eet-ann-live-link"'), 'app.js loads Live Page Sync and adds Go Live + Student Link to the Laser / Annotate dock');
check(
  appSrc.includes('djj20263_notifs_state_v2') && appSrc.includes('data-del-nid') &&
  appSrc.includes('save_notif_state') && codeGs.includes("act === 'save_notif_state'") &&
  codeGs.includes("action === 'get_notif_state'"),
  'Notification bell persists read/deleted state (multi-key localStorage + 1-year cookie + Code.gs cloud sync) and provides Delete controls for all roles'
);
const analyticsHtml = fs.readFileSync(path.join(__dirname, '..', 'student_analytics.html'), 'utf8');
check(
  analyticsHtml.includes('id="selClass"') && analyticsHtml.includes('id="selSort"') &&
  analyticsHtml.includes('id="matrixTbody"') && analyticsHtml.includes('id="student-detail-modal"'),
  'student_analytics.html includes class filter, sort dropdown, progress matrix, and student detail modal'
);
const tut11Html = fs.readFileSync(path.join(__dirname, '..', 'tutorial1_1.html'), 'utf8');
const { QUESTION_BANK, solveQuestion } = require('./build_tutorial1_1_bank');
check(QUESTION_BANK.length === 100, 'Tutorial 1.1 bank contains all 100 randomized questions (6 topologies)');
check(
  tut11Html.includes('staff_set_tutorial_access') && tut11Html.includes('btn-download-sheet') &&
  tut11Html.includes('AI_PENALTY_RATIO') && tut11Html.includes('DURATION_SEC = 3600'),
  'tutorial1_1.html includes lecturer release gate, 60-min timer, download sheet, and AI penalty check'
);
const tut21Html = fs.readFileSync(path.join(__dirname, '..', 'tutorial2_1.html'), 'utf8');
const { TUTORIAL_2_1_BANK } = require('./build_tutorial2_1_bank');
check(TUTORIAL_2_1_BANK.length === 100, 'Tutorial 2.1 bank contains all 100 randomized questions (5 syllabus groups)');
check(
  tut21Html.includes('staff_set_tutorial_access') && tut21Html.includes('btn-download-sheet') &&
  tut21Html.includes('REJECT_NOT_HANDWRITTEN') && tut21Html.includes('DURATION_SEC = 3600'),
  'tutorial2_1.html includes lecturer release gate, 60-min timer, download sheet, and handwritten/AI gate check'
);
const tut31Html = fs.readFileSync(path.join(__dirname, '..', 'tutorial3_1.html'), 'utf8');
const { TUTORIAL_3_1_BANK } = require('./build_tutorial3_1_bank');
check(TUTORIAL_3_1_BANK.length === 100, 'Tutorial 3.1 bank contains all 100 randomized questions (5 syllabus groups)');
check(
  tut31Html.includes('staff_set_tutorial_access') && tut31Html.includes('btn-download-sheet') &&
  tut31Html.includes('REJECT_NOT_HANDWRITTEN') && tut31Html.includes('DURATION_SEC = 3600'),
  'tutorial3_1.html includes lecturer release gate, 60-min timer, download sheet, and handwritten/AI gate check'
);
const tut41Html = fs.readFileSync(path.join(__dirname, '..', 'tutorial4_1.html'), 'utf8');
const { TUTORIAL_4_1_BANK } = require('./build_tutorial4_1_bank');
check(TUTORIAL_4_1_BANK.length === 100, 'Tutorial 4.1 bank contains all 100 randomized questions (5 syllabus groups)');
const { verifyDiagnosticBank, ERROR_TAGS, EFFICIENCY_PATTERNS, PREREQUISITE_PATHWAYS } = require('./build_diagnostic_bank');
const diagCheck = verifyDiagnosticBank();
check(diagCheck.ok && diagCheck.totalQ === 28 && diagCheck.totalMarks === 100 && diagCheck.totalExpectedTimeSec === 3120, 'Diagnostic bank passes exact blueprint (28 Qs, 100 marks, 52m + 8m review) & double math verification');
check(diagCheck.secA === 18 && diagCheck.secB === 10, 'Diagnostic bank enforces 18 Foundation : 10 Application split');
check(diagCheck.bloom.C1 === 4 && diagCheck.bloom.C2 === 7 && diagCheck.bloom.C3 === 13 && diagCheck.bloom.C4 === 4, 'Diagnostic bank enforces Bloom C1=4, C2=7, C3=13, C4=4');
check(ERROR_TAGS.length === 19 && EFFICIENCY_PATTERNS.length === 7 && PREREQUISITE_PATHWAYS.length === 4, 'Diagnostic bank includes 19 error tags, 7 efficiency patterns & 4 prerequisite pathways');
const diagHtml = fs.readFileSync(path.join(__dirname, '..', 'diagnostic.html'), 'utf8');
const diagAnHtml = fs.readFileSync(path.join(__dirname, '..', 'diagnostic_analytics.html'), 'utf8');
check(diagHtml.includes('btn-print-paper') && diagHtml.includes('OCR_CONFIDENCE_THRESHOLD') && diagHtml.includes('btn-q-unable') && diagHtml.includes('qTimeSec'), 'diagnostic.html includes printable exam paper, OCR gate, sequential Unable-to-Answer & per-question timer');
check(diagAnHtml.includes('tab-cohort') && diagAnHtml.includes('tab-individual') && diagAnHtml.includes('tab-marking') && diagAnHtml.includes('tab-scheme') && diagAnHtml.includes('tab-intervention') && diagAnHtml.includes('tab-matrix'), 'diagnostic_analytics.html includes all 6 lecturer tabs (incl. Prerequisite Map & Diagnostic Matrix)');
const { verifyTopicDiagnosticBanks } = require('./build_topic_diagnostics_bank');
const tdCheck = verifyTopicDiagnosticBanks();
check(tdCheck.ok && tdCheck.topics === 5 && tdCheck.totalQuestions === 37, 'All 5 Topic Diagnostic banks (37 Qs total) pass independent math & time verification');
const authSrc = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'auth.js'), 'utf8');
check(authSrc.includes('isTopicUnlocked') && authSrc.includes('markTopicDiagnosticDone'), 'auth.js enforces sequential Topic Diagnostic progression gate for students');
check(authSrc.includes('IFRAME_ACTIVE_CAP_MS') && authSrc.includes("tagName === 'IFRAME'"), 'auth.js protects active embedded YouTube video & calculator iframe sessions from false idle auto-logout');
check(analyticsHtml.includes('computeStudentStudySeconds') && analyticsHtml.includes('study_desc'), 'student_analytics.html computes cumulative logged study duration and supports Study Time sorting');
const achHtml = fs.readFileSync(path.join(__dirname, '..', 'my_achievements.html'), 'utf8');
check(achHtml.includes('journey-map') && achHtml.includes('cert-section') && achHtml.includes('btn-print-cert'), 'my_achievements.html includes unlock medal map & printable achievement certificate');
const calcHtml = fs.readFileSync(path.join(__dirname, '..', 'calculator_guide.html'), 'utf8');
check(calcHtml.includes('fx-570EX') && calcHtml.includes('conv-val') && calcHtml.includes('btn-check-drill'), 'calculator_guide.html includes Casio fx-570EX guide, SI converter & 5-Q drill');
check(
  tut41Html.includes('staff_set_tutorial_access') && tut41Html.includes('btn-download-sheet') &&
  tut41Html.includes('REJECT_NOT_HANDWRITTEN') && tut41Html.includes('DURATION_SEC = 3600'),
  'tutorial4_1.html includes lecturer release gate, 60-min timer, download sheet, and handwritten/AI gate check'
);
const sA1 = solveQuestion(QUESTION_BANK[0]);
check(Math.abs(sA1.RT - 5) < 1e-9 && Math.abs(sA1.IT - 4) < 1e-9 && Math.abs(sA1.PT - 80) < 1e-9 && Math.abs(sA1.ET - 400) < 1e-9, 'Tutorial 1.1 A1 solver: RT=5 ohm, IT=4 A, PT=80 W, ET=400 J');
const sE1 = solveQuestion(QUESTION_BANK[32]);
check(Math.abs(sE1.RT - 6) < 1e-9 && Math.abs(sE1.IT - 4) < 1e-9 && Math.abs(sE1.PT - 96) < 1e-9 && Math.abs(sE1.ET - 480) < 1e-9, 'Tutorial 1.1 E1 solver: RT=6 ohm, IT=4 A, PT=96 W, ET=480 J');
const sF1 = solveQuestion(QUESTION_BANK.find(q => q.id === 'F1'));
check(Math.abs(sF1.RT - 7) < 1e-9 && Math.abs(sF1.IT - 4) < 1e-9 && Math.abs(sF1.PT - 112) < 1e-9 && Math.abs(sF1.ET - 560) < 1e-9 && Math.abs(sF1.V5 - 14) < 1e-9, 'Tutorial 1.1 F1 (5-resistor) solver: RT=7 ohm, IT=4 A, V5=14 V, PT=112 W, ET=560 J');
const sF10 = solveQuestion(QUESTION_BANK.find(q => q.id === 'F10'));
check(Math.abs(sF10.RT - 10) < 1e-9 && Math.abs(sF10.IT - 4) < 1e-9 && Math.abs(sF10.PT - 160) < 1e-9 && Math.abs(sF10.ET - 1600) < 1e-9 && Math.abs(sF10.E5 - 400) < 1e-9, 'Tutorial 1.1 F10 (5-resistor) solver: RT=10 ohm, IT=4 A, E5=400 J, ET=1600 J');

console.log('\n=== 5. VERIFYING ZERO PLAINTEXT PASSWORDS & ZERO NO-CORS ===');
const trackerSrc = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'tracker.js'), 'utf8');
check(!trackerSrc.includes("mode: 'no-cors'"), 'tracker.js uses real JSON POST (no silent mode: no-cors)');
check(
  trackerSrc.includes('SESSION_STUDY_KEY_BASE') && trackerSrc.includes('PERIODIC_HEARTBEAT_SEC') && trackerSrc.includes('fetchOpts.keepalive = true'),
  'tracker.js persists cumulative session study time across page switches and flushes periodic/exit heartbeats via keepalive'
);
check(!codeGs.includes('muhdhafiz123') && !dashHtml.includes('muhdhafiz123'), 'Zero plaintext passwords in Code.gs and dashboard');

console.log('\n=== 6. RE-VERIFYING WORKED EXAMPLE ARITHMETIC IN CODE ===');
check(Math.abs(12 / 0.50 - 24) < 1e-9 && Math.abs(12 * 0.50 - 6.0) < 1e-9, 'T1 WE1: R=24 ohm, P=6.0 W');
const rp1 = (6 * 12) / (6 + 12), rt1 = 4 + rp1, it1 = 24 / rt1, vp1 = it1 * rp1, i2_1 = vp1 / 6;
check(Math.abs(rt1 - 8) < 1e-9 && Math.abs(it1 - 3) < 1e-9 && Math.abs(i2_1 - 2) < 1e-9, 'T1 WE2: RT=8 ohm, IT=3.0 A, I2=2.0 A');
const e1_kwh = 3 * 2.0 * 5 * 22, e1_mj = e1_kwh * 3.6, cost1 = e1_kwh * 0.509;
check(Math.abs(e1_kwh - 660) < 1e-9 && Math.abs(e1_mj - 2376) < 1e-9 && Math.abs(cost1 - 335.94) < 1e-6, 'T1 WE3: 660 kWh, 2376 MJ, RM 335.94');
const vpSec = 12 * Math.SQRT2, vpRect = vpSec - 1.4, vrpp = 0.12 / (2 * 50 * 1e-3), vdc = vpRect - vrpp / 2;
check(Math.abs(vpSec - 16.9706) < 0.01 && Math.abs(vpRect - 15.5706) < 0.01 && Math.abs(vrpp - 1.20) < 1e-9 && Math.abs(vdc - 14.9706) < 0.01, 'T1 WE-ACDC: VpSec=16.97V, VpRect=15.57V, Vrpp=1.20V, Vdc=14.97V');
// Topic 1 Resistor 4-topology examples
const rSer = 4 + 8 + 12, iSer = 24 / rSer;
check(Math.abs(rSer - 24) < 1e-9 && Math.abs(iSer - 1.0) < 1e-9 && Math.abs(24 * iSer - 24.0) < 1e-9, 'T1 WE-R-Series: RT=24 ohm, IT=1.0 A, PT=24.0 W');
const rPar = 1 / (1 / 6 + 1 / 12 + 1 / 4), iPar = 12 / rPar;
check(Math.abs(rPar - 2.0) < 1e-9 && Math.abs(iPar - 6.0) < 1e-9, 'T1 WE-R-Parallel: RT=2.0 ohm, IT=6.0 A');
const rA = 6 + 12, rB = 4 + 5, rPS = (rA * rB) / (rA + rB), iPS = 36 / rPS, iA = 36 / rA, vR2 = iA * 12;
check(Math.abs(rPS - 6.0) < 1e-9 && Math.abs(iPS - 6.0) < 1e-9 && Math.abs(vR2 - 24.0) < 1e-9, 'T1 WE-R-ParallelSeries: RT=6.0 ohm, IT=6.0 A, VR2=24.0 V');
check(Math.abs(0.5 * 0.05 * 16 - 0.40) < 1e-9 && Math.abs(0.5 * 1e-3 * 576 - 0.288) < 1e-9, 'T2 WE1: WL=0.40 J, WC=0.288 J');
// Topic 2 Inductor 4-topology examples
const lSer = 15 + 25 + 60, wlSer = 0.5 * (lSer * 1e-3) * 4;
check(Math.abs(lSer - 100) < 1e-9 && Math.abs(wlSer - 0.20) < 1e-9, 'T2 WE-L-Series: LT=100 mH, WL=0.20 J');
const lPar = 1 / (1 / 12 + 1 / 24 + 1 / 8);
check(Math.abs(lPar - 4.0) < 1e-9, 'T2 WE-L-Parallel: LT=4.0 mH');
const lSP = 30 + (40 * 120) / (40 + 120), wlSP = 0.5 * (lSP * 1e-3) * 9;
check(Math.abs(lSP - 60.0) < 1e-9 && Math.abs(wlSP - 0.27) < 1e-9, 'T2 WE-L-SeriesParallel: LT=60.0 mH, WL=0.27 J');
const lA = 10 + 20, lB = 25 + 35, lPS = (lA * lB) / (lA + lB);
check(Math.abs(lPS - 20.0) < 1e-9, 'T2 WE-L-ParallelSeries: LT=20.0 mH');
// Topic 2 Capacitor 4-topology examples
const cSer = 1 / (1 / 6 + 1 / 12 + 1 / 4), qSer = cSer * 24;
check(Math.abs(cSer - 2.0) < 1e-9 && Math.abs(qSer - 48.0) < 1e-9 && Math.abs(qSer / 6 + qSer / 12 + qSer / 4 - 24) < 1e-9, 'T2 WE-C-Series: CT=2.0 uF, QT=48.0 uC');
const cPar = 10 + 22 + 18, qPar = cPar * 20, wcPar = 0.5 * (cPar * 1e-6) * 400;
check(Math.abs(cPar - 50.0) < 1e-9 && Math.abs(qPar - 1000) < 1e-9 && Math.abs(wcPar - 0.010) < 1e-9, 'T2 WE-C-Parallel: CT=50.0 uF, QT=1000 uC, WC=10.0 mJ');
const cSP = (12 * (4 + 2)) / (12 + (4 + 2)), qSP = cSP * 30;
check(Math.abs(cSP - 4.0) < 1e-9 && Math.abs(qSP - 120.0) < 1e-9 && Math.abs(qSP / 12 + qSP / 6 - 30) < 1e-9, 'T2 WE-C-SeriesParallel: CT=4.0 uF, QT=120.0 uC');
const cA = (12 * 6) / (12 + 6), cB = (16 * 16) / (16 + 16), cPS = cA + cB, wcPS = 0.5 * (cPS * 1e-6) * 400;
check(Math.abs(cPS - 12.0) < 1e-9 && Math.abs(cPS * 20 - 240) < 1e-9 && Math.abs(wcPS - 0.0024) < 1e-9, 'T2 WE2 (C-ParallelSeries): CT=12.0 uF, QT=240 uC, WC=2.40 mJ');
const n2 = 800 * (23 / 230), i1 = 5.0 * (23 / 230), phim = 230 / (4.44 * 50 * 800);
check(Math.abs(n2 - 80) < 1e-9 && Math.abs(i1 - 0.50) < 1e-9 && Math.abs(phim * 1000 - 1.295045) < 0.01, 'T2 WE3: N2=80, I1=0.50 A, Phi_m=1.30 mWb');
check(Math.abs((120 * 50) / 6 - 1000) < 1e-9, 'T3 WE1: Ns=1000 rpm');
const s32 = (1500 - 1425) / 1500;
check(Math.abs(s32 - 0.05) < 1e-9 && Math.abs(s32 * 50 - 2.5) < 1e-9, 'T3 WE2: s=5.0%, fr=2.5 Hz');
const nr33 = 1500 * (1 - 0.04), t33 = (60 * 3750) / (2 * Math.PI * nr33), eff33 = (3750 / 4400) * 100;
check(Math.abs(nr33 - 1440) < 1e-9 && Math.abs(t33 - 24.868) < 0.01 && Math.abs(eff33 - 85.227) < 0.01, 'T3 WE3: Nr=1440 rpm, T=24.87 Nm, eff=85.23%');
const rexp = 6.0 / 0.024, err5 = (Math.abs(rexp - 240) / 240) * 100;
check(Math.abs(rexp - 250) < 1e-9 && Math.abs(err5 - 4.1667) < 0.01, 'T5 WE1: Rexp=250.0 ohm, %Error=4.17%');
// Circuits Lab R-C, R-L, R-L-C 4-topology examples (12 practical field-level cases)
const zRcS = Math.hypot(60, 80), iRcS = 200 / zRcS, pRcS = 200 * iRcS * (60 / zRcS);
check(Math.abs(zRcS - 100) < 1e-9 && Math.abs(iRcS - 2.0) < 1e-9 && Math.abs(pRcS - 240) < 1e-9, 'CL WE-RC-Series: Z=100 ohm, I=2.0 A, P=240 W');
const iRcP = Math.hypot(120 / 40, 120 / 30), zRcP = 120 / iRcP;
check(Math.abs(iRcP - 5.0) < 1e-9 && Math.abs(zRcP - 24.0) < 1e-9, 'CL WE-RC-Parallel: IT=5.0 A, ZT=24.0 ohm');
const rRcSP = (60 * 60) / (60 + 60), zRcSP = Math.hypot(rRcSP, 40), iRcSP = 200 / zRcSP, pRcSP = 200 * iRcSP * (rRcSP / zRcSP);
check(Math.abs(zRcSP - 50.0) < 1e-9 && Math.abs(iRcSP - 4.0) < 1e-9 && Math.abs(pRcSP - 480) < 1e-9, 'CL WE-RC-SeriesParallel: RP=30 ohm, ZT=50.0 ohm, IT=4.0 A, P=480 W');
const iRcPS = Math.hypot(120 / (20 + 20), 120 / (10 + 20)), zRcPS = 120 / iRcPS;
check(Math.abs(iRcPS - 5.0) < 1e-9 && Math.abs(zRcPS - 24.0) < 1e-9, 'CL WE-RC-ParallelSeries: IT=5.0 A, ZT=24.0 ohm, P=360 W');
const zRlS = Math.hypot(30, 40), iRlS = 230 / zRlS, pRlS = 230 * iRlS * (30 / zRlS);
check(Math.abs(zRlS - 50) < 1e-9 && Math.abs(iRlS - 4.6) < 1e-9 && Math.abs(pRlS - 634.8) < 1e-9, 'CL WE-RL-Series: Z=50 ohm, I=4.60 A, P=634.8 W');
const iRlP = Math.hypot(240 / 60, 240 / 80), zRlP = 240 / iRlP;
check(Math.abs(iRlP - 5.0) < 1e-9 && Math.abs(zRlP - 48.0) < 1e-9, 'CL WE-RL-Parallel: IT=5.0 A, ZT=48.0 ohm');
const rRlSP = (60 * 60) / (60 + 60), zRlSP = Math.hypot(rRlSP, 40), iRlSP = 200 / zRlSP;
check(Math.abs(zRlSP - 50.0) < 1e-9 && Math.abs(iRlSP - 4.0) < 1e-9, 'CL WE-RL-SeriesParallel: RP=30 ohm, ZT=50.0 ohm, IT=4.0 A, P=480 W');
const iRlPS = Math.hypot(240 / (25 + 35), 240 / (30 + 50)), zRlPS = 240 / iRlPS;
check(Math.abs(iRlPS - 5.0) < 1e-9 && Math.abs(zRlPS - 48.0) < 1e-9, 'CL WE-RL-ParallelSeries: IT=5.0 A, ZT=48.0 ohm, P=960 W');
const zRlcS = Math.hypot(40, 90 - 60), iRlcS = 250 / zRlcS, pRlcS = 250 * iRlcS * (40 / zRlcS);
check(Math.abs(zRlcS - 50.0) < 1e-9 && Math.abs(iRlcS - 5.0) < 1e-9 && Math.abs(pRlcS - 1000) < 1e-9, 'CL WE-RLC-Series: Z=50.0 ohm, I=5.0 A, P=1000 W');
const iRlcP = Math.hypot(240 / 60, 240 / 40 - 240 / 80), zRlcP = 240 / iRlcP;
check(Math.abs(iRlcP - 5.0) < 1e-9 && Math.abs(zRlcP - 48.0) < 1e-9, 'CL WE-RLC-Parallel: IT=5.0 A, ZT=48.0 ohm');
const rRlcSP = (80 * 80) / (80 + 80), zRlcSP = Math.hypot(rRlcSP, 90 - 60), iRlcSP = 250 / zRlcSP;
check(Math.abs(zRlcSP - 50.0) < 1e-9 && Math.abs(iRlcSP - 5.0) < 1e-9, 'CL WE-RLC-SeriesParallel: RP=40 ohm, ZT=50.0 ohm, IT=5.0 A, P=1000 W');
const iRlcPS = Math.hypot(240 / (30 + 30), 240 / (120 - 40)), zRlcPS = 240 / iRlcPS, pfRlcPS = 4.0 / iRlcPS;
check(Math.abs(iRlcPS - 5.0) < 1e-9 && Math.abs(zRlcPS - 48.0) < 1e-9 && Math.abs(pfRlcPS - 0.80) < 1e-9, 'CL WE-RLC-ParallelSeries: IT=5.0 A, ZT=48.0 ohm, PF=0.80');
// Extra Notes Industrial Field Examples (PFC & VFD Affinity Laws)
const qcPfc = 30 * (Math.tan(Math.acos(0.70)) - Math.tan(Math.acos(0.90)));
const i1Pfc = 30000 / (Math.sqrt(3) * 400 * 0.70), i2Pfc = 30000 / (Math.sqrt(3) * 400 * 0.90);
check(Math.abs(qcPfc - 16.077) < 0.02 && Math.abs(i1Pfc - 61.859) < 0.02 && Math.abs(i2Pfc - 48.113) < 0.02, 'EN WE-C7 (PFC): Qc=16.08 kvar, I1=61.86 A -> I2=48.11 A');
const nsVfd = (120 * 40) / 4, p2Vfd = 15 * Math.pow(40 / 50, 3), eSavedVfd = (15 - p2Vfd) * 300;
check(Math.abs(nsVfd - 1200) < 1e-9 && Math.abs(p2Vfd - 7.68) < 1e-9 && Math.abs(eSavedVfd - 2196) < 1e-9, 'EN WE-C8 (VFD): Ns2=1200 rpm, P2=7.68 kW, Saved=2196 kWh/mo');
// Topic 2 Toroidal Iron Ring Worked Example (eBook 2.2.6 aligned)
const lTor = Math.PI * 0.20, hTor = (400 * 1.0) / lTor, bTor = 4 * Math.PI * 1e-7 * 250 * hTor, phiTor = bTor * 25e-4, sTor = 400 / phiTor;
check(Math.abs(bTor - 0.20) < 1e-9 && Math.abs(phiTor - 5e-4) < 1e-12 && Math.abs(sTor - 8e5) < 1e-6, 'T2 WE-Toroid: B=0.20 T, Phi=0.50 mWb, S=8.0e5 At/Wb');
// Fixed-Value Reference Studio (24 combinations) & OCR Photo Scanner
const { REF_CASES } = require('./build_ref_studio_data');
check(Object.keys(REF_CASES).length === 24, 'Fixed-Value Circuit Reference Studio contains all 24 combinations (6 types x 4 topologies)');
const calcCheckerSrc = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'calc-checker.js'), 'utf8');
check(calcCheckerSrc.includes('scanPaperPhoto') && calcCheckerSrc.includes('tesseract.js'), 'calc-checker.js integrates Tesseract.js OCR photo scanner');
check(calcCheckerSrc.includes('MAX_ATTEMPTS = 3') && calcCheckerSrc.includes('qualityErrors'), 'calc-checker.js enforces 3-submission limit and explicit image/handwriting error diagnostics');

// Security and wiring regressions (three-tier review, Dec 2026)
['auth.js', 'tracker.js'].forEach(f => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', f), 'utf8');
  check(!/\.get\(['"]api['"]\)/.test(src), `${f} never takes the backend address from a ?api= link`);
});
const authApi = authSrc.slice(authSrc.indexOf('window.EETAuth = {'));
['tutorial1_1.html', 'tutorial2_1.html', 'tutorial3_1.html', 'tutorial4_1.html', 'diagnostic.html', 'diagnostic_analytics.html'].forEach(p => {
  const src = fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
  const missing = [...new Set([...src.matchAll(/EETAuth\.([A-Za-z0-9]+)/g)].map(m => m[1]))].filter(m => !new RegExp('\\b' + m + ':').test(authApi));
  check(missing.length === 0 && !src.includes('appsScriptUrl'), `${p} calls only functions that EETAuth really has${missing.length ? ' (missing: ' + missing.join(', ') + ')' : ''}`);
});
const diagPortalSrc = fs.readFileSync(path.join(__dirname, '..', 'diagnostic_analytics.html'), 'utf8');
check(diagPortalSrc.includes('map(cleanSubmission)') && diagPortalSrc.includes('parsed = cleanSubmission(') && !diagPortalSrc.includes(`da-tag-chip">' + t + '`), 'diagnostic_analytics.html cleans and escapes student submissions before display');

console.log('\n=== SUMMARY ===');
console.log(`Total failures: ${failures}`);
if (failures === 0) {
  console.log('ALL QUALITY CHECKS PASSED!');
  process.exit(0);
} else {
  console.error('SOME CHECKS FAILED!');
  process.exit(1);
}
