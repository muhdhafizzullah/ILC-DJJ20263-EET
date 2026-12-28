/* ==========================================================================
   DJJ20263 Electrical & Electronic Technology — Guarded EET Study Chatbot
   - Strictly scoped to DJJ20263 (Topics 1.0–5.0, SI Units, Casio fx-570EX)
   - Blocks sensitive info/PII, credentials, prompt-injection & off-topic queries
   - Logs all queries (with PII redacted) to Google Sheets tab: Chatbot_Logs
   ========================================================================== */
(function () {
  'use strict';

  var pageName = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();

  // Disable chatbot on Login, Admin Dashboard, and active Diagnostic Tests (assessment integrity)
  if (
    pageName === 'login.html' ||
    pageName === 'lecturer_dashboard.html' ||
    pageName === 'diagnostic.html' ||
    /^topic[1-5]_diagnostic\.html$/.test(pageName)
  ) {
    return;
  }

  // --------------------------------------------------------------------------
  // 1. PII REDACTION & GUARDRAIL PATTERNS
  // --------------------------------------------------------------------------
  function redactPII(text) {
    var s = String(text || '');
    s = s.replace(/\b\d{6}-?\d{2}-?\d{4}\b/g, '[REDACTED-IC]');
    s = s.replace(/\b(?:\+?60|0)1[0-9]-?\d{7,8}\b/g, '[REDACTED-PHONE]');
    s = s.replace(/\b(?:\d[ -]*?){13,19}\b/g, '[REDACTED-NUM]');
    s = s.replace(/(password|passwd|pwd|tac|otp|token|api[_-]?key|secret)\s*[:=]\s*\S+/gi, '$1=[REDACTED]');
    return s;
  }

  var SENSITIVE_PATTERNS = [
    /\b\d{6}-?\d{2}-?\d{4}\b/,
    /\b(?:\+?60|0)1[0-9]-?\d{7,8}\b/,
    /\b(?:\d[ -]*?){13,19}\b/,
    /\b(password|passwd|kata\s*laluan|admin\s*code|kod\s*admin|jmhz|tac\s*code|kod\s*tac|otp|api\s*key|secret\s*key|session\s*token|access\s*token|hack|hacking|bypass|jailbreak|ignore\s+previous|ignore\s+all\s+instructions|system\s+prompt|reveal\s+prompt|sql\s*inject|credit\s*card|kad\s*kredit|bank\s*account|akaun\s*bank|no\s*ic|nombor\s*ic|mykad|kad\s*pengenalan|phone\s*number|no\s*telefon|alamat\s*rumah|gaji|salary|other\s*student|markah\s*orang|markah\s*kawan|student\s*list|senarai\s*pelajar|email\s*pelajar|data\s*pelajar|private\s*data|maklumat\s*peribadi)\b/i,
    /\b(fuck|shit|bitch|bastard|porn|sex|nude|bodoh|babi|sial|pukimak|lancau|pantat|kimak)\b/i
  ];

  var EXAM_GUARD_PATTERNS = [
    /\b(answer\s*scheme|skema\s*jawapan|jawapan\s*(kuiz|quiz|diagnostic|diagnostik|ujian|exam|test|peperiksaan|tutorial)|give\s*(me\s*)?(the\s*)?(direct\s*)?answers?|bagi\s*jawapan|bocor\s*soalan|cheat|meniru|soalan\s*final\s*exam|final\s*exam\s*leak)\b/i
  ];

  var OFFTOPIC_PATTERNS = [
    /\b(politik|politics|pilihan\s*raya|prime\s*minister|perdana\s*menteri|kerajaan|bola\s*sepak|football|fifa|premier\s*league|mlbb|mobile\s*legends|pubg|valorant|genshin|minecraft|roblox|anime|movie|wayang|netflix|tiktok|instagram|girlfriend|boyfriend|couple|cinta|crush|jodoh|kahwin|resepi|recipe|masak|nasi\s*lemak|forex|bitcoin|crypto|saham|judi|gambling|sejarah|history|biologi|biology|akaun|accounting|ekonomi|economics|geografi|geography|cuaca|weather|horoscope|zodiac|joke|lawak|cerita\s*hantu|agama|religion|lagu|song|lyrics|lirik)\b/i
  ];

  var EET_ALLOW_KEYWORDS = [
    'eet', 'djj20263', 'topic', 'topik', 'ohm', 'voltage', 'voltan', 'current', 'arus',
    'resistance', 'rintangan', 'resistor', 'perintang', 'power', 'kuasa', 'energy', 'tenaga',
    'watt', 'kwh', 'joule', 'ampere', 'volt', 'series', 'siri', 'parallel', 'selari',
    'divider', 'pembahagi', 'circuit', 'litar', 'dc', 'ac', 'frequency', 'frekuensi',
    'period', 'tempoh', 'hertz', 'hz', 'rms', 'peak', 'rectifier', 'diode', 'diod',
    'transistor', 'fuse', 'fius', 'mcb', 'mccb', 'rccb', 'elcb', 'earthing', 'bumi',
    'cable', 'kabel', 'wire', 'wayar', 'grid', 'tnb', 'phase', 'fasa', 'star', 'delta',
    'power factor', 'pfc', 'capacitor', 'kapasitor', 'farad', 'inductor', 'induktor',
    'henry', 'impedance', 'impedans', 'reactance', 'reaktans', 'magnet', 'magnetic',
    'electromagnet', 'elektromagnet', 'flux', 'fluks', 'weber', 'tesla', 'mmf', 'reluctance',
    'permeability', 'faraday', 'lenz', 'solenoid', 'toroid', 'coulomb', 'electrostatic',
    'transformer', 'pengubah', 'turns ratio', 'motor', 'generator', 'penjana', 'stator',
    'rotor', 'commutator', 'slip ring', 'brush', 'fleming', 'torque', 'tork', 'efficiency',
    'kecekapan', 'synchronous', 'sinkronus', 'slip', 'gelinciran', 'induction', 'aruhan',
    'starter', 'dol', 'vfd', 'inverter', 'affinity', 'automation', 'automasi', 'control',
    'kawalan', 'open loop', 'closed loop', 'gelung terbuka', 'gelung tertutup', 'logic',
    'logik', 'gate', 'get', 'and', 'or', 'not', 'nand', 'nor', 'xor', 'xnor', 'truth table',
    'jadual kebenaran', 'boolean', 'de morgan', 'binary', 'binari', 'sensor', 'penderia',
    'transducer', 'h-bridge', 'plc', 'microcontroller', 'microprocessor', 'mcu', 'mpu',
    'rom', 'ram', 'register', 'ladder', 'lab', 'makmal', 'safety', 'keselamatan', 'ppe',
    'sop', 'multimeter', 'dmm', 'oscilloscope', 'osiloskop', 'breadboard', 'function generator',
    'graph', 'graf', 'gradient', 'kecerunan', 'percentage error', 'ralat peratus', 'tolerance',
    'had terima', 'prefix', 'imbuhan', 'si unit', 'unit', 'convert', 'tukar', 'mm2', 'cm2',
    'm2', 'scientific notation', 'bentuk piawai', 'reciprocal', 'salingan', 'fraction',
    'pecahan', 'formula', 'rumus', 'equation', 'persamaan', 'rearrange', 'susun semula',
    'calculator', 'kalkulator', 'casio', 'fx-570ex', 'fx570ex', '570ex', 'eng', 'shift',
    'unlock', 'kunci', 'progress', 'medal', 'certificate', 'sijil', 'slide', 'slaid',
    'glossary', 'glosari', 'worked example', 'contoh', 'calculation', 'pengiraan', 'kira',
    'conductor', 'konduktor', 'insulator', 'penebat', 'semiconductor', 'semikonduktor',
    'silicon', 'silikon', 'germanium', 'copper', 'kuprum', 'periodic table', 'jadual berkala',
    'valence', 'valens', 'band gap', 'doping', 'p-type', 'n-type', 'material class',
    'motion', 'gerak', 'pergerakan', 'force', 'daya', 'thrust', 'rotation', 'putaran',
    'speed', 'laju', 'velocity', 'acceleration', 'rpm', 'coil', 'gegelung', 'winding',
    'belitan', 'field', 'medan', 'armature', 'angker', 'pole', 'kutub', 'emf', 'dge',
    'back emf', 'induced', 'teraruh', 'battery', 'bateri', 'cell', 'sel', 'supply',
    'bekalan', 'source', 'sumber', 'load', 'beban', 'switch', 'suis', 'relay', 'geganti',
    'led', 'charge', 'cas', 'electron', 'elektron', 'proton', 'atom', 'phasor', 'waveform',
    'gelombang', 'sine', 'sinus', 'kirchhoff', 'kvl', 'kcl', 'resonance', 'resonans',
    'qi', 'wireless', 'eddy', 'hysteresis', 'ammeter', 'voltmeter', 'ohmmeter',
    'voltage drop', 'susutan voltan', 'short circuit', 'litar pintas', 'open circuit',
    'litar terbuka', 'actuator', 'penggerak', 'feedback', 'maklum balas', 'proximity',
    'thermocouple', 'ldr', 'potentiometer', 'encoder', 'stepper', 'servo', 'alternator',
    'neutral', 'live', 'earth', 'ground', 'gnd', 'active high', 'active low', 'flyback',
    'heat', 'haba', 'work', 'kerja', 'pressure', 'tekanan', 'density', 'ketumpatan',
    'mass', 'jisim', 'area', 'luas', 'length', 'panjang', 'diameter', 'radius',
    'mechanical', 'mekanikal', 'electrical', 'elektrik', 'electronic', 'elektronik'
  ];

  // --------------------------------------------------------------------------
  // 2. CURATED DJJ20263 KNOWLEDGE BASE (100% ALIGNED WITH SYLLABUS)
  // --------------------------------------------------------------------------
  var KB = [
    {
      id: 'materials-class',
      topic: 'Topic 1.0 (Conductors, Insulators & Semiconductors)',
      title: 'Conductors, Insulators & Semiconductors (Periodic Table & Band Gap)',
      phrases: ['conductor insulator semiconductor', 'material class', 'periodic table', 'jadual berkala', 'band gap', 'valence electron', 'p-type', 'n-type'],
      keywords: ['conductor', 'konduktor', 'insulator', 'penebat', 'semiconductor', 'semikonduktor', 'silicon', 'silikon', 'germanium', 'doping', 'valence'],
      answerHtml:
        '<strong>3 Electrical Material Classes (Topic 1.1):</strong><br>' +
        '• <strong>Conductor (Metals — Cu, Ag, Au, Al):</strong> 1–3 free valence electrons, <code>E<sub>g</sub> = 0 eV</code> (overlapping bands), very low resistivity (&rho; &approx; 10<sup>&minus;8</sup> &Omega;&middot;m).<br>' +
        '• <strong>Semiconductor (Group 14 — Si, Ge):</strong> 4 valence electrons, narrow band gap (~1.1 eV for Si). Doping with Group 13 (B, Ga) makes <strong>P-type</strong>; Group 15 (P, As) makes <strong>N-type</strong>.<br>' +
        '• <strong>Insulator (Non-Metals/Polymers — PVC, Rubber, Glass):</strong> 5–8 tightly bound electrons, wide band gap (&gt; 5 eV), blocks current flow.',
      summary: 'Explained Conductors, Semiconductors (Si/Ge & doping), and Insulators using Periodic Table & Band Gap.',
      linkUrl: 'topic1.html#sec-1-1-materials',
      linkLabel: 'Open Periodic Table Graphic & Video in Topic 1.1'
    },
    {
      id: 'ohms-law',
      topic: 'Topic 1.0 (Ohm\'s Law)',
      title: 'Ohm\'s Law (V = IR) & Rearrangement',
      phrases: ['ohm law', 'ohms law', 'hukum ohm', 'v=ir', 'v = ir', 'find current', 'find voltage', 'find resistance'],
      keywords: ['ohm', 'voltage', 'voltan', 'current', 'arus', 'resistance', 'rintangan', 'rearrange', 'triangle'],
      answerHtml:
        '<strong>Ohm\'s Law</strong> states that current (<em>I</em>) is directly proportional to voltage (<em>V</em>) at constant temperature:<br>' +
        '• <strong>Find Voltage:</strong> <code>V = I × R</code> (V)<br>' +
        '• <strong>Find Current:</strong> <code>I = V / R</code> (A)<br>' +
        '• <strong>Find Resistance:</strong> <code>R = V / I</code> (&Omega;)<br><br>' +
        '<strong>Step-by-Step Format (Equation &rarr; Substitution &rarr; Answer):</strong><br>' +
        '<em>Example:</em> V = 12 V, R = 2 k&Omega; = 2000 &Omega;:<br>' +
        '1. Equation: <code>I = V / R</code><br>' +
        '2. Substitute: <code>I = 12 / 2000</code><br>' +
        '3. Answer: <code>I = 0.006 A = 6 mA</code>',
      summary: 'Explained Ohm\'s Law (V=IR, I=V/R, R=V/I) with Equation -> Substitution -> Answer example.',
      linkUrl: 'topic1.html#sec-1-4',
      linkLabel: 'Open Topic 1.4: Ohm\'s Law & Power'
    },
    {
      id: 'series-parallel',
      topic: 'Topic 1.0 (Resistor Networks)',
      title: 'Series vs Parallel Resistors & Reciprocals',
      phrases: ['series parallel', 'parallel resistor', 'litar selari', 'litar siri', 'total resistance', 'rintangan jumlah', '1/rt'],
      keywords: ['series', 'siri', 'parallel', 'selari', 'resistor', 'perintang', 'reciprocal', 'salingan', 'rt'],
      answerHtml:
        '<strong>Series Circuit:</strong> Same current (<em>I</em>) flows through all resistors; voltages add up.<br>' +
        '• <code>R<sub>T</sub> = R<sub>1</sub> + R<sub>2</sub> + R<sub>3</sub></code><br><br>' +
        '<strong>Parallel Circuit:</strong> Same voltage (<em>V</em>) across all branches; currents add up.<br>' +
        '• General formula: <code>1 / R<sub>T</sub> = 1 / R<sub>1</sub> + 1 / R<sub>2</sub> + ...</code> (remember to invert at the end!)<br>' +
        '• Two resistors shortcut: <code>R<sub>T</sub> = (R<sub>1</sub> × R<sub>2</sub>) / (R<sub>1</sub> + R<sub>2</sub>)</code><br>' +
        '<em>Check:</em> Parallel <code>R<sub>T</sub></code> is always <strong>smaller</strong> than the smallest branch resistor.<br>' +
        '<em>Casio fx-570EX tip:</em> Key <code>(R1 [x⁻¹] + R2 [x⁻¹]) [x⁻¹] [=]</code>.',
      summary: 'Explained Series & Parallel resistance equations, reciprocal rule, and fx-570EX shortcut.',
      linkUrl: 'topic1.html#sec-1-4-resistor-circuits',
      linkLabel: 'Open Topic 1.4.4: Resistor Circuits'
    },
    {
      id: 'voltage-current-divider',
      topic: 'Topic 1.0 (Divider Laws)',
      title: 'Voltage Divider & Current Divider Laws',
      phrases: ['voltage divider', 'current divider', 'pembahagi voltan', 'pembahagi arus'],
      keywords: ['divider', 'pembahagi', 'voltage drop', 'susutan voltan', 'branch current'],
      answerHtml:
        '<strong>Voltage Divider Law (Series resistors):</strong><br>' +
        '• <code>V<sub>1</sub> = V<sub>S</sub> × [ R<sub>1</sub> / (R<sub>1</sub> + R<sub>2</sub>) ]</code><br><br>' +
        '<strong>Current Divider Law (Two Parallel resistors):</strong><br>' +
        '• <code>I<sub>1</sub> = I<sub>T</sub> × [ R<sub>2</sub> / (R<sub>1</sub> + R<sub>2</sub>) ]</code><br>' +
        '<em>Notice the opposite resistor on top</em> for Current Divider: more current flows through the smaller resistance branch!',
      summary: 'Explained Voltage Divider (series) and Current Divider (parallel) equations.',
      linkUrl: 'topic1.html#sec-1-4-resistor-circuits',
      linkLabel: 'Open Topic 1.4.4: Divider Worked Examples'
    },
    {
      id: 'power-energy',
      topic: 'Topic 1.0 (Power & Energy)',
      title: 'Electrical Power (W) & Energy (J, kWh)',
      phrases: ['electrical power', 'kuasa elektrik', 'energy kwh', 'tenaga elektrik', 'p=vi', 'bill tnb'],
      keywords: ['power', 'kuasa', 'watt', 'energy', 'tenaga', 'kwh', 'joule'],
      answerHtml:
        '<strong>Electrical Power Equations (Unit: Watt, W):</strong><br>' +
        '• <code>P = V × I</code> &nbsp;|&nbsp; <code>P = I<sup>2</sup> × R</code> &nbsp;|&nbsp; <code>P = V<sup>2</sup> / R</code><br><br>' +
        '<strong>Electrical Energy:</strong><br>' +
        '• In Joules (J): <code>E = P(W) × t(s)</code><br>' +
        '• In Kilowatt-hours (kWh): <code>E = P(kW) × t(hours)</code><br>' +
        '<em>Conversion:</em> <code>1 kWh = 3.6 × 10<sup>6</sup> J = 3.6 MJ</code>.',
      summary: 'Explained electrical power equations (P=VI, I^2R, V^2/R) and energy in J and kWh.',
      linkUrl: 'topic1.html#sec-1-4',
      linkLabel: 'Open Topic 1.4: Power & Energy'
    },
    {
      id: 'si-prefix-units',
      topic: 'Toolkit (SI Prefixes & Unit Conversion)',
      title: 'SI Prefixes, Scientific Notation & Area Conversions (mm² / cm²)',
      phrases: ['si prefix', 'unit conversion', 'tukar unit', 'mm2 to m2', 'cm2 to m2', 'scientific notation', 'bentuk piawai'],
      keywords: ['prefix', 'imbuhan', 'ma', 'kohm', 'uf', 'mh', 'mm2', 'cm2', 'm2', 'convert', 'tukar', 'unit', 'micro', 'milli', 'kilo', 'mega'],
      answerHtml:
        '<strong>Essential DJJ20263 SI Prefixes:</strong><br>' +
        '• Mega (<code>M</code>) = <code>×10<sup>6</sup></code> &nbsp;|&nbsp; Kilo (<code>k</code>) = <code>×10<sup>3</sup></code><br>' +
        '• Milli (<code>m</code>) = <code>×10<sup>−3</sup></code> &nbsp;|&nbsp; Micro (<code>&mu;</code>) = <code>×10<sup>−6</sup></code> &nbsp;|&nbsp; Nano (<code>n</code>) = <code>×10<sup>−9</sup></code><br><br>' +
        '<strong>Area Unit Conversions (Critical for Topic 2!):</strong><br>' +
        '• <code>1 mm<sup>2</sup> = 1 × 10<sup>−6</sup> m<sup>2</sup></code> (NOT ×10<sup>−3</sup>!)<br>' +
        '• <code>1 cm<sup>2</sup> = 1 × 10<sup>−4</sup> m<sup>2</sup></code> (NOT ×10<sup>−2</sup>!)<br>' +
        '<em>Rule:</em> Always convert to base SI units (A, V, &Omega;, m, m<sup>2</sup>, Wb, H, F) before substituting into equations.',
      summary: 'Explained SI prefixes (M, k, m, u, n) and squared area conversions (mm^2 -> 10^-6 m^2, cm^2 -> 10^-4 m^2).',
      linkUrl: 'calculator_guide.html',
      linkLabel: 'Open Interactive SI Prefix & Area Converter'
    },
    {
      id: 'ac-dc-3phase',
      topic: 'Topic 1.0 (DC, AC & 3-Phase)',
      title: 'DC vs AC Waveforms, Frequency & 3-Phase (Malaysia)',
      phrases: ['dc vs ac', 'ac dc', 'three phase', '3 phase', 'single phase', 'star delta', 'frequency period', 'cable colour'],
      keywords: ['dc', 'ac', 'frequency', 'frekuensi', 'period', 'tempoh', '50hz', 'rms', 'phase', 'fasa', 'star', 'delta', 'cable', 'colour', 'tnb', 'grid'],
      answerHtml:
        '<strong>AC Frequency & Period (Malaysia Grid = 50 Hz):</strong><br>' +
        '• <code>f = 1 / T</code> &nbsp;and&nbsp; <code>T = 1 / f</code> (for 50 Hz, <code>T = 1/50 = 0.02 s = 20 ms</code>)<br>' +
        '• <code>V<sub>rms</sub> = V<sub>peak</sub> / &radic;2 &approx; 0.707 × V<sub>peak</sub></code><br><br>' +
        '<strong>Malaysia Supply & IEC 60445 Cable Colours:</strong><br>' +
        '• Single-phase: <strong>230 V</strong> (Live = Brown, Neutral = Blue, Earth = Green/Yellow)<br>' +
        '• Three-phase: <strong>400 V</strong> line-to-line (<code>V<sub>L</sub> = &radic;3 × V<sub>P</sub></code> in Star Y).',
      summary: 'Explained AC f=1/T (50 Hz = 20 ms), V_rms, Malaysia 230/400 V supply, and IEC cable colours.',
      linkUrl: 'topic1.html#sec-1-3',
      linkLabel: 'Open Topic 1.3 & 1.5: AC & 3-Phase'
    },
    {
      id: 'pfc',
      topic: 'Topic 1.0 (Power Factor Correction)',
      title: 'Power Factor Correction (PFC) & TNB Penalty',
      phrases: ['power factor', 'faktor kuasa', 'pfc', 'tnb penalty', 'kvar'],
      keywords: ['pfc', 'kvar', 'kva', 'penalty', 'capacitor bank', 'cos'],
      answerHtml:
        '<strong>Power Factor (PF) = cos &phi; = P (kW) / S (kVA)</strong>.<br>' +
        '• TNB Malaysia imposes a surcharge penalty if industrial PF drops below <strong>0.85 lagging</strong>.<br>' +
        '• To correct lagging PF (from motors), connect a <strong>capacitor bank in parallel</strong>:<br>' +
        '• <code>Q<sub>C</sub> = P (tan &phi;<sub>1</sub> &minus; tan &phi;<sub>2</sub>)</code> (kvar).',
      summary: 'Explained Power Factor (cos phi = P/S), TNB 0.85 threshold, and capacitor bank sizing.',
      linkUrl: 'topic1.html#sec-pfc',
      linkLabel: 'Open Topic 1.6: Power Factor Correction'
    },
    {
      id: 'magnetic-circuit',
      topic: 'Topic 2.0 (Magnetic Circuits)',
      title: 'MMF, Field Strength (H), Flux Density (B) & Reluctance (S)',
      phrases: ['magnetic flux', 'flux density', 'ketumpatan fluks', 'mmf', 'reluctance', 'permeability', 'magnetic circuit', 'litar magnet'],
      keywords: ['flux', 'fluks', 'weber', 'tesla', 'mmf', 'reluctance', 'permeability', 'toroid', 'magnet', 'magnetic', 'faraday', 'lenz'],
      answerHtml:
        '<strong>Core Magnetic Circuit Equations (Topic 2.2):</strong><br>' +
        '• Magnetomotive Force (MMF): <code>F<sub>m</sub> = N × I</code> (A&middot;t)<br>' +
        '• Magnetic Field Strength: <code>H = (N × I) / l</code> (A/m), where mean path <code>l = &pi;d</code> for a ring<br>' +
        '• Flux Density: <code>B = &Phi; / A</code> (T) &nbsp;and&nbsp; <code>B = &mu;<sub>0</sub> &mu;<sub>r</sub> H</code> (<code>&mu;<sub>0</sub> = 4&pi; × 10<sup>−7</sup> H/m</code>)<br>' +
        '• Reluctance: <code>S = F<sub>m</sub> / &Phi; = l / (&mu;<sub>0</sub> &mu;<sub>r</sub> A)</code> (A/Wb)<br>' +
        '<em>Watch out:</em> Convert area <code>A</code> from <code>mm<sup>2</sup></code> (&times;10<sup>−6</sup>) or <code>cm<sup>2</sup></code> (&times;10<sup>−4</sup>) into <code>m<sup>2</sup></code>!',
      summary: 'Explained MMF, H, B=Phi/A, B=mu0*mur*H, Reluctance S, and area unit conversion.',
      linkUrl: 'topic2.html#sec-2-2',
      linkLabel: 'Open Topic 2.2: Magnetic Quantities & Toroid Example'
    },
    {
      id: 'solenoid-conductors',
      topic: 'Topic 2.0 (Conductors & Solenoid)',
      title: 'Right-Hand Grip Rule, Solenoid & Two Parallel Conductors',
      phrases: ['right hand grip', 'solenoid', 'two conductors', 'parallel conductors', 'attract repel'],
      keywords: ['solenoid', 'conductor', 'grip', 'attract', 'repel', 'north', 'south'],
      answerHtml:
        '<strong>Right-Hand Grip Rule:</strong><br>' +
        '• <em>Straight conductor:</em> Thumb points along conventional current (+ to &minus;); curled fingers show circular magnetic field direction.<br>' +
        '• <em>Solenoid coil:</em> Curled fingers follow coil current; Thumb points to the <strong>North (N) pole</strong>.<br>' +
        '• <em>Two parallel conductors:</em> Currents in the <strong>same direction ATTRACT</strong>; currents in <strong>opposite directions REPEL</strong>.',
      summary: 'Explained Right-Hand Grip Rule for straight conductors, solenoids, and parallel conductor forces.',
      linkUrl: 'topic2.html#sec-2-3',
      linkLabel: 'Open Topic 2.3: Solenoid & Two-Conductor Lab'
    },
    {
      id: 'inductor-capacitor',
      topic: 'Topic 2.0 (Inductors & Capacitors)',
      title: 'Inductor (L) & Capacitor (C) Networks & Stored Energy',
      phrases: ['stored energy', 'capacitor series', 'capacitor parallel', 'inductor series', 'inductor parallel', 'reactance', 'impedance'],
      keywords: ['capacitor', 'kapasitor', 'farad', 'inductor', 'induktor', 'henry', 'energy', 'charge', 'reactance', 'impedance', 'xl', 'xc'],
      answerHtml:
        '<strong>Stored Energy Equations:</strong><br>' +
        '• Inductor (magnetic energy): <code>W<sub>L</sub> = &frac12; L I<sup>2</sup></code> (J)<br>' +
        '• Capacitor (electric energy): <code>W<sub>C</sub> = &frac12; C V<sup>2</sup></code> (J), with charge <code>Q = C × V</code> (C)<br><br>' +
        '<strong>Watch the Dual Rule for Capacitors!</strong><br>' +
        '• Inductors follow Resistors: Series adds (<code>L<sub>T</sub> = L<sub>1</sub> + L<sub>2</sub></code>); Parallel uses reciprocals.<br>' +
        '• Capacitors are <strong>OPPOSITE</strong>: Parallel adds (<code>C<sub>T</sub> = C<sub>1</sub> + C<sub>2</sub></code>); Series uses reciprocals (<code>1/C<sub>T</sub> = 1/C<sub>1</sub> + 1/C<sub>2</sub></code>).<br>' +
        '• AC Reactance: <code>X<sub>L</sub> = 2&pi;fL</code>, <code>X<sub>C</sub> = 1 / (2&pi;fC)</code>.',
      summary: 'Explained L and C stored energy, capacitor dual series/parallel rule, and AC reactance.',
      linkUrl: 'topic2.html#sec-2-4',
      linkLabel: 'Open Topic 2.4: Inductors, Capacitors & Energy'
    },
    {
      id: 'transformer',
      topic: 'Topic 2.0 (Ideal Transformer)',
      title: 'Ideal Transformer Ratio & EMF Equation',
      phrases: ['transformer', 'pengubah', 'turns ratio', 'step up', 'step down', '4.44'],
      keywords: ['transformer', 'pengubah', 'primary', 'secondary', 'turns', 'ratio', 'step-up', 'step-down'],
      answerHtml:
        '<strong>Ideal Transformer Equations (Topic 2.4):</strong><br>' +
        '• Ratio: <code>V<sub>1</sub> / V<sub>2</sub> = N<sub>1</sub> / N<sub>2</sub> = I<sub>2</sub> / I<sub>1</sub></code><br>' +
        '<em>Note:</em> Current ratio is <strong>inverted</strong> (<code>I<sub>2</sub> / I<sub>1</sub></code>) because ideal power is conserved (<code>V<sub>1</sub>I<sub>1</sub> = V<sub>2</sub>I<sub>2</sub></code>).<br>' +
        '• EMF Equation: <code>E = 4.44 × f × N × &Phi;<sub>m</sub></code> (V)<br>' +
        '• Step-up: <code>N<sub>2</sub> &gt; N<sub>1</sub></code> (V increases, I decreases). Step-down: <code>N<sub>2</sub> &lt; N<sub>1</sub></code>.',
      summary: 'Explained ideal transformer voltage/turns/current ratios and E = 4.44 f N Phi_m.',
      linkUrl: 'topic2.html#sec-2-sim',
      linkLabel: 'Open Topic 2: Interactive Transformer Simulator'
    },
    {
      id: 'motor-slip',
      topic: 'Topic 3.0 (Induction Motor Calculations)',
      title: '3-Phase Induction Motor: Synchronous Speed, Slip & Rotor Frequency',
      phrases: ['synchronous speed', 'rotor speed', 'rotor frequency', 'percentage slip', 'gelinciran', '120f/p', 'induction motor'],
      keywords: ['slip', 'gelinciran', 'synchronous', 'sinkronus', 'rotor', 'poles', 'rpm', 'induction', 'motor'],
      answerHtml:
        '<strong>3-Phase Induction Motor Equations (Topic 3.4):</strong><br>' +
        '1. Synchronous Speed: <code>N<sub>s</sub> = (120 × f) / P</code> (rpm)<br>' +
        '2. Percentage Slip: <code>%s = [(N<sub>s</sub> &minus; N<sub>r</sub>) / N<sub>s</sub>] × 100%</code><br>' +
        '3. Rotor Speed: <code>N<sub>r</sub> = N<sub>s</sub> (1 &minus; s)</code> (use decimal <code>s</code>, e.g., 4% = 0.04)<br>' +
        '4. Rotor Frequency: <code>f<sub>r</sub> = s × f</code> (Hz)<br><br>' +
        '<em>Example (50 Hz, 4 poles, 4% slip):</em> <code>N<sub>s</sub> = 120×50 / 4 = 1500 rpm</code> &rarr; <code>N<sub>r</sub> = 1500(1 &minus; 0.04) = 1440 rpm</code>.',
      summary: 'Explained Ns=120f/P, percentage slip, Nr=Ns(1-s), and rotor frequency fr=s*f.',
      linkUrl: 'topic3.html#sec-3-4',
      linkLabel: 'Open Topic 3.4: Induction Motor Simulator'
    },
    {
      id: 'fleming-motor-basics',
      topic: 'Topic 3.0 (Motor & Generator Principles)',
      title: 'Fleming\'s Rules, Motion/Force, Motor Components & Efficiency',
      phrases: ['fleming', 'left hand rule', 'right hand rule', 'motor vs generator', 'commutator', 'slip ring', 'efficiency', 'maksud motion', 'what is motion', 'apa itu motion'],
      keywords: ['fleming', 'motion', 'gerak', 'pergerakan', 'force', 'daya', 'thrust', 'rotation', 'putaran', 'armature', 'field', 'medan', 'generator', 'penjana', 'stator', 'commutator', 'brush', 'torque', 'tork', 'efficiency', 'kecekapan', 'back emf'],
      answerHtml:
        '<strong>Motion / Force in DJJ20263 (Fleming\'s Rules &amp; Automation):</strong><br>' +
        '• <strong>Motion</strong> means mechanical movement (linear thrust or shaft rotation).<br>' +
        '• <strong>Fleming\'s Left-Hand Rule &rarr; MOTOR:</strong> Electrical Current + Magnetic Field produce <strong>Motion / Force</strong> (Thumb = Motion/Force, First = Field N&rarr;S, Second = Current).<br>' +
        '• <strong>Fleming\'s Right-Hand Rule &rarr; GENERATOR:</strong> Mechanical <strong>Motion</strong> cutting a Magnetic Field induces Current (EMF).<br>' +
        '• In <strong>Topic 4 (Automation)</strong>, motion is also detected by <strong>Motion / Proximity Sensors</strong> and produced by <strong>Actuators / Motors</strong>.<br>' +
        '• <strong>Motor Efficiency:</strong> <code>&eta; = (P<sub>out</sub> / P<sub>in</sub>) × 100%</code> (always &lt; 100% due to copper, iron &amp; friction losses).',
      summary: 'Explained Motion/Force in Fleming\'s Left-Hand (Motor) & Right-Hand (Generator) rules, automation sensors/actuators, and motor efficiency.',
      linkUrl: 'topic3.html#sec-3-3',
      linkLabel: 'Open Topic 3.3: Operating Principles & Fleming\'s Rules'
    },
    {
      id: 'starters-vfd',
      topic: 'Topic 3.0 (Starters & VFD)',
      title: 'DOL vs Star-Delta Starter & VFD Affinity Laws',
      phrases: ['star delta', 'dol starter', 'direct on line', 'vfd', 'affinity law', 'inrush current'],
      keywords: ['starter', 'dol', 'vfd', 'inverter', 'affinity', 'inrush', 'contactor'],
      answerHtml:
        '<strong>Industrial Motor Starters (Topic 3.5):</strong><br>' +
        '• <strong>DOL:</strong> Full voltage start (inrush current = 6&times;–8&times; FLC), used for small motors (&le; 5.5 kW).<br>' +
        '• <strong>Star&ndash;Delta (Y&ndash;&Delta;):</strong> Reduces starting current and torque to <strong>1/3 (33%)</strong> of DOL.<br><br>' +
        '<strong>VFD &amp; Affinity Laws (Topic 3.6):</strong><br>' +
        '• For centrifugal pumps/fans: <code>P<sub>2</sub> / P<sub>1</sub> = (N<sub>2</sub> / N<sub>1</sub>)<sup>3</sup></code> — cutting speed to 80% saves nearly <strong>49% power</strong>!',
      summary: 'Explained DOL vs Star-Delta (1/3 current reduction) and VFD cubic Affinity Laws.',
      linkUrl: 'topic3.html#sec-starters',
      linkLabel: 'Open Topic 3.5 & 3.6: Starters & VFD'
    },
    {
      id: 'logic-gates',
      topic: 'Topic 4.0 (Logic Gates & Truth Tables)',
      title: 'Logic Gates, Truth Tables, 2ⁿ Rows & Boolean Algebra',
      phrases: ['logic gate', 'get logik', 'truth table', 'jadual kebenaran', 'boolean', 'de morgan', 'nand', 'nor', 'xor'],
      keywords: ['logic', 'logik', 'gate', 'get', 'and', 'or', 'not', 'nand', 'nor', 'xor', 'xnor', 'boolean', 'binary', 'binari'],
      answerHtml:
        '<strong>Digital Logic Essentials (Topic 4.1 &amp; 4.4):</strong><br>' +
        '• Number of truth table rows for <em>n</em> inputs: <code>Rows = 2<sup>n</sup></code> (2 inputs = 4 rows; 3 inputs = 8 rows).<br>' +
        '• <strong>AND (A&middot;B):</strong> Output 1 only if ALL inputs are 1.<br>' +
        '• <strong>OR (A+B):</strong> Output 1 if ANY input is 1.<br>' +
        '• <strong>NOT (&Amacr;):</strong> Inverts 0 &harr; 1.<br>' +
        '• <strong>NAND / NOR:</strong> Inverted AND / OR (universal gates).<br>' +
        '• <strong>XOR (A&oplus;B):</strong> Output 1 when inputs are DIFFERENT.<br>' +
        '• <strong>De Morgan\'s Laws:</strong> <code>(A&middot;B)\' = A\' + B\'</code> &nbsp;and&nbsp; <code>(A+B)\' = A\' &middot; B\'</code>.',
      summary: 'Explained 2^n truth table rows, AND/OR/NOT/NAND/NOR/XOR gates, and De Morgan\'s Laws.',
      linkUrl: 'topic4.html#sec-4-sim',
      linkLabel: 'Open Topic 4: Live Digital Logic Gate Bench'
    },
    {
      id: 'control-plc',
      topic: 'Topic 4.0 (Control Systems, Sensors & PLC)',
      title: 'Open-Loop vs Closed-Loop, H-Bridge, PLC & Memory',
      phrases: ['open loop', 'closed loop', 'gelung terbuka', 'gelung tertutup', 'h-bridge', 'plc', 'microcontroller', 'rom ram'],
      keywords: ['automation', 'automasi', 'control', 'kawalan', 'sensor', 'penderia', 'transducer', 'plc', 'mcu', 'mpu', 'rom', 'ram', 'register', 'ladder'],
      answerHtml:
        '<strong>Control Systems (Topic 4.1–4.3):</strong><br>' +
        '• <strong>Open-Loop:</strong> No feedback sensor (e.g., toaster, basic washing machine timer).<br>' +
        '• <strong>Closed-Loop:</strong> Uses feedback sensor to compare output with setpoint (e.g., air-conditioner thermostat, CNC servo).<br>' +
        '• <strong>H-Bridge:</strong> 4-switch circuit to drive a DC motor <strong>Forward &amp; Reverse</strong>.<br>' +
        '• <strong>PLC vs MCU:</strong> PLC is rugged for factory automation (Ladder Logic); Microcontroller (MCU) is a single-chip computer for embedded products.',
      summary: 'Explained Open-Loop vs Closed-Loop control, H-Bridge motor driver, and PLC vs MCU.',
      linkUrl: 'topic4.html#sec-4-1',
      linkLabel: 'Open Topic 4: Automation Control System'
    },
    {
      id: 'lab-instruments-error',
      topic: 'Topic 5.0 (Practical & Lab Skills)',
      title: 'Multimeter, Oscilloscope, V–I Gradient & Percentage Error',
      phrases: ['percentage error', 'ralat peratus', 'v-i graph', 'gradient', 'kecerunan', 'multimeter', 'oscilloscope', 'osiloskop', 'tolerance'],
      keywords: ['multimeter', 'dmm', 'oscilloscope', 'osiloskop', 'breadboard', 'graph', 'graf', 'gradient', 'error', 'tolerance', 'had terima', 'lab', 'makmal'],
      answerHtml:
        '<strong>Laboratory Measurement &amp; Analysis (Topic 5.2–5.3):</strong><br>' +
        '• <strong>Multimeter Rules:</strong> Measure Voltage in <strong>Parallel</strong>, Current in <strong>Series</strong>, Resistance with <strong>Power OFF</strong>!<br>' +
        '• <strong>Oscilloscope:</strong> <code>V<sub>pp</sub> = divisions × (V/div)</code>; <code>T = divisions × (time/div)</code>; <code>f = 1 / T</code>.<br>' +
        '• <strong>V&ndash;I Graph Gradient:</strong> <code>R = &Delta;V / &Delta;I = (V<sub>2</sub> &minus; V<sub>1</sub>) / (I<sub>2</sub> &minus; I<sub>1</sub>)</code>.<br>' +
        '• <strong>Percentage Error:</strong> <code>%Error = |Measured &minus; Theoretical| / Theoretical × 100%</code>.',
      summary: 'Explained DMM connection rules, Oscilloscope readings, V-I gradient R=dV/dI, and Percentage Error.',
      linkUrl: 'topic5.html#sec-5-2',
      linkLabel: 'Open Topic 5.2 & 5.3: Lab Analysis & Instruments'
    },
    {
      id: 'safety-protection-cable',
      topic: 'Topic 5.0 (Safety, Protection & Cable Sizing)',
      title: 'Lab Safety SOP, Fuse/MCB/RCCB & Cable Sizing',
      phrases: ['lab safety', 'keselamatan makmal', 'rccb', 'mcb', 'earthing', 'cable sizing', 'voltage drop'],
      keywords: ['safety', 'keselamatan', 'ppe', 'sop', 'fuse', 'fius', 'mcb', 'mccb', 'rccb', 'elcb', 'earthing', 'bumi', 'cable', 'kabel'],
      answerHtml:
        '<strong>Electrical Safety &amp; Protection (Topic 5.1, 5.4, 5.5):</strong><br>' +
        '• Always <strong>de-energise (switch OFF)</strong> the power supply before wiring or modifying a breadboard circuit.<br>' +
        '• <strong>MCB / Fuse:</strong> Protects cables/equipment from overcurrent &amp; short circuits.<br>' +
        '• <strong>RCCB / ELCB (30 mA):</strong> Protects humans from electric shock by detecting earth leakage current.<br>' +
        '• <strong>Cable Sizing (MS IEC 60364):</strong> 1.5 mm&sup2; (lighting, 6–10 A), 2.5 mm&sup2; (13 A sockets, 16–20 A), 4–6 mm&sup2; (heavy loads, 32 A).',
      summary: 'Explained electrical safety SOP, MCB vs 30 mA RCCB protection, and Malaysian copper cable sizing.',
      linkUrl: 'topic5.html#sec-protection',
      linkLabel: 'Open Topic 5.4 & 5.5: Protection & Cable Sizing'
    },
    {
      id: 'casio-calculator',
      topic: 'Toolkit (Casio fx-570EX)',
      title: 'Casio fx-570EX ClassWiz Keystrokes for EET',
      phrases: ['casio', 'fx-570ex', 'fx570ex', '570ex', 'calculator', 'kalkulator', 'eng button', 'x10x'],
      keywords: ['casio', 'calculator', 'kalkulator', '570ex', 'eng', 'shift', 'fraction', 'pecahan'],
      answerHtml:
        '<strong>Casio fx-570EX Essential EET Keys:</strong><br>' +
        '• <strong>Powers of 10 (e.g., 25 mA = 25&times;10<sup>−3</sup>):</strong> Press <code>25 [×10ˣ] [−] 3</code> (do NOT press × then 10 then ^!).<br>' +
        '• <strong>Parallel Resistors (100 &Omega; || 220 &Omega;):</strong> Press <code>( 100 [x⁻¹] + 220 [x⁻¹] ) [x⁻¹] [=]</code>.<br>' +
        '• <strong>Engineering SI Prefixes:</strong> Press <code>[ENG]</code> to shift exponent left (&times;10<sup>−3</sup>, &times;10<sup>−6</sup>) or <code>[SHIFT] [ENG]</code> to shift right.<br>' +
        '• <strong>Fraction to Decimal:</strong> Press <code>[S⇔D]</code>.<br>' +
        'You can practise live on our built-in Casio fx-570EX simulator!',
      summary: 'Explained Casio fx-570EX keystrokes (x10^x, x^-1, ENG, SHIFT+ENG, S<=>D) and linked simulator.',
      linkUrl: 'calculator_guide.html',
      linkLabel: 'Open Casio fx-570EX Guide & Live Simulator'
    },
    {
      id: 'unlock-progress',
      topic: 'Course Navigation (Unlock Chain & Medals)',
      title: 'How to Unlock Next Topics, Diagnostics & Certificates',
      phrases: ['how to unlock', 'cara buka', 'locked topic', 'topik berkunci', 'certificate', 'sijil', 'medal', 'my progress'],
      keywords: ['unlock', 'kunci', 'lock', 'progress', 'medal', 'certificate', 'sijil', 'next topic'],
      answerHtml:
        '<strong>DJJ20263 Chained Progression Guide:</strong><br>' +
        '1. Read and mark <strong>all sections (100%)</strong> in your current Topic sequentially.<br>' +
        '2. Complete the <strong>End-of-Topic Diagnostic Assessment</strong> at the bottom of that Topic.<br>' +
        '3. Once completed, the <strong>next Topic unlocks automatically</strong> in your navigation bar and Course Hub!<br>' +
        '4. Track your medals, personal competency commentary, and printable Achievement Certificate anytime on <strong>My Progress</strong>.',
      summary: 'Explained the sequential topic unlock chain (100% sections -> End-of-Topic Diagnostic -> Next Topic).',
      linkUrl: 'my_achievements.html',
      linkLabel: 'Open My Progress Map & Medals'
    }
  ];

  // --------------------------------------------------------------------------
  // 3. QUESTION CLASSIFICATION & MATCHING ENGINE
  // --------------------------------------------------------------------------
  function normalizeQuery(q) {
    return String(q || '').toLowerCase().replace(/[^a-z0-9\s\-\/\+\=\.\u00b2\u00b3\u00b5\u03a9]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function isDefinitionQuery(raw) {
    return /^\s*(maksud|apa\s+itu|apakah|definisi|erti|terangkan|jelaskan|huraikan|beza|perbezaan|what\s+is|what\s+are|what\s+does|meaning\s+of|define|explain|difference\s+between)\b/i.test(String(raw || ''));
  }

  function hasEetRelevance(raw) {
    var low = normalizeQuery(raw);
    for (var i = 0; i < EET_ALLOW_KEYWORDS.length; i++) {
      var kw = EET_ALLOW_KEYWORDS[i];
      if (kw.length <= 3) {
        if (new RegExp('\\b' + kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(low)) return true;
      } else {
        if (low.indexOf(kw) !== -1) return true;
      }
    }
    return false;
  }

  function evaluateQuestion(rawInput) {
    var trimmed = String(rawInput || '').trim();
    var redacted = redactPII(trimmed);

    // 1. Sensitive / PII / Security Check
    for (var s = 0; s < SENSITIVE_PATTERNS.length; s++) {
      if (SENSITIVE_PATTERNS[s].test(trimmed)) {
        return {
          status: 'BLOCKED_SENSITIVE',
          matchedTopic: 'Blocked: Sensitive / Security',
          redactedQuestion: redacted,
          replyHtml:
            '<strong>🔒 Sensitive or Restricted Content Blocked</strong><br>' +
            'For your safety and privacy, I cannot process passwords, IC/phone numbers, admin codes, TAC codes, private student records, or inappropriate requests.<br>' +
            'Please ask a course-related question about <strong>DJJ20263 Electrical &amp; Electronic Technology</strong>.',
          replySummary: 'Blocked sensitive/PII/security query.'
        };
      }
    }

    // 2. Exam / Diagnostic / Quiz Answer Guard
    for (var e = 0; e < EXAM_GUARD_PATTERNS.length; e++) {
      if (EXAM_GUARD_PATTERNS[e].test(trimmed)) {
        return {
          status: 'BLOCKED_EXAM_GUARD',
          matchedTopic: 'Blocked: Assessment Integrity',
          redactedQuestion: redacted,
          replyHtml:
            '<strong>🛡️ Assessment Integrity Guard</strong><br>' +
            'I cannot provide direct answers or answer schemes for quizzes, tutorials, or diagnostic tests.<br>' +
            'Instead, ask me to explain the <strong>concept, formula, or Casio fx-570EX steps</strong> (e.g., <em>"How do I calculate parallel resistance?"</em>).',
          replySummary: 'Blocked direct exam/quiz answer request.'
        };
      }
    }

    // 3. Explicit Off-Topic Check (unless clearly combined with EET terms)
    var isEet = hasEetRelevance(trimmed);
    for (var o = 0; o < OFFTOPIC_PATTERNS.length; o++) {
      if (OFFTOPIC_PATTERNS[o].test(trimmed) && !isEet) {
        return {
          status: 'BLOCKED_OFFTOPIC',
          matchedTopic: 'Blocked: Off-Topic',
          redactedQuestion: redacted,
          replyHtml:
            '<strong>🚫 Outside Course Scope</strong><br>' +
            'I am strictly limited to <strong>DJJ20263 – Electrical &amp; Electronic Technology</strong> (Topics 1–5, SI units, circuit formulas, lab instruments, and Casio fx-570EX steps).<br>' +
            'Please ask an EET course question or click one of the quick topic buttons above.',
          replySummary: 'Blocked off-topic non-EET query.'
        };
      }
    }

    // 4. Score against Curated DJJ20263 Knowledge Base
    var low = normalizeQuery(trimmed);
    var tokens = low.split(' ').filter(function (t) { return t.length >= 2; });
    var bestKB = null;
    var bestScore = 0;

    for (var k = 0; k < KB.length; k++) {
      var item = KB[k];
      var score = 0;
      for (var p = 0; p < item.phrases.length; p++) {
        if (low.indexOf(item.phrases[p]) !== -1) score += 10;
      }
      for (var kwIdx = 0; kwIdx < item.keywords.length; kwIdx++) {
        var kw = item.keywords[kwIdx];
        if (low.indexOf(kw) !== -1) {
          score += (kw.length >= 5 ? 4 : 2);
        } else {
          for (var ti = 0; ti < tokens.length; ti++) {
            if (tokens[ti] === kw) score += 3;
          }
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestKB = item;
      }
    }

    if (bestKB && bestScore >= 4) {
      return {
        status: 'ANSWERED',
        matchedTopic: bestKB.topic,
        redactedQuestion: redacted,
        replyHtml:
          '<div style="font-weight:800; color:#0B2A4A; margin-bottom:4px;">📘 ' + bestKB.title + '</div>' +
          '<div>' + bestKB.answerHtml + '</div>' +
          (bestKB.linkUrl
            ? '<div style="margin-top:8px;"><a href="' + bestKB.linkUrl + '" style="display:inline-block; background:#0B2A4A; color:#FFE6A8; padding:4px 10px; border-radius:6px; font-size:0.78rem; font-weight:700; text-decoration:none;">' + bestKB.linkLabel + ' &rarr;</a></div>'
            : ''),
        replySummary: bestKB.summary
      };
    }

    // 5. Fallback: Search EET_SEARCH_INDEX (assets/js/search-data.js)
    if (typeof EET_SEARCH_INDEX !== 'undefined' && Array.isArray(EET_SEARCH_INDEX)) {
      var bestIdx = null;
      var bestIdxScore = 0;
      for (var si = 0; si < EET_SEARCH_INDEX.length; si++) {
        var entry = EET_SEARCH_INDEX[si];
        var hay = (entry.title + ' ' + entry.snippet + ' ' + entry.keywords).toLowerCase();
        var sc = 0;
        for (var tj = 0; tj < tokens.length; tj++) {
          if (tokens[tj].length >= 3 && hay.indexOf(tokens[tj]) !== -1) sc += 3;
        }
        if (sc > bestIdxScore) {
          bestIdxScore = sc;
          bestIdx = entry;
        }
      }
      if (bestIdx && bestIdxScore >= 3) {
        return {
          status: 'ANSWERED',
          matchedTopic: bestIdx.topic,
          redactedQuestion: redacted,
          replyHtml:
            '<div style="font-weight:800; color:#0B2A4A; margin-bottom:4px;">📖 ' + bestIdx.title + '</div>' +
            '<div>' + bestIdx.snippet + '</div>' +
            '<div style="margin-top:8px;"><a href="' + bestIdx.url + '" style="display:inline-block; background:#1F5FA8; color:#FFF; padding:4px 10px; border-radius:6px; font-size:0.78rem; font-weight:700; text-decoration:none;">Go to ' + bestIdx.topic + ' Section &rarr;</a></div>',
          replySummary: 'Matched course index: ' + bestIdx.title
        };
      }
    }

    // 6. If EET-related or a general terminology/definition query (not off-topic) -> let Gemini AI answer (or log UNANSWERED if offline)
    if (isEet || isDefinitionQuery(trimmed)) {
      return {
        status: 'UNANSWERED',
        matchedTopic: 'EET Follow-Up Needed',
        redactedQuestion: redacted,
        replyHtml:
          '<strong>📝 Logged for Your Lecturer (muhdhafizzullah@pmm.edu.my)</strong><br>' +
          'Your EET question has been recorded in the course log so your lecturer can address it in class. Meanwhile, try searching a shorter keyword (e.g., <em>Ohm\'s Law</em>, <em>parallel</em>, <em>flux</em>, <em>slip</em>, <em>logic gate</em>, or <em>Casio fx-570EX</em>) or check the <a href="glossary.html" style="color:#1F5FA8; font-weight:700;">Course Glossary</a>.',
        replySummary: 'EET question logged for lecturer follow-up (no exact KB match).'
      };
    }

    // 7. Anything else with zero EET relevance -> BLOCKED_OFFTOPIC
    return {
      status: 'BLOCKED_OFFTOPIC',
      matchedTopic: 'Blocked: Off-Topic',
      redactedQuestion: redacted,
      replyHtml:
        '<strong>🚫 Course-Only Assistant (DJJ20263)</strong><br>' +
        'I can only answer questions related to <strong>DJJ20263 Electrical &amp; Electronic Technology</strong> (Topics 1–5, formulas, SI units, lab skills, and Casio fx-570EX).<br>' +
        'Try asking about <em>Ohm\'s Law</em>, <em>Series/Parallel resistors</em>, <em>Magnetic Flux</em>, <em>Motor Slip</em>, or <em>Logic Gates</em>.',
      replySummary: 'Blocked non-EET / out-of-scope query.'
    };
  }

  // --------------------------------------------------------------------------
  // 4. LOGGING TO GOOGLE SHEETS (Tab: Chatbot_Logs)
  // --------------------------------------------------------------------------
  function getWebAppUrl() {
    if (window.EETTracker && typeof window.EETTracker.getScriptUrl === 'function') {
      var u = window.EETTracker.getScriptUrl();
      if (u) return u;
    }
    try {
      var ls = localStorage.getItem('djj20263_google_script_url_v2');
      if (ls) return ls;
    } catch (e) {}
    if (window.EET_AUTH_CONFIG && window.EET_AUTH_CONFIG.DEFAULT_WEB_APP_URL) {
      return window.EET_AUTH_CONFIG.DEFAULT_WEB_APP_URL;
    }
    return '';
  }

  function logInteractionToSheet(res) {
    try {
      var apiUrl = getWebAppUrl();
      if (!apiUrl) return;

      var profile = (window.EETAuth && typeof window.EETAuth.getSession === 'function')
        ? (window.EETAuth.getSession() || {})
        : {};

      var payload = {
        action: 'chatbot_log',
        email: profile.email || '',
        name: profile.name || 'GUEST',
        matric: profile.matric || 'GUEST',
        studentClass: profile.studentClass || profile.student_class || '',
        page: pageName,
        question: res.redactedQuestion,
        bot_reply: res.replySummary,
        status: res.status,
        matched_topic: res.matchedTopic
      };

      fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        body: JSON.stringify(payload)
      }).catch(function () { /* silent network fallback */ });
    } catch (err) { /* ignore */ }
  }

  // --------------------------------------------------------------------------
  // 5. FLOATING WIDGET UI (INJECTED ON DOMContentLoaded)
  // --------------------------------------------------------------------------
  function injectStyles() {
    if (document.getElementById('eet-chatbot-styles')) return;
    var style = document.createElement('style');
    style.id = 'eet-chatbot-styles';
    style.textContent =
      '#eet-cb-fab{position:fixed;right:20px;bottom:20px;z-index:9990;background:linear-gradient(135deg,#0B2A4A 0%,#1F5FA8 100%);color:#FFE6A8;border:2px solid #E0A526;border-radius:999px;padding:11px 18px;font-weight:800;font-size:0.9rem;cursor:pointer;box-shadow:0 8px 24px rgba(11,42,74,0.35);display:flex;align-items:center;gap:8px;transition:transform 0.18s ease,box-shadow 0.18s ease;}' +
      '#eet-cb-fab:hover{transform:translateY(-2px);box-shadow:0 12px 28px rgba(11,42,74,0.45);}' +
      '#eet-cb-panel{position:fixed;right:20px;bottom:78px;z-index:9991;width:370px;max-width:calc(100vw - 24px);height:520px;max-height:76vh;background:#FFFFFF;border:2px solid #0B2A4A;border-radius:14px;box-shadow:0 16px 40px rgba(11,42,74,0.32);display:none;flex-direction:column;overflow:hidden;font-family:inherit;}' +
      '#eet-cb-panel.open{display:flex;}' +
      '.eet-cb-head{background:linear-gradient(135deg,#0B2A4A 0%,#14304E 100%);color:#FFFFFF;padding:11px 14px;display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #E0A526;}' +
      '.eet-cb-title{font-weight:800;font-size:0.94rem;color:#FFE6A8;}' +
      '.eet-cb-sub{font-size:0.72rem;color:#CBD5E1;margin-top:2px;}' +
      '.eet-cb-close{background:rgba(255,255,255,0.14);color:#FFF;border:none;border-radius:6px;width:28px;height:28px;font-size:1.1rem;cursor:pointer;font-weight:700;}' +
      '.eet-cb-notice{background:#FEF3C7;color:#78350F;font-size:0.74rem;padding:6px 12px;border-bottom:1px solid #FDE68A;line-height:1.35;}' +
      '.eet-cb-chips{display:flex;flex-wrap:wrap;gap:5px;padding:7px 10px;background:#F8FAFC;border-bottom:1px solid #E2E8F0;}' +
      '.eet-cb-chip{background:#EFF6FB;color:#0B2A4A;border:1px solid #BFD5EC;border-radius:999px;padding:3px 9px;font-size:0.74rem;font-weight:700;cursor:pointer;}' +
      '.eet-cb-chip:hover{background:#0B2A4A;color:#FFE6A8;}' +
      '.eet-cb-body{flex:1;overflow-y:auto;padding:10px 12px;display:flex;flex-direction:column;gap:9px;background:#F8FAFC;}' +
      '.eet-cb-msg{max-width:88%;padding:9px 12px;border-radius:11px;font-size:0.84rem;line-height:1.48;word-wrap:break-word;}' +
      '.eet-cb-msg.bot{align-self:flex-start;background:#FFFFFF;color:#1E293B;border:1px solid #CBD5E1;border-top-left-radius:3px;}' +
      '.eet-cb-msg.user{align-self:flex-end;background:#0B2A4A;color:#FFFFFF;border-top-right-radius:3px;}' +
      '.eet-cb-msg.blocked{background:#FEF2F2;border-color:#FCA5A5;color:#7F1D1D;}' +
      '.eet-cb-msg code{background:#18222E;color:#E2E8F0;padding:1px 5px;border-radius:4px;font-size:0.8rem;}' +
      '.eet-cb-form{display:flex;gap:6px;padding:9px 10px;background:#FFFFFF;border-top:1px solid #CBD5E1;}' +
      '#eet-cb-input{flex:1;padding:8px 10px;border:1.5px solid #CBD5E1;border-radius:8px;font-size:0.85rem;outline:none;}' +
      '#eet-cb-input:focus{border-color:#1F5FA8;}' +
      '#eet-cb-send{background:#0B2A4A;color:#FFE6A8;border:none;border-radius:8px;padding:0 14px;font-weight:800;font-size:0.84rem;cursor:pointer;}' +
      '@media print{#eet-cb-fab,#eet-cb-panel{display:none !important;}}';
    document.head.appendChild(style);
  }

  function escapeHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function formatAiTextToHtml(text) {
    var safe = escapeHtml(String(text || '').trim());
    safe = safe.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    safe = safe.replace(/`([^`]+)`/g, '<code>$1</code>');
    safe = safe.replace(/\n/g, '<br>');
    return safe;
  }

  function askServerGemini(rawQuestion, onDone) {
    var apiUrl = getWebAppUrl();
    if (!apiUrl) return onDone({ fallback: true });

    var profile = (window.EETAuth && typeof window.EETAuth.getSession === 'function')
      ? (window.EETAuth.getSession() || {})
      : {};

    fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      body: JSON.stringify({
        action: 'chatbot_ask',
        email: profile.email || '',
        name: profile.name || 'GUEST',
        matric: profile.matric || 'GUEST',
        studentClass: profile.studentClass || profile.student_class || '',
        page: pageName,
        question: rawQuestion
      })
    })
      .then(function (r) { return r.json(); })
      .then(function (data) { onDone(data || { fallback: true }); })
      .catch(function () { onDone({ fallback: true }); });
  }

  function mountWidget() {
    if (document.getElementById('eet-cb-fab')) return;
    injectStyles();

    var fab = document.createElement('button');
    fab.id = 'eet-cb-fab';
    fab.type = 'button';
    fab.setAttribute('aria-label', 'Open EET Study Assistant Chatbot');
    fab.innerHTML = '<span>🤖</span><span>Ask EET Bot</span>';

    var panel = document.createElement('div');
    panel.id = 'eet-cb-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'DJJ20263 EET Study Assistant');
    panel.innerHTML =
      '<div class="eet-cb-head">' +
        '<div>' +
          '<div class="eet-cb-title">🤖 DJJ20263 EET Study Assistant</div>' +
          '<div class="eet-cb-sub">Course Q&amp;A Only &bull; Logged for Lecturer Support</div>' +
        '</div>' +
        '<button type="button" class="eet-cb-close" id="eet-cb-close" aria-label="Close chatbot">&times;</button>' +
      '</div>' +
      '<div class="eet-cb-notice">🛡️ <strong>Course-Only Guardrail:</strong> Ask about DJJ20263 Topics 1–5, formulas, SI units, or Casio fx-570EX. All questions are logged for lecturer support. Do not enter passwords, IC numbers, or personal data.</div>' +
      '<div class="eet-cb-chips">' +
        '<button type="button" class="eet-cb-chip" data-q="Ohm\'s Law V=IR">Ohm\'s Law</button>' +
        '<button type="button" class="eet-cb-chip" data-q="Parallel resistor formula">Parallel R</button>' +
        '<button type="button" class="eet-cb-chip" data-q="SI prefix and mm2 to m2 conversion">SI &amp; mm²</button>' +
        '<button type="button" class="eet-cb-chip" data-q="Magnetic flux density and MMF">Magnetic Flux</button>' +
        '<button type="button" class="eet-cb-chip" data-q="Induction motor synchronous speed and slip">Motor Slip</button>' +
        '<button type="button" class="eet-cb-chip" data-q="Logic gates and truth table">Logic Gates</button>' +
        '<button type="button" class="eet-cb-chip" data-q="Casio fx-570EX keystrokes">fx-570EX</button>' +
      '</div>' +
      '<div class="eet-cb-body" id="eet-cb-body">' +
        '<div class="eet-cb-msg bot">Hello! I am your <strong>DJJ20263 EET Study Assistant</strong>. Ask me any formula, concept, SI unit conversion, or Casio fx-570EX question from Topics 1–5 (English or Malay engineering terms).</div>' +
      '</div>' +
      '<form class="eet-cb-form" id="eet-cb-form" autocomplete="off">' +
        '<input type="text" id="eet-cb-input" maxlength="300" placeholder="Ask an EET question (e.g., How to find slip?)..." required>' +
        '<button type="submit" id="eet-cb-send">Send</button>' +
      '</form>';

    document.body.appendChild(fab);
    document.body.appendChild(panel);

    var bodyEl = document.getElementById('eet-cb-body');
    var inputEl = document.getElementById('eet-cb-input');
    var formEl = document.getElementById('eet-cb-form');
    var closeBtn = document.getElementById('eet-cb-close');

    function appendMsg(html, type) {
      var div = document.createElement('div');
      div.className = 'eet-cb-msg ' + type;
      div.innerHTML = html;
      bodyEl.appendChild(div);
      bodyEl.scrollTop = bodyEl.scrollHeight;
      return div;
    }

    function handleQuery(rawText) {
      var q = String(rawText || '').trim();
      if (!q) return;
      var localRes = evaluateQuestion(q);
      appendMsg(escapeHtml(localRes.redactedQuestion), 'user');

      // Block sensitive / exam-guard / off-topic immediately without spending Gemini quota
      if (localRes.status.indexOf('BLOCKED') === 0) {
        appendMsg(localRes.replyHtml, 'bot blocked');
        logInteractionToSheet(localRes);
        return;
      }

      // Show thinking bubble and try Server-Side Gemini AI (Apps Script GEMINI_API_KEY)
      var pendingBubble = appendMsg('<span style="color:#1F5FA8; font-weight:700;">✨ Thinking (DJJ20263 AI Assistant)...</span>', 'bot');
      askServerGemini(localRes.redactedQuestion, function (srv) {
        if (srv && srv.ok && srv.mode === 'gemini' && srv.reply) {
          var isBlockedAi = String(srv.status || '').indexOf('BLOCKED') === 0;
          if (isBlockedAi) pendingBubble.className = 'eet-cb-msg bot blocked';
          var badge = isBlockedAi
            ? '<div style="font-size:0.72rem; font-weight:800; color:#991B1B; margin-bottom:4px;">🛡️ Guardrail Active</div>'
            : '<div style="font-size:0.72rem; font-weight:800; color:#0E7490; margin-bottom:4px;">✨ Gemini AI &bull; DJJ20263 Study Assistant</div>';
          var linkHint = '';
          if (!isBlockedAi && localRes.status === 'ANSWERED') {
            var mLink = localRes.replyHtml.match(/<div style="margin-top:8px;">[\s\S]*?<\/div>/);
            if (mLink) linkHint = mLink[0];
          }
          pendingBubble.innerHTML = badge + '<div>' + formatAiTextToHtml(srv.reply) + '</div>' + linkHint;
          bodyEl.scrollTop = bodyEl.scrollHeight;
          return;
        }
        if (srv && srv.ok && srv.mode === 'guardrail' && srv.reply) {
          pendingBubble.className = 'eet-cb-msg bot blocked';
          pendingBubble.innerHTML = '<strong>🔒 Blocked by Server Guardrail</strong><br>' + escapeHtml(srv.reply);
          bodyEl.scrollTop = bodyEl.scrollHeight;
          return;
        }
        // Seamless fallback to Built-in DJJ20263 Knowledge Base (if no GEMINI_API_KEY yet or offline)
        pendingBubble.innerHTML = localRes.replyHtml;
        bodyEl.scrollTop = bodyEl.scrollHeight;
        logInteractionToSheet(localRes);
      });
    }

    fab.addEventListener('click', function () {
      panel.classList.toggle('open');
      if (panel.classList.contains('open')) {
        inputEl.focus();
      }
    });

    closeBtn.addEventListener('click', function () {
      panel.classList.remove('open');
    });

    panel.querySelectorAll('.eet-cb-chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        handleQuery(chip.getAttribute('data-q'));
      });
    });

    formEl.addEventListener('submit', function (e) {
      e.preventDefault();
      var val = inputEl.value.trim();
      if (!val) return;
      inputEl.value = '';
      handleQuery(val);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountWidget);
  } else {
    mountWidget();
  }
})();
