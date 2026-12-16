const fs = require('fs');
const path = require('path');
const { getHead, getHeader, getFooter, getCommonScripts } = require('./build_helpers');

const extraCss = `
  .ach-wrap { max-width: 1180px; width: 100%; margin: 1.5rem auto; padding: 0 1.25rem; flex: 1; }
  .ach-hero {
    background: linear-gradient(135deg, #0B2A4A 0%, #1F5FA8 100%);
    color: #FFFFFF; border-radius: 14px; padding: 1.6rem 1.8rem;
    margin-bottom: 1.4rem; border-bottom: 4px solid #E0A526; box-shadow: var(--shadow-md);
  }
  .ach-hero-row { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; }
  .ach-kpi-strip {
    display: grid; grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
    gap: 0.85rem; margin-top: 1.15rem; padding-top: 1rem; border-top: 1px solid rgba(255,255,255,0.2);
  }
  .ach-kpi { background: rgba(255,255,255,0.1); padding: 0.75rem 0.95rem; border-radius: 10px; }
  .ach-kpi-val { font-size: 1.45rem; font-weight: 800; color: #FFE6A8; }
  .ach-kpi-lbl { font-size: 0.78rem; color: #DCE9F7; font-weight: 600; }

  .ach-card {
    background: #FFFFFF; border: 1px solid #C9D3E0; border-radius: 12px;
    padding: 1.3rem 1.45rem; margin-bottom: 1.35rem; box-shadow: var(--shadow-sm);
  }
  .ach-card h2 {
    color: #0B2A4A; font-size: 1.14rem; margin: 0 0 0.85rem;
    border-bottom: 2px solid #E0A526; padding-bottom: 0.35rem;
  }

  /* Visual Unlock Journey Map */
  .journey-map {
    display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
    gap: 0.9rem; position: relative;
  }
  .j-node {
    border: 2px solid #CBD5E1; border-radius: 12px; padding: 1rem 0.85rem;
    text-align: center; background: #F8FAFC; transition: transform 0.2s ease, box-shadow 0.2s ease;
    position: relative; display: flex; flex-direction: column; align-items: center;
  }
  .j-node.earned {
    background: linear-gradient(180deg, #FFFBEB 0%, #FFFFFF 100%);
    border-color: #E0A526; box-shadow: 0 6px 16px rgba(224,165,38,0.18);
  }
  .j-node.current {
    background: linear-gradient(180deg, #EFF6FB 0%, #FFFFFF 100%);
    border-color: #1F5FA8; box-shadow: 0 4px 12px rgba(31,95,168,0.15);
  }
  .j-node.locked { opacity: 0.58; filter: grayscale(0.75); }
  .j-medal {
    width: 62px; height: 62px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
    font-size: 1.85rem; margin-bottom: 0.55rem; border: 3px solid #CBD5E1; background: #E2E8F0;
  }
  .j-node.earned .j-medal { background: linear-gradient(135deg, #FEF3C7, #F59E0B); border-color: #B45309; box-shadow: 0 4px 12px rgba(217,119,6,0.3); }
  .j-node.current .j-medal { background: linear-gradient(135deg, #DBEAFE, #1F5FA8); border-color: #0B2A4A; }
  .j-stage { font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: #1F5FA8; }
  .j-title { font-size: 0.9rem; font-weight: 800; color: #0B2A4A; margin: 0.2rem 0; line-height: 1.25; }
  .j-sub { font-size: 0.76rem; color: #475569; margin-bottom: 0.5rem; flex: 1; }
  .j-pill { font-size: 0.72rem; font-weight: 800; padding: 2px 9px; border-radius: 999px; }
  .j-pill-earned { background: #DCFCE7; color: #166534; border: 1px solid #86EFAC; }
  .j-pill-curr { background: #DBEAFE; color: #1E40AF; border: 1px solid #93C5FD; }
  .j-pill-lock { background: #F1F5F9; color: #64748B; border: 1px solid #CBD5E1; }

  /* Bonus Badges */
  .bonus-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 0.85rem; }
  .bonus-card {
    display: flex; align-items: center; gap: 0.8rem; padding: 0.85rem 1rem;
    border-radius: 10px; border: 1.5px solid #CBD5E1; background: #F8FAFC;
  }
  .bonus-card.earned { border-color: #16A34A; background: #F0FDF4; }
  .bonus-card.locked { opacity: 0.6; filter: grayscale(0.7); }
  .bonus-ico { font-size: 1.75rem; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; border-radius: 50%; background: #FFF; border: 1.5px solid #CBD5E1; flex-shrink: 0; }
  .bonus-card.earned .bonus-ico { border-color: #16A34A; background: #DCFCE7; }

  /* Competency Profile Bars */
  .comp-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1rem; margin-bottom: 1rem; }
  .comp-box { background: #F8FAFC; border: 1px solid #CBD5E1; border-left: 4px solid #1F5FA8; border-radius: 10px; padding: 0.9rem 1rem; }
  .comp-head { display: flex; justify-content: space-between; font-size: 0.86rem; font-weight: 800; color: #0B2A4A; margin-bottom: 0.35rem; }
  .comp-track { height: 10px; background: #E2E8F0; border-radius: 999px; overflow: hidden; margin-bottom: 0.45rem; }
  .comp-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, #0B2A4A, #1F5FA8); transition: width 0.35s ease; }
  .comp-desc { font-size: 0.81rem; color: #334155; line-height: 1.5; }

  /* Printable Certificate Sheet */
  .cert-frame {
    background: #FFFFFF; border: 6px double #0B2A4A; border-radius: 12px;
    padding: 1.8rem 2rem; position: relative; box-shadow: var(--shadow-md);
  }
  .cert-inner-border { border: 2px solid #E0A526; border-radius: 8px; padding: 1.5rem 1.75rem; }
  .cert-top { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; border-bottom: 2px solid #0B2A4A; padding-bottom: 0.9rem; margin-bottom: 1.1rem; }
  .cert-logo { height: 58px; width: auto; object-fit: contain; }
  .cert-title-main { text-align: center; margin: 0.8rem 0 1rem; }
  .cert-title-main h3 { font-size: 1.45rem; color: #0B2A4A; margin: 0 0 0.25rem; letter-spacing: 0.04em; text-transform: uppercase; }
  .cert-student-name {
    text-align: center; font-size: 1.55rem; font-weight: 800; color: #1F5FA8;
    border-bottom: 2px solid #E0A526; display: inline-block; padding: 0.15rem 1.5rem; margin: 0.3rem 0 0.4rem;
  }
  .cert-commentary {
    background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 8px;
    padding: 1rem 1.15rem; margin: 1rem 0; font-size: 0.86rem; line-height: 1.6; color: #1E293B;
  }
  .cert-sign-row {
    display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1rem;
    margin-top: 1.25rem; padding-top: 0.85rem; border-top: 1px solid #CBD5E1; font-size: 0.8rem; text-align: center;
  }

  @page { size: A4 portrait; margin: 12mm 13mm; }
  @media print {
    .site-header, .nav-bar, .student-bar-wrapper, .site-footer, #search-modal,
    .no-print, .ach-hero, #ach-map-card, #ach-bonus-card, #ach-profile-card { display: none !important; }
    body { background: #FFFFFF !important; color: #000000 !important; }
    .ach-wrap { max-width: 100% !important; margin: 0 !important; padding: 0 !important; }
    .cert-frame { box-shadow: none !important; padding: 14px !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .cert-inner-border { padding: 14px !important; }
  }
`;

