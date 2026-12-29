/**
 * DJJ20263 Engineering Mathematics Competency & Engineering Readiness Diagnostic Bank
 * Politeknik Merlimau Melaka (PMM) — Department of Mechanical Engineering (JKM)
 *
 * Fixed Master Specification:
 * - Total Questions: 28 (18 Mathematical Foundation + 10 Engineering Application)
 * - Total Marks: 100 (50 Foundation + 50 Application)
 * - Bloom's Distribution: C1=4, C2=7, C3=13, C4=4
 * - Domains: A (3 Qs), B (4 Qs), C (4 Qs), D (3 Qs), E (2 Qs), F (2 Qs), G (10 Qs)
 * - Error Classification: 19 Standardized Error Tags
 * - Intervention Framework: 4-Tier Targeted Remediation
 */

const { svgSeries, svgParallel, svgSeriesParallel } = require('./build_circuit_svgs');

const DOMAINS = {
  A: { code: 'A', name: 'Number Sense & Numerical Fluency', priority: 'Critical', description: 'Signed integers, order of operations, fractions, reciprocals, decimals, ratios, and rounding.' },
  B: { code: 'B', name: 'Powers, Scientific Notation & SI Prefixes', priority: 'Critical', description: 'Laws of indices, powers of ten, scientific notation, and SI prefix arithmetic.' },
  C: { code: 'C', name: 'Algebraic Competency', priority: 'Critical', description: 'Simplifying expressions, algebraic fractions, substitution, solving linear equations, and rearranging formulae.' },
  D: { code: 'D', name: 'Engineering Unit Conversion', priority: 'Critical', description: 'Direct SI conversions, compound units (km/h, g/cm3), and squared/cubed area conversions (mm2, cm2).' },
  E: { code: 'E', name: 'Formula Interpretation & Application', priority: 'High', description: 'Identifying known/unknown variables, selecting appropriate formulae, substituting, and checking units.' },
  F: { code: 'F', name: 'Graphical & Spatial Interpretation', priority: 'High', description: 'Reading labelled axes/scales, computing straight-line gradients, and interpreting engineering diagrams.' },
  G: { code: 'G', name: 'Engineering Mathematical Applications', priority: 'Core', description: 'Applying mathematics to Ohm\'s Law, series/parallel circuits, power/energy, magnetic circuits, induction motors, kinematics, work/energy, and hydraulics.' }
};

const ERROR_TAGS = [
  { tag: 'NUMBER_SENSE_ERROR', label: 'Number Sense Error', desc: 'Basic numerical misunderstanding (magnitude, place value, or reasonableness).' },
  { tag: 'ARITHMETIC_ERROR', label: 'Arithmetic Error', desc: 'Incorrect basic addition, subtraction, multiplication, or division.' },
  { tag: 'FRACTION_ERROR', label: 'Fraction / Reciprocal Error', desc: 'Incorrect fraction addition, common denominator, or reciprocal inversion (e.g., forgetting 1/RT).' },
  { tag: 'DECIMAL_ERROR', label: 'Decimal Error', desc: 'Incorrect decimal placement, division by decimals, or rounding.' },
  { tag: 'SIGN_ERROR', label: 'Sign Error', desc: 'Positive/negative sign mishandling when expanding brackets or operating on negative numbers.' },
  { tag: 'INDEX_ERROR', label: 'Index / Power Error', desc: 'Incorrect laws of indices (e.g., multiplying exponents instead of adding, or mishandling negative powers).' },
  { tag: 'SCIENTIFIC_NOTATION_ERROR', label: 'Scientific Notation Error', desc: 'Incorrect standard form a x 10^n conversion or exponent shift.' },
  { tag: 'SI_PREFIX_ERROR', label: 'SI Prefix Error', desc: 'Incorrect SI prefix multiplier (k, m, u, M) or mixing un-converted prefixes.' },
  { tag: 'UNIT_CONVERSION_ERROR', label: 'Unit Conversion Error', desc: 'Incorrect factor for length, area (mm2 -> m2), speed (km/h -> m/s), or density.' },
  { tag: 'ALGEBRA_ERROR', label: 'Algebraic Manipulation Error', desc: 'Incorrect bracket expansion, combining unlike terms, or solving equations.' },
  { tag: 'FORMULA_REARRANGEMENT_ERROR', label: 'Formula Rearrangement Error', desc: 'Unable to transpose a formula to make the target variable the subject.' },
  { tag: 'FORMULA_SELECTION_ERROR', label: 'Formula Selection Error', desc: 'Selects an unsuitable or unrelated engineering formula for the problem.' },
  { tag: 'SUBSTITUTION_ERROR', label: 'Substitution Error', desc: 'Substitutes values into the wrong variable positions in a formula.' },
  { tag: 'CALCULATION_SEQUENCE_ERROR', label: 'Calculation Sequence Error', desc: 'Incorrect order of operations (BODMAS/PEMDAS) or multi-step reduction order.' },
  { tag: 'GRAPH_INTERPRETATION_ERROR', label: 'Graph Interpretation Error', desc: 'Misreads graph axes, scale ticks, gradient triangle, or area under a curve.' },
  { tag: 'DIAGRAM_INTERPRETATION_ERROR', label: 'Diagram Interpretation Error', desc: 'Misinterprets circuit series/parallel nodes, core geometry, or hydraulic piston layout.' },
  { tag: 'CONCEPTUAL_ERROR', label: 'Conceptual Error', desc: 'Misunderstanding of the underlying electrical or mechanical engineering principle.' },
  { tag: 'UNIT_OMISSION', label: 'Unit Omission', desc: 'Correct numerical result obtained but final SI unit is omitted.' },
  { tag: 'INCOMPLETE_WORKING', label: 'Incomplete Working', desc: 'Insufficient written steps to identify the cause of the error or award method marks.' }
];

const INTERVENTIONS = [
  {
    id: 'INT-T1-PREFIX',
    tier: 1,
    tierLabel: 'Tier 1: Immediate Foundational Remediation (Week 1–2)',
    title: 'SI Prefixes, Scientific Notation & Area Unit Conversion Drill',
    domains: ['B', 'D'],
    errorTags: ['SI_PREFIX_ERROR', 'SCIENTIFIC_NOTATION_ERROR', 'INDEX_ERROR', 'UNIT_CONVERSION_ERROR'],
    actions: [
      'Provide laminated PMM SI Prefix & Power-of-10 Ladder card (M, k, base, m, u) for every tutorial.',
      'Run a 20-minute calculator drill on the EXP / x10^x key (avoiding typing x 10 ^ separately in denominators).',
      'Practise explicit 2-step area conversion boxes (mm -> 10^-3 m, therefore mm^2 -> 10^-6 m^2) before Topic 2 magnetic circuits.'
    ]
  },
  {
    id: 'INT-T1-NUM',
    tier: 1,
    tierLabel: 'Tier 1: Immediate Foundational Remediation (Week 1–2)',
    title: 'Fractions, Reciprocals, Signed Numbers & Order of Operations Clinic',
    domains: ['A'],
    errorTags: ['NUMBER_SENSE_ERROR', 'ARITHMETIC_ERROR', 'FRACTION_ERROR', 'DECIMAL_ERROR', 'SIGN_ERROR', 'CALCULATION_SEQUENCE_ERROR'],
    actions: [
      'Deliver 15-minute structured micro-drills on BODMAS with negative integers and decimal division.',
      'Teach the parallel-resistance "invert-add-invert" checklist using the calculator x^-1 key to eliminate forgotten reciprocals.',
      'Use ratio bar diagrams to link ratio sharing directly to the Voltage Divider Law.'
    ]
  },
  {
    id: 'INT-T2-ALG',
    tier: 2,
    tierLabel: 'Tier 2: Topic-Specific Engineering Mathematics Support (Week 2–4)',
    title: 'Formula Transposition & Equation Rearrangement Workshop',
    domains: ['C', 'E'],
    errorTags: ['ALGEBRA_ERROR', 'FORMULA_REARRANGEMENT_ERROR', 'SUBSTITUTION_ERROR', 'FORMULA_SELECTION_ERROR'],
    actions: [
      'Use the "Given -> Required -> Unit Check -> Formula -> Rearrange -> Substitute" 6-box scaffold on all DJJ20263 worksheets.',
      'Drill 3-variable triangle rearrangements (V=IR, B=Phi/A, H=FM/l) before progressing to 4-variable and squared equations (P=I^2R, Ek=1/2 mv^2, s=(Ns-Nr)/Ns).',
      'Require students to circle the unknown variable and isolate it symbolically before substituting numbers.'
    ]
  },
  {
    id: 'INT-T2-GRAPH',
    tier: 2,
    tierLabel: 'Tier 2: Topic-Specific Engineering Mathematics Support (Week 3–5)',
    title: 'Engineering Diagrams, Circuit Topology & Graph Reading Studio',
    domains: ['F'],
    errorTags: ['GRAPH_INTERPRETATION_ERROR', 'DIAGRAM_INTERPRETATION_ERROR'],
    actions: [
      'Use colour-coded node tracing on DC schematics to distinguish series paths from parallel junctions before computing RT.',
      'Practise reading axis units and scale intervals on V-I and v-t graphs; explicitly pair gradient with rate/resistance and area with total displacement.'
    ]
  },
  {
    id: 'INT-T3-ENG',
    tier: 3,
    tierLabel: 'Tier 3: Guided Engineering Problem-Solving (Ongoing DJJ20263)',
    title: 'Scaffolded Multi-Step Circuit, Magnetic & Motor Problem Solving',
    domains: ['G'],
    errorTags: ['CONCEPTUAL_ERROR', 'UNIT_OMISSION', 'INCOMPLETE_WORKING'],
    actions: [
      'Pair practical lab measurements (multimeter readings) with worked examples so students verify mathematical reasonableness against hands-on intuition.',
      'Enforce mandatory unit writing at every final answer line and sanity-check estimates (e.g., parallel RT must be smaller than the smallest branch resistor).',
      'Use peer-checked "Redraw & Reduce" templates for Topic 1 networks and Topic 2 magnetic circuits.'
    ]
  },
  {
    id: 'INT-T4-FOLLOWUP',
    tier: 4,
    tierLabel: 'Tier 4: Follow-Up Re-Assessment & Monitoring (Week 5–6)',
    title: 'Targeted 15-Minute Mini-Diagnostic Re-Check (Pre-Topic 2 & Pre-Test 1)',
    domains: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
    errorTags: [],
    actions: [
      'Re-assess only the weak domains identified per student after 2–3 weeks of targeted clinics (do not use as punitive grading).',
      'Track reduction in specific error tags (especially UNIT_CONVERSION_ERROR, FRACTION_ERROR, FORMULA_REARRANGEMENT_ERROR) before DJJ20263 Topic 2 Electromagnetism.'
    ]
  }
];

/* ================= PUBLICATION-GRADE SVG DIAGRAMS ================= */

function svgVIGraph() {
  // Linear V-I graph: I from 0 to 0.8 A (step 0.2), V from 0 to 20 V (step 5), slope R = 25 ohm
  const W = 520, H = 260;
  const x0 = 75, y0 = 210, xMax = 455, yMax = 35;
  const xSpan = xMax - x0; // 380 px for 0.8 A -> 47.5 px per 0.1 A
  const ySpan = y0 - yMax; // 175 px for 20 V -> 8.75 px per 1 V
  const px = i => (x0 + (i / 0.8) * xSpan).toFixed(1);
  const py = v => (y0 - (v / 20) * ySpan).toFixed(1);

  let grid = '';
  [0.2, 0.4, 0.6, 0.8].forEach(i => {
    const x = px(i);
    grid += `<line x1="${x}" y1="${yMax}" x2="${x}" y2="${y0}" stroke="#E2E8F0" stroke-width="1"/>`;
    grid += `<text x="${x}" y="${y0 + 18}" text-anchor="middle" font-size="11" font-weight="700" fill="#334155">${i.toFixed(1)}</text>`;
  });
  [5, 10, 15, 20].forEach(v => {
    const y = py(v);
    grid += `<line x1="${x0}" y1="${y}" x2="${xMax}" y2="${y}" stroke="#E2E8F0" stroke-width="1"/>`;
    grid += `<text x="${x0 - 10}" y="${Number(y) + 4}" text-anchor="end" font-size="11" font-weight="700" fill="#334155">${v}</text>`;
  });

  return `<div class="diagram-frame" style="margin:0.7rem 0; padding:0.75rem;">
    <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Voltage versus Current linear graph for resistor test" style="max-width:100%; height:auto;">
      <rect x="0" y="0" width="${W}" height="${H}" rx="8" fill="#FFFFFF"/>
      <text x="${W / 2}" y="18" text-anchor="middle" font-size="12" font-weight="800" fill="#0B2A4A">Voltage (V) vs Current (I) Graph for a Linear Resistor</text>
      ${grid}
      <line x1="${x0}" y1="${y0}" x2="${xMax + 12}" y2="${y0}" stroke="#0B2A4A" stroke-width="2.2"/>
      <line x1="${x0}" y1="${y0}" x2="${x0}" y2="${yMax - 12}" stroke="#0B2A4A" stroke-width="2.2"/>
      <text x="${x0 - 10}" y="${y0 + 16}" text-anchor="end" font-size="11" font-weight="700" fill="#334155">0</text>
      <text x="${(x0 + xMax) / 2}" y="${H - 10}" text-anchor="middle" font-size="12" font-weight="800" fill="#0B2A4A">Current, I (A)</text>
      <text x="22" y="${(y0 + yMax) / 2}" text-anchor="middle" font-size="12" font-weight="800" fill="#0B2A4A" transform="rotate(-90 22 ${(y0 + yMax) / 2})">Voltage, V (V)</text>
      <line x1="${px(0)}" y1="${py(0)}" x2="${px(0.8)}" y2="${py(20)}" stroke="#1F5FA8" stroke-width="3"/>
      <circle cx="${px(0.2)}" cy="${py(5)}" r="4.5" fill="#C92A2A"/>
      <circle cx="${px(0.4)}" cy="${py(10)}" r="4.5" fill="#C92A2A"/>
      <circle cx="${px(0.6)}" cy="${py(15)}" r="4.5" fill="#C92A2A"/>
      <circle cx="${px(0.8)}" cy="${py(20)}" r="4.5" fill="#C92A2A"/>
    </svg>
    <div class="diagram-caption">Figure 1: Experimental Voltage (V) vs Current (I) plot (used for Questions D17 and D18).</div>
  </div>`;
}

function svgMagneticCore() {
  const W = 520, H = 220;
  return `<div class="diagram-frame" style="margin:0.7rem 0; padding:0.75rem;">
    <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Closed rectangular iron magnetic core with 400-turn coil" style="max-width:100%; height:auto;">
      <rect x="0" y="0" width="${W}" height="${H}" rx="8" fill="#FFFFFF"/>
      <text x="${W / 2}" y="20" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0B2A4A">CLOSED IRON MAGNETIC CORE (D24)</text>
      <rect x="130" y="42" width="260" height="135" rx="6" fill="#DCE9F7" stroke="#0B2A4A" stroke-width="2.5"/>
      <rect x="172" y="76" width="176" height="67" rx="3" fill="#FFFFFF" stroke="#0B2A4A" stroke-width="2"/>
      <rect x="151" y="59" width="218" height="101" rx="4" fill="none" stroke="#1F5FA8" stroke-width="1.6" stroke-dasharray="6,4"/>
      <!-- Coil windings on left limb -->
      <rect x="118" y="72" width="66" height="14" rx="4" fill="#FEF3C7" stroke="#B45309" stroke-width="2"/>
      <rect x="118" y="92" width="66" height="14" rx="4" fill="#FEF3C7" stroke="#B45309" stroke-width="2"/>
      <rect x="118" y="112" width="66" height="14" rx="4" fill="#FEF3C7" stroke="#B45309" stroke-width="2"/>
      <rect x="118" y="132" width="66" height="14" rx="4" fill="#FEF3C7" stroke="#B45309" stroke-width="2"/>
      <!-- Coil leads -->
      <line x1="65" y1="79" x2="118" y2="79" stroke="#C92A2A" stroke-width="2.2"/>
      <line x1="65" y1="139" x2="118" y2="139" stroke="#0B2A4A" stroke-width="2.2"/>
      <text x="58" y="75" text-anchor="end" font-size="11" font-weight="800" fill="#C92A2A">I = 0.5 A</text>
      <text x="58" y="112" text-anchor="end" font-size="11" font-weight="800" fill="#B45309">N = 400</text>
      <text x="58" y="126" text-anchor="end" font-size="10" font-weight="700" fill="#B45309">turns</text>
      <!-- Flux and dimension labels -->
      <text x="260" y="106" text-anchor="middle" font-size="11" font-weight="800" fill="#1F5FA8">Mean path l = 200 mm</text>
      <text x="260" y="124" text-anchor="middle" font-size="11" font-weight="800" fill="#0B2A4A">Flux &Phi; = 0.25 mWb</text>
      <text x="405" y="106" text-anchor="start" font-size="11" font-weight="800" fill="#0B2A4A">Area A =</text>
      <text x="405" y="122" text-anchor="start" font-size="11" font-weight="800" fill="#1F5FA8">500 mm&sup2;</text>
      <text x="${W / 2}" y="200" text-anchor="middle" font-size="10.5" font-weight="600" fill="#475569">Dashed line represents mean magnetic path length l around the core.</text>
    </svg>
  </div>`;
}

