/**
 * Tutorial 2.1 — Complete 100-Question Bank & Official Answer Scheme
 * Course: DJJ20263 Electrical & Electronic Technology (Topic 2: Electromagnetisms & Electrostatic)
 * 5 Balanced Groups (1 random question per group = 5 unique questions per student):
 *   G1: 2.1 Electromagnetism & Electrostatics (Q1–Q15)
 *   G2: 2.2 Magnetic Quantities, Faraday's & Lenz's Law (Q16–Q39)
 *   G3: 2.3 Magnetic Flux from Current (Q40–Q54)
 *   G4: 2.4.1–2.4.6 Inductance, Construction & Stored Energy (Q55–Q84)
 *   G5: 2.4.7–2.4.8 Series/Parallel L & C and Transformers (Q85–Q100)
 */

const TUTORIAL_2_1_BANK = [
  // ===== GROUP 1: 2.1 EXPLAIN ELECTROMAGNETISMS AND ELECTROSTATIC (Q1–Q15) =====
  {
    id: 'T2-Q001', no: 1, group: 'G1', subtopic: '2.1.1 Permanent & Temporary Magnets', type: 'theory',
    prompt: 'Differentiate between a permanent magnet and a temporary magnet in terms of their ability to retain magnetism after the external magnetic field is removed.',
    answer: 'A permanent magnet retains its magnetism for a long period after the external magnetizing field is removed, whereas a temporary magnet loses almost all of its magnetism immediately once the external field or electric current is switched off.',
    keywords: ['permanent', 'retain', 'temporary', 'loses', 'removed', 'field']
  },
  {
    id: 'T2-Q002', no: 2, group: 'G1', subtopic: '2.1.1 Permanent & Temporary Magnets', type: 'theory',
    prompt: 'State two suitable materials used to make permanent magnets and two suitable materials used for temporary magnets.',
    answer: 'Permanent magnets: hardened steel, Alnico (or hard ferrite / neodymium NdFeB). Temporary magnets: soft iron, silicon steel (or permalloy).',
    keywords: ['steel', 'alnico', 'neodymium', 'soft iron', 'silicon']
  },
  {
    id: 'T2-Q003', no: 3, group: 'G1', subtopic: '2.1.1 Permanent & Temporary Magnets', type: 'theory',
    prompt: 'Why is a soft iron core preferred over hardened steel in an electromagnetic relay?',
    answer: 'Soft iron has very low retentivity (remanence), so the relay armature can be magnetized quickly when the coil is energized and demagnetized immediately when current is cut off.',
    keywords: ['soft iron', 'low', 'retentivity', 'demagnetized', 'quickly', 'relay']
  },
  {
    id: 'T2-Q004', no: 4, group: 'G1', subtopic: '2.1.1 Permanent & Temporary Magnets', type: 'theory',
    prompt: 'Explain how the magnetic domains inside an iron bar change when magnetized by an external magnetic field and when that field is turned off.',
    answer: 'When an external magnetic field is applied, the magnetic domains align in the direction of the field. In a temporary magnet, the domains return to random orientation once the field is turned off; in a permanent magnet, most domains remain aligned.',
    keywords: ['domain', 'align', 'random', 'temporary', 'permanent']
  },
  {
    id: 'T2-Q005', no: 5, group: 'G1', subtopic: '2.1.1 Permanent & Temporary Magnets', type: 'theory',
    prompt: 'Give two practical applications of permanent magnets and two practical applications of temporary magnets in electrical and electronic engineering.',
    answer: 'Permanent magnets: loudspeakers, permanent-magnet DC motors (or moving-coil meters). Temporary magnets: electromagnetic relays, lifting cranes / electromagnets (or electric bells).',
    keywords: ['speaker', 'motor', 'relay', 'crane', 'bell']
  },
  {
    id: 'T2-Q006', no: 6, group: 'G1', subtopic: '2.1.2 Characteristics of Magnetic Materials', type: 'theory',
    prompt: 'Describe the fundamental difference between ferromagnetic, paramagnetic, and diamagnetic materials in terms of relative permeability (μr).',
    answer: 'Ferromagnetic materials have μr >> 1 (strongly attracted and easily magnetized); paramagnetic materials have μr slightly greater than 1 (weakly attracted); diamagnetic materials have μr slightly less than 1 (weakly repelled).',
    keywords: ['ferromagnetic', 'paramagnetic', 'diamagnetic', '1', 'attracted', 'repelled']
  },
  {
    id: 'T2-Q007', no: 7, group: 'G1', subtopic: '2.1.2 Characteristics of Magnetic Materials', type: 'theory',
    prompt: 'Classify the following materials as ferromagnetic, paramagnetic, or diamagnetic: nickel, copper, aluminium, cobalt, and bismuth.',
    answer: 'Ferromagnetic: nickel, cobalt. Paramagnetic: aluminium. Diamagnetic: copper, bismuth.',
    keywords: ['nickel', 'cobalt', 'aluminium', 'copper', 'bismuth']
  },
  {
    id: 'T2-Q008', no: 8, group: 'G1', subtopic: '2.1.2 Characteristics of Magnetic Materials', type: 'theory',
    prompt: 'What is meant by magnetic saturation in a ferromagnetic core?',
    answer: 'Magnetic saturation is the state where nearly all magnetic domains inside a ferromagnetic material are fully aligned, so further increases in magnetic field strength (H) produce little or no significant increase in flux density (B).',
    keywords: ['domain', 'aligned', 'saturation', 'flux', 'increase']
  },
  {
    id: 'T2-Q009', no: 9, group: 'G1', subtopic: '2.1.2 Characteristics of Magnetic Materials', type: 'theory',
    prompt: 'Explain the meaning of retentivity (remanence) and coercivity on a B–H hysteresis loop.',
    answer: 'Retentivity (remanence, Br) is the residual flux density remaining in the material when H = 0. Coercivity (Hc) is the reverse magnetic field strength required to reduce the residual flux density back to zero.',
    keywords: ['retentivity', 'remanence', 'residual', 'coercivity', 'reverse', 'zero']
  },
  {
    id: 'T2-Q010', no: 10, group: 'G1', subtopic: '2.1.2 Characteristics of Magnetic Materials', type: 'theory',
    prompt: 'Why are materials with a narrow hysteresis loop chosen for AC power transformer cores?',
    answer: 'A narrow hysteresis loop results in very small hysteresis energy loss during each alternating magnetization cycle of the AC supply.',
    keywords: ['narrow', 'hysteresis', 'loss', 'small', 'cycle', 'ac']
  },
  {
    id: 'T2-Q011', no: 11, group: 'G1', subtopic: '2.1.3 Electrostatic Charges', type: 'theory',
    prompt: 'Explain how electrostatic charge is produced when an ebonite rod is rubbed with a woollen cloth.',
    answer: 'Friction transfers electrons from the woollen cloth to the ebonite rod; the ebonite rod becomes negatively charged (excess electrons) while the woollen cloth becomes positively charged (deficiency of electrons).',
    keywords: ['friction', 'electron', 'ebonite', 'negative', 'positive', 'wool']
  },
  {
    id: 'T2-Q012', no: 12, group: 'G1', subtopic: '2.1.3 Electrostatic Charges', type: 'theory',
    prompt: 'State the law of electrostatic force between two like charges and two unlike charges.',
    answer: 'Like charges repel each other; unlike charges attract each other.',
    keywords: ['like', 'repel', 'unlike', 'attract']
  },
  {
    id: 'T2-Q013', no: 13, group: 'G1', subtopic: '2.1.3 Electrostatic Charges', type: 'calc',
    prompt: 'Two point charges q1 = 2 μC and q2 = 3 μC are placed at a distance r = 0.3 m in vacuum (k = 9 × 10^9 N·m^2/C^2). Calculate the magnitude of the electrostatic force between them.',
    answer: 'F = (k · q1 · q2) / r^2 = (9 × 10^9 × 2 × 10^-6 × 3 × 10^-6) / 0.3^2 = 0.054 / 0.09 = 0.6 N.',
    keywords: ['0.6', '0.054', '0.09', 'n']
  },
  {
    id: 'T2-Q014', no: 14, group: 'G1', subtopic: '2.1.3 Electrostatic Charges', type: 'theory',
    prompt: 'What is the difference between charging by friction, conduction (contact), and induction?',
    answer: 'Friction transfers electrons by rubbing two insulators together; conduction transfers charge directly when a charged object touches a conductor; induction redistributes charges on a conductor without physical contact, followed by earthing/grounding.',
    keywords: ['friction', 'conduction', 'contact', 'induction', 'ground', 'earth']
  },
  {
    id: 'T2-Q015', no: 15, group: 'G1', subtopic: '2.1.3 Electrostatic Charges', type: 'theory',
    prompt: 'Why must sensitive semiconductor components such as MOSFETs be handled using an anti-static grounding strap (ESD wrist strap)?',
    answer: 'Electrostatic discharge (ESD) from the human body can carry high voltage that punctures the ultra-thin gate oxide layer of a MOSFET; the ESD wrist strap safely drains excess static charge to earth.',
    keywords: ['esd', 'voltage', 'gate', 'oxide', 'mosfet', 'earth', 'ground']
  },

  // ===== GROUP 2: 2.2 BASIC MAGNETIC QUANTITIES, FARADAY & LENZ (Q16–Q39) =====
  {
    id: 'T2-Q016', no: 16, group: 'G2', subtopic: '2.2.1 North-South Magnetic Polarity', type: 'theory',
    prompt: 'Sketch or describe the direction of magnetic flux lines outside and inside a bar magnet between its North (N) and South (S) poles.',
    answer: 'Outside the magnet, magnetic flux lines run from the North (N) pole to the South (S) pole; inside the magnet, they complete a continuous closed loop from the South (S) pole back to the North (N) pole.',
    keywords: ['outside', 'north', 'south', 'inside', 'closed', 'loop']
  },
  {
    id: 'T2-Q017', no: 17, group: 'G2', subtopic: '2.2.1 North-South Magnetic Polarity', type: 'theory',
    prompt: 'Why do magnetic flux lines never intersect (cross) one another?',
    answer: 'Every point in space has only one unique resultant magnetic field direction; if two flux lines crossed, a single point would simultaneously have two different magnetic field directions, which is impossible.',
    keywords: ['unique', 'direction', 'intersect', 'cross', 'two']
  },
  {
    id: 'T2-Q018', no: 18, group: 'G2', subtopic: '2.2.1 North-South Magnetic Polarity', type: 'theory',
    prompt: 'If a bar magnet is cut exactly in half into two pieces, what magnetic polarity forms on each piece?',
    answer: 'Both halves become complete magnets, each having its own North (N) pole and South (S) pole.',
    keywords: ['both', 'complete', 'north', 'south']
  },
  {
    id: 'T2-Q019', no: 19, group: 'G2', subtopic: '2.2.1 North-South Magnetic Polarity', type: 'theory',
    prompt: 'The North pole of a magnet is brought close to end X of another magnet and repulsion is observed. Determine the polarity of end X and its opposite end Y.',
    answer: 'End X is a North (N) pole because like poles repel, and the opposite end Y is a South (S) pole.',
    keywords: ['north', 'repel', 'south', 'x', 'y']
  },
  {
    id: 'T2-Q020', no: 20, group: 'G2', subtopic: '2.2.1 North-South Magnetic Polarity', type: 'theory',
    prompt: 'State two main properties of magnetic lines of force besides running from North to South outside a magnet.',
    answer: 'Magnetic flux lines always form continuous closed loops, tend to contract longitudinally like stretched elastic bands, and repel each other laterally when parallel.',
    keywords: ['closed', 'loop', 'contract', 'elastic', 'repel']
  },
  {
    id: 'T2-Q021', no: 21, group: 'G2', subtopic: '2.2.2 Faraday & Lenz Law', type: 'theory',
    prompt: 'State Faraday\'s Law of Electromagnetic Induction for the electromotive force (EMF) induced in a coil.',
    answer: 'The magnitude of the induced EMF in a coil is directly proportional to the rate of change of magnetic flux linkage through the coil: e = N (dΦ / dt).',
    keywords: ['proportional', 'rate', 'change', 'flux', 'linkage', 'd']
  },
  {
    id: 'T2-Q022', no: 22, group: 'G2', subtopic: '2.2.2 Faraday & Lenz Law', type: 'theory',
    prompt: 'State Lenz\'s Law and explain the meaning of the negative sign in the equation e = −N (dΦ / dt).',
    answer: 'Lenz\'s Law states that the direction of the induced current or EMF always opposes the change in magnetic flux that produces it; the negative sign represents this opposition.',
    keywords: ['opposes', 'change', 'flux', 'negative', 'direction']
  },
  {
    id: 'T2-Q023', no: 23, group: 'G2', subtopic: '2.2.2 Faraday & Lenz Law', type: 'calc',
    prompt: 'A coil has N = 200 turns. The magnetic flux linking it changes uniformly from 0.02 Wb to 0.06 Wb in t = 0.4 s. Calculate the magnitude of the induced EMF.',
    answer: 'e = N · (ΔΦ / Δt) = 200 × ((0.06 − 0.02) / 0.4) = 200 × 0.1 = 20 V.',
    keywords: ['20', '0.04', '0.1', '200']
  },
  {
    id: 'T2-Q024', no: 24, group: 'G2', subtopic: '2.2.2 Faraday & Lenz Law', type: 'calc',
    prompt: 'The magnetic flux in a 500-turn coil decreases from 4 mWb to 1 mWb in 15 ms. Calculate the magnitude of the average induced EMF.',
    answer: 'e = 500 × ((4 − 1) × 10^-3 / (15 × 10^-3)) = 500 × (3 / 15) = 100 V.',
    keywords: ['100', '500', '3', '15']
  },
  {
    id: 'T2-Q025', no: 25, group: 'G2', subtopic: '2.2.2 Faraday & Lenz Law', type: 'calc',
    prompt: 'A straight conductor of length l = 0.5 m moves perpendicularly across a uniform magnetic field of flux density B = 0.8 T at velocity v = 4 m/s. Calculate the induced EMF (e = B l v).',
    answer: 'e = B · l · v = 0.8 × 0.5 × 4 = 1.6 V.',
    keywords: ['1.6', '0.8', '0.5', '4']
  },
  {
    id: 'T2-Q026', no: 26, group: 'G2', subtopic: '2.2.2 Faraday & Lenz Law', type: 'theory',
    prompt: 'The North pole of a bar magnet is pushed rapidly into one end of a closed solenoid. Determine the magnetic polarity induced at that end of the solenoid according to Lenz\'s Law.',
    answer: 'A North (N) pole is induced at the end of the solenoid facing the magnet in order to repel and oppose the approaching North pole.',
    keywords: ['north', 'repel', 'oppose', 'lenz']
  },
  {
    id: 'T2-Q027', no: 27, group: 'G2', subtopic: '2.2.3 Electromagnetic Strength Factors', type: 'theory',
    prompt: 'List four primary factors that affect the magnetic field strength of a cored electromagnet coil.',
    answer: '(1) Electric current (I), (2) Number of coil turns (N), (3) Core material permeability (μ), and (4) Mean magnetic path length (l) / air gap.',
    keywords: ['current', 'turns', 'permeability', 'core', 'length']
  },
  {
    id: 'T2-Q028', no: 28, group: 'G2', subtopic: '2.2.3 Electromagnetic Strength Factors', type: 'theory',
    prompt: 'Explain the effect of doubling the number of coil turns (N) on the magnetomotive force (MMF) if the current (I) is kept constant.',
    answer: 'Since MMF = N · I, doubling the number of turns N at constant current doubles the MMF (2×).',
    keywords: ['mmf', 'double', 'two', 'ni']
  },
  {
    id: 'T2-Q029', no: 29, group: 'G2', subtopic: '2.2.3 Electromagnetic Strength Factors', type: 'theory',
    prompt: 'Why does replacing an air core with a soft iron core increase magnetic flux density (B) dramatically even when coil current remains unchanged?',
    answer: 'Soft iron has a much higher relative permeability (μr) than air, greatly lowering magnetic reluctance and increasing flux density B = μ0 μr H.',
    keywords: ['permeability', 'higher', 'reluctance', 'lower', 'soft iron']
  },
  {
    id: 'T2-Q030', no: 30, group: 'G2', subtopic: '2.2.3 Electromagnetic Strength Factors', type: 'theory',
    prompt: 'How does the mean magnetic path length (l) affect magnetic field strength (H) for a fixed MMF?',
    answer: 'Magnetic field strength is inversely proportional to mean path length (H = NI / l); increasing l decreases H.',
    keywords: ['inversely', 'length', 'decreases', 'ni/l']
  },
  {
    id: 'T2-Q031', no: 31, group: 'G2', subtopic: '2.2.3 Electromagnetic Strength Factors', type: 'calc',
    prompt: 'Two electromagnets have identical dimensions and cores: Coil A carries 2 A with 150 turns while Coil B carries 1.5 A with 240 turns. Which electromagnet is stronger? Prove using MMF calculations.',
    answer: 'MMF_A = 150 × 2 = 300 A·t; MMF_B = 240 × 1.5 = 360 A·t. Therefore, Coil B is stronger.',
    keywords: ['300', '360', 'coil b', 'stronger']
  },
  {
    id: 'T2-Q032', no: 32, group: 'G2', subtopic: '2.2.4 Magnetic Quantities & SI Units', type: 'theory',
    prompt: 'State the symbol and SI unit for magnetomotive force (MMF), magnetic field strength (H), magnetic flux (Φ), and magnetic flux density (B).',
    answer: 'MMF: Fm, unit ampere-turn (A·t or A). Field strength: H, unit A/m. Magnetic flux: Φ, unit weber (Wb). Flux density: B, unit tesla (T or Wb/m^2).',
    keywords: ['a/m', 'weber', 'wb', 'tesla', 'ampere']
  },
  {
    id: 'T2-Q033', no: 33, group: 'G2', subtopic: '2.2.4 Magnetic Quantities & SI Units', type: 'theory',
    prompt: 'State the symbol and SI unit for permeability (μ) and magnetic reluctance (R or S).',
    answer: 'Permeability: symbol μ, SI unit henry per meter (H/m). Magnetic reluctance: symbol R or S, SI unit ampere-turn per weber (A·t/Wb or H^-1).',
    keywords: ['h/m', 'henry', 'a/wb', 'wb', 'reluctance']
  },
  {
    id: 'T2-Q034', no: 34, group: 'G2', subtopic: '2.2.4 Magnetic Quantities & SI Units', type: 'calc',
    prompt: 'A coil of N = 400 turns carries a current I = 2.5 A. Calculate the magnetomotive force (Fm / MMF).',
    answer: 'Fm = N · I = 400 × 2.5 = 1000 A·t.',
    keywords: ['1000', '400', '2.5']
  },
  {
    id: 'T2-Q035', no: 35, group: 'G2', subtopic: '2.2.4 Magnetic Quantities & SI Units', type: 'calc',
    prompt: 'A coil with MMF = 1000 A·t (N = 400 turns, I = 2.5 A) is wound on a ring core with mean magnetic path length l = 0.5 m. Calculate the magnetic field strength (H).',
    answer: 'H = Fm / l = 1000 / 0.5 = 2000 A/m.',
    keywords: ['2000', '1000', '0.5']
  },
  {
    id: 'T2-Q036', no: 36, group: 'G2', subtopic: '2.2.4 Magnetic Quantities & SI Units', type: 'calc',
    prompt: 'A total magnetic flux Φ = 1.2 mWb passes perpendicularly through a core cross-sectional area A = 4 × 10^-4 m^2. Calculate the magnetic flux density (B).',
    answer: 'B = Φ / A = (1.2 × 10^-3) / (4 × 10^-4) = 3 T.',
    keywords: ['3', '1.2', '4']
  },
  {
    id: 'T2-Q037', no: 37, group: 'G2', subtopic: '2.2.4 Magnetic Quantities & SI Units', type: 'calc',
    prompt: 'Given permeability of free space μ0 = 4π × 10^-7 H/m and relative permeability of an iron core μr = 500, calculate the absolute permeability of the core (μ).',
    answer: 'μ = μ0 · μr = (4π × 10^-7) × 500 = 2π × 10^-4 ≈ 6.28 × 10^-4 H/m.',
    keywords: ['6.28', '500', 'h/m']
  },
  {
    id: 'T2-Q038', no: 38, group: 'G2', subtopic: '2.2.4 Magnetic Quantities & SI Units', type: 'calc',
    prompt: 'Calculate the magnetic flux density (B) in an iron core with μ = 6.283 × 10^-4 H/m (μr = 500) when the magnetic field strength is H = 1000 A/m.',
    answer: 'B = μ · H = (6.283 × 10^-4) × 1000 ≈ 0.628 T.',
    keywords: ['0.628', '0.63', '1000']
  },
  {
    id: 'T2-Q039', no: 39, group: 'G2', subtopic: '2.2.4 Magnetic Quantities & SI Units', type: 'calc',
    prompt: 'A magnetic circuit has a mean length l = 0.4 m, cross-sectional area A = 2 × 10^-4 m^2, and permeability μ = 4 × 10^-4 H/m. Calculate the magnetic reluctance (S or R).',
    answer: 'S = l / (μ · A) = 0.4 / ((4 × 10^-4)(2 × 10^-4)) = 5 × 10^6 A·t/Wb.',
    keywords: ['5', '10^6', '5000000', '0.4']
  },

  // ===== GROUP 3: 2.3 MAGNETIC FLUX FROM CURRENT (Q40–Q54) =====
  {
    id: 'T2-Q040', no: 40, group: 'G3', subtopic: '2.3.1 Single Conductor', type: 'theory',
    prompt: 'Describe the shape of the magnetic flux pattern surrounding a straight conductor carrying direct current (DC).',
    answer: 'The magnetic flux lines form concentric circles lying in planes perpendicular to the axis of the conductor.',
    keywords: ['concentric', 'circle', 'perpendicular', 'conductor']
  },
  {
    id: 'T2-Q041', no: 41, group: 'G3', subtopic: '2.3.1 Single Conductor', type: 'theory',
    prompt: 'Explain how to use the Right-Hand Grip Rule to determine the direction of magnetic flux around a straight current-carrying conductor.',
    answer: 'Grip the conductor with your right hand so the thumb points in the direction of conventional current (+ to −); the curled fingers indicate the direction of the magnetic flux lines.',
    keywords: ['right', 'thumb', 'current', 'fingers', 'flux']
  },
  {
    id: 'T2-Q042', no: 42, group: 'G3', subtopic: '2.3.1 Single Conductor', type: 'theory',
    prompt: 'If a conductor cross-section displays a cross symbol (⊗), what is the direction of current and the rotation direction of the magnetic flux lines around it?',
    answer: 'The cross (⊗) means current flows INTO the page; the magnetic flux lines circulate in the CLOCKWISE direction.',
    keywords: ['into', 'page', 'clockwise']
  },
  {
    id: 'T2-Q043', no: 43, group: 'G3', subtopic: '2.3.1 Single Conductor', type: 'theory',
    prompt: 'If a conductor cross-section displays a dot symbol (⊙), what is the direction of current and the rotation direction of the magnetic flux lines around it?',
    answer: 'The dot (⊙) means current flows OUT of the page toward the viewer; the magnetic flux lines circulate in the COUNTER-CLOCKWISE (anticlockwise) direction.',
    keywords: ['out', 'page', 'counter', 'anticlockwise']
  },
  {
    id: 'T2-Q044', no: 44, group: 'G3', subtopic: '2.3.1 Single Conductor', type: 'theory',
    prompt: 'Explain how the density of magnetic flux lines changes as the radial distance from the center of a straight conductor increases.',
    answer: 'Flux lines become spaced further apart and magnetic field strength decreases inversely with radial distance (H = I / (2πr)).',
    keywords: ['decreases', 'inversely', 'distance', 'further', 'weaker']
  },
  {
    id: 'T2-Q045', no: 45, group: 'G3', subtopic: '2.3.2 Two Parallel Conductors', type: 'theory',
    prompt: 'Two parallel conductors carry current in the SAME direction. Describe the resultant flux pattern between them and state the type of force produced.',
    answer: 'Between the conductors, the opposing flux lines cancel out while outer flux loops encircle both wires; the resulting force is ATTRACTION.',
    keywords: ['cancel', 'attraction', 'attract', 'same']
  },
  {
    id: 'T2-Q046', no: 46, group: 'G3', subtopic: '2.3.2 Two Parallel Conductors', type: 'theory',
    prompt: 'Two parallel conductors carry current in OPPOSITE directions. Describe the resultant flux pattern between them and state the type of force produced.',
    answer: 'Between the conductors, the flux lines point in the same direction and reinforce/compress each other; the resulting force is REPULSION.',
    keywords: ['reinforce', 'compress', 'repulsion', 'repel', 'opposite']
  },
  {
    id: 'T2-Q047', no: 47, group: 'G3', subtopic: '2.3.2 Two Parallel Conductors', type: 'theory',
    prompt: 'Why is the resultant magnetic field strength zero at the midpoint between two parallel conductors carrying equal currents in the same direction?',
    answer: 'The magnetic fields produced by both conductors at the midpoint have equal magnitude but opposite directions, so their vector sum cancels to zero.',
    keywords: ['equal', 'opposite', 'cancel', 'zero', 'vector']
  },
  {
    id: 'T2-Q048', no: 48, group: 'G3', subtopic: '2.3.2 Two Parallel Conductors', type: 'theory',
    prompt: 'Give one practical engineering consequence of electromagnetic force between current-carrying conductors in high-current busbar or power cable systems.',
    answer: 'During high short-circuit fault currents, parallel busbars inside switchgear experience large mechanical attraction or repulsion forces, requiring rigid insulated mechanical bracing supports.',
    keywords: ['busbar', 'short-circuit', 'mechanical', 'force', 'support']
  },
  {
    id: 'T2-Q049', no: 49, group: 'G3', subtopic: '2.3.2 Two Parallel Conductors', type: 'theory',
    prompt: 'Two closely spaced parallel cables carry the supply current and return current for a high-current DC load. Do the cables attract or repel each other? Explain.',
    answer: 'They REPEL each other because the forward supply current and the return current flow in opposite directions.',
    keywords: ['repel', 'opposite', 'return']
  },
  {
    id: 'T2-Q050', no: 50, group: 'G3', subtopic: '2.3.3 Solenoid', type: 'theory',
    prompt: 'Explain how the Right-Hand Grip Rule is applied to a solenoid to identify its North (N) and South (S) poles.',
    answer: 'Curl the fingers of your right hand in the direction of conventional current flowing around the solenoid coils; the extended thumb points to the North (N) pole, and the opposite end is the South (S) pole.',
    keywords: ['curl', 'fingers', 'current', 'thumb', 'north', 'south']
  },
  {
    id: 'T2-Q051', no: 51, group: 'G3', subtopic: '2.3.3 Solenoid', type: 'theory',
    prompt: 'Describe the nature of the magnetic field inside the core of a long solenoid compared to the field outside it.',
    answer: 'Inside the solenoid, the flux lines are dense, parallel, and nearly uniform; outside the solenoid, the flux lines spread out widely and the field is much weaker.',
    keywords: ['inside', 'uniform', 'parallel', 'dense', 'outside', 'weaker']
  },
  {
    id: 'T2-Q052', no: 52, group: 'G3', subtopic: '2.3.3 Solenoid', type: 'calc',
    prompt: 'A solenoid of length l = 0.25 m has N = 500 turns and carries a current I = 1.5 A. Calculate the magnetic field strength (H) inside the solenoid.',
    answer: 'H = (N · I) / l = (500 × 1.5) / 0.25 = 750 / 0.25 = 3000 A/m.',
    keywords: ['3000', '750', '0.25']
  },
  {
    id: 'T2-Q053', no: 53, group: 'G3', subtopic: '2.3.3 Solenoid', type: 'theory',
    prompt: 'If the direction of DC current entering a solenoid is reversed, what changes occur to its magnetic poles and flux direction?',
    answer: 'The North (N) and South (S) poles swap ends and the direction of the magnetic flux lines reverses completely.',
    keywords: ['swap', 'reverse', 'north', 'south', 'flux']
  },
  {
    id: 'T2-Q054', no: 54, group: 'G3', subtopic: '2.3.3 Solenoid', type: 'theory',
    prompt: 'Why does a solenoid coil produce a much more concentrated magnetic field than a single straight wire carrying the same current?',
    answer: 'The magnetic fields generated by each adjacent turn overlap and add constructively along the central axis of the solenoid.',
    keywords: ['overlap', 'add', 'constructively', 'turns', 'axis']
  },

  // ===== GROUP 4: 2.4.1–2.4.6 INDUCTANCE, CONSTRUCTION & STORED ENERGY (Q55–Q84) =====
  {
    id: 'T2-Q055', no: 55, group: 'G4', subtopic: '2.4.1 Self-Inductance', type: 'theory',
    prompt: 'Define self-inductance (L) and state the SI unit of inductance.',
    answer: 'Self-inductance is the property of a coil to oppose any change in the current flowing through it by generating a self-induced EMF; its SI unit is the henry (H).',
    keywords: ['oppose', 'change', 'current', 'emf', 'henry']
  },
  {
    id: 'T2-Q056', no: 56, group: 'G4', subtopic: '2.4.1 Self-Inductance', type: 'calc',
    prompt: 'A 300-turn coil produces a magnetic flux Φ = 0.6 mWb when a current I = 2 A flows through it. Calculate its self-inductance (L = NΦ / I).',
    answer: 'L = (N · Φ) / I = (300 × 0.6 × 10^-3) / 2 = 0.09 H (90 mH).',
    keywords: ['0.09', '90', 'mh', '300']
  },
  {
    id: 'T2-Q057', no: 57, group: 'G4', subtopic: '2.4.1 Self-Inductance', type: 'calc',
    prompt: 'The current in an inductor L = 0.4 H changes uniformly from 1 A to 6 A in 0.2 s. Calculate the magnitude of the self-induced EMF (eL = L · di/dt).',
    answer: 'eL = L · (ΔI / Δt) = 0.4 × ((6 − 1) / 0.2) = 0.4 × 25 = 10 V.',
    keywords: ['10', '25', '0.4']
  },
  {
    id: 'T2-Q058', no: 58, group: 'G4', subtopic: '2.4.1 Self-Inductance', type: 'calc',
    prompt: 'An air-cored coil has N = 200 turns, length l = 0.2 m, and cross-sectional area A = 5 × 10^-4 m^2 (μ0 = 4π × 10^-7 H/m). Calculate its inductance (L = μ0 N^2 A / l).',
    answer: 'L = (4π × 10^-7 × 200^2 × 5 × 10^-4) / 0.2 ≈ 1.26 × 10^-4 H (0.126 mH).',
    keywords: ['1.26', '0.126', 'mh', '200']
  },
  {
    id: 'T2-Q059', no: 59, group: 'G4', subtopic: '2.4.1 Self-Inductance', type: 'theory',
    prompt: 'Explain how the inductance of a coil changes if the number of turns is doubled while the core length and cross-sectional area remain unchanged.',
    answer: 'The inductance increases by four times (4×) because L is proportional to N^2.',
    keywords: ['four', '4', 'n^2', 'square']
  },
  {
    id: 'T2-Q060', no: 60, group: 'G4', subtopic: '2.4.2 Mutual Inductance', type: 'theory',
    prompt: 'Define mutual inductance (M) between two magnetically coupled coils.',
    answer: 'Mutual inductance is the property of a pair of coils whereby a changing current in one coil induces an EMF in the second coil via shared magnetic flux; its SI unit is the henry (H).',
    keywords: ['changing', 'current', 'second', 'flux', 'henry']
  },
  {
    id: 'T2-Q061', no: 61, group: 'G4', subtopic: '2.4.2 Mutual Inductance', type: 'calc',
    prompt: 'Two coils have self-inductances L1 = 0.4 H and L2 = 0.9 H with a coefficient of coupling k = 0.8. Calculate the mutual inductance (M = k √(L1 L2)).',
    answer: 'M = k · √(L1 · L2) = 0.8 × √(0.4 × 0.9) = 0.8 × 0.6 = 0.48 H.',
    keywords: ['0.48', '0.6', '0.8']
  },
  {
    id: 'T2-Q062', no: 62, group: 'G4', subtopic: '2.4.2 Mutual Inductance', type: 'calc',
    prompt: 'When the current in Coil 1 changes at a rate of di1/dt = 50 A/s, an EMF of 12 V is induced in Coil 2. Calculate the mutual inductance (M).',
    answer: 'M = e2 / |di1/dt| = 12 / 50 = 0.24 H.',
    keywords: ['0.24', '12', '50']
  },
  {
    id: 'T2-Q063', no: 63, group: 'G4', subtopic: '2.4.2 Mutual Inductance', type: 'calc',
    prompt: 'Two coils with mutual inductance M = 0.15 H experience a primary current drop from 4 A to 0 A in 20 ms. Calculate the magnitude of the EMF induced in the secondary coil.',
    answer: 'e2 = M · (|ΔI1| / Δt) = 0.15 × (4 / 0.02) = 0.15 × 200 = 30 V.',
    keywords: ['30', '200', '0.15']
  },
  {
    id: 'T2-Q064', no: 64, group: 'G4', subtopic: '2.4.2 Mutual Inductance', type: 'theory',
    prompt: 'State two physical factors that increase the coefficient of coupling (k) between two adjacent coils.',
    answer: 'Placing the two coils closer together (or winding them coaxially/overlapping) and winding them on a common high-permeability ferromagnetic core.',
    keywords: ['closer', 'distance', 'common', 'core', 'permeability']
  },
  {
    id: 'T2-Q065', no: 65, group: 'G4', subtopic: '2.4.3 Inductor Construction', type: 'theory',
    prompt: 'List three basic construction components of an inductor.',
    answer: 'Conductive coil winding (typically enamelled copper wire), coil former/bobbin, and core (air, laminated iron, or ferrite).',
    keywords: ['wire', 'copper', 'bobbin', 'former', 'core']
  },
  {
    id: 'T2-Q066', no: 66, group: 'G4', subtopic: '2.4.3 Inductor Construction', type: 'theory',
    prompt: 'Compare the use of air core, laminated iron core, and ferrite core inductors in terms of operating frequency range.',
    answer: 'Laminated iron cores are used for low frequencies (power/audio), ferrite cores for medium-to-high frequencies (switching/RF), and air cores for very high frequencies (RF/VHF).',
    keywords: ['low', 'iron', 'ferrite', 'high', 'air', 'rf']
  },
  {
    id: 'T2-Q067', no: 67, group: 'G4', subtopic: '2.4.3 Inductor Construction', type: 'theory',
    prompt: 'Why is enamelled copper wire used to wind inductor coils?',
    answer: 'The thin enamel insulation prevents adjacent turns from short-circuiting while allowing tightly packed windings.',
    keywords: ['insulation', 'short', 'turns', 'packed', 'enamel']
  },
  {
    id: 'T2-Q068', no: 68, group: 'G4', subtopic: '2.4.3 Inductor Construction', type: 'theory',
    prompt: 'What is the main purpose of laminating and insulating the iron core in low-frequency inductors?',
    answer: 'To increase the resistance of eddy current paths and significantly reduce eddy current heat loss in the core.',
    keywords: ['eddy', 'current', 'resistance', 'loss', 'heat']
  },
  {
    id: 'T2-Q069', no: 69, group: 'G4', subtopic: '2.4.4 Transformer Construction', type: 'theory',
    prompt: 'List the three main parts of a basic transformer and state the function of each.',
    answer: 'Primary winding (receives input AC power), secondary winding (delivers output AC power to the load), and laminated magnetic core (provides a low-reluctance path for mutual magnetic flux).',
    keywords: ['primary', 'secondary', 'core', 'flux', 'load']
  },
  {
    id: 'T2-Q070', no: 70, group: 'G4', subtopic: '2.4.4 Transformer Construction', type: 'theory',
    prompt: 'Distinguish between core-type and shell-type transformer core constructions.',
    answer: 'A core-type transformer has a single rectangular magnetic loop with windings on the outer limbs; a shell-type transformer has three limbs with both windings wound concentrically on the central limb.',
    keywords: ['core-type', 'shell-type', 'limb', 'central', 'rectangular']
  },
  {
    id: 'T2-Q071', no: 71, group: 'G4', subtopic: '2.4.4 Transformer Construction', type: 'theory',
    prompt: 'Why are the primary and secondary windings of a transformer electrically insulated from each other while sharing the same magnetic core?',
    answer: 'Electrical insulation provides galvanic isolation and allows voltage transformation according to the turns ratio, while the shared magnetic core transfers energy via mutual magnetic flux.',
    keywords: ['isolation', 'turns', 'ratio', 'magnetic', 'flux']
  },
  {
    id: 'T2-Q072', no: 72, group: 'G4', subtopic: '2.4.4 Transformer Construction', type: 'theory',
    prompt: 'Explain how silicon-steel laminations reduce eddy current loss in a transformer core.',
    answer: 'Thin insulated silicon-steel laminations break up eddy current loops into smaller, higher-resistance paths, reducing I^2R core power loss.',
    keywords: ['thin', 'insulated', 'eddy', 'resistance', 'loss']
  },
  {
    id: 'T2-Q073', no: 73, group: 'G4', subtopic: '2.4.5 Capacitor Construction', type: 'theory',
    prompt: 'Explain the basic construction of a parallel-plate capacitor and the function of the dielectric material between the plates.',
    answer: 'It consists of two parallel conducting plates separated by an insulating dielectric; the dielectric blocks DC flow between the plates and increases charge storage capacity via electric polarization.',
    keywords: ['two', 'plates', 'dielectric', 'insulating', 'charge', 'polarization']
  },
  {
    id: 'T2-Q074', no: 74, group: 'G4', subtopic: '2.4.5 Capacitor Construction', type: 'calc',
    prompt: 'A parallel-plate capacitor has plate area A = 0.02 m^2, plate separation d = 0.5 mm, and a dielectric with absolute permittivity ε = 4.425 × 10^-11 F/m. Calculate its capacitance (C = εA / d).',
    answer: 'C = (ε · A) / d = (4.425 × 10^-11 × 0.02) / (0.5 × 10^-3) = 1.77 × 10^-9 F (1.77 nF).',
    keywords: ['1.77', 'nf', '10^-9', '0.02']
  },
  {
    id: 'T2-Q075', no: 75, group: 'G4', subtopic: '2.4.5 Capacitor Construction', type: 'theory',
    prompt: 'State the effect on capacitance (C) if the overlapping plate area is doubled and the distance between the plates is halved.',
    answer: 'Capacitance increases by four times (4×) because C is proportional to A / d (2 ÷ 0.5 = 4).',
    keywords: ['four', '4', 'a/d', 'increases']
  },
  {
    id: 'T2-Q076', no: 76, group: 'G4', subtopic: '2.4.5 Capacitor Construction', type: 'theory',
    prompt: 'Why must an electrolytic capacitor be connected with the correct polarity in a DC circuit?',
    answer: 'Reverse polarity breaks down its thin oxide dielectric layer, causing high leakage current, severe overheating, and risk of leakage or explosion.',
    keywords: ['reverse', 'oxide', 'leakage', 'overheating', 'explode']
  },
  {
    id: 'T2-Q077', no: 77, group: 'G4', subtopic: '2.4.6 Stored Energy in L & C', type: 'theory',
    prompt: 'State the formulas for energy stored in the magnetic field of an inductor (WL) and in the electric field of a capacitor (WC).',
    answer: 'Inductor: WL = (1/2) L I^2 (Joules). Capacitor: WC = (1/2) C V^2 (Joules).',
    keywords: ['0.5', '1/2', 'li^2', 'cv^2']
  },
  {
    id: 'T2-Q078', no: 78, group: 'G4', subtopic: '2.4.6 Stored Energy in L & C', type: 'calc',
    prompt: 'An inductor L = 0.5 H carries a steady DC current I = 4 A. Calculate the magnetic energy stored in it.',
    answer: 'WL = 0.5 × L × I^2 = 0.5 × 0.5 × 4^2 = 0.25 × 16 = 4 J.',
    keywords: ['4', '16', '0.5']
  },
  {
    id: 'T2-Q079', no: 79, group: 'G4', subtopic: '2.4.6 Stored Energy in L & C', type: 'calc',
    prompt: 'The energy stored in an inductor L = 200 mH is 0.9 J. Calculate the current flowing through the inductor.',
    answer: 'I = √(2 · WL / L) = √((2 × 0.9) / 0.2) = √9 = 3 A.',
    keywords: ['3', '9', '0.2', '0.9']
  },
  {
    id: 'T2-Q080', no: 80, group: 'G4', subtopic: '2.4.6 Stored Energy in L & C', type: 'calc',
    prompt: 'A capacitor C = 100 μF is charged until the voltage across it reaches V = 20 V. Calculate the electrostatic energy stored.',
    answer: 'WC = 0.5 × (100 × 10^-6) × 20^2 = 0.02 J (20 mJ).',
    keywords: ['0.02', '20', 'mj', '400']
  },
  {
    id: 'T2-Q081', no: 81, group: 'G4', subtopic: '2.4.6 Stored Energy in L & C', type: 'calc',
    prompt: 'A capacitor C = 470 μF stores a charge Q = 4.7 mC. Calculate the voltage across the capacitor and the energy stored.',
    answer: 'V = Q / C = (4.7 × 10^-3) / (470 × 10^-6) = 10 V; WC = 0.5 × Q × V = 0.5 × 4.7 × 10^-3 × 10 = 0.0235 J (23.5 mJ).',
    keywords: ['10', '0.0235', '23.5']
  },
  {
    id: 'T2-Q082', no: 82, group: 'G4', subtopic: '2.4.6 Stored Energy in L & C', type: 'theory',
    prompt: 'If the current through an inductor is doubled, by what factor does the stored magnetic energy increase? Explain.',
    answer: 'It increases by four times (4×) because stored energy is directly proportional to the square of current (WL ∝ I^2).',
    keywords: ['four', '4', 'square', 'i^2']
  },
  {
    id: 'T2-Q083', no: 83, group: 'G4', subtopic: '2.4.6 Stored Energy in L & C', type: 'theory',
    prompt: 'If the voltage across a capacitor is halved, what fraction of the original electrostatic energy remains?',
    answer: 'One-quarter (1/4 or 25%) of the original energy remains because stored energy is proportional to voltage squared (WC ∝ V^2).',
    keywords: ['quarter', '1/4', '25', 'v^2']
  },
  {
    id: 'T2-Q084', no: 84, group: 'G4', subtopic: '2.4.6 Stored Energy in L & C', type: 'calc',
    prompt: 'An inductor L = 40 mH carries I = 5 A and a capacitor C = 500 μF is charged to V = 40 V. Which component stores more energy, and by how much?',
    answer: 'WL = 0.5 × 0.04 × 5^2 = 0.5 J; WC = 0.5 × 500 × 10^-6 × 40^2 = 0.4 J. The inductor stores more energy by 0.1 J.',
    keywords: ['0.5', '0.4', '0.1', 'inductor']
  },

  // ===== GROUP 5: 2.4.7–2.4.8 SERIES/PARALLEL L & C AND TRANSFORMERS (Q85–Q100) =====
  {
    id: 'T2-Q085', no: 85, group: 'G5', subtopic: '2.4.7 Series & Parallel L and C', type: 'calc',
    prompt: 'Three uncoupled inductors L1 = 2 H, L2 = 3 H, and L3 = 5 H are connected in series. Calculate the total inductance (LT).',
    answer: 'LT = L1 + L2 + L3 = 2 + 3 + 5 = 10 H.',
    keywords: ['10', '2', '3', '5']
  },
  {
    id: 'T2-Q086', no: 86, group: 'G5', subtopic: '2.4.7 Series & Parallel L and C', type: 'calc',
    prompt: 'Two uncoupled inductors L1 = 6 H and L2 = 3 H are connected in parallel. Calculate the total inductance (LT).',
    answer: 'LT = (6 × 3) / (6 + 3) = 18 / 9 = 2 H.',
    keywords: ['2', '18', '9']
  },
  {
    id: 'T2-Q087', no: 87, group: 'G5', subtopic: '2.4.7 Series & Parallel L and C', type: 'calc',
    prompt: 'Inductor L1 = 4 mH is connected in series with the parallel combination of L2 = 12 mH and L3 = 4 mH (no mutual coupling). Calculate LT.',
    answer: 'L23 = (12 × 4) / (12 + 4) = 3 mH; LT = 4 + 3 = 7 mH.',
    keywords: ['7', '3', 'mh']
  },
  {
    id: 'T2-Q088', no: 88, group: 'G5', subtopic: '2.4.7 Series & Parallel L and C', type: 'calc',
    prompt: 'Two inductors L1 = 0.4 H and L2 = 0.6 H with mutual inductance M = 0.15 H are connected in series aiding. Calculate LT = L1 + L2 + 2M.',
    answer: 'LT = 0.4 + 0.6 + 2(0.15) = 1.0 + 0.3 = 1.3 H.',
    keywords: ['1.3', '0.3', '0.15']
  },
  {
    id: 'T2-Q089', no: 89, group: 'G5', subtopic: '2.4.7 Series & Parallel L and C', type: 'calc',
    prompt: 'Two inductors L1 = 0.4 H and L2 = 0.6 H with mutual inductance M = 0.15 H are connected in series opposing. Calculate LT = L1 + L2 − 2M.',
    answer: 'LT = 0.4 + 0.6 − 2(0.15) = 1.0 − 0.3 = 0.7 H.',
    keywords: ['0.7', '0.3', '0.15']
  },
  {
    id: 'T2-Q090', no: 90, group: 'G5', subtopic: '2.4.7 Series & Parallel L and C', type: 'calc',
    prompt: 'Three capacitors C1 = 10 μF, C2 = 22 μF, and C3 = 47 μF are connected in parallel. Calculate the total capacitance (CT).',
    answer: 'CT = C1 + C2 + C3 = 10 + 22 + 47 = 79 μF.',
    keywords: ['79', '10', '22', '47']
  },
  {
    id: 'T2-Q091', no: 91, group: 'G5', subtopic: '2.4.7 Series & Parallel L and C', type: 'calc',
    prompt: 'Two capacitors C1 = 6 μF and C2 = 3 μF are connected in series across an 18 V DC supply. Calculate CT, the charge on each capacitor (Q), and the voltage across each capacitor (V1, V2).',
    answer: 'CT = (6 × 3) / (6 + 3) = 2 μF; Q = CT · V = 2 μF × 18 V = 36 μC on each capacitor; V1 = 36 / 6 = 6 V, V2 = 36 / 3 = 12 V.',
    keywords: ['2', '36', '6', '12']
  },
  {
    id: 'T2-Q092', no: 92, group: 'G5', subtopic: '2.4.7 Series & Parallel L and C', type: 'calc',
    prompt: 'Capacitor C1 = 4 μF is connected in series with the parallel combination of C2 = 2 μF and C3 = 2 μF across a 24 V DC supply. Calculate CT, total charge QT, and voltage across each capacitor.',
    answer: 'C23 = 2 + 2 = 4 μF; CT = (4 × 4) / (4 + 4) = 2 μF; QT = 2 μF × 24 V = 48 μC; V1 = 48 / 4 = 12 V, and V2 = V3 = 24 − 12 = 12 V.',
    keywords: ['2', '48', '12', '4']
  },
  {
    id: 'T2-Q093', no: 93, group: 'G5', subtopic: '2.4.8 Transformers', type: 'calc',
    prompt: 'An ideal transformer has Np = 800 primary turns and Ns = 200 secondary turns. Calculate the turns ratio (Np / Ns) and state the type of transformer.',
    answer: 'Turns ratio Np / Ns = 800 / 200 = 4 (or 4:1); it is a step-down transformer.',
    keywords: ['4', '4:1', 'step-down']
  },
  {
    id: 'T2-Q094', no: 94, group: 'G5', subtopic: '2.4.8 Transformers', type: 'calc',
    prompt: 'An ideal transformer with Np = 800 turns and Ns = 200 turns is connected to a primary voltage Vp = 240 V. Calculate the secondary voltage (Vs).',
    answer: 'Vs = Vp × (Ns / Np) = 240 × (200 / 800) = 60 V.',
    keywords: ['60', '240', '200', '800']
  },
  {
    id: 'T2-Q095', no: 95, group: 'G5', subtopic: '2.4.8 Transformers', type: 'calc',
    prompt: 'A step-up transformer raises voltage from Vp = 120 V to Vs = 480 V. If the primary winding has Np = 300 turns, calculate the number of secondary turns (Ns).',
    answer: 'Ns = Np × (Vs / Vp) = 300 × (480 / 120) = 1200 turns.',
    keywords: ['1200', '300', '480', '120']
  },
  {
    id: 'T2-Q096', no: 96, group: 'G5', subtopic: '2.4.8 Transformers', type: 'calc',
    prompt: 'An ideal transformer delivers a secondary load current Is = 8 A at Vs = 30 V from a primary supply Vp = 240 V. Calculate the primary current (Ip).',
    answer: 'Ip = Is × (Vs / Vp) = 8 × (30 / 240) = 1 A.',
    keywords: ['1', '8', '30', '240']
  },
  {
    id: 'T2-Q097', no: 97, group: 'G5', subtopic: '2.4.8 Transformers', type: 'calc',
    prompt: 'An ideal transformer has a turns ratio Np : Ns = 5 : 2. If the primary current is Ip = 1.6 A, calculate the secondary current (Is).',
    answer: 'Is = Ip × (Np / Ns) = 1.6 × (5 / 2) = 4 A.',
    keywords: ['4', '1.6', '5', '2']
  },
  {
    id: 'T2-Q098', no: 98, group: 'G5', subtopic: '2.4.8 Transformers', type: 'calc',
    prompt: 'A 50 Hz transformer has Np = 500 turns, Ns = 100 turns, and maximum core flux Φm = 4 mWb. Calculate the RMS primary EMF (Ep) and secondary EMF (Es) using E = 4.44 f N Φm.',
    answer: 'Ep = 4.44 × 50 × 500 × (4 × 10^-3) = 444 V; Es = 4.44 × 50 × 100 × (4 × 10^-3) = 88.8 V.',
    keywords: ['444', '88.8', '4.44']
  },
  {
    id: 'T2-Q099', no: 99, group: 'G5', subtopic: '2.4.8 Transformers', type: 'calc',
    prompt: 'A 50 Hz transformer has a core cross-sectional area A = 0.01 m^2 and maximum flux density Bm = 1.2 T. If Np = 400 turns, calculate the primary EMF (Ep).',
    answer: 'Φm = Bm × A = 1.2 × 0.01 = 0.012 Wb; Ep = 4.44 × 50 × 400 × 0.012 = 1065.6 V.',
    keywords: ['0.012', '1065.6', '4.44']
  },
  {
    id: 'T2-Q100', no: 100, group: 'G5', subtopic: '2.4.8 Transformers', type: 'calc',
    prompt: 'An ideal 240 V / 24 V transformer feeds a resistive load RL = 6 Ω on the secondary side. Calculate the secondary current (Is), primary current (Ip), and power absorbed by the load (PL).',
    answer: 'Is = Vs / RL = 24 / 6 = 4 A; Ip = Is × (Vs / Vp) = 4 × (24 / 240) = 0.4 A; PL = Vs × Is = 24 × 4 = 96 W.',
    keywords: ['4', '0.4', '96']
  }
];

module.exports = { TUTORIAL_2_1_BANK };
