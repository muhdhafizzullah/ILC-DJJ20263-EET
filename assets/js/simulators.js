/**
 * Interactive Electrical & Electronic Calculators & Simulators
 * DJJ20263 – Electrical and Electronic Technology | Politeknik Merlimau Melaka
 */

document.addEventListener('DOMContentLoaded', () => {
  // === TOPIC 1: OHM'S LAW, POWER, ENERGY & RESISTOR COMBINATION ===
  const t1Btn = document.getElementById('sim-t1-calc');
  if (t1Btn) {
    const runT1 = () => {
      const V = parseFloat(document.getElementById('t1-v').value) || 0;
      const R1 = parseFloat(document.getElementById('t1-r1').value) || 0;
      const R2 = parseFloat(document.getElementById('t1-r2').value) || 0;
      const mode = document.getElementById('t1-mode').value;
      const hrs = parseFloat(document.getElementById('t1-hrs').value) || 1;
      const out = document.getElementById('sim-t1-out');

      let RT = 0;
      if (mode === 'series') {
        RT = R1 + R2;
      } else {
        RT = (R1 > 0 && R2 > 0) ? (R1 * R2) / (R1 + R2) : 0;
      }
      if (RT <= 0) {
        out.innerHTML = '<span style="color:#991B1B;">Please enter positive resistance values (&gt; 0 &Omega;).</span>';
        return;
      }
      const I = V / RT;
      const P = V * I;
      const E_kWh = (P * hrs) / 1000;
      const E_J = P * hrs * 3600;

      out.innerHTML = `
        <div class="sim-kpi-grid">
          <div class="sim-kpi"><div class="sim-kpi-val">${RT.toFixed(2)} &Omega;</div><div class="sim-kpi-lbl">Total Resistance (R<sub>T</sub>)</div></div>
          <div class="sim-kpi"><div class="sim-kpi-val">${I.toFixed(3)} A</div><div class="sim-kpi-lbl">Supply Current (I = V/R<sub>T</sub>)</div></div>
          <div class="sim-kpi"><div class="sim-kpi-val">${P.toFixed(2)} W</div><div class="sim-kpi-lbl">Electrical Power (P = VI)</div></div>
          <div class="sim-kpi"><div class="sim-kpi-val">${E_kWh.toFixed(4)} kWh</div><div class="sim-kpi-lbl">Energy (${E_J.toFixed(0)} J)</div></div>
        </div>
      `;
    };
    t1Btn.addEventListener('click', runT1);
    runT1();
  }

  // === TOPIC 2: TRANSFORMER & STORED ENERGY SIMULATOR (WITH LIVE INTERACTIVE VISUAL) ===
  const t2Btn = document.getElementById('sim-t2-calc');
  if (t2Btn) {
    const inpV1 = document.getElementById('t2-v1');
    const inpV2 = document.getElementById('t2-v2');
    const inpN1 = document.getElementById('t2-n1');
    const inpN2 = document.getElementById('t2-n2');
    const inpI2 = document.getElementById('t2-i2');
    const solveSel = document.getElementById('t2-solve-mode');
    const tfCvs = document.getElementById('t2-tf-visual');
    const tfCtx = tfCvs ? tfCvs.getContext('2d') : null;

    let tfState = { V1: 230, V2: 23, N1: 800, N2: 80, I1: 0.5, I2: 5, S_VA: 115, type: 'Step-Down Transformer' };
    let tfTick = 0;

    function syncSolveLocks() {
      if (!solveSel || !inpV2) return;
      const m = solveSel.value;
      const map = { v1: inpV1, v2: inpV2, n1: inpN1, n2: inpN2 };
      Object.entries(map).forEach(([k, el]) => {
        if (!el) return;
        const locked = k === m;
        el.readOnly = locked;
        el.style.background = locked ? '#EFF6FF' : '#FFFFFF';
        el.style.fontWeight = locked ? '700' : '400';
      });
    }

    const runT2 = () => {
      const mode = solveSel ? solveSel.value : 'v2';
      let V1 = parseFloat(inpV1.value) || 0;
      let V2 = inpV2 ? (parseFloat(inpV2.value) || 0) : 0;
      let N1 = parseFloat(inpN1.value) || 0;
      let N2 = parseFloat(inpN2.value) || 0;
      const I2 = parseFloat(inpI2.value) || 0;
      const out = document.getElementById('sim-t2-out');

      if (mode === 'v2') {
        if (N1 <= 0 || N2 <= 0) {
          out.innerHTML = '<span style="color:#991B1B;">Turns N<sub>1</sub> and N<sub>2</sub> must be greater than 0.</span>';
          return;
        }
        V2 = V1 * (N2 / N1);
        if (inpV2) inpV2.value = V2.toFixed(2);
      } else if (mode === 'v1') {
        if (N1 <= 0 || N2 <= 0) {
          out.innerHTML = '<span style="color:#991B1B;">Turns N<sub>1</sub> and N<sub>2</sub> must be greater than 0.</span>';
          return;
        }
        V1 = V2 * (N1 / N2);
        inpV1.value = V1.toFixed(2);
      } else if (mode === 'n2') {
        if (V1 <= 0 || V2 <= 0 || N1 <= 0) {
          out.innerHTML = '<span style="color:#991B1B;">V<sub>1</sub>, V<sub>2</sub>, and N<sub>1</sub> must be greater than 0.</span>';
          return;
        }
        N2 = N1 * (V2 / V1);
        inpN2.value = Math.round(N2);
      } else if (mode === 'n1') {
        if (V1 <= 0 || V2 <= 0 || N2 <= 0) {
          out.innerHTML = '<span style="color:#991B1B;">V<sub>1</sub>, V<sub>2</sub>, and N<sub>2</sub> must be greater than 0.</span>';
          return;
        }
        N1 = N2 * (V1 / V2);
        inpN1.value = Math.round(N1);
      }

      if (N1 <= 0 || N2 <= 0) return;
      const ratio = N1 / N2;
      const I1 = I2 * (N2 / N1);
      const type = N2 > N1 ? 'Step-Up Transformer' : (N2 < N1 ? 'Step-Down Transformer' : 'Isolation (1:1) Transformer');
      const S_VA = V1 * I1;

      tfState = { V1, V2, N1, N2, I1, I2, S_VA, type };

      out.innerHTML = `
        <div style="margin-bottom:0.5rem; font-weight:700; color:#0B2A4A;">Classification: ${type} (Turns ratio N<sub>1</sub>:N<sub>2</sub> = ${ratio.toFixed(2)}:1 &nbsp;|&nbsp; V<sub>1</sub>/V<sub>2</sub> = N<sub>1</sub>/N<sub>2</sub> = ${ratio.toFixed(2)})</div>
        <div class="sim-kpi-grid">
          <div class="sim-kpi"><div class="sim-kpi-val">${V1.toFixed(2)} V</div><div class="sim-kpi-lbl">Primary Voltage (V<sub>1</sub>)</div></div>
          <div class="sim-kpi"><div class="sim-kpi-val">${V2.toFixed(2)} V</div><div class="sim-kpi-lbl">Secondary Voltage (V<sub>2</sub>)</div></div>
          <div class="sim-kpi"><div class="sim-kpi-val">${Math.round(N1)} : ${Math.round(N2)}</div><div class="sim-kpi-lbl">Turns (N<sub>1</sub> : N<sub>2</sub>)</div></div>
          <div class="sim-kpi"><div class="sim-kpi-val">${I1.toFixed(3)} A</div><div class="sim-kpi-lbl">Primary Current (I<sub>1</sub>)</div></div>
          <div class="sim-kpi"><div class="sim-kpi-val">${S_VA.toFixed(1)} VA</div><div class="sim-kpi-lbl">Apparent Power (Ideal)</div></div>
        </div>
      `;
    };

    function drawCoilTurns(x, yTop, yBot, count, side, color) {
      const n = Math.max(3, Math.min(18, count));
      const step = (yBot - yTop) / n;
      tfCtx.strokeStyle = color;
      tfCtx.lineWidth = 3;
      for (let i = 0; i < n; i++) {
        const y0 = yTop + i * step;
        const y1 = y0 + step * 0.85;
        tfCtx.beginPath();
        if (side === 'left') {
          tfCtx.moveTo(x - 16, y0);
          tfCtx.bezierCurveTo(x + 28, y0 - 2, x + 28, y1 + 2, x - 16, y1);
        } else {
          tfCtx.moveTo(x + 16, y0);
          tfCtx.bezierCurveTo(x - 28, y0 - 2, x - 28, y1 + 2, x + 16, y1);
        }
        tfCtx.stroke();
      }
    }

    function renderTfVisual() {
      if (!tfCtx) return;
      tfTick += 0.05;
      tfCtx.clearRect(0, 0, tfCvs.width, tfCvs.height);

      const { V1, V2, N1, N2, I1, I2, type } = tfState;
      const isUp = N2 > N1;
      const isIso = Math.abs(N2 - N1) < 0.5;

      // Top classification badge
      tfCtx.fillStyle = isUp ? '#DBEAFE' : (isIso ? '#F1F5F9' : '#FEF3C7');
      tfCtx.strokeStyle = isUp ? '#1F5FA8' : (isIso ? '#64748B' : '#D97706');
      tfCtx.lineWidth = 1.6;
      tfCtx.fillRect(195, 8, 290, 26);
      tfCtx.strokeRect(195, 8, 290, 26);
      tfCtx.fillStyle = '#0B2A4A';
      tfCtx.font = 'bold 12px sans-serif';
      tfCtx.textAlign = 'center';
      tfCtx.fillText(type + '  (N1/N2 = ' + (N1 / (N2 || 1)).toFixed(2) + ')', 340, 25);

      // Laminated Silicon-Steel Core (outer rect + inner hollow window)
      tfCtx.fillStyle = '#CBD5E1';
      tfCtx.strokeStyle = '#334155';
      tfCtx.lineWidth = 2.4;
      tfCtx.fillRect(210, 52, 260, 174);
      tfCtx.strokeRect(210, 52, 260, 174);
      // Lamination accent lines
      tfCtx.strokeStyle = '#94A3B8';
      tfCtx.lineWidth = 1;
      tfCtx.strokeRect(216, 58, 248, 162);
      tfCtx.strokeRect(222, 64, 236, 150);
      // Inner core window
      tfCtx.fillStyle = '#F8FAFC';
      tfCtx.strokeStyle = '#334155';
      tfCtx.lineWidth = 2;
      tfCtx.fillRect(256, 92, 168, 94);
      tfCtx.strokeRect(256, 92, 168, 94);

      // Animated AC Magnetic Flux Path (oscillating clockwise <-> counter-clockwise)
      const fluxPhase = Math.sin(tfTick);
      const fluxAlpha = 0.25 + Math.abs(fluxPhase) * 0.75;
      tfCtx.save();
      tfCtx.strokeStyle = 'rgba(22, 163, 74, ' + fluxAlpha.toFixed(2) + ')';
      tfCtx.lineWidth = 2.5;
      tfCtx.setLineDash([8, 6]);
      tfCtx.lineDashOffset = -fluxPhase * 28;
      tfCtx.strokeRect(233, 72, 214, 134);
      tfCtx.restore();

      tfCtx.fillStyle = '#15803D';
      tfCtx.font = 'bold 10.5px sans-serif';
      tfCtx.fillText('AC Magnetic Flux Φ(t)', 340, 136);
      tfCtx.font = 'bold 10px sans-serif';
      tfCtx.fillStyle = '#475569';
      tfCtx.fillText('Laminated Silicon-Steel Core', 340, 153);

      // Scale visual turns proportionally between 4 and 16 coils
      const maxN = Math.max(N1, N2, 1);
      const visN1 = Math.max(4, Math.round((N1 / maxN) * 14));
      const visN2 = Math.max(4, Math.round((N2 / maxN) * 14));

      // Draw Primary Winding (Left Limb) & Secondary Winding (Right Limb)
      drawCoilTurns(230, 74, 204, visN1, 'left', '#DC2626');
      drawCoilTurns(450, 74, 204, visN2, 'right', '#2563EB');

      // Primary AC Source (Left)
      tfCtx.strokeStyle = '#DC2626'; tfCtx.lineWidth = 2.4;
      tfCtx.beginPath();
      tfCtx.moveTo(214, 74); tfCtx.lineTo(100, 74); tfCtx.lineTo(100, 114);
      tfCtx.moveTo(214, 204); tfCtx.lineTo(100, 204); tfCtx.lineTo(100, 164);
      tfCtx.stroke();

      tfCtx.beginPath(); tfCtx.arc(100, 139, 25, 0, Math.PI * 2);
      tfCtx.fillStyle = '#FEF2F2'; tfCtx.fill();
      tfCtx.strokeStyle = '#DC2626'; tfCtx.lineWidth = 2.4; tfCtx.stroke();
      // Sine symbol inside AC source
      tfCtx.beginPath();
      tfCtx.moveTo(86, 139);
      tfCtx.bezierCurveTo(93, 124, 100, 154, 114, 139);
      tfCtx.stroke();

      tfCtx.fillStyle = '#991B1B'; tfCtx.font = 'bold 11.5px sans-serif';
      tfCtx.fillText('V1 = ' + V1.toFixed(1) + ' V', 100, 62);
      tfCtx.font = 'bold 10.5px sans-serif';
      tfCtx.fillText('I1 = ' + I1.toFixed(2) + ' A →', 155, 92);
      tfCtx.fillStyle = '#DC2626';
      tfCtx.fillText('N1 = ' + Math.round(N1) + ' turns', 148, 224);

      // Secondary Load (Right)
      tfCtx.strokeStyle = '#2563EB'; tfCtx.lineWidth = 2.4;
      tfCtx.beginPath();
      tfCtx.moveTo(466, 74); tfCtx.lineTo(580, 74); tfCtx.lineTo(580, 112);
      tfCtx.moveTo(466, 204); tfCtx.lineTo(580, 204); tfCtx.lineTo(580, 166);
      tfCtx.stroke();

      // Load Resistor / Bulb box
      tfCtx.fillStyle = '#EFF6FF';
      tfCtx.strokeStyle = '#2563EB'; tfCtx.lineWidth = 2.4;
      tfCtx.fillRect(558, 112, 44, 54);
      tfCtx.strokeRect(558, 112, 44, 54);
      tfCtx.fillStyle = '#1E3A8A'; tfCtx.font = 'bold 10.5px sans-serif';
      tfCtx.fillText('LOAD', 580, 143);

      tfCtx.fillStyle = '#1E3A8A'; tfCtx.font = 'bold 11.5px sans-serif';
      tfCtx.fillText('V2 = ' + V2.toFixed(1) + ' V', 580, 62);
      tfCtx.font = 'bold 10.5px sans-serif';
      tfCtx.fillText('→ I2 = ' + I2.toFixed(2) + ' A', 525, 92);
      tfCtx.fillStyle = '#2563EB';
      tfCtx.fillText('N2 = ' + Math.round(N2) + ' turns', 532, 224);

      // Bottom ideal transformer equation banner
      tfCtx.fillStyle = '#0B2A4A';
      tfCtx.font = 'bold 11px sans-serif';
      tfCtx.fillText('Ideal Equation:  V1 / V2  =  N1 / N2  =  I2 / I1  =  ' + (N1 / (N2 || 1)).toFixed(2), 340, 258);

      requestAnimationFrame(renderTfVisual);
    }

    if (solveSel) solveSel.addEventListener('change', () => { syncSolveLocks(); runT2(); });
    [inpV1, inpV2, inpN1, inpN2, inpI2].forEach(el => {
      if (el) el.addEventListener('input', runT2);
    });
    t2Btn.addEventListener('click', runT2);
    syncSolveLocks();
    runT2();
    renderTfVisual();
  }

  // === TOPIC 3: INDUCTION MOTOR SPEED, SLIP & ROTOR FREQUENCY ===
  const t3Btn = document.getElementById('sim-t3-calc');
  if (t3Btn) {
    const runT3 = () => {
      const f = parseFloat(document.getElementById('t3-f').value) || 50;
      const P = parseFloat(document.getElementById('t3-p').value) || 4;
      const Nr = parseFloat(document.getElementById('t3-nr').value) || 1440;
      const out = document.getElementById('sim-t3-out');

      if (P <= 0 || P % 2 !== 0) {
        out.innerHTML = '<span style="color:#991B1B;">Number of poles (P) must be a positive even integer (2, 4, 6, 8...).</span>';
        return;
      }
      const Ns = (120 * f) / P;
      if (Nr > Ns) {
        out.innerHTML = `<span style="color:#991B1B;">Rotor speed (${Nr} rpm) cannot exceed synchronous speed (${Ns.toFixed(0)} rpm) in motoring mode.</span>`;
        return;
      }
      const s = (Ns - Nr) / Ns;
      const sPct = s * 100;
      const fr = s * f;

      out.innerHTML = `
        <div class="sim-kpi-grid">
          <div class="sim-kpi"><div class="sim-kpi-val">${Ns.toFixed(1)} rpm</div><div class="sim-kpi-lbl">Synchronous Speed (N<sub>s</sub> = 120f/P)</div></div>
          <div class="sim-kpi"><div class="sim-kpi-val">${sPct.toFixed(2)} %</div><div class="sim-kpi-lbl">Slip (s = ${s.toFixed(4)})</div></div>
          <div class="sim-kpi"><div class="sim-kpi-val">${Nr.toFixed(1)} rpm</div><div class="sim-kpi-lbl">Rotor Speed (N<sub>r</sub>)</div></div>
          <div class="sim-kpi"><div class="sim-kpi-val">${fr.toFixed(2)} Hz</div><div class="sim-kpi-lbl">Rotor Frequency (f<sub>r</sub> = s &times; f)</div></div>
        </div>
      `;
    };
    t3Btn.addEventListener('click', runT3);
    runT3();
  }

  // === TOPIC 4: INTERACTIVE LOGIC GATE SIMULATOR (WITH LIVE CIRCUIT CANVAS) ===
  const gateSelect = document.getElementById('t4-gate-select');
  const btnA = document.getElementById('t4-in-a');
  const btnB = document.getElementById('t4-in-b');
  if (gateSelect && btnA && btnB) {
    let valA = 0, valB = 0;
    let viewMode = 'ic'; // 'ic' or 'sw'
    let tick = 0;

    const cvs = document.getElementById('t4-gate-canvas');
    const ctx = cvs ? cvs.getContext('2d') : null;
    const btnViewIc = document.getElementById('t4-view-ic');
    const btnViewSw = document.getElementById('t4-view-sw');
    const circuitNote = document.getElementById('t4-circuit-note');

    const gateMeta = {
      AND: {
        expr: 'Y = A &middot; B',
        ic: '7408 (Quad 2-Input AND)',
        icNote: '<strong>AND Gate Circuit (7408):</strong> Both Input A AND Input B must be HIGH (+5 V) to drive Output Y HIGH and light the LED.',
        swNote: '<strong>Series Switch Equivalent:</strong> Switches A and B are wired in <em>series</em>. Current reaches the lamp ONLY when both A and B are closed.'
      },
      OR: {
        expr: 'Y = A + B',
        ic: '7432 (Quad 2-Input OR)',
        icNote: '<strong>OR Gate Circuit (7432):</strong> Either Input A OR Input B (or both) at HIGH (+5 V) drives Output Y HIGH to light the LED.',
        swNote: '<strong>Parallel Switch Equivalent:</strong> Switches A and B are wired in <em>parallel</em>. Closing either switch provides a path to light the lamp.'
      },
      NOT: {
        expr: 'Y = A&#773; (Inverter)',
        ic: '7404 (Hex Inverter)',
        icNote: '<strong>NOT Gate Circuit (7404):</strong> Single-input inverter. When Input A = 0 (LOW), Output Y = 1 (+5 V) lights the LED; when A = 1, Output Y = 0.',
        swNote: '<strong>Normally-Closed (NC) Switch Equivalent:</strong> When A = 0 (unpressed), the NC contact stays closed so the lamp is ON; pressing A = 1 opens the circuit.'
      },
      NAND: {
        expr: 'Y = (A &middot; B)&#773;',
        ic: '7400 (Quad 2-Input NAND)',
        icNote: '<strong>NAND Gate Circuit (7400):</strong> Inverted AND. Output Y stays HIGH (+5 V) for every state EXCEPT when both A = 1 and B = 1.',
        swNote: '<strong>De Morgan Equivalent (A&#773; + B&#773;):</strong> Two Normally-Closed (NC) switches in <em>parallel</em>. Lamp turns OFF only when BOTH switches are opened (A=1, B=1).'
      },
      NOR: {
        expr: 'Y = (A + B)&#773;',
        ic: '7402 (Quad 2-Input NOR)',
        icNote: '<strong>NOR Gate Circuit (7402):</strong> Inverted OR. Output Y is HIGH (+5 V) ONLY when both Input A = 0 and Input B = 0.',
        swNote: '<strong>De Morgan Equivalent (A&#773; &middot; B&#773;):</strong> Two Normally-Closed (NC) switches in <em>series</em>. Opening either switch (A=1 or B=1) cuts power to the lamp.'
      },
      XOR: {
        expr: 'Y = A &oplus; B',
        ic: '7486 (Quad 2-Input XOR)',
        icNote: '<strong>XOR Gate Circuit (7486):</strong> Exclusive-OR. Output Y is HIGH (+5 V) ONLY when inputs A and B are <em>different</em> (0,1 or 1,0).',
        swNote: '<strong>2-Way Staircase (SPDT) Switch Equivalent:</strong> Two SPDT switches wired like hallway lighting; toggling either switch flips the lamp state (ON when A &ne; B).'
      },
      XNOR: {
        expr: 'Y = (A &oplus; B)&#773;',
        ic: '74266 (Quad 2-Input XNOR)',
        icNote: '<strong>XNOR Gate Circuit (74266):</strong> Equivalence gate. Output Y is HIGH (+5 V) ONLY when inputs A and B are <em>equal</em> (0,0 or 1,1).',
        swNote: '<strong>Crossed 2-Way (SPDT) Switch Equivalent:</strong> Lamp lights whenever both SPDT switches match positions (both UP for 0,0 or both DOWN for 1,1).'
      }
    };

    function evalGate(gate, a, b) {
      switch (gate) {
        case 'AND': return a & b;
        case 'OR': return a | b;
        case 'NOT': return a ? 0 : 1;
        case 'NAND': return (a & b) ? 0 : 1;
        case 'NOR': return (a | b) ? 0 : 1;
        case 'XOR': return a ^ b;
        case 'XNOR': return (a ^ b) ? 0 : 1;
        default: return 0;
      }
    }

    function updateGateUI() {
      const gate = gateSelect.value;
      btnA.textContent = `Input A = ${valA}`;
      btnA.classList.toggle('high', valA === 1);
      btnB.textContent = `Input B = ${valB}`;
      btnB.classList.toggle('high', valB === 1);
      btnB.style.display = gate === 'NOT' ? 'none' : 'inline-block';

      const y = evalGate(gate, valA, valB);
      const led = document.getElementById('t4-led-out');
      const meta = gateMeta[gate] || gateMeta.AND;
      led.classList.toggle('on', y === 1);
      led.innerHTML = `${y === 1 ? '🟢' : '⚪'} Output Y = ${y} (${y === 1 ? 'HIGH / ON' : 'LOW / OFF'})`;
      document.getElementById('t4-gate-expr').innerHTML = `<strong>Boolean Expression:</strong> ${meta.expr} &nbsp;|&nbsp; <strong>TTL IC:</strong> ${meta.ic}`;
      if (circuitNote) {
        circuitNote.innerHTML = viewMode === 'ic' ? meta.icNote : meta.swNote;
      }

      if (btnViewIc && btnViewSw) {
        btnViewIc.style.background = viewMode === 'ic' ? '#0B2A4A' : '#E2E8F0';
        btnViewIc.style.color = viewMode === 'ic' ? '#FFE6A8' : '#334155';
        btnViewSw.style.background = viewMode === 'sw' ? '#0B2A4A' : '#E2E8F0';
        btnViewSw.style.color = viewMode === 'sw' ? '#FFE6A8' : '#334155';
      }

      // Render Truth Table (clickable rows!)
      const tb = document.getElementById('t4-tt-body');
      let rows = '';
      if (gate === 'NOT') {
        [0, 1].forEach(a => {
          const out = evalGate(gate, a, 0);
          const active = (a === valA) ? 'style="background:#FFF4D6; font-weight:700; cursor:pointer;"' : 'style="cursor:pointer;"';
          rows += `<tr data-a="${a}" data-b="0" ${active}><td>${a}</td><td>&ndash;</td><td>${out}</td></tr>`;
        });
      } else {
        [[0,0],[0,1],[1,0],[1,1]].forEach(([a,b]) => {
          const out = evalGate(gate, a, b);
          const active = (a === valA && b === valB) ? 'style="background:#FFF4D6; font-weight:700; cursor:pointer;"' : 'style="cursor:pointer;"';
          rows += `<tr data-a="${a}" data-b="${b}" ${active}><td>${a}</td><td>${b}</td><td>${out}</td></tr>`;
        });
      }
      tb.innerHTML = rows;
      tb.querySelectorAll('tr').forEach(tr => {
        tr.addEventListener('click', () => {
          valA = parseInt(tr.dataset.a, 10) || 0;
          valB = parseInt(tr.dataset.b, 10) || 0;
          updateGateUI();
        });
      });
    }

    function drawPulse(pts, progress, color, r) {
      if (!ctx) return;
      let total = 0;
      const segs = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const len = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
        segs.push({ x1: pts[i][0], y1: pts[i][1], x2: pts[i + 1][0], y2: pts[i + 1][1], len });
        total += len;
      }
      let d = (((progress % 1) + 1) % 1) * total;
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

    function drawGateSymbol(gate, cx, cy, yHigh) {
      ctx.save();
      ctx.fillStyle = yHigh ? '#EFF6FF' : '#FFFFFF';
      ctx.strokeStyle = '#0B2A4A';
      ctx.lineWidth = 2.6;

      if (gate === 'NOT') {
        ctx.beginPath();
        ctx.moveTo(cx - 38, cy - 34);
        ctx.lineTo(cx - 38, cy + 34);
        ctx.lineTo(cx + 24, cy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Inversion bubble
        ctx.beginPath();
        ctx.arc(cx + 31, cy, 7, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.stroke();
      } else if (gate === 'AND' || gate === 'NAND') {
        ctx.beginPath();
        ctx.moveTo(cx - 42, cy - 36);
        ctx.lineTo(cx - 2, cy - 36);
        ctx.arc(cx - 2, cy, 36, -Math.PI / 2, Math.PI / 2, false);
        ctx.lineTo(cx - 42, cy + 36);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        if (gate === 'NAND') {
          ctx.beginPath();
          ctx.arc(cx + 41, cy, 7, 0, Math.PI * 2);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
          ctx.stroke();
        }
      } else {
        // OR, NOR, XOR, XNOR
        if (gate === 'XOR' || gate === 'XNOR') {
          ctx.beginPath();
          ctx.moveTo(cx - 50, cy - 36);
          ctx.quadraticCurveTo(cx - 32, cy, cx - 50, cy + 36);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(cx - 40, cy - 36);
        ctx.quadraticCurveTo(cx - 22, cy, cx - 40, cy + 36);
        ctx.quadraticCurveTo(cx + 12, cy + 36, cx + 38, cy);
        ctx.quadraticCurveTo(cx + 12, cy - 36, cx - 40, cy - 36);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        if (gate === 'NOR' || gate === 'XNOR') {
          ctx.beginPath();
          ctx.arc(cx + 45, cy, 7, 0, Math.PI * 2);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
          ctx.stroke();
        }
      }

      ctx.fillStyle = '#0B2A4A';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(gate, cx - (gate === 'NOT' ? 14 : 4), cy + 4);
      ctx.restore();
    }

    function drawIcCircuit(gate, y) {
      const isNot = gate === 'NOT';
      const gateX = 305;
      const gateY = 122;
      const swYA = isNot ? 122 : 78;
      const swYB = 166;
      const pinYA = isNot ? gateY : (gateY - 18); // 104: neatly inside gate body (86..158)
      const pinYB = gateY + 18;                   // 140: neatly inside gate body (86..158)

      // Top +5V & Bottom GND rails
      ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(28, 22); ctx.lineTo(175, 22); ctx.stroke();
      ctx.fillStyle = '#DC2626'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'left';
      ctx.fillText('+5 V Logic Supply', 30, 16);

      ctx.strokeStyle = '#0B2A4A'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(28, 222); ctx.lineTo(612, 222); ctx.stroke();
      ctx.fillStyle = '#0B2A4A'; ctx.font = 'bold 10.5px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('GND (0 V Reference Rail)', 320, 237);

      // Exact flush left-edge X coordinate for each gate symbol at y = gateY +/- 18
      let inX = gateX - 42;
      if (gate === 'NOT') inX = gateX - 38;
      else if (gate === 'OR' || gate === 'NOR') inX = gateX - 33;
      else if (gate === 'XOR' || gate === 'XNOR') inX = gateX - 43;

      // Draw Input Switch Box + Orthogonal 90-degree Wire to Centered Gate Pin
      function drawInputBlock(label, val, swY, pinY) {
        const high = val === 1;
        // Clickable switch card
        ctx.fillStyle = high ? '#DCFCE7' : '#F1F5F9';
        ctx.strokeStyle = high ? '#16A34A' : '#64748B';
        ctx.lineWidth = 2.2;
        ctx.fillRect(34, swY - 22, 118, 44);
        ctx.strokeRect(34, swY - 22, 118, 44);
        ctx.fillStyle = high ? '#166534' : '#334155';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`SW ${label} = ${val}`, 93, swY - 3);
        ctx.font = 'bold 10px sans-serif';
        ctx.fillText(high ? '+5 V (HIGH) • Click' : '0 V (LOW) • Click', 93, swY + 13);

        // Orthogonal stepped wire from switch card -> centered gate pin
        const bendX = 204;
        const pts = (swY === pinY)
          ? [[152, swY], [inX, pinY]]
          : [[152, swY], [bendX, swY], [bendX, pinY], [inX, pinY]];

        ctx.strokeStyle = high ? '#16A34A' : '#94A3B8';
        ctx.lineWidth = high ? 3.2 : 2.2;
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.stroke();

        // Clean pin label beside the horizontal input lead
        ctx.fillStyle = high ? '#16A34A' : '#475569';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(label, Math.round((bendX + inX) / 2), pinY - 7);

        if (high) {
          for (let k = 0; k < 2; k++) {
            drawPulse(pts, tick + k * 0.5, '#16A34A', 4.2);
          }
        }
      }

      drawInputBlock('A', valA, swYA, pinYA);
      if (!isNot) drawInputBlock('B', valB, swYB, pinYB);

      // Gate Symbol
      drawGateSymbol(gate, gateX, gateY, y === 1);
      ctx.fillStyle = '#475569';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(gateMeta[gate].ic.split(' ')[0] + ' IC', gateX, gateY + 52);

      // Exact flush output X coordinate for each gate tip / inversion bubble
      let outStartX = gateX + 38;
      if (gate === 'AND') outStartX = gateX + 34;
      else if (gate === 'NAND') outStartX = gateX + 48;
      else if (gate === 'NOR' || gate === 'XNOR') outStartX = gateX + 52;

      // Output Wire -> 330 Ohm Resistor -> LED -> GND
      ctx.strokeStyle = y ? '#16A34A' : '#94A3B8';
      ctx.lineWidth = y ? 3.5 : 2.2;
      ctx.beginPath();
      ctx.moveTo(outStartX, gateY);
      ctx.lineTo(418, gateY);
      ctx.moveTo(476, gateY);
      ctx.lineTo(548, gateY);
      ctx.lineTo(548, 146);
      ctx.moveTo(548, 194);
      ctx.lineTo(548, 222);
      ctx.stroke();

      // Output Y label centered cleanly between gate output and 330 Ohm resistor
      ctx.fillStyle = y ? '#166534' : '#64748B';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`Y = ${y}`, Math.round((outStartX + 418) / 2), gateY - 10);

      // 330 Ohm Current Limiting Resistor
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#0B2A4A';
      ctx.lineWidth = 2;
      ctx.fillRect(418, gateY - 10, 58, 20);
      ctx.strokeRect(418, gateY - 10, 58, 20);
      ctx.fillStyle = '#0B2A4A';
      ctx.font = 'bold 10px sans-serif';
      ctx.fillText('330 Ω', 447, gateY + 4);

      // Output LED
      ctx.beginPath();
      ctx.arc(548, 170, 24, 0, Math.PI * 2);
      ctx.fillStyle = y ? '#22C55E' : '#E2E8F0';
      ctx.fill();
      ctx.strokeStyle = y ? '#15803D' : '#64748B';
      ctx.lineWidth = 2.8;
      ctx.stroke();
      if (y) {
        ctx.beginPath();
        ctx.arc(548, 170, 32, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(34, 197, 94, 0.35)';
        ctx.lineWidth = 5;
        ctx.stroke();
      }
      ctx.fillStyle = y ? '#FFFFFF' : '#475569';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText(y ? 'LED ON' : 'LED OFF', 548, 174);

      if (y) {
        const outPath = [[outStartX, gateY], [548, gateY], [548, 222]];
        for (let k = 0; k < 3; k++) {
          drawPulse(outPath, tick + k / 3, '#16A34A', 4.5);
        }
      }
    }

    function drawSwitchEquivalent(gate, y) {
      // Draw Battery (left) + Lamp (right) + Gate-specific Switch Network in center!
      const lit = y === 1;

      // Battery at x=64, y=122
      ctx.strokeStyle = '#0B2A4A'; ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(64, 56); ctx.lineTo(64, 108);
      ctx.moveTo(64, 136); ctx.lineTo(64, 196);
      ctx.stroke();
      // Long (+) plate & short (-) plate (zero wire crossing plates!)
      ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(46, 108); ctx.lineTo(82, 108); ctx.stroke();
      ctx.strokeStyle = '#0B2A4A'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(54, 136); ctx.lineTo(74, 136); ctx.stroke();
      ctx.fillStyle = '#DC2626'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('+5 V', 34, 104);
      ctx.fillStyle = '#0B2A4A';
      ctx.fillText('DC', 34, 126);

      // Bottom return wire
      ctx.strokeStyle = lit ? '#16A34A' : '#475569'; ctx.lineWidth = lit ? 3 : 2.2;
      ctx.beginPath();
      ctx.moveTo(64, 196); ctx.lineTo(548, 196); ctx.lineTo(548, 146);
      ctx.moveTo(548, 98); ctx.lineTo(548, 56);
      ctx.stroke();

      // Lamp at x=548, y=122
      ctx.beginPath();
      ctx.arc(548, 122, 24, 0, Math.PI * 2);
      ctx.fillStyle = lit ? '#FACC15' : '#E2E8F0';
      ctx.fill();
      ctx.strokeStyle = lit ? '#CA8A04' : '#64748B';
      ctx.lineWidth = 2.8;
      ctx.stroke();
      ctx.fillStyle = '#0B2A4A'; ctx.font = 'bold 11px sans-serif';
      ctx.fillText(lit ? 'ON (1)' : 'OFF (0)', 548, 126);
      ctx.font = 'bold 10px sans-serif';
      ctx.fillText('Output Lamp Y', 548, 162);

      // Helper for simple SPST switch (NO or NC)
      function drawSpst(x1, x2, sy, closed, lbl, isNc) {
        ctx.fillStyle = '#0B2A4A';
        ctx.beginPath(); ctx.arc(x1, sy, 4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x2, sy, 4, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = closed ? '#16A34A' : '#D97706';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(x1, sy);
        ctx.lineTo(x2, closed ? sy : sy - 22);
        ctx.stroke();
        ctx.fillStyle = '#0B2A4A';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${lbl} (${isNc ? 'NC' : 'NO'})`, (x1 + x2) / 2, sy + 20);
      }

      if (gate === 'AND' || gate === 'NOR') {
        const isNc = gate === 'NOR';
        const cA = isNc ? !valA : !!valA;
        const cB = isNc ? !valB : !!valB;
        ctx.strokeStyle = lit ? '#16A34A' : '#475569'; ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(64, 56); ctx.lineTo(170, 56);
        ctx.moveTo(250, 56); ctx.lineTo(350, 56);
        ctx.moveTo(430, 56); ctx.lineTo(548, 56);
        ctx.stroke();
        drawSpst(170, 250, 56, cA, `A=${valA}`, isNc);
        drawSpst(350, 430, 56, cB, `B=${valB}`, isNc);
        ctx.fillStyle = '#1F5FA8'; ctx.font = 'bold 11px sans-serif';
        ctx.fillText(isNc ? 'Series NC Switches (Ā · B̄ = NOR)' : 'Series NO Switches (A · B = AND)', 305, 130);
      } else if (gate === 'OR' || gate === 'NAND') {
        const isNc = gate === 'NAND';
        const cA = isNc ? !valA : !!valA;
        const cB = isNc ? !valB : !!valB;
        ctx.strokeStyle = lit ? '#16A34A' : '#475569'; ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(64, 56); ctx.lineTo(185, 56);
        ctx.moveTo(185, 56); ctx.lineTo(185, 128);
        ctx.moveTo(185, 56); ctx.lineTo(255, 56);
        ctx.moveTo(185, 128); ctx.lineTo(255, 128);
        ctx.moveTo(345, 56); ctx.lineTo(415, 56);
        ctx.moveTo(345, 128); ctx.lineTo(415, 128);
        ctx.moveTo(415, 56); ctx.lineTo(415, 128);
        ctx.moveTo(415, 56); ctx.lineTo(548, 56);
        ctx.stroke();
        drawSpst(255, 345, 56, cA, `A=${valA}`, isNc);
        drawSpst(255, 345, 128, cB, `B=${valB}`, isNc);
        ctx.fillStyle = '#1F5FA8'; ctx.font = 'bold 11px sans-serif';
        ctx.fillText(isNc ? 'Parallel NC Switches (Ā + B̄ = NAND)' : 'Parallel NO Switches (A + B = OR)', 305, 178);
      } else if (gate === 'NOT') {
        const cA = !valA;
        ctx.strokeStyle = lit ? '#16A34A' : '#475569'; ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(64, 56); ctx.lineTo(255, 56);
        ctx.moveTo(345, 56); ctx.lineTo(548, 56);
        ctx.stroke();
        drawSpst(255, 345, 56, cA, `A=${valA}`, true);
        ctx.fillStyle = '#1F5FA8'; ctx.font = 'bold 11px sans-serif';
        ctx.fillText('Single Normally-Closed Switch (Ā = NOT)', 305, 130);
      } else {
        // XOR & XNOR: 2-Way SPDT Staircase Switch Circuit
        const isXnor = gate === 'XNOR';
        // Common poles at (175, 92) and (435, 92)
        ctx.strokeStyle = lit ? '#16A34A' : '#475569'; ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(64, 56); ctx.lineTo(130, 56); ctx.lineTo(130, 92); ctx.lineTo(175, 92);
        ctx.moveTo(435, 92); ctx.lineTo(485, 92); ctx.lineTo(485, 56); ctx.lineTo(548, 56);
        ctx.stroke();

        // Traveler wires between SW A throws (240, 62 / 122) and SW B throws (370, 62 / 122)
        ctx.strokeStyle = '#64748B'; ctx.lineWidth = 2.2;
        ctx.beginPath();
        if (isXnor) {
          // Straight travelers: top-top, bottom-bottom -> ON when A == B
          ctx.moveTo(240, 62); ctx.lineTo(370, 62);
          ctx.moveTo(240, 122); ctx.lineTo(370, 122);
        } else {
          // Crossed travelers: top-bottom, bottom-top -> ON when A != B
          ctx.moveTo(240, 62); ctx.lineTo(370, 122);
          ctx.moveTo(240, 122); ctx.lineTo(370, 62);
        }
        ctx.stroke();

        // Draw SPDT blades
        const yThrowA = valA ? 122 : 62;
        const yThrowB = valB ? 122 : 62;
        ctx.strokeStyle = '#D97706'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(175, 92); ctx.lineTo(240, yThrowA); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(435, 92); ctx.lineTo(370, yThrowB); ctx.stroke();

        [[175,92],[240,62],[240,122],[370,62],[370,122],[435,92]].forEach(([px,py]) => {
          ctx.fillStyle = '#0B2A4A';
          ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI * 2); ctx.fill();
        });

        ctx.fillStyle = '#0B2A4A'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(`SPDT A = ${valA}`, 205, 152);
        ctx.fillText(`SPDT B = ${valB}`, 405, 152);
        ctx.fillStyle = '#1F5FA8';
        ctx.fillText(isXnor ? '2-Way SPDT Matching Circuit (XNOR: ON if A = B)' : '2-Way SPDT Hallway Circuit (XOR: ON if A ≠ B)', 305, 178);
      }

      if (lit) {
        const loop = [[64, 108], [64, 56], [548, 56], [548, 196], [64, 196], [64, 136]];
        for (let k = 0; k < 4; k++) {
          drawPulse(loop, tick + k / 4, '#16A34A', 4.5);
        }
      }
    }

    function renderLoop() {
      if (!ctx) return;
      tick += 0.012;
      ctx.clearRect(0, 0, cvs.width, cvs.height);
      const gate = gateSelect.value;
      const y = evalGate(gate, valA, valB);
      if (viewMode === 'ic') {
        drawIcCircuit(gate, y);
      } else {
        drawSwitchEquivalent(gate, y);
      }
      requestAnimationFrame(renderLoop);
    }

    // Allow clicking directly on canvas to toggle Input A / Input B!
    if (cvs) {
      cvs.addEventListener('click', (ev) => {
        const rect = cvs.getBoundingClientRect();
        const x = ((ev.clientX - rect.left) / rect.width) * cvs.width;
        const yPos = ((ev.clientY - rect.top) / rect.height) * cvs.height;
        const gate = gateSelect.value;
        if (viewMode === 'ic') {
          if (x <= 185) {
            if (gate === 'NOT' || yPos < 122) {
              valA = valA ? 0 : 1;
            } else {
              valB = valB ? 0 : 1;
            }
            updateGateUI();
          }
        } else {
          if (gate === 'NOT') {
            valA = valA ? 0 : 1;
          } else if (gate === 'OR' || gate === 'NAND') {
            if (yPos < 100) valA = valA ? 0 : 1;
            else valB = valB ? 0 : 1;
          } else {
            if (x < 305) valA = valA ? 0 : 1;
            else valB = valB ? 0 : 1;
          }
          updateGateUI();
        }
      });
    }

    if (btnViewIc) btnViewIc.addEventListener('click', () => { viewMode = 'ic'; updateGateUI(); });
    if (btnViewSw) btnViewSw.addEventListener('click', () => { viewMode = 'sw'; updateGateUI(); });

    btnA.addEventListener('click', () => { valA = valA ? 0 : 1; updateGateUI(); });
    btnB.addEventListener('click', () => { valB = valB ? 0 : 1; updateGateUI(); });
    gateSelect.addEventListener('change', updateGateUI);
    updateGateUI();
    renderLoop();
  }
});