function svgVTGraph() {
  // Velocity-time graph: (0,0) -> (10,20) -> (25,20) -> (30,0)
  const W = 540, H = 260;
  const x0 = 75, y0 = 208, xMax = 475, yMax = 38;
  const xSpan = xMax - x0; // 400 px for 30 s
  const ySpan = y0 - yMax; // 170 px for 25 m/s
  const px = t => (x0 + (t / 30) * xSpan).toFixed(1);
  const py = v => (y0 - (v / 25) * ySpan).toFixed(1);

  let grid = '';
  [5, 10, 15, 20, 25, 30].forEach(t => {
    const x = px(t);
    grid += `<line x1="${x}" y1="${yMax}" x2="${x}" y2="${y0}" stroke="#E2E8F0" stroke-width="1"/>`;
    grid += `<text x="${x}" y="${y0 + 18}" text-anchor="middle" font-size="11" font-weight="700" fill="#334155">${t}</text>`;
  });
  [5, 10, 15, 20, 25].forEach(v => {
    const y = py(v);
    grid += `<line x1="${x0}" y1="${y}" x2="${xMax}" y2="${y}" stroke="#E2E8F0" stroke-width="1"/>`;
    grid += `<text x="${x0 - 10}" y="${Number(y) + 4}" text-anchor="end" font-size="11" font-weight="700" fill="#334155">${v}</text>`;
  });

  return `<div class="diagram-frame" style="margin:0.7rem 0; padding:0.75rem;">
    <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Piecewise linear velocity versus time graph for factory conveyor trolley" style="max-width:100%; height:auto;">
      <rect x="0" y="0" width="${W}" height="${H}" rx="8" fill="#FFFFFF"/>
      <text x="${W / 2}" y="18" text-anchor="middle" font-size="12" font-weight="800" fill="#0B2A4A">Velocity (m/s) vs Time (s) Graph — Automated Trolley (D26)</text>
      ${grid}
      <polygon points="${px(0)},${py(0)} ${px(10)},${py(20)} ${px(25)},${py(20)} ${px(30)},${py(0)}" fill="rgba(31,95,168,0.12)"/>
      <line x1="${x0}" y1="${y0}" x2="${xMax + 14}" y2="${y0}" stroke="#0B2A4A" stroke-width="2.2"/>
      <line x1="${x0}" y1="${y0}" x2="${x0}" y2="${yMax - 12}" stroke="#0B2A4A" stroke-width="2.2"/>
      <text x="${x0 - 10}" y="${y0 + 16}" text-anchor="end" font-size="11" font-weight="700" fill="#334155">0</text>
      <text x="${(x0 + xMax) / 2}" y="${H - 10}" text-anchor="middle" font-size="12" font-weight="800" fill="#0B2A4A">Time, t (s)</text>
      <text x="22" y="${(y0 + yMax) / 2}" text-anchor="middle" font-size="12" font-weight="800" fill="#0B2A4A" transform="rotate(-90 22 ${(y0 + yMax) / 2})">Velocity, v (m/s)</text>
      <polyline points="${px(0)},${py(0)} ${px(10)},${py(20)} ${px(25)},${py(20)} ${px(30)},${py(0)}" fill="none" stroke="#1F5FA8" stroke-width="3"/>
      <circle cx="${px(10)}" cy="${py(20)}" r="4.5" fill="#C92A2A"/>
      <circle cx="${px(25)}" cy="${py(20)}" r="4.5" fill="#C92A2A"/>
      <circle cx="${px(30)}" cy="${py(0)}" r="4.5" fill="#C92A2A"/>
      <text x="${px(5)}" y="${py(13)}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0B2A4A">Stage 1</text>
      <text x="${px(17.5)}" y="${py(21.5)}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0B2A4A">Stage 2 (Constant)</text>
      <text x="${px(28.5)}" y="${py(13)}" text-anchor="start" font-size="10.5" font-weight="800" fill="#C92A2A">Stage 3</text>
    </svg>
  </div>`;
}

function svgHydraulicPress() {
  const W = 520, H = 225;
  return `<div class="diagram-frame" style="margin:0.7rem 0; padding:0.75rem;">
    <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Hydraulic lift system with small input piston A1 and large output piston A2" style="max-width:100%; height:auto;">
      <rect x="0" y="0" width="${W}" height="${H}" rx="8" fill="#FFFFFF"/>
      <text x="${W / 2}" y="20" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0B2A4A">HYDRAULIC LIFT SYSTEM (D28)</text>
      <!-- Hydraulic fluid body -->
      <path d="M120,95 L120,185 L390,185 L390,95 L300,95 L300,152 L166,152 L166,95 Z" fill="#DCE9F7" stroke="#0B2A4A" stroke-width="2.4"/>
      <!-- Small piston -->
      <rect x="122" y="82" width="42" height="14" fill="#94A3B8" stroke="#0B2A4A" stroke-width="2"/>
      <line x1="143" y1="45" x2="143" y2="78" stroke="#C92A2A" stroke-width="3"/>
      <polygon points="143,82 137,71 149,71" fill="#C92A2A"/>
      <text x="143" y="38" text-anchor="middle" font-size="11.5" font-weight="800" fill="#C92A2A">F&#8321; = ?</text>
      <text x="143" y="122" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0B2A4A">A&#8321; = 0.02 m&sup2;</text>
      <!-- Large piston & load -->
      <rect x="302" y="82" width="86" height="14" fill="#94A3B8" stroke="#0B2A4A" stroke-width="2"/>
      <rect x="315" y="42" width="60" height="40" rx="4" fill="#FEF3C7" stroke="#B45309" stroke-width="2"/>
      <text x="345" y="60" text-anchor="middle" font-size="10.5" font-weight="800" fill="#78350F">Load</text>
      <text x="345" y="74" text-anchor="middle" font-size="10.5" font-weight="800" fill="#78350F">F&#8322; = 5000 N</text>
      <text x="345" y="122" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0B2A4A">A&#8322; = 0.50 m&sup2;</text>
      <text x="255" y="172" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1F5FA8">Incompressible Hydraulic Oil (P&#8321; = P&#8322;)</text>
    </svg>
  </div>`;
}

/* ================= 28-QUESTION DIAGNOSTIC BANK ================= */

