/**
 * Interactive Visual Engineering Labs (HTML5 Canvas)
 * DJJ20263 – Electrical and Electronic Technology | Politeknik Merlimau Melaka
 * 1. DC & AC Waveform Oscilloscope (Sine, Square, Sawtooth, DC + custom X & Y axes)
 * 2. DC Circuit Behaviour for R, L, and C (Voltage, Current, Power vs time)
 * 3. Step-Up / Step-Down Transformer Input vs Output Waveforms
 */

document.addEventListener('DOMContentLoaded', () => {
  // Helper: Draw clean Engineering Grid & Axes on Canvas
  function drawGrid(ctx, W, H, pad, xMin, xMax, yMin, yMax, xLabel, yLabel) {
    const plotW = W - pad.l - pad.r;
    const plotH = H - pad.t - pad.b;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, W, H);

    // Plot area background
    ctx.fillStyle = '#0B1324';
    ctx.fillRect(pad.l, pad.t, plotW, plotH);

    // Grid lines (8 vertical, 6 horizontal)
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 1;
    const xTicks = 8, yTicks = 6;

    ctx.font = '11px "Segoe UI", sans-serif';
    ctx.fillStyle = '#94A3B8';

    for (let i = 0; i <= xTicks; i++) {
      const x = pad.l + (plotW * i) / xTicks;
      ctx.beginPath();
      ctx.moveTo(x, pad.t);
      ctx.lineTo(x, pad.t + plotH);
      ctx.stroke();

      const val = xMin + ((xMax - xMin) * i) / xTicks;
      ctx.textAlign = 'center';
      ctx.fillText(val.toFixed(xMax - xMin < 5 ? 1 : 0), x, pad.t + plotH + 16);
    }

    for (let j = 0; j <= yTicks; j++) {
      const y = pad.t + (plotH * j) / yTicks;
      ctx.beginPath();
      ctx.moveTo(pad.l, y);
      ctx.lineTo(pad.l + plotW, y);
      ctx.stroke();

      const val = yMax - ((yMax - yMin) * j) / yTicks;
      ctx.textAlign = 'right';
      ctx.fillText(val.toFixed(Math.abs(yMax) < 5 ? 1 : 0), pad.l - 8, y + 4);
    }

    // Zero horizontal line if in range
    if (yMin <= 0 && yMax >= 0) {
      const y0 = pad.t + (plotH * yMax) / (yMax - yMin);
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(pad.l, y0);
      ctx.lineTo(pad.l + plotW, y0);
      ctx.stroke();
    }

    // Border & Axis Titles
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(pad.l, pad.t, plotW, plotH);

    ctx.fillStyle = '#E0A526';
    ctx.font = 'bold 12px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(xLabel, pad.l + plotW / 2, H - 6);

    ctx.save();
    ctx.translate(15, pad.t + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(yLabel, 0, 0);
    ctx.restore();

    return {
      plotW, plotH,
      mapX: (val) => pad.l + ((val - xMin) / (xMax - xMin)) * plotW,
      mapY: (val) => pad.t + ((yMax - val) / (yMax - yMin)) * plotH
    };
  }

  // =========================================================================
  // LAB 1: INTERACTIVE DC & AC WAVEFORM OSCILLOSCOPE (TOPIC 1.3)
  // =========================================================================
  const wfCanvas = document.getElementById('lab-wf-canvas');
  if (wfCanvas) {
    const ctx = wfCanvas.getContext('2d');
    const elType = document.getElementById('wf-type');
    const elVm = document.getElementById('wf-vm');
    const elFreq = document.getElementById('wf-freq');
    const elPhase = document.getElementById('wf-phase');
    const elOffset = document.getElementById('wf-offset');
    const elXMax = document.getElementById('wf-xmax');
    const elYMax = document.getElementById('wf-ymax');
    const elInfo = document.getElementById('lab-wf-info');

    function evalWave(type, Vm, f, phaseRad, offset, tSec) {
      if (type === 'dc') return Vm + offset;
      const w = 2 * Math.PI * f;
      const arg = w * tSec + phaseRad;
      if (type === 'sine') return offset + Vm * Math.sin(arg);
      if (type === 'square') return offset + (Math.sin(arg) >= 0 ? Vm : -Vm);
      if (type === 'sawtooth') {
        const cyc = ((arg / (2 * Math.PI)) % 1 + 1) % 1;
        return offset + Vm * (2 * cyc - 1);
      }
      return 0;
    }

    let wfProbeFrac = null;
    let wfPlotBox = null;
    let wfManualX = false;
    let wfManualY = false;

    function renderWaveLab() {
      const type = elType.value;
      const Vm = parseFloat(elVm.value) || 0;
      const f = Math.max(1, parseFloat(elFreq.value) || 50);
      const phaseDeg = parseFloat(elPhase.value) || 0;
      const offset = parseFloat(elOffset.value) || 0;

      // True Auto-Scale (fits 2 full periods on X and peak + offset on Y with neat 1-2-5 ticks)
      const autoX = type === 'dc' ? 40 : Math.max(4, +(2000 / f).toFixed(1));
      const peakBound = Math.max(5, Math.abs(offset) + Math.abs(Vm));
      const autoYSym = window.EETGraph ? window.EETGraph.niceSymmetric(peakBound, 4) : { yMax: Math.ceil(peakBound * 1.2 / 50) * 50 };
      if (!wfManualX && elXMax) elXMax.value = autoX;
      if (!wfManualY && elYMax) elYMax.value = autoYSym.yMax;

      const xMaxMs = Math.max(2, parseFloat(elXMax.value) || autoX);
      const yMaxV = Math.max(1, parseFloat(elYMax.value) || autoYSym.yMax);

      const pad = { l: 60, r: 20, t: 24, b: 36 };
      const g = window.EETGraph
        ? window.EETGraph.drawGrid(ctx, wfCanvas.width, wfCanvas.height, pad, {
            xMin: 0, xMax: xMaxMs, yMin: -yMaxV, yMax: yMaxV,
            xTicks: 8, yTicks: 8, xLabel: 'Time t [ms]  (Click / drag graph to move marking point)', yLabel: 'Voltage v(t) [V]'
          })
        : drawGrid(ctx, wfCanvas.width, wfCanvas.height, pad, 0, xMaxMs, -yMaxV, yMaxV, 'Time t [ms]', 'Voltage v(t) [V]');
      wfPlotBox = g;

      const phaseRad = (phaseDeg * Math.PI) / 180;
      const samples = 500;

      ctx.save();
      ctx.beginPath();
      ctx.rect(pad.l, pad.t, g.plotW, g.plotH);
      ctx.clip();

      ctx.strokeStyle = type === 'dc' ? '#E0A526' : '#38BDF8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const tMs = (xMaxMs * i) / samples;
        const v = evalWave(type, Vm, f, phaseRad, offset, tMs / 1000);
        const px = g.mapX(tMs);
        const py = g.mapY(v);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();

      // Compute Vpeak, Vpp, Vrms, Vavg (half-cycle / rectified average for AC)
      const Tms = 1000 / f;
      const omega = 2 * Math.PI * f;
      const absVm = Math.abs(Vm);
      let vrms = 0, vavg = 0, vavgFormula = '';
      if (type === 'dc') {
        vrms = Math.abs(Vm + offset);
        vavg = Vm + offset;
        vavgFormula = 'V_avg = V_DC';
      } else if (type === 'sine') {
        vrms = Math.sqrt(offset * offset + (Vm * Vm) / 2);
        vavg = (2 * absVm) / Math.PI; // 0.637 Vm (half-cycle average)
        vavgFormula = 'V_avg = 2V_m / π ≈ 0.637 V_m';
      } else if (type === 'square') {
        vrms = Math.sqrt(offset * offset + Vm * Vm);
        vavg = absVm;
        vavgFormula = 'V_avg = V_m (half-cycle)';
      } else if (type === 'sawtooth') {
        vrms = Math.sqrt(offset * offset + (Vm * Vm) / 3);
        vavg = 0.5 * absVm;
        vavgFormula = 'V_avg = 0.5 V_m (half-cycle)';
      }
      const vpp = type === 'dc' ? 0 : 2 * absVm;

      // Draw Visual Reference Overlays directly on Oscilloscope for AC waveforms
      if (type !== 'dc' && absVm > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(pad.l, pad.t, g.plotW, g.plotH);
        ctx.clip();

        // 1. +Vpeak line (Red)
        const yPk = g.mapY(offset + absVm);
        const yNegPk = g.mapY(offset - absVm);
        ctx.setLineDash([6, 4]);
        ctx.strokeStyle = '#EF4444';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(pad.l, yPk); ctx.lineTo(pad.l + g.plotW, yPk); ctx.stroke();

        // 2. Vrms line (Green)
        const yRms = g.mapY(offset + (type === 'sine' ? absVm / Math.SQRT2 : (type === 'square' ? absVm : absVm / Math.sqrt(3))));
        ctx.strokeStyle = '#22C55E';
        ctx.beginPath(); ctx.moveTo(pad.l, yRms); ctx.lineTo(pad.l + g.plotW, yRms); ctx.stroke();

        // 3. Vavg (half-cycle) line (Gold)
        const yAvg = g.mapY(offset + vavg);
        ctx.strokeStyle = '#E0A526';
        ctx.beginPath(); ctx.moveTo(pad.l, yAvg); ctx.lineTo(pad.l + g.plotW, yAvg); ctx.stroke();
        ctx.setLineDash([]);

        // 4. Vpp vertical double-arrow on right side (Purple)
        const xVpp = pad.l + g.plotW - 26;
        ctx.strokeStyle = '#C084FC';
        ctx.fillStyle = '#C084FC';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(xVpp, yPk); ctx.lineTo(xVpp, yNegPk); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(xVpp - 5, yPk + 7); ctx.lineTo(xVpp, yPk); ctx.lineTo(xVpp + 5, yPk + 7); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(xVpp - 5, yNegPk - 7); ctx.lineTo(xVpp, yNegPk); ctx.lineTo(xVpp + 5, yNegPk - 7); ctx.stroke();

        // Inline Crisp Labels
        ctx.font = 'bold 11px "Segoe UI", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillStyle = '#FCA5A5'; ctx.fillText(`Vpeak = ${absVm.toFixed(1)} V`, pad.l + 8, Math.max(pad.t + 12, yPk - 4));
        ctx.fillStyle = '#86EFAC'; ctx.fillText(`Vrms = ${vrms.toFixed(1)} V`, pad.l + 145, Math.max(pad.t + 12, yRms - 4));
        ctx.fillStyle = '#FDE047'; ctx.fillText(`Vavg = ${vavg.toFixed(1)} V`, pad.l + 280, Math.min(pad.t + g.plotH - 6, yAvg + 13));
        ctx.textAlign = 'right';
        ctx.fillStyle = '#D8B4FE'; ctx.fillText(`Vpp = ${vpp.toFixed(0)} V`, xVpp - 6, (yPk + yNegPk) / 2 + 4);
        ctx.restore();
      }

      // Key Waveform Marking Points with Values (Peak, Trough, 1 Period T)
      if (window.EETGraph) {
        const wfMarkers = [];
        if (type === 'dc') {
          const vdc = Vm + offset;
          wfMarkers.push({ x: g.mapX(xMaxMs * 0.5), y: g.mapY(vdc), color: '#E0A526', label: `DC = ${vdc.toFixed(1)} V`, pos: 'above' });
        } else if (absVm > 0) {
          // Find first positive peak and first negative trough within [0, xMaxMs]
          let tPosPk = ((90 - phaseDeg) / 360) * Tms;
          while (tPosPk < 0) tPosPk += Tms;
          while (tPosPk > Tms) tPosPk -= Tms;
          let tNegPk = ((270 - phaseDeg) / 360) * Tms;
          while (tNegPk < 0) tNegPk += Tms;
          while (tNegPk > Tms) tNegPk -= Tms;
          if (tPosPk <= xMaxMs) {
            const vp = evalWave(type, Vm, f, phaseRad, offset, tPosPk / 1000);
            wfMarkers.push({ x: g.mapX(tPosPk), y: g.mapY(vp), color: '#EF4444', label: `+Pk: ${vp.toFixed(1)}V @ ${tPosPk.toFixed(1)}ms`, pos: 'above' });
          }
          if (tNegPk <= xMaxMs) {
            const vn = evalWave(type, Vm, f, phaseRad, offset, tNegPk / 1000);
            wfMarkers.push({ x: g.mapX(tNegPk), y: g.mapY(vn), color: '#38BDF8', label: `-Pk: ${vn.toFixed(1)}V @ ${tNegPk.toFixed(1)}ms`, pos: 'below' });
          }
          if (Tms <= xMaxMs) {
            const vT = evalWave(type, Vm, f, phaseRad, offset, Tms / 1000);
            wfMarkers.push({ x: g.mapX(Tms), y: g.mapY(vT), color: '#22C55E', label: `T = ${Tms.toFixed(1)}ms`, pos: 'above' });
          }
        }
        window.EETGraph.drawMarkers(ctx, g, wfMarkers);

        // Interactive Click/Drag Marking Point Probe
        if (wfProbeFrac !== null) {
          const tProbe = xMaxMs * wfProbeFrac;
          const vProbe = evalWave(type, Vm, f, phaseRad, offset, tProbe / 1000);
          const degProbe = ((360 * f * (tProbe / 1000)) % 360 + 360) % 360;
          window.EETGraph.drawProbe(ctx, g, g.mapX(tProbe), `t = ${tProbe.toFixed(2)} ms (${degProbe.toFixed(0)}°)`, [
            { color: type === 'dc' ? '#E0A526' : '#38BDF8', py: g.mapY(vProbe), text: `v(t) = ${vProbe.toFixed(2)} V` }
          ]);
        } else {
          window.EETGraph.drawHint(ctx, g);
        }
      }

      const signStr = phaseDeg >= 0 ? '+' : '−';
      const absPhase = Math.abs(phaseDeg);
      const eqMap = {
        dc: `<div style="line-height:1.55;">
          <div><strong>General Equation:</strong> v(t) = V<sub>DC</sub>${offset ? ' + V<sub>offset</sub>' : ''} &nbsp;(V)</div>
          <div><strong>Substituted:</strong> v(t) = ${Vm}${offset ? ` + (${offset})` : ''} = <span style="color:#1F5FA8;">${(Vm + offset).toFixed(1)} V</span> (Constant DC)</div>
        </div>`,
        sine: `<div style="line-height:1.6;">
          <div><strong>1. General Equation:</strong> v(t) = ${offset ? 'V<sub>offset</sub> + ' : ''}V<sub>m</sub> sin(&omega;t + &theta;&deg;) V &nbsp;=&nbsp; ${offset ? 'V<sub>offset</sub> + ' : ''}V<sub>m</sub> sin(2&pi;ft + &theta;&deg;) V <span style="font-weight:600; color:#475569; font-size:0.82rem;">(Note: V<sub>m</sub> is also written as V<sub>peak</sub> in other textbooks)</span></div>
          <div><strong>2. Substitution:</strong> v(t) = ${offset ? `${offset} + ` : ''}${Vm} sin(2&pi;(${f})t ${signStr} ${absPhase}&deg;) V</div>
          <div><strong>3. Simplified:</strong> <span style="color:#1F5FA8;">v(t) = ${offset ? `${offset} + ` : ''}${Vm} sin(${omega.toFixed(1)}t ${signStr} ${absPhase}&deg;) V</span></div>
        </div>`,
        square: `<div style="line-height:1.55;">
          <div><strong>1. General Equation:</strong> v(t) = ${offset ? 'V<sub>offset</sub> + ' : ''}V<sub>m</sub> &middot; sgn[sin(2&pi;ft + &theta;&deg;)] V &nbsp;|&nbsp; T = 1 / f</div>
          <div><strong>2. Substituted:</strong> <span style="color:#1F5FA8;">Square Wave: &plusmn;${Vm} V${offset ? ` (offset ${offset} V)` : ''}, f = ${f} Hz, T = 1 / ${f} = ${Tms.toFixed(2)} ms</span></div>
        </div>`,
        sawtooth: `<div style="line-height:1.55;">
          <div><strong>1. General Equation:</strong> Linear ramp from &minus;V<sub>m</sub> to +V<sub>m</sub> every period T = 1 / f</div>
          <div><strong>2. Substituted:</strong> <span style="color:#1F5FA8;">Sawtooth Wave: &plusmn;${Vm} V${offset ? ` (offset ${offset} V)` : ''}, f = ${f} Hz, T = 1 / ${f} = ${Tms.toFixed(2)} ms</span></div>
        </div>`
      };

      elInfo.innerHTML = `
        <div style="font-weight:700; color:#0B2A4A; background:#F8FBFE; border:1px solid #CBD5E1; border-left:4px solid #1F5FA8; border-radius:7px; padding:0.55rem 0.8rem; margin-bottom:0.65rem; font-size:0.88rem;">${eqMap[type]}</div>
        <div class="sim-kpi-grid">
          <div class="sim-kpi" style="border-top-color:#EF4444;"><div class="sim-kpi-val">${absVm.toFixed(1)} V</div><div class="sim-kpi-lbl">V<sub>peak</sub> (V<sub>m</sub>) — 0 to Peak</div></div>
          <div class="sim-kpi" style="border-top-color:#A855F7;"><div class="sim-kpi-val">${vpp.toFixed(1)} V</div><div class="sim-kpi-lbl">V<sub>peak-to-peak</sub> (2V<sub>m</sub>)</div></div>
          <div class="sim-kpi" style="border-top-color:#16A34A;"><div class="sim-kpi-val">${vrms.toFixed(2)} V</div><div class="sim-kpi-lbl">V<sub>rms</sub> (Effective DC Eq.)</div></div>
          <div class="sim-kpi" style="border-top-color:#E0A526;"><div class="sim-kpi-val">${vavg.toFixed(2)} V</div><div class="sim-kpi-lbl">V<sub>avg</sub> (Half-Cycle Avg)</div></div>
          <div class="sim-kpi"><div class="sim-kpi-val">${type === 'dc' ? '∞' : Tms.toFixed(2) + ' ms'}</div><div class="sim-kpi-lbl">Period T = 1/f</div></div>
        </div>
        <div style="margin-top:0.75rem; font-size:0.86rem; color:#334155; background:#FFFFFF; border:1px solid #DCE6F2; border-radius:6px; padding:0.65rem 0.85rem; line-height:1.55;">
          <strong>Summary of 4 Key AC Parameters:</strong>
          <span style="color:#B91C1C; font-weight:700;">V<sub>peak</sub> (V<sub>m</sub>)</span> = maximum amplitude from 0 V to peak;
          <span style="color:#7E22CE; font-weight:700;">V<sub>pp</sub></span> = full swing from negative peak to positive peak (<em>2V<sub>m</sub></em>);
          <span style="color:#15803D; font-weight:700;">V<sub>rms</sub></span> = effective DC-equivalent heating value (AC multimeter reading: <em>0.707 V<sub>m</sub></em> for sine);
          <span style="color:#B45309; font-weight:700;">V<sub>avg</sub></span> = half-cycle / rectified average (<em>${vavgFormula}</em>; full-cycle average of symmetric AC = 0 V).
        </div>
      `;
    }

    [elType, elVm, elFreq, elPhase, elOffset].forEach(el => {
      if (el) el.addEventListener('input', () => { wfManualX = false; wfManualY = false; renderWaveLab(); });
      if (el) el.addEventListener('change', () => { wfManualX = false; wfManualY = false; renderWaveLab(); });
    });
    if (elXMax) elXMax.addEventListener('input', () => { wfManualX = true; renderWaveLab(); });
    if (elYMax) elYMax.addEventListener('input', () => { wfManualY = true; renderWaveLab(); });

    if (window.EETGraph) {
      window.EETGraph.bindPointerProbe(
        wfCanvas,
        () => wfPlotBox,
        (frac) => { wfProbeFrac = frac; renderWaveLab(); },
        () => { wfProbeFrac = null; wfManualX = false; wfManualY = false; renderWaveLab(); }
      );
    }
    renderWaveLab();
  }

  // =========================================================================
  // LAB 2: DC CIRCUIT BEHAVIOUR FOR R, L, AND C (V, I, P vs TIME)
  // =========================================================================
  const rlcCanvas = document.getElementById('lab-rlc-canvas');
  if (rlcCanvas) {
    const ctx = rlcCanvas.getContext('2d');
    const elComp = document.getElementById('rlc-comp');
    const elVdc = document.getElementById('rlc-vdc');
    const elR = document.getElementById('rlc-r');
    const elVal = document.getElementById('rlc-val');
    const elValLbl = document.getElementById('rlc-val-label');
    const elOut = document.getElementById('lab-rlc-info');

    let sweepFrac = 0; // 0..1 live sweep from 0 to 5*tau
    let hoverFrac = null; // non-null when user clicks/drags/hovers the graph
    let pinnedFrac = null; // locked marking point when user clicks/drags
    let rlcPlotBox = null;
    let lastRlcTs = 0;

    function updateRlcKpi() {
      const comp = elComp.value; // 'R', 'L', 'C'
      const V = Math.max(1, parseFloat(elVdc.value) || 12);
      const R = Math.max(1, parseFloat(elR.value) || 100);
      const val = Math.max(1, parseFloat(elVal.value) || 100);

      if (comp === 'R') {
        elValLbl.textContent = 'Pure Resistive (No L/C)';
        elVal.disabled = true;
      } else if (comp === 'L') {
        elValLbl.textContent = 'Inductance L (mH)';
        elVal.disabled = false;
      } else {
        elValLbl.textContent = 'Capacitance C (μF)';
        elVal.disabled = false;
      }

      const Imax = V / R;
      const Pmax = V * Imax;
      let tauMs = 10;
      let storedJ = 0;

      if (comp === 'L') {
        const L = val / 1000;
        tauMs = (L / R) * 1000;
        storedJ = 0.5 * L * Imax * Imax;
      } else if (comp === 'C') {
        const C = val * 1e-6;
        tauMs = R * C * 1000;
        storedJ = 0.5 * C * V * V;
      }

      let explain = '';
      if (comp === 'R') {
        explain = `<strong>Resistor (R) in DC:</strong> Current jumps <em>instantly</em> to I = V/R = ${(Imax * 1000).toFixed(1)} mA and stays constant. Voltage across R stays ${V} V, and power P = ${Pmax.toFixed(2)} W is continuously dissipated as heat. <em>(Hover over the graph to inspect exact values at any time t!)</em>`;
      } else if (comp === 'L') {
        explain = `<strong>Inductor (L) in DC (τ = L/R = ${tauMs.toFixed(2)} ms):</strong> Opposes sudden current change! At t = 0, i(0) = 0 A and v<sub>L</sub> = ${V} V. Current rises smoothly toward ${(Imax * 1000).toFixed(1)} mA while v<sub>L</sub> drops to 0 V (acts like a <em>short circuit</em> at DC steady state, storing W<sub>L</sub> = ${(storedJ * 1000).toFixed(3)} mJ in its magnetic field).`;
      } else {
        explain = `<strong>Capacitor (C) in DC (τ = RC = ${tauMs.toFixed(2)} ms):</strong> Opposes sudden voltage change! At t = 0, v<sub>C</sub> = 0 V and initial surge current is ${(Imax * 1000).toFixed(1)} mA. Voltage charges smoothly to ${V} V while current drops to 0 A (acts like an <em>open circuit</em> at DC steady state, storing W<sub>C</sub> = ${(storedJ * 1000).toFixed(3)} mJ in its electric field).`;
      }

      elOut.innerHTML = `
        <div style="margin-bottom:0.6rem; line-height:1.5;">${explain}</div>
        <div class="sim-kpi-grid">
          <div class="sim-kpi"><div class="sim-kpi-val">${(Imax * 1000).toFixed(1)} mA</div><div class="sim-kpi-lbl">Max Current (V/R)</div></div>
          <div class="sim-kpi"><div class="sim-kpi-val">${comp === 'R' ? 'Instant' : tauMs.toFixed(2) + ' ms'}</div><div class="sim-kpi-lbl">Time Constant (τ)</div></div>
          <div class="sim-kpi"><div class="sim-kpi-val">${Pmax.toFixed(2)} W</div><div class="sim-kpi-lbl">Max Supply Power (VI)</div></div>
          <div class="sim-kpi"><div class="sim-kpi-val">${comp === 'R' ? '0 mJ (Heat)' : (storedJ * 1000).toFixed(3) + ' mJ'}</div><div class="sim-kpi-lbl">Stored Energy (W)</div></div>
        </div>
      `;
    }

    function drawRlcFrame(ts) {
      if (!lastRlcTs) lastRlcTs = ts;
      const dt = Math.min(0.05, (ts - lastRlcTs) / 1000);
      lastRlcTs = ts;

      if (hoverFrac === null && pinnedFrac === null) {
        sweepFrac += dt * 0.24;
        if (sweepFrac > 1.28) sweepFrac = 0;
      }
      const activeFrac = pinnedFrac !== null ? pinnedFrac : (hoverFrac !== null ? hoverFrac : Math.min(1, sweepFrac));

      const comp = elComp.value;
      const V = Math.max(1, parseFloat(elVdc.value) || 12);
      const R = Math.max(1, parseFloat(elR.value) || 100);
      const val = Math.max(1, parseFloat(elVal.value) || 100);
      const Imax = V / R;
      const Pmax = V * Imax;
      let tauMs = 10;
      if (comp === 'L') tauMs = ((val / 1000) / R) * 1000;
      else if (comp === 'C') tauMs = (R * val * 1e-6) * 1000;

      const tMaxMs = Math.max(1, 5 * tauMs);
      const pad = { l: 58, r: 22, t: 32, b: 36 };
      const yAxisLbl = comp === 'R' ? 'Live Scale (% of Ref Range)' : 'Normalised Level [% of Max]';
      const g = window.EETGraph
        ? window.EETGraph.drawGrid(ctx, rlcCanvas.width, rlcCanvas.height, pad, {
            xMin: 0, xMax: tMaxMs, yMin: 0, yMax: 100, xTicks: 5, yTicks: 5,
            xLabel: 'Time t [ms] (0 to 5τ) — Click / drag to lock marking point (dbl-click resume)', yLabel: yAxisLbl, yUnit: '%'
          })
        : drawGrid(ctx, rlcCanvas.width, rlcCanvas.height, pad, 0, tMaxMs, 0, 100, 'Time t (ms) [0 to 5τ] — Click / drag to inspect', yAxisLbl);
      rlcPlotBox = g;

      // In R mode, scale against fixed reference ranges so changing V or R visibly moves each trace!
      const vRef = Math.max(30, Math.ceil((V * 1.15) / 10) * 10);
      const iRef = Math.max(0.30, Math.ceil((Imax * 1.25) * 10) / 10);
      const pRef = Math.max(6, Math.ceil(Pmax * 1.25));

      function evalActual(t) {
        if (comp === 'R') {
          return { v: V, i: Imax, p: Pmax, vPct: Math.min(96, (V / vRef) * 100), iPct: Math.min(96, (Imax / iRef) * 100), pPct: Math.min(96, (Pmax / pRef) * 100) };
        }
        const e = Math.exp(-t / tauMs);
        if (comp === 'L') {
          const v = V * e;
          const i = Imax * (1 - e);
          const p = v * i;
          return { v, i, p, vPct: 100 * e, iPct: 100 * (1 - e), pPct: 100 * e * (1 - e) };
        }
        const v = V * (1 - e);
        const i = Imax * e;
        const p = v * i;
        return { v, i, p, vPct: 100 * (1 - e), iPct: 100 * e, pPct: 100 * e * (1 - e) };
      }

      // Mark 1*tau and 5*tau key points with values for L and C
      if (comp !== 'R') {
        const tx1 = g.mapX(tauMs);
        ctx.save();
        ctx.strokeStyle = 'rgba(148,163,184,0.45)';
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(tx1, pad.t); ctx.lineTo(tx1, rlcCanvas.height - pad.b); ctx.stroke();
        ctx.restore();
      }

      const samples = 220;
      const curves = [
        { key: 'vPct', color: '#38BDF8', lbl: 'v(t)' },
        { key: 'iPct', color: '#EF4444', lbl: 'i(t)' },
        { key: 'pPct', color: '#E0A526', lbl: 'p(t)' }
      ];

      // Draw faint full preview + bright animated sweep up to activeFrac
      curves.forEach(c => {
        ctx.save();
        ctx.strokeStyle = c.color;
        ctx.globalAlpha = 0.25;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i <= samples; i++) {
          const t = (tMaxMs * i) / samples;
          const ev = evalActual(t);
          const px = g.mapX(t), py = g.mapY(ev[c.key]);
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();

        ctx.globalAlpha = 1;
        ctx.lineWidth = 3;
        ctx.beginPath();
        const maxIdx = Math.max(1, Math.round(samples * activeFrac));
        for (let i = 0; i <= maxIdx; i++) {
          const t = (tMaxMs * i) / samples;
          const ev = evalActual(t);
          const px = g.mapX(t), py = g.mapY(ev[c.key]);
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
      });

      // Key 1*tau & 5*tau marking dots with exact physical values
      if (window.EETGraph && comp !== 'R') {
        const ev1 = evalActual(tauMs);
        const ev5 = evalActual(tMaxMs);
        window.EETGraph.drawMarkers(ctx, g, [
          { x: g.mapX(tauMs), y: g.mapY(comp === 'C' ? ev1.vPct : ev1.iPct), color: comp === 'C' ? '#38BDF8' : '#EF4444', label: `1τ: ${comp === 'C' ? ev1.v.toFixed(1) + 'V' : (ev1.i * 1000).toFixed(0) + 'mA'} (63.2%)`, pos: 'above' },
          { x: g.mapX(tMaxMs * 0.96), y: g.mapY(comp === 'C' ? ev5.vPct : ev5.iPct), color: '#22C55E', label: `5τ Steady: ${comp === 'C' ? ev5.v.toFixed(1) + 'V' : (ev5.i * 1000).toFixed(0) + 'mA'}`, pos: 'below' }
        ]);
      }

      // Live vertical probe line + glowing dots + floating HUD at current sweep/pinned time
      const tCur = tMaxMs * activeFrac;
      const evCur = evalActual(tCur);
      const curX = g.mapX(tCur);
      if (window.EETGraph && pinnedFrac !== null) {
        window.EETGraph.drawProbe(ctx, g, curX, `Pinned t = ${tCur.toFixed(2)} ms (${(tCur / tauMs).toFixed(2)}τ)`, [
          { color: '#38BDF8', py: g.mapY(evCur.vPct), text: `v(t) = ${evCur.v.toFixed(2)} V` },
          { color: '#EF4444', py: g.mapY(evCur.iPct), text: `i(t) = ${(evCur.i * 1000).toFixed(1)} mA` },
          { color: '#E0A526', py: g.mapY(evCur.pPct), text: `p(t) = ${evCur.p.toFixed(2)} W` }
        ]);
      } else {
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.setLineDash([4, 3]);
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(curX, pad.t); ctx.lineTo(curX, rlcCanvas.height - pad.b); ctx.stroke();
        ctx.restore();
        curves.forEach(c => {
          const py = g.mapY(evCur[c.key]);
          ctx.fillStyle = c.color;
          ctx.beginPath(); ctx.arc(curX, py, 5, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.5; ctx.stroke();
        });
      }

      // Top live readout banner inside canvas
      ctx.font = 'bold 11.5px "Segoe UI", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#38BDF8'; ctx.fillText('━ v(t) = ' + evCur.v.toFixed(1) + ' V', pad.l + 8, 19);
      ctx.fillStyle = '#EF4444'; ctx.fillText('━ i(t) = ' + (evCur.i * 1000).toFixed(1) + ' mA', pad.l + 150, 19);
      ctx.fillStyle = '#E0A526'; ctx.fillText('━ p(t) = ' + evCur.p.toFixed(2) + ' W', pad.l + 308, 19);
      ctx.fillStyle = '#CBD5E1'; ctx.textAlign = 'right';
      ctx.fillText('t = ' + tCur.toFixed(1) + ' ms', rlcCanvas.width - pad.r - 4, 19);

      requestAnimationFrame(drawRlcFrame);
    }

    function onRlcInput() {
      sweepFrac = 0;
      updateRlcKpi();
    }

    [elComp, elVdc, elR, elVal].forEach(el => {
      if (el) {
        el.addEventListener('input', onRlcInput);
        el.addEventListener('change', onRlcInput);
      }
    });
    const replayBtn = document.getElementById('rlc-anim-replay');
    if (replayBtn) replayBtn.addEventListener('click', () => { hoverFrac = null; pinnedFrac = null; sweepFrac = 0; });

    if (window.EETGraph) {
      window.EETGraph.bindPointerProbe(
        rlcCanvas,
        () => rlcPlotBox,
        (frac) => { pinnedFrac = frac; },
        () => { pinnedFrac = null; hoverFrac = null; }
      );
    }
    rlcCanvas.addEventListener('pointermove', (e) => {
      if (pinnedFrac !== null) return;
      const rect = rlcCanvas.getBoundingClientRect();
      const scaleX = rlcCanvas.width / rect.width;
      const x = (e.clientX - rect.left) * scaleX;
      const frac = (x - 58) / (rlcCanvas.width - 58 - 22);
      hoverFrac = Math.max(0, Math.min(1, frac));
    });
    rlcCanvas.addEventListener('pointerleave', () => { hoverFrac = null; });

    updateRlcKpi();
    requestAnimationFrame(drawRlcFrame);
  }

  // =========================================================================
  // LAB 3: TRANSFORMER STEP-UP / STEP-DOWN DUAL WAVEFORM LAB (TOPIC 2.4.8)
  // =========================================================================
  const tfCanvas = document.getElementById('lab-tf-canvas');
  if (tfCanvas) {
    const ctx = tfCanvas.getContext('2d');
    const elV1 = document.getElementById('tf-v1');
    const elFreq = document.getElementById('tf-freq');
    const elN1 = document.getElementById('tf-n1');
    const elN2 = document.getElementById('tf-n2');
    const elRL = document.getElementById('tf-rl');
    const elYMax = document.getElementById('tf-ymax');
    const elInfo = document.getElementById('lab-tf-info');

    let tfProbeFrac = null;
    let tfPlotBox = null;
    let tfManualY = false;

    function renderTransformerLab() {
      const V1rms = Math.max(1, parseFloat(elV1.value) || 230);
      const f = Math.max(10, parseFloat(elFreq.value) || 50);
      const N1 = Math.max(1, parseFloat(elN1.value) || 800);
      const N2 = Math.max(1, parseFloat(elN2.value) || 200);
      const RL = Math.max(1, parseFloat(elRL.value) || 50);

      const V2rms = V1rms * (N2 / N1);
      const V1peak = V1rms * Math.SQRT2;
      const V2peak = V2rms * Math.SQRT2;
      const I2 = V2rms / RL;
      const I1 = I2 * (N2 / N1);
      const Power = V2rms * I2;

      const autoSym = window.EETGraph ? window.EETGraph.niceSymmetric(Math.max(V1peak, V2peak), 4) : { yMax: Math.max(100, Math.ceil(Math.max(V1peak, V2peak) * 1.15 / 50) * 50) };
      if (!tfManualY && elYMax) elYMax.value = autoSym.yMax;
      const yScale = (tfManualY && parseFloat(elYMax.value) > 0) ? parseFloat(elYMax.value) : autoSym.yMax;
      const xMaxMs = (2 / f) * 1000; // Always show 2 full cycles

      const pad = { l: 62, r: 20, t: 26, b: 36 };
      const g = window.EETGraph
        ? window.EETGraph.drawGrid(ctx, tfCanvas.width, tfCanvas.height, pad, {
            xMin: 0, xMax: xMaxMs, yMin: -yScale, yMax: yScale,
            xTicks: 8, yTicks: 8, xLabel: 'Time t [ms] (2 Cycles) — Click / drag to move marking point', yLabel: 'Voltage v(t) [V]'
          })
        : drawGrid(ctx, tfCanvas.width, tfCanvas.height, pad, 0, xMaxMs, -yScale, yScale, 'Time t (ms) [2 Cycles]', 'Voltage v(t) [V]');
      tfPlotBox = g;

      const w = 2 * Math.PI * f;
      const samples = 400;

      ctx.save();
      ctx.beginPath();
      ctx.rect(pad.l, pad.t, g.plotW, g.plotH);
      ctx.clip();

      // Primary Input Waveform (Red)
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const tMs = (xMaxMs * i) / samples;
        const v1 = V1peak * Math.sin(w * (tMs / 1000));
        if (i === 0) ctx.moveTo(g.mapX(tMs), g.mapY(v1));
        else ctx.lineTo(g.mapX(tMs), g.mapY(v1));
      }
      ctx.stroke();

      // Secondary Output Waveform (Blue/Cyan)
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const tMs = (xMaxMs * i) / samples;
        const v2 = V2peak * Math.sin(w * (tMs / 1000));
        if (i === 0) ctx.moveTo(g.mapX(tMs), g.mapY(v2));
        else ctx.lineTo(g.mapX(tMs), g.mapY(v2));
      }
      ctx.stroke();
      ctx.restore();

      // Legend
      ctx.font = 'bold 12px "Segoe UI", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#EF4444'; ctx.fillText(`━ Input Primary v₁(t) [Peak: ${V1peak.toFixed(1)} V]`, pad.l + 10, 17);
      ctx.fillStyle = '#38BDF8'; ctx.fillText(`━ Output Secondary v₂(t) [Peak: ${V2peak.toFixed(1)} V]`, pad.l + 275, 17);

      // Peak marking dots with values + interactive click/drag probe
      if (window.EETGraph) {
        const tPk1 = (0.25 / f) * 1000;
        const tPk2 = (1.25 / f) * 1000;
        window.EETGraph.drawMarkers(ctx, g, [
          { x: g.mapX(tPk1), y: g.mapY(V1peak), color: '#EF4444', label: `V₁p: +${V1peak.toFixed(1)}V`, pos: 'above' },
          { x: g.mapX(tPk2), y: g.mapY(V2peak), color: '#38BDF8', label: `V₂p: +${V2peak.toFixed(1)}V`, pos: V2peak >= V1peak ? 'above' : 'below' }
        ]);
        if (tfProbeFrac !== null) {
          const tP = xMaxMs * tfProbeFrac;
          const v1P = V1peak * Math.sin(w * (tP / 1000));
          const v2P = V2peak * Math.sin(w * (tP / 1000));
          window.EETGraph.drawProbe(ctx, g, g.mapX(tP), `t = ${tP.toFixed(2)} ms`, [
            { color: '#EF4444', py: g.mapY(v1P), text: `v₁(t) = ${v1P.toFixed(1)} V` },
            { color: '#38BDF8', py: g.mapY(v2P), text: `v₂(t) = ${v2P.toFixed(1)} V` }
          ]);
        } else {
          window.EETGraph.drawHint(ctx, g);
        }
      }

      const mode = N2 > N1 ? 'STEP-UP TRANSFORMER (V₂ > V₁, I₂ < I₁)' : (N2 < N1 ? 'STEP-DOWN TRANSFORMER (V₂ < V₁, I₂ > I₁)' : '1:1 ISOLATION TRANSFORMER (V₂ = V₁)');
      const badgeColor = N2 > N1 ? '#B91C1C' : (N2 < N1 ? '#1F5FA8' : '#15803D');

      elInfo.innerHTML = `
        <div style="font-weight:800; color:${badgeColor}; margin-bottom:0.5rem;">${mode} • Turns Ratio N₁:N₂ = ${(N1 / N2).toFixed(2)}:1 • Frequency Constant at ${f} Hz</div>
        <div class="sim-kpi-grid">
          <div class="sim-kpi"><div class="sim-kpi-val">${V2rms.toFixed(1)} V</div><div class="sim-kpi-lbl">Output V₂ (RMS)</div></div>
          <div class="sim-kpi"><div class="sim-kpi-val">${I2.toFixed(2)} A</div><div class="sim-kpi-lbl">Load Current I₂</div></div>
          <div class="sim-kpi"><div class="sim-kpi-val">${I1.toFixed(2)} A</div><div class="sim-kpi-lbl">Primary Current I₁</div></div>
          <div class="sim-kpi"><div class="sim-kpi-val">${Power.toFixed(1)} W</div><div class="sim-kpi-lbl">Ideal Power (P₁ = P₂)</div></div>
        </div>
      `;
    }

    [elV1, elFreq, elN1, elN2, elRL].forEach(el => {
      if (el) el.addEventListener('input', () => { tfManualY = false; renderTransformerLab(); });
      if (el) el.addEventListener('change', () => { tfManualY = false; renderTransformerLab(); });
    });
    if (elYMax) elYMax.addEventListener('input', () => { tfManualY = true; renderTransformerLab(); });
    if (window.EETGraph) {
      window.EETGraph.bindPointerProbe(
        tfCanvas,
        () => tfPlotBox,
        (frac) => { tfProbeFrac = frac; renderTransformerLab(); },
        () => { tfProbeFrac = null; tfManualY = false; renderTransformerLab(); }
      );
    }
    renderTransformerLab();
  }

  // =========================================================================
  // LAB 4 (TOPIC 1.3.5): AC-TO-DC CONVERTER LIVE CIRCUIT + 4-STAGE OSCILLOSCOPE + DIAGNOSTICS
  // =========================================================================
  const rectCanvas = document.getElementById('lab-rect-canvas');
  if (rectCanvas) {
    const ctx = rectCanvas.getContext('2d');
    const elVs = document.getElementById('rect-vs');
    const elFreq = document.getElementById('rect-freq');
    const elDiode = document.getElementById('rect-diode');
    const elCap = document.getElementById('rect-cap');
    const elCapV = document.getElementById('rect-capv');
    const elReg = document.getElementById('rect-reg');
    const elLoad = document.getElementById('rect-load');
    const elDiag = document.getElementById('lab-rect-diag');
    const elInfo = document.getElementById('lab-rect-info');

    let rectProbeFrac = 0;
    let rectPlaying = true;
    let rectSpeed = 0.5;
    let rectLastTs = null;
    let rectScopes = [];
    let rectStateCache = null;
    let rectLoadMode = 'resistor'; // 'resistor' | 'phone' | 'bulb'
    let phoneSoc = 0; // 0..100 %
    let phoneFullHold = 0; // seconds holding at 100% before loop
    const BULB_R_OHM = 24;

    const btnPlay = document.getElementById('rect-btn-play');
    const btnReset = document.getElementById('rect-btn-reset');
    const selSpeed = document.getElementById('rect-speed');
    const elLivePhase = document.getElementById('rect-live-phase');
    const animLayer = document.getElementById('rect-anim-layer');
    const elInst1 = document.getElementById('rect-inst-1');
    const elInst2 = document.getElementById('rect-inst-2');
    const elInst3 = document.getElementById('rect-inst-3');
    const elInst4 = document.getElementById('rect-inst-4');
    const elCapState = document.getElementById('lbl-live-cap-state');

    const loadTabs = document.querySelectorAll('.rect-load-tab');
    const gLoadRes = document.getElementById('live-load-resistor');
    const gLoadPhone = document.getElementById('live-load-phone');
    const gLoadBulb = document.getElementById('live-load-bulb');
    const phoneBar = document.getElementById('rect-phone-bar');
    const bulbBar = document.getElementById('rect-bulb-bar');
    const inpRvar = document.getElementById('rect-rvar');
    const lblRvarVal = document.getElementById('rect-rvar-val');
    const lblBulbReadout = document.getElementById('rect-bulb-readout');
    const btnPhoneDrain = document.getElementById('btn-phone-drain');

    const liveRectSvg = document.getElementById('live-rect-svg');

    function updateLoadVisuals(Vreg, IL, hasErr, headroomOk) {
      if (liveRectSvg) {
        liveRectSvg.setAttribute('viewBox', rectLoadMode === 'phone' ? '0 0 855 205' : '0 0 740 205');
        liveRectSvg.setAttribute('width', rectLoadMode === 'phone' ? '855' : '740');
      }
      if (gLoadRes) gLoadRes.style.display = rectLoadMode === 'resistor' ? '' : 'none';
      if (gLoadPhone) gLoadPhone.style.display = rectLoadMode === 'phone' ? '' : 'none';
      if (gLoadBulb) gLoadBulb.style.display = rectLoadMode === 'bulb' ? '' : 'none';
      if (phoneBar) phoneBar.style.display = rectLoadMode === 'phone' ? 'flex' : 'none';
      if (bulbBar) bulbBar.style.display = rectLoadMode === 'bulb' ? 'block' : 'none';

      if (rectLoadMode === 'phone') {
        const fillEl = document.getElementById('phone-batt-fill');
        const boltEl = document.getElementById('phone-batt-bolt');
        const pctEl = document.getElementById('phone-batt-pct');
        const stEl = document.getElementById('phone-batt-status');
        const subEl = document.getElementById('phone-batt-sub');
        const barPct = document.getElementById('phone-bar-pct');
        const barSt = document.getElementById('phone-bar-state');
        const soc = Math.max(0, Math.min(100, Math.round(phoneSoc)));
        const wFill = Math.round((soc / 100) * 42);
        const fillCol = soc < 20 ? '#EF4444' : (soc < 60 ? '#F59E0B' : '#22C55E');
        const pctCol = hasErr ? '#F87171' : (soc < 20 ? '#FCA5A5' : (soc < 60 ? '#FDE047' : '#4ADE80'));
        if (fillEl) {
          fillEl.setAttribute('width', String(wFill));
          fillEl.setAttribute('fill', fillCol);
        }
        if (boltEl) boltEl.style.display = (!hasErr && Vreg <= 5 && headroomOk && soc < 100) ? '' : 'none';
        if (pctEl) {
          pctEl.textContent = hasErr ? 'ERR' : (soc + '%');
          pctEl.setAttribute('fill', pctCol);
        }
        if (barPct) barPct.textContent = soc + '%';

        if (hasErr) {
          if (stEl) { stEl.textContent = '⚠️ FAULT'; stEl.setAttribute('fill', '#F87171'); }
          if (subEl) subEl.textContent = 'No Power';
          if (barSt) barSt.textContent = 'Charging stopped due to circuit fault!';
        } else if (Vreg > 5) {
          if (stEl) { stEl.textContent = `⚠️ ${Vreg}V HIGH`; stEl.setAttribute('fill', '#FBBF24'); }
          if (subEl) subEl.textContent = 'Use LM7805!';
          if (barSt) barSt.textContent = `Warning: Standard USB charging requires 5 V DC (select LM7805).`;
        } else if (!headroomOk) {
          if (stEl) { stEl.textContent = '⚠️ RIPPLE'; stEl.setAttribute('fill', '#FBBF24'); }
          if (subEl) subEl.textContent = 'Unstable';
          if (barSt) barSt.textContent = 'Unstable charging (regulator dropout) — increase Vs or C1!';
        } else if (soc >= 100) {
          if (stEl) { stEl.textContent = '✅ FULL'; stEl.setAttribute('fill', '#4ADE80'); }
          if (subEl) subEl.textContent = '100% Charged';
          if (barSt) barSt.textContent = 'iPhone Battery 100% Fully Charged! (Auto-restarting cycle shortly...)';
        } else {
          if (stEl) { stEl.textContent = `⚡ ${Vreg}V USB-C`; stEl.setAttribute('fill', '#86EFAC'); }
          if (subEl) subEl.textContent = 'Charging...';
          if (barSt) barSt.textContent = `iPhone charging smoothly at ${Vreg}.00 V DC (${(IL * 1000).toFixed(0)} mA) via USB-C cable`;
        }
      }

      if (rectLoadMode === 'bulb') {
        const rVar = inpRvar ? parseFloat(inpRvar.value) : 20;
        const vOut = hasErr ? 0 : Vreg;
        const iNow = vOut / (BULB_R_OHM + rVar);
        const vBulb = iNow * BULB_R_OHM;
        const pBulb = iNow * vBulb;
        const pMax = (Math.max(1, Vreg) * Math.max(1, Vreg)) / BULB_R_OHM;
        const ratio = hasErr ? 0 : Math.min(1, Math.pow(vBulb / Math.max(1, Vreg), 1.6));
        const brightPct = Math.round(ratio * 100);

        const glowEl = document.getElementById('bulb-glow');
        const raysEl = document.getElementById('bulb-rays');
        const glassEl = document.getElementById('bulb-glass');
        const brLbl = document.getElementById('bulb-bright-lbl');
        const rvLbl = document.getElementById('bulb-rvar-lbl');

        if (rvLbl) rvLbl.textContent = `${rVar} Ω`;
        if (lblRvarVal) lblRvarVal.textContent = `${rVar} Ω`;
        if (glowEl) {
          glowEl.setAttribute('opacity', (ratio * 0.85).toFixed(2));
          glowEl.setAttribute('r', (15 + ratio * 13).toFixed(1));
        }
        if (raysEl) raysEl.setAttribute('opacity', ratio > 0.15 ? ratio.toFixed(2) : '0');
        if (glassEl) {
          if (brightPct < 4) glassEl.setAttribute('fill', '#E2E8F0');
          else if (brightPct < 25) glassEl.setAttribute('fill', '#FED7AA');
          else if (brightPct < 65) glassEl.setAttribute('fill', '#FEF08A');
          else glassEl.setAttribute('fill', '#FEF9C3');
        }
        const stateWord = brightPct < 4 ? 'OFF' : (brightPct < 25 ? 'Dim' : (brightPct < 70 ? 'Medium' : 'BRIGHT!'));
        if (brLbl) {
          brLbl.textContent = `${stateWord} (${brightPct}%)`;
          brLbl.setAttribute('fill', brightPct < 4 ? '#64748B' : '#B45309');
        }
        if (lblBulbReadout) {
          lblBulbReadout.textContent = `Brightness: ${brightPct}% (${stateWord}) | V_bulb = ${vBulb.toFixed(2)} V | I_L = ${(iNow * 1000).toFixed(0)} mA | P_bulb = ${pBulb.toFixed(2)} W`;
        }
      }
    }

    function syncPlayBtn() {
      if (!btnPlay) return;
      if (rectPlaying) {
        btnPlay.textContent = '⏸ Pause';
        btnPlay.style.background = '#16A34A';
      } else {
        btnPlay.textContent = '▶ Resume';
        btnPlay.style.background = '#D97706';
      }
    }

    function samplePolyline(pts, u) {
      let total = 0;
      const lens = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
        lens.push(d);
        total += d;
      }
      let target = ((u % 1) + 1) % 1 * total;
      for (let i = 0; i < lens.length; i++) {
        if (target <= lens[i] || i === lens.length - 1) {
          const f = lens[i] > 0 ? target / lens[i] : 0;
          return [
            pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f,
            pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f
          ];
        }
        target -= lens[i];
      }
      return pts[0];
    }

    function renderCircuitFlow(frac) {
      if (!animLayer || !rectStateCache) return;
      const st = rectStateCache;
      const tSpanMs = st.tSpanMs;
      const tMs = frac * tSpanMs;
      const sinVal = Math.sin(4 * Math.PI * frac); // 2 full AC cycles across 0..1
      const posHalf = sinVal >= 0;
      const acMag = Math.abs(sinVal);

      const v1 = st.fault1 ? 0 : st.VpSec * sinVal;
      const v2 = (st.fault1 || st.fault2) ? 0 : Math.max(0, Math.abs(v1) - st.VdTotal);
      const idx = Math.min(st.N, Math.round(frac * st.N));
      const v3 = (st.fault1 || st.fault3) ? 0 : st.filterArr[idx];
      const v4 = st.errors.length ? 0 : Math.min(st.Vreg, Math.max(0, v3 - 2.0));
      const isCharging = !st.fault1 && !st.fault2 && !st.fault3 && v2 >= v3 - 0.15 && v2 > 0.2;

      if (elLivePhase) {
        const cycLabel = st.errors.length
          ? '🚫 FAULT — Current Interrupted'
          : (posHalf ? '⚡ +Half Cycle (D1 & D3 ON)' : '⚡ −Half Cycle (D2 & D4 ON)');
        elLivePhase.textContent = `${cycLabel}  •  t = ${tMs.toFixed(1)} ms`;
      }
      if (elInst1) elInst1.textContent = `${v1 >= 0 ? '+' : ''}${v1.toFixed(2)} V AC`;
      if (elInst2) elInst2.textContent = `${v2.toFixed(2)} V (${posHalf ? 'D1+D3' : 'D2+D4'})`;
      if (elInst3) elInst3.textContent = `${v3.toFixed(2)} V (${isCharging ? 'Charging' : 'Discharging'})`;
      if (elInst4) elInst4.textContent = st.errors.length ? '0.00 V (FAULT)' : `${v4.toFixed(2)} V DC (${(st.IL * 1000).toFixed(0)} mA)`;
      if (elCapState) {
        elCapState.textContent = st.errors.length ? 'Fault' : (isCharging ? '▲ Charging' : '▼ Discharging');
        elCapState.setAttribute('fill', isCharging ? '#15803D' : '#B45309');
      }

      if (st.errors.length > 0 && st.fault1) {
        animLayer.innerHTML = '';
        return;
      }

      const parts = [];
      const addDots = (pts, count, offset, color, r, reverse) => {
        for (let k = 0; k < count; k++) {
          let u = (offset + k / count) % 1;
          if (reverse) u = 1 - u;
          const [x, y] = samplePolyline(pts, u);
          parts.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${color}" stroke="#FFFFFF" stroke-width="1"/>`);
        }
      };

      // Phase-driven travel offset
      const dcOff = (frac * 5) % 1;
      const acOff = (frac * 4) % 1;

      // 1. Primary & Secondary AC oscillating current dots
      if (!st.fault1 && acMag > 0.08) {
        const priTop = [[34, 82], [34, 64], [76, 64]];
        const priBot = [[76, 132], [34, 132], [34, 110]];
        const secTop = [[113, 70], [198, 70], [198, 54], [272, 54]];
        const secBot = [[113, 126], [198, 126], [198, 136], [272, 136]];
        addDots(priTop, 2, acOff, '#0284C7', 3.4, !posHalf);
        addDots(priBot, 2, acOff, '#0284C7', 3.4, !posHalf);
        addDots(secTop, 3, acOff, '#2563EB', 3.8, !posHalf);
        addDots(secBot, 3, acOff, '#2563EB', 3.8, posHalf);
      }

      // 2. Active Bridge Rectifier conducting diode pair highlight
      if (!st.fault1 && !st.fault2 && v2 > 0.1) {
        if (posHalf) {
          parts.push('<line x1="272" y1="54" x2="322" y2="95" stroke="#F97316" stroke-width="4.5" stroke-opacity="0.45" stroke-linecap="round"/>');
          parts.push('<line x1="222" y1="95" x2="272" y2="136" stroke="#F97316" stroke-width="4.5" stroke-opacity="0.45" stroke-linecap="round"/>');
          addDots([[272, 54], [322, 95]], 2, dcOff, '#EA580C', 3.6, false);
          addDots([[222, 95], [272, 136]], 2, dcOff, '#EA580C', 3.6, false);
        } else {
          parts.push('<line x1="272" y1="136" x2="322" y2="95" stroke="#F97316" stroke-width="4.5" stroke-opacity="0.45" stroke-linecap="round"/>');
          parts.push('<line x1="222" y1="95" x2="272" y2="54" stroke="#F97316" stroke-width="4.5" stroke-opacity="0.45" stroke-linecap="round"/>');
          addDots([[272, 136], [322, 95]], 2, dcOff, '#EA580C', 3.6, false);
          addDots([[222, 95], [272, 54]], 2, dcOff, '#EA580C', 3.6, false);
        }
      }

      // 3. Bridge (+) -> Filter Capacitor C1 -> Regulator U1 IN
      if (!st.fault1 && !st.fault2) {
        if (isCharging) {
          addDots([[322, 95], [350, 95], [350, 86], [441, 86]], 3, dcOff, '#DC2626', 3.9, false);
          addDots([[441, 86], [441, 108]], 1, dcOff, '#CA8A04', 3.5, false);
        } else {
          addDots([[441, 108], [441, 86]], 1, dcOff, '#D97706', 3.3, false);
        }
        if (!st.errors.length) {
          addDots([[441, 86], [546, 86]], 3, dcOff, '#DC2626', 3.8, false);
        }
      }

      // 4. Regulator U1 OUT -> Load RL / USB-C Cable -> Common 0 V GND Return
      if (!st.errors.length) {
        addDots([[612, 86], [670, 86], [670, 96]], 2, dcOff, '#16A34A', 4.0, false);
        if (rectLoadMode === 'phone') {
          const cablePts = [
            [713, 117], [728, 121], [736, 134], [741, 152],
            [746, 171], [755, 184], [770, 190], [786, 189],
            [794, 184], [795, 176]
          ];
          addDots(cablePts, 4, dcOff, '#22C55E', 3.4, false);
        }
        addDots([[670, 136], [670, 150], [208, 150], [208, 95], [222, 95]], 7, dcOff, '#0F766E', 3.5, false);
      }

      animLayer.innerHTML = parts.join('');
    }

    function drawMiniScope(x0, y0, w, h, title, color, yMin, yMax, tSpanMs, samplesFn, keyMarker) {
      ctx.fillStyle = '#0B1324';
      ctx.fillRect(x0, y0, w, h);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(x0, y0, w, h);

      const padL = 46, padR = 12, padT = 24, padB = 26;
      const pw = w - padL - padR, ph = h - padT - padB;
      const mapX = (u) => x0 + padL + u * pw;
      const mapY = (v) => y0 + padT + ((yMax - v) / (yMax - yMin)) * ph;
      rectScopes.push({ x0: x0 + padL, y0: y0 + padT, w: pw, h: ph });

      // Subtle vertical & horizontal gridlines
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 1;
      for (let i = 1; i < 4; i++) {
        const gx = mapX(i / 4);
        ctx.beginPath(); ctx.moveTo(gx, y0 + padT); ctx.lineTo(gx, y0 + padT + ph); ctx.stroke();
      }
      const yMid = (yMax + yMin) / 2;
      ctx.beginPath(); ctx.moveTo(x0 + padL, mapY(yMid)); ctx.lineTo(x0 + padL + pw, mapY(yMid)); ctx.stroke();

      // Zero line
      if (yMin <= 0 && yMax >= 0) {
        const yZero = mapY(0);
        ctx.strokeStyle = '#64748B';
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(x0 + padL, yZero); ctx.lineTo(x0 + padL + pw, yZero); ctx.stroke();
      }

      // Plot axes borders
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x0 + padL, y0 + padT);
      ctx.lineTo(x0 + padL, y0 + padT + ph);
      ctx.lineTo(x0 + padL + pw, y0 + padT + ph);
      ctx.stroke();

      // Panel title
      ctx.fillStyle = color;
      ctx.font = 'bold 11px "Segoe UI", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(title, x0 + 8, y0 + 15);

      // Y-axis ticks & rotated label
      ctx.fillStyle = '#94A3B8';
      ctx.font = '9.5px "Segoe UI", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(yMax.toFixed(0) + 'V', x0 + padL - 4, y0 + padT + 4);
      if (yMin < 0 && yMax > 0) {
        ctx.fillText('0V', x0 + padL - 4, mapY(0) + 3);
      } else {
        ctx.fillText((yMax / 2).toFixed(0) + 'V', x0 + padL - 4, mapY(yMax / 2) + 3);
      }
      ctx.fillText(yMin.toFixed(0) + 'V', x0 + padL - 4, y0 + padT + ph + 3);

      ctx.save();
      ctx.fillStyle = '#E0A526';
      ctx.font = 'bold 9px "Segoe UI", sans-serif';
      ctx.translate(x0 + 10, y0 + padT + ph / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.textAlign = 'center';
      ctx.fillText('V [V]', 0, 0);
      ctx.restore();

      // X-axis ticks & label (Time t in ms)
      ctx.textAlign = 'center';
      ctx.fillStyle = '#94A3B8';
      ctx.font = '9.5px "Segoe UI", sans-serif';
      ctx.fillText('0', mapX(0), y0 + padT + ph + 11);
      ctx.fillText((tSpanMs / 2).toFixed(0), mapX(0.5), y0 + padT + ph + 11);
      ctx.fillText(tSpanMs.toFixed(0), mapX(1) - 4, y0 + padT + ph + 11);
      ctx.fillStyle = '#E0A526';
      ctx.font = 'bold 9.5px "Segoe UI", sans-serif';
      ctx.fillText('Time t [ms]', x0 + padL + pw / 2, y0 + h - 4);

      ctx.save();
      ctx.beginPath();
      ctx.rect(x0 + padL, y0 + padT, pw, ph);
      ctx.clip();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      const N = 220;
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        const v = samplesFn(u);
        const px = mapX(u), py = mapY(v);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();

      const box = { l: x0 + padL, t: y0 + padT, w: pw, h: ph };
      if (keyMarker && window.EETGraph) {
        const mv = samplesFn(keyMarker.u);
        window.EETGraph.drawMarkers(ctx, box, [
          { x: mapX(keyMarker.u), y: mapY(mv), color: color, label: keyMarker.label || (mv.toFixed(1) + 'V'), pos: keyMarker.pos || 'above' }
        ]);
      }

      // Synchronized Interactive Marking Point across all 4 stages
      if (rectProbeFrac !== null && window.EETGraph) {
        const vAt = samplesFn(rectProbeFrac);
        const tAt = rectProbeFrac * tSpanMs;
        window.EETGraph.drawProbe(ctx, box, mapX(rectProbeFrac), `t = ${tAt.toFixed(1)} ms`, [
          { color: color, py: mapY(vAt), text: `v = ${vAt.toFixed(2)} V` }
        ]);
      }
    }

    function setBlkStatus(id, isFault, okStroke, okFill) {
      const el = document.getElementById(id);
      if (!el) return;
      el.setAttribute('stroke', isFault ? '#DC2626' : okStroke);
      el.setAttribute('fill', isFault ? '#FEE2E2' : okFill);
    }

    function renderRectLab() {
      const Vs = parseFloat(elVs ? elVs.value : 12);
      const f = parseFloat(elFreq ? elFreq.value : 50);
      const VdSingle = parseFloat(elDiode ? elDiode.value : 0.7);
      const C_uF = parseFloat(elCap ? elCap.value : 1000);
      const C_rating = parseFloat(elCapV ? elCapV.value : 25);
      const Vreg = parseFloat(elReg ? elReg.value : 12);
      const RL = parseFloat(elLoad ? elLoad.value : 100);

      const errors = [];
      const warnings = [];
      let fault1 = false, fault2 = false, fault3 = false, fault4 = false;

      if (isNaN(Vs) || Vs <= 0) { errors.push('<strong>Transformer T1 (V<sub>s</sub> &le; 0 V):</strong> Secondary voltage must be greater than 0 V AC. Without input voltage, the circuit has no power.'); fault1 = true; }
      if (isNaN(f) || f <= 0) { errors.push('<strong>Frequency f &le; 0 Hz:</strong> A transformer only operates on alternating current (AC, e.g., 50 Hz). At 0 Hz (DC), there is no changing magnetic flux (d&Phi;/dt = 0) and the winding can overheat!'); fault1 = true; }
      if (isNaN(C_uF) || C_uF <= 0) { errors.push('<strong>Capacitor C<sub>1</sub> &le; 0 &mu;F:</strong> Capacitance must be positive (e.g., 470 &mu;F to 2200 &mu;F) to filter voltage ripple.'); fault3 = true; }
      if (isNaN(RL) || RL <= 0) { errors.push('<strong>Load Resistor R<sub>L</sub> &le; 0 &Omega;:</strong> A 0 &Omega; load creates a <strong>SHORT CIRCUIT</strong> directly to ground (GND) and damages regulator U1!'); fault4 = true; }

      const safeVs = Math.max(0.1, isNaN(Vs) ? 0.1 : Vs);
      const safeF = Math.max(1, isNaN(f) ? 50 : f);
      const safeC = Math.max(1, isNaN(C_uF) ? 1 : C_uF);
      const safeRL = Math.max(0.1, isNaN(RL) ? 0.1 : RL);

      const VpSec = safeVs * Math.SQRT2;
      const VdTotal = 2 * VdSingle;
      const VpRect = Math.max(0, VpSec - VdTotal);
      const IL = Vreg / safeRL;
      const C_F = safeC * 1e-6;
      const Vrpp = Math.min(VpRect, IL / (2 * safeF * C_F));
      const VdcUnreg = Math.max(0, VpRect - Vrpp / 2);
      const VminFilter = Math.max(0, VpRect - Vrpp);
      const Preg = Math.max(0, (VdcUnreg - Vreg) * IL);
      const headroomOk = VminFilter >= (Vreg + 2.0) && errors.length === 0;

      // Engineering Design Rule Checks ("Why Doesn't This Work?")
      if (VpSec <= VdTotal && !fault1) {
        errors.push(`<strong>Diodes D1–D4 Not Conducting (V<sub>p(sec)</sub> = ${VpSec.toFixed(2)} V &le; ${VdTotal.toFixed(1)} V):</strong> Transformer peak voltage is too low to overcome the forward voltage drop of 2 series diodes (${VdTotal.toFixed(1)} V). Rectifier output = 0 V!`);
        fault2 = true;
      }
      if (VpRect > C_rating) {
        errors.push(`<strong>💥 CAPACITOR C<sub>1</sub> OVER-VOLTAGE FAILURE:</strong> Peak rectified voltage (${VpRect.toFixed(1)} V) exceeds capacitor C<sub>1</sub> voltage rating (${C_rating} V)! Select a capacitor rated at least <strong>${Math.ceil(VpRect * 1.4)} V</strong> (e.g., 25 V, 35 V, or 50 V).`);
        fault3 = true;
      }
      if (VpRect > 35) {
        errors.push(`<strong>🔥 REGULATOR IC U1 (LM78${String(Vreg).padStart(2, '0')}) DAMAGED (Input &gt; 35 V):</strong> Maximum input voltage for LM78xx is <strong>35 V DC</strong>, but current peak input is ${VpRect.toFixed(1)} V! Reduce transformer T1 secondary voltage.`);
        fault4 = true;
      }
      if (IL > 1.0 && !fault4) {
        errors.push(`<strong>🔥 OVER-CURRENT FAULT (I<sub>L</sub> = ${IL.toFixed(2)} A &gt; 1.0 A):</strong> LM78xx regulator and 1N4007 diodes are rated for a maximum of <strong>1.0 A</strong>! Increase load resistance R<sub>L</sub> (minimum ${(Vreg / 1.0).toFixed(0)} &Omega;) to keep current within 1.0 A.`);
        fault2 = true; fault4 = true;
      }
      if (!headroomOk && errors.length === 0) {
        warnings.push(`<strong>⚠️ REGULATOR U1 DROPOUT (Unstable Output):</strong> Minimum filtered voltage (V<sub>min</sub> = ${VminFilter.toFixed(2)} V) is below the LM78${String(Vreg).padStart(2, '0')} dropout requirement of <strong>V<sub>reg</sub> + 2 V = ${(Vreg + 2).toFixed(1)} V</strong>. <em>Fix:</em> Increase transformer voltage V<sub>s</sub> or increase filter capacitor C<sub>1</sub> to reduce ripple!`);
        fault4 = true;
      }
      if (Preg > 2.0 && errors.length === 0) {
        warnings.push(`<strong>🌡️ THERMAL WARNING ON U1 (P<sub>loss</sub> = ${Preg.toFixed(2)} W):</strong> Power dissipation in LM78xx exceeds 2.0 W. In real hardware, an <strong>aluminium heatsink is required</strong> or reduce V<sub>s</sub> to improve efficiency.`);
      }

      // Highlight Live SVG Circuit Blocks & Update Component Labels
      setBlkStatus('live-blk-1', fault1, '#1F5FA8', '#EFF6FB');
      setBlkStatus('live-blk-2', fault2, '#EA580C', '#FFF7ED');
      setBlkStatus('live-blk-3', fault3, '#CA8A04', '#FEFCE8');
      setBlkStatus('live-blk-4', fault4, '#16A34A', '#F0FDF4');

      const setTxt = (id, txt) => { const e = document.getElementById(id); if (e) e.textContent = txt; };
      setTxt('lbl-live-freq', `${safeF} Hz`);
      setTxt('lbl-live-vs', `T1: ${isNaN(Vs) ? 0 : Vs} V RMS`);
      setTxt('lbl-live-vpsec', `Vp = ${VpSec.toFixed(1)} V`);
      setTxt('lbl-live-diode', VdSingle === 0.7 ? '1N4007 (Si 0.7V)' : (VdSingle === 0.3 ? '1N5819 (0.3V)' : 'Ideal (0 V)'));
      setTxt('lbl-live-vprect', `Vp(rect) = ${VpRect.toFixed(1)} V`);
      setTxt('lbl-live-c1', `C1: ${isNaN(C_uF) ? 0 : C_uF} μF / ${C_rating}V`);
      setTxt('lbl-live-vrpp', `Vr(pp) = ${Vrpp.toFixed(2)} V`);
      setTxt('lbl-live-u1', `LM78${String(Vreg).padStart(2, '0')}`);
      setTxt('lbl-live-rl', `RL = ${isNaN(RL) ? 0 : RL} Ω`);
      setTxt('lbl-live-vout', errors.length ? 'FAULT / 0 V' : (headroomOk ? `Vout = ${Vreg}.00 V DC` : 'DROPOUT (Ripple!)'));
      setTxt('lbl-live-il', `IL = ${(IL * 1000).toFixed(0)} mA`);

      // Render Engineering Diagnostic Banner ("Why Doesn't This Work?")
      if (elDiag) {
        if (errors.length > 0) {
          elDiag.innerHTML = `<div style="background:#FEE2E2; border:2px solid #DC2626; border-radius:8px; padding:0.85rem 1rem; color:#7F1D1D; font-size:0.9rem; line-height:1.55;">
            <div style="font-weight:800; font-size:0.98rem; margin-bottom:0.35rem;">🚫 COMPONENT VALUE FAULT — WHY DOESN'T THIS WORK?</div>
            <ul style="margin-left:1.25rem;">${errors.map(x => `<li>${x}</li>`).join('')}</ul>
          </div>`;
        } else if (warnings.length > 0) {
          elDiag.innerHTML = `<div style="background:#FEF3C7; border:2px solid #D97706; border-radius:8px; padding:0.85rem 1rem; color:#78350F; font-size:0.9rem; line-height:1.55;">
            <div style="font-weight:800; font-size:0.96rem; margin-bottom:0.35rem;">⚠️ ENGINEERING DESIGN WARNING:</div>
            <ul style="margin-left:1.25rem;">${warnings.map(x => `<li>${x}</li>`).join('')}</ul>
          </div>`;
        } else {
          elDiag.innerHTML = `<div style="background:#DCFCE7; border:2px solid #16A34A; border-radius:8px; padding:0.75rem 1rem; color:#14532D; font-size:0.9rem; font-weight:700;">
            ✅ SAFE &amp; STABLE CIRCUIT DESIGN! All components operate within rated limits and LM78${String(Vreg).padStart(2, '0')} delivers a flat regulated <strong>${Vreg}.00 V DC</strong> output.
          </div>`;
        }
      }

      // Draw All 4 Stage Waveforms Simultaneously
      const W = rectCanvas.width, H = rectCanvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, W, H);

      const gap = 10;
      const cw = (W - gap * 3) / 2;
      const ch = (H - gap * 3) / 2;
      const yScale = Math.max(10, Math.ceil((VpSec * 1.2) / 5) * 5);
      const tSpan = 2 / safeF;
      const RC = (VpRect / Math.max(0.001, IL)) * C_F;

      const N = 220;
      const filterArr = [];
      let vCap = VpRect;
      const dt = tSpan / N;
      for (let i = 0; i <= N; i++) {
        const t = (i / N) * tSpan;
        const vBr = Math.max(0, Math.abs(VpSec * Math.sin(2 * Math.PI * safeF * t)) - VdTotal);
        vCap = Math.max(vBr, vCap * Math.exp(-dt / Math.max(1e-5, RC)));
        filterArr.push(vCap);
      }

      const tSpanMs = tSpan * 1000;
      rectStateCache = { Vs, safeF, VpSec, VdTotal, VpRect, IL, Vreg, Vrpp, VdcUnreg, N, filterArr, tSpanMs, errors, fault1, fault2, fault3, fault4 };
      rectScopes = [];
      drawMiniScope(gap, gap, cw, ch, `1. Transformer (T1): ${isNaN(Vs) ? 0 : Vs} V RMS (${VpSec.toFixed(1)} V Peak)`, fault1 ? '#EF4444' : '#38BDF8', -yScale, yScale, tSpanMs,
        (u) => fault1 ? 0 : VpSec * Math.sin(2 * Math.PI * safeF * (u * tSpan)),
        { u: 0.125, label: `+${VpSec.toFixed(1)}V`, pos: 'above' });

      drawMiniScope(gap * 2 + cw, gap, cw, ch, `2. Bridge (D1–D4): ${VpRect.toFixed(1)} V Peak (${2 * safeF} Hz)`, fault2 ? '#EF4444' : '#F97316', 0, yScale, tSpanMs,
        (u) => (fault1 || fault2) ? 0 : Math.max(0, Math.abs(VpSec * Math.sin(2 * Math.PI * safeF * (u * tSpan))) - VdTotal),
        { u: 0.125, label: `Vp=${VpRect.toFixed(1)}V`, pos: 'below' });

      drawMiniScope(gap, gap * 2 + ch, cw, ch, `3. Filter (C1 = ${isNaN(C_uF) ? 0 : C_uF} μF): Ripple = ${Vrpp.toFixed(2)} V`, fault3 ? '#EF4444' : '#E0A526', 0, yScale, tSpanMs,
        (u) => (fault1 || fault3) ? 0 : filterArr[Math.min(N, Math.round(u * N))],
        { u: 0.5, label: `Vdc≈${VdcUnreg.toFixed(1)}V`, pos: 'below' });

      drawMiniScope(gap * 2 + cw, gap * 2 + ch, cw, ch, `4. Regulator (LM78${String(Vreg).padStart(2, '0')}): ${errors.length ? 'FAULT!' : (headroomOk ? Vreg.toFixed(2) + ' V Steady DC' : '⚠️ DROPOUT!')}`, (errors.length || !headroomOk) ? '#EF4444' : '#22C55E', 0, yScale, tSpanMs,
        (u) => {
          if (errors.length) return 0;
          const vin = filterArr[Math.min(N, Math.round(u * N))];
          return Math.min(Vreg, Math.max(0, vin - 2.0));
        },
        { u: 0.5, label: errors.length ? '0V' : `${Vreg.toFixed(1)}V DC`, pos: 'below' });

      renderCircuitFlow(rectProbeFrac !== null ? rectProbeFrac : 0);
      updateLoadVisuals(Vreg, IL, errors.length > 0, headroomOk);

      elInfo.innerHTML = `
        <div class="sim-kpi-grid">
          <div class="sim-kpi"><div class="sim-kpi-val">${VpSec.toFixed(2)} V</div><div class="sim-kpi-lbl">V<sub>p(sec)</sub> = &radic;2 &times; V<sub>s</sub></div></div>
          <div class="sim-kpi"><div class="sim-kpi-val">${VpRect.toFixed(2)} V</div><div class="sim-kpi-lbl">V<sub>p(rect)</sub> = V<sub>p</sub> &minus; ${VdTotal.toFixed(1)} V</div></div>
          <div class="sim-kpi"><div class="sim-kpi-val">${Vrpp.toFixed(2)} V</div><div class="sim-kpi-lbl">Ripple V<sub>r(pp)</sub> = I<sub>L</sub>/(2fC)</div></div>
          <div class="sim-kpi"><div class="sim-kpi-val">${VminFilter.toFixed(2)} V</div><div class="sim-kpi-lbl">V<sub>min</sub> (Need &ge; ${(Vreg + 2).toFixed(0)} V)</div></div>
          <div class="sim-kpi"><div class="sim-kpi-val">${(IL * 1000).toFixed(0)} mA</div><div class="sim-kpi-lbl">Load Current I<sub>L</sub></div></div>
          <div class="sim-kpi"><div class="sim-kpi-val">${Preg.toFixed(2)} W</div><div class="sim-kpi-lbl">Regulator Heat Loss</div></div>
        </div>
      `;
    }

    [elVs, elFreq, elDiode, elCap, elCapV, elReg, elLoad].forEach(el => {
      if (el) el.addEventListener('input', renderRectLab);
      if (el) el.addEventListener('change', renderRectLab);
    });
    if (btnPlay) {
      btnPlay.addEventListener('click', () => {
        rectPlaying = !rectPlaying;
        rectLastTs = null;
        syncPlayBtn();
      });
    }
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        rectProbeFrac = 0;
        renderRectLab();
      });
    }
    if (selSpeed) {
      selSpeed.addEventListener('change', () => {
        rectSpeed = parseFloat(selSpeed.value) || 0.5;
      });
    }

    // Real-World Load Mode Tab Switching (Resistor / Smartphone / Bulb + Variable Resistor)
    loadTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        rectLoadMode = tab.dataset.loadMode || 'resistor';
        loadTabs.forEach(b => {
          const act = b.dataset.loadMode === rectLoadMode;
          b.classList.toggle('active', act);
          b.style.background = act ? '#0B2A4A' : '#FFFFFF';
          b.style.color = act ? '#FFE6A8' : '#0B2A4A';
          b.style.border = act ? 'none' : '1.5px solid #93C5FD';
        });
        if (rectLoadMode === 'phone') {
          if (elReg) elReg.value = '5';
          if (elVs && (parseFloat(elVs.value) > 15 || parseFloat(elVs.value) < 8)) elVs.value = '9';
          if (elLoad) elLoad.value = '10'; // 5V / 10Ω = 500 mA USB charge
          phoneSoc = 0;
          phoneFullHold = 0;
        } else if (rectLoadMode === 'bulb') {
          if (elReg) elReg.value = '12';
          if (elVs && parseFloat(elVs.value) < 12) elVs.value = '12';
          const rv = inpRvar ? parseFloat(inpRvar.value) : 20;
          if (elLoad) elLoad.value = String(BULB_R_OHM + rv);
        } else {
          if (elLoad && (elLoad.value === '10' || parseFloat(elLoad.value) > 150)) elLoad.value = '100';
        }
        renderRectLab();
      });
    });

    if (inpRvar) {
      inpRvar.addEventListener('input', () => {
        if (rectLoadMode === 'bulb' && elLoad) {
          elLoad.value = String(BULB_R_OHM + parseFloat(inpRvar.value));
        }
        renderRectLab();
      });
    }
    if (btnPhoneDrain) {
      btnPhoneDrain.addEventListener('click', () => {
        phoneSoc = 0;
        phoneFullHold = 0;
        renderRectLab();
      });
    }

    // Synchronized click/drag probe across all 4 mini-scopes (auto-pauses for inspection)
    rectCanvas.style.cursor = 'crosshair';
    rectCanvas.style.touchAction = 'none';
    let rectDragging = false;
    function updateRectProbe(e) {
      const r = rectCanvas.getBoundingClientRect();
      const cx = (e.clientX - r.left) * (rectCanvas.width / r.width);
      const cy = (e.clientY - r.top) * (rectCanvas.height / r.height);
      for (let s = 0; s < rectScopes.length; s++) {
        const sc = rectScopes[s];
        if (cx >= sc.x0 && cx <= sc.x0 + sc.w && cy >= sc.y0 && cy <= sc.y0 + sc.h) {
          rectPlaying = false;
          syncPlayBtn();
          rectProbeFrac = Math.max(0, Math.min(1, (cx - sc.x0) / sc.w));
          renderRectLab();
          return;
        }
      }
    }
    rectCanvas.addEventListener('pointerdown', (e) => { rectDragging = true; updateRectProbe(e); });
    rectCanvas.addEventListener('pointermove', (e) => { if (rectDragging) updateRectProbe(e); });
    rectCanvas.addEventListener('pointerup', () => { rectDragging = false; });
    rectCanvas.addEventListener('dblclick', () => { rectPlaying = true; rectLastTs = null; syncPlayBtn(); });

    function rectAnimLoop(ts) {
      if (rectPlaying) {
        if (rectLastTs !== null) {
          const dtSec = Math.min(0.05, (ts - rectLastTs) / 1000);
          rectProbeFrac = ((rectProbeFrac || 0) + dtSec * 0.22 * rectSpeed) % 1;
          // Smoothly charge smartphone battery 0% -> 100% when in Phone Mode with healthy power
          if (rectLoadMode === 'phone' && rectStateCache && rectStateCache.errors.length === 0) {
            if (phoneSoc < 100) {
              phoneSoc = Math.min(100, phoneSoc + dtSec * 14 * Math.max(0.5, rectSpeed));
            } else {
              phoneFullHold += dtSec;
              if (phoneFullHold >= 2.2) {
                phoneSoc = 0;
                phoneFullHold = 0;
              }
            }
          }
          renderRectLab();
        }
        rectLastTs = ts;
      } else {
        rectLastTs = null;
      }
      requestAnimationFrame(rectAnimLoop);
    }

    syncPlayBtn();
    renderRectLab();
    requestAnimationFrame(rectAnimLoop);
  }

  // =========================================================================
  // LAB 5 (TOPIC 2.2 & 2.3): SOLENOID & TWO-CONDUCTOR MAGNETIC FLUX LAB
  // =========================================================================
  const magCanvas = document.getElementById('lab-mag-canvas');
  if (magCanvas) {
    const ctx = magCanvas.getContext('2d');
    const elMode = document.getElementById('mag-mode');
    const elTurns = document.getElementById('mag-turns');
    const elCurr = document.getElementById('mag-curr');
    const elCore = document.getElementById('mag-core');
    const elInfo = document.getElementById('lab-mag-info');

    function renderMagLab() {
      const mode = elMode.value; // 'solenoid', 'same', 'opp'
      const N = parseInt(elTurns.value, 10) || 200;
      const I = parseFloat(elCurr.value) || 2;
      const muR = parseFloat(elCore.value) || 1;
      const W = magCanvas.width, H = magCanvas.height;

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, W, H);

      if (mode === 'solenoid') {
        const rev = I < 0;
        const absI = Math.abs(I);
        const mmf = N * absI;
        const B_mT = (4 * Math.PI * 1e-7 * muR * mmf / 0.20) * 1000; // l = 0.20 m
        const loopCount = Math.max(2, Math.min(5, Math.round(2 + Math.log10(1 + B_mT) * 1.1)));

        const cx = W / 2;
        const cy = Math.round(H * 0.46); // Leave clean margin for bottom status caption
        const coreW = Math.min(220, Math.round(W * 0.34));
        const coreH = 54;
        const minRy = coreH / 2 + 12;
        const maxRy = Math.max(minRy + 12, Math.min(cy - 14, H - cy - 34));
        const minRx = coreW / 2 + 34;
        const maxRx = Math.max(minRx + 20, cx - 22);

        // Draw external flux loops (guaranteed 100% inside canvas bounds, zero clipping)
        ctx.strokeStyle = '#38BDF8';
        ctx.fillStyle = '#38BDF8';
        ctx.lineWidth = 1.8;
        for (let k = 0; k < loopCount; k++) {
          const frac = loopCount === 1 ? 0.5 : (k / (loopCount - 1));
          const rx = minRx + frac * (maxRx - minRx);
          const ry = minRy + frac * (maxRy - minRy);
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
          ctx.stroke();

          // External flux direction arrowheads (N -> S outside solenoid)
          const extDir = rev ? 1 : -1; // right pole is N when !rev, so outside flux goes Right->Left (-1)
          [cy - ry, cy + ry].forEach(ay => {
            ctx.beginPath();
            ctx.moveTo(cx + extDir * 6, ay);
            ctx.lineTo(cx - extDir * 4, ay - 4);
            ctx.lineTo(cx - extDir * 4, ay + 4);
            ctx.closePath();
            ctx.fill();
          });
        }

        // Core
        ctx.fillStyle = muR > 1 ? '#64748B' : '#1E293B';
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 2;
        ctx.fillRect(cx - coreW / 2, cy - coreH / 2, coreW, coreH);
        ctx.strokeRect(cx - coreW / 2, cy - coreH / 2, coreW, coreH);

        // Coils
        const coils = Math.max(5, Math.min(16, Math.round(N / 30)));
        ctx.strokeStyle = '#E0A526';
        ctx.lineWidth = 3.8;
        for (let c = 0; c < coils; c++) {
          const x = cx - (coreW / 2 - 12) + ((coreW - 24) * c) / (coils - 1);
          ctx.beginPath();
          ctx.moveTo(x, cy - coreH / 2 - 5);
          ctx.lineTo(x, cy + coreH / 2 + 5);
          ctx.stroke();
        }

        // Poles (flip if current is negative!)
        const leftPole = rev ? 'N' : 'S';
        const rightPole = rev ? 'S' : 'N';
        ctx.font = 'bold 22px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = leftPole === 'N' ? '#EF4444' : '#38BDF8';
        ctx.fillText(leftPole, cx - coreW / 2 - 18, cy + 7);
        ctx.fillStyle = rightPole === 'N' ? '#EF4444' : '#38BDF8';
        ctx.fillText(rightPole, cx + coreW / 2 + 18, cy + 7);

        ctx.fillStyle = '#E2E8F0';
        ctx.font = '12.5px "Segoe UI", sans-serif';
        ctx.fillText(`Internal Flux: ${rev ? '← (Right to Left)' : '→ (Left to Right)'}  |  External: N → S  |  Core: ${muR > 1 ? 'Soft Iron (μr=' + muR + ')' : 'Air (μr=1)'}`, cx, H - 12);

        elInfo.innerHTML = `<strong>Solenoid Electromagnet:</strong> MMF = <em>N × |I|</em> = <strong>${mmf.toFixed(0)} A-t</strong> | Estimated Flux Density <em>B</em> ≈ <strong>${B_mT.toFixed(2)} mT</strong>. ${rev ? 'Reversing current flipped N & S poles!' : 'Try entering a negative current (e.g. -2 A) to flip the North & South poles!'}`;
      } else {
        const attract = mode === 'same';
        const cxMid = W / 2;
        const cy = Math.round(H * 0.54);
        const x1 = cxMid - 90, x2 = cxMid + 90;
        const maxR = Math.min(72, Math.floor((H - cy) - 14), Math.floor(cy - 44));

        // Flux rings (strictly bounded inside canvas)
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 2;
        if (attract) {
          ctx.beginPath(); ctx.ellipse(cxMid, cy, 152, Math.min(maxR, 68), 0, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(cxMid, cy, 126, Math.min(maxR - 16, 48), 0, 0, Math.PI * 2); ctx.stroke();
        } else {
          [x1, x2].forEach(cx => {
            ctx.beginPath(); ctx.arc(cx, cy, Math.min(34, maxR - 18), 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.arc(cx, cy, Math.min(54, maxR), 0, Math.PI * 2); ctx.stroke();
          });
        }

        // Conductors
        [[x1, '×'], [x2, attract ? '×' : '•']].forEach(([cx, sym]) => {
          ctx.fillStyle = '#FFF4D6';
          ctx.strokeStyle = '#E0A526';
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#0B2A4A';
          ctx.font = 'bold 22px "Segoe UI", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(sym, cx, cy + 7);
        });

        // Force arrows
        ctx.fillStyle = attract ? '#22C55E' : '#EF4444';
        ctx.font = 'bold 16px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(attract ? 'FORCE: ATTRACT (→  ←)' : 'FORCE: REPEL (←  →)', cxMid, 28);
        elInfo.innerHTML = attract
          ? '<strong>Same Current Direction (× and ×):</strong> Flux between the two conductors cancels out, creating a weaker center field → conductors <strong>ATTRACT</strong>.'
          : '<strong>Opposite Current Direction (× and •):</strong> Flux between the two conductors reinforces, creating a dense center field → conductors <strong>REPEL</strong>.';
      }
    }

    [elMode, elTurns, elCurr, elCore].forEach(el => {
      if (el) el.addEventListener('input', renderMagLab);
      if (el) el.addEventListener('change', renderMagLab);
    });
    renderMagLab();
  }

  // =========================================================================
  // LAB 5B (TOPIC 2.2): FARADAY'S & LENZ'S LAW VISUAL INDUCTION SIMULATOR
  // =========================================================================
  const farCanvas = document.getElementById('lab-faraday-canvas');
  if (farCanvas) {
    const ctx = farCanvas.getContext('2d');
    const elPos = document.getElementById('far-pos');
    const elTurns = document.getElementById('far-turns');
    const elFlip = document.getElementById('far-flip');
    const elInfo = document.getElementById('lab-faraday-info');

    let magnetX = 20; // 0..100 slider
    let prevX = 20;
    let velocity = 0;
    let flipped = false; // false: S-N (N faces right into coil), true: N-S (S faces right)
    let autoTarget = null;

    if (elPos) {
      elPos.addEventListener('input', () => {
        autoTarget = null;
        magnetX = parseFloat(elPos.value);
      });
    }
    if (elFlip) {
      elFlip.addEventListener('click', () => {
        flipped = !flipped;
        elFlip.textContent = flipped ? '🔄 Magnet: N — S (South faces coil)' : '🔄 Magnet: S — N (North faces coil)';
      });
    }
    document.querySelectorAll('.far-preset').forEach(btn => {
      btn.addEventListener('click', () => {
        const act = btn.getAttribute('data-act');
        if (act === 'in') autoTarget = 92;
        else if (act === 'out') autoTarget = 8;
        else autoTarget = null;
      });
    });

    function tickFaraday() {
      if (autoTarget !== null) {
        const diff = autoTarget - magnetX;
        if (Math.abs(diff) < 1.2) { magnetX = autoTarget; autoTarget = null; }
        else magnetX += Math.sign(diff) * 2.2;
        if (elPos) elPos.value = magnetX.toFixed(0);
      }

      const rawVel = magnetX - prevX;
      velocity = velocity * 0.72 + rawVel * 0.28;
      prevX = magnetX;

      const N = parseInt(elTurns ? elTurns.value : 300, 10) || 300;
      const poleSign = flipped ? -1 : 1; // +1 if N approaches coil
      // Induced EMF proportional to -N * dPhi/dt (strongest near coil mouth x ~ 50..85)
      const proximity = Math.exp(-Math.pow((magnetX - 72) / 36, 2));
      const emf = velocity * poleSign * (N / 200) * proximity * 1.9;
      const moving = Math.abs(emf) > 0.08;

      const W = farCanvas.width, H = farCanvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, W, H);

      // Coil position on right side
      const coilX = 430, coilY = 128, coilW = 140, coilH = 74;

      // Magnet pixel position
      const magW = 136, magH = 44;
      const mx = 36 + (magnetX / 100) * 370;
      const my = coilY - magH / 2;

      // 1. Magnetic Field Lines around Bar Magnet (N -> S outside)
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
      ctx.lineWidth = 1.6;
      [30, 54, 78].forEach(ry => {
        ctx.beginPath();
        ctx.ellipse(mx + magW / 2, coilY, magW * 0.68 + ry * 0.55, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      });

      // 2. Bar Magnet Body
      const leftColor = flipped ? '#DC2626' : '#2563EB';
      const rightColor = flipped ? '#2563EB' : '#DC2626';
      ctx.fillStyle = leftColor;
      ctx.fillRect(mx, my, magW / 2, magH);
      ctx.fillStyle = rightColor;
      ctx.fillRect(mx + magW / 2, my, magW / 2, magH);
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.8;
      ctx.strokeRect(mx, my, magW, magH);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 18px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(flipped ? 'N' : 'S', mx + magW * 0.25, coilY + 6);
      ctx.fillText(flipped ? 'S' : 'N', mx + magW * 0.75, coilY + 6);

      // 3. Stationary Copper Coil
      ctx.fillStyle = 'rgba(30, 41, 59, 0.7)';
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 2;
      ctx.fillRect(coilX, coilY - coilH / 2, coilW, coilH);
      ctx.strokeRect(coilX, coilY - coilH / 2, coilW, coilH);

      const turnsVis = Math.max(5, Math.min(12, Math.round(N / 50)));
      ctx.strokeStyle = '#E0A526';
      ctx.lineWidth = 4;
      for (let i = 0; i < turnsVis; i++) {
        const tx = coilX + 12 + ((coilW - 24) * i) / (turnsVis - 1);
        ctx.beginPath();
        ctx.moveTo(tx, coilY - coilH / 2 - 5);
        ctx.lineTo(tx, coilY + coilH / 2 + 5);
        ctx.stroke();
      }

      // 4. Induced Current Arrows & Lenz Pole Indicator on Coil Face
      if (moving) {
        const upArrow = emf > 0;
        const inducedFacePole = (velocity > 0) ? (flipped ? 'S' : 'N') : (flipped ? 'N' : 'S');
        ctx.fillStyle = inducedFacePole === 'N' ? '#EF4444' : '#38BDF8';
        ctx.font = 'bold 15px "Segoe UI", sans-serif';
        ctx.fillText(`Lenz Pole: ${inducedFacePole}`, coilX + 35, coilY - coilH / 2 - 14);

        // Animated current arrows along top/bottom leads
        ctx.fillStyle = '#22C55E';
        ctx.font = 'bold 16px "Segoe UI", sans-serif';
        ctx.fillText(upArrow ? 'I_induced ↑ (CW/Pos)' : 'I_induced ↓ (CCW/Neg)', coilX + coilW / 2, coilY + coilH / 2 + 24);
      } else {
        ctx.fillStyle = '#94A3B8';
        ctx.font = 'bold 13px "Segoe UI", sans-serif';
        ctx.fillText('Magnet Stationary → dΦ/dt = 0 → I = 0 A', coilX + coilW / 2, coilY + coilH / 2 + 24);
      }

      // 5. Live Center-Zero Galvanometer Gauge on Far Right
      const gx = 665, gy = 128, gr = 56;
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#CBD5E1';
      ctx.font = 'bold 12px "Segoe UI", sans-serif';
      ctx.fillText('G (Galvanometer)', gx, gy + 36);
      ctx.fillText('−', gx - 34, gy - 8);
      ctx.fillText('0', gx, gy - 36);
      ctx.fillText('+', gx + 34, gy - 8);

      const clampedAngle = Math.max(-1.1, Math.min(1.1, emf * 0.45));
      const nx = gx + Math.sin(clampedAngle) * 42;
      const ny = gy - Math.cos(clampedAngle) * 42;
      ctx.strokeStyle = moving ? '#EF4444' : '#38BDF8';
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(nx, ny); ctx.stroke();
      ctx.fillStyle = '#E0A526';
      ctx.beginPath(); ctx.arc(gx, gy, 5, 0, Math.PI * 2); ctx.fill();

      // Update explanation box
      if (elInfo) {
        if (!moving) {
          elInfo.innerHTML = '<strong>Stationary Magnet (v = 0):</strong> Even if the magnet sits right inside the coil, magnetic flux is NOT changing (<em>d&Phi;/dt = 0</em>), so <strong>Induced EMF = 0 V</strong> and <strong>Induced Current = 0 A</strong>. Click <em>Push IN</em> or drag the slider!';
        } else {
          const dirTxt = velocity > 0 ? 'MOVING IN (Flux Increasing)' : 'PULLING OUT (Flux Decreasing)';
          const oppTxt = velocity > 0 ? 'REPELS the incoming magnet' : 'ATTRACTS / pulls back the leaving magnet';
          elInfo.innerHTML = `<strong>${dirTxt}:</strong> By <strong>Faraday's Law</strong> (<em>e = &minus;N d&Phi;/dt</em>), changing flux induces current (Galvanometer deflects <strong>${emf > 0 ? 'RIGHT +' : 'LEFT −'}</strong>). By <strong>Lenz's Law</strong>, the coil creates a magnetic pole that <strong>${oppTxt}</strong>!`;
        }
      }

      requestAnimationFrame(tickFaraday);
    }
    requestAnimationFrame(tickFaraday);
  }

  // =========================================================================
  // LAB 6 (TOPIC 3.3 & 3.4): ANIMATED 3-PHASE INDUCTION MOTOR (Ns vs Nr)
  // =========================================================================
  const motorCanvas = document.getElementById('lab-motor-canvas');
  if (motorCanvas) {
    const ctx = motorCanvas.getContext('2d');
    const elFreq = document.getElementById('mot-freq');
    const elPoles = document.getElementById('mot-poles');
    const elSlip = document.getElementById('mot-slip');
    const elInfo = document.getElementById('lab-motor-info');

    let statorAngle = 0;
    let rotorAngle = 0;
    let lastTs = performance.now();

    function animateMotor(ts) {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      const f = Math.max(5, parseFloat(elFreq.value) || 50);
      const P = parseInt(elPoles.value, 10) || 4;
      const slipPct = Math.max(0, Math.min(30, parseFloat(elSlip.value) || 5));
      const s = slipPct / 100;

      const Ns = (120 * f) / P;
      const Nr = Ns * (1 - s);
      const fr = s * f;

      // Visual angular speed scaled comfortably for human eye
      const omegaVis = (Ns / 1500) * 2.6; // rad/s visual
      statorAngle = (statorAngle + omegaVis * dt) % (Math.PI * 2);
      rotorAngle = (rotorAngle + omegaVis * (1 - s) * dt) % (Math.PI * 2);

      const W = motorCanvas.width, H = motorCanvas.height;
      const cx = W / 2, cy = H / 2;

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, W, H);

      // Outer Stator
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(cx, cy, 108, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Rotating Stator Field Vector (Blue)
      const sx = cx + Math.cos(statorAngle) * 95;
      const sy = cy + Math.sin(statorAngle) * 95;
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(sx, sy); ctx.stroke();
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath(); ctx.arc(sx, sy, 8, 0, Math.PI * 2); ctx.fill();

      // Inner Rotor (Squirrel Cage)
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#E0A526';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy, 64, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Rotor bars rotating at Nr
      for (let b = 0; b < 8; b++) {
        const a = rotorAngle + (b * Math.PI) / 4;
        ctx.fillStyle = b === 0 ? '#EF4444' : '#E0A526';
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * 52, cy + Math.sin(a) * 52, b === 0 ? 7 : 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      // Shaft center
      ctx.fillStyle = '#CBD5E1';
      ctx.beginPath(); ctx.arc(cx, cy, 14, 0, Math.PI * 2); ctx.fill();

      // Labels
      ctx.font = 'bold 13px "Segoe UI", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#38BDF8'; ctx.fillText(`● Stator Rotating Field: Ns = ${Ns.toFixed(0)} rpm`, 18, 28);
      ctx.fillStyle = '#EF4444'; ctx.fillText(`● Rotor Bar Marker: Nr = ${Nr.toFixed(0)} rpm`, 18, 50);
      ctx.fillStyle = '#E0A526'; ctx.fillText(`Slip = ${slipPct.toFixed(1)}%  |  fr = ${fr.toFixed(2)} Hz`, 18, H - 16);

      elInfo.innerHTML = `<strong>Live Speed Observation:</strong> Watch the <span style="color:#1F5FA8;font-weight:700;">Blue Stator Field (${Ns.toFixed(0)} rpm)</span> continuously overtake the <span style="color:#C92A2A;font-weight:700;">Red Rotor Marker (${Nr.toFixed(0)} rpm)</span>. Increasing slip increases relative cutting speed & rotor frequency (<em>f<sub>r</sub></em> = ${fr.toFixed(2)} Hz).`;

      requestAnimationFrame(animateMotor);
    }
    requestAnimationFrame(animateMotor);
  }

  // =========================================================================
  // LAB 7 (TOPIC 4.2.3c): INTERACTIVE H-BRIDGE FORWARD/REVERSE/SHORT LAB
  // =========================================================================
  const hbBtns = document.querySelectorAll('.hb-sw-btn');
  if (hbBtns.length === 4) {
    const state = { Q1: false, Q2: false, Q3: false, Q4: false };
    const statusBox = document.getElementById('hb-status');
    const motorGlyph = document.getElementById('hb-motor-icon');

    function updateHBridge() {
      ['Q1', 'Q2', 'Q3', 'Q4'].forEach(q => {
        const b = document.getElementById('btn-' + q);
        if (b) {
          b.textContent = `${q}: ${state[q] ? 'ON' : 'OFF'}`;
          b.classList.toggle('high', state[q]);
        }
      });

      const shortLeft = state.Q1 && state.Q3;
      const shortRight = state.Q2 && state.Q4;

      if (shortLeft || shortRight) {
        motorGlyph.style.animation = 'none';
        motorGlyph.textContent = '💥';
        statusBox.style.background = '#FEE2E2';
        statusBox.style.color = '#991B1B';
        statusBox.innerHTML = '⚠️ <strong>DANGER: SHOOT-THROUGH SHORT CIRCUIT!</strong> Turning on same-side transistors (Q1+Q3 or Q2+Q4) shorts +V<sub>cc</sub> directly to GND and destroys the MOSFETs/BJTs!';
      } else if (state.Q1 && state.Q4) {
        motorGlyph.textContent = '⚙️';
        motorGlyph.style.animation = 'spinCW 1s linear infinite';
        statusBox.style.background = '#DCFCE7';
        statusBox.style.color = '#166534';
        statusBox.innerHTML = '🟢 <strong>FORWARD ROTATION (Clockwise):</strong> Diagonal pair <strong>Q1 + Q4 ON</strong> drives current Left &rarr; Right through the DC motor.';
      } else if (state.Q2 && state.Q3) {
        motorGlyph.textContent = '⚙️';
        motorGlyph.style.animation = 'spinCCW 1s linear infinite';
        statusBox.style.background = '#DBEAFE';
        statusBox.style.color = '#1E40AF';
        statusBox.innerHTML = '🔵 <strong>REVERSE ROTATION (Counter-Clockwise):</strong> Diagonal pair <strong>Q2 + Q3 ON</strong> drives current Right &rarr; Left through the DC motor.';
      } else if ((state.Q1 && state.Q2) || (state.Q3 && state.Q4)) {
        motorGlyph.style.animation = 'none';
        motorGlyph.textContent = '🛑';
        statusBox.style.background = '#FEF3C7';
        statusBox.style.color = '#92400E';
        statusBox.innerHTML = '🟡 <strong>DYNAMIC BRAKING:</strong> Both motor terminals are tied to the same rail, dissipating back-EMF to brake the rotor quickly.';
      } else {
        motorGlyph.style.animation = 'none';
        motorGlyph.textContent = '⏸️';
        statusBox.style.background = '#F1F5F9';
        statusBox.style.color = '#334155';
        statusBox.innerHTML = '⚪ <strong>COAST / STOP:</strong> No complete current path through the motor. Click <em>Forward (Q1+Q4)</em> or <em>Reverse (Q2+Q3)</em>.';
      }
    }

    hbBtns.forEach(b => {
      b.addEventListener('click', () => {
        const q = b.getAttribute('data-q');
        state[q] = !state[q];
        updateHBridge();
      });
    });

    document.querySelectorAll('.hb-preset').forEach(p => {
      p.addEventListener('click', () => {
        const mode = p.getAttribute('data-preset');
        state.Q1 = mode === 'fwd' || mode === 'short';
        state.Q4 = mode === 'fwd';
        state.Q2 = mode === 'rev';
        state.Q3 = mode === 'rev' || mode === 'short';
        updateHBridge();
      });
    });

    // Inject spin keyframes once
    if (!document.getElementById('hb-spin-style')) {
      const st = document.createElement('style');
      st.id = 'hb-spin-style';
      st.textContent = '@keyframes spinCW { from { transform: rotate(0deg); } to { transform: rotate(360deg); } } @keyframes spinCCW { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }';
      document.head.appendChild(st);
    }
    updateHBridge();
  }

  // =========================================================================
  // LAB 8 (TOPIC 1.1 & TOPIC 5.2/5.3): TWO-WAY INTERACTIVE RESISTOR COLOUR CODE LAB
  // =========================================================================
  document.querySelectorAll('[data-res-lab]').forEach(root => {
    const prefix = root.dataset.resLab || 'reslab';
    const COLOR_HEX = {
      black: '#111827', brown: '#78350F', red: '#DC2626', orange: '#EA580C',
      yellow: '#EAB308', green: '#16A34A', blue: '#2563EB', violet: '#7C3AED',
      grey: '#6B7280', white: '#F8FAFC', gold: '#C9A227', silver: '#94A3B8'
    };
    const COLOR_NAME = {
      black: 'Black', brown: 'Brown', red: 'Red', orange: 'Orange',
      yellow: 'Yellow', green: 'Green', blue: 'Blue', violet: 'Violet',
      grey: 'Grey', white: 'White', gold: 'Gold', silver: 'Silver'
    };
    const DIGIT_COLORS = ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'grey', 'white'];
    const MULT_MAP = {
      '-2': 'silver', '-1': 'gold', '0': 'black', '1': 'brown', '2': 'red',
      '3': 'orange', '4': 'yellow', '5': 'green', '6': 'blue', '7': 'violet'
    };
    const MULT_KEYS = [-2, -1, 0, 1, 2, 3, 4, 5, 6, 7];
    const TOL_MAP = {
      '1': 'brown', '2': 'red', '0.5': 'green', '0.25': 'blue',
      '0.1': 'violet', '0.05': 'grey', '5': 'gold', '10': 'silver'
    };
    const TOL_KEYS = [1, 2, 0.5, 0.25, 0.1, 0.05, 5, 10];

    const state = { mode: 4, b1: 1, b2: 0, b3: 0, mult: 2, tol: 5 };

    const bodyPath = root.querySelector('.res-body-path');
    const svgB1 = root.querySelector('.res-svg-b1');
    const svgB2 = root.querySelector('.res-svg-b2');
    const svgB3 = root.querySelector('.res-svg-b3');
    const svgMult = root.querySelector('.res-svg-mult');
    const svgTol = root.querySelector('.res-svg-tol');
    const lblB1 = root.querySelector('.res-lbl-b1');
    const lblB2 = root.querySelector('.res-lbl-b2');
    const lblB3 = root.querySelector('.res-lbl-b3');
    const lblMult = root.querySelector('.res-lbl-mult');
    const lblTol = root.querySelector('.res-lbl-tol');

    const outNominal = root.querySelector('.res-out-nominal');
    const outOhms = root.querySelector('.res-out-ohms');
    const outRange = root.querySelector('.res-out-range');
    const workingBox = root.querySelector('.res-working-box');
    const inpNum = root.querySelector('.res-val-num');
    const inpUnit = root.querySelector('.res-val-unit');
    const inpTol = root.querySelector('.res-val-tol');
    const valMsg = root.querySelector('.res-val-msg');

    function fmtOhms(val) {
      if (val >= 1e6) return (val / 1e6).toFixed(val % 1e6 === 0 ? 2 : 3).replace(/\.?0+$/, '') + ' MΩ';
      if (val >= 1e3) return (val / 1e3).toFixed(val % 1e3 === 0 ? 2 : 3).replace(/\.?0+$/, '') + ' kΩ';
      if (val >= 1) return (Math.round(val * 100) / 100).toLocaleString('en-US') + ' Ω';
      return (Math.round(val * 1000) / 1000) + ' Ω';
    }

    function fmtMultExp(m) {
      return m < 0 ? `10<sup>&minus;${Math.abs(m)}</sup>` : `10<sup>${m}</sup>`;
    }

    function fmtMultPlain(m) {
      const sup = { '-2': '⁻²', '-1': '⁻¹', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷' };
      return '×10' + (sup[String(m)] || m);
    }

    function syncValueInputsFromOhms(ohms) {
      if (!inpNum || !inpUnit) return;
      if (ohms >= 1e6) {
        inpUnit.value = '1000000';
        inpNum.value = Number((ohms / 1e6).toPrecision(4));
      } else if (ohms >= 1e3) {
        inpUnit.value = '1000';
        inpNum.value = Number((ohms / 1e3).toPrecision(4));
      } else {
        inpUnit.value = '1';
        inpNum.value = Number(ohms.toPrecision(4));
      }
      if (inpTol && [...inpTol.options].some(o => parseFloat(o.value) === state.tol)) {
        inpTol.value = String(state.tol);
      }
    }

    function render(syncInputs) {
      const is5 = state.mode === 5;
      root.querySelectorAll('.res-band3-col').forEach(el => el.classList.toggle('hidden-col', !is5));
      root.querySelectorAll('.res-mode-btn').forEach(btn => btn.classList.toggle('active', parseInt(btn.dataset.mode, 10) === state.mode));

      if (bodyPath) {
        bodyPath.setAttribute('fill', `url(#${prefix}-body${is5 ? '5' : '4'})`);
        bodyPath.setAttribute('stroke', is5 ? '#1E3A8A' : '#78350F');
      }
      if (is5) {
        svgB1.setAttribute('x', '146'); lblB1.setAttribute('x', '157');
        svgB2.setAttribute('x', '200'); lblB2.setAttribute('x', '211');
        svgB3.style.display = ''; svgB3.setAttribute('x', '250');
        lblB3.style.display = ''; lblB3.setAttribute('x', '261');
        svgMult.setAttribute('x', '300'); lblMult.setAttribute('x', '311');
      } else {
        svgB1.setAttribute('x', '150'); lblB1.setAttribute('x', '161');
        svgB2.setAttribute('x', '208'); lblB2.setAttribute('x', '219');
        svgB3.style.display = 'none'; lblB3.style.display = 'none';
        svgMult.setAttribute('x', '266'); lblMult.setAttribute('x', '277');
      }

      const c1 = DIGIT_COLORS[state.b1];
      const c2 = DIGIT_COLORS[state.b2];
      const c3 = DIGIT_COLORS[state.b3];
      const cm = MULT_MAP[String(state.mult)] || 'red';
      const ct = TOL_MAP[String(state.tol)] || 'gold';

      svgB1.setAttribute('fill', COLOR_HEX[c1]);
      svgB2.setAttribute('fill', COLOR_HEX[c2]);
      svgB3.setAttribute('fill', COLOR_HEX[c3]);
      svgMult.setAttribute('fill', COLOR_HEX[cm]);
      svgTol.setAttribute('fill', COLOR_HEX[ct]);

      lblB1.textContent = `1st: ${state.b1}`;
      lblB2.textContent = `2nd: ${state.b2}`;
      lblB3.textContent = `3rd: ${state.b3}`;
      lblMult.textContent = `Mult: ${fmtMultPlain(state.mult)}`;
      lblTol.textContent = `Tol: ±${state.tol}%`;

      root.querySelectorAll('.res-pick-btn').forEach(btn => {
        const b = btn.dataset.band;
        const v = parseFloat(btn.dataset.val);
        const active = (b === 'b1' && v === state.b1) ||
                       (b === 'b2' && v === state.b2) ||
                       (b === 'b3' && is5 && v === state.b3) ||
                       (b === 'mult' && v === state.mult) ||
                       (b === 'tol' && v === state.tol);
        btn.classList.toggle('active', active);
      });

      const digits = is5 ? (state.b1 * 100 + state.b2 * 10 + state.b3) : (state.b1 * 10 + state.b2);
      const multVal = Math.pow(10, state.mult);
      const ohms = digits * multVal;
      const tolFrac = state.tol / 100;
      const minV = ohms * (1 - tolFrac);
      const maxV = ohms * (1 + tolFrac);

      outNominal.textContent = `${fmtOhms(ohms)} ±${state.tol}%`;
      outOhms.textContent = (ohms >= 1 ? (Math.round(ohms * 100) / 100).toLocaleString('en-US') : ohms.toFixed(3)) + ' Ω';
      outRange.textContent = `${fmtOhms(minV)} – ${fmtOhms(maxV)}`;

      if (syncInputs) syncValueInputsFromOhms(ohms);

      const bandNames = is5
        ? `${COLOR_NAME[c1]} (${state.b1}) – ${COLOR_NAME[c2]} (${state.b2}) – ${COLOR_NAME[c3]} (${state.b3}) – ${COLOR_NAME[cm]} (&times;${fmtMultExp(state.mult)}) – ${COLOR_NAME[ct]} (&plusmn;${state.tol}%)`
        : `${COLOR_NAME[c1]} (${state.b1}) – ${COLOR_NAME[c2]} (${state.b2}) – ${COLOR_NAME[cm]} (&times;${fmtMultExp(state.mult)}) – ${COLOR_NAME[ct]} (&plusmn;${state.tol}%)`;

      const formulaLine = is5
        ? 'R = (Band 1 &middot; Band 2 &middot; Band 3) &times; Multiplier'
        : 'R = (Band 1 &middot; Band 2) &times; Multiplier';

      if (workingBox) {
        workingBox.innerHTML = `
          <div class="calc-step" style="margin-bottom:0.25rem;">
            <div class="calc-step-head">Step-by-Step Decoding (${state.mode}-Band Code: ${bandNames})</div>
            <div class="calc-step-note">Read digits from left to right, multiply by the power of ten, then apply the tolerance band.</div>
            <div class="calc-lines">
              <div class="calc-line">${formulaLine}</div>
              <div class="calc-line">R = ${digits} &times; ${fmtMultExp(state.mult)} &Omega;</div>
              <div class="calc-line calc-ans">R = ${fmtOhms(ohms)} &plusmn;${state.tol}% &nbsp;(Acceptable DMM Range: ${fmtOhms(minV)} to ${fmtOhms(maxV)})</div>
            </div>
          </div>`;
      }
    }

    function applyOhmsValue(rawOhms, tolOverride) {
      if (!isFinite(rawOhms) || rawOhms <= 0) {
        if (valMsg) valMsg.textContent = 'Please enter a positive resistance value (e.g., 220 Ω, 4.7 kΩ, 1 MΩ).';
        return;
      }
      if (tolOverride !== undefined && isFinite(tolOverride)) state.tol = tolOverride;
      const is5 = state.mode === 5;
      const sigDigits = is5 ? 3 : 2;
      const minBase = is5 ? 100 : 10;
      const maxBase = is5 ? 999 : 99;

      let exp = Math.floor(Math.log10(rawOhms)) - (sigDigits - 1);
      let mant = Math.round(rawOhms / Math.pow(10, exp));
      if (mant > maxBase) { mant = Math.round(mant / 10); exp += 1; }
      if (mant < minBase) { mant *= 10; exp -= 1; }

      let clampedNote = '';
      if (exp < -2) { exp = -2; mant = minBase; clampedNote = 'Minimum representable colour code reached.'; }
      if (exp > 7) { exp = 7; mant = maxBase; clampedNote = 'Maximum representable colour code reached.'; }

      if (is5) {
        state.b1 = Math.floor(mant / 100);
        state.b2 = Math.floor((mant % 100) / 10);
        state.b3 = mant % 10;
      } else {
        state.b1 = Math.floor(mant / 10);
        state.b2 = mant % 10;
      }
      state.mult = exp;

      const actualOhms = mant * Math.pow(10, exp);
      const diffPct = Math.abs(actualOhms - rawOhms) / rawOhms * 100;
      if (valMsg) {
        if (clampedNote) {
          valMsg.textContent = clampedNote;
        } else if (diffPct > 0.2) {
          valMsg.textContent = `Note: ${fmtOhms(rawOhms)} rounded to nearest ${state.mode}-band code (${fmtOhms(actualOhms)}). Switch to 5-Band for 3 significant digits!`;
        } else {
          valMsg.textContent = '';
        }
      }
      render(false);
    }

    root.querySelectorAll('.res-mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const newMode = parseInt(btn.dataset.mode, 10);
        if (newMode === state.mode) return;
        const curOhms = (state.mode === 5 ? (state.b1 * 100 + state.b2 * 10 + state.b3) : (state.b1 * 10 + state.b2)) * Math.pow(10, state.mult);
        state.mode = newMode;
        if (newMode === 5 && state.tol === 5) state.tol = 1;
        if (newMode === 4 && state.tol === 1) state.tol = 5;
        applyOhmsValue(curOhms);
        syncValueInputsFromOhms(curOhms);
      });
    });

    root.querySelectorAll('.res-pick-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const band = btn.dataset.band;
        const val = parseFloat(btn.dataset.val);
        state[band] = val;
        if (valMsg) valMsg.textContent = '';
        render(true);
      });
    });

    svgB1.addEventListener('click', () => { state.b1 = (state.b1 % 9) + 1; if (valMsg) valMsg.textContent = ''; render(true); });
    svgB2.addEventListener('click', () => { state.b2 = (state.b2 + 1) % 10; if (valMsg) valMsg.textContent = ''; render(true); });
    svgB3.addEventListener('click', () => { state.b3 = (state.b3 + 1) % 10; if (valMsg) valMsg.textContent = ''; render(true); });
    svgMult.addEventListener('click', () => {
      const idx = MULT_KEYS.indexOf(state.mult);
      state.mult = MULT_KEYS[(idx + 1) % MULT_KEYS.length];
      if (valMsg) valMsg.textContent = '';
      render(true);
    });
    svgTol.addEventListener('click', () => {
      const idx = TOL_KEYS.indexOf(state.tol);
      state.tol = TOL_KEYS[(idx + 1) % TOL_KEYS.length];
      if (valMsg) valMsg.textContent = '';
      render(true);
    });

    const applyBtn = root.querySelector('.res-apply-val');
    const triggerApply = () => {
      const num = parseFloat(inpNum.value);
      const unit = parseFloat(inpUnit.value) || 1;
      const tol = parseFloat(inpTol.value);
      applyOhmsValue(num * unit, tol);
    };
    if (applyBtn) applyBtn.addEventListener('click', triggerApply);
    if (inpNum) inpNum.addEventListener('keydown', e => { if (e.key === 'Enter') triggerApply(); });
    if (inpUnit) inpUnit.addEventListener('change', triggerApply);
    if (inpTol) inpTol.addEventListener('change', triggerApply);

    root.querySelectorAll('.res-preset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const ohms = parseFloat(btn.dataset.ohms);
        applyOhmsValue(ohms);
        syncValueInputsFromOhms(ohms);
      });
    });

    render(true);
  });

  // =========================================================================
  // CAPACITOR CODE & COMPONENT SIMULATOR (CERAMIC EIA 3-DIGIT & ELECTROLYTIC)
  // =========================================================================
  document.querySelectorAll('.cap-lab-root').forEach(root => {
    const TOL_PCT = { F: 1, G: 2, J: 5, K: 10, M: 20 };
    const state = { mode: 'ceramic', d1: 1, d2: 0, mult: 4, tol: 'K', elUf: 100, elVolt: 25 };

    const svgCer = root.querySelector('.cap-svg-ceramic');
    const svgEl = root.querySelector('.cap-svg-electro');
    const discCode = root.querySelector('.cap-disc-code');
    const elValTxt = root.querySelector('.cap-el-val');
    const elVoltTxt = root.querySelector('.cap-el-volt');

    const outCode = root.querySelector('.cap-out-code');
    const outCodeSub = root.querySelector('.cap-out-code-sub');
    const outMain = root.querySelector('.cap-out-main');
    const outExtra = root.querySelector('.cap-out-extra');
    const outExtraSub = root.querySelector('.cap-out-extra-sub');
    const workingBox = root.querySelector('.cap-working-box');
    const tableWrap = root.querySelector('.cap-table-wrap');
    const voltWrap = root.querySelector('.cap-volt-wrap');
    const presetsCer = root.querySelector('.cap-presets-ceramic');
    const presetsEl = root.querySelector('.cap-presets-electro');

    const inpNum = root.querySelector('.cap-val-num');
    const inpUnit = root.querySelector('.cap-val-unit');
    const inpVolt = root.querySelector('.cap-val-volt');
    const valMsg = root.querySelector('.cap-val-msg');

    function fmtCap(pf) {
      if (pf >= 1e6) {
        const uf = pf / 1e6;
        return (Math.round(uf * 1000) / 1000).toLocaleString('en-US') + ' µF';
      }
      if (pf >= 1e3) {
        const nf = pf / 1e3;
        return (Math.round(nf * 1000) / 1000).toLocaleString('en-US') + ' nF';
      }
      return (Math.round(pf * 100) / 100).toLocaleString('en-US') + ' pF';
    }

    function syncCapInputs(pf) {
      if (!inpNum || !inpUnit) return;
      if (state.mode === 'electro') {
        inpUnit.value = '1000000';
        inpNum.value = state.elUf;
        if (inpVolt) inpVolt.value = String(state.elVolt);
        return;
      }
      if (pf >= 1e6) {
        inpUnit.value = '1000000';
        inpNum.value = Number((pf / 1e6).toPrecision(4));
      } else if (pf >= 1e3) {
        inpUnit.value = '1000';
        inpNum.value = Number((pf / 1e3).toPrecision(4));
      } else {
        inpUnit.value = '1';
        inpNum.value = Number(pf.toPrecision(4));
      }
    }

    function render(syncInputs) {
      const isEl = state.mode === 'electro';
      root.querySelectorAll('.cap-mode-btn').forEach(b => b.classList.toggle('active', b.dataset.mode === state.mode));
      if (svgCer) svgCer.style.display = isEl ? 'none' : 'block';
      if (svgEl) svgEl.style.display = isEl ? 'block' : 'none';
      if (tableWrap) tableWrap.style.display = isEl ? 'none' : '';
      if (voltWrap) voltWrap.style.display = isEl ? '' : 'none';
      if (presetsCer) presetsCer.style.display = isEl ? 'none' : 'flex';
      if (presetsEl) presetsEl.style.display = isEl ? 'flex' : 'none';

      if (isEl) {
        const uf = state.elUf;
        const v = state.elVolt;
        const farads = uf * 1e-6;
        const energyMj = 0.5 * farads * v * v * 1000;
        const nf = uf * 1000;

        if (elValTxt) elValTxt.textContent = `${uf.toLocaleString('en-US')} µF`;
        if (elVoltTxt) elVoltTxt.textContent = `${v} V DC`;
        outCode.textContent = `${uf.toLocaleString('en-US')} µF / ${v} V`;
        outCodeSub.textContent = 'Direct Polarised Sleeve Marking';
        outMain.textContent = uf >= 1000 ? `${(uf / 1000).toFixed(2).replace(/\.?0+$/, '')} mF (${uf.toLocaleString('en-US')} µF)` : `${uf} µF (${nf.toLocaleString('en-US')} nF)`;
        outExtra.textContent = `W_C = ${energyMj.toFixed(2)} mJ`;
        outExtraSub.textContent = `Max Stored Energy at ${v} V DC`;

        if (syncInputs) syncCapInputs(uf * 1e6);

        if (workingBox) {
          workingBox.innerHTML = `
            <div class="calc-step" style="margin-bottom:0.25rem;">
              <div class="calc-step-head">Step-by-Step Electrolytic Rating &amp; Stored Energy (C = ${uf} &mu;F, V = ${v} V)</div>
              <div class="calc-step-note">Convert &mu;F to Farads (&times;10<sup>&minus;6</sup> F) before calculating stored electrostatic energy. Never reverse + and &minus; polarity!</div>
              <div class="calc-lines">
                <div class="calc-line">C = ${uf} &mu;F = ${uf} &times; 10<sup>&minus;6</sup> F</div>
                <div class="calc-line">W<sub>C</sub> = &frac12; &times; C &times; V<sup>2</sup></div>
                <div class="calc-line">W<sub>C</sub> = 0.5 &times; (${uf} &times; 10<sup>&minus;6</sup> F) &times; (${v} V)<sup>2</sup></div>
                <div class="calc-line calc-ans">W<sub>C</sub> = ${(energyMj / 1000).toFixed(4)} J = ${energyMj.toFixed(2)} mJ</div>
              </div>
            </div>`;
        }
        return;
      }

      // Ceramic 3-digit EIA mode
      const codeStr = `${state.d1}${state.d2}${state.mult}${state.tol}`;
      const baseNum = state.d1 * 10 + state.d2;
      const pf = baseNum * Math.pow(10, state.mult);
      const nf = pf / 1000;
      const uf = pf / 1e6;
      const tolPct = TOL_PCT[state.tol] || 10;

      if (discCode) discCode.textContent = codeStr;
      outCode.textContent = codeStr;
      outCodeSub.textContent = 'Printed Ceramic EIA Code';
      const secUnit = pf >= 1e5 ? ` (${(Math.round(uf * 10000) / 10000)} µF)` : (pf >= 1e3 ? ` (${(Math.round(nf * 100) / 100)} nF)` : '');
      outMain.textContent = fmtCap(pf) + (pf >= 1e5 && pf < 1e6 ? secUnit : '');
      outExtra.textContent = `${pf.toLocaleString('en-US')} pF ±${tolPct}%`;
      outExtraSub.textContent = 'Base Picofarads (pF) & Tolerance';

      root.querySelectorAll('.cap-pick-btn').forEach(btn => {
        const part = btn.dataset.part;
        const v = btn.dataset.val;
        const active = (part === 'd1' && parseInt(v, 10) === state.d1) ||
                       (part === 'd2' && parseInt(v, 10) === state.d2) ||
                       (part === 'mult' && parseInt(v, 10) === state.mult) ||
                       (part === 'tol' && v === state.tol);
        btn.classList.toggle('active', active);
      });

      if (syncInputs) syncCapInputs(pf);

      if (workingBox) {
        workingBox.innerHTML = `
          <div class="calc-step" style="margin-bottom:0.25rem;">
            <div class="calc-step-head">Step-by-Step EIA 3-Digit Decoding (Code: ${codeStr})</div>
            <div class="calc-step-note">The first 2 digits form the number, the 3rd digit is the power of ten in picofarads (pF = 10<sup>&minus;12</sup> F), and the letter is tolerance.</div>
            <div class="calc-lines">
              <div class="calc-line">C = (1st &middot; 2nd Digit) &times; 10<sup>3rd Digit</sup> pF</div>
              <div class="calc-line">C = ${baseNum} &times; 10<sup>${state.mult}</sup> pF = ${pf.toLocaleString('en-US')} pF</div>
              <div class="calc-line calc-ans">C = ${nf.toLocaleString('en-US')} nF = ${Number(uf.toPrecision(4))} &mu;F &nbsp;(&plusmn;${tolPct}%)</div>
            </div>
          </div>`;
      }
    }

    function applyCapPf(rawPf) {
      if (!isFinite(rawPf) || rawPf <= 0) {
        if (valMsg) valMsg.textContent = 'Enter a positive capacitance value.';
        return;
      }
      if (state.mode === 'electro') {
        state.elUf = Math.max(0.1, Math.round((rawPf / 1e6) * 100) / 100);
        if (inpVolt) state.elVolt = parseInt(inpVolt.value, 10) || 25;
        if (valMsg) valMsg.textContent = '';
        render(false);
        return;
      }
      let exp = Math.floor(Math.log10(rawPf)) - 1;
      let mant = Math.round(rawPf / Math.pow(10, exp));
      if (mant > 99) { mant = Math.round(mant / 10); exp += 1; }
      if (mant < 10) { mant *= 10; exp -= 1; }
      let note = '';
      if (exp < 0) { exp = 0; mant = 10; note = 'Minimum 3-digit EIA code is 100 (10 pF).'; }
      if (exp > 6) { exp = 6; mant = 99; note = 'Maximum 3-digit ceramic code reached; switch to Electrolytic for large µF values!'; }
      state.d1 = Math.floor(mant / 10);
      state.d2 = mant % 10;
      state.mult = exp;
      if (valMsg) valMsg.textContent = note;
      render(false);
    }

    root.querySelectorAll('.cap-mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.mode = btn.dataset.mode;
        if (valMsg) valMsg.textContent = '';
        render(true);
      });
    });

    root.querySelectorAll('.cap-pick-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = btn.dataset.part;
        state[p] = p === 'tol' ? btn.dataset.val : parseInt(btn.dataset.val, 10);
        if (valMsg) valMsg.textContent = '';
        render(true);
      });
    });

    const applyBtn = root.querySelector('.cap-apply-val');
    const triggerCapApply = () => {
      const num = parseFloat(inpNum.value);
      const unitPf = parseFloat(inpUnit.value) || 1;
      if (inpVolt) state.elVolt = parseInt(inpVolt.value, 10) || 25;
      applyCapPf(num * unitPf);
    };
    if (applyBtn) applyBtn.addEventListener('click', triggerCapApply);
    if (inpNum) inpNum.addEventListener('keydown', e => { if (e.key === 'Enter') triggerCapApply(); });
    if (inpUnit) inpUnit.addEventListener('change', triggerCapApply);
    if (inpVolt) inpVolt.addEventListener('change', triggerCapApply);

    root.querySelectorAll('.cap-preset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const pf = parseFloat(btn.dataset.pf);
        applyCapPf(pf);
        syncCapInputs(pf);
      });
    });
    root.querySelectorAll('.cap-el-preset').forEach(btn => {
      btn.addEventListener('click', () => {
        state.elUf = parseFloat(btn.dataset.uf);
        if (valMsg) valMsg.textContent = '';
        render(true);
      });
    });

    render(true);
  });

  // =========================================================================
  // INDUCTOR READING & WINDING SIMULATOR (DRUM 3-DIGIT, COIL FORMULA & MIL AXIAL)
  // =========================================================================
  document.querySelectorAll('.ind-lab-root').forEach(root => {
    const COLOR_HEX = {
      black: '#111827', brown: '#78350F', red: '#DC2626', orange: '#EA580C',
      yellow: '#EAB308', green: '#16A34A', blue: '#2563EB', violet: '#7C3AED',
      grey: '#6B7280', white: '#F8FAFC', gold: '#C9A227', silver: '#94A3B8'
    };
    const COLOR_NAME = {
      black: 'Black', brown: 'Brown', red: 'Red', orange: 'Orange',
      yellow: 'Yellow', green: 'Green', blue: 'Blue', violet: 'Violet',
      grey: 'Grey', white: 'White', gold: 'Gold', silver: 'Silver'
    };
    const DIGIT_COLORS = ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'grey', 'white'];
    const MULT_MAP = { '-1': 'gold', '0': 'black', '1': 'brown', '2': 'red', '3': 'orange', '4': 'yellow' };
    const MULT_KEYS = [-1, 0, 1, 2, 3, 4];
    const TOL_PCT_MAP = { F: 1, G: 2, J: 5, K: 10, M: 20 };
    const TOL_COLOR_MAP = { '1': 'brown', '2': 'red', '5': 'gold', '10': 'silver' };
    const TOL_NUM_KEYS = [1, 2, 5, 10];
    const CORE_STYLE = {
      '1': { name: 'Air Core', fill: '#E2E8F0', stroke: '#94A3B8' },
      '75': { name: 'Iron Powder Core', fill: '#78716C', stroke: '#44403C' },
      '500': { name: 'Ferrite Core', fill: '#475569', stroke: '#1E293B' },
      '2000': { name: 'Silicon Steel Core', fill: '#334155', stroke: '#0F172A' }
    };

    const state = {
      mode: 'drum', // 'drum' | 'coil' | 'axial'
      d1: 1, d2: 0, mult: 1, tolChar: 'K', // 101K = 100 µH ±10%
      tolPct: 10,
      coilN: 50, coilUr: 500, coilA: 50, coilL: 25
    };

    const svgDrum = root.querySelector('.ind-svg-drum');
    const svgCoil = root.querySelector('.ind-svg-coil');
    const svgAxial = root.querySelector('.ind-svg-axial');
    const drumCodeTxt = root.querySelector('.ind-drum-code');
    const coilCore = root.querySelector('.ind-coil-core');
    const coilWindings = root.querySelector('.ind-coil-windings');
    const coilCaption = root.querySelector('.ind-coil-caption');

    const svgB1 = root.querySelector('.ind-svg-b1');
    const svgB2 = root.querySelector('.ind-svg-b2');
    const svgMult = root.querySelector('.ind-svg-mult');
    const svgTol = root.querySelector('.ind-svg-tol');
    const lblB1 = root.querySelector('.ind-lbl-b1');
    const lblB2 = root.querySelector('.ind-lbl-b2');
    const lblMult = root.querySelector('.ind-lbl-mult');
    const lblTol = root.querySelector('.ind-lbl-tol');

    const outNom = root.querySelector('.ind-out-nominal');
    const outHenry = root.querySelector('.ind-out-henry');
    const outCode = root.querySelector('.ind-out-code');
    const outRange = root.querySelector('.ind-out-range');
    const workingBox = root.querySelector('.ind-working-box');

    const valPanel = root.querySelector('.ind-val-panel');
    const coilPanel = root.querySelector('.ind-coil-panel');
    const drumTableWrap = root.querySelector('.ind-drum-table-wrap');
    const axialTableWrap = root.querySelector('.ind-axial-table-wrap');

    const inpNum = root.querySelector('.ind-val-num');
    const inpUnit = root.querySelector('.ind-val-unit');
    const valMsg = root.querySelector('.ind-val-msg');
    const inpCoilN = root.querySelector('.ind-coil-n');
    const lblCoilN = root.querySelector('.ind-coil-n-lbl');
    const inpCoilUr = root.querySelector('.ind-coil-ur');
    const inpCoilA = root.querySelector('.ind-coil-a');
    const inpCoilL = root.querySelector('.ind-coil-l');

    function fmtInd(uh) {
      if (uh >= 1000) return (Math.round((uh / 1000) * 1000) / 1000).toLocaleString('en-US') + ' mH';
      return (Math.round(uh * 100) / 100).toLocaleString('en-US') + ' µH';
    }

    function fmtMultExp(m) {
      return m < 0 ? `10<sup>&minus;${Math.abs(m)}</sup>` : `10<sup>${m}</sup>`;
    }

    function fmtMultPlain(m) {
      const sup = { '-1': '⁻¹', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴' };
      return '×10' + (sup[String(m)] || m);
    }

    function getDrumCode() {
      if (state.mult === -1) return `${state.d1}R${state.d2}${state.tolChar}`;
      return `${state.d1}${state.d2}${state.mult}${state.tolChar}`;
    }

    function drawSolenoidCoil(N, ur, A, l) {
      if (!coilWindings || !coilCore) return;
      const cs = CORE_STYLE[String(ur)] || CORE_STYLE['500'];
      coilCore.setAttribute('fill', cs.fill);
      coilCore.setAttribute('stroke', cs.stroke);
      // Draw 6 to 22 visible copper loops proportional to N
      const loops = Math.max(6, Math.min(22, Math.round(N / 9) + 4));
      const xStart = 128, xEnd = 412;
      const step = (xEnd - xStart) / loops;
      const parts = [];
      // Left & right copper leads
      parts.push(`<polyline points="68,108 128,108 128,96" fill="none" stroke="#C2410C" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`);
      parts.push(`<polyline points="${xEnd},96 ${xEnd},108 472,108" fill="none" stroke="#C2410C" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`);
      for (let i = 0; i < loops; i++) {
        const x = xStart + i * step;
        parts.push(`<path d="M ${x.toFixed(1)},42 C ${(x + step * 0.25).toFixed(1)},26 ${(x + step * 0.75).toFixed(1)},26 ${(x + step).toFixed(1)},42 L ${(x + step * 0.85).toFixed(1)},98 C ${(x + step * 0.65).toFixed(1)},112 ${(x + step * 0.2).toFixed(1)},112 ${(x).toFixed(1)},98 Z" fill="none" stroke="#EA580C" stroke-width="3.6" stroke-linejoin="round"/>`);
        parts.push(`<line x1="${(x + step * 0.12).toFixed(1)}" y1="43" x2="${(x + step * 0.72).toFixed(1)}" y2="97" stroke="#FDBA74" stroke-width="1.2" opacity="0.7"/>`);
      }
      coilWindings.innerHTML = parts.join('');
      if (coilCaption) {
        coilCaption.textContent = `N = ${N} turns  |  ${cs.name} (μr = ${ur})  |  A = ${A} mm²  |  l = ${l} mm`;
      }
    }

    function syncIndInputs(uh) {
      if (!inpNum || !inpUnit) return;
      if (uh >= 1000) {
        inpUnit.value = '1000';
        inpNum.value = Number((uh / 1000).toPrecision(4));
      } else {
        inpUnit.value = '1';
        inpNum.value = Number(uh.toPrecision(4));
      }
    }

    function render(syncInputs) {
      const m = state.mode;
      root.querySelectorAll('.ind-mode-btn').forEach(b => b.classList.toggle('active', b.dataset.mode === m));
      if (svgDrum) svgDrum.style.display = m === 'drum' ? 'block' : 'none';
      if (svgCoil) svgCoil.style.display = m === 'coil' ? 'block' : 'none';
      if (svgAxial) svgAxial.style.display = m === 'axial' ? 'block' : 'none';
      if (valPanel) valPanel.style.display = m === 'coil' ? 'none' : '';
      if (coilPanel) coilPanel.style.display = m === 'coil' ? '' : 'none';
      if (drumTableWrap) drumTableWrap.style.display = m === 'drum' ? '' : 'none';
      if (axialTableWrap) axialTableWrap.style.display = m === 'axial' ? '' : 'none';

      if (m === 'coil') {
        const N = state.coilN;
        const ur = state.coilUr;
        const A_mm2 = state.coilA;
        const l_mm = state.coilL;
        const mu0 = 4 * Math.PI * 1e-7;
        const A_m2 = A_mm2 * 1e-6;
        const l_m = l_mm * 1e-3;
        const L_H = (mu0 * ur * N * N * A_m2) / l_m;
        const L_uH = L_H * 1e6;
        const L_mH = L_H * 1e3;
        const XL50 = 2 * Math.PI * 50 * L_H;

        drawSolenoidCoil(N, ur, A_mm2, l_mm);
        outNom.textContent = fmtInd(L_uH);
        outHenry.innerHTML = `${Number(L_mH.toPrecision(3))} mH (${L_H.toExponential(2).replace('e', ' &times; 10<sup>').replace('+', '')}</sup> H)`;
        outCode.textContent = `X_L (50 Hz) = ${XL50.toFixed(2)} Ω`;
        outRange.textContent = `N² Scaling: Doubling turns N quadruples L (4×)!`;

        if (workingBox) {
          workingBox.innerHTML = `
            <div class="calc-step" style="margin-bottom:0.25rem;">
              <div class="calc-step-head">Step-by-Step Physical Coil Inductance (L = &mu;<sub>0</sub> &mu;<sub>r</sub> N<sup>2</sup> A / l)</div>
              <div class="calc-step-note">Convert cross-sectional area mm<sup>2</sup> &rarr; m<sup>2</sup> (&times;10<sup>&minus;6</sup>) and length mm &rarr; m (&times;10<sup>&minus;3</sup>) first.</div>
              <div class="calc-lines">
                <div class="calc-line">A = ${A_mm2} mm<sup>2</sup> = ${A_mm2} &times; 10<sup>&minus;6</sup> m<sup>2</sup> &nbsp;|&nbsp; l = ${l_mm} mm = ${l_mm} &times; 10<sup>&minus;3</sup> m</div>
                <div class="calc-line">L = (&mu;<sub>0</sub> &times; &mu;<sub>r</sub> &times; N<sup>2</sup> &times; A) / l</div>
                <div class="calc-line">L = (4&pi; &times; 10<sup>&minus;7</sup> H/m &times; ${ur} &times; ${N}<sup>2</sup> &times; ${A_mm2} &times; 10<sup>&minus;6</sup> m<sup>2</sup>) / (${l_mm} &times; 10<sup>&minus;3</sup> m)</div>
                <div class="calc-line calc-ans">L = ${L_H.toExponential(3).replace('e', ' &times; 10<sup>').replace('+', '')}</sup> H = ${fmtInd(L_uH)}</div>
              </div>
            </div>`;
        }
        return;
      }

      // Drum 3-Digit OR Axial MIL-Spec modes
      const isDecimalR = state.mult === -1;
      const digits = state.d1 * 10 + state.d2;
      const uh = isDecimalR ? (state.d1 + state.d2 / 10) : (digits * Math.pow(10, state.mult));
      const mh = uh / 1000;
      const henry = uh * 1e-6;
      const tolPct = m === 'drum' ? (TOL_PCT_MAP[state.tolChar] || 10) : state.tolPct;
      const minUh = uh * (1 - tolPct / 100);
      const maxUh = uh * (1 + tolPct / 100);
      const codeStr = getDrumCode();

      if (drumCodeTxt) drumCodeTxt.textContent = codeStr;
      outNom.textContent = `${fmtInd(uh)} ±${tolPct}%`;
      outHenry.innerHTML = `${Number(mh.toPrecision(3))} mH (${henry.toExponential(2).replace('e', ' &times; 10<sup>').replace('+', '')}</sup> H)`;
      outCode.textContent = `Printed Code: ${codeStr}`;
      outRange.textContent = `Lab Range: ${fmtInd(minUh)} – ${fmtInd(maxUh)}`;

      if (syncInputs) syncIndInputs(uh);

      // Update Axial SVG bands (if mult === -1, Band 2 = Gold decimal point & Band 3 = 2nd digit!)
      const c1 = DIGIT_COLORS[state.d1];
      const c2 = isDecimalR ? 'gold' : DIGIT_COLORS[state.d2];
      const cm = isDecimalR ? DIGIT_COLORS[state.d2] : (MULT_MAP[String(state.mult)] || 'brown');
      const ct = TOL_COLOR_MAP[String(state.tolPct)] || 'silver';
      if (svgB1) svgB1.setAttribute('fill', COLOR_HEX[c1]);
      if (svgB2) svgB2.setAttribute('fill', COLOR_HEX[c2]);
      if (svgMult) svgMult.setAttribute('fill', COLOR_HEX[cm]);
      if (svgTol) svgTol.setAttribute('fill', COLOR_HEX[ct]);
      if (lblB1) lblB1.textContent = `1st: ${state.d1}`;
      if (lblB2) lblB2.textContent = isDecimalR ? 'Dec: (.)' : `2nd: ${state.d2}`;
      if (lblMult) lblMult.textContent = isDecimalR ? `2nd: ${state.d2}` : `Mult: ${fmtMultPlain(state.mult)}`;
      if (lblTol) lblTol.textContent = `Tol: ±${state.tolPct}%`;

      // Highlight active cells in Drum table
      root.querySelectorAll('.ind-code-btn').forEach(btn => {
        const p = btn.dataset.part;
        const v = btn.dataset.val;
        const active = (p === 'd1' && parseInt(v, 10) === state.d1) ||
                       (p === 'd2' && ((isDecimalR && v === 'R') || (!isDecimalR && parseInt(v, 10) === state.d2))) ||
                       (p === 'mult' && parseInt(v, 10) === state.mult) ||
                       (p === 'tol' && v === state.tolChar);
        btn.classList.toggle('active', active);
      });

      // Highlight active cells in Axial table
      root.querySelectorAll('.ind-ax-btn').forEach(btn => {
        const b = btn.dataset.band;
        const v = btn.dataset.val;
        const active = (b === 'b1' && parseInt(v, 10) === state.d1) ||
                       (b === 'b2' && ((isDecimalR && v === 'R') || (!isDecimalR && parseInt(v, 10) === state.d2))) ||
                       (b === 'mult' && parseFloat(v) === state.mult) ||
                       (b === 'tol' && parseFloat(v) === state.tolPct);
        btn.classList.toggle('active', active);
      });

      if (workingBox) {
        if (isDecimalR) {
          workingBox.innerHTML = `
            <div class="calc-step" style="margin-bottom:0.25rem;">
              <div class="calc-step-head">Step-by-Step Decimal-Point Inductor Decoding (Code: ${codeStr} | MIL Bands: ${COLOR_NAME[c1]} – Gold (.) – ${COLOR_NAME[DIGIT_COLORS[state.d2]]})</div>
              <div class="calc-step-note">For small inductors (&lt; 10 &mu;H), letter <strong>R</strong> (or a <strong>Gold band</strong> in position 2) acts as the decimal point in &mu;H!</div>
              <div class="calc-lines">
                <div class="calc-line">${state.d1}R${state.d2} &rArr; Replace &lsquo;R&rsquo; with decimal point (&lsquo;.&rsquo;)</div>
                <div class="calc-line">L = ${state.d1}.${state.d2} &mu;H</div>
                <div class="calc-line calc-ans">L = ${uh.toFixed(1)} &times; 10<sup>&minus;6</sup> H &nbsp;(&plusmn;${tolPct}%)</div>
              </div>
            </div>`;
        } else {
          workingBox.innerHTML = `
            <div class="calc-step" style="margin-bottom:0.25rem;">
              <div class="calc-step-head">Step-by-Step 3-Digit Inductor Decoding (Code: ${codeStr})</div>
              <div class="calc-step-note">First 2 digits form the base number; 3rd digit is the power of ten in microhenries (&mu;H = 10<sup>&minus;6</sup> H).</div>
              <div class="calc-lines">
                <div class="calc-line">L = (1st &middot; 2nd Digit) &times; 10<sup>3rd Digit</sup> &mu;H</div>
                <div class="calc-line">L = ${digits} &times; ${fmtMultExp(state.mult)} &mu;H = ${fmtInd(uh)}</div>
                <div class="calc-line calc-ans">L = ${Number(mh.toPrecision(4))} mH = ${uh.toLocaleString('en-US')} &times; 10<sup>&minus;6</sup> H &nbsp;(&plusmn;${tolPct}%)</div>
              </div>
            </div>`;
        }
      }
    }

    function applyUh(rawUh) {
      if (!isFinite(rawUh) || rawUh <= 0) {
        if (valMsg) valMsg.textContent = 'Enter a positive inductance value (e.g., 4.7 µH, 100 µH, 1 mH).';
        return;
      }
      if (rawUh < 10) {
        const rounded = Math.max(1.0, Math.min(9.9, Math.round(rawUh * 10) / 10));
        state.d1 = Math.floor(rounded);
        state.d2 = Math.round((rounded - state.d1) * 10) % 10;
        state.mult = -1;
        if (valMsg) valMsg.textContent = '';
        render(false);
        return;
      }
      let exp = Math.floor(Math.log10(rawUh)) - 1;
      let mant = Math.round(rawUh / Math.pow(10, exp));
      if (mant > 99) { mant = Math.round(mant / 10); exp += 1; }
      if (mant < 10) { mant *= 10; exp -= 1; }
      let note = '';
      if (exp > 4) { exp = 4; mant = 99; note = 'Maximum 3-digit code is 994 (990 mH).'; }
      state.d1 = Math.floor(mant / 10);
      state.d2 = mant % 10;
      state.mult = exp;
      if (valMsg) valMsg.textContent = note;
      render(false);
    }

    root.querySelectorAll('.ind-mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.mode = btn.dataset.mode;
        if (valMsg) valMsg.textContent = '';
        render(false);
      });
    });

    root.querySelectorAll('.ind-code-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = btn.dataset.part;
        const v = btn.dataset.val;
        if (p === 'd1') state.d1 = parseInt(v, 10);
        else if (p === 'd2') {
          if (v === 'R') { state.mult = -1; }
          else { state.d2 = parseInt(v, 10); if (state.mult === -1) state.mult = 0; }
        } else if (p === 'mult') state.mult = parseInt(v, 10);
        else if (p === 'tol') { state.tolChar = v; state.tolPct = TOL_PCT_MAP[v] || 10; }
        if (valMsg) valMsg.textContent = '';
        render(true);
      });
    });

    root.querySelectorAll('.ind-ax-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const b = btn.dataset.band;
        const v = btn.dataset.val;
        if (b === 'b1') state.d1 = parseInt(v, 10);
        else if (b === 'b2') {
          if (v === 'R') state.mult = -1;
          else { state.d2 = parseInt(v, 10); if (state.mult === -1) state.mult = 0; }
        } else if (b === 'mult') state.mult = parseInt(v, 10);
        else if (b === 'tol') state.tolPct = parseFloat(v);
        if (valMsg) valMsg.textContent = '';
        render(true);
      });
    });

    if (svgB1) svgB1.addEventListener('click', () => { state.d1 = (state.d1 + 1) % 10; render(true); });
    if (svgB2) svgB2.addEventListener('click', () => { state.d2 = (state.d2 + 1) % 10; render(true); });
    if (svgMult) svgMult.addEventListener('click', () => {
      const idx = MULT_KEYS.indexOf(state.mult);
      state.mult = MULT_KEYS[(idx + 1) % MULT_KEYS.length];
      render(true);
    });
    if (svgTol) svgTol.addEventListener('click', () => {
      const idx = TOL_NUM_KEYS.indexOf(state.tolPct);
      state.tolPct = TOL_NUM_KEYS[(idx + 1) % TOL_NUM_KEYS.length];
      render(true);
    });

    const applyBtn = root.querySelector('.ind-apply-val');
    const triggerIndApply = () => {
      const num = parseFloat(inpNum.value);
      const unitUh = parseFloat(inpUnit.value) || 1;
      applyUh(num * unitUh);
    };
    if (applyBtn) applyBtn.addEventListener('click', triggerIndApply);
    if (inpNum) inpNum.addEventListener('keydown', e => { if (e.key === 'Enter') triggerIndApply(); });
    if (inpUnit) inpUnit.addEventListener('change', triggerIndApply);

    root.querySelectorAll('.ind-preset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const uh = parseFloat(btn.dataset.uh);
        applyUh(uh);
        syncIndInputs(uh);
      });
    });

    // Coil geometry controls
    const syncCoil = () => {
      state.coilN = parseInt(inpCoilN.value, 10) || 50;
      if (lblCoilN) lblCoilN.textContent = String(state.coilN);
      state.coilUr = parseFloat(inpCoilUr.value) || 500;
      state.coilA = Math.max(1, parseFloat(inpCoilA.value) || 50);
      state.coilL = Math.max(1, parseFloat(inpCoilL.value) || 25);
      render(false);
    };
    [inpCoilN, inpCoilUr, inpCoilA, inpCoilL].forEach(el => {
      if (el) el.addEventListener('input', syncCoil);
      if (el) el.addEventListener('change', syncCoil);
    });

    render(true);
  });

  // DMM Connection Trainer (Topic 5)
  const dmmBtn = document.getElementById('dmm-check-btn');
  if (dmmBtn) {
    dmmBtn.addEventListener('click', () => {
      const meas = document.getElementById('dmm-meas').value;
      const conn = document.getElementById('dmm-conn').value;
      const pwr = document.getElementById('dmm-pwr').value;
      const out = document.getElementById('dmm-out');

      if (meas === 'V' && conn === 'parallel' && pwr === 'on') {
        out.style.background = '#DCFCE7'; out.style.color = '#166534';
        out.innerHTML = '✅ <strong>CORRECT!</strong> Voltmeter is connected in <strong>PARALLEL</strong> across the component with circuit power <strong>ON</strong>.';
      } else if (meas === 'I' && conn === 'series' && pwr === 'on') {
        out.style.background = '#DCFCE7'; out.style.color = '#166534';
        out.innerHTML = '✅ <strong>CORRECT!</strong> Ammeter is connected in <strong>SERIES</strong> (breaking the loop) with circuit power <strong>ON</strong>.';
      } else if (meas === 'R' && conn === 'parallel' && pwr === 'off') {
        out.style.background = '#DCFCE7'; out.style.color = '#166534';
        out.innerHTML = '✅ <strong>CORRECT!</strong> Ohmmeter probes go across the isolated resistor with circuit power <strong>OFF</strong>.';
      } else if (meas === 'I' && conn === 'parallel') {
        out.style.background = '#FEE2E2'; out.style.color = '#991B1B';
        out.innerHTML = '💥 <strong>DANGER — METER FUSE BLOWN!</strong> Never connect an Ammeter in PARALLEL across a voltage source/load; its near-zero resistance creates a short circuit!';
      } else if (meas === 'R' && pwr === 'on') {
        out.style.background = '#FEE2E2'; out.style.color = '#991B1B';
        out.innerHTML = '⚠️ <strong>WRONG — POWER MUST BE OFF!</strong> Measuring resistance on an energized circuit gives false readings and can damage the multimeter.';
      } else {
        out.style.background = '#FEF3C7'; out.style.color = '#92400E';
        out.innerHTML = '⚠️ <strong>Incorrect Setup.</strong> Remember: Voltage = Parallel (Power ON) | Current = Series (Power ON) | Resistance = Across Isolated Component (Power OFF).';
      }
    });
  }

  // =========================================================================
  // LAB 2.4H (TOPIC 2.4): INTERACTIVE 3-SPEED DESK FAN MOTOR & CHOKE CIRCUIT
  // =========================================================================
  const fanCanvas = document.getElementById('t2-fan-canvas');
  if (fanCanvas) {
    const fCtx = fanCanvas.getContext('2d');
    const fanBtns = document.querySelectorAll('.t2-fan-btn');
    const capFaultChk = document.getElementById('t2-fan-cap-fault');
    const fanReadout = document.getElementById('t2-fan-readout');

    const SPEED_SPECS = {
      0: { name: 'OFF', chokes: 'Circuit Open', Z: '∞', I_mA: 0, P_W: 0, rpm: 0, omega: 0, color: '#94A3B8', desc: 'Switch is OPEN — no current flows into any motor winding.' },
      1: { name: 'SPEED 1 (LOW)', chokes: 'Choke 1 + Choke 2 (Max X_L)', Z: '1,640 Ω', I_mA: 140, P_W: 26, rpm: 850, omega: 4.2, color: '#38BDF8', desc: 'Current passes through BOTH series choke coils → highest inductive reactance (X_L) → lowest current & gentle breeze.' },
      2: { name: 'SPEED 2 (MEDIUM)', chokes: 'Choke 2 Only (Med X_L)', Z: '1,210 Ω', I_mA: 190, P_W: 36, rpm: 1150, omega: 7.4, color: '#F59E0B', desc: 'Choke 1 is bypassed; current passes through Choke 2 only → medium reactance (X_L) → medium current & airflow.' },
      3: { name: 'SPEED 3 (HIGH)', chokes: 'Direct (0 Chokes — Min X_L)', Z: '960 Ω', I_mA: 240, P_W: 48, rpm: 1400, omega: 11.5, color: '#22C55E', desc: 'Both choke coils are bypassed → full 230 V AC directly across Main Winding → maximum current, flux & speed!' }
    };

    let fanSpeed = 3;
    let capDead = false;
    let bladeAngle = 0;
    let curOmega = 0;
    let flowPhase = 0;
    let lastTs = null;

    // Clickable piano-key hitboxes on the fan base (left panel)
    const baseKeyBoxes = [
      { speed: 0, x: 76,  y: 332, w: 38, h: 24, lbl: 'OFF' },
      { speed: 1, x: 120, y: 332, w: 38, h: 24, lbl: '1' },
      { speed: 2, x: 164, y: 332, w: 38, h: 24, lbl: '2' },
      { speed: 3, x: 208, y: 332, w: 38, h: 24, lbl: '3' }
    ];

    function syncFanButtons() {
      fanBtns.forEach(btn => {
        const sp = parseInt(btn.dataset.speed, 10);
        const active = sp === fanSpeed;
        btn.classList.toggle('active', active);
        if (sp === 0) {
          btn.style.background = active ? '#DC2626' : '#FEE2E2';
          btn.style.color = active ? '#FFFFFF' : '#991B1B';
        } else {
          btn.style.background = active ? '#0B2A4A' : '#E2E8F0';
          btn.style.color = active ? '#FFE6A8' : '#0B2A4A';
        }
      });
      const spec = SPEED_SPECS[fanSpeed];
      const stalled = capDead && fanSpeed > 0;
      if (fanReadout) {
        fanReadout.innerHTML = `
          <div class="sim-kpi-grid" style="margin-bottom:0.55rem;">
            <div class="sim-kpi"><div class="sim-kpi-val" style="color:${stalled ? '#DC2626' : '#0B2A4A'};">${stalled ? 'STALLED' : spec.name}</div><div class="sim-kpi-lbl">Active Switch Position</div></div>
            <div class="sim-kpi"><div class="sim-kpi-val">${spec.chokes}</div><div class="sim-kpi-lbl">Inductive Choke Path</div></div>
            <div class="sim-kpi"><div class="sim-kpi-val">${spec.Z}</div><div class="sim-kpi-lbl">Effective Impedance (Z)</div></div>
            <div class="sim-kpi"><div class="sim-kpi-val">${stalled ? Math.round(spec.I_mA * 0.7) + ' mA (Hum)' : spec.I_mA + ' mA'}</div><div class="sim-kpi-lbl">230 V AC Motor Current</div></div>
            <div class="sim-kpi"><div class="sim-kpi-val">${stalled ? '0 rpm' : spec.rpm + ' rpm'}</div><div class="sim-kpi-lbl">Rotor Speed (${stalled ? 'No Phase Shift' : spec.P_W + ' W'})</div></div>
          </div>
          <div style="font-size:0.86rem; color:${stalled ? '#991B1B' : '#1E293B'}; font-weight:700;">
            ${stalled
              ? '⚠️ CAPACITOR FAULT (C_run = OPEN): Without the 1.5 µF run capacitor, the Auxiliary Winding has no 90° phase-shifted current — no rotating magnetic field is produced, so the fan only hums and cannot start!'
              : '⚡ ' + spec.desc}
          </div>`;
      }
    }

    function drawCoilSymbol(ctx, x1, y, x2, loops, active, label, sub) {
      const len = x2 - x1;
      const step = len / loops;
      ctx.save();
      ctx.strokeStyle = active ? '#F59E0B' : '#475569';
      ctx.lineWidth = active ? 3.2 : 2.0;
      if (active) { ctx.shadowColor = '#F59E0B'; ctx.shadowBlur = 8; }
      ctx.beginPath();
      for (let i = 0; i < loops; i++) {
        const cx = x1 + (i + 0.5) * step;
        ctx.arc(cx, y, step / 2, Math.PI, 0, false);
      }
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = active ? '#FDE68A' : '#94A3B8';
      ctx.font = 'bold 10.5px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, (x1 + x2) / 2, y - 13);
      if (sub) {
        ctx.fillStyle = active ? '#FDBA74' : '#64748B';
        ctx.font = '9.5px "Segoe UI", sans-serif';
        ctx.fillText(sub, (x1 + x2) / 2, y + 14);
      }
    }

    function drawFlowDots(ctx, pts, count, phase, color) {
      let total = 0;
      const segs = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
        segs.push(d);
        total += d;
      }
      ctx.save();
      ctx.fillStyle = color;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1;
      for (let k = 0; k < count; k++) {
        let target = (((phase + k / count) % 1) + 1) % 1 * total;
        for (let i = 0; i < segs.length; i++) {
          if (target <= segs[i] || i === segs.length - 1) {
            const f = segs[i] > 0 ? target / segs[i] : 0;
            const px = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f;
            const py = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f;
            ctx.beginPath();
            ctx.arc(px, py, 3.8, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            break;
          }
          target -= segs[i];
        }
      }
      ctx.restore();
    }

    function drawDeskFanAndCircuit(ts) {
      if (lastTs !== null) {
        const dt = Math.min(0.05, (ts - lastTs) / 1000);
        const targetOmega = (capDead && fanSpeed > 0) ? 0 : SPEED_SPECS[fanSpeed].omega;
        curOmega += (targetOmega - curOmega) * Math.min(1, dt * 3.5);
        bladeAngle += curOmega * dt;
        const flowRate = fanSpeed === 0 ? 0 : (0.35 + fanSpeed * 0.25);
        flowPhase = (flowPhase + dt * flowRate) % 1;
      }
      lastTs = ts;

      const W = fanCanvas.width, H = fanCanvas.height;
      fCtx.clearRect(0, 0, W, H);
      fCtx.fillStyle = '#0F172A';
      fCtx.fillRect(0, 0, W, H);

      // Divider between Left (Physical Fan) & Right (Internal Motor Circuit)
      fCtx.strokeStyle = '#1E293B';
      fCtx.lineWidth = 2;
      fCtx.beginPath(); fCtx.moveTo(322, 14); fCtx.lineTo(322, H - 14); fCtx.stroke();

      // ===== LEFT PANEL: INTERACTIVE DESK FAN VISUAL =====
      fCtx.fillStyle = '#E2E8F0';
      fCtx.font = 'bold 12.5px "Segoe UI", sans-serif';
      fCtx.textAlign = 'center';
      fCtx.fillText('LIVE DESK FAN DEMO (230 V AC)', 161, 26);

      const cx = 161, cy = 152, R = 92;
      // Stand Neck & Base
      fCtx.fillStyle = '#475569';
      fCtx.fillRect(cx - 11, cy + R - 4, 22, 74);
      fCtx.fillStyle = '#1E293B';
      fCtx.strokeStyle = '#64748B';
      fCtx.lineWidth = 2;
      fCtx.beginPath();
      fCtx.roundRect(58, 314, 206, 56, 12);
      fCtx.fill();
      fCtx.stroke();

      // Piano-key Push Buttons on Fan Base
      baseKeyBoxes.forEach(k => {
        const pressed = k.speed === fanSpeed;
        fCtx.fillStyle = k.speed === 0 ? (pressed ? '#DC2626' : '#7F1D1D') : (pressed ? '#E0A526' : '#334155');
        fCtx.strokeStyle = pressed ? '#FFFFFF' : '#64748B';
        fCtx.lineWidth = pressed ? 2 : 1.2;
        fCtx.beginPath();
        fCtx.roundRect(k.x, pressed ? k.y + 3 : k.y, k.w, pressed ? k.h - 3 : k.h, 5);
        fCtx.fill();
        fCtx.stroke();
        fCtx.fillStyle = pressed && k.speed !== 0 ? '#0B2A4A' : '#F8FAFC';
        fCtx.font = 'bold 11px "Segoe UI", sans-serif';
        fCtx.textAlign = 'center';
        fCtx.fillText(k.lbl, k.x + k.w / 2, (pressed ? k.y + 3 : k.y) + 15);
      });

      // Back cage circle
      fCtx.fillStyle = '#1E293B';
      fCtx.beginPath(); fCtx.arc(cx, cy, R, 0, Math.PI * 2); fCtx.fill();

      // Spinning 3 Fan Blades (with vibration jitter if capacitor dead)
      const jitter = (capDead && fanSpeed > 0) ? Math.sin(ts * 0.08) * 0.04 : 0;
      fCtx.save();
      fCtx.translate(cx, cy);
      fCtx.rotate(bladeAngle + jitter);
      for (let b = 0; b < 3; b++) {
        fCtx.rotate((Math.PI * 2) / 3);
        fCtx.fillStyle = fanSpeed === 0 ? '#64748B' : (capDead ? '#EF4444' : '#38BDF8');
        fCtx.globalAlpha = curOmega > 8 ? 0.72 : 0.92;
        fCtx.beginPath();
        fCtx.moveTo(0, 0);
        fCtx.bezierCurveTo(22, -26, 62, -40, 78, -12);
        fCtx.bezierCurveTo(84, 8, 52, 26, 0, 0);
        fCtx.fill();
      }
      fCtx.globalAlpha = 1;
      // Center Spinner Cap
      fCtx.fillStyle = '#0B2A4A';
      fCtx.strokeStyle = '#E0A526';
      fCtx.lineWidth = 2.5;
      fCtx.beginPath(); fCtx.arc(0, 0, 17, 0, Math.PI * 2); fCtx.fill(); fCtx.stroke();
      fCtx.restore();

      // Front Protective Chrome Grille
      fCtx.strokeStyle = 'rgba(203, 213, 225, 0.35)';
      fCtx.lineWidth = 1.2;
      for (let g = 0; g < 12; g++) {
        const ang = (g * Math.PI) / 6;
        fCtx.beginPath();
        fCtx.moveTo(cx + Math.cos(ang) * 18, cy + Math.sin(ang) * 18);
        fCtx.lineTo(cx + Math.cos(ang) * R, cy + Math.sin(ang) * R);
        fCtx.stroke();
      }
      fCtx.strokeStyle = '#CBD5E1';
      fCtx.lineWidth = 3;
      fCtx.beginPath(); fCtx.arc(cx, cy, R, 0, Math.PI * 2); fCtx.stroke();

      // Dynamic Airflow Ribbons when spinning
      if (curOmega > 0.6) {
        const lines = fanSpeed === 1 ? 2 : (fanSpeed === 2 ? 3 : 4);
        fCtx.save();
        fCtx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
        fCtx.lineWidth = 2.2;
        for (let i = 0; i < lines; i++) {
          const yAir = cy - 45 + (i * 90) / Math.max(1, lines - 1);
          const xShift = ((flowPhase * 60 + i * 17) % 55);
          fCtx.beginPath();
          fCtx.moveTo(cx + R + 6 + xShift * 0.4, yAir);
          fCtx.quadraticCurveTo(cx + R + 22 + xShift * 0.4, yAir - 6, cx + R + 38 + xShift * 0.4, yAir);
          fCtx.stroke();
        }
        fCtx.restore();
      }

      // Status Pill below cage
      const stalled = capDead && fanSpeed > 0;
      fCtx.fillStyle = stalled ? '#EF4444' : SPEED_SPECS[fanSpeed].color;
      fCtx.font = 'bold 12px "Segoe UI", sans-serif';
      fCtx.textAlign = 'center';
      fCtx.fillText(stalled ? '⚠️ HUMMING — STALLED (0 rpm)' : `${SPEED_SPECS[fanSpeed].name}  •  ${Math.round((curOmega / 11.5) * 1400)} rpm`, cx, 272);
      fCtx.fillStyle = '#94A3B8';
      fCtx.font = '10px "Segoe UI", sans-serif';
      fCtx.fillText('Click OFF / 1 / 2 / 3 on the fan base!', cx, 382);

      // ===== RIGHT PANEL: INTERNAL TAPPED CHOKE & PSC MOTOR CIRCUIT =====
      fCtx.fillStyle = '#FFE6A8';
      fCtx.font = 'bold 12.5px "Segoe UI", sans-serif';
      fCtx.textAlign = 'center';
      fCtx.fillText('INTERNAL CIRCUIT: TAPPED CHOKE SPEED CONTROL & RUN CAPACITOR', 580, 26);

      // 230 V AC Supply Source
      fCtx.fillStyle = '#1E293B';
      fCtx.strokeStyle = '#38BDF8';
      fCtx.lineWidth = 2.2;
      fCtx.beginPath(); fCtx.arc(368, 215, 22, 0, Math.PI * 2); fCtx.fill(); fCtx.stroke();
      fCtx.fillStyle = '#38BDF8';
      fCtx.font = 'bold 11px "Segoe UI", sans-serif';
      fCtx.fillText('230V', 368, 213);
      fCtx.font = '9.5px "Segoe UI", sans-serif';
      fCtx.fillText('50 Hz', 368, 226);

      // Switch Box (Common pole at 416, 130; contacts: OFF=454,75 | 1=454,108 | 2=454,142 | 3=454,176)
      fCtx.fillStyle = 'rgba(30, 41, 59, 0.85)';
      fCtx.strokeStyle = '#475569';
      fCtx.lineWidth = 1.5;
      fCtx.beginPath(); fCtx.roundRect(400, 56, 74, 138, 8); fCtx.fill(); fCtx.stroke();
      fCtx.fillStyle = '#CBD5E1'; fCtx.font = 'bold 9.5px "Segoe UI", sans-serif';
      fCtx.fillText('SWITCH', 437, 69);

      const contacts = [
        { sp: 0, y: 84,  lbl: '0 (OFF)' },
        { sp: 1, y: 114, lbl: '1 (LOW)' },
        { sp: 2, y: 144, lbl: '2 (MED)' },
        { sp: 3, y: 174, lbl: '3 (HIGH)' }
      ];
      // Live wire from AC source to Switch Common (416, 130)
      fCtx.strokeStyle = '#F97316';
      fCtx.lineWidth = 2.4;
      fCtx.beginPath(); fCtx.moveTo(368, 193); fCtx.lineTo(368, 130); fCtx.lineTo(416, 130); fCtx.stroke();
      fCtx.fillStyle = '#F97316'; fCtx.font = 'bold 10px "Segoe UI", sans-serif';
      fCtx.fillText('L (Live)', 368, 122);

      // Draw switch contacts & active lever arm
      contacts.forEach(c => {
        const isSel = c.sp === fanSpeed;
        fCtx.fillStyle = isSel ? '#FFE6A8' : '#64748B';
        fCtx.beginPath(); fCtx.arc(458, c.y, 4, 0, Math.PI * 2); fCtx.fill();
        fCtx.fillStyle = isSel ? '#FFE6A8' : '#94A3B8';
        fCtx.font = (isSel ? 'bold ' : '') + '9.5px "Segoe UI", sans-serif';
        fCtx.textAlign = 'left';
        fCtx.fillText(c.lbl, 478, c.y + 3);
      });
      const selY = contacts[fanSpeed].y;
      fCtx.strokeStyle = fanSpeed === 0 ? '#EF4444' : '#FFE6A8';
      fCtx.lineWidth = 3.2;
      fCtx.beginPath(); fCtx.moveTo(416, 130); fCtx.lineTo(458, selY); fCtx.stroke();
      fCtx.fillStyle = '#FFE6A8'; fCtx.beginPath(); fCtx.arc(416, 130, 4.5, 0, Math.PI * 2); fCtx.fill();

      // Speed Tap Wires into Choke Chain (Main rail at y = 114)
      // Tap 1 (y=114) -> Choke 1 (535..595) -> Node M (612) -> Choke 2 (622..682) -> Node H (698)
      const c1Active = fanSpeed === 1;
      const c2Active = fanSpeed === 1 || fanSpeed === 2;
      const mainActive = fanSpeed > 0;
      const auxActive = fanSpeed > 0 && !capDead;

      // Wire from Tap 1 to Choke 1
      fCtx.strokeStyle = c1Active ? '#F59E0B' : '#475569'; fCtx.lineWidth = c1Active ? 2.6 : 1.6;
      fCtx.beginPath(); fCtx.moveTo(458, 114); fCtx.lineTo(535, 114); fCtx.stroke();

      // Wire from Tap 2 to between Choke 1 & Choke 2 (610, 114)
      fCtx.strokeStyle = fanSpeed === 2 ? '#F59E0B' : '#475569'; fCtx.lineWidth = fanSpeed === 2 ? 2.6 : 1.6;
      fCtx.beginPath(); fCtx.moveTo(458, 144); fCtx.lineTo(608, 144); fCtx.lineTo(608, 114); fCtx.stroke();

      // Wire from Tap 3 directly to Motor Common Node (700, 114)
      fCtx.strokeStyle = fanSpeed === 3 ? '#22C55E' : '#475569'; fCtx.lineWidth = fanSpeed === 3 ? 2.8 : 1.6;
      fCtx.beginPath(); fCtx.moveTo(458, 174); fCtx.lineTo(700, 174); fCtx.lineTo(700, 114); fCtx.stroke();

      // Bridge between Choke 1 and Choke 2
      fCtx.strokeStyle = c2Active ? '#F59E0B' : '#475569'; fCtx.lineWidth = c2Active ? 2.6 : 1.6;
      fCtx.beginPath(); fCtx.moveTo(595, 114); fCtx.lineTo(622, 114); fCtx.stroke();
      fCtx.beginPath(); fCtx.moveTo(682, 114); fCtx.lineTo(718, 114); fCtx.stroke();

      // Draw Choke 1 & Choke 2 Coils
      drawCoilSymbol(fCtx, 535, 114, 595, 4, c1Active, 'Choke 1', 'Extra X_L');
      drawCoilSymbol(fCtx, 622, 114, 682, 4, c2Active, 'Choke 2', 'Extra X_L');

      // Motor Housing Box (Main Winding + Aux Winding + Run Capacitor)
      fCtx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      fCtx.strokeStyle = mainActive ? '#38BDF8' : '#334155';
      fCtx.lineWidth = 1.6;
      fCtx.setLineDash([5, 3]);
      fCtx.beginPath(); fCtx.roundRect(512, 200, 298, 142, 10); fCtx.fill(); fCtx.stroke();
      fCtx.setLineDash([]);
      fCtx.fillStyle = '#38BDF8'; fCtx.font = 'bold 10.5px "Segoe UI", sans-serif'; fCtx.textAlign = 'left';
      fCtx.fillText('PSC FAN MOTOR (ROTATING MAGNETIC FIELD)', 524, 217);

      // Feed from Node H (718, 114) down into Motor Node (718, 248)
      fCtx.strokeStyle = mainActive ? '#38BDF8' : '#475569'; fCtx.lineWidth = mainActive ? 2.6 : 1.6;
      fCtx.beginPath(); fCtx.moveTo(718, 114); fCtx.lineTo(790, 114); fCtx.lineTo(790, 248); fCtx.lineTo(754, 248); fCtx.stroke();
      // Branch down to Aux Winding (790, 248 -> 790, 308 -> 754, 308)
      fCtx.strokeStyle = auxActive ? '#22C55E' : (capDead ? '#EF4444' : '#475569'); fCtx.lineWidth = auxActive ? 2.4 : 1.6;
      fCtx.beginPath(); fCtx.moveTo(790, 248); fCtx.lineTo(790, 308); fCtx.lineTo(754, 308); fCtx.stroke();

      // Main Winding Coil (654..754, y=248)
      drawCoilSymbol(fCtx, 654, 248, 754, 5, mainActive, 'Main Winding (L_main)', 'Reference Phase (0°)');

      // Aux Winding Coil (674..754, y=308) + Run Capacitor C_run (602..624, y=308)
      drawCoilSymbol(fCtx, 674, 308, 754, 4, auxActive, 'Aux Winding', 'Leading ~90°');
      fCtx.strokeStyle = auxActive ? '#22C55E' : (capDead ? '#EF4444' : '#475569'); fCtx.lineWidth = auxActive ? 2.4 : 1.6;
      fCtx.beginPath(); fCtx.moveTo(674, 308); fCtx.lineTo(626, 308); fCtx.stroke();

      // Capacitor plates (strictly split wire — no short across plates!)
      fCtx.strokeStyle = capDead ? '#EF4444' : (auxActive ? '#22C55E' : '#94A3B8');
      fCtx.lineWidth = 3;
      fCtx.beginPath();
      fCtx.moveTo(612, 294); fCtx.lineTo(612, 322);
      fCtx.moveTo(626, 294); fCtx.lineTo(626, 322);
      fCtx.stroke();
      fCtx.fillStyle = capDead ? '#EF4444' : '#86EFAC';
      fCtx.font = 'bold 10px "Segoe UI", sans-serif'; fCtx.textAlign = 'center';
      fCtx.fillText(capDead ? '✖ C_run OPEN!' : 'C_run = 1.5 µF', 619, 288);
      fCtx.fillStyle = '#94A3B8'; fCtx.font = '9px "Segoe UI", sans-serif';
      fCtx.fillText(capDead ? 'No Phase Shift' : '90° Phase Shift', 619, 334);

      // Neutral Return Rail back to 230 V AC Source (368, 237 -> 368, 360 -> 540, 360 -> 540, 248 -> 654, 248)
      fCtx.strokeStyle = mainActive ? '#38BDF8' : '#475569'; fCtx.lineWidth = mainActive ? 2.4 : 1.6;
      fCtx.beginPath();
      fCtx.moveTo(654, 248); fCtx.lineTo(540, 248); fCtx.lineTo(540, 362); fCtx.lineTo(368, 362); fCtx.lineTo(368, 237);
      fCtx.stroke();
      // Aux return to common neutral node (612, 308 -> 540, 308)
      fCtx.strokeStyle = auxActive ? '#22C55E' : (capDead ? '#EF4444' : '#475569');
      fCtx.beginPath(); fCtx.moveTo(612, 308); fCtx.lineTo(540, 308); fCtx.stroke();
      fCtx.fillStyle = '#38BDF8'; fCtx.font = 'bold 10px "Segoe UI", sans-serif'; fCtx.textAlign = 'center';
      fCtx.fillText('N (Neutral Return)', 454, 355);

      // Animated Current Dots along the exact active speed path!
      if (fanSpeed > 0) {
        let activePath;
        if (fanSpeed === 1) {
          activePath = [[368, 193], [368, 130], [458, 114], [790, 114], [790, 248], [540, 248], [540, 362], [368, 362], [368, 237]];
        } else if (fanSpeed === 2) {
          activePath = [[368, 193], [368, 130], [458, 144], [608, 144], [608, 114], [790, 114], [790, 248], [540, 248], [540, 362], [368, 362], [368, 237]];
        } else {
          activePath = [[368, 193], [368, 130], [458, 174], [700, 174], [700, 114], [790, 114], [790, 248], [540, 248], [540, 362], [368, 362], [368, 237]];
        }
        drawFlowDots(fCtx, activePath, 9, flowPhase, SPEED_SPECS[fanSpeed].color);
        if (!capDead) {
          drawFlowDots(fCtx, [[790, 248], [790, 308], [626, 308]], 3, (flowPhase + 0.25) % 1, '#22C55E');
          drawFlowDots(fCtx, [[612, 308], [540, 308]], 2, (flowPhase + 0.25) % 1, '#22C55E');
        }
      }

      requestAnimationFrame(drawDeskFanAndCircuit);
    }

    fanBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        fanSpeed = parseInt(btn.dataset.speed, 10);
        syncFanButtons();
      });
    });
    if (capFaultChk) {
      capFaultChk.addEventListener('change', () => {
        capDead = capFaultChk.checked;
        syncFanButtons();
      });
    }
    // Allow clicking directly on the OFF / 1 / 2 / 3 buttons on the fan base!
    fanCanvas.addEventListener('click', (e) => {
      const r = fanCanvas.getBoundingClientRect();
      const x = (e.clientX - r.left) * (fanCanvas.width / r.width);
      const y = (e.clientY - r.top) * (fanCanvas.height / r.height);
      for (const k of baseKeyBoxes) {
        if (x >= k.x && x <= k.x + k.w && y >= k.y && y <= k.y + k.h + 4) {
          fanSpeed = k.speed;
          syncFanButtons();
          return;
        }
      }
    });

    syncFanButtons();
    requestAnimationFrame(drawDeskFanAndCircuit);
  }
});

