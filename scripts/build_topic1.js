const fs = require('fs');
const path = require('path');
const { getHead, getHeader, getFooter, calcStep, formatWorkedExample, formatSyncCard, formatSlideDeckBar, formatResistorColorCodeLab, formatCapacitorCodeLab, formatInductorCodeLab, getCommonScripts } = require('./build_helpers');
const { svgSeries, svgParallel, svgSeriesParallel, svgParallelSeries, bridgeRectifier, polarCapV, capV, npnSym } = require('./build_circuit_svgs');
const { topic1Html, topic1Script } = require('./extra_notes_sections');

const topic1Quiz = [
  {
    tag: "1.1",
    question: "Which electronic component allows current to flow easily in one direction (forward bias) and blocks it in the reverse direction?",
    options: ["Resistor", "Diode", "Inductor", "Relay"],
    correct: 1,
    explanation: "A PN-junction diode conducts in forward bias (above ~0.7 V for silicon) and blocks current in reverse bias, making it essential for AC-to-DC rectification."
  },
  {
    tag: "1.1",
    question: "What is the primary difference between a fuse and a Miniature Circuit Breaker (MCB)?",
    options: [
      "A fuse protects against overvoltage while an MCB protects against undervoltage",
      "A fuse must be replaced after blowing, whereas an MCB can be reset after tripping",
      "An MCB only works on DC circuits",
      "A fuse stores electrical energy like a capacitor"
    ],
    correct: 1,
    explanation: "Both protect circuits against overcurrent, but a fuse melts a sacrificial wire (one-time use) while an MCB trips mechanically/magnetically and can be reset."
  },
  {
    tag: "1.2",
    question: "Which electrical generation principle is used directly by solar photovoltaic (PV) panels?",
    options: ["Thermoelectric effect", "Piezoelectric effect", "Photoelectric (photovoltaic) effect", "Electrochemistry"],
    correct: 2,
    explanation: "Solar PV cells convert sunlight photons directly into DC electricity via the photoelectric/photovoltaic effect in semiconductor junctions."
  },
  {
    tag: "1.2",
    question: "According to R = &rho;l / A, what happens to the resistance of a copper transmission cable if its cross-sectional area A is doubled (same length and temperature)?",
    options: ["Resistance doubles", "Resistance is halved", "Resistance stays the same", "Resistance quadruples"],
    correct: 1,
    explanation: "Resistance is inversely proportional to cross-sectional area A. Doubling A cuts R to half (R_new = R/2), reducing I²R line losses."
  },
  {
    tag: "1.2",
    question: "Under Malaysia's current nominal low-voltage standard (MS IEC 60038), what are the standard single-phase and three-phase supply voltages at 50 Hz?",
    options: ["110 V / 220 V", "230 V / 400 V", "12 V / 24 V", "500 kV / 275 kV"],
    correct: 1,
    explanation: "MS IEC 60038 specifies nominal LV supply in Malaysia as 230 V single-phase and 400 V three-phase at 50 Hz ±1% (older texts quoted 240 V / 415 V)."
  },
  {
    tag: "1.3",
    question: "An AC sinusoidal waveform is given by v(t) = 325 sin(314.16t) V. What is its frequency f?",
    options: ["25 Hz", "50 Hz", "60 Hz", "314.16 Hz"],
    correct: 1,
    explanation: "From ω = 2πf = 314.16 rad/s, f = 314.16 / (2π) = 50.0 Hz. Note that V_rms = 325 / √2 ≈ 230 V."
  },
  {
    tag: "1.3",
    question: "What is the correct block sequence inside a linear AC-to-DC regulated power supply?",
    options: [
      "Rectifier → Transformer → Regulator → Filter",
      "Transformer → Rectifier → Filter → Voltage Regulator",
      "Filter → Regulator → Transformer → Rectifier",
      "Regulator → Filter → Rectifier → Transformer"
    ],
    correct: 1,
    explanation: "Step-down transformer lowers AC voltage → Bridge rectifier converts AC to pulsating DC → Filter capacitor smooths ripple → Regulator maintains constant DC output."
  },
  {
    tag: "1.4",
    question: "A 24 V DC supply drives a 120 &Omega; resistor. Calculate the current I and power P dissipated.",
    options: ["I = 0.20 A, P = 4.8 W", "I = 5.0 A, P = 120 W", "I = 0.20 A, P = 24 W", "I = 2.0 A, P = 48 W"],
    correct: 0,
    explanation: "Using Ohm's Law: I = V / R = 24 / 120 = 0.20 A. Power: P = V × I = 24 × 0.20 = 4.8 W."
  },
  {
    tag: "1.4",
    question: "Two resistors of 30 &Omega; and 60 &Omega; are connected in parallel. What is their equivalent resistance R_p?",
    options: ["90 &Omega;", "45 &Omega;", "20 &Omega;", "18 &Omega;"],
    correct: 2,
    explanation: "For two parallel resistors: R_p = (R1 × R2) / (R1 + R2) = (30 × 60) / (30 + 60) = 1800 / 90 = 20 &Omega;."
  },
  {
    tag: "1.4",
    question: "A 1.5 kW workshop heater operates continuously for 4 hours. How much electrical energy is consumed in kWh and MJ?",
    options: ["6.0 kWh (21.6 MJ)", "3.75 kWh (13.5 MJ)", "6.0 kWh (6.0 MJ)", "0.375 kWh (1.35 MJ)"],
    correct: 0,
    explanation: "E = P × t = 1.5 kW × 4 h = 6.0 kWh. Since 1 kWh = 3.6 MJ, E = 6.0 × 3.6 = 21.6 MJ."
  }
];