const html = `${getHead('My Progress, Medal Map & Achievement Certificate', extraCss)}
<body>
  ${getHeader('achievements')}

  <main id="main-content" class="ach-wrap">
    <!-- Hero Summary -->
    <section class="ach-hero no-print">
      <div class="ach-hero-row">
        <div>
          <div style="font-size:0.78rem; font-weight:800; color:#FFE6A8; letter-spacing:0.05em;">🏅 STUDENT LEARNING JOURNEY &amp; ACHIEVEMENT PORTFOLIO</div>
          <h1 style="margin:0.25rem 0 0.3rem; font-size:1.75rem; font-weight:800;">My Progress Map, Medals &amp; Achievement Certificate</h1>
          <div id="ach-student-sub" style="font-size:0.92rem; color:#DCE9F7;">Loading your personal learning record...</div>
        </div>
        <button type="button" id="btn-print-cert" class="sim-btn" style="background:#E0A526; color:#0B2A4A; font-weight:800; font-size:0.92rem; padding:0.7rem 1.25rem;">🖨️ Print / Save Achievement Certificate (PDF)</button>
      </div>
      <div class="ach-kpi-strip">
        <div class="ach-kpi"><div class="ach-kpi-val" id="kpi-overall">0%</div><div class="ach-kpi-lbl">Overall Course Completion</div></div>
        <div class="ach-kpi"><div class="ach-kpi-val" id="kpi-medals">0 / 6</div><div class="ach-kpi-lbl">Journey Medals Unlocked</div></div>
        <div class="ach-kpi"><div class="ach-kpi-val" id="kpi-diag-avg">&mdash;</div><div class="ach-kpi-lbl">Avg Diagnostic Score</div></div>
        <div class="ach-kpi"><div class="ach-kpi-val" id="kpi-tier">Emerging</div><div class="ach-kpi-lbl">Current Readiness Tier</div></div>
      </div>
    </section>

    <!-- 1. Visual Unlock Journey Map -->
    <section id="ach-map-card" class="ach-card no-print">
      <h2>🗺️ DJJ20263 Unlock Journey Map &amp; Topic Medals</h2>
      <p style="font-size:0.86rem; color:#475569; margin:0 0 1rem;">
        Complete all 6 sections and the End-of-Topic Diagnostic in each topic to earn its medal and unlock the next stage on your engineering journey.
      </p>
      <div id="journey-map" class="journey-map"></div>
    </section>

    <!-- 2. Special Competency Badges -->
    <section id="ach-bonus-card" class="ach-card no-print">
      <h2>🎖️ Special Engineering &amp; Focus Badges</h2>
      <div id="bonus-grid" class="bonus-grid"></div>
    </section>

    <!-- 3. Individual Competency & Potential Analysis -->
    <section id="ach-profile-card" class="ach-card no-print">
      <h2>📊 Individual Competency, Cognitive &amp; Focus Evaluation</h2>
      <div id="comp-grid" class="comp-grid"></div>
      <div id="potential-box" style="background:#EFF6FB; border-left:5px solid #1F5FA8; border-radius:8px; padding:0.95rem 1.15rem; font-size:0.89rem; color:#0B2A4A; line-height:1.6;"></div>
    </section>

    <!-- 4. Printable Individual Achievement Result & Certificate -->
    <section class="cert-frame" id="cert-section" aria-label="Printable Achievement Certificate and Competency Report">
      <div class="cert-inner-border">
        <div class="cert-top">
          <div style="display:flex; align-items:center; gap:0.85rem;">
            <img src="assets/img/pmm-logo.png" alt="Politeknik Merlimau Melaka Logo" class="cert-logo">
            <div>
              <div style="font-size:0.95rem; font-weight:800; color:#0B2A4A;">POLITEKNIK MERLIMAU MELAKA</div>
              <div style="font-size:0.8rem; font-weight:700; color:#1F5FA8;">Department of Mechanical Engineering (JKM)</div>
              <div style="font-size:0.76rem; color:#475569;">DJJ20263 – Electrical and Electronic Technology (Interactive Learning Course)</div>
            </div>
          </div>
          <div style="text-align:right; font-size:0.78rem; color:#475569;">
            <div id="cert-type-badge" style="display:inline-block; background:#0B2A4A; color:#FFE6A8; font-weight:800; padding:3px 10px; border-radius:999px; margin-bottom:4px;">ACHIEVEMENT STATEMENT</div>
            <div id="cert-date-line">Issued: &mdash;</div>
          </div>
        </div>

        <div class="cert-title-main">
          <h3 id="cert-heading">Individual Achievement &amp; Readiness Statement</h3>
          <div style="font-size:0.85rem; color:#475569;">This record certifies the interactive learning progress and diagnostic competency profile of</div>
          <div id="cert-name" class="cert-student-name">STUDENT NAME</div>
          <div id="cert-id-line" style="font-size:0.86rem; font-weight:700; color:#334155;">Matric No.: &mdash; &bull; Class: &mdash;</div>
        </div>

        <!-- Earned Medals Row on Certificate -->
        <div id="cert-medals-strip" style="display:flex; justify-content:center; flex-wrap:wrap; gap:0.6rem; margin:0.9rem 0;"></div>

        <!-- Numeric Summary Table -->
        <div style="overflow-x:auto; margin:0.85rem 0;">
          <table class="eet-table" style="font-size:0.82rem; margin:0;">
            <thead>
              <tr>
                <th>Topic</th>
                <th>Sections Done</th>
                <th>Topic Diagnostic</th>
                <th>Medal Status</th>
              </tr>
            </thead>
            <tbody id="cert-topic-tbody"></tbody>
          </table>
        </div>

        <!-- Individual Commentary (Calculation, Cognitive, Focus & Potential) -->
        <div id="cert-commentary" class="cert-commentary"></div>

        <div class="cert-sign-row">
          <div>
            <div style="font-weight:800; color:#0B2A4A;">Course Platform</div>
            <div style="color:#475569;">ILC-DJJ20263-EET (PMM JKM)</div>
          </div>
          <div>
            <div style="font-weight:800; color:#0B2A4A;">Readiness Classification</div>
            <div id="cert-tier-foot" style="color:#1F5FA8; font-weight:700;">&mdash;</div>
          </div>
          <div>
            <div style="font-weight:800; color:#0B2A4A;">Verification Note</div>
            <div style="color:#475569;">Self-Study &amp; Diagnostic Portfolio (Non-Exam Grade)</div>
          </div>
        </div>
      </div>
    </section>
  </main>

  ${getFooter()}
  ${getCommonScripts()}
  <script>
    (function() {
      var TOPIC_META = [
        { id: 1, medal: '⚡', name: 'Circuit Starter', topicTitle: 'Topic 1.0: Intro E&E', reqSec: 6 },
        { id: 2, medal: '🧲', name: 'Electromagnetism Explorer', topicTitle: 'Topic 2.0: Electromagnetism', reqSec: 6 },
        { id: 3, medal: '⚙️', name: 'Motor & Drive Specialist', topicTitle: 'Topic 3.0: Motor & Generator', reqSec: 6 },
        { id: 4, medal: '🤖', name: 'Automation Logic Builder', topicTitle: 'Topic 4.0: Automation Control', reqSec: 6 },
        { id: 5, medal: '🔬', name: 'Practical Lab Engineer', topicTitle: 'Topic 5.0: Practical & Lab', reqSec: 6 }
      ];

      function esc(s) {
        return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      }

      function getAccountKey(base, profile) {
        var acct = (profile && (profile.email || profile.matric)) ? String(profile.email || profile.matric).trim().toLowerCase() : '';
        return acct ? (base + '::' + acct) : base;
      }

      function loadStudentData(profile) {
        var prog = {};
        var tDiag = {};
        var overallDiag = null;
        try {
          prog = JSON.parse(localStorage.getItem(getAccountKey('djj20263_progress_v2025', profile)) || '{}');
        } catch (e) {}
        try {
          tDiag = JSON.parse(localStorage.getItem(getAccountKey('djj20263_topic_diag_v1', profile)) || '{}');
        } catch (e) {}
        try {
          var allSubs = JSON.parse(localStorage.getItem('djj20263_diagnostic_submissions_v1') || '[]');
          var myMatric = profile && profile.matric ? String(profile.matric).toUpperCase() : '';
          overallDiag = allSubs.find(function(x) { return String(x.studentId || '').toUpperCase() === myMatric; }) || null;
        } catch (e) {}
        return { prog: prog, tDiag: tDiag, overallDiag: overallDiag };
      }

      function buildPage() {
        var profile = (window.EETAuth && window.EETAuth.getSession()) || { name: 'STUDENT', matric: 'PMM', studentClass: 'DKM', role: 'student' };
        var isStaff = !!(window.EETAuth && window.EETAuth.isStaffOrAdmin(profile));
        var store = loadStudentData(profile);

        document.getElementById('ach-student-sub').textContent =
          (profile.name || 'STUDENT') + ' (' + (profile.matric || 'PMM') + ') • Class: ' + (profile.studentClass || 'DKM') +
          (isStaff ? ' • Staff/Admin Preview Mode' : '');

        var totalSecDone = 0;
        var totalSecMax = 30;
        var topicMedalsEarned = 0;
        var diagScores = [];
        var totalUnable = 0;
        var rows = [];

        TOPIC_META.forEach(function(tm) {
          var tData = store.prog[String(tm.id)] || {};
          var secDone = Object.keys(tData).filter(function(k) { return !!tData[k]; }).length;
          var secCapped = Math.min(tm.reqSec, secDone);
          totalSecDone += secCapped;
          var dInfo = store.tDiag[String(tm.id)] || null;
          var diagDone = !!(dInfo && dInfo.done);
          if (diagDone && typeof dInfo.pct === 'number') {
            diagScores.push(dInfo.pct);
            totalUnable += (dInfo.unableCount || 0);
          }
          var earned = (secCapped >= tm.reqSec) && diagDone;
          if (earned) topicMedalsEarned++;
          var unlocked = isStaff || (window.EETAuth && window.EETAuth.isTopicUnlocked(tm.id));
          rows.push({
            meta: tm,
            secDone: secCapped,
            reqSec: tm.reqSec,
            secPct: Math.round((secCapped / tm.reqSec) * 100),
            dInfo: dInfo,
            diagDone: diagDone,
            earned: earned,
            unlocked: unlocked
          });
        });

        var overallPct = Math.round((totalSecDone / totalSecMax) * 100);
        var masterEarned = (topicMedalsEarned === 5) && !!store.overallDiag;
        var totalMedals = topicMedalsEarned + (masterEarned ? 1 : 0);

        if (store.overallDiag && typeof store.overallDiag.pct === 'number') {
          diagScores.push(store.overallDiag.pct);
        }
        var avgDiag = diagScores.length ? Math.round(diagScores.reduce(function(a, b) { return a + b; }, 0) / diagScores.length) : null;

        // 4 Personal Competency Dimensions
        var calcScore = avgDiag !== null ? avgDiag : Math.round(overallPct * 0.5);
        var cogScore = store.overallDiag && store.overallDiag.domainScores && store.overallDiag.domainScores.G
          ? Math.round((store.overallDiag.domainScores.G.got / Math.max(1, store.overallDiag.domainScores.G.max)) * 100)
          : (avgDiag !== null ? Math.max(0, avgDiag - 5) : Math.round(overallPct * 0.45));
        var focusScore = Math.min(100, Math.round((overallPct * 0.7) + ((topicMedalsEarned / 5) * 30)));
        var composite = Math.round((calcScore * 0.4) + (cogScore * 0.3) + (focusScore * 0.3));

        var tierLabel = 'Emerging Foundation';
        if (composite >= 80 && topicMedalsEarned >= 4) tierLabel = 'Distinction-Ready Engineer';
        else if (composite >= 65) tierLabel = 'Capable Engineering Technologist';
        else if (composite >= 45) tierLabel = 'Developing Technician';

        // Update Hero KPIs
        document.getElementById('kpi-overall').textContent = overallPct + '%';
        document.getElementById('kpi-medals').textContent = totalMedals + ' / 6';
        document.getElementById('kpi-diag-avg').textContent = avgDiag !== null ? (avgDiag + '%') : '—';
        document.getElementById('kpi-tier').textContent = tierLabel;

        // Render Journey Map (5 Topic Nodes + 1 Master Trophy Node)
        var mapHtml = rows.map(function(r) {
          var cls = r.earned ? 'earned' : (r.unlocked ? 'current' : 'locked');
          var pill = r.earned
            ? '<span class="j-pill j-pill-earned">✓ Medal Earned</span>'
            : (r.unlocked
                ? ('<a href="topic' + r.meta.id + '.html" class="j-pill j-pill-curr" style="text-decoration:none;">▶ In Progress (' + r.secDone + '/' + r.reqSec + ')</a>')
                : '<span class="j-pill j-pill-lock">🔒 Locked</span>');
          return '<div class="j-node ' + cls + '">'
            + '<div class="j-medal">' + (r.earned ? r.meta.medal : (r.unlocked ? '🎯' : '🔒')) + '</div>'
            + '<div class="j-stage">Stage ' + r.meta.id + '</div>'
            + '<div class="j-title">' + r.meta.name + '</div>'
            + '<div class="j-sub">' + r.meta.topicTitle + '<br>Sections: ' + r.secDone + '/' + r.reqSec + (r.diagDone ? (' • Diag: ' + r.dInfo.pct + '%') : '') + '</div>'
            + pill + '</div>';
        }).join('');

        mapHtml += '<div class="j-node ' + (masterEarned ? 'earned' : (topicMedalsEarned === 5 ? 'current' : 'locked')) + '">'
          + '<div class="j-medal">' + (masterEarned ? '🏆' : (topicMedalsEarned === 5 ? '🧭' : '🔒')) + '</div>'
          + '<div class="j-stage">Final Stage</div>'
          + '<div class="j-title">Engineering Readiness Master</div>'
          + '<div class="j-sub">Complete all 5 Topic Medals + Overall 28-Q Readiness Diagnostic</div>'
          + (masterEarned
              ? '<span class="j-pill j-pill-earned">🏆 Master Trophy</span>'
              : '<a href="diagnostic.html" class="j-pill j-pill-curr" style="text-decoration:none;">🧭 Overall 28-Q Diagnostic</a>')
          + '</div>';
        document.getElementById('journey-map').innerHTML = mapHtml;

        // Special Bonus Badges
        var bonuses = [
          { ico: '🧮', title: 'Calculation Fluency Badge', earned: avgDiag !== null && avgDiag >= 75, desc: 'Achieve 75%+ average across completed Diagnostic Assessments.' },
          { ico: '🎯', title: 'Consistent Focus Badge', earned: topicMedalsEarned >= 3 && totalUnable <= 3, desc: 'Complete at least 3 Topic Diagnostics with steady attempt focus.' },
          { ico: '🧭', title: 'Readiness Pioneer Badge', earned: !!store.overallDiag, desc: 'Complete the 28-question Overall Engineering Mathematics Diagnostic.' }
        ];
        document.getElementById('bonus-grid').innerHTML = bonuses.map(function(b) {
          return '<div class="bonus-card ' + (b.earned ? 'earned' : 'locked') + '">'
            + '<div class="bonus-ico">' + b.ico + '</div>'
            + '<div><div style="font-weight:800; font-size:0.88rem; color:#0B2A4A;">' + b.title + ' ' + (b.earned ? '<span style="color:#166534;">✓</span>' : '<span style="color:#64748B;">(Locked)</span>') + '</div>'
            + '<div style="font-size:0.78rem; color:#475569;">' + b.desc + '</div></div></div>';
        }).join('');

        // Personalized Competency Commentary
        var calcMsg = avgDiag === null
          ? 'No diagnostic scores recorded yet. Complete your first End-of-Topic Diagnostic to measure numerical & formula fluency.'
          : (calcScore >= 75
              ? 'Strong numerical fluency, SI prefix discipline, and formula manipulation across engineering calculations.'
              : (calcScore >= 50
                  ? 'Developing calculation skills — you handle standard substitutions well, and practising SI prefixes, area conversions, and formula rearrangement will boost accuracy.'
                  : 'Foundational calculation support recommended — focus step-by-step on SI prefixes (mA, kΩ, mm²), fractions/reciprocals, and rearranging equations before multi-step problems.'));

        var cogMsg = avgDiag === null
          ? 'Complete Topic Diagnostics and the Overall Diagnostic to evaluate engineering problem-solving and error-analysis reasoning.'
          : (cogScore >= 70
              ? 'Capable of translating circuit schematics, magnetic cores, motor data, and lab graphs into accurate engineering solutions.'
              : (cogScore >= 50
                  ? 'Good foundational grasp of concepts; use the Given → Required → Formula → Substitute scaffold to strengthen multi-step engineering analysis.'
                  : 'Practical intuition is a strength — pair hands-on lab observations with guided worked examples to build confidence in engineering analysis.'));

        var focusMsg = focusScore >= 80
          ? 'Excellent self-directed learning discipline! You progressed consistently through chained sections and diagnostic checkpoints.'
          : (focusScore >= 40
              ? 'Steady progress underway (' + totalSecDone + '/30 sections completed). Keep completing each topic chain to unlock upcoming modules.'
              : 'Just getting started (' + totalSecDone + '/30 sections completed). Aim to complete Topic 1 sections and Topic 1 Diagnostic first to build momentum.');

        var strongTopics = rows.filter(function(r) { return r.diagDone && r.dInfo.pct >= 70; }).map(function(r) { return 'Topic ' + r.meta.id; });
        var growTopics = rows.filter(function(r) { return r.diagDone && r.dInfo.pct < 60; }).map(function(r) { return 'Topic ' + r.meta.id; });
        var potentialMsg = '<strong>🌟 Overall Readiness Tier: ' + tierLabel + '</strong><br>'
          + (strongTopics.length ? ('<strong>Demonstrated Strengths:</strong> Solid readiness shown in ' + strongTopics.join(', ') + '. ') : '')
          + (growTopics.length ? ('<strong>Priority Growth Areas:</strong> Targeted revision in ' + growTopics.join(', ') + ' will make the biggest improvement in your DJJ20263 performance. ') : '')
          + 'Remember: mathematical engineering fluency is a trainable skill — steady practice with SI units, worked examples, and diagnostic checkpoints builds strong technical confidence.';

        document.getElementById('comp-grid').innerHTML = ''
          + '<div class="comp-box"><div class="comp-head"><span>🧮 Calculation &amp; Numerical Mastery</span><span>' + calcScore + '%</span></div><div class="comp-track"><div class="comp-fill" style="width:' + calcScore + '%;"></div></div><div class="comp-desc">' + calcMsg + '</div></div>'
          + '<div class="comp-box" style="border-left-color:#0F766E;"><div class="comp-head"><span>🧠 Cognitive &amp; Engineering Reasoning</span><span>' + cogScore + '%</span></div><div class="comp-track"><div class="comp-fill" style="width:' + cogScore + '%; background:#0F766E;"></div></div><div class="comp-desc">' + cogMsg + '</div></div>'
          + '<div class="comp-box" style="border-left-color:#E0A526;"><div class="comp-head"><span>🎯 Learning Focus &amp; Discipline</span><span>' + focusScore + '%</span></div><div class="comp-track"><div class="comp-fill" style="width:' + focusScore + '%; background:#D97706;"></div></div><div class="comp-desc">' + focusMsg + '</div></div>';
        document.getElementById('potential-box').innerHTML = potentialMsg;

        // Populate Printable Certificate & Achievement Statement
        var fullComplete = topicMedalsEarned === 5;
        document.getElementById('cert-type-badge').textContent = fullComplete ? 'CERTIFICATE OF COMPLETION' : 'INTERIM ACHIEVEMENT STATEMENT';
        document.getElementById('cert-heading').textContent = fullComplete
          ? 'Certificate of Course Completion & Readiness'
          : 'Individual Achievement & Learning Readiness Statement';
        document.getElementById('cert-date-line').textContent = 'Issued: ' + new Date().toLocaleDateString('en-MY', { year: 'numeric', month: 'short', day: 'numeric' });
        document.getElementById('cert-name').textContent = String(profile.name || 'STUDENT').toUpperCase();
        document.getElementById('cert-id-line').textContent = 'Matric No.: ' + String(profile.matric || '-').toUpperCase() + '  •  Class: ' + String(profile.studentClass || '-').toUpperCase() + '  •  Course Completion: ' + overallPct + '%';
        document.getElementById('cert-tier-foot').textContent = tierLabel + ' (' + totalMedals + '/6 Medals)';

        var earnedList = rows.filter(function(r) { return r.earned; });
        document.getElementById('cert-medals-strip').innerHTML = earnedList.length
          ? earnedList.map(function(r) {
              return '<span style="background:#FFFBEB; border:1.5px solid #E0A526; color:#0B2A4A; padding:4px 10px; border-radius:999px; font-size:0.78rem; font-weight:800;">' + r.meta.medal + ' ' + r.meta.name + '</span>';
            }).join('') + (masterEarned ? '<span style="background:#0B2A4A; color:#FFE6A8; padding:4px 10px; border-radius:999px; font-size:0.78rem; font-weight:800;">🏆 Readiness Master</span>' : '')
          : '<span style="font-size:0.8rem; color:#64748B;">Complete Topic 1.0 sections + Topic 1.0 Diagnostic to earn your first medal.</span>';

        document.getElementById('cert-topic-tbody').innerHTML = rows.map(function(r) {
          return '<tr><td><strong>' + r.meta.topicTitle + '</strong></td>'
            + '<td>' + r.secDone + ' / ' + r.reqSec + ' (' + r.secPct + '%)</td>'
            + '<td>' + (r.diagDone ? (r.dInfo.score + ' / ' + r.dInfo.maxMarks + ' (' + r.dInfo.pct + '%)') : 'Not yet taken') + '</td>'
            + '<td>' + (r.earned ? ('<strong>' + r.meta.medal + ' ' + r.meta.name + '</strong>') : (r.unlocked ? 'In Progress' : 'Locked')) + '</td></tr>';
        }).join('');

        document.getElementById('cert-commentary').innerHTML = ''
          + '<div style="font-weight:800; color:#0B2A4A; margin-bottom:0.45rem;">Individual Competency &amp; Potential Review:</div>'
          + '<p style="margin:0 0 0.45rem;"><strong>1. Calculation &amp; Numerical Mastery (' + calcScore + '%):</strong> ' + calcMsg + '</p>'
          + '<p style="margin:0 0 0.45rem;"><strong>2. Cognitive &amp; Engineering Reasoning (' + cogScore + '%):</strong> ' + cogMsg + '</p>'
          + '<p style="margin:0 0 0.45rem;"><strong>3. Focus &amp; Learning Discipline (' + focusScore + '%):</strong> ' + focusMsg + '</p>'
          + '<p style="margin:0;"><strong>4. Readiness &amp; Potential Summary:</strong> ' + potentialMsg.replace(/<br>/g, ' ') + '</p>';
      }

      document.addEventListener('DOMContentLoaded', function() {
        if (window.EETTracker) window.EETTracker.init();
        buildPage();
        document.getElementById('btn-print-cert').addEventListener('click', function() { window.print(); });
      });
    })();
  </script>
</body>
</html>`;

fs.writeFileSync(path.join(__dirname, '..', 'my_achievements.html'), html, 'utf8');
console.log('Generated my_achievements.html successfully.');
