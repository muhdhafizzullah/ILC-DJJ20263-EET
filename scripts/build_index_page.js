const fs = require('fs');
const path = require('path');
const { getHead, getHeader, getFooter, formatSlideDeckBar, getCommonScripts } = require('./build_helpers');

const extraCss = `
  .hero-banner {
    background: linear-gradient(135deg, #0B2A4A 0%, #1F5FA8 100%);
    color: #FFFFFF;
    border-radius: var(--radius-lg);
    padding: 2.25rem 2rem;
    margin-bottom: 2rem;
    border-bottom: 4px solid #E0A526;
    box-shadow: var(--shadow-md);
  }
  .hero-badge {
    display: inline-block;
    background: rgba(224, 165, 38, 0.22);
    border: 1px solid #E0A526;
    color: #FFE6A8;
    font-size: 0.82rem;
    font-weight: 700;
    padding: 0.3rem 0.85rem;
    border-radius: 20px;
    margin-bottom: 0.9rem;
    letter-spacing: 0.4px;
  }
  .hero-title { font-size: 2.1rem; font-weight: 800; line-height: 1.25; margin-bottom: 0.75rem; }
  .hero-desc { font-size: 1.02rem; color: #DCE9F7; max-width: 860px; line-height: 1.65; margin-bottom: 1.35rem; }
  .hero-quick-stats {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(165px, 1fr));
    gap: 0.9rem;
    margin-top: 1.25rem;
    padding-top: 1.25rem;
    border-top: 1px solid rgba(255, 255, 255, 0.18);
  }
  .stat-card { background: rgba(255, 255, 255, 0.09); padding: 0.8rem 1rem; border-radius: var(--radius-sm); }
  .stat-val { font-size: 1.4rem; font-weight: 800; color: #E0A526; }
  .stat-lbl { font-size: 0.8rem; color: #C9DEF4; }

  .topics-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));
    gap: 1.35rem;
    margin-bottom: 2.25rem;
  }
  .topic-card {
    background: #FFFFFF;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    padding: 1.4rem;
    display: flex;
    flex-direction: column;
    box-shadow: var(--shadow-sm);
    transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
    text-decoration: none;
    color: inherit;
  }
  .topic-card:hover { transform: translateY(-3px); box-shadow: var(--shadow-md); border-color: #1F5FA8; }
  .card-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.65rem; }
  .card-badge {
    font-size: 0.75rem; font-weight: 700; padding: 0.2rem 0.6rem; border-radius: 12px;
    background: #DCE9F7; color: #0B2A4A; border: 1px solid #B5CFE9;
  }
  .card-weeks { font-size: 0.78rem; font-weight: 600; color: #5B6675; }
  .card-heading { font-size: 1.2rem; font-weight: 700; color: #0B2A4A; margin-bottom: 0.5rem; line-height: 1.35; }
  .card-summary { font-size: 0.91rem; color: #4A5B70; margin-bottom: 1.1rem; flex: 1; line-height: 1.55; }
  .card-progress-wrap { margin-top: auto; }
  .card-prog-row { display: flex; justify-content: space-between; font-size: 0.8rem; font-weight: 600; color: #0B2A4A; margin-bottom: 0.3rem; }
  .card-prog-bg { height: 8px; background: #E6EFF8; border-radius: 999px; overflow: hidden; }
  .card-prog-fill { height: 100%; background: linear-gradient(90deg, #1F5FA8, #E0A526); width: 0%; transition: width 0.3s ease; }

  .hub-panel {
    background: #FFFFFF;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    padding: 1.5rem;
    margin-bottom: 1.75rem;
    box-shadow: var(--shadow-sm);
  }
  .hub-panel h2 { color: #0B2A4A; font-size: 1.3rem; margin-bottom: 0.9rem; border-bottom: 2px solid #E0A526; padding-bottom: 0.4rem; }
`;

