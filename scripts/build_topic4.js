const fs = require('fs');
const path = require('path');
const { getHead, getHeader, getFooter, formatWorkedExample, calcStep, formatSyncCard, formatSlideDeckBar, getCommonScripts } = require('./build_helpers');
const { npnSym } = require('./build_circuit_svgs');

// H-bridge switch drawn as an IEC NPN transistor; right-hand leg is mirrored so its base faces outward.
function hbQ(legX, cy, on, name, side) {
  const r = 16, cx = legX - 8;
  const sym = npnSym(cx, cy, { r, baseLead: 10, fill: on ? '#DCFCE7' : '#F1F5F9', color: on ? '#166534' : '#475569' });
  const g = side === 'right' ? `<g transform="translate(${2 * legX},0) scale(-1,1)">${sym}</g>` : sym;
  const tx = side === 'right' ? legX + 40 : legX - 40;
  const anchor = side === 'right' ? 'start' : 'end';
  return `${g}
              <text x="${tx}" y="${cy + 4}" text-anchor="${anchor}" font-size="12" font-weight="800" fill="${on ? '#166534' : '#475569'}">${name} (${on ? 'ON' : 'OFF'})</text>`;
}

const topic4Quiz = [
  {
    tag: "4.1",
    question: "What is the essential feature that distinguishes a CLOSED-LOOP control system from an OPEN-LOOP control system?",
    options: [
      "It uses a larger power supply",
      "It uses a feedback sensor to compare actual output against the desired setpoint and correct error",
      "It has no actuator",
      "It only operates with manual push-button switches"
    ],
    correct: 1,
    explanation: "Closed-loop (feedback) systems measure actual output (e.g., room temperature in an air conditioner) and continuously adjust the actuator to minimise error."
  },
  {
    tag: "4.1",
    question: "Which logic gate outputs HIGH (1) ONLY when its two inputs are DIFFERENT (one is 1 and the other is 0)?",
    options: ["AND", "NAND", "XOR", "XNOR"],
    correct: 2,
    explanation: "XOR (Exclusive-OR) outputs 1 for (0,1) and (1,0), and outputs 0 when both inputs are identical (0,0) or (1,1)."
  },
  {
    tag: "4.1",
    question: "According to De Morgan's Theorem, the Boolean expression (A + B)&#773; is equivalent to:",
    options: ["A&#773; + B&#773;", "A&#773; &middot; B&#773;", "A &middot; B", "A + B"],
    correct: 1,
    explanation: "De Morgan's Law states: break the bar, change the sign → (A + B)̄ = Ā · B̄ (a NOR gate equals an AND gate with inverted inputs)."
  },
  {
    tag: "4.1",
    question: "What is the decimal value of the 4-bit binary number 1011<sub>2</sub>?",
    options: ["9", "10", "11", "13"],
    correct: 2,
    explanation: "1011₂ = (1×8) + (0×4) + (1×2) + (1×1) = 8 + 0 + 2 + 1 = 11."
  },
  {
    tag: "4.2",
    question: "In an Active-Low push-button input circuit connected to a microcontroller pin, what is the logic state at the input pin when the button is PRESSED?",
    options: ["Logic 1 (HIGH / +5 V)", "Logic 0 (LOW / 0 V)", "Floating / undefined", "AC sinusoidal wave"],
    correct: 1,
    explanation: "An Active-Low switch uses a pull-up resistor to hold the pin HIGH when unpressed, and shorts the pin to GND (Logic 0) when pressed."
  },
  {
    tag: "4.2",
    question: "In an H-Bridge DC motor driver (transistors Q1, Q2 on top; Q3, Q4 on bottom), which pair of transistors must be turned ON simultaneously to drive the motor FORWARD?",
    options: ["Q1 and Q3 (same side)", "Q1 and Q4 (diagonal pair)", "Q2 and Q4 (same side)", "All four Q1, Q2, Q3, Q4"],
    correct: 1,
    explanation: "Turning ON diagonal pair Q1 + Q4 drives current left-to-right (Forward); Q2 + Q3 drives right-to-left (Reverse). Turning on same-side pairs (Q1+Q3) causes a destructive short circuit (shoot-through)."
  },
  {
    tag: "4.2",
    question: "Why is a flyback (freewheeling) diode connected in reverse-parallel across a relay coil driven by a transistor switch?",
    options: [
      "To increase relay coil current",
      "To protect the transistor from high-voltage inductive kickback spikes when the coil switches OFF",
      "To convert DC into AC",
      "To slow down the microcontroller clock"
    ],
    correct: 1,
    explanation: "Because e = -L(dI/dt), abruptly switching off an inductive coil generates a large reverse voltage spike; the flyback diode safely circulates this current."
  },
  {
    tag: "4.3",
    question: "Which type of memory is VOLATILE (loses all stored data when power is removed) and holds runtime variables during program execution?",
    options: ["ROM", "RAM", "Flash / EEPROM", "Hard disk drive"],
    correct: 1,
    explanation: "RAM (Random Access Memory) is volatile read/write workspace, whereas ROM/Flash is non-volatile and retains firmware across power cycles."
  },
  {
    tag: "4.3",
    question: "Which industrial controller is ruggedised for factory environments, accepts 24 V DC sensor I/O, and is commonly programmed using Ladder Diagram (LD)?",
    options: ["PLC (Programmable Logic Controller)", "Desktop Microprocessor (MPU)", "7-Segment Display", "Linear Voltage Regulator"],
    correct: 0,
    explanation: "PLCs are purpose-built for harsh industrial automation with isolated 24 V I/O modules and IEC 61131-3 Ladder Logic programming."
  },
  {
    tag: "4.4",
    question: "A workshop press machine (Y) may operate ONLY when the safety guard is closed (A = 1) AND either the Left hand button (B = 1) OR Foot pedal (C = 1) is pressed. What is the Boolean equation for Y?",
    options: ["Y = A + B &middot; C", "Y = A &middot; (B + C)", "Y = A &middot; B &middot; C", "Y = (A + B) &middot; C"],
    correct: 1,
    explanation: "'Safety guard A AND (Left button B OR Foot pedal C)' translates directly to Y = A · (B + C)."
  }
];