const html = `${getHead('Topic 1.0: Introduction to Electrical and Electronic')}
<body>
  ${getHeader('topic1')}

  <div class="page-wrapper">
    <!-- Sticky Sidebar TOC -->
    <aside class="sidebar">
      <div class="sidebar-title"><span>Topic 1 Contents</span></div>
      <div class="sidebar-progress">
        <div class="progress-header"><span>Topic 1 Progress</span><span id="progress-text-1">0%</span></div>
        <div class="progress-bar-bg"><div id="progress-bar-1" class="progress-bar-fill"></div></div>
      </div>
      <ul class="toc-list">
        <li class="toc-item"><div class="toc-link-wrapper"><input type="checkbox" id="toc-chk-sec-1-1" class="section-chk" data-topic="1" data-section="sec-1-1"><a href="#sec-1-1" class="toc-link">1.1 Electrical &amp; Electronic Components</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><input type="checkbox" id="toc-chk-sec-1-2" class="section-chk" data-topic="1" data-section="sec-1-2"><a href="#sec-1-2" class="toc-link">1.2 Electric Energy Source, Grid &amp; Distribution</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><input type="checkbox" id="toc-chk-sec-1-3" class="section-chk" data-topic="1" data-section="sec-1-3"><a href="#sec-1-3" class="toc-link">1.3 Direct Current (DC) &amp; Alternate Current (AC)</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><input type="checkbox" id="toc-chk-sec-1-4" class="section-chk" data-topic="1" data-section="sec-1-4"><a href="#sec-1-4" class="toc-link">1.4 Fundamental Quantities, Ohm's Law &amp; Circuits</a></div></li>
        <li class="toc-item" style="padding-left:1.35rem; font-size:0.84rem;"><div class="toc-link-wrapper"><a href="#sec-1-4-resistor-circuits" class="toc-link">&rdsh; 1.4.4 Resistor Circuits (4 Types)</a></div></li>
        <li class="toc-item" style="padding-left:1.35rem; font-size:0.84rem;"><div class="toc-link-wrapper"><a href="#sec-1-4-complex-solver" class="toc-link">&rdsh; 1.4.5 🧩 Complex R Reduction Solver</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><a href="#sec-3phase" class="toc-link">1.5 Single-Phase vs 3-Phase (Star Y &amp; Delta &Delta;)</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><a href="#sec-pfc" class="toc-link">1.6 Power Factor Correction (PFC) &amp; TNB Tariff</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><input type="checkbox" id="toc-chk-sec-1-sim" class="section-chk" data-topic="1" data-section="sec-1-sim"><a href="#sec-1-sim" class="toc-link">⚡ Interactive Circuit &amp; Energy Simulator</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><a href="#sec-tut-1-1" class="toc-link">📋 Tutorial 1.1 (Timed Assessment)</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><input type="checkbox" id="toc-chk-sec-1-quiz" class="section-chk" data-topic="1" data-section="sec-1-quiz"><a href="#sec-1-quiz" class="toc-link">📝 Reinforcement Quiz (10 Qs)</a></div></li>
      </ul>
    </aside>

    <!-- Main Content -->
    <main class="content-area">
      <div class="topic-header">
        <span class="topic-badge">Topic 1.0 • W1–W3 • 6h Lecture, 3h Tutorial • Test 1</span>
        <h1 class="topic-title">Introduction to Electrical and Electronic</h1>
        <p class="topic-meta">Aligned to <strong>CLO1 (C3, PLO1)</strong>: Apply fundamental knowledge in electricity and electronics to solve engineering problems.</p>
      </div>
      ${formatSlideDeckBar('topic1', 'DJJ20263_Topic_1_Introduction_Electrical_Electronic.pdf', 'Topic 1.0 – Introduction to Electrical & Electronic')}

      <!-- SECTION 1.1 -->
      <section id="sec-1-1" class="topic-section open">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">1.1 Describe Electrical and Electronic <span class="auth-badge badge-official">Official Syllabus</span></h2>
          </div>
          <label class="section-done-control"><input type="checkbox" class="section-chk" data-topic="1" data-section="sec-1-1"><span>Mark as done</span></label>
        </div>
        <div class="section-body">
          <p><strong>Electrical technology</strong> deals mainly with generating, transmitting, and converting high-power electrical energy (power stations, transmission lines, motors, transformers). <strong>Electronic technology</strong> studies and controls low-power electron flow using semiconductor devices (diodes, transistors, integrated circuits) for computation, communication, sensors, and control systems.</p>
          <ul>
            <li><strong>Two Types of Electricity:</strong> <em>Static electricity</em> (stationary charge with no continuous directional electron flow) vs. <em>Dynamic electricity</em> (continuous electron flow in a specific direction through a closed circuit).</li>
            <li><strong>Common Electrical Energy Conversions:</strong> Light energy (lamp), Heat energy (iron/heater), Sound energy (radio/speaker), and Kinetic energy (electric motor).</li>
          </ul>

          <h3 id="sec-1-1-materials" style="color:#0B2A4A; margin:1.25rem 0 0.5rem;">Conductors, Insulators &amp; Semiconductors (Periodic Table &amp; Energy Bands)</h3>
          <p style="font-size:0.92rem; color:#334155; margin-bottom:0.75rem;">An engineering material's electrical class depends on the number of <strong>valence electrons</strong> in its outermost atomic shell and the width of its <strong>energy band gap (<var>E</var><sub>g</sub>)</strong> separating the valence band from the conduction band.</p>

          <div class="eet-table-wrap">
            <table class="eet-table">
              <thead>
                <tr>
                  <th>Material Class</th>
                  <th>Valence Electrons</th>
                  <th>Energy Band Gap (<var>E</var><sub>g</sub>)</th>
                  <th>Resistivity &amp; Temp. Effect</th>
                  <th>Examples &amp; Engineering Uses</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong style="color:#1D4ED8;">Conductor</strong><br><span style="font-size:0.75rem; color:#475569;">(Metals)</span></td>
                  <td><strong>1 to 3</strong> loosely held free electrons</td>
                  <td><strong>0 eV</strong> (Valence &amp; conduction bands overlap)</td>
                  <td>Very low (&rho; &approx; 10<sup>&minus;8</sup> &Omega;&middot;m). Resistance <strong>increases</strong> as temperature rises.</td>
                  <td><strong>Copper (Cu)</strong>, Silver (Ag), Gold (Au), Aluminium (Al), Iron (Fe) — wiring cables, motor windings, busbars, PCB tracks.</td>
                </tr>
                <tr>
                  <td><strong style="color:#B45309;">Semiconductor</strong><br><span style="font-size:0.75rem; color:#475569;">(Group 14 Metalloids)</span></td>
                  <td><strong>4</strong> valence electrons (covalent lattice)</td>
                  <td><strong>Narrow</strong> (~0.7 eV for Ge; ~1.1 eV for Si)</td>
                  <td>Intermediate (&rho; &approx; 10<sup>&minus;4</sup> to 10<sup>3</sup> &Omega;&middot;m). Resistance <strong>decreases</strong> as temperature rises or when doped.</td>
                  <td><strong>Silicon (Si)</strong>, Germanium (Ge), GaAs — diodes, LEDs, transistors, solar PV cells, PLCs &amp; microcontrollers.</td>
                </tr>
                <tr>
                  <td><strong style="color:#991B1B;">Insulator</strong><br><span style="font-size:0.75rem; color:#475569;">(Non-Metals / Polymers)</span></td>
                  <td><strong>5 to 8</strong> tightly bound electrons</td>
                  <td><strong>Wide</strong> (&gt; 5 eV forbidden gap)</td>
                  <td>Extremely high (&rho; &gt; 10<sup>10</sup> &Omega;&middot;m). Blocks current unless breakdown voltage is exceeded.</td>
                  <td>PVC, Rubber, Glass, Ceramic, Mica, Dry Air — cable insulation jackets, HV pylon insulators, safety PPE gloves.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Periodic Table Graphic Highlighting Conductors, Semiconductors & Insulators -->
          <div style="background:#FFFFFF; border:1px solid #C9D3E0; border-radius:10px; padding:1rem; margin:1rem 0;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.65rem;">
              <strong style="color:#0B2A4A; font-size:0.95rem;">🧪 Periodic Table View: Where Conductors, Semiconductors &amp; Insulators Live</strong>
              <div style="display:flex; flex-wrap:wrap; gap:0.5rem; font-size:0.76rem; font-weight:700;">
                <span style="background:#DBEAFE; color:#1E40AF; border:1px solid #93C5FD; padding:2px 8px; border-radius:4px;">■ Conductors (Metals)</span>
                <span style="background:#FEF3C7; color:#92400E; border:1px solid #F59E0B; padding:2px 8px; border-radius:4px;">■ Semiconductors (Si, Ge)</span>
                <span style="background:#ECFDF5; color:#166534; border:1px solid #34D399; padding:2px 8px; border-radius:4px;">■ Dopants (Grp 13 P-type / Grp 15 N-type)</span>
                <span style="background:#FEE2E2; color:#991B1B; border:1px solid #FCA5A5; padding:2px 8px; border-radius:4px;">■ Insulators (Non-Metals &amp; Gases)</span>
              </div>
            </div>
            <div style="overflow-x:auto;">
              <svg viewBox="0 0 828 296" style="width:100%; min-width:640px; height:auto; display:block; font-family:system-ui,-apple-system,sans-serif;" role="img" aria-label="Periodic Table showing electrical conductors, semiconductors, dopants, and insulators">
                <!-- Group Headers -->
                <g font-size="10" font-weight="700" fill="#475569" text-anchor="middle">
                  <text x="36" y="16">1</text><text x="80" y="16">2</text><text x="124" y="16">3</text><text x="168" y="16">4</text><text x="212" y="16">5</text><text x="256" y="16">6</text><text x="300" y="16">7</text><text x="344" y="16">8</text><text x="388" y="16">9</text><text x="432" y="16">10</text><text x="476" y="16">11</text><text x="520" y="16">12</text><text x="564" y="16">13</text><text x="608" y="16" fill="#B45309">14</text><text x="652" y="16">15</text><text x="696" y="16">16</text><text x="740" y="16">17</text><text x="784" y="16">18</text>
                </g>
                <!-- Period 1 -->
                <g font-size="12" font-weight="700" text-anchor="middle">
                  <rect x="16" y="24" width="40" height="38" rx="4" fill="#FEE2E2" stroke="#FCA5A5"/><text x="36" y="37" font-size="8" fill="#7F1D1D">1</text><text x="36" y="53" fill="#991B1B">H</text>
                  <rect x="764" y="24" width="40" height="38" rx="4" fill="#FEE2E2" stroke="#FCA5A5"/><text x="784" y="37" font-size="8" fill="#7F1D1D">2</text><text x="784" y="53" fill="#991B1B">He</text>
                </g>
                <!-- Period 2 -->
                <g font-size="12" font-weight="700" text-anchor="middle">
                  <rect x="16" y="66" width="40" height="38" rx="4" fill="#DBEAFE" stroke="#93C5FD"/><text x="36" y="79" font-size="8" fill="#1E3A8A">3</text><text x="36" y="95" fill="#1E40AF">Li</text>
                  <rect x="60" y="66" width="40" height="38" rx="4" fill="#DBEAFE" stroke="#93C5FD"/><text x="80" y="79" font-size="8" fill="#1E3A8A">4</text><text x="80" y="95" fill="#1E40AF">Be</text>
                  <rect x="544" y="66" width="40" height="38" rx="4" fill="#ECFDF5" stroke="#34D399" stroke-width="1.5"/><text x="564" y="79" font-size="8" fill="#065F46">5</text><text x="564" y="95" fill="#065F46">B</text>
                  <rect x="588" y="66" width="40" height="38" rx="4" fill="#FEE2E2" stroke="#FCA5A5"/><text x="608" y="79" font-size="8" fill="#7F1D1D">6</text><text x="608" y="95" fill="#991B1B">C</text>
                  <rect x="632" y="66" width="40" height="38" rx="4" fill="#FEE2E2" stroke="#FCA5A5"/><text x="652" y="79" font-size="8" fill="#7F1D1D">7</text><text x="652" y="95" fill="#991B1B">N</text>
                  <rect x="676" y="66" width="40" height="38" rx="4" fill="#FEE2E2" stroke="#FCA5A5"/><text x="696" y="79" font-size="8" fill="#7F1D1D">8</text><text x="696" y="95" fill="#991B1B">O</text>
                  <rect x="720" y="66" width="40" height="38" rx="4" fill="#FEE2E2" stroke="#FCA5A5"/><text x="740" y="79" font-size="8" fill="#7F1D1D">9</text><text x="740" y="95" fill="#991B1B">F</text>
                  <rect x="764" y="66" width="40" height="38" rx="4" fill="#FEE2E2" stroke="#FCA5A5"/><text x="784" y="79" font-size="8" fill="#7F1D1D">10</text><text x="784" y="95" fill="#991B1B">Ne</text>
                </g>
                <!-- Period 3 -->
                <g font-size="12" font-weight="700" text-anchor="middle">
                  <rect x="16" y="108" width="40" height="38" rx="4" fill="#DBEAFE" stroke="#93C5FD"/><text x="36" y="121" font-size="8" fill="#1E3A8A">11</text><text x="36" y="137" fill="#1E40AF">Na</text>
                  <rect x="60" y="108" width="40" height="38" rx="4" fill="#DBEAFE" stroke="#93C5FD"/><text x="80" y="121" font-size="8" fill="#1E3A8A">12</text><text x="80" y="137" fill="#1E40AF">Mg</text>
                  <!-- Highlighted Al -->
                  <rect x="544" y="108" width="40" height="38" rx="4" fill="#BFDBFE" stroke="#1D4ED8" stroke-width="2"/><text x="564" y="121" font-size="8" fill="#1E3A8A">13</text><text x="564" y="137" fill="#0B2A4A">Al ★</text>
                  <!-- Highlighted Silicon -->
                  <rect x="588" y="108" width="40" height="38" rx="4" fill="#FDE68A" stroke="#D97706" stroke-width="2.5"/><text x="608" y="121" font-size="8" fill="#78350F">14</text><text x="608" y="137" fill="#78350F">Si ★</text>
                  <!-- Dopant P -->
                  <rect x="632" y="108" width="40" height="38" rx="4" fill="#ECFDF5" stroke="#34D399" stroke-width="1.5"/><text x="652" y="121" font-size="8" fill="#065F46">15</text><text x="652" y="137" fill="#065F46">P</text>
                  <rect x="676" y="108" width="40" height="38" rx="4" fill="#FEE2E2" stroke="#FCA5A5"/><text x="696" y="121" font-size="8" fill="#7F1D1D">16</text><text x="696" y="137" fill="#991B1B">S</text>
                  <rect x="720" y="108" width="40" height="38" rx="4" fill="#FEE2E2" stroke="#FCA5A5"/><text x="740" y="121" font-size="8" fill="#7F1D1D">17</text><text x="740" y="137" fill="#991B1B">Cl</text>
                  <rect x="764" y="108" width="40" height="38" rx="4" fill="#FEE2E2" stroke="#FCA5A5"/><text x="784" y="121" font-size="8" fill="#7F1D1D">18</text><text x="784" y="137" fill="#991B1B">Ar</text>
                </g>
                <!-- Period 4 -->
                <g font-size="12" font-weight="700" text-anchor="middle">
                  <rect x="16" y="150" width="40" height="38" rx="4" fill="#DBEAFE" stroke="#93C5FD"/><text x="36" y="163" font-size="8" fill="#1E3A8A">19</text><text x="36" y="179" fill="#1E40AF">K</text>
                  <rect x="60" y="150" width="40" height="38" rx="4" fill="#DBEAFE" stroke="#93C5FD"/><text x="80" y="163" font-size="8" fill="#1E3A8A">20</text><text x="80" y="179" fill="#1E40AF">Ca</text>
                  <rect x="104" y="150" width="40" height="38" rx="4" fill="#DBEAFE" stroke="#93C5FD"/><text x="124" y="163" font-size="8" fill="#1E3A8A">21</text><text x="124" y="179" fill="#1E40AF">Sc</text>
                  <rect x="148" y="150" width="40" height="38" rx="4" fill="#DBEAFE" stroke="#93C5FD"/><text x="168" y="163" font-size="8" fill="#1E3A8A">22</text><text x="168" y="179" fill="#1E40AF">Ti</text>
                  <rect x="192" y="150" width="40" height="38" rx="4" fill="#DBEAFE" stroke="#93C5FD"/><text x="212" y="163" font-size="8" fill="#1E3A8A">23</text><text x="212" y="179" fill="#1E40AF">V</text>
                  <rect x="236" y="150" width="40" height="38" rx="4" fill="#DBEAFE" stroke="#93C5FD"/><text x="256" y="163" font-size="8" fill="#1E3A8A">24</text><text x="256" y="179" fill="#1E40AF">Cr</text>
                  <rect x="280" y="150" width="40" height="38" rx="4" fill="#DBEAFE" stroke="#93C5FD"/><text x="300" y="163" font-size="8" fill="#1E3A8A">25</text><text x="300" y="179" fill="#1E40AF">Mn</text>
                  <!-- Highlighted Fe -->
                  <rect x="324" y="150" width="40" height="38" rx="4" fill="#BFDBFE" stroke="#1D4ED8" stroke-width="2"/><text x="344" y="163" font-size="8" fill="#1E3A8A">26</text><text x="344" y="179" fill="#0B2A4A">Fe ★</text>
                  <rect x="368" y="150" width="40" height="38" rx="4" fill="#DBEAFE" stroke="#93C5FD"/><text x="388" y="163" font-size="8" fill="#1E3A8A">27</text><text x="388" y="179" fill="#1E40AF">Co</text>
                  <rect x="412" y="150" width="40" height="38" rx="4" fill="#DBEAFE" stroke="#93C5FD"/><text x="432" y="163" font-size="8" fill="#1E3A8A">28</text><text x="432" y="179" fill="#1E40AF">Ni</text>
                  <!-- Highlighted Copper -->
                  <rect x="456" y="150" width="40" height="38" rx="4" fill="#93C5FD" stroke="#1D4ED8" stroke-width="2.5"/><text x="476" y="163" font-size="8" fill="#0B2A4A">29</text><text x="476" y="179" fill="#0B2A4A">Cu ★</text>
                  <rect x="500" y="150" width="40" height="38" rx="4" fill="#DBEAFE" stroke="#93C5FD"/><text x="520" y="163" font-size="8" fill="#1E3A8A">30</text><text x="520" y="179" fill="#1E40AF">Zn</text>
                  <rect x="544" y="150" width="40" height="38" rx="4" fill="#ECFDF5" stroke="#34D399" stroke-width="1.5"/><text x="564" y="163" font-size="8" fill="#065F46">31</text><text x="564" y="179" fill="#065F46">Ga</text>
                  <!-- Highlighted Germanium -->
                  <rect x="588" y="150" width="40" height="38" rx="4" fill="#FDE68A" stroke="#D97706" stroke-width="2.5"/><text x="608" y="163" font-size="8" fill="#78350F">32</text><text x="608" y="179" fill="#78350F">Ge ★</text>
                  <rect x="632" y="150" width="40" height="38" rx="4" fill="#ECFDF5" stroke="#34D399" stroke-width="1.5"/><text x="652" y="163" font-size="8" fill="#065F46">33</text><text x="652" y="179" fill="#065F46">As</text>
                  <rect x="676" y="150" width="40" height="38" rx="4" fill="#FEE2E2" stroke="#FCA5A5"/><text x="696" y="163" font-size="8" fill="#7F1D1D">34</text><text x="696" y="179" fill="#991B1B">Se</text>
                  <rect x="720" y="150" width="40" height="38" rx="4" fill="#FEE2E2" stroke="#FCA5A5"/><text x="740" y="163" font-size="8" fill="#7F1D1D">35</text><text x="740" y="179" fill="#991B1B">Br</text>
                  <rect x="764" y="150" width="40" height="38" rx="4" fill="#FEE2E2" stroke="#FCA5A5"/><text x="784" y="163" font-size="8" fill="#7F1D1D">36</text><text x="784" y="179" fill="#991B1B">Kr</text>
                </g>
                <!-- Period 5 & 6 key electrical metals row -->
                <g font-size="12" font-weight="700" text-anchor="middle">
                  <rect x="16" y="192" width="436" height="38" rx="4" fill="#EFF6FF" stroke="#BFDBFE" stroke-dasharray="4 3"/>
                  <text x="234" y="215" font-size="11" fill="#1E40AF">Transition Metals (Periods 5–6): Conductors (W = Tungsten filament, Pt, Pd, etc.)</text>
                  <!-- Silver -->
                  <rect x="456" y="192" width="40" height="38" rx="4" fill="#93C5FD" stroke="#1D4ED8" stroke-width="2.5"/><text x="476" y="205" font-size="8" fill="#0B2A4A">47</text><text x="476" y="221" fill="#0B2A4A">Ag ★</text>
                  <rect x="500" y="192" width="40" height="38" rx="4" fill="#DBEAFE" stroke="#93C5FD"/><text x="520" y="205" font-size="8" fill="#1E3A8A">48</text><text x="520" y="221" fill="#1E40AF">Cd</text>
                  <rect x="544" y="192" width="40" height="38" rx="4" fill="#ECFDF5" stroke="#34D399"/><text x="564" y="205" font-size="8" fill="#065F46">49</text><text x="564" y="221" fill="#065F46">In</text>
                  <rect x="588" y="192" width="40" height="38" rx="4" fill="#DBEAFE" stroke="#93C5FD"/><text x="608" y="205" font-size="8" fill="#1E3A8A">50</text><text x="608" y="221" fill="#1E40AF">Sn</text>
                  <rect x="632" y="192" width="40" height="38" rx="4" fill="#ECFDF5" stroke="#34D399"/><text x="652" y="205" font-size="8" fill="#065F46">51</text><text x="652" y="221" fill="#065F46">Sb</text>
                  <rect x="676" y="192" width="40" height="38" rx="4" fill="#FEF3C7" stroke="#F59E0B"/><text x="696" y="205" font-size="8" fill="#78350F">52</text><text x="696" y="221" fill="#92400E">Te</text>
                  <rect x="720" y="192" width="40" height="38" rx="4" fill="#FEE2E2" stroke="#FCA5A5"/><text x="740" y="205" font-size="8" fill="#7F1D1D">53</text><text x="740" y="221" fill="#991B1B">I</text>
                  <rect x="764" y="192" width="40" height="38" rx="4" fill="#FEE2E2" stroke="#FCA5A5"/><text x="784" y="205" font-size="8" fill="#7F1D1D">54</text><text x="784" y="221" fill="#991B1B">Xe</text>
                  <!-- Gold (Period 6 Grp 11) -->
                  <rect x="456" y="234" width="40" height="38" rx="4" fill="#93C5FD" stroke="#1D4ED8" stroke-width="2.5"/><text x="476" y="247" font-size="8" fill="#0B2A4A">79</text><text x="476" y="263" fill="#0B2A4A">Au ★</text>
                  <text x="234" y="257" font-size="10.5" fill="#1E3A8A" font-weight="700">★ Group 11 (Cu, Ag, Au) = Best Electrical Conductors (1 free valence electron)</text>
                  <text x="665" y="257" font-size="10.5" fill="#92400E" font-weight="700">★ Group 14 (Si, Ge) = Core Semiconductors</text>
                </g>
                <!-- Callout note inside Periodic Table center whitespace -->
                <rect x="108" y="28" width="428" height="114" rx="8" fill="#F8FAFC" stroke="#CBD5E1"/>
                <text x="120" y="49" font-size="11" font-weight="800" fill="#0B2A4A">How the Periodic Table Predicts Electrical Behaviour:</text>
                <text x="120" y="70" font-size="9.4" fill="#1E293B"><tspan font-weight="700">• Left &amp; Center (Metals):</tspan> 1–3 valence e⁻ escape easily &rarr; Conductors (Cu, Ag, Au, Al).</text>
                <text x="120" y="89" font-size="9.4" fill="#1E293B"><tspan font-weight="700">• Group 14 (Si, Ge):</tspan> 4 valence e⁻ &rarr; Semiconductors (controlled by heat/doping).</text>
                <text x="120" y="108" font-size="9.4" fill="#1E293B"><tspan font-weight="700">• Doping Si:</tspan> Group 13 (B, Ga) &rarr; P-type (holes); Group 15 (P, As) &rarr; N-type (e⁻).</text>
                <text x="120" y="127" font-size="9.4" fill="#1E293B"><tspan font-weight="700">• Far Right (Non-Metals):</tspan> Tightly bound shells &rarr; Insulators (e.g. PVC, rubber).</text>
              </svg>
            </div>
          </div>

          <!-- Energy Band Gap Comparison Graphic + Short YouTube Explainer -->
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(310px, 1fr)); gap:1rem; margin:1rem 0 1.25rem;">
            <div style="background:#F8FAFC; border:1px solid #C9D3E0; border-radius:10px; padding:0.9rem;">
              <strong style="color:#0B2A4A; font-size:0.92rem; display:block; margin-bottom:0.5rem;">⚡ Energy Band Diagram: Why Current Flows (or Stops)</strong>
              <svg viewBox="0 0 420 205" style="width:100%; height:auto; display:block; font-family:system-ui,-apple-system,sans-serif;" role="img" aria-label="Energy Band Diagram comparing Conductor, Semiconductor, and Insulator">
                <!-- Y-axis Energy -->
                <line x1="28" y1="180" x2="28" y2="20" stroke="#475569" stroke-width="1.8"/>
                <polygon points="28,14 24,23 32,23" fill="#475569"/>
                <text x="15" y="105" font-size="10" font-weight="700" fill="#475569" transform="rotate(-90 15 105)" text-anchor="middle">Electron Energy (eV)</text>

                <!-- 1. Conductor -->
                <rect x="52" y="64" width="96" height="44" rx="4" fill="#93C5FD" stroke="#1D4ED8" stroke-width="1.5"/>
                <text x="100" y="84" font-size="9.5" font-weight="700" fill="#0B2A4A" text-anchor="middle">Conduction</text>
                <text x="100" y="96" font-size="9.5" font-weight="700" fill="#0B2A4A" text-anchor="middle">Band</text>
                <rect x="52" y="98" width="96" height="54" rx="4" fill="#1D4ED8" fill-opacity="0.78" stroke="#1E3A8A" stroke-width="1.5"/>
                <text x="100" y="128" font-size="9.5" font-weight="700" fill="#FFFFFF" text-anchor="middle">Valence Band</text>
                <text x="100" y="106" font-size="8.5" font-weight="800" fill="#FEF08A" text-anchor="middle">OVERLAP (Eg = 0)</text>
                <text x="100" y="172" font-size="11" font-weight="800" fill="#1D4ED8" text-anchor="middle">Conductor</text>
                <text x="100" y="186" font-size="9" fill="#475569" text-anchor="middle">Free e⁻ flow easily</text>

                <!-- 2. Semiconductor -->
                <rect x="174" y="42" width="96" height="42" rx="4" fill="#FEF3C7" stroke="#D97706" stroke-width="1.5"/>
                <text x="222" y="61" font-size="9.5" font-weight="700" fill="#78350F" text-anchor="middle">Conduction</text>
                <text x="222" y="73" font-size="9.5" font-weight="700" fill="#78350F" text-anchor="middle">Band</text>
                <line x1="222" y1="108" x2="222" y2="88" stroke="#D97706" stroke-width="1.8" stroke-dasharray="3 2"/>
                <text x="222" y="100" font-size="8.5" font-weight="800" fill="#B45309" text-anchor="middle">Eg ≈ 1.1 eV (Si)</text>
                <rect x="174" y="110" width="96" height="42" rx="4" fill="#D97706" stroke="#92400E" stroke-width="1.5"/>
                <text x="222" y="135" font-size="9.5" font-weight="700" fill="#FFFFFF" text-anchor="middle">Valence Band</text>
                <text x="222" y="172" font-size="11" font-weight="800" fill="#B45309" text-anchor="middle">Semiconductor</text>
                <text x="222" y="186" font-size="9" fill="#475569" text-anchor="middle">Conducts w/ heat/doping</text>

                <!-- 3. Insulator -->
                <rect x="296" y="20" width="96" height="36" rx="4" fill="#FEE2E2" stroke="#DC2626" stroke-width="1.5"/>
                <text x="344" y="42" font-size="9.5" font-weight="700" fill="#991B1B" text-anchor="middle">Conduction Band</text>
                <text x="344" y="84" font-size="9" font-weight="800" fill="#991B1B" text-anchor="middle">Wide Forbidden Gap</text>
                <text x="344" y="97" font-size="8.5" font-weight="700" fill="#991B1B" text-anchor="middle">(Eg &gt; 5 eV)</text>
                <rect x="296" y="116" width="96" height="36" rx="4" fill="#991B1B" stroke="#7F1D1D" stroke-width="1.5"/>
                <text x="344" y="138" font-size="9.5" font-weight="700" fill="#FFFFFF" text-anchor="middle">Valence Band</text>
                <text x="344" y="172" font-size="11" font-weight="800" fill="#991B1B" text-anchor="middle">Insulator</text>
                <text x="344" y="186" font-size="9" fill="#475569" text-anchor="middle">Blocks electron flow</text>
              </svg>
            </div>

            <div style="background:#0F172A; border:2px solid #1E3A8A; border-radius:10px; padding:0.9rem; color:#F8FAFC; display:flex; flex-direction:column; justify-content:space-between;">
              <div>
                <strong style="color:#FFE6A8; font-size:0.92rem; display:block; margin-bottom:0.35rem;">🎬 Short Explainer Video: Conductors, Insulators &amp; Semiconductors</strong>
                <p style="font-size:0.8rem; color:#CBD5E1; margin:0 0 0.6rem;">Watch how atomic valence electrons and band gaps distinguish conductors, insulators, and semiconductors (by CircuitBread).</p>
              </div>
              <div style="position:relative; width:100%; padding-bottom:56.25%; height:0; overflow:hidden; border-radius:8px; background:#000;">
                <iframe src="https://www.youtube.com/embed/IuIIL52gmIU?rel=0" title="Conductors, Insulators, and Semiconductors Explained" style="position:absolute; top:0; left:0; width:100%; height:100%; border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen loading="lazy"></iframe>
              </div>
              <div style="margin-top:0.55rem; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem;">
                <span style="font-size:0.74rem; color:#94A3B8;">Video blocked on campus Wi-Fi?</span>
                <a href="https://www.youtube.com/watch?v=IuIIL52gmIU" target="_blank" rel="noopener noreferrer" style="background:#DC2626; color:#FFFFFF; padding:4px 10px; border-radius:6px; font-size:0.76rem; font-weight:700; text-decoration:none;">▶ Open on YouTube ↗</a>
              </div>
            </div>
          </div>

          <h3 style="color:#0B2A4A; margin:1.1rem 0 0.5rem;">1.1.1 &amp; 1.1.2 Standard Components, Symbols &amp; Functions</h3>
          <div class="eet-table-wrap">
            <table class="eet-table">
              <thead>
                <tr><th>Component</th><th>Standard Symbol (IEC/IEEE)</th><th>Primary Function</th><th>Typical Application</th></tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Resistor (R)</strong></td>
                  <td><svg width="78" height="24" viewBox="0 0 78 24"><line x1="2" y1="12" x2="18" y2="12" stroke="#0B2A4A" stroke-width="2"/><rect x="18" y="6" width="42" height="12" fill="#DCE9F7" stroke="#0B2A4A" stroke-width="2"/><line x1="60" y1="12" x2="76" y2="12" stroke="#0B2A4A" stroke-width="2"/></svg></td>
                  <td>Limits electric current and divides voltage by opposing charge flow (measured in &Omega;).</td>
                  <td>LED current limiting, voltage dividers, heating elements.</td>
                </tr>
                <tr>
                  <td><strong>Inductor (L)</strong></td>
                  <td><svg width="78" height="24" viewBox="0 0 78 24"><line x1="2" y1="14" x2="14" y2="14" stroke="#0B2A4A" stroke-width="2"/><path d="M14 14 A6 6 0 0 1 26 14 A6 6 0 0 1 38 14 A6 6 0 0 1 50 14 A6 6 0 0 1 62 14" fill="none" stroke="#0B2A4A" stroke-width="2"/><line x1="62" y1="14" x2="76" y2="14" stroke="#0B2A4A" stroke-width="2"/></svg></td>
                  <td>Stores energy in a magnetic field and opposes sudden changes in current (measured in H).</td>
                  <td>Filters, chokes, motor coils, buck/boost converters.</td>
                </tr>
                <tr>
                  <td><strong>Capacitor (C)</strong></td>
                  <td><svg width="78" height="24" viewBox="0 0 78 24"><line x1="2" y1="12" x2="34" y2="12" stroke="#0B2A4A" stroke-width="2"/><line x1="34" y1="3" x2="34" y2="21" stroke="#0B2A4A" stroke-width="2.5"/><line x1="44" y1="3" x2="44" y2="21" stroke="#0B2A4A" stroke-width="2.5"/><line x1="44" y1="12" x2="76" y2="12" stroke="#0B2A4A" stroke-width="2"/></svg></td>
                  <td>Stores electrical energy in an electric field between two plates; opposes sudden voltage changes (measured in F).</td>
                  <td>Power-supply smoothing, power factor correction, timing.</td>
                </tr>
                <tr>
                  <td><strong>Polarised (Electrolytic) Capacitor</strong></td>
                  <td><svg width="78" height="24" viewBox="0 0 78 24" role="img" aria-label="IEC polarised capacitor symbol"><line x1="2" y1="12" x2="32" y2="12" stroke="#0B2A4A" stroke-width="2"/><rect x="32" y="3" width="5" height="18" fill="#FFFFFF" stroke="#0B2A4A" stroke-width="1.6"/><rect x="43" y="3" width="5" height="18" fill="#0B2A4A"/><line x1="48" y1="12" x2="76" y2="12" stroke="#0B2A4A" stroke-width="2"/><text x="22" y="9" font-size="11" font-weight="800" fill="#C92A2A">+</text></svg></td>
                  <td>Large-value capacitor that has a fixed polarity: the <strong>+</strong> plate (open rectangle) must connect to the more positive point, the solid plate to the negative side.</td>
                  <td>Smoothing filter (C1) in a DC power supply; reversed polarity can make it overheat or burst.</td>
                </tr>
                <tr>
                  <td><strong>Cell / Battery (E)</strong></td>
                  <td><svg width="78" height="24" viewBox="0 0 78 24" role="img" aria-label="IEC cell symbol"><line x1="2" y1="12" x2="34" y2="12" stroke="#0B2A4A" stroke-width="2"/><line x1="34" y1="1" x2="34" y2="23" stroke="#C92A2A" stroke-width="2"/><line x1="42" y1="6" x2="42" y2="18" stroke="#0B2A4A" stroke-width="4"/><line x1="42" y1="12" x2="76" y2="12" stroke="#0B2A4A" stroke-width="2"/><text x="24" y="9" font-size="11" font-weight="800" fill="#C92A2A">+</text><text x="47" y="9" font-size="12" font-weight="800" fill="#1F5FA8">&minus;</text></svg></td>
                  <td>DC energy source. The <strong>long thin plate is positive (+)</strong> and the <strong>short thick plate is negative (&minus;)</strong>; conventional current leaves the + terminal.</td>
                  <td>Torch and remote-control cells, 12 V car battery, UPS battery banks.</td>
                </tr>
                <tr>
                  <td><strong>Switch (SW)</strong></td>
                  <td><svg width="78" height="24" viewBox="0 0 78 24"><line x1="2" y1="16" x2="24" y2="16" stroke="#0B2A4A" stroke-width="2"/><circle cx="24" cy="16" r="2.5" fill="#0B2A4A"/><line x1="26" y1="15" x2="52" y2="5" stroke="#1F5FA8" stroke-width="2.2"/><circle cx="54" cy="16" r="2.5" fill="#0B2A4A"/><line x1="54" y1="16" x2="76" y2="16" stroke="#0B2A4A" stroke-width="2"/></svg></td>
                  <td>Manually or mechanically opens (breaks) or closes (makes) an electrical circuit path.</td>
                  <td>Lighting control, emergency stop, limit switches.</td>
                </tr>
                <tr>
                  <td><strong>Fuse</strong></td>
                  <td><svg width="78" height="24" viewBox="0 0 78 24"><line x1="2" y1="12" x2="76" y2="12" stroke="#0B2A4A" stroke-width="2"/><rect x="20" y="6" width="38" height="12" fill="none" stroke="#0B2A4A" stroke-width="2"/></svg></td>
                  <td>Sacrificial overcurrent protection; thin metal element melts when current exceeds rating.</td>
                  <td>13 A BS 1363 plug tops, automotive circuits, multimeters.</td>
                </tr>
                <tr>
                  <td><strong>Circuit Breaker (MCB)</strong></td>
                  <td><svg width="78" height="24" viewBox="0 0 78 24" role="img" aria-label="IEC circuit breaker symbol"><line x1="2" y1="17" x2="22" y2="17" stroke="#0B2A4A" stroke-width="2"/><circle cx="22" cy="17" r="2.2" fill="#0B2A4A"/><line x1="22" y1="17" x2="50" y2="6" stroke="#1F5FA8" stroke-width="2.2"/><line x1="50" y1="13" x2="58" y2="21" stroke="#C92A2A" stroke-width="2"/><line x1="58" y1="13" x2="50" y2="21" stroke="#C92A2A" stroke-width="2"/><line x1="54" y1="17" x2="76" y2="17" stroke="#0B2A4A" stroke-width="2"/></svg></td>
                  <td>Resettable automatic switch that trips under overload or short-circuit faults.</td>
                  <td>Domestic distribution boards (DB), industrial panels.</td>
                </tr>
                <tr>
                  <td><strong>Diode (D)</strong></td>
                  <td><svg width="78" height="24" viewBox="0 0 78 24"><line x1="2" y1="12" x2="28" y2="12" stroke="#0B2A4A" stroke-width="2"/><polygon points="28,4 28,20 46,12" fill="#1F5FA8" stroke="#0B2A4A" stroke-width="1.5"/><line x1="46" y1="4" x2="46" y2="20" stroke="#0B2A4A" stroke-width="2.5"/><line x1="46" y1="12" x2="76" y2="12" stroke="#0B2A4A" stroke-width="2"/></svg></td>
                  <td>Permits current flow in one direction only (Anode &rarr; Cathode); blocks reverse current.</td>
                  <td>Bridge rectifiers, flyback protection across relay coils.</td>
                </tr>
                <tr>
                  <td><strong>Transistor (NPN BJT)</strong></td>
                  <td><svg width="78" height="44" viewBox="0 0 78 44" role="img" aria-label="IEC NPN transistor symbol">${npnSym(40, 22, { r: 15, lead: 6 })}<line x1="4" y1="22" x2="19" y2="22" stroke="#0B2A4A" stroke-width="2"/><text x="6" y="17" font-size="8" font-weight="700" fill="#5B6675">B</text><text x="53" y="8" font-size="8" font-weight="700" fill="#5B6675">C</text><text x="53" y="42" font-size="8" font-weight="700" fill="#5B6675">E</text></svg></td>
                  <td>Acts as an electronic switch (cut-off/saturation) or signal amplifier using small base current <em>I<sub>B</sub></em>.</td>
                  <td>Microcontroller load drivers, audio amplifiers, logic gates.</td>
                </tr>
                <tr>
                  <td><strong>Relay (RL)</strong></td>
                  <td><svg width="78" height="28" viewBox="0 0 78 28"><rect x="8" y="6" width="22" height="16" fill="#FFF4D6" stroke="#0B2A4A" stroke-width="2"/><line x1="32" y1="14" x2="46" y2="14" stroke="#5B6675" stroke-width="1.5" stroke-dasharray="3,2"/><line x1="48" y1="20" x2="66" y2="8" stroke="#1F5FA8" stroke-width="2"/><circle cx="48" cy="20" r="2" fill="#0B2A4A"/><circle cx="68" cy="10" r="2" fill="#0B2A4A"/></svg></td>
                  <td>Electromagnetic switch: a low-voltage coil electrically isolates and switches a high-power contact circuit.</td>
                  <td>Motor starters, PLC outputs, automotive headlights.</td>
                </tr>
                <tr>
                  <td><strong>Transformer (T)</strong></td>
                  <td><svg width="78" height="28" viewBox="0 0 78 28"><path d="M18 4 A5 5 0 0 1 18 14 A5 5 0 0 1 18 24" fill="none" stroke="#0B2A4A" stroke-width="2"/><line x1="36" y1="4" x2="36" y2="24" stroke="#0B2A4A" stroke-width="2"/><line x1="42" y1="4" x2="42" y2="24" stroke="#0B2A4A" stroke-width="2"/><path d="M60 4 A5 5 0 0 0 60 14 A5 5 0 0 0 60 24" fill="none" stroke="#0B2A4A" stroke-width="2"/></svg></td>
                  <td>Steps AC voltage up or down via mutual electromagnetic induction without changing frequency.</td>
                  <td>National Grid substations, 230 V to 12 V power adapters.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3 id="sec-1-1-resistor-code" style="color:#0B2A4A; margin:1.35rem 0 0.5rem;">1.1.3 Interactive Resistor Colour Code Table &amp; Component Decoder (IEC 60062)</h3>
          <p style="margin-bottom:0.65rem;">Fixed axial resistors use coloured bands to print their resistance value in ohms (&Omega;) and tolerance directly on the ceramic body. Practice both ways below: <strong>click colours in the table</strong> to decode the ohm value, or <strong>enter any resistance value</strong> to watch the resistor component bands repaint automatically.</p>
          ${formatResistorColorCodeLab('t1res')}

          <h3 id="sec-1-1-inductor-code" style="color:#0B2A4A; margin:1.35rem 0 0.5rem;">1.1.4 Interactive Inductor Colour Code &amp; SMD Component Decoder (Base Unit: &mu;H)</h3>
          <p style="margin-bottom:0.65rem;">Axial inductors look similar to resistors but usually have a <strong>green molded body</strong> and use <strong>microhenries (&mu;H)</strong> as their base unit, while SMD / power drum inductors use a 3-digit code (with <code>R</code> as the decimal point).</p>
          ${formatInductorCodeLab('t1ind')}

          <h3 id="sec-1-1-capacitor-code" style="color:#0B2A4A; margin:1.35rem 0 0.5rem;">1.1.5 Interactive Capacitor Code Table &amp; Component Decoder (Ceramic &amp; Electrolytic)</h3>
          <p style="margin-bottom:0.65rem;">Small ceramic disc capacitors use a <strong>3-digit EIA code</strong> (base unit: picofarads, <strong>pF</strong>), while larger electrolytic capacitors print their value in <strong>&mu;F</strong> and maximum DC voltage directly on a polarised cylinder.</p>
          ${formatCapacitorCodeLab('t1cap')}
        </div>
      </section>

      <!-- SECTION 1.2 -->
      <section id="sec-1-2" class="topic-section">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">1.2 Electric Energy Source Technology, Transmission &amp; Distribution <span class="auth-badge badge-official">Official Syllabus</span></h2>
          </div>
          <label class="section-done-control"><input type="checkbox" class="section-chk" data-topic="1" data-section="sec-1-2"><span>Mark as done</span></label>
        </div>
        <div class="section-body">
          <h3 style="color:#0B2A4A; margin-bottom:0.5rem;">1.2.1 Renewable ("Renewal") &amp; Non-Renewable Generation Principles</h3>
          <div class="eet-table-wrap">
            <table class="eet-table">
              <thead><tr><th>Visual Illustration</th><th>Physical Principle</th><th>How Electricity is Produced</th><th>Renewable / Non-Renewable Examples</th><th>YouTube Reference</th></tr></thead>
              <tbody>
                <tr>
                  <td>
                    <div class="diagram-frame" style="margin:0; padding:0.35rem; min-width:142px;">
                      <svg viewBox="0 0 140 86" width="136" height="84" role="img" aria-label="Electromagnetic Induction Generator Principle">
                        <rect x="6" y="20" width="24" height="46" rx="4" fill="#DC2626"/>
                        <text x="18" y="47" text-anchor="middle" font-size="13" font-weight="800" fill="#FFF">N</text>
                        <rect x="110" y="20" width="24" height="46" rx="4" fill="#1F5FA8"/>
                        <text x="122" y="47" text-anchor="middle" font-size="13" font-weight="800" fill="#FFF">S</text>
                        <path d="M33 30 L106 30 M33 56 L106 56" stroke="#94A3B8" stroke-width="1.3" stroke-dasharray="3,2"/>
                        <rect x="52" y="24" width="36" height="38" rx="6" fill="#FEF3C7" stroke="#D97706" stroke-width="2.2"/>
                        <path d="M58 43 Q64 33 70 43 T82 43" fill="none" stroke="#0B2A4A" stroke-width="2"/>
                        <text x="70" y="15" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0B2A4A">Rotating Coil</text>
                        <text x="70" y="79" text-anchor="middle" font-size="8.5" font-weight="700" fill="#16A34A">Motion &rarr; AC EMF</text>
                      </svg>
                    </div>
                  </td>
                  <td><strong>Electromagnetic Induction</strong></td>
                  <td>Relative motion between a magnetic field and conductor induces EMF (Faraday's Law).</td>
                  <td>Renewable: Hydro, wind, biomass turbines. Non-renewable: Coal, natural gas, diesel generators.</td>
                  <td><a href="https://www.youtube.com/shorts/4iOvwla3gyY" target="_blank" rel="noopener noreferrer" class="sim-btn" style="background:#DC2626; color:#FFF; text-decoration:none; font-size:0.76rem; padding:5px 10px; display:inline-block; white-space:nowrap;">▶ Watch Short</a></td>
                </tr>
                <tr>
                  <td>
                    <div class="diagram-frame" style="margin:0; padding:0.35rem; min-width:142px;">
                      <svg viewBox="0 0 140 86" width="136" height="84" role="img" aria-label="Electrochemical Battery Cell Principle">
                        <rect x="26" y="22" width="88" height="48" rx="6" fill="#E0F2FE" stroke="#0B2A4A" stroke-width="2"/>
                        <rect x="42" y="14" width="12" height="44" rx="2" fill="#475569"/>
                        <rect x="86" y="14" width="12" height="44" rx="2" fill="#DC2626"/>
                        <text x="48" y="11" text-anchor="middle" font-size="10" font-weight="800" fill="#0B2A4A">&minus;</text>
                        <text x="92" y="11" text-anchor="middle" font-size="10" font-weight="800" fill="#DC2626">+</text>
                        <path d="M58 46 L82 46" stroke="#1F5FA8" stroke-width="1.8" stroke-dasharray="3,2"/>
                        <text x="70" y="64" text-anchor="middle" font-size="8" font-weight="700" fill="#075985">Electrolyte (Ions)</text>
                        <text x="70" y="81" text-anchor="middle" font-size="8.5" font-weight="700" fill="#0B2A4A">Redox &rarr; DC</text>
                      </svg>
                    </div>
                  </td>
                  <td><strong>Electrochemistry</strong></td>
                  <td>Redox chemical reactions inside cells separate charge between electrodes.</td>
                  <td>Primary batteries (alkaline), secondary rechargeable cells (Li-ion, lead-acid), hydrogen fuel cells.</td>
                  <td><a href="https://www.youtube.com/shorts/x-WBRwIYN8g" target="_blank" rel="noopener noreferrer" class="sim-btn" style="background:#DC2626; color:#FFF; text-decoration:none; font-size:0.76rem; padding:5px 10px; display:inline-block; white-space:nowrap;">▶ Watch Short</a></td>
                </tr>
                <tr>
                  <td>
                    <div class="diagram-frame" style="margin:0; padding:0.35rem; min-width:142px;">
                      <svg viewBox="0 0 140 86" width="136" height="84" role="img" aria-label="Photoelectric Solar PV Panel Principle">
                        <circle cx="24" cy="20" r="10" fill="#F59E0B"/>
                        <path d="M36 22 L56 32 M32 30 L50 42" stroke="#D97706" stroke-width="2"/>
                        <polygon points="46,44 114,26 124,58 56,74" fill="#1E3A8A" stroke="#0B2A4A" stroke-width="2"/>
                        <path d="M68 38 L78 68 M92 32 L102 63 M51 58 L119 42" stroke="#93C5FD" stroke-width="1.2"/>
                        <text x="70" y="83" text-anchor="middle" font-size="8.5" font-weight="700" fill="#16A34A">Photons &rarr; Solar DC</text>
                      </svg>
                    </div>
                  </td>
                  <td><strong>Photoelectric Effect</strong></td>
                  <td>Light photons excite electrons across a semiconductor junction to produce DC.</td>
                  <td>Renewable: Solar photovoltaic (PV) arrays, solar street lights.</td>
                  <td><a href="https://www.youtube.com/shorts/YGhk3HlhTpQ" target="_blank" rel="noopener noreferrer" class="sim-btn" style="background:#DC2626; color:#FFF; text-decoration:none; font-size:0.76rem; padding:5px 10px; display:inline-block; white-space:nowrap;">▶ Watch Short</a></td>
                </tr>
                <tr>
                  <td>
                    <div class="diagram-frame" style="margin:0; padding:0.35rem; min-width:142px;">
                      <svg viewBox="0 0 140 86" width="136" height="84" role="img" aria-label="Thermoelectric Seebeck Effect Principle">
                        <rect x="20" y="14" width="100" height="14" rx="3" fill="#EF4444"/>
                        <text x="70" y="24" text-anchor="middle" font-size="8.5" font-weight="800" fill="#FFF">HOT SIDE (T_H)</text>
                        <rect x="38" y="28" width="22" height="30" fill="#FDE68A" stroke="#B45309" stroke-width="1.6"/>
                        <text x="49" y="46" text-anchor="middle" font-size="10" font-weight="800" fill="#92400E">P</text>
                        <rect x="80" y="28" width="22" height="30" fill="#BFDBFE" stroke="#1F5FA8" stroke-width="1.6"/>
                        <text x="91" y="46" text-anchor="middle" font-size="10" font-weight="800" fill="#1E3A8A">N</text>
                        <rect x="20" y="58" width="100" height="14" rx="3" fill="#2563EB"/>
                        <text x="70" y="68" text-anchor="middle" font-size="8.5" font-weight="800" fill="#FFF">COLD SIDE (T_C)</text>
                        <text x="70" y="83" text-anchor="middle" font-size="8.5" font-weight="700" fill="#0B2A4A">&Delta;T &rarr; Seebeck V</text>
                      </svg>
                    </div>
                  </td>
                  <td><strong>Thermoelectric Effect</strong></td>
                  <td>Temperature difference across two dissimilar metals/semiconductors generates voltage (Seebeck effect).</td>
                  <td>Thermocouples (temperature sensors), waste-heat TEG harvesters.</td>
                  <td><a href="https://www.youtube.com/shorts/rwOeaWKh4-c" target="_blank" rel="noopener noreferrer" class="sim-btn" style="background:#DC2626; color:#FFF; text-decoration:none; font-size:0.76rem; padding:5px 10px; display:inline-block; white-space:nowrap;">▶ Watch Short</a></td>
                </tr>
                <tr>
                  <td>
                    <div class="diagram-frame" style="margin:0; padding:0.35rem; min-width:142px;">
                      <svg viewBox="0 0 140 86" width="136" height="84" role="img" aria-label="Piezoelectric Crystal Pressure Principle">
                        <text x="70" y="13" text-anchor="middle" font-size="8.5" font-weight="800" fill="#DC2626">&darr; Force (F) &darr;</text>
                        <rect x="34" y="20" width="72" height="8" rx="2" fill="#64748B"/>
                        <polygon points="40,28 100,28 106,56 34,56" fill="#DDD6FE" stroke="#6D28D9" stroke-width="2"/>
                        <text x="70" y="45" text-anchor="middle" font-size="9" font-weight="800" fill="#4C1D95">Quartz / PZT</text>
                        <rect x="34" y="56" width="72" height="8" rx="2" fill="#64748B"/>
                        <text x="22" y="34" font-size="11" font-weight="800" fill="#DC2626">+</text>
                        <text x="22" y="58" font-size="12" font-weight="800" fill="#1F5FA8">&minus;</text>
                        <text x="70" y="80" text-anchor="middle" font-size="8.5" font-weight="700" fill="#0B2A4A">Stress &rarr; Charge</text>
                      </svg>
                    </div>
                  </td>
                  <td><strong>Piezoelectricity</strong></td>
                  <td>Mechanical pressure or vibration on crystal (quartz/PZT) creates electric charge.</td>
                  <td>Gas igniters, vibration sensors, energy-harvesting floor tiles.</td>
                  <td><a href="https://www.youtube.com/shorts/qbR2S3OmfzQ" target="_blank" rel="noopener noreferrer" class="sim-btn" style="background:#DC2626; color:#FFF; text-decoration:none; font-size:0.76rem; padding:5px 10px; display:inline-block; white-space:nowrap;">▶ Watch Short</a></td>
                </tr>
                <tr>
                  <td>
                    <div class="diagram-frame" style="margin:0; padding:0.35rem; min-width:142px;">
                      <svg viewBox="0 0 140 86" width="136" height="84" role="img" aria-label="Static Electricity Triboelectric Principle">
                        <circle cx="52" cy="34" r="20" fill="#E2E8F0" stroke="#0B2A4A" stroke-width="2"/>
                        <text x="52" y="38" text-anchor="middle" font-size="10" font-weight="800" fill="#DC2626">+ + +</text>
                        <rect x="44" y="54" width="16" height="18" fill="#CBD5E1" stroke="#475569" stroke-width="1.5"/>
                        <path d="M74 34 L88 28 L84 37 L98 31" fill="none" stroke="#F59E0B" stroke-width="2.4"/>
                        <circle cx="108" cy="34" r="10" fill="#DBEAFE" stroke="#1F5FA8" stroke-width="1.8"/>
                        <text x="108" y="38" text-anchor="middle" font-size="10" font-weight="800" fill="#1F5FA8">&minus;</text>
                        <text x="70" y="82" text-anchor="middle" font-size="8.5" font-weight="700" fill="#0B2A4A">Friction &rarr; HV Spark</text>
                      </svg>
                    </div>
                  </td>
                  <td><strong>Static Electricity</strong></td>
                  <td>Triboelectric friction transfers electrons between insulating surfaces.</td>
                  <td>Van de Graaff generators, electrostatic precipitators (air pollution control).</td>
                  <td><a href="https://www.youtube.com/shorts/AlTrNqN8Myw" target="_blank" rel="noopener noreferrer" class="sim-btn" style="background:#DC2626; color:#FFF; text-decoration:none; font-size:0.76rem; padding:5px 10px; display:inline-block; white-space:nowrap;">▶ Watch Short</a></td>
                </tr>
                <tr>
                  <td>
                    <div class="diagram-frame" style="margin:0; padding:0.35rem; min-width:142px;">
                      <svg viewBox="0 0 140 86" width="136" height="84" role="img" aria-label="Nuclear Fission Power Generation Principle">
                        <circle cx="34" cy="40" r="16" fill="#FEF08A" stroke="#CA8A04" stroke-width="2"/>
                        <text x="34" y="43" text-anchor="middle" font-size="9" font-weight="800" fill="#713F12">U-235</text>
                        <path d="M52 40 L74 40" stroke="#DC2626" stroke-width="2"/>
                        <rect x="76" y="24" width="52" height="32" rx="6" fill="#EFF6FF" stroke="#1F5FA8" stroke-width="2"/>
                        <text x="102" y="38" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0B2A4A">Steam &rarr;</text>
                        <text x="102" y="50" text-anchor="middle" font-size="8.5" font-weight="800" fill="#1F5FA8">Turbine</text>
                        <text x="70" y="78" text-anchor="middle" font-size="8.5" font-weight="700" fill="#991B1B">Fission &rarr; Base-Load</text>
                      </svg>
                    </div>
                  </td>
                  <td><strong>Nuclear ("Nucleus Transformation")</strong></td>
                  <td>Controlled nuclear fission releases thermal energy &rarr; steam &rarr; turbine &rarr; generator.</td>
                  <td>Non-renewable: Uranium-235 nuclear power plants (base-load generation).</td>
                  <td><a href="https://www.youtube.com/shorts/ZExeLHyLg7w" target="_blank" rel="noopener noreferrer" class="sim-btn" style="background:#DC2626; color:#FFF; text-decoration:none; font-size:0.76rem; padding:5px 10px; display:inline-block; white-space:nowrap;">▶ Watch Short</a></td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3 style="color:#0B2A4A; margin:1.1rem 0 0.5rem;">1.2.2 Transmission Factors &amp; Peninsular Malaysia National Grid <span class="auth-badge badge-updated">Updated Info</span></h3>
          <div class="formula-grid">
            <div class="formula-card">
              <div class="formula-label">Conductor Resistance</div>
              <div class="formula-math"><var>R</var> = <var>&rho;</var><span class="frac"><span><var>l</var></span><span><var>A</var></span></span></div>
              <div class="formula-units"><em>&rho;</em> = resistivity (&Omega;&middot;m), <em>l</em> = length (m), <em>A</em> = cross-sectional area (m<sup>2</sup>). Resistance also increases with temperature in metals.</div>
            </div>
            <div class="formula-card">
              <div class="formula-label">Transmission Line Loss</div>
              <div class="formula-math"><var>P</var><sub>loss</sub> = <var>I</var><sup>2</sup><var>R</var></div>
              <div class="formula-units">Stepping voltage UP reduces current <em>I</em> for the same power <em>P = VI</em>, drastically lowering <em>I<sup>2</sup>R</em> heat loss.</div>
            </div>
          </div>
          <p><strong>Peninsular Malaysia National Grid (TNB):</strong> Power plants generate at ~11–20 kV &rarr; stepped up to <strong>500 kV, 275 kV, and 132 kV</strong> for long-distance transmission &rarr; stepped down at substations to <strong>33 kV, 22 kV, and 11 kV</strong> for distribution &rarr; stepped down at local transformers to <strong>400 V (3-phase) / 230 V (1-phase domestic)</strong> at <strong>50 Hz &plusmn;1%</strong> (<a href="https://www.mytnb.com.my/ms-MY/business/get-electricity/tnb-electricity-system" target="_blank" rel="noopener" style="color:#1F5FA8; font-weight:600;">Official TNB Electricity System Reference</a>).</p>

          <!-- Animated Malaysian TNB National Grid Power Flow SVG -->
          <div class="diagram-frame" style="margin:0.75rem 0 1rem;">
            <svg viewBox="0 0 720 150" width="720" height="150" role="img" aria-label="Animated Malaysian TNB National Grid Generation Transmission and Distribution Flow">
              <rect x="0" y="0" width="720" height="150" rx="8" fill="#F8FBFE" stroke="#CBD5E1"/>
              <text x="360" y="20" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0B2A4A">PENINSULAR MALAYSIA NATIONAL GRID (TNB) — LIVE POWER FLOW (50 Hz)</text>
              <text x="16" y="20" font-size="8.8" font-weight="800" fill="#DC2626">● Live Power Flow</text>
              <!-- Main power transmission bus line (ends cleanly at T-junction x=584) -->
              <line x1="94" y1="74" x2="584" y2="74" stroke="#0B2A4A" stroke-width="2.8"/>
              <!-- Branch to Factory (400 V 3-ph) & Home (230 V 1-ph) -->
              <path d="M 584 74 L 584 52 L 616 52" fill="none" stroke="#1F5FA8" stroke-width="2.4"/>
              <path d="M 584 74 L 584 102 L 616 102" fill="none" stroke="#15803D" stroke-width="2.4"/>
              <circle cx="584" cy="74" r="3.6" fill="#0B2A4A"/>

              <!-- Live Animated Power Flow Pulses (rendered behind stage boxes so text stays 100% crisp) -->
              <g pointer-events="none">
                <circle r="4" fill="#EF4444" stroke="#FFFFFF" stroke-width="1.2"><animateMotion dur="3.4s" repeatCount="indefinite" begin="0s" path="M 100 74 L 584 74 L 584 52 L 616 52"/></circle>
                <circle r="4" fill="#EF4444" stroke="#FFFFFF" stroke-width="1.2"><animateMotion dur="3.4s" repeatCount="indefinite" begin="-1.13s" path="M 100 74 L 584 74 L 584 52 L 616 52"/></circle>
                <circle r="4" fill="#EF4444" stroke="#FFFFFF" stroke-width="1.2"><animateMotion dur="3.4s" repeatCount="indefinite" begin="-2.26s" path="M 100 74 L 584 74 L 584 52 L 616 52"/></circle>
                <circle r="4" fill="#16A34A" stroke="#FFFFFF" stroke-width="1.2"><animateMotion dur="3.4s" repeatCount="indefinite" begin="-0.55s" path="M 100 74 L 584 74 L 584 102 L 616 102"/></circle>
                <circle r="4" fill="#16A34A" stroke="#FFFFFF" stroke-width="1.2"><animateMotion dur="3.4s" repeatCount="indefinite" begin="-1.7s" path="M 100 74 L 584 74 L 584 102 L 616 102"/></circle>
                <circle r="4" fill="#16A34A" stroke="#FFFFFF" stroke-width="1.2"><animateMotion dur="3.4s" repeatCount="indefinite" begin="-2.83s" path="M 100 74 L 584 74 L 584 102 L 616 102"/></circle>
              </g>

              <!-- Stage 1: Power Plant -->
              <rect x="16" y="46" width="84" height="56" rx="7" fill="#FEF3C7" stroke="#D97706" stroke-width="2"/>
              <text x="58" y="69" text-anchor="middle" font-size="10" font-weight="800" fill="#92400E">Power Plant</text>
              <text x="58" y="83" text-anchor="middle" font-size="9" font-weight="700" fill="#B45309">11–20 kV</text>
              <text x="58" y="95" text-anchor="middle" font-size="8" fill="#78350F">Generation</text>

              <!-- Stage 2: Step-Up Tx -->
              <rect x="140" y="48" width="86" height="52" rx="7" fill="#FFFFFF" stroke="#0B2A4A" stroke-width="2"/>
              <text x="183" y="69" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0B2A4A">Step-Up Tx</text>
              <text x="183" y="83" text-anchor="middle" font-size="8.8" font-weight="700" fill="#DC2626">V &uarr; &bull; I &darr;</text>
              <text x="183" y="94" text-anchor="middle" font-size="8" fill="#475569">Low I&sup2;R Loss</text>

              <!-- Stage 3: HV Pylons -->
              <rect x="268" y="46" width="112" height="56" rx="7" fill="#FEE2E2" stroke="#DC2626" stroke-width="2"/>
              <text x="324" y="68" text-anchor="middle" font-size="10" font-weight="800" fill="#991B1B">HV Transmission</text>
              <text x="324" y="82" text-anchor="middle" font-size="9" font-weight="800" fill="#DC2626">132 / 275 / 500 kV</text>
              <text x="324" y="95" text-anchor="middle" font-size="8" fill="#7F1D1D">Long-Distance Grid</text>

              <!-- Stage 4: Substation -->
              <rect x="422" y="48" width="96" height="52" rx="7" fill="#EFF6FF" stroke="#1F5FA8" stroke-width="2"/>
              <text x="470" y="69" text-anchor="middle" font-size="9.5" font-weight="800" fill="#1E3A8A">Substation</text>
              <text x="470" y="83" text-anchor="middle" font-size="8.8" font-weight="700" fill="#1F5FA8">33 / 22 / 11 kV</text>
              <text x="470" y="94" text-anchor="middle" font-size="8" fill="#475569">Distribution</text>

              <!-- Stage 5: Industrial & Domestic -->
              <rect x="616" y="32" width="90" height="40" rx="6" fill="#DBEAFE" stroke="#1F5FA8" stroke-width="1.8"/>
              <text x="661" y="49" text-anchor="middle" font-size="9.2" font-weight="800" fill="#1E3A8A">Factory (3-&phi;)</text>
              <text x="661" y="63" text-anchor="middle" font-size="9" font-weight="700" fill="#1F5FA8">400 V AC</text>

              <rect x="616" y="82" width="90" height="40" rx="6" fill="#DCFCE7" stroke="#15803D" stroke-width="1.8"/>
              <text x="661" y="99" text-anchor="middle" font-size="9.2" font-weight="800" fill="#14532D">Home (1-&phi;)</text>
              <text x="661" y="113" text-anchor="middle" font-size="9" font-weight="700" fill="#15803D">230 V AC</text>
              <text x="360" y="138" text-anchor="middle" font-size="9.2" font-weight="700" fill="#475569">High-voltage transmission slashes line current I (I = P / V), minimizing I&sup2;R heat losses before step-down to 400 V / 230 V.</text>
            </svg>
          </div>

          <h3 style="color:#0B2A4A; margin:1.1rem 0 0.5rem;">1.2.3 Distribution &amp; Standard Cable Colour Code</h3>
          <div class="eet-table-wrap">
            <table class="eet-table">
              <thead><tr><th>Conductor Function</th><th>Legacy Malaysian / BS Colour</th><th>Harmonised IEC 60445 Colour <span class="auth-badge badge-updated">ST Transition</span></th></tr></thead>
              <tbody>
                <tr><td>Single-Phase Live (L)</td><td>Red</td><td><strong>Brown</strong></td></tr>
                <tr><td>Three-Phase Lines (L1 / L2 / L3)</td><td>Red / Yellow / Blue</td><td><strong>Brown / Black / Grey</strong></td></tr>
                <tr><td>Neutral (N)</td><td>Black</td><td><strong>Blue</strong></td></tr>
                <tr><td>Protective Earth (PE)</td><td>Green / Green-Yellow</td><td><strong>Green-Yellow</strong></td></tr>
              </tbody>
            </table>
          </div>
          <p><strong>Domestic (Single-Phase, 230 V, 2-wire L+N+PE):</strong> Homes, lighting, 13 A sockets. <strong>Industrial (Three-Phase, 400 V, 3-wire/4-wire):</strong> Large induction motors, CNC machines, factory air compressors.</p>

          <div class="review-flag-box">
            <strong>⚠️ Lecturer Review Note:</strong> Official syllabus text prints <em>"Renewal"</em> and <em>"nucleus transformation"</em>. Nominal Malaysian LV voltage is now <strong>230/400 V</strong> (MS IEC 60038; older local texts quote 240/415 V). Verify the latest Energy Commission (Suruhanjaya Tenaga) transition dates for IEC 60445 colours before teaching them as mandatory cut-offs.
          </div>
        </div>
      </section>

      <!-- SECTION 1.3 -->
      <section id="sec-1-3" class="topic-section">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">1.3 Direct Current (DC) and Alternate Current (AC) <span class="auth-badge badge-official">Official Syllabus</span></h2>
          </div>
          <label class="section-done-control"><input type="checkbox" class="section-chk" data-topic="1" data-section="sec-1-3"><span>Mark as done</span></label>
        </div>
        <div class="section-body">
          <ul>
            <li><strong>Direct Current (DC):</strong> Flows in one constant direction (e.g., batteries, solar PV, regulated DC bench supplies).</li>
            <li><strong>Alternating Current ("Alternate Current" in syllabus):</strong> Periodically reverses direction and magnitude. Available as <strong>single-phase</strong> (one sine wave, 230 V) and <strong>three-phase</strong> (<em>"tree phase"</em> in syllabus: three sine waves 120&deg; apart, 400 V line-to-line).</li>
          </ul>

          <div class="formula-grid">
            <div class="formula-card">
              <div class="formula-label">Instantaneous AC Voltage (Official Form)</div>
              <div class="formula-math"><var>v</var>(<var>t</var>) = <var>V</var><sub>m</sub> sin(<var>&omega;t</var> &plusmn; <var>&theta;</var>) = <var>V</var><sub>m</sub> sin(2&pi;<var>ft</var> &plusmn; <var>&theta;</var>)</div>
              <div class="formula-units"><em>Note:</em> Peak voltage <em>V<sub>m</sub></em> is also written as <em>V<sub>peak</sub></em> in other textbooks. Angular frequency <em>&omega; = 2&pi;f</em> (rad/s); <em>&theta;</em> = phase angle.</div>
            </div>
            <div class="formula-card">
              <div class="formula-label">Frequency, Period &amp; RMS / Avg Values</div>
              <div class="formula-math"><var>f</var> = <span class="frac"><span>1</span><span><var>T</var></span></span> &nbsp;|&nbsp; <var>V</var><sub>rms</sub> = <span class="frac"><span><var>V</var><sub>m</sub></span><span>&radic;2</span></span> &nbsp;|&nbsp; <var>V</var><sub>avg</sub> = <span class="frac"><span>2<var>V</var><sub>m</sub></span><span>&pi;</span></span></div>
              <div class="formula-units">For Malaysia 230 V, 50 Hz: <em>T</em> = 20 ms, <em>V<sub>peak</sub></em> = 325.3 V, <em>V<sub>pp</sub></em> = 650.5 V, <em>V<sub>rms</sub></em> = 230 V, <em>V<sub>avg</sub></em> = 207.1 V.</div>
            </div>
          </div>

          <!-- Quick Breakdown of Angular Frequency (omega = 2*pi*f) & Malaysia 50 Hz Example -->
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(230px, 1fr)); gap:0.75rem; margin:0.85rem 0 1rem;">
            <div style="background:#F8FBFE; border:1px solid #BFDBFE; border-left:4px solid #1F5FA8; border-radius:8px; padding:0.75rem 0.9rem; font-size:0.87rem;">
              <strong style="color:#0B2A4A; display:block; margin-bottom:0.35rem;">🔎 Quick Breakdown (&omega; = 2&pi;f)</strong>
              <ul style="margin:0 0 0 1.1rem; padding:0; line-height:1.58; color:#334155;">
                <li><strong>&omega; (omega):</strong> Angular frequency (angular speed), measured in <strong>rad/s</strong>.</li>
                <li><strong><em>f</em>:</strong> Ordinary frequency (cycles per second), measured in <strong>Hz</strong>.</li>
                <li><strong>2&pi;:</strong> Radians in one full cycle (360&deg; = 2&pi; rad).</li>
                <li><strong><em>t</em>:</strong> Time in <strong>s</strong> (so <em>&omega;t</em> is total angle in radians).</li>
                <li><strong><em>V<sub>m</sub></em> (or <em>V<sub>peak</sub></em>):</strong> Maximum peak amplitude in <strong>V</strong>.</li>
              </ul>
            </div>
            <div style="background:#FFFBEB; border:1px solid #FDE68A; border-left:4px solid #D97706; border-radius:8px; padding:0.75rem 0.9rem; font-size:0.87rem;">
              <strong style="color:#92400E; display:block; margin-bottom:0.35rem;">📐 Related Formulas</strong>
              <ul style="margin:0 0 0 1.1rem; padding:0; line-height:1.75; color:#334155;">
                <li><strong>&omega; = 2&pi;<em>f</em> = 2&pi; / <em>T</em></strong> (where <em>T</em> is period in s)</li>
                <li><strong><em>f</em> = &omega; / (2&pi;)</strong></li>
                <li><strong>Wave / AC Form:</strong><br><em>v(t) = V<sub>m</sub> sin(&omega;t &plusmn; &theta;) = V<sub>m</sub> sin(2&pi;ft &plusmn; &theta;)</em></li>
              </ul>
            </div>
            <div style="background:#F0FDF4; border:1px solid #BBF7D0; border-left:4px solid #16A34A; border-radius:8px; padding:0.75rem 0.9rem; font-size:0.87rem;">
              <strong style="color:#166534; display:block; margin-bottom:0.35rem;">🇲🇾 Example (Malaysia / 50 Hz Mains)</strong>
              <p style="margin:0 0 0.45rem; color:#334155;">For standard Malaysian <strong>50 Hz</strong> AC power:</p>
              <div style="background:#FFFFFF; border:1px solid #BBF7D0; border-radius:6px; padding:0.5rem 0.65rem; font-family:ui-monospace,Consolas,monospace; font-size:0.84rem; line-height:1.65; color:#0B2A4A;">
                &omega; = 2&pi;f<br>
                &omega; = 2&pi;(50 Hz)<br>
                <strong style="color:#15803D;">&omega; &approx; 314.16 rad/s</strong>
              </div>
            </div>
          </div>

          <div style="background:#EFF6FF; border:1px solid #BFDBFE; border-left:4px solid #1E40AF; border-radius:8px; padding:0.85rem 1rem; margin:0 0 1rem; font-size:0.86rem; color:#1E293B;">
            <strong style="color:#0B2A4A; display:block; margin-bottom:0.35rem; font-size:0.92rem;">💡 Why Do Engineers Use Radians (rad/s) Instead of Degrees (&deg;/s) in &omega; = 2&pi;f?</strong>
            <p style="margin:0 0 0.55rem; color:#334155;">Radians keep angular frequency (<strong>&omega;</strong>) directly tied to linear speed, energy, and AC wave derivatives without extra conversion factors. If you used degrees per second (<em>&omega;<sub>deg</sub> = 360f</em>), every major physics and engineering equation would break unless you inserted a <strong>&pi;/180</strong> correction factor:</p>
            <ol style="margin:0 0 0.65rem 1.2rem; padding:0; line-height:1.6;">
              <li><strong>Clean Velocity &amp; Acceleration (Spinning Motors):</strong> In radians, tangential speed is simply <em>v = &omega;r</em> and centripetal acceleration is <em>a = &omega;<sup>2</sup>r</em> (and shaft power <em>P = &tau;&omega;</em>) — no messy <em>&pi;/180</em> multipliers.</li>
              <li><strong>Clean Wave &amp; AC Circuit Equations:</strong> Inductive reactance (<em>X<sub>L</sub> = &omega;L</em>), capacitive reactance (<em>X<sub>C</sub> = 1/(&omega;C)</em>), resonance (<em>&omega;<sub>0</sub> = 1/&radic;(LC)</em>), and rate of change (<em>d/dt [sin(&omega;t)] = &omega; cos(&omega;t)</em>) only hold cleanly in <strong>radians</strong>.</li>
              <li><strong>Natural Match with Phasors (Euler's Formula):</strong> AC phasor notation <em>e<sup>j&omega;t</sup> = cos(&omega;t) + j sin(&omega;t)</em> works naturally only when <em>&omega;t</em> is in radians.</li>
            </ol>
            <div class="eet-table-wrap" style="margin:0 0 0.6rem;">
              <table class="eet-table" style="font-size:0.83rem;">
                <thead><tr><th>Engineering Formula</th><th>Using &omega; (rad/s) — Clean &amp; Standard</th><th>If Using &deg;/s — Extra &pi;/180 Factor Needed</th></tr></thead>
                <tbody>
                  <tr><td><strong>Linear Speed (Motor Rotor)</strong></td><td><strong><em>v = &omega;r</em></strong></td><td><em>v = (&pi;/180) &middot; &omega;<sub>deg</sub> r</em></td></tr>
                  <tr><td><strong>Centripetal Acceleration</strong></td><td><strong><em>a = &omega;<sup>2</sup>r</em></strong></td><td><em>a = (&pi;/180)<sup>2</sup> &middot; &omega;<sub>deg</sub><sup>2</sup> r</em></td></tr>
                  <tr><td><strong>Resonant Frequency</strong></td><td><strong><em>&omega;<sub>0</sub> = 1 / &radic;(LC)</em></strong></td><td><em>&omega;<sub>0,deg</sub> = 180 / (&pi;&radic;(LC))</em></td></tr>
                  <tr><td><strong>Euler's AC Phasor</strong></td><td><strong><em>e<sup>j&omega;t</sup></em></strong></td><td><em>e<sup>j(&pi;/180)&omega;<sub>deg</sub>t</sup></em></td></tr>
                </tbody>
              </table>
            </div>
            <div style="font-size:0.82rem; color:#1E40AF; font-weight:600; margin-bottom:0.75rem;">🧮 <strong>Casio fx-570EX Tip:</strong> When calculating <em>sin(&omega;t)</em> directly, use <strong>RAD</strong> mode — or convert radians to degrees first (<em>&deg; = rad &times; 180/&pi;</em>; e.g., at <em>t = 5 ms</em>, <em>314.16 &times; 0.005 = 1.571 rad = 90&deg;</em>) if staying in <strong>DEG</strong> mode.</div>
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(270px, 1fr)); gap:0.8rem;">
              <div style="border:1px solid #CBD5E1; border-radius:9px; background:#0F172A; overflow:hidden;">
                <div style="padding:0.45rem 0.75rem; background:#0B2A4A; border-bottom:2px solid #E0A526; display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
                  <span style="font-size:0.8rem; font-weight:800; color:#FFE6A8;">🎬 Intro to Radians vs Degrees (Khan Academy)</span>
                  <a href="https://youtu.be/EnwWxMZVBeg" target="_blank" rel="noopener noreferrer" style="font-size:0.72rem; color:#93C5FD; font-weight:700; text-decoration:none; white-space:nowrap;">↗ YouTube</a>
                </div>
                <div style="width:100%; aspect-ratio:16/9; background:#000;">
                  <iframe src="https://www.youtube-nocookie.com/embed/EnwWxMZVBeg?rel=0" title="Intro to radians (Khan Academy)" loading="lazy" style="width:100%; height:100%; border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
                </div>
              </div>
              <div style="border:1px solid #CBD5E1; border-radius:9px; background:#0F172A; overflow:hidden;">
                <div style="padding:0.45rem 0.75rem; background:#0B2A4A; border-bottom:2px solid #E0A526; display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
                  <span style="font-size:0.8rem; font-weight:800; color:#FFE6A8;">🎬 What Exactly Is a Radian? (Organic Chemistry Tutor)</span>
                  <a href="https://youtu.be/g8VCHoSk5_o" target="_blank" rel="noopener noreferrer" style="font-size:0.72rem; color:#93C5FD; font-weight:700; text-decoration:none; white-space:nowrap;">↗ YouTube</a>
                </div>
                <div style="width:100%; aspect-ratio:16/9; background:#000;">
                  <iframe src="https://www.youtube-nocookie.com/embed/g8VCHoSk5_o?rel=0" title="Trigonometry - What Exactly Is a Radian? (The Organic Chemistry Tutor)" loading="lazy" style="width:100%; height:100%; border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
                </div>
              </div>
            </div>
          </div>

          <div class="eet-table-wrap">
            <table class="eet-table">
              <thead><tr><th>AC Parameter</th><th>Formula (Sine Wave)</th><th>Meaning &amp; Where You See It</th><th>Malaysia Mains (230 V)</th></tr></thead>
              <tbody>
                <tr><td><strong>V<sub>peak</sub> (V<sub>m</sub>)</strong></td><td><em>V<sub>m</sub> = &radic;2 &times; V<sub>rms</sub></em></td><td>Maximum height from 0 V to positive peak (important for insulation rating).</td><td><strong>325.3 V</strong></td></tr>
                <tr><td><strong>V<sub>peak-to-peak</sub> (V<sub>pp</sub>)</strong></td><td><em>V<sub>pp</sub> = 2 &times; V<sub>m</sub></em></td><td>Full vertical span from negative peak (&minus;V<sub>m</sub>) to positive peak (+V<sub>m</sub>) on an oscilloscope.</td><td><strong>650.5 V</strong></td></tr>
                <tr><td><strong>V<sub>rms</sub> (Effective)</strong></td><td><em>V<sub>rms</sub> = V<sub>m</sub> / &radic;2 &approx; 0.707 V<sub>m</sub></em></td><td>Equivalent DC voltage producing the exact same heating power in a resistor (read by AC multimeters).</td><td><strong>230.0 V</strong></td></tr>
                <tr><td><strong>V<sub>avg</sub> (Half-Cycle)</strong></td><td><em>V<sub>avg</sub> = 2V<sub>m</sub> / &pi; &approx; 0.637 V<sub>m</sub></em></td><td>Average value over one half-cycle (or full-wave rectified DC); full-cycle average of pure AC is 0 V.</td><td><strong>207.1 V</strong></td></tr>
              </tbody>
            </table>
          </div>

          <!-- Plotted DC vs AC Waveform SVG -->
          <div class="diagram-frame">
            <svg viewBox="0 0 640 240" width="640" height="240" role="img" aria-label="DC and AC Waveform Graph">
              <rect x="0" y="0" width="640" height="240" fill="#FFFFFF"/>
              <!-- Grid -->
              <g stroke="#E2E8F0" stroke-width="1">
                <line x1="70" y1="40" x2="590" y2="40"/><line x1="70" y1="80" x2="590" y2="80"/>
                <line x1="70" y1="160" x2="590" y2="160"/><line x1="70" y1="200" x2="590" y2="200"/>
                <line x1="174" y1="30" x2="174" y2="210"/><line x1="278" y1="30" x2="278" y2="210"/>
                <line x1="382" y1="30" x2="382" y2="210"/><line x1="486" y1="30" x2="486" y2="210"/>
              </g>
              <!-- Axes -->
              <line x1="70" y1="25" x2="70" y2="215" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="65" y1="120" x2="600" y2="120" stroke="#0B2A4A" stroke-width="2"/>
              <text x="20" y="34" font-size="12" font-weight="700" fill="#0B2A4A">v(t) [V]</text>
              <text x="565" y="138" font-size="12" font-weight="700" fill="#0B2A4A">t [ms]</text>
              <!-- Ticks -->
              <text x="36" y="44" font-size="11" fill="#5B6675">+325</text>
              <text x="50" y="124" font-size="11" fill="#5B6675">0</text>
              <text x="36" y="204" font-size="11" fill="#5B6675">&minus;325</text>
              <text x="168" y="136" font-size="11" fill="#5B6675">5</text>
              <text x="270" y="136" font-size="11" fill="#5B6675">10</text>
              <text x="374" y="136" font-size="11" fill="#5B6675">15</text>
              <text x="494" y="137" font-size="11" fill="#5B6675">20 (T)</text>
              <!-- Constant DC line -->
              <line x1="70" y1="80" x2="585" y2="80" stroke="#E0A526" stroke-width="3" stroke-dasharray="7,4"/>
              <text x="292" y="72" font-size="12" font-weight="700" fill="#B7791F">DC (Constant)</text>
              <!-- AC Sine Wave (1.25 cycles: 70 to 590, T = 416px) -->
              <path d="M 70 120 Q 122 40, 174 40 Q 226 40, 278 120 Q 330 200, 382 200 Q 434 200, 486 120 Q 538 40, 590 40" fill="none" stroke="#1F5FA8" stroke-width="3"/>
              <!-- Data points -->
              <circle cx="174" cy="40" r="4" fill="#C92A2A"/><text x="182" y="36" font-size="11" font-weight="700" fill="#C92A2A">+V_m (Peak)</text>
              <circle cx="382" cy="200" r="4" fill="#C92A2A"/><text x="390" y="212" font-size="11" font-weight="700" fill="#C92A2A">&minus;V_m</text>
              <circle cx="486" cy="120" r="4" fill="#0B2A4A"/>
            </svg>
            <div class="diagram-caption">Figure 1.1: Plotted 50 Hz AC sinusoidal waveform (T = 20 ms, V<sub>m</sub> = 325 V) compared with a constant DC voltage level.</div>
          </div>

          <!-- INTERACTIVE LAB 1: CUSTOM DC & AC WAVEFORM OSCILLOSCOPE -->
          <div class="sim-card">
            <div class="sim-header"><span>📈 Interactive DC &amp; AC Waveform Lab (Custom X &amp; Y Axes)</span><span>Sine • Square • Sawtooth • DC</span></div>
            <div class="sim-body">
              <p style="font-size:0.9rem; color:#4A5B70; margin-bottom:0.85rem;">Change the waveform shape, amplitude, frequency, phase, or custom X-axis (time) &amp; Y-axis (voltage) scale to observe the live oscilloscope response:</p>
              <div class="sim-controls">
                <div class="sim-field">
                  <label for="wf-type">Waveform Type</label>
                  <select id="wf-type">
                    <option value="sine">AC Sinusoidal (Gelombang Sinus)</option>
                    <option value="square">Square Wave (Segi Empat)</option>
                    <option value="sawtooth">Sawtooth Wave (Gigi Gergaji)</option>
                    <option value="dc">Direct Current (DC Constant)</option>
                  </select>
                </div>
                <div class="sim-field"><label for="wf-vm">Peak Voltage V<sub>m</sub> (V)</label><input type="number" id="wf-vm" value="325" step="5"></div>
                <div class="sim-field"><label for="wf-freq">Frequency f (Hz)</label><input type="number" id="wf-freq" value="50" min="1" step="5"></div>
                <div class="sim-field"><label for="wf-phase">Phase Shift &theta; (&deg;)</label><input type="number" id="wf-phase" value="0" step="15"></div>
                <div class="sim-field"><label for="wf-offset">DC Offset (V)</label><input type="number" id="wf-offset" value="0" step="10"></div>
                <div class="sim-field"><label for="wf-xmax">X-Axis Max Time (ms)</label><input type="number" id="wf-xmax" value="40" min="2" step="5"></div>
                <div class="sim-field"><label for="wf-ymax">Y-Axis Scale (&plusmn;V)</label><input type="number" id="wf-ymax" value="400" min="5" step="25"></div>
              </div>
              <div style="border-radius:8px; overflow:hidden; border:1px solid #334155; background:#0F172A;">
                <canvas id="lab-wf-canvas" width="760" height="290" style="width:100%; height:auto; display:block;"></canvas>
              </div>
              <div id="lab-wf-info" class="sim-output"></div>
            </div>
          </div>

          <h3 style="color:#0B2A4A; margin:1.25rem 0 0.5rem;">1.3.5 AC-to-DC Converter (Regulated DC Power Supply) <span class="auth-badge badge-official">Official Syllabus</span></h3>
          <p>A linear regulated DC power supply converts 230 V, 50 Hz AC mains into a smooth, constant low-voltage DC output (e.g., 5 V, 9 V, or 12 V) using <strong>four distinct circuit blocks</strong>:</p>

          <!-- FULL LABELLED SCHEMATIC CIRCUIT DIAGRAM (4 BLOCKS + EVERY COMPONENT NAMED) -->
          <div class="diagram-frame">
            <svg viewBox="0 0 740 260" width="740" height="260" role="img" aria-label="Complete Labelled AC-to-DC Regulated DC Power Supply Circuit Diagram">
              <!-- Dashed Stage Blocks -->
              <rect x="10" y="14" width="165" height="232" rx="8" fill="#EFF6FB" stroke="#1F5FA8" stroke-width="1.5" stroke-dasharray="5,3"/>
              <text x="92" y="32" text-anchor="middle" font-size="11" font-weight="800" fill="#1F5FA8">BLOCK 1: TRANSFORMER</text>

              <rect x="186" y="14" width="190" height="232" rx="8" fill="#FFF7ED" stroke="#EA580C" stroke-width="1.5" stroke-dasharray="5,3"/>
              <text x="281" y="32" text-anchor="middle" font-size="11" font-weight="800" fill="#C2410C">BLOCK 2: BRIDGE RECTIFIER</text>

              <rect x="387" y="14" width="128" height="232" rx="8" fill="#FEFCE8" stroke="#CA8A04" stroke-width="1.5" stroke-dasharray="5,3"/>
              <text x="451" y="32" text-anchor="middle" font-size="11" font-weight="800" fill="#A16207">BLOCK 3: FILTER</text>

              <rect x="526" y="14" width="204" height="232" rx="8" fill="#F0FDF4" stroke="#16A34A" stroke-width="1.5" stroke-dasharray="5,3"/>
              <text x="628" y="32" text-anchor="middle" font-size="11" font-weight="800" fill="#15803D">BLOCK 4: REGULATOR &amp; LOAD</text>

              <!-- BLOCK 1: AC Source + Step-Down Transformer T1 -->
              <circle cx="38" cy="130" r="18" fill="#FFFFFF" stroke="#0B2A4A" stroke-width="2"/>
              <path d="M28 130 Q33 120 38 130 T48 130" fill="none" stroke="#1F5FA8" stroke-width="2"/>
              <text x="38" y="204" text-anchor="middle" font-size="10" font-weight="700" fill="#0B2A4A">230 V AC</text>
              <text x="38" y="217" text-anchor="middle" font-size="9.5" fill="#5B6675">50 Hz</text>
              <!-- Primary coil -->
              <line x1="38" y1="112" x2="38" y2="85" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="38" y1="85" x2="88" y2="85" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="38" y1="148" x2="38" y2="188" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="38" y1="188" x2="88" y2="188" stroke="#0B2A4A" stroke-width="2"/>
              <path d="M88 85 C100 85 100 105 88 105 C100 105 100 125 88 125 C100 125 100 145 88 145 C100 145 100 165 88 165 C100 165 100 188 88 188" fill="none" stroke="#0B2A4A" stroke-width="2.2"/>
              <!-- Core lines -->
              <line x1="108" y1="82" x2="108" y2="190" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="114" y1="82" x2="114" y2="190" stroke="#0B2A4A" stroke-width="2"/>
              <!-- Secondary coil -->
              <path d="M134 95 C122 95 122 120 134 120 C122 120 122 145 134 145 C122 145 122 175 134 175" fill="none" stroke="#1F5FA8" stroke-width="2.2"/>
              <text x="111" y="210" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0B2A4A">T1 (Step-Down)</text>
              <text x="111" y="224" text-anchor="middle" font-size="9.5" fill="#1F5FA8">e.g. 230 V &rarr; 12 V</text>

              <!-- Wires T1 Secondary to Bridge AC corners: Top AC1 (280,74) & Bottom AC2 (280,190) -->
              <polyline points="134,95 196,95 196,54 280,54 280,74" fill="none" stroke="#1F5FA8" stroke-width="2"/>
              <polyline points="134,175 196,175 196,190 280,190" fill="none" stroke="#1F5FA8" stroke-width="2"/>
              <!-- AC2 wire crosses the 0 V wire with NO junction dot = not connected (IEC 60617 crossing) -->

              <!-- BLOCK 2: Bridge rectifier, 4 x IEC diode symbols (cathodes of D2/D3 meet at +DC, anodes of D1/D4 meet at 0 V) -->
              ${bridgeRectifier(280, 132, 65, 58)}
              <text x="290" y="68" font-size="9.5" font-weight="800" fill="#1F5FA8">AC1</text>
              <text x="290" y="186" font-size="9.5" font-weight="800" fill="#1F5FA8">AC2</text>
              <text x="352" y="124" font-size="12" font-weight="800" fill="#C92A2A">+</text>
              <text x="210" y="124" text-anchor="end" font-size="13" font-weight="800" fill="#0B2A4A">&minus;</text>
              <text x="280" y="136" text-anchor="middle" font-size="9" font-weight="700" fill="#0B2A4A">4&times; 1N4007</text>
              <text x="280" y="224" text-anchor="middle" font-size="10" font-weight="700" fill="#C2410C">Full-Wave Bridge</text>
              <text x="280" y="238" text-anchor="middle" font-size="9.5" fill="#5B6675">V_drop = 1.4 V (2 diodes)</text>

              <!-- Positive rail (+) from bridge right node; 0 V rail from bridge left node -->
              <polyline points="345,132 365,132 365,85 555,85" fill="none" stroke="#C92A2A" stroke-width="2.2"/>
              <text x="398" y="78" font-size="9.5" font-weight="700" fill="#C92A2A">+V_DC (unregulated)</text>

              <polyline points="215,132 204,132 204,198 705,198" fill="none" stroke="#0B2A4A" stroke-width="2.2"/>
              <text x="451" y="212" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2A4A">0 V common rail</text>

              <!-- BLOCK 3: Filter capacitor C1 (electrolytic, + plate to the + rail) -->
              ${polarCapV(451, 85, 198)}
              <circle cx="451" cy="85" r="3.5" fill="#C92A2A"/>
              <circle cx="451" cy="198" r="3.5" fill="#0B2A4A"/>
              <text x="421" y="146" text-anchor="end" font-size="10" font-weight="800" fill="#A16207">C1</text>
              <text x="451" y="229" text-anchor="middle" font-size="10" font-weight="700" fill="#A16207">C1 (Electrolytic)</text>

              <!-- BLOCK 4: Voltage Regulator IC U1 (LM78xx) + C2 + Load RL -->
              <rect x="555" y="64" width="68" height="44" rx="5" fill="#DCFCE7" stroke="#15803D" stroke-width="2.2"/>
              <text x="589" y="84" text-anchor="middle" font-size="10.5" font-weight="800" fill="#166534">U1</text>
              <text x="589" y="98" text-anchor="middle" font-size="9.5" font-weight="700" fill="#15803D">LM7812</text>
              <line x1="589" y1="108" x2="589" y2="198" stroke="#0B2A4A" stroke-width="2"/>
              <circle cx="589" cy="198" r="3.5" fill="#0B2A4A"/>
              <text x="595" y="124" font-size="9" fill="#5B6675">GND</text>
              <text x="560" y="80" font-size="8" font-weight="700" fill="#15803D">IN</text>
              <text x="618" y="80" text-anchor="end" font-size="8" font-weight="700" fill="#15803D">OUT</text>

              <!-- Regulated Output Rail -->
              <line x1="623" y1="85" x2="705" y2="85" stroke="#16A34A" stroke-width="2.4"/>
              <text x="666" y="77" text-anchor="middle" font-size="10" font-weight="800" fill="#15803D">+V_out DC</text>

              <!-- Output Capacitor C2 (non-polarised decoupling) -->
              ${capV(648, 85, 198)}
              <text x="664" y="146" font-size="9.5" font-weight="800" fill="#15803D">C2</text>
              <!-- Load Resistor RL -->
              <line x1="705" y1="85" x2="705" y2="112" stroke="#0B2A4A" stroke-width="2"/>
              <rect x="695" y="112" width="20" height="54" fill="#FFFFFF" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="705" y1="166" x2="705" y2="198" stroke="#0B2A4A" stroke-width="2"/>
              <text x="726" y="216" text-anchor="end" font-size="10" font-weight="700" fill="#0B2A4A">R_L (Load)</text>
              <circle cx="648" cy="85" r="3" fill="#16A34A"/><circle cx="648" cy="198" r="3" fill="#0B2A4A"/>
            </svg>
            <div class="diagram-caption">Figure 1.2: Complete labelled linear AC-to-DC Regulated Power Supply circuit showing all 4 blocks and components: T1, D1–D4 (1N4007), C1 (Filter), U1 (LM78xx Regulator), C2 (Decoupling), and R<sub>L</sub> (Load).</div>
          </div>

          <h4 style="color:#0B2A4A; margin:1rem 0 0.5rem;">Key AC-to-DC Converter Formulas <span class="auth-badge badge-supp">Supplementary</span></h4>
          <div class="formula-grid">
            <div class="formula-card">
              <div class="formula-label">1. Transformer Secondary Peak</div>
              <div class="formula-math"><var>V</var><sub>p(sec)</sub> = &radic;2 &times; <var>V</var><sub>s(rms)</sub></div>
              <div class="formula-units">Converts secondary RMS rating to peak AC amplitude.</div>
            </div>
            <div class="formula-card">
              <div class="formula-label">2. Bridge Rectifier Peak Output</div>
              <div class="formula-math"><var>V</var><sub>p(rect)</sub> = <var>V</var><sub>p(sec)</sub> &minus; 1.4 V</div>
              <div class="formula-units">2 silicon diodes conduct in series each half-cycle (2 &times; 0.7 V = 1.4 V). Ripple frequency <em>f<sub>r</sub> = 2f</em>.</div>
            </div>
            <div class="formula-card">
              <div class="formula-label">3. Filter Ripple &amp; Avg DC</div>
              <div class="formula-math"><var>V</var><sub>r(pp)</sub> &approx; <span class="frac"><span><var>I</var><sub>L</sub></span><span>2<var>fC</var><sub>1</sub></span></span></div>
              <div class="formula-units">Average DC before regulator: <em>V<sub>DC</sub> &approx; V<sub>p(rect)</sub> &minus; V<sub>r(pp)</sub>/2</em>.</div>
            </div>
            <div class="formula-card">
              <div class="formula-label">4. Regulator Headroom Rule</div>
              <div class="formula-math"><var>V</var><sub>min</sub> = <var>V</var><sub>p(rect)</sub> &minus; <var>V</var><sub>r(pp)</sub> &ge; <var>V</var><sub>reg</sub> + 2 V</div>
              <div class="formula-units">LM78xx needs at least ~2 V dropout headroom to hold steady output.</div>
            </div>
          </div>

          ${formatWorkedExample({
            id: "we-1-acdc",
            title: "AC-to-DC Regulated Power Supply Calculation (230 V AC → 12 V DC)",
            level: "Intermediate",
            problem: "A 230 V / 12 V (50 Hz) step-down transformer feeds a silicon full-wave bridge rectifier (D1–D4), a filter capacitor C<sub>1</sub> = 1000 &mu;F, and an LM7812 regulator supplying a load R<sub>L</sub> = 100 &Omega; (I<sub>L</sub> = 0.12 A). Calculate: (a) Secondary peak voltage V<sub>p(sec)</sub>, (b) Rectified peak V<sub>p(rect)</sub>, (c) Peak-to-peak ripple V<sub>r(pp)</sub>, (d) Average unregulated V<sub>DC</sub>, and (e) Verify if the LM7812 regulates properly.",
            given: "<em>V<sub>s(rms)</sub></em> = 12 V, <em>f</em> = 50 Hz, <em>C<sub>1</sub></em> = 1000 &mu;F = 1.0 &times; 10<sup>&minus;3</sup> F, <em>I<sub>L</sub></em> = 0.12 A, <em>V<sub>reg</sub></em> = 12 V",
            required: "(a) <em>V<sub>p(sec)</sub></em>, (b) <em>V<sub>p(rect)</sub></em>, (c) <em>V<sub>r(pp)</sub></em>, (d) <em>V<sub>DC</sub></em>, (e) Regulation check",
            formula: "<em>V<sub>p(sec)</sub> = &radic;2 V<sub>s</sub></em> | <em>V<sub>p(rect)</sub> = V<sub>p(sec)</sub> &minus; 1.4</em> | <em>V<sub>r(pp)</sub> = I<sub>L</sub>/(2fC<sub>1</sub>)</em>",
            steps: [
              calcStep('Step 1 (a) — Secondary Peak Voltage (V<sub>p(sec)</sub>)', 'Convert RMS voltage to peak voltage by multiplying by &radic;2.', [
                'V<sub>p(sec)</sub> = &radic;2 &times; V<sub>s(rms)</sub>',
                'V<sub>p(sec)</sub> = 1.4142 &times; 12 V',
                'V<sub>p(sec)</sub> = 16.97 V'
              ]),
              calcStep('Step 2 (b) — Rectified Peak Voltage (V<sub>p(rect)</sub>)', 'Subtract the forward drop of 2 series conducting silicon diodes (2 &times; 0.7 V = 1.4 V).', [
                'V<sub>p(rect)</sub> = V<sub>p(sec)</sub> &minus; 2V<sub>D</sub>',
                'V<sub>p(rect)</sub> = 16.97 V &minus; 2(0.7 V)',
                'V<sub>p(rect)</sub> = 16.97 V &minus; 1.4 V',
                'V<sub>p(rect)</sub> = 15.57 V'
              ]),
              calcStep('Step 3 (c) — Peak-to-Peak Ripple Voltage (V<sub>r(pp)</sub>)', 'Convert &mu;F &rarr; F first (micro &mu; = &times;10<sup>&minus;6</sup>), then combine 10<sup>n</sup> powers in the denominator.', [
                'C<sub>1</sub> = 1000 &mu;F = 1000 &times; 10<sup>&minus;6</sup> F = 1.0 &times; 10<sup>&minus;3</sup> F',
                'V<sub>r(pp)</sub> = I<sub>L</sub> / (2 &times; f &times; C<sub>1</sub>)',
                'V<sub>r(pp)</sub> = 0.12 A / (2 &times; 50 Hz &times; 1.0 &times; 10<sup>&minus;3</sup> F)',
                'V<sub>r(pp)</sub> = 0.12 A / [(1.0 &times; 10<sup>2</sup>) &times; (1.0 &times; 10<sup>&minus;3</sup>)]',
                'V<sub>r(pp)</sub> = 0.12 / (1.0 &times; 10<sup>2 &minus; 3</sup>) = 0.12 / 0.10',
                'V<sub>r(pp)</sub> = 1.20 V'
              ]),
              calcStep('Step 4 (d) — Average Unregulated DC Voltage (V<sub>DC</sub>)', 'Subtract half the ripple voltage from the rectified peak.', [
                'V<sub>DC</sub> = V<sub>p(rect)</sub> &minus; (V<sub>r(pp)</sub> / 2)',
                'V<sub>DC</sub> = 15.57 V &minus; (1.20 V / 2)',
                'V<sub>DC</sub> = 15.57 V &minus; 0.60 V',
                'V<sub>DC</sub> = 14.97 V'
              ]),
              calcStep('Step 5 (e) — LM7812 Regulation Headroom Check', 'LM7812 requires minimum input V<sub>min</sub> &ge; V<sub>reg</sub> + 2 V = 14.0 V.', [
                'V<sub>min</sub> = V<sub>p(rect)</sub> &minus; V<sub>r(pp)</sub>',
                'V<sub>min</sub> = 15.57 V &minus; 1.20 V',
                'V<sub>min</sub> = 14.37 V (&ge; 14.0 V &rArr; STABLE Regulation!)'
              ])
            ].join(''),
            answer: "V<sub>p(sec)</sub> = 16.97 V | V<sub>p(rect)</sub> = 15.57 V | V<sub>r(pp)</sub> = 1.20 V | V<sub>DC</sub> = 14.97 V | Output = 12.00 V DC (Stable)",
            interpretation: "If a smaller capacitor (e.g., 220 &mu;F) were used, ripple would jump to 5.45 V and V_min would drop below 14 V, causing ripple to leak into the 12 V regulated output!"
          })}

          <!-- INTERACTIVE LAB 4: LIVE INTERACTIVE AC-TO-DC CIRCUIT + 4-STAGE WAVEFORMS + FAULT DIAGNOSTICS -->
          <div class="sim-card">
            <div class="sim-header"><span>⚡ Interactive AC-to-DC Converter Lab (Live Circuit, Component Values &amp; 4 Stage Waveforms)</span><span>Topic 1.3.5 Design Bench</span></div>
            <div class="sim-body">
              <p style="font-size:0.9rem; color:#4A5B70; margin-bottom:0.85rem;">Adjust <strong>every component value in the live circuit below</strong> (<strong>T1, D1–D4, C1, U1, R<sub>L</sub></strong>) to observe all 4 stage waveforms simultaneously with automatic engineering safety diagnostics:</p>

              <!-- Real-World Load Mode Switcher Tabs (Resistor / Smartphone Charger / Light Bulb + Variable Resistor) -->
              <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.5rem; background:#EFF6FF; border:1.5px solid #93C5FD; border-bottom:none; padding:0.55rem 0.85rem; border-radius:9px 9px 0 0;">
                <span style="font-size:0.82rem; font-weight:800; color:#0B2A4A;">⚡ Select Real-World Load (Stage 4):</span>
                <div style="display:flex; flex-wrap:wrap; gap:0.4rem;" role="group" aria-label="Power Supply Load Mode">
                  <button type="button" class="sim-btn rect-load-tab active" data-load-mode="resistor" style="background:#0B2A4A; color:#FFE6A8; font-weight:800; padding:5px 12px; font-size:0.82rem;">🔌 Resistor Load (R<sub>L</sub>)</button>
                  <button type="button" class="sim-btn rect-load-tab" data-load-mode="phone" style="background:#FFFFFF; color:#0B2A4A; border:1.5px solid #93C5FD; font-weight:800; padding:5px 12px; font-size:0.82rem;">📱 iPhone Charging (0–100%)</button>
                  <button type="button" class="sim-btn rect-load-tab" data-load-mode="bulb" style="background:#FFFFFF; color:#0B2A4A; border:1.5px solid #93C5FD; font-weight:800; padding:5px 12px; font-size:0.82rem;">💡 Light Bulb + Variable Resistor</button>
                </div>
              </div>

              <!-- Playback & Live Instantaneous Stage Controls -->
              <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.55rem; background:#0B2A4A; color:#FFFFFF; padding:0.6rem 0.9rem;">
                <div style="display:flex; flex-wrap:wrap; align-items:center; gap:0.45rem;">
                  <button type="button" id="rect-btn-play" class="sim-btn" style="background:#16A34A; color:#FFFFFF; font-weight:800; padding:6px 14px; font-size:0.86rem;">⏸ Pause</button>
                  <button type="button" id="rect-btn-reset" class="sim-btn" style="background:#475569; color:#FFFFFF; font-weight:700; padding:6px 12px; font-size:0.84rem;">↺ Reset (t = 0)</button>
                  <label for="rect-speed" style="font-size:0.8rem; font-weight:700; color:#CBD5E1; margin-left:0.35rem;">Speed:</label>
                  <select id="rect-speed" style="padding:4px 8px; border-radius:6px; border:1px solid #64748B; background:#1E293B; color:#FFE6A8; font-weight:700; font-size:0.8rem;">
                    <option value="0.25">0.25&times; (Slow-Mo)</option>
                    <option value="0.5" selected>0.5&times; (Study)</option>
                    <option value="1">1.0&times; (Normal)</option>
                  </select>
                </div>
                <div id="rect-live-phase" style="font-size:0.82rem; font-weight:800; color:#FFE6A8;">⚡ Live Flow: +Half Cycle (t = 0.0 ms)</div>
              </div>

              <!-- Live Dynamic Circuit Diagram inside the Lab (100% Closed-Loop Orthogonal Wiring + Animated Current Flow) -->
              <div class="diagram-frame" style="margin:0 0 0.65rem 0; padding:0.75rem; border-radius:0 0 9px 9px; border-top:none;">
                <svg id="live-rect-svg" viewBox="0 0 740 205" width="740" height="205" role="img" aria-label="Interactive Live AC-to-DC Converter Circuit">
                  <!-- Stage Containers -->
                  <rect id="live-blk-1" x="8" y="8" width="168" height="188" rx="8" fill="#EFF6FB" stroke="#1F5FA8" stroke-width="2" stroke-dasharray="5,3"/>
                  <text x="92" y="25" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1F5FA8">1. TRANSFORMER (T1)</text>

                  <rect id="live-blk-2" x="184" y="8" width="176" height="188" rx="8" fill="#FFF7ED" stroke="#EA580C" stroke-width="2" stroke-dasharray="5,3"/>
                  <text x="272" y="25" text-anchor="middle" font-size="10.5" font-weight="800" fill="#C2410C">2. BRIDGE (D1–D4)</text>

                  <rect id="live-blk-3" x="368" y="8" width="146" height="188" rx="8" fill="#FEFCE8" stroke="#CA8A04" stroke-width="2" stroke-dasharray="5,3"/>
                  <text x="441" y="25" text-anchor="middle" font-size="10.5" font-weight="800" fill="#A16207">3. FILTER (C1)</text>

                  <rect id="live-blk-4" x="524" y="8" width="208" height="188" rx="8" fill="#F0FDF4" stroke="#16A34A" stroke-width="2" stroke-dasharray="5,3"/>
                  <text x="628" y="25" text-anchor="middle" font-size="10.5" font-weight="800" fill="#15803D">4. REGULATOR (U1) &amp; LOAD</text>

                  <!-- BLOCK 1: AC Source Connected Cleanly to Primary & Secondary of T1 -->
                  <circle cx="34" cy="96" r="14" fill="#FFF" stroke="#0B2A4A" stroke-width="1.8"/>
                  <path d="M26 96 Q30 88 34 96 T42 96" fill="none" stroke="#1F5FA8" stroke-width="1.8"/>
                  <polyline points="34,82 34,64 76,64" fill="none" stroke="#0B2A4A" stroke-width="2"/>
                  <polyline points="34,110 34,132 76,132" fill="none" stroke="#0B2A4A" stroke-width="2"/>
                  <text x="34" y="148" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2A4A">230 V AC</text>
                  <text id="lbl-live-freq" x="34" y="160" text-anchor="middle" font-size="9.5" fill="#1F5FA8">50 Hz</text>
                  <path d="M76 64 C86 64 86 81 76 81 C86 81 86 98 76 98 C86 98 86 115 76 115 C86 115 86 132 76 132" fill="none" stroke="#0B2A4A" stroke-width="2"/>
                  <line x1="92" y1="62" x2="92" y2="134" stroke="#0B2A4A" stroke-width="1.8"/>
                  <line x1="97" y1="62" x2="97" y2="134" stroke="#0B2A4A" stroke-width="1.8"/>
                  <path d="M113 70 C103 70 103 89 113 89 C103 89 103 108 113 108 C103 108 103 126 113 126" fill="none" stroke="#1F5FA8" stroke-width="2"/>
                  <text id="lbl-live-vs" x="112" y="172" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0B2A4A">T1: 12 V RMS</text>
                  <text id="lbl-live-vpsec" x="112" y="186" text-anchor="middle" font-size="9.5" fill="#1F5FA8">Vp = 17.0 V</text>

                  <!-- Orthogonal AC Wires: T1 Secondary -> Bridge Top (AC1) & Bottom (AC2) -->
                  <polyline points="113,70 198,70 198,54 272,54" fill="none" stroke="#1F5FA8" stroke-width="2"/>
                  <polyline points="113,126 198,126 198,136 272,136" fill="none" stroke="#1F5FA8" stroke-width="2"/>

                  <!-- BLOCK 2: Bridge rectifier, 4 x IEC diode symbols (Top=AC1, Bottom=AC2, Left=0 V, Right=+DC) -->
                  ${bridgeRectifier(272, 95, 50, 41, { size: 6, labels: false })}
                  <text x="272" y="99" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0B2A4A">D1–D4</text>
                  <text x="331" y="90" font-size="11" font-weight="800" fill="#C92A2A">+</text>
                  <text x="210" y="90" font-size="12" font-weight="800" fill="#0B2A4A">&minus;</text>
                  <text id="lbl-live-diode" x="272" y="172" text-anchor="middle" font-size="10" font-weight="800" fill="#C2410C">1N4007 (Si 0.7V)</text>
                  <text id="lbl-live-vprect" x="272" y="186" text-anchor="middle" font-size="9.5" fill="#5B6675">Vp(rect) = 15.6 V</text>

                  <!-- Positive Rail (+): Bridge Right -> Filter C1 Top -> Regulator U1 IN Pin -->
                  <polyline points="322,95 350,95 350,86 546,86" fill="none" stroke="#C92A2A" stroke-width="2.2"/>

                  <!-- Continuous 0 V Common GND Rail: Bridge Left (-) -> C1 Bottom -> U1 GND -> RL Bottom -->
                  <polyline points="222,95 208,95 208,150 670,150" fill="none" stroke="#0B2A4A" stroke-width="2.2"/>

                  <!-- BLOCK 3: Filter Capacitor C1 Connected Strictly Between + Rail (y=86) and GND (y=150) -->
                  ${polarCapV(441, 86, 150, { halfWidth: 16 })}
                  <circle cx="441" cy="86" r="3.5" fill="#C92A2A"/>
                  <circle cx="441" cy="150" r="3.5" fill="#0B2A4A"/>
                  <text id="lbl-live-cap-state" x="441" y="72" text-anchor="middle" font-size="8.5" font-weight="800" fill="#B45309">Charging</text>
                  <text id="lbl-live-c1" x="441" y="172" text-anchor="middle" font-size="10.5" font-weight="800" fill="#A16207">C1: 1000 &mu;F / 25V</text>
                  <text id="lbl-live-vrpp" x="441" y="186" text-anchor="middle" font-size="9.5" fill="#5B6675">Vr(pp) = 1.20 V</text>

                  <!-- BLOCK 4: Regulator U1 (IN=546,86 | GND=579,106->150 | OUT=612,86->670,86) & Load RL -->
                  <rect x="546" y="66" width="66" height="40" rx="5" fill="#DCFCE7" stroke="#15803D" stroke-width="2.2"/>
                  <text id="lbl-live-u1" x="579" y="90" text-anchor="middle" font-size="10.5" font-weight="800" fill="#166534">LM7812</text>
                  <!-- U1 GND wire down to 0 V rail -->
                  <line x1="579" y1="106" x2="579" y2="150" stroke="#0B2A4A" stroke-width="2"/>
                  <circle cx="579" cy="150" r="3.5" fill="#0B2A4A"/>
                  <text x="585" y="132" font-size="9" font-weight="700" fill="#5B6675">GND</text>
                  <!-- U1 OUT wire cleanly into top of Load -->
                  <polyline points="612,86 670,86 670,96" fill="none" stroke="#16A34A" stroke-width="2.2"/>

                  <!-- LOAD MODE 1: Standard Resistor RL -->
                  <g id="live-load-resistor">
                    <rect x="660" y="96" width="20" height="40" fill="#FFF" stroke="#0B2A4A" stroke-width="2"/>
                    <line x1="670" y1="136" x2="670" y2="150" stroke="#0B2A4A" stroke-width="2"/>
                    <text id="lbl-live-rl" x="686" y="120" text-anchor="start" font-size="9" font-weight="800" fill="#0B2A4A">RL</text>
                  </g>

                  <!-- LOAD MODE 2: iPhone Charging with USB-C Cable (0% to 100% Battery Animation) -->
                  <g id="live-load-phone" style="display:none;">
                    <!-- USB Output Port Module inside Stage 4 (receives +5V top at 670,96 & GND bottom at 670,150) -->
                    <line x1="670" y1="136" x2="670" y2="150" stroke="#0B2A4A" stroke-width="2"/>
                    <rect x="652" y="96" width="38" height="40" rx="5" fill="#1E293B" stroke="#0F172A" stroke-width="2"/>
                    <rect x="657" y="102" width="28" height="10" rx="2" fill="#334155"/>
                    <rect x="661" y="105" width="20" height="4" rx="1" fill="#38BDF8"/>
                    <text x="671" y="124" text-anchor="middle" font-size="7.2" font-weight="800" fill="#E2E8F0">USB OUT</text>
                    <text x="671" y="133" text-anchor="middle" font-size="6.8" font-weight="700" fill="#86EFAC">5V DC</text>

                    <!-- USB Plug & Strain Relief emerging right from USB Port -->
                    <rect x="690" y="108" width="14" height="18" rx="2.5" fill="#F8FAFC" stroke="#64748B" stroke-width="1.6"/>
                    <rect x="704" y="113" width="9" height="8" rx="1.5" fill="#E2E8F0" stroke="#64748B" stroke-width="1.2"/>

                    <!-- White Apple USB-C Charging Cable curving smoothly into bottom of iPhone -->
                    <path d="M 713 117 C 742 117, 740 190, 774 190 C 795 190, 795 186, 795 178" fill="none" stroke="#94A3B8" stroke-width="6.8" stroke-linecap="round"/>
                    <path d="M 713 117 C 742 117, 740 190, 774 190 C 795 190, 795 186, 795 178" fill="none" stroke="#FFFFFF" stroke-width="4.2" stroke-linecap="round"/>
                    <text x="748" y="201" text-anchor="middle" font-size="7.6" font-weight="700" fill="#475569">USB-C Charging Cable</text>

                    <!-- USB-C Plug inserted into iPhone bottom port -->
                    <rect x="791" y="172" width="8" height="7" rx="1.5" fill="#E2E8F0" stroke="#64748B" stroke-width="1.2"/>
                    <rect x="788" y="160" width="14" height="13" rx="2.5" fill="#F8FAFC" stroke="#64748B" stroke-width="1.5"/>

                    <!-- iPhone Pro Body (Titanium Frame + Side Buttons + OLED Screen + Dynamic Island) -->
                    <rect x="752" y="42" width="3" height="14" rx="1.2" fill="#64748B"/>
                    <rect x="752" y="60" width="3" height="14" rx="1.2" fill="#64748B"/>
                    <rect x="835" y="48" width="3" height="20" rx="1.2" fill="#64748B"/>
                    <rect x="755" y="12" width="80" height="148" rx="15" fill="#1E293B" stroke="#94A3B8" stroke-width="2.5"/>
                    <!-- OLED Screen -->
                    <rect x="760" y="17" width="70" height="138" rx="11" fill="#090D16"/>
                    <!-- Dynamic Island + Front Camera -->
                    <rect x="780" y="22" width="30" height="7.5" rx="3.8" fill="#000000" stroke="#1E293B" stroke-width="0.8"/>
                    <circle cx="804" cy="25.8" r="1.8" fill="#1D4ED8"/>

                    <!-- iOS Lock Screen Time & Header -->
                    <text x="795" y="45" text-anchor="middle" font-size="14" font-weight="800" fill="#F8FAFC" letter-spacing="0.5">09:41</text>
                    <text x="795" y="55" text-anchor="middle" font-size="6.8" font-weight="700" fill="#94A3B8">iPhone • DJJ20263</text>

                    <!-- Horizontal iOS Battery Icon inside Screen -->
                    <rect x="771" y="66" width="46" height="22" rx="4.5" fill="#0F172A" stroke="#CBD5E1" stroke-width="1.6"/>
                    <rect x="818" y="72" width="3.5" height="10" rx="1.5" fill="#CBD5E1"/>
                    <!-- Animated Horizontal Battery Fill (width updated 0..42 live by JS) -->
                    <rect id="phone-batt-fill" x="773" y="68" width="28" height="18" rx="2.8" fill="#22C55E"/>
                    <!-- Charging Bolt inside Battery -->
                    <polygon id="phone-batt-bolt" points="796,69 790,78 795,78 793,85 800,76 795,76" fill="#FFFFFF" stroke="#0F172A" stroke-width="0.6"/>

                    <!-- Live Charging % & Status on iPhone Screen -->
                    <text id="phone-batt-pct" x="795" y="109" text-anchor="middle" font-size="14.5" font-weight="900" fill="#4ADE80">45%</text>
                    <text id="phone-batt-status" x="795" y="124" text-anchor="middle" font-size="8.2" font-weight="800" fill="#86EFAC">⚡ 5V USB-C</text>
                    <text id="phone-batt-sub" x="795" y="136" text-anchor="middle" font-size="7.6" font-weight="700" fill="#CBD5E1">Charging...</text>
                    <!-- iOS Home Indicator Bar -->
                    <rect x="782" y="148" width="26" height="2.6" rx="1.3" fill="#64748B"/>
                  </g>

                  <!-- LOAD MODE 3: Variable Resistor (Rheostat) + Glowing Light Bulb -->
                  <g id="live-load-bulb" style="display:none;">
                    <!-- Variable Resistor Box in Series on Top Branch (622..652, y=86) -->
                    <rect x="620" y="79" width="28" height="14" rx="2" fill="#FEF3C7" stroke="#B45309" stroke-width="1.8"/>
                    <line x1="624" y1="95" x2="644" y2="75" stroke="#B45309" stroke-width="1.8"/>
                    <polygon points="645,74 639,75 643,80" fill="#B45309"/>
                    <text id="bulb-rvar-lbl" x="634" y="71" text-anchor="middle" font-size="7.8" font-weight="800" fill="#92400E">Rvar</text>
                    <!-- Glowing Halo & Rays behind Bulb -->
                    <circle id="bulb-glow" cx="670" cy="114" r="22" fill="#FACC15" opacity="0.5"/>
                    <g id="bulb-rays" stroke="#EAB308" stroke-width="2" stroke-linecap="round" opacity="0.7">
                      <line x1="670" y1="88" x2="670" y2="93"/>
                      <line x1="690" y1="100" x2="695" y2="97"/>
                      <line x1="692" y1="115" x2="698" y2="115"/>
                      <line x1="650" y1="100" x2="645" y2="97"/>
                      <line x1="648" y1="115" x2="642" y2="115"/>
                    </g>
                    <!-- Glass Bulb Envelope -->
                    <circle id="bulb-glass" cx="670" cy="114" r="14" fill="#FEF08A" stroke="#0B2A4A" stroke-width="2"/>
                    <!-- Filament -->
                    <path d="M665,121 L667,111 L670,115 L673,111 L675,121" fill="none" stroke="#B45309" stroke-width="1.6"/>
                    <!-- Screw Base & Return Lead -->
                    <rect x="664" y="128" width="12" height="8" rx="1.5" fill="#94A3B8" stroke="#0B2A4A" stroke-width="1.5"/>
                    <line x1="670" y1="136" x2="670" y2="150" stroke="#0B2A4A" stroke-width="2"/>
                    <text id="bulb-bright-lbl" x="692" y="132" text-anchor="start" font-size="8.2" font-weight="800" fill="#92400E">Bright</text>
                  </g>

                  <circle cx="670" cy="150" r="3.5" fill="#0B2A4A"/>
                  <text id="lbl-live-vout" x="628" y="172" text-anchor="middle" font-size="10.5" font-weight="800" fill="#15803D">Vout = 12.00 V DC</text>
                  <text id="lbl-live-il" x="628" y="186" text-anchor="middle" font-size="9.5" fill="#5B6675">IL = 120 mA</text>

                  <!-- Animated Electricity Flow Overlay (updated at 60fps by labs-canvas.js) -->
                  <g id="rect-anim-layer"></g>
                </svg>
              </div>

              <!-- Extra Contextual Control Bar for Smartphone Mode & Light Bulb Variable Resistor Dimmer -->
              <div id="rect-phone-bar" style="display:none; background:#F0FDF4; border:1.5px solid #86EFAC; border-radius:8px; padding:0.65rem 0.9rem; margin-bottom:0.8rem; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:0.6rem;">
                <div style="font-size:0.86rem; color:#14532D;">
                  <strong>📱 iPhone USB-C Charger (5 V DC):</strong> Battery Level: <strong id="phone-bar-pct" style="font-size:1rem; color:#15803D;">0%</strong> &nbsp;|&nbsp;
                  <span id="phone-bar-state">Charging smoothly via regulated 5.00 V DC</span>
                </div>
                <div style="display:flex; gap:0.4rem; align-items:center;">
                  <button type="button" id="btn-phone-drain" class="sim-btn" style="background:#0B2A4A; color:#FFE6A8; font-size:0.78rem; padding:4px 10px; font-weight:700;">↺ Drain Battery to 0%</button>
                </div>
              </div>

              <div id="rect-bulb-bar" style="display:none; background:#FFFBEB; border:1.5px solid #FDE047; border-radius:8px; padding:0.7rem 0.95rem; margin-bottom:0.8rem;">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.4rem;">
                  <label for="rect-rvar" style="font-size:0.86rem; font-weight:800; color:#92400E;">🎛️ Variable Resistor Dimmer (R<sub>var</sub> in Series with 24 &Omega; Bulb): <span id="rect-rvar-val" style="color:#B45309; font-size:0.95rem;">20 &Omega;</span></label>
                  <span id="rect-bulb-readout" style="font-size:0.84rem; font-weight:800; color:#0B2A4A;">Brightness: 65% | V<sub>bulb</sub> = 6.55 V | P<sub>bulb</sub> = 1.79 W</span>
                </div>
                <div style="display:flex; align-items:center; gap:0.65rem;">
                  <span style="font-size:0.76rem; font-weight:800; color:#15803D; white-space:nowrap;">☀️ 0 &Omega; (MAX BRIGHT)</span>
                  <input type="range" id="rect-rvar" min="0" max="500" step="5" value="20" style="flex:1; cursor:pointer;">
                  <span style="font-size:0.76rem; font-weight:800; color:#64748B; white-space:nowrap;">🌑 500 &Omega; (OFF / DIM)</span>
                </div>
              </div>

              <!-- Live Instantaneous 4-Stage Voltage & State Strip -->
              <div id="rect-live-strip" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(155px, 1fr)); gap:0.5rem; margin-bottom:0.95rem;">
                <div style="background:#EFF6FF; border:1px solid #93C5FD; border-left:4px solid #1F5FA8; border-radius:7px; padding:0.45rem 0.65rem;">
                  <div style="font-size:0.72rem; font-weight:800; color:#1E40AF;">1. TRANSFORMER v<sub>s</sub>(t)</div>
                  <div id="rect-inst-1" style="font-size:0.98rem; font-weight:900; color:#0B2A4A;">0.00 V AC</div>
                </div>
                <div style="background:#FFF7ED; border:1px solid #FDBA74; border-left:4px solid #EA580C; border-radius:7px; padding:0.45rem 0.65rem;">
                  <div style="font-size:0.72rem; font-weight:800; color:#9A3412;">2. BRIDGE v<sub>rect</sub>(t)</div>
                  <div id="rect-inst-2" style="font-size:0.98rem; font-weight:900; color:#0B2A4A;">0.00 V (Pulse)</div>
                </div>
                <div style="background:#FEFCE8; border:1px solid #FDE047; border-left:4px solid #CA8A04; border-radius:7px; padding:0.45rem 0.65rem;">
                  <div style="font-size:0.72rem; font-weight:800; color:#854D0E;">3. FILTER C<sub>1</sub> v<sub>C</sub>(t)</div>
                  <div id="rect-inst-3" style="font-size:0.98rem; font-weight:900; color:#0B2A4A;">15.00 V (Ripple)</div>
                </div>
                <div style="background:#F0FDF4; border:1px solid #86EFAC; border-left:4px solid #16A34A; border-radius:7px; padding:0.45rem 0.65rem;">
                  <div style="font-size:0.72rem; font-weight:800; color:#166534;">4. REGULATED V<sub>out</sub>(t)</div>
                  <div id="rect-inst-4" style="font-size:0.98rem; font-weight:900; color:#0B2A4A;">12.00 V DC</div>
                </div>
              </div>

              <!-- Editable Controls for EVERY Component -->
              <div class="sim-controls">
                <div class="sim-field"><label for="rect-vs">1. Transformer T1: V<sub>s</sub> (V RMS)</label><input type="number" id="rect-vs" value="12" step="1"></div>
                <div class="sim-field"><label for="rect-freq">1. Mains Frequency f (Hz)</label><input type="number" id="rect-freq" value="50" step="10"></div>
                <div class="sim-field">
                  <label for="rect-diode">2. Bridge Diodes (D1–D4)</label>
                  <select id="rect-diode">
                    <option value="0.7" selected>1N4007 Silicon (0.7 V/diode)</option>
                    <option value="0.3">1N5819 Schottky (0.3 V/diode)</option>
                    <option value="0">Ideal Diode (0 V drop)</option>
                  </select>
                </div>
                <div class="sim-field"><label for="rect-cap">3. Filter Cap C<sub>1</sub> (&mu;F)</label><input type="number" id="rect-cap" value="1000" step="100"></div>
                <div class="sim-field">
                  <label for="rect-capv">3. C<sub>1</sub> Voltage Rating</label>
                  <select id="rect-capv">
                    <option value="16">16 V Rated</option>
                    <option value="25" selected>25 V Rated</option>
                    <option value="35">35 V Rated</option>
                    <option value="50">50 V Rated</option>
                  </select>
                </div>
                <div class="sim-field">
                  <label for="rect-reg">4. Regulator IC (U1)</label>
                  <select id="rect-reg">
                    <option value="5">LM7805 (5 V DC, max 1 A)</option>
                    <option value="9">LM7809 (9 V DC, max 1 A)</option>
                    <option value="12" selected>LM7812 (12 V DC, max 1 A)</option>
                  </select>
                </div>
                <div class="sim-field"><label for="rect-load">4. Load Resistor R<sub>L</sub> (&Omega;)</label><input type="number" id="rect-load" value="100" step="10"></div>
              </div>

              <!-- Live Engineering Validation & "Why Doesn't This Work?" Diagnostics Box -->
              <div id="lab-rect-diag" style="margin-bottom:0.9rem;"></div>

              <div style="border-radius:8px; overflow:hidden; border:1px solid #334155; background:#0F172A;">
                <canvas id="lab-rect-canvas" width="760" height="360" style="width:100%; height:auto; display:block;"></canvas>
              </div>
              <div id="lab-rect-info" class="sim-output"></div>
            </div>
          </div>
        </div>
      </section>

      <!-- SECTION 1.4 -->
      <section id="sec-1-4" class="topic-section">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">1.4 Fundamental Electrical Quantities, Ohm's Law &amp; Resistor Circuits <span class="auth-badge badge-official">Official Syllabus</span></h2>
          </div>
          <label class="section-done-control"><input type="checkbox" class="section-chk" data-topic="1" data-section="sec-1-4"><span>Mark as done</span></label>
        </div>
        <div class="section-body">
          <div class="eet-table-wrap">
            <table class="eet-table">
              <thead><tr><th>Quantity</th><th>Symbol</th><th>SI Unit</th><th>Definition</th></tr></thead>
              <tbody>
                <tr><td>Voltage (Potential Difference)</td><td><em>V</em></td><td>Volt (V)</td><td>Energy transferred per unit charge between two points (<em>V = W / Q</em>).</td></tr>
                <tr><td>Electromotive Force (EMF)</td><td><em>E</em></td><td>Volt (V)</td><td>Open-circuit energy supplied per coulomb by a source (battery/generator).</td></tr>
                <tr><td>Electric Current</td><td><em>I</em></td><td>Ampere (A)</td><td>Rate of flow of electric charge (<em>I = Q / t</em>; 1 A = 1 C/s).</td></tr>
                <tr><td>Resistance</td><td><em>R</em></td><td>Ohm (&Omega;)</td><td>Opposition to current flow in a material or component.</td></tr>
                <tr><td>Electrical Power</td><td><em>P</em></td><td>Watt (W)</td><td>Rate of electrical energy conversion (1 W = 1 J/s).</td></tr>
                <tr><td>Electrical Energy</td><td><em>E</em> or <em>W</em></td><td>J (W&middot;s), kWh, cal</td><td>Total work done over time: 1 kWh = 3.6 &times; 10<sup>6</sup> J; 1 cal = 4.184 J.</td></tr>
              </tbody>
            </table>
          </div>

          <div class="formula-grid">
            <div class="formula-card">
              <div class="formula-label">Ohm's Law</div>
              <div class="formula-math"><var>V</var> = <var>I</var> &times; <var>R</var></div>
              <div class="formula-units"><em>I = V / R</em> &nbsp;|&nbsp; <em>R = V / I</em> (at constant temperature).</div>
            </div>
            <div class="formula-card">
              <div class="formula-label">Electrical Power &amp; Energy</div>
              <div class="formula-math"><var>P</var> = <var>VI</var> = <var>I</var><sup>2</sup><var>R</var> = <span class="frac"><span><var>V</var><sup>2</sup></span><span><var>R</var></span></span></div>
              <div class="formula-units">Energy: <em>W = P &times; t</em> (Joules when <em>P</em> in W, <em>t</em> in s).</div>
            </div>
            <div class="formula-card">
              <div class="formula-label">Series &amp; Parallel Resistors</div>
              <div class="formula-math"><var>R</var><sub>S</sub> = <var>R</var><sub>1</sub> + <var>R</var><sub>2</sub> &nbsp;|&nbsp; <span class="frac"><span>1</span><span><var>R</var><sub>P</sub></span></span> = <span class="frac"><span>1</span><span><var>R</var><sub>1</sub></span></span> + <span class="frac"><span>1</span><span><var>R</var><sub>2</sub></span></span></div>
              <div class="formula-units">Series: same <em>I</em>, voltages add. Parallel: same <em>V</em>, currents add.</div>
            </div>
          </div>

          <!-- Ohm's Law V-I Linear Graph & V-I-R Triangle (Aligned to eBook 1.4.2) -->
          <div class="diagram-frame">
            <svg viewBox="0 0 600 185" width="600" height="185" role="img" aria-label="Ohms Law V-I Linear Graph and V-I-R Formula Triangle">
              <!-- Left: V-I Graph -->
              <text x="155" y="18" text-anchor="middle" font-size="12" font-weight="800" fill="#0B2A4A">Ohm's Law Graph: V vs I (Constant R)</text>
              <line x1="65" y1="150" x2="265" y2="150" stroke="#0B2A4A" stroke-width="2.2"/>
              <line x1="65" y1="150" x2="65" y2="30" stroke="#0B2A4A" stroke-width="2.2"/>
              <polygon points="265,146 274,150 265,154" fill="#0B2A4A"/>
              <polygon points="61,34 65,25 69,34" fill="#0B2A4A"/>
              <line x1="65" y1="150" x2="235" y2="48" stroke="#1E69AA" stroke-width="3"/>
              <text x="160" y="118" font-size="11.5" font-weight="700" fill="#1E69AA">Slope = R (constant)</text>
              <text x="48" y="38" text-anchor="end" font-size="11.5" font-weight="700" fill="#0B2A4A">V (V)</text>
              <text x="265" y="168" text-anchor="end" font-size="11.5" font-weight="700" fill="#0B2A4A">I (A)</text>
              <text x="60" y="164" text-anchor="end" font-size="10.5" fill="#4A5B70">0</text>
              <!-- Right: V-I-R Triangle -->
              <text x="455" y="18" text-anchor="middle" font-size="12" font-weight="800" fill="#0B2A4A">Ohm's Law Memory Triangle</text>
              <polygon points="455,34 375,154 535,154" fill="#EFF6FB" stroke="#0B2A4A" stroke-width="2.5"/>
              <line x1="415" y1="94" x2="495" y2="94" stroke="#0B2A4A" stroke-width="2.2"/>
              <line x1="455" y1="94" x2="455" y2="154" stroke="#0B2A4A" stroke-width="2.2"/>
              <text x="455" y="80" text-anchor="middle" font-size="22" font-weight="800" fill="#C92A2A">V</text>
              <text x="424" y="136" text-anchor="middle" font-size="22" font-weight="800" fill="#1E69AA">I</text>
              <text x="486" y="136" text-anchor="middle" font-size="22" font-weight="800" fill="#166534">R</text>
              <text x="455" y="174" text-anchor="middle" font-size="10.5" font-weight="700" fill="#4A5B70">Cover one letter: V = I &times; R | I = V / R | R = V / I</text>
            </svg>
            <div class="diagram-caption">Figure 1.4: Linear V–I characteristic for an ohmic resistor (constant R &amp; temperature) and the V–I–R memory triangle.</div>
          </div>

          ${formatWorkedExample({
            id: "we-1-1",
            title: "Ohm's Law & Power Dissipation",
            level: "Basic",
            problem: "A 12 V automotive dashboard lamp draws a steady current of 0.50 A. Calculate (a) the lamp's operating resistance and (b) its power rating.",
            given: "<em>V</em> = 12 V<br><em>I</em> = 0.50 A",
            required: "(a) Resistance <em>R</em> (&Omega;)<br>(b) Power <em>P</em> (W)",
            formula: "<em>R = V / I</em><br><em>P = V &times; I</em>",
            steps: [
              calcStep('Step 1 (a) — Operating Resistance (R)', 'Start from Ohm\'s Law (V = IR) and rearrange to make R the subject.', [
                'V = I &times; R',
                'R = V / I',
                'R = 12 V / 0.50 A',
                'R = 24 &Omega;'
              ]),
              calcStep('Step 2 (b) — Electrical Power Rating (P)', 'Multiply supply voltage (V) by operating current (I).', [
                'P = V &times; I',
                'P = 12 V &times; 0.50 A',
                'P = 6.0 W'
              ])
            ].join(''),
            answer: "R = 24 &Omega;, P = 6.0 W",
            interpretation: "A 6 W lamp is safe to wire through standard thin automotive control cables and a 1 A or 2 A fuse."
          })}

          <h3 id="sec-1-4-resistor-circuits" style="color:#0B2A4A; margin:1.35rem 0 0.55rem;">1.4.4 Resistor (R) Circuit Configurations: Series, Parallel, Series–Parallel &amp; Parallel–Series <span class="auth-badge badge-official">Official Syllabus</span></h3>
          <p>Practical electrical and electronic circuits connect resistors in <strong>four fundamental topologies</strong> to control current, divide voltage, and match load requirements. Understanding how current (<em>I</em>), voltage (<em>V</em>), and equivalent resistance (<em>R<sub>T</sub></em>) behave in each configuration is essential before analysing AC or reactive circuits.</p>

          <!-- 4-Panel Resistor Circuit Topologies SVG -->
          <div class="diagram-frame">
            <svg viewBox="0 0 740 250" width="740" height="250" role="img" aria-label="Resistor Series, Parallel, Series-Parallel, and Parallel-Series Circuits">
              <!-- Panel 1: SERIES R -->
              <rect x="6" y="8" width="174" height="234" rx="8" fill="#F8FBFE" stroke="#C9D3E0"/>
              <text x="93" y="27" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0B2A4A">1. SERIES (R)</text>
              <line x1="26" y1="62" x2="26" y2="97" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="17" y1="97" x2="35" y2="97" stroke="#C92A2A" stroke-width="2.4"/>
              <line x1="21" y1="109" x2="31" y2="109" stroke="#0B2A4A" stroke-width="3.2"/>
              <line x1="26" y1="109" x2="26" y2="148" stroke="#0B2A4A" stroke-width="2"/>
              <text x="16" y="95" text-anchor="end" font-size="9" font-weight="800" fill="#C92A2A">+</text>
              <text x="16" y="114" text-anchor="end" font-size="10" font-weight="800" fill="#0B2A4A">&minus;</text>
              <text x="38" y="106" font-size="8.5" font-weight="700" fill="#0B2A4A">V</text>
              <polyline points="26,62 48,62" fill="none" stroke="#0B2A4A" stroke-width="2"/>
              <rect x="48" y="54" width="34" height="16" fill="#DCE9F7" stroke="#0B2A4A" stroke-width="1.8"/>
              <text x="65" y="49" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2A4A">R1</text>
              <line x1="82" y1="62" x2="102" y2="62" stroke="#0B2A4A" stroke-width="2"/>
              <rect x="102" y="54" width="34" height="16" fill="#DCE9F7" stroke="#0B2A4A" stroke-width="1.8"/>
              <text x="119" y="49" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2A4A">R2</text>
              <polyline points="136,62 158,62 158,86" fill="none" stroke="#0B2A4A" stroke-width="2"/>
              <rect x="150" y="86" width="16" height="34" fill="#DCE9F7" stroke="#0B2A4A" stroke-width="1.8"/>
              <text x="145" y="107" text-anchor="end" font-size="9.5" font-weight="700" fill="#0B2A4A">R3</text>
              <polyline points="158,120 158,148 26,148" fill="none" stroke="#0B2A4A" stroke-width="2"/>
              <text x="93" y="176" text-anchor="middle" font-size="10" font-weight="700" fill="#1F5FA8">Single Path: Same I</text>
              <text x="93" y="194" text-anchor="middle" font-size="10" fill="#0B2A4A">R_T = R1 + R2 + R3</text>
              <text x="93" y="212" text-anchor="middle" font-size="9.5" fill="#4A5B70">V_T = V1 + V2 + V3</text>
              <text x="93" y="229" text-anchor="middle" font-size="9" fill="#5B6675">I_T = I1 = I2 = I3</text>

              <!-- Panel 2: PARALLEL R -->
              <rect x="190" y="8" width="174" height="234" rx="8" fill="#F8FBFE" stroke="#C9D3E0"/>
              <text x="277" y="27" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0B2A4A">2. PARALLEL (R)</text>
              <line x1="210" y1="62" x2="210" y2="97" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="201" y1="97" x2="219" y2="97" stroke="#C92A2A" stroke-width="2.4"/>
              <line x1="205" y1="109" x2="215" y2="109" stroke="#0B2A4A" stroke-width="3.2"/>
              <line x1="210" y1="109" x2="210" y2="148" stroke="#0B2A4A" stroke-width="2"/>
              <text x="200" y="95" text-anchor="end" font-size="9" font-weight="800" fill="#C92A2A">+</text>
              <text x="200" y="114" text-anchor="end" font-size="10" font-weight="800" fill="#0B2A4A">&minus;</text>
              <line x1="210" y1="62" x2="344" y2="62" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="210" y1="148" x2="344" y2="148" stroke="#0B2A4A" stroke-width="2"/>
              <!-- Branch 1 -->
              <line x1="252" y1="62" x2="252" y2="85" stroke="#0B2A4A" stroke-width="1.8"/>
              <rect x="244" y="85" width="16" height="38" fill="#FFF4D6" stroke="#0B2A4A" stroke-width="1.8"/>
              <line x1="252" y1="123" x2="252" y2="148" stroke="#0B2A4A" stroke-width="1.8"/>
              <text x="239" y="108" text-anchor="end" font-size="9.5" font-weight="700" fill="#0B2A4A">R1</text>
              <!-- Branch 2 -->
              <line x1="298" y1="62" x2="298" y2="85" stroke="#0B2A4A" stroke-width="1.8"/>
              <rect x="290" y="85" width="16" height="38" fill="#FFF4D6" stroke="#0B2A4A" stroke-width="1.8"/>
              <line x1="298" y1="123" x2="298" y2="148" stroke="#0B2A4A" stroke-width="1.8"/>
              <text x="285" y="108" text-anchor="end" font-size="9.5" font-weight="700" fill="#0B2A4A">R2</text>
              <!-- Branch 3 -->
              <line x1="344" y1="62" x2="344" y2="85" stroke="#0B2A4A" stroke-width="1.8"/>
              <rect x="336" y="85" width="16" height="38" fill="#FFF4D6" stroke="#0B2A4A" stroke-width="1.8"/>
              <line x1="344" y1="123" x2="344" y2="148" stroke="#0B2A4A" stroke-width="1.8"/>
              <text x="331" y="108" text-anchor="end" font-size="9.5" font-weight="700" fill="#0B2A4A">R3</text>
              <circle cx="252" cy="62" r="3" fill="#0B2A4A"/><circle cx="298" cy="62" r="3" fill="#0B2A4A"/>
              <circle cx="252" cy="148" r="3" fill="#0B2A4A"/><circle cx="298" cy="148" r="3" fill="#0B2A4A"/>
              <text x="277" y="176" text-anchor="middle" font-size="10" font-weight="700" fill="#1F5FA8">Shared Nodes: Same V</text>
              <text x="277" y="194" text-anchor="middle" font-size="10" fill="#0B2A4A">1/R_T = 1/R1 + 1/R2 + 1/R3</text>
              <text x="277" y="212" text-anchor="middle" font-size="9.5" fill="#4A5B70">I_T = I1 + I2 + I3</text>
              <text x="277" y="229" text-anchor="middle" font-size="9" fill="#5B6675">V_T = V1 = V2 = V3</text>

              <!-- Panel 3: SERIES-PARALLEL R -->
              <rect x="374" y="8" width="174" height="234" rx="8" fill="#F8FBFE" stroke="#C9D3E0"/>
              <text x="461" y="27" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0B2A4A">3. SERIES–PARALLEL</text>
              <line x1="392" y1="62" x2="392" y2="97" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="383" y1="97" x2="401" y2="97" stroke="#C92A2A" stroke-width="2.4"/>
              <line x1="387" y1="109" x2="397" y2="109" stroke="#0B2A4A" stroke-width="3.2"/>
              <line x1="392" y1="109" x2="392" y2="148" stroke="#0B2A4A" stroke-width="2"/>
              <text x="383" y="95" text-anchor="end" font-size="9" font-weight="800" fill="#C92A2A">+</text>
              <text x="383" y="114" text-anchor="end" font-size="10" font-weight="800" fill="#0B2A4A">&minus;</text>
              <line x1="392" y1="62" x2="410" y2="62" stroke="#0B2A4A" stroke-width="2"/>
              <rect x="410" y="54" width="32" height="16" fill="#DCE9F7" stroke="#0B2A4A" stroke-width="1.8"/>
              <text x="426" y="49" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2A4A">R1</text>
              <line x1="442" y1="62" x2="526" y2="62" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="392" y1="148" x2="526" y2="148" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="472" y1="62" x2="472" y2="85" stroke="#0B2A4A" stroke-width="1.8"/>
              <rect x="464" y="85" width="16" height="38" fill="#FFF4D6" stroke="#0B2A4A" stroke-width="1.8"/>
              <line x1="472" y1="123" x2="472" y2="148" stroke="#0B2A4A" stroke-width="1.8"/>
              <text x="459" y="108" text-anchor="end" font-size="9.5" font-weight="700" fill="#0B2A4A">R2</text>
              <line x1="526" y1="62" x2="526" y2="85" stroke="#0B2A4A" stroke-width="1.8"/>
              <rect x="518" y="85" width="16" height="38" fill="#FFF4D6" stroke="#0B2A4A" stroke-width="1.8"/>
              <line x1="526" y1="123" x2="526" y2="148" stroke="#0B2A4A" stroke-width="1.8"/>
              <text x="513" y="108" text-anchor="end" font-size="9.5" font-weight="700" fill="#0B2A4A">R3</text>
              <circle cx="472" cy="62" r="3" fill="#0B2A4A"/><circle cx="472" cy="148" r="3" fill="#0B2A4A"/>
              <text x="461" y="176" text-anchor="middle" font-size="10" font-weight="700" fill="#1F5FA8">R1 + (R2 || R3)</text>
              <text x="461" y="194" text-anchor="middle" font-size="10" fill="#0B2A4A">R_P = (R2&times;R3)/(R2+R3)</text>
              <text x="461" y="212" text-anchor="middle" font-size="9.5" fill="#4A5B70">R_T = R1 + R_P</text>
              <text x="461" y="229" text-anchor="middle" font-size="9" fill="#5B6675">I_T splits into I2 + I3</text>

              <!-- Panel 4: PARALLEL-SERIES R -->
              <rect x="558" y="8" width="176" height="234" rx="8" fill="#F8FBFE" stroke="#C9D3E0"/>
              <text x="646" y="27" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0B2A4A">4. PARALLEL–SERIES</text>
              <line x1="574" y1="62" x2="574" y2="97" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="565" y1="97" x2="583" y2="97" stroke="#C92A2A" stroke-width="2.4"/>
              <line x1="569" y1="109" x2="579" y2="109" stroke="#0B2A4A" stroke-width="3.2"/>
              <line x1="574" y1="109" x2="574" y2="148" stroke="#0B2A4A" stroke-width="2"/>
              <text x="565" y="95" text-anchor="end" font-size="9" font-weight="800" fill="#C92A2A">+</text>
              <text x="565" y="114" text-anchor="end" font-size="10" font-weight="800" fill="#0B2A4A">&minus;</text>
              <line x1="574" y1="62" x2="710" y2="62" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="574" y1="148" x2="710" y2="148" stroke="#0B2A4A" stroke-width="2"/>
              <!-- Branch A: R1 + R2 -->
              <line x1="632" y1="62" x2="632" y2="73" stroke="#0B2A4A" stroke-width="1.8"/>
              <rect x="624" y="73" width="16" height="26" fill="#DCE9F7" stroke="#0B2A4A" stroke-width="1.6"/>
              <line x1="632" y1="99" x2="632" y2="111" stroke="#0B2A4A" stroke-width="1.8"/>
              <rect x="624" y="111" width="16" height="26" fill="#DCE9F7" stroke="#0B2A4A" stroke-width="1.6"/>
              <line x1="632" y1="137" x2="632" y2="148" stroke="#0B2A4A" stroke-width="1.8"/>
              <text x="620" y="90" text-anchor="end" font-size="9" font-weight="700" fill="#0B2A4A">R1</text>
              <text x="620" y="128" text-anchor="end" font-size="9" font-weight="700" fill="#0B2A4A">R2</text>
              <!-- Branch B: R3 + R4 -->
              <line x1="710" y1="62" x2="710" y2="73" stroke="#0B2A4A" stroke-width="1.8"/>
              <rect x="702" y="73" width="16" height="26" fill="#FFF4D6" stroke="#0B2A4A" stroke-width="1.6"/>
              <line x1="710" y1="99" x2="710" y2="111" stroke="#0B2A4A" stroke-width="1.8"/>
              <rect x="702" y="111" width="16" height="26" fill="#FFF4D6" stroke="#0B2A4A" stroke-width="1.6"/>
              <line x1="710" y1="137" x2="710" y2="148" stroke="#0B2A4A" stroke-width="1.8"/>
              <text x="698" y="90" text-anchor="end" font-size="9" font-weight="700" fill="#0B2A4A">R3</text>
              <text x="698" y="128" text-anchor="end" font-size="9" font-weight="700" fill="#0B2A4A">R4</text>
              <circle cx="632" cy="62" r="3" fill="#0B2A4A"/><circle cx="632" cy="148" r="3" fill="#0B2A4A"/>
              <text x="646" y="176" text-anchor="middle" font-size="10" font-weight="700" fill="#1F5FA8">(R1+R2) || (R3+R4)</text>
              <text x="646" y="194" text-anchor="middle" font-size="10" fill="#0B2A4A">R_A = R1+R2, R_B = R3+R4</text>
              <text x="646" y="212" text-anchor="middle" font-size="9.5" fill="#4A5B70">R_T = (R_A&times;R_B)/(R_A+R_B)</text>
              <text x="646" y="229" text-anchor="middle" font-size="9" fill="#5B6675">Same V across Branch A &amp; B</text>
            </svg>
            <div class="diagram-caption">Figure 1.3A: Four fundamental Resistor (R) circuit configurations — Series, Parallel, Series–Parallel, and Parallel–Series.</div>
          </div>

          <div class="eet-table-wrap">
            <table class="eet-table">
              <thead>
                <tr><th>Resistor Circuit Type</th><th>Key Concept &amp; Behaviour</th><th>Equivalent Resistance (<em>R<sub>T</sub></em>)</th><th>Voltage &amp; Current Equations</th></tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>1. Series Circuit</strong></td>
                  <td>Components connected end-to-end along a <strong>single current path</strong>. If one resistor opens, all current stops.</td>
                  <td><em>R<sub>T</sub> = R<sub>1</sub> + R<sub>2</sub> + &hellip; + R<sub>n</sub></em><br><small>(Always &gt; largest resistor)</small></td>
                  <td><em>I<sub>T</sub> = I<sub>1</sub> = I<sub>2</sub> = I<sub>3</sub></em><br><em>V<sub>T</sub> = V<sub>1</sub> + V<sub>2</sub> + V<sub>3</sub></em><br>Voltage Divider: <em>V<sub>k</sub> = V<sub>T</sub> (R<sub>k</sub> / R<sub>T</sub>)</em></td>
                </tr>
                <tr>
                  <td><strong>2. Parallel Circuit</strong></td>
                  <td>Components connected across the <strong>same two nodes</strong>, creating independent branches. If one branch opens, other branches keep working.</td>
                  <td><em>1/R<sub>T</sub> = 1/R<sub>1</sub> + 1/R<sub>2</sub> + &hellip; + 1/R<sub>n</sub></em><br>2 resistors: <em>R<sub>T</sub> = (R<sub>1</sub>R<sub>2</sub>)/(R<sub>1</sub>+R<sub>2</sub>)</em><br><small>(Always &lt; smallest resistor)</small></td>
                  <td><em>V<sub>T</sub> = V<sub>1</sub> = V<sub>2</sub> = V<sub>3</sub></em><br><em>I<sub>T</sub> = I<sub>1</sub> + I<sub>2</sub> + I<sub>3</sub></em><br>Current Divider (2-branch): <em>I<sub>1</sub> = I<sub>T</sub> [R<sub>2</sub>/(R<sub>1</sub>+R<sub>2</sub>)]</em></td>
                </tr>
                <tr>
                  <td><strong>3. Series–Parallel</strong></td>
                  <td>One or more series resistors feeding a parallel sub-network (e.g., <em>R<sub>1</sub></em> in series with <em>R<sub>2</sub> &parallel; R<sub>3</sub></em>).</td>
                  <td>1. <em>R<sub>P</sub> = (R<sub>2</sub>R<sub>3</sub>)/(R<sub>2</sub>+R<sub>3</sub>)</em><br>2. <em>R<sub>T</sub> = R<sub>1</sub> + R<sub>P</sub></em></td>
                  <td><em>I<sub>T</sub> = V<sub>S</sub> / R<sub>T</sub></em>, <em>V<sub>1</sub> = I<sub>T</sub>R<sub>1</sub></em><br><em>V<sub>P</sub> = V<sub>S</sub> &minus; V<sub>1</sub> = I<sub>T</sub>R<sub>P</sub></em><br><em>I<sub>2</sub> = V<sub>P</sub>/R<sub>2</sub></em>, <em>I<sub>3</sub> = V<sub>P</sub>/R<sub>3</sub></em></td>
                </tr>
                <tr>
                  <td><strong>4. Parallel–Series</strong></td>
                  <td>Two or more parallel branches where <strong>each branch contains series resistors</strong> (e.g., <em>(R<sub>1</sub>+R<sub>2</sub>) &parallel; (R<sub>3</sub>+R<sub>4</sub>)</em>).</td>
                  <td>1. <em>R<sub>A</sub> = R<sub>1</sub> + R<sub>2</sub></em>; <em>R<sub>B</sub> = R<sub>3</sub> + R<sub>4</sub></em><br>2. <em>R<sub>T</sub> = (R<sub>A</sub>R<sub>B</sub>)/(R<sub>A</sub>+R<sub>B</sub>)</em></td>
                  <td><em>V<sub>A</sub> = V<sub>B</sub> = V<sub>S</sub></em><br><em>I<sub>A</sub> = V<sub>S</sub>/R<sub>A</sub></em>, <em>I<sub>B</sub> = V<sub>S</sub>/R<sub>B</sub></em><br><em>I<sub>T</sub> = I<sub>A</sub> + I<sub>B</sub></em>; branch drops <em>V<sub>k</sub> = I<sub>branch</sub>R<sub>k</sub></em></td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Series vs Parallel Practical Field Comparison (BYJU'S / Science Academy Style for Mechanical Students) -->
          <h4 style="color:#0B2A4A; margin:1.15rem 0 0.45rem;">Series vs Parallel: What Mechanical Technicians Must Know on Site <span class="auth-badge badge-supp">Field Practical</span></h4>
          <div class="eet-table-wrap">
            <table class="eet-table">
              <thead>
                <tr><th>Feature</th><th>Series Circuit</th><th>Parallel Circuit</th></tr>
              </thead>
              <tbody>
                <tr><td><strong>Current Path</strong></td><td>Only <strong>1 single loop</strong> — every component carries the exact same current.</td><td><strong>Multiple independent branches</strong> — current splits across branches.</td></tr>
                <tr><td><strong>If One Component Fails (Open)</strong></td><td><strong>Entire circuit stops working</strong> (broken loop).</td><td><strong>Other branches keep running</strong> normally — easier fault isolation.</td></tr>
                <tr><td><strong>Voltage Across Loads</strong></td><td>Supply voltage is <strong>shared/divided</strong> (<em>V<sub>S</sub> = V<sub>1</sub> + V<sub>2</sub></em>).</td><td>Every load receives the <strong>full supply voltage</strong> (e.g., 230 V or 24 V).</td></tr>
                <tr><td><strong>Adding More Loads</strong></td><td>Total resistance <strong>increases</strong> &rarr; circuit current decreases.</td><td>Total resistance <strong>decreases</strong> &rarr; total supply current increases (watch MCB rating!).</td></tr>
                <tr><td><strong>Mechanical Field Examples</strong></td><td>Fuses &amp; MCBs (must break full current), <strong>Emergency-Stop (E-Stop)</strong> safety interlocks on CNC/presses, two 12 V truck batteries in series for a 24 V starter motor.</td><td>Workshop lighting, 13 A socket outlets, factory machines &amp; cooling fans connected independently to the same distribution board, dual 12 V batteries in parallel for higher cranking capacity.</td></tr>
              </tbody>
            </table>
          </div>

          <!-- 3-Step Visual "Redraw & Reduce" Method (All About Circuits / Physics Classroom Style) -->
          <div class="diagram-frame">
            <svg viewBox="0 0 740 190" width="740" height="190" role="img" aria-label="Three-Step Redraw and Reduce Method for Combination Circuits">
              <!-- STEP 0: ORIGINAL -->
              <rect x="6" y="8" width="222" height="174" rx="8" fill="#F8FBFE" stroke="#C9D3E0"/>
              <text x="117" y="26" text-anchor="middle" font-size="11" font-weight="800" fill="#0B2A4A">ORIGINAL CIRCUIT</text>
              <line x1="24" y1="56" x2="24" y2="94" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="15" y1="94" x2="33" y2="94" stroke="#C92A2A" stroke-width="2.4"/>
              <line x1="19" y1="106" x2="29" y2="106" stroke="#0B2A4A" stroke-width="3.2"/>
              <line x1="24" y1="106" x2="24" y2="146" stroke="#0B2A4A" stroke-width="2"/>
              <text x="36" y="104" font-size="8.5" font-weight="700" fill="#0B2A4A">24V</text>
              <line x1="24" y1="56" x2="54" y2="56" stroke="#0B2A4A" stroke-width="2"/>
              <rect x="54" y="48" width="34" height="16" fill="#DCE9F7" stroke="#0B2A4A" stroke-width="1.8"/>
              <text x="71" y="43" text-anchor="middle" font-size="9" font-weight="700" fill="#0B2A4A">R1=4&Omega;</text>
              <line x1="88" y1="56" x2="196" y2="56" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="24" y1="146" x2="196" y2="146" stroke="#0B2A4A" stroke-width="2"/>
              <!-- Dashed box around parallel pair -->
              <rect x="116" y="44" width="98" height="114" rx="6" fill="none" stroke="#E0A526" stroke-width="1.6" stroke-dasharray="4,3"/>
              <line x1="138" y1="56" x2="138" y2="146" stroke="#0B2A4A" stroke-width="1.8"/>
              <rect x="130" y="80" width="16" height="40" fill="#FFF4D6" stroke="#0B2A4A" stroke-width="1.8"/>
              <text x="128" y="104" text-anchor="end" font-size="8.5" font-weight="700" fill="#0B2A4A">6&Omega;</text>
              <line x1="196" y1="56" x2="196" y2="146" stroke="#0B2A4A" stroke-width="1.8"/>
              <rect x="188" y="80" width="16" height="40" fill="#FFF4D6" stroke="#0B2A4A" stroke-width="1.8"/>
              <text x="184" y="104" text-anchor="end" font-size="8.5" font-weight="700" fill="#0B2A4A">12&Omega;</text>
              <circle cx="138" cy="56" r="3" fill="#0B2A4A"/><circle cx="138" cy="146" r="3" fill="#0B2A4A"/>
              <text x="117" y="173" text-anchor="middle" font-size="9.5" font-weight="700" fill="#B45309">Identify parallel group first</text>

              <!-- Arrow 1 -->
              <line x1="232" y1="95" x2="256" y2="95" stroke="#1F5FA8" stroke-width="2.5"/>
              <polygon points="262,95 253,90 253,100" fill="#1F5FA8"/>

              <!-- STEP 1: COLLAPSE PARALLEL -->
              <rect x="266" y="8" width="206" height="174" rx="8" fill="#F8FBFE" stroke="#C9D3E0"/>
              <text x="369" y="26" text-anchor="middle" font-size="11" font-weight="800" fill="#1F5FA8">STEP 1: COLLAPSE PARALLEL</text>
              <line x1="286" y1="56" x2="286" y2="94" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="277" y1="94" x2="295" y2="94" stroke="#C92A2A" stroke-width="2.4"/>
              <line x1="281" y1="106" x2="291" y2="106" stroke="#0B2A4A" stroke-width="3.2"/>
              <line x1="286" y1="106" x2="286" y2="146" stroke="#0B2A4A" stroke-width="2"/>
              <text x="298" y="104" font-size="8.5" font-weight="700" fill="#0B2A4A">24V</text>
              <line x1="286" y1="56" x2="322" y2="56" stroke="#0B2A4A" stroke-width="2"/>
              <rect x="322" y="48" width="38" height="16" fill="#DCE9F7" stroke="#0B2A4A" stroke-width="1.8"/>
              <text x="341" y="43" text-anchor="middle" font-size="9" font-weight="700" fill="#0B2A4A">R1=4&Omega;</text>
              <line x1="360" y1="56" x2="432" y2="56" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="432" y1="56" x2="432" y2="146" stroke="#0B2A4A" stroke-width="2"/>
              <rect x="424" y="80" width="16" height="40" fill="#FEF3C7" stroke="#B45309" stroke-width="2"/>
              <text x="418" y="104" text-anchor="end" font-size="9" font-weight="800" fill="#B45309">R_P=4&Omega;</text>
              <line x1="286" y1="146" x2="432" y2="146" stroke="#0B2A4A" stroke-width="2"/>
              <text x="369" y="173" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1F5FA8">R_P = (6&times;12)/(6+12) = 4 &Omega;</text>

              <!-- Arrow 2 -->
              <line x1="476" y1="95" x2="500" y2="95" stroke="#16A34A" stroke-width="2.5"/>
              <polygon points="506,95 497,90 497,100" fill="#16A34A"/>

              <!-- STEP 2: SINGLE EQUIVALENT -->
              <rect x="510" y="8" width="224" height="174" rx="8" fill="#F0FDF4" stroke="#86EFAC"/>
              <text x="622" y="26" text-anchor="middle" font-size="11" font-weight="800" fill="#15803D">STEP 2: SINGLE EQUIVALENT</text>
              <line x1="538" y1="56" x2="538" y2="94" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="529" y1="94" x2="547" y2="94" stroke="#C92A2A" stroke-width="2.4"/>
              <line x1="533" y1="106" x2="543" y2="106" stroke="#0B2A4A" stroke-width="3.2"/>
              <line x1="538" y1="106" x2="538" y2="146" stroke="#0B2A4A" stroke-width="2"/>
              <text x="550" y="104" font-size="8.5" font-weight="700" fill="#0B2A4A">24V</text>
              <line x1="538" y1="56" x2="668" y2="56" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="668" y1="56" x2="668" y2="146" stroke="#0B2A4A" stroke-width="2"/>
              <rect x="658" y="78" width="20" height="44" fill="#DCFCE7" stroke="#15803D" stroke-width="2.2"/>
              <text x="650" y="104" text-anchor="end" font-size="9.5" font-weight="800" fill="#15803D">R_T=8&Omega;</text>
              <line x1="538" y1="146" x2="668" y2="146" stroke="#0B2A4A" stroke-width="2"/>
              <!-- Red current arrow -->
              <line x1="562" y1="45" x2="626" y2="45" stroke="#C92A2A" stroke-width="2"/>
              <polygon points="632,45 624,41 624,49" fill="#C92A2A"/>
              <text x="596" y="40" text-anchor="middle" font-size="9.5" font-weight="800" fill="#C92A2A">I_T = 24/8 = 3.0 A</text>
              <text x="622" y="173" text-anchor="middle" font-size="9.5" font-weight="700" fill="#15803D">R_T = 4 + 4 = 8 &Omega; &rarr; Use Ohm's Law!</text>
            </svg>
            <div class="diagram-caption">Figure 1.3B: The "Redraw &amp; Reduce" method — simplify any combination circuit step-by-step into one equivalent resistance before finding current.</div>
          </div>

          ${formatWorkedExample({
            id: "we-1-r-series",
            title: "Resistor Case 1 — Series Resistor Circuit",
            level: "Basic",
            diagram: svgSeries({
              title: "SERIES RESISTOR CIRCUIT (24 V DC)",
              source: { type: 'dc', label: 'V_S = 24 V', sub: 'DC Supply' },
              currentLabel: 'I_T = 1.0 A',
              comps: [
                { type: 'R', label: 'R1', val: '4 &Omega;', note: 'V1 = 4 V' },
                { type: 'R', label: 'R2', val: '8 &Omega;', note: 'V2 = 8 V' },
                { type: 'R', label: 'R3', val: '12 &Omega;', note: 'V3 = 12 V' }
              ],
              caption: "Schematic: Three resistors R<sub>1</sub> = 4 &Omega;, R<sub>2</sub> = 8 &Omega;, R<sub>3</sub> = 12 &Omega; connected in series across a 24 V DC source."
            }),
            problem: "Three resistors R<sub>1</sub> = 4 &Omega;, R<sub>2</sub> = 8 &Omega;, and R<sub>3</sub> = 12 &Omega; are connected in series across a 24 V DC supply. Calculate (a) total resistance R<sub>T</sub>, (b) circuit current I<sub>T</sub>, (c) voltage drop across each resistor (V<sub>1</sub>, V<sub>2</sub>, V<sub>3</sub>), and (d) total power P<sub>T</sub>.",
            given: "<em>V<sub>S</sub></em> = 24 V, <em>R<sub>1</sub></em> = 4 &Omega;, <em>R<sub>2</sub></em> = 8 &Omega;, <em>R<sub>3</sub></em> = 12 &Omega;",
            required: "(a) <em>R<sub>T</sub></em>, (b) <em>I<sub>T</sub></em>, (c) <em>V<sub>1</sub>, V<sub>2</sub>, V<sub>3</sub></em>, (d) <em>P<sub>T</sub></em>",
            formula: "<em>R<sub>T</sub> = R<sub>1</sub> + R<sub>2</sub> + R<sub>3</sub></em> | <em>I<sub>T</sub> = V<sub>S</sub>/R<sub>T</sub></em> | <em>V<sub>k</sub> = I<sub>T</sub>R<sub>k</sub></em> | <em>P<sub>T</sub> = V<sub>S</sub>I<sub>T</sub></em>",
            steps: [
              calcStep('Step 1 (a) — Total Series Resistance (R<sub>T</sub>)', 'Add all series resistances directly.', [
                'R<sub>T</sub> = R<sub>1</sub> + R<sub>2</sub> + R<sub>3</sub>',
                'R<sub>T</sub> = 4 &Omega; + 8 &Omega; + 12 &Omega;',
                'R<sub>T</sub> = 24 &Omega;'
              ]),
              calcStep('Step 2 (b) — Circuit Current (I<sub>T</sub>)', 'Apply Ohm\'s Law (V<sub>S</sub> = I<sub>T</sub>R<sub>T</sub>) rearranged for I<sub>T</sub>.', [
                'I<sub>T</sub> = V<sub>S</sub> / R<sub>T</sub>',
                'I<sub>T</sub> = 24 V / 24 &Omega;',
                'I<sub>T</sub> = 1.0 A (same current through all 3 resistors)'
              ]),
              calcStep('Step 3 (c) — Voltage Drop Across Each Resistor', 'Use V<sub>k</sub> = I<sub>T</sub> &times; R<sub>k</sub> and verify with Kirchhoff\'s Voltage Law (KVL).', [
                'V<sub>1</sub> = I<sub>T</sub> &times; R<sub>1</sub> = 1.0 A &times; 4 &Omega; = 4.0 V',
                'V<sub>2</sub> = I<sub>T</sub> &times; R<sub>2</sub> = 1.0 A &times; 8 &Omega; = 8.0 V',
                'V<sub>3</sub> = I<sub>T</sub> &times; R<sub>3</sub> = 1.0 A &times; 12 &Omega; = 12.0 V',
                'KVL Check: 4.0 V + 8.0 V + 12.0 V = 24.0 V = V<sub>S</sub> ✓'
              ]),
              calcStep('Step 4 (d) — Total Power Dissipated (P<sub>T</sub>)', 'Multiply supply voltage by total current.', [
                'P<sub>T</sub> = V<sub>S</sub> &times; I<sub>T</sub>',
                'P<sub>T</sub> = 24 V &times; 1.0 A',
                'P<sub>T</sub> = 24.0 W'
              ])
            ].join(''),
            answer: "R<sub>T</sub> = 24 &Omega; | I<sub>T</sub> = 1.0 A | V<sub>1</sub> = 4 V, V<sub>2</sub> = 8 V, V<sub>3</sub> = 12 V | P<sub>T</sub> = 24.0 W",
            interpretation: "In a series circuit, the largest resistor (12 &Omega;) drops the largest share of supply voltage (12 V = half of 24 V) while every component carries the exact same 1.0 A current."
          })}

          ${formatWorkedExample({
            id: "we-1-r-parallel",
            title: "Resistor Case 2 — Parallel Resistor Circuit",
            level: "Basic",
            diagram: svgParallel({
              title: "PARALLEL RESISTOR CIRCUIT (12 V DC)",
              source: { type: 'dc', label: 'V_S = 12 V', sub: 'DC Supply' },
              currentLabel: 'I_T = 6.0 A',
              branches: [
                { type: 'R', label: 'R1', val: '6 &Omega;', current: 'I1' },
                { type: 'R', label: 'R2', val: '12 &Omega;', current: 'I2' },
                { type: 'R', label: 'R3', val: '4 &Omega;', current: 'I3' }
              ],
              caption: "Schematic: Three parallel resistor branches (6 &Omega;, 12 &Omega;, 4 &Omega;) sharing the same 12 V DC supply nodes."
            }),
            problem: "Three resistors R<sub>1</sub> = 6 &Omega;, R<sub>2</sub> = 12 &Omega;, and R<sub>3</sub> = 4 &Omega; are connected in parallel across a 12 V DC supply. Calculate (a) total equivalent resistance R<sub>T</sub>, (b) each branch current (I<sub>1</sub>, I<sub>2</sub>, I<sub>3</sub>), and (c) total supply current I<sub>T</sub>.",
            given: "<em>V<sub>S</sub></em> = 12 V, <em>R<sub>1</sub></em> = 6 &Omega;, <em>R<sub>2</sub></em> = 12 &Omega;, <em>R<sub>3</sub></em> = 4 &Omega;",
            required: "(a) <em>R<sub>T</sub></em>, (b) <em>I<sub>1</sub>, I<sub>2</sub>, I<sub>3</sub></em>, (c) <em>I<sub>T</sub></em>",
            formula: "<em>1/R<sub>T</sub> = 1/R<sub>1</sub> + 1/R<sub>2</sub> + 1/R<sub>3</sub></em> | <em>I<sub>k</sub> = V<sub>S</sub>/R<sub>k</sub></em> | <em>I<sub>T</sub> = I<sub>1</sub> + I<sub>2</sub> + I<sub>3</sub></em>",
            steps: [
              calcStep('Step 1 (a) — Total Parallel Resistance (R<sub>T</sub>)', 'Sum reciprocals using common denominator 12, then invert.', [
                '1 / R<sub>T</sub> = 1/R<sub>1</sub> + 1/R<sub>2</sub> + 1/R<sub>3</sub>',
                '1 / R<sub>T</sub> = 1/(6 &Omega;) + 1/(12 &Omega;) + 1/(4 &Omega;)',
                '1 / R<sub>T</sub> = (2 + 1 + 3) / (12 &Omega;) = 6 / (12 &Omega;) = 0.50 S',
                'R<sub>T</sub> = 1 / 0.50 S = 2.0 &Omega;'
              ]),
              calcStep('Step 2 (b) — Individual Branch Currents', 'Every parallel branch receives full V<sub>S</sub> = 12 V.', [
                'I<sub>1</sub> = V<sub>S</sub> / R<sub>1</sub> = 12 V / 6 &Omega; = 2.0 A',
                'I<sub>2</sub> = V<sub>S</sub> / R<sub>2</sub> = 12 V / 12 &Omega; = 1.0 A',
                'I<sub>3</sub> = V<sub>S</sub> / R<sub>3</sub> = 12 V / 4 &Omega; = 3.0 A'
              ]),
              calcStep('Step 3 (c) — Total Supply Current (I<sub>T</sub>)', 'Sum all branch currents (KCL) and double-check with V<sub>S</sub> / R<sub>T</sub>.', [
                'I<sub>T</sub> = I<sub>1</sub> + I<sub>2</sub> + I<sub>3</sub>',
                'I<sub>T</sub> = 2.0 A + 1.0 A + 3.0 A',
                'I<sub>T</sub> = 6.0 A  (Check: 12 V / 2.0 &Omega; = 6.0 A ✓)'
              ])
            ].join(''),
            answer: "R<sub>T</sub> = 2.0 &Omega; | I<sub>1</sub> = 2.0 A, I<sub>2</sub> = 1.0 A, I<sub>3</sub> = 3.0 A | I<sub>T</sub> = 6.0 A",
            interpretation: "Notice that R<sub>T</sub> (2.0 &Omega;) is strictly smaller than the smallest branch resistor (4 &Omega;), and the smallest resistor carries the largest branch current (3.0 A)."
          })}

          <!-- Closed-Loop Combination Circuit Diagram -->
          <div class="diagram-frame">
            <svg viewBox="0 0 560 210" width="560" height="210" role="img" aria-label="Series-Parallel DC Circuit with Current Arrows">
              <defs>
                <marker id="redArr" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="#C92A2A"/></marker>
              </defs>
              <!-- Outer loop wires -->
              <line x1="80" y1="45" x2="180" y2="45" stroke="#0B2A4A" stroke-width="2.2"/>
              <line x1="250" y1="45" x2="450" y2="45" stroke="#0B2A4A" stroke-width="2.2"/>
              <line x1="80" y1="175" x2="450" y2="175" stroke="#0B2A4A" stroke-width="2.2"/>
              <!-- DC Source -->
              <line x1="80" y1="45" x2="80" y2="95" stroke="#0B2A4A" stroke-width="2.2"/>
              <line x1="62" y1="95" x2="98" y2="95" stroke="#C92A2A" stroke-width="2.4"/>
              <line x1="71" y1="112" x2="89" y2="112" stroke="#0B2A4A" stroke-width="4.5"/>
              <line x1="80" y1="112" x2="80" y2="175" stroke="#0B2A4A" stroke-width="2.2"/>
              <text x="50" y="92" font-size="14" font-weight="700" fill="#C92A2A">+</text>
              <text x="52" y="122" font-size="14" font-weight="700" fill="#1F5FA8">&minus;</text>
              <text x="20" y="109" font-size="13" font-weight="700" fill="#0B2A4A">24 V</text>
              <!-- R1 (Series) -->
              <rect x="180" y="34" width="70" height="22" fill="#DCE9F7" stroke="#0B2A4A" stroke-width="2"/>
              <text x="215" y="26" text-anchor="middle" font-size="12" font-weight="700" fill="#0B2A4A">R1 = 4 &Omega;</text>
              <!-- Parallel branches R2 and R3 -->
              <line x1="340" y1="45" x2="340" y2="80" stroke="#0B2A4A" stroke-width="2.2"/>
              <rect x="329" y="80" width="22" height="60" fill="#FFF4D6" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="340" y1="140" x2="340" y2="175" stroke="#0B2A4A" stroke-width="2.2"/>
              <text x="322" y="115" text-anchor="end" font-size="12" font-weight="700" fill="#0B2A4A">R2 = 6 &Omega;</text>

              <line x1="450" y1="45" x2="450" y2="80" stroke="#0B2A4A" stroke-width="2.2"/>
              <rect x="439" y="80" width="22" height="60" fill="#FFF4D6" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="450" y1="140" x2="450" y2="175" stroke="#0B2A4A" stroke-width="2.2"/>
              <text x="468" y="115" font-size="12" font-weight="700" fill="#0B2A4A">R3 = 12 &Omega;</text>

              <!-- Node dots -->
              <circle cx="340" cy="45" r="4" fill="#0B2A4A"/>
              <circle cx="340" cy="175" r="4" fill="#0B2A4A"/>

              <!-- Conventional current arrow (Red) -->
              <line x1="105" y1="33" x2="155" y2="33" stroke="#C92A2A" stroke-width="2.2" marker-end="url(#redArr)"/>
              <text x="130" y="25" text-anchor="middle" font-size="12" font-weight="700" fill="#C92A2A">I_T = 3 A</text>
            </svg>
            <div class="diagram-caption">Figure 1.3: Closed-loop series-parallel DC circuit showing polarity (+ long plate), node junctions, and conventional current (+ to &minus; in red).</div>
          </div>

          ${formatWorkedExample({
            id: "we-1-2",
            title: "Resistor Case 3 — Series–Parallel Combination (Figure 1.3)",
            level: "Intermediate",
            problem: "Refer to Figure 1.3: a 24 V DC source supplies R<sub>1</sub> = 4 &Omega; in series with the parallel pair R<sub>2</sub> = 6 &Omega; and R<sub>3</sub> = 12 &Omega;. Find total resistance R<sub>T</sub>, total current I<sub>T</sub>, and the branch current I<sub>2</sub> through R<sub>2</sub>.",
            given: "<em>V</em> = 24 V, <em>R<sub>1</sub></em> = 4 &Omega;, <em>R<sub>2</sub></em> = 6 &Omega;, <em>R<sub>3</sub></em> = 12 &Omega;",
            required: "<em>R<sub>T</sub></em>, <em>I<sub>T</sub></em>, and <em>I<sub>2</sub></em>",
            formula: "<em>R<sub>P</sub> = (R<sub>2</sub> &times; R<sub>3</sub>) / (R<sub>2</sub> + R<sub>3</sub>)</em><br><em>R<sub>T</sub> = R<sub>1</sub> + R<sub>P</sub></em><br><em>I<sub>T</sub> = V / R<sub>T</sub></em>",
            steps: [
              calcStep('Step 1 — Reduce Parallel Pair (R<sub>P</sub>)', 'Combine R<sub>2</sub> &parallel; R<sub>3</sub> first using product-over-sum.', [
                'R<sub>P</sub> = (R<sub>2</sub> &times; R<sub>3</sub>) / (R<sub>2</sub> + R<sub>3</sub>)',
                'R<sub>P</sub> = (6 &Omega; &times; 12 &Omega;) / (6 &Omega; + 12 &Omega;)',
                'R<sub>P</sub> = 72 &Omega;<sup>2</sup> / 18 &Omega;',
                'R<sub>P</sub> = 4.0 &Omega;'
              ]),
              calcStep('Step 2 — Total Resistance (R<sub>T</sub>)', 'Add series resistor R<sub>1</sub> to equivalent parallel resistance R<sub>P</sub>.', [
                'R<sub>T</sub> = R<sub>1</sub> + R<sub>P</sub>',
                'R<sub>T</sub> = 4 &Omega; + 4.0 &Omega;',
                'R<sub>T</sub> = 8.0 &Omega;'
              ]),
              calcStep('Step 3 — Total Supply Current (I<sub>T</sub>)', 'Apply Ohm\'s Law to the reduced circuit.', [
                'I<sub>T</sub> = V / R<sub>T</sub>',
                'I<sub>T</sub> = 24 V / 8.0 &Omega;',
                'I<sub>T</sub> = 3.0 A'
              ]),
              calcStep('Step 4 — Voltage Across Parallel Block (V<sub>P</sub>)', 'Multiply total current I<sub>T</sub> by parallel equivalent resistance R<sub>P</sub>.', [
                'V<sub>P</sub> = I<sub>T</sub> &times; R<sub>P</sub>',
                'V<sub>P</sub> = 3.0 A &times; 4.0 &Omega;',
                'V<sub>P</sub> = 12.0 V'
              ]),
              calcStep('Step 5 — Branch Current (I<sub>2</sub>)', 'Divide parallel block voltage V<sub>P</sub> by R<sub>2</sub>.', [
                'I<sub>2</sub> = V<sub>P</sub> / R<sub>2</sub>',
                'I<sub>2</sub> = 12.0 V / 6 &Omega;',
                'I<sub>2</sub> = 2.0 A'
              ])
            ].join(''),
            answer: "R<sub>T</sub> = 8 &Omega;, I<sub>T</sub> = 3.0 A, I<sub>2</sub> = 2.0 A (and I<sub>3</sub> = 1.0 A)",
            interpretation: "Notice that I<sub>2</sub> + I<sub>3</sub> = 2.0 + 1.0 = 3.0 A = I<sub>T</sub> (Kirchhoff's Current Law), and the smaller parallel resistor (6 &Omega;) carries twice the current of the 12 &Omega; branch."
          })}

          ${formatWorkedExample({
            id: "we-1-r-parseries",
            title: "Resistor Case 4 — Parallel–Series Resistor Circuit",
            level: "Intermediate",
            diagram: svgParallelSeries({
              title: "PARALLEL–SERIES RESISTOR CIRCUIT (36 V DC)",
              source: { type: 'dc', label: 'V_S = 36 V', sub: 'DC Supply' },
              currentLabel: 'I_T = 6.0 A',
              branchA: {
                name: 'Branch A (R_A = 18 &Omega;)',
                current: 'I_A',
                c1: { type: 'R', label: 'R1', val: '6 &Omega;' },
                c2: { type: 'R', label: 'R2', val: '12 &Omega;' }
              },
              branchB: {
                name: 'Branch B (R_B = 9 &Omega;)',
                current: 'I_B',
                c1: { type: 'R', label: 'R3', val: '4 &Omega;' },
                c2: { type: 'R', label: 'R4', val: '5 &Omega;' }
              },
              caption: "Schematic: Parallel–Series resistor network — Branch A (6 &Omega; + 12 &Omega;) in parallel with Branch B (4 &Omega; + 5 &Omega;) across 36 V DC."
            }),
            problem: "A 36 V DC supply feeds two parallel branches. Branch A contains R<sub>1</sub> = 6 &Omega; in series with R<sub>2</sub> = 12 &Omega;. Branch B contains R<sub>3</sub> = 4 &Omega; in series with R<sub>4</sub> = 5 &Omega;. Calculate (a) branch resistances R<sub>A</sub> and R<sub>B</sub>, (b) total resistance R<sub>T</sub>, (c) total current I<sub>T</sub>, (d) branch currents I<sub>A</sub> and I<sub>B</sub>, and (e) voltage across R<sub>2</sub>.",
            given: "<em>V<sub>S</sub></em> = 36 V | Branch A: <em>R<sub>1</sub></em> = 6 &Omega;, <em>R<sub>2</sub></em> = 12 &Omega; | Branch B: <em>R<sub>3</sub></em> = 4 &Omega;, <em>R<sub>4</sub></em> = 5 &Omega;",
            required: "(a) <em>R<sub>A</sub>, R<sub>B</sub></em>, (b) <em>R<sub>T</sub></em>, (c) <em>I<sub>T</sub></em>, (d) <em>I<sub>A</sub>, I<sub>B</sub></em>, (e) <em>V<sub>R2</sub></em>",
            formula: "<em>R<sub>A</sub> = R<sub>1</sub>+R<sub>2</sub></em>, <em>R<sub>B</sub> = R<sub>3</sub>+R<sub>4</sub></em> | <em>R<sub>T</sub> = (R<sub>A</sub>R<sub>B</sub>)/(R<sub>A</sub>+R<sub>B</sub>)</em> | <em>I = V/R</em>",
            steps: [
              calcStep('Step 1 (a) — Series Resistance of Each Branch', 'Add the series resistors inside Branch A and Branch B separately first.', [
                'R<sub>A</sub> = R<sub>1</sub> + R<sub>2</sub>',
                'R<sub>A</sub> = 6 &Omega; + 12 &Omega;',
                'R<sub>A</sub> = 18 &Omega;'
              ]),
              calcStep('Step 2 (a) — Branch B Resistance', 'Add the two series resistors in Branch B.', [
                'R<sub>B</sub> = R<sub>3</sub> + R<sub>4</sub>',
                'R<sub>B</sub> = 4 &Omega; + 5 &Omega;',
                'R<sub>B</sub> = 9 &Omega;'
              ]),
              calcStep('Step 3 (b) — Total Equivalent Resistance R<sub>T</sub>', 'Combine Branch A in parallel with Branch B using the product-over-sum formula.', [
                'R<sub>T</sub> = (R<sub>A</sub> &times; R<sub>B</sub>) / (R<sub>A</sub> + R<sub>B</sub>)',
                'R<sub>T</sub> = (18 &Omega; &times; 9 &Omega;) / (18 &Omega; + 9 &Omega;)',
                'R<sub>T</sub> = 162 &Omega;&sup2; / 27 &Omega;',
                'R<sub>T</sub> = 6.0 &Omega;'
              ]),
              calcStep('Step 4 (c) — Total Supply Current I<sub>T</sub>', 'Start from Ohm\'s Law (V<sub>S</sub> = I<sub>T</sub> &times; R<sub>T</sub>) and rearrange for I<sub>T</sub>.', [
                'V<sub>S</sub> = I<sub>T</sub> &times; R<sub>T</sub>',
                'I<sub>T</sub> = V<sub>S</sub> / R<sub>T</sub>',
                'I<sub>T</sub> = 36 V / 6.0 &Omega;',
                'I<sub>T</sub> = 6.0 A'
              ]),
              calcStep('Step 5 (d) — Branch Currents I<sub>A</sub> &amp; I<sub>B</sub> (Method 1 — Direct Ohm\'s Law)', 'Both branches connect directly across the 36 V supply, so V<sub>A</sub> = V<sub>B</sub> = 36 V.', [
                'I<sub>A</sub> = V<sub>S</sub> / R<sub>A</sub>',
                'I<sub>A</sub> = 36 V / 18 &Omega;',
                'I<sub>A</sub> = 2.0 A'
              ]),
              calcStep('Step 6 (d) — Branch B Current I<sub>B</sub> &amp; KCL Check', 'Apply Ohm\'s Law to Branch B, then verify I<sub>A</sub> + I<sub>B</sub> = I<sub>T</sub>.', [
                'I<sub>B</sub> = V<sub>S</sub> / R<sub>B</sub>',
                'I<sub>B</sub> = 36 V / 9 &Omega;',
                'I<sub>B</sub> = 4.0 A &nbsp;(KCL Check: 2.0 A + 4.0 A = 6.0 A &check;)'
              ]),
              calcStep('Step 7 (e) — Voltage Drop Across R<sub>2</sub>', 'In Branch A, current I<sub>A</sub> = 2.0 A flows through both R<sub>1</sub> and R<sub>2</sub>. Never multiply total current I<sub>T</sub> by R<sub>2</sub>!', [
                'V<sub>R2</sub> = I<sub>A</sub> &times; R<sub>2</sub>',
                'V<sub>R2</sub> = 2.0 A &times; 12 &Omega;',
                'V<sub>R2</sub> = 24.0 V'
              ]),
              calcStep('Alternative Method — Current &amp; Voltage Divider Rules', 'Gives the exact same answers directly from the supply without intermediate steps.', [
                'I<sub>A</sub> = I<sub>T</sub> &times; [R<sub>B</sub> / (R<sub>A</sub> + R<sub>B</sub>)] = 6.0 A &times; (9 &Omega; / 27 &Omega;) = 2.0 A',
                'V<sub>R2</sub> = V<sub>S</sub> &times; [R<sub>2</sub> / (R<sub>1</sub> + R<sub>2</sub>)] = 36 V &times; (12 &Omega; / 18 &Omega;) = 24.0 V'
              ])
            ],
            answer: "R<sub>A</sub> = 18 &Omega;, R<sub>B</sub> = 9 &Omega; | R<sub>T</sub> = 6.0 &Omega; | I<sub>T</sub> = 6.0 A | I<sub>A</sub> = 2.0 A, I<sub>B</sub> = 4.0 A | V<sub>R2</sub> = 24.0 V",
            interpretation: "Always simplify series components inside each parallel branch first before applying the parallel combination formula."
          })}

          <!-- 1.4.5 INTERACTIVE STEP-BY-STEP COMPLEX RESISTOR CIRCUIT REDUCTION SOLVER -->
          <div id="sec-1-4-complex-solver" style="background:linear-gradient(180deg,#EFF6FF 0%,#FFFFFF 100%); border:1.5px solid #93C5FD; border-radius:12px; padding:1.1rem 1.15rem; margin:1.25rem 0;">
            <h3 style="color:#0B2A4A; margin:0 0 0.45rem; font-size:1.08rem;">🧩 1.4.5 Interactive Examples: Step-by-Step Complex Resistor Circuit Reduction Solver</h3>
            <p style="margin:0 0 0.7rem; font-size:0.9rem;">Select an exam problem below, then click <strong>Next Step &rarr;</strong> to watch how the complex resistor network simplifies stage-by-stage all the way down to a single basic circuit!</p>

            <!-- Example Switcher Tabs -->
            <div style="display:flex; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.75rem;">
              <button type="button" id="t1-rs-ex1" class="sim-btn" style="background:#0B2A4A; color:#FFE6A8; font-weight:800;">Example 1: 10-Resistor Ladder (R<sub>EQ</sub> = 10 &Omega;)</button>
              <button type="button" id="t1-rs-ex2" class="sim-btn" style="background:#E2E8F0; color:#0B2A4A; font-weight:800;">Example 2: 6-Resistor Multi-Branch (R<sub>ab</sub> = 57.1 &Omega;)</button>
              <button type="button" id="t1-rs-ex3" class="sim-btn" style="background:#E2E8F0; color:#0B2A4A; font-weight:800;">Example 3: Dual-Side Source Network (R<sub>ab</sub> = 7.5 &Omega;)</button>
            </div>

            <!-- 3-Step Reduction Strategy -->
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:0.6rem; margin-bottom:0.8rem; font-size:0.82rem;">
              <div style="background:#FFFFFF; border:1px solid #BFDBFE; border-left:4px solid #1F5FA8; border-radius:8px; padding:0.55rem 0.75rem;">
                <strong style="color:#1F5FA8; display:block;">1. Start Far from A &amp; B</strong>
                Begin at the <strong>far-right end</strong> (away from terminals A–B) and work systematically back toward A–B.
              </div>
              <div style="background:#FFFFFF; border:1px solid #FDE68A; border-left:4px solid #D97706; border-radius:8px; padding:0.55rem 0.75rem;">
                <strong style="color:#92400E; display:block;">2. Spot Pure Series vs Parallel</strong>
                <strong>Series:</strong> share 1 corner with no branch. <strong>Parallel:</strong> both ends touch the exact same 2 nodes.
              </div>
              <div style="background:#FFFFFF; border:1px solid #86EFAC; border-left:4px solid #16A34A; border-radius:8px; padding:0.55rem 0.75rem;">
                <strong style="color:#166534; display:block;">3. Redraw Every Step</strong>
                Replace each reduced pair with one equivalent resistor (<em>R<sub>a</sub>, R<sub>b</sub>, &hellip;</em>) until only <strong>R<sub>EQ</sub></strong> remains.
              </div>
            </div>

            <div class="sim-box" style="margin-bottom:0; border-color:#1F5FA8;">
              <!-- Controls Row -->
              <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.5rem; margin-bottom:0.65rem;">
                <div style="display:flex; flex-wrap:wrap; align-items:center; gap:0.45rem;">
                  <button type="button" id="t1-rs-prev" class="sim-btn" style="background:#E2E8F0; color:#0B2A4A; font-weight:700;" disabled>&larr; Previous</button>
                  <button type="button" id="t1-rs-next" class="sim-btn" style="background:#1F5FA8; color:#FFFFFF; font-weight:800;">Next Step &rarr;</button>
                  <button type="button" id="t1-rs-reset" class="sim-btn" style="background:#475569; color:#FFFFFF; font-weight:700;">↺ Reset</button>
                </div>
                <span id="t1-rs-step-badge" style="background:#0B2A4A; color:#FFE6A8; padding:4px 11px; border-radius:999px; font-size:0.8rem; font-weight:800;">Step 0 / 9 — Original 10-Resistor Circuit</span>
              </div>

              <!-- Clickable Step Pills 0..9 -->
              <div id="t1-rs-pills" style="display:flex; flex-wrap:wrap; gap:4px; margin-bottom:0.7rem;"></div>

              <!-- Live Interactive Reduction Canvas -->
              <div style="overflow-x:auto; margin-bottom:0.7rem;">
                <canvas id="t1-rsolver-canvas" width="760" height="300" style="width:100%; max-width:760px; height:auto; display:block; margin:0 auto; border-radius:8px; background:#0F172A; border:1.5px solid #334155;"></canvas>
              </div>

              <!-- Live Calculation & Brief Explanation Box -->
              <div id="t1-rs-panel" style="background:#0B2A4A; color:#F8FAFC; border-radius:9px; padding:0.8rem 1rem; font-size:0.86rem; line-height:1.55;"></div>
            </div>
          </div>

          ${formatWorkedExample({
            id: "we-1-3",
            title: "Workshop Electrical Energy & Cost Calculation",
            level: "Challenging",
            problem: "A mechanical workshop runs three 2.0 kW bench grinders for 5 hours/day over 22 working days. Calculate the total energy consumed in (a) kWh, (b) Megajoules (MJ), and (c) electricity cost at RM 0.509/kWh.",
            given: "<em>P<sub>total</sub></em> = 3 &times; 2.0 kW = 6.0 kW<br><em>t</em> = 5 h/day &times; 22 days = 110 h<br>Tariff = RM 0.509 / kWh",
            required: "(a) Energy in kWh, (b) Energy in MJ, (c) Total cost (RM)",
            formula: "<em>E</em><sub>kWh</sub> = <em>P</em><sub>kW</sub> &times; <em>t</em><sub>h</sub><br>1 kWh = 3.6 MJ",
            steps: [
              calcStep('Step 1 (a) — Total Energy in kWh', 'Find total power of 3 grinders and total monthly operating hours first.', [
                'P<sub>total</sub> = 3 &times; 2.0 kW = 6.0 kW',
                't = 5 h/day &times; 22 days = 110 h',
                'E<sub>kWh</sub> = P<sub>kW</sub> &times; t<sub>h</sub>',
                'E<sub>kWh</sub> = 6.0 kW &times; 110 h',
                'E<sub>kWh</sub> = 660 kWh'
              ]),
              calcStep('Step 2 (b) — Convert Energy to Megajoules (MJ)', 'Use 1 kWh = 1000 W &times; 3600 s = 3.6 &times; 10<sup>6</sup> J = 3.6 MJ.', [
                'E<sub>J</sub> = E<sub>kWh</sub> &times; (3.6 &times; 10<sup>6</sup> J/kWh)',
                'E<sub>J</sub> = 660 kWh &times; (3.6 &times; 10<sup>6</sup> J/kWh)',
                'E<sub>J</sub> = 2376 &times; 10<sup>6</sup> J',
                'E<sub>MJ</sub> = 2376 MJ (= 2.376 GJ)'
              ]),
              calcStep('Step 3 (c) — Total Electricity Cost (RM)', 'Multiply total energy (kWh) by the TNB tariff rate.', [
                'Cost = E<sub>kWh</sub> &times; Tariff Rate',
                'Cost = 660 kWh &times; RM 0.509/kWh',
                'Cost = RM 335.94'
              ])
            ].join(''),
            answer: "660 kWh | 2376 MJ | RM 335.94",
            interpretation: "Converting kW and hours directly yields kWh for utility billing, whereas Joules/MJ are required for mechanical-to-electrical energy comparisons."
          })}

          <div class="mistake-box">
            <h4>⚠️ Common Student Mistakes in Topic 1.0</h4>
            <ul>
              <li><strong>Adding parallel resistances directly:</strong> Never write <em>R<sub>P</sub> = R<sub>1</sub> + R<sub>2</sub></em>; parallel equivalent resistance is always <em>smaller</em> than the smallest branch resistor.</li>
              <li><strong>Mixing units in energy formulas:</strong> Using Watts with hours gives Watt-hours, not Joules. Convert W &rarr; kW for kWh, or hours &rarr; seconds for Joules.</li>
              <li><strong>Confusing peak voltage (<em>V<sub>m</sub></em>) with RMS voltage (<em>V<sub>rms</sub></em>):</strong> Malaysian mains is 230 V <em>RMS</em>, so its peak is 230 &times; &radic;2 &approx; 325 V.</li>
            </ul>
          </div>
        </div>
      </section>

      <!-- INTERACTIVE SIMULATOR -->
      <section id="sec-1-sim" class="topic-section open">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">⚡ Interactive Ohm's Law, Resistor &amp; Energy Simulator <span class="auth-badge badge-supp">Interactive Lab</span></h2>
          </div>
          <label class="section-done-control"><input type="checkbox" class="section-chk" data-topic="1" data-section="sec-1-sim"><span>Mark as done</span></label>
        </div>
        <div class="section-body">
          <div class="sim-card">
            <div class="sim-header"><span>Circuit Parameter Explorer</span><span>Topic 1.4 Live Calculator</span></div>
            <div class="sim-body">
              <div class="sim-controls">
                <div class="sim-field"><label for="t1-v">Supply Voltage V (V)</label><input type="number" id="t1-v" value="24" step="1"></div>
                <div class="sim-field"><label for="t1-r1">Resistor R<sub>1</sub> (&Omega;)</label><input type="number" id="t1-r1" value="6" step="1"></div>
                <div class="sim-field"><label for="t1-r2">Resistor R<sub>2</sub> (&Omega;)</label><input type="number" id="t1-r2" value="12" step="1"></div>
                <div class="sim-field"><label for="t1-mode">Connection Mode</label><select id="t1-mode"><option value="parallel">Parallel (R1 || R2)</option><option value="series">Series (R1 + R2)</option></select></div>
                <div class="sim-field"><label for="t1-hrs">Operating Time (hours)</label><input type="number" id="t1-hrs" value="2" step="0.5"></div>
              </div>
              <button type="button" class="sim-btn" id="sim-t1-calc">Calculate Circuit Values</button>
              <div id="sim-t1-out" class="sim-output"></div>
            </div>
          </div>

          <!-- INTERACTIVE LAB 2: DC BEHAVIOUR OF R, L, AND C -->
          <div class="sim-card">
            <div class="sim-header"><span>⚡ DC Circuit Component Lab: R, L &amp; C Response (Voltage, Current &amp; Power)</span><span>Interactive Visual Lab</span></div>
            <div class="sim-body">
              <p style="font-size:0.9rem; color:#4A5B70; margin-bottom:0.85rem;">Compare how a <strong>Resistor (R)</strong>, <strong>Inductor (L)</strong>, and <strong>Capacitor (C)</strong> behave when a DC voltage is switched ON — watch Voltage v(t), Current i(t), and Power p(t) over time:</p>
              <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(305px, 1fr)); gap:0.85rem; align-items:stretch; margin-bottom:0.75rem;">
                <!-- LEFT: 2x2 Compact DC Controls -->
                <div style="display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:0.55rem; align-content:start; background:#F8FAFC; border:1px solid #CBD5E1; border-radius:8px; padding:0.65rem 0.75rem;">
                  <div class="sim-field" style="margin:0;">
                    <label for="rlc-comp" style="font-size:0.78rem;">Component in DC Circuit</label>
                    <select id="rlc-comp" style="font-size:0.78rem; padding:0.32rem 0.4rem;">
                      <option value="R">Resistor (R) — Constant Current &amp; Power</option>
                      <option value="L">Inductor (L) — Opposes Current Change</option>
                      <option value="C">Capacitor (C) — Opposes Voltage Change</option>
                    </select>
                  </div>
                  <div class="sim-field" style="margin:0;"><label for="rlc-vdc" style="font-size:0.78rem;">DC Supply V<sub>DC</sub> (V)</label><input type="number" id="rlc-vdc" value="12" min="1" step="1" style="font-size:0.82rem; padding:0.32rem 0.5rem;"></div>
                  <div class="sim-field" style="margin:0;"><label for="rlc-r" style="font-size:0.78rem;">Series Resistance R (&Omega;)</label><input type="number" id="rlc-r" value="100" min="1" step="10" style="font-size:0.82rem; padding:0.32rem 0.5rem;"></div>
                  <div class="sim-field" style="margin:0;"><label for="rlc-val" id="rlc-val-label" style="font-size:0.78rem;">Inductance / Capacitance</label><input type="number" id="rlc-val" value="100" min="1" step="10" style="font-size:0.82rem; padding:0.32rem 0.5rem;"></div>
                </div>

                <!-- RIGHT: Live Animated Component Physics (R / L / C) -->
                <div style="background:#0F172A; border:1.5px solid #334155; border-radius:8px; overflow:hidden; display:flex; flex-direction:column;">
                  <div style="background:#1E293B; padding:0.3rem 0.65rem; border-bottom:1px solid #334155; display:flex; justify-content:space-between; align-items:center; gap:0.4rem; font-size:0.75rem; font-weight:800; color:#F8FAFC;">
                    <span id="rlc-anim-title">🎬 Live Component Animation: Resistor (R)</span>
                    <button type="button" id="rlc-anim-replay" style="background:#1F5FA8; color:#FFF; border:none; border-radius:5px; padding:2px 8px; font-size:0.7rem; font-weight:700; cursor:pointer;">↻ Replay DC ON</button>
                  </div>
                  <canvas id="lab-rlc-anim-canvas" width="440" height="162" style="width:100%; height:auto; display:block; flex:1;"></canvas>
                </div>
              </div>
              <div style="border-radius:8px; overflow:hidden; border:1px solid #334155; background:#0F172A;">
                <canvas id="lab-rlc-canvas" width="760" height="290" style="width:100%; height:auto; display:block;"></canvas>
              </div>
              <div id="lab-rlc-info" class="sim-output"></div>
            </div>
          </div>

          <div id="calc-checker-1"></div>
        </div>
      </section>

      ${topic1Html}

      <!-- SUPPORTING VIDEO LEARNING: SINGLE-PHASE, THREE-PHASE, STAR & DELTA -->
      <section id="sec-1-3phase-videos" class="topic-section open" style="border-left:5px solid #1F5FA8;">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">🎬 Supporting Video Learning: Single-Phase, Three-Phase, Star (Y) &amp; Delta (&Delta;) <span class="auth-badge badge-supp">Video Support</span></h2>
          </div>
        </div>
        <div class="section-body">
          <p style="font-size:0.9rem; color:#334155; margin-bottom:0.85rem;">Watch these two authentic engineering visual explainers by <strong>The Engineering Mindset</strong> to reinforce how <strong>Single-Phase</strong> compares to <strong>Three-Phase (120&deg; phase shift)</strong>, and how <strong>Star (Wye, Y)</strong> and <strong>Delta (&Delta;)</strong> wiring affect line/phase voltages and currents.</p>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(310px, 1fr)); gap:1rem;">
            <!-- Video 1: Single-Phase vs Three-Phase -->
            <div style="background:#0F172A; border:2px solid #1E3A8A; border-radius:10px; padding:0.85rem; color:#F8FAFC; display:flex; flex-direction:column; justify-content:space-between;">
              <div>
                <strong style="color:#FFE6A8; font-size:0.9rem; display:block; margin-bottom:0.3rem;">1. Single-Phase vs Three-Phase Electricity Explained</strong>
                <p style="font-size:0.78rem; color:#CBD5E1; margin:0 0 0.55rem;">Visual 3D animation of single-phase vs three-phase generators, 120&deg; waveforms, neutral wire, and why industry uses 3-phase power.</p>
              </div>
              <div style="position:relative; width:100%; padding-bottom:56.25%; height:0; overflow:hidden; border-radius:8px; background:#000;">
                <iframe src="https://www.youtube.com/embed/4oRT7PoXSS0?rel=0" title="How Three Phase Electricity works - The basics explained (The Engineering Mindset)" style="position:absolute; top:0; left:0; width:100%; height:100%; border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen loading="lazy"></iframe>
              </div>
              <div style="margin-top:0.5rem; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem;">
                <span style="font-size:0.73rem; color:#94A3B8;">Channel: The Engineering Mindset</span>
                <a href="https://www.youtube.com/watch?v=4oRT7PoXSS0" target="_blank" rel="noopener noreferrer" style="background:#DC2626; color:#FFFFFF; padding:4px 10px; border-radius:6px; font-size:0.75rem; font-weight:700; text-decoration:none;">▶ Open on YouTube ↗</a>
              </div>
            </div>

            <!-- Video 2: Star (Wye) vs Delta Connections & Calculations -->
            <div style="background:#0F172A; border:2px solid #1E3A8A; border-radius:10px; padding:0.85rem; color:#F8FAFC; display:flex; flex-direction:column; justify-content:space-between;">
              <div>
                <strong style="color:#FFE6A8; font-size:0.9rem; display:block; margin-bottom:0.3rem;">2. Star (Y) &amp; Delta (&Delta;) Connections &amp; Calculations</strong>
                <p style="font-size:0.78rem; color:#CBD5E1; margin:0 0 0.55rem;">Step-by-step explanation of Star (Wye) vs Delta wiring, <em>V<sub>L</sub> = &radic;3 V<sub>Ph</sub></em>, <em>I<sub>L</sub> = &radic;3 I<sub>Ph</sub></em>, and 3-phase power calculations.</p>
              </div>
              <div style="position:relative; width:100%; padding-bottom:56.25%; height:0; overflow:hidden; border-radius:8px; background:#000;">
                <iframe src="https://www.youtube.com/embed/c9gm_NL7KyE?rel=0" title="Three Phase Electricity Basics and Calculations - Star and Delta (The Engineering Mindset)" style="position:absolute; top:0; left:0; width:100%; height:100%; border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen loading="lazy"></iframe>
              </div>
              <div style="margin-top:0.5rem; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem;">
                <span style="font-size:0.73rem; color:#94A3B8;">Channel: The Engineering Mindset</span>
                <a href="https://www.youtube.com/watch?v=c9gm_NL7KyE" target="_blank" rel="noopener noreferrer" style="background:#DC2626; color:#FFFFFF; padding:4px 10px; border-radius:6px; font-size:0.75rem; font-weight:700; text-decoration:none;">▶ Open on YouTube ↗</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- TUTORIAL 1.1 LAUNCH CARD -->
      <section id="sec-tut-1-1" class="topic-section open" style="border-left:5px solid #E0A526;">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">📋 Tutorial 1.1: Individual DC Resistor Network Assessment <span class="auth-badge badge-official">Lecturer-Controlled</span></h2>
          </div>
        </div>
        <div class="section-body">
          <p style="font-size:0.93rem; color:#334155; margin-bottom:0.85rem;">
            Complete <strong>5 unique randomized DC circuit problems</strong> (assigned individually by Matric No.) within <strong>60 minutes</strong>. Show full manual working on paper, upload 1 clear photo per question for automated OCR &amp; AI integrity verification, and download your personalized question sheet.
          </p>
          <a href="tutorial1_1.html" class="sim-btn" style="background:#0B2A4A; color:#FFE6A8; text-decoration:none; font-weight:800; display:inline-block;">📝 Open Tutorial 1.1 &rarr;</a>
        </div>
      </section>

      <!-- QUIZ SECTION -->
      <section id="sec-1-quiz" class="topic-section open">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">📝 Topic 1.0 Reinforcement Quiz (10 Questions)</h2>
          </div>
          <label class="section-done-control"><input type="checkbox" class="section-chk" data-topic="1" data-section="sec-1-quiz"><span>Mark as done</span></label>
        </div>
        <div class="section-body">
          <div id="quiz-container-1" class="quiz-container"></div>
          ${formatSyncCard(1)}
        </div>
      </section>

      <div class="ref-box">
        <h3>Topic 1.0 Sources &amp; References (APA 7th Edition)</h3>
        <ol>
          <li>Aizura Abu Bakar, &amp; Nor Hamidah Yatim. (2025). <em>Electrical &amp; Electronic Technology (DJJ20263 Course Notes, Chapter 1: Introduction to Electrical and Electronic)</em>. Department of Mechanical Engineering (JKM), Politeknik Merlimau Melaka.</li>
          <li>Department of Mechanical Engineering, Politeknik Merlimau Melaka. (2025). <em>DJJ20263 Electrical and Electronic Technology — Official Signed Course Outline (04.08.2025)</em>.</li>
          <li>Bird, J. (2022). <em>Bird's Electrical Circuit Theory and Technology</em> (7th ed.). Taylor &amp; Francis.</li>
          <li>Floyd, T. L., &amp; Buchla, D. M. (2021). <em>Principles of Electric Circuits: Conventional Current</em> (10th ed.). Pearson Education (US).</li>
          <li>Suruhanjaya Tenaga (Energy Commission Malaysia). <em>Guidelines for Electrical Wiring in Residential Buildings</em>, MS IEC 60038 Standard Voltages &amp; IEC 60445 Cable Colour Code.</li>
        </ol>
      </div>
    </main>
  </div>

  ${getFooter()}
  ${getCommonScripts()}
  <script>
    const topic1QuizData = ${JSON.stringify(topic1Quiz)};
    document.addEventListener('DOMContentLoaded', () => {
      EETTracker.init('1');
      EETQuiz.init('1', topic1QuizData);
      EETCalcChecker.init(1);
      ${topic1Script}

      // ================================================================
      // 1.4.5: INTERACTIVE STEP-BY-STEP COMPLEX RESISTOR REDUCTION SOLVER
      // ================================================================
      (function initComplexResistorSolver() {
        const cv = document.getElementById('t1-rsolver-canvas');
        const btnPrev = document.getElementById('t1-rs-prev');
        const btnNext = document.getElementById('t1-rs-next');
        const btnReset = document.getElementById('t1-rs-reset');
        const btnEx1 = document.getElementById('t1-rs-ex1');
        const btnEx2 = document.getElementById('t1-rs-ex2');
        const btnEx3 = document.getElementById('t1-rs-ex3');
        const badgeEl = document.getElementById('t1-rs-step-badge');
        const pillsEl = document.getElementById('t1-rs-pills');
        const panelEl = document.getElementById('t1-rs-panel');
        if (!cv || !cv.getContext || !panelEl) return;
        const ctx = cv.getContext('2d');

        const STEPS_EX1 = [
          {
            title: 'Original 10-Resistor Circuit',
            tag: 'START',
            explain: 'Look at the full 10-resistor network between terminals <strong>A</strong> and <strong>B</strong>. Always start from the <strong>farthest end (far right)</strong>: notice <strong>R<sub>8</sub> = 10 &Omega;</strong> and <strong>R<sub>10</sub> = 2 &Omega;</strong> meet at top-right corner with no other branch!',
            formula: 'Target: Find R<sub>EQ</sub> across terminals A–B (start with R<sub>8</sub> &amp; R<sub>10</sub> highlighted in amber).',
            result: 'Next: Combine R<sub>8</sub> + R<sub>10</sub> (Series)'
          },
          {
            title: 'Combine R8 + R10 (Series)',
            tag: 'SERIES',
            explain: '<strong>R<sub>8</sub> (10 &Omega;)</strong> and <strong>R<sub>10</sub> (2 &Omega;)</strong> share a single corner node with no branch, so the exact same current flows through both. Add them directly to form <strong>R<sub>a</sub> = 12 &Omega;</strong>.',
            formula: 'R<sub>a</sub> = R<sub>8</sub> + R<sub>10</sub> = 10 + 2 = <strong>12 &Omega;</strong>',
            result: 'R<sub>a</sub> = 12 &Omega; (now in parallel with diagonal R<sub>9</sub> = 6 &Omega;!)'
          },
          {
            title: 'Combine Ra || R9 (Parallel)',
            tag: 'PARALLEL',
            explain: '<strong>R<sub>a</sub> (12 &Omega;)</strong> and diagonal <strong>R<sub>9</sub> (6 &Omega;)</strong> both connect between the exact same two nodes (top-middle &amp; bottom-right), so they are in <strong>parallel</strong>.',
            formula: 'R<sub>b</sub> = (R<sub>a</sub> &times; R<sub>9</sub>) / (R<sub>a</sub> + R<sub>9</sub>) = (12 &times; 6) / (12 + 6) = 72 / 18 = <strong>4 &Omega;</strong>',
            result: 'R<sub>b</sub> = 4 &Omega; (now in series with bottom-right R<sub>7</sub> = 8 &Omega;!)'
          },
          {
            title: 'Combine Rb + R7 (Series)',
            tag: 'SERIES',
            explain: 'With the far-right loop gone, <strong>R<sub>b</sub> (4 &Omega;)</strong> and <strong>R<sub>7</sub> (8 &Omega;)</strong> meet at the bottom-right corner with no other branch &mdash; they are in <strong>series</strong>.',
            formula: 'R<sub>c</sub> = R<sub>b</sub> + R<sub>7</sub> = 4 + 8 = <strong>12 &Omega;</strong>',
            result: 'R<sub>c</sub> = 12 &Omega; (now in parallel with vertical R<sub>6</sub> = 6 &Omega;!)'
          },
          {
            title: 'Combine Rc || R6 (Parallel)',
            tag: 'PARALLEL',
            explain: '<strong>R<sub>c</sub> (12 &Omega;)</strong> and vertical <strong>R<sub>6</sub> (6 &Omega;)</strong> share the exact same top and bottom nodes, forming a clean <strong>parallel</strong> pair.',
            formula: 'R<sub>d</sub> = (R<sub>c</sub> &times; R<sub>6</sub>) / (R<sub>c</sub> + R<sub>6</sub>) = (12 &times; 6) / (12 + 6) = 72 / 18 = <strong>4 &Omega;</strong>',
            result: 'R<sub>d</sub> = 4 &Omega; (now in series with bottom R<sub>5</sub> = 4 &Omega;!)'
          },
          {
            title: 'Combine Rd + R5 (Series)',
            tag: 'SERIES',
            explain: '<strong>R<sub>d</sub> (4 &Omega;)</strong> and <strong>R<sub>5</sub> (4 &Omega;)</strong> now form a single unbroken path from the middle-top node down to the bottom node B &mdash; they are in <strong>series</strong>.',
            formula: 'R<sub>e</sub> = R<sub>d</sub> + R<sub>5</sub> = 4 + 4 = <strong>8 &Omega;</strong>',
            result: 'R<sub>e</sub> = 8 &Omega; (now in parallel with diagonal R<sub>4</sub> = 8 &Omega;!)'
          },
          {
            title: 'Combine Re || R4 (Parallel)',
            tag: 'PARALLEL',
            explain: '<strong>R<sub>e</sub> (8 &Omega;)</strong> and diagonal <strong>R<sub>4</sub> (8 &Omega;)</strong> connect between the exact same two nodes. Two equal resistors in parallel always halve their value!',
            formula: 'R<sub>f</sub> = (R<sub>e</sub> &times; R<sub>4</sub>) / (R<sub>e</sub> + R<sub>4</sub>) = (8 &times; 8) / (8 + 8) = 64 / 16 = <strong>4 &Omega;</strong>',
            result: 'R<sub>f</sub> = 4 &Omega; (now in series with top R<sub>3</sub> = 4 &Omega;!)'
          },
          {
            title: 'Combine R3 + Rf (Series)',
            tag: 'SERIES',
            explain: '<strong>R<sub>3</sub> (4 &Omega;)</strong> and <strong>R<sub>f</sub> (4 &Omega;)</strong> now meet at the top-middle corner with no other branch &mdash; combine them in <strong>series</strong>.',
            formula: 'R<sub>g</sub> = R<sub>3</sub> + R<sub>f</sub> = 4 + 4 = <strong>8 &Omega;</strong>',
            result: 'R<sub>g</sub> = 8 &Omega; (now in parallel with vertical R<sub>2</sub> = 8 &Omega;!)'
          },
          {
            title: 'Combine R2 || Rg (Parallel)',
            tag: 'PARALLEL',
            explain: '<strong>R<sub>2</sub> (8 &Omega;)</strong> and <strong>R<sub>g</sub> (8 &Omega;)</strong> both connect directly between the node after R<sub>1</sub> and bottom rail B &mdash; another equal <strong>parallel</strong> pair!',
            formula: 'R<sub>h</sub> = (R<sub>2</sub> &times; R<sub>g</sub>) / (R<sub>2</sub> + R<sub>g</sub>) = (8 &times; 8) / (8 + 8) = 64 / 16 = <strong>4 &Omega;</strong>',
            result: 'R<sub>h</sub> = 4 &Omega; (only R<sub>1</sub> = 6 &Omega; and R<sub>h</sub> = 4 &Omega; left in series!)'
          },
          {
            title: 'Final Reduction: R1 + Rh = R_EQ (Basic Circuit!)',
            tag: 'FINAL ANSWER',
            explain: 'Only two resistors remain in a simple series loop across the <strong>20 V DC supply</strong>: <strong>R<sub>1</sub> = 6 &Omega;</strong> and <strong>R<sub>h</sub> = 4 &Omega;</strong>. Add them to reduce the entire 10-resistor network into one basic single-resistor circuit!',
            formula: 'R<sub>EQ</sub> = R<sub>1</sub> + R<sub>h</sub> = 6 + 4 = <strong style="color:#4ADE80; font-size:1.08rem;">10 &Omega;</strong> &nbsp;|&nbsp; Total Current: I<sub>T</sub> = V<sub>S</sub> / R<sub>EQ</sub> = 20 V / 10 &Omega; = <strong style="color:#38BDF8;">2.0 A</strong>',
            result: '🎉 Reduced to the simplest basic circuit: V<sub>S</sub> = 20 V driving R<sub>EQ</sub> = 10 &Omega; (I<sub>T</sub> = 2.0 A)!'
          }
        ];

        const STEPS_EX2 = [
          {
            title: 'Original 6-Resistor Circuit (Find R_ab)',
            tag: 'START',
            explain: 'Look at the 6-resistor network across the <strong>24 V DC supply</strong> (terminals <strong>a</strong> &amp; <strong>b</strong>). Start at the <strong>top-right parallel pair</strong>: <strong>15 &Omega;</strong> and <strong>30 &Omega;</strong> both connect between the exact same two nodes!',
            formula: 'Target: Reduce the 6 resistors step-by-step to find R<sub>ab</sub> (start with top-right 15 &Omega; || 30 &Omega; highlighted in amber).',
            result: 'Next: Combine 15 &Omega; || 30 &Omega; (Parallel)'
          },
          {
            title: 'Combine 15 Ω || 30 Ω (Top-Right Parallel)',
            tag: 'PARALLEL',
            explain: 'The upper <strong>15 &Omega;</strong> and middle <strong>30 &Omega;</strong> resistors share the exact same left and right junctions, so they are in <strong>parallel</strong>.',
            formula: 'R<sub>a</sub> = (15 &times; 30) / (15 + 30) = 450 / 45 = <strong>10 &Omega;</strong>',
            result: 'R<sub>a</sub> = 10 &Omega; (now in series with the far-right vertical 24 &Omega; resistor!)'
          },
          {
            title: 'Combine Ra + 24 Ω (Right Branch Series)',
            tag: 'SERIES',
            explain: '<strong>R<sub>a</sub> (10 &Omega;)</strong> and the far-right vertical <strong>24 &Omega;</strong> resistor meet at the top-right corner with no other branch, so they are in <strong>series</strong>.',
            formula: 'R<sub>b</sub> = R<sub>a</sub> + 24 = 10 + 24 = <strong>34 &Omega;</strong>',
            result: 'R<sub>b</sub> = 34 &Omega; (now all 3 vertical branches — 10 &Omega;, 15 &Omega;, and 34 &Omega; — are in parallel!)'
          },
          {
            title: 'Combine 10 Ω || 15 Ω (Middle Parallel Pair)',
            tag: 'PARALLEL',
            explain: 'The two vertical resistors <strong>10 &Omega;</strong> and <strong>15 &Omega;</strong> connect directly between the same top horizontal wire and the bottom rail <strong>b</strong>. Combine them in <strong>parallel</strong> first.',
            formula: 'R<sub>c</sub> = (10 &times; 15) / (10 + 15) = 150 / 25 = <strong>6 &Omega;</strong>',
            result: 'R<sub>c</sub> = 6 &Omega; (now in parallel with R<sub>b</sub> = 34 &Omega;!)'
          },
          {
            title: 'Combine Rc || Rb (6 Ω || 34 Ω Parallel)',
            tag: 'PARALLEL',
            explain: '<strong>R<sub>c</sub> (6 &Omega;)</strong> and <strong>R<sub>b</sub> (34 &Omega;)</strong> share the exact same top node and bottom rail <strong>b</strong>. Combine them in <strong>parallel</strong> (same as 1/10 + 1/15 + 1/34 = 100/510).',
            formula: 'R<sub>d</sub> = (6 &times; 34) / (6 + 34) = 204 / 40 = <strong>5.1 &Omega;</strong>',
            result: 'R<sub>d</sub> = 5.1 &Omega; (only 52 &Omega; and 5.1 &Omega; left in series!)'
          },
          {
            title: 'Final Reduction: 52 Ω + Rd = R_ab (Basic Circuit!)',
            tag: 'FINAL ANSWER',
            explain: 'Only <strong>52 &Omega;</strong> and <strong>R<sub>d</sub> = 5.1 &Omega;</strong> remain in a single series loop across the <strong>24 V DC supply</strong>. Add them directly to get <strong>R<sub>ab</sub></strong>!',
            formula: 'R<sub>ab</sub> = 52 + 5.1 = <strong style="color:#4ADE80; font-size:1.08rem;">57.1 &Omega;</strong> &nbsp;|&nbsp; Total Current: I<sub>T</sub> = 24 V / 57.1 &Omega; = <strong style="color:#38BDF8;">0.42 A</strong>',
            result: '🎉 Reduced to the simplest basic circuit: V<sub>S</sub> = 24 V driving R<sub>ab</sub> = 57.1 &Omega; (I<sub>T</sub> = 0.42 A)!'
          }
        ];

        const STEPS_EX3 = [
          {
            title: 'Original Dual-Side Circuit (Source E Between a & b)',
            tag: 'START',
            explain: 'Notice source <strong>E (15 V)</strong> sits in the <strong>middle</strong> between nodes <strong>a</strong> and <strong>b</strong>, feeding BOTH a <strong>left branch</strong> (10 &Omega;, 5 &Omega;) and a <strong>right network</strong>! Start at the far-right parallel pair: diagonal <strong>12 &Omega;</strong> and vertical <strong>4 &Omega;</strong>.',
            formula: 'Target: Reduce the right network and left branch separately, then combine both across a–b.',
            result: 'Next: Combine far-right 12 &Omega; || 4 &Omega; (Parallel)'
          },
          {
            title: 'Combine 12 Ω || 4 Ω (Far-Right Parallel)',
            tag: 'PARALLEL',
            explain: 'Diagonal <strong>12 &Omega;</strong> and far-right vertical <strong>4 &Omega;</strong> share the exact same top-right node and bottom rail <strong>b</strong> &mdash; they are in <strong>parallel</strong>.',
            formula: 'R<sub>a</sub> = (12 &times; 4) / (12 + 4) = 48 / 16 = <strong>3 &Omega;</strong>',
            result: 'R<sub>a</sub> = 3 &Omega; (now in series with top-right 9 &Omega;!)'
          },
          {
            title: 'Combine 9 Ω + Ra (Right Corner Series)',
            tag: 'SERIES',
            explain: '<strong>9 &Omega;</strong> and <strong>R<sub>a</sub> (3 &Omega;)</strong> meet at the top-right corner with no other branch, so they add directly in <strong>series</strong>.',
            formula: 'R<sub>b</sub> = 9 + R<sub>a</sub> = 9 + 3 = <strong>12 &Omega;</strong>',
            result: 'R<sub>b</sub> = 12 &Omega; (now in parallel with middle vertical 12 &Omega;!)'
          },
          {
            title: 'Combine 12 Ω || Rb (Middle Vertical Parallel)',
            tag: 'PARALLEL',
            explain: 'The middle vertical <strong>12 &Omega;</strong> and <strong>R<sub>b</sub> (12 &Omega;)</strong> connect between the exact same top node and bottom rail <strong>b</strong>. Equal parallel resistors halve!',
            formula: 'R<sub>c</sub> = (12 &times; 12) / (12 + 12) = 144 / 24 = <strong>6 &Omega;</strong>',
            result: 'R<sub>c</sub> = 6 &Omega; (next: reduce the top-middle 90 &Omega; || 10 &Omega; pair!)'
          },
          {
            title: 'Combine 90 Ω || 10 Ω (Top-Middle Parallel)',
            tag: 'PARALLEL',
            explain: 'Upper <strong>90 &Omega;</strong> and lower <strong>10 &Omega;</strong> connect between the exact same left node <strong>a</strong> and middle node &mdash; combine them in <strong>parallel</strong>.',
            formula: 'R<sub>d</sub> = (90 &times; 10) / (90 + 10) = 900 / 100 = <strong>9 &Omega;</strong>',
            result: 'R<sub>d</sub> = 9 &Omega; (now in series with R<sub>c</sub> = 6 &Omega;!)'
          },
          {
            title: 'Combine Rd + Rc (Complete Right Side Series)',
            tag: 'SERIES',
            explain: '<strong>R<sub>d</sub> (9 &Omega;)</strong> and <strong>R<sub>c</sub> (6 &Omega;)</strong> form one unbroken series path from node <strong>a</strong> down to node <strong>b</strong> on the right side.',
            formula: 'R<sub>right</sub> = R<sub>d</sub> + R<sub>c</sub> = 9 + 6 = <strong>15 &Omega;</strong>',
            result: 'R<sub>right</sub> = 15 &Omega; (next: simplify the left side 10 &Omega; + 5 &Omega;!)'
          },
          {
            title: 'Combine 10 Ω + 5 Ω (Left Side Series)',
            tag: 'SERIES',
            explain: 'On the left of source <strong>E</strong>, <strong>10 &Omega;</strong> and <strong>5 &Omega;</strong> form a single unbroken loop from node <strong>a</strong> to node <strong>b</strong> &mdash; add them in <strong>series</strong>.',
            formula: 'R<sub>left</sub> = 10 + 5 = <strong>15 &Omega;</strong>',
            result: 'R<sub>left</sub> = 15 &Omega; (now R<sub>left</sub> = 15 &Omega; and R<sub>right</sub> = 15 &Omega; are in parallel across E!)'
          },
          {
            title: 'Final Reduction: R_left || R_right = R_ab (Basic Circuit!)',
            tag: 'FINAL ANSWER',
            explain: 'Both <strong>R<sub>left</sub> (15 &Omega;)</strong> and <strong>R<sub>right</sub> (15 &Omega;)</strong> connect directly across terminals <strong>a</strong> and <strong>b</strong> (in parallel with source <strong>E</strong>). Combine them to get <strong>R<sub>ab</sub></strong>!',
            formula: 'R<sub>ab</sub> = (15 &times; 15) / (15 + 15) = 225 / 30 = <strong style="color:#4ADE80; font-size:1.08rem;">7.5 &Omega;</strong> &nbsp;|&nbsp; I<sub>T</sub> = 15 V / 7.5 &Omega; = <strong style="color:#38BDF8;">2.0 A</strong>',
            result: '🎉 Reduced to the simplest basic circuit: E = 15 V driving R<sub>ab</sub> = 7.5 &Omega; (I<sub>T</sub> = 2.0 A)!'
          }
        ];

        let activeEx = 1;
        let step = 0;
        function getSteps() { return activeEx === 1 ? STEPS_EX1 : (activeEx === 2 ? STEPS_EX2 : STEPS_EX3); }

        // Node coordinates matching the exam diagram geometry
        const N = {
          A:  { x: 64,  y: 72 },
          B:  { x: 64,  y: 236 },
          N1: { x: 224, y: 72 },
          NB: { x: 224, y: 236 },
          N2: { x: 432, y: 72 },
          N3: { x: 432, y: 236 },
          N5: { x: 640, y: 72 },
          N4: { x: 640, y: 236 }
        };

        function drawResistorBetween(p1, p2, label, style, labelSide) {
          // style: 'normal' | 'highlight' (amber — next to reduce) | 'new' (green — newly created)
          const dx = p2.x - p1.x, dy = p2.y - p1.y;
          const len = Math.hypot(dx, dy);
          const ang = Math.atan2(dy, dx);
          const midX = (p1.x + p2.x) / 2;
          const midY = (p1.y + p2.y) / 2;

          const strokeCol = style === 'new' ? '#4ADE80' : (style === 'highlight' ? '#FBBF24' : '#94A3B8');
          const boxFill = style === 'new' ? '#064E3B' : (style === 'highlight' ? '#451A03' : '#1E293B');
          const txtCol = style === 'new' ? '#86EFAC' : (style === 'highlight' ? '#FDE68A' : '#E2E8F0');

          ctx.save();
          ctx.translate(p1.x, p1.y);
          ctx.rotate(ang);

          if (style === 'highlight' || style === 'new') {
            ctx.shadowColor = strokeCol;
            ctx.shadowBlur = 10;
          }
          // Wire leads
          const bodyW = Math.min(54, len * 0.42);
          const bodyStart = (len - bodyW) / 2;
          ctx.strokeStyle = strokeCol;
          ctx.lineWidth = style === 'normal' ? 2.2 : 3;
          ctx.beginPath();
          ctx.moveTo(0, 0); ctx.lineTo(bodyStart, 0);
          ctx.moveTo(bodyStart + bodyW, 0); ctx.lineTo(len, 0);
          ctx.stroke();

          // Resistor body (IEC rectangle)
          ctx.fillStyle = boxFill;
          ctx.fillRect(bodyStart, -9, bodyW, 18);
          ctx.strokeRect(bodyStart, -9, bodyW, 18);
          ctx.restore();

          // Label pill positioned cleanly beside the resistor
          ctx.save();
          ctx.font = 'bold 11px system-ui, sans-serif';
          const tw = ctx.measureText(label).width;
          let lx = midX, ly = midY - 19;
          if (labelSide === 'right') { lx = midX + Math.max(44, tw / 2 + 18); ly = midY + 4; }
          else if (labelSide === 'left') { lx = midX - Math.max(44, tw / 2 + 18); ly = midY + 4; }
          else if (labelSide === 'top') { lx = midX; ly = midY - 19; }
          else if (labelSide === 'bottom') { lx = midX; ly = midY + 25; }
          else if (Math.abs(dx) < 8) { lx = midX + (p1.x > 520 ? Math.max(44, tw / 2 + 18) : -Math.max(44, tw / 2 + 18)); ly = midY + 4; } // vertical
          else if (Math.abs(dy) > 20) { lx = midX + (dx > 0 ? 18 : -18); ly = midY - 16; } // diagonal
          else if (p1.y > 200) { ly = midY + 25; } // bottom rail

          // Keep label safely inside canvas bounds
          const halfBox = tw / 2 + 5;
          if (lx + halfBox > cv.width - 8) lx = cv.width - 8 - halfBox;
          if (lx - halfBox < 8) lx = 8 + halfBox;

          ctx.fillStyle = 'rgba(15,23,42,0.92)';
          ctx.fillRect(lx - halfBox, ly - 11, tw + 10, 16);
          if (style !== 'normal') {
            ctx.strokeStyle = strokeCol;
            ctx.lineWidth = 1;
            ctx.strokeRect(lx - halfBox, ly - 11, tw + 10, 16);
          }
          ctx.fillStyle = txtCol;
          ctx.textAlign = 'center';
          ctx.fillText(label, lx, ly + 1);
          ctx.restore();
        }

        function drawWire(p1, p2, style) {
          ctx.save();
          ctx.strokeStyle = style === 'new' ? '#4ADE80' : (style === 'highlight' ? '#FBBF24' : '#94A3B8');
          ctx.lineWidth = style ? 2.6 : 2.2;
          ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
          ctx.restore();
        }

        function drawNode(pt, isTerm, termLbl, lblPos) {
          ctx.save();
          if (isTerm) {
            ctx.fillStyle = '#0F172A';
            ctx.strokeStyle = '#38BDF8';
            ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.arc(pt.x, pt.y, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#BAE6FD';
            ctx.font = 'bold 14px system-ui, sans-serif';
            if (lblPos === 'top-left') {
              ctx.textAlign = 'right';
              ctx.fillText(termLbl, pt.x - 10, pt.y - 10);
            } else if (lblPos === 'bot-left') {
              ctx.textAlign = 'right';
              ctx.fillText(termLbl, pt.x - 10, pt.y + 20);
            } else {
              ctx.textAlign = 'right';
              ctx.fillText(termLbl, pt.x - 14, pt.y + 5);
            }
          } else {
            ctx.fillStyle = '#CBD5E1';
            ctx.beginPath(); ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        }

        function drawSupplyLeft(vLabel) {
          ctx.save();
          ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(64, 72); ctx.lineTo(64, 134);
          ctx.moveTo(64, 174); ctx.lineTo(64, 236);
          ctx.stroke();
          ctx.fillStyle = '#0F172A';
          ctx.strokeStyle = '#38BDF8';
          ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.arc(64, 154, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#F87171'; ctx.font = 'bold 14px system-ui, sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('+', 64, 149);
          ctx.fillStyle = '#38BDF8';
          ctx.fillText('−', 64, 167);
          ctx.fillStyle = '#BAE6FD'; ctx.font = 'bold 11.5px system-ui, sans-serif'; ctx.textAlign = 'right';
          ctx.fillText('VS', 38, 150);
          ctx.fillStyle = '#FDE68A';
          ctx.fillText(vLabel, 38, 165);
          ctx.restore();
        }

        function drawEx2Step() {
          // Nodes for 6-resistor multi-branch circuit
          const a = { x: 64, y: 120 }, b = { x: 64, y: 248 };
          const n1 = { x: 250, y: 120 }, n1b = { x: 250, y: 248 };
          const n2 = { x: 420, y: 120 }, n2b = { x: 420, y: 248 };
          const n3 = { x: 625, y: 120 }, n3b = { x: 625, y: 248 };
          const t2 = { x: 420, y: 46 },  t3 = { x: 625, y: 46 };

          // Left DC Voltage Supply 24 V between a and b
          ctx.save();
          ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(64, 120); ctx.lineTo(64, 164);
          ctx.moveTo(64, 204); ctx.lineTo(64, 248);
          ctx.stroke();
          ctx.fillStyle = '#0F172A'; ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.arc(64, 184, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#F87171'; ctx.font = 'bold 14px system-ui, sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('+', 64, 179);
          ctx.fillStyle = '#38BDF8'; ctx.fillText('−', 64, 197);
          ctx.fillStyle = '#BAE6FD'; ctx.font = 'bold 11.5px system-ui, sans-serif'; ctx.textAlign = 'right';
          ctx.fillText('VS', 38, 180); ctx.fillStyle = '#FDE68A'; ctx.fillText('24 V', 38, 195);
          ctx.restore();

          if (step === 5) {
            const mT = { x: 340, y: 120 }, mB = { x: 340, y: 248 };
            drawWire(a, mT); drawWire(b, mB);
            drawResistorBetween(mT, mB, 'R_ab = 57.1 Ω', 'new', 'right');
            drawNode(a, true, 'a'); drawNode(b, true, 'b');
            return;
          }

          // Bottom rail b -> rightmost active branch (no dangling wire!)
          drawWire(b, step <= 2 ? n3b : (step === 3 ? n2b : n1b));

          // 52 Ohm resistor a -> n1
          drawResistorBetween(a, n1, '52 Ω', step === 4 ? 'highlight' : 'normal', 'top');

          if (step <= 2) {
            // Top wire n1 -> n2
            drawWire(n1, n2);
            // Vertical 10 Ohm & 15 Ohm
            drawResistorBetween(n1, n1b, '10 Ω', step === 2 ? 'highlight' : 'normal', 'left');
            drawResistorBetween(n2, n2b, '15 Ω', step === 2 ? 'highlight' : 'normal', 'left');
            if (step === 0) {
              // Top-right parallel 15 Ohm (t2..t3) & 30 Ohm (n2..n3) + vertical 24 Ohm (n3..n3b)
              drawWire(n2, t2); drawWire(n3, t3);
              drawResistorBetween(t2, t3, '15 Ω', 'highlight', 'top');
              drawResistorBetween(n2, n3, '30 Ω', 'highlight', 'bottom');
              drawResistorBetween(n3, n3b, '24 Ω', 'normal', 'right');
              drawNode(n3, false);
            } else if (step === 1) {
              // Ra = 10 Ohm (n2..n3) in series with 24 Ohm (n3..n3b)
              drawResistorBetween(n2, n3, 'Ra = 10 Ω', 'new', 'top');
              drawResistorBetween(n3, n3b, '24 Ω', 'highlight', 'right');
              drawNode(n3, false);
            } else if (step === 2) {
              // Rb = 34 Ohm vertical on right branch
              drawWire(n2, n3);
              drawResistorBetween(n3, n3b, 'Rb = 34 Ω', 'new', 'right');
            }
            drawNode(n2, false); drawNode(n2b, false);
          } else if (step === 3) {
            // Rc = 6 Ohm (vertical at n1) || Rb = 34 Ohm (vertical at n2)
            drawWire(n1, n2);
            drawResistorBetween(n1, n1b, 'Rc = 6 Ω', 'new', 'left');
            drawResistorBetween(n2, n2b, 'Rb = 34 Ω', 'highlight', 'right');
          } else if (step === 4) {
            // Only 52 Ohm + Rd = 5.1 Ohm left in series
            drawResistorBetween(n1, n1b, 'Rd = 5.1 Ω', 'new', 'right');
          }

          drawNode(a, true, 'a'); drawNode(b, true, 'b');
          drawNode(n1, false); drawNode(n1b, false);
        }

        function drawEx3Step() {
          // Source E vertically at x=240 between a(240,122) and b(240,248)
          const lT = { x: 74, y: 122 }, lB = { x: 74, y: 248 };
          const a  = { x: 240, y: 122 }, b  = { x: 240, y: 248 };
          const tA = { x: 240, y: 48 },  t1 = { x: 430, y: 48 };
          const n1 = { x: 430, y: 122 }, n1b = { x: 430, y: 248 };
          const n2 = { x: 625, y: 122 }, n2b = { x: 625, y: 248 };
          const p2 = { x: 565, y: 122 }, p2b = { x: 565, y: 248 };

          // Center DC Voltage Supply E = 15 V between a and b
          ctx.save();
          ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y); ctx.lineTo(a.x, 165);
          ctx.moveTo(a.x, 205); ctx.lineTo(b.x, b.y);
          ctx.stroke();
          ctx.fillStyle = '#0F172A'; ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.arc(a.x, 185, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#F87171'; ctx.font = 'bold 14px system-ui, sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('+', a.x, 180);
          ctx.fillStyle = '#38BDF8'; ctx.fillText('−', a.x, 198);
          ctx.fillStyle = '#BAE6FD'; ctx.font = 'bold 11px system-ui, sans-serif'; ctx.textAlign = 'right';
          ctx.fillText('E=15V', a.x - 25, 189);
          ctx.restore();

          if (step === 7) {
            // Final single resistor R_ab = 7.5 Ohm on right of E
            drawWire(a, n1); drawWire(b, n1b);
            drawResistorBetween(n1, n1b, 'R_ab = 7.5 Ω', 'new', 'right');
            drawNode(a, true, 'a', 'top-left'); drawNode(b, true, 'b', 'bot-left');
            return;
          }

          // LEFT BRANCH (steps 0..5: 10 Ohm + 5 Ohm; step 6: R_left = 15 Ohm)
          if (step <= 5) {
            drawWire(lT, lB);
            drawResistorBetween(lT, a, '10 Ω', step === 5 ? 'highlight' : 'normal', 'top');
            drawResistorBetween(lB, b, '5 Ω', step === 5 ? 'highlight' : 'normal', 'bottom');
          } else if (step === 6) {
            drawWire(lT, a); drawWire(lB, b);
            drawResistorBetween(lT, lB, 'R_left = 15 Ω', 'new', 'right');
          }

          // RIGHT NETWORK
          if (step <= 4) {
            drawWire(b, n1b);
            // Top-middle 90 Ohm || 10 Ohm (steps 0..3) -> Rd = 9 Ohm (step 4)
            if (step <= 3) {
              drawWire(a, tA); drawWire(n1, t1);
              drawResistorBetween(tA, t1, '90 Ω', step === 3 ? 'highlight' : 'normal', 'top');
              drawResistorBetween(a, n1, '10 Ω', step === 3 ? 'highlight' : 'normal', 'bottom');
            } else {
              drawResistorBetween(a, n1, 'Rd = 9 Ω', 'new', 'top');
            }

            // Vertical middle 12 Ohm (steps 0..2) -> Rc = 6 Ohm (steps 3..4)
            if (step <= 2) {
              drawResistorBetween(n1, n1b, '12 Ω', step === 2 ? 'highlight' : 'normal', 'left');
            } else {
              drawResistorBetween(n1, n1b, 'Rc = 6 Ω', step === 3 ? 'new' : 'highlight', 'right');
            }

            // Far-right section (steps 0..2) — clean 90° orthogonal reduction
            if (step === 0) {
              drawWire(n1b, n2b);
              drawResistorBetween(n1, n2, '9 Ω', 'normal', 'top');
              drawResistorBetween(n1b, n2, '12 Ω', 'highlight');
              drawResistorBetween(n2, n2b, '4 Ω', 'highlight', 'right');
              drawNode(n2, false);
            } else if (step === 1) {
              // 12 || 4 -> Ra = 3 Ohm cleanly vertical on right leg, in series with top 9 Ohm
              drawWire(n1b, n2b);
              drawResistorBetween(n1, n2, '9 Ω', 'highlight', 'top');
              drawResistorBetween(n2, n2b, 'Ra = 3 Ω', 'new', 'right');
              drawNode(n2, false);
            } else if (step === 2) {
              // 9 + Ra -> Rb = 12 Ohm cleanly vertical in parallel with middle 12 Ohm
              drawWire(n1, p2, 'new');
              drawWire(n1b, p2b, 'new');
              drawResistorBetween(p2, p2b, 'Rb = 12 Ω', 'new', 'right');
            }
            drawNode(n1, false); drawNode(n1b, false);
          } else {
            // Steps 5..6: Right side reduced to R_right = 15 Ohm
            drawWire(a, n1); drawWire(b, n1b);
            drawResistorBetween(n1, n1b, 'R_right = 15 Ω', step === 5 ? 'new' : 'highlight', 'right');
          }

          drawNode(a, true, 'a', 'top-left'); drawNode(b, true, 'b', 'bot-left');
        }

        function drawStep() {
          const W = cv.width, H = cv.height;
          ctx.clearRect(0, 0, W, H);
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(0, 0, W, H);

          // Legend top-right
          ctx.font = 'bold 10.5px system-ui, sans-serif';
          ctx.textAlign = 'right';
          ctx.fillStyle = '#FBBF24'; ctx.fillText('● Amber = Combining Next', W - 185, 22);
          ctx.fillStyle = '#4ADE80'; ctx.fillText('● Green = Newly Reduced', W - 16, 22);

          if (activeEx === 2) { drawEx2Step(); return; }
          if (activeEx === 3) { drawEx3Step(); return; }

          drawSupplyLeft('20 V');

          if (step === 9) {
            // Final Basic Single-Resistor Circuit between A and B
            const midTop = { x: 340, y: 72 }, midBot = { x: 340, y: 236 };
            drawWire(N.A, midTop);
            drawWire(N.B, midBot);
            drawResistorBetween(midTop, midBot, 'R_EQ = 10 Ω', 'new', 'right');
            drawNode(N.A, true, 'A');
            drawNode(N.B, true, 'B');
            return;
          }

          // Bottom wire B to NB
          drawWire(N.B, N.NB);

          // Left R1 (always present for steps 0..8)
          drawResistorBetween(N.A, N.N1, 'R1 = 6Ω', step === 8 ? 'highlight' : 'normal', 'top');

          // R2 (present steps 0..7; replaced by Rh at step 8)
          if (step <= 7) {
            drawResistorBetween(N.N1, N.NB, 'R2 = 8Ω', step === 7 ? 'highlight' : 'normal', 'left');
          } else if (step === 8) {
            drawResistorBetween(N.N1, N.NB, 'Rh = 4Ω', 'new', 'right');
          }

          // R3 (present steps 0..6; merged with Rf into vertical parallel Rg at step 7)
          if (step <= 6) {
            drawResistorBetween(N.N1, N.N2, 'R3 = 4Ω', step === 6 ? 'highlight' : 'normal', 'top');
          } else if (step === 7) {
            const gT = { x: 356, y: 72 }, gB = { x: 356, y: 236 };
            drawWire(N.N1, gT, 'new');
            drawWire(N.NB, gB, 'new');
            drawResistorBetween(gT, gB, 'Rg = 8Ω', 'new', 'right');
          }

          // R4 diagonal NB -> N2 (present steps 0..5; replaced by Rf at step 6)
          if (step <= 5) {
            drawResistorBetween(N.NB, N.N2, 'R4 = 8Ω', step === 5 ? 'highlight' : 'normal');
          } else if (step === 6) {
            drawResistorBetween(N.NB, N.N2, 'Rf = 4Ω', 'new');
          }

          // R5 bottom NB -> N3 (present steps 0..4; merged with Rd into orthogonal L-branch Re at step 5)
          if (step <= 4) {
            drawResistorBetween(N.NB, N.N3, 'R5 = 4Ω', step === 4 ? 'highlight' : 'normal', 'bottom');
          } else if (step === 5) {
            drawWire(N.NB, N.N3, 'new');
            drawResistorBetween(N.N2, N.N3, 'Re = 8Ω', 'new', 'right');
          }

          // R6 vertical N2 -> N3 (present steps 0..3; replaced by Rd at step 4)
          if (step <= 3) {
            drawResistorBetween(N.N2, N.N3, 'R6 = 6Ω', step === 3 ? 'highlight' : 'normal', 'left');
          } else if (step === 4) {
            drawResistorBetween(N.N2, N.N3, 'Rd = 4Ω', 'new', 'right');
          }

          // R7 bottom N3 -> N4 (present steps 0..2; merged with Rb into vertical parallel Rc at step 3)
          if (step <= 2) {
            drawResistorBetween(N.N3, N.N4, 'R7 = 8Ω', step === 2 ? 'highlight' : 'normal', 'bottom');
          } else if (step === 3) {
            const cT = { x: 556, y: 72 }, cB = { x: 556, y: 236 };
            drawWire(N.N2, cT, 'new');
            drawWire(N.N3, cB, 'new');
            drawResistorBetween(cT, cB, 'Rc = 12Ω', 'new', 'right');
          }

          // R9 diagonal N2 -> N4 (present steps 0..1; replaced by Rb at step 2)
          if (step <= 1) {
            drawResistorBetween(N.N2, N.N4, 'R9 = 6Ω', step === 1 ? 'highlight' : 'normal');
          } else if (step === 2) {
            drawResistorBetween(N.N2, N.N4, 'Rb = 4Ω', 'new');
          }

          // R8 & R10 (present at step 0; merged into orthogonal right-angle branch Ra at step 1)
          if (step === 0) {
            drawResistorBetween(N.N2, N.N5, 'R8 = 10Ω', 'highlight', 'top');
            drawResistorBetween(N.N5, N.N4, 'R10 = 2Ω', 'highlight', 'right');
          } else if (step === 1) {
            drawWire(N.N2, N.N5, 'new');
            drawResistorBetween(N.N5, N.N4, 'Ra = 12Ω', 'new', 'right');
          }

          // Draw active junction nodes
          drawNode(N.A, true, 'A');
          drawNode(N.B, true, 'B');
          drawNode(N.N1, false);
          drawNode(N.NB, false);
          if (step <= 6) drawNode(N.N2, false);
          if (step <= 4) drawNode(N.N3, false);
          if (step <= 2) drawNode(N.N4, false);
          if (step === 0) drawNode(N.N5, false);
        }

        function updateUI() {
          const STEPS = getSteps();
          const s = STEPS[step];
          if (btnPrev) btnPrev.disabled = step === 0;
          if (btnNext) {
            btnNext.disabled = step === STEPS.length - 1;
            const doneTxt = activeEx === 1 ? '✓ Completed (R_EQ = 10 Ω)' : (activeEx === 2 ? '✓ Completed (R_ab = 57.1 Ω)' : '✓ Completed (R_ab = 7.5 Ω)');
            btnNext.textContent = step === STEPS.length - 1 ? doneTxt : 'Next Step →';
          }
          if (badgeEl) badgeEl.textContent = 'Step ' + step + ' / ' + (STEPS.length - 1) + ' — ' + s.title;

          if (pillsEl) {
            pillsEl.innerHTML = STEPS.map((st, idx) => {
              const active = idx === step;
              const done = idx < step;
              const bg = active ? '#1F5FA8' : (done ? '#DCFCE7' : '#F1F5F9');
              const fg = active ? '#FFFFFF' : (done ? '#166534' : '#475569');
              const bd = active ? '#1F5FA8' : (done ? '#86EFAC' : '#CBD5E1');
              return '<button type="button" class="t1-rs-pill" data-s="' + idx + '" style="padding:3px 9px; border-radius:6px; border:1px solid ' + bd + '; background:' + bg + '; color:' + fg + '; font-size:0.75rem; font-weight:800; cursor:pointer;">' + (idx === 0 ? 'Start' : 'Step ' + idx) + '</button>';
            }).join('');
            pillsEl.querySelectorAll('.t1-rs-pill').forEach(b => {
              b.addEventListener('click', () => { step = parseInt(b.dataset.s, 10) || 0; updateUI(); });
            });
          }

          const tagColor = s.tag === 'SERIES' ? '#2563EB' : (s.tag === 'PARALLEL' ? '#D97706' : (s.tag === 'FINAL ANSWER' ? '#16A34A' : '#64748B'));
          panelEl.innerHTML =
            '<div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:0.45rem;">' +
            '<span style="background:' + tagColor + '; color:#FFF; padding:2px 8px; border-radius:999px; font-size:0.73rem; font-weight:800;">' + s.tag + '</span>' +
            '<strong style="color:#FFE6A8; font-size:0.94rem;">' + s.title + '</strong>' +
            '</div>' +
            '<div style="margin-bottom:0.45rem; color:#E2E8F0;">' + s.explain + '</div>' +
            '<div style="background:rgba(255,255,255,0.08); border-left:4px solid #38BDF8; padding:0.45rem 0.7rem; border-radius:6px; font-family:ui-monospace,Consolas,monospace; font-size:0.86rem; color:#F8FAFC; margin-bottom:0.4rem;">' + s.formula + '</div>' +
            '<div style="font-size:0.82rem; color:#86EFAC; font-weight:700;">' + s.result + '</div>';

          drawStep();
        }

        function switchEx(n) {
          activeEx = n;
          step = 0;
          [btnEx1, btnEx2, btnEx3].forEach((b, idx) => {
            if (!b) return;
            const on = (idx + 1) === n;
            b.style.background = on ? '#0B2A4A' : '#E2E8F0';
            b.style.color = on ? '#FFE6A8' : '#0B2A4A';
          });
          updateUI();
        }

        if (btnEx1) btnEx1.addEventListener('click', () => switchEx(1));
        if (btnEx2) btnEx2.addEventListener('click', () => switchEx(2));
        if (btnEx3) btnEx3.addEventListener('click', () => switchEx(3));
        if (btnPrev) btnPrev.addEventListener('click', () => { if (step > 0) { step--; updateUI(); } });
        if (btnNext) btnNext.addEventListener('click', () => { if (step < getSteps().length - 1) { step++; updateUI(); } });
        if (btnReset) btnReset.addEventListener('click', () => { step = 0; updateUI(); });
        updateUI();
      })();

      // ================================================================
      // LIVE ANIMATED COMPONENT PHYSICS (R, L, C) FOR DC COMPONENT LAB
      // ================================================================
      (function initDCComponentAnim() {
        const cv = document.getElementById('lab-rlc-anim-canvas');
        const selComp = document.getElementById('rlc-comp');
        const inpV = document.getElementById('rlc-vdc');
        const inpR = document.getElementById('rlc-r');
        const inpVal = document.getElementById('rlc-val');
        const titleEl = document.getElementById('rlc-anim-title');
        const btnReplay = document.getElementById('rlc-anim-replay');
        if (!cv || !cv.getContext || !selComp) return;
        const ctx = cv.getContext('2d');

        let simTau = 0; // 0..6 tau
        let flowPos = 0;
        let heatPhase = 0;
        let lastTs = 0;

        function resetAnim() { simTau = 0; }
        selComp.addEventListener('change', resetAnim);
        if (inpV) inpV.addEventListener('input', resetAnim);
        if (inpR) inpR.addEventListener('input', resetAnim);
        if (inpVal) inpVal.addEventListener('input', resetAnim);
        if (btnReplay) btnReplay.addEventListener('click', resetAnim);

        function ptLoop(u) {
          const x1 = 44, x2 = 396, y1 = 38, y2 = 126;
          const top = x2 - x1, side = y2 - y1, perim = 2 * (top + side);
          let d = ((u % 1) + 1) % 1 * perim;
          if (d < top) return { x: x1 + d, y: y1 };
          d -= top;
          if (d < side) return { x: x2, y: y1 + d };
          d -= side;
          if (d < top) return { x: x2 - d, y: y2 };
          d -= top;
          return { x: x1, y: y2 - d };
        }

        function render(ts) {
          if (!lastTs) lastTs = ts;
          const dt = Math.min(0.05, (ts - lastTs) / 1000);
          lastTs = ts;

          const comp = selComp.value || 'R';
          const V = Math.max(1, parseFloat(inpV && inpV.value) || 12);
          const R = Math.max(1, parseFloat(inpR && inpR.value) || 100);
          const val = Math.max(1, parseFloat(inpVal && inpVal.value) || 100);

          // Loop transient smoothly (resets automatically after pausing briefly at steady state)
          simTau += dt * 1.1;
          if (simTau > 7.8) simTau = 0;
          const tEff = Math.min(6, simTau);
          heatPhase += dt * 4;

          let iNorm = 1;
          if (comp === 'L') iNorm = 1 - Math.exp(-tEff);
          else if (comp === 'C') iNorm = Math.exp(-tEff);
          flowPos += dt * 0.36 * iNorm;

          if (titleEl) {
            if (comp === 'R') titleEl.textContent = '🎬 Live Animation: Resistor (R) — Constant Current & Heat';
            else if (comp === 'L') titleEl.textContent = '🎬 Live Animation: Inductor (L) — Expanding Magnetic Flux';
            else titleEl.textContent = '🎬 Live Animation: Capacitor (C) — Plate Charging → DC Blocked';
          }

          const W = cv.width, H = cv.height;
          ctx.clearRect(0, 0, W, H);
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(0, 0, W, H);

          // Wire loop
          ctx.strokeStyle = '#94A3B8';
          ctx.lineWidth = 2.2;
          ctx.strokeRect(44, 38, 352, 88);

          // Animated current particles
          for (let i = 0; i < 14; i++) {
            const pt = ptLoop(flowPos + i / 14);
            if (comp === 'C' && Math.abs(pt.y - 38) < 6 && pt.x > 206 && pt.x < 234) continue;
            ctx.fillStyle = comp === 'R' ? '#4ADE80' : (comp === 'L' ? '#38BDF8' : '#C084FC');
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 3.4, 0, Math.PI * 2);
            ctx.fill();
          }

          // DC Battery on left wire (x=44, y=82)
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(28, 62, 32, 40);
          ctx.strokeStyle = '#F87171'; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(31, 74); ctx.lineTo(57, 74); ctx.stroke();
          ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 4.2;
          ctx.beginPath(); ctx.moveTo(37, 88); ctx.lineTo(51, 88); ctx.stroke();
          ctx.fillStyle = '#FDE68A'; ctx.font = 'bold 10px system-ui, sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(V + 'V DC', 22, 85);

          // Component centered on top wire (x=220, y=38)
          const cx = 220, cy = 38;
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(cx - 48, cy - 20, 96, 40);

          if (comp === 'R') {
            // Physical 4-band resistor body + rising animated heat waves
            ctx.fillStyle = '#D97706';
            ctx.strokeStyle = '#FDE68A';
            ctx.lineWidth = 1.6;
            ctx.fillRect(cx - 38, cy - 11, 76, 22);
            ctx.strokeRect(cx - 38, cy - 11, 76, 22);
            // Color bands
            ['#78350F', '#0F172A', '#DC2626', '#FBBF24'].forEach((col, bi) => {
              ctx.fillStyle = col;
              ctx.fillRect(cx - 26 + bi * 16, cy - 10, 6, 20);
            });
            // Rising heat waves
            for (let w = -1; w <= 1; w++) {
              const hx = cx + w * 22;
              const offset = (heatPhase + w * 1.1) % 3;
              const alpha = Math.max(0, 1 - offset / 3);
              ctx.strokeStyle = 'rgba(251,146,60,' + alpha.toFixed(2) + ')';
              ctx.lineWidth = 1.8;
              ctx.beginPath();
              ctx.moveTo(hx, cy - 14 - offset * 5);
              ctx.quadraticCurveTo(hx + 5, cy - 18 - offset * 5, hx, cy - 23 - offset * 5);
              ctx.stroke();
            }
            ctx.fillStyle = '#FDE68A'; ctx.font = 'bold 10.5px system-ui, sans-serif'; ctx.textAlign = 'center';
            ctx.fillText('R = ' + R + ' Ω  (Constant I = ' + (V / R * 1000).toFixed(0) + ' mA • Heat)', cx, cy + 31);
          } else if (comp === 'L') {
            // Expanding magnetic flux rings around copper coil
            for (let ring = 1; ring <= 3; ring++) {
              ctx.save();
              ctx.strokeStyle = 'rgba(56,189,248,' + (iNorm * (0.65 - ring * 0.14)).toFixed(2) + ')';
              ctx.lineWidth = 1.6;
              ctx.setLineDash([4, 3]);
              ctx.beginPath();
              ctx.ellipse(cx, cy, 42 + ring * 10 * iNorm, 12 + ring * 8 * iNorm, 0, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }
            // Copper solenoid arcs
            ctx.strokeStyle = '#F59E0B';
            ctx.lineWidth = 3;
            ctx.beginPath();
            for (let k = 0; k < 5; k++) ctx.arc(cx - 32 + k * 16, cy, 8, Math.PI, 0, false);
            ctx.stroke();
            ctx.fillStyle = '#BAE6FD'; ctx.font = 'bold 10.5px system-ui, sans-serif'; ctx.textAlign = 'center';
            ctx.fillText('L = ' + val + ' mH  (Flux: ' + Math.round(iNorm * 100) + '% • i rising → steady)', cx, cy + 34);
          } else {
            // Parallel plates + accumulating +/- charges & purple E-field
            const qNorm = 1 - Math.exp(-tEff);
            ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(cx - 48, cy); ctx.lineTo(cx - 10, cy);
            ctx.moveTo(cx + 10, cy); ctx.lineTo(cx + 48, cy);
            ctx.stroke();
            ctx.fillStyle = 'rgba(192,132,252,' + (qNorm * 0.35).toFixed(2) + ')';
            ctx.fillRect(cx - 9, cy - 16, 18, 32);
            ctx.strokeStyle = '#C084FC'; ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.moveTo(cx - 10, cy - 17); ctx.lineTo(cx - 10, cy + 17);
            ctx.moveTo(cx + 10, cy - 17); ctx.lineTo(cx + 10, cy + 17);
            ctx.stroke();
            if (qNorm > 0.08) {
              ctx.font = 'bold 11px system-ui, sans-serif'; ctx.textAlign = 'center';
              ctx.fillStyle = '#F87171'; ctx.fillText('+', cx - 18, cy - 6); ctx.fillText('+', cx - 18, cy + 13);
              ctx.fillStyle = '#38BDF8'; ctx.fillText('−', cx + 18, cy - 6); ctx.fillText('−', cx + 18, cy + 13);
            }
            ctx.fillStyle = '#E9D5FF'; ctx.font = 'bold 10.5px system-ui, sans-serif'; ctx.textAlign = 'center';
            ctx.fillText('C = ' + val + ' µF  (Charge: ' + Math.round(qNorm * 100) + '% • ' + (qNorm > 0.96 ? 'DC Blocked!' : 'Charging...') + ')', cx, cy + 34);
          }

          // Bottom mini status bar
          ctx.fillStyle = '#CBD5E1';
          ctx.font = '10px system-ui, sans-serif';
          ctx.textAlign = 'center';
          const statusMsg = comp === 'R'
            ? 'Steady DC current flows immediately (v, i, p constant)'
            : (comp === 'L'
                ? (tEff < 4.5 ? 'Switch ON: Back-EMF slows i(t) while magnetic field builds...' : 'Steady DC (5τ): Flux full, L acts as short circuit!')
                : (tEff < 4.5 ? 'Switch ON: Surge current charges plates as vC(t) rises...' : 'Fully Charged (5τ): Current stops (i = 0 A, open circuit)!'));
          ctx.fillText(statusMsg, W / 2, H - 10);

          requestAnimationFrame(render);
        }

        requestAnimationFrame(render);
      })();
    });
  </script>
</body>
</html>`;

fs.writeFileSync(path.join(__dirname, '..', 'topic1.html'), html, 'utf8');
console.log('Generated topic1.html successfully.');
