const fs = require('fs');
const path = require('path');
const { getHead, getHeader, getFooter, calcStep, formatWorkedExample, formatSyncCard, formatSlideDeckBar, getCommonScripts } = require('./build_helpers');
const { topic3Html } = require('./extra_notes_sections');

function buildTorqueSpeedFigure() {
  const x0 = 108, xMax = 838, plotW = xMax - x0; // 730 px for 0..1500 rpm
  const y0 = 372, yTop = 66, plotH = y0 - yTop;  // 306 px for 0..300% T_FL
  const Ns = 1500, TflNm = 25.0;

  function torquePct(s) {
    if (s <= 0) return 0;
    const sm = 0.20, Tk = 260;
    const kloss = (2 * Tk) / (s / sm + sm / s);
    const deepBar = s > sm ? 50 * Math.pow((s - sm) / (1 - sm), 3) : 0;
    return kloss + deepBar;
  }
  const xOfNr = (nr) => +(x0 + (nr / Ns) * plotW).toFixed(1);
  const yOfPct = (tp) => +(y0 - (tp / 300) * plotH).toFixed(1);

  // Build 151-point exact curve path + soft area fill
  const pts = [];
  for (let i = 0; i <= 150; i++) {
    const nr = i * 10;
    const s = (Ns - nr) / Ns;
    const tp = torquePct(s);
    pts.push(`${i === 0 ? 'M' : 'L'}${xOfNr(nr)} ${yOfPct(tp)}`);
  }
  const curvePath = pts.join(' ');
  const areaPath = `${curvePath} L${xMax} ${y0} L${x0} ${y0} Z`;

  // Grid paths & axis ticks (drawn with <path> so schematic plate-short checks never misfire)
  const hGrid = [];
  const yLabels = [];
  for (let tp = 0; tp <= 300; tp += 50) {
    const y = yOfPct(tp);
    const nm = (tp / 100) * TflNm;
    if (tp > 0) {
      const isRated = tp === 100;
      hGrid.push(`<path d="M${x0} ${y} L${xMax} ${y}" fill="none" stroke="${isRated ? '#16A34A' : '#E2E8F0'}" stroke-width="${isRated ? '1.8' : '1.1'}" ${isRated ? 'stroke-dasharray="6,4"' : ''}/>`);
    }
    hGrid.push(`<path d="M${x0 - 6} ${y} L${x0} ${y}" fill="none" stroke="#0B2A4A" stroke-width="1.8"/>`);
    yLabels.push(`<text x="${x0 - 11}" y="${y + 4}" text-anchor="end" font-size="11.5" font-weight="${tp === 100 ? '800' : '700'}" fill="${tp === 100 ? '#15803D' : '#1E293B'}">${tp}% (${nm % 1 === 0 ? nm : nm.toFixed(1)} N·m)</text>`);
  }

  const vGrid = [];
  const xLabels = [];
  [0, 300, 600, 900, 1200, 1500].forEach(nr => {
    const x = xOfNr(nr);
    const s = ((Ns - nr) / Ns).toFixed(2);
    if (nr > 0) {
      const isPeak = nr === 1200;
      vGrid.push(`<path d="M${x} ${yTop} L${x} ${y0}" fill="none" stroke="${isPeak ? '#F59E0B' : '#E2E8F0'}" stroke-width="${isPeak ? '1.5' : '1.1'}" ${isPeak ? 'stroke-dasharray="5,4"' : ''}/>`);
    }
    vGrid.push(`<path d="M${x} ${y0} L${x} ${y0 + 6}" fill="none" stroke="#0B2A4A" stroke-width="1.8"/>`);
    xLabels.push(`<text x="${x}" y="${y0 + 21}" text-anchor="middle" font-size="12" font-weight="800" fill="#0B2A4A">${nr === 1500 ? '1500 (Nₛ)' : nr}</text>`);
    xLabels.push(`<text x="${x}" y="${y0 + 40}" text-anchor="middle" font-size="11" font-weight="700" fill="#475569">s = ${s}</text>`);
  });

  const xFlMin = xOfNr(1410), xFlMax = xOfNr(1470); // s = 6%..2%
  const xFl = xOfNr(1440), yFl = yOfPct(100);        // 1440 rpm, 100% (25 N·m)
  const xPull = xOfNr(225), yPull = yOfPct(torquePct(0.85));
  const xPeak = xOfNr(1200), yPeak = yOfPct(260);
  const yStart = yOfPct(150);

  return `
          <div class="diagram-frame" style="padding:1.15rem 1.25rem;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.65rem; padding:0.55rem 0.8rem; background:#F8FAFC; border:1px solid #CBD5E1; border-radius:9px; text-align:left;">
              <div id="t3-ts-readout" style="font-size:0.84rem; font-weight:700; color:#0B2A4A; line-height:1.45;">
                🎯 <strong>Interactive Probe (Click / Drag Curve):</strong>
                <span style="color:#1F5FA8;">N<sub>r</sub> = 1440 rpm</span> &bull;
                <span style="color:#475569;">Slip s = 0.040 (4.0%)</span> &bull;
                <span style="color:#15803D;">Torque T = 100.0% T<sub>FL</sub> (25.0 N&middot;m)</span> &bull;
                <span style="background:#DCFCE7; color:#166534; padding:1px 7px; border-radius:999px; font-size:0.76rem;">Rated Full-Load (Stable)</span>
              </div>
              <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
                <button type="button" class="t3-ts-preset" data-nr="0" style="padding:3px 8px; border-radius:6px; border:1px solid #FCA5A5; background:#FEF2F2; color:#991B1B; font-size:0.74rem; font-weight:800; cursor:pointer;">Start (s=1)</button>
                <button type="button" class="t3-ts-preset" data-nr="1200" style="padding:3px 8px; border-radius:6px; border:1px solid #FCD34D; background:#FFFBEB; color:#92400E; font-size:0.74rem; font-weight:800; cursor:pointer;">Max Torque (s=0.20)</button>
                <button type="button" class="t3-ts-preset" data-nr="1440" style="padding:3px 8px; border-radius:6px; border:1px solid #86EFAC; background:#DCFCE7; color:#166534; font-size:0.74rem; font-weight:800; cursor:pointer;">Full-Load (s=4%)</button>
                <button type="button" class="t3-ts-preset" data-nr="1500" style="padding:3px 8px; border-radius:6px; border:1px solid #CBD5E1; background:#F1F5F9; color:#0B2A4A; font-size:0.74rem; font-weight:800; cursor:pointer;">Sync N<sub>s</sub> (s=0)</button>
              </div>
            </div>

            <svg id="t3-ts-svg" viewBox="0 0 960 478" width="100%" style="width:100%; max-width:980px; height:auto; display:block; margin:0 auto; cursor:crosshair; touch-action:none; user-select:none;" role="img" aria-label="3-Phase Induction Motor Torque-Speed Characteristic Curve (4-Pole, 50 Hz, Ns = 1500 rpm)">
              <rect x="0" y="0" width="960" height="478" rx="10" fill="#FFFFFF"/>

              <!-- Top Operating Region Header Strips -->
              <rect x="${x0 + 2}" y="34" width="${xPeak - x0 - 4}" height="22" rx="5" fill="#FEF3C7" stroke="#F59E0B" stroke-width="1"/>
              <text x="${((x0 + xPeak) / 2).toFixed(1)}" y="49" text-anchor="middle" font-size="11" font-weight="800" fill="#92400E">Acceleration Zone (Unstable Slope: s = 1.00 → 0.20)</text>
              <rect x="${xPeak + 2}" y="34" width="${xMax - xPeak - 2}" height="22" rx="5" fill="#DCFCE7" stroke="#16A34A" stroke-width="1"/>
              <text x="${((xPeak + xMax) / 2).toFixed(1)}" y="49" text-anchor="middle" font-size="10.8" font-weight="800" fill="#166534">Stable Working Zone</text>

              <!-- Gridlines & Ticks -->
              ${vGrid.join('\n              ')}
              ${hGrid.join('\n              ')}

              <!-- Shaded Full-Load Operating Band (s = 2% to 6%, 1410 to 1470 rpm) -->
              <rect x="${xFlMin}" y="${yOfPct(150)}" width="${(xFlMax - xFlMin).toFixed(1)}" height="${(y0 - yOfPct(150)).toFixed(1)}" fill="rgba(22,163,74,0.16)" stroke="#16A34A" stroke-width="1.4" stroke-dasharray="4,3"/>

              <!-- Soft Area Under Torque-Speed Curve -->
              <path d="${areaPath}" fill="rgba(31,95,168,0.07)"/>

              <!-- Orthogonal Y-Axis & X-Axis with Explicit Arrowheads (y & x) -->
              <path d="M${x0} ${y0} L${x0} 20" fill="none" stroke="#0B2A4A" stroke-width="2.4"/>
              <polygon points="${x0},11 ${x0 - 5.5},23 ${x0 + 5.5},23" fill="#0B2A4A"/>
              <text x="${x0 - 14}" y="21" text-anchor="end" font-size="12.5" font-weight="800" font-style="italic" fill="#0B2A4A">y (T)</text>

              <path d="M${x0} ${y0} L896 ${y0}" fill="none" stroke="#0B2A4A" stroke-width="2.4"/>
              <polygon points="906,${y0} 894,${y0 - 5.5} 894,${y0 + 5.5}" fill="#0B2A4A"/>
              <text x="913" y="${y0 + 4}" text-anchor="start" font-size="12.5" font-weight="800" font-style="italic" fill="#0B2A4A">x (Nᵣ)</text>

              <!-- Axis Tick Labels & Titles -->
              ${yLabels.join('\n              ')}
              <rect x="${x0 - 34}" y="${y0 + 28}" width="${plotW + 76}" height="17" rx="4" fill="#F1F5F9"/>
              ${xLabels.join('\n              ')}
              <text x="18" y="${((y0 + yTop) / 2).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="800" fill="#0B2A4A" transform="rotate(-90 18 ${((y0 + yTop) / 2).toFixed(1)})">Motor Torque T (% Rated T_FL  &amp;  N·m)</text>
              <text x="${((x0 + xMax) / 2).toFixed(1)}" y="442" text-anchor="middle" font-size="13" font-weight="800" fill="#0B2A4A">Rotor Speed Nᵣ (rpm)  →   [4-Pole, 50 Hz Motor: Nₛ = 1500 rpm]</text>
              <text x="${((x0 + xMax) / 2).toFixed(1)}" y="462" text-anchor="middle" font-size="11.5" font-weight="700" fill="#475569">Slip s = (Nₛ − Nᵣ) / Nₛ decreases from 1.00 (Locked Rotor) to 0.00 (Synchronous Speed)</text>

              <!-- Rated Load Torque Reference Label -->
              <text x="${x0 + 10}" y="${yFl - 6}" text-anchor="start" font-size="10.8" font-weight="800" fill="#15803D">Rated Load Torque T_FL = 100% (25.0 N·m)</text>

              <!-- Main Induction Motor Torque-Speed Characteristic Curve -->
              <path d="${curvePath}" fill="none" stroke="#1F5FA8" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>

              <!-- Leader Lines & Collision-Free Callout Boxes -->
              <!-- 1. Starting Torque (Nr = 0, s = 1.00, T = 150%) -->
              <path d="M132 188 L${x0 + 3} ${yStart - 4}" fill="none" stroke="#DC2626" stroke-width="1.6"/>
              <rect x="124" y="142" width="234" height="46" rx="7" fill="#FEF2F2" stroke="#DC2626" stroke-width="1.4"/>
              <text x="134" y="161" font-size="11.5" font-weight="800" fill="#991B1B">Starting Torque T = 150% (37.5 N·m)</text>
              <text x="134" y="178" font-size="10.6" font-weight="700" fill="#7F1D1D">Locked Rotor: Nᵣ = 0 rpm, Slip s = 1.00</text>

              <!-- 2. Pull-Up Torque (Nr = 225, s = 0.85, T = 143%) -->
              <path d="M${xPull} 288 L${xPull} ${yPull + 7}" fill="none" stroke="#6D28D9" stroke-width="1.4" stroke-dasharray="3,2"/>
              <rect x="138" y="288" width="212" height="32" rx="6" fill="#F5F3FF" stroke="#7C3AED" stroke-width="1.2"/>
              <text x="244" y="308" text-anchor="middle" font-size="10.8" font-weight="800" fill="#5B21B6">Pull-Up Dip ≈ 143% (35.7 N·m)</text>

              <!-- 3. Breakdown / Maximum Torque (Nr = 1200, s = 0.20, T = 260%) -->
              <path d="M610 95 L${xPeak - 7} ${yPeak}" fill="none" stroke="#D97706" stroke-width="1.6"/>
              <rect x="364" y="72" width="246" height="46" rx="7" fill="#FFFBEB" stroke="#D97706" stroke-width="1.4"/>
              <text x="374" y="91" font-size="11.5" font-weight="800" fill="#92400E">Breakdown / Max Torque = 260% (65 N·m)</text>
              <text x="374" y="108" font-size="10.6" font-weight="700" fill="#B45309">Pull-out peak at Nᵣ = 1200 rpm (s = 0.20)</text>

              <!-- 4. Normal Full-Load Operating Point (Nr = 1440, s = 0.04, T = 100%) -->
              <path d="M680 242 L${xFl - 7} ${yFl - 2}" fill="none" stroke="#16A34A" stroke-width="1.6"/>
              <rect x="442" y="216" width="238" height="46" rx="7" fill="#F0FDF4" stroke="#16A34A" stroke-width="1.4"/>
              <text x="452" y="235" font-size="11.5" font-weight="800" fill="#166534">Full-Load Zone (s = 2%–6%)</text>
              <text x="452" y="252" font-size="10.6" font-weight="700" fill="#15803D">Rated: Nᵣ = 1440 rpm (s = 4%), T = 25 N·m</text>

              <!-- 5. Synchronous Speed (Ns = 1500 rpm, s = 0.00, T = 0) -->
              <path d="M852 138 L${xMax + 2} ${y0 - 7}" fill="none" stroke="#0B2A4A" stroke-width="1.5" stroke-dasharray="4,3"/>
              <rect x="766" y="92" width="184" height="46" rx="7" fill="#F8FAFC" stroke="#0B2A4A" stroke-width="1.4"/>
              <text x="775" y="111" font-size="11.2" font-weight="800" fill="#0B2A4A">Sync Speed Nₛ = 1500 rpm</text>
              <text x="775" y="128" font-size="10.5" font-weight="700" fill="#334155">s = 0.00  →  Torque T = 0 N·m</text>

              <!-- Key Operating Point Markers -->
              <circle cx="${x0}" cy="${yStart}" r="6" fill="#DC2626" stroke="#FFFFFF" stroke-width="2"/>
              <circle cx="${xPull}" cy="${yPull}" r="5" fill="#7C3AED" stroke="#FFFFFF" stroke-width="1.8"/>
              <circle cx="${xPeak}" cy="${yPeak}" r="6.5" fill="#D97706" stroke="#FFFFFF" stroke-width="2"/>
              <circle cx="${xFl}" cy="${yFl}" r="6.5" fill="#16A34A" stroke="#FFFFFF" stroke-width="2"/>
              <circle cx="${xMax}" cy="${y0}" r="6" fill="#0B2A4A" stroke="#FFFFFF" stroke-width="2"/>

              <!-- Live Interactive Probe Crosshair & Marker -->
              <path id="t3-ts-probe-v" d="M${xFl} ${yTop} L${xFl} ${y0}" fill="none" stroke="#0EA5E9" stroke-width="1.7" stroke-dasharray="4,3"/>
              <path id="t3-ts-probe-h" d="M${x0} ${yFl} L${xFl} ${yFl}" fill="none" stroke="#0EA5E9" stroke-width="1.5" stroke-dasharray="4,3"/>
              <circle id="t3-ts-probe-dot" cx="${xFl}" cy="${yFl}" r="7.5" fill="#0EA5E9" stroke="#FFFFFF" stroke-width="2.4"/>
            </svg>
            <div class="diagram-caption">Figure 3.3: Enlarged 3-phase squirrel-cage induction motor Torque&ndash;Speed characteristic curve (4-pole, 50 Hz, <em>N<sub>s</sub></em> = 1500 rpm, Rated <em>T<sub>FL</sub></em> = 25.0 N&middot;m) showing Starting Torque (<em>s</em> = 1.00), Pull-Up Dip, Breakdown / Max Torque (<em>s</em> = 0.20), normal Full-Load operating zone (<em>s</em> = 2%&ndash;6%), and zero torque at Synchronous Speed <em>N<sub>s</sub></em> (<em>s</em> = 0). Click or drag anywhere along the graph to inspect live values.</div>
          </div>`;
}