const DIAGNOSTIC_QUESTIONS = [
  /* ---------- SECTION A: MATHEMATICAL FOUNDATION (18 QUESTIONS, 50 MARKS) ---------- */
  {
    id: 'D01', num: 1, section: 'A', domain: 'A', bloom: 'C1', marks: 2,
    skill: 'Order of operations with integers and negative numbers',
    subject: 'PBM1014 Basic Mathematics 1 / All Engineering Subjects',
    sourceRef: 'PBM1014 Q1–Q2 baseline arithmetic',
    promptHtml: '<p>Evaluate the following expression without skipping intermediate steps:</p><p class="diag-math">18 &minus; 4 &times; (5 &minus; 8) + 6 &divide; 2</p>',
    parts: [{ key: 'ans', label: 'Final value', unit: '', expectedNum: 33, tolPct: 0.5 }],
    formulaUsed: 'BODMAS / PEMDAS (Brackets &rarr; Division &amp; Multiplication &rarr; Addition &amp; Subtraction)',
    unitConversion: 'Not applicable (pure numerical expression).',
    workedSolutionHtml: "<div class=\"calc-step\"><div class=\"calc-step-head\">Step 1 — Evaluate Inside Bracket First (BODMAS)</div><div class=\"calc-step-note\">Always solve brackets before multiplication or addition.</div><div class=\"calc-lines\"><div class=\"calc-line calc-ans\">5 &minus; 8 = &minus;3</div></div></div><div class=\"calc-step\"><div class=\"calc-step-head\">Step 2 — Multiply &amp; Divide Left to Right</div><div class=\"calc-step-note\">Two negative signs multiply to a positive (+).</div><div class=\"calc-lines\"><div class=\"calc-line\">&minus;4 &times; (&minus;3) = +12</div><div class=\"calc-line calc-ans\">6 &divide; 2 = 3</div></div></div><div class=\"calc-step\"><div class=\"calc-step-head\">Step 3 — Add Final Terms</div><div class=\"calc-step-note\">Sum all remaining values from left to right.</div><div class=\"calc-lines\"><div class=\"calc-line calc-ans\">Result = 18 + 12 + 3 = 33</div></div></div>",
    correctAnswerSummary: '33',
    rubric: { methodMarks: 1, finalMarks: 1, breakdown: ['1M: Correct bracket evaluation (-3) and sign handling (+12)', '1A: Correct final value 33'] },
    alternativeMethods: 'Computing 18 - (-12) + 3 = 30 + 3 = 33.',
    commonMistakes: 'Computing 18 - 4 = 14 first (ignoring order of operations), or writing -4 x (-3) = -12 (sign error).',
    likelyErrorTags: ['CALCULATION_SEQUENCE_ERROR', 'SIGN_ERROR', 'ARITHMETIC_ERROR']
  },
  {
    id: 'D02', num: 2, section: 'A', domain: 'A', bloom: 'C2', marks: 3,
    skill: 'Fraction addition and reciprocal calculation (parallel resistance prerequisite)',
    subject: 'DJJ20263 Electrical & Electronic Technology (Parallel Circuits)',
    sourceRef: 'DJJ20263 Sesi I & II Q1(c) parallel resistor formula',
    promptHtml: '<p>Consider the fraction sum <span class="frac"><span class="num">1</span><span class="den">6</span></span> + <span class="frac"><span class="num">1</span><span class="den">12</span></span>.</p><p>(a) Express the sum as a single simplified fraction (or exact decimal).<br>(b) Find the <strong>reciprocal</strong> of your answer in (a).</p>',
    parts: [
      { key: 'a', label: '(a) Sum as decimal (or 1/4 = 0.25)', unit: '', expectedNum: 0.25, tolPct: 1 },
      { key: 'b', label: '(b) Reciprocal value', unit: '', expectedNum: 4, tolPct: 1 }
    ],
    formulaUsed: 'Common denominator addition; reciprocal of a/b is b/a',
    unitConversion: 'Not applicable.',
    workedSolutionHtml: "<div class=\"calc-step\"><div class=\"calc-step-head\">Step 1 (a) — Add Fractions Using Common Denominator (12)</div><div class=\"calc-step-note\">Convert 1/6 to 2/12 so both fractions share denominator 12.</div><div class=\"calc-lines\"><div class=\"calc-line\">Sum = 1/6 + 1/12</div><div class=\"calc-line\">Sum = 2/12 + 1/12 = 3/12</div><div class=\"calc-line calc-ans\">Sum = 1/4 (= 0.25)</div></div></div><div class=\"calc-step\"><div class=\"calc-step-head\">Step 2 (b) — Take the Reciprocal (1 / Sum)</div><div class=\"calc-step-note\">Invert the sum just like parallel resistance R<sub>T</sub>.</div><div class=\"calc-lines\"><div class=\"calc-line calc-ans\">Reciprocal = 1 / 0.25 = 4</div></div></div>",
    correctAnswerSummary: '(a) 1/4 (or 0.25); (b) 4',
    rubric: { methodMarks: 1, finalMarks: 2, breakdown: ['1M: Correct common denominator (2/12 + 1/12)', '1A: Correct sum 1/4 or 0.25', '1A: Correct reciprocal 4 (follow-through allowed from (a))'] },
    alternativeMethods: 'Using decimal equivalents 0.1667 + 0.0833 = 0.25, then 1 / 0.25 = 4.',
    commonMistakes: 'Adding denominators directly (1/6 + 1/12 = 2/18) or stopping at 0.25 without inverting for the reciprocal.',
    likelyErrorTags: ['FRACTION_ERROR', 'ARITHMETIC_ERROR']
  },
  {
    id: 'D03', num: 3, section: 'A', domain: 'A', bloom: 'C2', marks: 3,
    skill: 'Decimal division and proportional ratio sharing',
    subject: 'DJJ20263 (Voltage Divider Law) / DBS10042',
    sourceRef: 'DJJ20263 Q1(c) Voltage Divider & decimal calculations',
    promptHtml: '<p>(a) Calculate <var>12.6 &divide; 0.04</var>.<br>(b) A total supply of <strong>24 V</strong> is shared between two resistors in the ratio <strong>3 : 5</strong>. Calculate the voltage across the larger part.</p>',
    parts: [
      { key: 'a', label: '(a) 12.6 ÷ 0.04', unit: '', expectedNum: 315, tolPct: 0.5 },
      { key: 'b', label: '(b) Larger share', unit: 'V', expectedNum: 15, tolPct: 1 }
    ],
    formulaUsed: 'Ratio share = (Part / Total Parts) &times; Total Quantity',
    unitConversion: 'Not applicable.',
    workedSolutionHtml: "<div class=\"calc-step\"><div class=\"calc-step-head\">Step 1 (a) — Decimal Division</div><div class=\"calc-step-note\">Multiply numerator and denominator by 100 to clear the decimal.</div><div class=\"calc-lines\"><div class=\"calc-line calc-ans\">12.6 &divide; 0.04 = 1260 &divide; 4 = 315</div></div></div><div class=\"calc-step\"><div class=\"calc-step-head\">Step 2 (b) — Ratio Share of 24 V (3 : 5)</div><div class=\"calc-step-note\">Total parts = 3 + 5 = 8; the larger share is 5 parts out of 8.</div><div class=\"calc-lines\"><div class=\"calc-line\">V<sub>large</sub> = (5 / 8) &times; 24 V</div><div class=\"calc-line calc-ans\">V<sub>large</sub> = 15 V</div></div></div>",
    correctAnswerSummary: '(a) 315; (b) 15 V',
    rubric: { methodMarks: 1, finalMarks: 2, breakdown: ['1A: Correct decimal division 315', '1M: Correct total ratio parts (8) and fraction (5/8) x 24', '1A: Correct larger share 15 V'] },
    alternativeMethods: '1 part = 24 / 8 = 3 V; larger share = 5 x 3 V = 15 V.',
    commonMistakes: 'Misplacing decimal point (31.5 or 3.15); dividing 24 by 5 instead of 8.',
    likelyErrorTags: ['DECIMAL_ERROR', 'NUMBER_SENSE_ERROR', 'UNIT_OMISSION']
  },
  {
    id: 'D04', num: 4, section: 'A', domain: 'B', bloom: 'C1', marks: 2,
    skill: 'Identifying SI prefixes and their exact powers of ten',
    subject: 'DJJ20263 / DBS10042',
    sourceRef: 'DJJ20263 Q1–Q2 & DBS10042 Q1 SI prefixes',
    promptHtml: '<p>State the power of ten (exponent <var>n</var> in 10<sup><var>n</var></sup>) for each of the following SI prefixes:</p><p>(a) kilo (k) &nbsp;&nbsp; (b) milli (m) &nbsp;&nbsp; (c) micro (&mu;) &nbsp;&nbsp; (d) mega (M)</p>',
    parts: [
      { key: 'k', label: '(a) kilo (k): exponent n in 10^n', unit: '', expectedNum: 3, tolPct: 0.1 },
      { key: 'm', label: '(b) milli (m): exponent n in 10^n', unit: '', expectedNum: -3, tolPct: 0.1 },
      { key: 'u', label: '(c) micro (µ): exponent n in 10^n', unit: '', expectedNum: -6, tolPct: 0.1 },
      { key: 'M', label: '(d) mega (M): exponent n in 10^n', unit: '', expectedNum: 6, tolPct: 0.1 }
    ],
    formulaUsed: 'Standard SI prefix table: k = 10^3, m = 10^-3, u = 10^-6, M = 10^6',
    unitConversion: 'Prefix multiplier recall.',
    workedSolutionHtml: "<div class=\"calc-step\"><div class=\"calc-step-head\">Standard Engineering SI Prefixes (Powers of 10)</div><div class=\"calc-step-note\">Match each prefix symbol to its base-10 exponent n.</div><div class=\"calc-lines\"><div class=\"calc-line\">(a) kilo (k) = 10<sup>3</sup> &nbsp;(n = 3)</div><div class=\"calc-line\">(b) milli (m) = 10<sup>&minus;3</sup> &nbsp;(n = &minus;3)</div><div class=\"calc-line\">(c) micro (&mu;) = 10<sup>&minus;6</sup> &nbsp;(n = &minus;6)</div><div class=\"calc-line calc-ans\">(d) mega (M) = 10<sup>6</sup> &nbsp;(n = 6)</div></div></div>",
    correctAnswerSummary: 'k = 10^3, m = 10^-3, u = 10^-6, M = 10^6',
    rubric: { methodMarks: 0, finalMarks: 2, breakdown: ['0.5A each for k (10^3), m (10^-3), u (10^-6), M (10^6) — total 2 marks'] },
    alternativeMethods: 'Writing 1000, 0.001, 0.000001, 1000000 is equivalent if power of 10 is also clear.',
    commonMistakes: 'Confusing milli (m = 10^-3) with Mega (M = 10^6), or writing micro as 10^-3.',
    likelyErrorTags: ['SI_PREFIX_ERROR', 'SIGN_ERROR']
  },
  {
    id: 'D05', num: 5, section: 'A', domain: 'B', bloom: 'C2', marks: 3,
    skill: 'Converting between ordinary numbers and scientific notation (standard form)',
    subject: 'PBM1014 Basic Mathematics 1 / DJJ20263',
    sourceRef: 'PBM1014 Dis 2014–2017 Q1 Standard Form',
    promptHtml: '<p>(a) Write <strong>0.00045</strong> in scientific notation (<var>a &times; 10<sup>n</sup></var>, where 1 &le; <var>a</var> &lt; 10).<br>(b) Write <strong>3.2 &times; 10<sup>4</sup></strong> as an ordinary number.</p>',
    parts: [
      { key: 'a_mantissa', label: '(a) Coefficient a (for a × 10^n)', unit: '', expectedNum: 4.5, tolPct: 0.5 },
      { key: 'a_exp', label: '(a) Exponent n', unit: '', expectedNum: -4, tolPct: 0.1 },
      { key: 'b', label: '(b) Ordinary number', unit: '', expectedNum: 32000, tolPct: 0.5 }
    ],
    formulaUsed: 'Standard form: a &times; 10^n with 1 &le; a &lt; 10',
    unitConversion: 'Not applicable.',
    workedSolutionHtml: "<div class=\"calc-step\"><div class=\"calc-step-head\">Scientific Notation &harr; Standard Decimal Form</div><div class=\"calc-step-note\">Count decimal-point shifts carefully.</div><div class=\"calc-lines\"><div class=\"calc-line\">(a) 0.00045 = 4.5 &times; 10<sup>&minus;4</sup> &nbsp;(shifted 4 places right &rarr; negative exponent)</div><div class=\"calc-line calc-ans\">(b) 3.2 &times; 10<sup>4</sup> = 32 000 &nbsp;(shifted 4 places right &rarr; positive exponent)</div></div></div>",
    correctAnswerSummary: '(a) 4.5 x 10^-4; (b) 32 000',
    rubric: { methodMarks: 1, finalMarks: 2, breakdown: ['1M: Correct mantissa 4.5 in (a)', '1A: Correct negative exponent -4 in (a)', '1A: Correct ordinary number 32000 in (b)'] },
    alternativeMethods: 'Direct place-value counting.',
    commonMistakes: 'Writing 45 x 10^-5 (not standard form), positive exponent 4.5 x 10^4, or 320000 (adding 4 zeros instead of shifting 4 places).',
    likelyErrorTags: ['SCIENTIFIC_NOTATION_ERROR', 'SIGN_ERROR', 'DECIMAL_ERROR']
  },
  {
    id: 'D06', num: 6, section: 'A', domain: 'B', bloom: 'C2', marks: 3,
    skill: 'Applying laws of indices to powers of ten in multiplication and division',
    subject: 'DBM20023 / DBM20173 / DJJ20263 Topic 2',
    sourceRef: 'DBM20023 Q1 & DJJ20263 Q2(c) magnetic calculations',
    promptHtml: '<p>Evaluate the following expression and give your answer as a single number:</p><p class="diag-math"><span class="frac"><span class="num">(4 &times; 10<sup>3</sup>) &times; (2.5 &times; 10<sup>&minus;6</sup>)</span><span class="den">2 &times; 10<sup>&minus;4</sup></span></span></p>',
    parts: [{ key: 'ans', label: 'Final value', unit: '', expectedNum: 50, tolPct: 1 }],
    formulaUsed: '10^a &times; 10^b = 10^(a+b); 10^a &divide; 10^b = 10^(a&minus;b)',
    unitConversion: 'Not applicable.',
    workedSolutionHtml: "<div class=\"calc-step\"><div class=\"calc-step-head\">Step 1 — Multiply Numerator Using Index Law (10<sup>a</sup> &times; 10<sup>b</sup> = 10<sup>a+b</sup>)</div><div class=\"calc-step-note\">Multiply coefficients and add powers of 10.</div><div class=\"calc-lines\"><div class=\"calc-line\">Numerator = (4 &times; 2.5) &times; 10<sup>3 + (&minus;6)</sup></div><div class=\"calc-line calc-ans\">Numerator = 10 &times; 10<sup>&minus;3</sup></div></div></div><div class=\"calc-step\"><div class=\"calc-step-head\">Step 2 — Divide by Denominator (10<sup>a</sup> / 10<sup>b</sup> = 10<sup>a&minus;b</sup>)</div><div class=\"calc-step-note\">Divide coefficients and subtract denominator exponent (&minus;4).</div><div class=\"calc-lines\"><div class=\"calc-line\">Result = (10 / 2) &times; 10<sup>&minus;3 &minus; (&minus;4)</sup></div><div class=\"calc-line calc-ans\">Result = 5 &times; 10<sup>1</sup> = 50</div></div></div>",
    correctAnswerSummary: '50 (or 5.0 x 10^1)',
    rubric: { methodMarks: 2, finalMarks: 1, breakdown: ['1M: Correct numerator 10 x 10^-3 (or 0.01)', '1M: Correct exponent subtraction (-3 - (-4) = +1)', '1A: Correct final value 50'] },
    alternativeMethods: 'Direct decimal evaluation: (4000 x 0.0000025) / 0.0002 = 0.01 / 0.0002 = 50.',
    commonMistakes: 'Computing -3 - 4 = -7 instead of -3 - (-4) = +1; calculator entry error dividing by 2 then multiplying by 10^-4.',
    likelyErrorTags: ['INDEX_ERROR', 'SIGN_ERROR', 'CALCULATION_SEQUENCE_ERROR']
  },
  {
    id: 'D07', num: 7, section: 'A', domain: 'B', bloom: 'C3', marks: 3,
    skill: 'Combining electrical quantities with mixed SI prefixes',
    subject: 'DJJ20263 Electrical & Electronic Technology',
    sourceRef: 'DJJ20263 Q1–Q2 mixed prefix values',
    promptHtml: '<p>Convert to matching units and calculate:</p><p>(a) <strong>0.25 k&Omega; + 750 &Omega;</strong> (give answer in <strong>k&Omega;</strong>)<br>(b) <strong>150 mA + 0.35 A</strong> (give answer in <strong>mA</strong>)</p>',
    parts: [
      { key: 'a', label: '(a) Total resistance', unit: 'kΩ', expectedNum: 1.0, tolPct: 1 },
      { key: 'b', label: '(b) Total current', unit: 'mA', expectedNum: 500, tolPct: 1 }
    ],
    formulaUsed: '1 k&Omega; = 1000 &Omega;; 1 A = 1000 mA',
    unitConversion: '750 &Omega; = 0.75 k&Omega;; 0.35 A = 350 mA',
    workedSolutionHtml: "<div class=\"calc-step\"><div class=\"calc-step-head\">Convert to Matching SI Units Before Adding</div><div class=\"calc-step-note\">Never add numbers with different prefixes directly!</div><div class=\"calc-lines\"><div class=\"calc-line\">(a) 750 &Omega; = 0.75 k&Omega; &nbsp;&rArr;&nbsp; R<sub>T</sub> = 0.25 k&Omega; + 0.75 k&Omega; = 1.0 k&Omega;</div><div class=\"calc-line calc-ans\">(b) 0.35 A = 350 mA &nbsp;&rArr;&nbsp; I<sub>T</sub> = 150 mA + 350 mA = 500 mA</div></div></div>",
    correctAnswerSummary: '(a) 1.0 kOhm; (b) 500 mA',
    rubric: { methodMarks: 1, finalMarks: 2, breakdown: ['1M: Correct prefix conversion to matching units', '1A: 1.0 kOhm', '1A: 500 mA'] },
    alternativeMethods: '(a) 250 Ohm + 750 Ohm = 1000 Ohm = 1 kOhm; (b) 0.15 A + 0.35 A = 0.50 A = 500 mA.',
    commonMistakes: 'Adding raw numbers without converting (0.25 + 750 = 750.25 kOhm; 150 + 0.35 = 150.35 mA).',
    likelyErrorTags: ['SI_PREFIX_ERROR', 'UNIT_CONVERSION_ERROR', 'UNIT_OMISSION']
  },
  {
    id: 'D08', num: 8, section: 'A', domain: 'C', bloom: 'C2', marks: 3,
    skill: 'Expanding brackets and simplifying linear algebraic expressions',
    subject: 'DBM10013 Engineering Mathematics 1 / PBM1014',
    sourceRef: 'DBM10013 Q1(a) p.2; PBM1014 Q2(a)',
    promptHtml: '<p>Expand and simplify the algebraic expression:</p><p class="diag-math">3(2<var>x</var> &minus; 4) &minus; 2(<var>x</var> &minus; 5)</p><p>Give your simplified answer in the form <var>ax + b</var> (enter <var>a</var> and <var>b</var>).</p>',
    parts: [
      { key: 'a', label: 'Coefficient of x (a)', unit: '', expectedNum: 4, tolPct: 0.1 },
      { key: 'b', label: 'Constant term (b)', unit: '', expectedNum: -2, tolPct: 0.1 }
    ],
    formulaUsed: 'Distributive law: k(u &minus; v) = ku &minus; kv',
    unitConversion: 'Not applicable.',
    workedSolutionHtml: "<div class=\"calc-step\"><div class=\"calc-step-head\">Step 1 — Expand Both Brackets</div><div class=\"calc-step-note\">Watch the negative sign when expanding &minus;2(x &minus; 5).</div><div class=\"calc-lines\"><div class=\"calc-line calc-ans\">3(2x &minus; 4) &minus; 2(x &minus; 5) = 6x &minus; 12 &minus; 2x + 10</div></div></div><div class=\"calc-step\"><div class=\"calc-step-head\">Step 2 — Collect Like Terms</div><div class=\"calc-step-note\">Group x terms and constant terms separately.</div><div class=\"calc-lines\"><div class=\"calc-line calc-ans\">Result = (6 &minus; 2)x + (&minus;12 + 10) = 4x &minus; 2</div></div></div>",
    correctAnswerSummary: '4x - 2 (a = 4, b = -2)',
    rubric: { methodMarks: 2, finalMarks: 1, breakdown: ['1M: Correct first expansion 6x - 12', '1M: Correct second expansion -2x + 10 (sign handled)', '1A: Final simplified expression 4x - 2'] },
    alternativeMethods: 'Factoring after simplification: 2(2x - 1) is equivalent to 4x - 2.',
    commonMistakes: 'Sign error expanding -2(x - 5) as -2x - 10, giving 4x - 22.',
    likelyErrorTags: ['SIGN_ERROR', 'ALGEBRA_ERROR']
  },
  {
    id: 'D09', num: 9, section: 'A', domain: 'C', bloom: 'C3', marks: 3,
    skill: 'Substituting numerical values into an algebraic fraction (product-over-sum formula)',
    subject: 'DBM10013 / DJJ20263 (Two-Resistor Parallel Formula)',
    sourceRef: 'DBM10013 Q1(b); DJJ20263 Q1(c)',
    promptHtml: '<p>Given the algebraic formula <var>R</var> = <span class="frac"><span class="num"><var>a</var> &times; <var>b</var></span><span class="den"><var>a</var> + <var>b</var></span></span>, calculate the value of <var>R</var> when <var>a</var> = 6 and <var>b</var> = 12.</p>',
    parts: [{ key: 'R', label: 'Value of R', unit: '', expectedNum: 4, tolPct: 1 }],
    formulaUsed: 'R = (a &times; b) / (a + b)',
    unitConversion: 'Not applicable.',
    workedSolutionHtml: "<div class=\"calc-step\"><div class=\"calc-step-head\">Substitute a = 6 and b = 12 into R = (a &times; b) / (a + b)</div><div class=\"calc-step-note\">Evaluate numerator and denominator separately before dividing.</div><div class=\"calc-lines\"><div class=\"calc-line\">R = (a &times; b) / (a + b)</div><div class=\"calc-line\">R = (6 &times; 12) / (6 + 12)</div><div class=\"calc-line calc-ans\">R = 72 / 18 = 4</div></div></div>",
    correctAnswerSummary: '4',
    rubric: { methodMarks: 2, finalMarks: 1, breakdown: ['1M: Correct substitution (6 x 12) / (6 + 12)', '1M: Correct intermediate numerator 72 and denominator 18', '1A: Final answer 4'] },
    alternativeMethods: 'Cancelling common factor 6: (6 x 12) / 18 = 12 / 3 = 4.',
    commonMistakes: 'Cancelling the 6 in numerator with the 6 in denominator (6+12), or typing 6 x 12 / 6 + 12 = 24 on a calculator without brackets.',
    likelyErrorTags: ['ALGEBRA_ERROR', 'CALCULATION_SEQUENCE_ERROR', 'SUBSTITUTION_ERROR']
  },
  {
    id: 'D10', num: 10, section: 'A', domain: 'C', bloom: 'C3', marks: 3,
    skill: 'Rearranging engineering formulae to make a target variable the subject',
    subject: 'PBM1014 / DJJ20263 (Power & Magnetic Field Strength)',
    sourceRef: 'PBM1014 Q2(c); DJJ20263 Q1–Q2',
    promptHtml: '<p>(a) Make <var>l</var> the subject of the magnetic field formula <var>H</var> = <span class="frac"><span class="num"><var>N I</var></span><span class="den"><var>l</var></span></span>, then evaluate <var>l</var> when <var>N</var> = 200, <var>I</var> = 2, and <var>H</var> = 800.<br>(b) Make positive <var>I</var> the subject of <var>P</var> = <var>I</var><sup>2</sup><var>R</var>, then evaluate <var>I</var> when <var>P</var> = 100 and <var>R</var> = 4.</p>',
    parts: [
      { key: 'l', label: '(a) Value of l', unit: '', expectedNum: 0.5, tolPct: 1 },
      { key: 'I', label: '(b) Value of I', unit: '', expectedNum: 5, tolPct: 1 }
    ],
    formulaUsed: 'l = (N I) / H; I = &radic;(P / R)',
    unitConversion: 'Not applicable (pure formula rearrangement & evaluation).',
    workedSolutionHtml: "<div class=\"calc-step\"><div class=\"calc-step-head\">Step 1 (a) — Make l the Subject of H = (N &times; I) / l</div><div class=\"calc-step-note\">Swap H and l diagonally, then substitute.</div><div class=\"calc-lines\"><div class=\"calc-line\">H = (N &times; I) / l &nbsp;&rArr;&nbsp; l = (N &times; I) / H</div><div class=\"calc-line calc-ans\">l = (200 &times; 2) / 800 = 400 / 800 = 0.5</div></div></div><div class=\"calc-step\"><div class=\"calc-step-head\">Step 2 (b) — Make I the Subject of P = I<sup>2</sup> &times; R</div><div class=\"calc-step-note\">Divide by R first, then take the square root.</div><div class=\"calc-lines\"><div class=\"calc-line\">P = I<sup>2</sup> &times; R &nbsp;&rArr;&nbsp; I = &radic;(P / R)</div><div class=\"calc-line calc-ans\">I = &radic;(100 / 4) = &radic;25 = 5</div></div></div>",
    correctAnswerSummary: '(a) l = NI/H = 0.5; (b) I = sqrt(P/R) = 5',
    rubric: { methodMarks: 1, finalMarks: 2, breakdown: ['1M: Correct symbolic rearrangement for l = NI/H and I = sqrt(P/R)', '1A: Correct value l = 0.5', '1A: Correct value I = 5'] },
    alternativeMethods: 'Substituting first: 800 = 400 / l -> l = 0.5; 100 = 4 I^2 -> I^2 = 25 -> I = 5.',
    commonMistakes: 'Writing l = H / (NI) = 2; forgetting the square root in (b) and answering I = 25.',
    likelyErrorTags: ['FORMULA_REARRANGEMENT_ERROR', 'ALGEBRA_ERROR', 'CALCULATION_SEQUENCE_ERROR']
  },
  {
    id: 'D11', num: 11, section: 'A', domain: 'C', bloom: 'C3', marks: 3,
    skill: 'Solving a linear equation and rearranging the induction motor slip equation',
    subject: 'PBM1014 / DJJ20263 Topic 3 (Induction Motor Slip)',
    sourceRef: 'DJJ20263 Q3(c) slip equation; PBM1014 Q2(c)',
    promptHtml: '<p>(a) Solve for <var>R</var>: &nbsp; 4<var>R</var> + 12 = 36.<br>(b) Given the slip equation <var>s</var> = <span class="frac"><span class="num"><var>N<sub>s</sub></var> &minus; <var>N<sub>r</sub></var></span><span class="den"><var>N<sub>s</sub></var></span></span>, find <var>N<sub>r</sub></var> when <var>N<sub>s</sub></var> = 1500 and <var>s</var> = 0.05.</p>',
    parts: [
      { key: 'R', label: '(a) Value of R', unit: '', expectedNum: 6, tolPct: 0.5 },
      { key: 'Nr', label: '(b) Value of Nr', unit: '', expectedNum: 1425, tolPct: 0.5 }
    ],
    formulaUsed: 'N_r = N_s(1 &minus; s)',
    unitConversion: 'Not applicable.',
    workedSolutionHtml: "<div class=\"calc-step\"><div class=\"calc-step-head\">Step 1 (a) — Solve Linear Equation 4R + 12 = 36</div><div class=\"calc-step-note\">Subtract 12 from both sides, then divide by 4.</div><div class=\"calc-lines\"><div class=\"calc-line\">4R = 36 &minus; 12 = 24</div><div class=\"calc-line calc-ans\">R = 24 / 4 = 6</div></div></div><div class=\"calc-step\"><div class=\"calc-step-head\">Step 2 (b) — Rearrange Slip Equation for Rotor Speed N<sub>r</sub></div><div class=\"calc-step-note\">Make N<sub>r</sub> the subject before substituting N<sub>s</sub> = 1500 and s = 0.05.</div><div class=\"calc-lines\"><div class=\"calc-line\">s = (N<sub>s</sub> &minus; N<sub>r</sub>) / N<sub>s</sub> &nbsp;&rArr;&nbsp; N<sub>r</sub> = N<sub>s</sub> &times; (1 &minus; s)</div><div class=\"calc-line calc-ans\">N<sub>r</sub> = 1500 &times; (1 &minus; 0.05) = 1500 &times; 0.95 = 1425</div></div></div>",
    correctAnswerSummary: '(a) R = 6; (b) Nr = 1425',
    rubric: { methodMarks: 1, finalMarks: 2, breakdown: ['1A: Correct linear solution R = 6', '1M: Correct rearrangement Nr = Ns(1 - s) or 0.05 x 1500 = 1500 - Nr', '1A: Correct value Nr = 1425'] },
    alternativeMethods: 'Slip speed = 0.05 x 1500 = 75; Nr = 1500 - 75 = 1425.',
    commonMistakes: 'Adding 12 instead of subtracting (4R = 48 -> R = 12); computing Nr = 1500 x 0.05 = 75 (stopping at slip speed) or 1500 + 75 = 1575.',
    likelyErrorTags: ['FORMULA_REARRANGEMENT_ERROR', 'ALGEBRA_ERROR', 'SIGN_ERROR']
  },
  {
    id: 'D12', num: 12, section: 'A', domain: 'D', bloom: 'C1', marks: 2,
    skill: 'Direct SI unit conversion for length and resistance',
    subject: 'DBS10042 Engineering Science / DJJ20263',
    sourceRef: 'DBS10042 Q1(b); DJJ20263 Q2(c)',
    promptHtml: '<p>Convert the following measurements into the stated SI base or derived units:</p><p>(a) <strong>450 mm</strong> to metres (<strong>m</strong>)<br>(b) <strong>2.5 k&Omega;</strong> to ohms (<strong>&Omega;</strong>)</p>',
    parts: [
      { key: 'a', label: '(a) Length in m', unit: 'm', expectedNum: 0.45, tolPct: 0.5 },
      { key: 'b', label: '(b) Resistance in Ω', unit: 'Ω', expectedNum: 2500, tolPct: 0.5 }
    ],
    formulaUsed: '1 m = 1000 mm; 1 k&Omega; = 1000 &Omega;',
    unitConversion: '450 / 1000 = 0.45 m; 2.5 x 1000 = 2500 Ohm',
    workedSolutionHtml: "<div class=\"calc-step\"><div class=\"calc-step-head\">Linear &amp; Electrical Base SI Unit Conversions</div><div class=\"calc-step-note\">Replace milli (m = &times;10<sup>&minus;3</sup>) and kilo (k = &times;10<sup>3</sup>).</div><div class=\"calc-lines\"><div class=\"calc-line\">(a) 450 mm = 450 &times; 10<sup>&minus;3</sup> m = 0.45 m</div><div class=\"calc-line calc-ans\">(b) 2.5 k&Omega; = 2.5 &times; 10<sup>3</sup> &Omega; = 2500 &Omega;</div></div></div>",
    correctAnswerSummary: '(a) 0.45 m; (b) 2500 Ohm',
    rubric: { methodMarks: 0, finalMarks: 2, breakdown: ['1A: 0.45 m', '1A: 2500 Ohm'] },
    alternativeMethods: '450 x 10^-3 = 0.45 m; 2.5 x 10^3 = 2500 Ohm.',
    commonMistakes: 'Dividing by 100 instead of 1000 (getting 4.5 m), or dividing instead of multiplying for kOhm (0.0025 Ohm).',
    likelyErrorTags: ['UNIT_CONVERSION_ERROR', 'SI_PREFIX_ERROR']
  },
  {
    id: 'D13', num: 13, section: 'A', domain: 'D', bloom: 'C3', marks: 3,
    skill: 'Compound unit conversion (velocity and density)',
    subject: 'DBS10042 Engineering Science',
    sourceRef: 'DBS10042 Sesi I & II 2025/2026 Q1(b) p.2–3',
    promptHtml: '<p>Perform the following compound engineering unit conversions:</p><p>(a) Convert <strong>72 km/h</strong> to <strong>m/s</strong>.<br>(b) Convert <strong>2.4 g/cm<sup>3</sup></strong> to <strong>kg/m<sup>3</sup></strong>.</p>',
    parts: [
      { key: 'a', label: '(a) Speed in m/s', unit: 'm/s', expectedNum: 20, tolPct: 1 },
      { key: 'b', label: '(b) Density in kg/m³', unit: 'kg/m³', expectedNum: 2400, tolPct: 1 }
    ],
    formulaUsed: '1 km = 1000 m, 1 h = 3600 s; 1 g/cm^3 = 1000 kg/m^3',
    unitConversion: '72 x (1000 / 3600) = 20 m/s; 2.4 x (10^-3 / 10^-6) = 2400 kg/m^3',
    workedSolutionHtml: "<div class=\"calc-step\"><div class=\"calc-step-head\">Step 1 (a) — Convert km/h to m/s</div><div class=\"calc-step-note\">1 km = 1000 m and 1 h = 3600 s.</div><div class=\"calc-lines\"><div class=\"calc-line calc-ans\">v = (72 &times; 1000 m) / 3600 s = 20 m/s</div></div></div><div class=\"calc-step\"><div class=\"calc-step-head\">Step 2 (b) — Convert g/cm<sup>3</sup> to kg/m<sup>3</sup></div><div class=\"calc-step-note\">1 g = 10<sup>&minus;3</sup> kg and 1 cm<sup>3</sup> = (10<sup>&minus;2</sup> m)<sup>3</sup> = 10<sup>&minus;6</sup> m<sup>3</sup>.</div><div class=\"calc-lines\"><div class=\"calc-line\">&rho; = (2.4 &times; 10<sup>&minus;3</sup> kg) / (10<sup>&minus;6</sup> m<sup>3</sup>)</div><div class=\"calc-line calc-ans\">&rho; = 2.4 &times; 10<sup>3</sup> kg/m<sup>3</sup> = 2400 kg/m<sup>3</sup></div></div></div>",
    correctAnswerSummary: '(a) 20 m/s; (b) 2400 kg/m^3',
    rubric: { methodMarks: 1, finalMarks: 2, breakdown: ['1M: Correct conversion factors (1000/3600 or /3.6; x1000 for g/cm^3)', '1A: 20 m/s', '1A: 2400 kg/m^3'] },
    alternativeMethods: '(a) Divide km/h by 3.6: 72 / 3.6 = 20 m/s.',
    commonMistakes: 'Dividing by 60 instead of 3600; multiplying 2.4 by 100 instead of 1000 or dividing by 1000.',
    likelyErrorTags: ['UNIT_CONVERSION_ERROR', 'INDEX_ERROR', 'UNIT_OMISSION']
  },
  {
    id: 'D14', num: 14, section: 'A', domain: 'D', bloom: 'C3', marks: 3,
    skill: 'Squared area unit conversions (critical for magnetic flux density B = Φ/A)',
    subject: 'DJJ20263 Topic 2 / DBS10042',
    sourceRef: 'DJJ20263 Sesi II 2024/2025 Q2(c) (mm^2) & Sesi I 2025/2026 Q2(c) (cm^2)',
    promptHtml: '<p>Convert the following cross-sectional areas to square metres (<strong>m<sup>2</sup></strong>):</p><p>(a) <strong>250 mm<sup>2</sup></strong> &nbsp;(express as decimal or scientific notation, e.g. 0.00025)<br>(b) <strong>4 cm<sup>2</sup></strong> &nbsp;(express as decimal or scientific notation, e.g. 0.0004)</p>',
    parts: [
      { key: 'a', label: '(a) 250 mm² in m²', unit: 'm²', expectedNum: 0.00025, tolPct: 1 },
      { key: 'b', label: '(b) 4 cm² in m²', unit: 'm²', expectedNum: 0.0004, tolPct: 1 }
    ],
    formulaUsed: '1 mm^2 = (10^-3 m)^2 = 10^-6 m^2; 1 cm^2 = (10^-2 m)^2 = 10^-4 m^2',
    unitConversion: '250 x 10^-6 = 2.5 x 10^-4 m^2; 4 x 10^-4 = 0.0004 m^2',
    workedSolutionHtml: "<div class=\"calc-step\"><div class=\"calc-step-head\">Area Unit Conversions (Square the Conversion Factor!)</div><div class=\"calc-step-note\">1 mm<sup>2</sup> = (10<sup>&minus;3</sup> m)<sup>2</sup> = 10<sup>&minus;6</sup> m<sup>2</sup>; 1 cm<sup>2</sup> = (10<sup>&minus;2</sup> m)<sup>2</sup> = 10<sup>&minus;4</sup> m<sup>2</sup>.</div><div class=\"calc-lines\"><div class=\"calc-line\">(a) 250 mm<sup>2</sup> = 250 &times; 10<sup>&minus;6</sup> m<sup>2</sup> = 2.5 &times; 10<sup>&minus;4</sup> m<sup>2</sup> (= 0.00025 m<sup>2</sup>)</div><div class=\"calc-line calc-ans\">(b) 4 cm<sup>2</sup> = 4 &times; 10<sup>&minus;4</sup> m<sup>2</sup> (= 0.0004 m<sup>2</sup>)</div></div></div>",
    correctAnswerSummary: '(a) 2.5 x 10^-4 m^2 (0.00025 m^2); (b) 4 x 10^-4 m^2 (0.0004 m^2)',
    rubric: { methodMarks: 1, finalMarks: 2, breakdown: ['1M: Squaring the linear conversion factor (10^-6 for mm^2, 10^-4 for cm^2)', '1A: 2.5 x 10^-4 m^2', '1A: 4 x 10^-4 m^2'] },
    alternativeMethods: 'Dividing 250 by 1,000,000 and 4 by 10,000.',
    commonMistakes: 'Using linear factor instead of squared factor (250 / 1000 = 0.25 m^2 or 4 / 100 = 0.04 m^2) — the #1 error in DJJ20263 Topic 2.',
    likelyErrorTags: ['UNIT_CONVERSION_ERROR', 'INDEX_ERROR', 'SCIENTIFIC_NOTATION_ERROR']
  },
  {
    id: 'D15', num: 15, section: 'A', domain: 'E', bloom: 'C1', marks: 2,
    skill: 'Identifying knowns, unknown, and selecting the appropriate Ohm\'s Law formula',
    subject: 'DJJ20263 Electrical & Electronic Technology',
    sourceRef: 'DJJ20263 Q1(c) Ohm\'s Law',
    promptHtml: '<p>A DC solenoid coil of resistance <strong>6 &Omega;</strong> is connected to a <strong>24 V</strong> battery.</p><p>Select the correct form of Ohm&rsquo;s Law to find the current <var>I</var>, and calculate <var>I</var> in amperes (A).</p>',
    parts: [{ key: 'I', label: 'Current I', unit: 'A', expectedNum: 4, tolPct: 1 }],
    formulaUsed: 'I = V / R',
    unitConversion: 'Both V (volts) and R (ohms) are already in base SI units.',
    workedSolutionHtml: "<div class=\"calc-step\"><div class=\"calc-step-head\">Apply Ohm's Law to Find Current I</div><div class=\"calc-step-note\">Known: V = 24 V, R = 6 &Omega;. Rearrange V = I &times; R for I.</div><div class=\"calc-lines\"><div class=\"calc-line\">V = I &times; R</div><div class=\"calc-line\">I = V / R</div><div class=\"calc-line calc-ans\">I = 24 V / 6 &Omega; = 4 A</div></div></div>",
    correctAnswerSummary: 'I = V/R = 4 A',
    rubric: { methodMarks: 1, finalMarks: 1, breakdown: ['1M: Correct formula selection I = V / R and substitution 24 / 6', '1A: Correct answer 4 A with unit'] },
    alternativeMethods: 'V = IR -> 24 = 6I -> I = 4 A.',
    commonMistakes: 'Multiplying instead of dividing (24 x 6 = 144 A) or inverting (6 / 24 = 0.25 A).',
    likelyErrorTags: ['FORMULA_SELECTION_ERROR', 'FORMULA_REARRANGEMENT_ERROR', 'UNIT_OMISSION']
  },
  {
    id: 'D16', num: 16, section: 'A', domain: 'E', bloom: 'C3', marks: 4,
    skill: 'Rearranging a multi-variable formula with SI prefix unit check and substitution',
    subject: 'DBS10042 Engineering Science (Thermal Energy)',
    sourceRef: 'DBS10042 Sesi I & II 2025/2026 Q4(c) p.10–11',
    promptHtml: '<p>The heat energy absorbed by water is given by <var>Q</var> = <var>m c &Delta;&theta;</var>.</p><p>Given <var>Q</var> = <strong>42 kJ</strong>, specific heat capacity <var>c</var> = <strong>4200 J/(kg&middot;&deg;C)</strong>, and temperature rise <var>&Delta;&theta;</var> = <strong>20 &deg;C</strong>, convert <var>Q</var> to Joules, rearrange the formula for mass <var>m</var>, and calculate <var>m</var> in <strong>kg</strong>.</p>',
    parts: [
      { key: 'Q', label: 'Heat energy Q in Joules', unit: 'J', expectedNum: 42000, tolPct: 0.5 },
      { key: 'm', label: 'Mass m in kg', unit: 'kg', expectedNum: 0.5, tolPct: 1 }
    ],
    formulaUsed: 'm = Q / (c &Delta;&theta;)',
    unitConversion: 'Q = 42 kJ = 42 &times; 1000 = 42 000 J',
    workedSolutionHtml: "<div class=\"calc-step\"><div class=\"calc-step-head\">Step 1 — Convert Heat Energy Q from kJ to J</div><div class=\"calc-step-note\">Convert kilo (k = &times;10<sup>3</sup>) before substituting.</div><div class=\"calc-lines\"><div class=\"calc-line calc-ans\">Q = 42 kJ = 42 &times; 10<sup>3</sup> J = 42 000 J</div></div></div><div class=\"calc-step\"><div class=\"calc-step-head\">Step 2 — Rearrange Q = m &times; c &times; &Delta;&theta; for Mass m</div><div class=\"calc-step-note\">Divide Q by (c &times; &Delta;&theta;) using brackets around the denominator.</div><div class=\"calc-lines\"><div class=\"calc-line\">m = Q / (c &times; &Delta;&theta;)</div><div class=\"calc-line\">m = 42 000 J / (4200 J/kg&deg;C &times; 20 &deg;C)</div><div class=\"calc-line calc-ans\">m = 42 000 / 84 000 kg = 0.5 kg</div></div></div>",
    correctAnswerSummary: 'Q = 42 000 J; m = 0.5 kg',
    rubric: { methodMarks: 2, finalMarks: 2, breakdown: ['1A: Unit conversion Q = 42 000 J', '1M: Correct rearrangement m = Q / (c dT)', '1M: Correct substitution 42000 / (4200 x 20)', '1A: Correct answer 0.5 kg'] },
    alternativeMethods: 'Converting c = 4.2 kJ/(kg C), then m = 42 / (4.2 x 20) = 0.5 kg.',
    commonMistakes: 'Forgetting to convert 42 kJ to J (getting 0.0005 kg); typing 42000 / 4200 x 20 = 200 kg without brackets around the denominator.',
    likelyErrorTags: ['SI_PREFIX_ERROR', 'FORMULA_REARRANGEMENT_ERROR', 'CALCULATION_SEQUENCE_ERROR', 'UNIT_OMISSION']
  },
  {
    id: 'D17', num: 17, section: 'A', domain: 'F', bloom: 'C2', marks: 2,
    skill: 'Reading coordinates and interpreting axes/scales on a linear engineering graph',
    subject: 'DJJ20263 Topic 5 (Lab V–I Plot) / PBM1014 Q3',
    sourceRef: 'PBM1014 Q3 linear graphs; DJJ20263 Topic 5.2 V–I plot',
    diagramSvg: svgVIGraph(),
    promptHtml: '<p>Refer to <strong>Figure 1</strong> above (Voltage vs Current graph):</p><p>(a) Read the voltage <var>V</var> when the current <var>I</var> = <strong>0.6 A</strong>.<br>(b) Read the current <var>I</var> when the voltage <var>V</var> = <strong>10 V</strong>.</p>',
    parts: [
      { key: 'V', label: '(a) Voltage at I = 0.6 A', unit: 'V', expectedNum: 15, tolPct: 2 },
      { key: 'I', label: '(b) Current at V = 10 V', unit: 'A', expectedNum: 0.4, tolPct: 2 }
    ],
    formulaUsed: 'Direct coordinate reading from orthogonal grid ticks',
    unitConversion: 'Not applicable.',
    workedSolutionHtml: "<div class=\"calc-step\"><div class=\"calc-step-head\">Read Coordinates Directly from the V–I Graph Axes</div><div class=\"calc-step-note\">Trace perpendicular lines to the plotted straight line.</div><div class=\"calc-lines\"><div class=\"calc-line\">(a) At I = 0.6 A on horizontal axis &rarr; move up to line &rarr; V = 15 V</div><div class=\"calc-line calc-ans\">(b) At V = 10 V on vertical axis &rarr; move right to line &rarr; I = 0.4 A</div></div></div>",
    correctAnswerSummary: '(a) 15 V; (b) 0.4 A',
    rubric: { methodMarks: 0, finalMarks: 2, breakdown: ['1A: Voltage = 15 V', '1A: Current = 0.4 A'] },
    alternativeMethods: 'Using linear proportionality from origin.',
    commonMistakes: 'Swapping x-axis and y-axis values, or misreading scale step (e.g. 0.45 A).',
    likelyErrorTags: ['GRAPH_INTERPRETATION_ERROR', 'UNIT_OMISSION']
  },
  {
    id: 'D18', num: 18, section: 'A', domain: 'F', bloom: 'C3', marks: 3,
    skill: 'Calculating gradient of a straight-line graph and interpreting its physical meaning',
    subject: 'DJJ20263 Topic 5.2 / PBM1014 Q3 / DBS10042 Q2(c)',
    sourceRef: 'PBM1014 Q3 gradient; DJJ20263 Topic 5.2 gradient = R',
    promptHtml: '<p>Using <strong>Figure 1</strong> (from Question D17):</p><p>(a) Calculate the <strong>gradient</strong> of the straight line using two points on the line.<br>(b) What electrical quantity (with its SI unit) does this gradient represent?</p>',
    parts: [
      { key: 'grad', label: '(a) Gradient (ΔV / ΔI)', unit: 'Ω', expectedNum: 25, tolPct: 2 }
    ],
    formulaUsed: 'Gradient = &Delta;y / &Delta;x = (V_2 &minus; V_1) / (I_2 &minus; I_1) = R',
    unitConversion: 'Not applicable.',
    workedSolutionHtml: "<div class=\"calc-step\"><div class=\"calc-step-head\">Step 1 (a) — Calculate Gradient Using Two Clear Points</div><div class=\"calc-step-note\">Pick (0.2 A, 5 V) and (0.8 A, 20 V) on the straight line.</div><div class=\"calc-lines\"><div class=\"calc-line\">Gradient = &Delta;V / &Delta;I = (20 V &minus; 5 V) / (0.8 A &minus; 0.2 A)</div><div class=\"calc-line calc-ans\">Gradient = 15 V / 0.6 A = 25 V/A = 25 &Omega;</div></div></div><div class=\"calc-step\"><div class=\"calc-step-head\">Step 2 (b) — Physical Meaning of V–I Gradient</div><div class=\"calc-step-note\">By Ohm's Law (R = V / I), the slope of Voltage vs Current equals Resistance.</div><div class=\"calc-lines\"><div class=\"calc-line calc-ans\">Gradient represents electrical Resistance (R) in ohms (&Omega;)</div></div></div>",
    correctAnswerSummary: '(a) 25 Ohm; (b) Electrical Resistance (R) in ohms (Ohm)',
    rubric: { methodMarks: 1, finalMarks: 2, breakdown: ['1M: Correct gradient setup (y2 - y1) / (x2 - x1)', '1A: Correct gradient value 25', '1A: Identifies Resistance (R) in ohms'] },
    alternativeMethods: 'Using (0, 0) and (0.4, 10): 10 / 0.4 = 25 Ohm.',
    commonMistakes: 'Inverting gradient as dx/dy = 0.6/15 = 0.04; naming the quantity "power" or "voltage" instead of resistance.',
    likelyErrorTags: ['GRAPH_INTERPRETATION_ERROR', 'CONCEPTUAL_ERROR', 'DECIMAL_ERROR']
  },

  /* ---------- SECTION B: ENGINEERING APPLICATION (10 QUESTIONS, 50 MARKS) ---------- */
  {
    id: 'D19', num: 19, section: 'B', domain: 'G', bloom: 'C2', marks: 4,
    skill: 'Ohm\'s Law application with milliampere prefix conversion and kΩ output',
    subject: 'DJJ20263 Electrical & Electronic Technology (Topic 1)',
    sourceRef: 'DJJ20263 Q1(c) Ohm\'s Law & prefix discipline',
    promptHtml: '<p>A sensor indicator circuit operates from a <strong>12 V</strong> DC supply and draws a measured current of <strong>40 mA</strong>.</p><p>(a) Convert the current to amperes (<strong>A</strong>).<br>(b) Calculate the circuit resistance <var>R</var> in ohms (<strong>&Omega;</strong>) and express it in kilohms (<strong>k&Omega;</strong>).</p>',
    parts: [
      { key: 'I', label: '(a) Current I in A', unit: 'A', expectedNum: 0.04, tolPct: 1 },
      { key: 'R_ohm', label: '(b) Resistance R in Ω', unit: 'Ω', expectedNum: 300, tolPct: 1 },
      { key: 'R_kohm', label: '(b) Resistance R in kΩ', unit: 'kΩ', expectedNum: 0.3, tolPct: 1 }
    ],
    formulaUsed: 'R = V / I',
    unitConversion: '40 mA = 40 &times; 10^-3 A = 0.04 A; 300 &Omega; = 0.3 k&Omega;',
    workedSolutionHtml: "<div class=\"calc-step\"><div class=\"calc-step-head\">Step 1 — Convert Current from mA to A</div><div class=\"calc-step-note\">Replace milli (m = &times;10<sup>&minus;3</sup>) before substituting.</div><div class=\"calc-lines\"><div class=\"calc-line calc-ans\">I = 40 mA = 40 &times; 10<sup>&minus;3</sup> A = 0.04 A</div></div></div><div class=\"calc-step\"><div class=\"calc-step-head\">Step 2 — Rearrange Ohm's Law for Resistance R</div><div class=\"calc-step-note\">Divide voltage V by current I in base SI units.</div><div class=\"calc-lines\"><div class=\"calc-line\">R = V / I</div><div class=\"calc-line calc-ans\">R = 12 V / 0.04 A = 300 &Omega; (= 0.3 k&Omega;)</div></div></div>",
    correctAnswerSummary: '(a) 0.04 A; (b) 300 Ohm (0.3 kOhm)',
    rubric: { methodMarks: 1, finalMarks: 3, breakdown: ['1A: Correct conversion 0.04 A', '1M: Correct formula R = V / I with substitution 12 / 0.04', '1A: Correct R = 300 Ohm', '1A: Correct conversion 0.3 kOhm'] },
    alternativeMethods: 'Direct kOhm shortcut: V / mA = kOhm -> 12 V / 40 mA = 0.3 kOhm = 300 Ohm.',
    commonMistakes: 'Computing 12 / 40 = 0.3 Ohm (forgetting mA -> A conversion, off by 1000x).',
    likelyErrorTags: ['SI_PREFIX_ERROR', 'UNIT_CONVERSION_ERROR', 'DECIMAL_ERROR', 'UNIT_OMISSION']
  },
  {
    id: 'D20', num: 20, section: 'B', domain: 'G', bloom: 'C3', marks: 5,
    skill: 'Series DC resistor circuit: RT, IT, voltage drop V2, and KVL verification',
    subject: 'DJJ20263 Electrical & Electronic Technology (Topic 1)',
    sourceRef: 'DJJ20263 Topic 1.4 Series Circuit',
    diagramSvg: svgSeries({
      source: { type: 'dc', label: 'V_T = 24 V', sub: 'DC Supply' },
      comps: [
        { type: 'R', label: 'R1', val: '4 Ω' },
        { type: 'R', label: 'R2', val: '8 Ω' },
        { type: 'R', label: 'R3', val: '12 Ω' }
      ],
      currentLabel: 'I_T',
      title: 'SERIES DC CIRCUIT (D20)'
    }),
    promptHtml: '<p>Refer to the series DC circuit above (<var>V<sub>T</sub></var> = 24 V, <var>R<sub>1</sub></var> = 4 &Omega;, <var>R<sub>2</sub></var> = 8 &Omega;, <var>R<sub>3</sub></var> = 12 &Omega;). Calculate:</p><p>(a) Total resistance <var>R<sub>T</sub></var><br>(b) Total circuit current <var>I<sub>T</sub></var><br>(c) Voltage drop across <var>R<sub>2</sub></var> (<var>V<sub>2</sub></var>)<br>(d) Verify your working by showing <var>V<sub>1</sub> + V<sub>2</sub> + V<sub>3</sub> = V<sub>T</sub></var>.</p>',
    parts: [
      { key: 'RT', label: '(a) Total resistance RT', unit: 'Ω', expectedNum: 24, tolPct: 1 },
      { key: 'IT', label: '(b) Total current IT', unit: 'A', expectedNum: 1, tolPct: 1 },
      { key: 'V2', label: '(c) Voltage drop V2', unit: 'V', expectedNum: 8, tolPct: 1 }
    ],
    formulaUsed: 'R_T = R_1 + R_2 + R_3; I_T = V_T / R_T; V_2 = I_T &times; R_2',
    unitConversion: 'All quantities are in base SI units.',
    workedSolutionHtml: "<div class=\"calc-step\"><div class=\"calc-step-head\">Step 1 (a) — Total Series Resistance R<sub>T</sub></div><div class=\"calc-step-note\">Add all three series resistors directly.</div><div class=\"calc-lines\"><div class=\"calc-line\">R<sub>T</sub> = R<sub>1</sub> + R<sub>2</sub> + R<sub>3</sub></div><div class=\"calc-line calc-ans\">R<sub>T</sub> = 4 &Omega; + 8 &Omega; + 12 &Omega; = 24 &Omega;</div></div></div><div class=\"calc-step\"><div class=\"calc-step-head\">Step 2 (b) — Total Current I<sub>T</sub></div><div class=\"calc-step-note\">Apply Ohm's Law to the total resistance.</div><div class=\"calc-lines\"><div class=\"calc-line calc-ans\">I<sub>T</sub> = V<sub>T</sub> / R<sub>T</sub> = 24 V / 24 &Omega; = 1 A</div></div></div><div class=\"calc-step\"><div class=\"calc-step-head\">Step 3 (c–d) — Voltage Across R<sub>2</sub> &amp; KVL Check</div><div class=\"calc-step-note\">Multiply I<sub>T</sub> by R<sub>2</sub> = 8 &Omega; and check the sum of all drops.</div><div class=\"calc-lines\"><div class=\"calc-line\">V<sub>2</sub> = I<sub>T</sub> &times; R<sub>2</sub> = 1 A &times; 8 &Omega; = 8 V</div><div class=\"calc-line calc-ans\">KVL Check: V<sub>1</sub> + V<sub>2</sub> + V<sub>3</sub> = 4 V + 8 V + 12 V = 24 V (= V<sub>T</sub> &check;)</div></div></div>",
    correctAnswerSummary: 'RT = 24 Ohm; IT = 1 A; V2 = 8 V; KVL: 4 + 8 + 12 = 24 V',
    rubric: { methodMarks: 2, finalMarks: 3, breakdown: ['1A: RT = 24 Ohm', '1M: IT = VT / RT', '1A: IT = 1 A', '1A: V2 = 8 V (follow-through allowed)', '1M: KVL verification 4 + 8 + 12 = 24 V'] },
    alternativeMethods: 'Voltage Divider Law: V2 = 24 x (8 / 24) = 8 V.',
    commonMistakes: 'Using reciprocal formula for series resistors; dividing VT by R2 alone (24 / 8 = 3 A) instead of RT.',
    likelyErrorTags: ['FORMULA_SELECTION_ERROR', 'CONCEPTUAL_ERROR', 'UNIT_OMISSION']
  },
  {
    id: 'D21', num: 21, section: 'B', domain: 'G', bloom: 'C3', marks: 5,
    skill: 'Parallel DC resistor circuit: reciprocal RT, branch currents, and total current',
    subject: 'DJJ20263 Electrical & Electronic Technology (Topic 1)',
    sourceRef: 'DJJ20263 Q1(c) Parallel Network',
    diagramSvg: svgParallel({
      source: { type: 'dc', label: 'V_T = 12 V', sub: 'DC Supply' },
      branches: [
        { type: 'R', label: 'R1', val: '6 Ω', current: 'I1' },
        { type: 'R', label: 'R2', val: '12 Ω', current: 'I2' }
      ],
      currentLabel: 'I_T',
      title: 'PARALLEL DC CIRCUIT (D21)'
    }),
    promptHtml: '<p>Refer to the parallel DC circuit above (<var>V<sub>T</sub></var> = 12 V, <var>R<sub>1</sub></var> = 6 &Omega;, <var>R<sub>2</sub></var> = 12 &Omega;). Calculate:</p><p>(a) Total equivalent resistance <var>R<sub>T</sub></var><br>(b) Branch currents <var>I<sub>1</sub></var> and <var>I<sub>2</sub></var><br>(c) Total supply current <var>I<sub>T</sub></var></p>',
    parts: [
      { key: 'RT', label: '(a) Total resistance RT', unit: 'Ω', expectedNum: 4, tolPct: 1 },
      { key: 'I1', label: '(b) Branch current I1', unit: 'A', expectedNum: 2, tolPct: 1 },
      { key: 'I2', label: '(b) Branch current I2', unit: 'A', expectedNum: 1, tolPct: 1 },
      { key: 'IT', label: '(c) Total current IT', unit: 'A', expectedNum: 3, tolPct: 1 }
    ],
    formulaUsed: '1/R_T = 1/R_1 + 1/R_2; I_1 = V_T / R_1; I_2 = V_T / R_2; I_T = I_1 + I_2',
    unitConversion: 'All quantities are in base SI units.',
    workedSolutionHtml: "<div class=\"calc-step\"><div class=\"calc-step-head\">Step 1 (a) — Total Parallel Resistance R<sub>T</sub></div><div class=\"calc-step-note\">Use the reciprocal formula and invert the sum.</div><div class=\"calc-lines\"><div class=\"calc-line\">1 / R<sub>T</sub> = 1 / R<sub>1</sub> + 1 / R<sub>2</sub> = 1/(6 &Omega;) + 1/(12 &Omega;) = 3/12 &Omega; = 1/4 &Omega;</div><div class=\"calc-line calc-ans\">R<sub>T</sub> = 4 &Omega;</div></div></div><div class=\"calc-step\"><div class=\"calc-step-head\">Step 2 (b–c) — Branch Currents &amp; Total Current I<sub>T</sub></div><div class=\"calc-step-note\">Both branches receive the full 12 V supply.</div><div class=\"calc-lines\"><div class=\"calc-line\">I<sub>1</sub> = 12 V / 6 &Omega; = 2 A &nbsp;|&nbsp; I<sub>2</sub> = 12 V / 12 &Omega; = 1 A</div><div class=\"calc-line calc-ans\">I<sub>T</sub> = I<sub>1</sub> + I<sub>2</sub> = 2 A + 1 A = 3 A &nbsp;(Check: 12 V / 4 &Omega; = 3 A &check;)</div></div></div>",
    correctAnswerSummary: 'RT = 4 Ohm; I1 = 2 A; I2 = 1 A; IT = 3 A',
    rubric: { methodMarks: 1, finalMarks: 4, breakdown: ['1M: Correct parallel resistance setup', '1A: RT = 4 Ohm', '1A: I1 = 2 A', '1A: I2 = 1 A', '1A: IT = 3 A'] },
    alternativeMethods: 'Product-over-sum: RT = (6 x 12) / (6 + 12) = 72 / 18 = 4 Ohm; IT = VT / RT = 12 / 4 = 3 A.',
    commonMistakes: 'Adding 6 + 12 = 18 Ohm (treating parallel as series); forgetting final reciprocal and reporting RT = 0.25 Ohm.',
    likelyErrorTags: ['FRACTION_ERROR', 'FORMULA_SELECTION_ERROR', 'DIAGRAM_INTERPRETATION_ERROR', 'UNIT_OMISSION']
  },
  {
    id: 'D22', num: 22, section: 'B', domain: 'G', bloom: 'C4', marks: 6,
    skill: 'Series–parallel circuit reduction and open-circuit fault analysis',
    subject: 'DJJ20263 Electrical & Electronic Technology (Topic 1)',
    sourceRef: 'DJJ20263 Sesi I 2025/2026 Q1(c) p.3',
    diagramSvg: svgSeriesParallel({
      source: { type: 'dc', label: 'V_T = 24 V', sub: 'DC Supply' },
      seriesComps: [{ type: 'R', label: 'R1', val: '4 Ω' }],
      parallelBranches: [
        { type: 'R', label: 'R2', val: '6 Ω', current: 'I2' },
        { type: 'R', label: 'R3', val: '12 Ω', current: 'I3' }
      ],
      currentLabel: 'I_T',
      title: 'SERIES–PARALLEL DC CIRCUIT (D22)'
    }),
    promptHtml: '<p>Refer to the series&ndash;parallel circuit above (<var>V<sub>T</sub></var> = 24 V, <var>R<sub>1</sub></var> = 4 &Omega;, <var>R<sub>2</sub></var> = 6 &Omega;, <var>R<sub>3</sub></var> = 12 &Omega;).</p><p>(a) Calculate the combined parallel resistance <var>R<sub>p</sub></var> of <var>R<sub>2</sub></var> and <var>R<sub>3</sub></var>, and the total circuit resistance <var>R<sub>T</sub></var>.<br>(b) Calculate total current <var>I<sub>T</sub></var> and voltage across the parallel block <var>V<sub>p</sub></var>.<br>(c) <strong>Analysis:</strong> If resistor <var>R<sub>3</sub></var> burns out (becomes an open circuit), calculate the new total current <var>I<sub>T,new</sub></var> and state whether total current <em>increases</em> or <em>decreases</em>.</p>',
    parts: [
      { key: 'RT', label: '(a) Total resistance RT', unit: 'Ω', expectedNum: 8, tolPct: 1 },
      { key: 'IT', label: '(b) Total current IT', unit: 'A', expectedNum: 3, tolPct: 1 },
      { key: 'Vp', label: '(b) Parallel voltage Vp', unit: 'V', expectedNum: 12, tolPct: 1 },
      { key: 'IT_new', label: '(c) New total current if R3 opens', unit: 'A', expectedNum: 2.4, tolPct: 1 }
    ],
    formulaUsed: 'R_p = (R_2 R_3)/(R_2 + R_3); R_T = R_1 + R_p; I_T = V_T / R_T; V_p = I_T R_p',
    unitConversion: 'All quantities are in base SI units.',
    workedSolutionHtml: "<div class=\"calc-step\"><div class=\"calc-step-head\">Step 1 (a) — Parallel Pair R<sub>p</sub> &amp; Total Resistance R<sub>T</sub></div><div class=\"calc-step-note\">Reduce R<sub>2</sub> || R<sub>3</sub> first, then add series R<sub>1</sub>.</div><div class=\"calc-lines\"><div class=\"calc-line\">R<sub>p</sub> = (6 &Omega; &times; 12 &Omega;) / (6 &Omega; + 12 &Omega;) = 72 / 18 &Omega; = 4 &Omega;</div><div class=\"calc-line calc-ans\">R<sub>T</sub> = R<sub>1</sub> + R<sub>p</sub> = 4 &Omega; + 4 &Omega; = 8 &Omega;</div></div></div><div class=\"calc-step\"><div class=\"calc-step-head\">Step 2 (b) — Supply Current I<sub>T</sub> &amp; Parallel Voltage V<sub>p</sub></div><div class=\"calc-step-note\">Apply Ohm's Law to the full circuit and then to R<sub>p</sub>.</div><div class=\"calc-lines\"><div class=\"calc-line\">I<sub>T</sub> = 24 V / 8 &Omega; = 3 A</div><div class=\"calc-line calc-ans\">V<sub>p</sub> = I<sub>T</sub> &times; R<sub>p</sub> = 3 A &times; 4 &Omega; = 12 V</div></div></div><div class=\"calc-step\"><div class=\"calc-step-head\">Step 3 (c) — Fault Analysis (R<sub>3</sub> Open-Circuited)</div><div class=\"calc-step-note\">Removing R<sub>3</sub> leaves only R<sub>1</sub> and R<sub>2</sub> in series, increasing total resistance.</div><div class=\"calc-lines\"><div class=\"calc-line\">R<sub>T,new</sub> = 4 &Omega; + 6 &Omega; = 10 &Omega;</div><div class=\"calc-line calc-ans\">I<sub>T,new</sub> = 24 V / 10 &Omega; = 2.4 A &nbsp;(current decreases)</div></div></div>",
    correctAnswerSummary: 'Rp = 4 Ohm, RT = 8 Ohm; IT = 3 A, Vp = 12 V; Open-circuit IT_new = 2.4 A (decreases)',
    rubric: { methodMarks: 2, finalMarks: 4, breakdown: ['1M: Correct parallel reduction Rp = 4 Ohm', '1A: RT = 8 Ohm', '1A: IT = 3 A', '1A: Vp = 12 V', '1M: Identifies open-circuit series loop RT_new = 4 + 6 = 10 Ohm', '1A: IT_new = 2.4 A and states current decreases'] },
    alternativeMethods: 'Voltage Divider for Vp: Vp = 24 x (4 / 8) = 12 V.',
    commonMistakes: 'Adding all three resistors in series (4+6+12=22 Ohm); assuming Vp = 24 V; thinking removing a resistor always decreases total resistance.',
    likelyErrorTags: ['DIAGRAM_INTERPRETATION_ERROR', 'CALCULATION_SEQUENCE_ERROR', 'FRACTION_ERROR', 'CONCEPTUAL_ERROR']
  },
  {
    id: 'D23', num: 23, section: 'B', domain: 'G', bloom: 'C3', marks: 5,
    skill: 'Electrical power and energy calculations in W, kW, kWh, and MJ',
    subject: 'DJJ20263 Electrical & Electronic Technology (Topic 1.4)',
    sourceRef: 'DJJ20263 Topic 1.4 Power & Energy (TNB 230 V nominal)',
    promptHtml: '<p>A workshop electric heater connected to Malaysia&rsquo;s <strong>230 V</strong> supply draws a steady current of <strong>5 A</strong> for <strong>3 hours</strong>.</p><p>(a) Calculate the electrical power <var>P</var> in watts (<strong>W</strong>) and kilowatts (<strong>kW</strong>).<br>(b) Calculate the electrical energy consumed in kilowatt-hours (<strong>kWh</strong>).<br>(c) Convert this energy to megajoules (<strong>MJ</strong>), given 1 kWh = 3.6 MJ.</p>',
    parts: [
      { key: 'P_W', label: '(a) Power P in W', unit: 'W', expectedNum: 1150, tolPct: 1 },
      { key: 'P_kW', label: '(a) Power P in kW', unit: 'kW', expectedNum: 1.15, tolPct: 1 },
      { key: 'E_kWh', label: '(b) Energy in kWh', unit: 'kWh', expectedNum: 3.45, tolPct: 1 },
      { key: 'E_MJ', label: '(c) Energy in MJ', unit: 'MJ', expectedNum: 12.42, tolPct: 1 }
    ],
    formulaUsed: 'P = V I; E(kWh) = P(kW) &times; t(h); E(MJ) = E(kWh) &times; 3.6',
    unitConversion: '1150 W = 1.15 kW; 3.45 kWh &times; 3.6 MJ/kWh = 12.42 MJ',
    workedSolutionHtml: "<div class=\"calc-step\"><div class=\"calc-step-head\">Step 1 (a) — Power P in Watts &amp; Kilowatts</div><div class=\"calc-step-note\">Apply P = V &times; I, then divide by 10<sup>3</sup> for kW.</div><div class=\"calc-lines\"><div class=\"calc-line calc-ans\">P = V &times; I = 230 V &times; 5 A = 1150 W = 1.15 kW</div></div></div><div class=\"calc-step\"><div class=\"calc-step-head\">Step 2 (b–c) — Energy in kWh &amp; Megajoules (MJ)</div><div class=\"calc-step-note\">Multiply P (kW) by 3 h, then multiply by 3.6 MJ/kWh.</div><div class=\"calc-lines\"><div class=\"calc-line\">E<sub>kWh</sub> = 1.15 kW &times; 3 h = 3.45 kWh</div><div class=\"calc-line calc-ans\">E<sub>MJ</sub> = 3.45 kWh &times; 3.6 MJ/kWh = 12.42 MJ</div></div></div>",
    correctAnswerSummary: 'P = 1150 W (1.15 kW); E = 3.45 kWh; E = 12.42 MJ',
    rubric: { methodMarks: 1, finalMarks: 4, breakdown: ['1M: Correct P = VI setup', '1A: 1150 W', '1A: 1.15 kW', '1A: 3.45 kWh', '1A: 12.42 MJ (follow-through allowed)'] },
    alternativeMethods: 'E(J) = P(W) x t(s) = 1150 x (3 x 3600) = 12,420,000 J = 12.42 MJ.',
    commonMistakes: 'Computing 1150 x 3 = 3450 kWh (forgetting W -> kW); multiplying by 3 hours instead of 10800 s when computing Joules.',
    likelyErrorTags: ['SI_PREFIX_ERROR', 'UNIT_CONVERSION_ERROR', 'DECIMAL_ERROR', 'UNIT_OMISSION']
  },
  {
    id: 'D24', num: 24, section: 'B', domain: 'G', bloom: 'C4', marks: 6,
    skill: 'Magnetic circuit calculations (B, FM, H) with mm/mm²/mWb conversions and error diagnosis',
    subject: 'DJJ20263 Electrical & Electronic Technology (Topic 2)',
    sourceRef: 'DJJ20263 Sesi II 2024/2025 Q2(c) p.4–5 & Sesi I 2025/2026 Q2(c) p.4–5',
    diagramSvg: svgMagneticCore(),
    promptHtml: '<p>Refer to the closed iron magnetic core above: mean length <var>l</var> = <strong>200 mm</strong>, cross-sectional area <var>A</var> = <strong>500 mm<sup>2</sup></strong>, coil turns <var>N</var> = <strong>400</strong>, current <var>I</var> = <strong>0.5 A</strong>, and magnetic flux <var>&Phi;</var> = <strong>0.25 mWb</strong>.</p><p>(a) Calculate the magnetic flux density <var>B</var> = <var>&Phi; / A</var> in tesla (<strong>T</strong>).<br>(b) Calculate the magnetomotive force <var>F<sub>M</sub></var> = <var>N I</var> in ampere-turns (<strong>At</strong>) and magnetic field intensity <var>H</var> = <var>F<sub>M</sub> / l</var> in <strong>At/m</strong>.<br>(c) <strong>Error Diagnosis:</strong> Another student forgot to convert <var>A</var> from mm<sup>2</sup> to m<sup>2</sup> and wrote <var>B</var> = (0.25 &times; 10<sup>&minus;3</sup>) / 500 = 5 &times; 10<sup>&minus;7</sup> T. By what factor is their answer too small, and why?</p>',
    parts: [
      { key: 'B', label: '(a) Flux density B', unit: 'T', expectedNum: 0.5, tolPct: 1 },
      { key: 'FM', label: '(b) Magnetomotive force FM', unit: 'At', expectedNum: 200, tolPct: 1 },
      { key: 'H', label: '(b) Field intensity H', unit: 'At/m', expectedNum: 1000, tolPct: 1 }
    ],
    formulaUsed: 'B = &Phi; / A; F_M = N I; H = F_M / l',
    unitConversion: 'l = 200 mm = 0.2 m; A = 500 mm^2 = 500 &times; 10^-6 m^2 = 5 &times; 10^-4 m^2; &Phi; = 0.25 mWb = 0.25 &times; 10^-3 Wb',
    workedSolutionHtml: "<div class=\"calc-step\"><div class=\"calc-step-head\">Step 1 — Convert All Magnetic Quantities to Base SI Units</div><div class=\"calc-step-note\">Convert mm &rarr; m, mm<sup>2</sup> &rarr; m<sup>2</sup> (&times;10<sup>&minus;6</sup>), and mWb &rarr; Wb (&times;10<sup>&minus;3</sup>).</div><div class=\"calc-lines\"><div class=\"calc-line\">l = 200 mm = 0.2 m</div><div class=\"calc-line\">A = 500 mm<sup>2</sup> = 500 &times; 10<sup>&minus;6</sup> m<sup>2</sup> = 5.0 &times; 10<sup>&minus;4</sup> m<sup>2</sup></div><div class=\"calc-line calc-ans\">&Phi; = 0.25 mWb = 0.25 &times; 10<sup>&minus;3</sup> Wb</div></div></div><div class=\"calc-step\"><div class=\"calc-step-head\">Step 2 (a) — Magnetic Flux Density B</div><div class=\"calc-step-note\">Divide &Phi; (Wb) by A (m<sup>2</sup>).</div><div class=\"calc-lines\"><div class=\"calc-line calc-ans\">B = &Phi; / A = (0.25 &times; 10<sup>&minus;3</sup> Wb) / (5.0 &times; 10<sup>&minus;4</sup> m<sup>2</sup>) = 0.5 T</div></div></div><div class=\"calc-step\"><div class=\"calc-step-head\">Step 3 (b–c) — MMF (F<sub>M</sub>), Field Strength (H) &amp; Area Error Diagnosis</div><div class=\"calc-step-note\">Calculate F<sub>M</sub> = N &times; I and H = F<sub>M</sub> / l.</div><div class=\"calc-lines\"><div class=\"calc-line\">F<sub>M</sub> = 400 &times; 0.5 A = 200 At</div><div class=\"calc-line\">H = 200 At / 0.2 m = 1000 At/m</div><div class=\"calc-line calc-ans\">Error Diagnosis: Dividing by 500 instead of 500 &times; 10<sup>&minus;6</sup> makes B too small by 10<sup>6</sup>.</div></div></div>",
    correctAnswerSummary: 'B = 0.5 T; FM = 200 At; H = 1000 At/m; Error factor = 10^6 (missing mm^2 -> m^2 conversion)',
    rubric: { methodMarks: 2, finalMarks: 4, breakdown: ['1M: Correct SI conversions (l=0.2 m, A=5x10^-4 m^2, Phi=2.5x10^-4 Wb)', '1A: B = 0.5 T', '1A: FM = 200 At', '1A: H = 1000 At/m', '1M + 1A: Identifies factor 10^6 and explains squared area conversion'] },
    alternativeMethods: 'Using A = 0.0005 m^2 and Phi = 0.00025 Wb directly: 0.00025 / 0.0005 = 0.5 T.',
    commonMistakes: 'Using A = 0.5 m^2 (dividing by 1000 instead of 10^6); forgetting to convert l = 200 mm to 0.2 m (giving H = 1 At/m).',
    likelyErrorTags: ['UNIT_CONVERSION_ERROR', 'SI_PREFIX_ERROR', 'SCIENTIFIC_NOTATION_ERROR', 'INDEX_ERROR']
  },
  {
    id: 'D25', num: 25, section: 'B', domain: 'G', bloom: 'C3', marks: 5,
    skill: 'Three-phase induction motor synchronous speed, percentage slip, and rotor frequency',
    subject: 'DJJ20263 Electrical & Electronic Technology (Topic 3)',
    sourceRef: 'DJJ20263 Sesi I 2025/2026 Q3(c) p.6–7',
    promptHtml: '<p>A <strong>4-pole</strong> three-phase induction motor is connected to a <strong>50 Hz</strong> supply and runs at a full-load rotor speed of <strong>1440 rpm</strong>. Calculate:</p><p>(a) Synchronous speed <var>N<sub>s</sub></var> = <span class="frac"><span class="num">120 <var>f</var></span><span class="den"><var>P</var></span></span> (in rpm)<br>(b) Percentage slip <var>%s</var> = <span class="frac"><span class="num"><var>N<sub>s</sub></var> &minus; <var>N<sub>r</sub></var></span><span class="den"><var>N<sub>s</sub></var></span></span> &times; 100%<br>(c) Rotor frequency <var>f<sub>r</sub></var> = <var>s &times; f</var> (in Hz)</p>',
    parts: [
      { key: 'Ns', label: '(a) Synchronous speed Ns', unit: 'rpm', expectedNum: 1500, tolPct: 0.5 },
      { key: 'slipPct', label: '(b) Percentage slip %s', unit: '%', expectedNum: 4, tolPct: 1 },
      { key: 'fr', label: '(c) Rotor frequency fr', unit: 'Hz', expectedNum: 2, tolPct: 1 }
    ],
    formulaUsed: 'N_s = 120f / P; %s = ((N_s &minus; N_r) / N_s) &times; 100%; f_r = s &times; f',
    unitConversion: 'Convert %s = 4% to decimal s = 0.04 before multiplying by f = 50 Hz.',
    workedSolutionHtml: "<div class=\"calc-step\"><div class=\"calc-step-head\">Step 1 (a) — Synchronous Speed N<sub>s</sub></div><div class=\"calc-step-note\">Apply N<sub>s</sub> = 120f / P with f = 50 Hz and P = 4 poles.</div><div class=\"calc-lines\"><div class=\"calc-line calc-ans\">N<sub>s</sub> = (120 &times; 50 Hz) / 4 = 1500 rpm</div></div></div><div class=\"calc-step\"><div class=\"calc-step-head\">Step 2 (b–c) — Percentage Slip (%s) &amp; Rotor Frequency (f<sub>r</sub>)</div><div class=\"calc-step-note\">Convert %s to decimal slip s = 0.04 before computing f<sub>r</sub>.</div><div class=\"calc-lines\"><div class=\"calc-line\">%s = [(1500 &minus; 1440) / 1500] &times; 100% = 4% &nbsp;(s = 0.04)</div><div class=\"calc-line calc-ans\">f<sub>r</sub> = s &times; f = 0.04 &times; 50 Hz = 2 Hz</div></div></div>",
    correctAnswerSummary: 'Ns = 1500 rpm; %s = 4%; fr = 2 Hz',
    rubric: { methodMarks: 2, finalMarks: 3, breakdown: ['1M: Substitution into Ns = 120(50)/4', '1A: Ns = 1500 rpm', '1M: Slip setup (1500 - 1440)/1500 x 100%', '1A: %s = 4%', '1A: fr = 2 Hz (using decimal s = 0.04)'] },
    alternativeMethods: 'fr = (4 / 100) x 50 = 2 Hz.',
    commonMistakes: 'Dividing by Nr (1440) instead of Ns (1500) in slip formula; multiplying 4 x 50 = 200 Hz instead of 0.04 x 50 = 2 Hz.',
    likelyErrorTags: ['SUBSTITUTION_ERROR', 'DECIMAL_ERROR', 'CALCULATION_SEQUENCE_ERROR', 'UNIT_OMISSION']
  },
  {
    id: 'D26', num: 26, section: 'B', domain: 'G', bloom: 'C4', marks: 5,
    skill: 'Piecewise velocity–time graph analysis: acceleration, deceleration, total displacement, and comparison',
    subject: 'DBS10042 Engineering Science (Linear Motion)',
    sourceRef: 'DBS10042 Sesi I & II 2025/2026 Q2(c) p.5–6',
    diagramSvg: svgVTGraph(),
    promptHtml: '<p>Refer to the velocity&ndash;time graph above for an automated factory trolley (0 to 30 s):</p><p>(a) Calculate the acceleration during <strong>Stage 1</strong> (0 to 10 s).<br>(b) Calculate the total displacement covered during the full <strong>30 s</strong> journey (area under the graph).<br>(c) <strong>Analysis:</strong> Calculate the magnitude of deceleration in <strong>Stage 3</strong> (25 to 30 s) and state which stage (Stage 1 or Stage 3) has the greater rate of speed change.</p>',
    parts: [
      { key: 'a1', label: '(a) Stage 1 acceleration', unit: 'm/s²', expectedNum: 2, tolPct: 1 },
      { key: 'disp', label: '(b) Total displacement (0–30 s)', unit: 'm', expectedNum: 450, tolPct: 1 },
      { key: 'a3', label: '(c) Stage 3 deceleration magnitude', unit: 'm/s²', expectedNum: 4, tolPct: 1 }
    ],
    formulaUsed: 'a = (v &minus; u) / t; Displacement = Trapezium Area = &frac12;(a + b)h',
    unitConversion: 'All quantities are in SI units (m/s, s).',
    workedSolutionHtml: "<div class=\"calc-step\"><div class=\"calc-step-head\">Step 1 (a) — Acceleration in Stage 1</div><div class=\"calc-step-note\">Acceleration equals the gradient of the v–t graph.</div><div class=\"calc-lines\"><div class=\"calc-line calc-ans\">a<sub>1</sub> = (20 m/s &minus; 0 m/s) / (10 s &minus; 0 s) = 2 m/s<sup>2</sup></div></div></div><div class=\"calc-step\"><div class=\"calc-step-head\">Step 2 (b) — Total Distance (= Area Under v–t Graph)</div><div class=\"calc-step-note\">Sum Triangle 1 + Rectangle + Triangle 3.</div><div class=\"calc-lines\"><div class=\"calc-line\">Distance = &frac12;(10 s)(20 m/s) + (15 s)(20 m/s) + &frac12;(5 s)(20 m/s)</div><div class=\"calc-line calc-ans\">Distance = 100 m + 300 m + 50 m = 450 m</div></div></div><div class=\"calc-step\"><div class=\"calc-step-head\">Step 3 (c) — Deceleration Magnitude in Stage 3</div><div class=\"calc-step-note\">Compare steepness of Stage 3 vs Stage 1.</div><div class=\"calc-lines\"><div class=\"calc-line\">a<sub>3</sub> = (0 m/s &minus; 20 m/s) / (30 s &minus; 25 s) = &minus;4 m/s<sup>2</sup> (magnitude 4 m/s<sup>2</sup>)</div><div class=\"calc-line calc-ans\">Stage 3 has twice the rate of speed change (same 20 m/s change in 5 s vs 10 s).</div></div></div>",
    correctAnswerSummary: '(a) 2 m/s^2; (b) 450 m; (c) 4 m/s^2 (Stage 3 is steeper)',
    rubric: { methodMarks: 2, finalMarks: 3, breakdown: ['1A: a1 = 2 m/s^2', '1M: Area decomposition (100 + 300 + 50) or trapezium formula', '1A: Total displacement = 450 m', '1M: Stage 3 gradient (0 - 20)/(30 - 25)', '1A: Magnitude 4 m/s^2 and identifies Stage 3'] },
    alternativeMethods: 'Using s = ut + 1/2 at^2 for each stage separately and summing.',
    commonMistakes: 'Computing total area as a single rectangle 30 x 20 = 600 m; using t = 25 s instead of dt = 5 s in Stage 3.',
    likelyErrorTags: ['GRAPH_INTERPRETATION_ERROR', 'ARITHMETIC_ERROR', 'SIGN_ERROR', 'CONCEPTUAL_ERROR']
  },
  {
    id: 'D27', num: 27, section: 'B', domain: 'G', bloom: 'C3', marks: 4,
    skill: 'Mechanical work, power, and rearranging kinetic energy formula for velocity',
    subject: 'DBS10042 Engineering Science (Work, Energy & Power)',
    sourceRef: 'DBS10042 Sesi II 2025/2026 Q3 p.7–8',
    promptHtml: '<p>(a) A workshop hoist exerts a steady vertical force of <strong>1200 N</strong> to lift a gearbox through a height of <strong>8 m</strong> in <strong>6 s</strong>. Calculate the work done <var>W</var> (in <strong>J</strong>) and mechanical power <var>P</var> (in <strong>W</strong>).<br>(b) A moving machine part of mass <var>m</var> = <strong>4 kg</strong> has kinetic energy <var>E<sub>k</sub></var> = <strong>72 J</strong>. Rearrange <var>E<sub>k</sub></var> = &frac12;<var>m v</var><sup>2</sup> to calculate its velocity <var>v</var> in <strong>m/s</strong>.</p>',
    parts: [
      { key: 'W', label: '(a) Work done W', unit: 'J', expectedNum: 9600, tolPct: 1 },
      { key: 'P', label: '(a) Mechanical power P', unit: 'W', expectedNum: 1600, tolPct: 1 },
      { key: 'v', label: '(b) Velocity v', unit: 'm/s', expectedNum: 6, tolPct: 1 }
    ],
    formulaUsed: 'W = F d; P = W / t; v = &radic;(2 E_k / m)',
    unitConversion: 'All quantities are in SI units.',
    workedSolutionHtml: "<div class=\"calc-step\"><div class=\"calc-step-head\">Step 1 (a) — Work Done W &amp; Mechanical Power P</div><div class=\"calc-step-note\">Multiply Force by distance, then divide by time.</div><div class=\"calc-lines\"><div class=\"calc-line\">W = F &times; d = 1200 N &times; 8 m = 9600 J</div><div class=\"calc-line calc-ans\">P = W / t = 9600 J / 6 s = 1600 W</div></div></div><div class=\"calc-step\"><div class=\"calc-step-head\">Step 2 (b) — Rearrange Kinetic Energy E<sub>k</sub> = &frac12;mv<sup>2</sup> for Velocity v</div><div class=\"calc-step-note\">Multiply by 2, divide by m, then take the square root.</div><div class=\"calc-lines\"><div class=\"calc-line\">v = &radic;(2 &times; E<sub>k</sub> / m)</div><div class=\"calc-line calc-ans\">v = &radic;((2 &times; 72 J) / 4 kg) = &radic;36 m<sup>2</sup>/s<sup>2</sup> = 6 m/s</div></div></div>",
    correctAnswerSummary: 'W = 9600 J; P = 1600 W; v = 6 m/s',
    rubric: { methodMarks: 1, finalMarks: 3, breakdown: ['1A: W = 9600 J', '1A: P = 1600 W (follow-through allowed)', '1M: Correct rearrangement v = sqrt(2 Ek / m)', '1A: v = 6 m/s'] },
    alternativeMethods: 'Substituting into 72 = 0.5(4)v^2 -> 72 = 2v^2 -> v^2 = 36 -> v = 6 m/s.',
    commonMistakes: 'Forgetting the factor 2 (computing sqrt(72/4) = 4.24 m/s); forgetting the square root (answering 36 m/s).',
    likelyErrorTags: ['FORMULA_REARRANGEMENT_ERROR', 'ALGEBRA_ERROR', 'UNIT_OMISSION']
  },
  {
    id: 'D28', num: 28, section: 'B', domain: 'G', bloom: 'C4', marks: 5,
    skill: 'Hydraulic lift proportion, density unit conversion, and formula-direction error diagnosis',
    subject: 'DBS10042 Engineering Science (Density & Hydraulics)',
    sourceRef: 'DBS10042 Sesi I & II 2025/2026 Q4(b) p.9–10',
    diagramSvg: svgHydraulicPress(),
    promptHtml: '<p>(a) Refer to the hydraulic lift diagram above (<var>A<sub>1</sub></var> = <strong>0.02 m<sup>2</sup></strong>, <var>A<sub>2</sub></var> = <strong>0.50 m<sup>2</sup></strong>, output load <var>F<sub>2</sub></var> = <strong>5000 N</strong>). Using Pascal&rsquo;s Principle <span class="frac"><span class="num"><var>F<sub>1</sub></var></span><span class="den"><var>A<sub>1</sub></var></span></span> = <span class="frac"><span class="num"><var>F<sub>2</sub></var></span><span class="den"><var>A<sub>2</sub></var></span></span>, calculate the required input force <var>F<sub>1</sub></var> in newtons (<strong>N</strong>).<br>(b) An aluminium block has mass <strong>2700 g</strong> and volume <strong>1000 cm<sup>3</sup></strong>. Calculate its density <var>&rho;</var> = <var>m / V</var> in <strong>kg/m<sup>3</sup></strong>.<br>(c) <strong>Error Diagnosis:</strong> A student rearranged Pascal&rsquo;s equation as <var>F<sub>1</sub></var> = <var>F<sub>2</sub></var> &times; (<var>A<sub>2</sub> / A<sub>1</sub></var>) and obtained 125 000 N. Explain mathematically and physically why this answer must be wrong.</p>',
    parts: [
      { key: 'F1', label: '(a) Required input force F1', unit: 'N', expectedNum: 200, tolPct: 1 },
      { key: 'rho', label: '(b) Density ρ in kg/m³', unit: 'kg/m³', expectedNum: 2700, tolPct: 1 }
    ],
    formulaUsed: 'F_1 = F_2 &times; (A_1 / A_2); &rho; = m / V',
    unitConversion: '2700 g = 2.7 kg; 1000 cm^3 = 1000 &times; 10^-6 m^3 = 0.001 m^3',
    workedSolutionHtml: "<div class=\"calc-step\"><div class=\"calc-step-head\">Step 1 (a) — Hydraulic Input Force F<sub>1</sub> (Pascal's Principle)</div><div class=\"calc-step-note\">Rearrange F<sub>1</sub> / A<sub>1</sub> = F<sub>2</sub> / A<sub>2</sub> for F<sub>1</sub>.</div><div class=\"calc-lines\"><div class=\"calc-line\">F<sub>1</sub> = F<sub>2</sub> &times; (A<sub>1</sub> / A<sub>2</sub>)</div><div class=\"calc-line calc-ans\">F<sub>1</sub> = 5000 N &times; (0.02 m<sup>2</sup> / 0.50 m<sup>2</sup>) = 200 N</div></div></div><div class=\"calc-step\"><div class=\"calc-step-head\">Step 2 (b) — Convert Mass &amp; Volume to Base SI Units, Then Find Density &rho;</div><div class=\"calc-step-note\">Convert g &rarr; kg (&times;10<sup>&minus;3</sup>) and cm<sup>3</sup> &rarr; m<sup>3</sup> (&times;10<sup>&minus;6</sup>).</div><div class=\"calc-lines\"><div class=\"calc-line\">m = 2700 g = 2.7 kg &nbsp;|&nbsp; V = 1000 cm<sup>3</sup> = 1000 &times; 10<sup>&minus;6</sup> m<sup>3</sup> = 0.001 m<sup>3</sup></div><div class=\"calc-line calc-ans\">&rho; = m / V = 2.7 kg / 0.001 m<sup>3</sup> = 2700 kg/m<sup>3</sup></div></div></div><div class=\"calc-step\"><div class=\"calc-step-head\">Step 3 (c) — Error Diagnosis</div><div class=\"calc-step-note\">Check physical direction of force multiplication.</div><div class=\"calc-lines\"><div class=\"calc-line calc-ans\">A force-multiplying press requires F<sub>1</sub> = F<sub>2</sub>(A<sub>1</sub>/A<sub>2</sub>) &lt; F<sub>2</sub>, never A<sub>2</sub>/A<sub>1</sub>.</div></div></div>",
    correctAnswerSummary: 'F1 = 200 N; Density = 2700 kg/m^3; Inverted area ratio contradicts force multiplication',
    rubric: { methodMarks: 2, finalMarks: 3, breakdown: ['1M: Correct rearrangement F1 = F2(A1/A2)', '1A: F1 = 200 N', '1M: Correct g->kg and cm^3->m^3 conversion', '1A: Density = 2700 kg/m^3', '1A: Valid mathematical/physical diagnosis of inverted ratio'] },
    alternativeMethods: 'Calculate pressure P = F2 / A2 = 5000 / 0.50 = 10 000 Pa; then F1 = P x A1 = 10 000 x 0.02 = 200 N.',
    commonMistakes: 'Inverting the area ratio A2/A1; converting 1000 cm^3 as 10 m^3 (dividing by 100 instead of 10^6).',
    likelyErrorTags: ['FORMULA_REARRANGEMENT_ERROR', 'UNIT_CONVERSION_ERROR', 'CONCEPTUAL_ERROR', 'DIAGRAM_INTERPRETATION_ERROR']
  }
];

