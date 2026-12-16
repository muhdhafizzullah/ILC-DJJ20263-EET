/**
 * DJJ20263 Topic-Based Mathematical & Engineering Diagnostic Banks (Topics 1.0 – 5.0)
 * Politeknik Merlimau Melaka (PMM) — Department of Mechanical Engineering (JKM)
 *
 * Each Topic Diagnostic is placed at the end of its topic and must be completed by
 * students before unlocking the next topic (Staff & Admin always bypass).
 *
 * All 5 tests follow the 3-Layer Diagnostic Architecture:
 *   Layer 1: Mathematical / Logical Prerequisites
 *   Layer 2: Engineering Concept & Diagram/Graph Interpretation
 *   Layer 3: Engineering Application & Error Diagnosis (C4)
 */

const { svgSeries, svgParallel, svgSeriesParallel } = require('./build_circuit_svgs');

const TOPIC_DIAGNOSTICS = {
  1: {
    topicNum: 1,
    code: 'TD1',
    title: 'Topic 1.0 Diagnostic Assessment: Introduction to Electrical & Electronic',
    subtitle: 'Subtopics 1.1–1.4 • SI Prefixes, Fractions/Reciprocals, Ohm\'s Law, Power, Energy & Resistor Networks',
    nextTopic: 2,
    nextUrl: 'topic2.html',
    durationMin: 20,
    totalMarks: 30,
    pathway: [
      'SI Prefixes (mA, kΩ)',
      'Fractions & Reciprocals (1/RT)',
      'Formula Rearrangement (V=IR, P=I²R)',
      'Series & Parallel Circuit Reduction',
      'Fault & Energy Analysis'
    ],
    questions: [
      {
        id: 'T1D1', num: 1, layer: 1, domain: 'B', bloom: 'C1', marks: 3, expectedTimeSec: 60,
        skill: 'SI prefix conversion for electrical quantities (mA, kΩ, kW)',
        promptHtml: '<p>Convert the following electrical measurements into base SI units:</p><p>(a) <strong>250 mA</strong> to amperes (<strong>A</strong>)<br>(b) <strong>1.8 k&Omega;</strong> to ohms (<strong>&Omega;</strong>)<br>(c) <strong>0.45 kW</strong> to watts (<strong>W</strong>)</p>',
        parts: [
          { key: 'a', label: '(a) 250 mA in A', unit: 'A', expectedNum: 0.25, tolPct: 1 },
          { key: 'b', label: '(b) 1.8 kΩ in Ω', unit: 'Ω', expectedNum: 1800, tolPct: 1 },
          { key: 'c', label: '(c) 0.45 kW in W', unit: 'W', expectedNum: 450, tolPct: 1 }
        ],
        answerSummary: '(a) 0.25 A; (b) 1800 Ohm; (c) 450 W',
        solutionHtml: '<p>250 &times; 10<sup>&minus;3</sup> = 0.25 A; 1.8 &times; 1000 = 1800 &Omega;; 0.45 &times; 1000 = 450 W.</p>',
        likelyErrorTags: ['SI_PREFIX_ERROR', 'UNIT_CONVERSION_ERROR']
      },
      {
        id: 'T1D2', num: 2, layer: 1, domain: 'A', bloom: 'C2', marks: 3, expectedTimeSec: 90,
        skill: 'Fraction addition and reciprocal inversion (parallel resistance prerequisite)',
        promptHtml: '<p>Evaluate <span class="frac"><span class="num">1</span><span class="den">4</span></span> + <span class="frac"><span class="num">1</span><span class="den">12</span></span> as a decimal (to 2 d.p. or exact), then find its <strong>reciprocal</strong>.</p>',
        parts: [
          { key: 'sum', label: 'Fraction sum (1/3 ≈ 0.333)', unit: '', expectedNum: 1 / 3, tolPct: 2 },
          { key: 'rec', label: 'Reciprocal value', unit: '', expectedNum: 3, tolPct: 1 }
        ],
        answerSummary: 'Sum = 1/3 (0.333); Reciprocal = 3',
        solutionHtml: '<p>3/12 + 1/12 = 4/12 = 1/3 (&approx; 0.333). Reciprocal = 3.</p>',
        likelyErrorTags: ['FRACTION_ERROR', 'ARITHMETIC_ERROR']
      },
      {
        id: 'T1D3', num: 3, layer: 1, domain: 'C', bloom: 'C3', marks: 3, expectedTimeSec: 90,
        skill: 'Rearranging Ohm\'s Law and power equations',
        promptHtml: '<p>(a) Rearrange <var>V = I R</var> to find <var>R</var> when <var>V</var> = 18 V and <var>I</var> = 3 A.<br>(b) Rearrange <var>P = I</var><sup>2</sup><var>R</var> to find positive <var>I</var> when <var>P</var> = 72 W and <var>R</var> = 2 &Omega;.</p>',
        parts: [
          { key: 'R', label: '(a) Resistance R', unit: 'Ω', expectedNum: 6, tolPct: 1 },
          { key: 'I', label: '(b) Current I', unit: 'A', expectedNum: 6, tolPct: 1 }
        ],
        answerSummary: '(a) R = 6 Ohm; (b) I = 6 A',
        solutionHtml: '<p>R = 18 / 3 = 6 &Omega;; I = &radic;(72 / 2) = &radic;36 = 6 A.</p>',
        likelyErrorTags: ['FORMULA_REARRANGEMENT_ERROR', 'ALGEBRA_ERROR']
      },
      {
        id: 'T1D4', num: 4, layer: 2, domain: 'E', bloom: 'C2', marks: 3, expectedTimeSec: 90,
        skill: 'AC waveform period-frequency relationship (50 Hz Malaysian grid)',
        promptHtml: '<p>Malaysia&rsquo;s TNB single-phase AC mains operates at frequency <var>f</var> = <strong>50 Hz</strong>. Using <var>T</var> = <span class="frac"><span class="num">1</span><span class="den"><var>f</var></span></span>, calculate the period <var>T</var> in seconds (<strong>s</strong>) and milliseconds (<strong>ms</strong>).</p>',
        parts: [
          { key: 'Ts', label: 'Period T in seconds', unit: 's', expectedNum: 0.02, tolPct: 1 },
          { key: 'Tms', label: 'Period T in milliseconds', unit: 'ms', expectedNum: 20, tolPct: 1 }
        ],
        answerSummary: 'T = 0.02 s = 20 ms',
        solutionHtml: '<p>T = 1 / 50 = 0.02 s = 0.02 &times; 1000 = 20 ms.</p>',
        likelyErrorTags: ['FRACTION_ERROR', 'SI_PREFIX_ERROR', 'UNIT_CONVERSION_ERROR']
      },
      {
        id: 'T1D5', num: 5, layer: 3, domain: 'G', bloom: 'C3', marks: 4, expectedTimeSec: 120,
        skill: 'Ohm\'s Law with mA prefix conversion and power calculation',
        promptHtml: '<p>An indicator lamp connected to a <strong>24 V</strong> DC supply draws <strong>80 mA</strong>. Calculate its resistance <var>R</var> (in <strong>&Omega;</strong>) and power dissipated <var>P</var> (in <strong>W</strong>).</p>',
        parts: [
          { key: 'R', label: 'Resistance R', unit: 'Ω', expectedNum: 300, tolPct: 1 },
          { key: 'P', label: 'Power P', unit: 'W', expectedNum: 1.92, tolPct: 1 }
        ],
        answerSummary: 'I = 0.08 A; R = 300 Ohm; P = 1.92 W',
        solutionHtml: '<p>I = 80 mA = 0.08 A. R = 24 / 0.08 = 300 &Omega;. P = 24 &times; 0.08 = 1.92 W.</p>',
        likelyErrorTags: ['SI_PREFIX_ERROR', 'DECIMAL_ERROR', 'UNIT_OMISSION']
      },
      {
        id: 'T1D6', num: 6, layer: 3, domain: 'G', bloom: 'C3', marks: 4, expectedTimeSec: 150,
        skill: 'Parallel resistor circuit: equivalent resistance and total current',
        diagramSvg: svgParallel({
          source: { type: 'dc', label: 'V_T = 12 V', sub: 'DC' },
          branches: [
            { type: 'R', label: 'R1', val: '4 Ω', current: 'I1' },
            { type: 'R', label: 'R2', val: '12 Ω', current: 'I2' }
          ],
          currentLabel: 'I_T',
          title: 'TOPIC 1 DIAGNOSTIC — PARALLEL CIRCUIT (T1D6)'
        }),
        promptHtml: '<p>Refer to the parallel circuit above (<var>V<sub>T</sub></var> = 12 V, <var>R<sub>1</sub></var> = 4 &Omega;, <var>R<sub>2</sub></var> = 12 &Omega;). Calculate <var>R<sub>T</sub></var> and total supply current <var>I<sub>T</sub></var>.</p>',
        parts: [
          { key: 'RT', label: 'Total resistance RT', unit: 'Ω', expectedNum: 3, tolPct: 1 },
          { key: 'IT', label: 'Total current IT', unit: 'A', expectedNum: 4, tolPct: 1 }
        ],
        answerSummary: 'RT = 3 Ohm; IT = 4 A',
        solutionHtml: '<p>RT = (4 &times; 12)/(4 + 12) = 48/16 = 3 &Omega;. IT = 12 / 3 = 4 A (or I1 = 3 A, I2 = 1 A &rArr; 4 A).</p>',
        likelyErrorTags: ['FRACTION_ERROR', 'FORMULA_SELECTION_ERROR', 'DIAGRAM_INTERPRETATION_ERROR']
      },
      {
        id: 'T1D7', num: 7, layer: 3, domain: 'G', bloom: 'C4', marks: 5, expectedTimeSec: 180,
        skill: 'Series–parallel reduction and error diagnosis',
        diagramSvg: svgSeriesParallel({
          source: { type: 'dc', label: 'V_T = 20 V', sub: 'DC' },
          seriesComps: [{ type: 'R', label: 'R1', val: '2 Ω' }],
          parallelBranches: [
            { type: 'R', label: 'R2', val: '4 Ω', current: 'I2' },
            { type: 'R', label: 'R3', val: '12 Ω', current: 'I3' }
          ],
          currentLabel: 'I_T',
          title: 'TOPIC 1 DIAGNOSTIC — SERIES–PARALLEL CIRCUIT (T1D7)'
        }),
        promptHtml: '<p>Refer to the series&ndash;parallel circuit above (<var>V<sub>T</sub></var> = 20 V, <var>R<sub>1</sub></var> = 2 &Omega;, <var>R<sub>2</sub></var> = 4 &Omega;, <var>R<sub>3</sub></var> = 12 &Omega;).</p><p>(a) Calculate total resistance <var>R<sub>T</sub></var>, total current <var>I<sub>T</sub></var>, and voltage across <var>R<sub>1</sub></var> (<var>V<sub>1</sub></var>).<br>(b) <strong>Error Diagnosis:</strong> A student added 2 + 4 + 12 = 18 &Omega;. Explain briefly in your working why this error occurred.</p>',
        parts: [
          { key: 'RT', label: 'Total resistance RT', unit: 'Ω', expectedNum: 5, tolPct: 1 },
          { key: 'IT', label: 'Total current IT', unit: 'A', expectedNum: 4, tolPct: 1 },
          { key: 'V1', label: 'Voltage drop V1', unit: 'V', expectedNum: 8, tolPct: 1 }
        ],
        answerSummary: 'Rp = 3 Ohm, RT = 5 Ohm; IT = 4 A; V1 = 8 V (R2 || R3 cannot be added in series)',
        solutionHtml: '<p>Rp = (4&times;12)/(4+12) = 3 &Omega;; RT = 2 + 3 = 5 &Omega;; IT = 20 / 5 = 4 A; V1 = 4 &times; 2 = 8 V.</p>',
        likelyErrorTags: ['DIAGRAM_INTERPRETATION_ERROR', 'CALCULATION_SEQUENCE_ERROR', 'CONCEPTUAL_ERROR']
      },
      {
        id: 'T1D8', num: 8, layer: 3, domain: 'G', bloom: 'C3', marks: 5, expectedTimeSec: 150,
        skill: 'Electrical power and energy in kWh and MJ (230 V supply)',
        promptHtml: '<p>A <strong>230 V</strong> workshop drill draws <strong>4 A</strong> and runs for <strong>2.5 hours</strong>. Calculate its power <var>P</var> (in <strong>W</strong>), energy in <strong>kWh</strong>, and energy in <strong>MJ</strong> (1 kWh = 3.6 MJ).</p>',
        parts: [
          { key: 'P', label: 'Power P in W', unit: 'W', expectedNum: 920, tolPct: 1 },
          { key: 'kWh', label: 'Energy in kWh', unit: 'kWh', expectedNum: 2.3, tolPct: 1 },
          { key: 'MJ', label: 'Energy in MJ', unit: 'MJ', expectedNum: 8.28, tolPct: 1 }
        ],
        answerSummary: 'P = 920 W (0.92 kW); E = 2.3 kWh; E = 8.28 MJ',
        solutionHtml: '<p>P = 230 &times; 4 = 920 W = 0.92 kW. E = 0.92 &times; 2.5 = 2.3 kWh. E(MJ) = 2.3 &times; 3.6 = 8.28 MJ.</p>',
        likelyErrorTags: ['SI_PREFIX_ERROR', 'UNIT_CONVERSION_ERROR', 'DECIMAL_ERROR']
      }
    ]
  },

  2: {
    topicNum: 2,
    code: 'TD2',
    title: 'Topic 2.0 Diagnostic Assessment: Electromagnetisms & Electrostatic',
    subtitle: 'Subtopics 2.1–2.4 • Scientific Notation, Area Conversions (mm²/cm²), Magnetic Circuits, L/C Energy & Transformers',
    nextTopic: 3,
    nextUrl: 'topic3.html',
    durationMin: 20,
    totalMarks: 30,
    pathway: [
      'Powers of Ten & Index Laws',
      'Linear & Area Conversion (mm²→m², cm²→m²)',
      'Rearranging B=Φ/A & H=NI/l',
      'Magnetic Circuit & Stored Energy',
      'Ideal Transformer Ratios'
    ],
    questions: [
      {
        id: 'T2D1', num: 1, layer: 1, domain: 'B', bloom: 'C2', marks: 3, expectedTimeSec: 90,
        skill: 'Laws of indices with powers of ten used in magnetic circuits',
        promptHtml: '<p>Evaluate without rounding intermediate powers of ten:</p><p class="diag-math"><span class="frac"><span class="num">6 &times; 10<sup>&minus;4</sup></span><span class="den">3 &times; 10<sup>&minus;6</sup></span></span></p>',
        parts: [{ key: 'ans', label: 'Final value', unit: '', expectedNum: 200, tolPct: 1 }],
        answerSummary: '200 (or 2 x 10^2)',
        solutionHtml: '<p>(6 / 3) &times; 10<sup>&minus;4 &minus; (&minus;6)</sup> = 2 &times; 10<sup>2</sup> = 200.</p>',
        likelyErrorTags: ['INDEX_ERROR', 'SIGN_ERROR', 'SCIENTIFIC_NOTATION_ERROR']
      },
      {
        id: 'T2D2', num: 2, layer: 1, domain: 'D', bloom: 'C3', marks: 4, expectedTimeSec: 120,
        skill: 'Linear and squared area conversions (mm → m, mm² → m², cm² → m²)',
        promptHtml: '<p>Convert the following core dimensions into SI units:</p><p>(a) Length <strong>300 mm</strong> to <strong>m</strong><br>(b) Area <strong>400 mm<sup>2</sup></strong> to <strong>m<sup>2</sup></strong><br>(c) Area <strong>5 cm<sup>2</sup></strong> to <strong>m<sup>2</sup></strong></p>',
        parts: [
          { key: 'l', label: '(a) 300 mm in m', unit: 'm', expectedNum: 0.3, tolPct: 1 },
          { key: 'a1', label: '(b) 400 mm² in m²', unit: 'm²', expectedNum: 0.0004, tolPct: 1 },
          { key: 'a2', label: '(c) 5 cm² in m²', unit: 'm²', expectedNum: 0.0005, tolPct: 1 }
        ],
        answerSummary: '(a) 0.3 m; (b) 4 x 10^-4 m^2; (c) 5 x 10^-4 m^2',
        solutionHtml: '<p>300 mm = 0.3 m; 400 &times; 10<sup>&minus;6</sup> = 0.0004 m<sup>2</sup>; 5 &times; 10<sup>&minus;4</sup> = 0.0005 m<sup>2</sup>.</p>',
        likelyErrorTags: ['UNIT_CONVERSION_ERROR', 'INDEX_ERROR']
      },
      {
        id: 'T2D3', num: 3, layer: 1, domain: 'C', bloom: 'C3', marks: 3, expectedTimeSec: 90,
        skill: 'Rearranging magnetic field intensity and flux density formulae',
        promptHtml: '<p>(a) Given <var>B = &Phi; / A</var>, calculate flux <var>&Phi;</var> (in <strong>Wb</strong>) when <var>B</var> = 0.8 T and <var>A</var> = 0.0005 m<sup>2</sup>.<br>(b) Given <var>H = N I / l</var>, find <var>N</var> when <var>H</var> = 500 At/m, <var>l</var> = 0.4 m, and <var>I</var> = 2 A.</p>',
        parts: [
          { key: 'phi', label: '(a) Flux Φ in Wb', unit: 'Wb', expectedNum: 0.0004, tolPct: 1 },
          { key: 'N', label: '(b) Number of turns N', unit: 'turns', expectedNum: 100, tolPct: 1 }
        ],
        answerSummary: '(a) Phi = 0.0004 Wb (0.4 mWb); (b) N = 100 turns',
        solutionHtml: '<p>&Phi; = B &times; A = 0.8 &times; 0.0005 = 0.0004 Wb. N = (H &times; l) / I = (500 &times; 0.4) / 2 = 100 turns.</p>',
        likelyErrorTags: ['FORMULA_REARRANGEMENT_ERROR', 'SUBSTITUTION_ERROR']
      },
      {
        id: 'T2D4', num: 4, layer: 2, domain: 'E', bloom: 'C2', marks: 3, expectedTimeSec: 90,
        skill: 'Capacitor vs Inductor series/parallel dual rule interpretation',
        promptHtml: '<p>Two capacitors <var>C<sub>1</sub></var> = <strong>20 &mu;F</strong> and <var>C<sub>2</sub></var> = <strong>30 &mu;F</strong> are connected in <strong>parallel</strong>. Calculate the total capacitance <var>C<sub>T</sub></var> in <strong>&mu;F</strong>.</p>',
        parts: [{ key: 'CT', label: 'Total parallel capacitance CT', unit: 'µF', expectedNum: 50, tolPct: 1 }],
        answerSummary: 'CT = 20 + 30 = 50 uF (parallel capacitors add directly)',
        solutionHtml: '<p>For capacitors in parallel, C<sub>T</sub> = C<sub>1</sub> + C<sub>2</sub> = 20 + 30 = 50 &mu;F.</p>',
        likelyErrorTags: ['CONCEPTUAL_ERROR', 'FORMULA_SELECTION_ERROR']
      },
      {
        id: 'T2D5', num: 5, layer: 3, domain: 'G', bloom: 'C3', marks: 4, expectedTimeSec: 150,
        skill: 'Stored energy in an inductor and capacitor (mH and μF prefixes)',
        promptHtml: '<p>(a) Calculate the energy stored in an inductor <var>W<sub>L</sub> = &frac12; L I</var><sup>2</sup> for <var>L</var> = <strong>200 mH</strong> and <var>I</var> = <strong>2 A</strong>.<br>(b) Calculate the energy stored in a capacitor <var>W<sub>C</sub> = &frac12; C V</var><sup>2</sup> for <var>C</var> = <strong>100 &mu;F</strong> and <var>V</var> = <strong>20 V</strong>.</p>',
        parts: [
          { key: 'WL', label: '(a) Inductor energy WL', unit: 'J', expectedNum: 0.4, tolPct: 1 },
          { key: 'WC', label: '(b) Capacitor energy WC', unit: 'J', expectedNum: 0.02, tolPct: 1 }
        ],
        answerSummary: 'WL = 0.4 J; WC = 0.02 J (20 mJ)',
        solutionHtml: '<p>WL = 0.5 &times; 0.2 &times; 2<sup>2</sup> = 0.4 J. WC = 0.5 &times; (100 &times; 10<sup>&minus;6</sup>) &times; 20<sup>2</sup> = 0.02 J.</p>',
        likelyErrorTags: ['SI_PREFIX_ERROR', 'CALCULATION_SEQUENCE_ERROR']
      },
      {
        id: 'T2D6', num: 6, layer: 3, domain: 'G', bloom: 'C3', marks: 4, expectedTimeSec: 150,
        skill: 'Ideal step-down transformer turns ratio and secondary current',
        promptHtml: '<p>An ideal step-down transformer has <var>N<sub>1</sub></var> = <strong>1000 turns</strong>, <var>N<sub>2</sub></var> = <strong>100 turns</strong>, primary voltage <var>V<sub>1</sub></var> = <strong>230 V</strong>, and primary current <var>I<sub>1</sub></var> = <strong>0.5 A</strong>. Calculate secondary voltage <var>V<sub>2</sub></var> and secondary current <var>I<sub>2</sub></var>.</p>',
        parts: [
          { key: 'V2', label: 'Secondary voltage V2', unit: 'V', expectedNum: 23, tolPct: 1 },
          { key: 'I2', label: 'Secondary current I2', unit: 'A', expectedNum: 5, tolPct: 1 }
        ],
        answerSummary: 'V2 = 23 V; I2 = 5 A',
        solutionHtml: '<p>V2 = 230 &times; (100 / 1000) = 23 V. Since I2/I1 = N1/N2, I2 = 0.5 &times; (1000 / 100) = 5 A.</p>',
        likelyErrorTags: ['FORMULA_REARRANGEMENT_ERROR', 'CONCEPTUAL_ERROR']
      },
      {
        id: 'T2D7', num: 7, layer: 3, domain: 'G', bloom: 'C4', marks: 5, expectedTimeSec: 180,
        skill: 'Magnetic circuit (FM, H, B, Reluctance S) with mm² conversion',
        promptHtml: '<p>An iron core has mean path <var>l</var> = <strong>250 mm</strong>, area <var>A</var> = <strong>400 mm<sup>2</sup></strong>, coil <var>N</var> = <strong>500 turns</strong>, current <var>I</var> = <strong>0.4 A</strong>, and flux <var>&Phi;</var> = <strong>0.2 mWb</strong>. Calculate:</p><p>(a) MMF <var>F<sub>M</sub></var> (At) &nbsp; (b) Field intensity <var>H</var> (At/m) &nbsp; (c) Flux density <var>B</var> (T) &nbsp; (d) Reluctance <var>S = F<sub>M</sub> / &Phi;</var> (At/Wb).</p>',
        parts: [
          { key: 'FM', label: '(a) MMF FM', unit: 'At', expectedNum: 200, tolPct: 1 },
          { key: 'H', label: '(b) Field intensity H', unit: 'At/m', expectedNum: 800, tolPct: 1 },
          { key: 'B', label: '(c) Flux density B', unit: 'T', expectedNum: 0.5, tolPct: 1 },
          { key: 'S', label: '(d) Reluctance S', unit: 'At/Wb', expectedNum: 1000000, tolPct: 1 }
        ],
        answerSummary: 'FM = 200 At; H = 800 At/m; B = 0.5 T; S = 1 x 10^6 At/Wb',
        solutionHtml: '<p>l = 0.25 m, A = 4&times;10<sup>&minus;4</sup> m<sup>2</sup>, &Phi; = 2&times;10<sup>&minus;4</sup> Wb. FM = 500&times;0.4 = 200 At; H = 200/0.25 = 800 At/m; B = 2&times;10<sup>&minus;4</sup> / 4&times;10<sup>&minus;4</sup> = 0.5 T; S = 200 / (2&times;10<sup>&minus;4</sup>) = 1 000 000 At/Wb.</p>',
        likelyErrorTags: ['UNIT_CONVERSION_ERROR', 'SI_PREFIX_ERROR', 'SCIENTIFIC_NOTATION_ERROR']
      },
      {
        id: 'T2D8', num: 8, layer: 3, domain: 'G', bloom: 'C4', marks: 4, expectedTimeSec: 120,
        skill: 'Transformer current ratio error diagnosis',
        promptHtml: '<p><strong>Error Diagnosis:</strong> In a step-down transformer (<var>V<sub>1</sub></var> = 240 V, <var>V<sub>2</sub></var> = 24 V, <var>I<sub>1</sub></var> = 1 A), a student calculated <var>I<sub>2</sub></var> = 0.1 A by assuming current drops in the same ratio as voltage.</p><p>(a) Calculate the <strong>correct</strong> secondary current <var>I<sub>2</sub></var> for an ideal transformer.<br>(b) In your working, explain using power conservation (<var>P<sub>1</sub> = P<sub>2</sub></var>) why the student&rsquo;s answer violates conservation of energy.</p>',
        parts: [{ key: 'I2', label: 'Correct secondary current I2', unit: 'A', expectedNum: 10, tolPct: 1 }],
        answerSummary: 'I2 = 10 A (V1 I1 = V2 I2 = 240 VA; stepping down voltage steps up current)',
        solutionHtml: '<p>P1 = 240 &times; 1 = 240 VA. I2 = 240 / 24 = 10 A. With 0.1 A, P2 would be only 2.4 VA (99% power lost).</p>',
        likelyErrorTags: ['CONCEPTUAL_ERROR', 'FORMULA_REARRANGEMENT_ERROR']
      }
    ]
  },

  3: {
    topicNum: 3,
    code: 'TD3',
    title: 'Topic 3.0 Diagnostic Assessment: Motor & Generator',
    subtitle: 'Subtopics 3.1–3.4 • Percentage/Decimal Conversion, Slip Rearrangement, Synchronous Speed, Rotor Frequency & Efficiency',
    nextTopic: 4,
    nextUrl: 'topic4.html',
    durationMin: 18,
    totalMarks: 25,
    pathway: [
      'Percentage ↔ Decimal Conversion',
      'Algebraic Rearrangement of Slip Formula',
      'Synchronous Speed (Ns = 120f/P)',
      'Induction Motor Slip & Rotor Frequency',
      'Efficiency & Error Diagnosis'
    ],
    questions: [
      {
        id: 'T3D1', num: 1, layer: 1, domain: 'A', bloom: 'C1', marks: 3, expectedTimeSec: 60,
        skill: 'Converting between percentage slip and decimal slip',
        promptHtml: '<p>(a) Convert <strong>3.5%</strong> to a decimal.<br>(b) Convert decimal <strong>0.06</strong> to a percentage (%).<br>(c) Calculate <strong>4% of 1500</strong>.</p>',
        parts: [
          { key: 'a', label: '(a) 3.5% as decimal', unit: '', expectedNum: 0.035, tolPct: 1 },
          { key: 'b', label: '(b) 0.06 as %', unit: '%', expectedNum: 6, tolPct: 1 },
          { key: 'c', label: '(c) 4% of 1500', unit: '', expectedNum: 60, tolPct: 1 }
        ],
        answerSummary: '(a) 0.035; (b) 6%; (c) 60',
        solutionHtml: '<p>3.5 / 100 = 0.035; 0.06 &times; 100 = 6%; 0.04 &times; 1500 = 60.</p>',
        likelyErrorTags: ['DECIMAL_ERROR', 'ARITHMETIC_ERROR']
      },
      {
        id: 'T3D2', num: 2, layer: 1, domain: 'C', bloom: 'C3', marks: 3, expectedTimeSec: 120,
        skill: 'Rearranging synchronous speed and slip formulae',
        promptHtml: '<p>(a) Rearrange <var>N<sub>s</sub> = 120f / P</var> to find the number of poles <var>P</var> when <var>f</var> = 50 Hz and <var>N<sub>s</sub></var> = 1000 rpm.<br>(b) Using <var>N<sub>r</sub> = N<sub>s</sub>(1 &minus; s)</var>, find <var>N<sub>r</sub></var> when <var>N<sub>s</sub></var> = 1000 rpm and <var>s</var> = 0.05.</p>',
        parts: [
          { key: 'P', label: '(a) Number of poles P', unit: 'poles', expectedNum: 6, tolPct: 1 },
          { key: 'Nr', label: '(b) Rotor speed Nr', unit: 'rpm', expectedNum: 950, tolPct: 1 }
        ],
        answerSummary: '(a) P = 6 poles; (b) Nr = 950 rpm',
        solutionHtml: '<p>P = (120 &times; 50) / 1000 = 6 poles. Nr = 1000 &times; (1 &minus; 0.05) = 950 rpm.</p>',
        likelyErrorTags: ['FORMULA_REARRANGEMENT_ERROR', 'CALCULATION_SEQUENCE_ERROR']
      },
      {
        id: 'T3D3', num: 3, layer: 2, domain: 'E', bloom: 'C2', marks: 3, expectedTimeSec: 90,
        skill: 'Synchronous speed calculation for a 2-pole 50 Hz motor',
        promptHtml: '<p>A <strong>2-pole</strong> three-phase AC induction motor operates from a <strong>50 Hz</strong> supply. Calculate its synchronous speed <var>N<sub>s</sub></var> in rpm.</p>',
        parts: [{ key: 'Ns', label: 'Synchronous speed Ns', unit: 'rpm', expectedNum: 3000, tolPct: 0.5 }],
        answerSummary: 'Ns = 3000 rpm',
        solutionHtml: '<p>Ns = (120 &times; 50) / 2 = 3000 rpm.</p>',
        likelyErrorTags: ['FORMULA_SELECTION_ERROR', 'SUBSTITUTION_ERROR']
      },
      {
        id: 'T3D4', num: 4, layer: 3, domain: 'G', bloom: 'C3', marks: 5, expectedTimeSec: 150,
        skill: 'Complete induction motor slip and rotor frequency analysis',
        promptHtml: '<p>A <strong>6-pole</strong>, <strong>50 Hz</strong> three-phase induction motor runs at <var>N<sub>r</sub></var> = <strong>960 rpm</strong>. Calculate:</p><p>(a) Synchronous speed <var>N<sub>s</sub></var> (rpm)<br>(b) Percentage slip <var>%s</var><br>(c) Rotor frequency <var>f<sub>r</sub> = s &times; f</var> (Hz)</p>',
        parts: [
          { key: 'Ns', label: '(a) Ns', unit: 'rpm', expectedNum: 1000, tolPct: 0.5 },
          { key: 'slip', label: '(b) % slip', unit: '%', expectedNum: 4, tolPct: 1 },
          { key: 'fr', label: '(c) Rotor frequency fr', unit: 'Hz', expectedNum: 2, tolPct: 1 }
        ],
        answerSummary: 'Ns = 1000 rpm; %s = 4%; fr = 2 Hz',
        solutionHtml: '<p>Ns = 120(50)/6 = 1000 rpm; %s = (1000 &minus; 960)/1000 &times; 100% = 4% (s = 0.04); fr = 0.04 &times; 50 = 2 Hz.</p>',
        likelyErrorTags: ['SUBSTITUTION_ERROR', 'DECIMAL_ERROR', 'UNIT_OMISSION']
      },
      {
        id: 'T3D5', num: 5, layer: 3, domain: 'G', bloom: 'C3', marks: 4, expectedTimeSec: 150,
        skill: 'Motor efficiency calculation with kW → W unit matching',
        promptHtml: '<p>An electric motor draws an electrical input power of <strong>5 kW</strong> and delivers a mechanical shaft output power of <strong>4250 W</strong>. Calculate its efficiency <var>&eta;</var> (%) and total power loss (in <strong>W</strong>).</p>',
        parts: [
          { key: 'eff', label: 'Efficiency η', unit: '%', expectedNum: 85, tolPct: 1 },
          { key: 'loss', label: 'Power loss', unit: 'W', expectedNum: 750, tolPct: 1 }
        ],
        answerSummary: 'Efficiency = 85%; Power loss = 750 W',
        solutionHtml: '<p>Pin = 5 kW = 5000 W. &eta; = (4250 / 5000) &times; 100% = 85%. Loss = 5000 &minus; 4250 = 750 W.</p>',
        likelyErrorTags: ['SI_PREFIX_ERROR', 'UNIT_CONVERSION_ERROR']
      },
      {
        id: 'T3D6', num: 6, layer: 3, domain: 'G', bloom: 'C3', marks: 3, expectedTimeSec: 120,
        skill: 'Determining new rotor speed at a specified slip',
        promptHtml: '<p>A <strong>4-pole</strong>, <strong>50 Hz</strong> induction motor operates at <strong>6%</strong> slip under heavy load. Calculate its rotor speed <var>N<sub>r</sub></var> in rpm.</p>',
        parts: [{ key: 'Nr', label: 'Rotor speed Nr', unit: 'rpm', expectedNum: 1410, tolPct: 0.5 }],
        answerSummary: 'Ns = 1500 rpm; Nr = 1500 x (1 - 0.06) = 1410 rpm',
        solutionHtml: '<p>Ns = 120(50)/4 = 1500 rpm. Nr = 1500 &times; 0.94 = 1410 rpm.</p>',
        likelyErrorTags: ['DECIMAL_ERROR', 'FORMULA_REARRANGEMENT_ERROR']
      },
      {
        id: 'T3D7', num: 7, layer: 3, domain: 'G', bloom: 'C4', marks: 4, expectedTimeSec: 150,
        skill: 'Error diagnosis in rotor frequency calculation',
        promptHtml: '<p><strong>Error Diagnosis:</strong> For an induction motor with <var>f</var> = 50 Hz and slip <strong>3%</strong>, a student calculated <var>f<sub>r</sub></var> = 3 &times; 50 = 150 Hz.</p><p>(a) Calculate the <strong>correct</strong> rotor frequency <var>f<sub>r</sub></var> in Hz.<br>(b) Explain in your working why the student&rsquo;s value (150 Hz) is physically impossible for a normal running induction motor.</p>',
        parts: [{ key: 'fr', label: 'Correct rotor frequency fr', unit: 'Hz', expectedNum: 1.5, tolPct: 1 }],
        answerSummary: 'fr = 0.03 x 50 = 1.5 Hz (student forgot to divide % slip by 100; fr must be <= 50 Hz)',
        solutionHtml: '<p>s = 3% = 0.03 &rArr; fr = 0.03 &times; 50 = 1.5 Hz. Rotor frequency during normal motoring cannot exceed supply frequency (50 Hz).</p>',
        likelyErrorTags: ['DECIMAL_ERROR', 'CONCEPTUAL_ERROR']
      }
    ]
  },

  4: {
    topicNum: 4,
    code: 'TD4',
    title: 'Topic 4.0 Diagnostic Assessment: Automation Control System',
    subtitle: 'Subtopics 4.1–4.4 • Binary Reasoning, 2ⁿ Combinations, Logic Gates, Truth Tables, Boolean Algebra & H-Bridge Control',
    nextTopic: 5,
    nextUrl: 'topic5.html',
    durationMin: 18,
    totalMarks: 25,
    pathway: [
      'Binary Logic (0/1) & 2ⁿ Combinations',
      'Basic Gates (AND, OR, NOT)',
      'Universal Gates (NAND, NOR, XOR)',
      '3-Input Boolean Expression Evaluation',
      'Truth Table Error Diagnosis'
    ],
    questions: [
      {
        id: 'T4D1', num: 1, layer: 1, domain: 'B', bloom: 'C1', marks: 3, expectedTimeSec: 60,
        skill: 'Calculating number of truth table rows using 2^n',
        promptHtml: '<p>Using <var>N</var> = 2<sup><var>n</var></sup>, determine the total number of unique input combinations in a truth table with:</p><p>(a) <var>n</var> = 2 inputs &nbsp;&nbsp; (b) <var>n</var> = 3 inputs &nbsp;&nbsp; (c) <var>n</var> = 4 inputs</p>',
        parts: [
          { key: 'n2', label: '(a) 2 inputs (2^2)', unit: 'rows', expectedNum: 4, tolPct: 0.1 },
          { key: 'n3', label: '(b) 3 inputs (2^3)', unit: 'rows', expectedNum: 8, tolPct: 0.1 },
          { key: 'n4', label: '(c) 4 inputs (2^4)', unit: 'rows', expectedNum: 16, tolPct: 0.1 }
        ],
        answerSummary: '(a) 4; (b) 8; (c) 16',
        solutionHtml: '<p>2<sup>2</sup> = 4; 2<sup>3</sup> = 8; 2<sup>4</sup> = 16.</p>',
        likelyErrorTags: ['INDEX_ERROR', 'NUMBER_SENSE_ERROR']
      },
      {
        id: 'T4D2', num: 2, layer: 1, domain: 'A', bloom: 'C2', marks: 4, expectedTimeSec: 90,
        skill: 'Evaluating basic digital gate outputs (AND, OR, NAND, XOR) for A=1, B=0',
        promptHtml: '<p>Given digital inputs <strong>A = 1</strong> and <strong>B = 0</strong>, determine the binary output (enter <strong>0</strong> or <strong>1</strong>) for:</p><p>(a) AND (<var>A &middot; B</var>) &nbsp; (b) OR (<var>A + B</var>) &nbsp; (c) NAND (<span style="text-decoration:overline;">A &middot; B</span>) &nbsp; (d) XOR (<var>A &oplus; B</var>)</p>',
        parts: [
          { key: 'and', label: '(a) AND', unit: '', expectedNum: 0, tolPct: 0.1 },
          { key: 'or', label: '(b) OR', unit: '', expectedNum: 1, tolPct: 0.1 },
          { key: 'nand', label: '(c) NAND', unit: '', expectedNum: 1, tolPct: 0.1 },
          { key: 'xor', label: '(d) XOR', unit: '', expectedNum: 1, tolPct: 0.1 }
        ],
        answerSummary: 'AND=0, OR=1, NAND=1, XOR=1',
        solutionHtml: '<p>1&middot;0 = 0; 1+0 = 1; NOT(0) = 1; 1 &oplus; 0 = 1 (inputs differ).</p>',
        likelyErrorTags: ['CONCEPTUAL_ERROR', 'NUMBER_SENSE_ERROR']
      },
      {
        id: 'T4D3', num: 3, layer: 2, domain: 'F', bloom: 'C2', marks: 3, expectedTimeSec: 90,
        skill: 'Evaluating NOR and XNOR outputs when both inputs are HIGH (A=1, B=1)',
        promptHtml: '<p>When <strong>A = 1</strong> and <strong>B = 1</strong>, find the binary output (<strong>0</strong> or <strong>1</strong>) of:</p><p>(a) NOR (<span style="text-decoration:overline;">A + B</span>) &nbsp;&nbsp; (b) XOR (<var>A &oplus; B</var>) &nbsp;&nbsp; (c) XNOR (<span style="text-decoration:overline;">A &oplus; B</span>)</p>',
        parts: [
          { key: 'nor', label: '(a) NOR', unit: '', expectedNum: 0, tolPct: 0.1 },
          { key: 'xor', label: '(b) XOR', unit: '', expectedNum: 0, tolPct: 0.1 },
          { key: 'xnor', label: '(c) XNOR', unit: '', expectedNum: 1, tolPct: 0.1 }
        ],
        answerSummary: 'NOR=0, XOR=0, XNOR=1',
        solutionHtml: '<p>OR(1,1)=1 &rArr; NOR=0; XOR(1,1)=0 (inputs equal) &rArr; XNOR=1.</p>',
        likelyErrorTags: ['CONCEPTUAL_ERROR', 'DIAGRAM_INTERPRETATION_ERROR']
      },
      {
        id: 'T4D4', num: 4, layer: 2, domain: 'C', bloom: 'C3', marks: 4, expectedTimeSec: 120,
        skill: 'Evaluating a 3-input Boolean expression Y = (A + B) · C̄',
        promptHtml: '<p>A safety interlock uses <var>Y</var> = (<var>A + B</var>) &middot; <span style="text-decoration:overline;">C</span>. Evaluate <var>Y</var> (<strong>0</strong> or <strong>1</strong>) for:</p><p>(a) A=1, B=0, C=0<br>(b) A=1, B=1, C=1<br>(c) A=0, B=0, C=0</p>',
        parts: [
          { key: 'r1', label: '(a) A=1, B=0, C=0', unit: '', expectedNum: 1, tolPct: 0.1 },
          { key: 'r2', label: '(b) A=1, B=1, C=1', unit: '', expectedNum: 0, tolPct: 0.1 },
          { key: 'r3', label: '(c) A=0, B=0, C=0', unit: '', expectedNum: 0, tolPct: 0.1 }
        ],
        answerSummary: '(a) 1; (b) 0; (c) 0',
        solutionHtml: '<p>(a) (1+0)&middot;1 = 1; (b) (1+1)&middot;0 = 0; (c) (0+0)&middot;1 = 0.</p>',
        likelyErrorTags: ['CALCULATION_SEQUENCE_ERROR', 'SUBSTITUTION_ERROR']
      },
      {
        id: 'T4D5', num: 5, layer: 3, domain: 'G', bloom: 'C3', marks: 4, expectedTimeSec: 120,
        skill: 'Counting HIGH output rows in a 3-input safety truth table',
        promptHtml: '<p>For the same 3-input safety interlock <var>Y</var> = (<var>A + B</var>) &middot; <span style="text-decoration:overline;">C</span> across all 8 input combinations (000 to 111), how many rows produce <strong>Y = 1</strong>, and how many rows produce <strong>Y = 0</strong>?</p>',
        parts: [
          { key: 'ones', label: 'Number of rows with Y = 1', unit: 'rows', expectedNum: 3, tolPct: 0.1 },
          { key: 'zeros', label: 'Number of rows with Y = 0', unit: 'rows', expectedNum: 5, tolPct: 0.1 }
        ],
        answerSummary: '3 rows give Y=1 (010, 100, 110); 5 rows give Y=0',
        solutionHtml: '<p>C must be 0 (4 rows: 000, 010, 100, 110), and (A+B)=1 excludes 000 &rArr; 3 rows give Y=1, leaving 8 &minus; 3 = 5 rows with Y=0.</p>',
        likelyErrorTags: ['CONCEPTUAL_ERROR', 'ARITHMETIC_ERROR']
      },
      {
        id: 'T4D6', num: 6, layer: 3, domain: 'G', bloom: 'C3', marks: 3, expectedTimeSec: 90,
        skill: 'Binary to decimal conversion for microcontroller / PLC registers',
        promptHtml: '<p>Convert the 4-bit binary PLC sensor status word <strong>1010<sub>2</sub></strong> to decimal, and convert decimal <strong>13<sub>10</sub></strong> to a 4-bit binary number (enter digits e.g. 1101).</p>',
        parts: [
          { key: 'dec', label: '1010 (binary) in decimal', unit: '', expectedNum: 10, tolPct: 0.1 },
          { key: 'bin', label: '13 (decimal) as 4-bit binary', unit: '', expectedNum: 1101, tolPct: 0.1 }
        ],
        answerSummary: '1010_2 = 10; 13_10 = 1101_2',
        solutionHtml: '<p>1010<sub>2</sub> = 8 + 0 + 2 + 0 = 10. 13 = 8 + 4 + 0 + 1 = 1101<sub>2</sub>.</p>',
        likelyErrorTags: ['NUMBER_SENSE_ERROR', 'INDEX_ERROR']
      },
      {
        id: 'T4D7', num: 7, layer: 3, domain: 'G', bloom: 'C4', marks: 4, expectedTimeSec: 150,
        skill: 'Error diagnosis in De Morgan\'s Law / active-low safety logic',
        promptHtml: '<p><strong>Error Diagnosis:</strong> A student claims that <span style="text-decoration:overline;">A + B</span> (NOR) gives the exact same output as <span style="text-decoration:overline;">A</span> + <span style="text-decoration:overline;">B</span> when <strong>A = 1</strong> and <strong>B = 0</strong>.</p><p>(a) Compute <span style="text-decoration:overline;">A + B</span> for A=1, B=0 (0 or 1).<br>(b) Compute <span style="text-decoration:overline;">A</span> + <span style="text-decoration:overline;">B</span> for A=1, B=0 (0 or 1).<br>(c) State the correct De Morgan equivalent in your working.</p>',
        parts: [
          { key: 'nor', label: '(a) NOT(A + B)', unit: '', expectedNum: 0, tolPct: 0.1 },
          { key: 'split', label: '(b) NOT(A) + NOT(B)', unit: '', expectedNum: 1, tolPct: 0.1 }
        ],
        answerSummary: 'NOT(A+B) = 0, whereas NOT(A)+NOT(B) = 1; correct De Morgan law: NOT(A+B) = NOT(A) · NOT(B)',
        solutionHtml: '<p>NOT(1+0) = NOT(1) = 0. NOT(1)+NOT(0) = 0+1 = 1. By De Morgan&rsquo;s Law, <span style="text-decoration:overline;">A + B</span> = <span style="text-decoration:overline;">A</span> &middot; <span style="text-decoration:overline;">B</span>.</p>',
        likelyErrorTags: ['CONCEPTUAL_ERROR', 'ALGEBRA_ERROR']
      }
    ]
  },

  5: {
    topicNum: 5,
    code: 'TD5',
    title: 'Topic 5.0 Diagnostic Assessment: Practical & Laboratory Skills',
    subtitle: 'Subtopics 5.1–5.3 • Resistor Tolerance, Oscilloscope Scales, V–I Graph Gradient, Percentage Error & Lab Safety',
    nextTopic: null,
    nextUrl: 'index.html',
    durationMin: 18,
    totalMarks: 25,
    pathway: [
      'Percentage & Absolute Value Fluency',
      'Instrument Scale Reading (DMM / Oscilloscope)',
      'V–I Graph Gradient (R = ΔV/ΔI)',
      'Percentage Error & Tolerance Verification',
      'Laboratory Error Diagnosis'
    ],
    questions: [
      {
        id: 'T5D1', num: 1, layer: 1, domain: 'A', bloom: 'C2', marks: 3, expectedTimeSec: 90,
        skill: 'Resistor tolerance range calculation (±5% gold band)',
        promptHtml: '<p>A carbon-film resistor has a nominal value of <strong>200 &Omega; &plusmn; 5%</strong>. Calculate:</p><p>(a) The tolerance amount in ohms (<strong>&Omega;</strong>)<br>(b) Minimum acceptable resistance (<strong>&Omega;</strong>)<br>(c) Maximum acceptable resistance (<strong>&Omega;</strong>)</p>',
        parts: [
          { key: 'tol', label: '(a) ±5% tolerance in Ω', unit: 'Ω', expectedNum: 10, tolPct: 1 },
          { key: 'min', label: '(b) Minimum value', unit: 'Ω', expectedNum: 190, tolPct: 1 },
          { key: 'max', label: '(c) Maximum value', unit: 'Ω', expectedNum: 210, tolPct: 1 }
        ],
        answerSummary: 'Tolerance = 10 Ohm; Range = 190 Ohm to 210 Ohm',
        solutionHtml: '<p>5% of 200 = 10 &Omega;. Min = 200 &minus; 10 = 190 &Omega;; Max = 200 + 10 = 210 &Omega;.</p>',
        likelyErrorTags: ['DECIMAL_ERROR', 'ARITHMETIC_ERROR']
      },
      {
        id: 'T5D2', num: 2, layer: 2, domain: 'F', bloom: 'C3', marks: 4, expectedTimeSec: 120,
        skill: 'Reading oscilloscope vertical & horizontal divisions (V/div, time/div)',
        promptHtml: '<p>On an oscilloscope screen, a sine wave has a peak height of <strong>3.0 divisions</strong> above the centre line (setting: <strong>5 V/div</strong>) and one complete cycle spans <strong>4.0 horizontal divisions</strong> (setting: <strong>5 ms/div</strong>). Calculate:</p><p>(a) Peak voltage <var>V<sub>p</sub></var> (in <strong>V</strong>)<br>(b) Period <var>T</var> (in <strong>ms</strong>)<br>(c) Signal frequency <var>f = 1 / T</var> (in <strong>Hz</strong>)</p>',
        parts: [
          { key: 'Vp', label: '(a) Peak voltage Vp', unit: 'V', expectedNum: 15, tolPct: 1 },
          { key: 'Tms', label: '(b) Period T in ms', unit: 'ms', expectedNum: 20, tolPct: 1 },
          { key: 'f', label: '(c) Frequency f in Hz', unit: 'Hz', expectedNum: 50, tolPct: 1 }
        ],
        answerSummary: 'Vp = 15 V; T = 20 ms (0.02 s); f = 50 Hz',
        solutionHtml: '<p>Vp = 3.0 &times; 5 = 15 V; T = 4.0 &times; 5 ms = 20 ms = 0.02 s; f = 1 / 0.02 = 50 Hz.</p>',
        likelyErrorTags: ['GRAPH_INTERPRETATION_ERROR', 'SI_PREFIX_ERROR', 'UNIT_CONVERSION_ERROR']
      },
      {
        id: 'T5D3', num: 3, layer: 2, domain: 'F', bloom: 'C3', marks: 4, expectedTimeSec: 120,
        skill: 'V–I experimental graph gradient calculation (R = ΔV / ΔI)',
        promptHtml: '<p>From a lab V&ndash;I best-fit line, two points on the line are <strong>(0.10 A, 4.0 V)</strong> and <strong>(0.50 A, 20.0 V)</strong>. Calculate the experimental resistance <var>R<sub>exp</sub> = &Delta;V / &Delta;I</var> in <strong>&Omega;</strong>.</p>',
        parts: [{ key: 'Rexp', label: 'Experimental resistance Rexp', unit: 'Ω', expectedNum: 40, tolPct: 1 }],
        answerSummary: 'Rexp = (20 - 4) / (0.50 - 0.10) = 16 / 0.40 = 40 Ohm',
        solutionHtml: '<p>Gradient = (20.0 &minus; 4.0) / (0.50 &minus; 0.10) = 16.0 / 0.40 = 40 &Omega;.</p>',
        likelyErrorTags: ['GRAPH_INTERPRETATION_ERROR', 'DECIMAL_ERROR']
      },
      {
        id: 'T5D4', num: 4, layer: 3, domain: 'G', bloom: 'C3', marks: 4, expectedTimeSec: 120,
        skill: 'Percentage error calculation between measured and theoretical values',
        promptHtml: '<p>In a lab experiment, the theoretical current is <strong>2.00 A</strong> and the DMM measured current is <strong>1.92 A</strong>. Calculate the percentage error using <var>%Error</var> = <span class="frac"><span class="num">|<var>Measured</var> &minus; <var>Theoretical</var>|</span><span class="den"><var>Theoretical</var></span></span> &times; 100%.</p>',
        parts: [{ key: 'err', label: 'Percentage error', unit: '%', expectedNum: 4, tolPct: 1 }],
        answerSummary: '4%',
        solutionHtml: '<p>|1.92 &minus; 2.00| / 2.00 &times; 100% = (0.08 / 2.00) &times; 100% = 4%.</p>',
        likelyErrorTags: ['SIGN_ERROR', 'DECIMAL_ERROR', 'SUBSTITUTION_ERROR']
      },
      {
        id: 'T5D5', num: 5, layer: 3, domain: 'G', bloom: 'C3', marks: 3, expectedTimeSec: 90,
        skill: 'Workshop protection & current-rating check (MS IEC 60364)',
        promptHtml: '<p>A single-phase <strong>230 V</strong> workshop bench socket supplies a <strong>2300 W</strong> resistive load. Calculate the load current <var>I</var> (in <strong>A</strong>). Would a <strong>13 A</strong> plug fuse blow under normal operation? (Enter <strong>0</strong> for No, <strong>1</strong> for Yes.)</p>',
        parts: [
          { key: 'I', label: 'Load current I', unit: 'A', expectedNum: 10, tolPct: 1 },
          { key: 'blow', label: 'Will 13 A fuse blow? (0=No, 1=Yes)', unit: '', expectedNum: 0, tolPct: 0.1 }
        ],
        answerSummary: 'I = 10 A; Fuse will NOT blow (0)',
        solutionHtml: '<p>I = P / V = 2300 / 230 = 10 A &lt; 13 A &rArr; fuse operates safely without blowing.</p>',
        likelyErrorTags: ['FORMULA_SELECTION_ERROR', 'CONCEPTUAL_ERROR']
      },
      {
        id: 'T5D6', num: 6, layer: 3, domain: 'G', bloom: 'C3', marks: 3, expectedTimeSec: 90,
        skill: 'Interpreting DMM resistance measurement in mA / kΩ range',
        promptHtml: '<p>A student measures a resistor with a DMM set to the <strong>20 k&Omega;</strong> range and reads <strong>0.47</strong>. What is the resistance in ohms (<strong>&Omega;</strong>)?</p>',
        parts: [{ key: 'R', label: 'Resistance in Ω', unit: 'Ω', expectedNum: 470, tolPct: 1 }],
        answerSummary: '0.47 kOhm = 470 Ohm',
        solutionHtml: '<p>On the k&Omega; range, 0.47 means 0.47 k&Omega; = 0.47 &times; 1000 = 470 &Omega;.</p>',
        likelyErrorTags: ['SI_PREFIX_ERROR', 'UNIT_CONVERSION_ERROR']
      },
      {
        id: 'T5D7', num: 7, layer: 3, domain: 'G', bloom: 'C4', marks: 4, expectedTimeSec: 150,
        skill: 'Laboratory percentage-error formula diagnosis',
        promptHtml: '<p><strong>Error Diagnosis:</strong> A student measured <var>R<sub>exp</sub></var> = <strong>250 &Omega;</strong> against a theoretical resistor value of <strong>200 &Omega;</strong>, and wrote: <var>%Error</var> = (50 / 250) &times; 100% = 20%.</p><p>(a) Calculate the <strong>correct</strong> percentage error (%).<br>(b) Explain in your working what mistake the student made in the denominator.</p>',
        parts: [{ key: 'err', label: 'Correct percentage error', unit: '%', expectedNum: 25, tolPct: 1 }],
        answerSummary: '25% (denominator must be Theoretical = 200 Ohm, not Measured = 250 Ohm)',
        solutionHtml: '<p>|250 &minus; 200| / 200 &times; 100% = (50 / 200) &times; 100% = 25%.</p>',
        likelyErrorTags: ['SUBSTITUTION_ERROR', 'CONCEPTUAL_ERROR']
      }
    ]
  }
};

