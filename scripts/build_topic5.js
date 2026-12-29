const fs = require('fs');
const path = require('path');
const { getHead, getHeader, getFooter, formatWorkedExample, formatSyncCard, formatSlideDeckBar, getCommonScripts } = require('./build_helpers');
const { topic5Html } = require('./extra_notes_sections');

const topic5Quiz = [
  {
    tag: "5.1",
    question: "Before switching ON the DC power supply to a newly wired breadboard circuit, what is the FIRST mandatory safety step under laboratory SOP?",
    options: [
      "Turn the voltage knob immediately to maximum",
      "Double-check polarity, verify no short circuits, and set a safe current limit (or have the lecturer verify)",
      "Touch the IC pins to check if they are warm",
      "Connect the multimeter in resistance mode while power is ON"
    ],
    correct: 1,
    explanation: "Checking wiring polarity and setting a safe current limit before energizing prevents blown fuses, damaged ICs, and electrical hazards."
  },
  {
    tag: "5.3",
    question: "How must a Digital Multimeter (DMM) be connected to measure VOLTAGE across a resistor?",
    options: ["In series with the resistor", "In parallel across the resistor", "With the power supply switched OFF", "Across the earth terminal only"],
    correct: 1,
    explanation: "A voltmeter has very high internal resistance and is always connected in PARALLEL across the component whose voltage drop is measured."
  },
  {
    tag: "5.3",
    question: "How must an Ammeter (DMM in current mode) be connected to measure CURRENT flowing through a circuit branch?",
    options: ["In parallel across the battery", "In series with the branch by breaking the circuit loop", "With the power supply switched OFF", "Across the neutral and earth terminals"],
    correct: 1,
    explanation: "An ammeter has very low internal resistance; connecting it in parallel across a source causes a short circuit and blows the meter fuse. Always connect in SERIES."
  },
  {
    tag: "5.3",
    question: "When measuring RESISTANCE (&Omega;) of a resistor using a multimeter, the circuit power supply MUST be:",
    options: ["Switched ON at 12 V", "Switched OFF and the resistor isolated from the live circuit", "Set to AC 230 V", "Connected in parallel with an ammeter"],
    correct: 1,
    explanation: "An ohmmeter injects its own small test current; measuring resistance on an energized circuit gives false readings and can permanently damage the multimeter."
  },
  {
    tag: "5.3",
    question: "On an oscilloscope display, a sine wave has a peak-to-peak height of 4.0 vertical divisions at a Volts/Div setting of 2 V/div. What is the peak voltage V_m?",
    options: ["8.0 V", "4.0 V", "2.0 V", "1.0 V"],
    correct: 1,
    explanation: "V_pp = 4.0 div × 2 V/div = 8.0 V. Peak voltage V_m = V_pp / 2 = 4.0 V."
  },
  {
    tag: "5.3",
    question: "On a standard solderless breadboard, how are the 5 holes in each inner terminal row (e.g., a1–e1) electrically connected?",
    options: [
      "They are completely isolated",
      "They are shorted together internally in a strip, separated from f1–j1 by the center trench",
      "They are connected lengthwise from row 1 to row 60",
      "They are only connected when a 5 V power supply is attached"
    ],
    correct: 1,
    explanation: "Inner terminal rows connect 5 holes horizontally (a–e and f–j across the DIP trench), whereas outer power rails run vertically along the board."
  },
  {
    tag: "5.2",
    question: "A theoretical calculation predicts I = 25.0 mA, while the measured lab value is 24.0 mA. What is the percentage error?",
    options: ["1.0%", "4.0%", "4.17%", "2.5%"],
    correct: 1,
    explanation: "% Error = |Measured - Theoretical| / |Theoretical| × 100% = |24.0 - 25.0| / 25.0 × 100% = (1.0 / 25.0) × 100% = 4.0%."
  },
  {
    tag: "5.2",
    question: "When plotting a Voltage (y-axis) vs Current (x-axis) graph for an ohmic resistor, what physical quantity does the straight-line gradient (&Delta;V / &Delta;I) represent?",
    options: ["Power (W)", "Resistance (&Omega;)", "Conductance (S)", "Frequency (Hz)"],
    correct: 1,
    explanation: "Since V = R × I, the slope ΔV / ΔI of a V-versus-I plot directly equals the resistance R in Ohms."
  },
  {
    tag: "5.2",
    question: "Which of the following is a valid engineering reason for a small (~3%) difference between theoretical and measured resistor circuit values?",
    options: [
      "Ohm's Law does not apply in the laboratory",
      "Resistor manufacturing tolerance (e.g., ±5% gold band), lead/contact resistance, and meter tolerance",
      "The student forgot to write the date",
      "Gravity changed the voltage"
    ],
    correct: 1,
    explanation: "Standard carbon-film resistors carry ±5% tolerance and breadboard contacts/probes add small series resistance—always discuss realistic physical error sources."
  },
  {
    tag: "CLO3",
    question: "Which Course Learning Outcome (CLO) specifically evaluates independent acquisition of new knowledge and information management skills in the laboratory report?",
    options: ["CLO1 (C3, PLO1)", "CLO2 (P4, PLO5)", "CLO3 (A3, PLO11)", "None of the above"],
    correct: 2,
    explanation: "Per the signed Course Outline (04.08.2025), CLO3 (A3, PLO11) assesses continuous learning and information management in the laboratory report (Practical Task 3(A) in W11)."
  }
];