const EFFICIENCY_PATTERNS = [
  { id: 'ACCURATE_EFFICIENT', label: 'Accurate and efficient', tone: 'ok', desc: 'Correct final answer with valid working within expected time (<= 1.25x target).' },
  { id: 'ACCURATE_SLOW', label: 'Accurate but slow', tone: 'mid', desc: 'Correct final answer but took significantly longer than expected (> 1.25x target).' },
  { id: 'FAST_INACCURATE', label: 'Fast but inaccurate', tone: 'weak', desc: 'Submitted rapidly (< 0.6x target time) with an incorrect answer (guessing or careless slip).' },
  { id: 'SLOW_INACCURATE', label: 'Slow and inaccurate', tone: 'weak', desc: 'Spent substantial time (> 1.25x target) yet still reached an incorrect answer (procedural/conceptual barrier).' },
  { id: 'UNABLE_TO_INITIATE', label: 'Unable to initiate the solution', tone: 'weak', desc: 'Selected "Unable to answer" or left blank with no working steps.' },
  { id: 'METHOD_OK_CALC_ERR', label: 'Correct method but calculation error', tone: 'mid', desc: 'Valid formula/working present, partial marks awarded, but arithmetic/decimal slip affected final answer.' },
  { id: 'UNSUPPORTED_WORKING', label: 'Correct numerical result but incomplete or unsupported working', tone: 'mid', desc: 'Numerical answer matches key but written/scanned working is missing or insufficient.' }
];

