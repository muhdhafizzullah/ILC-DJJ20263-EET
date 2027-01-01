const fs = require('fs');
const path = require('path');
const { getHead, getHeader, getFooter, calcStep, formatWorkedExample, formatSyncCard, formatSlideDeckBar, formatCapacitorCodeLab, formatInductorCodeLab, getCommonScripts } = require('./build_helpers');
const { svgSeries, svgParallel, svgSeriesParallel, svgParallelSeries } = require('./build_circuit_svgs');
const { topic2Html } = require('./extra_notes_sections');
const { REF_CASES } = require('./build_ref_studio_data');

const topic2Quiz = [
  {
    tag: "2.1",
    question: "Which type of magnetic material has very high relative permeability (&mu;_r >> 1) and is used for transformer and motor cores?",
    options: ["Diamagnetic (e.g., copper)", "Paramagnetic (e.g., aluminium)", "Ferromagnetic (e.g., silicon steel)", "Insulating dielectric"],
    correct: 2,
    explanation: "Ferromagnetic materials such as soft iron and silicon steel strongly concentrate magnetic flux lines (&mu;_r in the hundreds to thousands)."
  },
  {
    tag: "2.1",
    question: "Why is soft iron preferred over hardened steel for an electromagnet core?",
    options: [
      "Soft iron retains magnetism permanently",
      "Soft iron magnetises easily and loses magnetism quickly when current is switched off",
      "Soft iron is non-magnetic",
      "Soft iron has infinite reluctance"
    ],
    correct: 1,
    explanation: "Temporary magnets (relays, solenoids) need low retentivity so the core releases its armature immediately when de-energised."
  },
  {
    tag: "2.2",
    question: "According to Lenz's Law, the direction of an induced EMF always:",
    options: [
      "Aids the change in magnetic flux that produced it",
      "Opposes the change in magnetic flux that produced it",
      "Remains constant regardless of flux rate of change",
      "Flows only in DC circuits"
    ],
    correct: 1,
    explanation: "Lenz's Law (the minus sign in e = -N dΦ/dt) expresses conservation of energy: induced current opposes the flux change causing it."
  },
  {
    tag: "2.2",
    question: "A coil of 400 turns carries a current of 2.5 A on a core of mean length 0.50 m. Calculate the magnetomotive force (MMF) and magnetic field strength H.",
    options: ["MMF = 1000 A-t, H = 2000 A/m", "MMF = 160 A-t, H = 320 A/m", "MMF = 1000 A-t, H = 500 A/m", "MMF = 200 A-t, H = 400 A/m"],
    correct: 0,
    explanation: "MMF = N × I = 400 × 2.5 = 1000 A-t (or A). Field strength H = MMF / l = 1000 / 0.50 = 2000 A/m."
  },
  {
    tag: "2.2",
    question: "What is the SI unit of magnetic flux density B?",
    options: ["Weber (Wb)", "Tesla (T)", "Henry (H)", "Farad (F)"],
    correct: 1,
    explanation: "Magnetic flux Φ is in Webers (Wb), and flux density B = Φ / A is in Tesla (T), where 1 T = 1 Wb/m²."
  },
  {
    tag: "2.3",
    question: "Two parallel conductors carry electric current in the SAME direction. What magnetic force acts between them?",
    options: ["They repel each other", "They attract each other", "No force acts between them", "They rotate continuously"],
    correct: 1,
    explanation: "Flux lines between two conductors carrying current in the same direction cancel out, creating a weaker field between them so the conductors attract."
  },
  {
    tag: "2.4",
    question: "Calculate the energy stored in a 0.4 H inductor carrying a steady current of 5 A.",
    options: ["1.0 J", "2.0 J", "5.0 J", "10.0 J"],
    correct: 2,
    explanation: "W_L = ½ L I² = 0.5 × 0.4 × 5² = 0.5 × 0.4 × 25 = 5.0 J."
  },
  {
    tag: "2.4",
    question: "Two capacitors of 6 &mu;F and 3 &mu;F are connected in SERIES. What is their equivalent capacitance C_T?",
    options: ["9 &mu;F", "4.5 &mu;F", "2 &mu;F", "1.5 &mu;F"],
    correct: 2,
    explanation: "Capacitors in series combine reciprocally: C_T = (C1 × C2) / (C1 + C2) = (6 × 3) / (6 + 3) = 18 / 9 = 2 &mu;F."
  },
  {
    tag: "2.4",
    question: "An ideal step-down transformer has N1 = 1000 turns and N2 = 100 turns. If V1 = 230 V AC, what is the secondary voltage V2?",
    options: ["2300 V", "23 V", "115 V", "2.3 V"],
    correct: 1,
    explanation: "Using V2 / V1 = N2 / N1: V2 = 230 × (100 / 1000) = 23 V AC."
  },
  {
    tag: "2.4",
    question: "Why is a transformer core constructed from thin insulated laminations of silicon steel rather than a solid iron block?",
    options: [
      "To increase eddy current losses",
      "To reduce eddy current losses and improve efficiency",
      "To allow DC voltage transformation",
      "To eliminate the need for secondary windings"
    ],
    correct: 1,
    explanation: "Thin insulated laminations break up circulating eddy current paths inside the core, significantly reducing I²R core heating."
  }
];

const html = `${getHead('Topic 2.0: Electromagnetisms and Electrostatic')}
<body>
  ${getHeader('topic2')}

  <div class="page-wrapper">
    <aside class="sidebar">
      <div class="sidebar-title"><span>Topic 2 Contents</span></div>
      <div class="sidebar-progress">
        <div class="progress-header"><span>Topic 2 Progress</span><span id="progress-text-2">0%</span></div>
        <div class="progress-bar-bg"><div id="progress-bar-2" class="progress-bar-fill"></div></div>
      </div>
      <ul class="toc-list">
        <li class="toc-item"><div class="toc-link-wrapper"><input type="checkbox" id="toc-chk-sec-2-1" class="section-chk" data-topic="2" data-section="sec-2-1"><a href="#sec-2-1" class="toc-link">2.1 Magnets &amp; Electrostatic Charges</a></div></li>
        <li class="toc-item" style="padding-left:1.35rem; font-size:0.84rem;"><div class="toc-link-wrapper"><a href="#sec-2-1-fleming" class="toc-link">&rdsh; 2.1.4 Fleming's Left vs. Right-Hand Rule</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><input type="checkbox" id="toc-chk-sec-2-2" class="section-chk" data-topic="2" data-section="sec-2-2"><a href="#sec-2-2" class="toc-link">2.2 Magnetic Quantities, Faraday's &amp; Lenz's Law</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><input type="checkbox" id="toc-chk-sec-2-3" class="section-chk" data-topic="2" data-section="sec-2-3"><a href="#sec-2-3" class="toc-link">2.3 Magnetic Flux from Current</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><input type="checkbox" id="toc-chk-sec-2-sim" class="section-chk" data-topic="2" data-section="sec-2-sim"><a href="#sec-2-sim" class="toc-link">⚡ Transformer Theory &amp; Interactive Simulator</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><input type="checkbox" id="toc-chk-sec-2-4" class="section-chk" data-topic="2" data-section="sec-2-4"><a href="#sec-2-4" class="toc-link">2.4 Inductance, Capacitors &amp; R–L–C</a></div></li>
        <li class="toc-item" style="padding-left:1.35rem; font-size:0.84rem;"><div class="toc-link-wrapper"><a href="#sec-2-4-inductance-intro" class="toc-link">&rdsh; 2.4A Inductor Component &amp; X<sub>L</sub> Lab</a></div></li>
        <li class="toc-item" style="padding-left:1.35rem; font-size:0.84rem;"><div class="toc-link-wrapper"><a href="#sec-2-4-capacitor-intro" class="toc-link">&rdsh; 2.4B Capacitor Component &amp; X<sub>C</sub> Lab</a></div></li>
        <li class="toc-item" style="padding-left:1.35rem; font-size:0.84rem;"><div class="toc-link-wrapper"><a href="#sec-2-4-rlc-intro" class="toc-link">&rdsh; 2.4C Combined R–L–C &amp; Resonance Lab</a></div></li>
        <li class="toc-item" style="padding-left:1.35rem; font-size:0.84rem;"><div class="toc-link-wrapper"><a href="#sec-2-4-measure" class="toc-link">&rdsh; 2.4D Measuring V, Voltage Drop &amp; I (DMM Guide)</a></div></li>
        <li class="toc-item" style="padding-left:1.35rem; font-size:0.84rem;"><div class="toc-link-wrapper"><a href="#sec-2-4-qi-app" class="toc-link">&rdsh; 📱 Real-World App: Qi Wireless Charging</a></div></li>
        <li class="toc-item" style="padding-left:1.35rem; font-size:0.84rem;"><div class="toc-link-wrapper"><a href="#sec-2-4-deskfan-app" class="toc-link">&rdsh; 🌀 Real-World App: Desk Fan Speed Control</a></div></li>
        <li class="toc-item" style="padding-left:1.35rem; font-size:0.84rem;"><div class="toc-link-wrapper"><a href="#sec-2-4-inductor" class="toc-link">&rdsh; 2.4.7A Inductor (L) Circuits (4 Types)</a></div></li>
        <li class="toc-item" style="padding-left:1.35rem; font-size:0.84rem;"><div class="toc-link-wrapper"><a href="#sec-2-4-capacitor" class="toc-link">&rdsh; 2.4.7B Capacitor (C) Circuits (4 Types)</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><a href="#sec-ac-rlc-wave" class="toc-link">📈 AC Waveforms: R, L, C &amp; Leading/Lagging</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><a href="#sec-lc-interactive" class="toc-link">🎯 2.4E Interactive Lab: Back-EMF, RC &amp; Resonance</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><a href="#sec-dc-vs-ac" class="toc-link">2.5 DC vs AC Behaviour (R–C, R–L, R–L–C)</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><a href="#sec-rc-circuits" class="toc-link">2.7–2.9 R–C, R–L &amp; R–L–C (4 Topologies)</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><a href="#sec-live-calc" class="toc-link">2.10 🔒 Fixed-Value Reference Studio (24)</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><a href="#sec-2-11-ac-solver" class="toc-link">2.11 🧩 Complex AC Solver (R–L, R–C, R–L–C)</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><a href="#sec-tut-2-1" class="toc-link">📋 Tutorial 2.1 (Timed Assessment)</a></div></li>
        <li class="toc-item"><div class="toc-link-wrapper"><input type="checkbox" id="toc-chk-sec-2-quiz" class="section-chk" data-topic="2" data-section="sec-2-quiz"><a href="#sec-2-quiz" class="toc-link">📝 Reinforcement Quiz (10 Qs)</a></div></li>
      </ul>
    </aside>

    <main class="content-area">
      <div class="topic-header">
        <span class="topic-badge">Topic 2.0 • W4–W6 • 5.5h Lecture, 3h Tutorial • Quiz 1 &amp; Test 1</span>
        <h1 class="topic-title">Electromagnetisms and Electrostatic</h1>
        <p class="topic-meta">Aligned to <strong>CLO1 (C3, PLO1)</strong>: Apply electromagnetisms and electrostatics principles to inductors, capacitors, and transformers.</p>
      </div>
      ${formatSlideDeckBar('topic2', 'DJJ20263_Topic_2_Electromagnetisms_Electrostatic.pdf', 'Topic 2.0 – Electromagnetisms & Electrostatic')}

      <!-- SECTION 2.1 -->
      <section id="sec-2-1" class="topic-section open">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">2.1 Explain Electromagnetisms and Electrostatic <span class="auth-badge badge-official">Official Syllabus</span></h2>
          </div>
          <label class="section-done-control"><input type="checkbox" class="section-chk" data-topic="2" data-section="sec-2-1"><span>Mark as done</span></label>
        </div>
        <div class="section-body">
          <ul>
            <li><strong>2.1.1 Permanent vs Temporary Magnet:</strong> Permanent magnets (hardened steel, Alnico, Neodymium NdFeB) retain magnetism continuously without power. Temporary magnets (electromagnets with soft iron cores) become strongly magnetised only while current flows through their coil—essential for relays, lifting cranes, and contactors.</li>
            <li><strong>2.1.2 Characteristics of Magnetic Materials:</strong>
              <ul>
                <li><em>Ferromagnetic</em> (iron, nickel, cobalt, silicon steel): very high permeability (&mu;<sub>r</sub> &gg; 1), strongly attracted.</li>
                <li><em>Paramagnetic</em> (aluminium, platinum): slightly attracted (&mu;<sub>r</sub> slightly &gt; 1).</li>
                <li><em>Diamagnetic</em> (copper, bismuth, water): weakly repelled (&mu;<sub>r</sub> slightly &lt; 1).</li>
              </ul>
            </li>
            <li><strong>2.1.3 Electrostatic Charges:</strong> Stationary electric charges produce an electric field (triboelectric charging when two insulating surfaces rub or separate). <strong>Like charges repel</strong> (+/+ or &minus;/&minus;); <strong>unlike charges attract</strong> (+/&minus;). Electrostatic discharge can attract dust/damage electronics or ignite flammable vapours; <em>neutralization</em> occurs when excess charge is safely discharged to ground. Force follows Coulomb's Law: <em>F = k q<sub>1</sub>q<sub>2</sub> / r<sup>2</sup></em>.</li>
          </ul>

          <h3 id="sec-2-1-fleming" style="color:#0B2A4A; margin:1.35rem 0 0.5rem;">2.1.4 Essential Prerequisite: Fleming's Left-Hand Rule vs. Right-Hand Rule <span class="auth-badge badge-supp">Interactive Animation</span></h3>
          <p style="font-size:0.93rem; color:#334155; margin-bottom:0.75rem;">
            Before moving on to Faraday's Law, motors, and generators, master how <strong>Magnetic Field (<em>B</em>)</strong>, <strong>Current (<em>I</em>)</strong>, and <strong>Force / Motion (<em>F</em> or <em>v</em>)</strong> always act at <strong>90&deg; (mutually perpendicular)</strong> to each other. Hold your thumb, first finger, and second finger at right angles:
          </p>
          <div class="eet-table-wrap">
            <table class="eet-table">
              <thead><tr><th>Feature</th><th>✋ Fleming's Left-Hand Rule (MOTOR)</th><th>🤚 Fleming's Right-Hand Rule (GENERATOR)</th></tr></thead>
              <tbody>
                <tr><td><strong>Device / Energy Conversion</strong></td><td><strong>Electric Motor</strong> (Electrical &rarr; Mechanical Motion)</td><td><strong>Electric Generator / Dynamo</strong> (Mechanical Motion &rarr; Electrical)</td></tr>
                <tr><td><strong>Thumb (90&deg;)</strong></td><td><strong>OUTPUT: Force / Thrust (<em>F</em>)</strong></td><td><strong>INPUT: Conductor Motion (<em>v</em>)</strong></td></tr>
                <tr><td><strong>First Finger (Forefinger)</strong></td><td><strong>INPUT: Magnetic Field (<em>B</em>, N &rarr; S)</strong></td><td><strong>INPUT: Magnetic Field (<em>B</em>, N &rarr; S)</strong></td></tr>
                <tr><td><strong>Second Finger (Middle)</strong></td><td><strong>INPUT: Electric Current (<em>I</em>)</strong></td><td><strong>OUTPUT: Induced Current / EMF (<em>I</em>)</strong></td></tr>
                <tr><td><strong>Governing Formula</strong></td><td><strong><em>F = B I L sin &theta;</em></strong> (N)</td><td><strong><em>e = B L v sin &theta;</em></strong> (V)</td></tr>
                <tr><td><strong>Quick Memory Trick</strong></td><td><strong>L</strong>eft Hand = e<strong>L</strong>ectric <strong>M</strong>otor (<strong>FBI</strong>)</td><td><strong>R</strong>ight Hand = gene<strong>R</strong>ato<strong>R</strong></td></tr>
              </tbody>
            </table>
          </div>

          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(300px, 1fr)); gap:1rem; align-items:start; margin:0.9rem 0 1rem;">
            <!-- INTERACTIVE FLEMING LEFT vs RIGHT HAND RULE CANVAS ANIMATION -->
            <div class="sim-card" style="margin:0;">
              <div class="sim-header"><span>✋🤚 Interactive Animation: Fleming's Left-Hand vs. Right-Hand Rule</span><span>Live 3D Vector Lab</span></div>
              <div class="sim-body">
                <div style="display:flex; gap:0.45rem; flex-wrap:wrap; margin-bottom:0.75rem;">
                  <button type="button" class="sim-btn" id="fl-mode-left" style="background:#0B2A4A; color:#FFE6A8; font-weight:800;">✋ Left-Hand (Motor)</button>
                  <button type="button" class="sim-btn" id="fl-mode-right" style="background:#E2E8F0; color:#0B2A4A; font-weight:700;">🤚 Right-Hand (Generator)</button>
                  <button type="button" class="sim-btn" id="fl-flip-b" style="background:#1F5FA8; color:#FFF;">🔄 Flip Field: N &rarr; S</button>
                  <button type="button" class="sim-btn" id="fl-flip-in" style="background:#DC2626; color:#FFF;">⚡ Reverse Current: OUT (&odot;)</button>
                  <button type="button" class="sim-btn" id="fl-pause" style="background:#475569; color:#FFF;">⏸ Pause</button>
                </div>
                <div style="border-radius:8px; overflow:hidden; border:1px solid #334155; background:#0F172A;">
                  <canvas id="lab-fleming-canvas" width="700" height="310" style="width:100%; height:auto; display:block;"></canvas>
                </div>
                <div id="lab-fleming-info" class="sim-output" style="margin-top:0.65rem;"></div>
              </div>
            </div>

            <!-- EMBEDDED YOUTUBE SHORT CARD -->
            <div style="border:1px solid #CBD5E1; border-radius:12px; background:#0F172A; color:#F8FAFC; overflow:hidden; box-shadow:0 6px 18px rgba(11,42,74,0.12);">
              <div style="padding:0.6rem 0.85rem; background:#0B2A4A; border-bottom:2px solid #E0A526; display:flex; justify-content:space-between; align-items:center; gap:0.4rem; flex-wrap:wrap;">
                <span style="font-size:0.84rem; font-weight:800; color:#FFE6A8;">🎬 YouTube Short Reference</span>
                <a id="fl-yt-ext" href="https://www.youtube.com/shorts/YcabkDjp1n4" target="_blank" rel="noopener noreferrer" style="font-size:0.74rem; color:#93C5FD; font-weight:700; text-decoration:none;">↗ Open Short</a>
              </div>
              <div style="padding:0.7rem; display:flex; flex-direction:column; align-items:center; gap:0.55rem;">
                <div style="width:100%; max-width:255px; aspect-ratio:9/16; border-radius:10px; overflow:hidden; background:#000; box-shadow:0 4px 14px rgba(0,0,0,0.35);">
                  <iframe id="fl-yt-iframe" src="https://www.youtube-nocookie.com/embed/YcabkDjp1n4?rel=0" title="Fleming's Left Hand Rule vs Right Hand Rule | Motor vs Generator Explained Clearly" loading="lazy" style="width:100%; height:100%; border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
                </div>
                <div style="display:flex; gap:0.4rem; flex-wrap:wrap; justify-content:center;">
                  <button type="button" class="sim-btn fl-short-btn" data-vid="YcabkDjp1n4" style="background:#E0A526; color:#0B2A4A; font-size:0.74rem; padding:4px 9px; font-weight:800;">Short 1: ConceptCrux</button>
                  <button type="button" class="sim-btn fl-short-btn" data-vid="KmGTS1XLm08" style="background:#334155; color:#F8FAFC; font-size:0.74rem; padding:4px 9px; font-weight:700;">Short 2: SkillLab</button>
                </div>
                <div style="width:100%; border-top:1px solid #334155; padding-top:0.5rem; margin-top:0.15rem; display:flex; flex-direction:column; gap:0.35rem; font-size:0.75rem;">
                  <div style="color:#94A3B8; font-weight:700; text-transform:uppercase; letter-spacing:0.03em; font-size:0.68rem;">Optional Full-Length Deep Dives:</div>
                  <a href="https://youtu.be/GMjx4raYA5E" target="_blank" rel="noopener noreferrer" style="color:#93C5FD; text-decoration:none; font-weight:700;">📺 Fleming's Right-Hand Rule Explained (Quizlet) &nearr;</a>
                  <a href="https://youtu.be/CWulQ1ZSE3c" target="_blank" rel="noopener noreferrer" style="color:#FDE68A; text-decoration:none; font-weight:700;">⚙️ How Does a DC Electric Motor Work? (Jared Owen 3D) &nearr;</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- SECTION 2.2 -->
      <section id="sec-2-2" class="topic-section">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">2.2 Basic Magnetic Quantities, Faraday's &amp; Lenz's Law <span class="auth-badge badge-official">Official Syllabus</span></h2>
          </div>
          <label class="section-done-control"><input type="checkbox" class="section-chk" data-topic="2" data-section="sec-2-2"><span>Mark as done</span></label>
        </div>
        <div class="section-body">
          <ul>
            <li><strong>2.2.1 North–South Polarity:</strong> Magnetic flux lines form closed loops—leaving the <strong>North (N)</strong> pole and entering the <strong>South (S)</strong> pole outside the magnet, and returning S &rarr; N inside.</li>
            <li><strong>2.2.2 Faraday's Law &amp; Lenz's Law:</strong> Faraday's Law states that the magnitude of induced EMF is proportional to the rate of change of magnetic flux linkage (<em>e = &minus;N d&Phi;/dt</em>). Lenz's Law supplies the negative sign: the induced current always opposes the flux change causing it.</li>
            <li><strong>2.2.3 Factors Affecting Electromagnetic Strength:</strong>
              <ol style="margin:0.35rem 0 0.2rem 1.25rem; line-height:1.6;">
                <li>Magnitude of electric current (<em>I</em>)</li>
                <li>Number of coil turns (<em>N</em>)</li>
                <li>Core material permeability (<em>&mu;</em>)</li>
                <li>Core length (<em>l</em>) and air gap</li>
              </ol>
            </li>
          </ul>

          <!-- INTERACTIVE LAB 5B: FARADAY'S & LENZ'S LAW VISUAL INDUCTION SIMULATOR -->
          <div class="sim-card">
            <div class="sim-header"><span>🧲 Interactive Faraday's &amp; Lenz's Law Lab (Magnetic Field &amp; Induced Current)</span><span>Topic 2.2 Visual Simulator</span></div>
            <div class="sim-body">
              <p style="font-size:0.9rem; color:#4A5B70; margin-bottom:0.85rem;">Drag the bar magnet (or click <strong>Push IN</strong> / <strong>Pull OUT</strong>) to see the magnetic field lines, Lenz's opposing pole, induced current direction, and live Galvanometer needle deflection:</p>
              <div style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.85rem;">
                <button type="button" class="sim-btn far-preset" data-act="in" style="background:#16A34A; color:#FFF;">▶️ Push Magnet IN</button>
                <button type="button" class="sim-btn far-preset" data-act="out" style="background:#1F5FA8; color:#FFF;">◀️ Pull Magnet OUT</button>
                <button type="button" class="sim-btn" id="far-flip" style="background:#E0A526; color:#0B2A4A;">🔄 Magnet: S — N (North faces coil)</button>
              </div>
              <div class="sim-controls">
                <div class="sim-field"><label for="far-pos">Drag Magnet Position (Left &harr; Inside Coil)</label><input type="range" id="far-pos" min="0" max="100" value="20" step="1"></div>
                <div class="sim-field"><label for="far-turns">Coil Turns N</label><input type="number" id="far-turns" value="300" min="100" max="600" step="100"></div>
              </div>
              <div style="border-radius:8px; overflow:hidden; border:1px solid #334155; background:#0F172A;">
                <canvas id="lab-faraday-canvas" width="760" height="250" style="width:100%; height:auto; display:block;"></canvas>
              </div>
              <div id="lab-faraday-info" class="sim-output"></div>
            </div>
          </div>

          <h3 style="color:#0B2A4A; margin:1rem 0 0.5rem;">2.2.4 Magnetic Quantities, Symbols &amp; SI Units</h3>
          <div class="eet-table-wrap">
            <table class="eet-table">
              <thead><tr><th>Quantity</th><th>Symbol</th><th>Formula</th><th>SI Unit</th></tr></thead>
              <tbody>
                <tr><td>Magnetomotive Force (MMF)</td><td><em>F<sub>m</sub></em></td><td><em>F<sub>m</sub> = N &times; I</em></td><td>Ampere-turn (A-t) or A</td></tr>
                <tr><td>Magnetic Field Strength</td><td><em>H</em></td><td><em>H = N I / l</em></td><td>A/m</td></tr>
                <tr><td>Magnetic Flux</td><td><em>&Phi;</em></td><td><em>&Phi; = B &times; A = F<sub>m</sub> / S</em></td><td>Weber (Wb)</td></tr>
                <tr><td>Magnetic Flux Density</td><td><em>B</em></td><td><em>B = &Phi; / A = &mu; H</em></td><td>Tesla (T = Wb/m<sup>2</sup>)</td></tr>
                <tr><td>Permeability</td><td><em>&mu;</em></td><td><em>&mu; = &mu;<sub>0</sub> &mu;<sub>r</sub></em> (&mu;<sub>0</sub> = 4&pi; &times; 10<sup>&minus;7</sup> H/m)</td><td>H/m</td></tr>
                <tr><td>Reluctance</td><td><em>S</em> (or &real;)</td><td><em>S = l / (&mu; A) = F<sub>m</sub> / &Phi;</em></td><td>A/Wb (or H<sup>&minus;1</sup>)</td></tr>
              </tbody>
            </table>
          </div>

          <!-- DETAILED EXPLANATION OF ALL 6 MAGNETIC QUANTITIES (ALIGNED TO NOTA DJJ20263.pdf pp. 27-30) -->
          <div class="diagram-frame" style="margin:0.85rem 0 1rem;">
            <svg viewBox="0 0 760 220" style="width:100%; height:auto; display:block; font-family:system-ui,-apple-system,sans-serif;" role="img" aria-label="Visual diagram of Magnetic Flux Density through Area A and Wound Iron Ring Magnetic Circuit">
              <!-- Left Panel: Flux & Flux Density (B = Phi / A) -->
              <rect x="8" y="8" width="358" height="204" rx="10" fill="#F8FAFC" stroke="#CBD5E1"/>
              <text x="187" y="29" text-anchor="middle" font-size="12" font-weight="800" fill="#0B2A4A">Magnetic Flux (&Phi;) &amp; Flux Density (B = &Phi; / A)</text>
              <!-- Cross-sectional Area A plane (parallelogram) -->
              <polygon points="155,56 225,74 225,168 155,150" fill="#DBEAFE" fill-opacity="0.72" stroke="#1D4ED8" stroke-width="2"/>
              <text x="190" y="52" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1E3A8A">Area A (m²)</text>
              <!-- Parallel Flux Lines cutting Area A -->
              <g stroke="#0284C7" stroke-width="2">
                <line x1="58" y1="84" x2="310" y2="84"/>
                <line x1="58" y1="106" x2="310" y2="106"/>
                <line x1="58" y1="128" x2="310" y2="128"/>
                <line x1="58" y1="150" x2="310" y2="150"/>
              </g>
              <g fill="#0284C7">
                <polygon points="314,84 304,80 304,88"/>
                <polygon points="314,106 304,102 304,110"/>
                <polygon points="314,128 304,124 304,132"/>
                <polygon points="314,150 304,146 304,154"/>
              </g>
              <text x="86" y="75" font-size="10" font-weight="700" fill="#0369A1">Flux lines (&Phi;)</text>
              <text x="187" y="192" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0B2A4A">More flux lines (&Phi;) in smaller area (A) &rarr; Higher B (Tesla)</text>

              <!-- Right Panel: Wound Iron Ring Magnetic Circuit (MMF, H, l, mu, S) -->
              <rect x="378" y="8" width="374" height="204" rx="10" fill="#EFF6FB" stroke="#93C5FD"/>
              <text x="565" y="29" text-anchor="middle" font-size="12" font-weight="800" fill="#0B2A4A">Toroidal Magnetic Circuit (MMF, H, &mu; &amp; Reluctance S)</text>
              <!-- Iron Ring Core -->
              <circle cx="578" cy="116" r="56" fill="none" stroke="#64748B" stroke-width="20"/>
              <!-- Mean magnetic path dashed circle -->
              <circle cx="578" cy="116" r="56" fill="none" stroke="#FEF08A" stroke-width="1.6" stroke-dasharray="5 4"/>
              <!-- Copper Coil Windings on left arc -->
              <g stroke="#D97706" stroke-width="3.2" fill="none">
                <path d="M510 92 Q522 86 534 92"/>
                <path d="M508 104 Q520 98 532 104"/>
                <path d="M508 116 Q520 110 532 116"/>
                <path d="M508 128 Q520 122 532 128"/>
                <path d="M510 140 Q522 134 534 140"/>
              </g>
              <!-- Leads to DC Supply -->
              <line x1="512" y1="92" x2="432" y2="92" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="512" y1="140" x2="432" y2="140" stroke="#0B2A4A" stroke-width="2"/>
              <circle cx="432" cy="116" r="15" fill="#FFFFFF" stroke="#1F5FA8" stroke-width="2"/>
              <text x="432" y="120" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0B2A4A">V</text>
              <text x="468" y="85" text-anchor="middle" font-size="10" font-weight="800" fill="#DC2626">I &rarr;</text>
              <text x="480" y="156" text-anchor="middle" font-size="9.5" font-weight="700" fill="#92400E">N turns</text>
              <!-- Diameter d arrow across ring -->
              <line x1="528" y1="116" x2="628" y2="116" stroke="#0B2A4A" stroke-width="1.3" stroke-dasharray="3 2"/>
              <text x="578" y="111" text-anchor="middle" font-size="10" font-weight="800" fill="#0B2A4A">mean d</text>
              <text x="578" y="128" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1E3A8A">l = &pi;d</text>
              <!-- Labels on right -->
              <text x="692" y="88" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0B2A4A">F_m = NI</text>
              <text x="692" y="106" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1F5FA8">H = NI / l</text>
              <text x="692" y="124" text-anchor="middle" font-size="9.5" font-weight="700" fill="#065F46">&mu; = &mu;₀&mu;ᵣ</text>
              <text x="692" y="142" text-anchor="middle" font-size="9.5" font-weight="700" fill="#991B1B">S = l / (&mu;A)</text>
              <text x="565" y="195" text-anchor="middle" font-size="10" font-weight="700" fill="#1E3A8A">Ohm's Law for Magnetism: &Phi; = F_m / S (like I = V / R)</text>
            </svg>
            <div class="diagram-caption">Figure 2.1B: Visual relationship between Magnetic Flux (&Phi;), Flux Density (B = &Phi;/A), Magnetomotive Force (F<sub>m</sub> = NI), Field Strength (H = NI/l), Permeability (&mu;), and Reluctance (S).</div>
          </div>

          <!-- 6 Concept Breakdown Cards (Matching NOTA DJJ20263.pdf pp. 27-30) -->
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(290px, 1fr)); gap:0.8rem; margin-bottom:1rem;">
            <div style="background:#FFFFFF; border:1px solid #CBD5E1; border-left:4px solid #0284C7; border-radius:9px; padding:0.75rem 0.9rem; font-size:0.86rem; line-height:1.55;">
              <strong style="color:#0B2A4A; font-size:0.92rem; display:block; margin-bottom:3px;">1. Magnetic Flux (&Phi;) — Unit: Weber (Wb)</strong>
              The total number of magnetic field lines passing through a region or magnetic core (visualised using iron filings or a small compass).<br>
              <strong>Formula:</strong> <code>&Phi; = B &times; A</code> &nbsp;(where <em>B</em> = flux density in T, <em>A</em> = cross-sectional area in m<sup>2</sup>).
            </div>

            <div style="background:#FFFFFF; border:1px solid #CBD5E1; border-left:4px solid #1F5FA8; border-radius:9px; padding:0.75rem 0.9rem; font-size:0.86rem; line-height:1.55;">
              <strong style="color:#0B2A4A; font-size:0.92rem; display:block; margin-bottom:3px;">2. Magnetic Flux Density (B) — Unit: Tesla (T) or Wb/m<sup>2</sup></strong>
              The concentration of magnetic flux passing perpendicularly through a unit cross-sectional area <em>A</em> of a core or pole face.<br>
              <strong>Formula:</strong> <code>B = &Phi; / A</code> &nbsp;(1 T = 1 Wb/m<sup>2</sup>; always convert mm<sup>2</sup> &rarr; &times;10<sup>&minus;6</sup> m<sup>2</sup> and cm<sup>2</sup> &rarr; &times;10<sup>&minus;4</sup> m<sup>2</sup>).
            </div>

            <div style="background:#FFFFFF; border:1px solid #CBD5E1; border-left:4px solid #D97706; border-radius:9px; padding:0.75rem 0.9rem; font-size:0.86rem; line-height:1.55;">
              <strong style="color:#0B2A4A; font-size:0.92rem; display:block; margin-bottom:3px;">3. Magnetomotive Force (MMF, F<sub>m</sub>) — Unit: Ampere-turn (At)</strong>
              The magnetic driving "pressure" that establishes magnetic flux inside a magnetic circuit — analogous to Voltage (EMF) in an electric circuit.<br>
              <strong>Formula:</strong> <code>F<sub>m</sub> = N &times; I</code> &nbsp;(<em>N</em> = number of coil turns, <em>I</em> = current in Amperes).
            </div>

            <div style="background:#FFFFFF; border:1px solid #CBD5E1; border-left:4px solid #7C3AED; border-radius:9px; padding:0.75rem 0.9rem; font-size:0.86rem; line-height:1.55;">
              <strong style="color:#0B2A4A; font-size:0.92rem; display:block; margin-bottom:3px;">4. Magnetic Field Strength (H) — Unit: At/m (or A/m)</strong>
              The magnetomotive force (MMF) applied per unit length <em>l</em> of the magnetic path (for a circular ring of mean diameter <em>d</em>, <em>l = &pi;d</em>).<br>
              <strong>Formula:</strong> <code>H = F<sub>m</sub> / l = (N &times; I) / l</code>.
            </div>

            <div style="background:#FFFFFF; border:1px solid #CBD5E1; border-left:4px solid #16A34A; border-radius:9px; padding:0.75rem 0.9rem; font-size:0.86rem; line-height:1.55;">
              <strong style="color:#0B2A4A; font-size:0.92rem; display:block; margin-bottom:3px;">5. Permeability (&mu;) — Unit: Henry/metre (H/m)</strong>
              Measures how easily a material allows magnetic flux to be established inside it.<br>
              <strong>Formula:</strong> <code>&mu; = &mu;<sub>0</sub>&mu;<sub>r</sub> = B / H</code>, where <strong>&mu;<sub>0</sub> = 4&pi; &times; 10<sup>&minus;7</sup> H/m</strong> (free space).<br>
              <em>Typical &mu;<sub>r</sub>:</em> Vacuum/Air = <strong>1</strong> &bull; Cast iron = <strong>100–250</strong> &bull; Mild steel = <strong>200–800</strong> &bull; Cast steel = <strong>300–900</strong>.
            </div>

            <div style="background:#FFFFFF; border:1px solid #CBD5E1; border-left:4px solid #DC2626; border-radius:9px; padding:0.75rem 0.9rem; font-size:0.86rem; line-height:1.55;">
              <strong style="color:#0B2A4A; font-size:0.92rem; display:block; margin-bottom:3px;">6. Reluctance (S) — Unit: At/Wb (or H<sup>&minus;1</sup>)</strong>
              The magnetic opposition ("magnetic resistance") of a circuit to the presence of magnetic flux — analogous to electrical resistance <em>R</em>.<br>
              <strong>Formula:</strong> <code>S = F<sub>m</sub> / &Phi; = l / (&mu;A) = l / (&mu;<sub>0</sub>&mu;<sub>r</sub>A)</code>. High &mu;<sub>r</sub> iron cores keep <em>S</em> low!
            </div>
          </div>

          <!-- STEP-BY-STEP WORKED EXAMPLES FROM NOTA DJJ20263.pdf (pp. 28-30) -->
          ${formatWorkedExample({
            id: "we-2-flux-density",
            title: "Example 2.2A — Magnetic Flux Density (B) on a Pole Face",
            level: "Basic",
            problem: "A magnetic pole face has a rectangular cross-section with dimensions <strong>200 mm &times; 100 mm</strong>. If the total magnetic flux emerging from the pole is <strong>150 &mu;Wb</strong>, calculate the magnetic flux density <em>B</em>.",
            given: "<em>&Phi;</em> = 150 &mu;Wb = 150 &times; 10<sup>&minus;6</sup> Wb<br>Width = 200 mm = 0.20 m, Height = 100 mm = 0.10 m",
            required: "Magnetic flux density <em>B</em> (in T or mT)",
            formula: "<em>A = length &times; width</em> &nbsp;|&nbsp; <em>B = &Phi; / A</em>",
            steps: [
              calcStep('Step 1 — Convert SI Prefixes to Base Units', 'Convert millimetres to metres (milli m = &times;10<sup>&minus;3</sup>) and microWebers to Webers (micro &mu; = &times;10<sup>&minus;6</sup>).', [
                'L = 200 mm = 200 &times; 10<sup>&minus;3</sup> m = 0.20 m',
                'W = 100 mm = 100 &times; 10<sup>&minus;3</sup> m = 0.10 m',
                '&Phi; = 150 &mu;Wb = 150 &times; 10<sup>&minus;6</sup> Wb'
              ]),
              calcStep('Step 2 — Calculate Cross-Sectional Area (A)', 'Multiply length and width in metres so the area is in m<sup>2</sup>.', [
                'A = L &times; W',
                'A = 0.20 m &times; 0.10 m',
                'A = 0.02 m<sup>2</sup>',
                'A = 2.0 &times; 10<sup>&minus;2</sup> m<sup>2</sup>'
              ]),
              calcStep('Step 3 — Calculate Magnetic Flux Density (B)', 'Divide total magnetic flux (&Phi;) by cross-sectional area (A) and apply index subtraction for 10<sup>n</sup>.', [
                'B = &Phi; / A',
                'B = (150 &times; 10<sup>&minus;6</sup> Wb) / (2.0 &times; 10<sup>&minus;2</sup> m<sup>2</sup>)',
                'B = (150 / 2.0) &times; 10<sup>&minus;6 &minus; (&minus;2)</sup> T',
                'B = 75 &times; 10<sup>&minus;4</sup> T',
                'B = 0.0075 T',
                'B = 7.5 mT (or 7.5 mWb/m<sup>2</sup>)'
              ])
            ].join(''),
            answer: "B = 7.5 mT (7.5 mWb/m²)",
            interpretation: "Always convert mm to metres first (200 mm = 0.20 m) before multiplying to find area in m<sup>2</sup>, so you avoid 10<sup>6</sup> factor errors."
          })}

          ${formatWorkedExample({
            id: "we-2-field-strength",
            title: "Example 2.2B — Magnetomotive Force (MMF) & Field Strength (H)",
            level: "Basic",
            problem: "A current of <strong>500 mA</strong> passes through a <strong>600-turn</strong> coil wound around a steel ring of mean diameter <strong>10 cm</strong>. Calculate (a) the magnetomotive force <em>F<sub>m</sub></em> and (b) the magnetic field strength <em>H</em>.",
            given: "<em>I</em> = 500 mA = 0.50 A, <em>N</em> = 600 turns, <em>d</em> = 10 cm = 0.10 m",
            required: "(a) <em>F<sub>m</sub></em> (At), (b) <em>H</em> (At/m)",
            formula: "<em>F<sub>m</sub> = N &times; I</em> &nbsp;|&nbsp; <em>l = &pi; d</em> &nbsp;|&nbsp; <em>H = F<sub>m</sub> / l = (N I) / (&pi; d)</em>",
            steps: [
              calcStep('Step 1 — Convert SI Prefixes to Base Units', 'Convert mA to A (milli m = &times;10<sup>&minus;3</sup>) and cm to m (centi c = &times;10<sup>&minus;2</sup>).', [
                'I = 500 mA = 500 &times; 10<sup>&minus;3</sup> A = 0.50 A',
                'd = 10 cm = 10 &times; 10<sup>&minus;2</sup> m = 0.10 m'
              ]),
              calcStep('Step 2 (a) — Calculate Magnetomotive Force (F<sub>m</sub>)', 'Multiply the number of coil turns (N) by current (I).', [
                'F<sub>m</sub> = N &times; I',
                'F<sub>m</sub> = 600 turns &times; 0.50 A',
                'F<sub>m</sub> = 300 At'
              ]),
              calcStep('Step 3 (b-i) — Calculate Mean Magnetic Path Length (l)', 'For a circular steel ring, the magnetic path is the circumference (&pi;d).', [
                'l = &pi; &times; d',
                'l = 3.1416 &times; 0.10 m',
                'l = 0.31416 m'
              ]),
              calcStep('Step 4 (b-ii) — Calculate Magnetic Field Strength (H)', 'Divide magnetomotive force (F<sub>m</sub>) by mean magnetic path length (l).', [
                'H = F<sub>m</sub> / l',
                'H = 300 At / 0.31416 m',
                'H = 954.93 At/m'
              ])
            ].join(''),
            answer: "F_m = 300 At | H = 954.93 At/m",
            interpretation: "For a circular/toroidal core, the magnetic path length is the circumference l = &pi;d, NOT the diameter d."
          })}

          ${formatWorkedExample({
            id: "we-2-permeability",
            title: "Example 2.2C — Relative Permeability (&mu;_r) of Cast Steel",
            level: "Basic",
            problem: "A flux density of <strong>1.2 T</strong> is produced in a piece of cast steel by a magnetizing field strength of <strong>1250 At/m</strong>. Calculate the relative permeability <em>&mu;<sub>r</sub></em> of the steel under these conditions.",
            given: "<em>B</em> = 1.2 T, <em>H</em> = 1250 At/m, <em>&mu;<sub>0</sub></em> = 4&pi; &times; 10<sup>&minus;7</sup> H/m",
            required: "Relative permeability <em>&mu;<sub>r</sub></em> (dimensionless)",
            formula: "<em>B = &mu;<sub>0</sub> &mu;<sub>r</sub> H</em> &nbsp;&rArr;&nbsp; <em>&mu;<sub>r</sub> = B / (&mu;<sub>0</sub> H)</em>",
            steps: [
              calcStep('Step 1 — State Original Equation & Rearrange for &mu;<sub>r</sub>', 'Divide both sides by &mu;<sub>0</sub>H to isolate relative permeability (&mu;<sub>r</sub>).', [
                'B = &mu;<sub>0</sub> &times; &mu;<sub>r</sub> &times; H',
                '&mu;<sub>r</sub> = B / (&mu;<sub>0</sub> &times; H)'
              ]),
              calcStep('Step 2 — Substitute Values with SI Units & Solve 10<sup>n</sup>', 'Evaluate the denominator inside brackets first using &mu;<sub>0</sub> = 4&pi; &times; 10<sup>&minus;7</sup> H/m.', [
                '&mu;<sub>r</sub> = 1.2 T / [(4&pi; &times; 10<sup>&minus;7</sup> H/m) &times; 1250 At/m]',
                '&mu;<sub>r</sub> = 1.2 T / (15,708 &times; 10<sup>&minus;7</sup> T)',
                '&mu;<sub>r</sub> = 1.2 T / (1.5708 &times; 10<sup>&minus;3</sup> T)',
                '&mu;<sub>r</sub> = (1.2 / 1.5708) &times; 10<sup>+3</sup>',
                '&mu;<sub>r</sub> = 0.76394 &times; 1000',
                '&mu;<sub>r</sub> = 763.94 &approx; 764 (dimensionless)'
              ])
            ].join(''),
            answer: "μ_r ≈ 764 (dimensionless)",
            interpretation: "This result (&mu;<sub>r</sub> = 764) sits squarely within the standard cast steel range (300–900), meaning this steel conducts magnetic flux 764 times better than air."
          })}

          ${formatWorkedExample({
            id: "we-2-reluctance",
            title: "Example 2.2D — Absolute Permeability (&mu;) & Magnetic Reluctance (S)",
            level: "Intermediate",
            problem: "Determine the magnetic reluctance <em>S</em> of a metal core of length <strong>150 mm</strong>, relative permeability <strong>&mu;<sub>r</sub> = 4000</strong>, and cross-sectional area <strong>100 mm<sup>2</sup></strong>. Also find the absolute permeability <em>&mu;</em> of the metal.",
            given: "<em>l</em> = 150 mm = 0.15 m, <em>&mu;<sub>r</sub></em> = 4000, <em>A</em> = 100 mm<sup>2</sup> = 100 &times; 10<sup>&minus;6</sup> m<sup>2</sup>, <em>&mu;<sub>0</sub></em> = 4&pi; &times; 10<sup>&minus;7</sup> H/m",
            required: "(a) Absolute permeability <em>&mu;</em> (H/m), (b) Reluctance <em>S</em> (At/Wb)",
            formula: "<em>&mu; = &mu;<sub>0</sub> &mu;<sub>r</sub></em> &nbsp;|&nbsp; <em>S = l / (&mu;<sub>0</sub> &mu;<sub>r</sub> A)</em>",
            steps: [
              calcStep('Step 1 — Convert SI Prefixes to Base Units', 'Convert mm to m (&times;10<sup>&minus;3</sup>) and mm<sup>2</sup> to m<sup>2</sup> (&times;10<sup>&minus;6</sup>).', [
                'l = 150 mm = 150 &times; 10<sup>&minus;3</sup> m = 0.15 m',
                'A = 100 mm<sup>2</sup> = 100 &times; 10<sup>&minus;6</sup> m<sup>2</sup> = 1.0 &times; 10<sup>&minus;4</sup> m<sup>2</sup>'
              ]),
              calcStep('Step 2 (a) — Calculate Absolute Permeability (&mu;)', 'Multiply permeability of free space (&mu;<sub>0</sub>) by relative permeability (&mu;<sub>r</sub>).', [
                '&mu; = &mu;<sub>0</sub> &times; &mu;<sub>r</sub>',
                '&mu; = (4&pi; &times; 10<sup>&minus;7</sup> H/m) &times; (4 &times; 10<sup>3</sup>)',
                '&mu; = (4&pi; &times; 4) &times; 10<sup>&minus;7 + 3</sup> H/m',
                '&mu; = 50.265 &times; 10<sup>&minus;4</sup> H/m',
                '&mu; = 5.027 &times; 10<sup>&minus;3</sup> H/m'
              ]),
              calcStep('Step 3 (b) — Calculate Magnetic Reluctance (S)', 'Substitute l, &mu;, and A in base SI units and combine the 10<sup>n</sup> powers in the denominator.', [
                'S = l / (&mu; &times; A)',
                'S = 0.15 m / [(5.027 &times; 10<sup>&minus;3</sup> H/m) &times; (1.0 &times; 10<sup>&minus;4</sup> m<sup>2</sup>)]',
                'S = 0.15 m / (5.027 &times; 10<sup>&minus;3 + (&minus;4)</sup> H&middot;m)',
                'S = 0.15 / (5.027 &times; 10<sup>&minus;7</sup>) At/Wb',
                'S = (0.15 / 5.027) &times; 10<sup>+7</sup> At/Wb',
                'S = 298,416 At/Wb (&approx; 298.4 kAt/Wb)'
              ])
            ].join(''),
            answer: "μ = 5.027 × 10⁻³ H/m | S = 298,416 At/Wb",
            interpretation: "Just like electrical resistance R = &rho;l/A, reluctance S increases with length l and decreases with larger cross-sectional area A or higher permeability &mu;."
          })}

          ${formatWorkedExample({
            id: "we-2-toroid",
            title: "Toroidal Iron Ring Magnetic Circuit (H, B, Flux & Reluctance)",
            level: "Intermediate",
            problem: "A closed iron ring has a mean diameter of <strong>d = 20 cm</strong> and cross-sectional area <strong>A = 25 cm<sup>2</sup></strong>. It is wound uniformly with <strong>N = 400 turns</strong> carrying a DC current of <strong>I = 1.0 A</strong>. Given relative permeability <strong>&mu;<sub>r</sub> = 250</strong> (&mu;<sub>0</sub> = 4&pi; &times; 10<sup>&minus;7</sup> H/m), calculate: (a) mean path length <em>l</em>, (b) magnetic field strength <em>H</em>, (c) flux density <em>B</em>, (d) total flux <em>&Phi;</em>, and (e) magnetic reluctance <em>S</em>.",
            given: "<em>d</em> = 20 cm = 0.20 m, <em>A</em> = 25 cm<sup>2</sup> = 25 &times; 10<sup>&minus;4</sup> m<sup>2</sup>, <em>N</em> = 400 turns, <em>I</em> = 1.0 A, <em>&mu;<sub>r</sub></em> = 250",
            required: "(a) <em>l</em> (m), (b) <em>H</em> (At/m), (c) <em>B</em> (T), (d) <em>&Phi;</em> (Wb), (e) <em>S</em> (At/Wb)",
            formula: "<em>l = &pi; d</em> &nbsp;|&nbsp; <em>H = N I / l</em> &nbsp;|&nbsp; <em>B = &mu;<sub>0</sub> &mu;<sub>r</sub> H</em> &nbsp;|&nbsp; <em>&Phi; = B A</em> &nbsp;|&nbsp; <em>S = N I / &Phi;</em>",
            steps: [
              calcStep('Step 0 — Convert SI Prefixes to Base Units', 'Convert cm to m (&times;10<sup>&minus;2</sup>) and cm<sup>2</sup> to m<sup>2</sup> (&times;10<sup>&minus;4</sup>).', [
                'd = 20 cm = 20 &times; 10<sup>&minus;2</sup> m = 0.20 m',
                'A = 25 cm<sup>2</sup> = 25 &times; 10<sup>&minus;4</sup> m<sup>2</sup>'
              ]),
              calcStep('Step 1 (a) — Mean Path Length (l)', 'Circumference of the circular iron ring.', [
                'l = &pi; &times; d',
                'l = 3.1416 &times; 0.20 m',
                'l = 0.6283 m'
              ]),
              calcStep('Step 2 (b) — Magnetic Field Strength (H)', 'Divide MMF (NI) by mean path length (l).', [
                'H = (N &times; I) / l',
                'H = (400 turns &times; 1.0 A) / 0.6283 m',
                'H = 636.62 At/m'
              ]),
              calcStep('Step 3 (c) — Magnetic Flux Density (B)', 'Multiply &mu;<sub>0</sub>, &mu;<sub>r</sub>, and H using &mu;<sub>0</sub> = 4&pi; &times; 10<sup>&minus;7</sup> H/m.', [
                'B = &mu;<sub>0</sub> &times; &mu;<sub>r</sub> &times; H',
                'B = (4&pi; &times; 10<sup>&minus;7</sup> H/m) &times; 250 &times; 636.62 At/m',
                'B = 2,000,000 &times; 10<sup>&minus;7</sup> T',
                'B = 0.2000 T'
              ]),
              calcStep('Step 4 (d) — Total Magnetic Flux (&Phi;)', 'Multiply flux density (B) by cross-sectional area (A in m<sup>2</sup>).', [
                '&Phi; = B &times; A',
                '&Phi; = 0.2000 T &times; (25 &times; 10<sup>&minus;4</sup> m<sup>2</sup>)',
                '&Phi; = 5.0 &times; 10<sup>&minus;4</sup> Wb',
                '&Phi; = 0.50 &times; 10<sup>&minus;3</sup> Wb = 0.50 mWb'
              ]),
              calcStep('Step 5 (e) — Magnetic Reluctance (S)', 'Divide MMF (NI) by total magnetic flux (&Phi; in Wb).', [
                'S = (N &times; I) / &Phi;',
                'S = 400 At / (5.0 &times; 10<sup>&minus;4</sup> Wb)',
                'S = (400 / 5.0) &times; 10<sup>+4</sup> At/Wb',
                'S = 80 &times; 10<sup>4</sup> At/Wb = 8.0 &times; 10<sup>5</sup> At/Wb'
              ])
            ].join(''),
            answer: "l = 0.6283 m | H = 636.62 At/m | B = 0.20 T | &Phi; = 0.50 mWb | S = 8.0 &times; 10<sup>5</sup> At/Wb",
            interpretation: "Always convert cm<sup>2</sup> to m<sup>2</sup> by multiplying by 10<sup>&minus;4</sup> (NOT 10<sup>&minus;2</sup>). High &mu;<sub>r</sub> silicon-steel cores keep reluctance S low so modest coil current produces strong magnetic flux."
          })}
        </div>
      </section>

      <!-- SECTION 2.3 -->
      <section id="sec-2-3" class="topic-section">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">2.3 Magnetic Flux Resulting from Current <span class="auth-badge badge-official">Official Syllabus</span></h2>
          </div>
          <label class="section-done-control"><input type="checkbox" class="section-chk" data-topic="2" data-section="sec-2-3"><span>Mark as done</span></label>
        </div>
        <div class="section-body">
          <ul>
            <li><strong>2.3.1 Single Conductor:</strong> Current produces concentric circular magnetic flux around the wire. Use the <strong>Right-Hand Grip Rule</strong>: thumb points along conventional current (+ to &minus;), curled fingers show flux direction.</li>
            <li><strong>2.3.2 Two Parallel Conductors:</strong> Currents in the <em>same direction</em> produce cancelling flux between the wires &rarr; <strong>attraction</strong>. Currents in <em>opposite directions</em> reinforce flux between the wires &rarr; <strong>repulsion</strong>.</li>
            <li><strong>2.3.3 Solenoid:</strong> Winding wire into a helix concentrates flux into a strong, uniform internal field resembling a bar magnet. Right-hand fingers curl with coil current; thumb points to the <strong>North</strong> pole.</li>
          </ul>

          <div class="diagram-frame">
            <svg viewBox="0 0 640 165" width="640" height="165" role="img" aria-label="Magnetic Flux of Single Conductor, Two Conductors, and Solenoid">
              <!-- Single Conductor -->
              <rect x="10" y="10" width="185" height="145" rx="8" fill="#F8FBFE" stroke="#C9D3E0"/>
              <text x="102" y="28" text-anchor="middle" font-size="12" font-weight="700" fill="#0B2A4A">2.3.1 Single Conductor</text>
              <circle cx="102" cy="88" r="44" fill="none" stroke="#1F5FA8" stroke-width="1.6" stroke-dasharray="4,3"/>
              <circle cx="102" cy="88" r="28" fill="none" stroke="#1F5FA8" stroke-width="2"/>
              <circle cx="102" cy="88" r="10" fill="#FFF4D6" stroke="#0B2A4A" stroke-width="2"/>
              <circle cx="102" cy="88" r="3" fill="#C92A2A"/>
              <text x="102" y="146" text-anchor="middle" font-size="11" fill="#5B6675">Dot (•) = Current OUT (CCW flux)</text>

              <!-- Two Conductors -->
              <rect x="215" y="10" width="195" height="145" rx="8" fill="#F8FBFE" stroke="#C9D3E0"/>
              <text x="312" y="28" text-anchor="middle" font-size="12" font-weight="700" fill="#0B2A4A">2.3.2 Two Conductors (Same I)</text>
              <circle cx="275" cy="88" r="11" fill="#FFF4D6" stroke="#0B2A4A" stroke-width="2"/><text x="275" y="92" text-anchor="middle" font-size="12" font-weight="700" fill="#C92A2A">&times;</text>
              <circle cx="350" cy="88" r="11" fill="#FFF4D6" stroke="#0B2A4A" stroke-width="2"/><text x="350" y="92" text-anchor="middle" font-size="12" font-weight="700" fill="#C92A2A">&times;</text>
              <ellipse cx="312" cy="88" rx="68" ry="38" fill="none" stroke="#1F5FA8" stroke-width="2"/>
              <line x1="288" y1="88" x2="305" y2="88" stroke="#16A34A" stroke-width="2.5"/>
              <line x1="337" y1="88" x2="320" y2="88" stroke="#16A34A" stroke-width="2.5"/>
              <text x="312" y="146" text-anchor="middle" font-size="11" fill="#166534" font-weight="700">Force: ATTRACT (&rarr; &larr;)</text>

              <!-- Solenoid -->
              <rect x="430" y="10" width="200" height="145" rx="8" fill="#F8FBFE" stroke="#C9D3E0"/>
              <text x="530" y="28" text-anchor="middle" font-size="12" font-weight="700" fill="#0B2A4A">2.3.3 Current-Carrying Solenoid</text>
              <rect x="470" y="68" width="120" height="36" rx="4" fill="#DCE9F7" stroke="#0B2A4A" stroke-width="2"/>
              <path d="M485 68 L485 104 M505 68 L505 104 M525 68 L525 104 M545 68 L545 104 M565 68 L565 104" stroke="#E0A526" stroke-width="3"/>
              <text x="454" y="91" font-size="14" font-weight="800" fill="#1F5FA8">S</text>
              <text x="598" y="91" font-size="14" font-weight="800" fill="#C92A2A">N</text>
              <path d="M590 78 C625 42, 435 42, 470 78" fill="none" stroke="#1F5FA8" stroke-width="1.6" stroke-dasharray="4,3"/>
              <text x="530" y="146" text-anchor="middle" font-size="11" fill="#5B6675">Uniform internal flux (S &rarr; N)</text>
            </svg>
            <div class="diagram-caption">Figure 2.1: Magnetic flux patterns around a single conductor, two parallel conductors carrying same-direction current, and a solenoid.</div>
          </div>

          <!-- INTERACTIVE LAB 5: SOLENOID & TWO-CONDUCTOR FLUX LAB -->
          <div class="sim-card">
            <div class="sim-header"><span>🧲 Interactive Solenoid &amp; Two-Conductor Magnetic Flux Lab</span><span>Topic 2.2 &amp; 2.3 Visual Lab</span></div>
            <div class="sim-body">
              <div class="sim-controls">
                <div class="sim-field">
                  <label for="mag-mode">Experiment Mode</label>
                  <select id="mag-mode">
                    <option value="solenoid">Solenoid Electromagnet (N–S Polarity)</option>
                    <option value="same">Two Wires: Same Current Direction (Attract)</option>
                    <option value="opp">Two Wires: Opposite Current Direction (Repel)</option>
                  </select>
                </div>
                <div class="sim-field"><label for="mag-turns">Coil Turns N</label><input type="number" id="mag-turns" value="200" min="50" max="1000" step="50"></div>
                <div class="sim-field"><label for="mag-curr">Current I (A, negative flips poles)</label><input type="number" id="mag-curr" value="2" min="-10" max="10" step="1"></div>
                <div class="sim-field">
                  <label for="mag-core">Core Material (&mu;<sub>r</sub>)</label>
                  <select id="mag-core">
                    <option value="1">Air Core (&mu;r = 1)</option>
                    <option value="500" selected>Soft Iron Core (&mu;r = 500)</option>
                  </select>
                </div>
              </div>
              <div style="border-radius:8px; overflow:hidden; border:1px solid #334155; background:#0F172A;">
                <canvas id="lab-mag-canvas" width="760" height="250" style="width:100%; height:auto; display:block;"></canvas>
              </div>
              <div id="lab-mag-info" class="sim-output"></div>
            </div>
          </div>
        </div>
      </section>

      <!-- INTERACTIVE TRANSFORMER SIMULATOR (COIL / MUTUAL-INDUCTION APPLICATION BEFORE INDUCTOR COMPONENT) -->
      <section id="sec-2-sim" class="topic-section open">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">⚡ Single-Phase Transformer Theory &amp; Interactive Simulator <span class="auth-badge badge-official">Official Syllabus</span></h2>
          </div>
          <label class="section-done-control"><input type="checkbox" class="section-chk" data-topic="2" data-section="sec-2-sim"><span>Mark as done</span></label>
        </div>
        <div class="section-body">
          <!-- 2.4.8 SINGLE-PHASE TRANSFORMER THEORY, VIDEO & WORKED EXAMPLE -->
          <h3 id="sec-2-4-transformer" style="color:#0B2A4A; margin:0 0 0.55rem;">Single-Phase Transformer Operation, Construction &amp; Turns Ratio (Mutual Induction Application)</h3>
          <p style="margin:0 0 0.65rem; font-size:0.92rem;">Applying the magnetic flux of a coil from <strong>Section 2.3</strong> to two magnetically coupled windings produces a <strong>single-phase transformer</strong>: alternating current in the <strong>Primary Winding (<em>N<sub>1</sub></em>)</strong> creates an alternating magnetic flux (<em>&Phi;<sub>m</sub></em>) inside a laminated silicon-steel core, which induces voltage in the electrically isolated <strong>Secondary Winding (<em>N<sub>2</sub></em>)</strong>.</p>
          <ul style="margin:0 0 0.85rem; padding-left:1.2rem; font-size:0.88rem; line-height:1.55;">
            <li><strong>Step-Up Transformer (<em>N<sub>2</sub> &gt; N<sub>1</sub></em>):</strong> Increases secondary voltage (<em>V<sub>2</sub> &gt; V<sub>1</sub></em>) while reducing secondary current (<em>I<sub>2</sub> &lt; I<sub>1</sub></em>).</li>
            <li><strong>Step-Down Transformer (<em>N<sub>2</sub> &lt; N<sub>1</sub></em>):</strong> Decreases secondary voltage (<em>V<sub>2</sub> &lt; V<sub>1</sub></em>) while increasing secondary current (<em>I<sub>2</sub> &gt; I<sub>1</sub></em>).</li>
            <li><strong>Isolation / Impedance Transformer (<em>N<sub>2</sub> = N<sub>1</sub></em>):</strong> 1:1 voltage ratio for electrical safety isolation and impedance matching.</li>
            <li><strong>Ideal Transformer Equations:</strong> <em>V<sub>1</sub>/V<sub>2</sub> = N<sub>1</sub>/N<sub>2</sub> = I<sub>2</sub>/I<sub>1</sub></em> &nbsp;|&nbsp; <em>E<sub>1</sub> = 4.44 f N<sub>1</sub> &Phi;<sub>m</sub></em> &nbsp;|&nbsp; <em>E<sub>2</sub> = 4.44 f N<sub>2</sub> &Phi;<sub>m</sub></em>.</li>
          </ul>

          <div class="diagram-frame">
            <video controls playsinline preload="metadata" style="width:100%; max-width:760px; border-radius:8px; background:#0F172A; display:block; margin:0 auto; box-shadow:0 4px 14px rgba(11,42,74,0.18);">
              <source src="assets/video/001-how-single-phase-transformer-works.mp4" type="video/mp4">
              Your browser does not support HTML5 video playback. <a href="assets/video/001-how-single-phase-transformer-works.mp4" download>Download video (MP4)</a>.
            </video>
            <div class="diagram-caption">Figure 2.2: Video explanation — How a single-phase transformer works, linking primary (N<sub>1</sub>) and secondary (N<sub>2</sub>) windings via alternating magnetic flux &Phi;<sub>m</sub>.</div>
          </div>

          ${formatWorkedExample({
            id: "we-2-3",
            title: "Single-Phase Transformer Turns Ratio, Current & Peak Flux",
            level: "Challenging",
            problem: "A 230 V / 23 V, 50 Hz ideal single-phase transformer has 800 primary turns and supplies a secondary load current of 5.0 A. Calculate (a) secondary turns N<sub>2</sub>, (b) primary current I<sub>1</sub>, and (c) maximum core flux &Phi;<sub>m</sub>.",
            given: "<em>V<sub>1</sub></em> = 230 V, <em>V<sub>2</sub></em> = 23 V, <em>f</em> = 50 Hz, <em>N<sub>1</sub></em> = 800 turns, <em>I<sub>2</sub></em> = 5.0 A",
            required: "(a) <em>N<sub>2</sub></em>, (b) <em>I<sub>1</sub></em> (A), (c) <em>&Phi;<sub>m</sub></em> (Wb or mWb)",
            formula: "<em>N<sub>2</sub> = N<sub>1</sub> (V<sub>2</sub>/V<sub>1</sub>)</em><br><em>I<sub>1</sub> = I<sub>2</sub> (V<sub>2</sub>/V<sub>1</sub>)</em><br><em>E<sub>1</sub> = 4.44 f N<sub>1</sub> &Phi;<sub>m</sub></em>",
            steps: [
              calcStep('Step 1 (a) — Secondary Turns (N<sub>2</sub>)', 'Start from the ideal transformer voltage-turns ratio and rearrange for N<sub>2</sub>.', [
                'V<sub>1</sub> / V<sub>2</sub> = N<sub>1</sub> / N<sub>2</sub>',
                'N<sub>2</sub> = N<sub>1</sub> &times; (V<sub>2</sub> / V<sub>1</sub>)',
                'N<sub>2</sub> = 800 turns &times; (23 V / 230 V)',
                'N<sub>2</sub> = 800 &times; 0.10',
                'N<sub>2</sub> = 80 turns'
              ]),
              calcStep('Step 2 (b) — Primary Current (I<sub>1</sub>)', 'In an ideal transformer, input power equals output power (V<sub>1</sub>I<sub>1</sub> = V<sub>2</sub>I<sub>2</sub>).', [
                'V<sub>1</sub> &times; I<sub>1</sub> = V<sub>2</sub> &times; I<sub>2</sub>',
                'I<sub>1</sub> = I<sub>2</sub> &times; (V<sub>2</sub> / V<sub>1</sub>)',
                'I<sub>1</sub> = 5.0 A &times; (23 V / 230 V)',
                'I<sub>1</sub> = 5.0 A &times; 0.10',
                'I<sub>1</sub> = 0.50 A'
              ]),
              calcStep('Step 3 (c) — Maximum Core Flux (&Phi;<sub>m</sub>)', 'Rearrange the transformer EMF equation E<sub>1</sub> = 4.44 f N<sub>1</sub> &Phi;<sub>m</sub> to solve for &Phi;<sub>m</sub>.', [
                'E<sub>1</sub> = 4.44 &times; f &times; N<sub>1</sub> &times; &Phi;<sub>m</sub>',
                '&Phi;<sub>m</sub> = E<sub>1</sub> / (4.44 &times; f &times; N<sub>1</sub>)',
                '&Phi;<sub>m</sub> = 230 V / (4.44 &times; 50 Hz &times; 800 turns)',
                '&Phi;<sub>m</sub> = 230 V / 177,600 (Hz&middot;turns)',
                '&Phi;<sub>m</sub> = 0.001295 Wb = 1.295 &times; 10<sup>&minus;3</sup> Wb',
                '&Phi;<sub>m</sub> &approx; 1.30 mWb'
              ])
            ].join(''),
            answer: "N<sub>2</sub> = 80 turns | I<sub>1</sub> = 0.50 A | &Phi;<sub>m</sub> = 1.30 mWb",
            interpretation: "Because this is a 10:1 step-down transformer, voltage decreases 10-fold while current increases 10-fold, conserving apparent power (230 V &times; 0.50 A = 23 V &times; 5.0 A = 115 VA)."
          })}

          <div class="sim-card">
            <div class="sim-header"><span>Transformer Turns Ratio &amp; Load Explorer</span><span>Coil &amp; Mutual Induction Application</span></div>
            <div class="sim-body">
              <div style="display:flex; flex-wrap:wrap; align-items:center; gap:0.5rem; margin-bottom:0.75rem; background:#F8FAFC; border:1px solid #CBD5E1; border-radius:8px; padding:0.5rem 0.75rem;">
                <label for="t2-solve-mode" style="font-size:0.86rem; font-weight:700; color:#0B2A4A;">Solve Mode (Auto-Compute):</label>
                <select id="t2-solve-mode" style="padding:0.32rem 0.6rem; border:1px solid #94A3B8; border-radius:6px; font-weight:700; color:#0B2A4A; background:#FFFFFF;">
                  <option value="v2">Set V1, N1, N2 &rarr; Solve V2</option>
                  <option value="v1">Set V2, N1, N2 &rarr; Solve V1</option>
                  <option value="n2">Set V1, V2, N1 &rarr; Solve N2</option>
                  <option value="n1">Set V1, V2, N2 &rarr; Solve N1</option>
                </select>
                <span style="font-size:0.82rem; color:#475569;">Adjust any unlocked value below to watch the coil turns &amp; magnetic flux update live!</span>
              </div>
              <div class="sim-controls">
                <div class="sim-field"><label for="t2-v1">Primary Voltage V<sub>1</sub> (V AC)</label><input type="number" id="t2-v1" value="230" min="1" step="10"></div>
                <div class="sim-field"><label for="t2-v2">Secondary Voltage V<sub>2</sub> (V AC)</label><input type="number" id="t2-v2" value="23" min="1" step="5" readonly style="background:#EFF6FF; font-weight:700;"></div>
                <div class="sim-field"><label for="t2-n1">Primary Turns N<sub>1</sub></label><input type="number" id="t2-n1" value="800" min="10" step="50"></div>
                <div class="sim-field"><label for="t2-n2">Secondary Turns N<sub>2</sub></label><input type="number" id="t2-n2" value="80" min="10" step="10"></div>
                <div class="sim-field"><label for="t2-i2">Secondary Load Current I<sub>2</sub> (A)</label><input type="number" id="t2-i2" value="5" min="0" step="0.5"></div>
              </div>
              <button type="button" class="sim-btn" id="sim-t2-calc" style="margin-bottom:0.75rem;">Calculate &amp; Update Transformer Visual</button>
              <div style="background:#FFFFFF; border:1px solid #CBD5E1; border-radius:10px; padding:0.65rem; margin-bottom:0.75rem;">
                <canvas id="t2-tf-visual" width="680" height="275" style="width:100%; max-width:680px; height:auto; display:block; margin:0 auto; background:#F8FAFC; border:1px solid #CBD5E1; border-radius:8px;"></canvas>
              </div>
              <div id="sim-t2-out" class="sim-output"></div>
            </div>
          </div>

          <!-- INTERACTIVE LAB 3: TRANSFORMER STEP-UP / STEP-DOWN INPUT & OUTPUT WAVEFORMS -->
          <div class="sim-card">
            <div class="sim-header"><span>📈 Transformer Input vs Output Waveform Lab (Step-Up / Step-Down)</span><span>Dual-Trace Oscilloscope</span></div>
            <div class="sim-body">
              <p style="font-size:0.9rem; color:#4A5B70; margin-bottom:0.85rem;">Adjust primary turns (N<sub>1</sub>) and secondary turns (N<sub>2</sub>) to compare the <strong>Input Primary Waveform v<sub>1</sub>(t) (Red)</strong> and <strong>Output Secondary Waveform v<sub>2</sub>(t) (Blue)</strong> in real time. Notice how amplitude scales with N<sub>2</sub>/N<sub>1</sub> while frequency stays unchanged!</p>
              <div class="sim-controls">
                <div class="sim-field"><label for="tf-v1">Input V<sub>1</sub> (V RMS)</label><input type="number" id="tf-v1" value="230" min="10" step="10"></div>
                <div class="sim-field"><label for="tf-freq">Frequency f (Hz)</label><input type="number" id="tf-freq" value="50" min="10" step="10"></div>
                <div class="sim-field"><label for="tf-n1">Primary Turns N<sub>1</sub></label><input type="number" id="tf-n1" value="800" min="10" step="50"></div>
                <div class="sim-field"><label for="tf-n2">Secondary Turns N<sub>2</sub></label><input type="number" id="tf-n2" value="200" min="10" step="50"></div>
                <div class="sim-field"><label for="tf-rl">Load Resistance R<sub>L</sub> (&Omega;)</label><input type="number" id="tf-rl" value="50" min="1" step="5"></div>
                <div class="sim-field"><label for="tf-ymax">Y-Axis Scale (&plusmn;V, 0 = Auto)</label><input type="number" id="tf-ymax" value="0" min="0" step="50"></div>
              </div>
              <div style="border-radius:8px; overflow:hidden; border:1px solid #334155; background:#0F172A;">
                <canvas id="lab-tf-canvas" width="760" height="290" style="width:100%; height:auto; display:block;"></canvas>
              </div>
              <div id="lab-tf-info" class="sim-output"></div>
            </div>
          </div>
        </div>
      </section>

      <!-- SECTION 2.4 -->
      <section id="sec-2-4" class="topic-section">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">2.4 Electromagnetic Inductance, Capacitors &amp; Transformers <span class="auth-badge badge-official">Official Syllabus</span></h2>
          </div>
          <label class="section-done-control"><input type="checkbox" class="section-chk" data-topic="2" data-section="sec-2-4"><span>Mark as done</span></label>
        </div>
        <div class="section-body">
          <!-- 2.4A INDUCTANCE COMPONENT DEEP-DIVE (CONSTRUCTION, EQUATIONS, VISUALS, VIDEO, XL GRAPH & DC/AC LAB) -->
          <div id="sec-2-4-inductance-intro" style="background:linear-gradient(180deg,#F8FBFE 0%,#FFFFFF 100%); border:1.5px solid #BFDBFE; border-radius:12px; padding:1.1rem 1.15rem; margin-bottom:1.25rem;">
            <h3 style="color:#0B2A4A; margin:0 0 0.45rem; font-size:1.08rem;">🧲 2.4A Inductance Component Deep-Dive: Construction, Equations, Symbols &amp; Coil Behaviour</h3>
            <p style="margin:0 0 0.75rem; font-size:0.92rem;">Before analysing combined circuits or transformers, we first focus on the <strong>inductor (<em>L</em>)</strong> — a fundamental passive component that stores electrical energy in a <strong>magnetic field</strong> whenever electric current flows through its coil, and opposes any sudden change in current.</p>

            <!-- Construction + Coil Physics Grid -->
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(290px, 1fr)); gap:0.85rem; margin-bottom:0.9rem;">
              <div style="background:#FFFFFF; border:1px solid #CBD5E1; border-left:4px solid #1F5FA8; border-radius:9px; padding:0.8rem 0.95rem;">
                <strong style="color:#0B2A4A; font-size:0.92rem; display:block; margin-bottom:0.35rem;">🔧 How an Inductor Is Constructed</strong>
                <ul style="margin:0; padding-left:1.15rem; font-size:0.86rem; line-height:1.55;">
                  <li><strong>Conductive Winding (Coil):</strong> Enamelled (insulated) copper wire wound tightly into <strong><em>N</em> turns</strong> so each turn's magnetic field reinforces its neighbours.</li>
                  <li><strong>Magnetic Core (Material &mu;<sub>r</sub>):</strong>
                    <ul>
                      <li><em>Air Core (&mu;<sub>r</sub> &approx; 1):</em> Hollow/plastic former — zero core loss, used in high-frequency RF circuits.</li>
                      <li><em>Ferrite Core (&mu;<sub>r</sub> &approx; 100–3000):</em> Ceramic iron-oxide powder — high inductance, low eddy currents for switch-mode power supplies (SMPS).</li>
                      <li><em>Laminated Silicon-Steel Core (&mu;<sub>r</sub> &approx; 2000–5000):</em> Thin insulated steel sheets for 50 Hz mains chokes, motors &amp; ballasts.</li>
                    </ul>
                  </li>
                  <li><strong>Geometry Factors:</strong> Inductance rises steeply with turns squared (<em>N<sup>2</sup></em>) and core area (<em>A</em>), and drops with longer magnetic path length (<em>l</em>).</li>
                </ul>
              </div>
              <div style="background:#FFFFFF; border:1px solid #CBD5E1; border-left:4px solid #D97706; border-radius:9px; padding:0.8rem 0.95rem;">
                <strong style="color:#0B2A4A; font-size:0.92rem; display:block; margin-bottom:0.35rem;">⚡ What Happens Inside the Coil &amp; Frequency Link</strong>
                <ul style="margin:0; padding-left:1.15rem; font-size:0.86rem; line-height:1.55;">
                  <li><strong>Magnetic Flux Buildup:</strong> Current <em>i(t)</em> flowing through the turns creates magnetic flux <em>&Phi;</em> around the coil.</li>
                  <li><strong>Lenz's Law Back-EMF:</strong> Whenever current tries to rise or fall (<em>di/dt &ne; 0</em>), the changing flux cuts the coil's own turns and induces an opposing <strong>back-EMF</strong> (<em>e = &minus;L di/dt</em>) that resists the change.</li>
                  <li><strong>DC Supply (<em>f</em> = 0 Hz):</strong> After a brief switch-ON rise (<em>&tau; = L/R</em>), current becomes steady (<em>di/dt = 0</em>) &rarr; back-EMF drops to <strong>0 V</strong> &rarr; <strong><em>X<sub>L</sub></em> = 0 &Omega;</strong> (acts like a <em>short circuit / plain wire</em>).</li>
                  <li><strong>AC Supply (<em>f</em> &gt; 0 Hz):</strong> Current reverses every half-cycle, so magnetic flux constantly expands and collapses &rarr; continuous opposition called <strong>Inductive Reactance (<em>X<sub>L</sub> = 2&pi;fL</em>)</strong>. Higher frequency = stronger opposition; <strong>current lags voltage</strong>!</li>
                </ul>
              </div>
            </div>

            <!-- Key Equations for Inductor Component -->
            <div class="formula-grid" style="margin-bottom:0.95rem;">
              <div class="formula-card">
                <div class="formula-label">Physical Inductance (Construction)</div>
                <div class="formula-math"><var>L</var> = <span class="frac"><span>&mu;<sub>0</sub>&mu;<sub>r</sub><var>N</var><sup>2</sup><var>A</var></span><span><var>l</var></span></span></div>
                <div class="formula-units"><em>L</em> in Henry (H); &mu;<sub>0</sub> = 4&pi;&times;10<sup>&minus;7</sup> H/m; <em>N</em> = turns; <em>A</em> = core area (m<sup>2</sup>); <em>l</em> = coil length (m).</div>
              </div>
              <div class="formula-card">
                <div class="formula-label">Self-Induced Back-EMF</div>
                <div class="formula-math"><var>v</var><sub>L</sub> = <var>L</var><span class="frac"><span>d<var>i</var></span><span>d<var>t</var></span></span> &nbsp;|&nbsp; <var>e</var> = &minus;<var>L</var><span class="frac"><span>d<var>i</var></span><span>d<var>t</var></span></span></div>
                <div class="formula-units">1 Henry (H) = 1 V&middot;s/A = 1 Wb/A. Faster current change &rarr; larger opposing voltage.</div>
              </div>
              <div class="formula-card">
                <div class="formula-label">Inductive Reactance (AC Opposition)</div>
                <div class="formula-math"><var>X</var><sub>L</sub> = 2&pi;<var>f</var><var>L</var></div>
                <div class="formula-units"><em>X<sub>L</sub></em> in Ohms (&Omega;); <em>f</em> in Hz; <em>L</em> in H. Directly proportional to frequency <em>f</em>.</div>
              </div>
              <div class="formula-card">
                <div class="formula-label">Magnetic Energy &amp; DC Time Constant</div>
                <div class="formula-math"><var>W</var><sub>L</sub> = &frac12;<var>LI</var><sup>2</sup> &nbsp;|&nbsp; &tau; = <span class="frac"><span><var>L</var></span><span><var>R</var></span></span></div>
                <div class="formula-units"><em>W<sub>L</sub></em> in Joules (J); &tau; in seconds (s) — reaches 63.2% of final DC current in 1&tau;.</div>
              </div>
            </div>

            <!-- Real-World Visuals + IEC Symbols + SI Units SVG -->
            <div class="diagram-frame" style="margin-bottom:0.95rem;">
              <svg viewBox="0 0 780 265" style="width:100%; height:auto; display:block; font-family:system-ui,-apple-system,sans-serif;" role="img" aria-label="Real-world inductor component visuals, IEC schematic symbols, and SI units">
                <!-- Left Panel: Real-World Physical Inductor Visuals -->
                <rect x="8" y="8" width="430" height="249" rx="10" fill="#F8FAFC" stroke="#CBD5E1"/>
                <text x="223" y="29" text-anchor="middle" font-size="12" font-weight="800" fill="#0B2A4A">Physical Inductor Components (Real-World Appearance)</text>

                <!-- 1. Air-Core Coil -->
                <rect x="20" y="42" width="196" height="96" rx="8" fill="#FFFFFF" stroke="#E2E8F0"/>
                <text x="118" y="59" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1F5FA8">1. Air-Core Solenoid Coil</text>
                <line x1="40" y1="95" x2="64" y2="95" stroke="#B45309" stroke-width="3"/>
                <path d="M64 95 C64 72, 82 72, 82 95 C82 114, 72 114, 74 95 C76 72, 96 72, 96 95 C96 114, 86 114, 88 95 C90 72, 110 72, 110 95 C110 114, 100 114, 102 95 C104 72, 124 72, 124 95 C124 114, 114 114, 116 95 C118 72, 138 72, 138 95 C138 114, 128 114, 130 95 C132 72, 152 72, 152 95" fill="none" stroke="#D97706" stroke-width="3.2" stroke-linecap="round"/>
                <line x1="152" y1="95" x2="178" y2="95" stroke="#B45309" stroke-width="3"/>
                <text x="118" y="129" text-anchor="middle" font-size="9" fill="#475569">Hollow copper helix (μH range, RF)</text>

                <!-- 2. Toroidal Ferrite Inductor -->
                <rect x="228" y="42" width="198" height="96" rx="8" fill="#FFFFFF" stroke="#E2E8F0"/>
                <text x="327" y="59" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1F5FA8">2. Toroidal Ferrite-Core Coil</text>
                <circle cx="327" cy="92" r="24" fill="none" stroke="#475569" stroke-width="11"/>
                <circle cx="327" cy="92" r="24" fill="none" stroke="#D97706" stroke-width="3" stroke-dasharray="4 5"/>
                <line x1="316" y1="115" x2="316" y2="132" stroke="#B45309" stroke-width="2.5"/>
                <line x1="338" y1="115" x2="338" y2="132" stroke="#B45309" stroke-width="2.5"/>
                <text x="327" y="131" text-anchor="middle" font-size="9" fill="#475569">Low EMI, SMPS filters (μH–mH)</text>

                <!-- 3. Drum / Radial Power Choke -->
                <rect x="20" y="148" width="196" height="98" rx="8" fill="#FFFFFF" stroke="#E2E8F0"/>
                <text x="118" y="165" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1F5FA8">3. Drum / Radial Choke</text>
                <rect x="94" y="174" width="48" height="9" rx="3" fill="#334155"/>
                <rect x="102" y="183" width="32" height="24" fill="#D97706" stroke="#92400E" stroke-width="1.2"/>
                <line x1="102" y1="188" x2="134" y2="188" stroke="#FDE68A" stroke-width="1.2"/>
                <line x1="102" y1="194" x2="134" y2="194" stroke="#FDE68A" stroke-width="1.2"/>
                <line x1="102" y1="200" x2="134" y2="200" stroke="#FDE68A" stroke-width="1.2"/>
                <rect x="94" y="207" width="48" height="9" rx="3" fill="#334155"/>
                <line x1="108" y1="216" x2="108" y2="230" stroke="#64748B" stroke-width="2.4"/>
                <line x1="128" y1="216" x2="128" y2="230" stroke="#64748B" stroke-width="2.4"/>
                <text x="118" y="241" text-anchor="middle" font-size="9" fill="#475569">PCB power choke (100 μH–10 mH)</text>

                <!-- 4. Laminated Iron-Core Choke -->
                <rect x="228" y="148" width="198" height="98" rx="8" fill="#FFFFFF" stroke="#E2E8F0"/>
                <text x="327" y="165" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1F5FA8">4. Laminated Iron-Core Choke</text>
                <rect x="289" y="176" width="76" height="42" rx="4" fill="#64748B" stroke="#334155" stroke-width="1.6"/>
                <rect x="301" y="184" width="52" height="26" rx="2" fill="#FFFFFF"/>
                <rect x="311" y="173" width="32" height="48" rx="3" fill="#D97706" stroke="#92400E" stroke-width="1.5"/>
                <line x1="311" y1="183" x2="343" y2="183" stroke="#FEF08A" stroke-width="1.2"/>
                <line x1="311" y1="192" x2="343" y2="192" stroke="#FEF08A" stroke-width="1.2"/>
                <line x1="311" y1="201" x2="343" y2="201" stroke="#FEF08A" stroke-width="1.2"/>
                <line x1="311" y1="210" x2="343" y2="210" stroke="#FEF08A" stroke-width="1.2"/>
                <text x="327" y="239" text-anchor="middle" font-size="9" fill="#475569">50 Hz mains filter / ballast (mH–H)</text>

                <!-- Right Panel: IEC/IEEE Symbols & SI Units -->
                <rect x="448" y="8" width="324" height="249" rx="10" fill="#EFF6FB" stroke="#93C5FD"/>
                <text x="610" y="29" text-anchor="middle" font-size="12" font-weight="800" fill="#0B2A4A">Standard Schematic Symbols &amp; SI Units</text>

                <!-- Air Core Symbol -->
                <text x="464" y="61" font-size="10.5" font-weight="700" fill="#0B2A4A">Air-Core Inductor (L)</text>
                <line x1="628" y1="58" x2="646" y2="58" stroke="#0B2A4A" stroke-width="2.2"/>
                <path d="M646 58 A9 9 0 0 1 664 58 A9 9 0 0 1 682 58 A9 9 0 0 1 700 58 A9 9 0 0 1 718 58" fill="none" stroke="#1F5FA8" stroke-width="2.4"/>
                <line x1="718" y1="58" x2="742" y2="58" stroke="#0B2A4A" stroke-width="2.2"/>

                <!-- Iron Core Symbol -->
                <text x="464" y="102" font-size="10.5" font-weight="700" fill="#0B2A4A">Iron-Core Inductor</text>
                <line x1="646" y1="84" x2="718" y2="84" stroke="#0B2A4A" stroke-width="1.8"/>
                <line x1="646" y1="88" x2="718" y2="88" stroke="#0B2A4A" stroke-width="1.8"/>
                <line x1="628" y1="101" x2="646" y2="101" stroke="#0B2A4A" stroke-width="2.2"/>
                <path d="M646 101 A9 9 0 0 1 664 101 A9 9 0 0 1 682 101 A9 9 0 0 1 700 101 A9 9 0 0 1 718 101" fill="none" stroke="#1F5FA8" stroke-width="2.4"/>
                <line x1="718" y1="101" x2="742" y2="101" stroke="#0B2A4A" stroke-width="2.2"/>

                <!-- Ferrite Core Symbol -->
                <text x="464" y="143" font-size="10.5" font-weight="700" fill="#0B2A4A">Ferrite-Core Inductor</text>
                <line x1="646" y1="125" x2="718" y2="125" stroke="#0B2A4A" stroke-width="1.8" stroke-dasharray="6 4"/>
                <line x1="646" y1="129" x2="718" y2="129" stroke="#0B2A4A" stroke-width="1.8" stroke-dasharray="6 4"/>
                <line x1="628" y1="142" x2="646" y2="142" stroke="#0B2A4A" stroke-width="2.2"/>
                <path d="M646 142 A9 9 0 0 1 664 142 A9 9 0 0 1 682 142 A9 9 0 0 1 700 142 A9 9 0 0 1 718 142" fill="none" stroke="#1F5FA8" stroke-width="2.4"/>
                <line x1="718" y1="142" x2="742" y2="142" stroke="#0B2A4A" stroke-width="2.2"/>

                <!-- Variable Inductor Symbol -->
                <text x="464" y="184" font-size="10.5" font-weight="700" fill="#0B2A4A">Variable Inductor</text>
                <line x1="628" y1="181" x2="646" y2="181" stroke="#0B2A4A" stroke-width="2.2"/>
                <path d="M646 181 A9 9 0 0 1 664 181 A9 9 0 0 1 682 181 A9 9 0 0 1 700 181 A9 9 0 0 1 718 181" fill="none" stroke="#1F5FA8" stroke-width="2.4"/>
                <line x1="718" y1="181" x2="742" y2="181" stroke="#0B2A4A" stroke-width="2.2"/>
                <line x1="658" y1="191" x2="708" y2="165" stroke="#DC2626" stroke-width="1.8"/>
                <polygon points="711,163 702,163 706,170" fill="#DC2626"/>

                <!-- SI Unit Reference Box -->
                <rect x="460" y="201" width="300" height="46" rx="7" fill="#FFFFFF" stroke="#93C5FD"/>
                <text x="472" y="219" font-size="10" font-weight="800" fill="#0B2A4A">SI Unit: Henry (H)  •  Symbol: L</text>
                <text x="472" y="236" font-size="9.5" fill="#1E293B">1 H = 1 V·s/A = 1 Wb/A  |  1 mH = 10⁻³ H  |  1 μH = 10⁻⁶ H</text>
              </svg>
              <div class="diagram-caption">Figure 2.2A: Real-world physical inductor types (air, toroidal ferrite, drum choke, laminated iron), standard IEC/IEEE circuit symbols, and SI units.</div>
            </div>

            <!-- Short Explainer Video (Authentic Engineering Channel: The Engineering Mindset) -->
            <div style="background:#0F172A; border:2px solid #1E3A8A; border-radius:10px; padding:0.9rem; color:#F8FAFC; margin-bottom:1.1rem;">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.55rem;">
                <div>
                  <strong style="color:#FFE6A8; font-size:0.94rem; display:block;">🎬 Short Video Explainer: Inductors Explained — How Inductors Work (The Engineering Mindset)</strong>
                  <span style="font-size:0.8rem; color:#CBD5E1;">Visual animation of copper coil construction, magnetic field expansion/collapse, back-EMF, and DC vs AC behaviour.</span>
                </div>
                <a href="https://www.youtube.com/watch?v=KSylo01n5FY" target="_blank" rel="noopener noreferrer" style="background:#DC2626; color:#FFFFFF; padding:5px 11px; border-radius:6px; font-size:0.78rem; font-weight:700; text-decoration:none;">▶ Open on YouTube ↗</a>
              </div>
              <div style="position:relative; width:100%; max-width:680px; margin:0 auto; padding-bottom:min(56.25%, 382px); height:0; overflow:hidden; border-radius:8px; background:#000;">
                <iframe src="https://www.youtube.com/embed/KSylo01n5FY?rel=0" title="Inductors Explained - The basics how inductors work working principle" style="position:absolute; top:0; left:0; width:100%; height:100%; border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen loading="lazy"></iframe>
              </div>
            </div>

            <!-- INTERACTIVE INDUCTOR COLOUR CODE & SMD DECODER -->
            ${formatInductorCodeLab('t2ind')}

            <!-- INTERACTIVE LAB 2.4A-1: INDUCTIVE REACTANCE (XL = 2*pi*f*L) LIVE GRAPH & CALCULATOR -->
            <div class="sim-box" style="margin-bottom:1.1rem; border-color:#1F5FA8;">
              <div class="sim-header">
                <div>
                  <h4 class="sim-title">📈 Interactive Lab 2.4A: Inductive Reactance (X<sub>L</sub> = 2&pi;fL) Graph &amp; Ohm Calculator</h4>
                  <p style="margin:0.2rem 0 0; font-size:0.82rem; color:#CBD5E1;">Adjust <strong>Inductance (H)</strong> and <strong>Frequency (Hz)</strong> to see how coil opposition <strong>X<sub>L</sub> (&Omega;)</strong> scales linearly with frequency.</p>
                </div>
              </div>
              <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(230px, 1fr)); gap:0.8rem; margin-bottom:0.75rem;">
                <div style="background:#F8FAFC; border:1px solid #CBD5E1; border-radius:8px; padding:0.65rem 0.8rem;">
                  <div style="display:flex; justify-content:space-between; font-size:0.84rem; font-weight:700; color:#0B2A4A;">
                    <label for="t2-xl-L">Inductance (L):</label>
                    <span id="t2-xl-L-val" style="color:#1F5FA8;">100 mH (0.100 H)</span>
                  </div>
                  <input type="range" id="t2-xl-L" min="5" max="500" step="5" value="100" style="width:100%; margin:0.35rem 0;">
                  <div style="display:flex; gap:4px; flex-wrap:wrap;">
                    <button type="button" class="sim-btn t2-xl-L-pre" data-val="10" style="padding:2px 7px; font-size:0.73rem;">10 mH</button>
                    <button type="button" class="sim-btn t2-xl-L-pre" data-val="50" style="padding:2px 7px; font-size:0.73rem;">50 mH</button>
                    <button type="button" class="sim-btn t2-xl-L-pre" data-val="100" style="padding:2px 7px; font-size:0.73rem;">100 mH</button>
                    <button type="button" class="sim-btn t2-xl-L-pre" data-val="250" style="padding:2px 7px; font-size:0.73rem;">250 mH</button>
                    <button type="button" class="sim-btn t2-xl-L-pre" data-val="500" style="padding:2px 7px; font-size:0.73rem;">500 mH</button>
                  </div>
                </div>
                <div style="background:#F8FAFC; border:1px solid #CBD5E1; border-radius:8px; padding:0.65rem 0.8rem;">
                  <div style="display:flex; justify-content:space-between; font-size:0.84rem; font-weight:700; color:#0B2A4A;">
                    <label for="t2-xl-f">Frequency (f):</label>
                    <span id="t2-xl-f-val" style="color:#D97706;">50 Hz (Malaysia TNB)</span>
                  </div>
                  <input type="range" id="t2-xl-f" min="0" max="200" step="1" value="50" style="width:100%; margin:0.35rem 0;">
                  <div style="display:flex; gap:4px; flex-wrap:wrap;">
                    <button type="button" class="sim-btn t2-xl-f-pre" data-val="0" style="padding:2px 7px; font-size:0.73rem;">0 Hz (DC)</button>
                    <button type="button" class="sim-btn t2-xl-f-pre" data-val="50" style="padding:2px 7px; font-size:0.73rem;">50 Hz</button>
                    <button type="button" class="sim-btn t2-xl-f-pre" data-val="60" style="padding:2px 7px; font-size:0.73rem;">60 Hz</button>
                    <button type="button" class="sim-btn t2-xl-f-pre" data-val="100" style="padding:2px 7px; font-size:0.73rem;">100 Hz</button>
                    <button type="button" class="sim-btn t2-xl-f-pre" data-val="200" style="padding:2px 7px; font-size:0.73rem;">200 Hz</button>
                  </div>
                </div>
              </div>
              <div id="t2-xl-readout" style="background:#0B2A4A; color:#F8FAFC; border-radius:8px; padding:0.65rem 0.9rem; margin-bottom:0.65rem; font-size:0.85rem; display:flex; flex-wrap:wrap; justify-content:space-between; gap:0.5rem;"></div>
              <div style="overflow-x:auto;">
                <canvas id="t2-xl-canvas" width="760" height="260" style="width:100%; max-width:760px; height:auto; display:block; margin:0 auto; border-radius:8px; background:#0F172A; border:1px solid #334155;"></canvas>
              </div>
            </div>

            <!-- INTERACTIVE LAB 2.4B: BASIC INDUCTOR CIRCUIT SIMULATOR (DC vs AC, V & H CONTROLS, CURRENT MOTION & WAVEFORMS) -->
            <div class="sim-box" style="margin-bottom:0; border-color:#D97706;">
              <div class="sim-header">
                <div>
                  <h4 class="sim-title">⚡ Interactive Lab 2.4B: Basic Inductor Circuit — DC vs AC Current Motion &amp; Waveforms</h4>
                  <p style="margin:0.2rem 0 0; font-size:0.82rem; color:#CBD5E1;">Set <strong>Supply Type (DC / AC)</strong>, <strong>Voltage (V)</strong>, and <strong>Inductance (H)</strong> to watch live current movement, coil magnetic flux, and voltage/current waveforms.</p>
                </div>
              </div>
              <div style="display:flex; flex-wrap:wrap; align-items:center; gap:0.5rem; margin-bottom:0.75rem;">
                <button type="button" id="t2-ind-mode-dc" class="sim-btn" style="background:#1F5FA8; color:#FFFFFF; font-weight:800;">🔋 DC Supply (Switch-ON Transient)</button>
                <button type="button" id="t2-ind-mode-ac" class="sim-btn" style="background:#E2E8F0; color:#0B2A4A; font-weight:800;">⚡ AC Supply (50 Hz Sine Wave)</button>
                <button type="button" id="t2-ind-replay" class="sim-btn" style="background:#D97706; color:#FFFFFF; font-weight:700;">↻ Replay DC Switch-ON</button>
                <button type="button" id="t2-ind-pause" class="sim-btn" style="background:#334155; color:#FFFFFF; font-weight:700;">⏸ Pause</button>
              </div>
              <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:0.7rem; margin-bottom:0.75rem;">
                <div style="background:#F8FAFC; border:1px solid #CBD5E1; border-radius:8px; padding:0.55rem 0.75rem;">
                  <div style="display:flex; justify-content:space-between; font-size:0.82rem; font-weight:700; color:#0B2A4A;">
                    <label for="t2-ind-V">Supply Voltage (V):</label>
                    <span id="t2-ind-V-val" style="color:#1F5FA8;">24 V</span>
                  </div>
                  <input type="range" id="t2-ind-V" min="5" max="240" step="1" value="24" style="width:100%;">
                </div>
                <div style="background:#F8FAFC; border:1px solid #CBD5E1; border-radius:8px; padding:0.55rem 0.75rem;">
                  <div style="display:flex; justify-content:space-between; font-size:0.82rem; font-weight:700; color:#0B2A4A;">
                    <label for="t2-ind-L">Inductance (L):</label>
                    <span id="t2-ind-L-val" style="color:#D97706;">100 mH (0.10 H)</span>
                  </div>
                  <input type="range" id="t2-ind-L" min="10" max="500" step="10" value="100" style="width:100%;">
                </div>
                <div style="background:#F8FAFC; border:1px solid #CBD5E1; border-radius:8px; padding:0.55rem 0.75rem;">
                  <div style="display:flex; justify-content:space-between; font-size:0.82rem; font-weight:700; color:#0B2A4A;">
                    <label for="t2-ind-R">Coil / Load Resistance (R):</label>
                    <span id="t2-ind-R-val" style="color:#16A34A;">10 &Omega;</span>
                  </div>
                  <input type="range" id="t2-ind-R" min="5" max="50" step="5" value="10" style="width:100%;">
                </div>
              </div>
              <div id="t2-ind-readout" style="background:#0B2A4A; color:#F8FAFC; border-radius:8px; padding:0.65rem 0.9rem; margin-bottom:0.65rem; font-size:0.83rem; display:flex; flex-wrap:wrap; justify-content:space-between; gap:0.5rem;"></div>
              <div style="overflow-x:auto;">
                <canvas id="t2-ind-sim-canvas" width="760" height="310" style="width:100%; max-width:760px; height:auto; display:block; margin:0 auto; border-radius:8px; background:#0F172A; border:1px solid #334155;"></canvas>
              </div>
            </div>
          </div>

          <!-- 2.4B CAPACITOR COMPONENT DEEP-DIVE (CONSTRUCTION, EQUATIONS, VISUALS, VIDEO, XC GRAPH & DC/AC LAB) -->
          <div id="sec-2-4-capacitor-intro" style="background:linear-gradient(180deg,#F5F3FF 0%,#FFFFFF 100%); border:1.5px solid #C4B5FD; border-radius:12px; padding:1.1rem 1.15rem; margin-bottom:1.25rem;">
            <h3 style="color:#0B2A4A; margin:0 0 0.45rem; font-size:1.08rem;">🔋 2.4B Capacitor Component Deep-Dive: Construction, Equations, Symbols &amp; Plate Behaviour</h3>
            <p style="margin:0 0 0.75rem; font-size:0.92rem;">Next, we focus on the <strong>capacitor (<em>C</em>)</strong> — the electrical dual of an inductor. A capacitor stores electrical energy in an <strong>electric field</strong> between two conductive plates and opposes any sudden change in <strong>voltage</strong>.</p>

            <!-- Construction + Plate Physics Grid -->
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(290px, 1fr)); gap:0.85rem; margin-bottom:0.9rem;">
              <div style="background:#FFFFFF; border:1px solid #CBD5E1; border-left:4px solid #7C3AED; border-radius:9px; padding:0.8rem 0.95rem;">
                <strong style="color:#0B2A4A; font-size:0.92rem; display:block; margin-bottom:0.35rem;">🔧 How a Capacitor Is Constructed</strong>
                <ul style="margin:0; padding-left:1.15rem; font-size:0.86rem; line-height:1.55;">
                  <li><strong>Two Conductive Plates (Area <em>A</em>):</strong> Thin metal plates or rolled aluminium foils that accumulate equal and opposite electric charges (<em>+Q</em> and <em>&minus;Q</em>).</li>
                  <li><strong>Dielectric Insulator (Permittivity &varepsilon;<sub>r</sub>, Thickness <em>d</em>):</strong>
                    <ul>
                      <li><em>Ceramic (&varepsilon;<sub>r</sub> &approx; 10–1000+):</em> Non-polarised, compact, ideal for high-frequency noise filtering &amp; decoupling.</li>
                      <li><em>Polyester / Polypropylene Film (&varepsilon;<sub>r</sub> &approx; 2.2–3.5):</em> Non-polarised, stable, used in AC motor-run &amp; power factor correction.</li>
                      <li><em>Aluminium Oxide Electrolytic (&varepsilon;<sub>r</sub> &approx; 7–10, ultra-thin d):</em> Very high capacitance (&mu;F–mF) for DC power-supply smoothing; <strong>strictly polarised (+/&minus;)</strong>.</li>
                    </ul>
                  </li>
                  <li><strong>Geometry Factors:</strong> Larger plate area (<em>A</em>) and higher permittivity (&varepsilon;<sub>r</sub>) increase <em>C</em>; smaller spacing (<em>d</em>) increases <em>C</em>.</li>
                </ul>
              </div>
              <div style="background:#FFFFFF; border:1px solid #CBD5E1; border-left:4px solid #0D9488; border-radius:9px; padding:0.8rem 0.95rem;">
                <strong style="color:#0B2A4A; font-size:0.92rem; display:block; margin-bottom:0.35rem;">⚡ What Happens Between the Plates &amp; Frequency Link</strong>
                <ul style="margin:0; padding-left:1.15rem; font-size:0.86rem; line-height:1.55;">
                  <li><strong>Charge &amp; Electric Field Buildup:</strong> Voltage pushes electrons onto the negative plate and pulls them off the positive plate — creating a strong electric field across the dielectric (electrons do <em>not</em> cross the insulator).</li>
                  <li><strong>DC Supply (<em>f</em> = 0 Hz):</strong> At switch-ON, charging current starts high (<em>V/R</em>) and falls exponentially (<em>&tau; = RC</em>) as plate voltage rises to <em>V</em>. Once fully charged, current stops (<em>i = 0 A</em>) &rarr; <strong><em>X<sub>C</sub></em> = &infin; &Omega;</strong> (acts like an <em>open circuit — blocks steady DC</em>).</li>
                  <li><strong>AC Supply (<em>f</em> &gt; 0 Hz):</strong> Reversing AC polarity continuously charges and discharges the plates, so AC current passes through with opposition <strong>Capacitive Reactance (<em>X<sub>C</sub> = 1 / (2&pi;fC)</em>)</strong>.</li>
                  <li><strong>Inverse Frequency Rule:</strong> Higher frequency = <strong>lower</strong> opposition (exact opposite of an inductor), and <strong>current leads voltage</strong>!</li>
                </ul>
              </div>
            </div>

            <!-- Key Equations for Capacitor Component -->
            <div class="formula-grid" style="margin-bottom:0.95rem;">
              <div class="formula-card">
                <div class="formula-label">Physical Capacitance (Construction)</div>
                <div class="formula-math"><var>C</var> = <span class="frac"><span>&varepsilon;<sub>0</sub>&varepsilon;<sub>r</sub><var>A</var></span><span><var>d</var></span></span></div>
                <div class="formula-units"><em>C</em> in Farad (F); &varepsilon;<sub>0</sub> = 8.854&times;10<sup>&minus;12</sup> F/m; <em>A</em> = plate area (m<sup>2</sup>); <em>d</em> = separation (m).</div>
              </div>
              <div class="formula-card">
                <div class="formula-label">Charge &amp; Dynamic Current</div>
                <div class="formula-math"><var>Q</var> = <var>C</var><var>V</var> &nbsp;|&nbsp; <var>i</var><sub>C</sub> = <var>C</var><span class="frac"><span>d<var>v</var></span><span>d<var>t</var></span></span></div>
                <div class="formula-units">1 Farad (F) = 1 Coulomb/Volt (C/V). Faster voltage change &rarr; larger capacitor current.</div>
              </div>
              <div class="formula-card">
                <div class="formula-label">Capacitive Reactance (AC Opposition)</div>
                <div class="formula-math"><var>X</var><sub>C</sub> = <span class="frac"><span>1</span><span>2&pi;<var>f</var><var>C</var></span></span></div>
                <div class="formula-units"><em>X<sub>C</sub></em> in Ohms (&Omega;); <em>f</em> in Hz; <em>C</em> in F. <strong>Inversely</strong> proportional to frequency <em>f</em>.</div>
              </div>
              <div class="formula-card">
                <div class="formula-label">Electric Energy &amp; DC Time Constant</div>
                <div class="formula-math"><var>W</var><sub>C</sub> = &frac12;<var>CV</var><sup>2</sup> &nbsp;|&nbsp; &tau; = <var>RC</var></div>
                <div class="formula-units"><em>W<sub>C</sub></em> in Joules (J); &tau; in seconds (s) — charges to 63.2% of supply voltage in 1&tau;.</div>
              </div>
            </div>

            <!-- Real-World Visuals + IEC Symbols + SI Units SVG -->
            <div class="diagram-frame" style="margin-bottom:0.95rem;">
              <svg viewBox="0 0 780 265" style="width:100%; height:auto; display:block; font-family:system-ui,-apple-system,sans-serif;" role="img" aria-label="Real-world capacitor component visuals, IEC schematic symbols, and SI units">
                <!-- Left Panel: Real-World Physical Capacitor Visuals -->
                <rect x="8" y="8" width="430" height="249" rx="10" fill="#F8FAFC" stroke="#CBD5E1"/>
                <text x="223" y="29" text-anchor="middle" font-size="12" font-weight="800" fill="#0B2A4A">Physical Capacitor Components (Real-World Appearance)</text>

                <!-- 1. Ceramic Disc Capacitor -->
                <rect x="20" y="42" width="196" height="96" rx="8" fill="#FFFFFF" stroke="#E2E8F0"/>
                <text x="118" y="59" text-anchor="middle" font-size="10.5" font-weight="700" fill="#7C3AED">1. Ceramic Disc Capacitor</text>
                <circle cx="118" cy="87" r="19" fill="#F59E0B" stroke="#B45309" stroke-width="2"/>
                <text x="118" y="91" text-anchor="middle" font-size="9" font-weight="800" fill="#78350F">104</text>
                <line x1="110" y1="106" x2="110" y2="122" stroke="#64748B" stroke-width="2.2"/>
                <line x1="126" y1="106" x2="126" y2="122" stroke="#64748B" stroke-width="2.2"/>
                <text x="118" y="133" text-anchor="middle" font-size="9" fill="#475569">Non-polar (pF–nF, RF / decoupling)</text>

                <!-- 2. Polyester Film Box Capacitor -->
                <rect x="228" y="42" width="198" height="96" rx="8" fill="#FFFFFF" stroke="#E2E8F0"/>
                <text x="327" y="59" text-anchor="middle" font-size="10.5" font-weight="700" fill="#7C3AED">2. Film / Polyester Capacitor</text>
                <rect x="299" y="69" width="56" height="34" rx="4" fill="#2563EB" stroke="#1E3A8A" stroke-width="1.8"/>
                <text x="327" y="90" text-anchor="middle" font-size="9" font-weight="800" fill="#FFFFFF">100nF 250V</text>
                <line x1="311" y1="103" x2="311" y2="120" stroke="#64748B" stroke-width="2.2"/>
                <line x1="343" y1="103" x2="343" y2="120" stroke="#64748B" stroke-width="2.2"/>
                <text x="327" y="133" text-anchor="middle" font-size="9" fill="#475569">Non-polar (nF–μF, AC filters)</text>

                <!-- 3. Aluminium Electrolytic Capacitor -->
                <rect x="20" y="148" width="196" height="98" rx="8" fill="#FFFFFF" stroke="#E2E8F0"/>
                <text x="118" y="165" text-anchor="middle" font-size="10.5" font-weight="700" fill="#7C3AED">3. Electrolytic Capacitor (Polar)</text>
                <rect x="96" y="173" width="44" height="44" rx="5" fill="#1E293B" stroke="#0F172A" stroke-width="1.6"/>
                <rect x="128" y="174" width="10" height="42" rx="2" fill="#CBD5E1"/>
                <text x="133" y="191" text-anchor="middle" font-size="10" font-weight="800" fill="#0F172A">−</text>
                <text x="133" y="207" text-anchor="middle" font-size="10" font-weight="800" fill="#0F172A">−</text>
                <text x="111" y="198" text-anchor="middle" font-size="8.5" font-weight="700" fill="#FDE68A">1000μF</text>
                <line x1="108" y1="217" x2="108" y2="233" stroke="#DC2626" stroke-width="2.4"/>
                <line x1="128" y1="217" x2="128" y2="229" stroke="#64748B" stroke-width="2.4"/>
                <text x="98" y="232" font-size="9" font-weight="800" fill="#DC2626">+</text>
                <text x="118" y="242" text-anchor="middle" font-size="8.8" fill="#475569">Polarised (+ longer leg), DC smoothing</text>

                <!-- 4. AC Motor-Run / PFC Cylinder Capacitor -->
                <rect x="228" y="148" width="198" height="98" rx="8" fill="#FFFFFF" stroke="#E2E8F0"/>
                <text x="327" y="165" text-anchor="middle" font-size="10.5" font-weight="700" fill="#7C3AED">4. AC Motor-Run / PFC Capacitor</text>
                <rect x="303" y="178" width="48" height="46" rx="6" fill="#E2E8F0" stroke="#475569" stroke-width="1.8"/>
                <rect x="312" y="170" width="8" height="8" rx="1" fill="#64748B"/>
                <rect x="334" y="170" width="8" height="8" rx="1" fill="#64748B"/>
                <text x="327" y="199" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0B2A4A">20 μF</text>
                <text x="327" y="212" text-anchor="middle" font-size="8" font-weight="700" fill="#1F5FA8">450 VAC</text>
                <text x="327" y="240" text-anchor="middle" font-size="9" fill="#475569">Non-polar AC (motors &amp; PFC banks)</text>

                <!-- Right Panel: IEC/IEEE Symbols & SI Units -->
                <rect x="448" y="8" width="324" height="249" rx="10" fill="#F5F3FF" stroke="#C4B5FD"/>
                <text x="610" y="29" text-anchor="middle" font-size="12" font-weight="800" fill="#0B2A4A">Standard Schematic Symbols &amp; SI Units</text>

                <!-- Non-Polarised Capacitor Symbol -->
                <text x="464" y="62" font-size="10.5" font-weight="700" fill="#0B2A4A">Fixed Capacitor (Non-Polar)</text>
                <line x1="636" y1="58" x2="676" y2="58" stroke="#0B2A4A" stroke-width="2.2"/>
                <line x1="676" y1="45" x2="676" y2="71" stroke="#7C3AED" stroke-width="3"/>
                <line x1="688" y1="45" x2="688" y2="71" stroke="#7C3AED" stroke-width="3"/>
                <line x1="688" y1="58" x2="732" y2="58" stroke="#0B2A4A" stroke-width="2.2"/>

                <!-- Polarised Electrolytic Capacitor Symbol -->
                <text x="464" y="106" font-size="10.5" font-weight="700" fill="#0B2A4A">Polarised (Electrolytic)</text>
                <line x1="636" y1="102" x2="672" y2="102" stroke="#0B2A4A" stroke-width="2.2"/>
                <rect x="672" y="89" width="6" height="26" fill="#FFFFFF" stroke="#0B2A4A" stroke-width="1.8"/>
                <rect x="688" y="89" width="6" height="26" fill="#0B2A4A"/>
                <line x1="694" y1="102" x2="732" y2="102" stroke="#0B2A4A" stroke-width="2.2"/>
                <text x="659" y="96" font-size="12" font-weight="800" fill="#DC2626">+</text>

                <!-- Variable Capacitor Symbol -->
                <text x="464" y="150" font-size="10.5" font-weight="700" fill="#0B2A4A">Variable Capacitor</text>
                <line x1="636" y1="146" x2="676" y2="146" stroke="#0B2A4A" stroke-width="2.2"/>
                <line x1="676" y1="133" x2="676" y2="159" stroke="#7C3AED" stroke-width="3"/>
                <line x1="688" y1="133" x2="688" y2="159" stroke="#7C3AED" stroke-width="3"/>
                <line x1="688" y1="146" x2="732" y2="146" stroke="#0B2A4A" stroke-width="2.2"/>
                <line x1="664" y1="160" x2="704" y2="132" stroke="#DC2626" stroke-width="1.8"/>
                <polygon points="707,130 698,131 702,138" fill="#DC2626"/>

                <!-- Parallel Plate Concept Mini-Note -->
                <text x="464" y="186" font-size="10" font-weight="700" fill="#4C1D95">Dielectric blocks DC electrons; passes AC field!</text>

                <!-- SI Unit Reference Box -->
                <rect x="460" y="201" width="300" height="46" rx="7" fill="#FFFFFF" stroke="#C4B5FD"/>
                <text x="472" y="219" font-size="10" font-weight="800" fill="#0B2A4A">SI Unit: Farad (F)  •  Symbol: C</text>
                <text x="472" y="236" font-size="9.2" fill="#1E293B">1 F = 1 C/V  |  1 mF = 10⁻³ F  |  1 μF = 10⁻⁶ F  |  1 nF = 10⁻⁹ F</text>
              </svg>
              <div class="diagram-caption">Figure 2.2B: Real-world physical capacitor types (ceramic, film, polarised electrolytic, AC motor-run), standard IEC/IEEE circuit symbols, and SI units.</div>
            </div>

            <!-- Short Explainer Video (Authentic Engineering Channel: The Engineering Mindset) -->
            <div style="background:#0F172A; border:2px solid #5B21B6; border-radius:10px; padding:0.9rem; color:#F8FAFC; margin-bottom:1.1rem;">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.55rem;">
                <div>
                  <strong style="color:#E9D5FF; font-size:0.94rem; display:block;">🎬 Short Video Explainer: Capacitors Explained — How Capacitors Work (The Engineering Mindset)</strong>
                  <span style="font-size:0.8rem; color:#CBD5E1;">Visual animation of parallel plates, dielectric electric field, DC charging/blocking, and AC current flow.</span>
                </div>
                <a href="https://www.youtube.com/watch?v=X4EUwTwZ110" target="_blank" rel="noopener noreferrer" style="background:#DC2626; color:#FFFFFF; padding:5px 11px; border-radius:6px; font-size:0.78rem; font-weight:700; text-decoration:none;">▶ Open on YouTube ↗</a>
              </div>
              <div style="position:relative; width:100%; max-width:680px; margin:0 auto; padding-bottom:min(56.25%, 382px); height:0; overflow:hidden; border-radius:8px; background:#000;">
                <iframe src="https://www.youtube.com/embed/X4EUwTwZ110?rel=0" title="Capacitors Explained - The basics how capacitors work working principle" style="position:absolute; top:0; left:0; width:100%; height:100%; border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen loading="lazy"></iframe>
              </div>
            </div>

            <!-- INTERACTIVE CAPACITOR CODE & COMPONENT DECODER -->
            ${formatCapacitorCodeLab('t2cap')}

            <!-- INTERACTIVE LAB 2.4C: CAPACITIVE REACTANCE (XC = 1 / 2*pi*f*C) LIVE GRAPH & OHM CALCULATOR -->
            <div class="sim-box" style="margin-bottom:1.1rem; border-color:#7C3AED;">
              <div class="sim-header">
                <div>
                  <h4 class="sim-title">📈 Interactive Lab 2.4C: Capacitive Reactance (X<sub>C</sub> = 1 / 2&pi;fC) Graph &amp; Ohm Calculator</h4>
                  <p style="margin:0.2rem 0 0; font-size:0.82rem; color:#CBD5E1;">Adjust <strong>Capacitance (&mu;F)</strong> and <strong>Frequency (Hz)</strong> to see how opposition <strong>X<sub>C</sub> (&Omega;)</strong> drops inversely as frequency rises.</p>
                </div>
              </div>
              <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(230px, 1fr)); gap:0.8rem; margin-bottom:0.75rem;">
                <div style="background:#F8FAFC; border:1px solid #CBD5E1; border-radius:8px; padding:0.65rem 0.8rem;">
                  <div style="display:flex; justify-content:space-between; font-size:0.84rem; font-weight:700; color:#0B2A4A;">
                    <label for="t2-xc-C">Capacitance (C):</label>
                    <span id="t2-xc-C-val" style="color:#7C3AED;">100 &mu;F (0.000100 F)</span>
                  </div>
                  <input type="range" id="t2-xc-C" min="10" max="1000" step="10" value="100" style="width:100%; margin:0.35rem 0;">
                  <div style="display:flex; gap:4px; flex-wrap:wrap;">
                    <button type="button" class="sim-btn t2-xc-C-pre" data-val="10" style="padding:2px 7px; font-size:0.73rem;">10 &mu;F</button>
                    <button type="button" class="sim-btn t2-xc-C-pre" data-val="47" style="padding:2px 7px; font-size:0.73rem;">47 &mu;F</button>
                    <button type="button" class="sim-btn t2-xc-C-pre" data-val="100" style="padding:2px 7px; font-size:0.73rem;">100 &mu;F</button>
                    <button type="button" class="sim-btn t2-xc-C-pre" data-val="220" style="padding:2px 7px; font-size:0.73rem;">220 &mu;F</button>
                    <button type="button" class="sim-btn t2-xc-C-pre" data-val="470" style="padding:2px 7px; font-size:0.73rem;">470 &mu;F</button>
                    <button type="button" class="sim-btn t2-xc-C-pre" data-val="1000" style="padding:2px 7px; font-size:0.73rem;">1000 &mu;F</button>
                  </div>
                </div>
                <div style="background:#F8FAFC; border:1px solid #CBD5E1; border-radius:8px; padding:0.65rem 0.8rem;">
                  <div style="display:flex; justify-content:space-between; font-size:0.84rem; font-weight:700; color:#0B2A4A;">
                    <label for="t2-xc-f">Frequency (f):</label>
                    <span id="t2-xc-f-val" style="color:#0D9488;">50 Hz (Malaysia TNB)</span>
                  </div>
                  <input type="range" id="t2-xc-f" min="0" max="200" step="1" value="50" style="width:100%; margin:0.35rem 0;">
                  <div style="display:flex; gap:4px; flex-wrap:wrap;">
                    <button type="button" class="sim-btn t2-xc-f-pre" data-val="0" style="padding:2px 7px; font-size:0.73rem;">0 Hz (DC)</button>
                    <button type="button" class="sim-btn t2-xc-f-pre" data-val="50" style="padding:2px 7px; font-size:0.73rem;">50 Hz</button>
                    <button type="button" class="sim-btn t2-xc-f-pre" data-val="60" style="padding:2px 7px; font-size:0.73rem;">60 Hz</button>
                    <button type="button" class="sim-btn t2-xc-f-pre" data-val="100" style="padding:2px 7px; font-size:0.73rem;">100 Hz</button>
                    <button type="button" class="sim-btn t2-xc-f-pre" data-val="200" style="padding:2px 7px; font-size:0.73rem;">200 Hz</button>
                  </div>
                </div>
              </div>
              <div id="t2-xc-readout" style="background:#0B2A4A; color:#F8FAFC; border-radius:8px; padding:0.65rem 0.9rem; margin-bottom:0.65rem; font-size:0.85rem; display:flex; flex-wrap:wrap; justify-content:space-between; gap:0.5rem;"></div>
              <div style="overflow-x:auto;">
                <canvas id="t2-xc-canvas" width="760" height="260" style="width:100%; max-width:760px; height:auto; display:block; margin:0 auto; border-radius:8px; background:#0F172A; border:1px solid #334155;"></canvas>
              </div>
            </div>

            <!-- INTERACTIVE LAB 2.4D: BASIC CAPACITOR CIRCUIT SIMULATOR (DC vs AC, V & C CONTROLS, CURRENT MOTION & WAVEFORMS) -->
            <div class="sim-box" style="margin-bottom:0; border-color:#0D9488;">
              <div class="sim-header">
                <div>
                  <h4 class="sim-title">⚡ Interactive Lab 2.4D: Basic Capacitor Circuit — DC vs AC Current Motion &amp; Waveforms</h4>
                  <p style="margin:0.2rem 0 0; font-size:0.82rem; color:#CBD5E1;">Set <strong>Supply Type (DC / AC)</strong>, <strong>Voltage (V)</strong>, and <strong>Capacitance (&mu;F)</strong> to observe live plate charging, electric field, current movement, and waveforms.</p>
                </div>
              </div>
              <div style="display:flex; flex-wrap:wrap; align-items:center; gap:0.5rem; margin-bottom:0.75rem;">
                <button type="button" id="t2-cap-mode-dc" class="sim-btn" style="background:#7C3AED; color:#FFFFFF; font-weight:800;">🔋 DC Supply (Charging Transient)</button>
                <button type="button" id="t2-cap-mode-ac" class="sim-btn" style="background:#E2E8F0; color:#0B2A4A; font-weight:800;">⚡ AC Supply (50 Hz Sine Wave)</button>
                <button type="button" id="t2-cap-replay" class="sim-btn" style="background:#0D9488; color:#FFFFFF; font-weight:700;">↻ Replay DC Charging</button>
                <button type="button" id="t2-cap-pause" class="sim-btn" style="background:#334155; color:#FFFFFF; font-weight:700;">⏸ Pause</button>
              </div>
              <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:0.7rem; margin-bottom:0.75rem;">
                <div style="background:#F8FAFC; border:1px solid #CBD5E1; border-radius:8px; padding:0.55rem 0.75rem;">
                  <div style="display:flex; justify-content:space-between; font-size:0.82rem; font-weight:700; color:#0B2A4A;">
                    <label for="t2-cap-V">Supply Voltage (V):</label>
                    <span id="t2-cap-V-val" style="color:#7C3AED;">24 V</span>
                  </div>
                  <input type="range" id="t2-cap-V" min="5" max="240" step="1" value="24" style="width:100%;">
                </div>
                <div style="background:#F8FAFC; border:1px solid #CBD5E1; border-radius:8px; padding:0.55rem 0.75rem;">
                  <div style="display:flex; justify-content:space-between; font-size:0.82rem; font-weight:700; color:#0B2A4A;">
                    <label for="t2-cap-C">Capacitance (C):</label>
                    <span id="t2-cap-C-val" style="color:#0D9488;">100 &mu;F</span>
                  </div>
                  <input type="range" id="t2-cap-C" min="10" max="1000" step="10" value="100" style="width:100%;">
                </div>
                <div style="background:#F8FAFC; border:1px solid #CBD5E1; border-radius:8px; padding:0.55rem 0.75rem;">
                  <div style="display:flex; justify-content:space-between; font-size:0.82rem; font-weight:700; color:#0B2A4A;">
                    <label for="t2-cap-R">Series Resistance (R):</label>
                    <span id="t2-cap-R-val" style="color:#16A34A;">20 &Omega;</span>
                  </div>
                  <input type="range" id="t2-cap-R" min="5" max="200" step="5" value="20" style="width:100%;">
                </div>
              </div>
              <div id="t2-cap-readout" style="background:#0B2A4A; color:#F8FAFC; border-radius:8px; padding:0.65rem 0.9rem; margin-bottom:0.65rem; font-size:0.83rem; display:flex; flex-wrap:wrap; justify-content:space-between; gap:0.5rem;"></div>
              <div style="overflow-x:auto;">
                <canvas id="t2-cap-sim-canvas" width="760" height="310" style="width:100%; max-width:760px; height:auto; display:block; margin:0 auto; border-radius:8px; background:#0F172A; border:1px solid #334155;"></canvas>
              </div>
            </div>
          </div>

          <!-- 2.4C COMBINED R, L & C CIRCUITS DEEP-DIVE (COMPARISON, IMPEDANCE, RESONANCE & INTERACTIVE LAB 2.4E) -->
          <div id="sec-2-4-rlc-intro" style="background:linear-gradient(180deg,#ECFDF5 0%,#FFFFFF 100%); border:1.5px solid #6EE7B7; border-radius:12px; padding:1.1rem 1.15rem; margin-bottom:1.25rem;">
            <h3 style="color:#0B2A4A; margin:0 0 0.45rem; font-size:1.08rem;">🔗 2.4C Combining R, L &amp; C in One Circuit: Impedance (Z), Phase &amp; Resonance</h3>
            <p style="margin:0 0 0.75rem; font-size:0.92rem;">Now that you understand the <strong>inductor (<em>L</em>)</strong> and <strong>capacitor (<em>C</em>)</strong> individually, we combine <strong>Resistor (<em>R</em>)</strong>, <strong>Inductor (<em>L</em>)</strong>, and <strong>Capacitor (<em>C</em>)</strong> into a single AC circuit. Because <em>X<sub>L</sub></em> (+90&deg;) and <em>X<sub>C</sub></em> (&minus;90&deg;) act in <strong>exact opposite phase directions</strong>, they partially cancel each other — and when <em>X<sub>L</sub> = X<sub>C</sub></em>, the circuit hits <strong>Resonance</strong>!</p>

            <!-- R vs L vs C Quick Comparison Table -->
            <div class="eet-table-wrap" style="margin-bottom:0.9rem;">
              <table class="eet-table">
                <thead>
                  <tr>
                    <th>Component</th>
                    <th>Energy Storage</th>
                    <th>DC Steady State (<em>f</em> = 0 Hz)</th>
                    <th>AC Opposition (&Omega;)</th>
                    <th>Phase Rule (<em>CIVIL</em>)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Resistor (<em>R</em>)</strong></td>
                    <td>Dissipates as heat (<em>P = I<sup>2</sup>R</em>)</td>
                    <td>Limits current (<em>I = V/R</em>)</td>
                    <td><em>R</em> (constant, independent of <em>f</em>)</td>
                    <td><em>I</em> and <em>V</em> are <strong>in phase</strong> (<em>&phi; = 0&deg;</em>)</td>
                  </tr>
                  <tr>
                    <td><strong>Inductor (<em>L</em>)</strong></td>
                    <td>Magnetic field (<em>W<sub>L</sub> = &frac12;LI<sup>2</sup></em>)</td>
                    <td><strong>Short circuit</strong> (<em>X<sub>L</sub> = 0 &Omega;</em>)</td>
                    <td><em>X<sub>L</sub> = 2&pi;fL</em> (rises with <em>f</em>)</td>
                    <td><em>V</em> leads <em>I</em> &rarr; <strong><em>I</em> lags <em>V</em> by 90&deg;</strong> (<em>V I L</em>)</td>
                  </tr>
                  <tr>
                    <td><strong>Capacitor (<em>C</em>)</strong></td>
                    <td>Electric field (<em>W<sub>C</sub> = &frac12;CV<sup>2</sup></em>)</td>
                    <td><strong>Open circuit</strong> (<em>X<sub>C</sub> = &infin; &Omega;</em>)</td>
                    <td><em>X<sub>C</sub> = 1/(2&pi;fC)</em> (drops with <em>f</em>)</td>
                    <td><em>I</em> leads <em>V</em> &rarr; <strong><em>I</em> leads <em>V</em> by 90&deg;</strong> (<em>C I V</em>)</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- 4 Key Combined RLC Equations -->
            <div class="formula-grid" style="margin-bottom:0.95rem;">
              <div class="formula-card">
                <div class="formula-label">Total Series RLC Impedance (Z)</div>
                <div class="formula-math"><var>Z</var> = &radic;(<var>R</var><sup>2</sup> + (<var>X</var><sub>L</sub> &minus; <var>X</var><sub>C</sub>)<sup>2</sup>)</div>
                <div class="formula-units"><em>Z</em> in Ohms (&Omega;). Phasor combination of <em>R</em> and net reactance (<em>X<sub>L</sub> &minus; X<sub>C</sub></em>).</div>
              </div>
              <div class="formula-card">
                <div class="formula-label">AC Current, Phase &amp; Power Factor</div>
                <div class="formula-math"><var>I</var> = <span class="frac"><span><var>V</var></span><span><var>Z</var></span></span> &nbsp;|&nbsp; cos &phi; = <span class="frac"><span><var>R</var></span><span><var>Z</var></span></span></div>
                <div class="formula-units">Phase angle: tan &phi; = (<em>X<sub>L</sub> &minus; X<sub>C</sub></em>)/<em>R</em>. Lagging if <em>X<sub>L</sub> &gt; X<sub>C</sub></em>; Leading if <em>X<sub>C</sub> &gt; X<sub>L</sub></em>.</div>
              </div>
              <div class="formula-card">
                <div class="formula-label">Series Voltage Drops (Phasor Sum)</div>
                <div class="formula-math"><var>V</var><sub>S</sub> = &radic;(<var>V</var><sub>R</sub><sup>2</sup> + (<var>V</var><sub>L</sub> &minus; <var>V</var><sub>C</sub>)<sup>2</sup>)</div>
                <div class="formula-units"><em>V<sub>R</sub> = IR</em>, <em>V<sub>L</sub> = IX<sub>L</sub></em>, <em>V<sub>C</sub> = IX<sub>C</sub></em>. Note: <em>V<sub>S</sub> &ne; V<sub>R</sub> + V<sub>L</sub> + V<sub>C</sub></em> arithmetically!</div>
              </div>
              <div class="formula-card">
                <div class="formula-label">Series Resonance Frequency (X<sub>L</sub> = X<sub>C</sub>)</div>
                <div class="formula-math"><var>f</var><sub>r</sub> = <span class="frac"><span>1</span><span>2&pi;&radic;(<var>L</var><var>C</var>)</span></span></div>
                <div class="formula-units">At <em>f = f<sub>r</sub></em>: <em>X<sub>L</sub> = X<sub>C</sub></em>, <em>Z<sub>min</sub> = R</em>, <strong>current peaks</strong>, and <em>PF = 1.0</em> (Unity).</div>
              </div>
            </div>

            <!-- INTERACTIVE LAB 2.4E: COMBINED SERIES R-L-C CIRCUIT & RESONANCE SIMULATOR -->
            <div class="sim-box" style="margin-bottom:0; border-color:#059669;">
              <div class="sim-header">
                <div>
                  <h4 class="sim-title">🎛️ Interactive Lab 2.4E: Series R–L–C Circuit — Current Motion, Impedance Triangle &amp; Resonance Curve</h4>
                  <p style="margin:0.2rem 0 0; font-size:0.82rem; color:#CBD5E1;">Tune <strong>V</strong>, <strong>f</strong>, <strong>R</strong>, <strong>L</strong>, and <strong>C</strong> — or click <strong>🎯 Jump to Resonance (f<sub>r</sub>)</strong> to watch <em>X<sub>L</sub></em> cancel <em>X<sub>C</sub></em> and current surge to maximum!</p>
                </div>
              </div>
              <div style="display:flex; flex-wrap:wrap; align-items:center; gap:0.5rem; margin-bottom:0.75rem;">
                <button type="button" id="t2-rlc-jump-res" class="sim-btn" style="background:#059669; color:#FFFFFF; font-weight:800;">🎯 Jump to Resonance (f = f<sub>r</sub>)</button>
                <button type="button" id="t2-rlc-pre-ind" class="sim-btn" style="background:#FEF3C7; color:#92400E; border:1px solid #F59E0B; font-weight:700;">Inductive (X<sub>L</sub> &gt; X<sub>C</sub>)</button>
                <button type="button" id="t2-rlc-pre-cap" class="sim-btn" style="background:#F3E8FF; color:#6B21A8; border:1px solid #C084FC; font-weight:700;">Capacitive (X<sub>C</sub> &gt; X<sub>L</sub>)</button>
                <button type="button" id="t2-rlc-pause" class="sim-btn" style="background:#334155; color:#FFFFFF; font-weight:700;">⏸ Pause</button>
              </div>
              <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(140px, 1fr)); gap:0.6rem; margin-bottom:0.75rem;">
                <div style="background:#F8FAFC; border:1px solid #CBD5E1; border-radius:8px; padding:0.5rem 0.65rem;">
                  <div style="display:flex; justify-content:space-between; font-size:0.78rem; font-weight:700; color:#0B2A4A;">
                    <label for="t2-rlc-V">V (RMS):</label><span id="t2-rlc-V-val" style="color:#1F5FA8;">230 V</span>
                  </div>
                  <input type="range" id="t2-rlc-V" min="10" max="240" step="5" value="230" style="width:100%;">
                </div>
                <div style="background:#F8FAFC; border:1px solid #CBD5E1; border-radius:8px; padding:0.5rem 0.65rem;">
                  <div style="display:flex; justify-content:space-between; font-size:0.78rem; font-weight:700; color:#0B2A4A;">
                    <label for="t2-rlc-f">Freq (f):</label><span id="t2-rlc-f-val" style="color:#059669;">50 Hz</span>
                  </div>
                  <input type="range" id="t2-rlc-f" min="10" max="200" step="1" value="50" style="width:100%;">
                </div>
                <div style="background:#F8FAFC; border:1px solid #CBD5E1; border-radius:8px; padding:0.5rem 0.65rem;">
                  <div style="display:flex; justify-content:space-between; font-size:0.78rem; font-weight:700; color:#0B2A4A;">
                    <label for="t2-rlc-R">R (&Omega;):</label><span id="t2-rlc-R-val" style="color:#16A34A;">30 &Omega;</span>
                  </div>
                  <input type="range" id="t2-rlc-R" min="5" max="100" step="5" value="30" style="width:100%;">
                </div>
                <div style="background:#F8FAFC; border:1px solid #CBD5E1; border-radius:8px; padding:0.5rem 0.65rem;">
                  <div style="display:flex; justify-content:space-between; font-size:0.78rem; font-weight:700; color:#0B2A4A;">
                    <label for="t2-rlc-L">L (mH):</label><span id="t2-rlc-L-val" style="color:#D97706;">200 mH</span>
                  </div>
                  <input type="range" id="t2-rlc-L" min="10" max="500" step="10" value="200" style="width:100%;">
                </div>
                <div style="background:#F8FAFC; border:1px solid #CBD5E1; border-radius:8px; padding:0.5rem 0.65rem;">
                  <div style="display:flex; justify-content:space-between; font-size:0.78rem; font-weight:700; color:#0B2A4A;">
                    <label for="t2-rlc-C">C (&mu;F):</label><span id="t2-rlc-C-val" style="color:#7C3AED;">50 &mu;F</span>
                  </div>
                  <input type="range" id="t2-rlc-C" min="10" max="500" step="5" value="50" style="width:100%;">
                </div>
              </div>
              <div id="t2-rlc-readout" style="background:#0B2A4A; color:#F8FAFC; border-radius:8px; padding:0.65rem 0.9rem; margin-bottom:0.65rem; font-size:0.82rem; display:flex; flex-wrap:wrap; justify-content:space-between; gap:0.45rem;"></div>
              <div style="overflow-x:auto;">
                <canvas id="t2-rlc-sim-canvas" width="760" height="340" style="width:100%; max-width:760px; height:auto; display:block; margin:0 auto; border-radius:8px; background:#0F172A; border:1px solid #334155;"></canvas>
              </div>
            </div>
          </div>

          <!-- 2.4D PRACTICAL LAB GUIDE: MEASURING TOTAL VOLTAGE, COMPONENT VOLTAGE DROPS & CURRENT (R, L, C & RLC) -->
          <div id="sec-2-4-measure" style="background:linear-gradient(180deg,#FFFBEB 0%,#FFFFFF 100%); border:1.5px solid #FCD34D; border-radius:12px; padding:1.1rem 1.15rem; margin-bottom:1.25rem;">
            <h3 style="color:#0B2A4A; margin:0 0 0.45rem; font-size:1.08rem;">📏 2.4D Practical Measurement Guide: Total Voltage, Component Voltage Drops &amp; Current (R, L, C &amp; R–L–C)</h3>
            <p style="margin:0 0 0.75rem; font-size:0.92rem;">Knowing how to calculate <em>V</em> and <em>I</em> is only half the job — in the workshop/lab you must connect your <strong>Digital Multimeter (DMM)</strong> correctly without blowing the fuse or misreading AC phasor sums.</p>

            <!-- 3 Golden DMM Rules -->
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(230px, 1fr)); gap:0.75rem; margin-bottom:0.9rem;">
              <div style="background:#FFFFFF; border:1px solid #93C5FD; border-left:4px solid #1F5FA8; border-radius:9px; padding:0.7rem 0.85rem; font-size:0.84rem;">
                <strong style="color:#1F5FA8; display:block; margin-bottom:0.25rem;">1. Voltmeter (V) &rarr; ALWAYS IN PARALLEL</strong>
                Touch red &amp; black probes <strong>across</strong> the two terminals of the power supply (for <em>V<sub>T</sub></em>) or across a single component (for voltage drop <em>V<sub>1</sub>, V<sub>2</sub>, V<sub>3</sub></em>). <strong>Do NOT break the circuit!</strong>
              </div>
              <div style="background:#FFFFFF; border:1px solid #86EFAC; border-left:4px solid #16A34A; border-radius:9px; padding:0.7rem 0.85rem; font-size:0.84rem;">
                <strong style="color:#166534; display:block; margin-bottom:0.25rem;">2. Ammeter (A) &rarr; ALWAYS IN SERIES</strong>
                <strong>Open (break) the wire</strong> where you want to measure current, then insert the ammeter probes inline so 100% of the current flows <em>through</em> the meter. <strong>NEVER connect across a supply!</strong>
              </div>
              <div style="background:#FFFFFF; border:1px solid #FCD34D; border-left:4px solid #D97706; border-radius:9px; padding:0.7rem 0.85rem; font-size:0.84rem;">
                <strong style="color:#92400E; display:block; margin-bottom:0.25rem;">3. DC (⎓) vs AC (~) &amp; Phasor Warning</strong>
                Select <strong>V⎓ / A⎓</strong> for DC (R-only) and <strong>V~ / A~ (RMS)</strong> for AC (L, C, or R–L–C). In <strong>combined AC R–L–C</strong>, DMM readings verify by <strong>Pythagoras (phasor sum)</strong>, NOT simple addition!
              </div>
            </div>

            <!-- INTERACTIVE LAB 2.4F: VOLTMETER & AMMETER CONNECTION EXPLORER -->
            <div class="sim-box" style="margin-bottom:0.95rem; border-color:#D97706;">
              <div class="sim-header">
                <div>
                  <h4 class="sim-title">🔌 Interactive Lab 2.4F: DMM Voltmeter &amp; Ammeter Hookup Explorer (4 Topologies &times; R / L / C / R–L–C)</h4>
                  <p style="margin:0.2rem 0 0; font-size:0.82rem; color:#CBD5E1;">Select a <strong>Circuit Topology</strong>, <strong>Component Type</strong>, and <strong>Measurement Mode</strong> to see exact probe connection points and verification equations.</p>
                </div>
              </div>

              <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:0.65rem; margin-bottom:0.75rem;">
                <div style="background:#F8FAFC; border:1px solid #CBD5E1; border-radius:8px; padding:0.55rem 0.7rem;">
                  <div style="font-size:0.76rem; font-weight:800; color:#0B2A4A; margin-bottom:0.35rem;">1. Circuit Topology:</div>
                  <div style="display:flex; flex-wrap:wrap; gap:4px;">
                    <button type="button" class="sim-btn t2-m-topo" data-val="series" style="padding:4px 8px; font-size:0.75rem; background:#1F5FA8; color:#FFF;">Series</button>
                    <button type="button" class="sim-btn t2-m-topo" data-val="parallel" style="padding:4px 8px; font-size:0.75rem; background:#E2E8F0; color:#0B2A4A;">Parallel</button>
                    <button type="button" class="sim-btn t2-m-topo" data-val="sp" style="padding:4px 8px; font-size:0.75rem; background:#E2E8F0; color:#0B2A4A;">Series–Parallel</button>
                    <button type="button" class="sim-btn t2-m-topo" data-val="ps" style="padding:4px 8px; font-size:0.75rem; background:#E2E8F0; color:#0B2A4A;">Parallel–Series</button>
                  </div>
                </div>
                <div style="background:#F8FAFC; border:1px solid #CBD5E1; border-radius:8px; padding:0.55rem 0.7rem;">
                  <div style="font-size:0.76rem; font-weight:800; color:#0B2A4A; margin-bottom:0.35rem;">2. Component Group:</div>
                  <div style="display:flex; flex-wrap:wrap; gap:4px;">
                    <button type="button" class="sim-btn t2-m-comp" data-val="R" style="padding:4px 8px; font-size:0.75rem; background:#16A34A; color:#FFF;">R Only</button>
                    <button type="button" class="sim-btn t2-m-comp" data-val="L" style="padding:4px 8px; font-size:0.75rem; background:#E2E8F0; color:#0B2A4A;">L Only (AC)</button>
                    <button type="button" class="sim-btn t2-m-comp" data-val="C" style="padding:4px 8px; font-size:0.75rem; background:#E2E8F0; color:#0B2A4A;">C Only (AC)</button>
                    <button type="button" class="sim-btn t2-m-comp" data-val="RLC" style="padding:4px 8px; font-size:0.75rem; background:#E2E8F0; color:#0B2A4A;">Combined R–L–C</button>
                  </div>
                </div>
                <div style="background:#F8FAFC; border:1px solid #CBD5E1; border-radius:8px; padding:0.55rem 0.7rem;">
                  <div style="font-size:0.76rem; font-weight:800; color:#0B2A4A; margin-bottom:0.35rem;">3. What to Measure:</div>
                  <div style="display:flex; flex-wrap:wrap; gap:4px;">
                    <button type="button" class="sim-btn t2-m-mode" data-val="all" style="padding:4px 8px; font-size:0.75rem; background:#D97706; color:#FFF;">All (V &amp; A)</button>
                    <button type="button" class="sim-btn t2-m-mode" data-val="vt" style="padding:4px 8px; font-size:0.75rem; background:#E2E8F0; color:#0B2A4A;">Total V<sub>T</sub></button>
                    <button type="button" class="sim-btn t2-m-mode" data-val="vdrop" style="padding:4px 8px; font-size:0.75rem; background:#E2E8F0; color:#0B2A4A;">Voltage Drops</button>
                    <button type="button" class="sim-btn t2-m-mode" data-val="curr" style="padding:4px 8px; font-size:0.75rem; background:#E2E8F0; color:#0B2A4A;">Currents (I)</button>
                  </div>
                </div>
              </div>

              <div style="overflow-x:auto; margin-bottom:0.65rem;">
                <canvas id="t2-meas-canvas" width="760" height="310" style="width:100%; max-width:760px; height:auto; display:block; margin:0 auto; border-radius:8px; background:#0F172A; border:1px solid #334155;"></canvas>
              </div>
              <div id="t2-meas-guide" style="background:#0B2A4A; color:#F8FAFC; border-radius:8px; padding:0.75rem 0.95rem; font-size:0.84rem; line-height:1.55;"></div>
            </div>

            <!-- Complete Quick-Reference Table: 4 Topologies x R/L/C/RLC Verification -->
            <div class="eet-table-wrap">
              <table class="eet-table">
                <thead>
                  <tr>
                    <th>Topology</th>
                    <th>How to Measure Voltage (Voltmeter in Parallel)</th>
                    <th>How to Measure Current (Ammeter in Series)</th>
                    <th>R-Only / L-Only / C-Only Check</th>
                    <th>Combined AC R–L–C Check (Phasor!)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>1. Series</strong></td>
                    <td><em>V<sub>T</sub></em> across supply; <em>V<sub>1</sub>, V<sub>2</sub>, V<sub>3</sub></em> across each component's own two terminals.</td>
                    <td>Break circuit at <strong>any 1 point</strong> &mdash; same current flows everywhere (<em>I<sub>T</sub> = I<sub>1</sub> = I<sub>2</sub> = I<sub>3</sub></em>).</td>
                    <td><em>V<sub>T</sub> = V<sub>1</sub> + V<sub>2</sub> + V<sub>3</sub></em></td>
                    <td><strong><em>V<sub>T</sub> = &radic;(V<sub>R</sub><sup>2</sup> + (V<sub>L</sub> &minus; V<sub>C</sub>)<sup>2</sup>)</em></strong><br><small>(Sum of readings &gt; <em>V<sub>T</sub></em> is normal!)</small></td>
                  </tr>
                  <tr>
                    <td><strong>2. Parallel</strong></td>
                    <td><em>V<sub>T</sub></em> across supply; voltage across every branch is identical (<em>V<sub>T</sub> = V<sub>1</sub> = V<sub>2</sub> = V<sub>3</sub></em>).</td>
                    <td>Break <strong>main line</strong> for <em>I<sub>T</sub></em>; break <strong>each individual branch</strong> separately for <em>I<sub>1</sub>, I<sub>2</sub>, I<sub>3</sub></em>.</td>
                    <td><em>I<sub>T</sub> = I<sub>1</sub> + I<sub>2</sub> + I<sub>3</sub></em></td>
                    <td><strong><em>I<sub>T</sub> = &radic;(I<sub>R</sub><sup>2</sup> + (I<sub>L</sub> &minus; I<sub>C</sub>)<sup>2</sup>)</em></strong><br><small>(<em>I<sub>L</sub></em> &amp; <em>I<sub>C</sub></em> partially cancel!)</small></td>
                  </tr>
                  <tr>
                    <td><strong>3. Series–Parallel</strong></td>
                    <td><em>V<sub>T</sub></em> across supply; <em>V<sub>1</sub></em> across series element; <em>V<sub>P</sub></em> across parallel pair (<em>V<sub>2</sub> = V<sub>3</sub> = V<sub>P</sub></em>).</td>
                    <td>Break main line before 1st element for <em>I<sub>T</sub></em>; break each parallel sub-branch for <em>I<sub>2</sub></em> and <em>I<sub>3</sub></em>.</td>
                    <td><em>V<sub>T</sub> = V<sub>1</sub> + V<sub>P</sub></em><br><em>I<sub>T</sub> = I<sub>2</sub> + I<sub>3</sub></em></td>
                    <td>Vector sum: <strong><em>V<sub>T</sub> = |V<sub>1</sub> + V<sub>P</sub>|</em></strong> &amp; <strong><em>I<sub>T</sub> = |I<sub>2</sub> + I<sub>3</sub>|</em></strong> (use phasor angles!).</td>
                  </tr>
                  <tr>
                    <td><strong>4. Parallel–Series</strong></td>
                    <td><em>V<sub>T</sub></em> across supply (= voltage across each branch); probe each element inside Branch A (<em>V<sub>1</sub>, V<sub>2</sub></em>) &amp; Branch B (<em>V<sub>3</sub>, V<sub>4</sub></em>).</td>
                    <td>Break main supply wire for <em>I<sub>T</sub></em>; break Branch A once for <em>I<sub>A</sub></em> and Branch B once for <em>I<sub>B</sub></em>.</td>
                    <td><em>V<sub>1</sub>+V<sub>2</sub> = V<sub>3</sub>+V<sub>4</sub> = V<sub>T</sub></em><br><em>I<sub>T</sub> = I<sub>A</sub> + I<sub>B</sub></em></td>
                    <td>Within each branch: <strong><em>V<sub>T</sub> = &radic;(V<sub>R</sub><sup>2</sup> + V<sub>X</sub><sup>2</sup>)</em></strong>; total current is phasor sum <strong><em>I<sub>T</sub> = |I<sub>A</sub> + I<sub>B</sub>|</em></strong>.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- REAL-WORLD MODERN APPLICATION: QI WIRELESS SMARTPHONE CHARGING -->
          <div id="sec-2-4-qi-app" style="background:linear-gradient(180deg,#ECFEFF 0%,#FFFFFF 100%); border:1.5px solid #67E8F9; border-radius:12px; padding:1.1rem 1.15rem; margin-bottom:1.25rem;">
            <h3 style="color:#0B2A4A; margin:0 0 0.45rem; font-size:1.08rem;">📱 Modern Engineering Application: How Qi Wireless Smartphone Charging Uses Electromagnetism</h3>
            <p style="margin:0 0 0.75rem; font-size:0.92rem;">Every time you place a smartphone on a <strong>Qi wireless charging pad</strong> (or MagSafe / Qi2 charger), you are operating an <strong>air-core transformer + resonant L–C circuit</strong> right in your hand — transferring up to <strong>15 W</strong> of power across an air gap with zero copper contact!</p>

            <!-- 4-Step Energy Transfer Chain -->
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(175px, 1fr)); gap:0.65rem; margin-bottom:0.9rem;">
              <div style="background:#FFFFFF; border:1px solid #A5F3FC; border-top:4px solid #0891B2; border-radius:8px; padding:0.65rem 0.75rem; font-size:0.82rem;">
                <strong style="color:#0E7490; display:block; margin-bottom:2px;">Step 1: High-Freq AC (Tx Pad)</strong>
                DC USB power (5–9 V) is inverted into <strong>110–205 kHz AC</strong> driving the flat copper <strong>Transmitter Coil (T<sub>x</sub>)</strong> to create a rapidly oscillating magnetic field.
              </div>
              <div style="background:#FFFFFF; border:1px solid #A5F3FC; border-top:4px solid #1F5FA8; border-radius:8px; padding:0.65rem 0.75rem; font-size:0.82rem;">
                <strong style="color:#1F5FA8; display:block; margin-bottom:2px;">Step 2: Mutual Induction</strong>
                The oscillating flux crosses the 3–5 mm air/glass gap and cuts the phone's <strong>Receiver Coil (R<sub>x</sub>)</strong>, inducing AC voltage via <strong>Faraday's Law (<em>e = &minus;N d&Phi;/dt</em>)</strong>.
              </div>
              <div style="background:#FFFFFF; border:1px solid #A5F3FC; border-top:4px solid #7C3AED; border-radius:8px; padding:0.65rem 0.75rem; font-size:0.82rem;">
                <strong style="color:#6D28D9; display:block; margin-bottom:2px;">Step 3: L–C Resonance</strong>
                Tuning capacitors in both T<sub>x</sub> and R<sub>x</sub> match <strong><em>f<sub>r</sub> = 1/(2&pi;&radic;LC)</em></strong>, cancelling reactance so maximum power transfers efficiently across the gap.
              </div>
              <div style="background:#FFFFFF; border:1px solid #A5F3FC; border-top:4px solid #16A34A; border-radius:8px; padding:0.65rem 0.75rem; font-size:0.82rem;">
                <strong style="color:#166534; display:block; margin-bottom:2px;">Step 4: Rectify to DC Battery</strong>
                Inside the phone, a rectifier + smoothing capacitor + regulator converts induced AC into clean <strong>5 V / 9 V DC</strong> to charge the Li-ion battery safely.
              </div>
            </div>

            <!-- INTERACTIVE LAB 2.4G: QI WIRELESS CHARGER SIMULATOR -->
            <div class="sim-box" style="margin-bottom:0.8rem; border-color:#0891B2;">
              <div class="sim-header">
                <div>
                  <h4 class="sim-title">📡 Interactive Lab 2.4G: Qi Wireless Smartphone Charger Explorer (Coupling k, Distance &amp; Eddy Currents)</h4>
                  <p style="margin:0.2rem 0 0; font-size:0.82rem; color:#CBD5E1;">Adjust <strong>Air-Gap Distance</strong>, <strong>Coil Misalignment</strong>, and <strong>Case Material</strong> to see how magnetic coupling <em>k</em> controls wireless charging power.</p>
                </div>
              </div>
              <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:0.65rem; margin-bottom:0.75rem;">
                <div style="background:#F8FAFC; border:1px solid #CBD5E1; border-radius:8px; padding:0.55rem 0.75rem;">
                  <div style="display:flex; justify-content:space-between; font-size:0.8rem; font-weight:700; color:#0B2A4A;">
                    <label for="t2-qi-dist">Air-Gap Distance (d):</label>
                    <span id="t2-qi-dist-val" style="color:#0891B2;">4 mm</span>
                  </div>
                  <input type="range" id="t2-qi-dist" min="1" max="15" step="1" value="4" style="width:100%;">
                </div>
                <div style="background:#F8FAFC; border:1px solid #CBD5E1; border-radius:8px; padding:0.55rem 0.75rem;">
                  <div style="display:flex; justify-content:space-between; font-size:0.8rem; font-weight:700; color:#0B2A4A;">
                    <label for="t2-qi-off">Coil Offset (Misalignment):</label>
                    <span id="t2-qi-off-val" style="color:#1F5FA8;">0 mm (Aligned)</span>
                  </div>
                  <input type="range" id="t2-qi-off" min="0" max="20" step="1" value="0" style="width:100%;">
                </div>
                <div style="background:#F8FAFC; border:1px solid #CBD5E1; border-radius:8px; padding:0.55rem 0.75rem; display:flex; flex-direction:column; justify-content:center; gap:5px;">
                  <span style="font-size:0.78rem; font-weight:800; color:#0B2A4A;">Material Between Coils:</span>
                  <div style="display:flex; gap:5px; flex-wrap:wrap;">
                    <button type="button" id="t2-qi-case-ok" class="sim-btn" style="padding:3px 8px; font-size:0.74rem; background:#16A34A; color:#FFF;">Plastic / Glass</button>
                    <button type="button" id="t2-qi-case-metal" class="sim-btn" style="padding:3px 8px; font-size:0.74rem; background:#E2E8F0; color:#0B2A4A;">⚠️ Metal Coin / Case</button>
                  </div>
                </div>
              </div>
              <div id="t2-qi-readout" style="background:#0B2A4A; color:#F8FAFC; border-radius:8px; padding:0.65rem 0.9rem; margin-bottom:0.65rem; font-size:0.83rem; display:flex; flex-wrap:wrap; justify-content:space-between; gap:0.45rem;"></div>
              <div style="overflow-x:auto;">
                <canvas id="t2-qi-canvas" width="760" height="270" style="width:100%; max-width:760px; height:auto; display:block; margin:0 auto; border-radius:8px; background:#0F172A; border:1px solid #334155;"></canvas>
              </div>
            </div>

            <div style="background:#FFFBEB; border:1px solid #FCD34D; border-left:4px solid #D97706; border-radius:8px; padding:0.65rem 0.85rem; font-size:0.83rem; color:#78350F;">
              <strong>💡 Why Qi2 / MagSafe Uses Magnets &amp; Why Metal Cases Don't Work:</strong>
              (1) A ring of alignment magnets locks the T<sub>x</sub> and R<sub>x</sub> coils directly centered (<em>offset = 0 mm</em>) to maximize mutual inductance <em>M = k&radic;(L<sub>1</sub>L<sub>2</sub>)</em>.
              (2) A solid metal plate or coin between the coils intercepts the alternating magnetic field and generates circulating <strong>eddy currents</strong> (just like an induction cooker!), causing dangerous heat — modern Qi pads detect this via <strong>Foreign Object Detection (FOD)</strong> and shut off power automatically.
            </div>
          </div>

          <!-- REAL-WORLD APPLICATION 2: INTERACTIVE DESK FAN MOTOR & SPEED CONTROL (OFF / 1 / 2 / 3) -->
          <div id="sec-2-4-deskfan-app" style="background:linear-gradient(180deg,#EFF6FF 0%,#FFFFFF 100%); border:1.5px solid #93C5FD; border-radius:12px; padding:1.1rem 1.2rem; margin:1.35rem 0;">
            <h3 style="color:#0B2A4A; margin:0 0 0.45rem; font-size:1.1rem;">🌀 Real-World Application: How a 3-Speed Desk Fan Motor Works (Inductors + Run Capacitor)</h3>
            <p style="margin:0 0 0.75rem; font-size:0.9rem; color:#334155;">A standard Malaysian <strong>230 V AC (50 Hz)</strong> desk fan is a live classroom demonstration of <strong>Topic 2.4 Inductors &amp; Capacitors working together</strong>: tapped <strong>inductive choke windings (<em>X<sub>L</sub> = 2&pi;fL</em>)</strong> control speed with minimal heat loss, while a <strong>1.5 &mu;F run capacitor (<em>C<sub>run</sub></em>)</strong> creates the 90&deg; phase shift needed to spin the rotor!</p>

            <div class="sim-box" style="margin-bottom:0; border-color:#1F5FA8;">
              <div class="sim-header">
                <div>
                  <h4 class="sim-title">🌀 Interactive Lab 2.4H: Desk Fan Push-Button Speed Control (OFF / 1 / 2 / 3) &amp; Internal Motor Circuit</h4>
                  <p style="margin:0.2rem 0 0; font-size:0.82rem; color:#CBD5E1;">Press <strong>OFF, 1, 2, or 3</strong> (below or directly on the fan base) to trace how current routes through the tapped choke coils &amp; run capacitor.</p>
                </div>
              </div>

              <!-- Tactile Speed Buttons & Capacitor Fault Demo Toggle -->
              <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.6rem; margin-bottom:0.8rem;">
                <div style="display:flex; flex-wrap:wrap; gap:0.45rem;" role="group" aria-label="Desk Fan Speed Buttons">
                  <button type="button" class="sim-btn t2-fan-btn" data-speed="0" style="background:#DC2626; color:#FFFFFF; font-weight:800; padding:7px 14px;">⏹ 0 — OFF</button>
                  <button type="button" class="sim-btn t2-fan-btn" data-speed="1" style="background:#E2E8F0; color:#0B2A4A; font-weight:800; padding:7px 14px;">1 — LOW (2 Chokes)</button>
                  <button type="button" class="sim-btn t2-fan-btn" data-speed="2" style="background:#E2E8F0; color:#0B2A4A; font-weight:800; padding:7px 14px;">2 — MEDIUM (1 Choke)</button>
                  <button type="button" class="sim-btn t2-fan-btn active" data-speed="3" style="background:#0B2A4A; color:#FFE6A8; font-weight:800; padding:7px 14px;">3 — HIGH (Direct)</button>
                </div>
                <label style="display:inline-flex; align-items:center; gap:0.45rem; background:#FEF2F2; border:1.5px solid #FCA5A5; color:#991B1B; padding:5px 11px; border-radius:8px; font-size:0.82rem; font-weight:800; cursor:pointer;">
                  <input type="checkbox" id="t2-fan-cap-fault">
                  <span>🧪 Fault Demo: Dead Run Capacitor (C<sub>run</sub> Open)</span>
                </label>
              </div>

              <!-- Live Dual-Panel Desk Fan + Internal Motor Circuit Canvas -->
              <div style="overflow-x:auto; margin-bottom:0.75rem;">
                <canvas id="t2-fan-canvas" width="840" height="390" style="width:100%; max-width:840px; height:auto; display:block; margin:0 auto; border-radius:10px; background:#0F172A; border:1.5px solid #334155; cursor:pointer;"></canvas>
              </div>

              <!-- Live Engineering Telemetry Readout -->
              <div id="t2-fan-readout" class="sim-output" style="margin-top:0;"></div>

              <!-- Classroom Engineering Takeaway -->
              <div style="background:#FFFBEB; border:1px solid #FDE68A; border-left:4px solid #D97706; border-radius:8px; padding:0.7rem 0.9rem; margin-top:0.8rem; font-size:0.84rem; color:#78350F; line-height:1.55;">
                <strong>💡 Why Does a Desk Fan Use Tapped Inductor Coils Instead of Resistors?</strong>
                In AC circuits, an inductor limits current using <strong>inductive reactance (<em>X<sub>L</sub> = 2&pi;fL</em>)</strong>, which stores and returns magnetic energy every cycle instead of burning it away as heat (<em>P = I&sup2;R</em>). Adding more choke coils in series increases <em>X<sub>L</sub></em> &rarr; reduces current <em>I</em> &rarr; slows the fan smoothly! Meanwhile, if the <strong>1.5 &mu;F run capacitor</strong> fails (try the Fault Demo above!), the auxiliary winding loses its 90&deg; phase shift and the fan only hums without spinning.
              </div>
            </div>
          </div>

          <ul>
            <li><strong>2.4.1 Self-Inductance (<em>L</em>):</strong> Property of a coil to oppose current changes in itself by inducing a back-EMF: <em>e = &minus;L (dI/dt)</em>.</li>
            <li><strong>2.4.2 Mutual Inductance (<em>M</em>):</strong> Changing current in Coil 1 induces EMF in nearby Coil 2: <em>M = k&radic;(L<sub>1</sub>L<sub>2</sub>)</em> (transformer principle).</li>
            <li><strong>2.4.3–2.4.5 Construction:</strong>
              <ul>
                <li><em>Inductor:</em> Insulated copper wire wound around an air, ferrite, or laminated iron core.</li>
                <li><em>Transformer:</em> Primary (<em>N<sub>1</sub></em>) and secondary (<em>N<sub>2</sub></em>) windings magnetically coupled via a laminated silicon-steel core (reduces eddy current losses).</li>
                <li><em>Capacitor:</em> Two conductive plates separated by a dielectric insulator (ceramic, polyester, electrolytic): <em>C = &varepsilon;<sub>0</sub>&varepsilon;<sub>r</sub>A / d</em>.</li>
              </ul>
            </li>
          </ul>

          <div class="formula-grid">
            <div class="formula-card">
              <div class="formula-label">Stored Energy (2.4.6)</div>
              <div class="formula-math"><var>W</var><sub>L</sub> = &frac12;<var>LI</var><sup>2</sup> &nbsp;|&nbsp; <var>W</var><sub>C</sub> = &frac12;<var>CV</var><sup>2</sup></div>
              <div class="formula-units">Energy in Joules (J); <em>L</em> in H, <em>I</em> in A, <em>C</em> in F, <em>V</em> in V.</div>
            </div>
            <div class="formula-card">
              <div class="formula-label">Series &amp; Parallel L and C (2.4.7)</div>
              <div class="formula-math"><var>L</var><sub>S</sub> = <var>L</var><sub>1</sub>+<var>L</var><sub>2</sub> &nbsp;|&nbsp; <var>C</var><sub>P</sub> = <var>C</var><sub>1</sub>+<var>C</var><sub>2</sub></div>
              <div class="formula-units">Inductors follow resistor rules; Capacitors are the <strong>exact opposite</strong> (parallel adds, series is reciprocal).</div>
            </div>
            <div class="formula-card">
              <div class="formula-label">Ideal Transformer &amp; EMF (2.4.8)</div>
              <div class="formula-math"><span class="frac"><span><var>V</var><sub>1</sub></span><span><var>V</var><sub>2</sub></span></span> = <span class="frac"><span><var>N</var><sub>1</sub></span><span><var>N</var><sub>2</sub></span></span> = <span class="frac"><span><var>I</var><sub>2</sub></span><span><var>I</var><sub>1</sub></span></span></div>
              <div class="formula-units">EMF equation: <em>E = 4.44 f N &Phi;<sub>m</sub></em> (V).</div>
            </div>
          </div>

          ${formatWorkedExample({
            id: "we-2-1",
            title: "Energy Stored in an Inductor & Capacitor",
            level: "Basic",
            problem: "Calculate the energy stored in (a) a 50 mH inductor carrying 4.0 A, and (b) a 1000 &mu;F smoothing capacitor charged to 24 V.",
            given: "(a) <em>L</em> = 50 mH = 0.050 H, <em>I</em> = 4.0 A<br>(b) <em>C</em> = 1000 &mu;F = 1.0 &times; 10<sup>&minus;3</sup> F, <em>V</em> = 24 V",
            required: "Stored energy <em>W<sub>L</sub></em> and <em>W<sub>C</sub></em> (in Joules)",
            formula: "<em>W<sub>L</sub> = &frac12; L I<sup>2</sup></em><br><em>W<sub>C</sub> = &frac12; C V<sup>2</sup></em>",
            steps: [
              calcStep('Step 1 (a) — Magnetic Energy Stored in Inductor (W<sub>L</sub>)', 'Convert mH to H first (milli m = &times;10<sup>&minus;3</sup>), then substitute into W<sub>L</sub> = &frac12;LI<sup>2</sup>.', [
                'L = 50 mH = 50 &times; 10<sup>&minus;3</sup> H',
                'W<sub>L</sub> = &frac12; &times; L &times; I<sup>2</sup>',
                'W<sub>L</sub> = 0.5 &times; (50 &times; 10<sup>&minus;3</sup> H) &times; (4.0 A)<sup>2</sup>',
                'W<sub>L</sub> = (0.5 &times; 50 &times; 16) &times; 10<sup>&minus;3</sup> J',
                'W<sub>L</sub> = 400 &times; 10<sup>&minus;3</sup> J',
                'W<sub>L</sub> = 0.40 J'
              ]),
              calcStep('Step 2 (b) — Electric Energy Stored in Capacitor (W<sub>C</sub>)', 'Convert &mu;F to F first (micro &mu; = &times;10<sup>&minus;6</sup>), then substitute into W<sub>C</sub> = &frac12;CV<sup>2</sup>.', [
                'C = 1000 &mu;F = 1000 &times; 10<sup>&minus;6</sup> F = 1.0 &times; 10<sup>&minus;3</sup> F',
                'W<sub>C</sub> = &frac12; &times; C &times; V<sup>2</sup>',
                'W<sub>C</sub> = 0.5 &times; (1.0 &times; 10<sup>&minus;3</sup> F) &times; (24 V)<sup>2</sup>',
                'W<sub>C</sub> = (0.5 &times; 1.0 &times; 576) &times; 10<sup>&minus;3</sup> J',
                'W<sub>C</sub> = 288 &times; 10<sup>&minus;3</sup> J',
                'W<sub>C</sub> = 0.288 J'
              ])
            ].join(''),
            answer: "W<sub>L</sub> = 0.40 J | W<sub>C</sub> = 0.288 J",
            interpretation: "Even a small 1000 &mu;F capacitor stores appreciable energy; high-voltage power-supply capacitors must always be safely discharged before servicing."
          })}

          <!-- 2.4.7A INDUCTOR (L) CIRCUITS -->
          <h3 id="sec-2-4-inductor" style="color:#0B2A4A; margin:1.4rem 0 0.55rem;">2.4.7A Inductor (L) Circuits: Series, Parallel, Series–Parallel &amp; Parallel–Series <span class="auth-badge badge-official">Official Syllabus</span></h3>
          <p>An <strong>inductor (<em>L</em>)</strong> stores energy in a magnetic field (<em>W<sub>L</sub> = &frac12; L I<sup>2</sup></em>) and opposes changes in current (<em>v<sub>L</sub> = L di/dt</em>). Assuming <strong>non-coupled inductors</strong> (no mutual inductance between coils, <em>M = 0</em>), inductors combine using the <strong>exact same mathematical rules as resistors</strong>: series inductances add directly, while parallel inductances combine reciprocally.</p>

          <!-- 4-Panel Inductor Circuit Topologies SVG -->
          <div class="diagram-frame">
            <svg viewBox="0 0 740 245" width="740" height="245" role="img" aria-label="Inductor Series, Parallel, Series-Parallel, and Parallel-Series Circuits">
              <!-- Panel 1: SERIES L -->
              <rect x="6" y="8" width="174" height="229" rx="8" fill="#F8FBFE" stroke="#C9D3E0"/>
              <text x="93" y="27" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0B2A4A">1. SERIES (L)</text>
              <line x1="16" y1="96" x2="28" y2="96" stroke="#0B2A4A" stroke-width="2"/>
              <path d="M28 96 A5 5 0 0 1 38 96 A5 5 0 0 1 48 96 A5 5 0 0 1 58 96" fill="none" stroke="#1F5FA8" stroke-width="2.2"/>
              <text x="43" y="82" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2A4A">L1</text>
              <line x1="58" y1="96" x2="74" y2="96" stroke="#0B2A4A" stroke-width="2"/>
              <path d="M74 96 A5 5 0 0 1 84 96 A5 5 0 0 1 94 96 A5 5 0 0 1 104 96" fill="none" stroke="#1F5FA8" stroke-width="2.2"/>
              <text x="89" y="82" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2A4A">L2</text>
              <line x1="104" y1="96" x2="120" y2="96" stroke="#0B2A4A" stroke-width="2"/>
              <path d="M120 96 A5 5 0 0 1 130 96 A5 5 0 0 1 140 96 A5 5 0 0 1 150 96" fill="none" stroke="#1F5FA8" stroke-width="2.2"/>
              <text x="135" y="82" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2A4A">L3</text>
              <line x1="150" y1="96" x2="168" y2="96" stroke="#0B2A4A" stroke-width="2"/>
              <circle cx="16" cy="96" r="3" fill="#0B2A4A"/><circle cx="168" cy="96" r="3" fill="#0B2A4A"/>
              <text x="93" y="165" text-anchor="middle" font-size="10" font-weight="700" fill="#1F5FA8">Same Current (I)</text>
              <text x="93" y="185" text-anchor="middle" font-size="10" fill="#0B2A4A">L_T = L1 + L2 + L3</text>
              <text x="93" y="204" text-anchor="middle" font-size="9.5" fill="#4A5B70">v_T = v1 + v2 + v3</text>
              <text x="93" y="222" text-anchor="middle" font-size="9" fill="#5B6675">L_T &gt; largest inductor</text>

              <!-- Panel 2: PARALLEL L -->
              <rect x="190" y="8" width="174" height="229" rx="8" fill="#F8FBFE" stroke="#C9D3E0"/>
              <text x="277" y="27" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0B2A4A">2. PARALLEL (L)</text>
              <line x1="202" y1="96" x2="224" y2="96" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="224" y1="58" x2="224" y2="134" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="328" y1="58" x2="328" y2="134" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="328" y1="96" x2="352" y2="96" stroke="#0B2A4A" stroke-width="2"/>
              <!-- Branch 1 -->
              <line x1="224" y1="58" x2="254" y2="58" stroke="#0B2A4A" stroke-width="1.8"/>
              <path d="M254 58 A5 5 0 0 1 264 58 A5 5 0 0 1 274 58 A5 5 0 0 1 284 58 A5 5 0 0 1 294 58" fill="none" stroke="#B7791F" stroke-width="2.2"/>
              <line x1="294" y1="58" x2="328" y2="58" stroke="#0B2A4A" stroke-width="1.8"/>
              <text x="274" y="48" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2A4A">L1</text>
              <!-- Branch 2 -->
              <line x1="224" y1="96" x2="254" y2="96" stroke="#0B2A4A" stroke-width="1.8"/>
              <path d="M254 96 A5 5 0 0 1 264 96 A5 5 0 0 1 274 96 A5 5 0 0 1 284 96 A5 5 0 0 1 294 96" fill="none" stroke="#B7791F" stroke-width="2.2"/>
              <line x1="294" y1="96" x2="328" y2="96" stroke="#0B2A4A" stroke-width="1.8"/>
              <text x="274" y="86" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2A4A">L2</text>
              <!-- Branch 3 -->
              <line x1="224" y1="134" x2="254" y2="134" stroke="#0B2A4A" stroke-width="1.8"/>
              <path d="M254 134 A5 5 0 0 1 264 134 A5 5 0 0 1 274 134 A5 5 0 0 1 284 134 A5 5 0 0 1 294 134" fill="none" stroke="#B7791F" stroke-width="2.2"/>
              <line x1="294" y1="134" x2="328" y2="134" stroke="#0B2A4A" stroke-width="1.8"/>
              <text x="274" y="124" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2A4A">L3</text>
              <circle cx="224" cy="96" r="3" fill="#0B2A4A"/><circle cx="328" cy="96" r="3" fill="#0B2A4A"/>
              <text x="277" y="165" text-anchor="middle" font-size="10" font-weight="700" fill="#1F5FA8">Same Voltage (v)</text>
              <text x="277" y="185" text-anchor="middle" font-size="10" fill="#0B2A4A">1/L_T = 1/L1 + 1/L2 + 1/L3</text>
              <text x="277" y="204" text-anchor="middle" font-size="9.5" fill="#4A5B70">i_T = i1 + i2 + i3</text>
              <text x="277" y="222" text-anchor="middle" font-size="9" fill="#5B6675">L_T &lt; smallest inductor</text>

              <!-- Panel 3: SERIES-PARALLEL L -->
              <rect x="374" y="8" width="174" height="229" rx="8" fill="#F8FBFE" stroke="#C9D3E0"/>
              <text x="461" y="27" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0B2A4A">3. SERIES–PARALLEL (L)</text>
              <line x1="382" y1="96" x2="394" y2="96" stroke="#0B2A4A" stroke-width="2"/>
              <path d="M394 96 A5 5 0 0 1 404 96 A5 5 0 0 1 414 96 A5 5 0 0 1 424 96" fill="none" stroke="#1F5FA8" stroke-width="2.2"/>
              <text x="409" y="82" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2A4A">L1</text>
              <line x1="424" y1="96" x2="444" y2="96" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="444" y1="66" x2="444" y2="126" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="524" y1="66" x2="524" y2="126" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="524" y1="96" x2="540" y2="96" stroke="#0B2A4A" stroke-width="2"/>
              <!-- L2 top -->
              <line x1="444" y1="66" x2="464" y2="66" stroke="#0B2A4A" stroke-width="1.8"/>
              <path d="M464 66 A5 5 0 0 1 474 66 A5 5 0 0 1 484 66 A5 5 0 0 1 494 66" fill="none" stroke="#B7791F" stroke-width="2.2"/>
              <line x1="494" y1="66" x2="524" y2="66" stroke="#0B2A4A" stroke-width="1.8"/>
              <text x="479" y="55" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2A4A">L2</text>
              <!-- L3 bottom -->
              <line x1="444" y1="126" x2="464" y2="126" stroke="#0B2A4A" stroke-width="1.8"/>
              <path d="M464 126 A5 5 0 0 1 474 126 A5 5 0 0 1 484 126 A5 5 0 0 1 494 126" fill="none" stroke="#B7791F" stroke-width="2.2"/>
              <line x1="494" y1="126" x2="524" y2="126" stroke="#0B2A4A" stroke-width="1.8"/>
              <text x="479" y="115" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2A4A">L3</text>
              <circle cx="444" cy="96" r="3" fill="#0B2A4A"/><circle cx="524" cy="96" r="3" fill="#0B2A4A"/>
              <text x="461" y="165" text-anchor="middle" font-size="10" font-weight="700" fill="#1F5FA8">L1 + (L2 || L3)</text>
              <text x="461" y="185" text-anchor="middle" font-size="10" fill="#0B2A4A">L_P = (L2&times;L3)/(L2+L3)</text>
              <text x="461" y="204" text-anchor="middle" font-size="9.5" fill="#4A5B70">L_T = L1 + L_P</text>
              <text x="461" y="222" text-anchor="middle" font-size="9" fill="#5B6675">Solve parallel, then add L1</text>

              <!-- Panel 4: PARALLEL-SERIES L -->
              <rect x="558" y="8" width="176" height="229" rx="8" fill="#F8FBFE" stroke="#C9D3E0"/>
              <text x="646" y="27" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0B2A4A">4. PARALLEL–SERIES (L)</text>
              <line x1="566" y1="96" x2="580" y2="96" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="580" y1="66" x2="580" y2="126" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="712" y1="66" x2="712" y2="126" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="712" y1="96" x2="726" y2="96" stroke="#0B2A4A" stroke-width="2"/>
              <!-- Branch A: L1 + L2 -->
              <line x1="580" y1="66" x2="594" y2="66" stroke="#0B2A4A" stroke-width="1.8"/>
              <path d="M594 66 A5 5 0 0 1 604 66 A5 5 0 0 1 614 66 A5 5 0 0 1 624 66" fill="none" stroke="#1F5FA8" stroke-width="2"/>
              <line x1="624" y1="66" x2="652" y2="66" stroke="#0B2A4A" stroke-width="1.8"/>
              <path d="M652 66 A5 5 0 0 1 662 66 A5 5 0 0 1 672 66 A5 5 0 0 1 682 66" fill="none" stroke="#1F5FA8" stroke-width="2"/>
              <line x1="682" y1="66" x2="712" y2="66" stroke="#0B2A4A" stroke-width="1.8"/>
              <text x="609" y="55" text-anchor="middle" font-size="9" font-weight="700" fill="#0B2A4A">L1</text>
              <text x="667" y="55" text-anchor="middle" font-size="9" font-weight="700" fill="#0B2A4A">L2</text>
              <!-- Branch B: L3 + L4 -->
              <line x1="580" y1="126" x2="594" y2="126" stroke="#0B2A4A" stroke-width="1.8"/>
              <path d="M594 126 A5 5 0 0 1 604 126 A5 5 0 0 1 614 126 A5 5 0 0 1 624 126" fill="none" stroke="#B7791F" stroke-width="2"/>
              <line x1="624" y1="126" x2="652" y2="126" stroke="#0B2A4A" stroke-width="1.8"/>
              <path d="M652 126 A5 5 0 0 1 662 126 A5 5 0 0 1 672 126 A5 5 0 0 1 682 126" fill="none" stroke="#B7791F" stroke-width="2"/>
              <line x1="682" y1="126" x2="712" y2="126" stroke="#0B2A4A" stroke-width="1.8"/>
              <text x="609" y="115" text-anchor="middle" font-size="9" font-weight="700" fill="#0B2A4A">L3</text>
              <text x="667" y="115" text-anchor="middle" font-size="9" font-weight="700" fill="#0B2A4A">L4</text>
              <circle cx="580" cy="96" r="3" fill="#0B2A4A"/><circle cx="712" cy="96" r="3" fill="#0B2A4A"/>
              <text x="646" y="165" text-anchor="middle" font-size="10" font-weight="700" fill="#1F5FA8">(L1+L2) || (L3+L4)</text>
              <text x="646" y="185" text-anchor="middle" font-size="10" fill="#0B2A4A">L_A = L1+L2, L_B = L3+L4</text>
              <text x="646" y="204" text-anchor="middle" font-size="9.5" fill="#4A5B70">L_T = (L_A&times;L_B)/(L_A+L_B)</text>
              <text x="646" y="222" text-anchor="middle" font-size="9" fill="#5B6675">Add branches, then parallel</text>
            </svg>
            <div class="diagram-caption">Figure 2.3: Four fundamental non-coupled Inductor (L) circuit topologies — Series, Parallel, Series–Parallel, and Parallel–Series.</div>
          </div>

          <div class="eet-table-wrap">
            <table class="eet-table">
              <thead>
                <tr><th>Inductor Circuit Type</th><th>Key Concept (Non-Coupled, <em>M = 0</em>)</th><th>Equivalent Inductance (<em>L<sub>T</sub></em>)</th><th>Current, Voltage &amp; Energy Equations</th></tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>1. Series (L)</strong></td>
                  <td>Single path; same current flows through all coils, total induced voltage adds.</td>
                  <td><em>L<sub>T</sub> = L<sub>1</sub> + L<sub>2</sub> + &hellip; + L<sub>n</sub></em></td>
                  <td><em>i<sub>T</sub> = i<sub>1</sub> = i<sub>2</sub> = i<sub>3</sub></em> | <em>v<sub>T</sub> = v<sub>1</sub> + v<sub>2</sub> + v<sub>3</sub></em><br><em>W<sub>L</sub> = &frac12; L<sub>T</sub> I<sup>2</sup></em></td>
                </tr>
                <tr>
                  <td><strong>2. Parallel (L)</strong></td>
                  <td>Shared nodes; same voltage across every coil, branch currents add.</td>
                  <td><em>1/L<sub>T</sub> = 1/L<sub>1</sub> + 1/L<sub>2</sub> + &hellip; + 1/L<sub>n</sub></em><br>2 coils: <em>L<sub>T</sub> = (L<sub>1</sub>L<sub>2</sub>)/(L<sub>1</sub>+L<sub>2</sub>)</em></td>
                  <td><em>v<sub>T</sub> = v<sub>1</sub> = v<sub>2</sub> = v<sub>3</sub></em> | <em>i<sub>T</sub> = i<sub>1</sub> + i<sub>2</sub> + i<sub>3</sub></em><br><em>L<sub>T</sub></em> is always &lt; smallest coil</td>
                </tr>
                <tr>
                  <td><strong>3. Series–Parallel (L)</strong></td>
                  <td>Series inductor <em>L<sub>1</sub></em> feeding parallel branch <em>L<sub>2</sub> &parallel; L<sub>3</sub></em>.</td>
                  <td>1. <em>L<sub>P</sub> = (L<sub>2</sub>L<sub>3</sub>)/(L<sub>2</sub>+L<sub>3</sub>)</em><br>2. <em>L<sub>T</sub> = L<sub>1</sub> + L<sub>P</sub></em></td>
                  <td>Simplify parallel group first, then add series inductor directly.</td>
                </tr>
                <tr>
                  <td><strong>4. Parallel–Series (L)</strong></td>
                  <td>Parallel branches where each branch contains inductors in series.</td>
                  <td>1. <em>L<sub>A</sub> = L<sub>1</sub> + L<sub>2</sub></em>; <em>L<sub>B</sub> = L<sub>3</sub> + L<sub>4</sub></em><br>2. <em>L<sub>T</sub> = (L<sub>A</sub>L<sub>B</sub>)/(L<sub>A</sub>+L<sub>B</sub>)</em></td>
                  <td>Sum inductors along each series branch first, then combine branches in parallel.</td>
                </tr>
              </tbody>
            </table>
          </div>

          ${formatWorkedExample({
            id: "we-2-l-series",
            title: "Inductor Case 1 — Series Inductor Circuit",
            level: "Basic",
            diagram: svgSeries({
              title: "SERIES INDUCTOR CIRCUIT (NON-COUPLED, I = 2.0 A)",
              source: { type: 'term', label: 'L_T = ?', sub: 'I = 2.0 A' },
              currentLabel: 'I = 2.0 A',
              comps: [
                { type: 'L', label: 'L1', val: '15 mH' },
                { type: 'L', label: 'L2', val: '25 mH' },
                { type: 'L', label: 'L3', val: '60 mH' }
              ],
              caption: "Schematic: Three non-coupled inductors L<sub>1</sub> = 15 mH, L<sub>2</sub> = 25 mH, L<sub>3</sub> = 60 mH connected in series carrying I = 2.0 A."
            }),
            problem: "Three non-coupled inductors L<sub>1</sub> = 15 mH, L<sub>2</sub> = 25 mH, and L<sub>3</sub> = 60 mH are connected in series and carry a steady current of I = 2.0 A. Calculate (a) total inductance L<sub>T</sub> and (b) total magnetic energy stored W<sub>L</sub>.",
            given: "<em>L<sub>1</sub></em> = 15 mH, <em>L<sub>2</sub></em> = 25 mH, <em>L<sub>3</sub></em> = 60 mH, <em>I</em> = 2.0 A",
            required: "(a) <em>L<sub>T</sub></em> (mH and H), (b) <em>W<sub>L</sub></em> (J)",
            formula: "<em>L<sub>T</sub> = L<sub>1</sub> + L<sub>2</sub> + L<sub>3</sub></em> | <em>W<sub>L</sub> = &frac12; L<sub>T</sub> I<sup>2</sup></em>",
            steps: [
              calcStep('Step 1 (a) — Total Series Inductance (L<sub>T</sub>)', 'Add non-coupled series inductances directly, then convert mH &rarr; H (&times;10<sup>&minus;3</sup>).', [
                'L<sub>T</sub> = L<sub>1</sub> + L<sub>2</sub> + L<sub>3</sub>',
                'L<sub>T</sub> = 15 mH + 25 mH + 60 mH',
                'L<sub>T</sub> = 100 mH',
                'L<sub>T</sub> = 100 &times; 10<sup>&minus;3</sup> H = 0.100 H'
              ]),
              calcStep('Step 2 (b) — Total Magnetic Energy Stored (W<sub>L</sub>)', 'Substitute L<sub>T</sub> in Henrys (H) and current in Amperes (A) so energy is in Joules.', [
                'W<sub>L</sub> = &frac12; &times; L<sub>T</sub> &times; I<sup>2</sup>',
                'W<sub>L</sub> = 0.5 &times; (100 &times; 10<sup>&minus;3</sup> H) &times; (2.0 A)<sup>2</sup>',
                'W<sub>L</sub> = (0.5 &times; 100 &times; 4.0) &times; 10<sup>&minus;3</sup> J',
                'W<sub>L</sub> = 200 &times; 10<sup>&minus;3</sup> J',
                'W<sub>L</sub> = 0.20 J'
              ])
            ].join(''),
            answer: "L<sub>T</sub> = 100 mH (0.100 H) | W<sub>L</sub> = 0.20 J",
            interpretation: "Connecting inductors in series increases total inductance directly, useful in power-supply filter chokes where higher inductance is needed to smooth current ripple."
          })}

          ${formatWorkedExample({
            id: "we-2-l-parallel",
            title: "Inductor Case 2 — Parallel Inductor Circuit",
            level: "Basic",
            diagram: svgParallel({
              title: "PARALLEL INDUCTOR CIRCUIT (NON-COUPLED)",
              source: { type: 'term', label: 'L_T = ?', sub: 'Terminals A–B' },
              currentLabel: 'I_T',
              branches: [
                { type: 'L', label: 'L1', val: '12 mH', current: 'I1' },
                { type: 'L', label: 'L2', val: '24 mH', current: 'I2' },
                { type: 'L', label: 'L3', val: '8 mH', current: 'I3' }
              ],
              caption: "Schematic: Three non-coupled inductors L<sub>1</sub> = 12 mH, L<sub>2</sub> = 24 mH, and L<sub>3</sub> = 8 mH connected in parallel across terminals A–B."
            }),
            problem: "Three non-coupled inductors L<sub>1</sub> = 12 mH, L<sub>2</sub> = 24 mH, and L<sub>3</sub> = 8 mH are connected in parallel. Calculate the equivalent inductance L<sub>T</sub>.",
            given: "<em>L<sub>1</sub></em> = 12 mH, <em>L<sub>2</sub></em> = 24 mH, <em>L<sub>3</sub></em> = 8 mH",
            required: "Total equivalent inductance <em>L<sub>T</sub></em> (mH)",
            formula: "<em>1/L<sub>T</sub> = 1/L<sub>1</sub> + 1/L<sub>2</sub> + 1/L<sub>3</sub></em>",
            steps: [
              calcStep('Step 1 — Sum Reciprocals of Parallel Inductors', 'All coils share the same unit (mH), so find a common denominator (24).', [
                '1 / L<sub>T</sub> = 1/L<sub>1</sub> + 1/L<sub>2</sub> + 1/L<sub>3</sub>',
                '1 / L<sub>T</sub> = 1/(12 mH) + 1/(24 mH) + 1/(8 mH)',
                '1 / L<sub>T</sub> = (2 + 1 + 3) / (24 mH)',
                '1 / L<sub>T</sub> = 6 / (24 mH) = 0.25 mH<sup>&minus;1</sup>'
              ]),
              calcStep('Step 2 — Invert to Obtain L<sub>T</sub>', 'Always invert the reciprocal result and convert mH to H if required.', [
                'L<sub>T</sub> = 24 mH / 6',
                'L<sub>T</sub> = 4.0 mH',
                'L<sub>T</sub> = 4.0 &times; 10<sup>&minus;3</sup> H = 0.004 H'
              ])
            ].join(''),
            answer: "L<sub>T</sub> = 4.0 mH (0.004 H)",
            interpretation: "Just like parallel resistors, parallel inductors always produce an equivalent inductance smaller than the smallest individual coil (4.0 mH &lt; 8 mH) while sharing current across branches."
          })}

          ${formatWorkedExample({
            id: "we-2-l-serpar",
            title: "Inductor Case 3 — Series–Parallel Inductor Circuit",
            level: "Intermediate",
            diagram: svgSeriesParallel({
              title: "SERIES–PARALLEL INDUCTOR CIRCUIT (I_T = 3.0 A)",
              source: { type: 'term', label: 'L_T = ?', sub: 'I_T = 3.0 A' },
              currentLabel: 'I_T = 3.0 A',
              seriesComps: [{ type: 'L', label: 'L1', val: '30 mH' }],
              parallelBranches: [
                { type: 'L', label: 'L2', val: '40 mH', current: 'I2' },
                { type: 'L', label: 'L3', val: '120 mH', current: 'I3' }
              ],
              caption: "Schematic: Inductor L<sub>1</sub> = 30 mH in series with parallel pair L<sub>2</sub> = 40 mH and L<sub>3</sub> = 120 mH."
            }),
            problem: "An inductor L<sub>1</sub> = 30 mH is connected in series with the parallel combination of L<sub>2</sub> = 40 mH and L<sub>3</sub> = 120 mH. If the total circuit current is I<sub>T</sub> = 3.0 A, calculate (a) total inductance L<sub>T</sub> and (b) total magnetic energy stored W<sub>L</sub>.",
            given: "<em>L<sub>1</sub></em> = 30 mH, <em>L<sub>2</sub></em> = 40 mH, <em>L<sub>3</sub></em> = 120 mH, <em>I<sub>T</sub></em> = 3.0 A",
            required: "(a) <em>L<sub>T</sub></em> (mH), (b) <em>W<sub>L</sub></em> (J)",
            formula: "<em>L<sub>P</sub> = (L<sub>2</sub>L<sub>3</sub>)/(L<sub>2</sub>+L<sub>3</sub>)</em> | <em>L<sub>T</sub> = L<sub>1</sub> + L<sub>P</sub></em> | <em>W<sub>L</sub> = &frac12; L<sub>T</sub> I<sub>T</sub><sup>2</sup></em>",
            steps: [
              calcStep('Step 1 (a-i) — Reduce Parallel Pair (L<sub>P</sub>)', 'Combine L<sub>2</sub> &parallel; L<sub>3</sub> first using product-over-sum.', [
                'L<sub>P</sub> = (L<sub>2</sub> &times; L<sub>3</sub>) / (L<sub>2</sub> + L<sub>3</sub>)',
                'L<sub>P</sub> = (40 mH &times; 120 mH) / (40 mH + 120 mH)',
                'L<sub>P</sub> = 4800 mH<sup>2</sup> / 160 mH',
                'L<sub>P</sub> = 30.0 mH'
              ]),
              calcStep('Step 2 (a-ii) — Add Series Inductor (L<sub>1</sub>)', 'Add L<sub>1</sub> to L<sub>P</sub> and convert mH &rarr; H (&times;10<sup>&minus;3</sup>).', [
                'L<sub>T</sub> = L<sub>1</sub> + L<sub>P</sub>',
                'L<sub>T</sub> = 30 mH + 30.0 mH',
                'L<sub>T</sub> = 60.0 mH = 60.0 &times; 10<sup>&minus;3</sup> H = 0.060 H'
              ]),
              calcStep('Step 3 (b) — Total Magnetic Energy Stored (W<sub>L</sub>)', 'Use Henrys (H) and Amperes (A) inside W<sub>L</sub> = &frac12;L<sub>T</sub>I<sub>T</sub><sup>2</sup>.', [
                'W<sub>L</sub> = &frac12; &times; L<sub>T</sub> &times; I<sub>T</sub><sup>2</sup>',
                'W<sub>L</sub> = 0.5 &times; (60 &times; 10<sup>&minus;3</sup> H) &times; (3.0 A)<sup>2</sup>',
                'W<sub>L</sub> = (0.5 &times; 60 &times; 9.0) &times; 10<sup>&minus;3</sup> J',
                'W<sub>L</sub> = 270 &times; 10<sup>&minus;3</sup> J',
                'W<sub>L</sub> = 0.27 J'
              ])
            ].join(''),
            answer: "L<sub>T</sub> = 60.0 mH (0.060 H) | W<sub>L</sub> = 0.27 J",
            interpretation: "Remember to convert mH to Henrys (&times;10<sup>&minus;3</sup>) before substituting into W<sub>L</sub> = &frac12; L I<sup>2</sup> so the answer is in Joules."
          })}

          ${formatWorkedExample({
            id: "we-2-l-parser",
            title: "Inductor Case 4 — Parallel–Series Inductor Circuit",
            level: "Intermediate",
            diagram: svgParallelSeries({
              title: "PARALLEL–SERIES INDUCTOR CIRCUIT (NON-COUPLED)",
              source: { type: 'term', label: 'L_T = ?', sub: 'Terminals A–B' },
              currentLabel: 'I_T',
              branchA: {
                name: 'Branch A (L_A = 30 mH)',
                current: 'I_A',
                c1: { type: 'L', label: 'L1', val: '10 mH' },
                c2: { type: 'L', label: 'L2', val: '20 mH' }
              },
              branchB: {
                name: 'Branch B (L_B = 60 mH)',
                current: 'I_B',
                c1: { type: 'L', label: 'L3', val: '25 mH' },
                c2: { type: 'L', label: 'L4', val: '35 mH' }
              },
              caption: "Schematic: Parallel–Series inductor network — Branch A (10 mH + 20 mH) in parallel with Branch B (25 mH + 35 mH)."
            }),
            problem: "Two parallel inductor branches are connected across a circuit: Branch A has L<sub>1</sub> = 10 mH in series with L<sub>2</sub> = 20 mH, and Branch B has L<sub>3</sub> = 25 mH in series with L<sub>4</sub> = 35 mH. Calculate (a) branch inductances L<sub>A</sub> and L<sub>B</sub>, and (b) total equivalent inductance L<sub>T</sub>.",
            given: "Branch A: <em>L<sub>1</sub></em> = 10 mH, <em>L<sub>2</sub></em> = 20 mH | Branch B: <em>L<sub>3</sub></em> = 25 mH, <em>L<sub>4</sub></em> = 35 mH",
            required: "(a) <em>L<sub>A</sub>, L<sub>B</sub></em>, (b) <em>L<sub>T</sub></em> (mH)",
            formula: "<em>L<sub>A</sub> = L<sub>1</sub>+L<sub>2</sub></em>, <em>L<sub>B</sub> = L<sub>3</sub>+L<sub>4</sub></em> | <em>L<sub>T</sub> = (L<sub>A</sub>L<sub>B</sub>)/(L<sub>A</sub>+L<sub>B</sub>)</em>",
            steps: [
              calcStep('Step 1 (a) — Series Inductance of Each Branch', 'Add series inductors inside Branch A and Branch B separately first.', [
                'L<sub>A</sub> = L<sub>1</sub> + L<sub>2</sub> = 10 mH + 20 mH = 30 mH',
                'L<sub>B</sub> = L<sub>3</sub> + L<sub>4</sub> = 25 mH + 35 mH = 60 mH'
              ]),
              calcStep('Step 2 (b) — Combine Parallel Branches (L<sub>T</sub>)', 'Combine Branch A &parallel; Branch B using product-over-sum.', [
                'L<sub>T</sub> = (L<sub>A</sub> &times; L<sub>B</sub>) / (L<sub>A</sub> + L<sub>B</sub>)',
                'L<sub>T</sub> = (30 mH &times; 60 mH) / (30 mH + 60 mH)',
                'L<sub>T</sub> = 1800 mH<sup>2</sup> / 90 mH',
                'L<sub>T</sub> = 20.0 mH (= 20 &times; 10<sup>&minus;3</sup> H = 0.020 H)'
              ])
            ].join(''),
            answer: "L<sub>A</sub> = 30 mH, L<sub>B</sub> = 60 mH | L<sub>T</sub> = 20.0 mH (0.020 H)",
            interpretation: "In a parallel–series inductor network, reduce each series branch by addition first, then combine the reduced branches using the parallel formula."
          })}

          <!-- 2.4.7B CAPACITOR (C) CIRCUITS -->
          <h3 id="sec-2-4-capacitor" style="color:#0B2A4A; margin:1.4rem 0 0.55rem;">2.4.7B Capacitor (C) Circuits: Series, Parallel, Series–Parallel &amp; Parallel–Series <span class="auth-badge badge-official">Official Syllabus</span></h3>
          <p>A <strong>capacitor (<em>C</em>)</strong> stores energy in an electric field (<em>W<sub>C</sub> = &frac12; C V<sup>2</sup></em>) with electric charge <em>Q = C V</em>. Because <em>C = &varepsilon;<sub>0</sub>&varepsilon;<sub>r</sub>A / d</em>, connecting capacitors in <strong>parallel</strong> increases total effective plate area <em>A</em> (so capacitances <strong>add</strong>), whereas connecting them in <strong>series</strong> increases effective dielectric thickness <em>d</em> (so capacitances combine <strong>reciprocally</strong>) — the <strong>exact opposite</strong> of resistors and inductors!</p>

          <div class="formula-grid" style="margin:0.75rem 0 0.9rem;">
            <div class="formula-card">
              <div class="formula-label">Series Capacitor Charge &amp; Voltage Drops</div>
              <div class="formula-math"><var>Q</var><sub>T</sub> = <var>Q</var><sub>1</sub> = <var>Q</var><sub>2</sub> = <var>C</var><sub>T</sub><var>V</var><sub>T</sub> &nbsp;|&nbsp; <var>V</var><sub>C1</sub> = <span class="frac"><span><var>Q</var><sub>T</sub></span><span><var>C</var><sub>1</sub></span></span></div>
              <div class="formula-units">All series capacitors carry the <strong>exact same charge <em>Q<sub>T</sub></em></strong>; voltage drops sum to <em>V<sub>T</sub> = V<sub>C1</sub> + V<sub>C2</sub> + V<sub>C3</sub></em>.</div>
            </div>
            <div class="formula-card">
              <div class="formula-label">2-Capacitor Series Voltage Divider Rule</div>
              <div class="formula-math"><var>V</var><sub>C1</sub> = (<span class="frac"><span><var>C</var><sub>2</sub></span><span><var>C</var><sub>1</sub> + <var>C</var><sub>2</sub></span></span>)<var>V</var><sub>T</sub> &nbsp;|&nbsp; <var>V</var><sub>C2</sub> = (<span class="frac"><span><var>C</var><sub>1</sub></span><span><var>C</var><sub>1</sub> + <var>C</var><sub>2</sub></span></span>)<var>V</var><sub>T</sub></div>
              <div class="formula-units">Notice the <strong>opposite numerator</strong>: the <em>smaller</em> capacitor drops the <em>larger</em> share of supply voltage!</div>
            </div>
          </div>

          <!-- 4-Panel Capacitor Circuit Topologies SVG -->
          <div class="diagram-frame">
            <svg viewBox="0 0 740 245" width="740" height="245" role="img" aria-label="Capacitor Series, Parallel, Series-Parallel, and Parallel-Series Circuits">
              <!-- Panel 1: SERIES C -->
              <rect x="6" y="8" width="174" height="229" rx="8" fill="#F8FBFE" stroke="#C9D3E0"/>
              <text x="93" y="27" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0B2A4A">1. SERIES (C)</text>
              <line x1="16" y1="96" x2="40" y2="96" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="40" y1="82" x2="40" y2="110" stroke="#1F5FA8" stroke-width="2.6"/><line x1="48" y1="82" x2="48" y2="110" stroke="#1F5FA8" stroke-width="2.6"/>
              <text x="44" y="75" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2A4A">C1</text>
              <line x1="48" y1="96" x2="86" y2="96" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="86" y1="82" x2="86" y2="110" stroke="#1F5FA8" stroke-width="2.6"/><line x1="94" y1="82" x2="94" y2="110" stroke="#1F5FA8" stroke-width="2.6"/>
              <text x="90" y="75" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2A4A">C2</text>
              <line x1="94" y1="96" x2="132" y2="96" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="132" y1="82" x2="132" y2="110" stroke="#1F5FA8" stroke-width="2.6"/><line x1="140" y1="82" x2="140" y2="110" stroke="#1F5FA8" stroke-width="2.6"/>
              <text x="136" y="75" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2A4A">C3</text>
              <line x1="140" y1="96" x2="168" y2="96" stroke="#0B2A4A" stroke-width="2"/>
              <circle cx="16" cy="96" r="3" fill="#0B2A4A"/><circle cx="168" cy="96" r="3" fill="#0B2A4A"/>
              <text x="93" y="165" text-anchor="middle" font-size="10" font-weight="700" fill="#C92A2A">Reciprocal Rule! Same Q</text>
              <text x="93" y="185" text-anchor="middle" font-size="10" fill="#0B2A4A">1/C_T = 1/C1 + 1/C2 + 1/C3</text>
              <text x="93" y="204" text-anchor="middle" font-size="9.5" fill="#4A5B70">V_T = V1 + V2 + V3</text>
              <text x="93" y="222" text-anchor="middle" font-size="9" fill="#5B6675">C_T &lt; smallest capacitor</text>

              <!-- Panel 2: PARALLEL C -->
              <rect x="190" y="8" width="174" height="229" rx="8" fill="#F8FBFE" stroke="#C9D3E0"/>
              <text x="277" y="27" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0B2A4A">2. PARALLEL (C)</text>
              <line x1="202" y1="96" x2="224" y2="96" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="224" y1="56" x2="224" y2="136" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="328" y1="56" x2="328" y2="136" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="328" y1="96" x2="352" y2="96" stroke="#0B2A4A" stroke-width="2"/>
              <!-- Branch 1 -->
              <line x1="224" y1="56" x2="272" y2="56" stroke="#0B2A4A" stroke-width="1.8"/>
              <line x1="272" y1="45" x2="272" y2="67" stroke="#16A34A" stroke-width="2.6"/><line x1="280" y1="45" x2="280" y2="67" stroke="#16A34A" stroke-width="2.6"/>
              <line x1="280" y1="56" x2="328" y2="56" stroke="#0B2A4A" stroke-width="1.8"/>
              <text x="256" y="49" font-size="9.5" font-weight="700" fill="#0B2A4A">C1</text>
              <!-- Branch 2 -->
              <line x1="224" y1="96" x2="272" y2="96" stroke="#0B2A4A" stroke-width="1.8"/>
              <line x1="272" y1="85" x2="272" y2="107" stroke="#16A34A" stroke-width="2.6"/><line x1="280" y1="85" x2="280" y2="107" stroke="#16A34A" stroke-width="2.6"/>
              <line x1="280" y1="96" x2="328" y2="96" stroke="#0B2A4A" stroke-width="1.8"/>
              <text x="256" y="89" font-size="9.5" font-weight="700" fill="#0B2A4A">C2</text>
              <!-- Branch 3 -->
              <line x1="224" y1="136" x2="272" y2="136" stroke="#0B2A4A" stroke-width="1.8"/>
              <line x1="272" y1="125" x2="272" y2="147" stroke="#16A34A" stroke-width="2.6"/><line x1="280" y1="125" x2="280" y2="147" stroke="#16A34A" stroke-width="2.6"/>
              <line x1="280" y1="136" x2="328" y2="136" stroke="#0B2A4A" stroke-width="1.8"/>
              <text x="256" y="129" font-size="9.5" font-weight="700" fill="#0B2A4A">C3</text>
              <circle cx="224" cy="96" r="3" fill="#0B2A4A"/><circle cx="328" cy="96" r="3" fill="#0B2A4A"/>
              <text x="277" y="168" text-anchor="middle" font-size="10" font-weight="700" fill="#166534">Direct Sum! Same V</text>
              <text x="277" y="187" text-anchor="middle" font-size="10" fill="#0B2A4A">C_T = C1 + C2 + C3</text>
              <text x="277" y="205" text-anchor="middle" font-size="9.5" fill="#4A5B70">Q_T = Q1 + Q2 + Q3</text>
              <text x="277" y="222" text-anchor="middle" font-size="9" fill="#5B6675">C_T &gt; largest capacitor</text>

              <!-- Panel 3: SERIES-PARALLEL C -->
              <rect x="374" y="8" width="174" height="229" rx="8" fill="#F8FBFE" stroke="#C9D3E0"/>
              <text x="461" y="27" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0B2A4A">3. SERIES–PARALLEL (C)</text>
              <line x1="382" y1="96" x2="404" y2="96" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="404" y1="82" x2="404" y2="110" stroke="#1F5FA8" stroke-width="2.6"/><line x1="412" y1="82" x2="412" y2="110" stroke="#1F5FA8" stroke-width="2.6"/>
              <text x="408" y="75" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2A4A">C1</text>
              <line x1="412" y1="96" x2="444" y2="96" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="444" y1="66" x2="444" y2="126" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="524" y1="66" x2="524" y2="126" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="524" y1="96" x2="540" y2="96" stroke="#0B2A4A" stroke-width="2"/>
              <!-- C2 top -->
              <line x1="444" y1="66" x2="480" y2="66" stroke="#0B2A4A" stroke-width="1.8"/>
              <line x1="480" y1="55" x2="480" y2="77" stroke="#16A34A" stroke-width="2.6"/><line x1="488" y1="55" x2="488" y2="77" stroke="#16A34A" stroke-width="2.6"/>
              <line x1="488" y1="66" x2="524" y2="66" stroke="#0B2A4A" stroke-width="1.8"/>
              <text x="484" y="49" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2A4A">C2</text>
              <!-- C3 bottom -->
              <line x1="444" y1="126" x2="480" y2="126" stroke="#0B2A4A" stroke-width="1.8"/>
              <line x1="480" y1="115" x2="480" y2="137" stroke="#16A34A" stroke-width="2.6"/><line x1="488" y1="115" x2="488" y2="137" stroke="#16A34A" stroke-width="2.6"/>
              <line x1="488" y1="126" x2="524" y2="126" stroke="#0B2A4A" stroke-width="1.8"/>
              <text x="484" y="109" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2A4A">C3</text>
              <circle cx="444" cy="96" r="3" fill="#0B2A4A"/><circle cx="524" cy="96" r="3" fill="#0B2A4A"/>
              <text x="461" y="165" text-anchor="middle" font-size="10" font-weight="700" fill="#1F5FA8">C1 series (C2 || C3)</text>
              <text x="461" y="185" text-anchor="middle" font-size="10" fill="#0B2A4A">1) C_P = C2 + C3</text>
              <text x="461" y="204" text-anchor="middle" font-size="9.5" fill="#4A5B70">2) C_T = (C1&times;C_P)/(C1+C_P)</text>
              <text x="461" y="222" text-anchor="middle" font-size="9" fill="#5B6675">Add parallel, then series C1</text>

              <!-- Panel 4: PARALLEL-SERIES C -->
              <rect x="558" y="8" width="176" height="229" rx="8" fill="#F8FBFE" stroke="#C9D3E0"/>
              <text x="646" y="27" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0B2A4A">4. PARALLEL–SERIES (C)</text>
              <line x1="566" y1="96" x2="580" y2="96" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="580" y1="66" x2="580" y2="126" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="712" y1="66" x2="712" y2="126" stroke="#0B2A4A" stroke-width="2"/>
              <line x1="712" y1="96" x2="726" y2="96" stroke="#0B2A4A" stroke-width="2"/>
              <!-- Branch A: C1 series C2 -->
              <line x1="580" y1="66" x2="612" y2="66" stroke="#0B2A4A" stroke-width="1.8"/>
              <line x1="612" y1="55" x2="612" y2="77" stroke="#1F5FA8" stroke-width="2.4"/><line x1="619" y1="55" x2="619" y2="77" stroke="#1F5FA8" stroke-width="2.4"/>
              <line x1="619" y1="66" x2="670" y2="66" stroke="#0B2A4A" stroke-width="1.8"/>
              <line x1="670" y1="55" x2="670" y2="77" stroke="#1F5FA8" stroke-width="2.4"/><line x1="677" y1="55" x2="677" y2="77" stroke="#1F5FA8" stroke-width="2.4"/>
              <line x1="677" y1="66" x2="712" y2="66" stroke="#0B2A4A" stroke-width="1.8"/>
              <text x="615" y="49" text-anchor="middle" font-size="9" font-weight="700" fill="#0B2A4A">C1</text>
              <text x="674" y="49" text-anchor="middle" font-size="9" font-weight="700" fill="#0B2A4A">C2</text>
              <!-- Branch B: C3 series C4 -->
              <line x1="580" y1="126" x2="612" y2="126" stroke="#0B2A4A" stroke-width="1.8"/>
              <line x1="612" y1="115" x2="612" y2="137" stroke="#16A34A" stroke-width="2.4"/><line x1="619" y1="115" x2="619" y2="137" stroke="#16A34A" stroke-width="2.4"/>
              <line x1="619" y1="126" x2="670" y2="126" stroke="#0B2A4A" stroke-width="1.8"/>
              <line x1="670" y1="115" x2="670" y2="137" stroke="#16A34A" stroke-width="2.4"/><line x1="677" y1="115" x2="677" y2="137" stroke="#16A34A" stroke-width="2.4"/>
              <line x1="677" y1="126" x2="712" y2="126" stroke="#0B2A4A" stroke-width="1.8"/>
              <text x="615" y="109" text-anchor="middle" font-size="9" font-weight="700" fill="#0B2A4A">C3</text>
              <text x="674" y="109" text-anchor="middle" font-size="9" font-weight="700" fill="#0B2A4A">C4</text>
              <circle cx="580" cy="96" r="3" fill="#0B2A4A"/><circle cx="712" cy="96" r="3" fill="#0B2A4A"/>
              <text x="646" y="165" text-anchor="middle" font-size="10" font-weight="700" fill="#166534">(C1 ser C2) || (C3 ser C4)</text>
              <text x="646" y="185" text-anchor="middle" font-size="10" fill="#0B2A4A">1) C_A, C_B reciprocally</text>
              <text x="646" y="204" text-anchor="middle" font-size="9.5" fill="#4A5B70">2) C_T = C_A + C_B</text>
              <text x="646" y="222" text-anchor="middle" font-size="9" fill="#5B6675">Solve series, then add</text>
            </svg>
            <div class="diagram-caption">Figure 2.4: Four fundamental Capacitor (C) circuit topologies — Series, Parallel, Series–Parallel, and Parallel–Series (dual of R &amp; L rules).</div>
          </div>

          <div class="eet-table-wrap">
            <table class="eet-table">
              <thead>
                <tr><th>Capacitor Circuit Type</th><th>Key Concept (Opposite of R &amp; L!)</th><th>Equivalent Capacitance (<em>C<sub>T</sub></em>)</th><th>Charge, Voltage &amp; Energy Equations</th></tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>1. Series (C)</strong></td>
                  <td>Single path; <strong>same charge <em>Q</em></strong> on every capacitor; smaller capacitor gets larger voltage share.</td>
                  <td><em>1/C<sub>T</sub> = 1/C<sub>1</sub> + 1/C<sub>2</sub> + &hellip; + 1/C<sub>n</sub></em><br>2 caps: <em>C<sub>T</sub> = (C<sub>1</sub>C<sub>2</sub>)/(C<sub>1</sub>+C<sub>2</sub>)</em></td>
                  <td><em>Q<sub>T</sub> = Q<sub>1</sub> = Q<sub>2</sub> = Q<sub>3</sub> = C<sub>T</sub>V<sub>S</sub></em><br><em>V<sub>k</sub> = Q<sub>T</sub> / C<sub>k</sub></em> | <em>V<sub>S</sub> = V<sub>1</sub> + V<sub>2</sub> + V<sub>3</sub></em></td>
                </tr>
                <tr>
                  <td><strong>2. Parallel (C)</strong></td>
                  <td>Shared nodes; <strong>same voltage <em>V</em></strong> across every capacitor; plate areas and charges add directly.</td>
                  <td><em>C<sub>T</sub> = C<sub>1</sub> + C<sub>2</sub> + &hellip; + C<sub>n</sub></em></td>
                  <td><em>V<sub>T</sub> = V<sub>1</sub> = V<sub>2</sub> = V<sub>3</sub> = V<sub>S</sub></em><br><em>Q<sub>k</sub> = C<sub>k</sub>V<sub>S</sub></em> | <em>Q<sub>T</sub> = Q<sub>1</sub> + Q<sub>2</sub> + Q<sub>3</sub></em></td>
                </tr>
                <tr>
                  <td><strong>3. Series–Parallel (C)</strong></td>
                  <td>Series capacitor <em>C<sub>1</sub></em> connected in series with parallel group (<em>C<sub>2</sub> &parallel; C<sub>3</sub></em>).</td>
                  <td>1. <em>C<sub>P</sub> = C<sub>2</sub> + C<sub>3</sub></em><br>2. <em>C<sub>T</sub> = (C<sub>1</sub>C<sub>P</sub>)/(C<sub>1</sub>+C<sub>P</sub>)</em></td>
                  <td><em>Q<sub>T</sub> = C<sub>T</sub>V<sub>S</sub></em>; <em>V<sub>1</sub> = Q<sub>T</sub>/C<sub>1</sub></em>, <em>V<sub>P</sub> = Q<sub>T</sub>/C<sub>P</sub></em><br>Check: <em>V<sub>1</sub> + V<sub>P</sub> = V<sub>S</sub></em></td>
                </tr>
                <tr>
                  <td><strong>4. Parallel–Series (C)</strong></td>
                  <td>Parallel branches where each branch contains capacitors connected in series.</td>
                  <td>1. <em>C<sub>A</sub> = (C<sub>1</sub>C<sub>2</sub>)/(C<sub>1</sub>+C<sub>2</sub>)</em>;<br>&nbsp;&nbsp;&nbsp;<em>C<sub>B</sub> = (C<sub>3</sub>C<sub>4</sub>)/(C<sub>3</sub>+C<sub>4</sub>)</em><br>2. <em>C<sub>T</sub> = C<sub>A</sub> + C<sub>B</sub></em></td>
                  <td><em>V<sub>A</sub> = V<sub>B</sub> = V<sub>S</sub></em>; <em>Q<sub>T</sub> = C<sub>T</sub>V<sub>S</sub></em><br><em>W<sub>C</sub> = &frac12; C<sub>T</sub> V<sub>S</sub><sup>2</sup></em></td>
                </tr>
              </tbody>
            </table>
          </div>

          ${formatWorkedExample({
            id: "we-2-c-series",
            title: "Capacitor Case 1 — Series Capacitor Circuit",
            level: "Basic",
            diagram: svgSeries({
              title: "SERIES CAPACITOR CIRCUIT (24 V DC)",
              source: { type: 'dc', label: 'V_S = 24 V', sub: 'DC Supply' },
              currentLabel: 'Q_T = 48 &mu;C',
              comps: [
                { type: 'C', label: 'C1', val: '6 &mu;F', note: 'V1 = 8 V' },
                { type: 'C', label: 'C2', val: '12 &mu;F', note: 'V2 = 4 V' },
                { type: 'C', label: 'C3', val: '4 &mu;F', note: 'V3 = 12 V' }
              ],
              caption: "Schematic: Three capacitors C<sub>1</sub> = 6 &mu;F, C<sub>2</sub> = 12 &mu;F, C<sub>3</sub> = 4 &mu;F in series across 24 V DC (same charge Q<sub>T</sub> on all three)."
            }),
            problem: "Three capacitors C<sub>1</sub> = 6 &mu;F, C<sub>2</sub> = 12 &mu;F, and C<sub>3</sub> = 4 &mu;F are connected in series across a 24 V DC supply. Calculate (a) total capacitance C<sub>T</sub>, (b) total charge Q<sub>T</sub>, and (c) voltage across each capacitor (V<sub>1</sub>, V<sub>2</sub>, V<sub>3</sub>).",
            given: "<em>V<sub>S</sub></em> = 24 V, <em>C<sub>1</sub></em> = 6 &mu;F, <em>C<sub>2</sub></em> = 12 &mu;F, <em>C<sub>3</sub></em> = 4 &mu;F",
            required: "(a) <em>C<sub>T</sub></em> (&mu;F), (b) <em>Q<sub>T</sub></em> (&mu;C), (c) <em>V<sub>1</sub>, V<sub>2</sub>, V<sub>3</sub></em> (V)",
            formula: "<em>1/C<sub>T</sub> = 1/C<sub>1</sub> + 1/C<sub>2</sub> + 1/C<sub>3</sub></em> | <em>Q<sub>T</sub> = C<sub>T</sub>V<sub>S</sub></em> | <em>V<sub>k</sub> = Q<sub>T</sub>/C<sub>k</sub></em>",
            steps: [
              calcStep('Step 1 (a) — Total Series Capacitance (C<sub>T</sub>)', 'Series capacitors follow the reciprocal rule; invert the final sum.', [
                '1 / C<sub>T</sub> = 1/C<sub>1</sub> + 1/C<sub>2</sub> + 1/C<sub>3</sub>',
                '1 / C<sub>T</sub> = 1/(6 &mu;F) + 1/(12 &mu;F) + 1/(4 &mu;F)',
                '1 / C<sub>T</sub> = (2 + 1 + 3) / (12 &mu;F) = 6 / (12 &mu;F) = 0.50 &mu;F<sup>&minus;1</sup>',
                'C<sub>T</sub> = 1 / (0.50 &mu;F<sup>&minus;1</sup>) = 2.0 &mu;F = 2.0 &times; 10<sup>&minus;6</sup> F'
              ]),
              calcStep('Step 2 (b) — Total Charge Stored (Q<sub>T</sub>)', 'All series capacitors store the exact same charge Q<sub>T</sub>.', [
                'Q<sub>T</sub> = C<sub>T</sub> &times; V<sub>S</sub>',
                'Q<sub>T</sub> = (2.0 &times; 10<sup>&minus;6</sup> F) &times; 24 V',
                'Q<sub>T</sub> = 48.0 &times; 10<sup>&minus;6</sup> C = 48.0 &mu;C'
              ]),
              calcStep('Step 3 (c) — Voltage Across Each Capacitor', 'Rearrange Q = CV &rArr; V<sub>k</sub> = Q<sub>T</sub> / C<sub>k</sub> (10<sup>&minus;6</sup> cancels top and bottom).', [
                'V<sub>1</sub> = (48.0 &times; 10<sup>&minus;6</sup> C) / (6 &times; 10<sup>&minus;6</sup> F) = 8.0 V',
                'V<sub>2</sub> = (48.0 &times; 10<sup>&minus;6</sup> C) / (12 &times; 10<sup>&minus;6</sup> F) = 4.0 V',
                'V<sub>3</sub> = (48.0 &times; 10<sup>&minus;6</sup> C) / (4 &times; 10<sup>&minus;6</sup> F) = 12.0 V',
                'KVL Check: 8.0 V + 4.0 V + 12.0 V = 24.0 V = V<sub>S</sub> ✓'
              ])
            ].join(''),
            answer: "C<sub>T</sub> = 2.0 &mu;F | Q<sub>T</sub> = 48.0 &mu;C | V<sub>1</sub> = 8.0 V, V<sub>2</sub> = 4.0 V, V<sub>3</sub> = 12.0 V",
            interpretation: "In a series capacitor circuit, the smallest capacitor (4 &mu;F) develops the largest voltage drop (12 V) — verify its voltage rating carefully so it does not break down!"
          })}

          ${formatWorkedExample({
            id: "we-2-c-parallel",
            title: "Capacitor Case 2 — Parallel Capacitor Circuit",
            level: "Basic",
            diagram: svgParallel({
              title: "PARALLEL CAPACITOR CIRCUIT (20 V DC)",
              source: { type: 'dc', label: 'V_S = 20 V', sub: 'DC Supply' },
              currentLabel: 'Q_T = 1.00 mC',
              branches: [
                { type: 'C', label: 'C1', val: '10 &mu;F', current: 'Q1' },
                { type: 'C', label: 'C2', val: '22 &mu;F', current: 'Q2' },
                { type: 'C', label: 'C3', val: '18 &mu;F', current: 'Q3' }
              ],
              caption: "Schematic: Three parallel capacitor branches (10 &mu;F, 22 &mu;F, 18 &mu;F) across 20 V DC (same voltage across every branch)."
            }),
            problem: "Three capacitors C<sub>1</sub> = 10 &mu;F, C<sub>2</sub> = 22 &mu;F, and C<sub>3</sub> = 18 &mu;F are connected in parallel across a 20 V DC supply. Calculate (a) total capacitance C<sub>T</sub>, (b) total charge stored Q<sub>T</sub>, and (c) total stored electric energy W<sub>C</sub>.",
            given: "<em>V<sub>S</sub></em> = 20 V, <em>C<sub>1</sub></em> = 10 &mu;F, <em>C<sub>2</sub></em> = 22 &mu;F, <em>C<sub>3</sub></em> = 18 &mu;F",
            required: "(a) <em>C<sub>T</sub></em> (&mu;F), (b) <em>Q<sub>T</sub></em> (&mu;C or mC), (c) <em>W<sub>C</sub></em> (J or mJ)",
            formula: "<em>C<sub>T</sub> = C<sub>1</sub> + C<sub>2</sub> + C<sub>3</sub></em> | <em>Q<sub>T</sub> = C<sub>T</sub>V<sub>S</sub></em> | <em>W<sub>C</sub> = &frac12; C<sub>T</sub> V<sub>S</sub><sup>2</sup></em>",
            steps: [
              calcStep('Step 1 (a) — Total Parallel Capacitance (C<sub>T</sub>)', 'Parallel capacitors ADD directly; convert &mu;F &rarr; F (&times;10<sup>&minus;6</sup>).', [
                'C<sub>T</sub> = C<sub>1</sub> + C<sub>2</sub> + C<sub>3</sub>',
                'C<sub>T</sub> = 10 &mu;F + 22 &mu;F + 18 &mu;F',
                'C<sub>T</sub> = 50.0 &mu;F = 50.0 &times; 10<sup>&minus;6</sup> F'
              ]),
              calcStep('Step 2 (b) — Total Charge Stored (Q<sub>T</sub>)', 'Multiply total capacitance (in Farads) by supply voltage.', [
                'Q<sub>T</sub> = C<sub>T</sub> &times; V<sub>S</sub>',
                'Q<sub>T</sub> = (50.0 &times; 10<sup>&minus;6</sup> F) &times; 20 V',
                'Q<sub>T</sub> = 1000 &times; 10<sup>&minus;6</sup> C',
                'Q<sub>T</sub> = 1.00 &times; 10<sup>&minus;3</sup> C = 1.00 mC'
              ]),
              calcStep('Step 3 (c) — Total Stored Electric Energy (W<sub>C</sub>)', 'Use Farads (F) and Volts (V) so energy is in Joules (J).', [
                'W<sub>C</sub> = &frac12; &times; C<sub>T</sub> &times; V<sub>S</sub><sup>2</sup>',
                'W<sub>C</sub> = 0.5 &times; (50.0 &times; 10<sup>&minus;6</sup> F) &times; (20 V)<sup>2</sup>',
                'W<sub>C</sub> = (0.5 &times; 50.0 &times; 400) &times; 10<sup>&minus;6</sup> J',
                'W<sub>C</sub> = 10,000 &times; 10<sup>&minus;6</sup> J = 0.010 J',
                'W<sub>C</sub> = 10.0 mJ'
              ])
            ].join(''),
            answer: "C<sub>T</sub> = 50.0 &mu;F | Q<sub>T</sub> = 1.00 mC | W<sub>C</sub> = 10.0 mJ (0.010 J)",
            interpretation: "Power-supply filter banks connect capacitors in parallel to multiply total capacitance and energy storage while keeping the same voltage rating across every capacitor."
          })}

          ${formatWorkedExample({
            id: "we-2-c-serpar",
            title: "Capacitor Case 3 — Series–Parallel Capacitor Circuit",
            level: "Intermediate",
            diagram: svgSeriesParallel({
              title: "SERIES–PARALLEL CAPACITOR CIRCUIT (30 V DC)",
              source: { type: 'dc', label: 'V_S = 30 V', sub: 'DC Supply' },
              currentLabel: 'Q_T = 120 &mu;C',
              seriesComps: [{ type: 'C', label: 'C1', val: '12 &mu;F', note: 'V1 = 10 V' }],
              parallelBranches: [
                { type: 'C', label: 'C2', val: '4 &mu;F', current: 'Q2' },
                { type: 'C', label: 'C3', val: '2 &mu;F', current: 'Q3' }
              ],
              caption: "Schematic: Capacitor C<sub>1</sub> = 12 &mu;F in series with parallel pair C<sub>2</sub> = 4 &mu;F and C<sub>3</sub> = 2 &mu;F across 30 V DC."
            }),
            problem: "A capacitor C<sub>1</sub> = 12 &mu;F is connected in series with the parallel pair C<sub>2</sub> = 4 &mu;F and C<sub>3</sub> = 2 &mu;F across a 30 V DC supply. Calculate (a) total capacitance C<sub>T</sub>, (b) total charge Q<sub>T</sub>, and (c) voltages V<sub>1</sub> (across C<sub>1</sub>) and V<sub>P</sub> (across C<sub>2</sub> &parallel; C<sub>3</sub>).",
            given: "<em>V<sub>S</sub></em> = 30 V, <em>C<sub>1</sub></em> = 12 &mu;F (series); <em>C<sub>2</sub></em> = 4 &mu;F, <em>C<sub>3</sub></em> = 2 &mu;F (parallel)",
            required: "(a) <em>C<sub>T</sub></em> (&mu;F), (b) <em>Q<sub>T</sub></em> (&mu;C), (c) <em>V<sub>1</sub></em> and <em>V<sub>P</sub></em> (V)",
            formula: "<em>C<sub>P</sub> = C<sub>2</sub> + C<sub>3</sub></em> | <em>C<sub>T</sub> = (C<sub>1</sub>C<sub>P</sub>)/(C<sub>1</sub>+C<sub>P</sub>)</em> | <em>Q<sub>T</sub> = C<sub>T</sub>V<sub>S</sub></em>",
            steps: [
              calcStep('Step 1 (a-i) — Combine Parallel Pair (C<sub>P</sub>)', 'Parallel capacitors ADD directly.', [
                'C<sub>P</sub> = C<sub>2</sub> + C<sub>3</sub>',
                'C<sub>P</sub> = 4 &mu;F + 2 &mu;F',
                'C<sub>P</sub> = 6.0 &mu;F'
              ]),
              calcStep('Step 2 (a-ii) — Combine Series with C<sub>1</sub> (C<sub>T</sub>)', 'Use product-over-sum for two capacitors in series.', [
                'C<sub>T</sub> = (C<sub>1</sub> &times; C<sub>P</sub>) / (C<sub>1</sub> + C<sub>P</sub>)',
                'C<sub>T</sub> = (12 &mu;F &times; 6.0 &mu;F) / (12 &mu;F + 6.0 &mu;F)',
                'C<sub>T</sub> = 72 &mu;F<sup>2</sup> / 18 &mu;F',
                'C<sub>T</sub> = 4.0 &mu;F = 4.0 &times; 10<sup>&minus;6</sup> F'
              ]),
              calcStep('Step 3 (b) — Total Charge Stored (Q<sub>T</sub>)', 'Multiply total capacitance by supply voltage.', [
                'Q<sub>T</sub> = C<sub>T</sub> &times; V<sub>S</sub>',
                'Q<sub>T</sub> = (4.0 &times; 10<sup>&minus;6</sup> F) &times; 30 V',
                'Q<sub>T</sub> = 120.0 &times; 10<sup>&minus;6</sup> C = 120.0 &mu;C'
              ]),
              calcStep('Step 4 (c) — Voltages V<sub>1</sub> and V<sub>P</sub>', 'Use V = Q / C (10<sup>&minus;6</sup> cancels top and bottom).', [
                'V<sub>1</sub> = Q<sub>T</sub> / C<sub>1</sub> = (120.0 &times; 10<sup>&minus;6</sup> C) / (12 &times; 10<sup>&minus;6</sup> F) = 10.0 V',
                'V<sub>P</sub> = Q<sub>T</sub> / C<sub>P</sub> = (120.0 &times; 10<sup>&minus;6</sup> C) / (6.0 &times; 10<sup>&minus;6</sup> F) = 20.0 V',
                'KVL Check: 10.0 V + 20.0 V = 30.0 V = V<sub>S</sub> ✓'
              ])
            ].join(''),
            answer: "C<sub>T</sub> = 4.0 &mu;F | Q<sub>T</sub> = 120.0 &mu;C | V<sub>1</sub> = 10.0 V, V<sub>P</sub> = 20.0 V",
            interpretation: "Solve the parallel capacitor pair by addition first, then combine with the series capacitor using product-over-sum — the exact opposite sequence of a series–parallel resistor network."
          })}

          ${formatWorkedExample({
            id: "we-2-2",
            title: "Capacitor Case 4 — Parallel–Series Capacitor Circuit",
            level: "Intermediate",
            diagram: svgParallelSeries({
              title: "PARALLEL–SERIES CAPACITOR CIRCUIT (20 V DC)",
              source: { type: 'dc', label: 'V_S = 20 V', sub: 'DC Supply' },
              currentLabel: 'Q_T = 240 &mu;C',
              branchA: {
                name: 'Branch A (C_A = 4 &mu;F)',
                current: 'Q_A',
                c1: { type: 'C', label: 'C1', val: '12 &mu;F' },
                c2: { type: 'C', label: 'C2', val: '6 &mu;F' }
              },
              branchB: {
                name: 'Branch B (C_B = 8 &mu;F)',
                current: 'Q_B',
                c1: { type: 'C', label: 'C3', val: '16 &mu;F' },
                c2: { type: 'C', label: 'C4', val: '16 &mu;F' }
              },
              caption: "Schematic: Parallel–Series capacitor network — Branch A (12 &mu;F series 6 &mu;F) in parallel with Branch B (16 &mu;F series 16 &mu;F) across 20 V DC."
            }),
            problem: "Two parallel capacitor branches are connected across a 20 V DC supply. Branch A contains C<sub>1</sub> = 12 &mu;F in series with C<sub>2</sub> = 6 &mu;F. Branch B contains C<sub>3</sub> = 16 &mu;F in series with C<sub>4</sub> = 16 &mu;F. Calculate (a) branch capacitances C<sub>A</sub> and C<sub>B</sub>, (b) total equivalent capacitance C<sub>T</sub>, (c) total charge Q<sub>T</sub>, and (d) total stored energy W<sub>C</sub>.",
            given: "<em>V<sub>S</sub></em> = 20 V | Branch A: <em>C<sub>1</sub></em> = 12 &mu;F, <em>C<sub>2</sub></em> = 6 &mu;F | Branch B: <em>C<sub>3</sub></em> = 16 &mu;F, <em>C<sub>4</sub></em> = 16 &mu;F",
            required: "(a) <em>C<sub>A</sub>, C<sub>B</sub></em>, (b) <em>C<sub>T</sub></em> (&mu;F), (c) <em>Q<sub>T</sub></em> (&mu;C), (d) <em>W<sub>C</sub></em> (mJ)",
            formula: "<em>C<sub>A</sub> = (C<sub>1</sub>C<sub>2</sub>)/(C<sub>1</sub>+C<sub>2</sub>)</em>, <em>C<sub>B</sub> = (C<sub>3</sub>C<sub>4</sub>)/(C<sub>3</sub>+C<sub>4</sub>)</em> | <em>C<sub>T</sub> = C<sub>A</sub> + C<sub>B</sub></em> | <em>W<sub>C</sub> = &frac12;C<sub>T</sub>V<sub>S</sub><sup>2</sup></em>",
            steps: [
              calcStep('Step 1 (a) — Series Capacitance of Each Branch', 'Use product-over-sum for the two series capacitors in each branch.', [
                'C<sub>A</sub> = (C<sub>1</sub> &times; C<sub>2</sub>) / (C<sub>1</sub> + C<sub>2</sub>) = (12 &mu;F &times; 6 &mu;F) / (12 &mu;F + 6 &mu;F) = 72 / 18 = 4.0 &mu;F',
                'C<sub>B</sub> = (C<sub>3</sub> &times; C<sub>4</sub>) / (C<sub>3</sub> + C<sub>4</sub>) = (16 &mu;F &times; 16 &mu;F) / (16 &mu;F + 16 &mu;F) = 256 / 32 = 8.0 &mu;F'
              ]),
              calcStep('Step 2 (b) — Total Capacitance (C<sub>T</sub>)', 'Parallel capacitor branches ADD directly; convert &mu;F &rarr; F (&times;10<sup>&minus;6</sup>).', [
                'C<sub>T</sub> = C<sub>A</sub> + C<sub>B</sub>',
                'C<sub>T</sub> = 4.0 &mu;F + 8.0 &mu;F',
                'C<sub>T</sub> = 12.0 &mu;F = 12.0 &times; 10<sup>&minus;6</sup> F'
              ]),
              calcStep('Step 3 (c) — Total Charge Stored (Q<sub>T</sub>)', 'Multiply total capacitance (in Farads) by supply voltage.', [
                'Q<sub>T</sub> = C<sub>T</sub> &times; V<sub>S</sub>',
                'Q<sub>T</sub> = (12.0 &times; 10<sup>&minus;6</sup> F) &times; 20 V',
                'Q<sub>T</sub> = 240.0 &times; 10<sup>&minus;6</sup> C = 240.0 &mu;C'
              ]),
              calcStep('Step 4 (d) — Total Stored Electric Energy (W<sub>C</sub>)', 'Substitute C<sub>T</sub> in Farads (F) and solve the 10<sup>&minus;6</sup> power cleanly.', [
                'W<sub>C</sub> = &frac12; &times; C<sub>T</sub> &times; V<sub>S</sub><sup>2</sup>',
                'W<sub>C</sub> = 0.5 &times; (12.0 &times; 10<sup>&minus;6</sup> F) &times; (20 V)<sup>2</sup>',
                'W<sub>C</sub> = (0.5 &times; 12.0 &times; 400) &times; 10<sup>&minus;6</sup> J',
                'W<sub>C</sub> = 2400 &times; 10<sup>&minus;6</sup> J = 2.40 &times; 10<sup>&minus;3</sup> J',
                'W<sub>C</sub> = 2.40 mJ'
              ])
            ].join(''),
            answer: "C<sub>A</sub> = 4.0 &mu;F, C<sub>B</sub> = 8.0 &mu;F | C<sub>T</sub> = 12.0 &mu;F | Q<sub>T</sub> = 240.0 &mu;C | W<sub>C</sub> = 2.40 mJ",
            interpretation: "Always remember that capacitor combination rules are the exact dual (opposite) of resistor and inductor rules: solve series branches reciprocally first, then add the parallel branches."
          })}

          <div class="mistake-box">
            <h4>⚠️ Common Student Mistakes in Topic 2.0</h4>
            <ul>
              <li><strong>Using resistor formulas for capacitors:</strong> Capacitors in parallel ADD (<em>C<sub>P</sub> = C<sub>1</sub> + C<sub>2</sub></em>); capacitors in series use the reciprocal rule.</li>
              <li><strong>Inverting transformer current ratio:</strong> Voltage is directly proportional to turns (<em>V<sub>1</sub>/V<sub>2</sub> = N<sub>1</sub>/N<sub>2</sub></em>), but current is <em>inversely</em> proportional (<em>I<sub>1</sub>/I<sub>2</sub> = N<sub>2</sub>/N<sub>1</sub></em>).</li>
              <li><strong>Forgetting unit prefixes:</strong> Always convert mH (&times;10<sup>&minus;3</sup>) and &mu;F (&times;10<sup>&minus;6</sup>) to base SI units before calculating energy in Joules.</li>
            </ul>
          </div>
        </div>
      </section>

      <div id="calc-checker-2" style="margin-bottom:1.25rem;"></div>

      <!-- INTERACTIVE AC R / L / C / R-L / R-C / R-L-C WAVEFORM & LEADING/LAGGING PHASOR LAB -->
      <section id="sec-ac-rlc-wave" class="topic-section open">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">📈 Interactive AC Waveforms &amp; Phasors: R, L, C &amp; Load Output (Leading vs. Lagging) <span class="auth-badge badge-supp">Interactive Lab</span></h2>
          </div>
        </div>
        <div class="section-body">
          <p style="font-size:0.93rem; color:#334155; margin-bottom:0.75rem;">
            Explore how individual <strong>Resistor (R)</strong>, <strong>Inductor (L)</strong>, and <strong>Capacitor (C)</strong> components shift AC voltage and current waveforms, and observe the combined <strong>output load waveform</strong> and <strong>Leading / Lagging phase angle (&phi;)</strong> in <strong>R–L</strong>, <strong>R–C</strong>, and <strong>R–L–C</strong> circuits.
          </p>

          <div class="eet-table-wrap">
            <table class="eet-table">
              <thead><tr><th>Load Type</th><th>Phase Relationship (Current <em>I</em> vs Voltage <em>V</em>)</th><th>Phase Angle (&phi;)</th><th>Mnemonic / Key Rule</th></tr></thead>
              <tbody>
                <tr><td><strong>Pure Resistor (R)</strong></td><td><em>I</em> and <em>V<sub>R</sub></em> are <strong>IN PHASE</strong> (peaks align together)</td><td><strong>0&deg;</strong> (PF = 1.00 Unity)</td><td>No phase shift; dissipates real power <em>P</em> (W).</td></tr>
                <tr><td><strong>Pure Inductor (L)</strong></td><td><em>I</em> <strong>LAGS</strong> <em>V<sub>L</sub></em> by 90&deg; (<em>V<sub>L</sub></em> leads <em>I</em> by +90&deg;)</td><td><strong>+90&deg; Lagging</strong></td><td><strong>ELI</strong>: Voltage (<strong>E</strong>) leads Current (<strong>I</strong>) in <strong>L</strong>.</td></tr>
                <tr><td><strong>Pure Capacitor (C)</strong></td><td><em>I</em> <strong>LEADS</strong> <em>V<sub>C</sub></em> by 90&deg; (<em>V<sub>C</sub></em> lags <em>I</em> by &minus;90&deg;)</td><td><strong>&minus;90&deg; Leading</strong></td><td><strong>ICE</strong>: Current (<strong>I</strong>) leads Voltage (<strong>E</strong>) in <strong>C</strong>.</td></tr>
                <tr><td><strong>Series R–L / R–C / R–L–C</strong></td><td><strong>Lagging</strong> if <em>X<sub>L</sub> &gt; X<sub>C</sub></em> | <strong>Leading</strong> if <em>X<sub>C</sub> &gt; X<sub>L</sub></em> | <strong>Resonance</strong> if <em>X<sub>L</sub> = X<sub>C</sub></em></td><td><strong>&phi; = tan<sup>&minus;1</sup>((X<sub>L</sub> &minus; X<sub>C</sub>)/R)</strong></td><td>Vector sum: <em>V<sub>S</sub> = &radic;(V<sub>R</sub><sup>2</sup> + (V<sub>L</sub> &minus; V<sub>C</sub>)<sup>2</sup>)</em></td></tr>
              </tbody>
            </table>
          </div>

          <div class="sim-card" style="margin-top:0.85rem;">
            <div class="sim-header"><span>🎛️ AC Oscilloscope &amp; Phasor Visualizer (R, L, C, R–L, R–C, R–L–C)</span><span>Live Leading / Lagging Lab</span></div>
            <div class="sim-body">
              <div style="display:flex; gap:0.45rem; flex-wrap:wrap; margin-bottom:0.75rem;">
                <button type="button" class="sim-btn acw-mode-btn" data-mode="R" style="background:#E2E8F0; color:#0B2A4A; font-weight:700;">Pure R</button>
                <button type="button" class="sim-btn acw-mode-btn" data-mode="L" style="background:#E2E8F0; color:#0B2A4A; font-weight:700;">Pure L (Lag 90&deg;)</button>
                <button type="button" class="sim-btn acw-mode-btn" data-mode="C" style="background:#E2E8F0; color:#0B2A4A; font-weight:700;">Pure C (Lead 90&deg;)</button>
                <button type="button" class="sim-btn acw-mode-btn" data-mode="RL" style="background:#E2E8F0; color:#0B2A4A; font-weight:700;">Series R–L (Lagging)</button>
                <button type="button" class="sim-btn acw-mode-btn" data-mode="RC" style="background:#E2E8F0; color:#0B2A4A; font-weight:700;">Series R–C (Leading)</button>
                <button type="button" class="sim-btn acw-mode-btn" data-mode="RLC" style="background:#0B2A4A; color:#FFE6A8; font-weight:800;">Series R–L–C (Full)</button>
                <button type="button" class="sim-btn" id="acw-pause" style="background:#475569; color:#FFF; margin-left:auto;">⏸ Pause</button>
              </div>

              <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(305px, 1fr)); gap:0.85rem; align-items:stretch; margin-bottom:0.7rem;">
                <!-- LEFT: Compact 2-Column Parameter Controls -->
                <div style="display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:0.55rem; align-content:start; background:#F8FAFC; border:1px solid #CBD5E1; border-radius:8px; padding:0.65rem 0.75rem;">
                  <div class="sim-field" id="acw-box-vs" style="margin:0;"><label for="acw-vs" style="font-size:0.78rem;">Supply V<sub>S</sub>: <strong id="acw-vs-val">230 V</strong></label><input type="range" id="acw-vs" min="1" max="240" value="230" step="1"></div>
                  <div class="sim-field" id="acw-box-r" style="margin:0;"><label for="acw-r" style="font-size:0.78rem;">Resistance R: <strong id="acw-r-val">40 &Omega;</strong></label><input type="range" id="acw-r" min="10" max="200" value="40" step="5"></div>
                  <div class="sim-field" id="acw-box-l" style="margin:0;"><label for="acw-l" style="font-size:0.78rem;">Inductance L: <strong id="acw-l-val">200 mH</strong></label><input type="range" id="acw-l" min="20" max="500" value="200" step="10"></div>
                  <div class="sim-field" id="acw-box-c" style="margin:0;"><label for="acw-c" style="font-size:0.78rem;">Capacitance C: <strong id="acw-c-val">100 &mu;F</strong></label><input type="range" id="acw-c" min="10" max="400" value="100" step="10"></div>
                  <div class="sim-field" id="acw-box-f" style="margin:0;"><label for="acw-f" style="font-size:0.78rem;">Frequency f: <strong id="acw-f-val">50 Hz</strong></label><input type="range" id="acw-f" min="10" max="150" value="50" step="5"></div>
                  <div class="sim-field" style="margin:0;">
                    <label for="acw-probe" style="font-size:0.78rem;">Output Load Probe (V<sub>out</sub>)</label>
                    <select id="acw-probe" style="font-size:0.78rem; padding:0.32rem 0.45rem;">
                      <option value="VR" selected>Load across R (V_R)</option>
                      <option value="VL">Load across L (V_L)</option>
                      <option value="VC">Load across C (V_C)</option>
                      <option value="VS">Total Supply (V_S)</option>
                    </select>
                  </div>
                </div>

                <!-- RIGHT: Live Interactive Circuit Diagram (Matches Active Mode) -->
                <div style="background:#0F172A; border:1.5px solid #334155; border-radius:8px; overflow:hidden; display:flex; flex-direction:column;">
                  <div style="background:#1E293B; padding:0.32rem 0.65rem; border-bottom:1px solid #334155; display:flex; justify-content:space-between; align-items:center; font-size:0.76rem; font-weight:800; color:#F8FAFC;">
                    <span>🔌 LIVE INTERACTIVE CIRCUIT</span>
                    <span id="acw-ckt-badge" style="color:#FDE68A;">Series R–L–C</span>
                  </div>
                  <canvas id="lab-acw-circuit-canvas" width="440" height="218" style="width:100%; height:auto; display:block; flex:1;"></canvas>
                </div>
              </div>

              <div style="display:flex; gap:0.85rem; flex-wrap:wrap; align-items:center; font-size:0.82rem; color:#334155; margin-bottom:0.65rem; background:#F8FAFC; padding:0.45rem 0.75rem; border-radius:8px; border:1px solid #CBD5E1;">
                <strong style="color:#0B2A4A;">Show Traces:</strong>
                <label style="display:inline-flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" id="acw-chk-vs" checked><span style="color:#E0A526; font-weight:800;">● V<sub>S</sub> (Supply)</span></label>
                <label style="display:inline-flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" id="acw-chk-i" checked><span style="color:#16A34A; font-weight:800;">● I (Current)</span></label>
                <label style="display:inline-flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" id="acw-chk-vr" checked><span style="color:#0284C7; font-weight:800;">● V<sub>R</sub> (Resistor)</span></label>
                <label style="display:inline-flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" id="acw-chk-vl" checked><span style="color:#EA580C; font-weight:800;">● V<sub>L</sub> (Inductor)</span></label>
                <label style="display:inline-flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" id="acw-chk-vc" checked><span style="color:#9333EA; font-weight:800;">● V<sub>C</sub> (Capacitor)</span></label>
              </div>

              <div style="border-radius:8px; overflow:hidden; border:1px solid #334155; background:#0F172A;">
                <canvas id="lab-acw-canvas" width="760" height="360" style="width:100%; height:auto; display:block;"></canvas>
              </div>
              <div id="lab-acw-info" class="sim-output" style="margin-top:0.65rem;"></div>
            </div>
          </div>

          <div style="border:1px solid #CBD5E1; border-radius:10px; background:#0F172A; overflow:hidden; max-width:640px; margin:0.95rem auto 0.4rem; box-shadow:0 4px 14px rgba(11,42,74,0.12);">
            <div style="padding:0.55rem 0.85rem; background:#0B2A4A; border-bottom:2px solid #E0A526; display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;">
              <span style="font-size:0.84rem; font-weight:800; color:#FFE6A8;">🎬 Resistor vs. Capacitor vs. Inductor — Why They Behave Differently (Prof MAD)</span>
              <a href="https://youtu.be/5KQBgmvRHnA" target="_blank" rel="noopener noreferrer" style="font-size:0.74rem; color:#93C5FD; font-weight:700; text-decoration:none; white-space:nowrap;">↗ Open on YouTube</a>
            </div>
            <div style="width:100%; aspect-ratio:16/9; background:#000;">
              <iframe src="https://www.youtube-nocookie.com/embed/5KQBgmvRHnA?rel=0" title="Resistor vs Capacitor vs Inductor — Why They Behave So Differently? (Prof MAD)" loading="lazy" style="width:100%; height:100%; border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
            </div>
          </div>
        </div>
      </section>

      <!-- SECTION 2.4E: INTERACTIVE L & C DC/AC, FLYBACK BACK-EMF & RESONANCE TUNER -->
      <section id="sec-lc-interactive" class="topic-section open">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">🎯 2.4E Interactive Lab: L &amp; C Analogies, Back-EMF Flyback, RC Transients &amp; Resonance Tuner <span class="auth-badge badge-supp">Interactive Visual Module</span></h2>
          </div>
        </div>
        <div class="section-body">
          <!-- Meet the Duo: Simple Engineering Analogies -->
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(290px, 1fr)); gap:0.9rem; margin-bottom:1.1rem;">
            <div style="background:linear-gradient(135deg,#FFF7ED 0%,#FFFFFF 100%); border:1.5px solid #FDBA74; border-left:5px solid #EA580C; border-radius:10px; padding:0.9rem 1rem;">
              <div style="font-weight:800; color:#9A3412; font-size:0.98rem; margin-bottom:0.3rem;">🌀 Inductor (<var>L</var>) = Water Inertia / Heavy Flywheel</div>
              <div style="font-size:0.86rem; color:#334155; line-height:1.55;">
                &bull; <strong>Hates sudden CURRENT change</strong> (<var>v</var><sub>L</sub> = <var>L</var> &middot; d<var>i</var>/d<var>t</var>).<br>
                &bull; <strong>DC Steady State:</strong> Short circuit (<var>v</var><sub>L</sub> = 0 V, <var>X</var><sub>L</sub> = 0 &Omega;).<br>
                &bull; <strong>Switch-OFF Danger:</strong> Collapsing magnetic field creates a huge <strong>Back-EMF spike</strong> — always fit a <strong>flyback diode</strong> on DC relay coils!<br>
                &bull; <strong>AC Phase (ELI):</strong> Voltage <strong>LEADS</strong> current by 90&deg;; <var>X</var><sub>L</sub> = 2&pi;<var>fL</var> rises with frequency.
              </div>
            </div>
            <div style="background:linear-gradient(135deg,#F5F3FF 0%,#FFFFFF 100%); border:1.5px solid #C4B5FD; border-left:5px solid #7C3AED; border-radius:10px; padding:0.9rem 1rem;">
              <div style="font-weight:800; color:#5B21B6; font-size:0.98rem; margin-bottom:0.3rem;">🛢️ Capacitor (<var>C</var>) = Water Tank / Elastic Balloon</div>
              <div style="font-size:0.86rem; color:#334155; line-height:1.55;">
                &bull; <strong>Hates sudden VOLTAGE change</strong> (<var>i</var><sub>C</sub> = <var>C</var> &middot; d<var>V</var>/d<var>t</var>).<br>
                &bull; <strong>DC Steady State:</strong> Open circuit (<var>i</var><sub>C</sub> = 0 A, <var>X</var><sub>C</sub> = &infin; &Omega;).<br>
                &bull; <strong>DC Transient:</strong> Charges &amp; discharges smoothly with time constant <strong>&tau; = RC</strong> (63.2% at 1&tau;, full at 5&tau;).<br>
                &bull; <strong>AC Phase (ICE):</strong> Current <strong>LEADS</strong> voltage by 90&deg;; <var>X</var><sub>C</sub> = 1/(2&pi;<var>fC</var>) drops with frequency.
              </div>
            </div>
          </div>

          <!-- INTERACTIVE LAB A: RL BACK-EMF FLYBACK DIODE & RC CHARGE/DISCHARGE SIMULATOR -->
          <div class="sim-card" style="margin-bottom:1.25rem;">
            <div class="sim-header">
              <span>⚡ Lab A: DC Transient Simulator — RL Back-EMF (Flyback Diode) &amp; RC Charge/Discharge</span>
              <span>Auto-Scale + Click / Drag Probe</span>
            </div>
            <div class="sim-body">
              <div style="display:flex; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.85rem; align-items:center;">
                <button type="button" class="sim-btn" id="lc-mode-rl" style="background:#0B2A4A; color:#FFE6A8;">🌀 RL Switch-OFF &amp; Back-EMF Spike</button>
                <button type="button" class="sim-btn" id="lc-mode-rc" style="background:#E2E8F0; color:#0B2A4A;">🔋 RC Charge &amp; Discharge (0 &rarr; 10&tau;)</button>
                <label id="lc-flyback-wrap" style="display:inline-flex; align-items:center; gap:6px; background:#FEF3C7; border:1.5px solid #F59E0B; color:#78350F; padding:5px 11px; border-radius:8px; font-size:0.84rem; font-weight:800; cursor:pointer;">
                  <input type="checkbox" id="lc-flyback-chk"> 🛡️ Flyback Diode Protection (ON / OFF)
                </label>
              </div>
              <div class="sim-controls" style="margin-bottom:0.75rem;">
                <div class="sim-field">
                  <label for="lc-vs">DC Supply <var>V</var><sub>S</sub>: <strong id="lc-vs-lbl">24 V</strong></label>
                  <input type="range" id="lc-vs" min="5" max="48" step="1" value="24">
                </div>
                <div class="sim-field">
                  <label for="lc-r">Resistance <var>R</var>: <strong id="lc-r-lbl">24 &Omega;</strong></label>
                  <input type="range" id="lc-r" min="10" max="200" step="2" value="24">
                </div>
                <div class="sim-field">
                  <label for="lc-comp-val" id="lc-comp-title">Inductance <var>L</var>: <strong id="lc-comp-lbl">120 mH</strong></label>
                  <input type="range" id="lc-comp-val" min="20" max="500" step="10" value="120">
                </div>
              </div>
              <div style="border-radius:8px; overflow:hidden; border:1.5px solid #334155; background:#0F172A; margin-bottom:0.75rem;">
                <canvas id="t2-flyback-canvas" width="760" height="295" style="width:100%; height:auto; display:block;"></canvas>
              </div>
              <div id="t2-flyback-info" class="sim-output"></div>
            </div>
          </div>

          <!-- INTERACTIVE LAB B: LIVE RLC RESONANCE & REACTANCE CROSSOVER TUNER -->
          <div class="sim-card" style="margin-bottom:1.25rem;">
            <div class="sim-header">
              <span>🎯 Lab B: Live RLC Resonance Tuner (<var>X</var><sub>L</sub> vs <var>X</var><sub>C</sub> Crossover &amp; <var>f</var><sub>r</sub>)</span>
              <span>Click / Drag Graph to Sweep Frequency</span>
            </div>
            <div class="sim-body">
              <div class="sim-controls" style="margin-bottom:0.75rem;">
                <div class="sim-field">
                  <label for="res-r">Resistance <var>R</var>: <strong id="res-r-lbl">30 &Omega;</strong></label>
                  <input type="range" id="res-r" min="5" max="100" step="5" value="30">
                </div>
                <div class="sim-field">
                  <label for="res-l">Inductance <var>L</var>: <strong id="res-l-lbl">100 mH</strong></label>
                  <input type="range" id="res-l" min="20" max="400" step="10" value="100">
                </div>
                <div class="sim-field">
                  <label for="res-c">Capacitance <var>C</var>: <strong id="res-c-lbl">100 &mu;F</strong></label>
                  <input type="range" id="res-c" min="10" max="250" step="5" value="100">
                </div>
                <div class="sim-field">
                  <label for="res-f">Frequency <var>f</var>: <strong id="res-f-lbl">50 Hz</strong></label>
                  <input type="range" id="res-f" min="5" max="200" step="1" value="50">
                </div>
              </div>
              <div style="display:flex; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.75rem;">
                <button type="button" class="sim-btn" id="res-btn-50" style="background:#1F5FA8; color:#FFF; font-size:0.8rem; padding:5px 11px;">🇲🇾 50 Hz (Malaysia TNB)</button>
                <button type="button" class="sim-btn" id="res-btn-fr" style="background:#16A34A; color:#FFF; font-size:0.8rem; padding:5px 11px;">🎯 Jump to Resonance (<var>f</var><sub>r</sub>)</button>
              </div>
              <div style="border-radius:8px; overflow:hidden; border:1.5px solid #334155; background:#0F172A; margin-bottom:0.75rem;">
                <canvas id="t2-res-tuner-canvas" width="760" height="300" style="width:100%; height:auto; display:block;"></canvas>
              </div>
              <div id="t2-res-tuner-info" class="sim-output"></div>
            </div>
          </div>

          <!-- QUICK 5-MCQ INTERACTIVE CHECKPOINT -->
          <div style="background:#F8FAFC; border:1.5px solid #CBD5E1; border-radius:10px; padding:1rem 1.1rem;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.7rem;">
              <strong style="color:#0B2A4A; font-size:0.98rem;">✅ Quick Check: Inductors &amp; Capacitors in DC &amp; AC (5 MCQs)</strong>
              <span id="lc-mcq-score" style="background:#0B2A4A; color:#FFE6A8; padding:3px 10px; border-radius:999px; font-size:0.78rem; font-weight:800;">Score: 0 / 5</span>
            </div>
            <div id="lc-quick-quiz" style="display:flex; flex-direction:column; gap:0.75rem;"></div>
          </div>
        </div>
      </section>

      ${topic2Html}

      <!-- 2.11 INTERACTIVE STEP-BY-STEP COMPLEX AC CIRCUIT REDUCTION SOLVER (R-L, R-C & R-L-C) -->
      <section id="sec-2-11-ac-solver" class="topic-section open" style="border-left:5px solid #1F5FA8;">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">2.11 🧩 Interactive Examples: Step-by-Step Complex AC Circuit Reduction Solver (R–L, R–C &amp; R–L–C) <span class="auth-badge badge-example">Interactive Solver</span></h2>
          </div>
        </div>
        <div class="section-body">
          <p style="margin:0 0 0.7rem; font-size:0.9rem;">Select an AC circuit type below (<strong>R–L</strong>, <strong>R–C</strong>, or <strong>R–L–C</strong>), then click <strong>Next Step &rarr;</strong> to watch how parallel &amp; series blocks simplify stage-by-stage all the way down to a single basic impedance circuit (<strong>Z<sub>T</sub></strong>) with live animated current flow!</p>

          <!-- Example Switcher Tabs -->
          <div style="display:flex; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.75rem;">
            <button type="button" id="t2-ac-ex1" class="sim-btn" style="background:#0B2A4A; color:#FFE6A8; font-weight:800;">Example 1: Complex R–L (Z<sub>T</sub> = 50 &Omega;)</button>
            <button type="button" id="t2-ac-ex2" class="sim-btn" style="background:#E2E8F0; color:#0B2A4A; font-weight:800;">Example 2: Complex R–C (Z<sub>T</sub> = 50 &Omega;)</button>
            <button type="button" id="t2-ac-ex3" class="sim-btn" style="background:#E2E8F0; color:#0B2A4A; font-weight:800;">Example 3: Complex R–L–C (Z<sub>T</sub> = 50 &Omega;)</button>
          </div>

          <!-- 3-Step AC Reduction Strategy -->
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:0.6rem; margin-bottom:0.8rem; font-size:0.82rem;">
            <div style="background:#FFFFFF; border:1px solid #BFDBFE; border-left:4px solid #1F5FA8; border-radius:8px; padding:0.55rem 0.75rem;">
              <strong style="color:#1F5FA8; display:block;">1. Reduce Same-Type Blocks First</strong>
              Combine parallel <strong>R</strong> with <strong>R</strong>, parallel <strong>X<sub>L</sub></strong> with <strong>X<sub>L</sub></strong>, and parallel <strong>X<sub>C</sub></strong> with <strong>X<sub>C</sub></strong> (all in &Omega; use product/sum!).
            </div>
            <div style="background:#FFFFFF; border:1px solid #FDE68A; border-left:4px solid #D97706; border-radius:8px; padding:0.55rem 0.75rem;">
              <strong style="color:#92400E; display:block;">2. Add Series Same-Type &amp; Subtract X<sub>L</sub> &minus; X<sub>C</sub></strong>
              Add series R's to get <strong>R<sub>T</sub></strong>, series X<sub>L</sub>'s to get <strong>X<sub>LT</sub></strong>, series X<sub>C</sub>'s to get <strong>X<sub>CT</sub></strong>, then net <strong>X<sub>net</sub> = |X<sub>LT</sub> &minus; X<sub>CT</sub>|</strong>.
            </div>
            <div style="background:#FFFFFF; border:1px solid #86EFAC; border-left:4px solid #16A34A; border-radius:8px; padding:0.55rem 0.75rem;">
              <strong style="color:#166534; display:block;">3. Combine R &amp; X by Pythagoras</strong>
              Never add R + X directly! Use <strong>Z<sub>T</sub> = &radic;(R<sub>T</sub><sup>2</sup> + X<sub>net</sub><sup>2</sup>)</strong>, then find <strong>I<sub>T</sub> = V / Z<sub>T</sub></strong> and <strong>cos&phi; = R<sub>T</sub> / Z<sub>T</sub></strong>.
            </div>
          </div>

          <div class="sim-box" style="margin-bottom:0; border-color:#1F5FA8;">
            <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.5rem; margin-bottom:0.65rem;">
              <div style="display:flex; flex-wrap:wrap; align-items:center; gap:0.45rem;">
                <button type="button" id="t2-ac-prev" class="sim-btn" style="background:#E2E8F0; color:#0B2A4A; font-weight:700;" disabled>&larr; Previous</button>
                <button type="button" id="t2-ac-next" class="sim-btn" style="background:#1F5FA8; color:#FFFFFF; font-weight:800;">Next Step &rarr;</button>
                <button type="button" id="t2-ac-reset" class="sim-btn" style="background:#475569; color:#FFFFFF; font-weight:700;">↺ Reset</button>
              </div>
              <span id="t2-ac-badge" style="background:#0B2A4A; color:#FFE6A8; padding:4px 11px; border-radius:999px; font-size:0.8rem; font-weight:800;">Step 0 / 5 — Original Complex R–L Circuit</span>
            </div>

            <div id="t2-ac-pills" style="display:flex; flex-wrap:wrap; gap:4px; margin-bottom:0.7rem;"></div>

            <div style="overflow-x:auto; margin-bottom:0.7rem;">
              <canvas id="t2-acsolver-canvas" width="760" height="310" style="width:100%; max-width:760px; height:auto; display:block; margin:0 auto; border-radius:8px; background:#0F172A; border:1.5px solid #334155;"></canvas>
            </div>

            <div id="t2-ac-panel" style="background:#0B2A4A; color:#F8FAFC; border-radius:9px; padding:0.8rem 1rem; font-size:0.86rem; line-height:1.55;"></div>
          </div>
        </div>
      </section>

      <!-- TUTORIAL 2.1 LAUNCH CARD -->
      <section id="sec-tut-2-1" class="topic-section open" style="border-left:5px solid #E0A526;">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">📋 Tutorial 2.1: Individual Electromagnetism &amp; Electrostatics Assessment <span class="auth-badge badge-official">Lecturer-Controlled</span></h2>
          </div>
        </div>
        <div class="section-body">
          <p style="font-size:0.93rem; color:#334155; margin-bottom:0.85rem;">
            Complete <strong>5 unique randomized questions</strong> (assigned individually by Matric No. from a 100-question Topic 2 bank covering Sections 2.1–2.4) within <strong>60 minutes</strong>. Write full manual solutions on paper, upload 1 clear photo per question for automated OCR &amp; AI integrity verification, and download your personalized question sheet.
          </p>
          <a href="tutorial2_1.html" class="sim-btn" style="background:#0B2A4A; color:#FFE6A8; text-decoration:none; font-weight:800; display:inline-block;">📝 Open Tutorial 2.1 &rarr;</a>
        </div>
      </section>

      <!-- QUIZ -->
      <section id="sec-2-quiz" class="topic-section open">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-toggle-icon">▶</span>
            <h2 class="section-title">📝 Topic 2.0 Reinforcement Quiz (10 Questions)</h2>
          </div>
          <label class="section-done-control"><input type="checkbox" class="section-chk" data-topic="2" data-section="sec-2-quiz"><span>Mark as done</span></label>
        </div>
        <div class="section-body">
          <div id="quiz-container-2" class="quiz-container"></div>
          ${formatSyncCard(2)}
        </div>
      </section>

      <div class="ref-box">
        <h3>Topic 2.0 Sources &amp; References (APA 7th Edition)</h3>
        <ol>
          <li>Aizura Abu Bakar, &amp; Nor Hamidah Yatim. (2025). <em>Electrical &amp; Electronic Technology (DJJ20263 Course Notes, Chapter 2: Electromagnetisms and Electrostatic)</em>. Department of Mechanical Engineering (JKM), Politeknik Merlimau Melaka.</li>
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
    const topic2QuizData = ${JSON.stringify(topic2Quiz)};
    document.addEventListener('DOMContentLoaded', () => {
      EETTracker.init('2');
      EETQuiz.init('2', topic2QuizData);
      EETCalcChecker.init(2);

      // Fixed-Value Interactive Circuit Reference Studio (24 Topologies)
      const REF_STUDIO = ${JSON.stringify(REF_CASES)};
      const elRefFam = document.getElementById('ref-family');
      const elRefTopo = document.getElementById('ref-topo');
      const elRefStage = document.getElementById('ref-studio-stage');
      function renderRefStudio() {
        if (!elRefFam || !elRefTopo || !elRefStage) return;
        const item = REF_STUDIO[elRefFam.value + '-' + elRefTopo.value];
        if (!item) return;
        elRefStage.innerHTML = \`
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.5rem;">
            <strong style="color:#0B2A4A; font-size:1rem;">\${item.title}</strong>
            <span style="background:#DCE9F7; color:#0B2A4A; padding:2px 10px; border-radius:999px; font-size:0.78rem; font-weight:700;">\${item.badge}</span>
          </div>
          <div style="background:#F8FBFE; border:1px solid #C9D3E0; border-radius:8px; padding:0.65rem 0.9rem; font-size:0.9rem; margin-bottom:0.75rem;">
            <strong>Locked Given Values:</strong> \${item.given}
          </div>
          \${item.svg}
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap; margin:0.85rem 0;">
            <button type="button" class="sim-btn" id="ref-btn-s1" style="background:#1E69AA; color:#FFF;">1️⃣ Show Formula</button>
            <button type="button" class="sim-btn" id="ref-btn-s2" style="background:#14304E; color:#FFF;">2️⃣ Show Substitution</button>
            <button type="button" class="sim-btn" id="ref-btn-s3" style="background:#16A34A; color:#FFF;">3️⃣ Show Final Answer</button>
            <button type="button" class="sim-btn" id="ref-btn-hide" style="background:#64748B; color:#FFF;">🙈 Hide Steps</button>
          </div>
          <div id="ref-step-1" style="display:none; background:#EFF6FB; border-left:4px solid #1E69AA; padding:0.7rem 0.95rem; border-radius:6px; margin-bottom:0.55rem; font-size:0.9rem;">
            <strong>Step 1 — Formula:</strong><br>\${item.step1}
          </div>
          <div id="ref-step-2" style="display:none; background:#F8FAFC; border-left:4px solid #14304E; padding:0.7rem 0.95rem; border-radius:6px; margin-bottom:0.55rem; font-size:0.9rem; line-height:1.6;">
            <strong>Step 2 — Substitution &amp; Working:</strong><br>\${item.step2}
          </div>
          <div id="ref-step-3" style="display:none; background:#DCFCE7; border-left:4px solid #16A34A; padding:0.7rem 0.95rem; border-radius:6px; font-size:0.9rem; line-height:1.55; color:#14532D;">
            <strong>Step 3 — Final Answer &amp; Check:</strong><br>\${item.step3}
          </div>\`;
        document.getElementById('ref-btn-s1').addEventListener('click', () => { document.getElementById('ref-step-1').style.display = 'block'; });
        document.getElementById('ref-btn-s2').addEventListener('click', () => { document.getElementById('ref-step-1').style.display = 'block'; document.getElementById('ref-step-2').style.display = 'block'; });
        document.getElementById('ref-btn-s3').addEventListener('click', () => { document.getElementById('ref-step-1').style.display = 'block'; document.getElementById('ref-step-2').style.display = 'block'; document.getElementById('ref-step-3').style.display = 'block'; });
        document.getElementById('ref-btn-hide').addEventListener('click', () => {
          document.getElementById('ref-step-1').style.display = 'none';
          document.getElementById('ref-step-2').style.display = 'none';
          document.getElementById('ref-step-3').style.display = 'none';
        });
      }
      if (elRefFam && elRefTopo) {
        elRefFam.addEventListener('change', renderRefStudio);
        elRefTopo.addEventListener('change', renderRefStudio);
        renderRefStudio();
      }

      // Interactive Fleming Left-Hand vs Right-Hand Rule Canvas Animation
      (function initFlemingLab() {
        const canvas = document.getElementById('lab-fleming-canvas');
        const infoEl = document.getElementById('lab-fleming-info');
        const btnLeft = document.getElementById('fl-mode-left');
        const btnRight = document.getElementById('fl-mode-right');
        const btnFlipB = document.getElementById('fl-flip-b');
        const btnFlipIn = document.getElementById('fl-flip-in');
        const btnPause = document.getElementById('fl-pause');
        const ytIframe = document.getElementById('fl-yt-iframe');
        const ytExt = document.getElementById('fl-yt-ext');
        if (!canvas || !canvas.getContext) return;
        const ctx = canvas.getContext('2d');

        let mode = 'left'; // 'left' = Motor (F = I x B), 'right' = Generator (I = v x B)
        let bDir = 1;      // +1: N left -> S right, -1: S left <- N right
        let inDir = 1;     // Motor: +1 = Current OUT, -1 = Current INTO; Generator: +1 = Motion UP, -1 = Motion DOWN
        let paused = false;
        let phase = 0;

        document.querySelectorAll('.fl-short-btn').forEach((b) => {
          b.addEventListener('click', () => {
            const vid = b.getAttribute('data-vid');
            if (ytIframe) ytIframe.src = 'https://www.youtube-nocookie.com/embed/' + vid + '?rel=0&autoplay=1';
            if (ytExt) ytExt.href = 'https://www.youtube.com/shorts/' + vid;
            document.querySelectorAll('.fl-short-btn').forEach((x) => {
              x.style.background = '#334155';
              x.style.color = '#F8FAFC';
            });
            b.style.background = '#E0A526';
            b.style.color = '#0B2A4A';
          });
        });

        function updateControls() {
          if (mode === 'left') {
            btnLeft.style.background = '#0B2A4A'; btnLeft.style.color = '#FFE6A8';
            btnRight.style.background = '#E2E8F0'; btnRight.style.color = '#0B2A4A';
            btnFlipIn.textContent = inDir > 0 ? '⚡ Reverse Current: OUT (⊙)' : '⚡ Reverse Current: INTO (⊗)';
          } else {
            btnRight.style.background = '#0B2A4A'; btnRight.style.color = '#FFE6A8';
            btnLeft.style.background = '#E2E8F0'; btnLeft.style.color = '#0B2A4A';
            btnFlipIn.textContent = inDir > 0 ? '⬆️ Reverse Motion: UP' : '⬇️ Reverse Motion: DOWN';
          }
          btnFlipB.textContent = bDir > 0 ? '🔄 Flip Field: N → S' : '🔄 Flip Field: S ← N';
          btnPause.textContent = paused ? '▶ Play' : '⏸ Pause';

          const bTxt = bDir > 0 ? 'Left → Right (N → S)' : 'Right → Left (N → S)';
          if (mode === 'left') {
            const fDir = inDir * bDir; // +1 UP, -1 DOWN
            const iTxt = inDir > 0 ? 'OUT of screen (⊙)' : 'INTO screen (⊗)';
            const fTxt = fDir > 0 ? 'UPWARD (↑)' : 'DOWNWARD (↓)';
            infoEl.innerHTML = '<strong>✋ Fleming Left-Hand Rule (MOTOR — F = B·I·L·sin θ):</strong> Field <em>B</em> (Forefinger) = <strong>' + bTxt + '</strong> | Input Current <em>I</em> (Middle Finger) = <strong>' + iTxt + '</strong> &rArr; Resulting Force / Motion <em>F</em> (Thumb) = <strong style="color:#E0A526;">' + fTxt + '</strong>.';
          } else {
            const vTxt = inDir > 0 ? 'UPWARD (↑)' : 'DOWNWARD (↓)';
            const iIndDir = -(inDir * bDir); // +1 OUT, -1 INTO
            const iTxt = iIndDir > 0 ? 'OUT of screen (⊙)' : 'INTO screen (⊗)';
            infoEl.innerHTML = '<strong>🤚 Fleming Right-Hand Rule (GENERATOR — e = B·L·v·sin θ):</strong> Field <em>B</em> (Forefinger) = <strong>' + bTxt + '</strong> | Input Motion <em>v</em> (Thumb) = <strong>' + vTxt + '</strong> &rArr; Induced Current <em>I</em> (Middle Finger) = <strong style="color:#F87171;">' + iTxt + '</strong>.';
          }
        }

        btnLeft.addEventListener('click', () => { mode = 'left'; updateControls(); });
        btnRight.addEventListener('click', () => { mode = 'right'; updateControls(); });
        btnFlipB.addEventListener('click', () => { bDir = -bDir; updateControls(); });
        btnFlipIn.addEventListener('click', () => { inDir = -inDir; updateControls(); });
        btnPause.addEventListener('click', () => { paused = !paused; updateControls(); });

        function drawArrow(x1, y1, x2, y2, color, width, head) {
          const ang = Math.atan2(y2 - y1, x2 - x1);
          ctx.save();
          ctx.strokeStyle = color;
          ctx.fillStyle = color;
          ctx.lineWidth = width;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(x2, y2);
          ctx.lineTo(x2 - head * Math.cos(ang - 0.45), y2 - head * Math.sin(ang - 0.45));
          ctx.lineTo(x2 - head * Math.cos(ang + 0.45), y2 - head * Math.sin(ang + 0.45));
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        function render() {
          if (!paused) phase += 0.045;
          const W = canvas.width;
          const H = canvas.height;
          ctx.clearRect(0, 0, W, H);
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(0, 0, W, H);

          // Determine physical directions
          let motionDir, currentDir;
          if (mode === 'left') {
            currentDir = inDir;
            motionDir = inDir * bDir; // +1 UP, -1 DOWN
          } else {
            motionDir = inDir;        // +1 UP, -1 DOWN
            currentDir = -(inDir * bDir); // +1 OUT, -1 INTO
          }

          // Top banner inside canvas
          ctx.fillStyle = '#1E293B';
          ctx.fillRect(0, 0, W, 34);
          ctx.fillStyle = '#FFE6A8';
          ctx.font = 'bold 13px system-ui, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText(
            mode === 'left'
              ? 'LEFT-HAND RULE (MOTOR): Current + Field  →  Motion / Force'
              : 'RIGHT-HAND RULE (GENERATOR): Motion + Field  →  Induced Current',
            14, 22
          );

          // LEFT PANEL (x: 16..420): Animated Magnet Poles + Flux Lines + Moving Conductor
          const leftPoleX = 24;
          const rightPoleX = 342;
          const poleY = 74;
          const poleW = 54;
          const poleH = 186;

          // Left pole
          ctx.fillStyle = bDir > 0 ? '#DC2626' : '#1D4ED8';
          ctx.fillRect(leftPoleX, poleY, poleW, poleH);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 24px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(bDir > 0 ? 'N' : 'S', leftPoleX + poleW / 2, poleY + poleH / 2 + 8);

          // Right pole
          ctx.fillStyle = bDir > 0 ? '#1D4ED8' : '#DC2626';
          ctx.fillRect(rightPoleX, poleY, poleW, poleH);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(bDir > 0 ? 'S' : 'N', rightPoleX + poleW / 2, poleY + poleH / 2 + 8);

          // Animated Magnetic Flux Lines (B: N -> S)
          const drift = ((phase * 28) % 36);
          for (let row = 0; row < 5; row++) {
            const fy = poleY + 24 + row * 34;
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(leftPoleX + poleW + 4, fy);
            ctx.lineTo(rightPoleX - 4, fy);
            ctx.stroke();

            // Moving chevrons along flux line
            for (let k = 0; k < 5; k++) {
              const offset = bDir > 0 ? (k * 52 + drift) % 245 : 245 - ((k * 52 + drift) % 245);
              const ax = leftPoleX + poleW + 12 + offset;
              if (ax > leftPoleX + poleW + 10 && ax < rightPoleX - 10) {
                ctx.fillStyle = '#38BDF8';
                ctx.beginPath();
                if (bDir > 0) {
                  ctx.moveTo(ax + 6, fy); ctx.lineTo(ax - 3, fy - 4); ctx.lineTo(ax - 3, fy + 4);
                } else {
                  ctx.moveTo(ax - 6, fy); ctx.lineTo(ax + 3, fy - 4); ctx.lineTo(ax + 3, fy + 4);
                }
                ctx.closePath();
                ctx.fill();
              }
            }
          }

          // Animated Conductor Position (oscillates smoothly in direction of motionDir)
          const cx = (leftPoleX + poleW + rightPoleX) / 2;
          const cyBase = poleY + poleH / 2;
          const cyOffset = -motionDir * (Math.sin(phase) * 24 + 12);
          const cy = cyBase + cyOffset;

          // Motion / Force Arrow on Conductor (Gold)
          const arrowLen = 54;
          const fyEnd = cy - motionDir * arrowLen;
          const isForceOutput = (mode === 'left');
          drawArrow(cx, cy, cx, fyEnd, '#FBBF24', isForceOutput ? 5 : 3.5, 11);
          ctx.fillStyle = '#FDE68A';
          ctx.font = 'bold 12px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(
            (mode === 'left' ? 'FORCE F (OUTPUT)' : 'MOTION v (INPUT)'),
            cx, motionDir > 0 ? fyEnd - 8 : fyEnd + 16
          );

          // Copper Conductor Cross-Section Circle
          ctx.save();
          if (mode === 'right') {
            ctx.shadowColor = '#EF4444';
            ctx.shadowBlur = 12 + 6 * Math.sin(phase * 2);
          }
          ctx.fillStyle = '#D97706';
          ctx.strokeStyle = '#FEF3C7';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(cx, cy, 20, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();

          // Current Symbol inside Conductor: Dot (OUT) or Cross (INTO)
          ctx.strokeStyle = '#FFFFFF';
          ctx.fillStyle = '#FFFFFF';
          ctx.lineWidth = 3;
          if (currentDir > 0) {
            ctx.beginPath();
            ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.moveTo(cx - 8, cy - 8); ctx.lineTo(cx + 8, cy + 8);
            ctx.moveTo(cx + 8, cy - 8); ctx.lineTo(cx - 8, cy + 8);
            ctx.stroke();
          }

          // Label below conductor panel
          ctx.fillStyle = '#CBD5E1';
          ctx.font = '11.5px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(
            (currentDir > 0 ? '⊙ Current OUT toward you' : '⊗ Current INTO screen') +
            '  |  B: ' + (bDir > 0 ? 'N → S' : 'S ← N'),
            cx, H - 14
          );

          // RIGHT PANEL (x: 432..684): 3D Orthogonal 90-deg Finger Triad
          ctx.strokeStyle = '#334155';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(426, 46);
          ctx.lineTo(426, H - 14);
          ctx.stroke();

          const ox = 548;
          const oy = 178;
          ctx.fillStyle = '#E2E8F0';
          ctx.font = 'bold 12.5px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(mode === 'left' ? '✋ LEFT HAND (90° Axes)' : '🤚 RIGHT HAND (90° Axes)', 558, 62);

          // 1. Thumb axis (Vertical: Force / Motion)
          const ty = oy - motionDir * 74;
          drawArrow(ox, oy, ox, ty, '#FBBF24', mode === 'left' ? 5 : 3.5, 11);
          ctx.fillStyle = '#FDE68A';
          ctx.font = 'bold 11.5px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('Thumb: ' + (mode === 'left' ? 'Force (F)' : 'Motion (v)'), ox, motionDir > 0 ? ty - 10 : ty + 16);

          // 2. First Finger axis (Horizontal: Magnetic Field B)
          const bx = ox + bDir * 82;
          drawArrow(ox, oy, bx, oy, '#38BDF8', 3.5, 10);
          ctx.fillStyle = '#7DD3FC';
          ctx.textAlign = bDir > 0 ? 'right' : 'left';
          ctx.fillText('1st Finger: Field (B)', bDir > 0 ? 684 : 436, oy - 10);

          // 3. Second Finger axis (3D Diagonal Z: Current I)
          const ix = ox + (currentDir > 0 ? -56 : 56);
          const iy = oy + (currentDir > 0 ? 50 : -46);
          drawArrow(ox, oy, ix, iy, '#F87171', mode === 'right' ? 5 : 3.5, 11);
          ctx.fillStyle = '#FCA5A5';
          ctx.textAlign = 'center';
          ctx.fillText('2nd Finger: Current (I)', ix, iy + (currentDir > 0 ? 16 : -10));

          // Origin joint dot
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(ox, oy, 5, 0, Math.PI * 2);
          ctx.fill();

          // Output Badge at bottom right
          ctx.fillStyle = mode === 'left' ? 'rgba(251,191,36,0.16)' : 'rgba(248,113,113,0.18)';
          ctx.strokeStyle = mode === 'left' ? '#FBBF24' : '#F87171';
          ctx.lineWidth = 1.5;
          ctx.fillRect(442, H - 44, 236, 28);
          ctx.strokeRect(442, H - 44, 236, 28);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 11.5px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(
            mode === 'left' ? 'OUTPUT = Force (F = B·I·L·sin θ)' : 'OUTPUT = Induced I (e = B·L·v·sin θ)',
            560, H - 26
          );

          requestAnimationFrame(render);
        }

        updateControls();
        requestAnimationFrame(render);
      })();

      // Interactive AC R / L / C / R-L / R-C / R-L-C Waveform & Leading/Lagging Phasor Lab
      (function initACWaveformLab() {
        const canvas = document.getElementById('lab-acw-canvas');
        const cktCanvas = document.getElementById('lab-acw-circuit-canvas');
        const cktBadge = document.getElementById('acw-ckt-badge');
        const boxR = document.getElementById('acw-box-r');
        const boxL = document.getElementById('acw-box-l');
        const boxC = document.getElementById('acw-box-c');
        const infoEl = document.getElementById('lab-acw-info');
        const vsSlider = document.getElementById('acw-vs');
        const rSlider = document.getElementById('acw-r');
        const lSlider = document.getElementById('acw-l');
        const cSlider = document.getElementById('acw-c');
        const fSlider = document.getElementById('acw-f');
        const probeSel = document.getElementById('acw-probe');
        const pauseBtn = document.getElementById('acw-pause');
        const chkVs = document.getElementById('acw-chk-vs');
        const chkI = document.getElementById('acw-chk-i');
        const chkVr = document.getElementById('acw-chk-vr');
        const chkVl = document.getElementById('acw-chk-vl');
        const chkVc = document.getElementById('acw-chk-vc');
        if (!canvas || !canvas.getContext) return;
        const ctx = canvas.getContext('2d');
        const cktCtx = cktCanvas && cktCanvas.getContext ? cktCanvas.getContext('2d') : null;

        let mode = 'RLC';
        let paused = false;
        let tPhase = 0;
        let cktFlow = 0;
        let acwProbeFrac = null;
        let acwPlotBox = null;

        document.querySelectorAll('.acw-mode-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            mode = btn.getAttribute('data-mode');
            document.querySelectorAll('.acw-mode-btn').forEach((b) => {
              b.style.background = '#E2E8F0';
              b.style.color = '#0B2A4A';
            });
            btn.style.background = '#0B2A4A';
            btn.style.color = '#FFE6A8';
            if (mode === 'R') probeSel.value = 'VR';
            else if (mode === 'L') probeSel.value = 'VL';
            else if (mode === 'C') probeSel.value = 'VC';
            else probeSel.value = 'VR';
            updateReadout();
          });
        });

        pauseBtn.addEventListener('click', () => {
          paused = !paused;
          pauseBtn.textContent = paused ? '▶ Play' : '⏸ Pause';
        });

        function getParams() {
          const Vs = vsSlider ? parseFloat(vsSlider.value) : 230;
          const Rraw = parseFloat(rSlider.value);
          const Lraw = parseFloat(lSlider.value); // mH
          const Craw = parseFloat(cSlider.value); // uF
          const f = parseFloat(fSlider.value);
          const vsLbl = document.getElementById('acw-vs-val');
          if (vsLbl) vsLbl.textContent = Vs + ' V';
          document.getElementById('acw-r-val').textContent = Rraw + ' Ω';
          document.getElementById('acw-l-val').textContent = Lraw + ' mH';
          document.getElementById('acw-c-val').textContent = Craw + ' µF';
          document.getElementById('acw-f-val').textContent = f + ' Hz';
          const hasR = (mode === 'R' || mode === 'RL' || mode === 'RC' || mode === 'RLC');
          const hasL = (mode === 'L' || mode === 'RL' || mode === 'RLC');
          const hasC = (mode === 'C' || mode === 'RC' || mode === 'RLC');

          const R = hasR ? Rraw : 0;
          const XL = hasL ? (2 * Math.PI * f * (Lraw * 1e-3)) : 0;
          const XC = hasC ? (1 / (2 * Math.PI * f * (Craw * 1e-6))) : 0;
          const Xnet = XL - XC;
          const Z = Math.max(0.001, Math.hypot(R, Xnet));
          const I = Vs / Z;
          const phiRad = Math.atan2(Xnet, R); // >0: V leads I (Lagging I), <0: I leads V (Leading I)
          const phiDeg = phiRad * (180 / Math.PI);
          const pf = Math.cos(phiRad);
          const VR = I * R;
          const VL = I * XL;
          const VC = I * XC;
          return { Vs, R, Lraw, Craw, XL, XC, Xnet, Z, I, phiRad, phiDeg, pf, VR, VL, VC, f, hasR, hasL, hasC };
        }

        function updateReadout() {
          const p = getParams();
          if (boxR) boxR.style.opacity = p.hasR ? '1' : '0.42';
          if (boxL) boxL.style.opacity = p.hasL ? '1' : '0.42';
          if (boxC) boxC.style.opacity = p.hasC ? '1' : '0.42';
          const modeTitles = { R: 'Pure R Circuit', L: 'Pure L Circuit', C: 'Pure C Circuit', RL: 'Series R–L Circuit', RC: 'Series R–C Circuit', RLC: 'Series R–L–C Circuit' };
          if (cktBadge) cktBadge.textContent = (modeTitles[mode] || mode) + ' • I = ' + p.I.toFixed(2) + ' A';
          let stateBadge = '<strong style="color:#16A34A;">IN PHASE / RESONANCE (Unity PF)</strong>';
          if (p.phiDeg > 1.0) {
            stateBadge = '<strong style="color:#EA580C;">LAGGING (Current lags Voltage by ' + p.phiDeg.toFixed(1) + '&deg; — Inductive)</strong>';
          } else if (p.phiDeg < -1.0) {
            stateBadge = '<strong style="color:#0284C7;">LEADING (Current leads Voltage by ' + Math.abs(p.phiDeg).toFixed(1) + '&deg; — Capacitive)</strong>';
          }
          const probe = probeSel.value;
          let vOutLabel = 'V_R = ' + p.VR.toFixed(1) + ' V';
          if (probe === 'VL') vOutLabel = 'V_L = ' + p.VL.toFixed(1) + ' V';
          else if (probe === 'VC') vOutLabel = 'V_C = ' + p.VC.toFixed(1) + ' V';
          else if (probe === 'VS') vOutLabel = 'V_S = ' + p.Vs.toFixed(1) + ' V';

          infoEl.innerHTML =
            '<strong>Mode: ' + mode + ' (V<sub>S</sub> = ' + p.Vs.toFixed(0) + ' V, f = ' + p.f + ' Hz)</strong> &nbsp;|&nbsp; ' + stateBadge + '<br>' +
            'X<sub>L</sub> = <strong>' + p.XL.toFixed(1) + ' &Omega;</strong> &nbsp;|&nbsp; ' +
            'X<sub>C</sub> = <strong>' + p.XC.toFixed(1) + ' &Omega;</strong> &nbsp;|&nbsp; ' +
            'Z = <strong>' + p.Z.toFixed(1) + ' &Omega;</strong> &nbsp;|&nbsp; ' +
            'I = <strong>' + p.I.toFixed(2) + ' A</strong> &nbsp;|&nbsp; ' +
            'PF (cos &phi;) = <strong>' + p.pf.toFixed(3) + '</strong><br>' +
            'Component Voltages: V<sub>R</sub> = <strong>' + p.VR.toFixed(1) + ' V</strong> · ' +
            'V<sub>L</sub> = <strong>' + p.VL.toFixed(1) + ' V</strong> · ' +
            'V<sub>C</sub> = <strong>' + p.VC.toFixed(1) + ' V</strong> &nbsp;|&nbsp; ' +
            '<span style="color:#0B2A4A; font-weight:800;">Selected Output Load: ' + vOutLabel + '</span>';
        }

        [vsSlider, rSlider, lSlider, cSlider, fSlider, probeSel, chkVs, chkI, chkVr, chkVl, chkVc].forEach((el) => {
          if (!el) return;
          el.addEventListener('input', updateReadout);
          el.addEventListener('change', updateReadout);
        });

        function drawArrow(x1, y1, x2, y2, color, lw, head) {
          const ang = Math.atan2(y2 - y1, x2 - x1);
          ctx.save();
          ctx.strokeStyle = color;
          ctx.fillStyle = color;
          ctx.lineWidth = lw;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(x2, y2);
          ctx.lineTo(x2 - head * Math.cos(ang - 0.42), y2 - head * Math.sin(ang - 0.42));
          ctx.lineTo(x2 - head * Math.cos(ang + 0.42), y2 - head * Math.sin(ang + 0.42));
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        function drawLiveCircuit(p) {
          if (!cktCtx || !cktCanvas) return;
          const cw = cktCanvas.width, ch = cktCanvas.height;
          cktCtx.clearRect(0, 0, cw, ch);
          cktCtx.fillStyle = '#0F172A';
          cktCtx.fillRect(0, 0, cw, ch);

          // Instantaneous current synced with oscilloscope tPhase (i(t) = sin(-tPhase))
          const iNorm = Math.sin(-tPhase);
          const speedScale = Math.min(1.6, Math.max(0.35, p.I / 6));
          if (!paused) cktFlow += 0.0085 * speedScale * iNorm;

          const x1 = 56, x2 = 398, y1 = 56, y2 = 166;
          // Active elements list
          const elems = [];
          if (p.hasR) elems.push({ key: 'R', probe: 'VR', val: p.R + ' Ω', vVal: p.VR, color: '#38BDF8', label: 'R' });
          if (p.hasL) elems.push({ key: 'L', probe: 'VL', val: p.Lraw + ' mH (' + p.XL.toFixed(0) + 'Ω)', vVal: p.VL, color: '#FB923C', label: 'L' });
          if (p.hasC) elems.push({ key: 'C', probe: 'VC', val: p.Craw + ' µF (' + p.XC.toFixed(0) + 'Ω)', vVal: p.VC, color: '#C084FC', label: 'C' });

          // Compute X positions along top rail for 1, 2, or 3 elements
          const span = x2 - x1;
          elems.forEach((el, idx) => {
            el.cx = x1 + (span * (idx + 1)) / (elems.length + 1);
          });

          // Draw outer wire loop
          cktCtx.strokeStyle = '#94A3B8';
          cktCtx.lineWidth = 2.4;
          cktCtx.strokeRect(x1, y1, x2 - x1, y2 - y1);

          // Moving AC current particles around loop
          const topLen = x2 - x1, sideLen = y2 - y1, perim = 2 * (topLen + sideLen);
          function ptOnLoop(u) {
            let d = ((u % 1) + 1) % 1 * perim;
            if (d < topLen) return { x: x1 + d, y: y1 };
            d -= topLen;
            if (d < sideLen) return { x: x2, y: y1 + d };
            d -= sideLen;
            if (d < topLen) return { x: x2 - d, y: y2 };
            d -= topLen;
            return { x: x1, y: y2 - d };
          }
          for (let i = 0; i < 16; i++) {
            const pt = ptOnLoop(cktFlow + i / 16);
            cktCtx.fillStyle = iNorm >= 0 ? '#4ADE80' : '#FB923C';
            cktCtx.beginPath();
            cktCtx.arc(pt.x, pt.y, 3.6, 0, Math.PI * 2);
            cktCtx.fill();
          }

          // AC Supply Source on left wire (x1, (y1+y2)/2)
          const sy = (y1 + y2) / 2;
          const isProbeVS = probeSel && probeSel.value === 'VS';
          cktCtx.fillStyle = '#0F172A';
          cktCtx.fillRect(x1 - 22, sy - 22, 44, 44);
          cktCtx.save();
          if (isProbeVS) { cktCtx.shadowColor = '#FBBF24'; cktCtx.shadowBlur = 10; }
          cktCtx.strokeStyle = '#FBBF24';
          cktCtx.lineWidth = isProbeVS ? 3 : 2.2;
          cktCtx.beginPath(); cktCtx.arc(x1, sy, 18, 0, Math.PI * 2); cktCtx.stroke();
          cktCtx.restore();
          cktCtx.fillStyle = '#FDE68A';
          cktCtx.font = 'bold 14px system-ui, sans-serif';
          cktCtx.textAlign = 'center';
          cktCtx.fillText('~', x1, sy + 5);
          cktCtx.fillStyle = '#FDE68A';
          cktCtx.font = 'bold 10px system-ui, sans-serif';
          cktCtx.fillText('VS = ' + p.Vs + 'V', x1, sy - 25);
          cktCtx.fillStyle = '#94A3B8';
          cktCtx.font = '9.5px system-ui, sans-serif';
          cktCtx.fillText(p.f + ' Hz', x1, sy + 30);

          // Draw each active component along top wire with live voltage badge
          const activeProbe = probeSel ? probeSel.value : 'VR';
          elems.forEach((el) => {
            const isSelected = activeProbe === el.probe;
            cktCtx.fillStyle = '#0F172A';
            cktCtx.fillRect(el.cx - 28, y1 - 15, 56, 30);

            cktCtx.save();
            if (isSelected) { cktCtx.shadowColor = el.color; cktCtx.shadowBlur = 12; }
            if (el.key === 'R') {
              cktCtx.fillStyle = '#1E293B';
              cktCtx.strokeStyle = el.color;
              cktCtx.lineWidth = isSelected ? 2.8 : 2.2;
              cktCtx.fillRect(el.cx - 24, y1 - 9, 48, 18);
              cktCtx.strokeRect(el.cx - 24, y1 - 9, 48, 18);
            } else if (el.key === 'L') {
              // Pulsing magnetic flux ellipse
              if (Math.abs(iNorm) > 0.05) {
                cktCtx.save();
                cktCtx.strokeStyle = 'rgba(251,146,60,' + (Math.abs(iNorm) * 0.55).toFixed(2) + ')';
                cktCtx.setLineDash([3, 3]);
                cktCtx.lineWidth = 1.4;
                cktCtx.beginPath(); cktCtx.ellipse(el.cx, y1, 30, 17, 0, 0, Math.PI * 2); cktCtx.stroke();
                cktCtx.restore();
              }
              cktCtx.strokeStyle = el.color;
              cktCtx.lineWidth = isSelected ? 3.2 : 2.6;
              cktCtx.beginPath();
              for (let k = 0; k < 4; k++) cktCtx.arc(el.cx - 18 + k * 12, y1, 6, Math.PI, 0, false);
              cktCtx.stroke();
            } else {
              // Capacitor plates + pulsing +/- charges
              cktCtx.strokeStyle = '#94A3B8';
              cktCtx.lineWidth = 2.4;
              cktCtx.beginPath();
              cktCtx.moveTo(el.cx - 28, y1); cktCtx.lineTo(el.cx - 6, y1);
              cktCtx.moveTo(el.cx + 6, y1); cktCtx.lineTo(el.cx + 28, y1);
              cktCtx.stroke();
              cktCtx.strokeStyle = el.color;
              cktCtx.lineWidth = isSelected ? 3.4 : 2.8;
              cktCtx.beginPath();
              cktCtx.moveTo(el.cx - 6, y1 - 13); cktCtx.lineTo(el.cx - 6, y1 + 13);
              cktCtx.moveTo(el.cx + 6, y1 - 13); cktCtx.lineTo(el.cx + 6, y1 + 13);
              cktCtx.stroke();
              const qSign = Math.sin(-tPhase - Math.PI / 2);
              if (Math.abs(qSign) > 0.1) {
                cktCtx.font = 'bold 10px system-ui, sans-serif';
                cktCtx.fillStyle = qSign >= 0 ? '#F87171' : '#38BDF8';
                cktCtx.fillText(qSign >= 0 ? '+' : '−', el.cx - 13, y1 - 7);
                cktCtx.fillStyle = qSign >= 0 ? '#38BDF8' : '#F87171';
                cktCtx.fillText(qSign >= 0 ? '−' : '+', el.cx + 13, y1 - 7);
              }
            }
            cktCtx.restore();

            // Component Name & Value above
            cktCtx.textAlign = 'center';
            cktCtx.fillStyle = el.color;
            cktCtx.font = 'bold 10.5px system-ui, sans-serif';
            cktCtx.fillText(el.label + ' = ' + el.val, el.cx, y1 - 22);

            // Voltage drop pill below component
            const vTxt = el.probe + ' = ' + el.vVal.toFixed(1) + ' V';
            cktCtx.fillStyle = isSelected ? 'rgba(251,191,36,0.22)' : 'rgba(30,41,59,0.9)';
            cktCtx.fillRect(el.cx - 42, y1 + 20, 84, 18);
            cktCtx.strokeStyle = isSelected ? '#FBBF24' : el.color;
            cktCtx.lineWidth = isSelected ? 1.6 : 1;
            cktCtx.strokeRect(el.cx - 42, y1 + 20, 84, 18);
            cktCtx.fillStyle = isSelected ? '#FDE68A' : '#FFFFFF';
            cktCtx.font = 'bold 9.8px system-ui, sans-serif';
            cktCtx.fillText(vTxt, el.cx, y1 + 32);
          });

          // Live Ammeter (A) on bottom wire center
          const ax = (x1 + x2) / 2;
          cktCtx.fillStyle = '#064E3B';
          cktCtx.strokeStyle = '#34D399';
          cktCtx.lineWidth = 2.2;
          cktCtx.beginPath(); cktCtx.arc(ax, y2, 14, 0, Math.PI * 2); cktCtx.fill(); cktCtx.stroke();
          cktCtx.fillStyle = '#A7F3D0';
          cktCtx.font = 'bold 11px system-ui, sans-serif';
          cktCtx.textAlign = 'center';
          cktCtx.fillText('A', ax, y2 + 4);
          cktCtx.fillStyle = '#4ADE80';
          cktCtx.font = 'bold 10.5px system-ui, sans-serif';
          cktCtx.fillText('I = ' + p.I.toFixed(2) + ' A  |  Z = ' + p.Z.toFixed(1) + ' Ω', ax, y2 + 27);

          // Bottom status bar (current direction)
          cktCtx.fillStyle = iNorm >= 0 ? '#86EFAC' : '#FDBA74';
          cktCtx.font = 'bold 10px system-ui, sans-serif';
          cktCtx.fillText(iNorm >= 0 ? 'AC Current Direction: → Clockwise (+Half-Cycle)' : 'AC Current Direction: ← Counter-Clockwise (−Half-Cycle)', cw / 2, ch - 8);
        }

        function render() {
          if (!paused) tPhase += 0.032;
          const p = getParams();
          drawLiveCircuit(p);
          const W = canvas.width;
          const H = canvas.height;
          ctx.clearRect(0, 0, W, H);
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(0, 0, W, H);

          // Left Oscilloscope Area: x = 62..486, y = 46..304
          const gx0 = 62, gx1 = 486, gy0 = 46, gy1 = 304;
          const gW = gx1 - gx0;
          const gH = gy1 - gy0;
          const gMid = (gy0 + gy1) / 2;
          const gAmp = gH / 2;
          acwPlotBox = { l: gx0, t: gy0, w: gW, h: gH };

          // True Auto-Scale Y-axis based on instantaneous peak voltages (SQRT2 * RMS)
          const rawPeakV = Math.max(10, p.Vs, p.hasR ? p.VR : 0, p.hasL ? p.VL : 0, p.hasC ? p.VC : 0) * Math.SQRT2;
          const ySym = window.EETGraph ? window.EETGraph.niceSymmetric(rawPeakV, 3) : { yMax: Math.ceil(rawPeakV * 1.15 / 50) * 50 };
          const maxV = ySym.yMax;

          // Title bar
          ctx.fillStyle = '#1E293B';
          ctx.fillRect(0, 0, W, 32);
          ctx.fillStyle = '#FFE6A8';
          ctx.font = 'bold 12.5px system-ui, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText('1. LIVE AC WAVEFORMS (Auto-Scale + Interactive Probe)', 14, 21);
          ctx.fillText('2. PHASOR DIAGRAM (Leading / Lagging)', 512, 21);

          // Plot background
          ctx.fillStyle = '#0B1324';
          ctx.fillRect(gx0, gy0, gW, gH);

          // Horizontal Grid lines & Y-axis numeric ticks (-maxV to +maxV)
          for (let j = -3; j <= 3; j++) {
            const fracY = j / 3;
            const y = gMid - fracY * gAmp;
            const vTick = fracY * maxV;
            ctx.strokeStyle = j === 0 ? 'rgba(148, 163, 184, 0.55)' : 'rgba(148, 163, 184, 0.16)';
            ctx.lineWidth = j === 0 ? 1.5 : 1;
            ctx.beginPath(); ctx.moveTo(gx0, y); ctx.lineTo(gx1, y); ctx.stroke();
            ctx.fillStyle = j === 0 ? '#E2E8F0' : '#94A3B8';
            ctx.font = '10px system-ui, sans-serif';
            ctx.textAlign = 'right';
            ctx.fillText((vTick > 0 ? '+' : '') + Math.round(vTick) + 'V', gx0 - 6, y + 3.5);
          }

          // Vertical Grid lines & X-axis numeric ticks (0° to 360°)
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
          ctx.lineWidth = 1;
          for (let deg = 0; deg <= 360; deg += 90) {
            const x = gx0 + (deg / 360) * gW;
            ctx.beginPath(); ctx.moveTo(x, gy0); ctx.lineTo(x, gy1); ctx.stroke();
            ctx.fillStyle = '#94A3B8';
            ctx.font = '10.5px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(deg + '°', x, gy1 + 15);
          }
          ctx.strokeStyle = '#64748B';
          ctx.lineWidth = 1.4;
          ctx.strokeRect(gx0, gy0, gW, gH);

          // X & Y Axis Labels
          ctx.fillStyle = '#E0A526';
          ctx.font = 'bold 11px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('Electrical Angle ωt [degrees] — Click / drag graph to probe', gx0 + gW / 2, H - 10);
          ctx.save();
          ctx.translate(15, gy0 + gH / 2);
          ctx.rotate(-Math.PI / 2);
          ctx.fillText('Voltage v(t) [V]', 0, 0);
          ctx.restore();

          const probe = probeSel.value;

          function plotWave(ampPeak, phaseOffsetRad, color, lw, glow) {
            const ampNorm = ampPeak / maxV;
            if (ampNorm < 0.005) return;
            ctx.save();
            ctx.beginPath(); ctx.rect(gx0, gy0, gW, gH); ctx.clip();
            ctx.strokeStyle = color;
            ctx.lineWidth = lw;
            if (glow) {
              ctx.shadowColor = color;
              ctx.shadowBlur = 10;
            }
            ctx.beginPath();
            for (let i = 0; i <= 180; i++) {
              const theta = (i / 180) * Math.PI * 2;
              const x = gx0 + (i / 180) * gW;
              const y = gMid - Math.sin(theta - tPhase + phaseOffsetRad) * ampNorm * gAmp;
              if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            }
            ctx.stroke();
            ctx.restore();
          }

          // Reference: Current I is at phase 0
          if (chkVr.checked && p.hasR) {
            plotWave(p.VR * Math.SQRT2, 0, '#38BDF8', probe === 'VR' ? 3.6 : 2.0, probe === 'VR');
          }
          if (chkVl.checked && p.hasL) {
            plotWave(p.VL * Math.SQRT2, Math.PI / 2, '#FB923C', probe === 'VL' ? 3.6 : 2.0, probe === 'VL');
          }
          if (chkVc.checked && p.hasC) {
            plotWave(p.VC * Math.SQRT2, -Math.PI / 2, '#C084FC', probe === 'VC' ? 3.6 : 2.0, probe === 'VC');
          }
          if (chkVs.checked) {
            plotWave(p.Vs * Math.SQRT2, p.phiRad, '#FBBF24', probe === 'VS' ? 3.6 : 2.5, probe === 'VS');
          }
          if (chkI.checked) {
            plotWave(maxV * 0.55, 0, '#22C55E', 2.6, false);
          }

          // Interactive Click/Drag Marking Point Probe on AC Oscilloscope
          if (window.EETGraph && acwPlotBox) {
            if (acwProbeFrac !== null) {
              const thetaP = acwProbeFrac * Math.PI * 2;
              const degP = acwProbeFrac * 360;
              const probeX = gx0 + acwProbeFrac * gW;
              const items = [];
              if (chkVs.checked) {
                const vS = p.Vs * Math.SQRT2 * Math.sin(thetaP - tPhase + p.phiRad);
                items.push({ color: '#FBBF24', py: gMid - (vS / maxV) * gAmp, text: 'v_S = ' + vS.toFixed(1) + ' V' });
              }
              if (chkVr.checked && p.hasR) {
                const vR = p.VR * Math.SQRT2 * Math.sin(thetaP - tPhase);
                items.push({ color: '#38BDF8', py: gMid - (vR / maxV) * gAmp, text: 'v_R = ' + vR.toFixed(1) + ' V' });
              }
              if (chkVl.checked && p.hasL) {
                const vL = p.VL * Math.SQRT2 * Math.sin(thetaP - tPhase + Math.PI / 2);
                items.push({ color: '#FB923C', py: gMid - (vL / maxV) * gAmp, text: 'v_L = ' + vL.toFixed(1) + ' V' });
              }
              if (chkVc.checked && p.hasC) {
                const vC = p.VC * Math.SQRT2 * Math.sin(thetaP - tPhase - Math.PI / 2);
                items.push({ color: '#C084FC', py: gMid - (vC / maxV) * gAmp, text: 'v_C = ' + vC.toFixed(1) + ' V' });
              }
              if (chkI.checked) {
                const iInst = p.I * Math.SQRT2 * Math.sin(thetaP - tPhase);
                items.push({ color: '#22C55E', py: gMid - Math.sin(thetaP - tPhase) * 0.55 * gAmp, text: 'i(t) = ' + iInst.toFixed(2) + ' A' });
              }
              window.EETGraph.drawProbe(ctx, acwPlotBox, probeX, 'ωt = ' + degP.toFixed(1) + '° (Paused)', items);
            } else {
              window.EETGraph.drawHint(ctx, acwPlotBox, 'Click / drag wave to inspect values (dbl-click play)');
            }
          }

          // Phase shift indicator banner inside oscilloscope
          const statusText = p.phiDeg > 1.0
            ? ('I LAGS V_S by ' + p.phiDeg.toFixed(1) + '° (Inductive)')
            : (p.phiDeg < -1.0
              ? ('I LEADS V_S by ' + Math.abs(p.phiDeg).toFixed(1) + '° (Capacitive)')
              : 'I & V_S IN PHASE (0° — Unity PF)');
          const statusColor = p.phiDeg > 1.0 ? '#FB923C' : (p.phiDeg < -1.0 ? '#38BDF8' : '#22C55E');
          ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
          ctx.fillRect(gx0 + 8, gy0 + 4, 245, 22);
          ctx.strokeStyle = statusColor;
          ctx.lineWidth = 1.2;
          ctx.strokeRect(gx0 + 8, gy0 + 4, 245, 22);
          ctx.fillStyle = statusColor;
          ctx.font = 'bold 11.5px system-ui, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText(statusText, gx0 + 16, gy0 + 19);

          // Output Load Probe Tag
          ctx.fillStyle = '#E2E8F0';
          ctx.font = 'bold 11px system-ui, sans-serif';
          ctx.textAlign = 'right';
          ctx.fillText('Glowing trace = Output Load (' + probe + ')', gx1 - 6, gy0 + 18);

          // RIGHT PANEL: Phasor Vector Diagram (x: 500..750)
          ctx.strokeStyle = '#334155';
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(498, 42); ctx.lineTo(498, H - 14); ctx.stroke();

          const px = 616;
          const py = 186;
          const pRadius = 96;

          // Reference axes
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.moveTo(px - 88, py); ctx.lineTo(px + 108, py);
          ctx.moveTo(px, py - 108); ctx.lineTo(px, py + 108);
          ctx.stroke();
          ctx.setLineDash([]);

          // Current I reference phasor along 0 deg (Green)
          drawArrow(px, py, px + 62, py, '#22C55E', 3.2, 9);
          ctx.fillStyle = '#4ADE80';
          ctx.font = 'bold 11.5px system-ui, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText('I (0°)', px + 66, py + 14);

          // V_R phasor (0 deg, Cyan)
          if (p.hasR && p.VR > 0.5) {
            const lenR = Math.max(18, (p.VR / maxV) * pRadius);
            drawArrow(px, py, px + lenR, py, '#38BDF8', 2.6, 8);
            ctx.fillStyle = '#7DD3FC';
            ctx.fillText('V_R', px + lenR + 4, py - 5);
          }

          // V_L phasor (+90 deg UP, Orange)
          if (p.hasL && p.VL > 0.5) {
            const lenL = Math.max(18, (p.VL / maxV) * pRadius);
            drawArrow(px, py, px, py - lenL, '#FB923C', 2.6, 8);
            ctx.fillStyle = '#FDBA74';
            ctx.textAlign = 'center';
            ctx.fillText('V_L (+90°)', px, py - lenL - 8);
          }

          // V_C phasor (-90 deg DOWN, Purple)
          if (p.hasC && p.VC > 0.5) {
            const lenC = Math.max(18, (p.VC / maxV) * pRadius);
            drawArrow(px, py, px, py + lenC, '#C084FC', 2.6, 8);
            ctx.fillStyle = '#D8B4FE';
            ctx.textAlign = 'center';
            ctx.fillText('V_C (-90°)', px, py + lenC + 15);
          }

          // Resultant Supply Voltage Phasor V_S at angle phiRad (Gold)
          const lenS = Math.max(24, (p.Vs / maxV) * pRadius);
          const sx = px + Math.cos(p.phiRad) * lenS;
          const sy = py - Math.sin(p.phiRad) * lenS;
          drawArrow(px, py, sx, sy, '#FBBF24', 3.4, 10);
          ctx.fillStyle = '#FDE68A';
          ctx.font = 'bold 12px system-ui, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText('V_S', sx + 6, sy + (p.phiRad >= 0 ? -4 : 12));

          // Phase angle arc
          if (Math.abs(p.phiDeg) > 2) {
            ctx.strokeStyle = statusColor;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(px, py, 32, 0, -p.phiRad, p.phiRad > 0);
            ctx.stroke();
            ctx.fillStyle = statusColor;
            ctx.font = 'bold 11px system-ui, sans-serif';
            ctx.fillText('φ=' + p.phiDeg.toFixed(0) + '°', px + 36, py + (p.phiRad > 0 ? -16 : 24));
          }

          // Bottom badge on phasor panel
          ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
          ctx.fillRect(512, H - 38, 232, 24);
          ctx.strokeStyle = statusColor;
          ctx.strokeRect(512, H - 38, 232, 24);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 11px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('PF = cos φ = ' + p.pf.toFixed(2) + (p.phiDeg > 1 ? ' Lag' : (p.phiDeg < -1 ? ' Lead' : ' Unity')), 628, H - 22);

          requestAnimationFrame(render);
        }

        if (window.EETGraph) {
          window.EETGraph.bindPointerProbe(
            canvas,
            () => acwPlotBox,
            (frac, cx) => {
              if (!acwPlotBox || cx > acwPlotBox.l + acwPlotBox.w + 8) return;
              paused = true;
              if (pauseBtn) pauseBtn.textContent = '▶ Play';
              acwProbeFrac = frac;
            },
            () => {
              acwProbeFrac = null;
              paused = false;
              if (pauseBtn) pauseBtn.textContent = '⏸ Pause';
            }
          );
        }

        updateReadout();
        requestAnimationFrame(render);
      })();

      // ================================================================
      // 2.4A-1: INTERACTIVE XL = 2*pi*f*L GRAPH & OHM CALCULATOR
      // ================================================================
      (function initInductiveReactanceGraph() {
        const cv = document.getElementById('t2-xl-canvas');
        const slL = document.getElementById('t2-xl-L');
        const slF = document.getElementById('t2-xl-f');
        const valL = document.getElementById('t2-xl-L-val');
        const valF = document.getElementById('t2-xl-f-val');
        const readout = document.getElementById('t2-xl-readout');
        if (!cv || !slL || !slF) return;
        const ctx = cv.getContext('2d');

        function draw() {
          const LmH = Number(slL.value) || 100;
          const L = LmH / 1000;
          const f = Number(slF.value) || 0;
          const XL = 2 * Math.PI * f * L;

          if (valL) valL.textContent = LmH + ' mH (' + L.toFixed(3) + ' H)';
          if (valF) valF.textContent = f === 0 ? '0 Hz (DC Steady)' : (f === 50 ? '50 Hz (Malaysia TNB)' : (f + ' Hz'));

          const i230 = XL > 0.01 ? (230 / XL).toFixed(2) + ' A' : 'Limited by R only (DC Short)';
          const badge = f === 0
            ? '<span style="background:#16A34A;color:#FFF;padding:2px 8px;border-radius:999px;font-weight:800;">DC Short Circuit (X_L = 0 Ω)</span>'
            : (XL < 25
                ? '<span style="background:#2563EB;color:#FFF;padding:2px 8px;border-radius:999px;font-weight:800;">Low AC Opposition</span>'
                : '<span style="background:#D97706;color:#FFF;padding:2px 8px;border-radius:999px;font-weight:800;">Strong AC Opposition</span>');

          if (readout) {
            readout.innerHTML = '<span><strong>Formula:</strong> X<sub>L</sub> = 2&pi;fL = 2&pi; &times; ' + f + ' &times; ' + L.toFixed(3) + ' = <strong style="color:#FDE68A; font-size:1rem;">' + XL.toFixed(2) + ' &Omega;</strong></span>'
              + '<span><strong>Ref. Current @ 230 V:</strong> ' + i230 + '</span>'
              + badge;
          }

          const W = cv.width, H = cv.height;
          ctx.clearRect(0, 0, W, H);
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(0, 0, W, H);

          const padL = 68, padR = 26, padT = 26, padB = 44;
          const gW = W - padL - padR;
          const gH = H - padT - padB;
          const fMax = 200;
          const xlAtMax = 2 * Math.PI * fMax * L;
          const yMax = Math.max(50, Math.ceil(xlAtMax / 50) * 50);

          // Grid lines
          ctx.strokeStyle = 'rgba(148,163,184,0.18)';
          ctx.lineWidth = 1;
          for (let i = 0; i <= 5; i++) {
            const y = padT + (gH * i) / 5;
            ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + gW, y); ctx.stroke();
            const yVal = Math.round(yMax * (1 - i / 5));
            ctx.fillStyle = '#94A3B8';
            ctx.font = '11px system-ui, sans-serif';
            ctx.textAlign = 'right';
            ctx.fillText(yVal + ' Ω', padL - 8, y + 4);
          }
          for (let fTick = 0; fTick <= fMax; fTick += 25) {
            const x = padL + (fTick / fMax) * gW;
            ctx.beginPath(); ctx.moveTo(x, padT); ctx.lineTo(x, padT + gH); ctx.stroke();
            ctx.fillStyle = '#94A3B8';
            ctx.font = '11px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(fTick + ' Hz', x, padT + gH + 17);
          }

          // Axes
          ctx.strokeStyle = '#CBD5E1';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(padL, padT);
          ctx.lineTo(padL, padT + gH);
          ctx.lineTo(padL + gW, padT + gH);
          ctx.stroke();

          // Axis labels
          ctx.fillStyle = '#E2E8F0';
          ctx.font = 'bold 12px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('Supply Frequency, f (Hz)', padL + gW / 2, H - 8);
          ctx.save();
          ctx.translate(16, padT + gH / 2);
          ctx.rotate(-Math.PI / 2);
          ctx.fillText('Inductive Reactance, XL (Ω)', 0, 0);
          ctx.restore();

          // Linear slope line XL = 2*pi*f*L
          const xEnd = padL + gW;
          const yEnd = padT + gH - (xlAtMax / yMax) * gH;
          ctx.strokeStyle = '#38BDF8';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(padL, padT + gH);
          ctx.lineTo(xEnd, yEnd);
          ctx.stroke();

          // Operating point (f, XL)
          const px = padL + (f / fMax) * gW;
          const py = padT + gH - (XL / yMax) * gH;

          ctx.save();
          ctx.setLineDash([5, 4]);
          ctx.strokeStyle = '#FBBF24';
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(px, padT + gH); ctx.lineTo(px, py); ctx.lineTo(padL, py); ctx.stroke();
          ctx.restore();

          ctx.fillStyle = '#F59E0B';
          ctx.beginPath(); ctx.arc(px, py, 7, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2; ctx.stroke();

          const lblX = px > padL + gW - 155 ? px - 148 : px + 12;
          const lblY = py < padT + 26 ? py + 22 : py - 12;
          ctx.fillStyle = 'rgba(15,23,42,0.92)';
          ctx.fillRect(lblX - 4, lblY - 14, 146, 22);
          ctx.strokeStyle = '#FBBF24';
          ctx.lineWidth = 1;
          ctx.strokeRect(lblX - 4, lblY - 14, 146, 22);
          ctx.fillStyle = '#FDE68A';
          ctx.font = 'bold 11.5px system-ui, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText('(' + f + ' Hz, ' + XL.toFixed(1) + ' Ω)', lblX + 2, lblY + 1);

          // Reference marking dots along XL slope (50 Hz TNB & 150 Hz) + interactive hint
          if (window.EETGraph) {
            const boxXL = { l: padL, t: padT, w: gW, h: gH };
            const xl50 = 2 * Math.PI * 50 * L;
            window.EETGraph.drawMarkers(ctx, boxXL, [
              { x: padL + (50 / fMax) * gW, y: padT + gH - (xl50 / yMax) * gH, color: '#38BDF8', label: '50Hz: ' + xl50.toFixed(1) + 'Ω', pos: 'below' }
            ]);
            window.EETGraph.drawHint(ctx, boxXL, 'Click / drag graph to move frequency marking point');
          }
        }

        if (window.EETGraph) {
          window.EETGraph.bindPointerProbe(
            cv,
            () => ({ l: 68, t: 26, w: cv.width - 68 - 26, h: cv.height - 26 - 44 }),
            (frac) => { slF.value = Math.round(frac * 200); draw(); },
            () => { slF.value = 50; draw(); }
          );
        }

        slL.addEventListener('input', draw);
        slF.addEventListener('input', draw);
        document.querySelectorAll('.t2-xl-L-pre').forEach(b => b.addEventListener('click', () => { slL.value = b.dataset.val; draw(); }));
        document.querySelectorAll('.t2-xl-f-pre').forEach(b => b.addEventListener('click', () => { slF.value = b.dataset.val; draw(); }));
        draw();
      })();

      // ================================================================
      // 2.4B: BASIC INDUCTOR CIRCUIT SIMULATOR (DC vs AC, V & H, MOTION & WAVEFORMS)
      // ================================================================
      (function initBasicInductorSim() {
        const cv = document.getElementById('t2-ind-sim-canvas');
        const slV = document.getElementById('t2-ind-V');
        const slL = document.getElementById('t2-ind-L');
        const slR = document.getElementById('t2-ind-R');
        const valV = document.getElementById('t2-ind-V-val');
        const valL = document.getElementById('t2-ind-L-val');
        const valR = document.getElementById('t2-ind-R-val');
        const readout = document.getElementById('t2-ind-readout');
        const btnDC = document.getElementById('t2-ind-mode-dc');
        const btnAC = document.getElementById('t2-ind-mode-ac');
        const btnReplay = document.getElementById('t2-ind-replay');
        const btnPause = document.getElementById('t2-ind-pause');
        if (!cv || !slV || !slL || !slR) return;
        const ctx = cv.getContext('2d');

        let mode = 'DC';
        let paused = false;
        let simT = 0; // seconds (scaled for smooth visual observation)
        let particlePhase = 0;
        let lastTs = 0;
        let indProbeFrac = null;
        let indScopeBox = null;

        function setMode(m) {
          mode = m;
          simT = 0;
          if (btnDC) {
            btnDC.style.background = mode === 'DC' ? '#1F5FA8' : '#E2E8F0';
            btnDC.style.color = mode === 'DC' ? '#FFFFFF' : '#0B2A4A';
          }
          if (btnAC) {
            btnAC.style.background = mode === 'AC' ? '#D97706' : '#E2E8F0';
            btnAC.style.color = mode === 'AC' ? '#FFFFFF' : '#0B2A4A';
          }
          if (btnReplay) btnReplay.style.display = mode === 'DC' ? 'inline-block' : 'none';
          updateStats();
        }

        function getParams() {
          const V = Number(slV.value) || 24;
          const LmH = Number(slL.value) || 100;
          const L = LmH / 1000;
          const R = Number(slR.value) || 10;
          const f = 50;
          const XL = 2 * Math.PI * f * L;
          const Z = Math.hypot(R, XL);
          const tau = L / R;
          const iDCMax = V / R;
          const iACrms = V / Z;
          const phiRad = Math.atan2(XL, R);
          const phiDeg = (phiRad * 180) / Math.PI;
          const WL = 0.5 * L * (mode === 'DC' ? iDCMax * iDCMax : iACrms * iACrms);
          return { V, LmH, L, R, f, XL, Z, tau, iDCMax, iACrms, phiRad, phiDeg, WL };
        }

        function updateStats() {
          const p = getParams();
          if (valV) valV.textContent = p.V + ' V' + (mode === 'AC' ? ' RMS' : ' DC');
          if (valL) valL.textContent = p.LmH + ' mH (' + p.L.toFixed(2) + ' H)';
          if (valR) valR.textContent = p.R + ' Ω';
          if (readout) {
            if (mode === 'DC') {
              readout.innerHTML = '<span><strong>DC Steady Current:</strong> I = V/R = <strong style="color:#4ADE80;">' + p.iDCMax.toFixed(2) + ' A</strong></span>'
                + '<span><strong>Time Constant:</strong> &tau; = L/R = <strong style="color:#FDE68A;">' + (p.tau * 1000).toFixed(1) + ' ms</strong> (5&tau; = ' + (p.tau * 5000).toFixed(0) + ' ms)</span>'
                + '<span><strong>Stored Energy:</strong> W<sub>L</sub> = ' + p.WL.toFixed(3) + ' J</span>';
            } else {
              readout.innerHTML = '<span><strong>X<sub>L</sub> (50 Hz):</strong> <strong style="color:#38BDF8;">' + p.XL.toFixed(2) + ' &Omega;</strong></span>'
                + '<span><strong>Z = &radic;(R&sup2;+X<sub>L</sub>&sup2;):</strong> ' + p.Z.toFixed(2) + ' &Omega;</span>'
                + '<span><strong>I<sub>RMS</sub>:</strong> <strong style="color:#4ADE80;">' + p.iACrms.toFixed(2) + ' A</strong></span>'
                + '<span><strong>Phase Lag (&phi;):</strong> <strong style="color:#FDE68A;">' + p.phiDeg.toFixed(1) + '&deg; (I lags V)</strong></span>';
            }
          }
        }

        function loopPoint(u) {
          // Rectangular loop: (44,68) -> (272,68) -> (272,240) -> (44,240) -> (44,68)
          const x1 = 44, x2 = 272, y1 = 68, y2 = 240;
          const top = x2 - x1, side = y2 - y1;
          const perim = 2 * (top + side);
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
          const p = getParams();

          // Normalized instantaneous current in [-1, 1] for visual animation
          let iNorm = 0;
          if (mode === 'DC') {
            if (!paused) simT = Math.min(6, simT + dt * 1.15); // visual time in units of tau (0..6 tau)
            iNorm = 1 - Math.exp(-simT);
            if (!paused) particlePhase += dt * 0.42 * iNorm;
          } else {
            if (!paused) simT += dt * 2.2; // visual angular progress
            iNorm = Math.sin(simT - p.phiRad);
            if (!paused) particlePhase += dt * 0.38 * iNorm;
          }

          const W = cv.width, H = cv.height;
          ctx.clearRect(0, 0, W, H);
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(0, 0, W, H);

          // Divider
          ctx.strokeStyle = '#334155';
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(318, 12); ctx.lineTo(318, H - 12); ctx.stroke();

          // === LEFT PANEL: ANIMATED BASIC INDUCTOR CIRCUIT ===
          ctx.fillStyle = '#E2E8F0';
          ctx.font = 'bold 12px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(mode === 'DC' ? 'Basic DC Inductor Circuit (R-L)' : 'Basic AC Inductor Circuit (50 Hz R-L)', 158, 28);

          // Wire loop
          ctx.strokeStyle = '#94A3B8';
          ctx.lineWidth = 2.6;
          ctx.strokeRect(44, 68, 228, 172);

          // Source symbol on left wire (x=44, y=154)
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(24, 130, 40, 48);
          ctx.strokeStyle = mode === 'DC' ? '#38BDF8' : '#FBBF24';
          ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.arc(44, 154, 19, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 11px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(mode === 'DC' ? '+  −' : '~', 44, 158);
          ctx.fillStyle = '#BAE6FD';
          ctx.font = 'bold 10.5px system-ui, sans-serif';
          ctx.fillText(p.V + ' V', 44, 188);

          // Resistor R on top wire (x=122..190, y=68)
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(122, 56, 68, 24);
          ctx.fillStyle = '#1E293B';
          ctx.strokeStyle = '#4ADE80';
          ctx.lineWidth = 2;
          ctx.fillRect(126, 60, 60, 16);
          ctx.strokeRect(126, 60, 60, 16);
          ctx.fillStyle = '#BBF7D0';
          ctx.font = 'bold 10px system-ui, sans-serif';
          ctx.fillText('R = ' + p.R + ' Ω', 156, 52);

          // Inductor Coil L on right wire (x=272, y=110..198) + Animated Magnetic Flux Rings
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(256, 108, 32, 92);
          const fluxMag = Math.abs(iNorm);
          if (fluxMag > 0.04) {
            for (let ring = 1; ring <= 3; ring++) {
              ctx.save();
              ctx.strokeStyle = iNorm >= 0
                ? 'rgba(56,189,248,' + (fluxMag * (0.55 - ring * 0.12)).toFixed(2) + ')'
                : 'rgba(251,146,60,' + (fluxMag * (0.55 - ring * 0.12)).toFixed(2) + ')';
              ctx.lineWidth = 1.6;
              ctx.setLineDash([4, 3]);
              ctx.beginPath();
              ctx.ellipse(272, 154, 14 + ring * 9, 44 + ring * 6, 0, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }
          }
          // Draw 4 inductor arcs vertically along x=272
          ctx.strokeStyle = '#F59E0B';
          ctx.lineWidth = 3;
          ctx.beginPath();
          for (let k = 0; k < 4; k++) {
            const cy = 122 + k * 21;
            ctx.arc(272, cy, 10.5, -Math.PI / 2, Math.PI / 2, false);
          }
          ctx.stroke();
          ctx.fillStyle = '#FDE68A';
          ctx.font = 'bold 10.5px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('L = ' + p.LmH + ' mH', 240, 102);

          // Moving current particles around loop
          const numDots = 14;
          for (let i = 0; i < numDots; i++) {
            const pt = loopPoint(particlePhase + i / numDots);
            ctx.fillStyle = iNorm >= 0 ? '#4ADE80' : '#FB923C';
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
            ctx.fill();
          }

          // Direction & status legend at bottom of left panel
          ctx.fillStyle = '#CBD5E1';
          ctx.font = '10.5px system-ui, sans-serif';
          ctx.textAlign = 'center';
          const dirTxt = mode === 'DC'
            ? (simT < 4.5 ? 'Charging flux: i(t) rising (' + Math.round(iNorm * 100) + '% of I_max)' : 'Steady DC: Flux locked, i(t) = ' + p.iDCMax.toFixed(2) + ' A')
            : (iNorm >= 0 ? 'AC +Half-Cycle: Current → (Clockwise)' : 'AC −Half-Cycle: Current ← (Counter-Clockwise)');
          ctx.fillText(dirTxt, 158, H - 20);

          // === RIGHT PANEL: LIVE OSCILLOSCOPE WAVEFORMS ===
          const ox = 352, oy = 46, ow = W - ox - 20, oh = H - oy - 54;
          ctx.fillStyle = '#E2E8F0';
          ctx.font = 'bold 12px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(mode === 'DC' ? 'DC Switch-ON Transient: V, i(t) & Back-EMF vL(t)' : 'AC Waveforms (50 Hz): Supply v(t) vs Lagging i(t)', ox + ow / 2, 28);

          // Scope box & grid (with Y-axis ticks, X/Y labels, markers & click/drag probe)
          const gx = ox + 38, gy = oy, gw = ow - 40, gh = oh - 12;
          indScopeBox = { l: gx, t: gy, w: gw, h: gh };
          ctx.fillStyle = '#020617';
          ctx.fillRect(gx, gy, gw, gh);
          ctx.strokeStyle = '#475569';
          ctx.lineWidth = 1.2;
          ctx.strokeRect(gx, gy, gw, gh);

          if (mode === 'DC') {
            const yMaxV = window.EETGraph ? window.EETGraph.niceStep(p.V * 1.15, 4) * 4 : Math.ceil(p.V * 1.15 / 5) * 5;
            const mapX = (tTau) => gx + (tTau / 6) * gw;
            const mapY = (v) => gy + gh - (v / yMaxV) * gh;

            // Horizontal grid & Y-axis ticks (0 to yMaxV)
            ctx.strokeStyle = 'rgba(148,163,184,0.16)';
            ctx.lineWidth = 1;
            ctx.font = '9.5px system-ui, sans-serif';
            for (let j = 0; j <= 4; j++) {
              const vTk = (yMaxV * j) / 4;
              const y = mapY(vTk);
              ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx + gw, y); ctx.stroke();
              ctx.fillStyle = '#94A3B8'; ctx.textAlign = 'right';
              ctx.fillText(Math.round(vTk) + 'V', gx - 5, y + 3.5);
            }
            // Vertical grid & X-axis ticks (0τ to 6τ)
            for (let g = 0; g <= 6; g++) {
              const tx = mapX(g);
              ctx.beginPath(); ctx.moveTo(tx, gy); ctx.lineTo(tx, gy + gh); ctx.stroke();
              ctx.fillStyle = '#94A3B8'; ctx.textAlign = 'center';
              ctx.fillText(g + 'τ', tx, gy + gh + 12);
            }
            // X & Y Axis Labels
            ctx.fillStyle = '#E0A526'; ctx.font = 'bold 9.5px system-ui, sans-serif'; ctx.textAlign = 'center';
            ctx.fillText('Time t [τ] (1τ = ' + (p.tau * 1000).toFixed(1) + ' ms) — Click / drag to probe', gx + gw / 2, gy + gh + 25);
            ctx.save(); ctx.translate(ox + 7, gy + gh / 2); ctx.rotate(-Math.PI / 2);
            ctx.fillText('Voltage [V]', 0, 0); ctx.restore();

            // Constant DC Supply V (Blue)
            ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.moveTo(gx, mapY(p.V)); ctx.lineTo(gx + gw, mapY(p.V)); ctx.stroke();

            // Current rise i(t) scaled to V height (Green)
            ctx.strokeStyle = '#4ADE80'; ctx.lineWidth = 2.6;
            ctx.beginPath();
            for (let px = 0; px <= gw; px += 2) {
              const tTau = (px / gw) * 6;
              const y = mapY(p.V * (1 - Math.exp(-tTau)));
              if (px === 0) ctx.moveTo(gx + px, y); else ctx.lineTo(gx + px, y);
            }
            ctx.stroke();

            // Decaying Back-EMF vL(t) = V * e^(-t/tau) (Red dashed)
            ctx.save();
            ctx.strokeStyle = '#F87171'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
            ctx.beginPath();
            for (let px = 0; px <= gw; px += 2) {
              const tTau = (px / gw) * 6;
              const y = mapY(p.V * Math.exp(-tTau));
              if (px === 0) ctx.moveTo(gx + px, y); else ctx.lineTo(gx + px, y);
            }
            ctx.stroke();
            ctx.restore();

            if (window.EETGraph) {
              const i1 = p.iDCMax * (1 - Math.exp(-1));
              window.EETGraph.drawMarkers(ctx, indScopeBox, [
                { x: mapX(1), y: mapY(p.V * 0.632), color: '#4ADE80', label: '1τ: ' + i1.toFixed(2) + 'A (63%)', pos: 'below' },
                { x: mapX(5), y: mapY(p.V * 0.993), color: '#38BDF8', label: '5τ: ' + p.iDCMax.toFixed(2) + 'A', pos: 'below' }
              ]);
              if (indProbeFrac !== null) {
                const tTauP = indProbeFrac * 6;
                const iP = p.iDCMax * (1 - Math.exp(-tTauP));
                const vLP = p.V * Math.exp(-tTauP);
                window.EETGraph.drawProbe(ctx, indScopeBox, mapX(tTauP), 't = ' + tTauP.toFixed(2) + 'τ (' + (tTauP * p.tau * 1000).toFixed(1) + ' ms)', [
                  { color: '#4ADE80', py: mapY(p.V * (1 - Math.exp(-tTauP))), text: 'i(t) = ' + iP.toFixed(2) + ' A' },
                  { color: '#F87171', py: mapY(vLP), text: 'vL(t) = ' + vLP.toFixed(1) + ' V' }
                ]);
              } else {
                const cx = mapX(simT);
                const cyI = mapY(p.V * (1 - Math.exp(-simT)));
                ctx.fillStyle = '#4ADE80'; ctx.beginPath(); ctx.arc(cx, cyI, 5, 0, Math.PI * 2); ctx.fill();
                ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.5; ctx.stroke();
              }
            }

            ctx.font = 'bold 10px system-ui, sans-serif'; ctx.textAlign = 'left';
            ctx.fillStyle = '#38BDF8'; ctx.fillText('— V=' + p.V + 'V', gx, H - 6);
            ctx.fillStyle = '#4ADE80'; ctx.fillText('— i(t)', gx + 82, H - 6);
            ctx.fillStyle = '#F87171'; ctx.fillText('-- vL(t)', gx + 132, H - 6);
          } else {
            const vPk = p.V * Math.SQRT2;
            const iPk = p.iACrms * Math.SQRT2;
            const ySym = window.EETGraph ? window.EETGraph.niceSymmetric(vPk, 2) : { yMax: Math.ceil(vPk * 1.15 / 10) * 10 };
            const yMaxV = ySym.yMax;
            const midY = gy + gh / 2;
            const mapY = (v) => midY - (v / yMaxV) * (gh / 2);

            ctx.strokeStyle = 'rgba(148,163,184,0.16)'; ctx.lineWidth = 1;
            ctx.font = '9.5px system-ui, sans-serif';
            for (let j = -2; j <= 2; j++) {
              const vTk = (yMaxV * j) / 2;
              const y = mapY(vTk);
              ctx.strokeStyle = j === 0 ? 'rgba(148,163,184,0.5)' : 'rgba(148,163,184,0.16)';
              ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx + gw, y); ctx.stroke();
              ctx.fillStyle = '#94A3B8'; ctx.textAlign = 'right';
              ctx.fillText((vTk > 0 ? '+' : '') + Math.round(vTk) + 'V', gx - 5, y + 3.5);
            }
            for (let deg = 0; deg <= 720; deg += 180) {
              const tx = gx + (deg / 720) * gw;
              ctx.strokeStyle = 'rgba(148,163,184,0.16)';
              ctx.beginPath(); ctx.moveTo(tx, gy); ctx.lineTo(tx, gy + gh); ctx.stroke();
              ctx.fillStyle = '#94A3B8'; ctx.textAlign = 'center';
              ctx.fillText(deg + '°', tx, gy + gh + 12);
            }
            ctx.fillStyle = '#E0A526'; ctx.font = 'bold 9.5px system-ui, sans-serif'; ctx.textAlign = 'center';
            ctx.fillText('Angle ωt [°] (2 Cycles @ 50 Hz) — Click / drag to probe', gx + gw / 2, gy + gh + 25);
            ctx.save(); ctx.translate(ox + 7, gy + gh / 2); ctx.rotate(-Math.PI / 2);
            ctx.fillText('v(t) [V]', 0, 0); ctx.restore();

            ctx.save(); ctx.beginPath(); ctx.rect(gx, gy, gw, gh); ctx.clip();
            ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 2.4;
            ctx.beginPath();
            for (let px = 0; px <= gw; px += 2) {
              const ang = (px / gw) * Math.PI * 4 - simT;
              const y = mapY(vPk * Math.sin(ang));
              if (px === 0) ctx.moveTo(gx + px, y); else ctx.lineTo(gx + px, y);
            }
            ctx.stroke();

            ctx.strokeStyle = '#4ADE80'; ctx.lineWidth = 2.6;
            ctx.beginPath();
            for (let px = 0; px <= gw; px += 2) {
              const ang = (px / gw) * Math.PI * 4 - simT - p.phiRad;
              const y = midY - Math.sin(ang) * (gh * 0.34);
              if (px === 0) ctx.moveTo(gx + px, y); else ctx.lineTo(gx + px, y);
            }
            ctx.stroke();
            ctx.restore();

            if (window.EETGraph && indProbeFrac !== null) {
              const angP = indProbeFrac * Math.PI * 4 - simT;
              const vInst = vPk * Math.sin(angP);
              const iInst = iPk * Math.sin(angP - p.phiRad);
              window.EETGraph.drawProbe(ctx, indScopeBox, gx + indProbeFrac * gw, 'ωt = ' + (indProbeFrac * 720).toFixed(0) + '° (Paused)', [
                { color: '#38BDF8', py: mapY(vInst), text: 'v(t) = ' + vInst.toFixed(1) + ' V' },
                { color: '#4ADE80', py: midY - Math.sin(angP - p.phiRad) * (gh * 0.34), text: 'i(t) = ' + iInst.toFixed(2) + ' A' }
              ]);
            }

            ctx.font = 'bold 10px system-ui, sans-serif'; ctx.textAlign = 'left';
            ctx.fillStyle = '#38BDF8'; ctx.fillText('— v(t) (±' + vPk.toFixed(0) + 'V)', gx, H - 6);
            ctx.fillStyle = '#4ADE80'; ctx.fillText('— i(t) (lags ' + p.phiDeg.toFixed(1) + '°)', gx + 122, H - 6);
          }

          requestAnimationFrame(render);
        }

        if (window.EETGraph) {
          window.EETGraph.bindPointerProbe(
            cv,
            () => indScopeBox,
            (frac, cx) => {
              if (!indScopeBox || cx < indScopeBox.l - 6) return;
              paused = true;
              if (btnPause) btnPause.textContent = '▶ Play';
              indProbeFrac = frac;
            },
            () => {
              indProbeFrac = null;
              paused = false;
              if (btnPause) btnPause.textContent = '⏸ Pause';
            }
          );
        }

        slV.addEventListener('input', updateStats);
        slL.addEventListener('input', updateStats);
        slR.addEventListener('input', updateStats);
        if (btnDC) btnDC.addEventListener('click', () => setMode('DC'));
        if (btnAC) btnAC.addEventListener('click', () => setMode('AC'));
        if (btnReplay) btnReplay.addEventListener('click', () => { simT = 0; paused = false; if (btnPause) btnPause.textContent = '⏸ Pause'; });
        if (btnPause) btnPause.addEventListener('click', () => { paused = !paused; btnPause.textContent = paused ? '▶ Play' : '⏸ Pause'; });

        setMode('DC');
        requestAnimationFrame(render);
      })();

      // ================================================================
      // 2.4C: INTERACTIVE XC = 1 / (2*pi*f*C) GRAPH & OHM CALCULATOR
      // ================================================================
      (function initCapacitiveReactanceGraph() {
        const cv = document.getElementById('t2-xc-canvas');
        const slC = document.getElementById('t2-xc-C');
        const slF = document.getElementById('t2-xc-f');
        const valC = document.getElementById('t2-xc-C-val');
        const valF = document.getElementById('t2-xc-f-val');
        const readout = document.getElementById('t2-xc-readout');
        if (!cv || !slC || !slF) return;
        const ctx = cv.getContext('2d');

        function draw() {
          const CuF = Number(slC.value) || 100;
          const C = CuF * 1e-6;
          const f = Number(slF.value) || 0;
          const XC = f > 0 ? (1 / (2 * Math.PI * f * C)) : Infinity;

          if (valC) valC.textContent = CuF + ' μF (' + C.toFixed(6) + ' F)';
          if (valF) valF.textContent = f === 0 ? '0 Hz (DC Steady)' : (f === 50 ? '50 Hz (Malaysia TNB)' : (f + ' Hz'));

          const i230 = isFinite(XC) ? (230 / XC).toFixed(2) + ' A' : '0.00 A (DC Blocked)';
          const badge = f === 0
            ? '<span style="background:#DC2626;color:#FFF;padding:2px 8px;border-radius:999px;font-weight:800;">DC Open Circuit (X_C = ∞ Ω)</span>'
            : (XC < 35
                ? '<span style="background:#16A34A;color:#FFF;padding:2px 8px;border-radius:999px;font-weight:800;">Low AC Opposition (Passes High f)</span>'
                : '<span style="background:#7C3AED;color:#FFF;padding:2px 8px;border-radius:999px;font-weight:800;">Moderate / High AC Opposition</span>');

          if (readout) {
            const xcStr = isFinite(XC) ? (XC.toFixed(2) + ' &Omega;') : '&infin; &Omega;';
            readout.innerHTML = '<span><strong>Formula:</strong> X<sub>C</sub> = 1 / (2&pi; &times; ' + f + ' &times; ' + CuF + '&mu;F) = <strong style="color:#E9D5FF; font-size:1rem;">' + xcStr + '</strong></span>'
              + '<span><strong>Ref. Current @ 230 V:</strong> ' + i230 + '</span>'
              + badge;
          }

          const W = cv.width, H = cv.height;
          ctx.clearRect(0, 0, W, H);
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(0, 0, W, H);

          const padL = 68, padR = 26, padT = 26, padB = 44;
          const gW = W - padL - padR;
          const gH = H - padT - padB;
          const fMax = 200;
          // Scale Y-axis neatly around f=10 Hz value so curve is always readable
          const xcAt10 = 1 / (2 * Math.PI * 10 * C);
          const yMax = Math.max(50, Math.ceil(Math.min(xcAt10, 2000) / 50) * 50);

          // Grid lines
          ctx.strokeStyle = 'rgba(148,163,184,0.18)';
          ctx.lineWidth = 1;
          for (let i = 0; i <= 5; i++) {
            const y = padT + (gH * i) / 5;
            ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + gW, y); ctx.stroke();
            const yVal = Math.round(yMax * (1 - i / 5));
            ctx.fillStyle = '#94A3B8';
            ctx.font = '11px system-ui, sans-serif';
            ctx.textAlign = 'right';
            ctx.fillText(yVal + ' Ω', padL - 8, y + 4);
          }
          for (let fTick = 0; fTick <= fMax; fTick += 25) {
            const x = padL + (fTick / fMax) * gW;
            ctx.beginPath(); ctx.moveTo(x, padT); ctx.lineTo(x, padT + gH); ctx.stroke();
            ctx.fillStyle = '#94A3B8';
            ctx.font = '11px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(fTick + ' Hz', x, padT + gH + 17);
          }

          // Axes
          ctx.strokeStyle = '#CBD5E1';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(padL, padT);
          ctx.lineTo(padL, padT + gH);
          ctx.lineTo(padL + gW, padT + gH);
          ctx.stroke();

          ctx.fillStyle = '#E2E8F0';
          ctx.font = 'bold 12px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('Supply Frequency, f (Hz)', padL + gW / 2, H - 8);
          ctx.save();
          ctx.translate(16, padT + gH / 2);
          ctx.rotate(-Math.PI / 2);
          ctx.fillText('Capacitive Reactance, XC (Ω)', 0, 0);
          ctx.restore();

          // Inverse hyperbola curve XC = 1 / (2*pi*f*C)
          ctx.strokeStyle = '#C084FC';
          ctx.lineWidth = 3;
          ctx.beginPath();
          let started = false;
          for (let fPt = 1; fPt <= fMax; fPt += 1) {
            const val = 1 / (2 * Math.PI * fPt * C);
            if (val > yMax) continue;
            const x = padL + (fPt / fMax) * gW;
            const y = padT + gH - (val / yMax) * gH;
            if (!started) { ctx.moveTo(x, y); started = true; }
            else ctx.lineTo(x, y);
          }
          ctx.stroke();

          // Operating point (f, XC)
          if (f > 0 && isFinite(XC)) {
            const px = padL + (f / fMax) * gW;
            const clampedY = Math.min(XC, yMax);
            const py = padT + gH - (clampedY / yMax) * gH;
            ctx.save();
            ctx.setLineDash([5, 4]);
            ctx.strokeStyle = '#2DD4BF';
            ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(px, padT + gH); ctx.lineTo(px, py); ctx.lineTo(padL, py); ctx.stroke();
            ctx.restore();

            ctx.fillStyle = '#14B8A6';
            ctx.beginPath(); ctx.arc(px, py, 7, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2; ctx.stroke();

            const lblX = px > padL + gW - 165 ? px - 158 : px + 12;
            const lblY = py < padT + 26 ? py + 22 : py - 12;
            ctx.fillStyle = 'rgba(15,23,42,0.92)';
            ctx.fillRect(lblX - 4, lblY - 14, 156, 22);
            ctx.strokeStyle = '#2DD4BF';
            ctx.lineWidth = 1;
            ctx.strokeRect(lblX - 4, lblY - 14, 156, 22);
            ctx.fillStyle = '#99F6E4';
            ctx.font = 'bold 11.5px system-ui, sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText('(' + f + ' Hz, ' + XC.toFixed(1) + ' Ω)', lblX + 2, lblY + 1);
          } else {
            ctx.fillStyle = 'rgba(220,38,38,0.9)';
            ctx.fillRect(padL + 12, padT + 8, 220, 24);
            ctx.fillStyle = '#FFFFFF';
            ctx.font = 'bold 11.5px system-ui, sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText('f = 0 Hz (DC) → XC = ∞ Ω (Open)', padL + 20, padT + 24);
          }

          if (window.EETGraph) {
            const boxXC = { l: padL, t: padT, w: gW, h: gH };
            const xc50 = 1 / (2 * Math.PI * 50 * C);
            if (xc50 <= yMax) {
              window.EETGraph.drawMarkers(ctx, boxXC, [
                { x: padL + (50 / fMax) * gW, y: padT + gH - (xc50 / yMax) * gH, color: '#C084FC', label: '50Hz: ' + xc50.toFixed(1) + 'Ω', pos: 'above' }
              ]);
            }
            window.EETGraph.drawHint(ctx, boxXC, 'Click / drag graph to move frequency marking point');
          }
        }

        if (window.EETGraph) {
          window.EETGraph.bindPointerProbe(
            cv,
            () => ({ l: 68, t: 26, w: cv.width - 68 - 26, h: cv.height - 26 - 44 }),
            (frac) => { slF.value = Math.round(frac * 200); draw(); },
            () => { slF.value = 50; draw(); }
          );
        }

        slC.addEventListener('input', draw);
        slF.addEventListener('input', draw);
        document.querySelectorAll('.t2-xc-C-pre').forEach(b => b.addEventListener('click', () => { slC.value = b.dataset.val; draw(); }));
        document.querySelectorAll('.t2-xc-f-pre').forEach(b => b.addEventListener('click', () => { slF.value = b.dataset.val; draw(); }));
        draw();
      })();

      // ================================================================
      // 2.4D: BASIC CAPACITOR CIRCUIT SIMULATOR (DC vs AC, V & C, MOTION & WAVEFORMS)
      // ================================================================
      (function initBasicCapacitorSim() {
        const cv = document.getElementById('t2-cap-sim-canvas');
        const slV = document.getElementById('t2-cap-V');
        const slC = document.getElementById('t2-cap-C');
        const slR = document.getElementById('t2-cap-R');
        const valV = document.getElementById('t2-cap-V-val');
        const valC = document.getElementById('t2-cap-C-val');
        const valR = document.getElementById('t2-cap-R-val');
        const readout = document.getElementById('t2-cap-readout');
        const btnDC = document.getElementById('t2-cap-mode-dc');
        const btnAC = document.getElementById('t2-cap-mode-ac');
        const btnReplay = document.getElementById('t2-cap-replay');
        const btnPause = document.getElementById('t2-cap-pause');
        if (!cv || !slV || !slC || !slR) return;
        const ctx = cv.getContext('2d');

        let mode = 'DC';
        let paused = false;
        let simT = 0;
        let particlePhase = 0;
        let lastTs = 0;
        let capProbeFrac = null;
        let capScopeBox = null;

        function setMode(m) {
          mode = m;
          simT = 0;
          if (btnDC) {
            btnDC.style.background = mode === 'DC' ? '#7C3AED' : '#E2E8F0';
            btnDC.style.color = mode === 'DC' ? '#FFFFFF' : '#0B2A4A';
          }
          if (btnAC) {
            btnAC.style.background = mode === 'AC' ? '#0D9488' : '#E2E8F0';
            btnAC.style.color = mode === 'AC' ? '#FFFFFF' : '#0B2A4A';
          }
          if (btnReplay) btnReplay.style.display = mode === 'DC' ? 'inline-block' : 'none';
          updateStats();
        }

        function getParams() {
          const V = Number(slV.value) || 24;
          const CuF = Number(slC.value) || 100;
          const C = CuF * 1e-6;
          const R = Number(slR.value) || 20;
          const f = 50;
          const XC = 1 / (2 * Math.PI * f * C);
          const Z = Math.hypot(R, XC);
          const tau = R * C;
          const iDCInit = V / R;
          const iACrms = V / Z;
          const phiRad = Math.atan2(XC, R);
          const phiDeg = (phiRad * 180) / Math.PI;
          const WC = 0.5 * C * V * V;
          return { V, CuF, C, R, f, XC, Z, tau, iDCInit, iACrms, phiRad, phiDeg, WC };
        }

        function updateStats() {
          const p = getParams();
          if (valV) valV.textContent = p.V + ' V' + (mode === 'AC' ? ' RMS' : ' DC');
          if (valC) valC.textContent = p.CuF + ' μF';
          if (valR) valR.textContent = p.R + ' Ω';
          if (readout) {
            if (mode === 'DC') {
              readout.innerHTML = '<span><strong>Initial Surge I<sub>0</sub>:</strong> V/R = <strong style="color:#4ADE80;">' + p.iDCInit.toFixed(2) + ' A</strong> &rarr; 0 A (charged)</span>'
                + '<span><strong>Time Constant:</strong> &tau; = RC = <strong style="color:#E9D5FF;">' + (p.tau * 1000).toFixed(2) + ' ms</strong> (5&tau; = ' + (p.tau * 5000).toFixed(1) + ' ms)</span>'
                + '<span><strong>Stored Energy:</strong> W<sub>C</sub> = ' + (p.WC * 1000).toFixed(2) + ' mJ</span>';
            } else {
              readout.innerHTML = '<span><strong>X<sub>C</sub> (50 Hz):</strong> <strong style="color:#C084FC;">' + p.XC.toFixed(2) + ' &Omega;</strong></span>'
                + '<span><strong>Z = &radic;(R&sup2;+X<sub>C</sub>&sup2;):</strong> ' + p.Z.toFixed(2) + ' &Omega;</span>'
                + '<span><strong>I<sub>RMS</sub>:</strong> <strong style="color:#4ADE80;">' + p.iACrms.toFixed(2) + ' A</strong></span>'
                + '<span><strong>Phase Lead (&phi;):</strong> <strong style="color:#99F6E4;">' + p.phiDeg.toFixed(1) + '&deg; (I leads V)</strong></span>';
            }
          }
        }

        function loopPoint(u) {
          const x1 = 44, x2 = 272, y1 = 68, y2 = 240;
          const top = x2 - x1, side = y2 - y1;
          const perim = 2 * (top + side);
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
          const p = getParams();

          let iNorm = 0;
          let qNorm = 0; // normalized plate charge in [-1, 1]
          if (mode === 'DC') {
            if (!paused) simT = Math.min(6, simT + dt * 1.15);
            qNorm = 1 - Math.exp(-simT);
            iNorm = Math.exp(-simT);
            if (!paused) particlePhase += dt * 0.48 * iNorm;
          } else {
            if (!paused) simT += dt * 2.2;
            iNorm = Math.sin(simT + p.phiRad);
            qNorm = Math.sin(simT + p.phiRad - Math.PI / 2);
            if (!paused) particlePhase += dt * 0.38 * iNorm;
          }

          const W = cv.width, H = cv.height;
          ctx.clearRect(0, 0, W, H);
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(0, 0, W, H);

          ctx.strokeStyle = '#334155';
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(318, 12); ctx.lineTo(318, H - 12); ctx.stroke();

          // === LEFT PANEL: ANIMATED BASIC CAPACITOR CIRCUIT ===
          ctx.fillStyle = '#E2E8F0';
          ctx.font = 'bold 12px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(mode === 'DC' ? 'Basic DC Capacitor Circuit (R-C)' : 'Basic AC Capacitor Circuit (50 Hz R-C)', 158, 28);

          // Wire loop (leave gap at capacitor plates on right wire x=272, y=144..164)
          ctx.strokeStyle = '#94A3B8';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(272, 144);
          ctx.lineTo(272, 68);
          ctx.lineTo(44, 68);
          ctx.lineTo(44, 240);
          ctx.lineTo(272, 240);
          ctx.lineTo(272, 164);
          ctx.stroke();

          // Source symbol on left wire
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(24, 130, 40, 48);
          ctx.strokeStyle = mode === 'DC' ? '#C084FC' : '#2DD4BF';
          ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.arc(44, 154, 19, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 11px system-ui, sans-serif';
          ctx.fillText(mode === 'DC' ? '+  −' : '~', 44, 158);
          ctx.fillStyle = '#E9D5FF';
          ctx.font = 'bold 10.5px system-ui, sans-serif';
          ctx.fillText(p.V + ' V', 44, 188);

          // Resistor R on top wire
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(122, 56, 68, 24);
          ctx.fillStyle = '#1E293B';
          ctx.strokeStyle = '#4ADE80';
          ctx.lineWidth = 2;
          ctx.fillRect(126, 60, 60, 16);
          ctx.strokeRect(126, 60, 60, 16);
          ctx.fillStyle = '#BBF7D0';
          ctx.font = 'bold 10px system-ui, sans-serif';
          ctx.fillText('R = ' + p.R + ' Ω', 156, 52);

          // Parallel Capacitor Plates on right wire (y=144 top plate, y=164 bottom plate)
          ctx.strokeStyle = '#C084FC';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(246, 144); ctx.lineTo(298, 144);
          ctx.moveTo(246, 164); ctx.lineTo(298, 164);
          ctx.stroke();

          // Electric field glow & +/- charge signs between plates
          const qAbs = Math.abs(qNorm);
          if (qAbs > 0.05) {
            ctx.fillStyle = 'rgba(192,132,252,' + (qAbs * 0.28).toFixed(2) + ')';
            ctx.fillRect(248, 146, 48, 16);
            ctx.font = 'bold 11px system-ui, sans-serif';
            const topSign = qNorm >= 0 ? '+' : '−';
            const botSign = qNorm >= 0 ? '−' : '+';
            ctx.fillStyle = qNorm >= 0 ? '#F87171' : '#38BDF8';
            ctx.fillText(topSign + '  ' + topSign + '  ' + topSign, 272, 139);
            ctx.fillStyle = qNorm >= 0 ? '#38BDF8' : '#F87171';
            ctx.fillText(botSign + '  ' + botSign + '  ' + botSign, 272, 177);
          }
          ctx.fillStyle = '#E9D5FF';
          ctx.font = 'bold 10.5px system-ui, sans-serif';
          ctx.fillText('C = ' + p.CuF + ' μF', 236, 118);

          // Moving current particles (skip gap between plates)
          const numDots = 14;
          for (let i = 0; i < numDots; i++) {
            const pt = loopPoint(particlePhase + i / numDots);
            if (Math.abs(pt.x - 272) < 6 && pt.y > 140 && pt.y < 168) continue;
            ctx.fillStyle = iNorm >= 0 ? '#4ADE80' : '#FB923C';
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.fillStyle = '#CBD5E1';
          ctx.font = '10.5px system-ui, sans-serif';
          ctx.textAlign = 'center';
          const dirTxt = mode === 'DC'
            ? (simT < 4.5 ? 'Charging plates: vC = ' + Math.round(qNorm * 100) + '% V, i(t) decaying' : 'Fully Charged (DC Blocked): vC = ' + p.V + ' V, i = 0 A')
            : (iNorm >= 0 ? 'AC Charging: Current → (Leads Voltage)' : 'AC Discharging: Current ← (Reverses)');
          ctx.fillText(dirTxt, 158, H - 20);

          // === RIGHT PANEL: LIVE OSCILLOSCOPE WAVEFORMS ===
          const ox = 352, oy = 46, ow = W - ox - 20, oh = H - oy - 54;
          ctx.fillStyle = '#E2E8F0';
          ctx.font = 'bold 12px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(mode === 'DC' ? 'DC Charging Transient: V, vC(t) & Decaying i(t)' : 'AC Waveforms (50 Hz): Supply v(t) vs Leading i(t)', ox + ow / 2, 28);

          const gx = ox + 38, gy = oy, gw = ow - 40, gh = oh - 12;
          capScopeBox = { l: gx, t: gy, w: gw, h: gh };
          ctx.fillStyle = '#020617';
          ctx.fillRect(gx, gy, gw, gh);
          ctx.strokeStyle = '#475569';
          ctx.lineWidth = 1.2;
          ctx.strokeRect(gx, gy, gw, gh);

          if (mode === 'DC') {
            const yMaxV = window.EETGraph ? window.EETGraph.niceStep(p.V * 1.15, 4) * 4 : Math.ceil(p.V * 1.15 / 5) * 5;
            const mapX = (tTau) => gx + (tTau / 6) * gw;
            const mapY = (v) => gy + gh - (v / yMaxV) * gh;

            ctx.strokeStyle = 'rgba(148,163,184,0.16)'; ctx.lineWidth = 1;
            ctx.font = '9.5px system-ui, sans-serif';
            for (let j = 0; j <= 4; j++) {
              const vTk = (yMaxV * j) / 4;
              const y = mapY(vTk);
              ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx + gw, y); ctx.stroke();
              ctx.fillStyle = '#94A3B8'; ctx.textAlign = 'right';
              ctx.fillText(Math.round(vTk) + 'V', gx - 5, y + 3.5);
            }
            for (let g = 0; g <= 6; g++) {
              const tx = mapX(g);
              ctx.beginPath(); ctx.moveTo(tx, gy); ctx.lineTo(tx, gy + gh); ctx.stroke();
              ctx.fillStyle = '#94A3B8'; ctx.textAlign = 'center';
              ctx.fillText(g + 'τ', tx, gy + gh + 12);
            }
            ctx.fillStyle = '#E0A526'; ctx.font = 'bold 9.5px system-ui, sans-serif'; ctx.textAlign = 'center';
            ctx.fillText('Time t [τ] (1τ = ' + (p.tau * 1000).toFixed(2) + ' ms) — Click / drag to probe', gx + gw / 2, gy + gh + 25);
            ctx.save(); ctx.translate(ox + 7, gy + gh / 2); ctx.rotate(-Math.PI / 2);
            ctx.fillText('vC(t) [V]', 0, 0); ctx.restore();

            ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.moveTo(gx, mapY(p.V)); ctx.lineTo(gx + gw, mapY(p.V)); ctx.stroke();

            ctx.strokeStyle = '#C084FC'; ctx.lineWidth = 2.6;
            ctx.beginPath();
            for (let px = 0; px <= gw; px += 2) {
              const tTau = (px / gw) * 6;
              const y = mapY(p.V * (1 - Math.exp(-tTau)));
              if (px === 0) ctx.moveTo(gx + px, y); else ctx.lineTo(gx + px, y);
            }
            ctx.stroke();

            ctx.save();
            ctx.strokeStyle = '#4ADE80'; ctx.lineWidth = 2.1; ctx.setLineDash([5, 4]);
            ctx.beginPath();
            for (let px = 0; px <= gw; px += 2) {
              const tTau = (px / gw) * 6;
              const y = mapY(p.V * Math.exp(-tTau));
              if (px === 0) ctx.moveTo(gx + px, y); else ctx.lineTo(gx + px, y);
            }
            ctx.stroke();
            ctx.restore();

            if (window.EETGraph) {
              window.EETGraph.drawMarkers(ctx, capScopeBox, [
                { x: mapX(1), y: mapY(p.V * 0.632), color: '#C084FC', label: '1τ: ' + (p.V * 0.632).toFixed(1) + 'V (63%)', pos: 'below' },
                { x: mapX(5), y: mapY(p.V * 0.993), color: '#38BDF8', label: '5τ: ' + p.V.toFixed(1) + 'V', pos: 'below' }
              ]);
              if (capProbeFrac !== null) {
                const tTauP = capProbeFrac * 6;
                const vCP = p.V * (1 - Math.exp(-tTauP));
                const iCP = p.iDCInit * Math.exp(-tTauP);
                window.EETGraph.drawProbe(ctx, capScopeBox, mapX(tTauP), 't = ' + tTauP.toFixed(2) + 'τ (' + (tTauP * p.tau * 1000).toFixed(1) + ' ms)', [
                  { color: '#C084FC', py: mapY(vCP), text: 'vC(t) = ' + vCP.toFixed(2) + ' V' },
                  { color: '#4ADE80', py: mapY(p.V * Math.exp(-tTauP)), text: 'i(t) = ' + iCP.toFixed(2) + ' A' }
                ]);
              } else {
                const cx = mapX(simT);
                const cyV = mapY(p.V * (1 - Math.exp(-simT)));
                ctx.fillStyle = '#C084FC'; ctx.beginPath(); ctx.arc(cx, cyV, 5, 0, Math.PI * 2); ctx.fill();
                ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.5; ctx.stroke();
              }
            }

            ctx.font = 'bold 10px system-ui, sans-serif'; ctx.textAlign = 'left';
            ctx.fillStyle = '#38BDF8'; ctx.fillText('— V=' + p.V + 'V', gx, H - 6);
            ctx.fillStyle = '#C084FC'; ctx.fillText('— vC(t)', gx + 82, H - 6);
            ctx.fillStyle = '#4ADE80'; ctx.fillText('-- i(t)', gx + 144, H - 6);
          } else {
            const vPk = p.V * Math.SQRT2;
            const iPk = p.iACrms * Math.SQRT2;
            const ySym = window.EETGraph ? window.EETGraph.niceSymmetric(vPk, 2) : { yMax: Math.ceil(vPk * 1.15 / 10) * 10 };
            const yMaxV = ySym.yMax;
            const midY = gy + gh / 2;
            const mapY = (v) => midY - (v / yMaxV) * (gh / 2);

            ctx.strokeStyle = 'rgba(148,163,184,0.16)'; ctx.lineWidth = 1;
            ctx.font = '9.5px system-ui, sans-serif';
            for (let j = -2; j <= 2; j++) {
              const vTk = (yMaxV * j) / 2;
              const y = mapY(vTk);
              ctx.strokeStyle = j === 0 ? 'rgba(148,163,184,0.5)' : 'rgba(148,163,184,0.16)';
              ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx + gw, y); ctx.stroke();
              ctx.fillStyle = '#94A3B8'; ctx.textAlign = 'right';
              ctx.fillText((vTk > 0 ? '+' : '') + Math.round(vTk) + 'V', gx - 5, y + 3.5);
            }
            for (let deg = 0; deg <= 720; deg += 180) {
              const tx = gx + (deg / 720) * gw;
              ctx.strokeStyle = 'rgba(148,163,184,0.16)';
              ctx.beginPath(); ctx.moveTo(tx, gy); ctx.lineTo(tx, gy + gh); ctx.stroke();
              ctx.fillStyle = '#94A3B8'; ctx.textAlign = 'center';
              ctx.fillText(deg + '°', tx, gy + gh + 12);
            }
            ctx.fillStyle = '#E0A526'; ctx.font = 'bold 9.5px system-ui, sans-serif'; ctx.textAlign = 'center';
            ctx.fillText('Angle ωt [°] (2 Cycles @ 50 Hz) — Click / drag to probe', gx + gw / 2, gy + gh + 25);
            ctx.save(); ctx.translate(ox + 7, gy + gh / 2); ctx.rotate(-Math.PI / 2);
            ctx.fillText('v(t) [V]', 0, 0); ctx.restore();

            ctx.save(); ctx.beginPath(); ctx.rect(gx, gy, gw, gh); ctx.clip();
            ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 2.4;
            ctx.beginPath();
            for (let px = 0; px <= gw; px += 2) {
              const ang = (px / gw) * Math.PI * 4 - simT;
              const y = mapY(vPk * Math.sin(ang));
              if (px === 0) ctx.moveTo(gx + px, y); else ctx.lineTo(gx + px, y);
            }
            ctx.stroke();

            ctx.strokeStyle = '#4ADE80'; ctx.lineWidth = 2.6;
            ctx.beginPath();
            for (let px = 0; px <= gw; px += 2) {
              const ang = (px / gw) * Math.PI * 4 - simT + p.phiRad;
              const y = midY - Math.sin(ang) * (gh * 0.34);
              if (px === 0) ctx.moveTo(gx + px, y); else ctx.lineTo(gx + px, y);
            }
            ctx.stroke();
            ctx.restore();

            if (window.EETGraph && capProbeFrac !== null) {
              const angP = capProbeFrac * Math.PI * 4 - simT;
              const vInst = vPk * Math.sin(angP);
              const iInst = iPk * Math.sin(angP + p.phiRad);
              window.EETGraph.drawProbe(ctx, capScopeBox, gx + capProbeFrac * gw, 'ωt = ' + (capProbeFrac * 720).toFixed(0) + '° (Paused)', [
                { color: '#38BDF8', py: mapY(vInst), text: 'v(t) = ' + vInst.toFixed(1) + ' V' },
                { color: '#4ADE80', py: midY - Math.sin(angP + p.phiRad) * (gh * 0.34), text: 'i(t) = ' + iInst.toFixed(2) + ' A' }
              ]);
            }

            ctx.font = 'bold 10px system-ui, sans-serif'; ctx.textAlign = 'left';
            ctx.fillStyle = '#38BDF8'; ctx.fillText('— v(t) (±' + vPk.toFixed(0) + 'V)', gx, H - 6);
            ctx.fillStyle = '#4ADE80'; ctx.fillText('— i(t) (leads ' + p.phiDeg.toFixed(1) + '°)', gx + 122, H - 6);
          }

          requestAnimationFrame(render);
        }

        if (window.EETGraph) {
          window.EETGraph.bindPointerProbe(
            cv,
            () => capScopeBox,
            (frac, cx) => {
              if (!capScopeBox || cx < capScopeBox.l - 6) return;
              paused = true;
              if (btnPause) btnPause.textContent = '▶ Play';
              capProbeFrac = frac;
            },
            () => {
              capProbeFrac = null;
              paused = false;
              if (btnPause) btnPause.textContent = '⏸ Pause';
            }
          );
        }

        slV.addEventListener('input', updateStats);
        slC.addEventListener('input', updateStats);
        slR.addEventListener('input', updateStats);
        if (btnDC) btnDC.addEventListener('click', () => setMode('DC'));
        if (btnAC) btnAC.addEventListener('click', () => setMode('AC'));
        if (btnReplay) btnReplay.addEventListener('click', () => { simT = 0; paused = false; if (btnPause) btnPause.textContent = '⏸ Pause'; });
        if (btnPause) btnPause.addEventListener('click', () => { paused = !paused; btnPause.textContent = paused ? '▶ Play' : '⏸ Pause'; });

        setMode('DC');
        requestAnimationFrame(render);
      })();

      // ================================================================
      // 2.4E: COMBINED SERIES R-L-C CIRCUIT, IMPEDANCE TRIANGLE & RESONANCE SIM
      // ================================================================
      (function initCombinedRLCSim() {
        const cv = document.getElementById('t2-rlc-sim-canvas');
        const slV = document.getElementById('t2-rlc-V');
        const slF = document.getElementById('t2-rlc-f');
        const slR = document.getElementById('t2-rlc-R');
        const slL = document.getElementById('t2-rlc-L');
        const slC = document.getElementById('t2-rlc-C');
        const valV = document.getElementById('t2-rlc-V-val');
        const valF = document.getElementById('t2-rlc-f-val');
        const valR = document.getElementById('t2-rlc-R-val');
        const valL = document.getElementById('t2-rlc-L-val');
        const valC = document.getElementById('t2-rlc-C-val');
        const readout = document.getElementById('t2-rlc-readout');
        const btnRes = document.getElementById('t2-rlc-jump-res');
        const btnInd = document.getElementById('t2-rlc-pre-ind');
        const btnCap = document.getElementById('t2-rlc-pre-cap');
        const btnPause = document.getElementById('t2-rlc-pause');
        if (!cv || !slV || !slF || !slR || !slL || !slC) return;
        const ctx = cv.getContext('2d');

        let paused = false;
        let simT = 0;
        let particlePhase = 0;
        let lastTs = 0;
        let rlcWaveProbeFrac = null;
        let rlcWaveBox = null;
        let rlcResBox = null;

        function getParams() {
          const V = Number(slV.value) || 230;
          const f = Number(slF.value) || 50;
          const R = Number(slR.value) || 30;
          const LmH = Number(slL.value) || 200;
          const CuF = Number(slC.value) || 50;
          const L = LmH / 1000;
          const C = CuF * 1e-6;
          const XL = 2 * Math.PI * f * L;
          const XC = 1 / (2 * Math.PI * f * C);
          const Xnet = XL - XC;
          const Z = Math.hypot(R, Xnet);
          const I = V / Z;
          const VR = I * R;
          const VL = I * XL;
          const VC = I * XC;
          const phiRad = Math.atan2(Xnet, R); // >0 lagging, <0 leading
          const phiDeg = (phiRad * 180) / Math.PI;
          const pf = R / Z;
          const fr = 1 / (2 * Math.PI * Math.sqrt(L * C));
          return { V, f, R, LmH, CuF, L, C, XL, XC, Xnet, Z, I, VR, VL, VC, phiRad, phiDeg, pf, fr };
        }

        function updateStats() {
          const p = getParams();
          if (valV) valV.textContent = p.V + ' V';
          if (valF) valF.textContent = p.f + ' Hz';
          if (valR) valR.textContent = p.R + ' Ω';
          if (valL) valL.textContent = p.LmH + ' mH';
          if (valC) valC.textContent = p.CuF + ' μF';

          const isRes = Math.abs(p.Xnet) < Math.max(1.5, p.R * 0.05);
          const badge = isRes
            ? '<span style="background:#16A34A;color:#FFF;padding:2px 8px;border-radius:999px;font-weight:800;">🎯 RESONANCE (XL ≈ XC, PF = 1.00)</span>'
            : (p.Xnet > 0
                ? '<span style="background:#D97706;color:#FFF;padding:2px 8px;border-radius:999px;font-weight:800;">Inductive (XL &gt; XC • I lags V by ' + p.phiDeg.toFixed(1) + '°)</span>'
                : '<span style="background:#7C3AED;color:#FFF;padding:2px 8px;border-radius:999px;font-weight:800;">Capacitive (XC &gt; XL • I leads V by ' + Math.abs(p.phiDeg).toFixed(1) + '°)</span>');

          if (readout) {
            readout.innerHTML = '<span><strong>X<sub>L</sub>:</strong> ' + p.XL.toFixed(1) + '&Omega; | <strong>X<sub>C</sub>:</strong> ' + p.XC.toFixed(1) + '&Omega; | <strong>Z:</strong> <strong style="color:#FDE68A;">' + p.Z.toFixed(1) + '&Omega;</strong></span>'
              + '<span><strong>I:</strong> <strong style="color:#4ADE80;">' + p.I.toFixed(2) + ' A</strong> (V<sub>R</sub>=' + p.VR.toFixed(0) + 'V, V<sub>L</sub>=' + p.VL.toFixed(0) + 'V, V<sub>C</sub>=' + p.VC.toFixed(0) + 'V)</span>'
              + '<span><strong>f<sub>r</sub>:</strong> <strong style="color:#6EE7B7;">' + p.fr.toFixed(1) + ' Hz</strong> | <strong>PF:</strong> ' + p.pf.toFixed(2) + '</span>'
              + badge;
          }
        }

        function loopPoint(u) {
          const x1 = 38, x2 = 294, y1 = 54, y2 = 196;
          const top = x2 - x1, side = y2 - y1;
          const perim = 2 * (top + side);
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
          const p = getParams();

          const iPeakRatio = Math.min(1, p.R / p.Z); // 1.0 at resonance
          if (!paused) simT += dt * 2.2;
          const iNorm = Math.sin(simT - p.phiRad);
          if (!paused) particlePhase += dt * (0.14 + 0.34 * iPeakRatio) * iNorm;

          const W = cv.width, H = cv.height;
          ctx.clearRect(0, 0, W, H);
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(0, 0, W, H);

          // Vertical divider
          ctx.strokeStyle = '#334155';
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(332, 10); ctx.lineTo(332, H - 10); ctx.stroke();

          // === LEFT TOP: SERIES R-L-C ANIMATED CIRCUIT ===
          ctx.fillStyle = '#E2E8F0';
          ctx.font = 'bold 11.5px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('Series R–L–C AC Circuit (' + p.f + ' Hz)', 166, 24);

          // Loop wire (leave gap on bottom for C at x=156..176, y=196)
          ctx.strokeStyle = '#94A3B8';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(156, 196);
          ctx.lineTo(38, 196);
          ctx.lineTo(38, 54);
          ctx.lineTo(294, 54);
          ctx.lineTo(294, 196);
          ctx.lineTo(176, 196);
          ctx.stroke();

          // AC Source on left (x=38, y=125)
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(20, 104, 36, 42);
          ctx.strokeStyle = '#38BDF8';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(38, 125, 16, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 13px system-ui, sans-serif';
          ctx.fillText('~', 38, 130);
          ctx.fillStyle = '#BAE6FD'; ctx.font = 'bold 9.5px system-ui, sans-serif';
          ctx.fillText(p.V + 'V', 38, 154);

          // Resistor R on top wire (x=128..192, y=54)
          ctx.fillStyle = '#1E293B'; ctx.strokeStyle = '#4ADE80'; ctx.lineWidth = 2;
          ctx.fillRect(130, 46, 62, 16); ctx.strokeRect(130, 46, 62, 16);
          ctx.fillStyle = '#BBF7D0'; ctx.font = 'bold 9.5px system-ui, sans-serif';
          ctx.fillText('R=' + p.R + 'Ω', 161, 41);

          // Inductor L on right wire (x=294, y=86..164)
          ctx.fillStyle = '#0F172A'; ctx.fillRect(280, 84, 28, 82);
          const fluxMag = Math.abs(iNorm) * iPeakRatio;
          if (fluxMag > 0.04) {
            ctx.save();
            ctx.strokeStyle = 'rgba(251,191,36,' + (fluxMag * 0.55).toFixed(2) + ')';
            ctx.setLineDash([3, 3]);
            ctx.beginPath(); ctx.ellipse(294, 125, 18, 42, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
          }
          ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 2.6;
          ctx.beginPath();
          for (let k = 0; k < 4; k++) ctx.arc(294, 96 + k * 19, 9.5, -Math.PI / 2, Math.PI / 2, false);
          ctx.stroke();
          ctx.fillStyle = '#FDE68A'; ctx.font = 'bold 9.5px system-ui, sans-serif';
          ctx.fillText('L=' + p.LmH + 'mH', 260, 77);

          // Capacitor C on bottom wire (x=156 & x=176, y=180..212)
          ctx.strokeStyle = '#C084FC'; ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(156, 180); ctx.lineTo(156, 212);
          ctx.moveTo(176, 180); ctx.lineTo(176, 212);
          ctx.stroke();
          ctx.fillStyle = '#E9D5FF'; ctx.font = 'bold 9.5px system-ui, sans-serif';
          ctx.fillText('C=' + p.CuF + 'μF', 166, 224);

          // Moving AC current particles (skip capacitor gap)
          for (let i = 0; i < 14; i++) {
            const pt = loopPoint(particlePhase + i / 14);
            if (Math.abs(pt.y - 196) < 6 && pt.x > 152 && pt.x < 180) continue;
            ctx.fillStyle = iNorm >= 0 ? '#4ADE80' : '#FB923C';
            ctx.beginPath(); ctx.arc(pt.x, pt.y, 3.6, 0, Math.PI * 2); ctx.fill();
          }

          // === LEFT BOTTOM: LIVE IMPEDANCE TRIANGLE ===
          const tx0 = 56, ty0 = 290;
          ctx.fillStyle = '#94A3B8'; ctx.font = 'bold 10.5px system-ui, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText('Impedance Triangle (R, XL−XC, Z):', 26, 246);
          const maxLeg = Math.max(p.R, Math.abs(p.Xnet), 10);
          const scaleT = 95 / maxLeg;
          const rLen = Math.max(18, Math.min(130, p.R * scaleT));
          const xLen = Math.max(-44, Math.min(44, p.Xnet * scaleT));
          // R horizontal (Green)
          ctx.strokeStyle = '#4ADE80'; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(tx0, ty0); ctx.lineTo(tx0 + rLen, ty0); ctx.stroke();
          // Xnet vertical (Amber if +XL, Purple if -XC)
          ctx.strokeStyle = p.Xnet >= 0 ? '#F59E0B' : '#C084FC'; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(tx0 + rLen, ty0); ctx.lineTo(tx0 + rLen, ty0 - xLen); ctx.stroke();
          // Z hypotenuse (Gold)
          ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 2.8;
          ctx.beginPath(); ctx.moveTo(tx0, ty0); ctx.lineTo(tx0 + rLen, ty0 - xLen); ctx.stroke();

          ctx.font = 'bold 10px system-ui, sans-serif';
          ctx.fillStyle = '#4ADE80'; ctx.fillText('R=' + p.R + 'Ω', tx0 + rLen / 2 - 16, ty0 + 14);
          ctx.fillStyle = p.Xnet >= 0 ? '#FDE68A' : '#E9D5FF';
          ctx.fillText('X=' + p.Xnet.toFixed(0) + 'Ω', tx0 + rLen + 6, ty0 - xLen / 2 + 3);
          ctx.fillStyle = '#38BDF8';
          ctx.fillText('Z=' + p.Z.toFixed(1) + 'Ω  (φ=' + p.phiDeg.toFixed(0) + '°)', tx0 + rLen + 6, ty0 + 16);

          // === RIGHT TOP: LIVE WAVEFORMS v(t) vs i(t) (Auto-Scale + Axes + Probe) ===
          const rx = 388, ry1 = 30, rw = W - rx - 14, rh1 = 110;
          rlcWaveBox = { l: rx, t: ry1, w: rw, h: rh1 };
          const vPk = p.V * Math.SQRT2;
          const iPk = p.I * Math.SQRT2;
          const ySym1 = window.EETGraph ? window.EETGraph.niceSymmetric(vPk, 2) : { yMax: Math.ceil(vPk * 1.15 / 50) * 50 };
          const yMax1 = ySym1.yMax;
          const mid1 = ry1 + rh1 / 2;
          const mapY1 = (v) => mid1 - (v / yMax1) * (rh1 / 2);

          ctx.fillStyle = '#E2E8F0'; ctx.font = 'bold 11px system-ui, sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('AC Waveforms: v(t) vs i(t) — Click / drag to probe', rx + rw / 2, 20);
          ctx.fillStyle = '#020617'; ctx.fillRect(rx, ry1, rw, rh1);
          ctx.strokeStyle = '#475569'; ctx.strokeRect(rx, ry1, rw, rh1);

          ctx.font = '9px system-ui, sans-serif';
          for (let j = -2; j <= 2; j++) {
            const vTk = (yMax1 * j) / 2;
            const y = mapY1(vTk);
            ctx.strokeStyle = j === 0 ? 'rgba(148,163,184,0.45)' : 'rgba(148,163,184,0.14)';
            ctx.beginPath(); ctx.moveTo(rx, y); ctx.lineTo(rx + rw, y); ctx.stroke();
            if (j === -2 || j === 0 || j === 2) {
              ctx.fillStyle = '#94A3B8'; ctx.textAlign = 'right';
              ctx.fillText((vTk > 0 ? '+' : '') + Math.round(vTk) + 'V', rx - 4, y + 3);
            }
          }
          [0, 360, 720].forEach(deg => {
            const tx = rx + (deg / 720) * rw;
            ctx.fillStyle = '#94A3B8'; ctx.textAlign = 'center';
            ctx.fillText(deg + '°', tx, ry1 + rh1 + 11);
          });
          ctx.save(); ctx.fillStyle = '#E0A526'; ctx.font = 'bold 9px system-ui, sans-serif';
          ctx.translate(rx - 36, ry1 + rh1 / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center';
          ctx.fillText('v [V]', 0, 0); ctx.restore();

          ctx.save(); ctx.beginPath(); ctx.rect(rx, ry1, rw, rh1); ctx.clip();
          ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 2.2;
          ctx.beginPath();
          for (let px = 0; px <= rw; px += 2) {
            const ang = (px / rw) * Math.PI * 4 - simT;
            const y = mapY1(vPk * Math.sin(ang));
            if (px === 0) ctx.moveTo(rx + px, y); else ctx.lineTo(rx + px, y);
          }
          ctx.stroke();

          const iAmp = rh1 * (0.14 + 0.24 * iPeakRatio);
          ctx.strokeStyle = '#4ADE80'; ctx.lineWidth = 2.5;
          ctx.beginPath();
          for (let px = 0; px <= rw; px += 2) {
            const ang = (px / rw) * Math.PI * 4 - simT - p.phiRad;
            const y = mid1 - Math.sin(ang) * iAmp;
            if (px === 0) ctx.moveTo(rx + px, y); else ctx.lineTo(rx + px, y);
          }
          ctx.stroke();
          ctx.restore();

          if (window.EETGraph && rlcWaveProbeFrac !== null) {
            const angP = rlcWaveProbeFrac * Math.PI * 4 - simT;
            const vInst = vPk * Math.sin(angP);
            const iInst = iPk * Math.sin(angP - p.phiRad);
            window.EETGraph.drawProbe(ctx, rlcWaveBox, rx + rlcWaveProbeFrac * rw, 'ωt=' + (rlcWaveProbeFrac * 720).toFixed(0) + '°', [
              { color: '#38BDF8', py: mapY1(vInst), text: 'v=' + vInst.toFixed(1) + 'V' },
              { color: '#4ADE80', py: mid1 - Math.sin(angP - p.phiRad) * iAmp, text: 'i=' + iInst.toFixed(2) + 'A' }
            ]);
          }

          ctx.font = 'bold 9.5px system-ui, sans-serif'; ctx.textAlign = 'left';
          ctx.fillStyle = '#38BDF8'; ctx.fillText('— v(t)', rx + 5, ry1 + 12);
          ctx.fillStyle = '#4ADE80'; ctx.fillText('— i(t) (' + (Math.abs(p.phiDeg) < 2 ? 'In-Phase!' : (p.phiDeg > 0 ? 'Lags ' + p.phiDeg.toFixed(0) + '°' : 'Leads ' + Math.abs(p.phiDeg).toFixed(0) + '°')) + ')', rx + 48, ry1 + 12);

          // === RIGHT BOTTOM: RESONANCE CURVE (Auto-Scale Y + Axes + Click/Drag Freq) ===
          const ry2 = 176, rh2 = 122;
          rlcResBox = { l: rx, t: ry2, w: rw, h: rh2 };
          ctx.fillStyle = '#E2E8F0'; ctx.font = 'bold 11px system-ui, sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('Series Resonance Curve: I (A) vs f (Hz) — Click / drag to tune f', rx + rw / 2, 166);
          ctx.fillStyle = '#020617'; ctx.fillRect(rx, ry2, rw, rh2);
          ctx.strokeStyle = '#475569'; ctx.strokeRect(rx, ry2, rw, rh2);

          const fMin = 10, fMax = 200;
          const iMaxRes = p.V / p.R;
          const iScaleMax = window.EETGraph ? window.EETGraph.niceStep(iMaxRes * 1.15, 4) * 4 : Math.ceil(iMaxRes * 1.15);
          const mapResX = (fp) => rx + ((fp - fMin) / (fMax - fMin)) * rw;
          const mapResY = (cur) => ry2 + rh2 - (cur / iScaleMax) * rh2;

          ctx.font = '9px system-ui, sans-serif';
          for (let j = 0; j <= 4; j++) {
            const cTk = (iScaleMax * j) / 4;
            const y = mapResY(cTk);
            ctx.strokeStyle = 'rgba(148,163,184,0.14)';
            ctx.beginPath(); ctx.moveTo(rx, y); ctx.lineTo(rx + rw, y); ctx.stroke();
            if (j === 0 || j === 2 || j === 4) {
              ctx.fillStyle = '#94A3B8'; ctx.textAlign = 'right';
              ctx.fillText((cTk >= 10 ? cTk.toFixed(0) : cTk.toFixed(1)) + 'A', rx - 4, y + 3);
            }
          }
          ctx.save(); ctx.fillStyle = '#E0A526'; ctx.font = 'bold 9px system-ui, sans-serif';
          ctx.translate(rx - 36, ry2 + rh2 / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center';
          ctx.fillText('I [A]', 0, 0); ctx.restore();

          ctx.save(); ctx.beginPath(); ctx.rect(rx, ry2, rw, rh2); ctx.clip();
          ctx.strokeStyle = '#34D399'; ctx.lineWidth = 2.4;
          ctx.beginPath();
          for (let fp = fMin; fp <= fMax; fp += 1) {
            const xl = 2 * Math.PI * fp * p.L;
            const xc = 1 / (2 * Math.PI * fp * p.C);
            const z = Math.hypot(p.R, xl - xc);
            const cur = p.V / z;
            const x = mapResX(fp), y = mapResY(cur);
            if (fp === fMin) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();

          if (p.fr >= fMin && p.fr <= fMax) {
            const fx = mapResX(p.fr);
            ctx.strokeStyle = '#FBBF24'; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.moveTo(fx, ry2); ctx.lineTo(fx, ry2 + rh2); ctx.stroke();
            ctx.setLineDash([]);
          }
          ctx.restore();

          if (window.EETGraph && p.fr >= fMin && p.fr <= fMax) {
            window.EETGraph.drawMarkers(ctx, rlcResBox, [
              { x: mapResX(p.fr), y: mapResY(iMaxRes), color: '#22C55E', label: 'fr=' + p.fr.toFixed(1) + 'Hz (' + iMaxRes.toFixed(1) + 'A)', pos: 'below' }
            ]);
          }

          const opX = mapResX(p.f);
          const opY = mapResY(p.I);
          ctx.fillStyle = '#F59E0B';
          ctx.beginPath(); ctx.arc(opX, opY, 6, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.8; ctx.stroke();
          if (window.EETGraph) {
            const pillTxt = p.f + 'Hz, ' + p.I.toFixed(2) + 'A';
            ctx.font = 'bold 9.5px system-ui, sans-serif';
            const pw = ctx.measureText(pillTxt).width + 10;
            const pxB = Math.max(rx + 4, Math.min(rx + rw - pw - 4, opX - pw / 2));
            const pyB = Math.max(ry2 + 4, opY - 22);
            ctx.fillStyle = 'rgba(15,23,42,0.9)'; ctx.fillRect(pxB, pyB, pw, 15);
            ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 1; ctx.strokeRect(pxB, pyB, pw, 15);
            ctx.fillStyle = '#FDE68A'; ctx.textAlign = 'center'; ctx.fillText(pillTxt, pxB + pw / 2, pyB + 11);
          }

          ctx.fillStyle = '#94A3B8'; ctx.font = '9.5px system-ui, sans-serif'; ctx.textAlign = 'center';
          [10, 50, 100, 150, 200].forEach(tk => {
            ctx.fillText(tk + 'Hz', mapResX(tk), ry2 + rh2 + 12);
          });
          ctx.fillStyle = '#E0A526'; ctx.font = 'bold 9.5px system-ui, sans-serif';
          ctx.fillText('Frequency f [Hz]', rx + rw / 2, ry2 + rh2 + 25);

          requestAnimationFrame(render);
        }

        cv.style.cursor = 'crosshair';
        cv.style.touchAction = 'none';
        let rlcDragTarget = null;
        function handleRlcPtr(e) {
          const r = cv.getBoundingClientRect();
          const cx = (e.clientX - r.left) * (cv.width / r.width);
          const cy = (e.clientY - r.top) * (cv.height / r.height);
          if (rlcDragTarget === 'wave' || (!rlcDragTarget && rlcWaveBox && cx >= rlcWaveBox.l && cx <= rlcWaveBox.l + rlcWaveBox.w && cy >= rlcWaveBox.t && cy <= rlcWaveBox.t + rlcWaveBox.h)) {
            rlcDragTarget = 'wave';
            paused = true;
            if (btnPause) btnPause.textContent = '▶ Play';
            rlcWaveProbeFrac = Math.max(0, Math.min(1, (cx - rlcWaveBox.l) / rlcWaveBox.w));
          } else if (rlcDragTarget === 'res' || (!rlcDragTarget && rlcResBox && cx >= rlcResBox.l && cx <= rlcResBox.l + rlcResBox.w && cy >= rlcResBox.t && cy <= rlcResBox.t + rlcResBox.h)) {
            rlcDragTarget = 'res';
            const frac = Math.max(0, Math.min(1, (cx - rlcResBox.l) / rlcResBox.w));
            slF.value = Math.round(10 + frac * 190);
            updateStats();
          }
        }
        cv.addEventListener('pointerdown', (e) => { rlcDragTarget = null; handleRlcPtr(e); });
        cv.addEventListener('pointermove', (e) => { if (rlcDragTarget) handleRlcPtr(e); });
        cv.addEventListener('pointerup', () => { rlcDragTarget = null; });
        cv.addEventListener('dblclick', () => { rlcWaveProbeFrac = null; paused = false; if (btnPause) btnPause.textContent = '⏸ Pause'; });

        [slV, slF, slR, slL, slC].forEach(s => s.addEventListener('input', updateStats));
        if (btnRes) {
          btnRes.addEventListener('click', () => {
            const p = getParams();
            const clamped = Math.max(10, Math.min(200, Math.round(p.fr)));
            slF.value = clamped;
            updateStats();
          });
        }
        if (btnInd) {
          btnInd.addEventListener('click', () => { slF.value = 120; slL.value = 250; slC.value = 50; updateStats(); });
        }
        if (btnCap) {
          btnCap.addEventListener('click', () => { slF.value = 25; slL.value = 100; slC.value = 40; updateStats(); });
        }
        if (btnPause) {
          btnPause.addEventListener('click', () => { paused = !paused; btnPause.textContent = paused ? '▶ Play' : '⏸ Pause'; });
        }

        updateStats();
        requestAnimationFrame(render);
      })();

      // ================================================================
      // 2.4F: INTERACTIVE VOLTMETER & AMMETER HOOKUP EXPLORER (4 TOPOLOGIES x R/L/C/RLC)
      // ================================================================
      (function initMeasurementExplorer() {
        const cv = document.getElementById('t2-meas-canvas');
        const guideEl = document.getElementById('t2-meas-guide');
        if (!cv || !guideEl) return;
        const ctx = cv.getContext('2d');

        let topo = 'series';
        let comp = 'R';
        let mode = 'all';

        function drawElement(x, y, type, label, vertical) {
          ctx.save();
          ctx.translate(x, y);
          if (vertical) ctx.rotate(Math.PI / 2);
          // Clear wire underneath
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(-26, -12, 52, 24);
          if (type === 'R') {
            ctx.fillStyle = '#1E293B';
            ctx.strokeStyle = '#4ADE80';
            ctx.lineWidth = 2.2;
            ctx.fillRect(-24, -9, 48, 18);
            ctx.strokeRect(-24, -9, 48, 18);
          } else if (type === 'L') {
            ctx.strokeStyle = '#F59E0B';
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            for (let k = 0; k < 4; k++) ctx.arc(-18 + k * 12, 0, 6, Math.PI, 0, false);
            ctx.stroke();
          } else {
            ctx.strokeStyle = '#C084FC';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(-6, -13); ctx.lineTo(-6, 13);
            ctx.moveTo(6, -13); ctx.lineTo(6, 13);
            ctx.stroke();
            ctx.strokeStyle = '#94A3B8';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(-26, 0); ctx.lineTo(-6, 0);
            ctx.moveTo(6, 0); ctx.lineTo(26, 0);
            ctx.stroke();
          }
          ctx.restore();
          ctx.fillStyle = '#E2E8F0';
          ctx.font = 'bold 11px system-ui, sans-serif';
          ctx.textAlign = 'center';
          if (vertical) ctx.fillText(label, x - 26, y + 4);
          else ctx.fillText(label, x, y - 16);
        }

        function drawAmmeter(x, y, label) {
          ctx.save();
          ctx.fillStyle = '#064E3B';
          ctx.strokeStyle = '#34D399';
          ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#A7F3D0';
          ctx.font = 'bold 11px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('A', x, y + 4);
          ctx.fillStyle = '#6EE7B7';
          ctx.font = 'bold 10px system-ui, sans-serif';
          ctx.fillText(label, x, y - 17);
          ctx.restore();
        }

        function drawVoltmeterAcross(x1, y1, x2, y2, offsetX, offsetY, label, color) {
          const mx = (x1 + x2) / 2 + offsetX;
          const my = (y1 + y2) / 2 + offsetY;
          ctx.save();
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.8;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x1 + offsetX, y1 + offsetY);
          ctx.lineTo(x2 + offsetX, y2 + offsetY);
          ctx.lineTo(x2, y2);
          ctx.stroke();
          ctx.setLineDash([]);
          // Probe dots at connection nodes
          ctx.fillStyle = color;
          ctx.beginPath(); ctx.arc(x1, y1, 3.5, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(x2, y2, 3.5, 0, Math.PI * 2); ctx.fill();
          // Meter circle
          ctx.fillStyle = '#0F172A';
          ctx.strokeStyle = color;
          ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.arc(mx, my, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 10.5px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('V', mx, my + 4);
          ctx.fillStyle = color;
          ctx.font = 'bold 10px system-ui, sans-serif';
          ctx.fillText(label, mx + (offsetX < -10 ? -24 : (offsetX > 10 ? 24 : 0)), my + (offsetY < 0 ? -17 : (offsetY > 0 ? 24 : 4)));
          ctx.restore();
        }

        function getCompTypes(count) {
          if (comp === 'R') return Array(count).fill('R');
          if (comp === 'L') return Array(count).fill('L');
          if (comp === 'C') return Array(count).fill('C');
          return count === 3 ? ['R', 'L', 'C'] : ['R', 'L', 'R', 'C'];
        }

        function getCompLabels(types) {
          if (comp === 'RLC') return types.length === 3 ? ['R', 'L', 'C'] : ['R1', 'L1', 'R2', 'C2'];
          return types.map((t, i) => t + (i + 1));
        }

        function render() {
          const W = cv.width, H = cv.height;
          ctx.clearRect(0, 0, W, H);
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(0, 0, W, H);

          const isAC = comp !== 'R';
          const showVT = mode === 'all' || mode === 'vt';
          const showVD = mode === 'all' || mode === 'vdrop';
          const showI = mode === 'all' || mode === 'curr';

          // Title bar
          const topoNames = { series: '1. SERIES Circuit', parallel: '2. PARALLEL Circuit', sp: '3. SERIES–PARALLEL Circuit', ps: '4. PARALLEL–SERIES Circuit' };
          const compNames = { R: 'Resistor Only (DC/AC)', L: 'Inductor Only (AC)', C: 'Capacitor Only (AC)', RLC: 'Combined R–L–C (AC)' };
          ctx.fillStyle = '#F8FAFC';
          ctx.font = 'bold 13px system-ui, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText(topoNames[topo] + '  •  ' + compNames[comp], 20, 26);

          // Legend top-right
          ctx.font = 'bold 10.5px system-ui, sans-serif';
          ctx.textAlign = 'right';
          ctx.fillStyle = '#38BDF8'; ctx.fillText('● (V) Total Supply (Parallel)', W - 310, 26);
          ctx.fillStyle = '#FBBF24'; ctx.fillText('● (V) Component Drop (Parallel)', W - 140, 26);
          ctx.fillStyle = '#34D399'; ctx.fillText('● (A) Current (Series)', W - 16, 26);

          // Common Source on left (x=130, y=170)
          const sx = 130, sy = 170;
          ctx.strokeStyle = '#94A3B8';
          ctx.lineWidth = 2.4;

          if (topo === 'series') {
            const types = getCompTypes(3);
            const lbls = getCompLabels(types);
            // Outer loop: (130,90) -> (650,90) -> (650,250) -> (130,250) -> (130,90)
            ctx.strokeRect(130, 90, 520, 160);
            drawElement(285, 90, types[0], lbls[0], false);
            drawElement(435, 90, types[1], lbls[1], false);
            drawElement(575, 90, types[2], lbls[2], false);
            if (showI) drawAmmeter(200, 90, 'IT (Series)');
            if (showVD) {
              drawVoltmeterAcross(255, 90, 315, 90, 0, 52, 'V_' + lbls[0], '#FBBF24');
              drawVoltmeterAcross(405, 90, 465, 90, 0, 52, 'V_' + lbls[1], '#FBBF24');
              drawVoltmeterAcross(545, 90, 605, 90, 0, 52, 'V_' + lbls[2], '#FBBF24');
            }
          } else if (topo === 'parallel') {
            const types = getCompTypes(3);
            const lbls = getCompLabels(types);
            // Main rails y=84 and y=256
            ctx.beginPath();
            ctx.moveTo(130, 84); ctx.lineTo(630, 84);
            ctx.moveTo(130, 256); ctx.lineTo(630, 256);
            ctx.moveTo(130, 84); ctx.lineTo(130, 256);
            [310, 470, 630].forEach(bx => { ctx.moveTo(bx, 84); ctx.lineTo(bx, 256); });
            ctx.stroke();
            drawElement(310, 185, types[0], lbls[0], true);
            drawElement(470, 185, types[1], lbls[1], true);
            drawElement(630, 185, types[2], lbls[2], true);
            if (showI) {
              drawAmmeter(215, 84, 'IT (Main)');
              drawAmmeter(310, 122, 'I1');
              drawAmmeter(470, 122, 'I2');
              drawAmmeter(630, 122, 'I3');
            }
            if (showVD) {
              drawVoltmeterAcross(630, 148, 630, 222, 54, 0, 'V_branch = VT', '#FBBF24');
            }
          } else if (topo === 'sp') {
            const types = getCompTypes(3);
            const lbls = getCompLabels(types);
            // Series element on top left, then parallel branches at x=470 & x=630
            ctx.beginPath();
            ctx.moveTo(130, 84); ctx.lineTo(630, 84);
            ctx.moveTo(130, 256); ctx.lineTo(630, 256);
            ctx.moveTo(130, 84); ctx.lineTo(130, 256);
            ctx.moveTo(470, 84); ctx.lineTo(470, 256);
            ctx.moveTo(630, 84); ctx.lineTo(630, 256);
            ctx.stroke();
            drawElement(320, 84, types[0], lbls[0], false);
            drawElement(470, 185, types[1], lbls[1], true);
            drawElement(630, 185, types[2], lbls[2], true);
            if (showI) {
              drawAmmeter(210, 84, 'IT (Main)');
              drawAmmeter(470, 122, 'I2');
              drawAmmeter(630, 122, 'I3');
            }
            if (showVD) {
              drawVoltmeterAcross(290, 84, 350, 84, 0, 56, 'V_' + lbls[0], '#FBBF24');
              drawVoltmeterAcross(630, 148, 630, 222, 54, 0, 'V_P', '#FBBF24');
            }
          } else {
            // Parallel-Series: 2 branches (x=370 & x=590), each has 2 series elements
            const types = getCompTypes(4);
            const lbls = getCompLabels(types);
            ctx.beginPath();
            ctx.moveTo(130, 74); ctx.lineTo(590, 74);
            ctx.moveTo(130, 266); ctx.lineTo(590, 266);
            ctx.moveTo(130, 74); ctx.lineTo(130, 266);
            ctx.moveTo(370, 74); ctx.lineTo(370, 266);
            ctx.moveTo(590, 74); ctx.lineTo(590, 266);
            ctx.stroke();
            drawElement(370, 140, types[0], lbls[0], true);
            drawElement(370, 224, types[1], lbls[1], true);
            drawElement(590, 140, types[2], lbls[2], true);
            drawElement(590, 224, types[3], lbls[3], true);
            if (showI) {
              drawAmmeter(220, 74, 'IT (Main)');
              drawAmmeter(370, 98, 'IA');
              drawAmmeter(590, 98, 'IB');
            }
            if (showVD) {
              drawVoltmeterAcross(370, 115, 370, 165, 48, 0, 'V_' + lbls[0], '#FBBF24');
              drawVoltmeterAcross(370, 198, 370, 248, 48, 0, 'V_' + lbls[1], '#FBBF24');
              drawVoltmeterAcross(590, 115, 590, 165, 48, 0, 'V_' + lbls[2], '#FBBF24');
              drawVoltmeterAcross(590, 198, 590, 248, 48, 0, 'V_' + lbls[3], '#FBBF24');
            }
          }

          // Draw Supply Source symbol at (sx, sy)
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(sx - 20, sy - 22, 40, 44);
          ctx.strokeStyle = isAC ? '#FBBF24' : '#38BDF8';
          ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.arc(sx, sy, 19, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 13px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(isAC ? '~' : '+ −', sx, sy + 5);
          ctx.fillStyle = '#BAE6FD';
          ctx.font = 'bold 10px system-ui, sans-serif';
          ctx.fillText(isAC ? 'AC Supply' : 'DC/AC', sx, sy + 32);

          // Total Supply Voltmeter VT across source terminals
          if (showVT) {
            drawVoltmeterAcross(sx, sy - 42, sx, sy + 42, -58, 0, 'VT', '#38BDF8');
          }

          // Build Step-by-Step Guide Text
          const dialTxt = isAC
            ? 'Set DMM to <strong>AC Voltage (V~)</strong> and <strong>AC Current (A~)</strong> — readings are RMS values.'
            : 'Set DMM to <strong>DC Voltage (V⎓)</strong> and <strong>DC Current (A⎓)</strong> (or V~/A~ if using AC supply).';
          let ruleTxt = '';
          if (topo === 'series') {
            ruleTxt = comp === 'RLC'
              ? '<strong>Verification (Phasor Sum!):</strong> Measure V<sub>R</sub>, V<sub>L</sub>, V<sub>C</sub> across each part &rarr; check <strong>V<sub>T</sub> = &radic;(V<sub>R</sub>&sup2; + (V<sub>L</sub> &minus; V<sub>C</sub>)&sup2;)</strong>. Break wire at ONE spot for I<sub>T</sub> (same current everywhere).'
              : '<strong>Verification:</strong> Measure V<sub>1</sub>, V<sub>2</sub>, V<sub>3</sub> in parallel across each component &rarr; <strong>V<sub>T</sub> = V<sub>1</sub> + V<sub>2</sub> + V<sub>3</sub></strong>. Break wire at ONE spot for I<sub>T</sub>.';
          } else if (topo === 'parallel') {
            ruleTxt = comp === 'RLC'
              ? '<strong>Verification (Phasor Current Sum!):</strong> Voltage across every branch equals V<sub>T</sub>. Break main line for I<sub>T</sub> and each branch for I<sub>R</sub>, I<sub>L</sub>, I<sub>C</sub> &rarr; check <strong>I<sub>T</sub> = &radic;(I<sub>R</sub>&sup2; + (I<sub>L</sub> &minus; I<sub>C</sub>)&sup2;)</strong>.'
              : '<strong>Verification:</strong> Voltage across every branch equals V<sub>T</sub> (V<sub>1</sub> = V<sub>2</sub> = V<sub>3</sub> = V<sub>T</sub>). Break main line for I<sub>T</sub> and each branch for I<sub>1</sub>, I<sub>2</sub>, I<sub>3</sub> &rarr; <strong>I<sub>T</sub> = I<sub>1</sub> + I<sub>2</sub> + I<sub>3</sub></strong>.';
          } else if (topo === 'sp') {
            ruleTxt = comp === 'RLC'
              ? '<strong>Verification:</strong> Measure V<sub>R</sub> across series element and V<sub>P</sub> across the parallel L–C pair (V<sub>T</sub> is their phasor sum). Break main wire for I<sub>T</sub> and each parallel branch for I<sub>L</sub>, I<sub>C</sub>.'
              : '<strong>Verification:</strong> Measure V<sub>1</sub> across the series element and V<sub>P</sub> across the parallel pair &rarr; <strong>V<sub>T</sub> = V<sub>1</sub> + V<sub>P</sub></strong>. Break main line for I<sub>T</sub> and each parallel branch for I<sub>2</sub>, I<sub>3</sub> &rarr; <strong>I<sub>T</sub> = I<sub>2</sub> + I<sub>3</sub></strong>.';
          } else {
            ruleTxt = comp === 'RLC'
              ? '<strong>Verification:</strong> Both branches see full V<sub>T</sub>. Inside Branch A (R<sub>1</sub>–L<sub>1</sub>): V<sub>T</sub> = &radic;(V<sub>R1</sub>&sup2; + V<sub>L1</sub>&sup2;); inside Branch B (R<sub>2</sub>–C<sub>2</sub>): V<sub>T</sub> = &radic;(V<sub>R2</sub>&sup2; + V<sub>C2</sub>&sup2;). Total current I<sub>T</sub> is the phasor sum of I<sub>A</sub> and I<sub>B</sub>.'
              : '<strong>Verification:</strong> Both branches share V<sub>T</sub>, so <strong>V<sub>1</sub> + V<sub>2</sub> = V<sub>T</sub></strong> and <strong>V<sub>3</sub> + V<sub>4</sub> = V<sub>T</sub></strong>. Break main wire for I<sub>T</sub> and each branch once for I<sub>A</sub>, I<sub>B</sub> &rarr; <strong>I<sub>T</sub> = I<sub>A</sub> + I<sub>B</sub></strong>.';
          }

          guideEl.innerHTML = '<div><strong>🔧 DMM Dial Setting:</strong> ' + dialTxt + '</div>'
            + '<div style="margin-top:4px;"><strong>✅ Hookup &amp; Check:</strong> ' + ruleTxt + '</div>';
        }

        function setBtnGroup(selector, activeVal, activeBg) {
          document.querySelectorAll(selector).forEach(b => {
            const on = b.dataset.val === activeVal;
            b.style.background = on ? activeBg : '#E2E8F0';
            b.style.color = on ? '#FFFFFF' : '#0B2A4A';
          });
        }

        document.querySelectorAll('.t2-m-topo').forEach(b => b.addEventListener('click', () => {
          topo = b.dataset.val; setBtnGroup('.t2-m-topo', topo, '#1F5FA8'); render();
        }));
        document.querySelectorAll('.t2-m-comp').forEach(b => b.addEventListener('click', () => {
          comp = b.dataset.val; setBtnGroup('.t2-m-comp', comp, '#16A34A'); render();
        }));
        document.querySelectorAll('.t2-m-mode').forEach(b => b.addEventListener('click', () => {
          mode = b.dataset.val; setBtnGroup('.t2-m-mode', mode, '#D97706'); render();
        }));

        render();
      })();

      // ================================================================
      // 2.4G: INTERACTIVE QI WIRELESS SMARTPHONE CHARGING SIMULATOR
      // ================================================================
      (function initQiWirelessSim() {
        const cv = document.getElementById('t2-qi-canvas');
        const slDist = document.getElementById('t2-qi-dist');
        const slOff = document.getElementById('t2-qi-off');
        const valDist = document.getElementById('t2-qi-dist-val');
        const valOff = document.getElementById('t2-qi-off-val');
        const btnOk = document.getElementById('t2-qi-case-ok');
        const btnMetal = document.getElementById('t2-qi-case-metal');
        const readout = document.getElementById('t2-qi-readout');
        if (!cv || !slDist || !slOff) return;
        const ctx = cv.getContext('2d');

        let metalBlocked = false;
        let phase = 0;
        let lastTs = 0;

        function getQiState() {
          const d = Number(slDist.value) || 4; // 1..15 mm
          const off = Number(slOff.value) || 0; // 0..20 mm
          // Coupling coefficient k drops with distance and misalignment
          const kDist = Math.exp(-(d - 1) * 0.14);
          const kOff = Math.max(0.08, 1 - (off / 24) * (off / 24));
          const k = metalBlocked ? 0.05 : Math.max(0.04, Math.min(0.85, 0.85 * kDist * kOff));
          const eff = metalBlocked ? 0 : Math.round(Math.min(82, k * 96));
          const watts = metalBlocked ? 0 : +(15 * Math.pow(k / 0.85, 1.35)).toFixed(1);
          return { d, off, k, eff, watts };
        }

        function updateReadout() {
          const s = getQiState();
          if (valDist) valDist.textContent = s.d + ' mm';
          if (valOff) valOff.textContent = s.off === 0 ? '0 mm (Centered)' : (s.off + ' mm off-center');
          let badge = '';
          if (metalBlocked) {
            badge = '<span style="background:#DC2626;color:#FFF;padding:2px 8px;border-radius:999px;font-weight:800;">🛑 FOD Shutdown: Eddy Current Heating!</span>';
          } else if (s.watts >= 10) {
            badge = '<span style="background:#16A34A;color:#FFF;padding:2px 8px;border-radius:999px;font-weight:800;">⚡ Qi Fast Wireless Charging</span>';
          } else if (s.watts >= 3.5) {
            badge = '<span style="background:#D97706;color:#FFF;padding:2px 8px;border-radius:999px;font-weight:800;">🔋 Standard / Slow Charging</span>';
          } else {
            badge = '<span style="background:#64748B;color:#FFF;padding:2px 8px;border-radius:999px;font-weight:800;">⚠️ Weak Coupling — Move Phone Closer</span>';
          }
          if (readout) {
            readout.innerHTML = '<span><strong>Coupling (k):</strong> ' + s.k.toFixed(2) + '</span>'
              + '<span><strong>Delivered Power:</strong> <strong style="color:#4ADE80;">' + s.watts.toFixed(1) + ' W</strong></span>'
              + '<span><strong>Efficiency:</strong> ' + s.eff + '% @ 150 kHz</span>'
              + badge;
          }
        }

        function render(ts) {
          if (!lastTs) lastTs = ts;
          const dt = Math.min(0.05, (ts - lastTs) / 1000);
          lastTs = ts;
          phase += dt * 4.5;

          const s = getQiState();
          const W = cv.width, H = cv.height;
          ctx.clearRect(0, 0, W, H);
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(0, 0, W, H);

          const cx = 270;
          const padY = 204;
          const gapPx = 12 + s.d * 3.6;
          const phoneX = cx + s.off * 3.2;
          const phoneY = padY - gapPx - 46;

          // Oscillating Magnetic Field Lines from Tx Pad
          const pulse = Math.sin(phase);
          const fieldAlpha = metalBlocked ? 0.22 : (0.28 + 0.38 * Math.abs(pulse));
          for (let ring = 1; ring <= 4; ring++) {
            ctx.save();
            ctx.strokeStyle = pulse >= 0
              ? 'rgba(56,189,248,' + (fieldAlpha * (1 - ring * 0.16)).toFixed(2) + ')'
              : 'rgba(251,191,36,' + (fieldAlpha * (1 - ring * 0.16)).toFixed(2) + ')';
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 4]);
            ctx.beginPath();
            ctx.ellipse(cx, padY - 6, 42 + ring * 26, 20 + ring * 18, 0, Math.PI, 0, false);
            ctx.stroke();
            ctx.restore();
          }

          // Qi Charging Pad (Bottom)
          ctx.fillStyle = '#1E293B';
          ctx.strokeStyle = '#38BDF8';
          ctx.lineWidth = 2;
          ctx.fillRect(cx - 110, padY, 220, 34);
          ctx.strokeRect(cx - 110, padY, 220, 34);
          // Tx Copper Coil inside pad
          ctx.strokeStyle = '#F59E0B';
          ctx.lineWidth = 3;
          ctx.beginPath();
          for (let k = -3; k <= 3; k++) {
            ctx.arc(cx + k * 14, padY + 12, 7, Math.PI, 0, false);
          }
          ctx.stroke();
          ctx.fillStyle = '#BAE6FD';
          ctx.font = 'bold 11px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('Qi Charging Pad — Primary Coil (Tx • 150 kHz AC)', cx, padY + 28);

          // Metal obstacle if toggled
          if (metalBlocked) {
            const my = (padY + phoneY + 46) / 2;
            ctx.fillStyle = '#94A3B8';
            ctx.strokeStyle = '#EF4444';
            ctx.lineWidth = 2;
            ctx.fillRect(cx - 56, my - 6, 112, 12);
            ctx.strokeRect(cx - 56, my - 6, 112, 12);
            // Red eddy current swirl indicator
            ctx.fillStyle = '#FCA5A5';
            ctx.font = 'bold 10.5px system-ui, sans-serif';
            ctx.fillText('🔥 METAL: Eddy Currents Heating!', cx, my - 10);
          }

          // Smartphone (Top)
          ctx.fillStyle = '#0B2A4A';
          ctx.strokeStyle = metalBlocked ? '#EF4444' : (s.watts >= 10 ? '#4ADE80' : '#94A3B8');
          ctx.lineWidth = 2.4;
          ctx.fillRect(phoneX - 96, phoneY, 192, 46);
          ctx.strokeRect(phoneX - 96, phoneY, 192, 46);
          // Rx Copper Coil inside phone back
          ctx.strokeStyle = '#FBBF24';
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          for (let k = -3; k <= 3; k++) {
            ctx.arc(phoneX + k * 13, phoneY + 38, 6.5, 0, Math.PI, false);
          }
          ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 11px system-ui, sans-serif';
          ctx.fillText('📱 Smartphone — Secondary Coil (Rx)', phoneX, phoneY + 18);
          ctx.fillStyle = '#CBD5E1';
          ctx.font = '10px system-ui, sans-serif';
          ctx.fillText('Air-Core Mutual Induction + Rectifier', phoneX, phoneY + 31);

          // Right Side Panel: Live Power & Battery Meter
          const rx = 515;
          ctx.strokeStyle = '#334155';
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(494, 16); ctx.lineTo(494, H - 16); ctx.stroke();

          ctx.fillStyle = '#E2E8F0';
          ctx.font = 'bold 12px system-ui, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText('Phone Charging Status', rx, 36);

          // Battery graphic
          ctx.strokeStyle = '#94A3B8';
          ctx.lineWidth = 2.2;
          ctx.strokeRect(rx, 52, 180, 52);
          ctx.fillStyle = '#94A3B8';
          ctx.fillRect(rx + 180, 68, 8, 20);
          const fillPct = metalBlocked ? 0 : Math.min(1, s.watts / 15);
          const animFill = metalBlocked ? 0 : (0.18 + 0.82 * fillPct * (0.85 + 0.15 * Math.sin(phase * 0.7)));
          ctx.fillStyle = metalBlocked ? '#DC2626' : (s.watts >= 10 ? '#22C55E' : (s.watts >= 3.5 ? '#F59E0B' : '#64748B'));
          ctx.fillRect(rx + 4, 56, Math.round(172 * animFill), 44);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 14px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(metalBlocked ? 'PAUSED (FOD)' : ('⚡ ' + s.watts.toFixed(1) + ' W'), rx + 90, 83);

          // Key physics readouts on right
          ctx.textAlign = 'left';
          ctx.font = '11px system-ui, sans-serif';
          ctx.fillStyle = '#BAE6FD';
          ctx.fillText('• Air Gap (d): ' + s.d + ' mm', rx, 134);
          ctx.fillText('• Alignment Offset: ' + s.off + ' mm', rx, 154);
          ctx.fillText('• Coupling Factor (k): ' + s.k.toFixed(2), rx, 174);
          ctx.fillText('• M = k√(L₁L₂)  |  fr ≈ 150 kHz', rx, 194);
          ctx.fillStyle = metalBlocked ? '#FCA5A5' : '#86EFAC';
          ctx.font = 'bold 11px system-ui, sans-serif';
          ctx.fillText(metalBlocked ? '• Metal blocks flux → eddy heat!' : '• Induced AC → Rectified 5V/9V DC', rx, 222);

          requestAnimationFrame(render);
        }

        slDist.addEventListener('input', updateReadout);
        slOff.addEventListener('input', updateReadout);
        if (btnOk) {
          btnOk.addEventListener('click', () => {
            metalBlocked = false;
            btnOk.style.background = '#16A34A'; btnOk.style.color = '#FFF';
            if (btnMetal) { btnMetal.style.background = '#E2E8F0'; btnMetal.style.color = '#0B2A4A'; }
            updateReadout();
          });
        }
        if (btnMetal) {
          btnMetal.addEventListener('click', () => {
            metalBlocked = true;
            btnMetal.style.background = '#DC2626'; btnMetal.style.color = '#FFF';
            if (btnOk) { btnOk.style.background = '#E2E8F0'; btnOk.style.color = '#0B2A4A'; }
            updateReadout();
          });
        }

        updateReadout();
        requestAnimationFrame(render);
      })();

      // ================================================================
      // 2.4E LAB A: DC RL BACK-EMF (FLYBACK DIODE) & RC CHARGE/DISCHARGE
      // ================================================================
      (function initFlybackAndRcLab() {
        const cv = document.getElementById('t2-flyback-canvas');
        if (!cv || !cv.getContext) return;
        const ctx = cv.getContext('2d');
        const btnRL = document.getElementById('lc-mode-rl');
        const btnRC = document.getElementById('lc-mode-rc');
        const fbWrap = document.getElementById('lc-flyback-wrap');
        const fbChk = document.getElementById('lc-flyback-chk');
        const slVs = document.getElementById('lc-vs');
        const slR = document.getElementById('lc-r');
        const slC = document.getElementById('lc-comp-val');
        const lblVs = document.getElementById('lc-vs-lbl');
        const lblR = document.getElementById('lc-r-lbl');
        const lblCompTitle = document.getElementById('lc-comp-title');
        const infoEl = document.getElementById('t2-flyback-info');

        let mode = 'RL';
        let probeFrac = null;
        let plotBox = null;

        function setMode(next) {
          mode = next;
          probeFrac = null;
          if (mode === 'RL') {
            btnRL.style.background = '#0B2A4A'; btnRL.style.color = '#FFE6A8';
            btnRC.style.background = '#E2E8F0'; btnRC.style.color = '#0B2A4A';
            fbWrap.style.display = 'inline-flex';
            slR.min = 10; slR.max = 200; slR.step = 2; slR.value = 24;
            slC.min = 20; slC.max = 500; slC.step = 10; slC.value = 120;
          } else {
            btnRC.style.background = '#0B2A4A'; btnRC.style.color = '#FFE6A8';
            btnRL.style.background = '#E2E8F0'; btnRL.style.color = '#0B2A4A';
            fbWrap.style.display = 'none';
            slR.min = 1; slR.max = 20; slR.step = 1; slR.value = 5;
            slC.min = 10; slC.max = 470; slC.step = 10; slC.value = 100;
          }
          draw();
        }

        function draw() {
          const Vs = Number(slVs.value) || 24;
          const Rval = Number(slR.value) || 24;
          const Cval = Number(slC.value) || 120;
          lblVs.textContent = Vs + ' V';

          const pad = { l: 64, r: 22, t: 28, b: 36 };
          const W = cv.width, H = cv.height;

          if (mode === 'RL') {
            const R = Rval;
            const L = Cval * 1e-3;
            const tauMs = (L / R) * 1000;
            const Imax = Vs / R;
            const hasDiode = !!(fbChk && fbChk.checked);
            lblR.textContent = R + ' Ω';
            lblCompTitle.innerHTML = 'Inductance <var>L</var>: <strong id="lc-comp-lbl">' + Cval + ' mH</strong>';

            // Timeline: 0..5*tau (Switch ON rising), 5*tau..8*tau (Switch OPEN at t = 5*tau)
            const tSwitch = 5 * tauMs;
            const tMax = 8 * tauMs;
            const spikePeak = hasDiode ? -0.7 : -Math.min(400, Math.max(120, Math.round(Vs * 8 + Imax * 45)));
            const yMin = hasDiode ? -Math.max(10, Math.ceil(Vs * 0.4 / 5) * 5) : Math.floor(spikePeak * 1.15 / 50) * 50;
            const yMax = Math.ceil(Vs * 1.3 / 10) * 10;

            const g = window.EETGraph.drawGrid(ctx, W, H, pad, {
              xMin: 0, xMax: tMax, yMin: yMin, yMax: yMax,
              xTicks: 8, yTicks: 6,
              xLabel: 'Time t [ms]  (Switch OPENS at t = 5τ = ' + tSwitch.toFixed(1) + ' ms) — Click / drag to probe',
              yLabel: 'Inductor Voltage vL(t) [V]'
            });
            plotBox = g;

            function evalVL(tMs) {
              if (tMs < tSwitch) return Vs * Math.exp(-tMs / tauMs);
              const dt = tMs - tSwitch;
              if (hasDiode) return -0.7 * Math.exp(-dt / Math.max(0.2, tauMs));
              return spikePeak * Math.exp(-dt / Math.max(0.15, tauMs * 0.12));
            }
            function evalIL(tMs) {
              if (tMs < tSwitch) return Imax * (1 - Math.exp(-tMs / tauMs));
              const dt = tMs - tSwitch;
              const decayTau = hasDiode ? tauMs : Math.max(0.15, tauMs * 0.12);
              return Imax * Math.exp(-dt / decayTau);
            }

            // Switch-OFF vertical line
            const xSw = g.mapX(tSwitch);
            ctx.save();
            ctx.strokeStyle = '#F59E0B';
            ctx.setLineDash([5, 4]);
            ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(xSw, pad.t); ctx.lineTo(xSw, H - pad.b); ctx.stroke();
            ctx.restore();

            // Plot vL(t)
            ctx.save();
            ctx.beginPath(); ctx.rect(pad.l, pad.t, g.plotW, g.plotH); ctx.clip();
            ctx.strokeStyle = hasDiode ? '#22C55E' : '#EF4444';
            ctx.lineWidth = 2.8;
            ctx.beginPath();
            for (let i = 0; i <= 320; i++) {
              const t = (tMax * i) / 320;
              const x = g.mapX(t), y = g.mapY(evalVL(t));
              if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            }
            ctx.stroke();
            ctx.restore();

            // Legend
            ctx.font = 'bold 11px system-ui, sans-serif';
            ctx.textAlign = 'left';
            ctx.fillStyle = hasDiode ? '#4ADE80' : '#FCA5A5';
            ctx.fillText(hasDiode ? '━ vL(t) Protected by Flyback Diode (Clamped at -0.7 V)' : '━ vL(t) UNPROTECTED Back-EMF Spike (' + spikePeak + ' V!)', pad.l + 8, 18);

            window.EETGraph.drawMarkers(ctx, g, [
              { x: g.mapX(tauMs), y: g.mapY(evalVL(tauMs)), color: '#38BDF8', label: '1τ: ' + evalVL(tauMs).toFixed(1) + 'V', pos: 'above' },
              { x: g.mapX(tSwitch + 0.05), y: g.mapY(spikePeak), color: hasDiode ? '#22C55E' : '#EF4444', label: hasDiode ? 'Clamped: -0.7 V' : 'Spike: ' + spikePeak + ' V!', pos: 'above' }
            ]);

            if (probeFrac !== null) {
              const tP = tMax * probeFrac;
              const vP = evalVL(tP);
              const iP = evalIL(tP);
              window.EETGraph.drawProbe(ctx, g, g.mapX(tP), 't = ' + tP.toFixed(2) + ' ms (' + (tP < tSwitch ? 'ON' : 'OFF') + ')', [
                { color: hasDiode ? '#22C55E' : '#EF4444', py: g.mapY(vP), text: 'vL(t) = ' + vP.toFixed(1) + ' V' },
                { color: '#38BDF8', py: g.mapY(0), text: 'iL(t) = ' + (iP * 1000).toFixed(1) + ' mA' }
              ]);
            } else {
              window.EETGraph.drawHint(ctx, g);
            }

            const statusBadge = hasDiode
              ? '<span style="background:#DCFCE7; color:#166534; padding:3px 9px; border-radius:999px; font-weight:800;">✅ SAFE: Flyback diode clamps Back-EMF to -0.7 V</span>'
              : '<span style="background:#FEE2E2; color:#991B1B; padding:3px 9px; border-radius:999px; font-weight:800;">⚠️ DANGER: ' + spikePeak + ' V inductive kickback can destroy PLC / transistor!</span>';
            infoEl.innerHTML =
              '<div style="margin-bottom:0.55rem;">' + statusBadge + '</div>' +
              '<div class="sim-kpi-grid">' +
                '<div class="sim-kpi"><div class="sim-kpi-val">' + tauMs.toFixed(2) + ' ms</div><div class="sim-kpi-lbl">Time Constant &tau; = L / R</div></div>' +
                '<div class="sim-kpi"><div class="sim-kpi-val">' + (Imax * 1000).toFixed(1) + ' mA</div><div class="sim-kpi-lbl">Steady-State I = V<sub>S</sub> / R</div></div>' +
                '<div class="sim-kpi"><div class="sim-kpi-val">' + (0.5 * L * Imax * Imax * 1000).toFixed(2) + ' mJ</div><div class="sim-kpi-lbl">Stored Energy &frac12;LI&sup2;</div></div>' +
                '<div class="sim-kpi"><div class="sim-kpi-val">' + spikePeak + ' V</div><div class="sim-kpi-lbl">Switch-OFF Back-EMF</div></div>' +
              '</div>';
          } else {
            // RC Charge (0..5tau) + Discharge (5tau..10tau)
            const R = Rval * 1000;
            const C = Cval * 1e-6;
            const tauMs = R * C * 1000;
            const tHalf = 5 * tauMs;
            const tMax = 10 * tauMs;
            const ImaxMa = (Vs / R) * 1000;
            lblR.textContent = Rval + ' kΩ';
            lblCompTitle.innerHTML = 'Capacitance <var>C</var>: <strong id="lc-comp-lbl">' + Cval + ' &mu;F</strong>';

            const yMax = Math.ceil(Vs * 1.2 / 5) * 5;
            const g = window.EETGraph.drawGrid(ctx, W, H, pad, {
              xMin: 0, xMax: tMax, yMin: 0, yMax: yMax,
              xTicks: 10, yTicks: 5,
              xLabel: 'Time t [ms]  (Charge: 0–5τ | Discharge: 5τ–10τ) — Click / drag to probe',
              yLabel: 'Capacitor Voltage vC(t) [V]'
            });
            plotBox = g;

            function evalVC(tMs) {
              if (tMs <= tHalf) return Vs * (1 - Math.exp(-tMs / tauMs));
              return Vs * Math.exp(-(tMs - tHalf) / tauMs);
            }
            function evalIC(tMs) {
              if (tMs <= tHalf) return ImaxMa * Math.exp(-tMs / tauMs);
              return -ImaxMa * Math.exp(-(tMs - tHalf) / tauMs);
            }

            // Divider at 5tau
            const xMid = g.mapX(tHalf);
            ctx.save();
            ctx.strokeStyle = '#F59E0B';
            ctx.setLineDash([5, 4]);
            ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.moveTo(xMid, pad.t); ctx.lineTo(xMid, H - pad.b); ctx.stroke();
            ctx.restore();

            ctx.save();
            ctx.beginPath(); ctx.rect(pad.l, pad.t, g.plotW, g.plotH); ctx.clip();
            ctx.strokeStyle = '#A855F7';
            ctx.lineWidth = 3;
            ctx.beginPath();
            for (let i = 0; i <= 320; i++) {
              const t = (tMax * i) / 320;
              const x = g.mapX(t), y = g.mapY(evalVC(t));
              if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            }
            ctx.stroke();
            ctx.restore();

            ctx.font = 'bold 11px system-ui, sans-serif';
            ctx.textAlign = 'left';
            ctx.fillStyle = '#D8B4FE';
            ctx.fillText('━ vC(t) Charging (0 → 5τ) & Discharging (5τ → 10τ)', pad.l + 8, 18);

            window.EETGraph.drawMarkers(ctx, g, [
              { x: g.mapX(tauMs), y: g.mapY(evalVC(tauMs)), color: '#38BDF8', label: '1τ: ' + evalVC(tauMs).toFixed(1) + 'V (63.2%)', pos: 'below' },
              { x: g.mapX(tHalf), y: g.mapY(evalVC(tHalf)), color: '#22C55E', label: '5τ Full: ' + evalVC(tHalf).toFixed(1) + 'V', pos: 'above' },
              { x: g.mapX(tHalf + tauMs), y: g.mapY(evalVC(tHalf + tauMs)), color: '#F59E0B', label: '6τ: ' + evalVC(tHalf + tauMs).toFixed(1) + 'V (36.8%)', pos: 'above' }
            ]);

            if (probeFrac !== null) {
              const tP = tMax * probeFrac;
              const vP = evalVC(tP);
              const iP = evalIC(tP);
              window.EETGraph.drawProbe(ctx, g, g.mapX(tP), 't = ' + tP.toFixed(1) + ' ms (' + (tP <= tHalf ? 'Charging' : 'Discharging') + ')', [
                { color: '#C084FC', py: g.mapY(vP), text: 'vC(t) = ' + vP.toFixed(2) + ' V' },
                { color: '#38BDF8', py: g.mapY(0), text: 'iC(t) = ' + iP.toFixed(2) + ' mA' }
              ]);
            } else {
              window.EETGraph.drawHint(ctx, g);
            }

            infoEl.innerHTML =
              '<div class="sim-kpi-grid">' +
                '<div class="sim-kpi"><div class="sim-kpi-val">' + (tauMs / 1000).toFixed(3) + ' s</div><div class="sim-kpi-lbl">Time Constant &tau; = RC</div></div>' +
                '<div class="sim-kpi"><div class="sim-kpi-val">' + ((5 * tauMs) / 1000).toFixed(2) + ' s</div><div class="sim-kpi-lbl">Full Charge Time (5&tau;)</div></div>' +
                '<div class="sim-kpi"><div class="sim-kpi-val">' + ImaxMa.toFixed(2) + ' mA</div><div class="sim-kpi-lbl">Initial Surge I<sub>max</sub> = V<sub>S</sub>/R</div></div>' +
                '<div class="sim-kpi"><div class="sim-kpi-val">' + (0.5 * C * Vs * Vs * 1000).toFixed(2) + ' mJ</div><div class="sim-kpi-lbl">Stored Energy &frac12;CV&sup2;</div></div>' +
              '</div>';
          }
        }

        btnRL.addEventListener('click', () => setMode('RL'));
        btnRC.addEventListener('click', () => setMode('RC'));
        [fbChk, slVs, slR, slC].forEach(el => { if (el) el.addEventListener('input', draw); if (el) el.addEventListener('change', draw); });
        if (window.EETGraph) {
          window.EETGraph.bindPointerProbe(
            cv,
            () => plotBox,
            (frac) => { probeFrac = frac; draw(); },
            () => { probeFrac = null; draw(); }
          );
        }
        draw();
      })();

      // ================================================================
      // 2.4E LAB B: LIVE RLC RESONANCE TUNER (XL vs XC CROSSOVER)
      // ================================================================
      (function initResonanceTuner() {
        const cv = document.getElementById('t2-res-tuner-canvas');
        if (!cv || !cv.getContext) return;
        const ctx = cv.getContext('2d');
        const slR = document.getElementById('res-r');
        const slL = document.getElementById('res-l');
        const slC = document.getElementById('res-c');
        const slF = document.getElementById('res-f');
        const lblR = document.getElementById('res-r-lbl');
        const lblL = document.getElementById('res-l-lbl');
        const lblC = document.getElementById('res-c-lbl');
        const lblF = document.getElementById('res-f-lbl');
        const btn50 = document.getElementById('res-btn-50');
        const btnFr = document.getElementById('res-btn-fr');
        const infoEl = document.getElementById('t2-res-tuner-info');

        let plotBox = null;

        function draw() {
          const R = Number(slR.value) || 30;
          const LmH = Number(slL.value) || 100;
          const CuF = Number(slC.value) || 100;
          const f = Number(slF.value) || 50;
          const L = LmH * 1e-3;
          const C = CuF * 1e-6;

          const fr = 1 / (2 * Math.PI * Math.sqrt(L * C));
          const XL = 2 * Math.PI * f * L;
          const XC = 1 / (2 * Math.PI * f * C);
          const Z = Math.hypot(R, XL - XC);
          const I230 = 230 / Z;
          const pf = R / Z;

          lblR.textContent = R + ' Ω';
          lblL.textContent = LmH + ' mH';
          lblC.textContent = CuF + ' µF';
          lblF.textContent = f + ' Hz';

          const fMax = 200;
          const xlAtMax = 2 * Math.PI * fMax * L;
          const xAtFr = 2 * Math.PI * fr * L;
          const rawMaxY = Math.max(80, Math.min(800, Math.max(xlAtMax * 1.05, xAtFr * 2.2)));
          const yStep = window.EETGraph ? window.EETGraph.niceStep(rawMaxY, 5) : 50;
          const yMax = yStep * 5;

          const pad = { l: 64, r: 22, t: 28, b: 36 };
          const g = window.EETGraph.drawGrid(ctx, cv.width, cv.height, pad, {
            xMin: 0, xMax: fMax, yMin: 0, yMax: yMax,
            xTicks: 8, yTicks: 5,
            xLabel: 'Supply Frequency f [Hz] — Click / drag graph to tune frequency live',
            yLabel: 'Reactance XL, XC [Ω]', yUnit: 'Ω'
          });
          plotBox = g;

          // Shade Capacitive (f < fr) vs Inductive (f > fr) regions
          ctx.save();
          ctx.beginPath(); ctx.rect(pad.l, pad.t, g.plotW, g.plotH); ctx.clip();
          const xFr = g.mapX(Math.min(fMax, fr));
          ctx.fillStyle = 'rgba(168, 85, 247, 0.08)';
          ctx.fillRect(pad.l, pad.t, Math.max(0, xFr - pad.l), g.plotH);
          ctx.fillStyle = 'rgba(249, 115, 22, 0.08)';
          ctx.fillRect(xFr, pad.t, Math.max(0, pad.l + g.plotW - xFr), g.plotH);

          // Resonance vertical line
          if (fr <= fMax) {
            ctx.strokeStyle = '#22C55E';
            ctx.setLineDash([5, 4]);
            ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.moveTo(xFr, pad.t); ctx.lineTo(xFr, pad.t + g.plotH); ctx.stroke();
            ctx.setLineDash([]);
          }

          // Plot XL = 2*pi*f*L (Orange)
          ctx.strokeStyle = '#FB923C';
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          for (let fp = 0; fp <= fMax; fp += 1) {
            const x = g.mapX(fp), y = g.mapY(2 * Math.PI * fp * L);
            if (fp === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();

          // Plot XC = 1/(2*pi*f*C) (Purple)
          ctx.strokeStyle = '#C084FC';
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          let started = false;
          for (let fp = 2; fp <= fMax; fp += 1) {
            const val = 1 / (2 * Math.PI * fp * C);
            if (val > yMax * 1.1) continue;
            const x = g.mapX(fp), y = g.mapY(val);
            if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
          }
          ctx.stroke();
          ctx.restore();

          // Legend
          ctx.font = 'bold 11px system-ui, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillStyle = '#FB923C'; ctx.fillText('━ XL = 2πfL (Inductive)', pad.l + 8, 18);
          ctx.fillStyle = '#C084FC'; ctx.fillText('━ XC = 1/(2πfC) (Capacitive)', pad.l + 175, 18);
          ctx.fillStyle = '#4ADE80'; ctx.fillText('┆ Resonance fr = ' + fr.toFixed(1) + ' Hz', pad.l + 375, 18);

          if (fr <= fMax && xAtFr <= yMax) {
            window.EETGraph.drawMarkers(ctx, g, [
              { x: g.mapX(fr), y: g.mapY(xAtFr), color: '#22C55E', label: 'fr=' + fr.toFixed(1) + 'Hz (XL=XC=' + xAtFr.toFixed(0) + 'Ω)', pos: 'above' }
            ]);
          }

          // Live operating frequency probe
          window.EETGraph.drawProbe(ctx, g, g.mapX(f), 'f = ' + f + ' Hz | |Z| = ' + Z.toFixed(1) + ' Ω', [
            { color: '#FB923C', py: g.mapY(Math.min(yMax, XL)), text: 'XL = ' + XL.toFixed(1) + ' Ω' },
            { color: '#C084FC', py: g.mapY(Math.min(yMax, XC)), text: 'XC = ' + XC.toFixed(1) + ' Ω' }
          ]);

          const domBadge = Math.abs(XL - XC) < 2.0
            ? '<span style="background:#DCFCE7; color:#166534; padding:3px 9px; border-radius:999px; font-weight:800;">🎯 AT RESONANCE (XL ≈ XC → Minimum Z = R, Max Current, PF = 1.00!)</span>'
            : (XL > XC
              ? '<span style="background:#FFEDD5; color:#9A3412; padding:3px 9px; border-radius:999px; font-weight:800;">🌀 INDUCTIVE DOMINANCE (XL > XC → Current Lags Voltage)</span>'
              : '<span style="background:#F3E8FF; color:#6B21A8; padding:3px 9px; border-radius:999px; font-weight:800;">🔋 CAPACITIVE DOMINANCE (XC > XL → Current Leads Voltage)</span>');

          infoEl.innerHTML =
            '<div style="margin-bottom:0.55rem;">' + domBadge + '</div>' +
            '<div class="sim-kpi-grid">' +
              '<div class="sim-kpi"><div class="sim-kpi-val">' + fr.toFixed(2) + ' Hz</div><div class="sim-kpi-lbl">Resonant Freq f<sub>r</sub> = 1/(2&pi;&radic;LC)</div></div>' +
              '<div class="sim-kpi"><div class="sim-kpi-val">' + Z.toFixed(1) + ' &Omega;</div><div class="sim-kpi-lbl">Impedance |Z| = &radic;(R&sup2;+(X<sub>L</sub>&minus;X<sub>C</sub>)&sup2;)</div></div>' +
              '<div class="sim-kpi"><div class="sim-kpi-val">' + I230.toFixed(2) + ' A</div><div class="sim-kpi-lbl">Current @ 230 V</div></div>' +
              '<div class="sim-kpi"><div class="sim-kpi-val">' + pf.toFixed(3) + '</div><div class="sim-kpi-lbl">Power Factor (cos &phi; = R/Z)</div></div>' +
            '</div>';
        }

        [slR, slL, slC, slF].forEach(el => { if (el) el.addEventListener('input', draw); });
        if (btn50) btn50.addEventListener('click', () => { slF.value = 50; draw(); });
        if (btnFr) btnFr.addEventListener('click', () => {
          const L = (Number(slL.value) || 100) * 1e-3;
          const C = (Number(slC.value) || 100) * 1e-6;
          const fr = 1 / (2 * Math.PI * Math.sqrt(L * C));
          slF.value = Math.max(5, Math.min(200, Math.round(fr)));
          draw();
        });
        if (window.EETGraph) {
          window.EETGraph.bindPointerProbe(
            cv,
            () => plotBox,
            (frac) => { slF.value = Math.max(5, Math.min(200, Math.round(frac * 200))); draw(); },
            () => { slF.value = 50; draw(); }
          );
        }
        draw();
      })();

      // ================================================================
      // 2.4E QUICK 5-MCQ CHECKPOINT
      // ================================================================
      (function initLcQuickQuiz() {
        const container = document.getElementById('lc-quick-quiz');
        const scoreEl = document.getElementById('lc-mcq-score');
        if (!container) return;
        const qs = [
          {
            q: '1. In a DC circuit at steady state (t >= 5 tau), how do an ideal inductor and an ideal capacitor behave?',
            opts: ['Inductor = Open circuit; Capacitor = Short circuit', 'Inductor = Short circuit; Capacitor = Open circuit', 'Both act as open circuits', 'Both act as short circuits'],
            ans: 1,
            why: 'At DC steady state, di/dt = 0 so vL = 0 V (short circuit), and dV/dt = 0 so iC = 0 A (open circuit).'
          },
          {
            q: '2. Why is a flyback diode installed in reverse-parallel across a 24 V DC relay coil controlled by a PLC?',
            opts: ['To increase coil resistance', 'To double the DC voltage', 'To safely clamp the high Back-EMF spike (vL = L di/dt) when switching OFF', 'To convert DC into 50 Hz AC'],
            ans: 2,
            why: 'Opening the switch causes a massive negative di/dt; the flyback diode clamps the reverse spike to -0.7 V.'
          },
          {
            q: '3. If the AC supply frequency f doubles from 50 Hz to 100 Hz, what happens to XL and XC?',
            opts: ['XL doubles, while XC halves', 'Both XL and XC double', 'XL halves, while XC doubles', 'Both remain unchanged'],
            ans: 0,
            why: 'XL = 2*pi*f*L is directly proportional to f (doubles), while XC = 1/(2*pi*f*C) is inversely proportional (halves).'
          },
          {
            q: '4. In a pure capacitive AC circuit, what is the phase relationship between current and voltage?',
            opts: ['Voltage leads current by 90 deg', 'Current leads voltage by 90 deg', 'In phase (0 deg)', 'Current lags voltage by 180 deg'],
            ans: 1,
            why: 'Remember ICE: in a Capacitor (C), Current (I) leads Voltage (E) by 90 degrees.'
          },
          {
            q: '5. A series RLC circuit has R = 30 ohm, XL = 70 ohm, and XC = 30 ohm. What is the circuit type and impedance |Z|?',
            opts: ['Inductive, |Z| = 50 ohm', 'Capacitive, |Z| = 50 ohm', 'At resonance, |Z| = 30 ohm', 'Inductive, |Z| = 130 ohm'],
            ans: 0,
            why: 'XL > XC so it is inductive; |Z| = sqrt(30^2 + (70 - 30)^2) = sqrt(900 + 1600) = 50 ohm.'
          }
        ];
        const state = {};
        container.innerHTML = qs.map((item, idx) =>
          '<div style="background:#FFFFFF; border:1px solid #E2E8F0; border-radius:8px; padding:0.75rem 0.9rem;">' +
            '<div style="font-weight:700; color:#0B2A4A; font-size:0.88rem; margin-bottom:0.45rem;">' + item.q + '</div>' +
            '<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:0.4rem;">' +
              item.opts.map((opt, oi) =>
                '<button type="button" class="lc-mcq-btn" data-q="' + idx + '" data-o="' + oi + '" style="text-align:left; padding:6px 10px; border:1px solid #CBD5E1; border-radius:6px; background:#F8FAFC; color:#1E293B; font-size:0.82rem; cursor:pointer; font-weight:600;">' +
                  String.fromCharCode(65 + oi) + '. ' + opt +
                '</button>'
              ).join('') +
            '</div>' +
            '<div id="lc-mcq-fb-' + idx + '" style="margin-top:0.45rem; font-size:0.8rem; font-weight:600;"></div>' +
          '</div>'
        ).join('');

        container.querySelectorAll('.lc-mcq-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const qi = Number(btn.getAttribute('data-q'));
            const oi = Number(btn.getAttribute('data-o'));
            const item = qs[qi];
            const ok = oi === item.ans;
            state[qi] = ok;
            const fb = document.getElementById('lc-mcq-fb-' + qi);
            if (fb) {
              fb.style.color = ok ? '#15803D' : '#B91C1C';
              fb.textContent = (ok ? '✅ Correct! ' : '❌ Not quite. ') + item.why;
            }
            container.querySelectorAll('.lc-mcq-btn[data-q="' + qi + '"]').forEach(b => {
              const bo = Number(b.getAttribute('data-o'));
              b.style.background = bo === item.ans ? '#DCFCE7' : (bo === oi ? '#FEE2E2' : '#F8FAFC');
              b.style.borderColor = bo === item.ans ? '#16A34A' : (bo === oi ? '#DC2626' : '#CBD5E1');
            });
            const score = Object.values(state).filter(Boolean).length;
            if (scoreEl) scoreEl.textContent = 'Score: ' + score + ' / ' + qs.length;
          });
        });
      })();

      // =========================================================================
      // 2.11: INTERACTIVE STEP-BY-STEP COMPLEX AC CIRCUIT REDUCTION SOLVER
      // =========================================================================
      (function initComplexAcSolver() {
        const cv = document.getElementById('t2-acsolver-canvas');
        const btnPrev = document.getElementById('t2-ac-prev');
        const btnNext = document.getElementById('t2-ac-next');
        const btnReset = document.getElementById('t2-ac-reset');
        const btnEx1 = document.getElementById('t2-ac-ex1');
        const btnEx2 = document.getElementById('t2-ac-ex2');
        const btnEx3 = document.getElementById('t2-ac-ex3');
        const badgeEl = document.getElementById('t2-ac-badge');
        const pillsEl = document.getElementById('t2-ac-pills');
        const panelEl = document.getElementById('t2-ac-panel');
        if (!cv || !cv.getContext || !panelEl) return;
        const ctx = cv.getContext('2d');

        const STEPS_RL = [
          {
            title: 'Original 6-Component Complex R–L Circuit (250 V, 50 Hz)',
            tag: 'START',
            explain: 'Look at the 6-component R–L network: feeder <strong>R<sub>1</sub> = 16 &Omega;</strong> &amp; <strong>X<sub>L1</sub> = 18 &Omega;</strong> feeding a parallel resistor bank (<strong>60 &Omega; || 40 &Omega;</strong>) and a parallel inductor bank (<strong>X<sub>L2</sub> = 36 &Omega; || X<sub>L3</sub> = 18 &Omega;</strong>). Start from the far right!',
            formula: 'Target: Reduce the R–L network step-by-step to find Z<sub>T</sub>, I<sub>T</sub>, and Power Factor cos&phi;.',
            result: 'Next: Combine parallel inductors X<sub>L2</sub> (36 &Omega;) || X<sub>L3</sub> (18 &Omega;)'
          },
          {
            title: 'Combine Parallel Inductors: X_L2 || X_L3',
            tag: 'PARALLEL L',
            explain: 'Because both coils are pure inductive reactances in ohms (&Omega;) connected across the exact same two nodes, combine them using the parallel product-over-sum rule.',
            formula: 'X<sub>La</sub> = (X<sub>L2</sub> &times; X<sub>L3</sub>) / (X<sub>L2</sub> + X<sub>L3</sub>) = (36 &times; 18) / (36 + 18) = 648 / 54 = <strong>12 &Omega;</strong>',
            result: 'X<sub>La</sub> = 12 &Omega; (next: combine the parallel resistors R<sub>2</sub> = 60 &Omega; || R<sub>3</sub> = 40 &Omega;!)'
          },
          {
            title: 'Combine Parallel Resistors: R2 || R3',
            tag: 'PARALLEL R',
            explain: 'Resistors <strong>R<sub>2</sub> = 60 &Omega;</strong> and <strong>R<sub>3</sub> = 40 &Omega;</strong> share the same left and right nodes. Combine them in parallel to form <strong>R<sub>a</sub></strong>.',
            formula: 'R<sub>a</sub> = (60 &times; 40) / (60 + 40) = 2400 / 100 = <strong>24 &Omega;</strong>',
            result: 'R<sub>a</sub> = 24 &Omega; (now all remaining components are in ONE pure series loop!)'
          },
          {
            title: 'Group & Add Same-Type Series Components (R_T & X_LT)',
            tag: 'SERIES R & L',
            explain: 'In a series loop, add resistance with resistance (<strong>R<sub>1</sub> + R<sub>a</sub></strong>) and inductive reactance with inductive reactance (<strong>X<sub>L1</sub> + X<sub>La</sub></strong>). Never add R and X<sub>L</sub> directly!',
            formula: 'R<sub>T</sub> = 16 + 24 = <strong>40 &Omega;</strong> &nbsp;|&nbsp; X<sub>LT</sub> = 18 + 12 = <strong>30 &Omega;</strong>',
            result: 'Simplified to a basic Series R–L circuit: R<sub>T</sub> = 40 &Omega; and X<sub>LT</sub> = 30 &Omega;!'
          },
          {
            title: 'Combine R_T & X_LT via Impedance Triangle (Pythagoras)',
            tag: 'IMPEDANCE Z',
            explain: 'Voltage across R<sub>T</sub> and X<sub>LT</sub> are <strong>90&deg; out of phase</strong>, so combine them using Pythagoras to obtain total impedance <strong>Z<sub>T</sub></strong>.',
            formula: 'Z<sub>T</sub> = &radic;(R<sub>T</sub><sup>2</sup> + X<sub>LT</sub><sup>2</sup>) = &radic;(40<sup>2</sup> + 30<sup>2</sup>) = &radic;2500 = <strong>50 &Omega;</strong>',
            result: 'Z<sub>T</sub> = 50 &Omega; (ready to calculate supply current I<sub>T</sub>, Power Factor &amp; Real Power!)'
          },
          {
            title: 'Final Basic Circuit: Z_T = 50 Ω, I_T = 5.00 A (Lagging)',
            tag: 'FINAL ANSWER',
            explain: 'The entire 6-component R–L network reduces to one single impedance <strong>Z<sub>T</sub> = 50 &Omega;</strong> across <strong>250 V, 50 Hz</strong>. Because the circuit is inductive, current <strong>lags</strong> supply voltage.',
            formula: 'I<sub>T</sub> = 250 / 50 = <strong style="color:#4ADE80;">5.00 A</strong> &nbsp;|&nbsp; PF = cos&phi; = R<sub>T</sub> / Z<sub>T</sub> = 40 / 50 = <strong style="color:#38BDF8;">0.80 lagging</strong> &nbsp;|&nbsp; P = 250 &times; 5 &times; 0.80 = <strong style="color:#FDE68A;">1000 W</strong>',
            result: '🎉 Reduced to basic circuit: 250 V AC driving Z<sub>T</sub> = 50 &Omega; (I<sub>T</sub> = 5.00 A, PF = 0.80 lagging)!'
          }
        ];

        const STEPS_RC = [
          {
            title: 'Original 6-Component Complex R–C Circuit (200 V, 50 Hz)',
            tag: 'START',
            explain: 'Feeder <strong>R<sub>1</sub> = 10 &Omega;</strong> &amp; <strong>X<sub>C1</sub> = 25 &Omega;</strong> feed a parallel resistor bank (<strong>30 &Omega; || 60 &Omega;</strong>) and a parallel capacitor reactance bank (<strong>X<sub>C2</sub> = 60 &Omega; || X<sub>C3</sub> = 20 &Omega;</strong>). Start at the far right!',
            formula: 'Target: Reduce the R–C network step-by-step to find Z<sub>T</sub>, I<sub>T</sub>, and leading Power Factor cos&phi;.',
            result: 'Next: Combine parallel capacitive reactances X<sub>C2</sub> (60 &Omega;) || X<sub>C3</sub> (20 &Omega;)'
          },
          {
            title: 'Combine Parallel Capacitive Reactances: X_C2 || X_C3',
            tag: 'PARALLEL C',
            explain: 'In ohms (&Omega;), parallel capacitive reactances combine using product-over-sum (just like resistors — because parallel capacitances C<sub>2</sub> + C<sub>3</sub> add up, which lowers total X<sub>C</sub>!).',
            formula: 'X<sub>Ca</sub> = (X<sub>C2</sub> &times; X<sub>C3</sub>) / (X<sub>C2</sub> + X<sub>C3</sub>) = (60 &times; 20) / (60 + 20) = 1200 / 80 = <strong>15 &Omega;</strong>',
            result: 'X<sub>Ca</sub> = 15 &Omega; (next: combine parallel resistors R<sub>2</sub> = 30 &Omega; || R<sub>3</sub> = 60 &Omega;!)'
          },
          {
            title: 'Combine Parallel Resistors: R2 || R3',
            tag: 'PARALLEL R',
            explain: 'Combine the two parallel resistors <strong>R<sub>2</sub> = 30 &Omega;</strong> and <strong>R<sub>3</sub> = 60 &Omega;</strong> into a single equivalent resistor <strong>R<sub>a</sub></strong>.',
            formula: 'R<sub>a</sub> = (30 &times; 60) / (30 + 60) = 1800 / 90 = <strong>20 &Omega;</strong>',
            result: 'R<sub>a</sub> = 20 &Omega; (now every remaining component sits in ONE single series loop!)'
          },
          {
            title: 'Group & Add Same-Type Series Components (R_T & X_CT)',
            tag: 'SERIES R & C',
            explain: 'Add series resistances together (<strong>R<sub>1</sub> + R<sub>a</sub></strong>) and series capacitive reactances together (<strong>X<sub>C1</sub> + X<sub>Ca</sub></strong>).',
            formula: 'R<sub>T</sub> = 10 + 20 = <strong>30 &Omega;</strong> &nbsp;|&nbsp; X<sub>CT</sub> = 25 + 15 = <strong>40 &Omega;</strong>',
            result: 'Simplified to a basic Series R–C circuit: R<sub>T</sub> = 30 &Omega; and X<sub>CT</sub> = 40 &Omega;!'
          },
          {
            title: 'Combine R_T & X_CT via Impedance Triangle (Pythagoras)',
            tag: 'IMPEDANCE Z',
            explain: 'Because V<sub>R</sub> and V<sub>C</sub> are <strong>90&deg; apart</strong>, combine R<sub>T</sub> and X<sub>CT</sub> using Pythagoras to get total impedance <strong>Z<sub>T</sub></strong>.',
            formula: 'Z<sub>T</sub> = &radic;(R<sub>T</sub><sup>2</sup> + X<sub>CT</sub><sup>2</sup>) = &radic;(30<sup>2</sup> + 40<sup>2</sup>) = &radic;2500 = <strong>50 &Omega;</strong>',
            result: 'Z<sub>T</sub> = 50 &Omega; (ready to calculate I<sub>T</sub>, Leading Power Factor &amp; Real Power!)'
          },
          {
            title: 'Final Basic Circuit: Z_T = 50 Ω, I_T = 4.00 A (Leading)',
            tag: 'FINAL ANSWER',
            explain: 'The entire 6-component R–C network simplifies to <strong>Z<sub>T</sub> = 50 &Omega;</strong> across <strong>200 V, 50 Hz</strong>. Because the circuit is capacitive, current <strong>leads</strong> supply voltage.',
            formula: 'I<sub>T</sub> = 200 / 50 = <strong style="color:#4ADE80;">4.00 A</strong> &nbsp;|&nbsp; PF = cos&phi; = R<sub>T</sub> / Z<sub>T</sub> = 30 / 50 = <strong style="color:#38BDF8;">0.60 leading</strong> &nbsp;|&nbsp; P = 200 &times; 4 &times; 0.60 = <strong style="color:#FDE68A;">480 W</strong>',
            result: '🎉 Reduced to basic circuit: 200 V AC driving Z<sub>T</sub> = 50 &Omega; (I<sub>T</sub> = 4.00 A, PF = 0.60 leading)!'
          }
        ];

        const STEPS_RLC = [
          {
            title: 'Original 9-Component Complex R–L–C Network (250 V, 50 Hz)',
            tag: 'START',
            explain: 'This industrial network has series feeders (<strong>R<sub>1</sub> = 16 &Omega;</strong>, <strong>X<sub>L1</sub> = 50 &Omega;</strong>, <strong>X<sub>C1</sub> = 40 &Omega;</strong>) plus 3 parallel banks: <strong>R</strong> (60 || 40 &Omega;), <strong>L</strong> (120 || 60 &Omega;), and <strong>C</strong> (60 || 30 &Omega;). Reduce each parallel bank from right to left!',
            formula: 'Target: Reduce all 9 components cleanly into Z<sub>T</sub>, I<sub>T</sub>, and Power Factor without complex j-algebra.',
            result: 'Next: Combine far-right parallel capacitors X<sub>C2</sub> (60 &Omega;) || X<sub>C3</sub> (30 &Omega;)'
          },
          {
            title: 'Combine Parallel Capacitors: X_C2 || X_C3',
            tag: 'PARALLEL C',
            explain: 'Combine the far-right parallel capacitive reactances <strong>60 &Omega;</strong> and <strong>30 &Omega;</strong> using product-over-sum.',
            formula: 'X<sub>Ca</sub> = (60 &times; 30) / (60 + 30) = 1800 / 90 = <strong>20 &Omega;</strong>',
            result: 'X<sub>Ca</sub> = 20 &Omega; (next: combine parallel inductors X<sub>L2</sub> = 120 &Omega; || X<sub>L3</sub> = 60 &Omega;!)'
          },
          {
            title: 'Combine Parallel Inductors: X_L2 || X_L3',
            tag: 'PARALLEL L',
            explain: 'Combine the middle parallel inductive reactances <strong>120 &Omega;</strong> and <strong>60 &Omega;</strong> using product-over-sum.',
            formula: 'X<sub>La</sub> = (120 &times; 60) / (120 + 60) = 7200 / 180 = <strong>40 &Omega;</strong>',
            result: 'X<sub>La</sub> = 40 &Omega; (next: combine parallel resistors R<sub>2</sub> = 60 &Omega; || R<sub>3</sub> = 40 &Omega;!)'
          },
          {
            title: 'Combine Parallel Resistors: R2 || R3',
            tag: 'PARALLEL R',
            explain: 'Combine the parallel resistors <strong>60 &Omega;</strong> and <strong>40 &Omega;</strong> into <strong>R<sub>a</sub></strong>. Now all 6 remaining elements are in one clean series loop!',
            formula: 'R<sub>a</sub> = (60 &times; 40) / (60 + 40) = 2400 / 100 = <strong>24 &Omega;</strong>',
            result: 'R<sub>a</sub> = 24 &Omega; (next: add same-type series elements to get R<sub>T</sub>, X<sub>LT</sub> &amp; X<sub>CT</sub>!)'
          },
          {
            title: 'Group & Add Same-Type Series Elements (R_T, X_LT, X_CT)',
            tag: 'SERIES R, L, C',
            explain: 'Add each component family separately in series: R with R, X<sub>L</sub> with X<sub>L</sub>, and X<sub>C</sub> with X<sub>C</sub>.',
            formula: 'R<sub>T</sub> = 16 + 24 = <strong>40 &Omega;</strong> &nbsp;|&nbsp; X<sub>LT</sub> = 50 + 40 = <strong>90 &Omega;</strong> &nbsp;|&nbsp; X<sub>CT</sub> = 40 + 20 = <strong>60 &Omega;</strong>',
            result: 'Reduced to a standard Series R–L–C circuit (40 &Omega;, 90 &Omega;, 60 &Omega;)!'
          },
          {
            title: 'Cancel Opposing Reactances: X_net = X_LT − X_CT',
            tag: 'NET REACTANCE',
            explain: '<strong>X<sub>L</sub></strong> and <strong>X<sub>C</sub></strong> act <strong>180&deg; opposite</strong> to each other, so they subtract! Because X<sub>LT</sub> (90 &Omega;) &gt; X<sub>CT</sub> (60 &Omega;), the net reactance is <strong>inductive</strong>.',
            formula: 'X<sub>net</sub> = X<sub>LT</sub> &minus; X<sub>CT</sub> = 90 &minus; 60 = <strong>30 &Omega; (Inductive)</strong>',
            result: 'Only R<sub>T</sub> = 40 &Omega; and X<sub>net</sub> = 30 &Omega; remain — combine by Pythagoras!'
          },
          {
            title: 'Final Basic Circuit: Z_T = 50 Ω, I_T = 5.00 A (Lagging)',
            tag: 'FINAL ANSWER',
            explain: 'Combine <strong>R<sub>T</sub> = 40 &Omega;</strong> and <strong>X<sub>net</sub> = 30 &Omega;</strong> using Pythagoras to reduce all 9 components into a single basic impedance circuit!',
            formula: 'Z<sub>T</sub> = &radic;(40<sup>2</sup> + 30<sup>2</sup>) = <strong style="color:#4ADE80;">50 &Omega;</strong> &nbsp;|&nbsp; I<sub>T</sub> = 250 / 50 = <strong style="color:#38BDF8;">5.00 A</strong> &nbsp;|&nbsp; PF = 40 / 50 = <strong style="color:#FDE68A;">0.80 lagging</strong> &nbsp;|&nbsp; P = 1000 W',
            result: '🎉 Reduced all 9 R–L–C components to 250 V AC driving Z<sub>T</sub> = 50 &Omega; (I<sub>T</sub> = 5.00 A, PF = 0.80 lagging)!'
          }
        ];

        let activeEx = 1;
        let step = 0;
        let animT = 0;
        function getSteps() { return activeEx === 1 ? STEPS_RL : (activeEx === 2 ? STEPS_RC : STEPS_RLC); }

        function getStyleColors(style, compType) {
          if (style === 'new') return { stroke: '#4ADE80', fill: '#064E3B', txt: '#86EFAC' };
          if (style === 'highlight') return { stroke: '#FBBF24', fill: '#451A03', txt: '#FDE68A' };
          if (compType === 'L') return { stroke: '#F59E0B', fill: '#1E293B', txt: '#FCD34D' };
          if (compType === 'C') return { stroke: '#22C55E', fill: '#1E293B', txt: '#86EFAC' };
          if (compType === 'Z') return { stroke: '#38BDF8', fill: '#0C4A6E', txt: '#BAE6FD' };
          return { stroke: '#94A3B8', fill: '#1E293B', txt: '#E2E8F0' };
        }

        function drawWire(x1, y1, x2, y2, style) {
          ctx.save();
          ctx.strokeStyle = style === 'new' ? '#4ADE80' : (style === 'highlight' ? '#FBBF24' : '#94A3B8');
          ctx.lineWidth = style ? 2.6 : 2.1;
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
          ctx.restore();
        }

        function drawDot(x, y) {
          ctx.save();
          ctx.fillStyle = '#CBD5E1';
          ctx.beginPath(); ctx.arc(x, y, 3.6, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }

        function drawAcSource(x, yT, yB, vText) {
          const ym = (yT + yB) / 2;
          ctx.save();
          ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(x, yT); ctx.lineTo(x, ym - 20);
          ctx.moveTo(x, ym + 20); ctx.lineTo(x, yB);
          ctx.stroke();
          ctx.fillStyle = '#0F172A'; ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.arc(x, ym, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(x - 10, ym);
          ctx.quadraticCurveTo(x - 5, ym - 10, x, ym);
          ctx.quadraticCurveTo(x + 5, ym + 10, x + 10, ym);
          ctx.stroke();
          ctx.fillStyle = '#BAE6FD'; ctx.font = 'bold 11.5px system-ui, sans-serif'; ctx.textAlign = 'right';
          ctx.fillText(vText, x - 25, ym - 2);
          ctx.fillStyle = '#94A3B8'; ctx.font = 'bold 9.5px system-ui, sans-serif';
          ctx.fillText('50 Hz AC', x - 25, ym + 12);
          ctx.restore();
        }

        function drawCompH(x1, x2, y, compType, label, style, labelPos) {
          const xm = (x1 + x2) / 2;
          const col = getStyleColors(style, compType);
          ctx.save();
          if (style === 'highlight' || style === 'new') {
            ctx.shadowColor = col.stroke; ctx.shadowBlur = 9;
          }
          ctx.strokeStyle = col.stroke;
          ctx.lineWidth = style === 'normal' ? 2.2 : 2.9;

          if (compType === 'R' || compType === 'Z') {
            const w = Math.min(46, Math.max(30, (x2 - x1) * 0.48));
            ctx.beginPath();
            ctx.moveTo(x1, y); ctx.lineTo(xm - w / 2, y);
            ctx.moveTo(xm + w / 2, y); ctx.lineTo(x2, y);
            ctx.stroke();
            ctx.fillStyle = col.fill;
            ctx.fillRect(xm - w / 2, y - 8, w, 16);
            ctx.strokeRect(xm - w / 2, y - 8, w, 16);
          } else if (compType === 'L') {
            const w = 40;
            const sx = xm - w / 2;
            ctx.beginPath();
            ctx.moveTo(x1, y); ctx.lineTo(sx, y);
            for (let i = 0; i < 4; i++) {
              ctx.arc(sx + i * 10 + 5, y, 5, Math.PI, 0, false);
            }
            ctx.moveTo(sx + w, y); ctx.lineTo(x2, y);
            ctx.stroke();
          } else if (compType === 'C') {
            if (style === 'highlight' || style === 'new') ctx.shadowBlur = 5;
            ctx.beginPath();
            ctx.moveTo(x1, y); ctx.lineTo(xm - 6, y);
            ctx.moveTo(xm + 6, y); ctx.lineTo(x2, y);
            ctx.stroke();
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(xm - 6, y - 12); ctx.lineTo(xm - 6, y + 12);
            ctx.moveTo(xm + 6, y - 12); ctx.lineTo(xm + 6, y + 12);
            ctx.stroke();
          }
          ctx.restore();

          // Label pill
          ctx.save();
          ctx.font = 'bold 10.5px system-ui, sans-serif';
          const tw = ctx.measureText(label).width;
          const ly = labelPos === 'bottom' ? y + 24 : y - 18;
          ctx.fillStyle = 'rgba(15,23,42,0.92)';
          ctx.fillRect(xm - tw / 2 - 4, ly - 10, tw + 8, 15);
          if (style !== 'normal') {
            ctx.strokeStyle = col.stroke; ctx.lineWidth = 1;
            ctx.strokeRect(xm - tw / 2 - 4, ly - 10, tw + 8, 15);
          }
          ctx.fillStyle = col.txt; ctx.textAlign = 'center';
          ctx.fillText(label, xm, ly + 1);
          ctx.restore();
        }

        function drawCompV(x, y1, y2, compType, label, style, labelSide) {
          const ym = (y1 + y2) / 2;
          const col = getStyleColors(style, compType);
          ctx.save();
          if (style === 'highlight' || style === 'new') {
            ctx.shadowColor = col.stroke; ctx.shadowBlur = 9;
          }
          ctx.strokeStyle = col.stroke;
          ctx.lineWidth = style === 'normal' ? 2.2 : 2.9;

          if (compType === 'R' || compType === 'Z') {
            const h = Math.min(44, Math.max(30, (y2 - y1) * 0.44));
            ctx.beginPath();
            ctx.moveTo(x, y1); ctx.lineTo(x, ym - h / 2);
            ctx.moveTo(x, ym + h / 2); ctx.lineTo(x, y2);
            ctx.stroke();
            ctx.fillStyle = col.fill;
            ctx.fillRect(x - 9, ym - h / 2, 18, h);
            ctx.strokeRect(x - 9, ym - h / 2, 18, h);
          } else if (compType === 'L') {
            const h = 40;
            const sy = ym - h / 2;
            ctx.beginPath();
            ctx.moveTo(x, y1); ctx.lineTo(x, sy);
            for (let i = 0; i < 4; i++) {
              ctx.arc(x, sy + i * 10 + 5, 5, -Math.PI / 2, Math.PI / 2, false);
            }
            ctx.moveTo(x, sy + h); ctx.lineTo(x, y2);
            ctx.stroke();
          } else if (compType === 'C') {
            if (style === 'highlight' || style === 'new') ctx.shadowBlur = 5;
            ctx.beginPath();
            ctx.moveTo(x, y1); ctx.lineTo(x, ym - 6);
            ctx.moveTo(x, ym + 6); ctx.lineTo(x, y2);
            ctx.stroke();
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(x - 12, ym - 6); ctx.lineTo(x + 12, ym - 6);
            ctx.moveTo(x - 12, ym + 6); ctx.lineTo(x + 12, ym + 6);
            ctx.stroke();
          }
          ctx.restore();

          ctx.save();
          ctx.font = 'bold 10.5px system-ui, sans-serif';
          const tw = ctx.measureText(label).width;
          const side = labelSide === 'left' ? -1 : 1;
          let lx = x + side * Math.max(40, tw / 2 + 16);
          if (lx + tw / 2 + 6 > cv.width) lx = cv.width - tw / 2 - 8;
          ctx.fillStyle = 'rgba(15,23,42,0.92)';
          ctx.fillRect(lx - tw / 2 - 4, ym - 8, tw + 8, 15);
          if (style !== 'normal') {
            ctx.strokeStyle = col.stroke; ctx.lineWidth = 1;
            ctx.strokeRect(lx - tw / 2 - 4, ym - 8, tw + 8, 15);
          }
          ctx.fillStyle = col.txt; ctx.textAlign = 'center';
          ctx.fillText(label, lx, ym + 3);
          ctx.restore();
        }

        function drawParallelBoxH(x1, x2, yMid, cTop, cBot, style, dy) {
          const d = dy || 32;
          const pad = 16;
          drawWire(x1, yMid, x1 + pad, yMid);
          drawWire(x2 - pad, yMid, x2, yMid);
          drawWire(x1 + pad, yMid - d, x1 + pad, yMid + d, style === 'highlight' ? 'highlight' : '');
          drawWire(x2 - pad, yMid - d, x2 - pad, yMid + d, style === 'highlight' ? 'highlight' : '');
          drawCompH(x1 + pad, x2 - pad, yMid - d, cTop.type, cTop.label, style, 'top');
          drawCompH(x1 + pad, x2 - pad, yMid + d, cBot.type, cBot.label, style, 'bottom');
          drawDot(x1 + pad, yMid); drawDot(x2 - pad, yMid);
          return [
            [[x1, yMid], [x1 + pad, yMid], [x1 + pad, yMid - d], [x2 - pad, yMid - d], [x2 - pad, yMid], [x2, yMid]],
            [[x1, yMid], [x1 + pad, yMid], [x1 + pad, yMid + d], [x2 - pad, yMid + d], [x2 - pad, yMid], [x2, yMid]]
          ];
        }

        function drawFlowOnPath(pts, tOffset, color) {
          let total = 0;
          const segs = [];
          for (let i = 0; i < pts.length - 1; i++) {
            const len = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
            segs.push(len); total += len;
          }
          if (total <= 0) return;
          const dTarget = ((animT + tOffset) % 1 + 1) % 1 * total;
          let acc = 0;
          for (let i = 0; i < segs.length; i++) {
            if (acc + segs[i] >= dTarget) {
              const frac = segs[i] ? (dTarget - acc) / segs[i] : 0;
              const px = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * frac;
              const py = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * frac;
              ctx.save();
              ctx.fillStyle = color;
              ctx.strokeStyle = '#FFFFFF';
              ctx.lineWidth = 1.2;
              ctx.beginPath(); ctx.arc(px, py, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              ctx.restore();
              return;
            }
            acc += segs[i];
          }
        }

        function drawScene() {
          const W = cv.width, H = cv.height;
          ctx.clearRect(0, 0, W, H);
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(0, 0, W, H);

          // Top legend
          ctx.font = 'bold 10.5px system-ui, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillStyle = '#EF4444'; ctx.fillText('● Live Current Path', 14, 20);
          ctx.textAlign = 'right';
          ctx.fillStyle = '#FBBF24'; ctx.fillText('● Amber = Combining Next', W - 185, 20);
          ctx.fillStyle = '#4ADE80'; ctx.fillText('● Green = Newly Reduced', W - 16, 20);

          const xL = 92, yT = 112, yB = 256;
          const flowPaths = [];

          if (activeEx === 1 || activeEx === 2) {
            const isRC = activeEx === 2;
            const vTxt = isRC ? '200 V' : '250 V';
            const xType = isRC ? 'C' : 'L';
            drawAcSource(xL, yT, yB, vTxt);

            if (step === 5 || step === 4) {
              const xMid = 380;
              drawWire(xL, yT, xMid, yT); drawWire(xL, yB, xMid, yB);
              drawCompV(xMid, yT, yB, 'Z', 'Z_T = 50 Ω', 'new', 'right');
              flowPaths.push([[xL, yT], [xMid, yT], [xMid, yB], [xL, yB], [xL, yT]]);
            } else if (step === 3) {
              // Basic Series R_T + X_T
              const xR = 540;
              drawCompH(xL, 316, yT, 'R', isRC ? 'R_T = 30 Ω' : 'R_T = 40 Ω', 'new', 'top');
              drawCompH(316, xR, yT, xType, isRC ? 'X_CT = 40 Ω' : 'X_LT = 30 Ω', 'new', 'top');
              drawWire(xR, yT, xR, yB); drawWire(xL, yB, xR, yB);
              flowPaths.push([[xL, yT], [xR, yT], [xR, yB], [xL, yB], [xL, yT]]);
            } else {
              // Steps 0..2: Feeder (R1, X1) + Middle R block + Right X block
              const x1 = 225, x2 = 355, x3 = 520, xR = 680;
              drawCompH(xL, x1, yT, 'R', isRC ? 'R1 = 10 Ω' : 'R1 = 16 Ω', step === 2 ? 'highlight' : 'normal', 'top');
              drawCompH(x1, x2, yT, xType, isRC ? 'XC1 = 25 Ω' : 'XL1 = 18 Ω', step === 2 ? 'highlight' : 'normal', 'top');

              // Middle R block (x2..x3)
              let midBranches = [];
              if (step <= 1) {
                midBranches = drawParallelBoxH(
                  x2, x3, yT,
                  { type: 'R', label: isRC ? 'R2 = 30 Ω' : 'R2 = 60 Ω' },
                  { type: 'R', label: isRC ? 'R3 = 60 Ω' : 'R3 = 40 Ω' },
                  step === 1 ? 'highlight' : 'normal', 34
                );
              } else {
                drawCompH(x2, x3, yT, 'R', isRC ? 'Ra = 20 Ω' : 'Ra = 24 Ω', 'new', 'top');
              }

              // Right X block (x3..xR)
              let rightBranches = [];
              if (step === 0) {
                rightBranches = drawParallelBoxH(
                  x3, xR, yT,
                  { type: xType, label: isRC ? 'XC2 = 60 Ω' : 'XL2 = 36 Ω' },
                  { type: xType, label: isRC ? 'XC3 = 20 Ω' : 'XL3 = 18 Ω' },
                  'highlight', 34
                );
              } else {
                drawCompH(x3, xR, yT, xType, isRC ? 'XCa = 15 Ω' : 'XLa = 12 Ω', step === 1 ? 'new' : 'highlight', 'top');
              }

              drawWire(xR, yT, xR, yB);
              drawWire(xL, yB, xR, yB);

              // Build live current flow paths through active parallel branches
              if (step === 0) {
                flowPaths.push([[xL, yT], ...midBranches[0], ...rightBranches[0], [xR, yB], [xL, yB], [xL, yT]]);
                flowPaths.push([[xL, yT], ...midBranches[1], ...rightBranches[1], [xR, yB], [xL, yB], [xL, yT]]);
              } else if (step === 1) {
                flowPaths.push([[xL, yT], ...midBranches[0], [xR, yT], [xR, yB], [xL, yB], [xL, yT]]);
                flowPaths.push([[xL, yT], ...midBranches[1], [xR, yT], [xR, yB], [xL, yB], [xL, yT]]);
              } else {
                flowPaths.push([[xL, yT], [xR, yT], [xR, yB], [xL, yB], [xL, yT]]);
              }
            }
          } else {
            // EXAMPLE 3: 9-Component Complex R-L-C Network (250 V, 50 Hz)
            if (step === 6) {
              drawAcSource(xL, yT, yB, '250 V');
              const xMid = 380;
              drawWire(xL, yT, xMid, yT); drawWire(xL, yB, xMid, yB);
              drawCompV(xMid, yT, yB, 'Z', 'Z_T = 50 Ω', 'new', 'right');
              flowPaths.push([[xL, yT], [xMid, yT], [xMid, yB], [xL, yB], [xL, yT]]);
            } else if (step === 5) {
              drawAcSource(xL, yT, yB, '250 V');
              const xR = 540;
              drawCompH(xL, 316, yT, 'R', 'R_T = 40 Ω', 'highlight', 'top');
              drawCompH(316, xR, yT, 'L', 'X_net = 30 Ω (L)', 'new', 'top');
              drawWire(xR, yT, xR, yB); drawWire(xL, yB, xR, yB);
              flowPaths.push([[xL, yT], [xR, yT], [xR, yB], [xL, yB], [xL, yT]]);
            } else if (step === 4) {
              drawAcSource(xL, yT, yB, '250 V');
              const xR = 620;
              drawCompH(xL, 268, yT, 'R', 'R_T = 40 Ω', 'new', 'top');
              drawCompH(268, 444, yT, 'L', 'X_LT = 90 Ω', 'highlight', 'top');
              drawCompH(444, xR, yT, 'C', 'X_CT = 60 Ω', 'highlight', 'top');
              drawWire(xR, yT, xR, yB); drawWire(xL, yB, xR, yB);
              flowPaths.push([[xL, yT], [xR, yT], [xR, yB], [xL, yB], [xL, yT]]);
            } else {
              // Steps 0..3: Top row = 3 series feeders (R1, XL1, XC1) at yTop; Bottom return row = 3 parallel banks (R, L, C) at yBot.
              // Connect AC source cleanly between yTop and yBot with zero overshot stub below yBot!
              const yTop = 86, yBot = 232, xR = 690;
              drawAcSource(xL, yTop, yBot, '250 V');
              drawCompH(xL, 290, yTop, 'R', 'R1 = 16 Ω', step === 3 ? 'highlight' : 'normal', 'top');
              drawCompH(290, 490, yTop, 'L', 'XL1 = 50 Ω', step === 3 ? 'highlight' : 'normal', 'top');
              drawCompH(490, xR, yTop, 'C', 'XC1 = 40 Ω', step === 3 ? 'highlight' : 'normal', 'top');
              drawWire(xR, yTop, xR, yBot);

              // Bottom row left-to-right: R bank (xL..286), L bank (286..488), C bank (488..xR)
              let rB = [], lB = [], cB = [];
              if (step <= 2) {
                rB = drawParallelBoxH(xL + 8, 286, yBot, { type: 'R', label: 'R2 = 60 Ω' }, { type: 'R', label: 'R3 = 40 Ω' }, step === 2 ? 'highlight' : 'normal', 28);
                drawWire(xL, yBot, xL + 8, yBot);
              } else {
                drawCompH(xL, 286, yBot, 'R', 'Ra = 24 Ω', 'new', 'bottom');
              }

              if (step <= 1) {
                lB = drawParallelBoxH(286, 488, yBot, { type: 'L', label: 'XL2 = 120 Ω' }, { type: 'L', label: 'XL3 = 60 Ω' }, step === 1 ? 'highlight' : 'normal', 28);
              } else {
                drawCompH(286, 488, yBot, 'L', 'XLa = 40 Ω', step === 2 ? 'new' : 'highlight', 'bottom');
              }

              if (step === 0) {
                cB = drawParallelBoxH(488, xR - 6, yBot, { type: 'C', label: 'XC2 = 60 Ω' }, { type: 'C', label: 'XC3 = 30 Ω' }, 'highlight', 28);
                drawWire(xR - 6, yBot, xR, yBot);
              } else {
                drawCompH(488, xR, yBot, 'C', 'XCa = 20 Ω', step === 1 ? 'new' : 'highlight', 'bottom');
              }

              // Route clockwise current strictly along real drawn wires (right-to-left along bottom parallel branches)
              if (step === 3) {
                flowPaths.push([[xL, yTop], [xR, yTop], [xR, yBot], [xL, yBot], [xL, yTop]]);
              } else {
                const rev = (pts) => pts.slice().reverse();
                const cTopPts = (step === 0 && cB.length) ? rev(cB[0]) : [[xR, yBot], [488, yBot]];
                const cBotPts = (step === 0 && cB.length) ? rev(cB[1]) : [[xR, yBot], [488, yBot]];
                const lTopPts = (step <= 1 && lB.length) ? rev(lB[0]) : [[488, yBot], [286, yBot]];
                const lBotPts = (step <= 1 && lB.length) ? rev(lB[1]) : [[488, yBot], [286, yBot]];
                const rTopPts = (step <= 2 && rB.length) ? rev(rB[0]) : [[286, yBot], [xL, yBot]];
                const rBotPts = (step <= 2 && rB.length) ? rev(rB[1]) : [[286, yBot], [xL, yBot]];
                flowPaths.push([[xL, yTop], [xR, yTop], [xR, yBot], ...cTopPts, ...lTopPts, ...rTopPts, [xL, yBot], [xL, yTop]]);
                flowPaths.push([[xL, yTop], [xR, yTop], [xR, yBot], ...cBotPts, ...lBotPts, ...rBotPts, [xL, yBot], [xL, yTop]]);
              }
            }
          }

          // Render animated current dots on every active path
          flowPaths.forEach((pts, idx) => {
            const col = idx === 0 ? '#EF4444' : (idx % 2 === 1 ? '#F97316' : '#38BDF8');
            const dots = idx === 0 ? 4 : 2;
            for (let k = 0; k < dots; k++) {
              drawFlowOnPath(pts, k / dots, col);
            }
          });
        }

        function updateUI() {
          const STEPS = getSteps();
          const s = STEPS[step];
          if (btnPrev) btnPrev.disabled = step === 0;
          if (btnNext) {
            btnNext.disabled = step === STEPS.length - 1;
            const doneTxt = activeEx === 1 ? '✓ Completed (Z_T = 50 Ω, 0.80 lag)' : (activeEx === 2 ? '✓ Completed (Z_T = 50 Ω, 0.60 lead)' : '✓ Completed (Z_T = 50 Ω, 0.80 lag)');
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
              return '<button type="button" class="t2-ac-pill" data-s="' + idx + '" style="padding:3px 9px; border-radius:6px; border:1px solid ' + bd + '; background:' + bg + '; color:' + fg + '; font-size:0.75rem; font-weight:800; cursor:pointer;">' + (idx === 0 ? 'Start' : 'Step ' + idx) + '</button>';
            }).join('');
            pillsEl.querySelectorAll('.t2-ac-pill').forEach(b => {
              b.addEventListener('click', () => { step = parseInt(b.dataset.s, 10) || 0; updateUI(); });
            });
          }

          const tagColor = s.tag.includes('PARALLEL') ? '#D97706' : (s.tag === 'FINAL ANSWER' ? '#16A34A' : (s.tag === 'START' ? '#64748B' : '#2563EB'));
          panelEl.innerHTML =
            '<div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:0.45rem;">' +
            '<span style="background:' + tagColor + '; color:#FFF; padding:2px 8px; border-radius:999px; font-size:0.73rem; font-weight:800;">' + s.tag + '</span>' +
            '<strong style="color:#FFE6A8; font-size:0.94rem;">' + s.title + '</strong>' +
            '</div>' +
            '<div style="margin-bottom:0.45rem; color:#E2E8F0;">' + s.explain + '</div>' +
            '<div style="background:rgba(255,255,255,0.08); border-left:4px solid #38BDF8; padding:0.45rem 0.7rem; border-radius:6px; font-family:ui-monospace,Consolas,monospace; font-size:0.86rem; color:#F8FAFC; margin-bottom:0.4rem;">' + s.formula + '</div>' +
            '<div style="font-size:0.82rem; color:#86EFAC; font-weight:700;">' + s.result + '</div>';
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
        if (btnNext) btnNext.addEventListener('click', () => { const STEPS = getSteps(); if (step < STEPS.length - 1) { step++; updateUI(); } });
        if (btnReset) btnReset.addEventListener('click', () => { step = 0; updateUI(); });

        updateUI();
        (function loop() {
          animT = (animT + 0.0045) % 1;
          drawScene();
          requestAnimationFrame(loop);
        })();
      })();
    });
  </script>
</body>
</html>`;

fs.writeFileSync(path.join(__dirname, '..', 'topic2.html'), html, 'utf8');
console.log('Generated topic2.html successfully.');
