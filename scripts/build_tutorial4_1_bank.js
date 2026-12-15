/**
 * Tutorial 4.1 — Complete 100-Question Bank & Official Answer Scheme
 * Course: DJJ20263 Electrical & Electronic Technology (Topic 4: Automation Control System)
 * 5 Balanced Groups (1 random question per group = 5 unique questions per student):
 *   G1: 4.1.1–4.1.3 Control Loops, Diagrams & Analogue vs Digital (Q1–Q14)
 *   G2: 4.1.4–4.1.5 Logic Gates, Binary & Boolean Algebra (Q15–Q35)
 *   G3: 4.2 Input/Output Peripherals, Sensors & Interfacing (Q36–Q60)
 *   G4: 4.3 Programming, Memory & PLC/uC/uP Devices (Q61–Q75)
 *   G5: 4.4 Digital Gate Logic (Truth Tables, SOP & Schematics) (Q76–Q100)
 */

const TUTORIAL_4_1_BANK = [
  // ===== GROUP 1: 4.1.1–4.1.3 CONTROL LOOPS, DIAGRAMS & ANALOGUE VS DIGITAL (Q1–Q14) =====
  {
    id: 'T4-Q001', no: 1, group: 'G1', subtopic: '4.1.1 Open & Closed-Loop', type: 'theory',
    prompt: 'Define an open-loop control system and explain why its output has no effect on the control action.',
    answer: 'An open-loop control system executes control actions based solely on preset instructions or input commands without measuring the actual output; because there is no feedback path, output variations do not alter the controller action.',
    keywords: ['open-loop', 'preset', 'no', 'feedback', 'output']
  },
  {
    id: 'T4-Q002', no: 2, group: 'G1', subtopic: '4.1.1 Open & Closed-Loop', type: 'theory',
    prompt: 'Define a closed-loop control system and explain the purpose of the feedback path.',
    answer: 'A closed-loop control system continuously monitors the actual output via a feedback path and compares it with the desired reference input; the feedback path supplies the measured output signal back to the comparator to generate an error signal.',
    keywords: ['closed-loop', 'feedback', 'comparator', 'error', 'reference']
  },
  {
    id: 'T4-Q003', no: 3, group: 'G1', subtopic: '4.1.1 Open & Closed-Loop', type: 'theory',
    prompt: 'Draw or describe the standard block elements of a closed-loop control system, identifying the reference input, summing junction (comparator), controller, actuator/plant, output, and feedback sensor.',
    answer: 'Reference input enters the positive terminal of the summing junction (comparator); the feedback sensor signal enters the negative terminal to produce the error signal; the error drives the controller, which commands the actuator/plant to produce the controlled output, which is sampled by the feedback sensor.',
    keywords: ['reference', 'comparator', 'error', 'controller', 'actuator', 'sensor']
  },
  {
    id: 'T4-Q004', no: 4, group: 'G1', subtopic: '4.1.1 Open & Closed-Loop', type: 'theory',
    prompt: 'Distinguish between an open-loop and a closed-loop system in terms of accuracy under external disturbances, circuit complexity, and cost.',
    answer: 'Closed-loop systems maintain high accuracy by rejecting external disturbances, whereas open-loop systems drift when disturbances occur; however, closed-loop systems are more complex, require sensors, and cost more than open-loop systems.',
    keywords: ['accuracy', 'disturbances', 'complex', 'sensor', 'cost']
  },
  {
    id: 'T4-Q005', no: 5, group: 'G1', subtopic: '4.1.1 Open & Closed-Loop', type: 'theory',
    prompt: 'Classify each of the following as an open-loop or closed-loop system and justify your classification: (a) a timer-controlled bread toaster, (b) a thermostat-controlled air conditioner, (c) a standard washing machine running on a fixed wash cycle, and (d) an automotive cruise control system.',
    answer: '(a) Open-loop—heats for a preset time without measuring toast color; (b) Closed-loop—thermostat measures room temperature and switches cooling ON/OFF; (c) Open-loop—runs timed stages without sensing cleanliness; (d) Closed-loop—speed sensor feeds actual speed back to adjust throttle.',
    keywords: ['open-loop', 'closed-loop', 'thermostat', 'speed', 'timer']
  },
  {
    id: 'T4-Q006', no: 6, group: 'G1', subtopic: '4.1.2 Control Diagrams', type: 'theory',
    prompt: 'Explain the purpose of an electronic block diagram and state what each rectangular block and connecting arrow represents.',
    answer: 'An electronic block diagram illustrates functional stages and signal flow at a high level; each rectangular block represents a functional subsystem or stage, and each arrow represents the direction of signal or energy transfer.',
    keywords: ['block', 'subsystem', 'arrow', 'signal', 'flow']
  },
  {
    id: 'T4-Q007', no: 7, group: 'G1', subtopic: '4.1.2 Control Diagrams', type: 'theory',
    prompt: 'Compare a schematic diagram with a wiring (layout) diagram in terms of component symbols and physical placement.',
    answer: 'A schematic diagram uses standardized graphical symbols to show electrical connectivity clearly without regard to physical location, whereas a wiring (layout) diagram shows physical component arrangement, terminal positions, and actual wire routing.',
    keywords: ['schematic', 'symbols', 'wiring', 'physical', 'routing']
  },
  {
    id: 'T4-Q008', no: 8, group: 'G1', subtopic: '4.1.2 Control Diagrams', type: 'theory',
    prompt: 'State the function of a terminal diagram in industrial control panels and field installation.',
    answer: 'A terminal diagram identifies terminal block numbers, wire labels, and external field connections inside a control cabinet to guide installation, testing, and troubleshooting.',
    keywords: ['terminal', 'wire', 'labels', 'installation', 'troubleshooting']
  },
  {
    id: 'T4-Q009', no: 9, group: 'G1', subtopic: '4.1.2 Control Diagrams', type: 'theory',
    prompt: 'Explain how a ladder diagram represents relay or PLC control logic, including the meaning of the left and right vertical power rails.',
    answer: 'A ladder diagram mimics relay logic between two vertical power rails: the left rail represents the energized/hot line and the right rail represents the neutral/return line, while horizontal rungs contain input contacts on the left driving output coils on the right.',
    keywords: ['rails', 'left', 'right', 'rungs', 'contacts', 'coils']
  },
  {
    id: 'T4-Q010', no: 10, group: 'G1', subtopic: '4.1.2 Control Diagrams', type: 'theory',
    prompt: 'State the purpose of a flowchart in control system design and identify the standard geometric shapes used for Start/End, Process, Decision, and Input/Output.',
    answer: 'A flowchart maps the sequential logic and decision branches of a control program; oval/terminator = Start/End, rectangle = Process/Action, diamond = Decision, and parallelogram = Input/Output.',
    keywords: ['oval', 'rectangle', 'diamond', 'parallelogram', 'decision']
  },
  {
    id: 'T4-Q011', no: 11, group: 'G1', subtopic: '4.1.3 Analogue vs Digital', type: 'theory',
    prompt: 'Distinguish between an analogue signal and a digital signal in terms of amplitude and time continuity.',
    answer: 'An analogue signal varies continuously in both amplitude and time across an infinite range of values, whereas a digital signal takes discrete amplitude levels (typically logic 0 and 1) evaluated at discrete intervals.',
    keywords: ['continuous', 'discrete', 'amplitude', '0', '1']
  },
  {
    id: 'T4-Q012', no: 12, group: 'G1', subtopic: '4.1.3 Analogue vs Digital', type: 'theory',
    prompt: 'State three advantages of digital control systems over purely analogue control systems.',
    answer: 'Higher noise immunity, ease of reprogramming/updating control algorithms in software, and compact data storage/transmission without signal degradation.',
    keywords: ['noise', 'reprogramming', 'software', 'storage']
  },
  {
    id: 'T4-Q013', no: 13, group: 'G1', subtopic: '4.1.3 Analogue vs Digital', type: 'theory',
    prompt: 'Explain the roles of an Analogue-to-Digital Converter (ADC) and a Digital-to-Analogue Converter (DAC) in a microcontroller-based control loop.',
    answer: 'An ADC samples a continuous analogue sensor voltage and converts it into a binary number readable by the microcontroller; a DAC converts binary digital commands from the microcontroller back into a continuous analogue voltage or current to drive an analogue actuator.',
    keywords: ['adc', 'dac', 'binary', 'sensor', 'actuator']
  },
  {
    id: 'T4-Q014', no: 14, group: 'G1', subtopic: '4.1.3 Analogue vs Digital', type: 'theory',
    prompt: 'Classify the following signals or quantities as analogue or digital: (a) continuous output voltage from an LM35 temperature sensor, (b) a push-button state (0 V or 5 V), (c) motor shaft speed measured by a tachometer generator, and (d) a 4-bit binary counter output.',
    answer: '(a) Analogue; (b) Digital; (c) Analogue; (d) Digital.',
    keywords: ['analogue', 'digital']
  },

  // ===== GROUP 2: 4.1.4–4.1.5 LOGIC GATES, BINARY & BOOLEAN ALGEBRA (Q15–Q35) =====
  {
    id: 'T4-Q015', no: 15, group: 'G2', subtopic: '4.1.4 Logic Gates', type: 'calc',
    prompt: 'Write the Boolean expression and truth table for a 2-input AND gate.',
    answer: 'Boolean expression: Y = A · B (or AB). Truth table: (0,0)->0, (0,1)->0, (1,0)->0, (1,1)->1.',
    keywords: ['ab', '0', '1']
  },
  {
    id: 'T4-Q016', no: 16, group: 'G2', subtopic: '4.1.4 Logic Gates', type: 'calc',
    prompt: 'Write the Boolean expression and truth table for a 2-input OR gate.',
    answer: 'Boolean expression: Y = A + B. Truth table: (0,0)->0, (0,1)->1, (1,0)->1, (1,1)->1.',
    keywords: ['a+b', 'a + b', '0', '1']
  },
  {
    id: 'T4-Q017', no: 17, group: 'G2', subtopic: '4.1.4 Logic Gates', type: 'calc',
    prompt: 'Write the Boolean expression and truth table for a NOT gate (inverter).',
    answer: 'Boolean expression: Y = A\' (or A-bar). Truth table: 0->1, 1->0.',
    keywords: ['0', '1', 'inverter']
  },
  {
    id: 'T4-Q018', no: 18, group: 'G2', subtopic: '4.1.4 Logic Gates', type: 'calc',
    prompt: 'Write the Boolean expression and truth table for a 2-input NAND gate and explain how it relates to an AND gate.',
    answer: 'Boolean expression: Y = (A · B)\'. Truth table: (0,0)->1, (0,1)->1, (1,0)->1, (1,1)->0. It produces the exact logical complement (inverse) of an AND gate.',
    keywords: ['complement', 'inverse', 'and', '0', '1']
  },
  {
    id: 'T4-Q019', no: 19, group: 'G2', subtopic: '4.1.4 Logic Gates', type: 'calc',
    prompt: 'Write the Boolean expression and truth table for a 2-input NOR gate and explain how it relates to an OR gate.',
    answer: 'Boolean expression: Y = (A + B)\'. Truth table: (0,0)->1, (0,1)->0, (1,0)->0, (1,1)->0. It produces the exact logical complement (inverse) of an OR gate.',
    keywords: ['complement', 'inverse', 'or', '0', '1']
  },
  {
    id: 'T4-Q020', no: 20, group: 'G2', subtopic: '4.1.4 Logic Gates', type: 'calc',
    prompt: 'Write the Boolean expression and truth table for a 2-input XOR (Exclusive-OR) gate, highlighting when its output is HIGH (1).',
    answer: 'Boolean expression: Y = A ⊕ B = A\'B + AB\'. Truth table: (0,0)->0, (0,1)->1, (1,0)->1, (1,1)->0. Output is HIGH (1) when the two inputs have different logic levels.',
    keywords: ['different', '0', '1', 'xor']
  },
  {
    id: 'T4-Q021', no: 21, group: 'G2', subtopic: '4.1.4 Logic Gates', type: 'calc',
    prompt: 'Write the Boolean expression and truth table for a 2-input XNOR (Exclusive-NOR) gate and explain why it is often called an equivalence gate.',
    answer: 'Boolean expression: Y = (A ⊕ B)\' = AB + A\'B\'. Truth table: (0,0)->1, (0,1)->0, (1,0)->0, (1,1)->1. It is called an equivalence gate because its output is HIGH (1) whenever both inputs are equal.',
    keywords: ['equal', 'equivalence', '0', '1']
  },
  {
    id: 'T4-Q022', no: 22, group: 'G2', subtopic: '4.1.4 Logic Gates', type: 'theory',
    prompt: 'Identify which 2-input logic gate produces a LOW (0) output only when both inputs are HIGH (1).',
    answer: 'NAND gate.',
    keywords: ['nand']
  },
  {
    id: 'T4-Q023', no: 23, group: 'G2', subtopic: '4.1.4 Logic Gates', type: 'theory',
    prompt: 'Identify which 2-input logic gate produces a HIGH (1) output only when both inputs are LOW (0).',
    answer: 'NOR gate.',
    keywords: ['nor']
  },
  {
    id: 'T4-Q024', no: 24, group: 'G2', subtopic: '4.1.4 Logic Gates', type: 'theory',
    prompt: 'Show how a 2-input NAND gate can be wired to function as a NOT gate.',
    answer: 'Tie both inputs of the 2-input NAND gate together to input A (or tie one input permanently to logic HIGH, 1); then Y = (A · A)\' = A\'.',
    keywords: ['tie', 'both', 'high', '1']
  },
  {
    id: 'T4-Q025', no: 25, group: 'G2', subtopic: '4.1.4 Logic Gates', type: 'theory',
    prompt: 'Show how a 2-input NOR gate can be wired to function as a NOT gate.',
    answer: 'Tie both inputs of the 2-input NOR gate together to input A (or tie one input permanently to logic LOW, 0); then Y = (A + A)\' = A\'.',
    keywords: ['tie', 'both', 'low', '0']
  },
  {
    id: 'T4-Q026', no: 26, group: 'G2', subtopic: '4.1.5 Binary & Boolean Algebra', type: 'calc',
    prompt: 'Convert the decimal number 45 (base 10) into an 8-bit binary number.',
    answer: '45_10 = 32 + 8 + 4 + 1 = 00101101_2.',
    keywords: ['00101101', '101101', '32']
  },
  {
    id: 'T4-Q027', no: 27, group: 'G2', subtopic: '4.1.5 Binary & Boolean Algebra', type: 'calc',
    prompt: 'Convert the binary number 10110110 (base 2) into its decimal equivalent.',
    answer: '10110110_2 = 128 + 32 + 16 + 4 + 2 = 182_10.',
    keywords: ['182', '128', '32']
  },
  {
    id: 'T4-Q028', no: 28, group: 'G2', subtopic: '4.1.5 Binary & Boolean Algebra', type: 'calc',
    prompt: 'Convert the decimal number 29 (base 10) into binary, and convert the binary number 01101101 (base 2) into decimal.',
    answer: '29_10 = 16 + 8 + 4 + 1 = 00011101_2 (11101_2); 01101101_2 = 64 + 32 + 8 + 4 + 1 = 109_10.',
    keywords: ['11101', '109', '64']
  },
  {
    id: 'T4-Q029', no: 29, group: 'G2', subtopic: '4.1.5 Binary & Boolean Algebra', type: 'theory',
    prompt: 'State the Commutative, Associative, and Distributive laws of Boolean algebra.',
    answer: 'Commutative: A + B = B + A and AB = BA. Associative: (A + B) + C = A + (B + C) and (AB)C = A(BC). Distributive: A(B + C) = AB + AC.',
    keywords: ['commutative', 'associative', 'distributive']
  },
  {
    id: 'T4-Q030', no: 30, group: 'G2', subtopic: '4.1.5 Binary & Boolean Algebra', type: 'theory',
    prompt: 'State the Identity, Null (Annulment), Idempotent, and Complement laws for both AND and OR operations.',
    answer: 'Identity: A·1 = A, A+0 = A. Null: A·0 = 0, A+1 = 1. Idempotent: A·A = A, A+A = A. Complement: A·A\' = 0, A+A\' = 1.',
    keywords: ['identity', 'null', 'idempotent', 'complement']
  },
  {
    id: 'T4-Q031', no: 31, group: 'G2', subtopic: '4.1.5 Binary & Boolean Algebra', type: 'theory',
    prompt: 'State De Morgan\'s First and Second Theorems in Boolean equation form.',
    answer: 'First Theorem: (A · B)\' = A\' + B\'. Second Theorem: (A + B)\' = A\' · B\'.',
    keywords: ['morgan', 'a', 'b']
  },
  {
    id: 'T4-Q032', no: 32, group: 'G2', subtopic: '4.1.5 Binary & Boolean Algebra', type: 'calc',
    prompt: 'Simplify the Boolean expression Y = A + AB using Boolean algebra laws and state the law applied.',
    answer: 'Y = A(1 + B) = A · 1 = A (Distributive law, Null law 1 + B = 1, and Identity law A · 1 = A; Absorption law).',
    keywords: ['a', 'absorption', 'distributive', '1+b']
  },
  {
    id: 'T4-Q033', no: 33, group: 'G2', subtopic: '4.1.5 Binary & Boolean Algebra', type: 'calc',
    prompt: 'Simplify the Boolean expression Y = (A + B)(A + B\').',
    answer: 'Y = AA + AB\' + AB + BB\' = A + A(B\' + B) + 0 = A + A = A.',
    keywords: ['a', '0']
  },
  {
    id: 'T4-Q034', no: 34, group: 'G2', subtopic: '4.1.5 Binary & Boolean Algebra', type: 'calc',
    prompt: 'Simplify the Boolean expression Y = A\'B + AB + AB\'.',
    answer: 'Y = B(A\' + A) + AB\' = B + AB\' = A + B.',
    keywords: ['a + b', 'a+b']
  },
  {
    id: 'T4-Q035', no: 35, group: 'G2', subtopic: '4.1.5 Binary & Boolean Algebra', type: 'calc',
    prompt: 'Apply De Morgan\'s theorem to expand and simplify Y = (A · B\')\'.',
    answer: 'Y = (A · B\')\' = A\' + (B\')\' = A\' + B.',
    keywords: ['a\' + b', 'b', 'morgan']
  },

  // ===== GROUP 3: 4.2 INPUT & OUTPUT PERIPHERALS, SENSORS & INTERFACING (Q36–Q60) =====
  {
    id: 'T4-Q036', no: 36, group: 'G3', subtopic: '4.2.1 Switches', type: 'theory',
    prompt: 'Distinguish between a normally open (NO) switch and a normally closed (NC) switch in terms of contact state when unactuated.',
    answer: 'An NO switch has open contacts (no current path) when unactuated and closes when actuated; an NC switch has closed contacts (conducting path) when unactuated and opens when actuated.',
    keywords: ['open', 'closed', 'unactuated', 'actuated']
  },
  {
    id: 'T4-Q037', no: 37, group: 'G3', subtopic: '4.2.1 Switches', type: 'theory',
    prompt: 'Compare a momentary push-button switch with a latching toggle switch and give one application for each.',
    answer: 'A momentary push-button stays actuated only while pressed and springs back when released (e.g., doorbell or motor Start button), whereas a latching toggle switch remains in its selected position until switched again (e.g., main power ON/OFF switch).',
    keywords: ['momentary', 'released', 'latching', 'remains', 'start', 'power']
  },
  {
    id: 'T4-Q038', no: 38, group: 'G3', subtopic: '4.2.1 Switches', type: 'theory',
    prompt: 'Explain the contact arrangement of SPST, SPDT, DPST, and DPDT switches.',
    answer: 'SPST: 1 pole, 1 throw (ON/OFF); SPDT: 1 pole, 2 throws (selects between two outputs); DPST: 2 ganged poles, 1 throw each; DPDT: 2 ganged poles, 2 throws each (e.g., polarity reversal).',
    keywords: ['spst', 'spdt', 'dpst', 'dpdt', 'pole', 'throw']
  },
  {
    id: 'T4-Q039', no: 39, group: 'G3', subtopic: '4.2.1 Switches', type: 'theory',
    prompt: 'Describe the function of a limit switch in automated machinery such as a conveyor or sliding gate.',
    answer: 'A limit switch is mechanically actuated by a moving machine part reaching a physical travel boundary, sending a signal to stop, reverse, or count the motion.',
    keywords: ['mechanical', 'boundary', 'stop', 'reverse', 'limit']
  },
  {
    id: 'T4-Q040', no: 40, group: 'G3', subtopic: '4.2.1 Switches', type: 'theory',
    prompt: 'Explain what switch contact bounce is and state one hardware or software method used to debounce a digital switch input.',
    answer: 'Contact bounce is rapid mechanical vibration of switch contacts upon closure/opening causing multiple false transitions; eliminated via an RC low-pass filter + Schmitt trigger (hardware) or a 10–50 ms delay check in firmware (software).',
    keywords: ['vibration', 'false', 'rc', 'schmitt', 'delay']
  },
  {
    id: 'T4-Q041', no: 41, group: 'G3', subtopic: '4.2.1 Switches', type: 'theory',
    prompt: 'State why an emergency stop (E-stop) push button is normally wired using NC (normally closed) contacts rather than NO contacts.',
    answer: 'Wiring E-stop as NC ensures fail-safe operation: if a wire breaks or a terminal loosens, the circuit opens immediately and halts the machine just as if the button were pressed.',
    keywords: ['fail-safe', 'wire', 'breaks', 'opens', 'halts']
  },
  {
    id: 'T4-Q042', no: 42, group: 'G3', subtopic: '4.2.2 Sensors & Transducers', type: 'theory',
    prompt: 'Distinguish clearly between a sensor and a transducer, giving one example of each.',
    answer: 'A sensor detects a physical stimulus (e.g., temperature, light) and produces a corresponding signal (e.g., thermistor), whereas a transducer converts energy from one form to another (including both input sensors and output actuators like a loudspeaker or solenoid).',
    keywords: ['sensor', 'detects', 'transducer', 'converts', 'energy']
  },
  {
    id: 'T4-Q043', no: 43, group: 'G3', subtopic: '4.2.2 Sensors & Transducers', type: 'theory',
    prompt: 'Explain the operating mechanism of an inductive proximity sensor and state what type of target material it detects.',
    answer: 'An inductive proximity sensor generates a high-frequency electromagnetic field from an internal coil; when a metallic (conductive) target enters the field, eddy currents alter the oscillator amplitude and trigger the output switch.',
    keywords: ['electromagnetic', 'metallic', 'metal', 'eddy', 'oscillator']
  },
  {
    id: 'T4-Q044', no: 44, group: 'G3', subtopic: '4.2.2 Sensors & Transducers', type: 'theory',
    prompt: 'Explain the operating mechanism of a capacitive proximity sensor and name two non-metallic materials it can detect.',
    answer: 'A capacitive proximity sensor measures changes in electrostatic capacitance at its sensing face caused by targets with dielectric constants higher than air; it detects non-metallic materials such as plastics, liquids, wood, or glass.',
    keywords: ['capacitance', 'dielectric', 'plastic', 'liquid', 'wood', 'glass']
  },
  {
    id: 'T4-Q045', no: 45, group: 'G3', subtopic: '4.2.2 Sensors & Transducers', type: 'theory',
    prompt: 'Describe how an infrared (IR) or photoelectric through-beam sensor detects an object on a packaging line.',
    answer: 'A transmitter projects an infrared beam across the path to a receiver; when a package breaks the beam, the receiver output changes state to register the object.',
    keywords: ['transmitter', 'receiver', 'beam', 'breaks']
  },
  {
    id: 'T4-Q046', no: 46, group: 'G3', subtopic: '4.2.2 Sensors & Transducers', type: 'theory',
    prompt: 'Explain the working principle of an ultrasonic distance sensor using time-of-flight.',
    answer: 'The sensor emits a high-frequency ultrasonic pulse and measures the elapsed time (t) for the echo to return from the target, computing distance via d = (v_sound · t) / 2.',
    keywords: ['pulse', 'echo', 'time', 'v', '2']
  },
  {
    id: 'T4-Q047', no: 47, group: 'G3', subtopic: '4.2.2 Sensors & Transducers', type: 'theory',
    prompt: 'Compare a thermistor (NTC) and an RTD (PT100) in terms of resistance-temperature behavior and measurement range.',
    answer: 'An NTC thermistor exhibits a large nonlinear decrease in resistance as temperature rises over a narrower range (−50°C to 150°C), whereas a PT100 RTD exhibits a nearly linear positive resistance increase over a wider industrial range (−200°C to 600°C+).',
    keywords: ['nonlinear', 'decrease', 'linear', 'positive', 'wider']
  },
  {
    id: 'T4-Q048', no: 48, group: 'G3', subtopic: '4.2.2 Sensors & Transducers', type: 'theory',
    prompt: 'Explain how a strain gauge converts mechanical force or deformation into an electrical resistance change.',
    answer: 'Mechanical strain stretches or compresses the fine metallic foil pattern bonded to the surface, changing its length and cross-sectional area (R = ρL/A) and producing a proportional change in electrical resistance.',
    keywords: ['stretches', 'length', 'area', 'resistance']
  },
  {
    id: 'T4-Q049', no: 49, group: 'G3', subtopic: '4.2.2 Sensors & Transducers', type: 'theory',
    prompt: 'Describe the operating principle of a Hall-effect sensor used for speed or position detection.',
    answer: 'When a current-carrying semiconductor strip is placed in a perpendicular magnetic field, the Lorentz force deflects charge carriers sideways, generating a transverse Hall voltage proportional to magnetic flux density.',
    keywords: ['magnetic', 'lorentz', 'deflects', 'hall', 'voltage']
  },
  {
    id: 'T4-Q050', no: 50, group: 'G3', subtopic: '4.2.2 Sensors & Transducers', type: 'theory',
    prompt: 'Identify two common output actuators (transducers) used in automation systems and state the energy conversion each performs.',
    answer: 'DC/AC electric motor (converts electrical energy into rotational mechanical energy) and solenoid valve or heater element (converts electrical energy into linear mechanical actuation or thermal energy).',
    keywords: ['motor', 'solenoid', 'heater', 'electrical', 'mechanical']
  },
  {
    id: 'T4-Q051', no: 51, group: 'G3', subtopic: '4.2.3 I/O Interfacing', type: 'theory',
    prompt: 'Explain why an interface circuit is required between a 5 V or 3.3 V microcontroller output pin and a 24 V DC industrial relay coil.',
    answer: 'A microcontroller pin outputs low voltage (3.3 V or 5 V) and limited current (10–25 mA), which cannot directly power a 24 V high-current relay coil without risking pin damage; an interface stage provides voltage level shifting, current amplification, and inductive spike protection.',
    keywords: ['limited', 'current', '24', 'amplification', 'protection']
  },
  {
    id: 'T4-Q052', no: 52, group: 'G3', subtopic: '4.2.3 I/O Interfacing', type: 'theory',
    prompt: 'Describe how an NPN bipolar junction transistor (BJT) operates as a digital switch in cutoff and saturation regions.',
    answer: 'When base current IB = 0 (VBE < 0.7 V), the BJT is in cutoff (open switch between collector and emitter); when sufficient base current drives it into saturation (IB > IC / βDC), VCE(sat) drops near 0.2 V (closed switch).',
    keywords: ['cutoff', 'open', 'saturation', 'closed', '0.7']
  },
  {
    id: 'T4-Q053', no: 53, group: 'G3', subtopic: '4.2.3 I/O Interfacing', type: 'theory',
    prompt: 'In an NPN transistor switching circuit driving a 12 V relay coil, explain the purpose of the base resistor (RB) and the flyback (freewheeling) diode connected across the coil.',
    answer: 'RB limits base current to protect both the microcontroller pin and the BJT base-emitter junction; the flyback diode provides a safe circulating path for inductive coil energy when the transistor turns OFF, clamping high-voltage spikes.',
    keywords: ['limits', 'base', 'flyback', 'spike', 'inductive']
  },
  {
    id: 'T4-Q054', no: 54, group: 'G3', subtopic: '4.2.3 I/O Interfacing', type: 'calc',
    prompt: 'An NPN transistor switch has VCC = 12 V, a relay coil resistance of 240 Ω, βDC = 100, and is driven by a 5 V logic output (VBE = 0.7 V, VCE(sat) ≈ 0 V). Calculate the collector saturation current IC and minimum base current IB(min).',
    answer: 'IC = VCC / Rcoil = 12 / 240 = 0.05 A (50 mA); IB(min) = IC / βDC = 50 mA / 100 = 0.5 mA.',
    keywords: ['0.05', '50', '0.5']
  },
  {
    id: 'T4-Q055', no: 55, group: 'G3', subtopic: '4.2.3 I/O Interfacing', type: 'theory',
    prompt: 'Distinguish between an active-high input switch circuit (using a pull-down resistor) and an active-low input switch circuit (using a pull-up resistor).',
    answer: 'An active-high switch ties the pin to GND via a pull-down resistor when open and connects it to VCC (logic 1) when closed; an active-low switch ties the pin to VCC via a pull-up resistor when open and connects it to GND (logic 0) when closed.',
    keywords: ['pull-down', 'pull-up', 'gnd', 'vcc']
  },
  {
    id: 'T4-Q056', no: 56, group: 'G3', subtopic: '4.2.3 I/O Interfacing', type: 'theory',
    prompt: 'Explain what happens to a digital logic input pin if a mechanical switch is connected without a pull-up or pull-down resistor (floating input).',
    answer: 'A floating high-impedance input picks up ambient electromagnetic noise and static charges, causing erratic, unpredictable switching between logic 0 and 1.',
    keywords: ['floating', 'noise', 'erratic', 'unpredictable']
  },
  {
    id: 'T4-Q057', no: 57, group: 'G3', subtopic: '4.2.3 I/O Interfacing', type: 'theory',
    prompt: 'Compare an active-high LED output circuit with an active-low (current-sinking) LED output circuit driven by a microcontroller pin.',
    answer: 'In an active-high configuration, the microcontroller sources current into the LED anode when the pin outputs HIGH (1); in an active-low configuration, the LED anode connects to VCC and the microcontroller sinks current when the pin outputs LOW (0).',
    keywords: ['sources', 'high', 'sinks', 'low']
  },
  {
    id: 'T4-Q058', no: 58, group: 'G3', subtopic: '4.2.3 I/O Interfacing', type: 'theory',
    prompt: 'Draw or describe the four-switch topology of an H-bridge motor driver circuit (Q1, Q2, Q3, Q4).',
    answer: 'Four semiconductor switches arranged in an "H" around the DC motor: Q1 (top-left) and Q3 (top-right) connect to +VCC; Q2 (bottom-left) and Q4 (bottom-right) connect to GND; the motor bridges the midpoints between (Q1, Q2) and (Q3, Q4).',
    keywords: ['q1', 'q2', 'q3', 'q4', 'vcc', 'gnd']
  },
  {
    id: 'T4-Q059', no: 59, group: 'G3', subtopic: '4.2.3 I/O Interfacing', type: 'theory',
    prompt: 'Using an H-bridge with top-left switch Q1, bottom-left Q2, top-right Q3, and bottom-right Q4, state which switches must be turned ON and OFF for: (a) Forward rotation, (b) Reverse rotation, and (c) Dynamic braking.',
    answer: '(a) Forward: Q1 and Q4 ON, Q2 and Q3 OFF; (b) Reverse: Q3 and Q2 ON, Q1 and Q4 OFF; (c) Dynamic braking: both low-side switches Q2 and Q4 ON (with Q1, Q3 OFF), shorting the motor terminals.',
    keywords: ['q1', 'q4', 'q3', 'q2', 'braking']
  },
  {
    id: 'T4-Q060', no: 60, group: 'G3', subtopic: '4.2.3 I/O Interfacing', type: 'theory',
    prompt: 'Explain what shoot-through (cross-conduction) is in an H-bridge circuit and why turning on Q1 and Q2 simultaneously damages the circuit.',
    answer: 'Shoot-through occurs when both switches in the same vertical leg (e.g., Q1 and Q2) turn ON simultaneously, creating a direct low-resistance short circuit across +VCC and GND that causes destructive overcurrent.',
    keywords: ['shoot-through', 'short', 'vcc', 'gnd', 'overcurrent']
  },

  // ===== GROUP 4: 4.3 PROGRAMMING, MEMORY & CONTROL DEVICES (Q61–Q75) =====
  {
    id: 'T4-Q061', no: 61, group: 'G4', subtopic: '4.3.1 Programming Languages', type: 'theory',
    prompt: 'Compare machine language, assembly language, and high-level programming languages in terms of hardware dependence and human readability.',
    answer: 'Machine language consists of binary opcodes executed directly by the CPU (hardware-specific, hard for humans); assembly uses symbolic mnemonics mapped 1-to-1 to machine instructions (hardware-specific, moderately readable); high-level languages (such as C or Python) use structured English-like syntax (portable, highly readable).',
    keywords: ['binary', 'mnemonics', 'portable', 'readable']
  },
  {
    id: 'T4-Q062', no: 62, group: 'G4', subtopic: '4.3.1 Programming Languages', type: 'theory',
    prompt: 'Explain the difference between a compiler and an interpreter when translating high-level code into machine code.',
    answer: 'A compiler translates the entire source program into standalone machine code beforehand for fast execution, whereas an interpreter translates and executes code line by line at runtime.',
    keywords: ['entire', 'beforehand', 'line', 'runtime']
  },
  {
    id: 'T4-Q063', no: 63, group: 'G4', subtopic: '4.3.1 Programming Languages', type: 'theory',
    prompt: 'State the function of an assembler in microcontroller or microprocessor software development.',
    answer: 'An assembler translates human-readable assembly language mnemonics and labels into binary machine code (object/hex files) executable by the target processor.',
    keywords: ['translates', 'mnemonics', 'binary', 'machine']
  },
  {
    id: 'T4-Q064', no: 64, group: 'G4', subtopic: '4.3.1 Programming Languages', type: 'theory',
    prompt: 'Name three standard IEC 61131-3 programming languages used in Programmable Logic Controllers (PLCs).',
    answer: 'Ladder Diagram (LD), Function Block Diagram (FBD), and Structured Text (ST) (also Sequential Function Chart, SFC, and Instruction List, IL).',
    keywords: ['ladder', 'function block', 'structured text']
  },
  {
    id: 'T4-Q065', no: 65, group: 'G4', subtopic: '4.3.1 Programming Languages', type: 'theory',
    prompt: 'Explain why C or Embedded C is widely preferred over pure assembly language for complex microcontroller projects, while assembly may still be used for small time-critical routines.',
    answer: 'C/Embedded C improves code readability, maintainability, portability, and development speed for complex logic, while short inline assembly routines give exact cycle-level timing and direct register control when needed.',
    keywords: ['readability', 'portability', 'timing', 'register']
  },
  {
    id: 'T4-Q066', no: 66, group: 'G4', subtopic: '4.3.2 ROM, RAM & Registers', type: 'theory',
    prompt: 'Compare ROM (Read-Only Memory) and RAM (Random-Access Memory) in terms of volatility, read/write capability, and typical role in an embedded controller.',
    answer: 'ROM is non-volatile memory used to store permanent firmware/bootloaders, whereas RAM is volatile read/write memory used to store temporary variables, stacks, and runtime data while powered.',
    keywords: ['non-volatile', 'firmware', 'volatile', 'temporary']
  },
  {
    id: 'T4-Q067', no: 67, group: 'G4', subtopic: '4.3.2 ROM, RAM & Registers', type: 'theory',
    prompt: 'Distinguish between SRAM (Static RAM) and DRAM (Dynamic RAM) in terms of storage cell structure, speed, and refresh requirement.',
    answer: 'SRAM stores each bit in a bistable flip-flop latch (faster, no refresh needed, lower density), whereas DRAM stores each bit as charge on a tiny capacitor (higher density, slower, requires periodic refresh cycles).',
    keywords: ['flip-flop', 'capacitor', 'refresh', 'faster']
  },
  {
    id: 'T4-Q068', no: 68, group: 'G4', subtopic: '4.3.2 ROM, RAM & Registers', type: 'theory',
    prompt: 'Explain the difference between Mask ROM, EPROM, and EEPROM/Flash memory.',
    answer: 'Mask ROM is permanently programmed during chip fabrication; EPROM is erasable via ultraviolet light through a quartz window; EEPROM and Flash are electrically erasable and reprogrammable in-circuit (byte-level for EEPROM, block-level for Flash).',
    keywords: ['mask', 'uv', 'ultraviolet', 'electrically']
  },
  {
    id: 'T4-Q069', no: 69, group: 'G4', subtopic: '4.3.2 ROM, RAM & Registers', type: 'theory',
    prompt: 'Define a CPU register and explain why register access is significantly faster than main RAM access.',
    answer: 'A register is a small high-speed storage location built directly inside the CPU core; because it resides on the CPU internal data path without external bus wait states, access takes a single clock cycle.',
    keywords: ['cpu', 'core', 'internal', 'clock']
  },
  {
    id: 'T4-Q070', no: 70, group: 'G4', subtopic: '4.3.2 ROM, RAM & Registers', type: 'theory',
    prompt: 'State the specific roles of the Program Counter (PC), Instruction Register (IR), and Accumulator (ACC) inside a processor.',
    answer: 'Program Counter (PC) holds the memory address of the next instruction to fetch; Instruction Register (IR) holds the currently fetched instruction being decoded; Accumulator (ACC) holds operands and intermediate results of ALU operations.',
    keywords: ['next', 'address', 'decoded', 'alu']
  },
  {
    id: 'T4-Q071', no: 71, group: 'G4', subtopic: '4.3.3 PLC, uC & uP', type: 'theory',
    prompt: 'Define a Programmable Logic Controller (PLC) and explain the three stages of a continuous PLC scan cycle.',
    answer: 'A PLC is a ruggedized industrial digital computer for real-time automation; its cyclic scan consists of: (1) Input Scan (reading physical inputs), (2) Program Execution (solving user logic), and (3) Output Scan (updating physical outputs).',
    keywords: ['input', 'program', 'execution', 'output', 'scan']
  },
  {
    id: 'T4-Q072', no: 72, group: 'G4', subtopic: '4.3.3 PLC, uC & uP', type: 'theory',
    prompt: 'Distinguish between a microprocessor (uP) and a microcontroller (uC) in terms of on-chip peripherals and memory integration.',
    answer: 'A microprocessor (uP) contains primarily the CPU core and relies on external chips for RAM, ROM, and I/O ports, whereas a microcontroller (uC) integrates the CPU, Flash/ROM, RAM, timers, ADC, and I/O peripherals onto a single chip.',
    keywords: ['external', 'single', 'chip', 'ram', 'rom']
  },
  {
    id: 'T4-Q073', no: 73, group: 'G4', subtopic: '4.3.3 PLC, uC & uP', type: 'theory',
    prompt: 'Compare a PLC, a microcontroller, and a microprocessor across typical application domains, ruggedness/I/O voltage levels, and development cost.',
    answer: 'PLCs handle 24 V industrial I/O in harsh factory environments with higher unit cost; microcontrollers suit dedicated low-cost embedded products (3.3 V / 5 V); microprocessors suit high-speed computing systems running full operating systems.',
    keywords: ['24', 'industrial', 'embedded', 'operating']
  },
  {
    id: 'T4-Q074', no: 74, group: 'G4', subtopic: '4.3.3 PLC, uC & uP', type: 'theory',
    prompt: 'Select the most suitable control device (PLC, Microcontroller, or Microprocessor) for each application and briefly justify your choice: (a) automating an industrial bottling conveyor with 24 V sensors and solenoid valves, (b) controlling a smart battery-powered thermostat, and (c) running a desktop operating system with heavy multitasking graphics.',
    answer: '(a) PLC—built for 24 V industrial sensors/actuators and noise immunity; (b) Microcontroller—low power, low cost, integrated ADC/I/O on one chip; (c) Microprocessor—high clock speed, large external memory support, and full OS multitasking.',
    keywords: ['plc', 'microcontroller', 'microprocessor']
  },
  {
    id: 'T4-Q075', no: 75, group: 'G4', subtopic: '4.3.3 PLC, uC & uP', type: 'theory',
    prompt: 'State two reasons why PLCs are preferred over general-purpose personal computers on factory floors.',
    answer: 'Superior industrial ruggedness (wide temperature, vibration, and EMI resistance) and deterministic real-time scan execution with modular 24 V I/O.',
    keywords: ['rugged', 'emi', 'real-time', '24']
  },

  // ===== GROUP 5: 4.4 DIGITAL GATE LOGIC (TRUTH TABLES, SOP & SCHEMATICS) (Q76–Q100) =====
  {
    id: 'T4-Q076', no: 76, group: 'G5', subtopic: '4.4.1 Situation to Truth Table', type: 'calc',
    prompt: 'A safety press operates (Y = 1) only when both the left-hand button (A = 1) and right-hand button (B = 1) are pressed simultaneously. Construct the truth table for Y.',
    answer: 'Y = A · B: (0,0)->0, (0,1)->0, (1,0)->0, (1,1)->1.',
    keywords: ['ab', '0', '1']
  },
  {
    id: 'T4-Q077', no: 77, group: 'G5', subtopic: '4.4.1 Situation to Truth Table', type: 'calc',
    prompt: 'A greenhouse alarm (Y = 1) triggers whenever the temperature is too high (T = 1) OR the humidity is too low (H = 1). Construct the truth table for Y.',
    answer: 'Y = T + H: (0,0)->0, (0,1)->1, (1,0)->1, (1,1)->1.',
    keywords: ['t+h', 't + h', '0', '1']
  },
  {
    id: 'T4-Q078', no: 78, group: 'G5', subtopic: '4.4.1 Situation to Truth Table', type: 'calc',
    prompt: 'A stair light (Y = 1) toggles ON whenever the bottom switch (A) and top switch (B) are in opposite logic states. Construct the truth table for Y.',
    answer: 'Y = A ⊕ B: (0,0)->0, (0,1)->1, (1,0)->1, (1,1)->0.',
    keywords: ['xor', '0', '1']
  },
  {
    id: 'T4-Q079', no: 79, group: 'G5', subtopic: '4.4.1 Situation to Truth Table', type: 'calc',
    prompt: 'A chemical tank heater (Y = 1) turns ON only when the liquid level is sufficient (L = 1) AND the temperature sensor indicates below setpoint (T = 0). Construct the truth table for Y.',
    answer: 'Y = L · T\': (L=0, T=0)->0, (0,1)->0, (1,0)->1, (1,1)->0.',
    keywords: ['1,0', '0', '1']
  },
  {
    id: 'T4-Q080', no: 80, group: 'G5', subtopic: '4.4.1 Situation to Truth Table', type: 'calc',
    prompt: 'A three-sensor fire alarm (Y = 1) activates whenever at least two of the three sensors (A, B, C) detect smoke (1). Construct the complete 8-row truth table for Y.',
    answer: 'Y = AB + BC + AC: 000->0, 001->0, 010->0, 011->1, 100->0, 101->1, 110->1, 111->1.',
    keywords: ['011', '101', '110', '111']
  },
  {
    id: 'T4-Q081', no: 81, group: 'G5', subtopic: '4.4.1 Situation to Truth Table', type: 'calc',
    prompt: 'A motorized vault door unlocks (Y = 1) only when the master key switch is ON (K = 1), the keypad code is valid (P = 1), AND the alarm override is NOT active (A = 0). Construct the 8-row truth table for Y.',
    answer: 'Y = K · P · A\': Y = 1 only for row KPA = 110; all other 7 rows give Y = 0.',
    keywords: ['110', '0', '1']
  },
  {
    id: 'T4-Q082', no: 82, group: 'G5', subtopic: '4.4.1 Situation to Truth Table', type: 'calc',
    prompt: 'An industrial pump (Y = 1) runs if manual override is selected (M = 1), OR if both auto mode (A = 1) and high tank level (L = 1) are active. Construct the 8-row truth table for Y.',
    answer: 'Y = M + AL: 000->0, 001->0, 010->0, 011->1, 100->1, 101->1, 110->1, 111->1.',
    keywords: ['011', '100', '111']
  },
  {
    id: 'T4-Q083', no: 83, group: 'G5', subtopic: '4.4.1 Situation to Truth Table', type: 'calc',
    prompt: 'A packaging conveyor stops (S = 1) whenever the emergency stop is pressed (E = 0, active-low) OR when both the jam sensor (J = 1) and motor overload (O = 1) occur together. Construct the 8-row truth table for S.',
    answer: 'S = E\' + JO: 000->1, 001->1, 010->1, 011->1, 100->0, 101->0, 110->0, 111->1.',
    keywords: ['000', '100', '111']
  },
  {
    id: 'T4-Q084', no: 84, group: 'G5', subtopic: '4.4.2 Truth Table & Equations', type: 'calc',
    prompt: 'Write the Sum-of-Products (SOP) Boolean equation for a 2-input system where Y = 1 only for input combinations (A=0, B=1) and (A=1, B=0).',
    answer: 'Y = A\'B + AB\' (which equals A ⊕ B).',
    keywords: ['a\'b', 'ab\'', 'xor']
  },
  {
    id: 'T4-Q085', no: 85, group: 'G5', subtopic: '4.4.2 Truth Table & Equations', type: 'calc',
    prompt: 'Given a 3-input truth table where Y = 1 only for minterms m3 (011), m5 (101), and m7 (111), write the unsimplified SOP Boolean equation and simplify it algebraically.',
    answer: 'Unsimplified: Y = A\'BC + AB\'C + ABC. Simplified: Y = BC(A\' + A) + AB\'C = BC + AB\'C = C(A + B) = AC + BC.',
    keywords: ['ac', 'bc', 'c(a+b)']
  },
  {
    id: 'T4-Q086', no: 86, group: 'G5', subtopic: '4.4.2 Truth Table & Equations', type: 'calc',
    prompt: 'Given a 3-input truth table where Y = 1 for input rows ABC = 000, 010, 100, 110, write the SOP equation and simplify it to its minimal form.',
    answer: 'Unsimplified: Y = A\'B\'C\' + A\'BC\' + AB\'C\' + ABC\'. Simplified: Y = C\'(A\'B\' + A\'B + AB\' + AB) = C\'.',
    keywords: ['c\'', 'c']
  },
  {
    id: 'T4-Q087', no: 87, group: 'G5', subtopic: '4.4.2 Truth Table & Equations', type: 'calc',
    prompt: 'Derive the SOP Boolean equation for a 3-input system where Y = 1 for ABC = 001, 011, 100, 110, and simplify the expression.',
    answer: 'Unsimplified: Y = A\'B\'C + A\'BC + AB\'C\' + ABC\'. Simplified: Y = A\'C(B\' + B) + AC\'(B\' + B) = A\'C + AC\' (or A ⊕ C).',
    keywords: ['a\'c', 'ac\'', 'xor']
  },
  {
    id: 'T4-Q088', no: 88, group: 'G5', subtopic: '4.4.2 Truth Table & Equations', type: 'calc',
    prompt: 'Construct the complete 8-row truth table for the Boolean equation Y = AB + A\'C.',
    answer: 'For Y = AB + A\'C: 000->0, 001->1, 010->0, 011->1, 100->0, 101->0, 110->1, 111->1.',
    keywords: ['001', '011', '110', '111']
  },
  {
    id: 'T4-Q089', no: 89, group: 'G5', subtopic: '4.4.2 Truth Table & Equations', type: 'calc',
    prompt: 'Construct the complete 8-row truth table for the Boolean equation Y = (A + B)C\'.',
    answer: 'For Y = (A + B)C\': 000->0, 001->0, 010->1, 011->0, 100->1, 101->0, 110->1, 111->0.',
    keywords: ['010', '100', '110']
  },
  {
    id: 'T4-Q090', no: 90, group: 'G5', subtopic: '4.4.2 Truth Table & Equations', type: 'calc',
    prompt: 'Construct the complete 8-row truth table for the Boolean equation Y = (AB)\' + C.',
    answer: 'For Y = (AB)\' + C: 000->1, 001->1, 010->1, 011->1, 100->1, 101->1, 110->0, 111->1.',
    keywords: ['110', '0', '1']
  },
  {
    id: 'T4-Q091', no: 91, group: 'G5', subtopic: '4.4.2 Truth Table & Equations', type: 'calc',
    prompt: 'Construct the complete 8-row truth table for the Boolean equation Y = A ⊕ B ⊕ C (3-input odd-parity generator).',
    answer: 'For Y = A ⊕ B ⊕ C: 000->0, 001->1, 010->1, 011->0, 100->1, 101->0, 110->0, 111->1.',
    keywords: ['001', '010', '100', '111']
  },
  {
    id: 'T4-Q092', no: 92, group: 'G5', subtopic: '4.4.3 Equations & Schematics', type: 'theory',
    prompt: 'Describe or draw the logic gate schematic for Y = AB + C using standard 2-input AND and OR gates.',
    answer: 'Inputs A and B connect to a 2-input AND gate; the output of the AND gate and input C connect to a 2-input OR gate whose output is Y.',
    keywords: ['and', 'or', 'a', 'b', 'c']
  },
  {
    id: 'T4-Q093', no: 93, group: 'G5', subtopic: '4.4.3 Equations & Schematics', type: 'theory',
    prompt: 'Describe or draw the logic gate schematic for Y = A\'B + AB\' using only NOT, AND, and OR gates.',
    answer: 'Input A passes through a NOT gate (A\') into AND Gate 1 alongside B; input B passes through a NOT gate (B\') into AND Gate 2 alongside A; outputs of both AND gates feed a 2-input OR gate to produce Y.',
    keywords: ['not', 'and', 'or']
  },
  {
    id: 'T4-Q094', no: 94, group: 'G5', subtopic: '4.4.3 Equations & Schematics', type: 'theory',
    prompt: 'Describe or draw the logic gate schematic for Y = (A + B)(BC)\' using NOT, AND, and OR gates.',
    answer: 'Inputs A and B feed a 2-input OR gate; inputs B and C feed a 2-input AND gate followed by a NOT gate (or a 2-input NAND gate); outputs of both branches feed a final 2-input AND gate to produce Y.',
    keywords: ['or', 'and', 'not', 'nand']
  },
  {
    id: 'T4-Q095', no: 95, group: 'G5', subtopic: '4.4.3 Equations & Schematics', type: 'theory',
    prompt: 'Describe or draw the logic gate schematic for Y = ((A + B)C)\' using a 2-input OR gate and a 2-input NAND gate.',
    answer: 'Inputs A and B feed a 2-input OR gate; the OR gate output and input C feed a 2-input NAND gate whose output is Y.',
    keywords: ['or', 'nand', 'c']
  },
  {
    id: 'T4-Q096', no: 96, group: 'G5', subtopic: '4.4.3 Equations & Schematics', type: 'calc',
    prompt: 'A logic schematic feeds inputs A and B into a 2-input NAND gate whose output goes to one input of a 2-input OR gate, while input C passes through a NOT gate into the other input of the OR gate. Write the Boolean equation for output Y and find Y when A=1, B=1, C=1.',
    answer: 'Equation: Y = (AB)\' + C\'. When A=1, B=1, C=1: Y = (1·1)\' + 1\' = 0 + 0 = 0.',
    keywords: ['0', 'nand', 'or']
  },
  {
    id: 'T4-Q097', no: 97, group: 'G5', subtopic: '4.4.3 Equations & Schematics', type: 'calc',
    prompt: 'A logic schematic passes A through a NOT gate into a 2-input AND gate alongside B, and feeds that AND gate\'s output together with C into a 2-input NOR gate. Write the Boolean equation for Y and find Y when A=0, B=1, C=0.',
    answer: 'Equation: Y = (A\'B + C)\'. When A=0, B=1, C=0: Y = ((1·1) + 0)\' = (1)\' = 0.',
    keywords: ['0', 'nor', 'and']
  },
  {
    id: 'T4-Q098', no: 98, group: 'G5', subtopic: '4.4.3 Equations & Schematics', type: 'calc',
    prompt: 'In a 3-input schematic, A and B enter an XOR gate; the XOR output and C enter an AND gate; and the AND output enters a NOT gate to produce Y. Write the Boolean equation for Y and evaluate Y for A=1, B=0, C=1.',
    answer: 'Equation: Y = ((A ⊕ B) · C)\'. When A=1, B=0, C=1: Y = ((1 ⊕ 0) · 1)\' = (1 · 1)\' = 0.',
    keywords: ['0', 'xor', 'not']
  },
  {
    id: 'T4-Q099', no: 99, group: 'G5', subtopic: '4.4.3 Equations & Schematics', type: 'calc',
    prompt: 'A logic circuit has three gates: Gate 1 is a 2-input AND gate with inputs A and B; Gate 2 is a 2-input OR gate with inputs B and C; Gate 3 is a 2-input NAND gate combining the outputs of Gate 1 and Gate 2 to produce Y. Write the Boolean equation for Y and evaluate Y when A=0, B=1, C=0.',
    answer: 'Equation: Y = ((AB)(B + C))\'. When A=0, B=1, C=0: Gate 1 = 0·1 = 0, Gate 2 = 1+0 = 1, so Y = (0 · 1)\' = 1.',
    keywords: ['1', '0', 'nand']
  },
  {
    id: 'T4-Q100', no: 100, group: 'G5', subtopic: '4.4.3 Equations & Schematics', type: 'calc',
    prompt: 'Design a 3-input logic gate schematic using NOT, AND, and OR gates that implements Y = AB\' + BC, and verify its output for the input combination A=1, B=0, C=1.',
    answer: 'Pass B through a NOT gate (B\') into AND Gate 1 alongside A to form AB\'; feed B and C into AND Gate 2 to form BC; combine both AND outputs in a 2-input OR gate to get Y = AB\' + BC. For A=1, B=0, C=1: Y = (1·1) + (0·1) = 1 + 0 = 1.',
    keywords: ['1', 'not', 'and', 'or']
  }
];

module.exports = { TUTORIAL_4_1_BANK };