const topic3Quiz = [
  {
    tag: "3.1",
    question: "Which type of electric motor rotates in precise discrete angular steps in response to digital input pulses, making it popular in 3D printers and CNC stages?",
    options: ["Squirrel-cage induction motor", "Stepper motor", "Synchronous AC generator", "Universal AC motor"],
    correct: 1,
    explanation: "A stepper motor divides a full 360° revolution into discrete steps (e.g., 1.8°/step = 200 steps/rev) for open-loop positioning."
  },
  {
    tag: "3.1",
    question: "What distinguishes a Servo Motor from a standard DC or stepper motor?",
    options: [
      "It has no stator windings",
      "It incorporates a closed-loop feedback sensor (encoder/potentiometer) to precisely control position, speed, or torque",
      "It can only run at 50 Hz mains frequency",
      "It uses permanent slip rings instead of a controller"
    ],
    correct: 1,
    explanation: "A servo motor uses continuous position/velocity feedback so its controller corrects any error against the target setpoint."
  },
  {
    tag: "3.2",
    question: "What is the primary function of the commutator in a brushed DC motor?",
    options: [
      "To reduce friction on the rotating shaft",
      "To periodically reverse armature current direction every half-turn so torque remains unidirectional",
      "To convert mechanical speed into AC frequency",
      "To cool the stator core"
    ],
    correct: 1,
    explanation: "The split-ring commutator acts as a mechanical rectifier/reversing switch, keeping rotational torque in the same direction."
  },
  {
    tag: "3.2",
    question: "Which component transfers electrical current to a rotating coil WITHOUT reversing current polarity (used in AC generators/wound-rotor AC motors)?",
    options: ["Commutator", "Slip ring", "Ball bearing", "Laminated stator"],
    correct: 1,
    explanation: "Continuous circular slip rings maintain uninterrupted sliding electrical contact without reversing current direction."
  },
  {
    tag: "3.3",
    question: "Which hand rule is used to determine the direction of FORCE (motion) on a current-carrying conductor inside a motor?",
    options: ["Fleming's Right-Hand Rule", "Fleming's Left-Hand Rule", "Right-Hand Solenoid Rule", "Lenz's Rule"],
    correct: 1,
    explanation: "Fleming's Left-Hand Rule applies to MOTORS (Force = Thumb, Field B = First finger, Current I = Second finger). Right-Hand Rule applies to GENERATORS."
  },
  {
    tag: "3.3",
    question: "An electric motor draws 5.0 kW of electrical input power and delivers 4.25 kW of mechanical shaft output power. What is its efficiency &eta;?",
    options: ["75%", "80%", "85%", "90%"],
    correct: 2,
    explanation: "η = (P_out / P_in) × 100% = (4.25 / 5.0) × 100% = 85.0%."
  },
  {
    tag: "3.4",
    question: "Calculate the synchronous speed N_s of a 4-pole, 3-phase induction motor connected to Malaysia's 50 Hz AC supply.",
    options: ["1000 rpm", "1440 rpm", "1500 rpm", "3000 rpm"],
    correct: 2,
    explanation: "N_s = 120 × f / P = (120 × 50) / 4 = 6000 / 4 = 1500 rpm."
  },
  {
    tag: "3.4",
    question: "A 4-pole, 50 Hz induction motor runs at a full-load rotor speed of 1440 rpm. What is its percentage slip?",
    options: ["2.0%", "4.0%", "5.0%", "6.0%"],
    correct: 1,
    explanation: "N_s = 1500 rpm. %s = [(N_s - N_r) / N_s] × 100% = [(1500 - 1440) / 1500] × 100% = (60 / 1500) × 100% = 4.0%."
  },
  {
    tag: "3.4",
    question: "If a 50 Hz induction motor operates with a slip of 4% (s = 0.04), what is the rotor current frequency f_r?",
    options: ["2.0 Hz", "4.0 Hz", "48.0 Hz", "50.0 Hz"],
    correct: 0,
    explanation: "Rotor frequency f_r = s × f = 0.04 × 50 Hz = 2.0 Hz."
  },
  {
    tag: "3.4",
    question: "Why can a 3-phase induction motor NEVER run at exactly synchronous speed (s = 0) under load?",
    options: [
      "Because the bearings overheat at synchronous speed",
      "Because at N_r = N_s there is zero relative motion between stator flux and rotor bars, so zero rotor EMF and zero torque are induced",
      "Because slip rings disconnect at synchronous speed",
      "Because supply frequency drops to zero"
    ],
    correct: 1,
    explanation: "Induction motors rely on Faraday's Law: relative cutting of stator rotating magnetic field by rotor bars is required to induce rotor current and torque."
  }
];