const PREREQUISITE_PATHWAYS = [
  {
    id: 'PATH-T1-CIRCUITS',
    title: 'Topic 1.0: DC Ohm\'s Law & Series–Parallel Circuit Pathway',
    topic: 'Topic 1.0',
    chain: [
      { step: 1, qids: ['D01', 'D03'], skill: 'Number Sense, Order of Operations & Ratios', why: 'Required for multi-step arithmetic and Voltage Divider ratios.' },
      { step: 2, qids: ['D02', 'D09'], skill: 'Fractions, Reciprocals & Product-over-Sum', why: 'Directly underpins parallel resistance 1/RT = 1/R1 + 1/R2.' },
      { step: 3, qids: ['D04', 'D07', 'D12'], skill: 'SI Prefixes (mA, kΩ) & Direct Conversion', why: 'Prevents 1000x errors when substituting mA and kΩ into V = IR.' },
      { step: 4, qids: ['D10', 'D15'], skill: 'Formula Selection & Rearrangement (V = IR, P = I²R)', why: 'Enables solving for current, voltage drop, or resistance.' },
      { step: 5, qids: ['D19', 'D20', 'D21', 'D22', 'D23'], skill: 'DJJ20263 DC Circuits, Power & Fault Analysis', why: 'Core CLO1 Topic 1 engineering application.' }
    ]
  },
  {
    id: 'PATH-T2-MAGNETIC',
    title: 'Topic 2.0: Electromagnetism & Magnetic Circuit Pathway',
    topic: 'Topic 2.0',
    chain: [
      { step: 1, qids: ['D04', 'D05', 'D06'], skill: 'SI Prefixes, Scientific Notation & Laws of Indices', why: 'Required to manipulate mWb (10^-3), mm^2 (10^-6), and μ0 (10^-7).' },
      { step: 2, qids: ['D12', 'D14'], skill: 'Linear (mm→m) & Squared Area (mm²→m², cm²→m²) Conversion', why: 'Eliminates the #1 Topic 2 failure (forgetting squared area factor 10^-6).' },
      { step: 3, qids: ['D10'], skill: 'Rearranging H = NI / l and B = Φ / A', why: 'Isolating target magnetic variables accurately.' },
      { step: 4, qids: ['D24'], skill: 'DJJ20263 Magnetic Circuit Analysis (B, FM, H & Error Diagnosis)', why: 'Core CLO1 Topic 2 engineering application.' }
    ]
  },
  {
    id: 'PATH-T3-MOTOR',
    title: 'Topic 3.0: Three-Phase Induction Motor Speed & Slip Pathway',
    topic: 'Topic 3.0',
    chain: [
      { step: 1, qids: ['D01', 'D03'], skill: 'Order of Operations, Decimals & Percentages', why: 'Converting % slip (4% ↔ 0.04) accurately.' },
      { step: 2, qids: ['D08', 'D11'], skill: 'Algebraic Manipulation & Slip Formula Rearrangement', why: 'Transposing s = (Ns - Nr)/Ns for Nr = Ns(1 - s).' },
      { step: 3, qids: ['D25'], skill: 'DJJ20263 Synchronous Speed, Slip & Rotor Frequency', why: 'Core CLO1 Topic 3 engineering application.' }
    ]
  },
  {
    id: 'PATH-T5-LAB-SCI',
    title: 'Topic 5.0 & Engineering Science: Graphs, Units, Energy & Hydraulics Pathway',
    topic: 'Topic 5.0 / DBS10042',
    chain: [
      { step: 1, qids: ['D13', 'D14'], skill: 'Compound & Area Unit Conversions (km/h, g/cm³, cm²)', why: 'Required for kinematics, density, and fluid pressure.' },
      { step: 2, qids: ['D16'], skill: 'Multi-Variable Formula Rearrangement & Unit Check (Q = mcΔθ)', why: 'Builds disciplined Given → Unit Check → Rearrange workflow.' },
      { step: 3, qids: ['D17', 'D18'], skill: 'Reading Graph Axes, Scales & Gradient (R = ΔV/ΔI)', why: 'Directly required for Topic 5.2 V–I lab plots and v–t motion graphs.' },
      { step: 4, qids: ['D26', 'D27', 'D28'], skill: 'Motion Graphs, Mechanical Energy & Hydraulic Lift Analysis', why: 'Synthesises graphical, algebraic, and dimensional reasoning.' }
    ]
  }
];

