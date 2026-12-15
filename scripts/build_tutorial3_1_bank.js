/**
 * Tutorial 3.1 — Complete 100-Question Bank & Official Answer Scheme
 * Course: DJJ20263 Electrical & Electronic Technology (Topic 3: Motor & Generator)
 * 5 Balanced Groups (1 random question per group = 5 unique questions per student):
 *   G1: 3.1 Definitions of Generator & Electric Motors (Q1–Q15)
 *   G2: 3.2 Basic Components of Electrical Motors (Q16–Q30)
 *   G3: 3.3.1–3.3.2 Fleming's Rules, Voltage, Torque, Speed & Efficiency (Q31–Q50)
 *   G4: 3.3.3–3.3.4 Working Mechanisms & DC/AC Applications (Q51–Q75)
 *   G5: 3.4 Synchronous Speed, Slip, Rotor Speed & Rotor Frequency (Q76–Q100)
 */

const TUTORIAL_3_1_BANK = [
  // ===== GROUP 1: 3.1 DEFINITIONS OF GENERATOR & MOTORS (Q1–Q15) =====
  {
    id: 'T3-Q001', no: 1, group: 'G1', subtopic: '3.1 Machine Definitions', type: 'theory',
    prompt: 'Define an electrical generator in terms of energy conversion and state the physical law on which its operation is based.',
    answer: 'An electrical generator converts mechanical energy into electrical energy based on Faraday\'s law of electromagnetic induction.',
    keywords: ['mechanical', 'electrical', 'faraday', 'induction']
  },
  {
    id: 'T3-Q002', no: 2, group: 'G1', subtopic: '3.1 Machine Definitions', type: 'theory',
    prompt: 'Define a DC motor and state the type of electrical supply it requires at its input terminals.',
    answer: 'A DC motor converts direct-current (DC) electrical energy into mechanical rotational energy; it requires a DC voltage supply at its input terminals.',
    keywords: ['dc', 'direct', 'mechanical', 'rotational', 'supply']
  },
  {
    id: 'T3-Q003', no: 3, group: 'G1', subtopic: '3.1 Machine Definitions', type: 'theory',
    prompt: 'Define an AC motor and explain how it differs fundamentally from a DC motor in terms of input supply.',
    answer: 'An AC motor converts alternating-current (AC) electrical energy into mechanical energy; unlike a DC motor, it is driven by sinusoidal (single-phase or polyphase) AC rather than steady DC.',
    keywords: ['ac', 'alternating', 'sinusoidal', 'mechanical', 'dc']
  },
  {
    id: 'T3-Q004', no: 4, group: 'G1', subtopic: '3.1 Machine Definitions', type: 'theory',
    prompt: 'Define an induction (asynchronous) motor and explain why its rotor does not rotate at synchronous speed under normal motoring operation.',
    answer: 'An induction motor is an AC motor whose rotor currents are induced electromagnetically by the stator rotating magnetic field; its rotor runs slightly below synchronous speed because relative motion (slip) is needed to induce rotor current and torque.',
    keywords: ['induced', 'rotating', 'slip', 'below', 'torque']
  },
  {
    id: 'T3-Q005', no: 5, group: 'G1', subtopic: '3.1 Machine Definitions', type: 'theory',
    prompt: 'Define a synchronous motor and state the relationship between its rotor speed and the stator rotating magnetic field speed in steady state.',
    answer: 'A synchronous motor is an AC motor whose rotor rotates at the exact same average speed as the stator rotating magnetic field (Nr = Ns) under steady-state operation.',
    keywords: ['synchronous', 'exact', 'same', 'nr', 'ns']
  },
  {
    id: 'T3-Q006', no: 6, group: 'G1', subtopic: '3.1 Machine Definitions', type: 'theory',
    prompt: 'Define a stepper motor and explain what is meant by its step angle.',
    answer: 'A stepper motor is a brushless DC motor that divides a full rotation into discrete equal angular increments; the step angle is the angular displacement per input control pulse.',
    keywords: ['discrete', 'angle', 'pulse', 'increment', 'stepper']
  },
  {
    id: 'T3-Q007', no: 7, group: 'G1', subtopic: '3.1 Machine Definitions', type: 'theory',
    prompt: 'Define a brushless DC (BLDC) motor and state what replaces the mechanical commutator and carbon brushes.',
    answer: 'A brushless DC (BLDC) motor uses a permanent-magnet rotor and stator windings switched by an electronic controller (inverter / ESC with rotor position sensors or sensorless detection) instead of mechanical brushes and a commutator.',
    keywords: ['permanent', 'electronic', 'controller', 'inverter', 'esc']
  },
  {
    id: 'T3-Q008', no: 8, group: 'G1', subtopic: '3.1 Machine Definitions', type: 'theory',
    prompt: 'Define a servo motor and name the essential element that enables closed-loop position or speed control.',
    answer: 'A servo motor is a rotary or linear actuator paired with a controller for accurate position, velocity, or torque control; a feedback sensor (such as an encoder, resolver, or potentiometer) enables closed-loop control.',
    keywords: ['closed-loop', 'feedback', 'encoder', 'sensor', 'position']
  },
  {
    id: 'T3-Q009', no: 9, group: 'G1', subtopic: '3.1 Machine Definitions', type: 'theory',
    prompt: 'Compare a stepper motor and a servo motor in terms of feedback control and typical positioning applications.',
    answer: 'Stepper motors commonly run open-loop by counting pulses and suit light-to-moderate precision positioning (such as 3D printers), whereas servo motors use closed-loop feedback and handle higher speeds and dynamic load changes (such as CNC axes and robot arms).',
    keywords: ['open-loop', 'closed-loop', 'feedback', 'printer', 'cnc', 'robot']
  },
  {
    id: 'T3-Q010', no: 10, group: 'G1', subtopic: '3.1 Machine Definitions', type: 'theory',
    prompt: 'Classify the following machines as either AC-supplied or DC-supplied (including electronically commutated DC): squirrel-cage induction motor, permanent-magnet brushed motor, BLDC motor, and salient-pole synchronous motor.',
    answer: 'AC-supplied: squirrel-cage induction motor, salient-pole synchronous motor. DC-supplied: permanent-magnet brushed motor, BLDC motor (electronically commutated from a DC bus).',
    keywords: ['induction', 'synchronous', 'brushed', 'bldc', 'ac', 'dc']
  },
  {
    id: 'T3-Q011', no: 11, group: 'G1', subtopic: '3.1 Machine Definitions', type: 'theory',
    prompt: 'Explain why an induction motor is called a singly excited machine whereas a wound-rotor synchronous motor is called a doubly excited machine.',
    answer: 'An induction motor takes external electrical excitation only on its stator (rotor current is induced), whereas a wound-rotor synchronous motor takes AC excitation on its stator and separate DC excitation on its rotor field winding.',
    keywords: ['singly', 'stator', 'doubly', 'ac', 'dc', 'rotor']
  },
  {
    id: 'T3-Q012', no: 12, group: 'G1', subtopic: '3.1 Machine Definitions', type: 'calc',
    prompt: 'A stepper motor has a step angle of 1.8°. Calculate how many full steps are required to complete one full revolution (360°).',
    answer: 'Steps per revolution = 360° / 1.8° = 200 steps.',
    keywords: ['200', '360', '1.8']
  },
  {
    id: 'T3-Q013', no: 13, group: 'G1', subtopic: '3.1 Machine Definitions', type: 'theory',
    prompt: 'State two advantages of a brushless DC motor over a conventional brushed DC motor of the same power rating.',
    answer: 'No brush wear or commutator sparking (lower maintenance and longer service life), plus higher efficiency and better heat dissipation from stator windings.',
    keywords: ['wear', 'maintenance', 'life', 'efficiency', 'sparking']
  },
  {
    id: 'T3-Q014', no: 14, group: 'G1', subtopic: '3.1 Machine Definitions', type: 'theory',
    prompt: 'Explain the role of the error signal inside a servo motor drive system when the load shaft is disturbed from its target angle.',
    answer: 'The feedback sensor detects the deviation from the target position, generating a non-zero error signal that commands the drive amplifier to apply corrective current and torque until the error returns toward zero.',
    keywords: ['feedback', 'deviation', 'error', 'corrective', 'torque', 'zero']
  },
  {
    id: 'T3-Q015', no: 15, group: 'G1', subtopic: '3.1 Machine Definitions', type: 'theory',
    prompt: 'Identify which motor type from Section 3.1 is most suitable for maintaining constant speed independent of load torque variations up to pull-out torque, and explain why.',
    answer: 'A synchronous motor, because its rotor stays magnetically locked to the stator rotating magnetic field at Ns = 120f/P regardless of load torque up to its pull-out limit.',
    keywords: ['synchronous', 'locked', 'constant', '120f/p']
  },

  // ===== GROUP 2: 3.2 BASIC MOTOR COMPONENTS (Q16–Q30) =====
  {
    id: 'T3-Q016', no: 16, group: 'G2', subtopic: '3.2 Basic Components', type: 'theory',
    prompt: 'Explain the function of the stator in an electrical motor and state why stator cores are typically built from laminated silicon steel.',
    answer: 'The stator is the stationary outer magnetic structure housing the primary/field windings; thin insulated silicon-steel laminations reduce eddy-current and hysteresis core losses.',
    keywords: ['stationary', 'winding', 'laminated', 'eddy', 'hysteresis', 'loss']
  },
  {
    id: 'T3-Q017', no: 17, group: 'G2', subtopic: '3.2 Basic Components', type: 'theory',
    prompt: 'Explain the function of the rotor and distinguish between a squirrel-cage rotor and a wound rotor.',
    answer: 'The rotor is the rotating inner assembly that delivers torque to the shaft. A squirrel-cage rotor has conductive bars shorted by end rings, while a wound rotor has insulated polyphase windings brought out to slip rings.',
    keywords: ['rotating', 'bars', 'end rings', 'wound', 'slip rings']
  },
  {
    id: 'T3-Q018', no: 18, group: 'G2', subtopic: '3.2 Basic Components', type: 'theory',
    prompt: 'Describe the role of the copper coil (winding) inside both the stator and armature assemblies of electrical machines.',
    answer: 'Coils carry current to establish magnetic fields (field windings) or interact with magnetic flux to develop torque and induced EMF (armature windings).',
    keywords: ['current', 'magnetic', 'field', 'torque', 'emf']
  },
  {
    id: 'T3-Q019', no: 19, group: 'G2', subtopic: '3.2 Basic Components', type: 'theory',
    prompt: 'Explain the mechanical function of the motor shaft and identify two stresses it experiences during operation.',
    answer: 'The shaft transmits mechanical torque and rotation from the rotor to the driven load; it experiences torsional shear stress and bending stress.',
    keywords: ['torque', 'load', 'torsional', 'shear', 'bending']
  },
  {
    id: 'T3-Q020', no: 20, group: 'G2', subtopic: '3.2 Basic Components', type: 'theory',
    prompt: 'Explain the purpose of bearings in an electrical motor and state two symptoms of worn motor bearings.',
    answer: 'Bearings support the rotor shaft radially and axially with low friction; common wear symptoms include excessive noise/grinding and elevated vibration or bearing temperature.',
    keywords: ['support', 'friction', 'noise', 'vibration', 'temperature']
  },
  {
    id: 'T3-Q021', no: 21, group: 'G2', subtopic: '3.2 Basic Components', type: 'theory',
    prompt: 'Describe the function and typical material composition of brushes in a brushed DC motor or wound-rotor machine.',
    answer: 'Brushes provide sliding electrical contact between stationary terminals and the rotating commutator or slip rings; they are typically made of carbon or graphite blends.',
    keywords: ['sliding', 'contact', 'commutator', 'carbon', 'graphite']
  },
  {
    id: 'T3-Q022', no: 22, group: 'G2', subtopic: '3.2 Basic Components', type: 'theory',
    prompt: 'Explain the role of a split-ring commutator in a DC motor and in a DC generator.',
    answer: 'In a DC motor it reverses armature coil current every half-turn to keep torque unidirectional; in a DC generator it rectifies the alternating coil EMF into unidirectional terminal voltage.',
    keywords: ['reverses', 'half-turn', 'unidirectional', 'rectifies', 'dc']
  },
  {
    id: 'T3-Q023', no: 23, group: 'G2', subtopic: '3.2 Basic Components', type: 'theory',
    prompt: 'Explain the function of slip rings in an AC generator (alternator) or wound-rotor induction motor.',
    answer: 'Slip rings provide continuous sliding electrical connection to a rotating winding without reversing polarity each half-turn (passing AC out of an alternator or connecting external resistors/excitation to a rotor).',
    keywords: ['continuous', 'sliding', 'without', 'reversing', 'ac']
  },
  {
    id: 'T3-Q024', no: 24, group: 'G2', subtopic: '3.2 Basic Components', type: 'theory',
    prompt: 'Distinguish clearly between a commutator and a pair of slip rings in terms of physical construction and output/input waveform.',
    answer: 'A commutator is a single cylindrical ring split into insulated copper segments that reverses current polarity every half-turn, whereas slip rings are continuous unbroken rings that maintain constant electrical connection to each coil end.',
    keywords: ['split', 'segments', 'reverses', 'continuous', 'unbroken']
  },
  {
    id: 'T3-Q025', no: 25, group: 'G2', subtopic: '3.2 Basic Components', type: 'theory',
    prompt: 'Explain why carbon-graphite is generally preferred over solid copper for manufacturing motor brushes.',
    answer: 'Carbon-graphite is self-lubricating, wears sacrificially to protect the harder copper commutator or rings, and has higher contact resistance that helps limit sparking during commutation.',
    keywords: ['lubricating', 'wear', 'protect', 'copper', 'sparking']
  },
  {
    id: 'T3-Q026', no: 26, group: 'G2', subtopic: '3.2 Basic Components', type: 'theory',
    prompt: 'Describe what happens to commutation in a brushed DC motor if brush spring tension becomes too weak.',
    answer: 'Contact resistance rises, brushes bounce on the commutator surface, and heavy arcing/sparking accelerates wear and heating.',
    keywords: ['bounce', 'arcing', 'sparking', 'wear', 'heating']
  },
  {
    id: 'T3-Q027', no: 27, group: 'G2', subtopic: '3.2 Basic Components', type: 'theory',
    prompt: 'Identify which components from Section 3.2 are present in a standard squirrel-cage induction motor and which are absent.',
    answer: 'Present: stator, rotor (squirrel cage), stator coils, shaft, and bearings. Absent: brushes, commutator, and slip rings.',
    keywords: ['stator', 'rotor', 'shaft', 'bearings', 'absent', 'brushes', 'commutator']
  },
  {
    id: 'T3-Q028', no: 28, group: 'G2', subtopic: '3.2 Basic Components', type: 'theory',
    prompt: 'Explain the purpose of mica insulation placed between adjacent copper segments of a DC commutator.',
    answer: 'Mica insulates neighboring commutator segments from one another while withstanding high operating temperatures and mechanical clamping forces.',
    keywords: ['insulates', 'segments', 'temperature', 'mica']
  },
  {
    id: 'T3-Q029', no: 29, group: 'G2', subtopic: '3.2 Basic Components', type: 'theory',
    prompt: 'Describe how a keyed shaft prevents slip between the motor shaft and a coupled mechanical load such as a pulley or gear.',
    answer: 'A metal key fits tightly into matching keyways cut into both the shaft and the hub, locking them together positively against relative rotation.',
    keywords: ['key', 'keyway', 'hub', 'lock', 'rotation']
  },
  {
    id: 'T3-Q030', no: 30, group: 'G2', subtopic: '3.2 Basic Components', type: 'theory',
    prompt: 'Explain why rotor bars in many squirrel-cage induction motors are slightly skewed relative to the shaft axis.',
    answer: 'Skewing rotor bars reduces magnetic cogging torque (slot ripple), lowers acoustic noise, and smooths torque production.',
    keywords: ['cogging', 'ripple', 'noise', 'smooth', 'torque']
  },

  // ===== GROUP 3: 3.3.1–3.3.2 FLEMING'S RULES, VOLTAGE, TORQUE, SPEED & EFFICIENCY (Q31–Q50) =====
  {
    id: 'T3-Q031', no: 31, group: 'G3', subtopic: '3.3.1 Fleming\'s Laws', type: 'theory',
    prompt: 'State Fleming\'s Right-Hand Rule and identify what the thumb, forefinger, and middle finger represent.',
    answer: 'Thumb = direction of conductor motion (force applied); forefinger = direction of magnetic field (North to South); middle finger = direction of induced conventional current.',
    keywords: ['thumb', 'motion', 'forefinger', 'field', 'middle', 'induced', 'current']
  },
  {
    id: 'T3-Q032', no: 32, group: 'G3', subtopic: '3.3.1 Fleming\'s Laws', type: 'theory',
    prompt: 'State Fleming\'s Left-Hand Rule and identify what the thumb, forefinger, and middle finger represent.',
    answer: 'Thumb = direction of mechanical force (motion); forefinger = direction of magnetic field (North to South); middle finger = direction of conventional current.',
    keywords: ['thumb', 'force', 'forefinger', 'field', 'middle', 'current']
  },
  {
    id: 'T3-Q033', no: 33, group: 'G3', subtopic: '3.3.1 Fleming\'s Laws', type: 'theory',
    prompt: 'Explain which Fleming rule applies to generator action and which applies to motor action.',
    answer: 'Fleming\'s Right-Hand Rule applies to generator action (induced EMF/current from motion), and Fleming\'s Left-Hand Rule applies to motor action (force/motion from current in a magnetic field).',
    keywords: ['right', 'generator', 'left', 'motor']
  },
  {
    id: 'T3-Q034', no: 34, group: 'G3', subtopic: '3.3.1 Fleming\'s Laws', type: 'theory',
    prompt: 'In a generator, the magnetic field points from left to right (North to South) and a conductor is moved upward. Using Fleming\'s Right-Hand Rule, determine the direction of the induced conventional current.',
    answer: 'Out of the page (⊙) toward the viewer.',
    keywords: ['out', 'page']
  },
  {
    id: 'T3-Q035', no: 35, group: 'G3', subtopic: '3.3.1 Fleming\'s Laws', type: 'theory',
    prompt: 'In a motor, the magnetic field points from North (top) to South (bottom) and conventional current flows into the page (⊗). Using Fleming\'s Left-Hand Rule, determine the direction of force on the conductor.',
    answer: 'To the left.',
    keywords: ['left']
  },
  {
    id: 'T3-Q036', no: 36, group: 'G3', subtopic: '3.3.2 Voltage, Torque, Speed & Efficiency', type: 'theory',
    prompt: 'Define back EMF (Eb) in a DC motor and explain why it opposes the applied supply voltage (Vt).',
    answer: 'Back EMF (Eb) is the voltage induced in the rotating armature conductors cutting the magnetic field; by Lenz\'s law it opposes the applied voltage Vt and limits armature current.',
    keywords: ['induced', 'rotating', 'lenz', 'opposes', 'limits']
  },
  {
    id: 'T3-Q037', no: 37, group: 'G3', subtopic: '3.3.2 Voltage, Torque, Speed & Efficiency', type: 'theory',
    prompt: 'State the voltage equation relating terminal voltage (Vt), back EMF (Eb), armature current (Ia), and armature resistance (Ra) for a DC motor and for a DC generator.',
    answer: 'DC motor: Vt = Eb + Ia·Ra. DC generator: Vt = E − Ia·Ra.',
    keywords: ['vt', 'eb', 'ia', 'ra']
  },
  {
    id: 'T3-Q038', no: 38, group: 'G3', subtopic: '3.3.2 Voltage, Torque, Speed & Efficiency', type: 'theory',
    prompt: 'State the formula relating electromagnetic torque (T), mechanical output power (Pout), and rotational speed (N in rpm).',
    answer: 'T = Pout / ω = Pout / (2πN / 60) = (60 · Pout) / (2πN).',
    keywords: ['60', '2', 'pout', 'n']
  },
  {
    id: 'T3-Q039', no: 39, group: 'G3', subtopic: '3.3.2 Voltage, Torque, Speed & Efficiency', type: 'theory',
    prompt: 'Explain how armature torque (Ta) in a DC motor depends on magnetic flux per pole (Φ) and armature current (Ia).',
    answer: 'Armature torque is directly proportional to the product of magnetic flux per pole and armature current: Ta = kt · Φ · Ia.',
    keywords: ['proportional', 'flux', 'armature', 'current']
  },
  {
    id: 'T3-Q040', no: 40, group: 'G3', subtopic: '3.3.2 Voltage, Torque, Speed & Efficiency', type: 'theory',
    prompt: 'Define motor efficiency (η) and name three major categories of power loss in an electrical motor.',
    answer: 'η = (Pout / Pin) × 100%. Three major loss categories: copper (I^2R) losses, core/iron (hysteresis and eddy-current) losses, and mechanical (friction and windage) losses.',
    keywords: ['pout', 'pin', 'copper', 'core', 'mechanical', 'friction']
  },
  {
    id: 'T3-Q041', no: 41, group: 'G3', subtopic: '3.3.2 Voltage, Torque, Speed & Efficiency', type: 'calc',
    prompt: 'A DC generator generates an internal EMF of E = 220 V while supplying an armature current of Ia = 10 A through an armature resistance of Ra = 0.5 Ω. Calculate the terminal voltage Vt.',
    answer: 'Vt = E − Ia·Ra = 220 − (10)(0.5) = 215 V.',
    keywords: ['215', '220', '5']
  },
  {
    id: 'T3-Q042', no: 42, group: 'G3', subtopic: '3.3.2 Voltage, Torque, Speed & Efficiency', type: 'calc',
    prompt: 'A DC motor operates from a Vt = 240 V supply with an armature current of Ia = 15 A and armature resistance Ra = 0.4 Ω. Calculate the back EMF (Eb).',
    answer: 'Eb = Vt − Ia·Ra = 240 − (15)(0.4) = 234 V.',
    keywords: ['234', '240', '6']
  },
  {
    id: 'T3-Q043', no: 43, group: 'G3', subtopic: '3.3.2 Voltage, Torque, Speed & Efficiency', type: 'calc',
    prompt: 'An electrical motor delivers a mechanical output power of Pout = 3141.59 W at a speed of N = 1500 rpm. Calculate the shaft torque (T).',
    answer: 'T = 3141.59 / (2π × 1500 / 60) = 3141.59 / 157.08 ≈ 20 N·m.',
    keywords: ['20', '157', '3141']
  },
  {
    id: 'T3-Q044', no: 44, group: 'G3', subtopic: '3.3.2 Voltage, Torque, Speed & Efficiency', type: 'calc',
    prompt: 'A DC motor develops a torque of 12 N·m when carrying an armature current of 4 A. Assuming constant field flux, calculate the torque when the armature current increases to 7 A.',
    answer: 'T2 = T1 × (Ia2 / Ia1) = 12 × (7 / 4) = 21 N·m.',
    keywords: ['21', '12', '7', '4']
  },
  {
    id: 'T3-Q045', no: 45, group: 'G3', subtopic: '3.3.2 Voltage, Torque, Speed & Efficiency', type: 'calc',
    prompt: 'A motor draws an electrical input power of Pin = 2500 W and delivers Pout = 2125 W at the shaft. Calculate its efficiency (η).',
    answer: 'η = (2125 / 2500) × 100% = 85%.',
    keywords: ['85', '2125', '2500']
  },
  {
    id: 'T3-Q046', no: 46, group: 'G3', subtopic: '3.3.2 Voltage, Torque, Speed & Efficiency', type: 'calc',
    prompt: 'A DC motor takes 12.5 A from a 240 V DC supply and runs at an efficiency of 84%. Calculate the input power (Pin), output power (Pout), and total power losses (Ploss).',
    answer: 'Pin = 240 × 12.5 = 3000 W; Pout = 0.84 × 3000 = 2520 W; Ploss = 3000 − 2520 = 480 W.',
    keywords: ['3000', '2520', '480']
  },
  {
    id: 'T3-Q047', no: 47, group: 'G3', subtopic: '3.3.2 Voltage, Torque, Speed & Efficiency', type: 'calc',
    prompt: 'A motor runs at Nnl = 1500 rpm on no load and drops to Nfl = 1440 rpm at full load. Calculate the percentage speed regulation.',
    answer: '%SR = ((1500 − 1440) / 1440) × 100% ≈ 4.17%.',
    keywords: ['4.17', '60', '1440']
  },
  {
    id: 'T3-Q048', no: 48, group: 'G3', subtopic: '3.3.2 Voltage, Torque, Speed & Efficiency', type: 'calc',
    prompt: 'A DC shunt motor with constant flux produces a back EMF of 210 V at 1200 rpm. Find its speed when the back EMF drops to 175 V.',
    answer: 'N2 = N1 × (Eb2 / Eb1) = 1200 × (175 / 210) = 1000 rpm.',
    keywords: ['1000', '175', '210']
  },
  {
    id: 'T3-Q049', no: 49, group: 'G3', subtopic: '3.3.2 Voltage, Torque, Speed & Efficiency', type: 'calc',
    prompt: 'Calculate the mechanical output power (in W) produced by a motor shaft delivering 25 N·m of torque at 1200 rpm.',
    answer: 'Pout = T × (2πN / 60) = 25 × (2π × 1200 / 60) ≈ 3141.59 W.',
    keywords: ['3141', '3142', '25', '1200']
  },
  {
    id: 'T3-Q050', no: 50, group: 'G3', subtopic: '3.3.2 Voltage, Torque, Speed & Efficiency', type: 'calc',
    prompt: 'A motor delivers Pout = 2700 W while experiencing copper losses of 180 W and combined core and mechanical losses of 120 W. Calculate its efficiency.',
    answer: 'Pin = 2700 + 180 + 120 = 3000 W; η = (2700 / 3000) × 100% = 90%.',
    keywords: ['3000', '90', '2700']
  },

  // ===== GROUP 4: 3.3.3–3.3.4 WORKING MECHANISMS & DC/AC APPLICATIONS (Q51–Q75) =====
  {
    id: 'T3-Q051', no: 51, group: 'G4', subtopic: '3.3.3 DC vs AC Mechanisms', type: 'theory',
    prompt: 'Explain step by step how continuous unidirectional rotation is produced in a single-coil brushed DC motor.',
    answer: 'Current flows through opposite sides of the coil in opposite directions inside the magnetic field, generating a torque couple; as the coil passes vertical, the split-ring commutator swaps brush contacts so the side moving past each pole always carries current in the same direction.',
    keywords: ['couple', 'commutator', 'swaps', 'unidirectional', 'pole']
  },
  {
    id: 'T3-Q052', no: 52, group: 'G4', subtopic: '3.3.3 DC vs AC Mechanisms', type: 'theory',
    prompt: 'Describe why current in the armature coil of a brushed DC motor must reverse every half-revolution (180°).',
    answer: 'Without reversing coil current every 180°, the electromagnetic force on each coil side would reverse after passing vertical and rock the coil back and forth instead of rotating continuously.',
    keywords: ['reverse', '180', 'force', 'continuously']
  },
  {
    id: 'T3-Q053', no: 53, group: 'G4', subtopic: '3.3.3 DC vs AC Mechanisms', type: 'theory',
    prompt: 'Explain how a three-phase stator winding supplied with balanced three-phase AC creates a rotating magnetic field (RMF).',
    answer: 'Three windings spaced 120° electrically apart carry currents shifted 120° in time; their vector sum produces a magnetic field of constant amplitude rotating smoothly at Ns = 120f/P.',
    keywords: ['120', 'vector', 'constant', 'rotating', '120f/p']
  },
  {
    id: 'T3-Q054', no: 54, group: 'G4', subtopic: '3.3.3 DC vs AC Mechanisms', type: 'theory',
    prompt: 'Describe how rotor currents are produced in a squirrel-cage induction motor without any electrical connection to the rotor.',
    answer: 'The stator rotating magnetic field sweeps across the rotor bars, inducing EMF and circulating currents in the shorted cage by Faraday\'s law.',
    keywords: ['sweeps', 'rotor', 'bars', 'inducing', 'faraday']
  },
  {
    id: 'T3-Q055', no: 55, group: 'G4', subtopic: '3.3.3 DC vs AC Mechanisms', type: 'theory',
    prompt: 'Explain why a single-phase induction motor produces zero net starting torque without an auxiliary starting mechanism.',
    answer: 'A single-phase winding produces a pulsating magnetic field equivalent to two equal fields rotating in opposite directions, creating equal and opposite torques at standstill (Nr = 0).',
    keywords: ['pulsating', 'opposite', 'equal', 'cancel', 'zero']
  },
  {
    id: 'T3-Q056', no: 56, group: 'G4', subtopic: '3.3.3 DC vs AC Mechanisms', type: 'theory',
    prompt: 'Name two common starting methods used in single-phase AC induction motors.',
    answer: 'Capacitor-start (or permanent split-capacitor) and split-phase resistance-start (or shaded-pole for small motors).',
    keywords: ['capacitor', 'split-phase', 'shaded-pole']
  },
  {
    id: 'T3-Q057', no: 57, group: 'G4', subtopic: '3.3.3 DC vs AC Mechanisms', type: 'theory',
    prompt: 'Explain how a synchronous motor locks into synchronism once its rotor is brought close to synchronous speed.',
    answer: 'Opposite magnetic poles on the DC-excited rotor and the stator rotating magnetic field attract and lock together, turning at Ns.',
    keywords: ['opposite', 'poles', 'attract', 'lock', 'ns']
  },
  {
    id: 'T3-Q058', no: 58, group: 'G4', subtopic: '3.3.3 DC vs AC Mechanisms', type: 'theory',
    prompt: 'Compare the torque-producing mechanism of a brushed DC motor with that of a three-phase induction motor.',
    answer: 'A brushed DC motor conducts armature current directly through brushes and a commutator into a stationary field, whereas a three-phase induction motor induces rotor current electromagnetically from a rotating stator field.',
    keywords: ['brushes', 'commutator', 'stationary', 'induces', 'rotating']
  },
  {
    id: 'T3-Q059', no: 59, group: 'G4', subtopic: '3.3.3 DC vs AC Mechanisms', type: 'theory',
    prompt: 'Explain what happens to the direction of rotation of a three-phase induction motor when any two of its three supply lines are swapped.',
    answer: 'The phase sequence reverses, reversing the direction of the rotating magnetic field and therefore reversing the rotor rotation direction.',
    keywords: ['phase', 'sequence', 'reverses', 'direction']
  },
  {
    id: 'T3-Q060', no: 60, group: 'G4', subtopic: '3.3.3 DC vs AC Mechanisms', type: 'theory',
    prompt: 'Explain how reversing only the armature connections (while keeping field polarity unchanged) affects the rotation of a separately excited DC motor.',
    answer: 'Reversing armature current while keeping field flux direction fixed reverses the electromagnetic force and torque, reversing motor rotation.',
    keywords: ['reverses', 'force', 'torque', 'rotation']
  },
  {
    id: 'T3-Q061', no: 61, group: 'G4', subtopic: '3.3.4 DC & AC Applications', type: 'theory',
    prompt: 'State two industrial or automotive applications well suited to a DC series motor and justify the choice using its starting torque characteristic.',
    answer: 'Electric traction/locomotives and hoists/cranes (or car starters), because a DC series motor produces very high starting torque (T ∝ Ia^2 before saturation).',
    keywords: ['traction', 'crane', 'hoist', 'starter', 'high', 'starting', 'torque']
  },
  {
    id: 'T3-Q062', no: 62, group: 'G4', subtopic: '3.3.4 DC & AC Applications', type: 'theory',
    prompt: 'State two applications suited to a DC shunt motor where nearly constant speed under varying load is desirable.',
    answer: 'Lathes/machine tools and centrifugal pumps or blowers, where relatively flat speed-torque regulation is helpful.',
    keywords: ['lathe', 'machine', 'pump', 'blower', 'constant']
  },
  {
    id: 'T3-Q063', no: 63, group: 'G4', subtopic: '3.3.4 DC & AC Applications', type: 'theory',
    prompt: 'Give three common industrial applications of three-phase squirrel-cage induction motors.',
    answer: 'Centrifugal pumps, industrial fans/blowers, and factory conveyors or compressors.',
    keywords: ['pump', 'fan', 'conveyor', 'compressor']
  },
  {
    id: 'T3-Q064', no: 64, group: 'G4', subtopic: '3.3.4 DC & AC Applications', type: 'theory',
    prompt: 'Give three household appliance applications of single-phase AC induction motors.',
    answer: 'Washing machines, refrigerator compressors, and ceiling or table fans.',
    keywords: ['washing', 'refrigerator', 'fan']
  },
  {
    id: 'T3-Q065', no: 65, group: 'G4', subtopic: '3.3.4 DC & AC Applications', type: 'theory',
    prompt: 'Explain why universal motors are widely used in portable power tools and vacuum cleaners.',
    answer: 'They operate on either AC or DC and reach high speeds with high power-to-weight ratio in compact handheld frames.',
    keywords: ['ac', 'dc', 'high speed', 'compact', 'weight']
  },
  {
    id: 'T3-Q066', no: 66, group: 'G4', subtopic: '3.3.4 DC & AC Applications', type: 'theory',
    prompt: 'State two applications where synchronous motors are preferred over induction motors, including power factor correction.',
    answer: 'Large constant-speed compressors/pumps and synchronous condensers (over-excited to supply leading reactive power for power factor correction).',
    keywords: ['constant', 'compressor', 'power factor', 'leading']
  },
  {
    id: 'T3-Q067', no: 67, group: 'G4', subtopic: '3.3.4 DC & AC Applications', type: 'theory',
    prompt: 'Give two practical applications of stepper motors in automation or consumer hardware.',
    answer: '3D printer axis positioning and camera/scanner indexing mechanisms (or CNC plotters).',
    keywords: ['3d printer', 'scanner', 'camera', 'cnc']
  },
  {
    id: 'T3-Q068', no: 68, group: 'G4', subtopic: '3.3.4 DC & AC Applications', type: 'theory',
    prompt: 'Give two practical applications of brushless DC (BLDC) motors in modern appliances, drones, or electric vehicles.',
    answer: 'Quadcopter/drone propulsion and electric vehicle traction drives (as well as inverter air-conditioner fans).',
    keywords: ['drone', 'ev', 'electric vehicle', 'fan', 'inverter']
  },
  {
    id: 'T3-Q069', no: 69, group: 'G4', subtopic: '3.3.4 DC & AC Applications', type: 'theory',
    prompt: 'Give two practical applications of servo motors in robotics or CNC manufacturing.',
    answer: 'Articulated industrial robot joints and CNC milling/turning feed axes.',
    keywords: ['robot', 'cnc', 'axis', 'joint']
  },
  {
    id: 'T3-Q070', no: 70, group: 'G4', subtopic: '3.3.4 DC & AC Applications', type: 'theory',
    prompt: 'Select an appropriate motor type for a variable-speed conveyor belt requiring rugged low-maintenance operation in a factory, and briefly justify your choice.',
    answer: 'A three-phase squirrel-cage induction motor driven by a variable frequency drive (VFD), because it is rugged, brushless, low maintenance, and supports smooth speed control.',
    keywords: ['induction', 'vfd', 'rugged', 'maintenance']
  },
  {
    id: 'T3-Q071', no: 71, group: 'G4', subtopic: '3.3.4 DC & AC Applications', type: 'theory',
    prompt: 'Select an appropriate motor type for a battery-powered quadcopter propeller and briefly justify your choice.',
    answer: 'A brushless DC (BLDC) motor, offering high power-to-weight ratio, high efficiency, fast response, and no brush wear.',
    keywords: ['bldc', 'brushless', 'efficiency', 'weight']
  },
  {
    id: 'T3-Q072', no: 72, group: 'G4', subtopic: '3.3.4 DC & AC Applications', type: 'theory',
    prompt: 'Select an appropriate motor type for a CNC milling machine axis requiring high-accuracy closed-loop positioning.',
    answer: 'An AC or DC servo motor with encoder feedback, delivering high dynamic torque and accurate closed-loop position control.',
    keywords: ['servo', 'encoder', 'closed-loop', 'position']
  },
  {
    id: 'T3-Q073', no: 73, group: 'G4', subtopic: '3.3.4 DC & AC Applications', type: 'theory',
    prompt: 'Explain why brushed DC motors generally require more frequent maintenance than squirrel-cage induction motors in dusty environments.',
    answer: 'Dust can contaminate the commutator surface and accelerate brush wear and arcing, whereas squirrel-cage induction motors have no sliding electrical contacts.',
    keywords: ['dust', 'commutator', 'wear', 'arcing', 'no', 'contacts']
  },
  {
    id: 'T3-Q074', no: 74, group: 'G4', subtopic: '3.3.4 DC & AC Applications', type: 'theory',
    prompt: 'Compare DC motors and AC induction motors in terms of initial cost, speed-control simplicity (historically vs with modern VFDs), and maintenance needs.',
    answer: 'Squirrel-cage induction motors generally cost less and need less maintenance than brushed DC motors; brushed DC drives historically had simpler speed control, though modern VFDs give AC motors wide, efficient speed control.',
    keywords: ['cost', 'maintenance', 'vfd', 'speed']
  },
  {
    id: 'T3-Q075', no: 75, group: 'G4', subtopic: '3.3.4 DC & AC Applications', type: 'theory',
    prompt: 'State one safety precaution when disconnecting or reversing a loaded industrial motor.',
    answer: 'Isolate and lock out/tag out (LOTO) the supply and allow the rotor to come to a complete stop before reversing phase leads or servicing.',
    keywords: ['isolate', 'loto', 'stop', 'lock']
  },

  // ===== GROUP 5: 3.4 SYNCHRONOUS SPEED, SLIP, ROTOR SPEED & FREQUENCY (Q76–Q100) =====
  {
    id: 'T3-Q076', no: 76, group: 'G5', subtopic: '3.4 Speed, Slip & Rotor Frequency', type: 'calc',
    prompt: 'Calculate the synchronous speed (Ns) of a 4-pole AC induction motor connected to a 50 Hz supply.',
    answer: 'Ns = (120 × f) / P = (120 × 50) / 4 = 1500 rpm.',
    keywords: ['1500', '120', '50', '4']
  },
  {
    id: 'T3-Q077', no: 77, group: 'G5', subtopic: '3.4 Speed, Slip & Rotor Frequency', type: 'calc',
    prompt: 'Calculate the synchronous speed (Ns) of a 6-pole AC motor connected to a 60 Hz supply.',
    answer: 'Ns = (120 × 60) / 6 = 1200 rpm.',
    keywords: ['1200', '60', '6']
  },
  {
    id: 'T3-Q078', no: 78, group: 'G5', subtopic: '3.4 Speed, Slip & Rotor Frequency', type: 'calc',
    prompt: 'A 2-pole induction motor operates on a 50 Hz supply. Determine its synchronous speed (Ns).',
    answer: 'Ns = (120 × 50) / 2 = 3000 rpm.',
    keywords: ['3000', '50', '2']
  },
  {
    id: 'T3-Q079', no: 79, group: 'G5', subtopic: '3.4 Speed, Slip & Rotor Frequency', type: 'calc',
    prompt: 'Determine the synchronous speed (Ns) of an 8-pole induction motor connected to a 50 Hz supply.',
    answer: 'Ns = (120 × 50) / 8 = 750 rpm.',
    keywords: ['750', '50', '8']
  },
  {
    id: 'T3-Q080', no: 80, group: 'G5', subtopic: '3.4 Speed, Slip & Rotor Frequency', type: 'calc',
    prompt: 'A 4-pole, 60 Hz induction motor runs at a rotor speed of Nr = 1710 rpm. Calculate Ns, percentage slip (%s), and rotor frequency (fr).',
    answer: 'Ns = (120 × 60) / 4 = 1800 rpm; %s = ((1800 − 1710) / 1800) × 100% = 5%; fr = 0.05 × 60 = 3 Hz.',
    keywords: ['1800', '5', '3']
  },
  {
    id: 'T3-Q081', no: 81, group: 'G5', subtopic: '3.4 Speed, Slip & Rotor Frequency', type: 'calc',
    prompt: 'A 4-pole, 50 Hz three-phase induction motor runs at Nr = 1440 rpm at full load. Find Ns, per-unit slip (s), percentage slip, and rotor frequency (fr).',
    answer: 'Ns = 1500 rpm; s = (1500 − 1440) / 1500 = 0.04 (4%); fr = 0.04 × 50 = 2 Hz.',
    keywords: ['1500', '0.04', '4', '2']
  },
  {
    id: 'T3-Q082', no: 82, group: 'G5', subtopic: '3.4 Speed, Slip & Rotor Frequency', type: 'calc',
    prompt: 'A 6-pole, 50 Hz induction motor operates at Nr = 950 rpm. Calculate Ns, percentage slip, and rotor current frequency (fr).',
    answer: 'Ns = 1000 rpm; %s = ((1000 − 950) / 1000) × 100% = 5%; fr = 0.05 × 50 = 2.5 Hz.',
    keywords: ['1000', '5', '2.5']
  },
  {
    id: 'T3-Q083', no: 83, group: 'G5', subtopic: '3.4 Speed, Slip & Rotor Frequency', type: 'calc',
    prompt: 'A 4-pole, 50 Hz induction motor runs with a slip of 5%. Calculate the rotor speed (Nr) and rotor frequency (fr).',
    answer: 'Ns = 1500 rpm; Nr = (1 − 0.05) × 1500 = 1425 rpm; fr = 0.05 × 50 = 2.5 Hz.',
    keywords: ['1500', '1425', '2.5']
  },
  {
    id: 'T3-Q084', no: 84, group: 'G5', subtopic: '3.4 Speed, Slip & Rotor Frequency', type: 'calc',
    prompt: 'A 6-pole, 60 Hz induction motor operates at 4% slip. Find its synchronous speed (Ns), rotor speed (Nr), and rotor frequency (fr).',
    answer: 'Ns = 1200 rpm; Nr = (1 − 0.04) × 1200 = 1152 rpm; fr = 0.04 × 60 = 2.4 Hz.',
    keywords: ['1200', '1152', '2.4']
  },
  {
    id: 'T3-Q085', no: 85, group: 'G5', subtopic: '3.4 Speed, Slip & Rotor Frequency', type: 'calc',
    prompt: 'A 2-pole, 50 Hz induction motor runs with 3% slip. Calculate Ns, Nr, and fr.',
    answer: 'Ns = 3000 rpm; Nr = (1 − 0.03) × 3000 = 2910 rpm; fr = 0.03 × 50 = 1.5 Hz.',
    keywords: ['3000', '2910', '1.5']
  },
  {
    id: 'T3-Q086', no: 86, group: 'G5', subtopic: '3.4 Speed, Slip & Rotor Frequency', type: 'calc',
    prompt: 'A 4-pole, 50 Hz motor runs at Nr = 1425 rpm under heavy load. Calculate the slip speed (Ns − Nr), percentage slip, and rotor frequency (fr).',
    answer: 'Ns = 1500 rpm; slip speed = 1500 − 1425 = 75 rpm; %s = 5%; fr = 2.5 Hz.',
    keywords: ['1500', '75', '5', '2.5']
  },
  {
    id: 'T3-Q087', no: 87, group: 'G5', subtopic: '3.4 Speed, Slip & Rotor Frequency', type: 'calc',
    prompt: 'A 4-pole, 60 Hz motor runs at Nr = 1728 rpm. Find Ns, slip speed, percentage slip, and fr.',
    answer: 'Ns = 1800 rpm; slip speed = 1800 − 1728 = 72 rpm; %s = 4%; fr = 2.4 Hz.',
    keywords: ['1800', '72', '4', '2.4']
  },
  {
    id: 'T3-Q088', no: 88, group: 'G5', subtopic: '3.4 Speed, Slip & Rotor Frequency', type: 'calc',
    prompt: 'A 6-pole, 50 Hz motor turns at Nr = 960 rpm. Determine Ns, percentage slip, and fr.',
    answer: 'Ns = 1000 rpm; %s = ((1000 − 960) / 1000) × 100% = 4%; fr = 0.04 × 50 = 2 Hz.',
    keywords: ['1000', '4', '2']
  },
  {
    id: 'T3-Q089', no: 89, group: 'G5', subtopic: '3.4 Speed, Slip & Rotor Frequency', type: 'calc',
    prompt: 'An 8-pole, 50 Hz motor runs at Nr = 720 rpm. Determine Ns, percentage slip, and fr.',
    answer: 'Ns = 750 rpm; %s = ((750 − 720) / 750) × 100% = 4%; fr = 0.04 × 50 = 2 Hz.',
    keywords: ['750', '4', '2']
  },
  {
    id: 'T3-Q090', no: 90, group: 'G5', subtopic: '3.4 Speed, Slip & Rotor Frequency', type: 'calc',
    prompt: 'A 2-pole, 60 Hz induction motor runs at Nr = 3492 rpm. Calculate Ns, percentage slip, and fr.',
    answer: 'Ns = 3600 rpm; %s = ((3600 − 3492) / 3600) × 100% = 3%; fr = 0.03 × 60 = 1.8 Hz.',
    keywords: ['3600', '3', '1.8']
  },
  {
    id: 'T3-Q091', no: 91, group: 'G5', subtopic: '3.4 Speed, Slip & Rotor Frequency', type: 'calc',
    prompt: 'A 4-pole, 50 Hz induction motor operates at 6% slip. Calculate the rotor speed (Nr) and the frequency of induced rotor EMF (fr).',
    answer: 'Ns = 1500 rpm; Nr = (1 − 0.06) × 1500 = 1410 rpm; fr = 0.06 × 50 = 3 Hz.',
    keywords: ['1500', '1410', '3']
  },
  {
    id: 'T3-Q092', no: 92, group: 'G5', subtopic: '3.4 Speed, Slip & Rotor Frequency', type: 'calc',
    prompt: 'A 6-pole, 50 Hz induction motor runs lightly loaded at 2% slip. Find Nr and fr.',
    answer: 'Ns = 1000 rpm; Nr = (1 − 0.02) × 1000 = 980 rpm; fr = 0.02 × 50 = 1 Hz.',
    keywords: ['1000', '980', '1']
  },
  {
    id: 'T3-Q093', no: 93, group: 'G5', subtopic: '3.4 Speed, Slip & Rotor Frequency', type: 'calc',
    prompt: 'A 4-pole, 50 Hz induction motor runs at Nr = 1455 rpm. Find the slip speed, percentage slip, and rotor frequency (fr).',
    answer: 'Ns = 1500 rpm; slip speed = 1500 − 1455 = 45 rpm; %s = 3%; fr = 1.5 Hz.',
    keywords: ['1500', '45', '3', '1.5']
  },
  {
    id: 'T3-Q094', no: 94, group: 'G5', subtopic: '3.4 Speed, Slip & Rotor Frequency', type: 'calc',
    prompt: 'An 8-pole, 60 Hz induction motor operates at Nr = 864 rpm. Calculate Ns, percentage slip, and fr.',
    answer: 'Ns = (120 × 60) / 8 = 900 rpm; %s = ((900 − 864) / 900) × 100% = 4%; fr = 0.04 × 60 = 2.4 Hz.',
    keywords: ['900', '4', '2.4']
  },
  {
    id: 'T3-Q095', no: 95, group: 'G5', subtopic: '3.4 Speed, Slip & Rotor Frequency', type: 'calc',
    prompt: 'A 10-pole, 50 Hz induction motor runs at Nr = 576 rpm. Calculate Ns, percentage slip, and fr.',
    answer: 'Ns = (120 × 50) / 10 = 600 rpm; %s = ((600 − 576) / 600) × 100% = 4%; fr = 0.04 × 50 = 2 Hz.',
    keywords: ['600', '4', '2']
  },
  {
    id: 'T3-Q096', no: 96, group: 'G5', subtopic: '3.4 Speed, Slip & Rotor Frequency', type: 'calc',
    prompt: 'At standstill (locked rotor, Nr = 0 rpm), determine the slip (s) and rotor frequency (fr) of a 50 Hz induction motor.',
    answer: 's = (Ns − 0) / Ns = 1 (100%); fr = 1 × 50 = 50 Hz.',
    keywords: ['1', '100', '50']
  },
  {
    id: 'T3-Q097', no: 97, group: 'G5', subtopic: '3.4 Speed, Slip & Rotor Frequency', type: 'theory',
    prompt: 'If an induction motor rotor were driven externally at exact synchronous speed (Nr = Ns), determine the slip (s), rotor frequency (fr), and induced rotor EMF.',
    answer: 's = 0 (0%); fr = 0 Hz; induced rotor EMF = 0 V (no relative cutting of magnetic flux).',
    keywords: ['0', 'zero', 'no', 'relative']
  },
  {
    id: 'T3-Q098', no: 98, group: 'G5', subtopic: '3.4 Speed, Slip & Rotor Frequency', type: 'calc',
    prompt: 'An AC motor has a synchronous speed of 1500 rpm when connected to a 50 Hz supply. Calculate the number of stator poles (P).',
    answer: 'P = (120 × f) / Ns = (120 × 50) / 1500 = 4 poles.',
    keywords: ['4', '1500', '50']
  },
  {
    id: 'T3-Q099', no: 99, group: 'G5', subtopic: '3.4 Speed, Slip & Rotor Frequency', type: 'calc',
    prompt: 'A 4-pole induction motor has a measured rotor frequency of fr = 2.5 Hz when supplied at f = 50 Hz. Calculate the slip (s) and rotor speed (Nr).',
    answer: 's = fr / f = 2.5 / 50 = 0.05 (5%); Ns = 1500 rpm; Nr = (1 − 0.05) × 1500 = 1425 rpm.',
    keywords: ['0.05', '5', '1500', '1425']
  },
  {
    id: 'T3-Q100', no: 100, group: 'G5', subtopic: '3.4 Speed, Slip & Rotor Frequency', type: 'calc',
    prompt: 'A 6-pole induction motor supplied at f = 50 Hz has a rotor frequency of fr = 1.5 Hz. Calculate the percentage slip and actual rotor speed (Nr).',
    answer: 's = 1.5 / 50 = 0.03 (3%); Ns = (120 × 50) / 6 = 1000 rpm; Nr = (1 − 0.03) × 1000 = 970 rpm.',
    keywords: ['0.03', '3', '1000', '970']
  }
];

module.exports = { TUTORIAL_3_1_BANK };