const html = `${getHead('Topic 3.0: Motor & Generator')}
<body>
  ${getHeader('topic3')}

  <div class="page-wrapper">
    <aside class="sidebar">
      <div class="sidebar-title"><span>Topic 3 Contents</span></div>
      <div class="sidebar-progress">
        <div class="progress-header"><span>Topic 3 Progress</span><span id="progress-text-3">0%</span></div>
        <div class="progress-bar-bg"><div id="progress-bar-3" class="progress-bar-fill"></div></div>
      </div>
      <ul class="toc-list">
        <li class="toc-item"><div class="toc-link-wrapper"><input type="checkbox" id="toc-chk-sec-3-1" class="section-chk" data-topic="3" data-section="sec-3-1"><a href="#sec-3-1" class="toc-link">3.1 Types of Generators &amp; Motors</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><input type="checkbox" id="toc-chk-sec-3-2" class="section-chk" data-topic="3" data-section="sec-3-2"><a href="#sec-3-2" class="toc-link">3.2 Basic Machine Components</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><input type="checkbox" id="toc-chk-sec-3-3" class="section-chk" data-topic="3" data-section="sec-3-3"><a href="#sec-3-3" class="toc-link">3.3 Operating Principles, Fleming's Rules &amp; DC vs AC</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><input type="checkbox" id="toc-chk-sec-3-4" class="section-chk" data-topic="3" data-section="sec-3-4"><a href="#sec-3-4" class="toc-link">3.4 Synchronous Speed, Slip, Rotor Speed &amp; Frequency</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><a href="#sec-starters" class="toc-link">3.5 Motor Starters: DOL vs Star–Delta (Y–&Delta;)</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><a href="#sec-vfd" class="toc-link">3.6 Variable Frequency Drive (VFD) &amp; Affinity Laws</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><input type="checkbox" id="toc-chk-sec-3-sim" class="section-chk" data-topic="3" data-section="sec-3-sim"><a href="#sec-3-sim" class="toc-link">⚡ Induction Motor Slip &amp; Speed Simulator</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><a href="#sec-tut-3-1" class="toc-link">📋 Tutorial 3.1 (Timed Assessment)</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><input type="checkbox" id="toc-chk-sec-3-quiz" class="section-chk" data-topic="3" data-section="sec-3-quiz"><a href="#sec-3-quiz" class="toc-link">📝 Reinforcement Quiz (10 Qs)</a></div></li>
      </ul>
    </aside>

    <main class="content-area">
      <div class="topic-header">
        <span class="topic-badge">Topic 3.0 • W7–W10 • 7h Lecture, 3h Tutorial • Test 2</span>
        <h1 class="topic-title">Motor &amp; Generator</h1>
        <p class="topic-meta">Aligned to <strong>CLO1 (C3, PLO1)</strong>: Understand electrical machine construction, operating principles, and induction motor speed/slip calculations.</p>
      </div>
      ${formatSlideDeckBar('topic3', 'DJJ20263_Topic_3_Motor_Generator.pdf', 'Topic 3.0 – Motor & Generator')}

      <!-- SECTION 3.1 -->
      <section id="sec-3-1" class="topic-section open">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">3.1 Definitions of Generator &amp; Electric Motors <span class="auth-badge badge-official">Official Syllabus</span></h2>
          </div>
          <label class="section-done-control"><input type="checkbox" class="section-chk" data-topic="3" data-section="sec-3-1"><span>Mark as done</span></label>
        </div>
        <div class="section-body">
          <div class="eet-table-wrap">
            <table class="eet-table">
              <thead><tr><th>Visual Illustration</th><th>Machine Type</th><th>Definition &amp; Core Operating Characteristic</th><th>Common Engineering Applications</th><th>YouTube Video</th></tr></thead>
              <tbody>
                <tr>
                  <td>
                    <div class="diagram-frame" style="margin:0; padding:0.35rem; min-width:142px;">
                      <svg viewBox="0 0 140 86" width="136" height="84" role="img" aria-label="Electrical Generator Visual">
                        <rect x="6" y="20" width="22" height="44" rx="4" fill="#DC2626"/>
                        <text x="17" y="46" text-anchor="middle" font-size="12" font-weight="800" fill="#FFF">N</text>
                        <rect x="112" y="20" width="22" height="44" rx="4" fill="#1F5FA8"/>
                        <text x="123" y="46" text-anchor="middle" font-size="12" font-weight="800" fill="#FFF">S</text>
                        <rect x="48" y="24" width="44" height="36" rx="6" fill="#FEF3C7" stroke="#D97706" stroke-width="2"/>
                        <path d="M56 42 Q63 32 70 42 T84 42" fill="none" stroke="#0B2A4A" stroke-width="2.2"/>
                        <text x="70" y="14" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0B2A4A">Spin &rarr; EMF</text>
                        <text x="70" y="78" text-anchor="middle" font-size="8.2" font-weight="700" fill="#16A34A">Mech &rarr; Elec</text>
                      </svg>
                    </div>
                  </td>
                  <td><strong>Generator</strong></td>
                  <td>Electromechanical machine converting <em>mechanical</em> energy into <em>electrical</em> energy via electromagnetic induction.</td>
                  <td>Power stations, backup diesel gensets, industrial standby power.</td>
                  <td><a href="https://youtu.be/AWpOdWROBuI" target="_blank" rel="noopener noreferrer" class="sim-btn" style="background:#DC2626; color:#FFF; text-decoration:none; font-size:0.76rem; padding:5px 10px; display:inline-block; white-space:nowrap;">▶ Watch Video</a></td>
                </tr>
                <tr>
                  <td>
                    <div class="diagram-frame" style="margin:0; padding:0.35rem; min-width:142px;">
                      <svg viewBox="0 0 140 86" width="136" height="84" role="img" aria-label="Automotive Alternator AC Generator and Rectifier Visual">
                        <circle cx="34" cy="42" r="19" fill="#E2E8F0" stroke="#0B2A4A" stroke-width="2.2"/>
                        <circle cx="34" cy="42" r="8" fill="#1F5FA8"/>
                        <text x="34" y="45" text-anchor="middle" font-size="7.5" font-weight="800" fill="#FFF">3&phi;</text>
                        <path d="M54 42 L70 42" stroke="#D97706" stroke-width="2.2"/>
                        <rect x="70" y="28" width="28" height="28" rx="4" fill="#FEF3C7" stroke="#B45309" stroke-width="1.8"/>
                        <text x="84" y="40" text-anchor="middle" font-size="7.5" font-weight="800" fill="#92400E">Diode</text>
                        <text x="84" y="50" text-anchor="middle" font-size="7.2" font-weight="800" fill="#92400E">Bridge</text>
                        <path d="M98 42 L108 42" stroke="#16A34A" stroke-width="2.2"/>
                        <rect x="108" y="29" width="24" height="26" rx="3" fill="#DCFCE7" stroke="#166534" stroke-width="1.8"/>
                        <text x="120" y="45" text-anchor="middle" font-size="8" font-weight="800" fill="#166534">12V</text>
                        <text x="70" y="13" text-anchor="middle" font-size="8.2" font-weight="800" fill="#0B2A4A">Belt &rarr; AC &rarr; DC</text>
                        <text x="70" y="79" text-anchor="middle" font-size="8.2" font-weight="700" fill="#1F5FA8">Vehicle Charging</text>
                      </svg>
                    </div>
                  </td>
                  <td><strong>Alternator</strong> <span class="auth-badge badge-supp">Automotive</span></td>
                  <td>Synchronous AC generator driven by an engine belt; generates 3-phase AC in stationary stator coils, then converts it to DC via an internal diode rectifier &amp; voltage regulator.</td>
                  <td>Cars, motorcycles, trucks &amp; heavy machinery (charges 12 V / 24 V battery &amp; powers vehicle electronics).</td>
                  <td><a href="https://youtu.be/tiKH48EMgKE" target="_blank" rel="noopener noreferrer" class="sim-btn" style="background:#DC2626; color:#FFF; text-decoration:none; font-size:0.76rem; padding:5px 10px; display:inline-block; white-space:nowrap;">▶ Watch Video</a></td>
                </tr>
                <tr>
                  <td>
                    <div class="diagram-frame" style="margin:0; padding:0.35rem; min-width:142px;">
                      <svg viewBox="0 0 140 86" width="136" height="84" role="img" aria-label="Brushed DC Motor Visual">
                        <rect x="10" y="22" width="20" height="40" rx="3" fill="#DC2626"/>
                        <text x="20" y="46" text-anchor="middle" font-size="11" font-weight="800" fill="#FFF">N</text>
                        <rect x="110" y="22" width="20" height="40" rx="3" fill="#1F5FA8"/>
                        <text x="120" y="46" text-anchor="middle" font-size="11" font-weight="800" fill="#FFF">S</text>
                        <circle cx="70" cy="42" r="21" fill="#FDE68A" stroke="#0B2A4A" stroke-width="2"/>
                        <line x1="70" y1="21" x2="70" y2="63" stroke="#FFF" stroke-width="2.5"/>
                        <rect x="40" y="36" width="8" height="12" fill="#334155"/>
                        <rect x="92" y="36" width="8" height="12" fill="#334155"/>
                        <text x="70" y="13" text-anchor="middle" font-size="8.2" font-weight="800" fill="#0B2A4A">Brushes + Split Ring</text>
                        <text x="70" y="78" text-anchor="middle" font-size="8.2" font-weight="700" fill="#B45309">DC &rarr; Torque</text>
                      </svg>
                    </div>
                  </td>
                  <td><strong>DC Motor</strong></td>
                  <td>Converts DC electrical power into mechanical rotation using magnetic interaction with armature current (easy speed control).</td>
                  <td>Cordless drills, EV traction, conveyors, car starters.</td>
                  <td><a href="https://youtu.be/LAtPHANEfQo" target="_blank" rel="noopener noreferrer" class="sim-btn" style="background:#DC2626; color:#FFF; text-decoration:none; font-size:0.76rem; padding:5px 10px; display:inline-block; white-space:nowrap;">▶ Watch Video</a></td>
                </tr>
                <tr>
                  <td>
                    <div class="diagram-frame" style="margin:0; padding:0.35rem; min-width:142px;">
                      <svg viewBox="0 0 140 86" width="136" height="84" role="img" aria-label="AC Motor Visual">
                        <circle cx="70" cy="42" r="27" fill="#DBEAFE" stroke="#1F5FA8" stroke-width="2.5"/>
                        <circle cx="70" cy="42" r="14" fill="#FFF" stroke="#0B2A4A" stroke-width="2"/>
                        <path d="M12 42 Q19 30 26 42 T40 42" fill="none" stroke="#DC2626" stroke-width="2.2"/>
                        <text x="70" y="45" text-anchor="middle" font-size="9" font-weight="800" fill="#0B2A4A">AC</text>
                        <text x="70" y="11" text-anchor="middle" font-size="8.2" font-weight="800" fill="#0B2A4A">50 Hz Stator RMF</text>
                        <text x="70" y="80" text-anchor="middle" font-size="8.2" font-weight="700" fill="#1F5FA8">AC &rarr; Rotation</text>
                      </svg>
                    </div>
                  </td>
                  <td><strong>AC Motor</strong></td>
                  <td>Driven by alternating current (single-phase or three-phase); rugged, low-maintenance industrial workhorse.</td>
                  <td>Pumps, HVAC fans, factory compressors, lathes.</td>
                  <td><a href="https://youtu.be/xtVzj9Au63k" target="_blank" rel="noopener noreferrer" class="sim-btn" style="background:#DC2626; color:#FFF; text-decoration:none; font-size:0.76rem; padding:5px 10px; display:inline-block; white-space:nowrap;">▶ Watch Video</a></td>
                </tr>
                <tr>
                  <td>
                    <div class="diagram-frame" style="margin:0; padding:0.35rem; min-width:142px;">
                      <svg viewBox="0 0 140 86" width="136" height="84" role="img" aria-label="3-Phase Squirrel-Cage Induction Motor Visual">
                        <circle cx="70" cy="42" r="27" fill="#E0F2FE" stroke="#0B2A4A" stroke-width="2.2"/>
                        <circle cx="70" cy="42" r="16" fill="#CBD5E1" stroke="#334155" stroke-width="1.8"/>
                        <circle cx="70" cy="28" r="2.6" fill="#D97706"/><circle cx="84" cy="42" r="2.6" fill="#D97706"/>
                        <circle cx="70" cy="56" r="2.6" fill="#D97706"/><circle cx="56" cy="42" r="2.6" fill="#D97706"/>
                        <circle cx="80" cy="32" r="2.6" fill="#D97706"/><circle cx="60" cy="52" r="2.6" fill="#D97706"/>
                        <circle cx="60" cy="32" r="2.6" fill="#D97706"/><circle cx="80" cy="52" r="2.6" fill="#D97706"/>
                        <text x="70" y="11" text-anchor="middle" font-size="8.2" font-weight="800" fill="#0B2A4A">Squirrel-Cage Bars</text>
                        <text x="70" y="80" text-anchor="middle" font-size="8.2" font-weight="700" fill="#16A34A">N_r &lt; N_s (Slip)</text>
                      </svg>
                    </div>
                  </td>
                  <td><strong>Induction Motor</strong></td>
                  <td>Asynchronous AC motor where rotor current is induced magnetically by the stator's rotating field (no rotor brushes needed in squirrel-cage type).</td>
                  <td>90%+ of industrial drives, escalators, workshop machinery.</td>
                  <td><a href="https://youtu.be/AQqyGNOP_3o" target="_blank" rel="noopener noreferrer" class="sim-btn" style="background:#DC2626; color:#FFF; text-decoration:none; font-size:0.76rem; padding:5px 10px; display:inline-block; white-space:nowrap;">▶ Watch Video</a></td>
                </tr>
                <tr>
                  <td>
                    <div class="diagram-frame" style="margin:0; padding:0.35rem; min-width:142px;">
                      <svg viewBox="0 0 140 86" width="136" height="84" role="img" aria-label="Synchronous Motor Visual">
                        <circle cx="70" cy="42" r="27" fill="#EFF6FF" stroke="#1F5FA8" stroke-width="2.2" stroke-dasharray="5,3"/>
                        <rect x="52" y="34" width="18" height="16" rx="2" fill="#DC2626"/>
                        <rect x="70" y="34" width="18" height="16" rx="2" fill="#1F5FA8"/>
                        <text x="61" y="45" text-anchor="middle" font-size="9" font-weight="800" fill="#FFF">N</text>
                        <text x="79" y="45" text-anchor="middle" font-size="9" font-weight="800" fill="#FFF">S</text>
                        <text x="70" y="11" text-anchor="middle" font-size="8.2" font-weight="800" fill="#0B2A4A">Locked Rotor Poles</text>
                        <text x="70" y="80" text-anchor="middle" font-size="8.2" font-weight="700" fill="#0B2A4A">N_r = N_s (0% Slip)</text>
                      </svg>
                    </div>
                  </td>
                  <td><strong>Synchronous Motor</strong></td>
                  <td>AC motor whose rotor locks onto and rotates at exact synchronous speed (<em>N<sub>r</sub> = N<sub>s</sub></em>, zero slip).</td>
                  <td>Power factor correction, precision constant-speed mills.</td>
                  <td><a href="https://youtu.be/Tk3lNBSAgEg" target="_blank" rel="noopener noreferrer" class="sim-btn" style="background:#DC2626; color:#FFF; text-decoration:none; font-size:0.76rem; padding:5px 10px; display:inline-block; white-space:nowrap;">▶ Watch Video</a></td>
                </tr>
                <tr>
                  <td>
                    <div class="diagram-frame" style="margin:0; padding:0.35rem; min-width:142px;">
                      <svg viewBox="0 0 140 86" width="136" height="84" role="img" aria-label="Stepper Motor Visual">
                        <circle cx="70" cy="42" r="24" fill="#F3E8FF" stroke="#6D28D9" stroke-width="2"/>
                        <polygon points="70,22 75,33 88,30 80,42 88,54 75,51 70,62 65,51 52,54 60,42 52,30 65,33" fill="#7C3AED"/>
                        <circle cx="70" cy="42" r="5" fill="#FFF"/>
                        <path d="M12 48 L18 48 L18 36 L26 36 L26 48 L34 48 L34 36 L40 36" fill="none" stroke="#16A34A" stroke-width="2"/>
                        <text x="70" y="12" text-anchor="middle" font-size="8.2" font-weight="800" fill="#4C1D95">Pulse &rarr; 1.8&deg; Step</text>
                        <text x="70" y="80" text-anchor="middle" font-size="8.2" font-weight="700" fill="#6D28D9">Toothed Rotor</text>
                      </svg>
                    </div>
                  </td>
                  <td><strong>Stepper Motor</strong></td>
                  <td>Brushless DC-pulsed motor that rotates in exact fixed angular steps without needing an encoder.</td>
                  <td>3D printers, CNC axes, camera gimbals, plotters.</td>
                  <td><a href="https://youtu.be/eyqwLiowZiU" target="_blank" rel="noopener noreferrer" class="sim-btn" style="background:#DC2626; color:#FFF; text-decoration:none; font-size:0.76rem; padding:5px 10px; display:inline-block; white-space:nowrap;">▶ Watch Video</a></td>
                </tr>
                <tr>
                  <td>
                    <div class="diagram-frame" style="margin:0; padding:0.35rem; min-width:142px;">
                      <svg viewBox="0 0 140 86" width="136" height="84" role="img" aria-label="Brushless DC BLDC Motor Visual">
                        <rect x="8" y="28" width="28" height="28" rx="4" fill="#0B2A4A"/>
                        <text x="22" y="45" text-anchor="middle" font-size="8.5" font-weight="800" fill="#FFE6A8">ESC</text>
                        <line x1="36" y1="36" x2="54" y2="36" stroke="#DC2626" stroke-width="1.8"/>
                        <line x1="36" y1="42" x2="54" y2="42" stroke="#D97706" stroke-width="1.8"/>
                        <line x1="36" y1="48" x2="54" y2="48" stroke="#1F5FA8" stroke-width="1.8"/>
                        <circle cx="84" cy="42" r="24" fill="#FEF3C7" stroke="#D97706" stroke-width="2.5"/>
                        <circle cx="84" cy="42" r="11" fill="#1F5FA8"/>
                        <text x="84" y="45" text-anchor="middle" font-size="8" font-weight="800" fill="#FFF">PM</text>
                        <text x="70" y="11" text-anchor="middle" font-size="8.2" font-weight="800" fill="#0B2A4A">Electronic Commutation</text>
                        <text x="70" y="80" text-anchor="middle" font-size="8.2" font-weight="700" fill="#16A34A">Zero Brushes</text>
                      </svg>
                    </div>
                  </td>
                  <td><strong>Brushless Motor (BLDC)</strong></td>
                  <td>Permanent-magnet rotor with electronic commutation (ESC); no carbon brushes &rarr; high efficiency, long life, low noise.</td>
                  <td>Drones, cooling fans, modern cordless tools, e-bikes.</td>
                  <td><a href="https://youtu.be/yiD5nCfmbV0" target="_blank" rel="noopener noreferrer" class="sim-btn" style="background:#DC2626; color:#FFF; text-decoration:none; font-size:0.76rem; padding:5px 10px; display:inline-block; white-space:nowrap;">▶ Watch Video</a></td>
                </tr>
                <tr>
                  <td>
                    <div class="diagram-frame" style="margin:0; padding:0.35rem; min-width:142px;">
                      <svg viewBox="0 0 140 86" width="136" height="84" role="img" aria-label="Servo Motor Closed-Loop Visual">
                        <rect x="12" y="22" width="44" height="34" rx="5" fill="#1F5FA8"/>
                        <text x="34" y="42" text-anchor="middle" font-size="8.5" font-weight="800" fill="#FFF">Motor</text>
                        <rect x="80" y="22" width="48" height="34" rx="5" fill="#16A34A"/>
                        <text x="104" y="42" text-anchor="middle" font-size="8.2" font-weight="800" fill="#FFF">Encoder</text>
                        <line x1="56" y1="39" x2="80" y2="39" stroke="#0B2A4A" stroke-width="2.5"/>
                        <path d="M104 56 L104 68 L34 68 L34 56" fill="none" stroke="#DC2626" stroke-width="1.8" stroke-dasharray="3,2"/>
                        <text x="70" y="13" text-anchor="middle" font-size="8.2" font-weight="800" fill="#0B2A4A">Closed-Loop Control</text>
                        <text x="70" y="80" text-anchor="middle" font-size="8" font-weight="700" fill="#DC2626">Feedback &rarr; Exact Angle</text>
                      </svg>
                    </div>
                  </td>
                  <td><strong>Servo Motor</strong></td>
                  <td>Motor integrated with a closed-loop feedback sensor (encoder/potentiometer) for high-accuracy angle, speed, and torque control.</td>
                  <td>Robotic arms, industrial CNC machines, automated valves.</td>
                  <td><a href="https://youtu.be/hg3TIFIxWCo" target="_blank" rel="noopener noreferrer" class="sim-btn" style="background:#DC2626; color:#FFF; text-decoration:none; font-size:0.76rem; padding:5px 10px; display:inline-block; white-space:nowrap;">▶ Watch Video</a></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="callout-box" style="margin-top:0.85rem; background:#EFF6FB; border-left:4px solid #1E69AA; padding:0.85rem 1.05rem; border-radius:8px; font-size:0.9rem;">
            <strong style="color:#0B2A4A; display:block; margin-bottom:0.4rem;">4 Factors Affecting Induced Voltage in an AC Generator (Electromagnetic Induction):</strong>
            <ol style="margin:0 0 0 1.25rem; padding:0; line-height:1.65;">
              <li>Strength of the magnetic field (<em>B</em>)</li>
              <li>Angle at which the conductor cuts the magnetic field lines (<em>&theta;</em>)</li>
              <li>Speed of rotor / conductor motion (<em>v</em>)</li>
              <li>Active length of the conductor inside the magnetic field (<em>l</em>)</li>
            </ol>
          </div>

          <div style="margin-top:0.9rem; background:#FFFBEB; border:1px solid #FDE68A; border-left:4px solid #E0A526; border-radius:8px; padding:0.9rem 1rem; font-size:0.88rem; color:#451A03;">
            <div style="font-weight:800; color:#0B2A4A; margin-bottom:0.65rem; font-size:0.96rem;">🧭 Engineering Motor Selection Guide — Which Motor Fits the Job?</div>
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(235px, 1fr)); gap:0.7rem;">

              <!-- 1. Stepper Motor: 3D Printer / CNC -->
              <div style="background:#FFF; border:1px solid #FDE68A; border-radius:8px; padding:0.65rem 0.75rem; display:flex; flex-direction:column; gap:0.45rem;">
                <svg viewBox="0 0 180 78" width="180" height="78" style="width:100%; height:auto; border-radius:6px; background:#F8FAFC; border:1px solid #E2E8F0;" role="img" aria-label="Stepper Motor driving 3D Printer Gantry">
                  <rect x="14" y="64" width="152" height="6" rx="2" fill="#475569"/>
                  <rect x="20" y="14" width="6" height="50" fill="#64748B"/>
                  <rect x="154" y="14" width="6" height="50" fill="#64748B"/>
                  <rect x="20" y="24" width="140" height="5" fill="#94A3B8"/>
                  <rect x="44" y="54" width="92" height="10" rx="2" fill="#FDE68A" stroke="#D97706" stroke-width="1.4"/>
                  <!-- Moving 3D Print Head -->
                  <g>
                    <animateTransform attributeName="transform" type="translate" values="0 0; 64 0; 0 0" dur="3.2s" repeatCount="indefinite"/>
                    <rect x="48" y="18" width="20" height="20" rx="3" fill="#0B2A4A"/>
                    <polygon points="54,38 62,38 58,52" fill="#DC2626"/>
                    <circle cx="58" cy="53" r="2.2" fill="#F97316"/>
                  </g>
                  <text x="90" y="12" text-anchor="middle" font-size="8.5" font-weight="800" fill="#1F5FA8">3D Printer / CNC Axis (1.8&deg;/step)</text>
                </svg>
                <div><strong>Precise open-loop angle steps?</strong><br>&rarr; <strong style="color:#0B2A4A;">Stepper Motor</strong> (3D printers, CNC)</div>
              </div>

              <!-- 2. Servo Motor: Industrial Robot Arm -->
              <div style="background:#FFF; border:1px solid #FDE68A; border-radius:8px; padding:0.65rem 0.75rem; display:flex; flex-direction:column; gap:0.45rem;">
                <svg viewBox="0 0 180 78" width="180" height="78" style="width:100%; height:auto; border-radius:6px; background:#F8FAFC; border:1px solid #E2E8F0;" role="img" aria-label="Servo Motor driving Industrial Robot Arm with Encoder Feedback">
                  <rect x="26" y="62" width="44" height="10" rx="3" fill="#334155"/>
                  <path d="M 96 58 A 34 34 0 0 0 124 28" fill="none" stroke="#16A34A" stroke-width="1.6" stroke-dasharray="3 3"/>
                  <text x="142" y="46" text-anchor="middle" font-size="8" font-weight="800" fill="#166534">Encoder</text>
                  <text x="142" y="56" text-anchor="middle" font-size="7.5" font-weight="700" fill="#166534">Feedback</text>
                  <!-- Rotating Robot Arm -->
                  <g>
                    <animateTransform attributeName="transform" type="rotate" values="-18 48 62; 16 48 62; -18 48 62" dur="3.4s" repeatCount="indefinite"/>
                    <line x1="48" y1="62" x2="88" y2="28" stroke="#1F5FA8" stroke-width="7" stroke-linecap="round"/>
                    <line x1="88" y1="28" x2="122" y2="38" stroke="#D97706" stroke-width="5.5" stroke-linecap="round"/>
                    <circle cx="88" cy="28" r="5" fill="#0B2A4A" stroke="#FFE6A8" stroke-width="1.5"/>
                    <path d="M 122 33 L 130 35 M 122 43 L 130 41" stroke="#0B2A4A" stroke-width="2.2" stroke-linecap="round"/>
                  </g>
                  <circle cx="48" cy="62" r="6" fill="#0B2A4A" stroke="#38BDF8" stroke-width="2"/>
                  <text x="90" y="12" text-anchor="middle" font-size="8.5" font-weight="800" fill="#1E40AF">Robot Arm / Servo Valve</text>
                </svg>
                <div><strong>High-accuracy closed-loop robotics?</strong><br>&rarr; <strong style="color:#0B2A4A;">Servo Motor</strong> (robot arms, valves)</div>
              </div>

              <!-- 3. BLDC Motor: Drone / Cordless Tools -->
              <div style="background:#FFF; border:1px solid #FDE68A; border-radius:8px; padding:0.65rem 0.75rem; display:flex; flex-direction:column; gap:0.45rem;">
                <svg viewBox="0 0 180 78" width="180" height="78" style="width:100%; height:auto; border-radius:6px; background:#F8FAFC; border:1px solid #E2E8F0;" role="img" aria-label="BLDC Motor powering Compact Quadcopter Drone">
                  <!-- Hovering Drone Group -->
                  <g>
                    <animateTransform attributeName="transform" type="translate" values="0 2; 0 -4; 0 2" dur="2.2s" repeatCount="indefinite"/>
                    <line x1="40" y1="44" x2="140" y2="44" stroke="#334155" stroke-width="4" stroke-linecap="round"/>
                    <rect x="68" y="36" width="44" height="16" rx="6" fill="#0B2A4A"/>
                    <rect x="80" y="52" width="20" height="8" rx="2" fill="#16A34A"/>
                    <text x="90" y="47" text-anchor="middle" font-size="7.5" font-weight="800" fill="#FFE6A8">LiPo</text>
                    <!-- Left & Right BLDC Can + Spinning Props -->
                    <rect x="34" y="34" width="12" height="10" rx="2" fill="#D97706"/>
                    <rect x="134" y="34" width="12" height="10" rx="2" fill="#D97706"/>
                    <ellipse cx="40" cy="31" rx="24" ry="3.5" fill="#38BDF8" opacity="0.75"><animate attributeName="rx" values="24;6;24" dur="0.22s" repeatCount="indefinite"/></ellipse>
                    <ellipse cx="140" cy="31" rx="24" ry="3.5" fill="#38BDF8" opacity="0.75"><animate attributeName="rx" values="6;24;6" dur="0.22s" repeatCount="indefinite"/></ellipse>
                  </g>
                  <text x="90" y="12" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0F766E">Drone / Cordless Drill (No Brushes)</text>
                </svg>
                <div><strong>Compact, quiet, battery-powered?</strong><br>&rarr; <strong style="color:#0B2A4A;">BLDC Motor</strong> (drones, cordless tools)</div>
              </div>

              <!-- 4. 3-Phase Induction Motor: Industrial Pump / Lathe -->
              <div style="background:#FFF; border:1px solid #FDE68A; border-radius:8px; padding:0.65rem 0.75rem; display:flex; flex-direction:column; gap:0.45rem;">
                <svg viewBox="0 0 180 78" width="180" height="78" style="width:100%; height:auto; border-radius:6px; background:#F8FAFC; border:1px solid #E2E8F0;" role="img" aria-label="3-Phase Induction Motor driving Centrifugal Factory Pump">
                  <!-- TEFC Induction Motor Body -->
                  <rect x="20" y="28" width="58" height="36" rx="5" fill="#1F5FA8" stroke="#0B2A4A" stroke-width="1.8"/>
                  <line x1="26" y1="36" x2="72" y2="36" stroke="#93C5FD" stroke-width="1.5"/>
                  <line x1="26" y1="44" x2="72" y2="44" stroke="#93C5FD" stroke-width="1.5"/>
                  <line x1="26" y1="52" x2="72" y2="52" stroke="#93C5FD" stroke-width="1.5"/>
                  <rect x="38" y="20" width="22" height="8" rx="2" fill="#0B2A4A"/>
                  <rect x="24" y="64" width="50" height="5" fill="#475569"/>
                  <!-- Shaft & Coupling -->
                  <rect x="78" y="43" width="32" height="6" fill="#64748B"/>
                  <!-- Centrifugal Pump Housing + Spinning Impeller -->
                  <circle cx="132" cy="46" r="21" fill="#DBEAFE" stroke="#1F5FA8" stroke-width="2"/>
                  <rect x="136" y="18" width="14" height="14" fill="#DBEAFE" stroke="#1F5FA8" stroke-width="1.8"/>
                  <g>
                    <animateTransform attributeName="transform" type="rotate" from="0 132 46" to="360 132 46" dur="1.4s" repeatCount="indefinite"/>
                    <line x1="118" y1="46" x2="146" y2="46" stroke="#0B2A4A" stroke-width="3" stroke-linecap="round"/>
                    <line x1="132" y1="32" x2="132" y2="60" stroke="#0B2A4A" stroke-width="3" stroke-linecap="round"/>
                    <circle cx="132" cy="46" r="4" fill="#DC2626"/>
                  </g>
                  <text x="90" y="12" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0B2A4A">3-&phi; Factory Pump / Lathe / HVAC</text>
                </svg>
                <div><strong>Rugged 3-phase factory drive?</strong><br>&rarr; <strong style="color:#0B2A4A;">Induction Motor</strong> (pumps, lathes, HVAC)</div>
              </div>

              <!-- 5. Synchronous Motor: Constant-Speed Mill / PF Correction -->
              <div style="background:#FFF; border:1px solid #FDE68A; border-radius:8px; padding:0.65rem 0.75rem; display:flex; flex-direction:column; gap:0.45rem;">
                <svg viewBox="0 0 180 78" width="180" height="78" style="width:100%; height:auto; border-radius:6px; background:#F8FAFC; border:1px solid #E2E8F0;" role="img" aria-label="Synchronous Motor running at Exact Constant Speed with Zero Slip">
                  <!-- Locked Rotating Drum -->
                  <circle cx="52" cy="46" r="22" fill="#E0F2FE" stroke="#0369A1" stroke-width="2.2"/>
                  <g>
                    <animateTransform attributeName="transform" type="rotate" from="0 52 46" to="360 52 46" dur="2.0s" repeatCount="indefinite"/>
                    <line x1="52" y1="26" x2="52" y2="66" stroke="#0369A1" stroke-width="2.5"/>
                    <line x1="32" y1="46" x2="72" y2="46" stroke="#0369A1" stroke-width="2.5"/>
                    <circle cx="52" cy="30" r="3" fill="#DC2626"/>
                  </g>
                  <circle cx="52" cy="46" r="6" fill="#0B2A4A"/>
                  <!-- Speed & PF Readout Box -->
                  <rect x="86" y="24" width="82" height="44" rx="6" fill="#0B2A4A"/>
                  <text x="127" y="40" text-anchor="middle" font-size="9" font-weight="800" fill="#4ADE80">N_r = N_s</text>
                  <text x="127" y="52" text-anchor="middle" font-size="8" font-weight="700" fill="#FFE6A8">Slip s = 0%</text>
                  <text x="127" y="63" text-anchor="middle" font-size="7.5" font-weight="700" fill="#38BDF8">PF = 1.0 (Unity)</text>
                  <text x="90" y="12" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0369A1">Heavy Mill &amp; PF Correction Drive</text>
                </svg>
                <div><strong>Exact constant speed (zero slip)?</strong><br>&rarr; <strong style="color:#0B2A4A;">Synchronous Motor</strong> (PF correction, mills)</div>
              </div>

              <!-- 6. Brushed DC Motor: Starter / Hoist Winch -->
              <div style="background:#FFF; border:1px solid #FDE68A; border-radius:8px; padding:0.65rem 0.75rem; display:flex; flex-direction:column; gap:0.45rem;">
                <svg viewBox="0 0 180 78" width="180" height="78" style="width:100%; height:auto; border-radius:6px; background:#F8FAFC; border:1px solid #E2E8F0;" role="img" aria-label="Brushed DC Motor driving High-Torque Overhead Hoist Winch">
                  <!-- Top Beam & Winch Drum -->
                  <rect x="16" y="18" width="148" height="6" rx="2" fill="#334155"/>
                  <rect x="34" y="24" width="38" height="22" rx="4" fill="#DC2626" stroke="#7F1D1D" stroke-width="1.6"/>
                  <text x="53" y="38" text-anchor="middle" font-size="8" font-weight="800" fill="#FFFFFF">DC</text>
                  <rect x="72" y="32" width="16" height="6" fill="#64748B"/>
                  <circle cx="102" cy="35" r="11" fill="#FDE68A" stroke="#B45309" stroke-width="2"/>
                  <!-- Hoisting Cable & Heavy Load -->
                  <g>
                    <animateTransform attributeName="transform" type="translate" values="0 10; 0 -6; 0 10" dur="3.0s" repeatCount="indefinite"/>
                    <line x1="102" y1="35" x2="102" y2="54" stroke="#475569" stroke-width="2"/>
                    <rect x="86" y="54" width="32" height="16" rx="3" fill="#0B2A4A" stroke="#E0A526" stroke-width="1.5"/>
                    <text x="102" y="65" text-anchor="middle" font-size="7.5" font-weight="800" fill="#FFE6A8">LOAD</text>
                  </g>
                  <text x="144" y="45" text-anchor="middle" font-size="8" font-weight="800" fill="#991B1B">High</text>
                  <text x="144" y="55" text-anchor="middle" font-size="8" font-weight="800" fill="#991B1B">Torque</text>
                  <text x="90" y="12" text-anchor="middle" font-size="8.5" font-weight="800" fill="#991B1B">Hoist Winch / Car Starter (12–24 V)</text>
                </svg>
                <div><strong>High starting torque from DC?</strong><br>&rarr; <strong style="color:#0B2A4A;">Brushed DC Motor</strong> (starters, hoists)</div>
              </div>

            </div>
          </div>
        </div>
      </section>

      <!-- SECTION 3.2 -->
      <section id="sec-3-2" class="topic-section">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">3.2 Basic Components of an Electrical Motor <span class="auth-badge badge-official">Official Syllabus</span></h2>
          </div>
          <label class="section-done-control"><input type="checkbox" class="section-chk" data-topic="3" data-section="sec-3-2"><span>Mark as done</span></label>
        </div>
        <div class="section-body">
          <div class="eet-table-wrap">
            <table class="eet-table">
              <thead><tr><th>Component</th><th>Function</th></tr></thead>
              <tbody>
                <tr><td><strong>Stator</strong></td><td>Stationary outer housing and laminated magnetic core that produces the main or rotating magnetic field.</td></tr>
                <tr><td><strong>Rotor</strong></td><td>Rotating inner assembly mounted on the shaft that interacts with the stator field to produce torque.</td></tr>
                <tr><td><strong>Coil (Winding)</strong></td><td>Insulated copper wire turns carrying electric current to establish magnetic fields (field coil) or experience force (armature coil).</td></tr>
                <tr><td><strong>Shaft</strong></td><td>Hardened steel central axle that transmits mechanical output torque from the rotor to the driven load (pulley/gearbox).</td></tr>
                <tr><td><strong>Bearing</strong></td><td>Ball or roller support elements at both end-bells that allow smooth, low-friction rotor rotation while maintaining a tiny air gap.</td></tr>
                <tr><td><strong>Brush</strong></td><td>Spring-loaded carbon/graphite blocks that conduct current between stationary terminals and a rotating commutator or slip ring.</td></tr>
                <tr><td><strong>Commutator</strong></td><td>Segmented copper split-ring (in DC machines) that reverses armature current every half-turn so torque stays in one direction.</td></tr>
                <tr><td><strong>Slip Ring</strong></td><td>Continuous copper/brass rings (in AC generators &amp; wound-rotor AC motors) that carry current to/from the rotor without reversing polarity.</td></tr>
              </tbody>
            </table>
          </div>

          <div class="diagram-frame">
            <svg viewBox="0 0 600 220" width="600" height="220" role="img" aria-label="Basic Electric Motor Components Cross-Section">
              <!-- Outer Stator Frame -->
              <circle cx="200" cy="110" r="88" fill="#DCE9F7" stroke="#0B2A4A" stroke-width="3"/>
              <!-- Stator Poles -->
              <path d="M126 80 L156 80 L156 140 L126 140 Z" fill="#C92A2A" opacity="0.85"/>
              <text x="141" y="115" text-anchor="middle" font-size="14" font-weight="800" fill="#FFFFFF">N</text>
              <path d="M244 80 L274 80 L274 140 L244 140 Z" fill="#1F5FA8" opacity="0.9"/>
              <text x="259" y="115" text-anchor="middle" font-size="14" font-weight="800" fill="#FFFFFF">S</text>
              <!-- Animated Magnetic Flux Lines N -> S across Air Gap -->
              <g stroke="#2563EB" stroke-width="1.4" stroke-dasharray="5 5" opacity="0.55">
                <line x1="156" y1="90" x2="244" y2="90"><animate attributeName="stroke-dashoffset" from="10" to="0" dur="1.1s" repeatCount="indefinite"/></line>
                <line x1="156" y1="110" x2="244" y2="110"><animate attributeName="stroke-dashoffset" from="10" to="0" dur="1.1s" repeatCount="indefinite"/></line>
                <line x1="156" y1="130" x2="244" y2="130"><animate attributeName="stroke-dashoffset" from="10" to="0" dur="1.1s" repeatCount="indefinite"/></line>
              </g>
              <!-- Animated Rotating Rotor & Coil Slots -->
              <g>
                <animateTransform attributeName="transform" type="rotate" from="0 200 110" to="360 200 110" dur="3.6s" repeatCount="indefinite"/>
                <circle cx="200" cy="110" r="42" fill="#FFF4D6" stroke="#0B2A4A" stroke-width="2.2"/>
                <line x1="200" y1="74" x2="200" y2="146" stroke="#CBD5E1" stroke-width="1.2" stroke-dasharray="3 3"/>
                <line x1="164" y1="110" x2="236" y2="110" stroke="#CBD5E1" stroke-width="1.2" stroke-dasharray="3 3"/>
                <circle cx="200" cy="110" r="14" fill="#5B6675" stroke="#0B2A4A" stroke-width="2"/>
                <line x1="200" y1="110" x2="200" y2="97" stroke="#FFE6A8" stroke-width="2.4"/>
                <!-- Coil slots -->
                <circle cx="200" cy="76" r="5" fill="#E0A526" stroke="#0B2A4A"/>
                <circle cx="200" cy="144" r="5" fill="#E0A526" stroke="#0B2A4A"/>
                <circle cx="166" cy="110" r="5" fill="#E0A526" stroke="#0B2A4A"/>
                <circle cx="234" cy="110" r="5" fill="#E0A526" stroke="#0B2A4A"/>
              </g>
              <!-- Callouts -->
              <g font-size="12" font-weight="700" fill="#0B2A4A">
                <line x1="270" y1="55" x2="345" y2="35" stroke="#0B2A4A" stroke-width="1.5"/>
                <text x="352" y="39">Stator (Stationary Magnetic Frame)</text>
                <line x1="236" y1="88" x2="345" y2="75" stroke="#0B2A4A" stroke-width="1.5"/>
                <text x="352" y="79">Rotor &amp; Copper Coils (Rotating Core)</text>
                <line x1="214" y1="110" x2="345" y2="115" stroke="#0B2A4A" stroke-width="1.5"/>
                <text x="352" y="119">Shaft &amp; Bearings (Output Torque)</text>
                <line x1="200" y1="152" x2="345" y2="155" stroke="#0B2A4A" stroke-width="1.5"/>
                <text x="352" y="159">Air Gap (Magnetic Flux Coupling)</text>
                <rect x="352" y="172" width="230" height="32" rx="6" fill="#F4F7FB" stroke="#1F5FA8"/>
                <text x="362" y="192" font-size="11" fill="#1F5FA8">DC: Brushes + Commutator | AC: Slip Rings</text>
              </g>
            </svg>
            <div class="diagram-caption">Figure 3.1: Cross-sectional view of core electric motor components (stator, poles, rotor, windings, air gap, and shaft).</div>
          </div>

          <!-- FIGURE 3.2: SPLIT-RING COMMUTATOR (DC) VS CONTINUOUS SLIP RINGS (AC) -->
          <div class="diagram-frame">
            <svg viewBox="0 0 680 195" width="680" height="195" role="img" aria-label="Split-Ring Commutator vs Continuous Slip Rings Comparison">
              <!-- Left Panel: Split-Ring Commutator (DC) -->
              <rect x="8" y="8" width="320" height="178" rx="10" fill="#F8FBFE" stroke="#C9D3E0" stroke-width="1.5"/>
              <text x="168" y="28" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0B2A4A">DC Machine: Split-Ring Commutator</text>
              <!-- Animated Rotating Split-Ring Commutator Halves -->
              <g>
                <animateTransform attributeName="transform" type="rotate" from="0 168 100" to="360 168 100" dur="4s" repeatCount="indefinite"/>
                <path d="M128 96 A36 36 0 0 1 164 60 L164 74 A22 22 0 0 0 142 96 Z" fill="#D97706" stroke="#78350F" stroke-width="1.5"/>
                <path d="M172 60 A36 36 0 0 1 208 96 L194 96 A22 22 0 0 0 172 74 Z" fill="#F59E0B" stroke="#78350F" stroke-width="1.5"/>
                <path d="M208 104 A36 36 0 0 1 172 140 L172 126 A22 22 0 0 0 194 104 Z" fill="#F59E0B" stroke="#78350F" stroke-width="1.5"/>
                <path d="M164 140 A36 36 0 0 1 128 104 L142 104 A22 22 0 0 0 164 126 Z" fill="#D97706" stroke="#78350F" stroke-width="1.5"/>
                <!-- Insulation split gap -->
                <line x1="168" y1="54" x2="168" y2="146" stroke="#FFFFFF" stroke-width="4"/>
              </g>
              <text x="168" y="103" text-anchor="middle" font-size="9" font-weight="800" fill="#0B2A4A">Mica Gap</text>
              <!-- Carbon Brushes -->
              <rect x="102" y="90" width="24" height="20" rx="2" fill="#334155"/>
              <rect x="210" y="90" width="24" height="20" rx="2" fill="#334155"/>
              <text x="114" y="84" text-anchor="middle" font-size="9.5" font-weight="700" fill="#DC2626">Brush (+)</text>
              <text x="222" y="84" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1F5FA8">Brush (&minus;)</text>
              <text x="168" y="164" text-anchor="middle" font-size="10.2" font-weight="700" fill="#92400E">1 segmented ring &bull; Reverses coil current every 180&deg;</text>
              <text x="168" y="178" text-anchor="middle" font-size="9.8" fill="#475569">Keeps DC motor torque in ONE direction (or rectifies DC gen.)</text>

              <!-- Right Panel: Continuous Slip Rings (AC) -->
              <rect x="352" y="8" width="320" height="178" rx="10" fill="#F8FBFE" stroke="#C9D3E0" stroke-width="1.5"/>
              <text x="512" y="28" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0B2A4A">AC Machine: Continuous Slip Rings</text>
              <!-- Shaft -->
              <rect x="425" y="92" width="174" height="16" rx="4" fill="#94A3B8" stroke="#475569" stroke-width="1.5"/>
              <!-- Two unbroken rings with animated AC rotation highlight -->
              <ellipse cx="478" cy="100" rx="14" ry="34" fill="#FDE68A" stroke="#B45309" stroke-width="2.5"/>
              <ellipse cx="478" cy="100" rx="10" ry="26" fill="none" stroke="#D97706" stroke-width="2" stroke-dasharray="8 8"><animate attributeName="stroke-dashoffset" from="16" to="0" dur="1.4s" repeatCount="indefinite"/></ellipse>
              <ellipse cx="546" cy="100" rx="14" ry="34" fill="#FDE68A" stroke="#B45309" stroke-width="2.5"/>
              <ellipse cx="546" cy="100" rx="10" ry="26" fill="none" stroke="#D97706" stroke-width="2" stroke-dasharray="8 8"><animate attributeName="stroke-dashoffset" from="16" to="0" dur="1.4s" repeatCount="indefinite"/></ellipse>
              <!-- Carbon Brushes on top -->
              <rect x="468" y="48" width="20" height="18" rx="2" fill="#334155"/>
              <rect x="536" y="48" width="20" height="18" rx="2" fill="#334155"/>
              <text x="478" y="44" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1F5FA8">Ring 1</text>
              <text x="546" y="44" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1F5FA8">Ring 2</text>
              <text x="512" y="164" text-anchor="middle" font-size="10.2" font-weight="700" fill="#1E40AF">2 unbroken copper rings &bull; No polarity switching</text>
              <text x="512" y="178" text-anchor="middle" font-size="9.8" fill="#475569">Transfers continuous sinusoidal AC directly to/from rotor</text>
            </svg>
            <div class="diagram-caption">Figure 3.2: Exam distinction — Split-Ring Commutator (DC machines) vs. Continuous Slip Rings (AC generators &amp; wound-rotor AC motors).</div>
          </div>

          <div style="margin:1rem 0 0.4rem;">
            <div style="font-size:0.9rem; font-weight:800; color:#0B2A4A; margin-bottom:0.55rem;">🎬 Supporting Engineering Videos — Basic Components of an Electrical Motor (Stator, Rotor, Windings, Commutator &amp; Brushes)</div>
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:0.9rem;">
              <div style="border:1px solid #CBD5E1; border-radius:10px; background:#0F172A; overflow:hidden; box-shadow:0 4px 14px rgba(11,42,74,0.12);">
                <div style="padding:0.55rem 0.85rem; background:#0B2A4A; border-bottom:2px solid #E0A526; display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;">
                  <span style="font-size:0.82rem; font-weight:800; color:#FFE6A8;">⚙️ DC Motor Anatomy &amp; Parts (The Engineering Mindset)</span>
                  <a href="https://youtu.be/GQatiB-JHdI" target="_blank" rel="noopener noreferrer" style="font-size:0.72rem; color:#93C5FD; font-weight:700; text-decoration:none; white-space:nowrap;">↗ YouTube</a>
                </div>
                <div style="width:100%; aspect-ratio:16/9; background:#000;">
                  <iframe src="https://www.youtube-nocookie.com/embed/GQatiB-JHdI?rel=0" title="How does an Electric Motor work? DC Motor explained (The Engineering Mindset)" loading="lazy" style="width:100%; height:100%; border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
                </div>
              </div>
              <div style="border:1px solid #CBD5E1; border-radius:10px; background:#0F172A; overflow:hidden; box-shadow:0 4px 14px rgba(11,42,74,0.12);">
                <div style="padding:0.55rem 0.85rem; background:#0B2A4A; border-bottom:2px solid #E0A526; display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;">
                  <span style="font-size:0.82rem; font-weight:800; color:#FFE6A8;">🔧 Motor | Electrical Components (Oridemy)</span>
                  <a href="https://youtu.be/rRDGs-AA_LA" target="_blank" rel="noopener noreferrer" style="font-size:0.72rem; color:#93C5FD; font-weight:700; text-decoration:none; white-space:nowrap;">↗ YouTube</a>
                </div>
                <div style="width:100%; aspect-ratio:16/9; background:#000;">
                  <iframe src="https://www.youtube-nocookie.com/embed/rRDGs-AA_LA?rel=0" title="Motor | Introduction to an electrical component (Oridemy)" loading="lazy" style="width:100%; height:100%; border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
                </div>
              </div>
              <div style="border:1px solid #CBD5E1; border-radius:10px; background:#0F172A; overflow:hidden; box-shadow:0 4px 14px rgba(11,42,74,0.12);">
                <div style="padding:0.55rem 0.85rem; background:#0B2A4A; border-bottom:2px solid #E0A526; display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;">
                  <span style="font-size:0.82rem; font-weight:800; color:#FFE6A8;">🌀 Understanding Electric Motor Windings</span>
                  <a href="https://youtu.be/YYQayMrK4Fo" target="_blank" rel="noopener noreferrer" style="font-size:0.72rem; color:#93C5FD; font-weight:700; text-decoration:none; white-space:nowrap;">↗ YouTube</a>
                </div>
                <div style="width:100%; aspect-ratio:16/9; background:#000;">
                  <iframe src="https://www.youtube-nocookie.com/embed/YYQayMrK4Fo?rel=0" title="Understanding electric motor Windings!" loading="lazy" style="width:100%; height:100%; border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- SECTION 3.3 -->
      <section id="sec-3-3" class="topic-section">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">3.3 Operating Principles, Fleming's Rules &amp; DC vs AC Motors <span class="auth-badge badge-official">Official Syllabus</span></h2>
          </div>
          <label class="section-done-control"><input type="checkbox" class="section-chk" data-topic="3" data-section="sec-3-3"><span>Mark as done</span></label>
        </div>
        <div class="section-body">
          <h3 style="color:#0B2A4A; margin-bottom:0.5rem;">3.3.1 Fleming's Right-Hand &amp; Left-Hand Rules</h3>
          <div class="eet-table-wrap">
            <table class="eet-table">
              <thead><tr><th>Rule</th><th>Applies To</th><th>Thumb</th><th>First Finger</th><th>Second Finger</th></tr></thead>
              <tbody>
                <tr><td><strong>Fleming's Right-Hand Rule</strong></td><td><strong>Generator</strong> (Mechanical &rarr; Electrical)</td><td>Direction of <strong>Motion</strong> (Force)</td><td>Magnetic <strong>Field</strong> (N &rarr; S)</td><td>Induced <strong>Current</strong> (EMF)</td></tr>
                <tr><td><strong>Fleming's Left-Hand Rule</strong></td><td><strong>Motor</strong> (Electrical &rarr; Mechanical)</td><td>Direction of <strong>Force / Motion</strong></td><td>Magnetic <strong>Field</strong> (N &rarr; S)</td><td>Supplied <strong>Current</strong> (+ &rarr; &minus;)</td></tr>
              </tbody>
            </table>
          </div>
          <p style="font-size:0.86rem; color:#475569; margin:-0.5rem 0 0.85rem;">
            Need a quick visual refresher? Try the <a href="topic2.html#sec-2-1-fleming" style="color:#1F5FA8; font-weight:700;">Interactive Fleming's Left vs. Right-Hand Rule 3D Animation in Topic 2 &rarr;</a>
          </p>

          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(290px, 1fr)); gap:0.9rem; margin:0.6rem 0 1.1rem;">
            <div style="border:1px solid #CBD5E1; border-radius:10px; background:#0F172A; overflow:hidden; box-shadow:0 4px 12px rgba(11,42,74,0.1);">
              <div style="padding:0.5rem 0.8rem; background:#0B2A4A; border-bottom:2px solid #E0A526; display:flex; justify-content:space-between; align-items:center; gap:0.4rem;">
                <span style="font-size:0.82rem; font-weight:800; color:#FFE6A8;">⚙️ How a DC Electric Motor Works (3D)</span>
                <a href="https://youtu.be/CWulQ1ZSE3c" target="_blank" rel="noopener noreferrer" style="font-size:0.72rem; color:#93C5FD; font-weight:700; text-decoration:none; white-space:nowrap;">↗ YouTube</a>
              </div>
              <div style="width:100%; aspect-ratio:16/9; background:#000;">
                <iframe src="https://www.youtube-nocookie.com/embed/CWulQ1ZSE3c?rel=0" title="How does an Electric Motor work? (DC Motor) - Jared Owen" loading="lazy" style="width:100%; height:100%; border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
              </div>
            </div>
            <div style="border:1px solid #CBD5E1; border-radius:10px; background:#0F172A; overflow:hidden; box-shadow:0 4px 12px rgba(11,42,74,0.1);">
              <div style="padding:0.5rem 0.8rem; background:#0B2A4A; border-bottom:2px solid #E0A526; display:flex; justify-content:space-between; align-items:center; gap:0.4rem;">
                <span style="font-size:0.82rem; font-weight:800; color:#FFE6A8;">🤚 Fleming's Right-Hand Rule (Full Lesson)</span>
                <a href="https://youtu.be/GMjx4raYA5E" target="_blank" rel="noopener noreferrer" style="font-size:0.72rem; color:#93C5FD; font-weight:700; text-decoration:none; white-space:nowrap;">↗ YouTube</a>
              </div>
              <div style="width:100%; aspect-ratio:16/9; background:#000;">
                <iframe src="https://www.youtube-nocookie.com/embed/GMjx4raYA5E?rel=0" title="Fleming's Right Hand Rule Explained | Direction of Induced Current | Physics" loading="lazy" style="width:100%; height:100%; border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
              </div>
            </div>
          </div>

          <h3 style="color:#0B2A4A; margin:1rem 0 0.5rem;">3.3.2 Voltage, Torque, Speed &amp; Motor Efficiency</h3>
          <div class="formula-grid">
            <div class="formula-card">
              <div class="formula-label">DC Motor Voltage &amp; Back-EMF</div>
              <div class="formula-math"><var>V</var> = <var>E</var><sub>b</sub> + <var>I</var><sub>a</sub><var>R</var><sub>a</sub></div>
              <div class="formula-units"><em>V</em> = supply voltage (V), <em>E<sub>b</sub></em> = back-EMF (opposes supply &amp; limits starting current), <em>I<sub>a</sub>R<sub>a</sub></em> = armature drop.</div>
            </div>
            <div class="formula-card">
              <div class="formula-label">Mechanical Shaft Power &amp; Torque</div>
              <div class="formula-math"><var>P</var><sub>out</sub> = <var>T</var><var>&omega;</var> = <span class="frac"><span>2&pi;<var>NT</var></span><span>60</span></span></div>
              <div class="formula-units"><em>T</em> = torque (N&middot;m), <em>N</em> = speed (rpm), <em>P<sub>out</sub></em> in W. For fixed power: higher speed &rarr; lower torque (<em>T &prop; 1/N</em>).</div>
            </div>
            <div class="formula-card">
              <div class="formula-label">Motor Efficiency</div>
              <div class="formula-math"><var>&eta;</var> = <span class="frac"><span><var>P</var><sub>out</sub></span><span><var>P</var><sub>in</sub></span></span> &times; 100%</div>
              <div class="formula-units"><em>P<sub>in</sub> = V I</em> (DC) or <em>&radic;3 V<sub>L</sub> I<sub>L</sub> cos&phi;</em> (3-phase AC). Speed scales with <em>V</em> (DC) or <em>f</em> (AC).</div>
            </div>
          </div>

${buildTorqueSpeedFigure()}

          <h3 style="color:#0B2A4A; margin:1rem 0 0.5rem;">3.3.3 &amp; 3.3.4 DC Motor vs AC Induction Motor Comparison</h3>
          <div class="eet-table-wrap">
            <table class="eet-table">
              <thead><tr><th>Feature</th><th>DC Motor (Brushed)</th><th>AC Induction Motor (3-Phase)</th></tr></thead>
              <tbody>
                <tr><td>Supply</td><td>Direct Current (battery, DC rectifier).</td><td>Alternating Current (230 V 1-&phi; or 400 V 3-&phi;).</td></tr>
                <tr><td>Working Mechanism</td><td>Commutator &amp; brushes switch armature current inside a stationary field.</td><td>Stator produces a rotating magnetic field that induces rotor current (no brushes).</td></tr>
                <tr><td>Starting Torque &amp; Speed Control</td><td>High starting torque; simple voltage/PWM speed control.</td><td>Self-starting (3-&phi;); speed controlled via Variable Frequency Drive (VFD).</td></tr>
                <tr><td>Maintenance</td><td>Higher (carbon brushes &amp; commutator wear out).</td><td>Very low (rugged, no sliding brush contacts).</td></tr>
                <tr><td>Typical Applications</td><td>Electric vehicles, cranes, hoists, portable battery tools.</td><td>Factory pumps, compressors, conveyors, lathes, HVAC chillers.</td></tr>
              </tbody>
            </table>
          </div>

          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(290px, 1fr)); gap:0.9rem; margin:0.75rem 0 0.75rem;">
            <div style="border:1px solid #CBD5E1; border-radius:10px; background:#0F172A; overflow:hidden; box-shadow:0 4px 14px rgba(11,42,74,0.12);">
              <div style="padding:0.55rem 0.85rem; background:#0B2A4A; border-bottom:2px solid #E0A526; display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;">
                <span style="font-size:0.82rem; font-weight:800; color:#FFE6A8;">⚡ 3-Phase AC Induction Motors (Engineering Mindset)</span>
                <a href="https://youtu.be/59HBoIXzX_c" target="_blank" rel="noopener noreferrer" style="font-size:0.72rem; color:#93C5FD; font-weight:700; text-decoration:none; white-space:nowrap;">↗ YouTube</a>
              </div>
              <div style="width:100%; aspect-ratio:16/9; background:#000;">
                <iframe src="https://www.youtube-nocookie.com/embed/59HBoIXzX_c?rel=0" title="How Electric Motors Work - 3 phase AC induction motors (The Engineering Mindset)" loading="lazy" style="width:100%; height:100%; border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
              </div>
            </div>
            <div style="border:1px solid #CBD5E1; border-radius:10px; background:#0F172A; overflow:hidden; box-shadow:0 4px 14px rgba(11,42,74,0.12);">
              <div style="padding:0.55rem 0.85rem; background:#0B2A4A; border-bottom:2px solid #E0A526; display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;">
                <span style="font-size:0.82rem; font-weight:800; color:#FFE6A8;">🏭 How Alternating Current Motors Work (ABB)</span>
                <a href="https://youtu.be/Jz0XO4wk5Rk" target="_blank" rel="noopener noreferrer" style="font-size:0.72rem; color:#93C5FD; font-weight:700; text-decoration:none; white-space:nowrap;">↗ YouTube</a>
              </div>
              <div style="width:100%; aspect-ratio:16/9; background:#000;">
                <iframe src="https://www.youtube-nocookie.com/embed/Jz0XO4wk5Rk?rel=0" title="How alternating current motors work? (ABB Motors and Generators)" loading="lazy" style="width:100%; height:100%; border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
              </div>
            </div>
          </div>
          <div style="display:flex; justify-content:center; margin-bottom:0.5rem;">
            <a href="https://youtu.be/xtVzj9Au63k" target="_blank" rel="noopener noreferrer" class="sim-btn" style="background:#DC2626; color:#FFF; text-decoration:none; font-size:0.84rem; font-weight:800; padding:0.5rem 1.05rem;">▶ Watch on YouTube: AC vs DC Electric Motors Explained &nearr;</a>
          </div>
        </div>
      </section>

      <!-- SECTION 3.4 -->
      <section id="sec-3-4" class="topic-section">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">3.4 Synchronous Speed, Slip, Rotor Speed &amp; Rotor Frequency <span class="auth-badge badge-official">Official Syllabus</span></h2>
          </div>
          <label class="section-done-control"><input type="checkbox" class="section-chk" data-topic="3" data-section="sec-3-4"><span>Mark as done</span></label>
        </div>
        <div class="section-body">
          <div class="formula-grid">
            <div class="formula-card">
              <div class="formula-label">Synchronous Speed</div>
              <div class="formula-math"><var>N</var><sub>s</sub> = <span class="frac"><span>120<var>f</var></span><span><var>P</var></span></span></div>
              <div class="formula-units"><em>f</em> = supply frequency (Hz), <em>P</em> = number of stator poles (2, 4, 6, 8...).</div>
            </div>
            <div class="formula-card">
              <div class="formula-label">Fractional &amp; Percentage Slip</div>
              <div class="formula-math"><var>s</var> = <span class="frac"><span><var>N</var><sub>s</sub> &minus; <var>N</var><sub>r</sub></span><span><var>N</var><sub>s</sub></span></span></div>
              <div class="formula-units">Percentage slip: <em>%s = s &times; 100%</em>. Typical full-load slip is 2%–6%.</div>
            </div>
            <div class="formula-card">
              <div class="formula-label">Rotor Speed &amp; Rotor Frequency</div>
              <div class="formula-math"><var>N</var><sub>r</sub> = <var>N</var><sub>s</sub>(1 &minus; <var>s</var>) &nbsp;|&nbsp; <var>f</var><sub>r</sub> = <var>s</var><var>f</var></div>
              <div class="formula-units"><em>N<sub>r</sub></em> in rpm; <em>f<sub>r</sub></em> in Hz. At standstill (<em>N<sub>r</sub>=0</em>), <em>s=1</em> and <em>f<sub>r</sub>=f</em>.</div>
            </div>
          </div>

          <div class="eet-table-wrap" style="margin-top:0.85rem;">
            <table class="eet-table">
              <thead><tr><th>Operating Condition</th><th>Rotor Speed (<em>N<sub>r</sub></em>)</th><th>Slip (<em>s</em>)</th><th>Rotor Frequency (<em>f<sub>r</sub> = s f</em> at 50 Hz)</th><th>Physical Meaning</th></tr></thead>
              <tbody>
                <tr><td><strong>Standstill (Starting)</strong></td><td>0 rpm</td><td><strong>1.00 (100%)</strong></td><td><strong>50 Hz</strong></td><td>Maximum relative field cutting &rarr; highest starting inrush current (5&times;–7&times;).</td></tr>
                <tr><td><strong>Normal Full Load</strong></td><td>~94%–98% of <em>N<sub>s</sub></em></td><td><strong>0.02 – 0.06 (2%–6%)</strong></td><td><strong>1.0 – 3.0 Hz</strong></td><td>Healthy industrial running range; steady load torque &amp; high efficiency.</td></tr>
                <tr><td><strong>Synchronous Speed</strong></td><td><em>N<sub>r</sub> = N<sub>s</sub></em></td><td><strong>0.00 (0%)</strong></td><td><strong>0 Hz</strong></td><td>No relative flux cutting &rarr; zero induced rotor current &rarr; <strong>zero torque</strong> (cannot run here under load).</td></tr>
              </tbody>
            </table>
          </div>
          <div style="background:#FEF2F2; border-left:4px solid #DC2626; padding:0.65rem 0.9rem; border-radius:6px; font-size:0.86rem; color:#7F1D1D; margin-bottom:0.9rem;">
            <strong>⚠️ Exam Tip (Slip Decimal Rule):</strong> Always convert percentage slip to a <strong>decimal</strong> before substituting into formulas! For example, if <em>%s = 4%</em>, use <strong><em>s = 0.04</em></strong> (NOT 4) in <em>N<sub>r</sub> = N<sub>s</sub>(1 &minus; s)</em> and <em>f<sub>r</sub> = s f</em>.
          </div>

          <div style="border:1px solid #CBD5E1; border-radius:10px; background:#0F172A; overflow:hidden; max-width:640px; margin:0.6rem auto 1rem; box-shadow:0 4px 14px rgba(11,42,74,0.12);">
            <div style="padding:0.55rem 0.85rem; background:#0B2A4A; border-bottom:2px solid #E0A526; display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;">
              <span style="font-size:0.84rem; font-weight:800; color:#FFE6A8;">🧲 How Does an Induction Motor Spin Without Powering the Rotor? (Why Slip Matters)</span>
              <a href="https://youtu.be/gApo7eeUASg" target="_blank" rel="noopener noreferrer" style="font-size:0.74rem; color:#93C5FD; font-weight:700; text-decoration:none; white-space:nowrap;">↗ Open on YouTube</a>
            </div>
            <div style="width:100%; aspect-ratio:16/9; background:#000;">
              <iframe src="https://www.youtube-nocookie.com/embed/gApo7eeUASg?rel=0" title="How Does an Induction Motor Spin Without Powering the Rotor? (LifeAda English)" loading="lazy" style="width:100%; height:100%; border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
            </div>
          </div>

          ${formatWorkedExample({
            id: "we-3-1",
            title: "Synchronous Speed of a 6-Pole AC Motor",
            level: "Basic",
            problem: "A 6-pole, 3-phase induction motor is connected to a 50 Hz Malaysian industrial power supply. Calculate its synchronous speed N<sub>s</sub>.",
            given: "<em>P</em> = 6 poles, <em>f</em> = 50 Hz",
            required: "Synchronous speed <em>N<sub>s</sub></em> (rpm)",
            formula: "<em>N<sub>s</sub> = 120 f / P</em>",
            steps: [
              calcStep('Step 1 — Calculate Synchronous Speed (N<sub>s</sub>)', 'Use P = total number of poles (6 poles, not pole pairs).', [
                'N<sub>s</sub> = (120 &times; f) / P',
                'N<sub>s</sub> = (120 &times; 50 Hz) / 6 poles',
                'N<sub>s</sub> = 6000 / 6',
                'N<sub>s</sub> = 1000 rpm'
              ])
            ].join(''),
            answer: "N<sub>s</sub> = 1000 rpm",
            interpretation: "More poles produce a lower synchronous speed (2 poles = 3000 rpm, 4 poles = 1500 rpm, 6 poles = 1000 rpm at 50 Hz)."
          })}

          ${formatWorkedExample({
            id: "we-3-2",
            title: "Slip and Rotor Frequency Under Full Load",
            level: "Intermediate",
            problem: "A 4-pole, 50 Hz induction motor drives a centrifugal water pump at a measured shaft speed of 1425 rpm. Calculate (a) synchronous speed, (b) percentage slip, and (c) rotor current frequency.",
            given: "<em>P</em> = 4, <em>f</em> = 50 Hz, <em>N<sub>r</sub></em> = 1425 rpm",
            required: "(a) <em>N<sub>s</sub></em>, (b) <em>%s</em>, (c) <em>f<sub>r</sub></em>",
            formula: "<em>N<sub>s</sub> = 120f/P</em> &nbsp;|&nbsp; <em>s = (N<sub>s</sub> &minus; N<sub>r</sub>)/N<sub>s</sub></em> &nbsp;|&nbsp; <em>f<sub>r</sub> = s &times; f</em>",
            steps: [
              calcStep('Step 1 (a) — Synchronous Speed (N<sub>s</sub>)', 'Find stator rotating magnetic field speed for 4 poles at 50 Hz.', [
                'N<sub>s</sub> = (120 &times; f) / P',
                'N<sub>s</sub> = (120 &times; 50 Hz) / 4 poles',
                'N<sub>s</sub> = 1500 rpm'
              ]),
              calcStep('Step 2 (b) — Percentage Slip (%s)', 'Calculate fractional speed lag of rotor behind synchronous speed, then multiply by 100%.', [
                's = (N<sub>s</sub> &minus; N<sub>r</sub>) / N<sub>s</sub>',
                's = (1500 rpm &minus; 1425 rpm) / 1500 rpm',
                's = 75 rpm / 1500 rpm = 0.05',
                '%s = 0.05 &times; 100% = 5.0%'
              ]),
              calcStep('Step 3 (c) — Rotor Current Frequency (f<sub>r</sub>)', 'Always use decimal slip (s = 0.05, NOT 5!).', [
                'f<sub>r</sub> = s &times; f',
                'f<sub>r</sub> = 0.05 &times; 50 Hz',
                'f<sub>r</sub> = 2.5 Hz'
              ])
            ].join(''),
            answer: "N<sub>s</sub> = 1500 rpm | Slip = 5.0% | f<sub>r</sub> = 2.5 Hz",
            interpretation: "At full load, the rotor current oscillates slowly at just 2.5 Hz—indicating healthy, low-slip operation."
          })}

          ${formatWorkedExample({
            id: "we-3-3",
            title: "Motor Torque, Output Power & Efficiency",
            level: "Challenging",
            problem: "A 4-pole, 50 Hz induction motor operates with 4% slip while delivering 3.75 kW mechanical power to a workshop compressor. If the electrical input power is 4.40 kW, calculate (a) rotor speed N<sub>r</sub>, (b) shaft torque T, and (c) motor efficiency &eta;.",
            given: "<em>P</em> = 4, <em>f</em> = 50 Hz, <em>s</em> = 0.04, <em>P<sub>out</sub></em> = 3750 W, <em>P<sub>in</sub></em> = 4400 W",
            required: "(a) <em>N<sub>r</sub></em> (rpm), (b) Torque <em>T</em> (N&middot;m), (c) Efficiency <em>&eta;</em> (%)",
            formula: "<em>N<sub>r</sub> = N<sub>s</sub>(1 &minus; s)</em> &nbsp;|&nbsp; <em>T = 60 P<sub>out</sub> / (2&pi; N<sub>r</sub>)</em> &nbsp;|&nbsp; <em>&eta; = (P<sub>out</sub>/P<sub>in</sub>)&times;100%</em>",
            steps: [
              calcStep('Step 0 — Convert SI Prefixes & Percentage to Base Units', 'Convert kW &rarr; W (kilo k = &times;10<sup>3</sup>) and 4% slip &rarr; decimal 0.04.', [
                'P<sub>out</sub> = 3.75 kW = 3.75 &times; 10<sup>3</sup> W = 3750 W',
                'P<sub>in</sub> = 4.40 kW = 4.40 &times; 10<sup>3</sup> W = 4400 W',
                's = 4% = 4 / 100 = 0.04'
              ]),
              calcStep('Step 1 (a) — Rotor Speed (N<sub>r</sub>)', 'Find synchronous speed N<sub>s</sub> first, then apply N<sub>r</sub> = N<sub>s</sub>(1 &minus; s).', [
                'N<sub>s</sub> = (120 &times; 50 Hz) / 4 poles = 1500 rpm',
                'N<sub>r</sub> = N<sub>s</sub> &times; (1 &minus; s)',
                'N<sub>r</sub> = 1500 rpm &times; (1 &minus; 0.04)',
                'N<sub>r</sub> = 1500 rpm &times; 0.96 = 1440 rpm'
              ]),
              calcStep('Step 2 (b) — Shaft Torque (T)', 'Use mechanical power in Watts (W) and speed in rpm.', [
                'T = (60 &times; P<sub>out</sub>) / (2&pi; &times; N<sub>r</sub>)',
                'T = (60 &times; 3750 W) / (2&pi; &times; 1440 rpm)',
                'T = 225,000 / 9047.79',
                'T = 24.87 N&middot;m'
              ]),
              calcStep('Step 3 (c) — Motor Efficiency (&eta;)', 'Divide mechanical output power by electrical input power, then multiply by 100%.', [
                '&eta; = (P<sub>out</sub> / P<sub>in</sub>) &times; 100%',
                '&eta; = (3750 W / 4400 W) &times; 100%',
                '&eta; = 0.8523 &times; 100% = 85.23%'
              ])
            ].join(''),
            answer: "N<sub>r</sub> = 1440 rpm | T = 24.87 N&middot;m | &eta; = 85.23%",
            interpretation: "The remaining 650 W (4400 &minus; 3750 W) is dissipated as copper I²R, iron core, friction, and windage losses."
          })}

          <div class="mistake-box">
            <h4>⚠️ Common Student Mistakes in Topic 3.0</h4>
            <ul>
              <li><strong>Using pole pairs instead of total poles:</strong> In <em>N<sub>s</sub> = 120f/P</em>, <em>P</em> is the <em>total number of poles</em> (e.g., 4 for a 4-pole motor, NOT 2).</li>
              <li><strong>Forgetting to convert % slip to decimal:</strong> In <em>f<sub>r</sub> = s &times; f</em> and <em>N<sub>r</sub> = N<sub>s</sub>(1 &minus; s)</em>, use <em>s = 0.04</em>, not 4.</li>
              <li><strong>Mixing up Fleming's Left &amp; Right Hand Rules:</strong> Remember <strong>L</strong>eft = <strong>M</strong>otor (force), <strong>R</strong>ight = <strong>G</strong>enerator (current).</li>
            </ul>
          </div>
        </div>
      </section>

      <!-- SIMULATOR -->
      <section id="sec-3-sim" class="topic-section open">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">⚡ Interactive Induction Motor Speed &amp; Slip Simulator <span class="auth-badge badge-supp">Interactive Lab</span></h2>
          </div>
          <label class="section-done-control"><input type="checkbox" class="section-chk" data-topic="3" data-section="sec-3-sim"><span>Mark as done</span></label>
        </div>
        <div class="section-body">
          <div class="sim-card">
            <div class="sim-header"><span>AC Induction Motor Explorer</span><span>Topic 3.4 Live Calculator</span></div>
            <div class="sim-body">
              <div class="sim-controls">
                <div class="sim-field"><label for="t3-f">Supply Frequency f (Hz)</label><input type="number" id="t3-f" value="50" step="5"></div>
                <div class="sim-field"><label for="t3-p">Number of Poles P (Even)</label><input type="number" id="t3-p" value="4" step="2" min="2"></div>
                <div class="sim-field"><label for="t3-nr">Measured Rotor Speed N<sub>r</sub> (rpm)</label><input type="number" id="t3-nr" value="1440" step="10"></div>
              </div>
              <button type="button" class="sim-btn" id="sim-t3-calc">Calculate Motor Parameters</button>
              <div id="sim-t3-out" class="sim-output"></div>
            </div>
          </div>

          <!-- INTERACTIVE LAB 6: ANIMATED 3-PHASE INDUCTION MOTOR (Ns vs Nr) -->
          <div class="sim-card">
            <div class="sim-header"><span>⚙️ Live Animated 3-Phase Induction Motor (Stator N<sub>s</sub> vs Rotor N<sub>r</sub>)</span><span>Topic 3.3 &amp; 3.4 Visual Lab</span></div>
            <div class="sim-body">
              <div class="sim-controls">
                <div class="sim-field"><label for="mot-freq">VFD Frequency f (Hz)</label><input type="number" id="mot-freq" value="50" min="5" max="100" step="5"></div>
                <div class="sim-field">
                  <label for="mot-poles">Stator Poles (P)</label>
                  <select id="mot-poles">
                    <option value="2">2 Poles (3000 rpm @ 50Hz)</option>
                    <option value="4" selected>4 Poles (1500 rpm @ 50Hz)</option>
                    <option value="6">6 Poles (1000 rpm @ 50Hz)</option>
                    <option value="8">8 Poles (750 rpm @ 50Hz)</option>
                  </select>
                </div>
                <div class="sim-field"><label for="mot-slip">Mechanical Load Slip (%)</label><input type="number" id="mot-slip" value="5" min="0" max="30" step="1"></div>
              </div>
              <div style="border-radius:8px; overflow:hidden; border:1px solid #334155; background:#0F172A;">
                <canvas id="lab-motor-canvas" width="760" height="260" style="width:100%; height:auto; display:block;"></canvas>
              </div>
              <div id="lab-motor-info" class="sim-output"></div>
            </div>
          </div>

          <div id="calc-checker-3"></div>
        </div>
      </section>

      ${topic3Html}

      <!-- TUTORIAL 3.1 LAUNCH CARD -->
      <section id="sec-tut-3-1" class="topic-section open" style="border-left:5px solid #E0A526;">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">📋 Tutorial 3.1: Individual Motor &amp; Generator Assessment <span class="auth-badge badge-official">Lecturer-Controlled</span></h2>
          </div>
        </div>
        <div class="section-body">
          <p style="font-size:0.93rem; color:#334155; margin-bottom:0.85rem;">
            Complete <strong>5 unique randomized questions</strong> (assigned individually by Matric No. from a 100-question Topic 3 bank covering Sections 3.1–3.4) within <strong>60 minutes</strong>. Write full manual solutions on paper, upload 1 clear photo per question for automated OCR &amp; AI integrity verification, and download your personalized question sheet.
          </p>
          <a href="tutorial3_1.html" class="sim-btn" style="background:#0B2A4A; color:#FFE6A8; text-decoration:none; font-weight:800; display:inline-block;">📝 Open Tutorial 3.1 &rarr;</a>
        </div>
      </section>

      <!-- QUIZ -->
      <section id="sec-3-quiz" class="topic-section open">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">📝 Topic 3.0 Reinforcement Quiz (10 Questions)</h2>
          </div>
          <label class="section-done-control"><input type="checkbox" class="section-chk" data-topic="3" data-section="sec-3-quiz"><span>Mark as done</span></label>
        </div>
        <div class="section-body">
          <div id="quiz-container-3" class="quiz-container"></div>
          ${formatSyncCard(3)}
        </div>
      </section>

      <div class="ref-box">
        <h3>Topic 3.0 Sources &amp; References (APA 7th Edition)</h3>
        <ol>
          <li>Aizura Abu Bakar, &amp; Nor Hamidah Yatim. (2025). <em>Electrical &amp; Electronic Technology (DJJ20263 Course Notes, Chapter 3: Motor and Generator)</em>. Department of Mechanical Engineering (JKM), Politeknik Merlimau Melaka.</li>
          <li>Department of Mechanical Engineering, Politeknik Merlimau Melaka. (2025). <em>DJJ20263 Electrical and Electronic Technology — Official Signed Course Outline (04.08.2025)</em>.</li>
          <li>Bird, J. (2022). <em>Bird's Electrical Circuit Theory and Technology</em> (7th ed.). Taylor &amp; Francis.</li>
          <li>Hambley, A. R. (2019). <em>Electrical Engineering: Principles &amp; Applications</em> (7th ed.). Pearson Education Limited.</li>
        </ol>
      </div>
    </main>
  </div>

  ${getFooter()}
  ${getCommonScripts()}
  <script>
    const topic3QuizData = ${JSON.stringify(topic3Quiz)};
    document.addEventListener('DOMContentLoaded', () => {
      EETTracker.init('3');
      EETQuiz.init('3', topic3QuizData);
      EETCalcChecker.init(3);

      (function initTorqueSpeedProbe() {
        const svg = document.getElementById('t3-ts-svg');
        const vLine = document.getElementById('t3-ts-probe-v');
        const hLine = document.getElementById('t3-ts-probe-h');
        const dot = document.getElementById('t3-ts-probe-dot');
        const out = document.getElementById('t3-ts-readout');
        if (!svg || !vLine || !hLine || !dot || !out) return;

        const x0 = 108, xMax = 838, plotW = 730;
        const y0 = 372, yTop = 66, plotH = 306;
        const Ns = 1500, TflNm = 25.0;

        function torquePct(s) {
          if (s <= 0) return 0;
          const sm = 0.20, Tk = 260;
          const kloss = (2 * Tk) / (s / sm + sm / s);
          const deepBar = s > sm ? 50 * Math.pow((s - sm) / (1 - sm), 3) : 0;
          return kloss + deepBar;
        }

        function setProbeNr(rawNr) {
          const nr = Math.max(0, Math.min(Ns, Math.round(Number(rawNr) || 0)));
          const s = (Ns - nr) / Ns;
          const tp = torquePct(s);
          const nm = (tp / 100) * TflNm;
          const px = (x0 + (nr / Ns) * plotW).toFixed(1);
          const py = (y0 - (tp / 300) * plotH).toFixed(1);

          vLine.setAttribute('d', 'M' + px + ' ' + yTop + ' L' + px + ' ' + y0);
          hLine.setAttribute('d', 'M' + x0 + ' ' + py + ' L' + px + ' ' + py);
          dot.setAttribute('cx', px);
          dot.setAttribute('cy', py);

          let zoneTxt = 'Accelerating (Unstable Slope)';
          let zoneBg = '#FEF3C7', zoneFg = '#92400E';
          if (nr === 0) {
            zoneTxt = 'Locked Rotor / Starting'; zoneBg = '#FEE2E2'; zoneFg = '#991B1B';
          } else if (nr >= 1500) {
            zoneTxt = 'Synchronous Speed (Zero Torque)'; zoneBg = '#E2E8F0'; zoneFg = '#0B2A4A';
          } else if (nr >= 1410 && nr <= 1470) {
            zoneTxt = 'Rated Full-Load Zone (Stable)'; zoneBg = '#DCFCE7'; zoneFg = '#166534';
          } else if (nr > 1215) {
            zoneTxt = 'Light / Normal Working Slope (Stable)'; zoneBg = '#DCFCE7'; zoneFg = '#166534';
          } else if (nr >= 1185 && nr <= 1215) {
            zoneTxt = 'Breakdown / Max Torque Peak'; zoneBg = '#FFEDD5'; zoneFg = '#9A3412';
          }

          out.innerHTML =
            '🎯 <strong>Interactive Probe:</strong> ' +
            '<span style="color:#1F5FA8;">N<sub>r</sub> = ' + nr + ' rpm</span> &bull; ' +
            '<span style="color:#475569;">Slip s = ' + s.toFixed(3) + ' (' + (s * 100).toFixed(1) + '%)</span> &bull; ' +
            '<span style="color:#15803D;">Torque T = ' + tp.toFixed(1) + '% T<sub>FL</sub> (' + nm.toFixed(1) + ' N&middot;m)</span> &bull; ' +
            '<span style="background:' + zoneBg + '; color:' + zoneFg + '; padding:1px 7px; border-radius:999px; font-size:0.76rem;">' + zoneTxt + '</span>';
        }

        function clientXToNr(clientX) {
          const rect = svg.getBoundingClientRect();
          if (!rect.width) return 1440;
          const svgX = ((clientX - rect.left) / rect.width) * 960;
          return ((svgX - x0) / plotW) * Ns;
        }

        let dragging = false;
        svg.addEventListener('pointerdown', (e) => {
          dragging = true;
          try { svg.setPointerCapture(e.pointerId); } catch (err) {}
          setProbeNr(clientXToNr(e.clientX));
        });
        svg.addEventListener('pointermove', (e) => {
          if (!dragging) return;
          setProbeNr(clientXToNr(e.clientX));
        });
        ['pointerup', 'pointercancel'].forEach(ev => {
          svg.addEventListener(ev, () => { dragging = false; });
        });

        document.querySelectorAll('.t3-ts-preset').forEach(btn => {
          btn.addEventListener('click', () => setProbeNr(btn.getAttribute('data-nr')));
        });
      })();
    });
  </script>
</body>
</html>`;

fs.writeFileSync(path.join(__dirname, '..', 'topic3.html'), html, 'utf8');
console.log('Generated topic3.html successfully.');