const QUESTION_META_UPGRADE = {
  D01: { layer: 1, topicTag: 'Foundation (All Topics)', expectedTimeSec: 60, stepsCount: 3, prereqIds: [] },
  D02: { layer: 1, topicTag: 'Topic 1.0 Prereq', expectedTimeSec: 90, stepsCount: 3, prereqIds: ['D01'] },
  D03: { layer: 1, topicTag: 'Topic 1.0 Prereq', expectedTimeSec: 90, stepsCount: 3, prereqIds: ['D01'] },
  D04: { layer: 1, topicTag: 'Topic 1.0 & 2.0 Prereq', expectedTimeSec: 60, stepsCount: 1, prereqIds: [] },
  D05: { layer: 1, topicTag: 'Topic 2.0 Prereq', expectedTimeSec: 90, stepsCount: 2, prereqIds: ['D04'] },
  D06: { layer: 1, topicTag: 'Topic 2.0 Prereq', expectedTimeSec: 120, stepsCount: 3, prereqIds: ['D04', 'D05'] },
  D07: { layer: 1, topicTag: 'Topic 1.0 Prereq', expectedTimeSec: 90, stepsCount: 2, prereqIds: ['D04'] },
  D08: { layer: 1, topicTag: 'Topic 3.0 Prereq', expectedTimeSec: 90, stepsCount: 2, prereqIds: ['D01'] },
  D09: { layer: 1, topicTag: 'Topic 1.0 Prereq', expectedTimeSec: 90, stepsCount: 2, prereqIds: ['D01', 'D02'] },
  D10: { layer: 1, topicTag: 'Topic 1.0 & 2.0 Prereq', expectedTimeSec: 120, stepsCount: 3, prereqIds: ['D08'] },
  D11: { layer: 1, topicTag: 'Topic 3.0 Prereq', expectedTimeSec: 120, stepsCount: 3, prereqIds: ['D08'] },
  D12: { layer: 1, topicTag: 'Topic 1.0 & 2.0 Prereq', expectedTimeSec: 60, stepsCount: 2, prereqIds: ['D04'] },
  D13: { layer: 1, topicTag: 'DBS10042 Prereq', expectedTimeSec: 120, stepsCount: 3, prereqIds: ['D12'] },
  D14: { layer: 1, topicTag: 'Topic 2.0 Prereq', expectedTimeSec: 90, stepsCount: 2, prereqIds: ['D05', 'D12'] },
  D15: { layer: 2, topicTag: 'Topic 1.0 Concept', expectedTimeSec: 60, stepsCount: 2, prereqIds: ['D10'] },
  D16: { layer: 2, topicTag: 'DBS10042 Concept', expectedTimeSec: 120, stepsCount: 3, prereqIds: ['D04', 'D10'] },
  D17: { layer: 2, topicTag: 'Topic 5.0 Graph', expectedTimeSec: 60, stepsCount: 2, prereqIds: [] },
  D18: { layer: 2, topicTag: 'Topic 5.0 Graph', expectedTimeSec: 90, stepsCount: 3, prereqIds: ['D17'] },
  D19: { layer: 3, topicTag: 'Topic 1.0 Application', expectedTimeSec: 120, stepsCount: 3, prereqIds: ['D04', 'D07', 'D15'] },
  D20: { layer: 3, topicTag: 'Topic 1.0 Application', expectedTimeSec: 150, stepsCount: 4, prereqIds: ['D01', 'D15'] },
  D21: { layer: 3, topicTag: 'Topic 1.0 Application', expectedTimeSec: 150, stepsCount: 4, prereqIds: ['D02', 'D09', 'D15'] },
  D22: { layer: 3, topicTag: 'Topic 1.0 Analysis', expectedTimeSec: 180, stepsCount: 5, prereqIds: ['D02', 'D09', 'D20', 'D21'] },
  D23: { layer: 3, topicTag: 'Topic 1.0 Application', expectedTimeSec: 150, stepsCount: 4, prereqIds: ['D04', 'D12'] },
  D24: { layer: 3, topicTag: 'Topic 2.0 Analysis', expectedTimeSec: 180, stepsCount: 5, prereqIds: ['D05', 'D06', 'D10', 'D14'] },
  D25: { layer: 3, topicTag: 'Topic 3.0 Application', expectedTimeSec: 150, stepsCount: 4, prereqIds: ['D03', 'D11'] },
  D26: { layer: 3, topicTag: 'DBS10042 Analysis', expectedTimeSec: 150, stepsCount: 4, prereqIds: ['D17', 'D18'] },
  D27: { layer: 3, topicTag: 'DBS10042 Application', expectedTimeSec: 120, stepsCount: 3, prereqIds: ['D10'] },
  D28: { layer: 3, topicTag: 'DBS10042 Analysis', expectedTimeSec: 150, stepsCount: 4, prereqIds: ['D13', 'D10'] }
};

