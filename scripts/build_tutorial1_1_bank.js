/**
 * DJJ20263 - Tutorial 1.1 Question Bank (40 Questions across 5 Topologies)
 * Each student receives 5 unique questions (1 from each topology A-E),
 * deterministically seeded by Matric Number (8^5 = 32,768 distinct sets).
 */

const QUESTION_BANK = [
  // === TOPOLOGY A: Series R1 + 3-Branch Parallel (R2 || R3 || R4) ===
  {
    id: 'A1', topo: 'series_3par', Vs: 20, R1: 2, R2: 9, R3: 9, R4: 9, t: 5,
    prompt: 'A regulated 20 V DC bench supply powers a four-resistor network where a series limiting resistor R<sub>1</sub> = 2 &Omega; feeds three identical parallel load branches containing R<sub>2</sub> = 9 &Omega;, R<sub>3</sub> = 9 &Omega;, and R<sub>4</sub> = 9 &Omega;. The circuit runs continuously for t = 5 s. Calculate the total resistance (R<sub>T</sub>), the current through each component and parallel branch, the voltage drop across each component and section, the power dissipated by each resistor and the whole circuit (P<sub>T</sub>), and the energy consumed by each resistor and in total (E<sub>T</sub>).'
  },
  {
    id: 'A2', topo: 'series_3par', Vs: 36, R1: 3, R2: 6, R3: 12, R4: 12, t: 4,
    prompt: 'In a laboratory test rig powered by a 36 V DC source, resistor R<sub>1</sub> = 3 &Omega; is wired in series with a three-branch parallel bank consisting of R<sub>2</sub> = 6 &Omega;, R<sub>3</sub> = 12 &Omega;, and R<sub>4</sub> = 12 &Omega;. The supply remains switched on for t = 4 s. Determine R<sub>T</sub>, the current through every resistor and branch, the voltage across every resistor and section, the power dissipated by each component and P<sub>T</sub>, and the energy transferred to each component and E<sub>T</sub>.'
  },
  {
    id: 'A3', topo: 'series_3par', Vs: 24, R1: 5, R2: 12, R3: 12, R4: 6, t: 6,
    prompt: 'A 24 V DC battery module supplies current through a feeder resistor R<sub>1</sub> = 5 &Omega; into a parallel array made up of R<sub>2</sub> = 12 &Omega;, R<sub>3</sub> = 12 &Omega;, and R<sub>4</sub> = 6 &Omega; over a duration of t = 6 s. Find R<sub>T</sub>, the current in each component and branch, the voltage across each component and section, the power dissipated in each resistor and P<sub>T</sub>, and the electrical energy absorbed by each resistor and E<sub>T</sub>.'
  },
  {
    id: 'A4', topo: 'series_3par', Vs: 45, R1: 1000, R2: 6000, R3: 6000, R4: 6000, t: 40,
    prompt: 'A low-current sensor distribution board is driven by a 45 V DC supply connected to a series resistor R<sub>1</sub> = 1 k&Omega;, followed by three identical parallel sensor loads R<sub>2</sub> = 6 k&Omega;, R<sub>3</sub> = 6 k&Omega;, and R<sub>4</sub> = 6 k&Omega;. Assuming steady operation for t = 40 s, calculate R<sub>T</sub>, the current through each resistor and branch, the voltage across each resistor and section, the power dissipated by each resistor and P<sub>T</sub>, and the energy used by each resistor and E<sub>T</sub>.'
  },
  {
    id: 'A5', topo: 'series_3par', Vs: 18, R1: 1.5, R2: 6, R3: 6, R4: 3, t: 10,
    prompt: 'An 18 V DC power unit feeds a decimal-valued series resistor R<sub>1</sub> = 1.5 &Omega; connected ahead of a three-branch parallel load bank formed by R<sub>2</sub> = 6 &Omega;, R<sub>3</sub> = 6 &Omega;, and R<sub>4</sub> = 3 &Omega;. If the circuit is energized for t = 10 s, compute R<sub>T</sub>, the current through each resistor and branch, the voltage across each resistor and section, the power dissipated by each component and P<sub>T</sub>, and the energy consumed by each component and E<sub>T</sub>.'
  },
  {
    id: 'A6', topo: 'series_3par', Vs: 30, R1: 2000, R2: 6000, R3: 12000, R4: 12000, t: 60,
    prompt: 'A 30 V DC control rail delivers power through a series resistor R<sub>1</sub> = 2 k&Omega; to three parallel indicator branches with resistances R<sub>2</sub> = 6 k&Omega;, R<sub>3</sub> = 12 k&Omega;, and R<sub>4</sub> = 12 k&Omega;. The circuit operates for t = 1 min (60 s). Calculate R<sub>T</sub>, the current in each resistor and branch, the voltage across each resistor and section, the power dissipated by each component and P<sub>T</sub>, and the total and individual energy values (E<sub>T</sub>).'
  },
  {
    id: 'A7', topo: 'series_3par', Vs: 50, R1: 10, R2: 45, R3: 45, R4: 45, t: 8,
    prompt: 'A 50 V DC heating prototype places resistor R<sub>1</sub> = 10 &Omega; in series with three equal parallel heater elements rated at R<sub>2</sub> = 45 &Omega;, R<sub>3</sub> = 45 &Omega;, and R<sub>4</sub> = 45 &Omega;. During an 8 s heating pulse (t = 8 s), determine R<sub>T</sub>, the current through every component and branch, the voltage across every component and section, the power dissipated by each element and P<sub>T</sub>, and the energy converted to heat by each element and E<sub>T</sub>.'
  },
  {
    id: 'A8', topo: 'series_3par', Vs: 16, R1: 500, R2: 3000, R3: 6000, R4: 6000, t: 100,
    prompt: 'A 16 V DC bias circuit connects a series resistor R<sub>1</sub> = 500 &Omega; to a parallel network containing R<sub>2</sub> = 3 k&Omega;, R<sub>3</sub> = 6 k&Omega;, and R<sub>4</sub> = 6 k&Omega; for an interval of t = 100 s. Find R<sub>T</sub>, the current in each resistor and branch, the voltage drop across each resistor and section, the power dissipated by each component and P<sub>T</sub>, and the energy consumed by each component and E<sub>T</sub>.'
  },

  // === TOPOLOGY B: Two Cascaded Parallel Blocks in Series (R1 || R2) + (R3 || R4) ===
  {
    id: 'B1', topo: 'two_par_blocks', Vs: 28, R1: 6, R2: 6, R3: 8, R4: 8, t: 5,
    prompt: 'Two parallel resistor banks are wired in series across a 28 V DC supply: Block 1 pairs R<sub>1</sub> = 6 &Omega; in parallel with R<sub>2</sub> = 6 &Omega;, while Block 2 pairs R<sub>3</sub> = 8 &Omega; in parallel with R<sub>4</sub> = 8 &Omega;. The circuit runs for t = 5 s. Calculate R<sub>T</sub>, the current through each resistor and block, the voltage across each resistor and block, the power dissipated by each resistor and P<sub>T</sub>, and the energy consumed by each resistor and E<sub>T</sub>.'
  },
  {
    id: 'B2', topo: 'two_par_blocks', Vs: 40, R1: 8, R2: 8, R3: 12, R4: 12, t: 10,
    prompt: 'A 40 V DC test bench feeds two cascaded parallel blocks: Block 1 consists of R<sub>1</sub> = 8 &Omega; in parallel with R<sub>2</sub> = 8 &Omega;, connected in series with Block 2 made of R<sub>3</sub> = 12 &Omega; in parallel with R<sub>4</sub> = 12 &Omega;. Over a run time of t = 10 s, determine R<sub>T</sub>, the current in every resistor and block, the voltage across every resistor and block, the power dissipated by each resistor and P<sub>T</sub>, and the energy consumed by each resistor and E<sub>T</sub>.'
  },
  {
    id: 'B3', topo: 'two_par_blocks', Vs: 24, R1: 12, R2: 4, R3: 10, R4: 10, t: 8,
    prompt: 'A 24 V DC supply energizes two unequal parallel sections in series: Block 1 combines R<sub>1</sub> = 12 &Omega; in parallel with R<sub>2</sub> = 4 &Omega;, and Block 2 combines R<sub>3</sub> = 10 &Omega; in parallel with R<sub>4</sub> = 10 &Omega;. The circuit operates for t = 8 s. Find R<sub>T</sub>, the current through each component and block, the voltage across each component and block, the power dissipated by each resistor and P<sub>T</sub>, and the energy used by each resistor and E<sub>T</sub>.'
  },
  {
    id: 'B4', topo: 'two_par_blocks', Vs: 18, R1: 6, R2: 3, R3: 8, R4: 8, t: 15,
    prompt: 'An 18 V DC auxiliary circuit places Block 1 (R<sub>1</sub> = 6 &Omega; in parallel with R<sub>2</sub> = 3 &Omega;) in series with Block 2 (R<sub>3</sub> = 8 &Omega; in parallel with R<sub>4</sub> = 8 &Omega;). After running for t = 15 s, calculate R<sub>T</sub>, the current in each resistor and block, the voltage across each resistor and block, the power dissipated by each component and P<sub>T</sub>, and the energy absorbed by each component and E<sub>T</sub>.'
  },
  {
    id: 'B5', topo: 'two_par_blocks', Vs: 30, R1: 4000, R2: 4000, R3: 6000, R4: 3000, t: 100,
    prompt: 'A 30 V DC signal attenuator uses two kilo-ohm parallel stages in series: Block 1 connects R<sub>1</sub> = 4 k&Omega; in parallel with R<sub>2</sub> = 4 k&Omega;, and Block 2 connects R<sub>3</sub> = 6 k&Omega; in parallel with R<sub>4</sub> = 3 k&Omega;. If powered for t = 100 s, compute R<sub>T</sub>, the current through each resistor and block, the voltage across each resistor and block, the power dissipated by each resistor and P<sub>T</sub>, and the energy consumed by each resistor and E<sub>T</sub>.'
  },
  {
    id: 'B6', topo: 'two_par_blocks', Vs: 32, R1: 10, R2: 15, R3: 20, R4: 20, t: 4,
    prompt: 'A 32 V DC dummy load is built from two series-connected parallel banks: Block 1 places R<sub>1</sub> = 10 &Omega; in parallel with R<sub>2</sub> = 15 &Omega;, while Block 2 places R<sub>3</sub> = 20 &Omega; in parallel with R<sub>4</sub> = 20 &Omega;. During a 4 s load test (t = 4 s), determine R<sub>T</sub>, the current through each resistor and block, the voltage across each resistor and block, the power dissipated by each resistor and P<sub>T</sub>, and the energy dissipated by each resistor and E<sub>T</sub>.'
  },
  {
    id: 'B7', topo: 'two_par_blocks', Vs: 15, R1: 3, R2: 3, R3: 6, R4: 2, t: 12,
    prompt: 'A 15 V DC prototype circuit links Block 1 (R<sub>1</sub> = 3 &Omega; in parallel with R<sub>2</sub> = 3 &Omega;) directly in series with Block 2 (R<sub>3</sub> = 6 &Omega; in parallel with R<sub>4</sub> = 2 &Omega;) for t = 12 s. Calculate R<sub>T</sub>, the current through every component and block, the voltage across every component and block, the power dissipated by each resistor and P<sub>T</sub>, and the energy used by each resistor and E<sub>T</sub>.'
  },
  {
    id: 'B8', topo: 'two_par_blocks', Vs: 48, R1: 12000, R2: 4000, R3: 10000, R4: 10000, t: 50,
    prompt: 'A 48 V DC telemetry rail drives two parallel stages wired in series: Block 1 consists of R<sub>1</sub> = 12 k&Omega; in parallel with R<sub>2</sub> = 4 k&Omega;, followed by Block 2 consisting of R<sub>3</sub> = 10 k&Omega; in parallel with R<sub>4</sub> = 10 k&Omega;. Over an operating period of t = 50 s, find R<sub>T</sub>, the current in each resistor and block, the voltage across each resistor and block, the power dissipated by each component and P<sub>T</sub>, and the energy consumed by each component and E<sub>T</sub>.'
  },

  // === TOPOLOGY C: Series-Parallel-Series R1 + (R2 || R3) + R4 ===
  {
    id: 'C1', topo: 'ser_par_ser', Vs: 24, R1: 2, R2: 8, R3: 8, R4: 2, t: 5,
    prompt: 'A symmetrical series&ndash;parallel&ndash;series circuit powered by a 24 V DC supply places an input resistor R<sub>1</sub> = 2 &Omega; in series with a center parallel pair (R<sub>2</sub> = 8 &Omega; in parallel with R<sub>3</sub> = 8 &Omega;), followed by a return resistor R<sub>4</sub> = 2 &Omega;. The circuit runs for t = 5 s. Calculate R<sub>T</sub>, the current through each component and branch, the voltage across each component and section, the power dissipated by each resistor and P<sub>T</sub>, and the energy consumed by each resistor and E<sub>T</sub>.'
  },
  {
    id: 'C2', topo: 'ser_par_ser', Vs: 30, R1: 3, R2: 12, R3: 12, R4: 6, t: 10,
    prompt: 'A 30 V DC supply feeds a series&ndash;parallel&ndash;series path comprising R<sub>1</sub> = 3 &Omega; at the positive terminal, a middle parallel block of R<sub>2</sub> = 12 &Omega; and R<sub>3</sub> = 12 &Omega;, and a low-side resistor R<sub>4</sub> = 6 &Omega; returning to the negative terminal for t = 10 s. Determine R<sub>T</sub>, the current in every resistor and branch, the voltage across every resistor and section, the power dissipated by each resistor and P<sub>T</sub>, and the energy consumed by each resistor and E<sub>T</sub>.'
  },
  {
    id: 'C3', topo: 'ser_par_ser', Vs: 20, R1: 1.5, R2: 6, R3: 6, R4: 0.5, t: 4,
    prompt: 'In a 20 V DC test circuit with decimal series resistors, R<sub>1</sub> = 1.5 &Omega; is wired in series with a parallel pair formed by R<sub>2</sub> = 6 &Omega; and R<sub>3</sub> = 6 &Omega;, and then in series with R<sub>4</sub> = 0.5 &Omega;. The supply is active for t = 4 s. Find R<sub>T</sub>, the current through each component and branch, the voltage drop across each component and section, the power dissipated by each resistor and P<sub>T</sub>, and the energy used by each resistor and E<sub>T</sub>.'
  },
  {
    id: 'C4', topo: 'ser_par_ser', Vs: 50, R1: 5, R2: 30, R3: 15, R4: 10, t: 6,
    prompt: 'A 50 V DC industrial resistor string places R<sub>1</sub> = 5 &Omega; ahead of an asymmetric parallel section (R<sub>2</sub> = 30 &Omega; in parallel with R<sub>3</sub> = 15 &Omega;), followed by R<sub>4</sub> = 10 &Omega; in series for t = 6 s. Compute R<sub>T</sub>, the current through each resistor and branch, the voltage across each resistor and section, the power dissipated by each resistor and P<sub>T</sub>, and the energy consumed by each resistor and E<sub>T</sub>.'
  },
  {
    id: 'C5', topo: 'ser_par_ser', Vs: 16, R1: 1000, R2: 4000, R3: 4000, R4: 1000, t: 50,
    prompt: 'A 16 V DC precision divider network puts R<sub>1</sub> = 1 k&Omega; in series with a center parallel block (R<sub>2</sub> = 4 k&Omega; in parallel with R<sub>3</sub> = 4 k&Omega;) and a tail resistor R<sub>4</sub> = 1 k&Omega;. If energized for t = 50 s, calculate R<sub>T</sub>, the current in each resistor and branch, the voltage across each resistor and section, the power dissipated by each component and P<sub>T</sub>, and the energy absorbed by each component and E<sub>T</sub>.'
  },
  {
    id: 'C6', topo: 'ser_par_ser', Vs: 36, R1: 4, R2: 12, R3: 4, R4: 5, t: 3,
    prompt: 'A 36 V DC power stage connects R<sub>1</sub> = 4 &Omega; in series with a parallel pair of R<sub>2</sub> = 12 &Omega; and R<sub>3</sub> = 4 &Omega;, terminating through a series resistor R<sub>4</sub> = 5 &Omega;. Over a 3 s pulse (t = 3 s), determine R<sub>T</sub>, the current through every resistor and branch, the voltage across every resistor and section, the power dissipated by each resistor and P<sub>T</sub>, and the energy consumed by each resistor and E<sub>T</sub>.'
  },
  {
    id: 'C7', topo: 'ser_par_ser', Vs: 24, R1: 1000, R2: 6000, R3: 3000, R4: 3000, t: 120,
    prompt: 'A 24 V DC monitoring loop connects R<sub>1</sub> = 1 k&Omega; in series with a parallel pair (R<sub>2</sub> = 6 k&Omega; in parallel with R<sub>3</sub> = 3 k&Omega;) and a series shunt resistor R<sub>4</sub> = 3 k&Omega;. The loop stays active for t = 2 min (120 s). Find R<sub>T</sub>, the current in each resistor and branch, the voltage across each resistor and section, the power dissipated by each component and P<sub>T</sub>, and the energy consumed by each component and E<sub>T</sub>.'
  },
  {
    id: 'C8', topo: 'ser_par_ser', Vs: 14, R1: 0.5, R2: 6, R3: 2, R4: 1.5, t: 10,
    prompt: 'A 14 V DC low-voltage module places R<sub>1</sub> = 0.5 &Omega; in series with a parallel section (R<sub>2</sub> = 6 &Omega; in parallel with R<sub>3</sub> = 2 &Omega;), followed in series by R<sub>4</sub> = 1.5 &Omega; for t = 10 s. Calculate R<sub>T</sub>, the current through each resistor and branch, the voltage across each resistor and section, the power dissipated by each resistor and P<sub>T</sub>, and the energy transferred to each resistor and E<sub>T</sub>.'
  },

  // === TOPOLOGY D: Two-Section DC Ladder R1 + [R2 || (R3 + R4)] ===
  {
    id: 'D1', topo: 'ladder_2sec', Vs: 20, R1: 6, R2: 8, R3: 4, R4: 4, t: 10,
    prompt: 'A two-section DC ladder network powered by a 20 V supply has a source resistor R<sub>1</sub> = 6 &Omega; feeding two parallel paths: Branch A contains a single resistor R<sub>2</sub> = 8 &Omega;, while Branch B connects R<sub>3</sub> = 4 &Omega; in series with R<sub>4</sub> = 4 &Omega;. Operating for t = 10 s, calculate R<sub>T</sub>, the current through each resistor and branch, the voltage across each resistor and branch, the power dissipated by each resistor and P<sub>T</sub>, and the energy consumed by each resistor and E<sub>T</sub>.'
  },
  {
    id: 'D2', topo: 'ladder_2sec', Vs: 30, R1: 4, R2: 12, R3: 5, R4: 7, t: 5,
    prompt: 'A 30 V DC ladder circuit places R<sub>1</sub> = 4 &Omega; in series with the parallel junction of Branch A (R<sub>2</sub> = 12 &Omega;) and Branch B (R<sub>3</sub> = 5 &Omega; in series with R<sub>4</sub> = 7 &Omega;). During a 5 s test (t = 5 s), determine R<sub>T</sub>, the current in every resistor and branch, the voltage across every resistor and branch, the power dissipated by each component and P<sub>T</sub>, and the energy consumed by each component and E<sub>T</sub>.'
  },
  {
    id: 'D3', topo: 'ladder_2sec', Vs: 24, R1: 2, R2: 4, R3: 1.5, R4: 2.5, t: 3,
    prompt: 'Powered by a 24 V DC supply, a ladder network wires R<sub>1</sub> = 2 &Omega; in series with Branch A (R<sub>2</sub> = 4 &Omega;) in parallel with Branch B (R<sub>3</sub> = 1.5 &Omega; in series with R<sub>4</sub> = 2.5 &Omega;) for t = 3 s. Find R<sub>T</sub>, the current through each component and branch, the voltage across each component and branch, the power dissipated by each resistor and P<sub>T</sub>, and the energy consumed by each resistor and E<sub>T</sub>.'
  },
  {
    id: 'D4', topo: 'ladder_2sec', Vs: 48, R1: 6, R2: 20, R3: 8, R4: 12, t: 4,
    prompt: 'A 48 V DC distribution ladder feeds R<sub>1</sub> = 6 &Omega; into a parallel split between Branch A (R<sub>2</sub> = 20 &Omega;) and Branch B (R<sub>3</sub> = 8 &Omega; in series with R<sub>4</sub> = 12 &Omega;). Running for t = 4 s, compute R<sub>T</sub>, the current in each resistor and branch, the voltage across each resistor and branch, the power dissipated by each resistor and P<sub>T</sub>, and the energy used by each resistor and E<sub>T</sub>.'
  },
  {
    id: 'D5', topo: 'ladder_2sec', Vs: 18, R1: 2000, R2: 8000, R3: 3000, R4: 5000, t: 100,
    prompt: 'An 18 V DC kilo-ohm ladder circuit connects R<sub>1</sub> = 2 k&Omega; in series with the parallel combination of Branch A (R<sub>2</sub> = 8 k&Omega;) and Branch B (R<sub>3</sub> = 3 k&Omega; in series with R<sub>4</sub> = 5 k&Omega;). Over t = 100 s, calculate R<sub>T</sub>, the current through each component and branch, the voltage across each component and branch, the power dissipated by each resistor and P<sub>T</sub>, and the energy consumed by each resistor and E<sub>T</sub>.'
  },
  {
    id: 'D6', topo: 'ladder_2sec', Vs: 21, R1: 4, R2: 12, R3: 2, R4: 2, t: 8,
    prompt: 'A 21 V DC ladder network has R<sub>1</sub> = 4 &Omega; in series with a parallel combination of Branch A (R<sub>2</sub> = 12 &Omega;) and Branch B (R<sub>3</sub> = 2 &Omega; in series with R<sub>4</sub> = 2 &Omega;), operating for t = 8 s. Determine R<sub>T</sub>, the current in every resistor and branch, the voltage across every resistor and branch, the power dissipated by each resistor and P<sub>T</sub>, and the energy consumed by each resistor and E<sub>T</sub>.'
  },
  {
    id: 'D7', topo: 'ladder_2sec', Vs: 40, R1: 2, R2: 10, R3: 6, R4: 9, t: 2,
    prompt: 'A 40 V DC power ladder connects R<sub>1</sub> = 2 &Omega; in series with a parallel split consisting of Branch A (R<sub>2</sub> = 10 &Omega;) and Branch B (R<sub>3</sub> = 6 &Omega; in series with R<sub>4</sub> = 9 &Omega;) for t = 2 s. Find R<sub>T</sub>, the current through each resistor and branch, the voltage across each resistor and branch, the power dissipated by each resistor and P<sub>T</sub>, and the energy used by each resistor and E<sub>T</sub>.'
  },
  {
    id: 'D8', topo: 'ladder_2sec', Vs: 24, R1: 3000, R2: 6000, R3: 2000, R4: 4000, t: 50,
    prompt: 'A 24 V DC instrumentation ladder places R<sub>1</sub> = 3 k&Omega; ahead of a parallel junction formed by Branch A (R<sub>2</sub> = 6 k&Omega;) and Branch B (R<sub>3</sub> = 2 k&Omega; in series with R<sub>4</sub> = 4 k&Omega;). Assuming continuous operation for t = 50 s, calculate R<sub>T</sub>, the current in each resistor and branch, the voltage across each resistor and branch, the power dissipated by each component and P<sub>T</sub>, and the energy consumed by each component and E<sub>T</sub>.'
  },

  // === TOPOLOGY E: Two Parallel Series Branches (R1 + R2) || (R3 + R4) ===
  {
    id: 'E1', topo: 'two_par_ser', Vs: 24, R1: 4, R2: 8, R3: 5, R4: 7, t: 5,
    prompt: 'A 24 V DC supply is wired directly across two parallel branches, each containing two resistors in series: Branch A has R<sub>1</sub> = 4 &Omega; in series with R<sub>2</sub> = 8 &Omega;, and Branch B has R<sub>3</sub> = 5 &Omega; in series with R<sub>4</sub> = 7 &Omega;. Operating for t = 5 s, calculate R<sub>T</sub>, the current through each resistor and branch, the voltage across each resistor and branch, the power dissipated by each resistor and P<sub>T</sub>, and the energy consumed by each resistor and E<sub>T</sub>.'
  },
  {
    id: 'E2', topo: 'two_par_ser', Vs: 12, R1: 2, R2: 4, R3: 1, R4: 2, t: 10,
    prompt: 'Across a 12 V DC battery, Branch A connects R<sub>1</sub> = 2 &Omega; in series with R<sub>2</sub> = 4 &Omega;, in parallel with Branch B which connects R<sub>3</sub> = 1 &Omega; in series with R<sub>4</sub> = 2 &Omega;. Over a 10 s period (t = 10 s), determine R<sub>T</sub>, the current in every resistor and branch, the voltage across every resistor and branch, the power dissipated by each resistor and P<sub>T</sub>, and the energy consumed by each resistor and E<sub>T</sub>.'
  },
  {
    id: 'E3', topo: 'two_par_ser', Vs: 36, R1: 3, R2: 6, R3: 6, R4: 12, t: 4,
    prompt: 'A 36 V DC bus powers two parallel series strings: Branch A links R<sub>1</sub> = 3 &Omega; in series with R<sub>2</sub> = 6 &Omega;, while Branch B links R<sub>3</sub> = 6 &Omega; in series with R<sub>4</sub> = 12 &Omega;. During a 4 s run (t = 4 s), find R<sub>T</sub>, the current through each component and branch, the voltage across each component and branch, the power dissipated by each resistor and P<sub>T</sub>, and the energy consumed by each resistor and E<sub>T</sub>.'
  },
  {
    id: 'E4', topo: 'two_par_ser', Vs: 20, R1: 1000, R2: 3000, R3: 1500, R4: 2500, t: 100,
    prompt: 'A 20 V DC dual-branch divider connects Branch A (R<sub>1</sub> = 1 k&Omega; in series with R<sub>2</sub> = 3 k&Omega;) in parallel with Branch B (R<sub>3</sub> = 1.5 k&Omega; in series with R<sub>4</sub> = 2.5 k&Omega;). Energized for t = 100 s, compute R<sub>T</sub>, the current in each resistor and branch, the voltage across each resistor and branch, the power dissipated by each resistor and P<sub>T</sub>, and the energy used by each resistor and E<sub>T</sub>.'
  },
  {
    id: 'E5', topo: 'two_par_ser', Vs: 30, R1: 4, R2: 6, R3: 6, R4: 9, t: 6,
    prompt: 'A 30 V DC supply feeds two parallel branches: Branch A consists of R<sub>1</sub> = 4 &Omega; in series with R<sub>2</sub> = 6 &Omega;, and Branch B consists of R<sub>3</sub> = 6 &Omega; in series with R<sub>4</sub> = 9 &Omega;. Over an operating window of t = 6 s, calculate R<sub>T</sub>, the current through each resistor and branch, the voltage across each resistor and branch, the power dissipated by each component and P<sub>T</sub>, and the energy consumed by each component and E<sub>T</sub>.'
  },
  {
    id: 'E6', topo: 'two_par_ser', Vs: 16, R1: 1.5, R2: 2.5, R3: 3, R4: 5, t: 3,
    prompt: 'A 16 V DC bench supply drives Branch A (R<sub>1</sub> = 1.5 &Omega; in series with R<sub>2</sub> = 2.5 &Omega;) in parallel with Branch B (R<sub>3</sub> = 3 &Omega; in series with R<sub>4</sub> = 5 &Omega;) for t = 3 s. Determine R<sub>T</sub>, the current in every resistor and branch, the voltage across every resistor and branch, the power dissipated by each resistor and P<sub>T</sub>, and the energy consumed by each resistor and E<sub>T</sub>.'
  },
  {
    id: 'E7', topo: 'two_par_ser', Vs: 40, R1: 2000, R2: 8000, R3: 4000, R4: 6000, t: 60,
    prompt: 'A 40 V DC control supply feeds two balanced kilo-ohm branches in parallel: Branch A has R<sub>1</sub> = 2 k&Omega; in series with R<sub>2</sub> = 8 k&Omega;, and Branch B has R<sub>3</sub> = 4 k&Omega; in series with R<sub>4</sub> = 6 k&Omega;. If operated for t = 1 min (60 s), find R<sub>T</sub>, the current through each component and branch, the voltage across each component and branch, the power dissipated by each resistor and P<sub>T</sub>, and the energy absorbed by each resistor and E<sub>T</sub>.'
  },
  {
    id: 'E8', topo: 'two_par_ser', Vs: 18, R1: 0.5, R2: 2.5, R3: 2, R4: 4, t: 8,
    prompt: 'An 18 V DC prototype module powers Branch A (R<sub>1</sub> = 0.5 &Omega; in series with R<sub>2</sub> = 2.5 &Omega;) in parallel with Branch B (R<sub>3</sub> = 2 &Omega; in series with R<sub>4</sub> = 4 &Omega;) over t = 8 s. Calculate R<sub>T</sub>, the current through each resistor and branch, the voltage across each resistor and branch, the power dissipated by each resistor and P<sub>T</sub>, and the energy consumed by each resistor and E<sub>T</sub>.'
  },

  // === BATCH 2: 60 ADDITIONAL QUESTIONS (A9-A18, B9-B18, C9-C18, D9-D18, E9-E18, F1-F10) ===
  // Group 1 (A9-A18): Series R1 + 3-Branch Parallel (R2 || R3 || R4)
  {
    id: 'A9', topo: 'series_3par', Vs: 27, R1: 5, R2: 12, R3: 12, R4: 12, t: 5,
    prompt: 'A 27 V DC power supply drives a series resistor R<sub>1</sub> = 5 &Omega; connected ahead of three equal parallel load resistors R<sub>2</sub> = 12 &Omega;, R<sub>3</sub> = 12 &Omega;, and R<sub>4</sub> = 12 &Omega;. The circuit operates continuously for t = 5 s. Calculate R<sub>T</sub>, all branch and component currents, all component and section voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'A10', topo: 'series_3par', Vs: 32, R1: 2, R2: 4, R3: 8, R4: 8, t: 4,
    prompt: 'A 32 V DC bench source feeds a limiting resistor R<sub>1</sub> = 2 &Omega; in series with a three-branch parallel bank containing R<sub>2</sub> = 4 &Omega;, R<sub>3</sub> = 8 &Omega;, and R<sub>4</sub> = 8 &Omega; for t = 4 s. Determine R<sub>T</sub>, all branch and component currents, all component and section voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'A11', topo: 'series_3par', Vs: 36, R1: 2000, R2: 12000, R3: 12000, R4: 12000, t: 50,
    prompt: 'A 36 V DC battery pack supplies current through R<sub>1</sub> = 2 k&Omega; into three identical parallel sensor loads R<sub>2</sub> = 12 k&Omega;, R<sub>3</sub> = 12 k&Omega;, and R<sub>4</sub> = 12 k&Omega; over t = 50 s. Find R<sub>T</sub>, all branch and component currents, all component and section voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'A12', topo: 'series_3par', Vs: 28, R1: 3, R2: 8, R3: 16, R4: 16, t: 6,
    prompt: 'In a 28 V DC test fixture, resistor R<sub>1</sub> = 3 &Omega; is wired in series with three parallel heater elements rated at R<sub>2</sub> = 8 &Omega;, R<sub>3</sub> = 16 &Omega;, and R<sub>4</sub> = 16 &Omega; for t = 6 s. Compute R<sub>T</sub>, all branch and component currents, all component and section voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'A13', topo: 'series_3par', Vs: 12, R1: 0.5, R2: 4.5, R3: 4.5, R4: 4.5, t: 10,
    prompt: 'A 12 V DC low-voltage rail feeds a decimal-valued resistor R<sub>1</sub> = 0.5 &Omega; in series with three equal parallel loads R<sub>2</sub> = 4.5 &Omega;, R<sub>3</sub> = 4.5 &Omega;, and R<sub>4</sub> = 4.5 &Omega; for t = 10 s. Calculate R<sub>T</sub>, all branch and component currents, all component and section voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'A14', topo: 'series_3par', Vs: 60, R1: 10, R2: 20, R3: 40, R4: 40, t: 3,
    prompt: 'A 60 V DC industrial controller passes current through R<sub>1</sub> = 10 &Omega; into a three-branch parallel array of R<sub>2</sub> = 20 &Omega;, R<sub>3</sub> = 40 &Omega;, and R<sub>4</sub> = 40 &Omega; for t = 3 s. Determine R<sub>T</sub>, all branch and component currents, all component and section voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'A15', topo: 'series_3par', Vs: 24, R1: 1500, R2: 3000, R3: 6000, R4: 6000, t: 100,
    prompt: 'A 24 V DC telemetry board uses R<sub>1</sub> = 1.5 k&Omega; in series with three parallel indicator paths R<sub>2</sub> = 3 k&Omega;, R<sub>3</sub> = 6 k&Omega;, and R<sub>4</sub> = 6 k&Omega; over t = 100 s. Find R<sub>T</sub>, all branch and component currents, all component and section voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'A16', topo: 'series_3par', Vs: 42, R1: 1, R2: 18, R3: 18, R4: 18, t: 2,
    prompt: 'A 42 V DC prototype module feeds R<sub>1</sub> = 1 &Omega; in series with three equal parallel branches R<sub>2</sub> = 18 &Omega;, R<sub>3</sub> = 18 &Omega;, and R<sub>4</sub> = 18 &Omega; for t = 2 s. Compute R<sub>T</sub>, all branch and component currents, all component and section voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'A17', topo: 'series_3par', Vs: 48, R1: 4, R2: 16, R3: 16, R4: 8, t: 5,
    prompt: 'A 48 V DC power rail connects R<sub>1</sub> = 4 &Omega; in series with a parallel load bank of R<sub>2</sub> = 16 &Omega;, R<sub>3</sub> = 16 &Omega;, and R<sub>4</sub> = 8 &Omega; for t = 5 s. Calculate R<sub>T</sub>, all branch and component currents, all component and section voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'A18', topo: 'series_3par', Vs: 15, R1: 500, R2: 4000, R3: 4000, R4: 2000, t: 200,
    prompt: 'A 15 V DC bias network places R<sub>1</sub> = 500 &Omega; in series with three parallel resistors R<sub>2</sub> = 4 k&Omega;, R<sub>3</sub> = 4 k&Omega;, and R<sub>4</sub> = 2 k&Omega; over t = 200 s. Determine R<sub>T</sub>, all branch and component currents, all component and section voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },

  // Group 2 (B9-B18): Two Cascaded Parallel Blocks (R1 || R2) + (R3 || R4)
  {
    id: 'B9', topo: 'two_par_blocks', Vs: 20, R1: 4, R2: 4, R3: 6, R4: 6, t: 5,
    prompt: 'A 20 V DC supply energizes two parallel blocks wired in series: Block 1 pairs R<sub>1</sub> = 4 &Omega; with R<sub>2</sub> = 4 &Omega;, and Block 2 pairs R<sub>3</sub> = 6 &Omega; with R<sub>4</sub> = 6 &Omega;, running for t = 5 s. Calculate R<sub>T</sub>, all block and component currents, all block and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'B10', topo: 'two_par_blocks', Vs: 36, R1: 10, R2: 10, R3: 8, R4: 8, t: 4,
    prompt: 'A 36 V DC load bank places Block 1 (R<sub>1</sub> = 10 &Omega; parallel with R<sub>2</sub> = 10 &Omega;) in series with Block 2 (R<sub>3</sub> = 8 &Omega; parallel with R<sub>4</sub> = 8 &Omega;) for t = 4 s. Determine R<sub>T</sub>, all block and component currents, all block and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'B11', topo: 'two_par_blocks', Vs: 32, R1: 6, R2: 3, R3: 12, R4: 12, t: 6,
    prompt: 'A 32 V DC test rig connects Block 1 (R<sub>1</sub> = 6 &Omega; parallel with R<sub>2</sub> = 3 &Omega;) in series with Block 2 (R<sub>3</sub> = 12 &Omega; parallel with R<sub>4</sub> = 12 &Omega;) over t = 6 s. Find R<sub>T</sub>, all block and component currents, all block and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'B12', topo: 'two_par_blocks', Vs: 24, R1: 2000, R2: 2000, R3: 6000, R4: 6000, t: 100,
    prompt: 'A 24 V DC attenuator uses kilo-ohm parallel stages in series: Block 1 has R<sub>1</sub> = 2 k&Omega; parallel with R<sub>2</sub> = 2 k&Omega; and Block 2 has R<sub>3</sub> = 6 k&Omega; parallel with R<sub>4</sub> = 6 k&Omega; for t = 100 s. Compute R<sub>T</sub>, all block and component currents, all block and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'B13', topo: 'two_par_blocks', Vs: 44, R1: 12, R2: 6, R3: 14, R4: 14, t: 3,
    prompt: 'A 44 V DC auxiliary bus wires Block 1 (R<sub>1</sub> = 12 &Omega; parallel with R<sub>2</sub> = 6 &Omega;) in series with Block 2 (R<sub>3</sub> = 14 &Omega; parallel with R<sub>4</sub> = 14 &Omega;) for t = 3 s. Calculate R<sub>T</sub>, all block and component currents, all block and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'B14', topo: 'two_par_blocks', Vs: 18, R1: 3, R2: 3, R3: 6, R4: 2, t: 10,
    prompt: 'An 18 V DC precision circuit connects Block 1 (R<sub>1</sub> = 3 &Omega; parallel with R<sub>2</sub> = 3 &Omega;) in series with Block 2 (R<sub>3</sub> = 6 &Omega; parallel with R<sub>4</sub> = 2 &Omega;) for t = 10 s. Determine R<sub>T</sub>, all block and component currents, all block and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'B15', topo: 'two_par_blocks', Vs: 50, R1: 20, R2: 5, R3: 12, R4: 12, t: 2,
    prompt: 'A 50 V DC dummy load puts Block 1 (R<sub>1</sub> = 20 &Omega; parallel with R<sub>2</sub> = 5 &Omega;) in series with Block 2 (R<sub>3</sub> = 12 &Omega; parallel with R<sub>4</sub> = 12 &Omega;) over t = 2 s. Find R<sub>T</sub>, all block and component currents, all block and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'B16', topo: 'two_par_blocks', Vs: 40, R1: 8000, R2: 8000, R3: 12000, R4: 4000, t: 50,
    prompt: 'A 40 V DC sensor interface cascades Block 1 (R<sub>1</sub> = 8 k&Omega; parallel with R<sub>2</sub> = 8 k&Omega;) and Block 2 (R<sub>3</sub> = 12 k&Omega; parallel with R<sub>4</sub> = 4 k&Omega;) for t = 50 s. Compute R<sub>T</sub>, all block and component currents, all block and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'B17', topo: 'two_par_blocks', Vs: 22, R1: 10, R2: 15, R3: 10, R4: 10, t: 8,
    prompt: 'A 22 V DC heating circuit places Block 1 (R<sub>1</sub> = 10 &Omega; parallel with R<sub>2</sub> = 15 &Omega;) in series with Block 2 (R<sub>3</sub> = 10 &Omega; parallel with R<sub>4</sub> = 10 &Omega;) for t = 8 s. Calculate R<sub>T</sub>, all block and component currents, all block and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'B18', topo: 'two_par_blocks', Vs: 30, R1: 4, R2: 4, R3: 12, R4: 4, t: 5,
    prompt: 'A 30 V DC lab module joins Block 1 (R<sub>1</sub> = 4 &Omega; parallel with R<sub>2</sub> = 4 &Omega;) in series with Block 2 (R<sub>3</sub> = 12 &Omega; parallel with R<sub>4</sub> = 4 &Omega;) for t = 5 s. Determine R<sub>T</sub>, all block and component currents, all block and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },

  // Group 3 (C9-C18): Series-Parallel-Series R1 + (R2 || R3) + R4
  {
    id: 'C9', topo: 'ser_par_ser', Vs: 20, R1: 1, R2: 6, R3: 6, R4: 1, t: 5,
    prompt: 'A 20 V DC supply feeds an input resistor R<sub>1</sub> = 1 &Omega;, a middle parallel pair (R<sub>2</sub> = 6 &Omega; parallel with R<sub>3</sub> = 6 &Omega;), and a return resistor R<sub>4</sub> = 1 &Omega; in series for t = 5 s. Calculate R<sub>T</sub>, all component and branch currents, all component and section voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'C10', topo: 'ser_par_ser', Vs: 36, R1: 2, R2: 8, R3: 8, R4: 3, t: 4,
    prompt: 'A 36 V DC rail connects R<sub>1</sub> = 2 &Omega;, a parallel section (R<sub>2</sub> = 8 &Omega; parallel with R<sub>3</sub> = 8 &Omega;), and R<sub>4</sub> = 3 &Omega; in series over t = 4 s. Determine R<sub>T</sub>, all component and branch currents, all component and section voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'C11', topo: 'ser_par_ser', Vs: 24, R1: 1000, R2: 4000, R3: 4000, R4: 3000, t: 100,
    prompt: 'A 24 V DC control string wires R<sub>1</sub> = 1 k&Omega;, a parallel pair (R<sub>2</sub> = 4 k&Omega; parallel with R<sub>3</sub> = 4 k&Omega;), and R<sub>4</sub> = 3 k&Omega; in series for t = 100 s. Find R<sub>T</sub>, all component and branch currents, all component and section voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'C12', topo: 'ser_par_ser', Vs: 30, R1: 2.5, R2: 10, R3: 10, R4: 2.5, t: 6,
    prompt: 'A 30 V DC test path places R<sub>1</sub> = 2.5 &Omega; ahead of a parallel block (R<sub>2</sub> = 10 &Omega; parallel with R<sub>3</sub> = 10 &Omega;), followed by R<sub>4</sub> = 2.5 &Omega; in series for t = 6 s. Compute R<sub>T</sub>, all component and branch currents, all component and section voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'C13', topo: 'ser_par_ser', Vs: 48, R1: 4, R2: 12, R3: 4, R4: 5, t: 3,
    prompt: 'A 48 V DC power bus connects R<sub>1</sub> = 4 &Omega;, an unequal parallel block (R<sub>2</sub> = 12 &Omega; parallel with R<sub>3</sub> = 4 &Omega;), and R<sub>4</sub> = 5 &Omega; in series for t = 3 s. Calculate R<sub>T</sub>, all component and branch currents, all component and section voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'C14', topo: 'ser_par_ser', Vs: 18, R1: 1, R2: 6, R3: 3, R4: 3, t: 10,
    prompt: 'An 18 V DC circuit links R<sub>1</sub> = 1 &Omega;, a parallel pair (R<sub>2</sub> = 6 &Omega; parallel with R<sub>3</sub> = 3 &Omega;), and R<sub>4</sub> = 3 &Omega; in series over t = 10 s. Determine R<sub>T</sub>, all component and branch currents, all component and section voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'C15', topo: 'ser_par_ser', Vs: 40, R1: 2000, R2: 12000, R3: 4000, R4: 5000, t: 50,
    prompt: 'A 40 V DC instrumentation string connects R<sub>1</sub> = 2 k&Omega;, a parallel pair (R<sub>2</sub> = 12 k&Omega; parallel with R<sub>3</sub> = 4 k&Omega;), and R<sub>4</sub> = 5 k&Omega; in series for t = 50 s. Find R<sub>T</sub>, all component and branch currents, all component and section voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'C16', topo: 'ser_par_ser', Vs: 28, R1: 3, R2: 10, R3: 15, R4: 5, t: 8,
    prompt: 'A 28 V DC low-side shunt string puts R<sub>1</sub> = 3 &Omega;, a parallel block (R<sub>2</sub> = 10 &Omega; parallel with R<sub>3</sub> = 15 &Omega;), and R<sub>4</sub> = 5 &Omega; in series for t = 8 s. Compute R<sub>T</sub>, all component and branch currents, all component and section voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'C17', topo: 'ser_par_ser', Vs: 16, R1: 0.5, R2: 4, R3: 4, R4: 1.5, t: 5,
    prompt: 'A 16 V DC board connects R<sub>1</sub> = 0.5 &Omega;, a parallel pair (R<sub>2</sub> = 4 &Omega; parallel with R<sub>3</sub> = 4 &Omega;), and R<sub>4</sub> = 1.5 &Omega; in series for t = 5 s. Calculate R<sub>T</sub>, all component and branch currents, all component and section voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'C18', topo: 'ser_par_ser', Vs: 60, R1: 6, R2: 16, R3: 16, R4: 6, t: 4,
    prompt: 'A 60 V DC industrial line places R<sub>1</sub> = 6 &Omega;, a parallel block (R<sub>2</sub> = 16 &Omega; parallel with R<sub>3</sub> = 16 &Omega;), and R<sub>4</sub> = 6 &Omega; in series for t = 4 s. Determine R<sub>T</sub>, all component and branch currents, all component and section voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },

  // Group 4 (D9-D18): Two-Section Ladder R1 + [R2 || (R3 + R4)]
  {
    id: 'D9', topo: 'ladder_2sec', Vs: 24, R1: 3, R2: 6, R3: 2, R4: 4, t: 5,
    prompt: 'A 24 V DC ladder circuit places R<sub>1</sub> = 3 &Omega; in series with the parallel junction of Branch A (R<sub>2</sub> = 6 &Omega;) and Branch B (R<sub>3</sub> = 2 &Omega; in series with R<sub>4</sub> = 4 &Omega;), operating for t = 5 s. Calculate R<sub>T</sub>, all branch and component currents, all branch and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'D10', topo: 'ladder_2sec', Vs: 32, R1: 4, R2: 8, R3: 3, R4: 5, t: 4,
    prompt: 'A 32 V DC ladder feeds R<sub>1</sub> = 4 &Omega; into a parallel split between Branch A (R<sub>2</sub> = 8 &Omega;) and Branch B (R<sub>3</sub> = 3 &Omega; in series with R<sub>4</sub> = 5 &Omega;) for t = 4 s. Determine R<sub>T</sub>, all branch and component currents, all branch and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'D11', topo: 'ladder_2sec', Vs: 36, R1: 1000, R2: 4000, R3: 1500, R4: 2500, t: 100,
    prompt: 'A 36 V DC kilo-ohm ladder connects R<sub>1</sub> = 1 k&Omega; in series with Branch A (R<sub>2</sub> = 4 k&Omega;) in parallel with Branch B (R<sub>3</sub> = 1.5 k&Omega; in series with R<sub>4</sub> = 2.5 k&Omega;) for t = 100 s. Find R<sub>T</sub>, all branch and component currents, all branch and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'D12', topo: 'ladder_2sec', Vs: 30, R1: 2, R2: 16, R3: 6, R4: 10, t: 6,
    prompt: 'A 30 V DC distribution ladder wires R<sub>1</sub> = 2 &Omega; in series with Branch A (R<sub>2</sub> = 16 &Omega;) in parallel with Branch B (R<sub>3</sub> = 6 &Omega; in series with R<sub>4</sub> = 10 &Omega;) over t = 6 s. Compute R<sub>T</sub>, all branch and component currents, all branch and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'D13', topo: 'ladder_2sec', Vs: 40, R1: 5, R2: 10, R3: 4, R4: 6, t: 3,
    prompt: 'A 40 V DC ladder network has R<sub>1</sub> = 5 &Omega; in series with Branch A (R<sub>2</sub> = 10 &Omega;) in parallel with Branch B (R<sub>3</sub> = 4 &Omega; in series with R<sub>4</sub> = 6 &Omega;) for t = 3 s. Calculate R<sub>T</sub>, all branch and component currents, all branch and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'D14', topo: 'ladder_2sec', Vs: 18, R1: 1.5, R2: 6, R3: 2.5, R4: 3.5, t: 10,
    prompt: 'An 18 V DC ladder feeds R<sub>1</sub> = 1.5 &Omega; into Branch A (R<sub>2</sub> = 6 &Omega;) in parallel with Branch B (R<sub>3</sub> = 2.5 &Omega; in series with R<sub>4</sub> = 3.5 &Omega;) for t = 10 s. Determine R<sub>T</sub>, all branch and component currents, all branch and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'D15', topo: 'ladder_2sec', Vs: 50, R1: 4, R2: 12, R3: 5, R4: 7, t: 2,
    prompt: 'A 50 V DC power ladder connects R<sub>1</sub> = 4 &Omega; in series with Branch A (R<sub>2</sub> = 12 &Omega;) in parallel with Branch B (R<sub>3</sub> = 5 &Omega; in series with R<sub>4</sub> = 7 &Omega;) for t = 2 s. Find R<sub>T</sub>, all branch and component currents, all branch and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'D16', topo: 'ladder_2sec', Vs: 28, R1: 2000, R2: 10000, R3: 4000, R4: 6000, t: 50,
    prompt: 'A 28 V DC telemetry ladder puts R<sub>1</sub> = 2 k&Omega; in series with Branch A (R<sub>2</sub> = 10 k&Omega;) in parallel with Branch B (R<sub>3</sub> = 4 k&Omega; in series with R<sub>4</sub> = 6 k&Omega;) over t = 50 s. Compute R<sub>T</sub>, all branch and component currents, all branch and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'D17', topo: 'ladder_2sec', Vs: 44, R1: 5, R2: 12, R3: 4, R4: 8, t: 5,
    prompt: 'A 44 V DC ladder circuit places R<sub>1</sub> = 5 &Omega; in series with Branch A (R<sub>2</sub> = 12 &Omega;) in parallel with Branch B (R<sub>3</sub> = 4 &Omega; in series with R<sub>4</sub> = 8 &Omega;) for t = 5 s. Calculate R<sub>T</sub>, all branch and component currents, all branch and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'D18', topo: 'ladder_2sec', Vs: 20, R1: 2, R2: 6, R3: 1, R4: 5, t: 8,
    prompt: 'A 20 V DC test ladder connects R<sub>1</sub> = 2 &Omega; in series with Branch A (R<sub>2</sub> = 6 &Omega;) in parallel with Branch B (R<sub>3</sub> = 1 &Omega; in series with R<sub>4</sub> = 5 &Omega;) for t = 8 s. Determine R<sub>T</sub>, all branch and component currents, all branch and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },

  // Group 5 (E9-E18): Two Parallel Series-Strings (R1 + R2) || (R3 + R4)
  {
    id: 'E9', topo: 'two_par_ser', Vs: 16, R1: 3, R2: 5, R3: 2, R4: 6, t: 5,
    prompt: 'A 16 V DC battery feeds two parallel branches: Branch A connects R<sub>1</sub> = 3 &Omega; in series with R<sub>2</sub> = 5 &Omega;, and Branch B connects R<sub>3</sub> = 2 &Omega; in series with R<sub>4</sub> = 6 &Omega;, running for t = 5 s. Calculate R<sub>T</sub>, all branch and component currents, all branch and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'E10', topo: 'two_par_ser', Vs: 24, R1: 2, R2: 4, R3: 5, R4: 7, t: 4,
    prompt: 'Across a 24 V DC supply, Branch A has R<sub>1</sub> = 2 &Omega; in series with R<sub>2</sub> = 4 &Omega;, while Branch B has R<sub>3</sub> = 5 &Omega; in series with R<sub>4</sub> = 7 &Omega;, energized for t = 4 s. Determine R<sub>T</sub>, all branch and component currents, all branch and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'E11', topo: 'two_par_ser', Vs: 36, R1: 3000, R2: 6000, R3: 4000, R4: 5000, t: 100,
    prompt: 'A 36 V DC control bus powers Branch A (R<sub>1</sub> = 3 k&Omega; in series with R<sub>2</sub> = 6 k&Omega;) in parallel with Branch B (R<sub>3</sub> = 4 k&Omega; in series with R<sub>4</sub> = 5 k&Omega;) for t = 100 s. Find R<sub>T</sub>, all branch and component currents, all branch and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'E12', topo: 'two_par_ser', Vs: 20, R1: 1, R2: 4, R3: 4, R4: 6, t: 6,
    prompt: 'A 20 V DC dual-branch load connects Branch A (R<sub>1</sub> = 1 &Omega; in series with R<sub>2</sub> = 4 &Omega;) in parallel with Branch B (R<sub>3</sub> = 4 &Omega; in series with R<sub>4</sub> = 6 &Omega;) for t = 6 s. Compute R<sub>T</sub>, all branch and component currents, all branch and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'E13', topo: 'two_par_ser', Vs: 30, R1: 2.5, R2: 3.5, R3: 4, R4: 8, t: 5,
    prompt: 'A 30 V DC module feeds Branch A (R<sub>1</sub> = 2.5 &Omega; in series with R<sub>2</sub> = 3.5 &Omega;) in parallel with Branch B (R<sub>3</sub> = 4 &Omega; in series with R<sub>4</sub> = 8 &Omega;) over t = 5 s. Calculate R<sub>T</sub>, all branch and component currents, all branch and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'E14', topo: 'two_par_ser', Vs: 48, R1: 4, R2: 8, R3: 6, R4: 18, t: 3,
    prompt: 'A 48 V DC supply drives Branch A (R<sub>1</sub> = 4 &Omega; in series with R<sub>2</sub> = 8 &Omega;) in parallel with Branch B (R<sub>3</sub> = 6 &Omega; in series with R<sub>4</sub> = 18 &Omega;) for t = 3 s. Determine R<sub>T</sub>, all branch and component currents, all branch and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'E15', topo: 'two_par_ser', Vs: 24, R1: 2000, R2: 4000, R3: 3000, R4: 9000, t: 50,
    prompt: 'A 24 V DC kilo-ohm divider connects Branch A (R<sub>1</sub> = 2 k&Omega; in series with R<sub>2</sub> = 4 k&Omega;) in parallel with Branch B (R<sub>3</sub> = 3 k&Omega; in series with R<sub>4</sub> = 9 k&Omega;) for t = 50 s. Find R<sub>T</sub>, all branch and component currents, all branch and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'E16', topo: 'two_par_ser', Vs: 15, R1: 0.5, R2: 2.5, R3: 1.5, R4: 3.5, t: 10,
    prompt: 'A 15 V DC bench unit powers Branch A (R<sub>1</sub> = 0.5 &Omega; in series with R<sub>2</sub> = 2.5 &Omega;) in parallel with Branch B (R<sub>3</sub> = 1.5 &Omega; in series with R<sub>4</sub> = 3.5 &Omega;) for t = 10 s. Compute R<sub>T</sub>, all branch and component currents, all branch and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'E17', topo: 'two_par_ser', Vs: 40, R1: 6, R2: 14, R3: 3, R4: 7, t: 4,
    prompt: 'A 40 V DC heating rig connects Branch A (R<sub>1</sub> = 6 &Omega; in series with R<sub>2</sub> = 14 &Omega;) in parallel with Branch B (R<sub>3</sub> = 3 &Omega; in series with R<sub>4</sub> = 7 &Omega;) for t = 4 s. Calculate R<sub>T</sub>, all branch and component currents, all branch and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'E18', topo: 'two_par_ser', Vs: 32, R1: 2, R2: 6, R3: 5, R4: 11, t: 8,
    prompt: 'A 32 V DC rail feeds Branch A (R<sub>1</sub> = 2 &Omega; in series with R<sub>2</sub> = 6 &Omega;) in parallel with Branch B (R<sub>3</sub> = 5 &Omega; in series with R<sub>4</sub> = 11 &Omega;) over t = 8 s. Determine R<sub>T</sub>, all branch and component currents, all branch and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },

  // Group 6 (F1-F10): Five-Resistor Split-Branch Network R1 + [(R2 + R3) || (R4 + R5)]
  {
    id: 'F1', topo: 'five_res_split', Vs: 28, R1: 2, R2: 4, R3: 6, R4: 3, R5: 7, t: 5,
    prompt: 'A 28 V DC supply feeds a main resistor R<sub>1</sub> = 2 &Omega; into two parallel branches: Branch A connects R<sub>2</sub> = 4 &Omega; in series with R<sub>3</sub> = 6 &Omega;, and Branch B connects R<sub>4</sub> = 3 &Omega; in series with R<sub>5</sub> = 7 &Omega;, operating for t = 5 s. Calculate R<sub>T</sub>, all branch and component currents, all branch and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'F2', topo: 'five_res_split', Vs: 36, R1: 3, R2: 2, R3: 4, R4: 1, R5: 5, t: 4,
    prompt: 'A 36 V DC power unit wires R<sub>1</sub> = 3 &Omega; in series with Branch A (R<sub>2</sub> = 2 &Omega; in series with R<sub>3</sub> = 4 &Omega;) in parallel with Branch B (R<sub>4</sub> = 1 &Omega; in series with R<sub>5</sub> = 5 &Omega;) for t = 4 s. Determine R<sub>T</sub>, all branch and component currents, all branch and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'F3', topo: 'five_res_split', Vs: 30, R1: 2000, R2: 3000, R3: 5000, R4: 2000, R5: 6000, t: 100,
    prompt: 'A 30 V DC distribution board feeds R<sub>1</sub> = 2 k&Omega; into Branch A (R<sub>2</sub> = 3 k&Omega; in series with R<sub>3</sub> = 5 k&Omega;) in parallel with Branch B (R<sub>4</sub> = 2 k&Omega; in series with R<sub>5</sub> = 6 k&Omega;) for t = 100 s. Find R<sub>T</sub>, all branch and component currents, all branch and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'F4', topo: 'five_res_split', Vs: 42, R1: 3, R2: 3, R3: 3, R4: 4, R5: 8, t: 3,
    prompt: 'A 42 V DC test fixture places R<sub>1</sub> = 3 &Omega; ahead of Branch A (R<sub>2</sub> = 3 &Omega; in series with R<sub>3</sub> = 3 &Omega;) in parallel with Branch B (R<sub>4</sub> = 4 &Omega; in series with R<sub>5</sub> = 8 &Omega;) over t = 3 s. Compute R<sub>T</sub>, all branch and component currents, all branch and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'F5', topo: 'five_res_split', Vs: 24, R1: 1.5, R2: 2, R3: 3, R4: 1.5, R5: 3.5, t: 6,
    prompt: 'A 24 V DC prototype links R<sub>1</sub> = 1.5 &Omega; in series with Branch A (R<sub>2</sub> = 2 &Omega; in series with R<sub>3</sub> = 3 &Omega;) in parallel with Branch B (R<sub>4</sub> = 1.5 &Omega; in series with R<sub>5</sub> = 3.5 &Omega;) for t = 6 s. Calculate R<sub>T</sub>, all branch and component currents, all branch and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'F6', topo: 'five_res_split', Vs: 48, R1: 4, R2: 5, R3: 7, R4: 4, R5: 8, t: 5,
    prompt: 'A 48 V DC industrial module connects R<sub>1</sub> = 4 &Omega; in series with Branch A (R<sub>2</sub> = 5 &Omega; in series with R<sub>3</sub> = 7 &Omega;) in parallel with Branch B (R<sub>4</sub> = 4 &Omega; in series with R<sub>5</sub> = 8 &Omega;) for t = 5 s. Determine R<sub>T</sub>, all branch and component currents, all branch and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'F7', topo: 'five_res_split', Vs: 32, R1: 1000, R2: 2000, R3: 4000, R4: 1000, R5: 5000, t: 50,
    prompt: 'A 32 V DC instrumentation panel puts R<sub>1</sub> = 1 k&Omega; in series with Branch A (R<sub>2</sub> = 2 k&Omega; in series with R<sub>3</sub> = 4 k&Omega;) in parallel with Branch B (R<sub>4</sub> = 1 k&Omega; in series with R<sub>5</sub> = 5 k&Omega;) over t = 50 s. Find R<sub>T</sub>, all branch and component currents, all branch and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'F8', topo: 'five_res_split', Vs: 50, R1: 4, R2: 6, R3: 6, R4: 5, R5: 7, t: 2,
    prompt: 'A 50 V DC load frame feeds R<sub>1</sub> = 4 &Omega; into Branch A (R<sub>2</sub> = 6 &Omega; in series with R<sub>3</sub> = 6 &Omega;) in parallel with Branch B (R<sub>4</sub> = 5 &Omega; in series with R<sub>5</sub> = 7 &Omega;) for t = 2 s. Compute R<sub>T</sub>, all branch and component currents, all branch and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'F9', topo: 'five_res_split', Vs: 27, R1: 1, R2: 4, R3: 8, R4: 6, R5: 18, t: 4,
    prompt: 'A 27 V DC bench rig connects R<sub>1</sub> = 1 &Omega; in series with Branch A (R<sub>2</sub> = 4 &Omega; in series with R<sub>3</sub> = 8 &Omega;) in parallel with Branch B (R<sub>4</sub> = 6 &Omega; in series with R<sub>5</sub> = 18 &Omega;) for t = 4 s. Calculate R<sub>T</sub>, all branch and component currents, all branch and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  },
  {
    id: 'F10', topo: 'five_res_split', Vs: 40, R1: 2, R2: 7, R3: 9, R4: 6, R5: 10, t: 10,
    prompt: 'A 40 V DC dual-string module connects R<sub>1</sub> = 2 &Omega; in series with Branch A (R<sub>2</sub> = 7 &Omega; in series with R<sub>3</sub> = 9 &Omega;) in parallel with Branch B (R<sub>4</sub> = 6 &Omega; in series with R<sub>5</sub> = 10 &Omega;) for t = 10 s. Determine R<sub>T</sub>, all branch and component currents, all branch and component voltages, individual and total power (P<sub>T</sub>), and individual and total energy (E<sub>T</sub>).'
  }
];

function solveQuestion(q) {
  const { topo, Vs, R1, R2, R3, R4, R5, t } = q;
  let RT, IT, I1, I2, I3, I4, I5 = null, V1, V2, V3, V4, V5 = null;
  if (topo === 'series_3par') {
    const Rp = 1 / (1 / R2 + 1 / R3 + 1 / R4);
    RT = R1 + Rp;
    IT = Vs / RT;
    I1 = IT;
    V1 = I1 * R1;
    const Vp = IT * Rp;
    V2 = Vp; V3 = Vp; V4 = Vp;
    I2 = Vp / R2; I3 = Vp / R3; I4 = Vp / R4;
  } else if (topo === 'two_par_blocks') {
    const Rb1 = (R1 * R2) / (R1 + R2);
    const Rb2 = (R3 * R4) / (R3 + R4);
    RT = Rb1 + Rb2;
    IT = Vs / RT;
    const Vb1 = IT * Rb1;
    const Vb2 = IT * Rb2;
    V1 = Vb1; V2 = Vb1; V3 = Vb2; V4 = Vb2;
    I1 = Vb1 / R1; I2 = Vb1 / R2; I3 = Vb2 / R3; I4 = Vb2 / R4;
  } else if (topo === 'ser_par_ser') {
    const Rp = (R2 * R3) / (R2 + R3);
    RT = R1 + Rp + R4;
    IT = Vs / RT;
    I1 = IT; I4 = IT;
    V1 = I1 * R1; V4 = I4 * R4;
    const Vp = IT * Rp;
    V2 = Vp; V3 = Vp;
    I2 = Vp / R2; I3 = Vp / R3;
  } else if (topo === 'ladder_2sec') {
    const Rb = R3 + R4;
    const Rp = (R2 * Rb) / (R2 + Rb);
    RT = R1 + Rp;
    IT = Vs / RT;
    I1 = IT; V1 = I1 * R1;
    const Vp = IT * Rp;
    V2 = Vp; I2 = Vp / R2;
    const Ib = Vp / Rb;
    I3 = Ib; I4 = Ib;
    V3 = Ib * R3; V4 = Ib * R4;
  } else if (topo === 'five_res_split') {
    const Ra = R2 + R3;
    const Rb = R4 + R5;
    const Rp = (Ra * Rb) / (Ra + Rb);
    RT = R1 + Rp;
    IT = Vs / RT;
    I1 = IT; V1 = I1 * R1;
    const Vp = IT * Rp;
    const Ia = Vp / Ra;
    const Ib = Vp / Rb;
    I2 = Ia; I3 = Ia; I4 = Ib; I5 = Ib;
    V2 = Ia * R2; V3 = Ia * R3; V4 = Ib * R4; V5 = Ib * R5;
  } else {
    // two_par_ser
    const Ra = R1 + R2;
    const Rb = R3 + R4;
    RT = (Ra * Rb) / (Ra + Rb);
    IT = Vs / RT;
    const Ia = Vs / Ra;
    const Ib = Vs / Rb;
    I1 = Ia; I2 = Ia; I3 = Ib; I4 = Ib;
    V1 = Ia * R1; V2 = Ia * R2; V3 = Ib * R3; V4 = Ib * R4;
  }
  const PT = Vs * IT;
  const P1 = V1 * I1, P2 = V2 * I2, P3 = V3 * I3, P4 = V4 * I4;
  const P5 = (V5 !== null && I5 !== null) ? (V5 * I5) : null;
  const ET = PT * t;
  const E1 = P1 * t, E2 = P2 * t, E3 = P3 * t, E4 = P4 * t;
  const E5 = P5 !== null ? (P5 * t) : null;
  return {
    RT, IT, I1, I2, I3, I4, I5,
    V1, V2, V3, V4, V5,
    PT, P1, P2, P3, P4, P5,
    ET, E1, E2, E3, E4, E5
  };
}

module.exports = { QUESTION_BANK, solveQuestion };