function verifyTopicDiagnosticBanks() {
  const issues = [];
  let totalQuestions = 0;
  Object.values(TOPIC_DIAGNOSTICS).forEach(td => {
    const sumMarks = td.questions.reduce((s, q) => s + q.marks, 0);
    const sumSec = td.questions.reduce((s, q) => s + q.expectedTimeSec, 0);
    totalQuestions += td.questions.length;
    if (sumMarks !== td.totalMarks) issues.push(`Topic ${td.topicNum}: marks sum ${sumMarks} != ${td.totalMarks}`);
    if (sumSec > td.durationMin * 60) issues.push(`Topic ${td.topicNum}: expected time ${sumSec}s exceeds duration ${td.durationMin * 60}s`);
  });

  // Independent math verification across all 5 topic banks
  const checks = [
    [1, 'T1D1', 'a', 250e-3], [1, 'T1D1', 'b', 1.8 * 1000], [1, 'T1D1', 'c', 0.45 * 1000],
    [1, 'T1D2', 'sum', 1 / 4 + 1 / 12], [1, 'T1D2', 'rec', 1 / (1 / 4 + 1 / 12)],
    [1, 'T1D3', 'R', 18 / 3], [1, 'T1D3', 'I', Math.sqrt(72 / 2)],
    [1, 'T1D4', 'Ts', 1 / 50], [1, 'T1D4', 'Tms', 1000 / 50],
    [1, 'T1D5', 'R', 24 / 0.08], [1, 'T1D5', 'P', 24 * 0.08],
    [1, 'T1D6', 'RT', (4 * 12) / (4 + 12)], [1, 'T1D6', 'IT', 12 / 3],
    [1, 'T1D7', 'RT', 2 + 3], [1, 'T1D7', 'IT', 20 / 5], [1, 'T1D7', 'V1', 4 * 2],
    [1, 'T1D8', 'P', 230 * 4], [1, 'T1D8', 'kWh', 0.92 * 2.5], [1, 'T1D8', 'MJ', 2.3 * 3.6],
    [2, 'T2D1', 'ans', 6e-4 / 3e-6],
    [2, 'T2D2', 'l', 0.3], [2, 'T2D2', 'a1', 400e-6], [2, 'T2D2', 'a2', 5e-4],
    [2, 'T2D3', 'phi', 0.8 * 0.0005], [2, 'T2D3', 'N', (500 * 0.4) / 2],
    [2, 'T2D4', 'CT', 20 + 30],
    [2, 'T2D5', 'WL', 0.5 * 0.2 * 4], [2, 'T2D5', 'WC', 0.5 * 100e-6 * 400],
    [2, 'T2D6', 'V2', 230 * 0.1], [2, 'T2D6', 'I2', 0.5 * 10],
    [2, 'T2D7', 'FM', 500 * 0.4], [2, 'T2D7', 'H', 200 / 0.25], [2, 'T2D7', 'B', 0.2e-3 / 400e-6], [2, 'T2D7', 'S', 200 / 0.2e-3],
    [2, 'T2D8', 'I2', 240 / 24],
    [3, 'T3D1', 'a', 0.035], [3, 'T3D1', 'b', 6], [3, 'T3D1', 'c', 60],
    [3, 'T3D2', 'P', (120 * 50) / 1000], [3, 'T3D2', 'Nr', 1000 * 0.95],
    [3, 'T3D3', 'Ns', (120 * 50) / 2],
    [3, 'T3D4', 'Ns', 1000], [3, 'T3D4', 'slip', ((1000 - 960) / 1000) * 100], [3, 'T3D4', 'fr', 0.04 * 50],
    [3, 'T3D5', 'eff', (4250 / 5000) * 100], [3, 'T3D5', 'loss', 5000 - 4250],
    [3, 'T3D6', 'Nr', 1500 * 0.94],
    [3, 'T3D7', 'fr', 0.03 * 50],
    [4, 'T4D1', 'n2', 4], [4, 'T4D1', 'n3', 8], [4, 'T4D1', 'n4', 16],
    [4, 'T4D2', 'and', 0], [4, 'T4D2', 'or', 1], [4, 'T4D2', 'nand', 1], [4, 'T4D2', 'xor', 1],
    [4, 'T4D3', 'nor', 0], [4, 'T4D3', 'xor', 0], [4, 'T4D3', 'xnor', 1],
    [4, 'T4D4', 'r1', 1], [4, 'T4D4', 'r2', 0], [4, 'T4D4', 'r3', 0],
    [4, 'T4D5', 'ones', 3], [4, 'T4D5', 'zeros', 5],
    [4, 'T4D6', 'dec', 10], [4, 'T4D6', 'bin', 1101],
    [4, 'T4D7', 'nor', 0], [4, 'T4D7', 'split', 1],
    [5, 'T5D1', 'tol', 10], [5, 'T5D1', 'min', 190], [5, 'T5D1', 'max', 210],
    [5, 'T5D2', 'Vp', 15], [5, 'T5D2', 'Tms', 20], [5, 'T5D2', 'f', 50],
    [5, 'T5D3', 'Rexp', (20 - 4) / (0.5 - 0.1)],
    [5, 'T5D4', 'err', (Math.abs(1.92 - 2) / 2) * 100],
    [5, 'T5D5', 'I', 2300 / 230], [5, 'T5D5', 'blow', 0],
    [5, 'T5D6', 'R', 470],
    [5, 'T5D7', 'err', (50 / 200) * 100]
  ];

  checks.forEach(([t, qid, key, exp]) => {
    const q = TOPIC_DIAGNOSTICS[t].questions.find(x => x.id === qid);
    if (!q) { issues.push(`Missing ${qid}`); return; }
    const p = q.parts.find(x => x.key === key);
    if (!p) { issues.push(`Missing ${qid}.${key}`); return; }
    if (Math.abs(p.expectedNum - exp) > 1e-6) issues.push(`${qid}.${key}: ${p.expectedNum} != ${exp}`);
  });

  return { ok: issues.length === 0, topics: 5, totalQuestions, issues };
}

module.exports = { TOPIC_DIAGNOSTICS, verifyTopicDiagnosticBanks };

if (require.main === module) {
  const res = verifyTopicDiagnosticBanks();
  console.log('Topic Diagnostic Banks Verification:', JSON.stringify(res, null, 2));
  if (!res.ok) process.exit(1);
}