DIAGNOSTIC_QUESTIONS.forEach(q => {
  const m = QUESTION_META_UPGRADE[q.id];
  if (m) Object.assign(q, m);
});

/* ================= INDEPENDENT MATHEMATICAL & BLUEPRINT VERIFIER ================= */

function verifyDiagnosticBank() {
  const issues = [];
  const totalQ = DIAGNOSTIC_QUESTIONS.length;
  const totalMarks = DIAGNOSTIC_QUESTIONS.reduce((s, q) => s + q.marks, 0);
  const totalExpectedTimeSec = DIAGNOSTIC_QUESTIONS.reduce((s, q) => s + (q.expectedTimeSec || 0), 0);
  const secA = DIAGNOSTIC_QUESTIONS.filter(q => q.section === 'A').length;
  const secB = DIAGNOSTIC_QUESTIONS.filter(q => q.section === 'B').length;
  const qIdSet = new Set(DIAGNOSTIC_QUESTIONS.map(q => q.id));

  const bloom = { C1: 0, C2: 0, C3: 0, C4: 0 };
  const domains = { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0, G: 0 };
  const validTagSet = new Set(ERROR_TAGS.map(t => t.tag));

  DIAGNOSTIC_QUESTIONS.forEach(q => {
    bloom[q.bloom] = (bloom[q.bloom] || 0) + 1;
    domains[q.domain] = (domains[q.domain] || 0) + 1;
    if (!q.expectedTimeSec || q.expectedTimeSec < 30) issues.push(`${q.id}: invalid expectedTimeSec`);
    if (![1, 2, 3].includes(q.layer)) issues.push(`${q.id}: missing layer (1/2/3)`);
    (q.prereqIds || []).forEach(pid => {
      if (!qIdSet.has(pid)) issues.push(`${q.id}: unknown prereqId ${pid}`);
    });
    if (q.rubric.methodMarks + q.rubric.finalMarks !== q.marks) {
      issues.push(`${q.id}: rubric method(${q.rubric.methodMarks}) + final(${q.rubric.finalMarks}) != marks(${q.marks})`);
    }
    q.likelyErrorTags.forEach(t => {
      if (!validTagSet.has(t)) issues.push(`${q.id}: unknown error tag ${t}`);
    });
  });

  if (totalQ !== 28) issues.push(`Expected 28 questions, got ${totalQ}`);
  if (totalMarks !== 100) issues.push(`Expected 100 marks, got ${totalMarks}`);
  if (totalExpectedTimeSec !== 3120) issues.push(`Expected 3120s (52m + 8m review = 60m), got ${totalExpectedTimeSec}s`);
  if (secA !== 18 || secB !== 10) issues.push(`Expected 18:10 split, got ${secA}:${secB}`);
  if (bloom.C1 !== 4 || bloom.C2 !== 7 || bloom.C3 !== 13 || bloom.C4 !== 4) {
    issues.push(`Expected Bloom C1=4,C2=7,C3=13,C4=4, got ${JSON.stringify(bloom)}`);
  }
  Object.entries(domains).forEach(([k, v]) => {
    if (v < 2) issues.push(`Domain ${k} has fewer than 2 questions (${v})`);
  });

  // Independent second mathematical verification of every numerical answer (D01–D28)
  const exactChecks = [
    ['D01', 'ans', 18 - 4 * (5 - 8) + 6 / 2],
    ['D02', 'a', 1 / 6 + 1 / 12],
    ['D02', 'b', 1 / (1 / 6 + 1 / 12)],
    ['D03', 'a', 12.6 / 0.04],
    ['D03', 'b', (5 / (3 + 5)) * 24],
    ['D04', 'k', 3], ['D04', 'm', -3], ['D04', 'u', -6], ['D04', 'M', 6],
    ['D05', 'a_mantissa', 4.5], ['D05', 'a_exp', -4], ['D05', 'b', 3.2 * 1e4],
    ['D06', 'ans', (4e3 * 2.5e-6) / 2e-4],
    ['D07', 'a', 0.25 + 750 / 1000],
    ['D07', 'b', 150 + 0.35 * 1000],
    ['D08', 'a', 3 * 2 - 2 * 1],
    ['D08', 'b', 3 * (-4) - 2 * (-5)],
    ['D09', 'R', (6 * 12) / (6 + 12)],
    ['D10', 'l', (200 * 2) / 800],
    ['D10', 'I', Math.sqrt(100 / 4)],
    ['D11', 'R', (36 - 12) / 4],
    ['D11', 'Nr', 1500 * (1 - 0.05)],
    ['D12', 'a', 450 / 1000],
    ['D12', 'b', 2.5 * 1000],
    ['D13', 'a', (72 * 1000) / 3600],
    ['D13', 'b', (2.4 * 1e-3) / 1e-6],
    ['D14', 'a', 250 * 1e-6],
    ['D14', 'b', 4 * 1e-4],
    ['D15', 'I', 24 / 6],
    ['D16', 'Q', 42 * 1000],
    ['D16', 'm', 42000 / (4200 * 20)],
    ['D17', 'V', 25 * 0.6],
    ['D17', 'I', 10 / 25],
    ['D18', 'grad', (20 - 5) / (0.8 - 0.2)],
    ['D19', 'I', 40e-3],
    ['D19', 'R_ohm', 12 / 40e-3],
    ['D19', 'R_kohm', (12 / 40e-3) / 1000],
    ['D20', 'RT', 4 + 8 + 12],
    ['D20', 'IT', 24 / (4 + 8 + 12)],
    ['D20', 'V2', (24 / 24) * 8],
    ['D21', 'RT', 1 / (1 / 6 + 1 / 12)],
    ['D21', 'I1', 12 / 6],
    ['D21', 'I2', 12 / 12],
    ['D21', 'IT', 12 / 6 + 12 / 12],
    ['D22', 'RT', 4 + (6 * 12) / (6 + 12)],
    ['D22', 'IT', 24 / (4 + (6 * 12) / (6 + 12))],
    ['D22', 'Vp', (24 / 8) * 4],
    ['D22', 'IT_new', 24 / (4 + 6)],
    ['D23', 'P_W', 230 * 5],
    ['D23', 'P_kW', (230 * 5) / 1000],
    ['D23', 'E_kWh', ((230 * 5) / 1000) * 3],
    ['D23', 'E_MJ', ((230 * 5) / 1000) * 3 * 3.6],
    ['D24', 'B', 0.25e-3 / (500 * 1e-6)],
    ['D24', 'FM', 400 * 0.5],
    ['D24', 'H', (400 * 0.5) / 0.2],
    ['D25', 'Ns', (120 * 50) / 4],
    ['D25', 'slipPct', ((1500 - 1440) / 1500) * 100],
    ['D25', 'fr', ((1500 - 1440) / 1500) * 50],
    ['D26', 'a1', (20 - 0) / 10],
    ['D26', 'disp', 0.5 * 10 * 20 + 15 * 20 + 0.5 * 5 * 20],
    ['D26', 'a3', Math.abs((0 - 20) / (30 - 25))],
    ['D27', 'W', 1200 * 8],
    ['D27', 'P', (1200 * 8) / 6],
    ['D27', 'v', Math.sqrt((2 * 72) / 4)],
    ['D28', 'F1', 5000 * (0.02 / 0.50)],
    ['D28', 'rho', 2.7 / 0.001]
  ];

  exactChecks.forEach(([qid, key, expected]) => {
    const q = DIAGNOSTIC_QUESTIONS.find(x => x.id === qid);
    if (!q) { issues.push(`Missing question ${qid}`); return; }
    const p = q.parts.find(x => x.key === key);
    if (!p) { issues.push(`Missing part ${qid}.${key}`); return; }
    if (Math.abs(p.expectedNum - expected) > 1e-9) {
      issues.push(`${qid}.${key}: stored ${p.expectedNum} != verified ${expected}`);
    }
  });

  return { ok: issues.length === 0, totalQ, totalMarks, totalExpectedTimeSec, secA, secB, bloom, domains, issues };
}

module.exports = {
  DOMAINS,
  ERROR_TAGS,
  EFFICIENCY_PATTERNS,
  PREREQUISITE_PATHWAYS,
  INTERVENTIONS,
  DIAGNOSTIC_QUESTIONS,
  verifyDiagnosticBank
};

if (require.main === module) {
  const res = verifyDiagnosticBank();
  console.log('Diagnostic Bank Verification:', JSON.stringify(res, null, 2));
  if (!res.ok) process.exit(1);
}