const html = `${getHead('Topic 4.0: Automation Control System')}
<body>
  ${getHeader('topic4')}

  <div class="page-wrapper">
    <aside class="sidebar">
      <div class="sidebar-title"><span>Topic 4 Contents</span></div>
      <div class="sidebar-progress">
        <div class="progress-header"><span>Topic 4 Progress</span><span id="progress-text-4">0%</span></div>
        <div class="progress-bar-bg"><div id="progress-bar-4" class="progress-bar-fill"></div></div>
      </div>
      <ul class="toc-list">
        <li class="toc-item"><div class="toc-link-wrapper"><input type="checkbox" id="toc-chk-sec-4-1" class="section-chk" data-topic="4" data-section="sec-4-1"><a href="#sec-4-1" class="toc-link">4.1 Electronic Control, Gates &amp; Boolean Algebra</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><input type="checkbox" id="toc-chk-sec-4-2" class="section-chk" data-topic="4" data-section="sec-4-2"><a href="#sec-4-2" class="toc-link">4.2 Input/Output Peripherals &amp; H-Bridge</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><input type="checkbox" id="toc-chk-sec-4-3" class="section-chk" data-topic="4" data-section="sec-4-3"><a href="#sec-4-3" class="toc-link">4.3 Programming Control, Memory &amp; PLC/MCU/MPU</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><input type="checkbox" id="toc-chk-sec-4-4" class="section-chk" data-topic="4" data-section="sec-4-4"><a href="#sec-4-4" class="toc-link">4.4 Digital Gate Logic Design (Max 3 Inputs)</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><input type="checkbox" id="toc-chk-sec-4-sim" class="section-chk" data-topic="4" data-section="sec-4-sim"><a href="#sec-4-sim" class="toc-link">⚡ Interactive Logic Gate Simulator</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><a href="#sec-tut-4-1" class="toc-link">📋 Tutorial 4.1 (Timed Assessment)</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><input type="checkbox" id="toc-chk-sec-4-quiz" class="section-chk" data-topic="4" data-section="sec-4-quiz"><a href="#sec-4-quiz" class="toc-link">📝 Reinforcement Quiz (10 Qs)</a></div></li>
      </ul>
    </aside>

    <main class="content-area">
      <div class="topic-header">
        <span class="topic-badge">Topic 4.0 • W10–W14 • 7h Lecture, 5h Tutorial • Test 2</span>
        <h1 class="topic-title">Automation Control System</h1>
        <p class="topic-meta">Aligned to <strong>CLO1 (C3, PLO1)</strong>: Apply digital logic, I/O interfacing, and control system principles to mechanical automation.</p>
      </div>
      ${formatSlideDeckBar('topic4', 'DJJ20263_Topic_4_Automation_Control_System.pdf', 'Topic 4.0 – Automation Control System')}

      <!-- SECTION 4.1 -->
      <section id="sec-4-1" class="topic-section open">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">4.1 Electronic Control System, Logic Gates &amp; Boolean Algebra <span class="auth-badge badge-official">Official Syllabus</span></h2>
          </div>
          <label class="section-done-control"><input type="checkbox" class="section-chk" data-topic="4" data-section="sec-4-1"><span>Mark as done</span></label>
        </div>
        <div class="section-body">
          <ul>
            <li><strong>4.1.1 Open-Loop vs Closed-Loop Control:</strong>
              <ul>
                <li><em>Open-Loop:</em> No feedback; output is not measured (e.g., timed toaster, basic washing timer). Simple and cheap, but cannot correct disturbances.</li>
                <li><em>Closed-Loop:</em> Uses a feedback sensor to compare actual output against setpoint and automatically correct error (e.g., inverter air-conditioner, CNC servo axis, boiler temperature controller).</li>
              </ul>
            </li>
          </ul>

          <!-- Open-Loop vs Closed-Loop Control Visual Block Diagram -->
          <div class="diagram-frame">
            <svg viewBox="0 0 680 295" width="680" height="295" role="img" aria-label="Open-Loop vs Closed-Loop Control System Block Diagrams">
              <defs>
                <marker id="olcl-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#0B2A4A"/>
                </marker>
                <marker id="olcl-arr-fb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#16A34A"/>
                </marker>
              </defs>

              <!-- TOP PANEL: OPEN-LOOP -->
              <rect x="8" y="8" width="664" height="112" rx="10" fill="#FFFBEB" stroke="#FCD34D" stroke-width="1.6"/>
              <text x="24" y="29" font-size="12.5" font-weight="800" fill="#92400E">1. Open-Loop Control System (No Feedback)</text>
              <text x="656" y="29" text-anchor="end" font-size="10" font-weight="600" fill="#B45309">Example: Timed Toaster / Fixed Washing Timer</text>

              <!-- Input -> Controller -> Actuator/Plant -> Output -->
              <text x="58" y="62" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0B2A4A">Reference</text>
              <text x="58" y="75" text-anchor="middle" font-size="10" fill="#475569">Input (Timer)</text>
              <line x1="100" y1="68" x2="148" y2="68" stroke="#0B2A4A" stroke-width="2.2" marker-end="url(#olcl-arr)"/>

              <rect x="152" y="47" width="125" height="42" rx="7" fill="#FFFFFF" stroke="#0B2A4A" stroke-width="2"/>
              <text x="214" y="66" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0B2A4A">Controller</text>
              <text x="214" y="80" text-anchor="middle" font-size="9.5" fill="#475569">(Fixed Timing / Gain)</text>
              <line x1="277" y1="68" x2="325" y2="68" stroke="#0B2A4A" stroke-width="2.2" marker-end="url(#olcl-arr)"/>

              <rect x="329" y="47" width="155" height="42" rx="7" fill="#FEF3C7" stroke="#D97706" stroke-width="2"/>
              <text x="406" y="66" text-anchor="middle" font-size="11.5" font-weight="800" fill="#92400E">Actuator &amp; Plant</text>
              <text x="406" y="80" text-anchor="middle" font-size="9.5" fill="#78350F">(Heater / Motor Process)</text>
              <line x1="484" y1="68" x2="554" y2="68" stroke="#0B2A4A" stroke-width="2.2" marker-end="url(#olcl-arr)"/>

              <text x="608" y="64" text-anchor="middle" font-size="11" font-weight="800" fill="#0B2A4A">Output</text>
              <text x="608" y="78" text-anchor="middle" font-size="9.5" fill="#475569">(Unmeasured)</text>

              <text x="340" y="108" text-anchor="middle" font-size="10" font-weight="700" fill="#B45309">No feedback path &mdash; output does NOT adjust the input if external disturbances occur.</text>

              <!-- BOTTOM PANEL: CLOSED-LOOP -->
              <rect x="8" y="132" width="664" height="155" rx="10" fill="#EFF6FF" stroke="#93C5FD" stroke-width="1.6"/>
              <text x="24" y="153" font-size="12.5" font-weight="800" fill="#1E3A8A">2. Closed-Loop Control System (With Negative Feedback)</text>
              <text x="656" y="153" text-anchor="end" font-size="10" font-weight="600" fill="#1F5FA8">Example: Thermostat Air-Con / CNC Servo / Cruise Control</text>

              <!-- Setpoint -> Summing Junction -->
              <text x="52" y="187" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0B2A4A">Setpoint</text>
              <text x="52" y="200" text-anchor="middle" font-size="9.5" fill="#475569">r(t)</text>
              <line x1="84" y1="192" x2="122" y2="192" stroke="#0B2A4A" stroke-width="2.2" marker-end="url(#olcl-arr)"/>

              <!-- Summing Junction (Comparator) -->
              <circle cx="142" cy="192" r="16" fill="#FFFFFF" stroke="#0B2A4A" stroke-width="2.2"/>
              <text x="142" y="196" text-anchor="middle" font-size="13" font-weight="800" fill="#0B2A4A">&Sigma;</text>
              <text x="118" y="184" font-size="11" font-weight="800" fill="#16A34A">+</text>
              <text x="150" y="220" font-size="12" font-weight="800" fill="#DC2626">&minus;</text>

              <!-- Error Signal -> Controller -->
              <line x1="158" y1="192" x2="218" y2="192" stroke="#0B2A4A" stroke-width="2.2" marker-end="url(#olcl-arr)"/>
              <text x="188" y="184" text-anchor="middle" font-size="9.5" font-weight="700" fill="#DC2626">Error e(t)</text>

              <!-- Controller -->
              <rect x="222" y="171" width="120" height="42" rx="7" fill="#FFFFFF" stroke="#1F5FA8" stroke-width="2"/>
              <text x="282" y="190" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0B2A4A">Controller</text>
              <text x="282" y="204" text-anchor="middle" font-size="9.5" fill="#475569">(PLC / MCU / PID)</text>
              <line x1="342" y1="192" x2="386" y2="192" stroke="#0B2A4A" stroke-width="2.2" marker-end="url(#olcl-arr)"/>

              <!-- Actuator & Plant -->
              <rect x="390" y="171" width="142" height="42" rx="7" fill="#DBEAFE" stroke="#1F5FA8" stroke-width="2"/>
              <text x="461" y="190" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1E3A8A">Actuator &amp; Plant</text>
              <text x="461" y="204" text-anchor="middle" font-size="9.5" fill="#1F5FA8">(Motor / Valve / Compressor)</text>

              <!-- Controlled Output -->
              <line x1="532" y1="192" x2="604" y2="192" stroke="#0B2A4A" stroke-width="2.2" marker-end="url(#olcl-arr)"/>
              <circle cx="566" cy="192" r="4" fill="#16A34A"/>
              <text x="634" y="188" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0B2A4A">Controlled</text>
              <text x="634" y="201" text-anchor="middle" font-size="10" fill="#475569">Output y(t)</text>

              <!-- Feedback Path & Sensor -->
              <path d="M 566 192 L 566 254 L 444 254" fill="none" stroke="#16A34A" stroke-width="2.3" marker-end="url(#olcl-arr-fb)"/>
              <rect x="296" y="235" width="144" height="36" rx="7" fill="#DCFCE7" stroke="#16A34A" stroke-width="2"/>
              <text x="368" y="252" text-anchor="middle" font-size="11" font-weight="800" fill="#14532D">Feedback Sensor</text>
              <text x="368" y="265" text-anchor="middle" font-size="9" fill="#166534">(Thermistor / Encoder / Tacho)</text>
              <path d="M 296 254 L 142 254 L 142 212" fill="none" stroke="#16A34A" stroke-width="2.3" marker-end="url(#olcl-arr-fb)"/>
              <text x="220" y="248" text-anchor="middle" font-size="9.5" font-weight="700" fill="#166534">Measured Signal</text>

              <!-- Live Animated Control & Feedback Signal Pulses -->
              <g pointer-events="none">
                <!-- Open-loop forward-only amber pulses -->
                <circle r="3.6" fill="#D97706" stroke="#FFFFFF" stroke-width="1.2"><animateMotion dur="3.0s" repeatCount="indefinite" begin="0s" path="M 100 68 L 554 68"/></circle>
                <circle r="3.6" fill="#D97706" stroke="#FFFFFF" stroke-width="1.2"><animateMotion dur="3.0s" repeatCount="indefinite" begin="-1.5s" path="M 100 68 L 554 68"/></circle>
                <!-- Closed-loop forward blue pulses -->
                <circle r="3.6" fill="#2563EB" stroke="#FFFFFF" stroke-width="1.2"><animateMotion dur="3.0s" repeatCount="indefinite" begin="0s" path="M 84 192 L 604 192"/></circle>
                <circle r="3.6" fill="#2563EB" stroke="#FFFFFF" stroke-width="1.2"><animateMotion dur="3.0s" repeatCount="indefinite" begin="-1.5s" path="M 84 192 L 604 192"/></circle>
                <!-- Closed-loop negative feedback green pulses returning to Summing Junction -->
                <circle r="3.8" fill="#16A34A" stroke="#FFFFFF" stroke-width="1.2"><animateMotion dur="2.8s" repeatCount="indefinite" begin="0s" path="M 566 192 L 566 254 L 142 254 L 142 212"/></circle>
                <circle r="3.8" fill="#16A34A" stroke="#FFFFFF" stroke-width="1.2"><animateMotion dur="2.8s" repeatCount="indefinite" begin="-1.4s" path="M 566 192 L 566 254 L 142 254 L 142 212"/></circle>
              </g>
            </svg>
            <div class="diagram-caption">Figure 4.0: Structural comparison between Open-Loop Control (no feedback path) and Closed-Loop Control (continuous sensor feedback comparing actual output against setpoint to eliminate error).</div>
          </div>

          <ul>
            <li><strong>4.1.2 Engineering Control Diagrams:</strong></li>
          </ul>
          <div class="eet-table-wrap" style="margin:0.5rem 0 1rem;">
            <table class="eet-table">
              <thead><tr><th>Visual Example</th><th>Diagram Type</th><th>Definition</th><th>Purpose &amp; Advantages</th><th>Typical Application</th></tr></thead>
              <tbody>
                <tr>
                  <td>
                    <div class="diagram-frame" style="margin:0; padding:0.3rem; min-width:146px;">
                      <svg viewBox="0 0 150 76" width="144" height="74" role="img" aria-label="Block Diagram Visual Example">
                        <rect x="10" y="24" width="38" height="24" rx="4" fill="#DBEAFE" stroke="#1F5FA8" stroke-width="1.6"/>
                        <text x="29" y="39" text-anchor="middle" font-size="8" font-weight="800" fill="#0B2A4A">Sensor</text>
                        <line x1="48" y1="36" x2="57" y2="36" stroke="#0B2A4A" stroke-width="1.8"/>
                        <polygon points="55,33 61,36 55,39" fill="#0B2A4A"/>
                        <rect x="61" y="24" width="36" height="24" rx="4" fill="#FEF3C7" stroke="#D97706" stroke-width="1.6"/>
                        <text x="79" y="39" text-anchor="middle" font-size="8" font-weight="800" fill="#92400E">PLC</text>
                        <line x1="97" y1="36" x2="106" y2="36" stroke="#0B2A4A" stroke-width="1.8"/>
                        <polygon points="104,33 110,36 104,39" fill="#0B2A4A"/>
                        <rect x="110" y="24" width="34" height="24" rx="4" fill="#DCFCE7" stroke="#16A34A" stroke-width="1.6"/>
                        <text x="127" y="39" text-anchor="middle" font-size="8" font-weight="800" fill="#14532D">Motor</text>
                        <text x="75" y="14" text-anchor="middle" font-size="8" font-weight="800" fill="#0B2A4A">Functional Flow</text>
                        <text x="75" y="66" text-anchor="middle" font-size="7.5" fill="#475569">Input &rarr; Process &rarr; Output</text>
                      </svg>
                    </div>
                  </td>
                  <td><strong>Block Diagram</strong></td>
                  <td>High-level functional blocks connected by directional arrows.</td>
                  <td>Shows overall signal/energy flow without wiring clutter; fast system understanding.</td>
                  <td>Control loop overview, system architecture.</td>
                </tr>
                <tr>
                  <td>
                    <div class="diagram-frame" style="margin:0; padding:0.3rem; min-width:146px;">
                      <svg viewBox="0 0 150 76" width="144" height="74" role="img" aria-label="Schematic Diagram Visual Example">
                        <line x1="16" y1="18" x2="134" y2="18" stroke="#DC2626" stroke-width="2"/>
                        <text x="16" y="13" font-size="7.5" font-weight="800" fill="#DC2626">+24V</text>
                        <line x1="16" y1="62" x2="134" y2="62" stroke="#0B2A4A" stroke-width="2"/>
                        <text x="16" y="72" font-size="7.5" font-weight="800" fill="#0B2A4A">0V</text>
                        <!-- Pushbutton + Resistor + Coil -->
                        <line x1="42" y1="18" x2="42" y2="28" stroke="#0B2A4A" stroke-width="1.6"/>
                        <line x1="42" y1="28" x2="54" y2="40" stroke="#D97706" stroke-width="2"/>
                        <line x1="42" y1="42" x2="42" y2="62" stroke="#0B2A4A" stroke-width="1.6"/>
                        <text x="27" y="40" font-size="7.5" font-weight="700" fill="#0B2A4A">SW</text>
                        <line x1="42" y1="46" x2="98" y2="46" stroke="#1F5FA8" stroke-width="1.6"/>
                        <rect x="60" y="41" width="22" height="10" fill="#FFFFFF" stroke="#0B2A4A" stroke-width="1.5"/>
                        <rect x="98" y="34" width="22" height="20" fill="#EFF6FF" stroke="#1F5FA8" stroke-width="1.6"/>
                        <text x="109" y="47" text-anchor="middle" font-size="8" font-weight="800" fill="#0B2A4A">K1</text>
                        <line x1="109" y1="18" x2="109" y2="34" stroke="#0B2A4A" stroke-width="1.6"/>
                        <line x1="109" y1="54" x2="109" y2="62" stroke="#0B2A4A" stroke-width="1.6"/>
                      </svg>
                    </div>
                  </td>
                  <td><strong>Schematic Diagram</strong></td>
                  <td>Standardised IEC/IEEE electrical symbols showing circuit logic &amp; connections.</td>
                  <td>Essential for circuit analysis, calculation, and fault troubleshooting.</td>
                  <td>PCB design, motor starter control circuits.</td>
                </tr>
                <tr>
                  <td>
                    <div class="diagram-frame" style="margin:0; padding:0.3rem; min-width:146px;">
                      <svg viewBox="0 0 150 76" width="144" height="74" role="img" aria-label="Terminal Diagram Visual Example">
                        <text x="75" y="13" text-anchor="middle" font-size="8" font-weight="800" fill="#0B2A4A">Terminal Strip X1</text>
                        <!-- 4 terminal blocks -->
                        <rect x="26" y="24" width="24" height="28" fill="#F8FAFC" stroke="#0B2A4A" stroke-width="1.5"/>
                        <rect x="50" y="24" width="24" height="28" fill="#F8FAFC" stroke="#0B2A4A" stroke-width="1.5"/>
                        <rect x="74" y="24" width="24" height="28" fill="#F8FAFC" stroke="#0B2A4A" stroke-width="1.5"/>
                        <rect x="98" y="24" width="24" height="28" fill="#FEF3C7" stroke="#0B2A4A" stroke-width="1.5"/>
                        <text x="38" y="41" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0B2A4A">1</text>
                        <text x="62" y="41" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0B2A4A">2</text>
                        <text x="86" y="41" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0B2A4A">3</text>
                        <text x="110" y="41" text-anchor="middle" font-size="8.5" font-weight="800" fill="#166534">PE</text>
                        <!-- Wires in/out -->
                        <line x1="38" y1="16" x2="38" y2="24" stroke="#DC2626" stroke-width="1.8"/>
                        <line x1="62" y1="16" x2="62" y2="24" stroke="#2563EB" stroke-width="1.8"/>
                        <line x1="86" y1="16" x2="86" y2="24" stroke="#D97706" stroke-width="1.8"/>
                        <line x1="110" y1="16" x2="110" y2="24" stroke="#16A34A" stroke-width="1.8"/>
                        <line x1="38" y1="52" x2="38" y2="62" stroke="#DC2626" stroke-width="1.8"/>
                        <line x1="62" y1="52" x2="62" y2="62" stroke="#2563EB" stroke-width="1.8"/>
                        <line x1="86" y1="52" x2="86" y2="62" stroke="#D97706" stroke-width="1.8"/>
                        <line x1="110" y1="52" x2="110" y2="62" stroke="#16A34A" stroke-width="1.8"/>
                        <text x="38" y="71" text-anchor="middle" font-size="7" font-weight="700" fill="#DC2626">L1</text>
                        <text x="62" y="71" text-anchor="middle" font-size="7" font-weight="700" fill="#2563EB">N</text>
                        <text x="86" y="71" text-anchor="middle" font-size="7" font-weight="700" fill="#B45309">S1</text>
                        <text x="110" y="71" text-anchor="middle" font-size="7" font-weight="700" fill="#166534">GND</text>
                      </svg>
                    </div>
                  </td>
                  <td><strong>Terminal Diagram</strong></td>
                  <td>Shows physical numbered terminals and wire/cable termination points.</td>
                  <td>Guides technicians exactly where to land cables; reduces wiring errors.</td>
                  <td>Control panels, PLC I/O terminal strips.</td>
                </tr>
                <tr>
                  <td>
                    <div class="diagram-frame" style="margin:0; padding:0.3rem; min-width:146px;">
                      <svg viewBox="0 0 150 76" width="144" height="74" role="img" aria-label="Layout and Wiring Diagram Visual Example">
                        <!-- Cabinet enclosure -->
                        <rect x="14" y="10" width="122" height="58" rx="4" fill="#F1F5F9" stroke="#334155" stroke-width="1.8"/>
                        <!-- Cable trunking duct -->
                        <rect x="20" y="35" width="110" height="8" fill="#CBD5E1" stroke="#64748B" stroke-width="1"/>
                        <text x="75" y="41.5" text-anchor="middle" font-size="6.2" font-weight="700" fill="#334155">CABLE TRUNKING DUCT</text>
                        <!-- Top DIN rail modules -->
                        <rect x="22" y="14" width="24" height="18" rx="2" fill="#FEE2E2" stroke="#DC2626" stroke-width="1.2"/>
                        <text x="34" y="25" text-anchor="middle" font-size="7" font-weight="800" fill="#991B1B">MCB</text>
                        <rect x="52" y="14" width="32" height="18" rx="2" fill="#FEF3C7" stroke="#D97706" stroke-width="1.2"/>
                        <text x="68" y="25" text-anchor="middle" font-size="7" font-weight="800" fill="#92400E">24V PSU</text>
                        <rect x="90" y="14" width="38" height="18" rx="2" fill="#DBEAFE" stroke="#1F5FA8" stroke-width="1.2"/>
                        <text x="109" y="25" text-anchor="middle" font-size="7" font-weight="800" fill="#1E3A8A">PLC CPU</text>
                        <!-- Bottom DIN rail -->
                        <rect x="22" y="46" width="44" height="16" rx="2" fill="#DCFCE7" stroke="#16A34A" stroke-width="1.2"/>
                        <text x="44" y="56.5" text-anchor="middle" font-size="7" font-weight="800" fill="#14532D">RELAYS</text>
                        <rect x="74" y="46" width="54" height="16" rx="2" fill="#E2E8F0" stroke="#475569" stroke-width="1.2"/>
                        <text x="101" y="56.5" text-anchor="middle" font-size="7" font-weight="800" fill="#0B2A4A">TERMINALS</text>
                      </svg>
                    </div>
                  </td>
                  <td><strong>Layout / Wiring Diagram</strong></td>
                  <td>Shows physical component placement and cable routing inside an enclosure or building.</td>
                  <td>Guides physical assembly, panel fabrication, and maintenance access.</td>
                  <td>Electrical floor plans, DB cabinets, PCB layout.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <ul>
            <li><strong>4.1.3 Analogue vs Digital Signals:</strong> Analogue signals vary continuously over time (e.g., 0–10 V temperature sensor, 4–20 mA pressure loop). Digital signals take discrete binary states: Logic <strong>0 (LOW)</strong> and Logic <strong>1 (HIGH)</strong>—immune to small noise and ideal for microcontrollers/PLCs.</li>
          </ul>

          <h3 style="color:#0B2A4A; margin:1rem 0 0.5rem;">4.1.4 Seven Standard Logic Gates</h3>
          <div class="eet-table-wrap">
            <table class="eet-table">
              <thead><tr><th>Gate</th><th>Boolean Expression</th><th>Output Rule (Inputs A, B)</th><th>Outputs for (00, 01, 10, 11)</th></tr></thead>
              <tbody>
                <tr><td><strong>AND</strong></td><td><em>Y = A &middot; B</em></td><td>HIGH only if ALL inputs are HIGH.</td><td>0, 0, 0, <strong>1</strong></td></tr>
                <tr><td><strong>OR</strong></td><td><em>Y = A + B</em></td><td>HIGH if AT LEAST ONE input is HIGH.</td><td>0, <strong>1, 1, 1</strong></td></tr>
                <tr><td><strong>NOT</strong></td><td><em>Y = A&#773;</em></td><td>Inverts single input (0 &rarr; 1, 1 &rarr; 0).</td><td>A=0 &rarr; <strong>1</strong>; A=1 &rarr; 0</td></tr>
                <tr><td><strong>NAND</strong></td><td><em>Y = (A &middot; B)&#773;</em></td><td>Inverted AND; LOW only if ALL inputs are HIGH.</td><td><strong>1, 1, 1</strong>, 0</td></tr>
                <tr><td><strong>NOR</strong></td><td><em>Y = (A + B)&#773;</em></td><td>Inverted OR; HIGH only if ALL inputs are LOW.</td><td><strong>1</strong>, 0, 0, 0</td></tr>
                <tr><td><strong>XOR</strong></td><td><em>Y = A &oplus; B</em></td><td>HIGH when inputs are DIFFERENT.</td><td>0, <strong>1, 1</strong>, 0</td></tr>
                <tr><td><strong>XNOR</strong></td><td><em>Y = (A &oplus; B)&#773;</em></td><td>HIGH when inputs are EQUAL.</td><td><strong>1</strong>, 0, 0, <strong>1</strong></td></tr>
              </tbody>
            </table>
          </div>

          <!-- Digital Logic Timing Diagram SVG (Aligned to eBook 4.1.5) -->
          <div class="diagram-frame">
            <svg viewBox="0 0 600 190" width="600" height="190" role="img" aria-label="Digital Logic Gate Timing Diagrams for AND, OR, and NOT">
              <text x="300" y="18" text-anchor="middle" font-size="12" font-weight="800" fill="#0B2A4A">Logic Gate Timing Diagram (Inputs A, B &rarr; AND, OR, NOT Outputs)</text>
              <!-- Vertical time grid -->
              <line x1="110" y1="28" x2="110" y2="176" stroke="#CBD5E1" stroke-dasharray="3,3"/>
              <line x1="220" y1="28" x2="220" y2="176" stroke="#CBD5E1" stroke-dasharray="3,3"/>
              <line x1="330" y1="28" x2="330" y2="176" stroke="#CBD5E1" stroke-dasharray="3,3"/>
              <line x1="440" y1="28" x2="440" y2="176" stroke="#CBD5E1" stroke-dasharray="3,3"/>
              <line x1="550" y1="28" x2="550" y2="176" stroke="#CBD5E1" stroke-dasharray="3,3"/>
              <!-- Input A: 0, 0, 1, 1 -->
              <text x="98" y="47" text-anchor="end" font-size="11.5" font-weight="800" fill="#0B2A4A">Input A</text>
              <polyline points="110,50 330,50 330,32 550,32" fill="none" stroke="#1E69AA" stroke-width="2.5"/>
              <text x="165" y="46" text-anchor="middle" font-size="10" fill="#475569">0</text><text x="275" y="46" text-anchor="middle" font-size="10" fill="#475569">0</text><text x="385" y="46" text-anchor="middle" font-size="10" fill="#1E69AA" font-weight="700">1</text><text x="495" y="46" text-anchor="middle" font-size="10" fill="#1E69AA" font-weight="700">1</text>
              <!-- Input B: 0, 1, 0, 1 -->
              <text x="98" y="79" text-anchor="end" font-size="11.5" font-weight="800" fill="#0B2A4A">Input B</text>
              <polyline points="110,82 220,82 220,64 330,64 330,82 440,82 440,64 550,64" fill="none" stroke="#1E69AA" stroke-width="2.5"/>
              <text x="165" y="78" text-anchor="middle" font-size="10" fill="#475569">0</text><text x="275" y="78" text-anchor="middle" font-size="10" fill="#1E69AA" font-weight="700">1</text><text x="385" y="78" text-anchor="middle" font-size="10" fill="#475569">0</text><text x="495" y="78" text-anchor="middle" font-size="10" fill="#1E69AA" font-weight="700">1</text>
              <!-- AND (A.B): 0, 0, 0, 1 -->
              <text x="98" y="111" text-anchor="end" font-size="11.5" font-weight="800" fill="#166534">AND (A&middot;B)</text>
              <polyline points="110,114 440,114 440,96 550,96" fill="none" stroke="#16A34A" stroke-width="2.5"/>
              <text x="165" y="110" text-anchor="middle" font-size="10" fill="#475569">0</text><text x="275" y="110" text-anchor="middle" font-size="10" fill="#475569">0</text><text x="385" y="110" text-anchor="middle" font-size="10" fill="#475569">0</text><text x="495" y="110" text-anchor="middle" font-size="10" fill="#166534" font-weight="700">1</text>
              <!-- OR (A+B): 0, 1, 1, 1 -->
              <text x="98" y="143" text-anchor="end" font-size="11.5" font-weight="800" fill="#B45309">OR (A+B)</text>
              <polyline points="110,146 220,146 220,128 550,128" fill="none" stroke="#D97706" stroke-width="2.5"/>
              <text x="165" y="142" text-anchor="middle" font-size="10" fill="#475569">0</text><text x="275" y="142" text-anchor="middle" font-size="10" fill="#B45309" font-weight="700">1</text><text x="385" y="142" text-anchor="middle" font-size="10" fill="#B45309" font-weight="700">1</text><text x="495" y="142" text-anchor="middle" font-size="10" fill="#B45309" font-weight="700">1</text>
              <!-- NOT A: 1, 1, 0, 0 -->
              <text x="98" y="173" text-anchor="end" font-size="11.5" font-weight="800" fill="#C92A2A">NOT A</text>
              <polyline points="110,158 330,158 330,176 550,176" fill="none" stroke="#DC2626" stroke-width="2.5"/>
              <text x="165" y="172" text-anchor="middle" font-size="10" fill="#C92A2A" font-weight="700">1</text><text x="275" y="172" text-anchor="middle" font-size="10" fill="#C92A2A" font-weight="700">1</text><text x="385" y="172" text-anchor="middle" font-size="10" fill="#475569">0</text><text x="495" y="172" text-anchor="middle" font-size="10" fill="#475569">0</text>
            </svg>
            <div class="diagram-caption">Figure 4.0: Digital timing diagram showing how AND, OR, and NOT gate outputs respond over time to binary inputs A and B.</div>
          </div>

          <h3 style="color:#0B2A4A; margin:1rem 0 0.5rem;">4.1.5 Binary System &amp; Key Laws of Boolean Algebra</h3>
          <p>Binary weights (4-bit): <strong>8 – 4 – 2 – 1</strong> (2<sup>3</sup>, 2<sup>2</sup>, 2<sup>1</sup>, 2<sup>0</sup>). Essential Boolean identities:</p>
          <ul>
            <li><strong>Identity:</strong> <em>A + 0 = A</em> &nbsp;|&nbsp; <em>A &middot; 1 = A</em></li>
            <li><strong>Null / Annulment:</strong> <em>A + 1 = 1</em> &nbsp;|&nbsp; <em>A &middot; 0 = 0</em></li>
            <li><strong>Idempotent:</strong> <em>A + A = A</em> &nbsp;|&nbsp; <em>A &middot; A = A</em></li>
            <li><strong>Complement:</strong> <em>A + A&#773; = 1</em> &nbsp;|&nbsp; <em>A &middot; A&#773; = 0</em></li>
            <li><strong>Commutative &amp; Distributive:</strong> <em>A + B = B + A</em> &nbsp;|&nbsp; <em>A(B + C) = AB + AC</em></li>
            <li><strong>De Morgan's Theorems:</strong> <em>(A &middot; B)&#773; = A&#773; + B&#773;</em> &nbsp;|&nbsp; <em>(A + B)&#773; = A&#773; &middot; B&#773;</em></li>
          </ul>
        </div>
      </section>

      <!-- SECTION 4.2 -->
      <section id="sec-4-2" class="topic-section">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">4.2 Input &amp; Output Peripherals and Interfacing <span class="auth-badge badge-official">Official Syllabus</span></h2>
          </div>
          <label class="section-done-control"><input type="checkbox" class="section-chk" data-topic="4" data-section="sec-4-2"><span>Mark as done</span></label>
        </div>
        <div class="section-body">
          <ul>
            <li><strong>4.2.1 Switches as Input Devices:</strong> Momentary push-buttons (Normally Open NO for Start, Normally Closed NC for Emergency Stop), toggle switches (SPST/SPDT), mechanical limit switches (end-of-travel detection), and selector switches.</li>
            <li><strong>4.2.2 Sensors &amp; Transducers:</strong> A <em>transducer</em> converts energy from one physical form into another (typically converting a physical quantity into an electrical signal). Common automation sensors:</li>
          </ul>
          <div class="eet-table-wrap" style="margin:0.5rem 0 1rem;">
            <table class="eet-table">
              <thead><tr><th>Physical Visual</th><th>IEC Symbol</th><th>Sensor Type</th><th>Operating Principle &amp; Function</th><th>Industrial / Automation Use</th></tr></thead>
              <tbody>
                <tr>
                  <td>
                    <div class="diagram-frame" style="margin:0; padding:0.3rem; min-width:122px;">
                      <svg viewBox="0 0 120 76" width="116" height="74" role="img" aria-label="Cylindrical Inductive Proximity Sensor">
                        <rect x="18" y="24" width="64" height="24" rx="3" fill="#CBD5E1" stroke="#334155" stroke-width="1.8"/>
                        <path d="M28 24 L28 48 M36 24 L36 48 M44 24 L44 48 M52 24 L52 48 M60 24 L60 48 M68 24 L68 48" stroke="#64748B" stroke-width="1.2"/>
                        <rect x="82" y="26" width="12" height="20" rx="2" fill="#2563EB" stroke="#1E3A8A" stroke-width="1.5"/>
                        <path d="M98 28 Q105 36 98 44 M104 24 Q113 36 104 48" fill="none" stroke="#16A34A" stroke-width="1.8"/>
                        <line x1="6" y1="36" x2="18" y2="36" stroke="#0B2A4A" stroke-width="3"/>
                        <text x="60" y="15" text-anchor="middle" font-size="8" font-weight="800" fill="#0B2A4A">M18 Barrel Sensor</text>
                        <text x="60" y="68" text-anchor="middle" font-size="7.8" font-weight="700" fill="#1F5FA8">Sensing Face &rarr;</text>
                      </svg>
                    </div>
                  </td>
                  <td>
                    <div class="diagram-frame" style="margin:0; padding:0.3rem; min-width:96px;">
                      <svg viewBox="0 0 92 76" width="88" height="74" role="img" aria-label="IEC Proximity Sensor Symbol">
                        <polygon points="46,12 72,38 46,64 20,38" fill="#EFF6FF" stroke="#0B2A4A" stroke-width="2"/>
                        <line x1="6" y1="38" x2="20" y2="38" stroke="#0B2A4A" stroke-width="2"/>
                        <line x1="72" y1="38" x2="86" y2="38" stroke="#0B2A4A" stroke-width="2"/>
                        <line x1="34" y1="30" x2="34" y2="46" stroke="#1F5FA8" stroke-width="2"/>
                        <line x1="58" y1="30" x2="58" y2="46" stroke="#1F5FA8" stroke-width="2"/>
                        <text x="46" y="42" text-anchor="middle" font-size="10" font-weight="800" fill="#0B2A4A">S</text>
                      </svg>
                    </div>
                  </td>
                  <td><strong>Proximity Sensor</strong></td>
                  <td>Detects presence of nearby objects without physical contact (inductive for metals, capacitive for non-metals).</td>
                  <td>Conveyor part counting, robotic gripper detection.</td>
                </tr>
                <tr>
                  <td>
                    <div class="diagram-frame" style="margin:0; padding:0.3rem; min-width:122px;">
                      <svg viewBox="0 0 120 76" width="116" height="74" role="img" aria-label="PIR Motion Sensor Module">
                        <rect x="26" y="40" width="68" height="16" rx="3" fill="#16A34A" stroke="#14532D" stroke-width="1.6"/>
                        <path d="M36 40 A24 22 0 0 1 84 40 Z" fill="#F8FAFC" stroke="#64748B" stroke-width="1.8"/>
                        <path d="M46 40 A14 14 0 0 1 74 40" fill="none" stroke="#CBD5E1" stroke-width="1.2"/>
                        <line x1="48" y1="56" x2="48" y2="66" stroke="#475569" stroke-width="2"/>
                        <line x1="60" y1="56" x2="60" y2="66" stroke="#475569" stroke-width="2"/>
                        <line x1="72" y1="56" x2="72" y2="66" stroke="#475569" stroke-width="2"/>
                        <text x="60" y="14" text-anchor="middle" font-size="8" font-weight="800" fill="#0B2A4A">PIR Fresnel Dome</text>
                      </svg>
                    </div>
                  </td>
                  <td>
                    <div class="diagram-frame" style="margin:0; padding:0.3rem; min-width:96px;">
                      <svg viewBox="0 0 92 76" width="88" height="74" role="img" aria-label="IEC PIR Motion Sensor Symbol">
                        <rect x="24" y="18" width="44" height="40" rx="5" fill="#FFFBEB" stroke="#0B2A4A" stroke-width="2"/>
                        <text x="46" y="42" text-anchor="middle" font-size="11" font-weight="800" fill="#B45309">PIR</text>
                        <path d="M8 28 L20 34 M8 40 L20 46" stroke="#DC2626" stroke-width="1.8"/>
                        <line x1="68" y1="38" x2="86" y2="38" stroke="#0B2A4A" stroke-width="2"/>
                      </svg>
                    </div>
                  </td>
                  <td><strong>Motion Sensor (PIR)</strong></td>
                  <td>Passive Infrared sensor detects changes in thermal infrared radiation when warm bodies move across its field of view.</td>
                  <td>Smart lighting, security &amp; workspace safety zones.</td>
                </tr>
                <tr>
                  <td>
                    <div class="diagram-frame" style="margin:0; padding:0.3rem; min-width:122px;">
                      <svg viewBox="0 0 120 76" width="116" height="74" role="img" aria-label="Infrared IR Emitter and Photodiode Module">
                        <rect x="20" y="24" width="58" height="32" rx="4" fill="#1E3A8A" stroke="#0B2A4A" stroke-width="1.6"/>
                        <circle cx="88" cy="33" r="6" fill="#E0F2FE" stroke="#0284C7" stroke-width="1.6"/>
                        <circle cx="88" cy="47" r="6" fill="#1E293B" stroke="#475569" stroke-width="1.6"/>
                        <path d="M98 33 L112 33" stroke="#DC2626" stroke-width="1.8" stroke-dasharray="3,2"/>
                        <path d="M112 47 L98 47" stroke="#16A34A" stroke-width="1.8" stroke-dasharray="3,2"/>
                        <text x="49" y="44" text-anchor="middle" font-size="8.5" font-weight="800" fill="#FFE6A8">IR PCB</text>
                        <text x="60" y="15" text-anchor="middle" font-size="8" font-weight="800" fill="#0B2A4A">IR TX / RX Pair</text>
                      </svg>
                    </div>
                  </td>
                  <td>
                    <div class="diagram-frame" style="margin:0; padding:0.3rem; min-width:96px;">
                      <svg viewBox="0 0 92 76" width="88" height="74" role="img" aria-label="IEC Optical Photodiode Symbol">
                        <line x1="10" y1="38" x2="82" y2="38" stroke="#0B2A4A" stroke-width="2"/>
                        <polygon points="34,26 34,50 54,38" fill="#DBEAFE" stroke="#0B2A4A" stroke-width="2"/>
                        <line x1="54" y1="26" x2="54" y2="50" stroke="#0B2A4A" stroke-width="2.2"/>
                        <path d="M36 14 L44 22 M46 14 L54 22" stroke="#DC2626" stroke-width="1.8"/>
                        <text x="46" y="68" text-anchor="middle" font-size="8" font-weight="700" fill="#1F5FA8">Opto / IR</text>
                      </svg>
                    </div>
                  </td>
                  <td><strong>Infrared (IR) Sensor</strong></td>
                  <td>Emits and/or detects invisible infrared radiation to sense obstacles, line tracking, or reflective targets.</td>
                  <td>Line-following robots, optical object counters.</td>
                </tr>
                <tr>
                  <td>
                    <div class="diagram-frame" style="margin:0; padding:0.3rem; min-width:122px;">
                      <svg viewBox="0 0 120 76" width="116" height="74" role="img" aria-label="Industrial Pressure Transducer">
                        <rect x="44" y="18" width="32" height="26" rx="4" fill="#94A3B8" stroke="#1E293B" stroke-width="1.8"/>
                        <rect x="40" y="44" width="40" height="8" rx="1" fill="#64748B" stroke="#1E293B" stroke-width="1.4"/>
                        <rect x="50" y="52" width="20" height="14" fill="#D97706" stroke="#78350F" stroke-width="1.5"/>
                        <text x="60" y="34" text-anchor="middle" font-size="8.5" font-weight="800" fill="#FFF">BAR</text>
                        <text x="60" y="12" text-anchor="middle" font-size="8" font-weight="800" fill="#0B2A4A">Pressure Probe</text>
                      </svg>
                    </div>
                  </td>
                  <td>
                    <div class="diagram-frame" style="margin:0; padding:0.3rem; min-width:96px;">
                      <svg viewBox="0 0 92 76" width="88" height="74" role="img" aria-label="IEC Pressure Sensor Symbol">
                        <circle cx="46" cy="36" r="20" fill="#EFF6FF" stroke="#0B2A4A" stroke-width="2"/>
                        <text x="46" y="41" text-anchor="middle" font-size="14" font-weight="800" fill="#1F5FA8">P</text>
                        <line x1="6" y1="36" x2="26" y2="36" stroke="#0B2A4A" stroke-width="2"/>
                        <line x1="66" y1="36" x2="86" y2="36" stroke="#0B2A4A" stroke-width="2"/>
                        <text x="46" y="70" text-anchor="middle" font-size="7.8" font-weight="700" fill="#0B2A4A">PT / Switch</text>
                      </svg>
                    </div>
                  </td>
                  <td><strong>Pressure Sensor</strong></td>
                  <td>Converts fluid, gas, or pneumatic pressure into a proportional electrical signal (e.g., 4–20 mA or 0–10 V).</td>
                  <td>Hydraulic presses, pneumatic cylinders, boilers.</td>
                </tr>
                <tr>
                  <td>
                    <div class="diagram-frame" style="margin:0; padding:0.3rem; min-width:122px;">
                      <svg viewBox="0 0 120 76" width="116" height="74" role="img" aria-label="RTD PT100 and Thermocouple Temperature Probe">
                        <rect x="28" y="30" width="66" height="14" rx="7" fill="#CBD5E1" stroke="#334155" stroke-width="1.8"/>
                        <circle cx="90" cy="37" r="5" fill="#DC2626"/>
                        <line x1="10" y1="34" x2="28" y2="34" stroke="#DC2626" stroke-width="2.2"/>
                        <line x1="10" y1="40" x2="28" y2="40" stroke="#1F5FA8" stroke-width="2.2"/>
                        <text x="60" y="18" text-anchor="middle" font-size="8" font-weight="800" fill="#0B2A4A">RTD / Thermocouple</text>
                        <text x="60" y="64" text-anchor="middle" font-size="7.8" font-weight="700" fill="#DC2626">Heat &rarr; &Omega; / mV</text>
                      </svg>
                    </div>
                  </td>
                  <td>
                    <div class="diagram-frame" style="margin:0; padding:0.3rem; min-width:96px;">
                      <svg viewBox="0 0 92 76" width="88" height="74" role="img" aria-label="IEC Thermistor Temperature Sensor Symbol">
                        <line x1="6" y1="38" x2="24" y2="38" stroke="#0B2A4A" stroke-width="2"/>
                        <rect x="24" y="29" width="44" height="18" fill="#FEF2F2" stroke="#0B2A4A" stroke-width="2"/>
                        <line x1="68" y1="38" x2="86" y2="38" stroke="#0B2A4A" stroke-width="2"/>
                        <path d="M26 54 L34 54 L64 20" fill="none" stroke="#DC2626" stroke-width="2"/>
                        <text x="72" y="23" font-size="10" font-weight="800" fill="#DC2626">t&deg;</text>
                      </svg>
                    </div>
                  </td>
                  <td><strong>Temperature Sensor</strong></td>
                  <td>Measures thermal changes using resistance/voltage shifts (e.g., LM35 IC, RTD PT100, Thermocouple).</td>
                  <td>HVAC control, motor winding overheat protection.</td>
                </tr>
                <tr>
                  <td>
                    <div class="diagram-frame" style="margin:0; padding:0.3rem; min-width:122px;">
                      <svg viewBox="0 0 120 76" width="116" height="74" role="img" aria-label="Rotary Encoder Position Sensor">
                        <circle cx="60" cy="40" r="22" fill="#E2E8F0" stroke="#0B2A4A" stroke-width="2"/>
                        <circle cx="60" cy="40" r="14" fill="none" stroke="#1F5FA8" stroke-width="4" stroke-dasharray="4,3"/>
                        <circle cx="60" cy="40" r="6" fill="#475569"/>
                        <text x="60" y="12" text-anchor="middle" font-size="8" font-weight="800" fill="#0B2A4A">Rotary Encoder</text>
                        <text x="60" y="72" text-anchor="middle" font-size="7.6" font-weight="700" fill="#16A34A">Angle / Pulses</text>
                      </svg>
                    </div>
                  </td>
                  <td>
                    <div class="diagram-frame" style="margin:0; padding:0.3rem; min-width:96px;">
                      <svg viewBox="0 0 92 76" width="88" height="74" role="img" aria-label="IEC Potentiometer Position Sensor Symbol">
                        <line x1="6" y1="38" x2="24" y2="38" stroke="#0B2A4A" stroke-width="2"/>
                        <rect x="24" y="29" width="44" height="18" fill="#ECFDF5" stroke="#0B2A4A" stroke-width="2"/>
                        <line x1="68" y1="38" x2="86" y2="38" stroke="#0B2A4A" stroke-width="2"/>
                        <line x1="46" y1="14" x2="46" y2="27" stroke="#16A34A" stroke-width="2.2"/>
                        <polygon points="46,29 41,22 51,22" fill="#16A34A"/>
                        <text x="46" y="66" text-anchor="middle" font-size="7.8" font-weight="700" fill="#166534">&theta; / x</text>
                      </svg>
                    </div>
                  </td>
                  <td><strong>Position Sensor</strong></td>
                  <td>Measures linear or angular displacement (e.g., rotary encoder, potentiometer, LVDT, Hall-effect sensor).</td>
                  <td>CNC axis feedback, servo motor angle control.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <h3 style="color:#0B2A4A; margin:1.25rem 0 0.6rem; border-bottom:2px solid #E2E8F0; padding-bottom:0.35rem;">4.2.3 Interfacing Input-Output Modules</h3>

          <!-- 4.2.3(a) TRANSISTOR AS DIGITAL SWITCH -->
          <div style="background:#F8FAFC; border:1px solid #CBD5E1; border-left:5px solid #1F5FA8; border-radius:10px; padding:1rem 1.15rem; margin-bottom:1.2rem;">
            <h4 style="color:#0B2A4A; margin:0 0 0.5rem;">(a) Transistor (NPN BJT) &amp; How It Works as a Digital Switch</h4>
            <p style="font-size:0.93rem; color:#334155; margin-bottom:0.65rem;">
              A microcontroller output pin (such as Arduino or PLC logic output) can typically supply only <strong>5 V / 20 mA</strong>, which is far too weak to drive a <strong>12 V / 24 V industrial relay coil, solenoid, or DC motor</strong> directly. A <strong>Bipolar Junction Transistor (BJT)</strong> solves this by acting as an electrically controlled digital switch: a tiny <em>Base current (I<sub>B</sub>)</em> controls a much larger <em>Collector-to-Emitter load current (I<sub>C</sub>)</em>.
            </p>
            <ul style="font-size:0.91rem; color:#334155; margin-bottom:0.75rem;">
              <li><strong>NPN vs. PNP Transistors:</strong> In an <strong>NPN</strong> (low-side) switch, the emitter connects to <strong>GND</strong> (arrow points <em>outward</em>) and turns ON with a <strong>HIGH</strong> base signal (<em>I<sub>B</sub></em> flows <em>into</em> Base). In a <strong>PNP</strong> (high-side) switch, the emitter connects to <strong>+V<sub>CC</sub></strong> (arrow points <em>inward</em>) and turns ON with a <strong>LOW</strong> base signal (<em>I<sub>B</sub></em> flows <em>out of</em> Base to GND).</li>
              <li><strong>Digital vs. Analog Control:</strong> A <strong>Digital Switch</strong> snaps between <strong>Cut-Off</strong> (0% OFF, <em>V<sub>BE</sub> &lt; 0.7 V</em>) and <strong>Saturation</strong> (100% ON, <em>I<sub>B</sub> &ge; I<sub>C</sub> / &beta;<sub>DC</sub></em>). An <strong>Analog Variable Resistor (Potentiometer)</strong> smoothly varies <em>I<sub>B</sub></em> through the <strong>Active (Linear) Region</strong> (<em>I<sub>C</sub> = &beta;<sub>DC</sub> &middot; I<sub>B</sub></em>) for proportional dimming or speed control.</li>
              <li><strong>Base Resistor (R<sub>B</sub>) &amp; Flyback Diode (D1):</strong> <em>R<sub>B</sub></em> limits base current (<code>R<sub>B</sub> = (V<sub>in</sub> &minus; 0.7 V) / I<sub>B</sub></code>), while reverse-biased <strong>D1</strong> across an inductive coil safely clamps turn-off voltage spikes (<em>V = L &middot; di/dt</em>).</li>
            </ul>

            <div class="lab-card" style="margin:0.8rem 0; background:#FFFFFF;">
              <div class="lab-header" style="background:#0B2A4A; color:#FFFFFF;">
                <span class="lab-title">⚡ Interactive Animation: NPN &amp; PNP Transistor (Digital Switch vs. Analog Variable Resistor)</span>
              </div>
              <div class="lab-body" style="padding:0.85rem;">
                <div style="display:flex; flex-wrap:wrap; gap:0.45rem; align-items:center; margin-bottom:0.6rem;">
                  <button type="button" id="btn-bjt-npn" class="sim-btn" style="background:#0B2A4A; color:#FFE6A8; font-weight:700; font-size:0.82rem; padding:0.32rem 0.7rem;">NPN (Active-HIGH)</button>
                  <button type="button" id="btn-bjt-pnp" class="sim-btn" style="background:#E2E8F0; color:#334155; font-weight:700; font-size:0.82rem; padding:0.32rem 0.7rem;">PNP (Active-LOW)</button>
                  <span style="color:#CBD5E1; font-weight:700;">|</span>
                  <button type="button" id="btn-bjt-digital" class="sim-btn" style="background:#1F5FA8; color:#FFFFFF; font-weight:700; font-size:0.82rem; padding:0.32rem 0.7rem;">🔘 Digital (Switch)</button>
                  <button type="button" id="btn-bjt-analog" class="sim-btn" style="background:#E2E8F0; color:#334155; font-weight:700; font-size:0.82rem; padding:0.32rem 0.7rem;">🎚️ Analog (Variable Resistor)</button>
                  <span id="bjt-state-badge" style="font-size:0.82rem; font-weight:700; padding:0.28rem 0.65rem; border-radius:999px; background:#E2E8F0; color:#334155;">Region: CUT-OFF (0%)</span>
                </div>
                <div id="bjt-ctrl-digital" style="display:flex; flex-wrap:wrap; gap:0.5rem; align-items:center; margin-bottom:0.65rem;">
                  <button type="button" id="btn-bjt-toggle" class="sim-btn" style="background:#16A34A; color:#FFFFFF; font-weight:700;">SW1: OPEN (OFF) &mdash; Click to Close Switch</button>
                </div>
                <div id="bjt-ctrl-analog" style="display:none; flex-wrap:wrap; gap:0.6rem; align-items:center; margin-bottom:0.65rem; background:#F8FAFC; border:1px solid #CBD5E1; border-radius:8px; padding:0.45rem 0.75rem;">
                  <label for="bjt-pot-slider" style="font-size:0.84rem; font-weight:700; color:#0B2A4A;">Variable Resistor RV1 (Drive Level):</label>
                  <input type="range" id="bjt-pot-slider" min="0" max="100" value="0" style="flex:1; min-width:160px; accent-color:#1F5FA8;">
                  <span id="bjt-pot-val" style="font-size:0.84rem; font-weight:800; color:#1F5FA8; min-width:44px;">0%</span>
                </div>
                <canvas id="lab-bjt-canvas" width="660" height="245" style="width:100%; max-width:660px; height:auto; display:block; margin:0 auto; background:#F8FAFC; border:1px solid #CBD5E1; border-radius:8px; cursor:pointer;"></canvas>
                <div id="bjt-readout" style="margin-top:0.6rem; font-size:0.86rem; color:#1E293B; background:#EFF6FF; border-left:4px solid #1F5FA8; padding:0.5rem 0.75rem; border-radius:6px;">
                  <strong>NPN CUT-OFF (Digital):</strong> SW1 is OPEN &rarr; I<sub>B</sub> = 0 mA &rarr; I<sub>C</sub> = 0 mA. Relay/Load is OFF (0%).
                </div>
              </div>
            </div>

            <div style="margin-top:0.85rem; background:#FFFFFF; border:1px solid #CBD5E1; border-radius:10px; padding:0.75rem;">
              <div style="font-size:0.88rem; font-weight:700; color:#0B2A4A; margin-bottom:0.45rem;">🎬 Video Reference: Transistors Explained &mdash; How Transistors Work as a Switch (The Engineering Mindset)</div>
              <div style="position:relative; padding-bottom:56.25%; height:0; overflow:hidden; border-radius:8px; background:#0F172A;">
                <iframe src="https://www.youtube.com/embed/J4oO7PT_nzQ" title="Transistors Explained - How transistors work" style="position:absolute; top:0; left:0; width:100%; height:100%; border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
              </div>
            </div>
          </div>

          <!-- 4.2.3(b) ACTIVE-HIGH vs ACTIVE-LOW -->
          <div style="background:#F8FAFC; border:1px solid #CBD5E1; border-left:5px solid #D97706; border-radius:10px; padding:1rem 1.15rem; margin-bottom:1.2rem;">
            <h4 style="color:#0B2A4A; margin:0 0 0.5rem;">(b) Active-High (Pull-Down) vs. Active-Low (Pull-Up) Input Circuits</h4>
            <p style="font-size:0.93rem; color:#334155; margin-bottom:0.65rem;">
              A digital input pin must <strong>never be left floating</strong> (disconnected) when a mechanical switch is open, because stray electrical noise will make the pin randomly flicker between Logic <code>0</code> and <code>1</code>. A <strong>10 k&Omega; pull-down</strong> or <strong>pull-up resistor</strong> locks the pin to a known default voltage until the switch is actuated.
            </p>

            <!-- Side-by-Side SVG Schematic Comparison -->
            <div class="diagram-frame">
              <svg viewBox="0 0 640 235" width="640" height="235" role="img" aria-label="Active-High Pull-Down vs Active-Low Pull-Up Schematic Comparison">
                <!-- Left Panel: Active-High -->
                <rect x="8" y="8" width="302" height="219" rx="8" fill="#EFF6FF" stroke="#93C5FD" stroke-width="1.6"/>
                <text x="159" y="28" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1E3A8A">Active-High Input (Pull-Down)</text>
                <text x="159" y="43" text-anchor="middle" font-size="10" font-weight="600" fill="#1F5FA8">Idle = 0 V (LOW) | Pressed = +5 V (HIGH)</text>
                <!-- +5V rail -->
                <line x1="85" y1="60" x2="135" y2="60" stroke="#DC2626" stroke-width="2.5"/>
                <text x="110" y="55" text-anchor="middle" font-size="10.5" font-weight="800" fill="#DC2626">+5 V (V_CC)</text>
                <!-- Switch (NO) -->
                <line x1="110" y1="60" x2="110" y2="80" stroke="#0B2A4A" stroke-width="2"/>
                <circle cx="110" cy="82" r="3" fill="#0B2A4A"/>
                <line x1="110" y1="82" x2="128" y2="104" stroke="#D97706" stroke-width="2.5"/>
                <circle cx="110" cy="108" r="3" fill="#0B2A4A"/>
                <text x="72" y="98" text-anchor="end" font-size="10" font-weight="700" fill="#0B2A4A">SW1 (NO)</text>
                <!-- Tap to MCU Pin -->
                <line x1="110" y1="108" x2="110" y2="138" stroke="#0B2A4A" stroke-width="2"/>
                <circle cx="110" cy="122" r="4" fill="#1F5FA8"/>
                <line x1="110" y1="122" x2="188" y2="122" stroke="#1F5FA8" stroke-width="2.2"/>
                <rect x="188" y="106" width="106" height="32" rx="5" fill="#0B2A4A"/>
                <text x="241" y="121" text-anchor="middle" font-size="10" font-weight="800" fill="#FFFFFF">MCU / PLC</text>
                <text x="241" y="133" text-anchor="middle" font-size="9" font-weight="700" fill="#FFE6A8">Input Pin</text>
                <!-- Pull-down resistor R_pd -->
                <rect x="102" y="138" width="16" height="44" fill="#FFFFFF" stroke="#0B2A4A" stroke-width="2"/>
                <text x="125" y="158" font-size="10" font-weight="700" fill="#0B2A4A">R_pd</text>
                <text x="125" y="171" font-size="9.5" fill="#475569">10 k&Omega;</text>
                <!-- GND -->
                <line x1="110" y1="182" x2="110" y2="198" stroke="#0B2A4A" stroke-width="2"/>
                <line x1="94" y1="198" x2="126" y2="198" stroke="#0B2A4A" stroke-width="2.5"/>
                <line x1="100" y1="204" x2="120" y2="204" stroke="#0B2A4A" stroke-width="2"/>
                <line x1="106" y1="210" x2="114" y2="210" stroke="#0B2A4A" stroke-width="1.8"/>
                <text x="134" y="206" font-size="9.5" font-weight="700" fill="#0B2A4A">GND (0 V)</text>

                <!-- Right Panel: Active-Low -->
                <rect x="330" y="8" width="302" height="219" rx="8" fill="#FFFBEB" stroke="#FCD34D" stroke-width="1.6"/>
                <text x="481" y="28" text-anchor="middle" font-size="12.5" font-weight="800" fill="#92400E">Active-Low Input (Pull-Up)</text>
                <text x="481" y="43" text-anchor="middle" font-size="10" font-weight="600" fill="#B45309">Idle = +5 V (HIGH) | Pressed = 0 V (LOW)</text>
                <!-- +5V rail -->
                <line x1="407" y1="60" x2="457" y2="60" stroke="#DC2626" stroke-width="2.5"/>
                <text x="432" y="55" text-anchor="middle" font-size="10.5" font-weight="800" fill="#DC2626">+5 V (V_CC)</text>
                <!-- Pull-up resistor R_pu -->
                <line x1="432" y1="60" x2="432" y2="72" stroke="#0B2A4A" stroke-width="2"/>
                <rect x="424" y="72" width="16" height="42" fill="#FFFFFF" stroke="#0B2A4A" stroke-width="2"/>
                <text x="447" y="90" font-size="10" font-weight="700" fill="#0B2A4A">R_pu</text>
                <text x="447" y="103" font-size="9.5" fill="#475569">10 k&Omega;</text>
                <!-- Tap to MCU Pin -->
                <line x1="432" y1="114" x2="432" y2="146" stroke="#0B2A4A" stroke-width="2"/>
                <circle cx="432" cy="128" r="4" fill="#B45309"/>
                <line x1="432" y1="128" x2="510" y2="128" stroke="#B45309" stroke-width="2.2"/>
                <rect x="510" y="112" width="106" height="32" rx="5" fill="#0B2A4A"/>
                <text x="563" y="127" text-anchor="middle" font-size="10" font-weight="800" fill="#FFFFFF">MCU / PLC</text>
                <text x="563" y="139" text-anchor="middle" font-size="9" font-weight="700" fill="#FFE6A8">Input Pin</text>
                <!-- Switch to GND -->
                <circle cx="432" cy="148" r="3" fill="#0B2A4A"/>
                <line x1="432" y1="148" x2="450" y2="170" stroke="#D97706" stroke-width="2.5"/>
                <circle cx="432" cy="174" r="3" fill="#0B2A4A"/>
                <text x="394" y="164" text-anchor="end" font-size="10" font-weight="700" fill="#0B2A4A">SW2 (NO)</text>
                <!-- GND -->
                <line x1="432" y1="174" x2="432" y2="198" stroke="#0B2A4A" stroke-width="2"/>
                <line x1="416" y1="198" x2="448" y2="198" stroke="#0B2A4A" stroke-width="2.5"/>
                <line x1="422" y1="204" x2="442" y2="204" stroke="#0B2A4A" stroke-width="2"/>
                <line x1="428" y1="210" x2="436" y2="210" stroke="#0B2A4A" stroke-width="1.8"/>
                <text x="456" y="206" font-size="9.5" font-weight="700" fill="#0B2A4A">GND (0 V)</text>
              </svg>
              <div class="diagram-caption">Figure 4.1A: Side-by-side comparison of Active-High (pull-down resistor to GND) and Active-Low (pull-up resistor to +V<sub>CC</sub>) switch interface circuits.</div>
            </div>

            <div class="eet-table-wrap" style="margin-top:0.75rem;">
              <table class="eet-table">
                <thead>
                  <tr><th>Feature</th><th>Active-High (Pull-Down)</th><th>Active-Low (Pull-Up)</th></tr>
                </thead>
                <tbody>
                  <tr><td><strong>Resistor Placement</strong></td><td>Between Input Pin and <strong>GND</strong> (pulls pin LOW when open).</td><td>Between Input Pin and <strong>+V<sub>CC</sub></strong> (pulls pin HIGH when open).</td></tr>
                  <tr><td><strong>Idle (Unpressed)</strong></td><td>Pin reads <strong>0 V (Logic 0)</strong>.</td><td>Pin reads <strong>+5 V (Logic 1)</strong>.</td></tr>
                  <tr><td><strong>Activated (Pressed)</strong></td><td>Switch connects pin to +5 V &rarr; <strong>Logic 1 (Active)</strong>.</td><td>Switch connects pin to GND &rarr; <strong>Logic 0 (Active)</strong>.</td></tr>
                  <tr><td><strong>Key Engineering Benefit</strong></td><td>Intuitive logic (1 = ON, 0 = OFF) for beginners and simple indicator circuits.</td><td><strong>Superior noise immunity &amp; fail-safe safety</strong>; uses built-in MCU internal pull-ups (<code>INPUT_PULLUP</code>) and avoids routing live +V<sub>CC</sub> wires across factory floors.</td></tr>
                  <tr><td><strong>Where Used &amp; Applied</strong></td><td>Green <strong>START</strong> push-buttons, keypad/HMI status indicators, PNP sourcing PLC sensors, simple LED test circuits.</td><td>Red <strong>Emergency Stop (E-Stop)</strong> NC safety loops, MCU <code>/RESET</code> &amp; SPI <code>/CS</code> pins, NPN sinking industrial proximity sensors, I<sup>2</sup>C open-drain communication buses.</td></tr>
                </tbody>
              </table>
            </div>

            <div class="lab-card" style="margin:0.85rem 0; background:#FFFFFF;">
              <div class="lab-header" style="background:#92400E; color:#FFFFFF;">
                <span class="lab-title">🔌 Interactive Animation: Active-High vs. Active-Low &amp; Broken-Wire Fail-Safe Demo</span>
              </div>
              <div class="lab-body" style="padding:0.85rem;">
                <div style="display:flex; flex-wrap:wrap; gap:0.5rem; align-items:center; margin-bottom:0.7rem;">
                  <button type="button" id="btn-ah-sw" class="sim-btn" style="background:#1F5FA8; color:#FFFFFF; font-weight:700;">Press Active-High SW1</button>
                  <button type="button" id="btn-al-sw" class="sim-btn" style="background:#D97706; color:#FFFFFF; font-weight:700;">Press Active-Low SW2</button>
                  <button type="button" id="btn-wire-fault" class="sim-btn" style="background:#DC2626; color:#FFFFFF; font-weight:700;">✂️ Simulate Broken Field Wire</button>
                </div>
                <canvas id="lab-acthl-canvas" width="660" height="235" style="width:100%; max-width:660px; height:auto; display:block; margin:0 auto; background:#F8FAFC; border:1px solid #CBD5E1; border-radius:8px;"></canvas>
                <div id="acthl-readout" style="margin-top:0.6rem; font-size:0.86rem; color:#1E293B; background:#FFFBEB; border-left:4px solid #D97706; padding:0.5rem 0.75rem; border-radius:6px;">
                  <strong>Normal Idle State:</strong> Active-High Pin = <strong>0 V (Logic 0)</strong> | Active-Low Pin = <strong>5 V (Logic 1)</strong>. Try pressing each switch or simulating a broken wire!
                </div>
              </div>
            </div>

            <div style="margin-top:0.85rem; background:#FFFFFF; border:1px solid #CBD5E1; border-radius:10px; padding:0.75rem;">
              <div style="font-size:0.88rem; font-weight:700; color:#0B2A4A; margin-bottom:0.45rem;">🎬 Video Reference: Pull-Up &amp; Pull-Down Resistors Explained (ALL ABOUT ELECTRONICS)</div>
              <div style="position:relative; padding-bottom:56.25%; height:0; overflow:hidden; border-radius:8px; background:#0F172A;">
                <iframe src="https://www.youtube.com/embed/V0GeJPqzqsI" title="What is Pull up Resistor and Pull Down Resistor?" style="position:absolute; top:0; left:0; width:100%; height:100%; border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
              </div>
            </div>
          </div>

          <!-- 4.2.3(c) H-BRIDGE FORWARD-REVERSE MOTOR INTERFACE -->
          <div style="background:#F8FAFC; border:1px solid #CBD5E1; border-left:5px solid #16A34A; border-radius:10px; padding:1rem 1.15rem; margin-bottom:1.1rem;">
            <h4 style="color:#0B2A4A; margin:0 0 0.5rem;">(c) H-Bridge Forward&ndash;Reverse DC Motor Interface (Q1&ndash;Q4)</h4>
            <p style="font-size:0.93rem; color:#334155; margin-bottom:0.65rem;">
              A single transistor can only spin a DC motor in <strong>one direction</strong>. To reverse rotation electronically without manually swapping battery wires, four transistor switches (<strong>Q1, Q2, Q3, Q4</strong>) are arranged in an <strong>"H"</strong> shape around the motor. By closing opposite diagonal pairs, current flows either Left &rarr; Right (Forward) or Right &rarr; Left (Reverse). Common industrial ICs include the <strong>L298N</strong>, <strong>L293D</strong>, and <strong>DRV8833</strong> (used in mobile robots, automated sliding gates, motorized valves, and CNC actuators).
            </p>

            <!-- H-Bridge SVG Diagram (Preserved Figure 4.1) -->
            <div class="diagram-frame">
              <svg viewBox="0 0 540 215" width="540" height="215" role="img" aria-label="H-Bridge Forward Reverse DC Motor Interface">
                <!-- Rails -->
                <line x1="90" y1="25" x2="450" y2="25" stroke="#C92A2A" stroke-width="3"/>
                <text x="270" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#C92A2A">+V_cc (e.g., 12 V DC Supply)</text>
                <line x1="90" y1="190" x2="450" y2="190" stroke="#0B2A4A" stroke-width="3"/>
                <text x="270" y="207" text-anchor="middle" font-size="12" font-weight="700" fill="#0B2A4A">GND (0 V)</text>
                <!-- Left and Right Legs: rail -> high-side Q -> motor node -> low-side Q -> GND -->
                <line x1="150" y1="25" x2="150" y2="50" stroke="#0B2A4A" stroke-width="2"/>
                <line x1="150" y1="82" x2="150" y2="133" stroke="#0B2A4A" stroke-width="2"/>
                <line x1="150" y1="165" x2="150" y2="190" stroke="#0B2A4A" stroke-width="2"/>
                <line x1="390" y1="25" x2="390" y2="50" stroke="#0B2A4A" stroke-width="2"/>
                <line x1="390" y1="82" x2="390" y2="133" stroke="#0B2A4A" stroke-width="2"/>
                <line x1="390" y1="165" x2="390" y2="190" stroke="#0B2A4A" stroke-width="2"/>
                <!-- Q1..Q4 as IEC NPN transistor symbols (collector up, emitter arrow down) -->
                ${hbQ(150, 66, true, 'Q1', 'left')}
                ${hbQ(390, 66, false, 'Q2', 'right')}
                ${hbQ(150, 149, false, 'Q3', 'left')}
                ${hbQ(390, 149, true, 'Q4', 'right')}
                <!-- Center Motor Branch -->
                <line x1="150" y1="108" x2="232" y2="108" stroke="#0B2A4A" stroke-width="2.5"/>
                <line x1="308" y1="108" x2="390" y2="108" stroke="#0B2A4A" stroke-width="2.5"/>
                <circle cx="150" cy="108" r="4" fill="#0B2A4A"/>
                <circle cx="390" cy="108" r="4" fill="#0B2A4A"/>
                <circle cx="270" cy="108" r="36" fill="#FFF4D6" stroke="#0B2A4A" stroke-width="2.5"/>
                <text x="270" y="106" text-anchor="middle" font-size="15" font-weight="800" fill="#0B2A4A">M</text>
                <text x="270" y="122" text-anchor="middle" font-size="10" font-weight="700" fill="#7A5308">DC Motor</text>
                <!-- Forward current arrow -->
                <text x="200" y="98" text-anchor="middle" font-size="12" font-weight="700" fill="#C92A2A">I &rarr;</text>
                <text x="340" y="98" text-anchor="middle" font-size="12" font-weight="700" fill="#C92A2A">I &rarr;</text>
              </svg>
              <div class="diagram-caption">Figure 4.1: H-Bridge interface driving DC motor FORWARD (Q1 + Q4 ON). For REVERSE, turn Q2 + Q3 ON. NEVER turn on Q1+Q3 or Q2+Q4 together!</div>
            </div>

            <div class="eet-table-wrap" style="margin-top:0.75rem;">
              <table class="eet-table">
                <thead>
                  <tr><th>Operating Mode</th><th>Q1 (Top-L)</th><th>Q2 (Top-R)</th><th>Q3 (Bot-L)</th><th>Q4 (Bot-R)</th><th>Motor Action &amp; Current Path</th></tr>
                </thead>
                <tbody>
                  <tr><td><strong>Forward (CW)</strong></td><td><strong>ON</strong></td><td>OFF</td><td>OFF</td><td><strong>ON</strong></td><td>Current flows <strong>Left &rarr; Right</strong> through motor (+V<sub>CC</sub> &rarr; Q1 &rarr; M &rarr; Q4 &rarr; GND).</td></tr>
                  <tr><td><strong>Reverse (CCW)</strong></td><td>OFF</td><td><strong>ON</strong></td><td><strong>ON</strong></td><td>OFF</td><td>Current flows <strong>Right &rarr; Left</strong> through motor (+V<sub>CC</sub> &rarr; Q2 &rarr; M &rarr; Q3 &rarr; GND).</td></tr>
                  <tr><td><strong>Dynamic Brake</strong></td><td>OFF</td><td>OFF</td><td><strong>ON</strong></td><td><strong>ON</strong></td><td>Both motor terminals shorted to GND; spinning back-EMF dissipates energy rapidly for a <strong>fast stop</strong>.</td></tr>
                  <tr><td><strong>Coast Stop</strong></td><td>OFF</td><td>OFF</td><td>OFF</td><td>OFF</td><td>Motor disconnected from supply; glides slowly to a stop by friction.</td></tr>
                  <tr style="background:#FEF2F2;"><td><strong style="color:#DC2626;">⚠️ Shoot-Through (FORBIDDEN)</strong></td><td><strong>ON</strong></td><td>OFF</td><td><strong>ON</strong></td><td>OFF</td><td><strong style="color:#DC2626;">Dead short (+V<sub>CC</sub> directly to GND)</strong> through Q1+Q3 (or Q2+Q4)! Destroys transistors &amp; blows fuses.</td></tr>
                </tbody>
              </table>
            </div>

            <div class="lab-card" style="margin:0.85rem 0; background:#FFFFFF;">
              <div class="lab-header" style="background:#14532D; color:#FFFFFF;">
                <span class="lab-title">🔄 Interactive Animation: H-Bridge Motor Driver (Live Current &amp; Rotor Visualizer)</span>
              </div>
              <div class="lab-body" style="padding:0.85rem;">
                <div style="display:flex; flex-wrap:wrap; gap:0.45rem; align-items:center; margin-bottom:0.7rem;">
                  <button type="button" class="sim-btn hb-anim-btn" data-mode="fwd" style="background:#16A34A; color:#FFFFFF; font-weight:700;">⏩ Forward (Q1+Q4)</button>
                  <button type="button" class="sim-btn hb-anim-btn" data-mode="rev" style="background:#2563EB; color:#FFFFFF; font-weight:700;">⏪ Reverse (Q2+Q3)</button>
                  <button type="button" class="sim-btn hb-anim-btn" data-mode="brake" style="background:#D97706; color:#FFFFFF; font-weight:700;">🛑 Dynamic Brake (Q3+Q4)</button>
                  <button type="button" class="sim-btn hb-anim-btn" data-mode="coast" style="background:#475569; color:#FFFFFF; font-weight:700;">⏹ Coast Stop</button>
                  <button type="button" class="sim-btn hb-anim-btn" data-mode="short" style="background:#DC2626; color:#FFFFFF; font-weight:700;">⚠️ Shoot-Through (Q1+Q3)</button>
                </div>
                <canvas id="lab-hbridge-canvas" width="660" height="245" style="width:100%; max-width:660px; height:auto; display:block; margin:0 auto; background:#F8FAFC; border:1px solid #CBD5E1; border-radius:8px;"></canvas>
                <div id="hbridge-anim-readout" style="margin-top:0.6rem; font-size:0.86rem; color:#1E293B; background:#F0FDF4; border-left:4px solid #16A34A; padding:0.5rem 0.75rem; border-radius:6px;">
                  <strong>FORWARD (CW):</strong> Q1 &amp; Q4 are saturated (ON). Current flows from +12 V &rarr; Q1 &rarr; Motor (L&rarr;R) &rarr; Q4 &rarr; GND.
                </div>
              </div>
            </div>

            <div style="margin-top:0.85rem; background:#FFFFFF; border:1px solid #CBD5E1; border-radius:10px; padding:0.75rem;">
              <div style="font-size:0.88rem; font-weight:700; color:#0B2A4A; margin-bottom:0.45rem;">🎬 Video Reference: H-Bridge Motor Control Basics Explained (The Engineering Mindset)</div>
              <div style="position:relative; padding-bottom:56.25%; height:0; overflow:hidden; border-radius:8px; background:#0F172A;">
                <iframe src="https://www.youtube.com/embed/YYMsS50x1UY" title="H Bridge Motor Control Basics Explained" style="position:absolute; top:0; left:0; width:100%; height:100%; border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- SECTION 4.3 -->
      <section id="sec-4-3" class="topic-section">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">4.3 Programming System Control, Memory &amp; Controllers <span class="auth-badge badge-official">Official Syllabus</span></h2>
          </div>
          <label class="section-done-control"><input type="checkbox" class="section-chk" data-topic="4" data-section="sec-4-3"><span>Mark as done</span></label>
        </div>
        <div class="section-body">
          <ul>
            <li><strong>4.3.1 Programming Language Levels:</strong> Machine Language (raw binary 0/1) &rarr; Assembly Language (mnemonics like <code>MOV</code>, <code>ADD</code>) &rarr; High-Level Languages (C, C++, Python) &amp; Industrial PLC Languages (Ladder Diagram, Function Block Diagram).</li>
            <li><strong>4.3.2 ROM, RAM and Register:</strong>
              <ul>
                <li><strong>ROM (Read-Only Memory / Flash):</strong> Non-volatile; permanently stores boot firmware/program even when power is OFF.</li>
                <li><strong>RAM (Random Access Memory):</strong> Volatile; stores active variables and sensor buffers while running.</li>
                <li><strong>Register:</strong> Ultra-fast memory cells inside the CPU itself holding immediate operands, instructions, and I/O port states.</li>
              </ul>
            </li>
          </ul>
          <h3 style="color:#0B2A4A; margin:1rem 0 0.5rem;">4.3.3 PLC vs Microcontroller (Micro C) vs Microprocessor (Micro P)</h3>
          <div class="eet-table-wrap">
            <table class="eet-table">
              <thead><tr><th>Feature</th><th>PLC</th><th>Microcontroller (MCU / Micro C)</th><th>Microprocessor (MPU / Micro P)</th></tr></thead>
              <tbody>
                <tr><td>Architecture</td><td>Industrial rugged CPU + isolated 24 V I/O modules.</td><td>Single chip: CPU + Flash + RAM + ADC/PWM/GPIO.</td><td>CPU core only; needs external RAM, ROM &amp; I/O chips.</td></tr>
                <tr><td>Programming</td><td>Ladder Diagram (LD), Structured Text.</td><td>Embedded C / C++ / Arduino / STM32.</td><td>OS-based (Linux/Windows), Python, C++.</td></tr>
                <tr><td>Best Used For</td><td>Factory conveyors, packaging lines, safety interlocks.</td><td>Smart appliances, robots, IoT sensor nodes.</td><td>PCs, industrial HMIs, vision/AI computers.</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- SECTION 4.4 -->
      <section id="sec-4-4" class="topic-section">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">4.4 Digital Gate Logic Problems (Maximum 3 Inputs) <span class="auth-badge badge-official">Official Syllabus</span></h2>
          </div>
          <label class="section-done-control"><input type="checkbox" class="section-chk" data-topic="4" data-section="sec-4-4"><span>Mark as done</span></label>
        </div>
        <div class="section-body">
          <p><strong>Design Workflow:</strong> Engineering Situation &rarr; Define Inputs (A, B, C) &amp; Output (Y) &rarr; Build Truth Table (2<sup>n</sup> rows: 4 rows for 2 inputs, 8 rows for 3 inputs) &rarr; Write Sum-of-Products (SOP) Boolean Equation &rarr; Draw Logic Gate Schematic.</p>

          <div class="review-flag-box">
            <strong>⚠️ Lecturer Review Note:</strong> In the source syllabus text, sub-items under 4.4 appear numbered as 4.4.1, 4.3.2, and 4.3.3 (the last two appear intended as 4.4.2 and 4.4.3). Confirm against the master syllabus PDF.
          </div>

          ${formatWorkedExample({
            id: "we-4-1",
            title: "2-Input Machine Guard Safety Interlock (Situation → Truth Table → Equation)",
            level: "Basic",
            problem: "A drilling machine motor (Y = 1) shall run ONLY when the Power Switch is ON (A = 1) AND the Safety Guard is closed (B = 1). Construct the truth table and Boolean equation.",
            given: "Inputs: A (Power Switch: 1 = ON), B (Safety Guard: 1 = Closed)<br>Output: Y (Motor: 1 = RUN)",
            required: "Truth table, Boolean equation, and gate selection",
            formula: "2-input AND condition: <em>Y = A &middot; B</em>",
            steps: [
              calcStep('Step 1 — Count Truth-Table Rows (2ⁿ Rule)', 'With 2 binary inputs (A and B), calculate the total number of input combinations.', [
                'Number of rows = 2<sup>n</sup>',
                'Number of rows = 2<sup>2</sup>',
                'Number of rows = 4 rows'
              ]),
              calcStep('Step 2 — Evaluate Output Y for Every Input Row', 'Motor runs (Y = 1) ONLY when both A = 1 AND B = 1.', [
                'Row 1: A = 0, B = 0 &rarr; Y = 0 &middot; 0 = 0 (OFF)',
                'Row 2: A = 0, B = 1 &rarr; Y = 0 &middot; 1 = 0 (OFF)',
                'Row 3: A = 1, B = 0 &rarr; Y = 1 &middot; 0 = 0 (OFF)',
                'Row 4: A = 1, B = 1 &rarr; Y = 1 &middot; 1 = 1 (RUN)'
              ]),
              calcStep('Step 3 — Write Boolean Equation &amp; Gate Choice', 'Only the row where both inputs are HIGH activates the output, which is an AND gate.', [
                'Y = A &middot; B (Single 2-input AND gate)'
              ])
            ],
            answer: "Y = A · B (Single 2-input AND gate)",
            interpretation: "Opening the safety guard (B = 0) immediately forces Y = 0 regardless of the power switch state."
          })}

          ${formatWorkedExample({
            id: "we-4-2",
            title: "3-Input Boiler Over-Temperature Alarm",
            level: "Intermediate",
            problem: "An industrial boiler alarm (Y = 1) activates when the System is Enabled (A = 1) AND either Temperature is High (B = 1) OR Pressure is High (C = 1). Derive the Boolean equation and list all input combinations that trigger the alarm.",
            given: "3 inputs: A (Enable), B (High Temp), C (High Pressure) &rarr; 2<sup>3</sup> = 8 rows",
            required: "Boolean equation and active truth-table rows",
            formula: "<em>Y = A &middot; (B + C)</em>",
            steps: [
              calcStep('Step 1 — Count Total Truth-Table Combinations', 'With 3 binary inputs (A, B, C), find the total number of rows.', [
                'Number of rows = 2<sup>n</sup>',
                'Number of rows = 2<sup>3</sup>',
                'Number of rows = 8 rows (000 to 111)'
              ]),
              calcStep('Step 2 — Translate Conditions into Boolean Logic', 'Combine the two fault sensors (B OR C) first, then AND with System Enable (A).', [
                'Fault condition = B + C &nbsp;(2-input OR gate)',
                'Alarm output = A &middot; (Fault condition)',
                'Y = A &middot; (B + C)'
              ]),
              calcStep('Step 3 — Identify All Active Rows (Y = 1)', 'Alarm triggers only when A = 1 and at least one of B or C is 1 (all other 5 rows give Y = 0).', [
                '(A, B, C) = (1, 0, 1) &rarr; Y = 1 &middot; (0 + 1) = 1',
                '(A, B, C) = (1, 1, 0) &rarr; Y = 1 &middot; (1 + 0) = 1',
                '(A, B, C) = (1, 1, 1) &rarr; Y = 1 &middot; (1 + 1) = 1'
              ])
            ],
            answer: "Y = A · (B + C); Active for (A,B,C) = (1,0,1), (1,1,0), (1,1,1)",
            interpretation: "Using 1 OR gate + 1 AND gate requires only 2 standard logic gates instead of three 3-input AND gates."
          })}

          ${formatWorkedExample({
            id: "we-4-3",
            title: "3-Input Automated Water Tank Pump Control (With NOT Gate)",
            level: "Challenging",
            problem: "A coolant pump (Y = 1) turns ON when the Manual Override is pressed (A = 1), OR when the Tank Level is NOT Full (B = 0) AND the Flow Sensor detects no blockage (C = 1). Write the Boolean equation and simplify/verify.",
            given: "A = Manual Override (1 = pressed), B = Tank Full sensor (1 = full, so B&#773; = not full), C = Flow OK (1 = OK)",
            required: "Boolean expression and logic gate implementation",
            formula: "<em>Y = A + (B&#773; &middot; C)</em>",
            steps: [
              calcStep('Step 1 — Invert Sensor B for "Tank NOT Full"', 'Because B = 1 means full, pass B through a NOT gate (inverter) to detect "NOT full".', [
                'Tank NOT Full = B&#773; &nbsp;(1 NOT gate on input B)'
              ]),
              calcStep('Step 2 — Combine Automatic Conditions with AND Gate', 'Automatic pump run requires Tank NOT Full (B&#773;) AND Flow Sensor OK (C).', [
                'Auto Run = B&#773; &middot; C &nbsp;(1 two-input AND gate)'
              ]),
              calcStep('Step 3 — Combine Manual Override (A) with OR Gate', 'Pump runs if Manual Override (A) is pressed OR Auto Run is active.', [
                'Y = A + (B&#773; &middot; C) &nbsp;(1 two-input OR gate)'
              ]),
              calcStep('Step 4 — List All Active Rows (Y = 1)', 'Verify every combination out of 2<sup>3</sup> = 8 rows that makes Y = 1.', [
                'Auto mode (A = 0): (0, 0, 1) &rarr; Y = 0 + (1 &middot; 1) = 1',
                'Manual Override (A = 1): (1, 0, 0), (1, 0, 1), (1, 1, 0), (1, 1, 1) &rarr; Y = 1'
              ])
            ],
            answer: "Y = A + (B̄ · C) using 1 NOT gate, 1 AND gate, and 1 OR gate",
            interpretation: "Always map active-high/low sensor wording carefully: 'NOT full' requires an inverter (NOT gate) before the AND gate."
          })}

          <div class="mistake-box">
            <h4>⚠️ Common Student Mistakes in Topic 4.0</h4>
            <ul>
              <li><strong>Missing rows in a 3-input truth table:</strong> A 3-input system ALWAYS has 2<sup>3</sup> = <strong>8 rows</strong> (000 through 111).</li>
              <li><strong>Confusing NAND/NOR with inverted inputs:</strong> <em>(A &middot; B)&#773; &ne; A&#773; &middot; B&#773;</em>; by De Morgan's Law, <em>(A &middot; B)&#773; = A&#773; + B&#773;</em>.</li>
              <li><strong>H-Bridge shoot-through:</strong> Turning on both transistors on the same vertical leg (Q1+Q3 or Q2+Q4) shorts V<sub>cc</sub> directly to GND.</li>
            </ul>
          </div>
        </div>
      </section>

      <!-- INTERACTIVE LOGIC GATE SIMULATOR -->
      <section id="sec-4-sim" class="topic-section open">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">⚡ Interactive Logic Gate &amp; Truth Table Simulator <span class="auth-badge badge-supp">Interactive Lab</span></h2>
          </div>
          <label class="section-done-control"><input type="checkbox" class="section-chk" data-topic="4" data-section="sec-4-sim"><span>Mark as done</span></label>
        </div>
        <div class="section-body">
          <div class="sim-card">
            <div class="sim-header"><span>Live Digital Logic Gate Bench</span><span>Topic 4.1.4 Simulator</span></div>
            <div class="sim-body">
              <div class="sim-controls" style="grid-template-columns: minmax(180px, 260px) 1fr;">
                <div class="sim-field">
                  <label for="t4-gate-select">Select Logic Gate</label>
                  <select id="t4-gate-select">
                    <option value="AND">AND Gate</option>
                    <option value="OR">OR Gate</option>
                    <option value="NOT">NOT Gate (Inverter)</option>
                    <option value="NAND">NAND Gate</option>
                    <option value="NOR">NOR Gate</option>
                    <option value="XOR">XOR Gate</option>
                    <option value="XNOR">XNOR Gate</option>
                  </select>
                </div>
                <div class="sim-field">
                  <label>Toggle Digital Inputs (Click to switch 0 / 1)</label>
                  <div class="gate-switch-row">
                    <button type="button" class="gate-toggle-btn" id="t4-in-a">Input A = 0</button>
                    <button type="button" class="gate-toggle-btn" id="t4-in-b">Input B = 0</button>
                    <span class="led-indicator" id="t4-led-out">⚪ Output Y = 0</span>
                  </div>
                </div>
              </div>
              <div id="t4-gate-expr" style="margin-bottom:0.75rem; color:#0B2A4A;"></div>

              <!-- Interactive Live Circuit Canvas for All 7 Logic Gates -->
              <div style="background:#FFFFFF; border:1px solid #CBD5E1; border-radius:10px; padding:0.75rem; margin-bottom:0.9rem;">
                <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:0.5rem; margin-bottom:0.55rem;">
                  <span style="font-size:0.88rem; font-weight:700; color:#0B2A4A;">🔌 Interactive Gate Circuit <span style="font-weight:500; color:#64748B;">(Click switches on canvas or buttons above)</span></span>
                  <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
                    <button type="button" class="sim-btn" id="t4-view-ic" style="background:#0B2A4A; color:#FFE6A8; font-size:0.8rem; padding:0.3rem 0.65rem;">Gate IC Circuit (74xx)</button>
                    <button type="button" class="sim-btn" id="t4-view-sw" style="background:#E2E8F0; color:#334155; font-size:0.8rem; padding:0.3rem 0.65rem;">Switch Equivalent Circuit</button>
                  </div>
                </div>
                <canvas id="t4-gate-canvas" width="640" height="245" style="width:100%; max-width:640px; height:auto; display:block; margin:0 auto; background:#F8FAFC; border:1px solid #CBD5E1; border-radius:8px; cursor:pointer;"></canvas>
                <div id="t4-circuit-note" style="margin-top:0.55rem; font-size:0.84rem; color:#1E293B; background:#EFF6FF; border-left:4px solid #1F5FA8; padding:0.45rem 0.7rem; border-radius:6px;"></div>
              </div>

              <div class="eet-table-wrap" style="max-width:340px; margin:0;">
                <table class="eet-table">
                  <thead><tr><th>Input A</th><th>Input B</th><th>Output Y</th></tr></thead>
                  <tbody id="t4-tt-body"></tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- INTERACTIVE LAB 7: H-BRIDGE FORWARD / REVERSE / SHOOT-THROUGH SIMULATOR -->
          <div class="sim-card">
            <div class="sim-header"><span>🤖 Interactive H-Bridge DC Motor Driver Lab (Q1–Q4)</span><span>Topic 4.2.3(c) Simulator</span></div>
            <div class="sim-body">
              <p style="font-size:0.9rem; color:#4A5B70; margin-bottom:0.85rem;">Toggle transistors <strong>Q1, Q2, Q3, Q4</strong> individually or use the quick presets to test Forward, Reverse, Stop, and Shoot-Through Short Circuit protection:</p>
              <div style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-bottom:1rem;">
                <button type="button" class="sim-btn hb-preset" data-preset="fwd" style="background:#16A34A; color:#FFF;">▶️ Preset: Forward (Q1+Q4)</button>
                <button type="button" class="sim-btn hb-preset" data-preset="rev" style="background:#1F5FA8; color:#FFF;">◀️ Preset: Reverse (Q2+Q3)</button>
                <button type="button" class="sim-btn hb-preset" data-preset="stop" style="background:#64748B; color:#FFF;">⏸️ Stop All</button>
                <button type="button" class="sim-btn hb-preset" data-preset="short" style="background:#DC2626; color:#FFF;">⚠️ Test Shoot-Through (Q1+Q3)</button>
              </div>
              <div style="display:grid; grid-template-columns:1fr auto 1fr; gap:1rem; align-items:center; max-width:460px; margin:0 auto 1rem auto; text-align:center;">
                <div style="display:flex; flex-direction:column; gap:1.25rem;">
                  <button type="button" class="gate-toggle-btn hb-sw-btn" id="btn-Q1" data-q="Q1">Q1: OFF</button>
                  <button type="button" class="gate-toggle-btn hb-sw-btn" id="btn-Q3" data-q="Q3">Q3: OFF</button>
                </div>
                <div style="font-size:3rem; width:76px; height:76px; border-radius:50%; background:#FFF4D6; border:3px solid #0B2A4A; display:flex; align-items:center; justify-content:center;">
                  <span id="hb-motor-icon" style="display:inline-block;">⏸️</span>
                </div>
                <div style="display:flex; flex-direction:column; gap:1.25rem;">
                  <button type="button" class="gate-toggle-btn hb-sw-btn" id="btn-Q2" data-q="Q2">Q2: OFF</button>
                  <button type="button" class="gate-toggle-btn hb-sw-btn" id="btn-Q4" data-q="Q4">Q4: OFF</button>
                </div>
              </div>
              <div id="hb-status" class="sim-output" style="font-weight:600;"></div>
            </div>
          </div>

          <div id="calc-checker-4"></div>
        </div>
      </section>

      <!-- TUTORIAL 4.1 LAUNCH CARD -->
      <section id="sec-tut-4-1" class="topic-section open" style="border-left:5px solid #E0A526;">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">📋 Tutorial 4.1: Individual Automation Control System Assessment <span class="auth-badge badge-official">Lecturer-Controlled</span></h2>
          </div>
        </div>
        <div class="section-body">
          <p style="font-size:0.93rem; color:#334155; margin-bottom:0.85rem;">
            Complete <strong>5 unique randomized questions</strong> (assigned individually by Matric No. from a 100-question Topic 4 bank covering Sections 4.1–4.4) within <strong>60 minutes</strong>. Write full manual solutions on paper, upload 1 clear photo per question for automated OCR &amp; AI integrity verification, and download your personalized question sheet.
          </p>
          <a href="tutorial4_1.html" class="sim-btn" style="background:#0B2A4A; color:#FFE6A8; text-decoration:none; font-weight:800; display:inline-block;">📝 Open Tutorial 4.1 &rarr;</a>
        </div>
      </section>

      <!-- QUIZ -->
      <section id="sec-4-quiz" class="topic-section open">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">📝 Topic 4.0 Reinforcement Quiz (10 Questions)</h2>
          </div>
          <label class="section-done-control"><input type="checkbox" class="section-chk" data-topic="4" data-section="sec-4-quiz"><span>Mark as done</span></label>
        </div>
        <div class="section-body">
          <div id="quiz-container-4" class="quiz-container"></div>
          ${formatSyncCard(4)}
        </div>
      </section>

      <div class="ref-box">
        <h3>Topic 4.0 Sources &amp; References (APA 7th Edition)</h3>
        <ol>
          <li>Aizura Abu Bakar, &amp; Nor Hamidah Yatim. (2025). <em>Electrical &amp; Electronic Technology (DJJ20263 Course Notes, Chapter 4: Automation Control System)</em>. Department of Mechanical Engineering (JKM), Politeknik Merlimau Melaka.</li>
          <li>Department of Mechanical Engineering, Politeknik Merlimau Melaka. (2025). <em>DJJ20263 Electrical and Electronic Technology — Official Signed Course Outline (04.08.2025)</em>.</li>
          <li>Floyd, T. L., &amp; Buchla, D. M. (2021). <em>Principles of Electric Circuits: Conventional Current</em> (10th ed.). Pearson Education (US).</li>
          <li>Hambley, A. R. (2019). <em>Electrical Engineering: Principles &amp; Applications</em> (7th ed.). Pearson Education Limited.</li>
        </ol>
      </div>
    </main>
  </div>

  ${getFooter()}
  ${getCommonScripts()}
  <script>
    const topic4QuizData = ${JSON.stringify(topic4Quiz)};
    document.addEventListener('DOMContentLoaded', () => {
      EETTracker.init('4');
      EETQuiz.init('4', topic4QuizData);
      EETCalcChecker.init(4);

      /* ===== 4.2.3(a) NPN & PNP TRANSISTOR (DIGITAL SWITCH vs ANALOG VARIABLE RESISTOR) ===== */
      (function initBjtLab() {
        const cvs = document.getElementById('lab-bjt-canvas');
        if (!cvs) return;
        const ctx = cvs.getContext('2d');
        const btnNpn = document.getElementById('btn-bjt-npn');
        const btnPnp = document.getElementById('btn-bjt-pnp');
        const btnDig = document.getElementById('btn-bjt-digital');
        const btnAna = document.getElementById('btn-bjt-analog');
        const ctrlDig = document.getElementById('bjt-ctrl-digital');
        const ctrlAna = document.getElementById('bjt-ctrl-analog');
        const btnSw = document.getElementById('btn-bjt-toggle');
        const potSlider = document.getElementById('bjt-pot-slider');
        const potVal = document.getElementById('bjt-pot-val');
        const badge = document.getElementById('bjt-state-badge');
        const readout = document.getElementById('bjt-readout');

        let bjtType = 'NPN'; // 'NPN' or 'PNP'
        let ctrlMode = 'digital'; // 'digital' or 'analog'
        let swClosed = false;
        let potPct = 0; // 0..100
        let flybackFlash = 0;
        let tick = 0;

        function computeState() {
          const drive = ctrlMode === 'digital' ? (swClosed ? 100 : 0) : potPct;
          let region = 'CUT-OFF';
          let cond = 0; // 0..1 load conduction
          let ibMa = 0;
          let icMa = 0;
          if (drive < 15) {
            region = 'CUT-OFF';
            cond = 0;
            ibMa = 0;
            icMa = 0;
          } else if (drive < 80) {
            region = 'ACTIVE';
            cond = (drive - 15) / 65;
            ibMa = +(cond * 0.5).toFixed(2);
            icMa = +(cond * 50).toFixed(1);
          } else {
            region = 'SATURATION';
            cond = 1;
            ibMa = +(0.5 + ((drive - 80) / 20) * 1.5).toFixed(2);
            icMa = 50.0;
          }
          return { drive, region, cond, ibMa, icMa };
        }

        function updateUi() {
          const st = computeState();
          btnNpn.style.background = bjtType === 'NPN' ? '#0B2A4A' : '#E2E8F0';
          btnNpn.style.color = bjtType === 'NPN' ? '#FFE6A8' : '#334155';
          btnPnp.style.background = bjtType === 'PNP' ? '#0B2A4A' : '#E2E8F0';
          btnPnp.style.color = bjtType === 'PNP' ? '#FFE6A8' : '#334155';

          btnDig.style.background = ctrlMode === 'digital' ? '#1F5FA8' : '#E2E8F0';
          btnDig.style.color = ctrlMode === 'digital' ? '#FFFFFF' : '#334155';
          btnAna.style.background = ctrlMode === 'analog' ? '#D97706' : '#E2E8F0';
          btnAna.style.color = ctrlMode === 'analog' ? '#FFFFFF' : '#334155';

          ctrlDig.style.display = ctrlMode === 'digital' ? 'flex' : 'none';
          ctrlAna.style.display = ctrlMode === 'analog' ? 'flex' : 'none';
          potVal.textContent = potPct + '%';

          if (swClosed) {
            btnSw.textContent = bjtType === 'NPN' ? 'SW1: CLOSED (+5 V HIGH) — Click to Open' : 'SW1: CLOSED (0 V LOW) — Click to Open';
            btnSw.style.background = '#DC2626';
          } else {
            btnSw.textContent = bjtType === 'NPN' ? 'SW1: OPEN (0 V LOW) — Click to Close Switch' : 'SW1: OPEN (+12 V HIGH) — Click to Close Switch';
            btnSw.style.background = '#16A34A';
          }

          const pctOut = Math.round(st.cond * 100);
          if (st.region === 'CUT-OFF') {
            badge.textContent = 'Region: CUT-OFF (0% OFF)';
            badge.style.background = '#E2E8F0';
            badge.style.color = '#334155';
          } else if (st.region === 'ACTIVE') {
            badge.textContent = 'Region: ACTIVE / ANALOG (' + pctOut + '%)';
            badge.style.background = '#FEF3C7';
            badge.style.color = '#92400E';
          } else {
            badge.textContent = 'Region: SATURATION (100% FULL ON)';
            badge.style.background = '#DCFCE7';
            badge.style.color = '#166534';
          }

          const dirDesc = bjtType === 'NPN'
            ? 'NPN (Low-Side): I<sub>B</sub> flows INTO Base (V<sub>BE</sub> &ge; 0.7 V); I<sub>C</sub> sinks load to GND.'
            : 'PNP (High-Side): I<sub>B</sub> flows OUT of Base to GND (V<sub>EB</sub> &ge; 0.7 V); I<sub>C</sub> sources +12 V to load.';
          if (st.region === 'CUT-OFF') {
            readout.innerHTML = '<strong>' + bjtType + ' CUT-OFF (' + ctrlMode.toUpperCase() + '):</strong> I<sub>B</sub> = 0 mA &rarr; I<sub>C</sub> = 0 mA. ' + dirDesc + ' Load is OFF (0%).';
          } else if (st.region === 'ACTIVE') {
            readout.innerHTML = '<strong>' + bjtType + ' ACTIVE REGION (Analog Proportional Control):</strong> Variable resistor RV1 sets I<sub>B</sub> = ' + st.ibMa + ' mA &rarr; I<sub>C</sub> = &beta;&middot;I<sub>B</sub> = ' + st.icMa + ' mA (<strong>' + pctOut + '%</strong> load brightness).';
          } else {
            readout.innerHTML = '<strong>' + bjtType + ' SATURATION (Full Switch ON):</strong> I<sub>B</sub> = ' + st.ibMa + ' mA drives transistor fully ON &rarr; I<sub>C</sub> = ' + st.icMa + ' mA (<strong>100%</strong>). ' + dirDesc;
          }
        }

        btnNpn.addEventListener('click', () => { bjtType = 'NPN'; updateUi(); });
        btnPnp.addEventListener('click', () => { bjtType = 'PNP'; updateUi(); });
        btnDig.addEventListener('click', () => { ctrlMode = 'digital'; updateUi(); });
        btnAna.addEventListener('click', () => { ctrlMode = 'analog'; updateUi(); });
        btnSw.addEventListener('click', () => {
          if (swClosed) flybackFlash = 36;
          swClosed = !swClosed;
          updateUi();
        });
        potSlider.addEventListener('input', () => {
          const prev = computeState().cond;
          potPct = parseInt(potSlider.value, 10) || 0;
          if (prev > 0.3 && computeState().cond === 0) flybackFlash = 30;
          updateUi();
        });
        cvs.addEventListener('click', () => {
          if (ctrlMode === 'digital') {
            if (swClosed) flybackFlash = 36;
            swClosed = !swClosed;
            updateUi();
          }
        });

        function drawDotAlong(pts, progress, color, r) {
          let total = 0;
          const segs = [];
          for (let i = 0; i < pts.length - 1; i++) {
            const dx = pts[i + 1][0] - pts[i][0];
            const dy = pts[i + 1][1] - pts[i][1];
            const len = Math.hypot(dx, dy);
            segs.push({ x1: pts[i][0], y1: pts[i][1], x2: pts[i + 1][0], y2: pts[i + 1][1], len });
            total += len;
          }
          let d = ((progress % 1) + 1) % 1 * total;
          for (const s of segs) {
            if (d <= s.len) {
              const t = s.len ? d / s.len : 0;
              ctx.beginPath();
              ctx.arc(s.x1 + (s.x2 - s.x1) * t, s.y1 + (s.y2 - s.y1) * t, r, 0, Math.PI * 2);
              ctx.fillStyle = color;
              ctx.fill();
              return;
            }
            d -= s.len;
          }
        }

        function render() {
          const st = computeState();
          const isPnp = bjtType === 'PNP';
          const active = st.cond > 0;
          tick += 0.008 + st.cond * 0.014;
          if (flybackFlash > 0) flybackFlash--;
          ctx.clearRect(0, 0, cvs.width, cvs.height);

          // Left Control Source: Switch (Digital) OR Variable Resistor RV1 (Analog)
          ctx.textAlign = 'center';
          if (ctrlMode === 'digital') {
            ctx.fillStyle = '#0B2A4A';
            ctx.fillRect(18, 92, 92, 60);
            ctx.fillStyle = '#FFFFFF';
            ctx.font = 'bold 11px sans-serif';
            ctx.fillText('DIGITAL SW1', 64, 112);
            ctx.fillStyle = swClosed ? '#4ADE80' : '#94A3B8';
            ctx.font = 'bold 10.5px sans-serif';
            ctx.fillText(isPnp ? (swClosed ? 'LOW (0 V)' : 'HIGH (+12 V)') : (swClosed ? 'HIGH (+5 V)' : 'LOW (0 V)'), 64, 129);
            ctx.fillStyle = '#FFE6A8';
            ctx.font = '9.5px sans-serif';
            ctx.fillText('Click to toggle', 64, 144);

            // Mechanical switch symbol between x=110 and x=165
            ctx.strokeStyle = '#0B2A4A'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(110, 122); ctx.lineTo(122, 122); ctx.moveTo(156, 122); ctx.lineTo(170, 122); ctx.stroke();
            ctx.strokeStyle = swClosed ? '#16A34A' : '#D97706'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(122, 122); ctx.lineTo(156, swClosed ? 122 : 104); ctx.stroke();
            ctx.fillStyle = '#0B2A4A';
            ctx.beginPath(); ctx.arc(122, 122, 3, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(156, 122, 3, 0, Math.PI * 2); ctx.fill();
          } else {
            // Analog Variable Resistor (Potentiometer RV1)
            ctx.fillStyle = '#FEF3C7';
            ctx.strokeStyle = '#D97706';
            ctx.lineWidth = 1.8;
            ctx.fillRect(18, 76, 146, 92);
            ctx.strokeRect(18, 76, 146, 92);
            ctx.fillStyle = '#92400E';
            ctx.font = 'bold 10.5px sans-serif';
            ctx.fillText('ANALOG POT RV1', 91, 93);
            // Potentiometer track
            ctx.fillStyle = '#FFFFFF';
            ctx.strokeStyle = '#0B2A4A';
            ctx.lineWidth = 2;
            ctx.fillRect(36, 108, 110, 18);
            ctx.strokeRect(36, 108, 110, 18);
            // Wiper arrow moving with potPct
            const wx = 40 + (potPct / 100) * 102;
            ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.moveTo(wx, 144); ctx.lineTo(wx, 126); ctx.stroke();
            ctx.fillStyle = '#DC2626';
            ctx.beginPath(); ctx.moveTo(wx, 126); ctx.lineTo(wx - 5, 134); ctx.lineTo(wx + 5, 134); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#0B2A4A'; ctx.font = 'bold 10px sans-serif';
            ctx.fillText('Drive: ' + potPct + '% (10 kΩ)', 91, 160);
          }

          // Base wire & R_B
          ctx.strokeStyle = active ? '#16A34A' : '#64748B';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(164, 122);
          ctx.lineTo(182, 122);
          ctx.moveTo(234, 122);
          ctx.lineTo(256, 122);
          ctx.stroke();

          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = '#0B2A4A';
          ctx.lineWidth = 2;
          ctx.fillRect(182, 112, 52, 20);
          ctx.strokeRect(182, 112, 52, 20);
          ctx.fillStyle = '#0B2A4A';
          ctx.font = 'bold 9.5px sans-serif';
          ctx.fillText('R_B 2.2k', 208, 126);

          // +12V Supply rail & GND rail
          ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(260, 22); ctx.lineTo(445, 22); ctx.stroke();
          ctx.fillStyle = '#DC2626'; ctx.font = 'bold 11.5px sans-serif';
          ctx.fillText('+12 V DC Supply', 352, 15);

          ctx.strokeStyle = '#0B2A4A'; ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(298, 220); ctx.lineTo(334, 220);
          ctx.moveTo(305, 226); ctx.lineTo(327, 226);
          ctx.moveTo(312, 232); ctx.lineTo(320, 232);
          ctx.stroke();
          ctx.fillStyle = '#0B2A4A'; ctx.font = 'bold 10px sans-serif';
          ctx.fillText('GND (0 V)', 366, 226);

          // Vertical placement depends on NPN (Coil TOP, BJT BOTTOM) vs PNP (BJT TOP, Coil BOTTOM)
          const bjtX = 304;
          const bjtR = 25;
          const bjtY = isPnp ? 74 : 152;
          const coilTopY = isPnp ? 138 : 38;
          const coilBotY = coilTopY + 46;

          // External orthogonal Base wire from R_B to BJT circle edge
          ctx.strokeStyle = active ? '#16A34A' : '#64748B';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(256, 122);
          ctx.lineTo(256, bjtY);
          ctx.lineTo(bjtX - bjtR, bjtY);
          ctx.stroke();

          // Vertical main current leg at x=316 (terminates cleanly at BJT circle perimeter bjtY ± 22)
          ctx.strokeStyle = active ? '#DC2626' : '#475569';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(316, 22);
          ctx.lineTo(316, isPnp ? bjtY - 22 : coilTopY);
          ctx.moveTo(316, isPnp ? bjtY + 22 : coilBotY);
          ctx.lineTo(316, isPnp ? coilTopY : bjtY - 22);
          ctx.moveTo(316, isPnp ? coilBotY : bjtY + 22);
          ctx.lineTo(316, 220);
          ctx.stroke();

          // Relay/Inductive Load Coil
          ctx.fillStyle = active ? 'rgba(254, 243, 199, ' + (0.35 + st.cond * 0.65) + ')' : '#F1F5F9';
          ctx.strokeStyle = active ? '#D97706' : '#0B2A4A';
          ctx.lineWidth = 2;
          ctx.fillRect(292, coilTopY, 48, 46);
          ctx.strokeRect(292, coilTopY, 48, 46);
          ctx.fillStyle = '#0B2A4A'; ctx.font = 'bold 9.5px sans-serif';
          ctx.fillText('Relay/', 316, coilTopY + 20);
          ctx.fillText('Load', 316, coilTopY + 33);

          // Flyback Diode D1 across Coil
          const fbActive = flybackFlash > 0;
          ctx.strokeStyle = fbActive ? '#F59E0B' : '#64748B';
          ctx.lineWidth = fbActive ? 3 : 1.7;
          ctx.beginPath();
          ctx.moveTo(316, coilTopY - 8);
          ctx.lineTo(384, coilTopY - 8);
          ctx.lineTo(384, coilBotY + 8);
          ctx.lineTo(316, coilBotY + 8);
          ctx.stroke();
          const midD = (coilTopY + coilBotY) / 2;
          ctx.fillStyle = fbActive ? '#F59E0B' : '#94A3B8';
          ctx.beginPath();
          ctx.moveTo(374, midD + 8); ctx.lineTo(394, midD + 8); ctx.lineTo(384, midD - 8); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = fbActive ? '#B45309' : '#0B2A4A';
          ctx.beginPath(); ctx.moveTo(374, midD - 8); ctx.lineTo(394, midD - 8); ctx.stroke();
          ctx.fillStyle = fbActive ? '#B45309' : '#475569';
          ctx.font = 'bold 9.5px sans-serif'; ctx.textAlign = 'left';
          ctx.fillText(fbActive ? 'D1 CLAMP!' : 'D1 Flyback', 398, midD + 3);
          ctx.textAlign = 'center';

          // BJT Transistor Circle at (bjtX=304, bjtY), radius 25
          ctx.beginPath();
          ctx.arc(bjtX, bjtY, bjtR, 0, Math.PI * 2);
          ctx.fillStyle = st.region === 'SATURATION' ? '#DCFCE7' : (st.region === 'ACTIVE' ? '#FEF3C7' : '#FFFFFF');
          ctx.fill();
          ctx.strokeStyle = active ? '#16A34A' : '#0B2A4A';
          ctx.lineWidth = 2.2;
          ctx.stroke();

          // Internal Base lead (continuous from circle perimeter straight into Base bar)
          ctx.strokeStyle = active ? '#16A34A' : '#0B2A4A';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(bjtX - bjtR, bjtY);
          ctx.lineTo(294, bjtY);
          ctx.stroke();

          // Vertical Base bar
          ctx.strokeStyle = '#0B2A4A'; ctx.lineWidth = 3.2;
          ctx.beginPath(); ctx.moveTo(294, bjtY - 14); ctx.lineTo(294, bjtY + 14); ctx.stroke();

          // Internal Collector & Emitter legs + clean vertical terminal stubs to circle perimeter (x=316, y=bjtY±22)
          ctx.strokeStyle = '#0B2A4A'; ctx.lineWidth = 2.2;
          ctx.beginPath();
          // Top leg (C for NPN, E for PNP)
          ctx.moveTo(294, bjtY - 7);
          ctx.lineTo(316, bjtY - 17);
          ctx.lineTo(316, bjtY - 22);
          // Bottom leg (E for NPN, C for PNP)
          ctx.moveTo(294, bjtY + 7);
          ctx.lineTo(316, bjtY + 17);
          ctx.lineTo(316, bjtY + 22);
          ctx.stroke();

          // Emitter Arrow (NPN: bottom leg pointing OUT; PNP: top leg pointing IN toward base)
          ctx.fillStyle = '#0B2A4A';
          ctx.beginPath();
          if (!isPnp) {
            ctx.moveTo(316, bjtY + 17); ctx.lineTo(304, bjtY + 16); ctx.lineTo(308, bjtY + 9);
          } else {
            ctx.moveTo(294, bjtY - 7); ctx.lineTo(306, bjtY - 8); ctx.lineTo(302, bjtY - 15);
          }
          ctx.closePath(); ctx.fill();

          // Clear Color-Coded Pin Badges (B, C, E) so students immediately identify every lead
          function drawPinBadge(x, y, label, bg, fg, border) {
            ctx.fillStyle = bg;
            ctx.strokeStyle = border;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            if (typeof ctx.roundRect === 'function') {
              ctx.roundRect(x - 10, y - 9, 20, 18, 5);
            } else {
              ctx.rect(x - 10, y - 9, 20, 18);
            }
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = fg;
            ctx.font = 'bold 11px sans-serif';
            ctx.fillText(label, x, y + 4);
          }
          drawPinBadge(268, bjtY - 15, 'B', '#DCFCE7', '#166534', '#16A34A');
          if (!isPnp) {
            drawPinBadge(340, bjtY - 20, 'C', '#FEE2E2', '#991B1B', '#DC2626');
            drawPinBadge(340, bjtY + 20, 'E', '#E0F2FE', '#075985', '#0284C7');
          } else {
            drawPinBadge(340, bjtY - 20, 'E', '#E0F2FE', '#075985', '#0284C7');
            drawPinBadge(340, bjtY + 20, 'C', '#FEE2E2', '#991B1B', '#DC2626');
          }
          ctx.fillStyle = '#1F5FA8';
          ctx.font = 'bold 10.5px sans-serif';
          ctx.fillText(bjtType, 266, bjtY + 22);

          // Right Side: Output Brightness / Load Gauge Panel
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = '#CBD5E1';
          ctx.lineWidth = 1.5;
          ctx.fillRect(486, 30, 156, 185);
          ctx.strokeRect(486, 30, 156, 185);
          ctx.fillStyle = '#0B2A4A'; ctx.font = 'bold 11px sans-serif';
          ctx.fillText('Output Load & Meters', 564, 48);

          // Dimming Lamp Bulb proportional to st.cond!
          ctx.beginPath();
          ctx.arc(564, 102, 30, 0, Math.PI * 2);
          if (st.cond > 0) {
            ctx.fillStyle = 'rgba(250, 204, 21, ' + (0.2 + st.cond * 0.8) + ')';
          } else {
            ctx.fillStyle = '#E2E8F0';
          }
          ctx.fill();
          ctx.strokeStyle = st.cond > 0 ? '#CA8A04' : '#64748B';
          ctx.lineWidth = 2.5;
          ctx.stroke();
          if (st.cond > 0.15) {
            ctx.beginPath();
            ctx.arc(564, 102, 36 + st.cond * 4, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(250, 204, 21, ' + (st.cond * 0.45) + ')';
            ctx.lineWidth = 5;
            ctx.stroke();
          }
          ctx.fillStyle = '#0B2A4A'; ctx.font = 'bold 12px sans-serif';
          ctx.fillText(Math.round(st.cond * 100) + '%', 564, 106);

          // Live I_B and I_C Readouts inside panel
          ctx.font = 'bold 10.5px sans-serif';
          ctx.fillStyle = '#166534';
          ctx.fillText('I_B = ' + st.ibMa.toFixed(2) + ' mA', 564, 156);
          ctx.fillStyle = '#DC2626';
          ctx.fillText('I_C = ' + st.icMa.toFixed(1) + ' mA', 564, 174);
          ctx.fillStyle = '#1F5FA8';
          ctx.font = 'bold 10px sans-serif';
          ctx.fillText(st.region, 564, 196);

          // Animated current particles
          if (active) {
            const basePath = isPnp
              ? [[316, 22], [316, bjtY - 17], [294, bjtY], [256, bjtY], [256, 122], [164, 122]]
              : [[164, 122], [256, 122], [256, bjtY], [294, bjtY], [316, bjtY + 17], [316, 220]];
            const loadPath = [[316, 22], [316, 220]];
            for (let k = 0; k < 3; k++) {
              drawDotAlong(basePath, tick + k / 3, '#16A34A', 3.8);
              drawDotAlong(loadPath, tick * 1.25 + k / 3, '#DC2626', 3.5 + st.cond * 2.5);
            }
          } else if (fbActive) {
            const fbLoop = [[316, coilBotY + 8], [384, coilBotY + 8], [384, coilTopY - 8], [316, coilTopY - 8], [316, coilBotY + 8]];
            for (let k = 0; k < 3; k++) {
              drawDotAlong(fbLoop, tick * 2.5 + k / 3, '#F59E0B', 4.5);
            }
          }

          requestAnimationFrame(render);
        }
        updateUi();
        render();
      })();

      /* ===== 4.2.3(b) ACTIVE-HIGH vs ACTIVE-LOW ANIMATION ===== */
      (function initActHLLab() {
        const cvs = document.getElementById('lab-acthl-canvas');
        if (!cvs) return;
        const ctx = cvs.getContext('2d');
        const btnAH = document.getElementById('btn-ah-sw');
        const btnAL = document.getElementById('btn-al-sw');
        const btnFault = document.getElementById('btn-wire-fault');
        const readout = document.getElementById('acthl-readout');

        let ahPressed = false;
        let alPressed = false;
        let wireBroken = false;
        let tick = 0;

        function updateUi() {
          btnAH.textContent = ahPressed ? 'Release Active-High SW1' : 'Press Active-High SW1';
          btnAL.textContent = alPressed ? 'Release Active-Low SW2' : 'Press Active-Low SW2';
          btnFault.textContent = wireBroken ? '🔧 Repair Field Wire' : '✂️ Simulate Broken Field Wire';
          btnFault.style.background = wireBroken ? '#16A34A' : '#DC2626';

          const ahLogic = (!wireBroken && ahPressed) ? 1 : 0;
          const alLogic = (!wireBroken && alPressed) ? 0 : 1;
          if (wireBroken) {
            readout.innerHTML = '<strong style="color:#DC2626;">BROKEN FIELD WIRE FAULT:</strong> Active-High stays stuck at <strong>0 (Machine cannot detect wire break!)</strong>. In an NC Active-Low / Fail-Safe E-Stop loop, breaking the wire immediately pulls the pin HIGH to trigger an automatic <strong>SAFE STOP</strong>!';
          } else {
            readout.innerHTML = '<strong>Live Pin Readout:</strong> Active-High Pin = <strong>' + (ahLogic ? '+5 V (Logic 1 — ACTIVE)' : '0 V (Logic 0 — Idle)') + '</strong> &nbsp;|&nbsp; Active-Low Pin = <strong>' + (alLogic ? '+5 V (Logic 1 — Idle)' : '0 V (Logic 0 — ACTIVE)') + '</strong>';
          }
        }

        btnAH.addEventListener('click', () => { ahPressed = !ahPressed; updateUi(); });
        btnAL.addEventListener('click', () => { alPressed = !alPressed; updateUi(); });
        btnFault.addEventListener('click', () => { wireBroken = !wireBroken; updateUi(); });

        function render() {
          tick += 0.02;
          ctx.clearRect(0, 0, cvs.width, cvs.height);

          const ahHigh = !wireBroken && ahPressed;
          const alLow = !wireBroken && alPressed;

          // --- LEFT PANEL: ACTIVE-HIGH ---
          ctx.fillStyle = '#EFF6FF';
          ctx.strokeStyle = '#93C5FD';
          ctx.lineWidth = 1.5;
          ctx.fillRect(10, 10, 312, 215);
          ctx.strokeRect(10, 10, 312, 215);
          ctx.fillStyle = '#1E3A8A';
          ctx.font = 'bold 12.5px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('Active-High (Pull-Down)', 166, 30);

          // +5V
          ctx.strokeStyle = '#DC2626';
          ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(68, 48); ctx.lineTo(118, 48); ctx.stroke();
          ctx.fillStyle = '#DC2626'; ctx.font = 'bold 10.5px sans-serif';
          ctx.fillText('+5 V', 93, 43);

          // Wire + SW1
          ctx.strokeStyle = ahHigh ? '#DC2626' : '#475569';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(93, 48); ctx.lineTo(93, 70);
          ctx.moveTo(93, 102); ctx.lineTo(93, 134);
          ctx.stroke();

          // Switch blade
          ctx.strokeStyle = '#D97706'; ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(93, 70);
          ctx.lineTo(ahPressed ? 93 : 112, ahPressed ? 102 : 96);
          ctx.stroke();
          ctx.fillStyle = '#0B2A4A'; ctx.font = 'bold 10px sans-serif';
          ctx.fillText('SW1', 64, 90);

          // Broken wire gap indicator on SW1 top wire
          if (wireBroken) {
            ctx.fillStyle = '#EFF6FF';
            ctx.fillRect(85, 55, 16, 10);
            ctx.fillStyle = '#DC2626';
            ctx.font = 'bold 11px sans-serif';
            ctx.fillText('✂ OPEN', 135, 64);
          }

          // Tap to Pin
          ctx.strokeStyle = ahHigh ? '#16A34A' : '#64748B';
          ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(93, 118); ctx.lineTo(188, 118); ctx.stroke();
          ctx.fillStyle = ahHigh ? '#16A34A' : '#334155';
          ctx.fillRect(188, 96, 118, 44);
          ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 11px sans-serif';
          ctx.fillText('PIN: ' + (ahHigh ? 'HIGH (1)' : 'LOW (0)'), 247, 115);
          ctx.font = '10px sans-serif';
          ctx.fillText(ahHigh ? '+5.0 V (ACTIVE)' : '0.0 V (Idle)', 247, 131);

          // R_pd
          ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#0B2A4A'; ctx.lineWidth = 2;
          ctx.fillRect(85, 134, 16, 42); ctx.strokeRect(85, 134, 16, 42);
          ctx.fillStyle = '#0B2A4A'; ctx.font = 'bold 9.5px sans-serif';
          ctx.fillText('R_pd 10k', 132, 158);
          ctx.beginPath();
          ctx.moveTo(93, 176); ctx.lineTo(93, 196);
          ctx.moveTo(78, 196); ctx.lineTo(108, 196);
          ctx.moveTo(84, 202); ctx.lineTo(102, 202);
          ctx.stroke();

          if (ahHigh) {
            const y = 48 + ((tick * 120) % 148);
            ctx.beginPath(); ctx.arc(93, y, 4.5, 0, Math.PI * 2);
            ctx.fillStyle = '#DC2626'; ctx.fill();
          }

          // --- RIGHT PANEL: ACTIVE-LOW ---
          ctx.fillStyle = '#FFFBEB';
          ctx.strokeStyle = '#FCD34D';
          ctx.lineWidth = 1.5;
          ctx.fillRect(338, 10, 312, 215);
          ctx.strokeRect(338, 10, 312, 215);
          ctx.fillStyle = '#92400E';
          ctx.font = 'bold 12.5px sans-serif';
          ctx.fillText('Active-Low (Pull-Up)', 494, 30);

          // +5V
          ctx.strokeStyle = '#DC2626';
          ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(396, 48); ctx.lineTo(446, 48); ctx.stroke();
          ctx.fillStyle = '#DC2626'; ctx.font = 'bold 10.5px sans-serif';
          ctx.fillText('+5 V', 421, 43);

          // R_pu
          ctx.strokeStyle = '#0B2A4A'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(421, 48); ctx.lineTo(421, 62); ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(413, 62, 16, 40); ctx.strokeRect(413, 62, 16, 40);
          ctx.fillStyle = '#0B2A4A'; ctx.font = 'bold 9.5px sans-serif';
          ctx.fillText('R_pu 10k', 460, 86);

          // Tap to Pin
          ctx.strokeStyle = alLow ? '#2563EB' : '#DC2626';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(421, 102); ctx.lineTo(421, 138);
          ctx.moveTo(421, 118); ctx.lineTo(516, 118);
          ctx.stroke();

          ctx.fillStyle = alLow ? '#2563EB' : (wireBroken ? '#DC2626' : '#334155');
          ctx.fillRect(516, 96, 118, 44);
          ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 11px sans-serif';
          ctx.fillText('PIN: ' + (alLow ? 'LOW (0)' : 'HIGH (1)'), 575, 115);
          ctx.font = '10px sans-serif';
          ctx.fillText(alLow ? '0.0 V (ACTIVE)' : (wireBroken ? 'FAULT DETECTED!' : '+5.0 V (Idle)'), 575, 131);

          // SW2 to GND
          ctx.strokeStyle = '#D97706'; ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(421, 138);
          ctx.lineTo(alPressed ? 421 : 440, alPressed ? 170 : 164);
          ctx.stroke();
          ctx.fillStyle = '#0B2A4A'; ctx.font = 'bold 10px sans-serif';
          ctx.fillText('SW2', 392, 158);

          if (wireBroken) {
            ctx.fillStyle = '#FFFBEB';
            ctx.fillRect(413, 174, 16, 10);
            ctx.fillStyle = '#DC2626';
            ctx.font = 'bold 11px sans-serif';
            ctx.fillText('✂ OPEN', 464, 183);
          }

          ctx.strokeStyle = '#0B2A4A'; ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(421, 170); ctx.lineTo(421, 196);
          ctx.moveTo(406, 196); ctx.lineTo(436, 196);
          ctx.moveTo(412, 202); ctx.lineTo(430, 202);
          ctx.stroke();

          if (alLow) {
            const y = 48 + ((tick * 120) % 148);
            ctx.beginPath(); ctx.arc(421, y, 4.5, 0, Math.PI * 2);
            ctx.fillStyle = '#2563EB'; ctx.fill();
          }

          requestAnimationFrame(render);
        }
        render();
      })();

      /* ===== 4.2.3(c) H-BRIDGE INTERACTIVE MOTOR ANIMATION ===== */
      (function initHBridgeAnim() {
        const cvs = document.getElementById('lab-hbridge-canvas');
        if (!cvs) return;
        const ctx = cvs.getContext('2d');
        const readout = document.getElementById('hbridge-anim-readout');
        const btns = document.querySelectorAll('.hb-anim-btn');

        let mode = 'fwd';
        let rotorAngle = 0;
        let omega = 0.08;
        let tick = 0;

        const info = {
          fwd: { html: '<strong>FORWARD (CW):</strong> Q1 &amp; Q4 are ON. Current flows +12 V &rarr; Q1 &rarr; Motor (Left &rarr; Right) &rarr; Q4 &rarr; GND.', bg: '#F0FDF4', border: '#16A34A' },
          rev: { html: '<strong>REVERSE (CCW):</strong> Q2 &amp; Q3 are ON. Current flows +12 V &rarr; Q2 &rarr; Motor (Right &rarr; Left) &rarr; Q3 &rarr; GND.', bg: '#EFF6FF', border: '#2563EB' },
          brake: { html: '<strong>DYNAMIC BRAKE:</strong> Q3 &amp; Q4 are ON. Both motor terminals are shorted to GND; back-EMF generates opposing torque for rapid braking!', bg: '#FFFBEB', border: '#D97706' },
          coast: { html: '<strong>COAST STOP:</strong> All switches (Q1&ndash;Q4) are OFF. Supply is disconnected and rotor slows down gradually by friction.', bg: '#F1F5F9', border: '#475569' },
          short: { html: '<strong style="color:#DC2626;">⚠️ SHOOT-THROUGH SHORT CIRCUIT (FORBIDDEN!):</strong> Q1 + Q3 are BOTH ON simultaneously, shorting +12 V directly to GND! Huge fault current bypasses the motor and destroys Q1 &amp; Q3.', bg: '#FEF2F2', border: '#DC2626' }
        };

        btns.forEach(b => {
          b.addEventListener('click', () => {
            mode = b.dataset.mode;
            readout.innerHTML = info[mode].html;
            readout.style.background = info[mode].bg;
            readout.style.borderLeftColor = info[mode].border;
          });
        });

        function drawSwitchBox(x, y, label, on, fault) {
          ctx.fillStyle = fault ? '#FEE2E2' : (on ? '#DCFCE7' : '#F1F5F9');
          ctx.strokeStyle = fault ? '#DC2626' : (on ? '#16A34A' : '#64748B');
          ctx.lineWidth = on ? 2.8 : 1.8;
          ctx.fillRect(x - 32, y - 18, 64, 36);
          ctx.strokeRect(x - 32, y - 18, 64, 36);
          ctx.fillStyle = fault ? '#991B1B' : (on ? '#14532D' : '#475569');
          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(label + ': ' + (on ? 'ON' : 'OFF'), x, y + 4);
        }

        function drawDotAlong(pts, progress, color, r) {
          let total = 0;
          const segs = [];
          for (let i = 0; i < pts.length - 1; i++) {
            const len = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
            segs.push({ x1: pts[i][0], y1: pts[i][1], x2: pts[i + 1][0], y2: pts[i + 1][1], len });
            total += len;
          }
          let d = ((progress % 1) + 1) % 1 * total;
          for (const s of segs) {
            if (d <= s.len) {
              const t = s.len ? d / s.len : 0;
              ctx.beginPath();
              ctx.arc(s.x1 + (s.x2 - s.x1) * t, s.y1 + (s.y2 - s.y1) * t, r, 0, Math.PI * 2);
              ctx.fillStyle = color;
              ctx.fill();
              return;
            }
            d -= s.len;
          }
        }

        function render() {
          tick += 0.015;
          if (mode === 'fwd') omega += (0.09 - omega) * 0.08;
          else if (mode === 'rev') omega += (-0.09 - omega) * 0.08;
          else if (mode === 'brake') omega *= 0.82;
          else if (mode === 'coast') omega *= 0.985;
          else omega *= 0.9;
          rotorAngle += omega;

          ctx.clearRect(0, 0, cvs.width, cvs.height);

          const q1 = mode === 'fwd' || mode === 'short';
          const q2 = mode === 'rev';
          const q3 = mode === 'rev' || mode === 'brake' || mode === 'short';
          const q4 = mode === 'fwd' || mode === 'brake';

          // Rails
          ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(110, 26); ctx.lineTo(550, 26); ctx.stroke();
          ctx.fillStyle = '#DC2626'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('+12 V DC Supply Rail', 330, 18);

          ctx.strokeStyle = '#0B2A4A'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(110, 220); ctx.lineTo(550, 220); ctx.stroke();
          ctx.fillStyle = '#0B2A4A';
          ctx.fillText('GND (0 V) Return Rail', 330, 237);

          // Vertical legs & motor bridge
          ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(180, 26); ctx.lineTo(180, 220);
          ctx.moveTo(480, 26); ctx.lineTo(480, 220);
          ctx.moveTo(180, 123); ctx.lineTo(480, 123);
          ctx.stroke();

          // Highlight active path
          if (mode === 'fwd') {
            ctx.strokeStyle = '#16A34A'; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(180, 26); ctx.lineTo(180, 123); ctx.lineTo(480, 123); ctx.lineTo(480, 220); ctx.stroke();
          } else if (mode === 'rev') {
            ctx.strokeStyle = '#2563EB'; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(480, 26); ctx.lineTo(480, 123); ctx.lineTo(180, 123); ctx.lineTo(180, 220); ctx.stroke();
          } else if (mode === 'brake') {
            ctx.strokeStyle = '#D97706'; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(180, 123); ctx.lineTo(180, 220); ctx.lineTo(480, 220); ctx.lineTo(480, 123); ctx.stroke();
          } else if (mode === 'short') {
            ctx.strokeStyle = Math.floor(tick * 25) % 2 === 0 ? '#DC2626' : '#F59E0B';
            ctx.lineWidth = 6;
            ctx.beginPath(); ctx.moveTo(180, 26); ctx.lineTo(180, 220); ctx.stroke();
          }

          // Switches Q1..Q4
          drawSwitchBox(180, 72, 'Q1', q1, mode === 'short');
          drawSwitchBox(480, 72, 'Q2', q2, false);
          drawSwitchBox(180, 174, 'Q3', q3, mode === 'short');
          drawSwitchBox(480, 174, 'Q4', q4, false);

          // Rotating DC Motor in center
          ctx.save();
          ctx.translate(330, 123);
          ctx.beginPath();
          ctx.arc(0, 0, 38, 0, Math.PI * 2);
          ctx.fillStyle = '#FFFBEB';
          ctx.fill();
          ctx.strokeStyle = '#0B2A4A';
          ctx.lineWidth = 3;
          ctx.stroke();

          ctx.rotate(rotorAngle);
          ctx.strokeStyle = '#1F5FA8';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(-26, 0); ctx.lineTo(26, 0);
          ctx.moveTo(0, -26); ctx.lineTo(0, 26);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, -22, 5, 0, Math.PI * 2);
          ctx.fillStyle = '#DC2626';
          ctx.fill();
          ctx.restore();

          ctx.fillStyle = '#0B2A4A';
          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center';
          const dirTxt = mode === 'fwd' ? 'CW ↻' : (mode === 'rev' ? 'CCW ↺' : (mode === 'brake' ? 'BRAKED' : (mode === 'short' ? 'SHORT!' : 'COAST')));
          ctx.fillText(dirTxt, 330, 176);

          // Animated current particles
          if (mode === 'fwd') {
            const p = [[180, 26], [180, 123], [480, 123], [480, 220]];
            for (let k = 0; k < 5; k++) drawDotAlong(p, tick + k / 5, '#16A34A', 5);
          } else if (mode === 'rev') {
            const p = [[480, 26], [480, 123], [180, 123], [180, 220]];
            for (let k = 0; k < 5; k++) drawDotAlong(p, tick + k / 5, '#2563EB', 5);
          } else if (mode === 'short') {
            const p = [[180, 26], [180, 220]];
            for (let k = 0; k < 4; k++) drawDotAlong(p, tick * 2.8 + k / 4, '#DC2626', 6);
            ctx.fillStyle = '#DC2626';
            ctx.font = 'bold 12px sans-serif';
            ctx.fillText('⚡ SHORT CIRCUIT!', 88, 126);
          }

          requestAnimationFrame(render);
        }
        render();
      })();
    });
  </script>
</body>
</html>`;

fs.writeFileSync(path.join(__dirname, '..', 'topic4.html'), html, 'utf8');
console.log('Generated topic4.html successfully.');