const html = `${getHead('Topic 5.0: Practical & Laboratory Skills')}
<body>
  ${getHeader('topic5')}

  <div class="page-wrapper">
    <aside class="sidebar">
      <div class="sidebar-title"><span>Topic 5 Contents</span></div>
      <div class="sidebar-progress">
        <div class="progress-header"><span>Topic 5 Progress</span><span id="progress-text-5">0%</span></div>
        <div class="progress-bar-bg"><div id="progress-bar-5" class="progress-bar-fill"></div></div>
      </div>
      <ul class="toc-list">
        <li class="toc-item"><div class="toc-link-wrapper"><input type="checkbox" id="toc-chk-sec-5-1" class="section-chk" data-topic="5" data-section="sec-5-1"><a href="#sec-5-1" class="toc-link">5.1 Lab Safety &amp; Organising Experiments (SOP)</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><input type="checkbox" id="toc-chk-sec-5-2" class="section-chk" data-topic="5" data-section="sec-5-2"><a href="#sec-5-2" class="toc-link">5.2 Data Gathering, Graphs &amp; Uncertainty</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><input type="checkbox" id="toc-chk-sec-5-3" class="section-chk" data-topic="5" data-section="sec-5-3"><a href="#sec-5-3" class="toc-link">5.3 Laboratory Equipment Operation</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><a href="#sec-protection" class="toc-link">5.4 Electrical Protection: Fuse, MCB, RCCB &amp; Earthing</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><a href="#sec-cable-sizing" class="toc-link">5.5 Malaysian Copper Cable Sizing Guide</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><input type="checkbox" id="toc-chk-sec-5-report" class="section-chk" data-topic="5" data-section="sec-5-report"><a href="#sec-5-report" class="toc-link">📄 CLO3 Laboratory Report Guide</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><input type="checkbox" id="toc-chk-sec-5-quiz" class="section-chk" data-topic="5" data-section="sec-5-quiz"><a href="#sec-5-quiz" class="toc-link">📝 Lab Skills Quiz (10 Qs)</a></div></li>
      </ul>
    </aside>

    <main class="content-area">
      <div class="topic-header">
        <span class="topic-badge">Topic 5.0 • 10h Practical • Task 1(P) W3, 2(P) W6–W7, 3(P) W8–W9, 3(A) W11</span>
        <h1 class="topic-title">Practical &amp; Laboratory Skills</h1>
        <p class="topic-meta">Aligned to <strong>CLO2 (P4, PLO5)</strong> &amp; <strong>CLO3 (A3, PLO11)</strong>: Safe experiment organisation, instrumentation mastery, data analysis, and independent lab reporting.</p>
      </div>
      ${formatSlideDeckBar('topic5', 'DJJ20263_Topic_5_Practical.pdf', 'Topic 5.0 – Practical & Laboratory Skills')}

      <div class="review-flag-box">
        <strong>📌 Official Notice (No Fabricated Lab Sheets):</strong> Official Practical Task 1(P), 2(P), 3(P), and 3(A) lab instruction sheets were not supplied with the Course Outline. This module covers the official syllabus competencies (5.1–5.3) and laboratory fundamentals. Any sample experiment below is clearly labelled <strong>Supplementary</strong>. Students must follow the official Practical Task sheets issued in class by the lecturer.
      </div>

      <!-- SECTION 5.1 -->
      <section id="sec-5-1" class="topic-section open">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">5.1 Organising Experiments Under Standard Operating Procedure (SOP) <span class="auth-badge badge-official">Official Syllabus</span></h2>
          </div>
          <label class="section-done-control"><input type="checkbox" class="section-chk" data-topic="5" data-section="sec-5-1"><span>Mark as done</span></label>
        </div>
        <div class="section-body">
          <h3 style="color:#0B2A4A; margin-bottom:0.5rem;">Mandatory Electrical Laboratory Safety Regulations</h3>
          <ul>
            <li><strong>Personal Protective Equipment &amp; Attire:</strong> Wear covered insulated shoes, tie back long hair, and remove metallic jewellery/watches before handling live equipment.</li>
            <li><strong>Dry Hands &amp; Clean Bench:</strong> Keep water, drinks, and loose metal tools completely away from power supplies and AC benches.</li>
            <li><strong>De-Energise Before Wiring:</strong> Always turn OFF the power supply before building, modifying, or dismantling any circuit.</li>
            <li><strong>Verify Before Power-On:</strong> Double-check electrolytic capacitor polarity, IC orientation, and multimeter probe sockets (V/&Omega; vs mA/10A) before switching power ON.</li>
            <li><strong>Emergency Awareness:</strong> Know the exact location of the Emergency Stop (E-Stop) button, main MCB breaker, and CO<sub>2</sub> fire extinguisher.</li>
          </ul>

          <h3 style="color:#0B2A4A; margin:1rem 0 0.5rem;">Group Experiment SOP Workflow (CLO2 – P4, PLO5)</h3>
          <ol style="margin-left:1.25rem; line-height:1.65;">
            <li><strong>Pre-Lab Briefing:</strong> Read objectives, schematic diagram, and component ratings.</li>
            <li><strong>Role Allocation:</strong> Assign Circuit Builder, Instrumentation Operator, Data Recorder, and Safety Checker (rotate roles across tasks).</li>
            <li><strong>Component Verification:</strong> Check resistor values via colour code and DMM before placing on the breadboard.</li>
            <li><strong>Circuit Assembly &amp; Inspection:</strong> Wire cleanly using colour-coded jumpers (Red = +V, Black = GND) and request lecturer sign-off if working with AC mains or motors.</li>
            <li><strong>Systematic Execution &amp; Housekeeping:</strong> Record all raw data neatly, power down in reverse order, return instruments, and tidy the bench.</li>
          </ol>
        </div>
      </section>

      <!-- SECTION 5.2 -->
      <section id="sec-5-2" class="topic-section">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">5.2 Gathering &amp; Analysing Experimental Data <span class="auth-badge badge-official">Official Syllabus</span></h2>
          </div>
          <label class="section-done-control"><input type="checkbox" class="section-chk" data-topic="5" data-section="sec-5-2"><span>Mark as done</span></label>
        </div>
        <div class="section-body">
          <div class="formula-grid">
            <div class="formula-card">
              <div class="formula-label">Percentage Error</div>
              <div class="formula-math">% Error = <span class="frac"><span>|Measured &minus; Theoretical|</span><span>|Theoretical|</span></span> &times; 100%</div>
              <div class="formula-units">Quantifies accuracy between lab measurement and analytical prediction.</div>
            </div>
            <div class="formula-card">
              <div class="formula-label">Best-Fit Line Gradient (V–I Graph)</div>
              <div class="formula-math"><var>R</var> = <span class="frac"><span><var>V</var><sub>2</sub> &minus; <var>V</var><sub>1</sub></span><span><var>I</var><sub>2</sub> &minus; <var>I</var><sub>1</sub></span></span></div>
              <div class="formula-units">Always draw a large gradient triangle (&ge;50% of line length) using points ON the best-fit line.</div>
            </div>
          </div>

          <!-- Plotted Sample V-I Graph SVG -->
          <div class="diagram-frame">
            <svg viewBox="0 0 560 230" width="560" height="230" role="img" aria-label="Supplementary Plotted V-I Graph with Gradient Triangle">
              <rect x="0" y="0" width="560" height="230" fill="#FFFFFF"/>
              <!-- Grid -->
              <g stroke="#E2E8F0" stroke-width="1">
                <line x1="80" y1="35" x2="500" y2="35"/><line x1="80" y1="75" x2="500" y2="75"/>
                <line x1="80" y1="115" x2="500" y2="115"/><line x1="80" y1="155" x2="500" y2="155"/>
                <line x1="164" y1="25" x2="164" y2="195"/><line x1="248" y1="25" x2="248" y2="195"/>
                <line x1="332" y1="25" x2="332" y2="195"/><line x1="416" y1="25" x2="416" y2="195"/>
                <line x1="500" y1="25" x2="500" y2="195"/>
              </g>
              <!-- Axes -->
              <line x1="80" y1="20" x2="80" y2="195" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="80" y1="195" x2="515" y2="195" stroke="#0B2A4A" stroke-width="2"/>
              <text x="15" y="28" font-size="12" font-weight="700" fill="#0B2A4A">V [V]</text>
              <text x="475" y="218" font-size="12" font-weight="700" fill="#0B2A4A">I [mA]</text>
              <!-- Ticks -->
              <text x="58" y="39" font-size="11" fill="#5B6675">12</text>
              <text x="64" y="79" font-size="11" fill="#5B6675">9</text>
              <text x="64" y="119" font-size="11" fill="#5B6675">6</text>
              <text x="64" y="159" font-size="11" fill="#5B6675">3</text>
              <text x="64" y="199" font-size="11" fill="#5B6675">0</text>
              <text x="158" y="212" font-size="11" fill="#5B6675">10</text>
              <text x="242" y="212" font-size="11" fill="#5B6675">20</text>
              <text x="326" y="212" font-size="11" fill="#5B6675">30</text>
              <text x="410" y="212" font-size="11" fill="#5B6675">40</text>
              <text x="494" y="212" font-size="11" fill="#5B6675">50</text>
              <!-- Best fit line (R = 250 ohm: at 48 mA -> 12 V => x = 80 + 48/50*420 = 483.2) -->
              <line x1="80" y1="195" x2="483" y2="35" stroke="#1F5FA8" stroke-width="2.5"/>
              <!-- Gradient Triangle -->
              <polyline points="181,155 483,155 483,35" fill="none" stroke="#E0A526" stroke-width="2" stroke-dasharray="5,3"/>
              <text x="330" y="172" text-anchor="middle" font-size="11" font-weight="700" fill="#B7791F">&Delta;I = 36 mA = 0.036 A</text>
              <text x="492" y="100" font-size="11" font-weight="700" fill="#B7791F">&Delta;V = 9 V</text>
              <!-- Data points -->
              <circle cx="181" cy="155" r="4" fill="#C92A2A"/>
              <circle cx="282" cy="115" r="4" fill="#C92A2A"/>
              <circle cx="382" cy="75" r="4" fill="#C92A2A"/>
              <circle cx="483" cy="35" r="4" fill="#C92A2A"/>
            </svg>
            <div class="diagram-caption">Figure 5.1 (Supplementary Example): Properly formatted V–I graph showing SI units, numbered ticks, grid, plotted data points, and gradient triangle (R = 9 V / 0.036 A = 250 &Omega;).</div>
          </div>

          ${formatWorkedExample({
            id: "we-5-1",
            title: "Supplementary Lab Data Analysis: Ohm's Law Verification & Error",
            level: "Intermediate",
            problem: "[Supplementary Example – Not an Official Task Sheet] A student tests a nominal 240 &Omega; (±5%) resistor at 6.0 V and records I = 24.0 mA. Calculate (a) the experimental resistance R_exp, and (b) the percentage error relative to the nominal 240 &Omega;.",
            given: "<em>V</em> = 6.0 V, <em>I</em> = 24.0 mA = 0.024 A, <em>R<sub>nom</sub></em> = 240 &Omega;",
            required: "(a) <em>R<sub>exp</sub></em> (&Omega;), (b) % Error",
            formula: "<em>R<sub>exp</sub> = V / I</em> &nbsp;|&nbsp; <em>% Error = (|R<sub>exp</sub> &minus; R<sub>nom</sub>| / R<sub>nom</sub>) &times; 100%</em>",
            steps: `<div style="line-height:1.75;">
              <div style="margin-bottom:0.45rem;"><strong>Step 0 — Convert SI Prefix to Base Unit</strong> <em>(milli m = &times;10<sup>&minus;3</sup>; always convert mA &rarr; A before dividing):</em><br>
              &nbsp;&nbsp;&bull; Current: <em>I</em> = 24.0 mA = 24.0 &times; 10<sup>&minus;3</sup> A = 0.024 A</div>

              <div style="margin-bottom:0.45rem;"><strong>(a) Experimental Resistance <em>R<sub>exp</sub></em></strong> <em>(start from Ohm's Law V = IR and rearrange for R):</em><br>
              &nbsp;&nbsp;&bull; Original Equation: <em>V</em> = <em>I</em> &times; <em>R</em> &rArr; Rearrange: <em>R<sub>exp</sub></em> = <em>V</em> / <em>I</em><br>
              &nbsp;&nbsp;&bull; Substitute with Units: <em>R<sub>exp</sub></em> = 6.0 V / (24.0 &times; 10<sup>&minus;3</sup> A)<br>
              &nbsp;&nbsp;&bull; Solve 10<sup>n</sup>: (6.0 / 24.0) &times; 10<sup>+3</sup> &Omega; = 0.25 &times; 1000 &Omega; = <strong>250.0 &Omega;</strong></div>

              <div><strong>(b) Percentage Error</strong> <em>(compare experimental value against nominal 240 &Omega;):</em><br>
              &nbsp;&nbsp;&bull; Original Equation: % Error = (|<em>R<sub>exp</sub></em> &minus; <em>R<sub>nom</sub></em>| / <em>R<sub>nom</sub></em>) &times; 100%<br>
              &nbsp;&nbsp;&bull; Substitute with Units: % Error = (|250.0 &Omega; &minus; 240.0 &Omega;| / 240.0 &Omega;) &times; 100% = (10.0 &Omega; / 240.0 &Omega;) &times; 100% = <strong>4.17%</strong></div>
            </div>`,
            answer: "R<sub>exp</sub> = 250.0 &Omega; | Percentage Error = 4.17%",
            interpretation: "Because 4.17% is within the resistor's ±5% manufacturing tolerance (228–252 &Omega;), the measurement is physically consistent and valid."
          })}
        </div>
      </section>

      <!-- SECTION 5.3 -->
      <section id="sec-5-3" class="topic-section">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">5.3 Technological Equipment in the Laboratory <span class="auth-badge badge-official">Official Syllabus</span></h2>
          </div>
          <label class="section-done-control"><input type="checkbox" class="section-chk" data-topic="5" data-section="sec-5-3"><span>Mark as done</span></label>
        </div>
        <div class="section-body">
          <div class="eet-table-wrap">
            <table class="eet-table">
              <thead><tr><th>Instrument</th><th>Primary Measurement / Role</th><th>Critical Operating Rule</th></tr></thead>
              <tbody>
                <tr><td><strong>Digital Multimeter (DMM)</strong></td><td>Measures DC/AC Voltage (V), Current (A/mA), Resistance (&Omega;), and Continuity.</td><td>Voltage = Parallel; Current = Series (use correct mA/10A jack); Resistance = Power OFF.</td></tr>
                <tr><td><strong>Bench DC Power Supply</strong></td><td>Provides adjustable regulated DC voltage (e.g., 0–30 V) with current limiting.</td><td>Set voltage and safe current limit BEFORE connecting the circuit load.</td></tr>
                <tr><td><strong>Oscilloscope (DSO)</strong></td><td>Visualises time-varying waveforms: peak voltage (V/div), period &amp; frequency (s/div).</td><td>Remember probe ground clip is tied to mains earth; never clip ground onto a live high-side node.</td></tr>
                <tr><td><strong>Function Generator</strong></td><td>Outputs controlled sine, square, or triangular AC test signals at selectable frequency/amplitude.</td><td>Match output impedance (50 &Omega;) and verify amplitude on oscilloscope before feeding sensitive ICs.</td></tr>
                <tr><td><strong>Solderless Breadboard</strong></td><td>Rapid prototyping platform for temporary circuits without soldering.</td><td>Inner 5-hole strips connect horizontally; side power buses (+/&minus;) connect vertically.</td></tr>
              </tbody>
            </table>
          </div>

          <!-- INTERACTIVE LAB 8: RESISTOR COLOUR CODE DECODER & DMM CONNECTION TRAINER -->
          <div class="sim-card">
            <div class="sim-header"><span>🔬 Interactive 4-Band Resistor Decoder &amp; DMM Safety Trainer</span><span>Topic 5.2 &amp; 5.3 Visual Lab</span></div>
            <div class="sim-body">
              <div style="text-align:center; margin-bottom:0.85rem;">
                <svg viewBox="0 0 360 70" width="320" height="62" role="img" aria-label="4-Band Resistor Visual">
                  <line x1="10" y1="35" x2="75" y2="35" stroke="#64748B" stroke-width="5"/>
                  <line x1="285" y1="35" x2="350" y2="35" stroke="#64748B" stroke-width="5"/>
                  <rect x="75" y="13" width="210" height="44" rx="14" fill="#FDE68A" stroke="#92400E" stroke-width="2.5"/>
                  <rect id="svg-band-1" x="108" y="14" width="18" height="42" fill="#78350F"/>
                  <rect id="svg-band-2" x="144" y="14" width="18" height="42" fill="#111827"/>
                  <rect id="svg-band-3" x="180" y="14" width="18" height="42" fill="#DC2626"/>
                  <rect id="svg-band-4" x="236" y="14" width="16" height="42" fill="#C9A227"/>
                </svg>
              </div>
              <div class="sim-controls">
                <div class="sim-field"><label for="res-b1">Band 1 (1st Digit)</label><select id="res-b1"><option value="1" selected>Brown (1)</option><option value="2">Red (2)</option><option value="3">Orange (3)</option><option value="4">Yellow (4)</option><option value="5">Green (5)</option><option value="6">Blue (6)</option><option value="7">Violet (7)</option><option value="8">Grey (8)</option><option value="9">White (9)</option></select></div>
                <div class="sim-field"><label for="res-b2">Band 2 (2nd Digit)</label><select id="res-b2"><option value="0" selected>Black (0)</option><option value="1">Brown (1)</option><option value="2">Red (2)</option><option value="3">Orange (3)</option><option value="4">Yellow (4)</option><option value="5">Green (5)</option><option value="6">Blue (6)</option><option value="7">Violet (7)</option><option value="8">Grey (8)</option><option value="9">White (9)</option></select></div>
                <div class="sim-field"><label for="res-b3">Band 3 (Multiplier)</label><select id="res-b3"><option value="0">Black (&times;1)</option><option value="1">Brown (&times;10)</option><option value="2" selected>Red (&times;100)</option><option value="3">Orange (&times;1k)</option><option value="4">Yellow (&times;10k)</option><option value="5">Green (&times;100k)</option><option value="6">Blue (&times;1M)</option></select></div>
                <div class="sim-field"><label for="res-b4">Band 4 (Tolerance)</label><select id="res-b4"><option value="5" selected>Gold (&plusmn;5%)</option><option value="10">Silver (&plusmn;10%)</option></select></div>
              </div>
              <div id="res-code-out" class="sim-output" style="margin-bottom:1.1rem;"></div>

              <h4 style="color:#0B2A4A; margin-bottom:0.5rem;">Digital Multimeter (DMM) Connection Safety Check:</h4>
              <div class="sim-controls">
                <div class="sim-field"><label for="dmm-meas">Quantity to Measure</label><select id="dmm-meas"><option value="V">Voltage (V)</option><option value="I">Current (A / mA)</option><option value="R">Resistance (&Omega;)</option></select></div>
                <div class="sim-field"><label for="dmm-conn">Probe Connection</label><select id="dmm-conn"><option value="parallel">Parallel (Across Component)</option><option value="series">Series (Break Circuit Loop)</option></select></div>
                <div class="sim-field"><label for="dmm-pwr">Circuit Power Supply</label><select id="dmm-pwr"><option value="on">Power ON</option><option value="off">Power OFF (Isolated)</option></select></div>
              </div>
              <button type="button" class="sim-btn" id="dmm-check-btn">Test DMM Setup</button>
              <div id="dmm-out" class="sim-output"></div>
            </div>
          </div>

          <div id="calc-checker-5"></div>
        </div>
      </section>

      <!-- CLO3 REPORT GUIDE -->
      <section id="sec-5-report" class="topic-section">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">📄 CLO3 Laboratory Report Structure &amp; Information Management <span class="auth-badge badge-supp">CLO3 / PLO11 Guide</span></h2>
          </div>
          <label class="section-done-control"><input type="checkbox" class="section-chk" data-topic="5" data-section="sec-5-report"><span>Mark as done</span></label>
        </div>
        <div class="section-body">
          <p>To excel in <strong>CLO3 (A3, PLO11)</strong> (assessed in Practical Task 3(A), Week 11), your laboratory report must demonstrate independent information searching, accurate technical referencing, and critical analysis:</p>
          <ol style="margin-left:1.25rem; line-height:1.65;">
            <li><strong>Title &amp; Objectives:</strong> Clear engineering goal aligned to the practical task.</li>
            <li><strong>Theory &amp; Independent Research:</strong> Concise background supported by verified textbooks, manufacturer datasheets, or IEC/MS standards (cited in APA 7th format).</li>
            <li><strong>Apparatus &amp; Schematic Diagram:</strong> Complete equipment list with ratings + neat circuit diagram.</li>
            <li><strong>Procedure (Past Passive Voice):</strong> Step-by-step SOP actions actually performed.</li>
            <li><strong>Results &amp; Graphs:</strong> Structured tables with SI units in column headers, clear V–I or response plots, and sample calculations.</li>
            <li><strong>Discussion &amp; Error Analysis:</strong> Compare theoretical vs measured values, compute % error, and explain physical causes (component tolerance, contact resistance, instrument loading).</li>
            <li><strong>Conclusion &amp; References:</strong> State directly whether objectives were achieved and list all credible APA 7th references.</li>
          </ol>
        </div>
      </section>

      ${topic5Html}

      <!-- QUIZ -->
      <section id="sec-5-quiz" class="topic-section open">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">📝 Topic 5.0 Practical &amp; Lab Skills Quiz (10 Questions)</h2>
          </div>
          <label class="section-done-control"><input type="checkbox" class="section-chk" data-topic="5" data-section="sec-5-quiz"><span>Mark as done</span></label>
        </div>
        <div class="section-body">
          <div id="quiz-container-5" class="quiz-container"></div>
          ${formatSyncCard(5)}
        </div>
      </section>

      <div class="ref-box">
        <h3>Topic 5.0 Sources &amp; References (APA 7th Edition)</h3>
        <ol>
          <li>Department of Mechanical Engineering, Politeknik Merlimau Melaka. (2025). <em>DJJ20263 Electrical and Electronic Technology — Official Signed Course Outline (04.08.2025)</em>.</li>
          <li>Bird, J. (2022). <em>Bird's Electrical Circuit Theory and Technology</em> (7th ed.). Taylor &amp; Francis.</li>
          <li>Floyd, T. L., &amp; Buchla, D. M. (2021). <em>Principles of Electric Circuits: Conventional Current</em> (10th ed.). Pearson Education (US).</li>
        </ol>
      </div>
    </main>
  </div>

  ${getFooter()}
  ${getCommonScripts()}
  <script>
    const topic5QuizData = ${JSON.stringify(topic5Quiz)};
    document.addEventListener('DOMContentLoaded', () => {
      EETTracker.init('5');
      EETQuiz.init('5', topic5QuizData);
      EETCalcChecker.init(5);
    });
  </script>
</body>
</html>`;

fs.writeFileSync(path.join(__dirname, '..', 'topic5.html'), html, 'utf8');
console.log('Generated topic5.html successfully.');