const html = `${getHead('Course Overview', extraCss)}
<body>
  ${getHeader('home')}

  <main style="max-width: 1260px; width: 100%; margin: 1.75rem auto; padding: 0 1.25rem; flex: 1;">
    <!-- Hero Banner -->
    <section class="hero-banner">
      <div class="hero-badge">OFFICIAL COURSE OUTLINE • SIGNED 04.08.2025 • PMM JKM</div>
      <h1 class="hero-title">DJJ20263 – Electrical and Electronic Technology</h1>
      <p class="hero-desc">
        <strong>Official Synopsis <span class="auth-badge badge-official">Official Syllabus</span>:</strong>
        Electrical and Electronic Technology exposes students to the basic electrical circuit concept and electronic components,
        the application of electromagnetism in electrical machines, transformers and usage of renewable energy.
        The course focuses on the different types of electrical circuit, the relationship between current and voltage including
        the resistance and function of electronic components. This course also exposes the students to the demonstration of
        experiments in Electrical and Electronic Technology.
      </p>
      <div class="hero-quick-stats">
        <div class="stat-card"><div class="stat-val">3 Credits</div><div class="stat-lbl">Prerequisite: None</div></div>
        <div class="stat-card"><div class="stat-val">50% / 50%</div><div class="stat-lbl">CA (50%) + Final Exam (50%)</div></div>
        <div class="stat-card"><div class="stat-val">49.5 Hours</div><div class="stat-lbl">25.5h Lec • 14h Tut • 10h Prac</div></div>
        <div class="stat-card"><div class="stat-val">5 Topics</div><div class="stat-lbl">50 Interactive Quiz Questions</div></div>
      </div>
    </section>

    ${formatSlideDeckBar('outline', 'DJJ20263_Course_Outline_PMM.pdf', 'DJJ20263 Course Outline (Signed 04.08.2025)')}

    <!-- Learning Modules Grid -->
    <h2 style="color:#0B2A4A; font-size:1.45rem; margin-bottom:1rem;">Interactive Learning Modules</h2>
    <section class="topics-grid">
      <a href="topic1.html" class="topic-card">
        <div class="card-top"><span class="card-badge">Topic 1.0</span><span class="card-weeks">W1–W3 • Test 1</span></div>
        <div class="card-heading">Introduction to Electrical and Electronic</div>
        <div class="card-summary">Component symbols &amp; functions, energy sources, National Grid &amp; cable colour codes, DC vs AC waveforms, Ohm's Law, power, energy &amp; resistor networks. Includes Ohm's Law &amp; Circuit Simulator.</div>
        <div class="card-progress-wrap">
          <div class="card-prog-row"><span>Progress</span><span id="hub-pct-1">0%</span></div>
          <div class="card-prog-bg"><div class="card-prog-fill" id="hub-bar-1"></div></div>
        </div>
      </a>

      <a href="topic2.html" class="topic-card">
        <div class="card-top"><span class="card-badge">Topic 2.0</span><span class="card-weeks">W4–W6 • Quiz 1 &amp; Test 1</span></div>
        <div class="card-heading">Electromagnetisms and Electrostatic</div>
        <div class="card-summary">Magnets, electrostatic charges, Faraday's &amp; Lenz's Law, MMF, flux &amp; reluctance, current-carrying conductors, self/mutual inductance, L/C energy, and transformer turns ratio. Includes Transformer Simulator.</div>
        <div class="card-progress-wrap">
          <div class="card-prog-row"><span>Progress</span><span id="hub-pct-2">0%</span></div>
          <div class="card-prog-bg"><div class="card-prog-fill" id="hub-bar-2"></div></div>
        </div>
      </a>

      <a href="topic3.html" class="topic-card">
        <div class="card-top"><span class="card-badge">Topic 3.0</span><span class="card-weeks">W7–W10 • Test 2</span></div>
        <div class="card-heading">Motor &amp; Generator</div>
        <div class="card-summary">Types of generators &amp; motors, 8 basic machine components, Fleming's Right- &amp; Left-Hand Rules, torque &amp; efficiency, DC vs AC operation, synchronous speed, slip, rotor speed &amp; rotor frequency.</div>
        <div class="card-progress-wrap">
          <div class="card-prog-row"><span>Progress</span><span id="hub-pct-3">0%</span></div>
          <div class="card-prog-bg"><div class="card-prog-fill" id="hub-bar-3"></div></div>
        </div>
      </a>

      <a href="topic4.html" class="topic-card">
        <div class="card-top"><span class="card-badge">Topic 4.0</span><span class="card-weeks">W10–W14 • Test 2</span></div>
        <div class="card-heading">Automation Control System</div>
        <div class="card-summary">Open/closed-loop systems, 6 engineering diagram types, analogue vs digital, 7 logic gates, Boolean Algebra, sensors, transistor &amp; H-bridge interfacing, PLC/MCU/MPU, and 3-input logic design.</div>
        <div class="card-progress-wrap">
          <div class="card-prog-row"><span>Progress</span><span id="hub-pct-4">0%</span></div>
          <div class="card-prog-bg"><div class="card-prog-fill" id="hub-bar-4"></div></div>
        </div>
      </a>

      <a href="topic5.html" class="topic-card">
        <div class="card-top"><span class="card-badge">Topic 5.0</span><span class="card-weeks">W3, W6–W9, W11 • Practical</span></div>
        <div class="card-heading">Practical &amp; Laboratory Skills</div>
        <div class="card-summary">Lab safety &amp; SOP, electrical protection (Fuse/MCB/RCCB/Earthing), Malaysian copper cable sizing, multimeter/oscilloscope operation, measurement uncertainty, and CLO3 report writing.</div>
        <div class="card-progress-wrap">
          <div class="card-prog-row"><span>Progress</span><span id="hub-pct-5">0%</span></div>
          <div class="card-prog-bg"><div class="card-prog-fill" id="hub-bar-5"></div></div>
        </div>
      </a>

      <a href="diagnostic.html" class="topic-card" style="background: linear-gradient(180deg, #FFFFFF 0%, #ECFDF5 100%); border-color:#86EFAC;">
        <div class="card-top"><span class="card-badge" style="background:#DCFCE7; color:#166534; border-color:#86EFAC;">Diagnostic</span><span class="card-weeks">28 Qs • 100 Marks • 60 min</span></div>
        <div class="card-heading">🧭 Engineering Mathematics Readiness Diagnostic</div>
        <div class="card-summary">Structured 28-question diagnostic (18 Mathematical Foundation + 10 Engineering Application) identifying specific barriers in SI prefixes, fractions, algebra, unit conversion, and DJJ20263 problem-solving.</div>
        <div style="font-size:0.85rem; font-weight:700; color:#166534; margin-top:auto;">Open Diagnostic Assessment &rarr;</div>
      </a>

      <a href="my_achievements.html" class="topic-card" style="background: linear-gradient(180deg, #FFFFFF 0%, #FFFBEB 100%); border-color:#FCD34D;">
        <div class="card-top"><span class="card-badge" style="background:#FEF3C7; color:#92400E; border-color:#FCD34D;">Student Portfolio</span><span class="card-weeks">Medals &amp; Certificate</span></div>
        <div class="card-heading">🏅 My Progress Map, Medals &amp; Certificate</div>
        <div class="card-summary">Track your visual unlock journey map across Topics 1.0–5.0, collect topic medals and competency badges, and generate your printable Achievement Statement &amp; Certificate with personalised commentary.</div>
        <div style="font-size:0.85rem; font-weight:700; color:#B45309; margin-top:auto;">Open My Achievements &rarr;</div>
      </a>

      <a href="calculator_guide.html" class="topic-card" style="background: linear-gradient(180deg, #FFFFFF 0%, #EFF6FB 100%); border-color:#93C5FD;">
        <div class="card-top"><span class="card-badge" style="background:#DBEAFE; color:#1E40AF; border-color:#93C5FD;">Toolkit</span><span class="card-weeks">Casio fx-570EX &amp; SI</span></div>
        <div class="card-heading">🧮 Casio fx-570EX, SI Units &amp; Prefix Guide</div>
        <div class="card-summary">Button-by-button Casio fx-570EX ClassWiz tutorials (×10ˣ, x⁻¹, ■/□, ENG, √■), SI prefix &amp; mm²/cm² area converter, Equation → Substitution → Answer format, and 5-Q calculator drill.</div>
        <div style="font-size:0.85rem; font-weight:700; color:#1F5FA8; margin-top:auto;">Open Calculator Guide &rarr;</div>
      </a>

      <a href="glossary.html" class="topic-card" style="background: linear-gradient(180deg, #FFFFFF 0%, #F4F7FB 100%);">
        <div class="card-top"><span class="card-badge" style="background:#FFF4D6; color:#7A5308; border-color:#E0A526;">Reference</span><span class="card-weeks">A–Z Search</span></div>
        <div class="card-heading">Course Glossary &amp; Formula Reference</div>
        <div class="card-summary">Searchable dictionary of essential Electrical &amp; Electronic Technology terms, SI units, symbols, and key equations across Topics 1.0 to 5.0.</div>
        <div style="font-size:0.85rem; font-weight:700; color:#1F5FA8; margin-top:auto;">Open Glossary &rarr;</div>
      </a>
    </section>

    <!-- CLO & PLO Panel -->
    <section class="hub-panel">
      <h2>Course Learning Outcomes (CLO) &amp; Programme Learning Outcomes (PLO) <span class="auth-badge badge-official">Official Course Outline</span></h2>
      <div class="eet-table-wrap">
        <table class="eet-table">
          <thead>
            <tr><th style="width:110px;">CLO</th><th>Official Statement (Exact from Signed Course Outline dated 04.08.2025)</th><th style="width:130px;">Taxonomy / PLO</th></tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>CLO1</strong></td>
              <td>Apply fundamental knowledge in electricity, electronic, electromagnetisms and Electrostatics in motor and generator control systems to solve related problems in Electrical technology.</td>
              <td><strong>C3, PLO1</strong></td>
            </tr>
            <tr>
              <td><strong>CLO2</strong></td>
              <td>Organize appropriate experiments in groups according to Standard Operating Procedure.</td>
              <td><strong>P4, PLO5</strong></td>
            </tr>
            <tr>
              <td><strong>CLO3</strong></td>
              <td>Demonstrate continuous learning and information management skills while engaging in independent acquisition of new knowledge and skills in laboratory report.</td>
              <td><strong>A3, PLO11</strong></td>
            </tr>
          </tbody>
        </table>
      </div>
      <ul style="margin-left:1.25rem; font-size:0.93rem; line-height:1.6;">
        <li><strong>PLO1:</strong> apply knowledge of applied mathematics, applied science, computer and engineering fundamentals and an engineering specialisation as specified in DK1 to DK4 respectively to wide practical procedures and practices in area of mechanical engineering.</li>
        <li><strong>PLO5:</strong> apply appropriate techniques, resources, and modern engineering computing and IT tools to well-defined engineering problems, with an awareness of the limitations (DK2 and DK6).</li>
        <li><strong>PLO 11:</strong> recognise the need for, and have the ability for i) independent and lifelong learning and ii) critical thinking in the face of specialised technical knowledge (DK8).</li>
      </ul>
    </section>

    <!-- Teaching Schedule Panel -->
    <section class="hub-panel">
      <h2>Official Teaching Schedule <span class="auth-badge badge-official">Official Course Outline</span></h2>
      <div class="eet-table-wrap">
        <table class="eet-table">
          <thead>
            <tr><th>Topic</th><th>Content</th><th>Contact Hours</th><th>Assessment Method</th><th>Weeks</th></tr>
          </thead>
          <tbody>
            <tr><td><strong>1.0</strong></td><td>Introduction to Electrical and Electronic</td><td>6 h lecture, 3 h tutorial</td><td>Test 1</td><td>W1–W3</td></tr>
            <tr><td><strong>2.0</strong></td><td>Electromagnetisms and Electrostatic</td><td>5.5 h lecture, 3 h tutorial</td><td>Quiz 1, Test 1</td><td>W4–W6</td></tr>
            <tr><td><strong>3.0</strong></td><td>Motor &amp; Generator</td><td>7 h lecture, 3 h tutorial</td><td>Test 2</td><td>W7–W10</td></tr>
            <tr><td><strong>4.0</strong></td><td>Automation Control System</td><td>7 h lecture, 5 h tutorial</td><td>Test 2</td><td>W10–W14</td></tr>
            <tr><td><strong>5.0</strong></td><td>Practical</td><td>10 h practical</td><td>Practical Task 1(P) W3; Task 2(P) W6–W7; Task 3(P) W8–W9; Task 3(A) W11</td><td>W3, W6–W9, W11</td></tr>
            <tr style="background:#EFF6FB; font-weight:700;"><td colspan="2">Total Contact Hours</td><td colspan="3">25.5 hours lecture • 14 hours tutorial • 10 hours practical</td></tr>
          </tbody>
        </table>
      </div>
      <p style="font-size:0.85rem; color:#5B6675;">Prepared by: Nor Hamidah Binti Yatim (Lecturer, JKM PMM) • Verified by: Nurul Ayunni Binti Abdul Latif (Head of Programme DKM, JKM PMM) • Date: 04.08.2025.</p>
    </section>

    <!-- Official References & Lecturer Review Flags -->
    <section class="hub-panel">
      <h2>Official References &amp; Lecturer Review Notes</h2>
      <div class="ref-box" style="margin-top:0;">
        <h3>Official Course Outline &amp; E-Book References (APA 7th Edition) <span class="auth-badge badge-official">Official Sources</span></h3>
        <ol>
          <li><strong>Course Notes (PMM E-Book):</strong> Aizura Abu Bakar, &amp; Nor Hamidah Yatim. (2025). <em>Electrical &amp; Electronic Technology (DJJ20263 Course Notes)</em>. Department of Mechanical Engineering (JKM), Politeknik Merlimau Melaka.</li>
          <li><strong>Official Syllabus:</strong> Department of Mechanical Engineering, Politeknik Merlimau Melaka. (2025). <em>DJJ20263 Electrical and Electronic Technology — Signed Course Outline (Dated 04.08.2025)</em>.</li>
          <li><strong>Main Textbook:</strong> Bird, J. (2022). <em>Bird's Electrical Circuit Theory and Technology</em> (7th ed.). Taylor &amp; Francis.</li>
          <li><strong>Additional:</strong> Floyd, T. L., &amp; Buchla, D. M. (2021). <em>Principles of Electric Circuits: Conventional Current</em> (10th ed.). Pearson Education (US).</li>
          <li><strong>Additional:</strong> Bird, J. (2021). <em>Bird's Electrical and Electronic Principles and Technology</em> (7th ed.). Routledge. <em>[Review note: Publisher copyright record shows 2022; verify before formal citation.]</em></li>
          <li><strong>Additional:</strong> Hambley, A. R. (2019). <em>Electrical Engineering: Principles &amp; Applications</em> (7th ed.). Pearson Education Limited.</li>
          <li><strong>Additional:</strong> Wang, M. (2019). <em>Understandable Electric Circuits: Key concepts</em> (2nd ed.). Institution of Engineering and Technology. <em>[Review note: Verify edition details online before citing.]</em></li>
          <li><strong>Malaysian Standards:</strong> Suruhanjaya Tenaga (Energy Commission Malaysia) — <em>MS IEC 60038 / MS IEC 60364 / IEC 60445 Cable Colour Code</em> &amp; Tenaga Nasional Berhad (TNB) Grid &amp; Tariff Guidelines.</li>
        </ol>
      </div>

      <div class="review-flag-box">
        <strong>⚠️ Items Flagged for Lecturer Review (Preserved Faithfully Without Silent Alteration):</strong>
        <ul style="margin-left:1.25rem; margin-top:0.4rem;">
          <li>Original syllabus spelling retained where official wording is quoted: <em>"Renewal"</em> (renewable), <em>"Alternate Current"</em> (alternating current), <em>"tree phase"</em> (three-phase), and <em>"nucleus transformation"</em> (nuclear).</li>
          <li>Topic 1.3.2 prints <em>V(t) = V sin(&omega;t &plusmn; &theta;)</em> without a subscript on <em>V</em>; standard peak-value notation <em>V<sub>m</sub></em> is noted alongside.</li>
          <li>Topic 2.4 numbering of 2.4.7 &amp; 2.4.8 and Topic 4.4 sub-items (printed as 4.4.1, 4.3.2, 4.3.3 in source text) should be verified against the master syllabus PDF.</li>
          <li>Malaysian LV supply standard: MS IEC 60038 nominal voltage is <strong>230/400 V</strong> (older texts quote 240/415 V), and cable colour codes are transitioning to IEC 60445 under Suruhanjaya Tenaga (Energy Commission) guidelines.</li>
          <li>Topic 5.0 Practical Task 1(P), 2(P), 3(P), and 3(A) official lab sheets were not attached; all worked lab examples in Topic 5 are clearly labelled <strong>Supplementary</strong>.</li>
        </ul>
      </div>
    </section>
  </main>

  ${getFooter()}
  ${getCommonScripts()}
  <script>
    document.addEventListener('DOMContentLoaded', () => {
      EETTracker.init();
      const counts = { 1: 6, 2: 6, 3: 6, 4: 6, 5: 5 };
      for (let t = 1; t <= 5; t++) {
        const pct = EETTracker.getStoredTopicPct(t, counts[t]);
        const txt = document.getElementById('hub-pct-' + t);
        const bar = document.getElementById('hub-bar-' + t);
        if (txt) txt.textContent = pct + '%';
        if (bar) bar.style.width = pct + '%';
      }
    });
  </script>
</body>
</html>`;

fs.writeFileSync(path.join(__dirname, '..', 'index.html'), html, 'utf8');
console.log('Generated index.html successfully.');
