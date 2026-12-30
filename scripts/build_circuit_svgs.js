/**
 * Publication-grade Closed-Loop SVG Circuit Schematic Generator
 * DJJ20263 – Electrical & Electronic Technology (Politeknik Merlimau Melaka)
 * Generates crisp, zero-overlap IEC/IEEE schematics with exact component symbols,
 * supply sources (DC / AC / Terminals), node dots, current arrows, and labels.
 */

function esc(s) {
  return String(s || '');
}

function drawNode(x, y) {
  return `<circle cx="${x}" cy="${y}" r="3.6" fill="#0B2A4A"/>`;
}

/**
 * Pure-SVG animated current-flow dots along each branch path (top terminal -> branch -> bottom terminal).
 * Uses native <animateMotion> so it runs at 60 fps with zero JS overhead and works inside Fullscreen Lightbox.
 */
function drawCurrentFlowAnim(paths, isAc) {
  if (!paths || !paths.length) return '';
  const dur = 3.2;
  const count = 3;
  let out = '<g class="eet-current-flow" pointer-events="none">';
  paths.forEach((p, bIdx) => {
    const color = bIdx === 0 ? '#EF4444' : (bIdx === 1 ? '#F97316' : '#0EA5E9');
    for (let i = 0; i < count; i++) {
      const begin = (-((i + bIdx * 0.33) * (dur / count))).toFixed(2) + 's';
      out += `<circle r="3.5" fill="${color}" stroke="#FFFFFF" stroke-width="1.15" opacity="0.95"><animateMotion dur="${dur}s" repeatCount="indefinite" begin="${begin}" path="${p}"/></circle>`;
    }
  });
  if (isAc) {
    out += '<text x="12" y="16" font-size="8.8" font-weight="800" fill="#DC2626">● Live Current Path</text>';
  }
  out += '</g>';
  return out;
}

function drawArrowH(x1, x2, y, label, labelDy = -7) {
  const dir = x2 >= x1 ? 1 : -1;
  const tipX = x2;
  const baseX = x2 - dir * 8;
  const midX = (x1 + x2) / 2;
  return `
    <line x1="${x1}" y1="${y}" x2="${baseX}" y2="${y}" stroke="#C92A2A" stroke-width="2"/>
    <polygon points="${tipX},${y} ${baseX},${y - 3.8} ${baseX},${y + 3.8}" fill="#C92A2A"/>
    ${label ? `<text x="${midX}" y="${y + labelDy}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#C92A2A">${esc(label)}</text>` : ''}`;
}

function drawArrowV(x, y1, y2, label, side = 'left') {
  const dir = y2 >= y1 ? 1 : -1;
  const tipY = y2;
  const baseY = y2 - dir * 8;
  const midY = (y1 + y2) / 2 + 3;
  const tx = side === 'left' ? x - 7 : x + 7;
  const anchor = side === 'left' ? 'end' : 'start';
  return `
    <line x1="${x}" y1="${y1}" x2="${x}" y2="${baseY}" stroke="#C92A2A" stroke-width="2"/>
    <polygon points="${x},${tipY} ${x - 3.6},${baseY} ${x + 3.6},${baseY}" fill="#C92A2A"/>
    ${label ? `<text x="${tx}" y="${midY}" text-anchor="${anchor}" font-size="10" font-weight="800" fill="#C92A2A">${esc(label)}</text>` : ''}`;
}

function drawSource(source, x, yTop, yBot) {
  const ym = (yTop + yBot) / 2;
  const label = esc(source.label || '');
  const sub = esc(source.sub || '');

  if (source.type === 'dc') {
    return `
      <line x1="${x}" y1="${yTop}" x2="${x}" y2="${ym - 8}" stroke="#0B2A4A" stroke-width="2.2"/>
      <line x1="${x - 16}" y1="${ym - 8}" x2="${x + 16}" y2="${ym - 8}" stroke="#C92A2A" stroke-width="2.6"/>
      <line x1="${x - 9}" y1="${ym + 8}" x2="${x + 9}" y2="${ym + 8}" stroke="#0B2A4A" stroke-width="3.6"/>
      <line x1="${x}" y1="${ym + 8}" x2="${x}" y2="${yBot}" stroke="#0B2A4A" stroke-width="2.2"/>
      <text x="${x + 20}" y="${ym - 4}" text-anchor="start" font-size="13" font-weight="800" fill="#C92A2A">+</text>
      <text x="${x + 20}" y="${ym + 17}" text-anchor="start" font-size="14" font-weight="800" fill="#1F5FA8">&minus;</text>
      <text x="${x - 22}" y="${ym - 2}" text-anchor="end" font-size="11" font-weight="800" fill="#0B2A4A">${label}</text>
      ${sub ? `<text x="${x - 22}" y="${ym + 11}" text-anchor="end" font-size="9.5" font-weight="600" fill="#5B6675">${sub}</text>` : ''}`;
  }

  if (source.type === 'ac') {
    return `
      <line x1="${x}" y1="${yTop}" x2="${x}" y2="${ym - 19}" stroke="#0B2A4A" stroke-width="2.2"/>
      <circle cx="${x}" cy="${ym}" r="19" fill="#FFFFFF" stroke="#0B2A4A" stroke-width="2.2"/>
      <path d="M${x - 11} ${ym} Q${x - 5.5} ${ym - 10} ${x} ${ym} T${x + 11} ${ym}" fill="none" stroke="#1F5FA8" stroke-width="2.2"/>
      <line x1="${x}" y1="${ym + 19}" x2="${x}" y2="${yBot}" stroke="#0B2A4A" stroke-width="2.2"/>
      <text x="${x - 24}" y="${ym - 2}" text-anchor="end" font-size="11.5" font-weight="800" fill="#0B2A4A">${label}</text>
      ${sub ? `<text x="${x - 24}" y="${ym + 12}" text-anchor="end" font-size="9.5" font-weight="700" fill="#1F5FA8">${sub}</text>` : ''}`;
  }

  // Open measurement terminals A / B (for pure L / C equivalence networks without voltage source)
  return `
    <circle cx="${x}" cy="${yTop}" r="4.5" fill="#FFFFFF" stroke="#0B2A4A" stroke-width="2.2"/>
    <circle cx="${x}" cy="${yBot}" r="4.5" fill="#FFFFFF" stroke="#0B2A4A" stroke-width="2.2"/>
    <text x="${x - 10}" y="${yTop + 4}" text-anchor="end" font-size="11" font-weight="800" fill="#0B2A4A">A</text>
    <text x="${x - 10}" y="${yBot + 4}" text-anchor="end" font-size="11" font-weight="800" fill="#0B2A4A">B</text>
    <text x="${x - 10}" y="${ym - 2}" text-anchor="end" font-size="11" font-weight="800" fill="#1F5FA8">${label}</text>
    ${sub ? `<text x="${x - 10}" y="${ym + 12}" text-anchor="end" font-size="9.5" font-weight="700" fill="#5B6675">${sub}</text>` : ''}`;
}

function drawCompH(comp, x1, x2, y) {
  const xm = (x1 + x2) / 2;
  let sym = '';
  let valColor = '#1F5FA8';

  if (comp.type === 'R') {
    const w = Math.min(54, Math.max(38, (x2 - x1) * 0.56));
    const h = 18;
    sym = `
      <line x1="${x1}" y1="${y}" x2="${xm - w / 2}" y2="${y}" stroke="#0B2A4A" stroke-width="2.2"/>
      <rect x="${xm - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="2" fill="#DCE9F7" stroke="#0B2A4A" stroke-width="2"/>
      <line x1="${xm + w / 2}" y1="${y}" x2="${x2}" y2="${y}" stroke="#0B2A4A" stroke-width="2.2"/>`;
    valColor = '#0B2A4A';
  } else if (comp.type === 'L') {
    const r = 6;
    const w = 48; // 4 coils * 12px
    const sx = xm - w / 2;
    sym = `
      <line x1="${x1}" y1="${y}" x2="${sx}" y2="${y}" stroke="#0B2A4A" stroke-width="2.2"/>
      <path d="M${sx} ${y} A${r} ${r} 0 0 1 ${sx + 12} ${y} A${r} ${r} 0 0 1 ${sx + 24} ${y} A${r} ${r} 0 0 1 ${sx + 36} ${y} A${r} ${r} 0 0 1 ${sx + 48} ${y}" fill="none" stroke="#B45309" stroke-width="2.4"/>
      <line x1="${sx + 48}" y1="${y}" x2="${x2}" y2="${y}" stroke="#0B2A4A" stroke-width="2.2"/>`;
    valColor = '#B45309';
  } else {
    // Capacitor (C)
    sym = `
      <line x1="${x1}" y1="${y}" x2="${xm - 5}" y2="${y}" stroke="#0B2A4A" stroke-width="2.2"/>
      <line x1="${xm - 5}" y1="${y - 14}" x2="${xm - 5}" y2="${y + 14}" stroke="#15803D" stroke-width="2.8"/>
      <line x1="${xm + 5}" y1="${y - 14}" x2="${xm + 5}" y2="${y + 14}" stroke="#15803D" stroke-width="2.8"/>
      <line x1="${xm + 5}" y1="${y}" x2="${x2}" y2="${y}" stroke="#0B2A4A" stroke-width="2.2"/>`;
    valColor = '#15803D';
  }

  // Labels never overlap the symbol or each other: name above, value below, optional note on its own line.
  const topLabelY = y - 18;
  const valY = y + 30;
  const noteY = y + 43;

  return `${sym}
    <text x="${xm}" y="${topLabelY}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0B2A4A">${esc(comp.label)}</text>
    <text x="${xm}" y="${valY}" text-anchor="middle" font-size="9.8" font-weight="700" fill="${valColor}">${esc(comp.val)}</text>
    ${comp.note ? `<text x="${xm}" y="${noteY}" text-anchor="middle" font-size="9.2" font-weight="700" fill="#5B6675">${esc(comp.note)}</text>` : ''}`;
}

function drawCompV(comp, x, y1, y2, side = 'right') {
  const ym = (y1 + y2) / 2;
  let sym = '';
  let valColor = '#1F5FA8';

  if (comp.type === 'R') {
    const h = Math.min(44, Math.max(30, (y2 - y1) * 0.5));
    const w = 18;
    sym = `
      <line x1="${x}" y1="${y1}" x2="${x}" y2="${ym - h / 2}" stroke="#0B2A4A" stroke-width="2.2"/>
      <rect x="${x - w / 2}" y="${ym - h / 2}" width="${w}" height="${h}" rx="2" fill="#FFF4D6" stroke="#0B2A4A" stroke-width="2"/>
      <line x1="${x}" y1="${ym + h / 2}" x2="${x}" y2="${y2}" stroke="#0B2A4A" stroke-width="2.2"/>`;
    valColor = '#0B2A4A';
  } else if (comp.type === 'L') {
    const r = 5.5;
    const h = 33; // 3 coils * 11px
    const sy = ym - h / 2;
    sym = `
      <line x1="${x}" y1="${y1}" x2="${x}" y2="${sy}" stroke="#0B2A4A" stroke-width="2.2"/>
      <path d="M${x} ${sy} A${r} ${r} 0 0 1 ${x} ${sy + 11} A${r} ${r} 0 0 1 ${x} ${sy + 22} A${r} ${r} 0 0 1 ${x} ${sy + 33}" fill="none" stroke="#B45309" stroke-width="2.4"/>
      <line x1="${x}" y1="${sy + 33}" x2="${x}" y2="${y2}" stroke="#0B2A4A" stroke-width="2.2"/>`;
    valColor = '#B45309';
  } else {
    // Capacitor (C)
    sym = `
      <line x1="${x}" y1="${y1}" x2="${x}" y2="${ym - 4.5}" stroke="#0B2A4A" stroke-width="2.2"/>
      <line x1="${x - 13}" y1="${ym - 4.5}" x2="${x + 13}" y2="${ym - 4.5}" stroke="#15803D" stroke-width="2.8"/>
      <line x1="${x - 13}" y1="${ym + 4.5}" x2="${x + 13}" y2="${ym + 4.5}" stroke="#15803D" stroke-width="2.8"/>
      <line x1="${x}" y1="${ym + 4.5}" x2="${x}" y2="${y2}" stroke="#0B2A4A" stroke-width="2.2"/>`;
    valColor = '#15803D';
  }

  const dx = side === 'right' ? 16 : -16;
  const anchor = side === 'right' ? 'start' : 'end';
  return `${sym}
    <text x="${x + dx}" y="${ym - 2}" text-anchor="${anchor}" font-size="10.5" font-weight="800" fill="#0B2A4A">${esc(comp.label)}</text>
    <text x="${x + dx}" y="${ym + 11}" text-anchor="${anchor}" font-size="9.6" font-weight="700" fill="${valColor}">${esc(comp.val)}</text>`;
}

function wrapDiagram(w, h, aria, inner, caption) {
  return `
  <div class="diagram-frame" style="margin:0.75rem 0 0.9rem 0; padding:0.75rem 0.85rem;">
    <svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(aria)}" style="max-width:100%; height:auto;">
      <rect x="0" y="0" width="${w}" height="${h}" rx="8" fill="#FFFFFF"/>
      ${inner}
    </svg>
    ${caption ? `<div class="diagram-caption">${caption}</div>` : ''}
  </div>`;
}

/** 1. SERIES CIRCUIT (2 or 3 components in closed loop) */
function svgSeries({ source, comps, currentLabel, title, caption }) {
  const W = 600, H = 200;
  const xL = 105, xR = 545, yT = 56, yB = 166;
  const n = comps.length;
  const startX = 158;
  const span = (xR - 12) - startX;
  const step = span / n;

  let body = `
    <text x="${W / 2}" y="18" text-anchor="middle" font-size="11" font-weight="800" fill="#1F5FA8">${esc(title || 'SERIES CIRCUIT SCHEMATIC')}</text>
    ${drawSource(source, xL, yT, yB)}
    <line x1="${xL}" y1="${yT}" x2="${startX}" y2="${yT}" stroke="#0B2A4A" stroke-width="2.2"/>
    <line x1="${xR - 12}" y1="${yT}" x2="${xR}" y2="${yT}" stroke="#0B2A4A" stroke-width="2.2"/>
    <line x1="${xR}" y1="${yT}" x2="${xR}" y2="${yB}" stroke="#0B2A4A" stroke-width="2.2"/>
    <line x1="${xL}" y1="${yB}" x2="${xR}" y2="${yB}" stroke="#0B2A4A" stroke-width="2.2"/>`;

  comps.forEach((c, idx) => {
    const cx1 = startX + idx * step;
    const cx2 = cx1 + step;
    body += drawCompH({ ...c, below: true }, cx1, cx2, yT);
  });

  if (currentLabel) {
    body += drawArrowH(xL + 8, startX - 6, yT - 13, currentLabel, -5);
  }
  if (source && source.type !== 'terminals') {
    body += drawCurrentFlowAnim([`M ${xL} ${yT} L ${xR} ${yT} L ${xR} ${yB} L ${xL} ${yB}`], source.type === 'ac');
  }
  return wrapDiagram(W, H, title || 'Series Circuit Schematic', body, caption);
}

/** 2. PARALLEL CIRCUIT (2 or 3 parallel branches in closed loop) */
function svgParallel({ source, branches, currentLabel, title, caption }) {
  const W = 620, H = 215;
  const xL = 105, yT = 48, yB = 186;
  const xs = branches.length === 2 ? [275, 455] : [220, 355, 490];
  const xLast = xs[xs.length - 1];

  let body = `
    <text x="${W / 2}" y="18" text-anchor="middle" font-size="11" font-weight="800" fill="#1F5FA8">${esc(title || 'PARALLEL CIRCUIT SCHEMATIC')}</text>
    ${drawSource(source, xL, yT, yB)}
    <line x1="${xL}" y1="${yT}" x2="${xLast}" y2="${yT}" stroke="#0B2A4A" stroke-width="2.2"/>
    <line x1="${xL}" y1="${yB}" x2="${xLast}" y2="${yB}" stroke="#0B2A4A" stroke-width="2.2"/>`;

  if (currentLabel) {
    body += drawArrowH(xL + 14, xs[0] - 18, yT - 12, currentLabel, -5);
  }

  branches.forEach((b, idx) => {
    const bx = xs[idx];
    body += drawCompV(b, bx, yT, yB, 'right');
    if (idx < branches.length - 1) {
      body += drawNode(bx, yT) + drawNode(bx, yB);
    }
    if (b.current) {
      body += drawArrowV(bx - 12, yT + 10, yT + 38, b.current, 'left');
    }
  });

  if (source && source.type !== 'terminals') {
    body += drawCurrentFlowAnim(xs.map(bx => `M ${xL} ${yT} L ${bx} ${yT} L ${bx} ${yB} L ${xL} ${yB}`), source.type === 'ac');
  }

  return wrapDiagram(W, H, title || 'Parallel Circuit Schematic', body, caption);
}

/** 3. SERIES-PARALLEL CIRCUIT (1 or 2 series components + 2 parallel branches) */
function svgSeriesParallel({ source, seriesComps, parallelBranches, currentLabel, title, caption }) {
  const W = 620, H = 215;
  const xL = 105, yT = 54, yB = 188;
  const twoSer = seriesComps.length >= 2;
  const serStart = 148;
  const serEnd = twoSer ? 334 : 284;
  const xP1 = twoSer ? 372 : 345;
  const xP2 = twoSer ? 500 : 485;

  let body = `
    <text x="${W / 2}" y="18" text-anchor="middle" font-size="11" font-weight="800" fill="#1F5FA8">${esc(title || 'SERIES–PARALLEL CIRCUIT SCHEMATIC')}</text>
    ${drawSource(source, xL, yT, yB)}
    <line x1="${xL}" y1="${yT}" x2="${serStart}" y2="${yT}" stroke="#0B2A4A" stroke-width="2.2"/>
    <line x1="${serEnd}" y1="${yT}" x2="${xP2}" y2="${yT}" stroke="#0B2A4A" stroke-width="2.2"/>
    <line x1="${xL}" y1="${yB}" x2="${xP2}" y2="${yB}" stroke="#0B2A4A" stroke-width="2.2"/>`;

  const step = (serEnd - serStart) / seriesComps.length;
  seriesComps.forEach((c, idx) => {
    body += drawCompH({ ...c, below: true }, serStart + idx * step, serStart + (idx + 1) * step, yT);
  });

  if (currentLabel) {
    body += drawArrowH(xL + 6, serStart - 6, yT - 13, currentLabel, -5);
  }

  const pXs = [xP1, xP2];
  parallelBranches.forEach((b, idx) => {
    const bx = pXs[idx];
    body += drawCompV(b, bx, yT, yB, 'right');
    if (idx === 0) body += drawNode(bx, yT) + drawNode(bx, yB);
    if (b.current) body += drawArrowV(bx - 12, yT + 10, yT + 38, b.current, 'left');
  });

  if (source && source.type !== 'terminals') {
    body += drawCurrentFlowAnim(pXs.map(bx => `M ${xL} ${yT} L ${bx} ${yT} L ${bx} ${yB} L ${xL} ${yB}`), source.type === 'ac');
  }

  return wrapDiagram(W, H, title || 'Series-Parallel Circuit Schematic', body, caption);
}

/** 4. PARALLEL-SERIES CIRCUIT (2 parallel branches, each with 2 series components) */
function svgParallelSeries({ source, branchA, branchB, currentLabel, title, caption }) {
  const W = 630, H = 240;
  const xL = 105, yT = 50, yM = 126, yB = 202;
  const xA = 258, xB = 456;

  let body = `
    <text x="${W / 2}" y="18" text-anchor="middle" font-size="11" font-weight="800" fill="#1F5FA8">${esc(title || 'PARALLEL–SERIES CIRCUIT SCHEMATIC')}</text>
    ${drawSource(source, xL, yT, yB)}
    <line x1="${xL}" y1="${yT}" x2="${xB}" y2="${yT}" stroke="#0B2A4A" stroke-width="2.2"/>
    <line x1="${xL}" y1="${yB}" x2="${xB}" y2="${yB}" stroke="#0B2A4A" stroke-width="2.2"/>
    ${drawNode(xA, yT)}
    ${drawNode(xA, yB)}
    <text x="${xA}" y="${yB + 22}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#1F5FA8">${esc(branchA.name || 'Branch A')}</text>
    <text x="${xB}" y="${yB + 22}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#15803D">${esc(branchB.name || 'Branch B')}</text>`;

  if (currentLabel) {
    body += drawArrowH(xL + 14, xA - 18, yT - 12, currentLabel, -5);
  }

  // Branch A: 2 vertical components in series
  body += drawCompV(branchA.c1, xA, yT, yM, 'right');
  body += drawCompV(branchA.c2, xA, yM, yB, 'right');
  if (branchA.current) body += drawArrowV(xA - 16, yT + 4, yT + 18, branchA.current, 'left');

  // Branch B: 2 vertical components in series
  body += drawCompV(branchB.c1, xB, yT, yM, 'right');
  body += drawCompV(branchB.c2, xB, yM, yB, 'right');
  if (branchB.current) body += drawArrowV(xB - 16, yT + 4, yT + 18, branchB.current, 'left');

  if (source && source.type !== 'terminals') {
    body += drawCurrentFlowAnim([
      `M ${xL} ${yT} L ${xA} ${yT} L ${xA} ${yB} L ${xL} ${yB}`,
      `M ${xL} ${yT} L ${xB} ${yT} L ${xB} ${yB} L ${xL} ${yB}`
    ], source.type === 'ac');
  }

  return wrapDiagram(W, H, title || 'Parallel-Series Circuit Schematic', body, caption);
}

/* ------------------------------------------------------------------
 * IEC 60617 component symbol helpers (shared by Topic pages)
 * ------------------------------------------------------------------ */

function f1(n) { return Math.round(n * 10) / 10; }

/**
 * Diode (IEC 60617-05-03-01) drawn on the straight segment Anode (ax,ay) -> Cathode (kx,ky).
 * Triangle points in the direction of conventional current; the bar marks the cathode (K).
 */
function diodeSym(ax, ay, kx, ky, opts = {}) {
  const s = opts.size || 8;
  const col = opts.color || '#0B2A4A';
  const wire = opts.wire || '#0B2A4A';
  const fill = opts.fill || '#FFFFFF';
  const len = Math.hypot(kx - ax, ky - ay);
  const ux = (kx - ax) / len, uy = (ky - ay) / len;
  const nx = -uy, ny = ux;
  const mx = (ax + kx) / 2, my = (ay + ky) / 2;
  const bx = mx - ux * s, by = my - uy * s; // triangle base centre (anode side)
  const tx = mx + ux * s, ty = my + uy * s; // triangle tip (cathode side)
  return `
    <line x1="${f1(ax)}" y1="${f1(ay)}" x2="${f1(bx)}" y2="${f1(by)}" stroke="${wire}" stroke-width="2"/>
    <polygon points="${f1(bx + nx * s)},${f1(by + ny * s)} ${f1(bx - nx * s)},${f1(by - ny * s)} ${f1(tx)},${f1(ty)}" fill="${fill}" stroke="${col}" stroke-width="1.8" stroke-linejoin="round"/>
    <line x1="${f1(tx + nx * s)}" y1="${f1(ty + ny * s)}" x2="${f1(tx - nx * s)}" y2="${f1(ty - ny * s)}" stroke="${col}" stroke-width="2.4"/>
    <line x1="${f1(tx)}" y1="${f1(ty)}" x2="${f1(kx)}" y2="${f1(ky)}" stroke="${wire}" stroke-width="2"/>`;
}

/**
 * Full-wave bridge rectifier (4 diodes) on a diamond.
 * Top = AC1, Bottom = AC2, Right = +DC (both cathodes meet), Left = 0 V / -DC (both anodes meet).
 */
function bridgeRectifier(cx, cy, rx, ry, opts = {}) {
  const T = [cx, cy - ry], R = [cx + rx, cy], B = [cx, cy + ry], L = [cx - rx, cy];
  const o = { size: opts.size || 7, color: opts.color || '#C2410C', wire: opts.wire || '#0B2A4A' };
  const lbl = opts.labels !== false;
  const fs = opts.fontSize || 9.5;
  return `
    ${diodeSym(L[0], L[1], T[0], T[1], o)}
    ${diodeSym(T[0], T[1], R[0], R[1], o)}
    ${diodeSym(B[0], B[1], R[0], R[1], o)}
    ${diodeSym(L[0], L[1], B[0], B[1], o)}
    <circle cx="${T[0]}" cy="${T[1]}" r="3.2" fill="#1F5FA8"/>
    <circle cx="${B[0]}" cy="${B[1]}" r="3.2" fill="#1F5FA8"/>
    <circle cx="${R[0]}" cy="${R[1]}" r="3.5" fill="#C92A2A"/>
    <circle cx="${L[0]}" cy="${L[1]}" r="3.5" fill="#0B2A4A"/>
    ${lbl ? `
    <text x="${f1(cx - rx / 2 - 8)}" y="${f1(cy - ry / 2 - 6)}" text-anchor="end" font-size="${fs}" font-weight="700" fill="${o.color}">D1</text>
    <text x="${f1(cx + rx / 2 + 8)}" y="${f1(cy - ry / 2 - 6)}" text-anchor="start" font-size="${fs}" font-weight="700" fill="${o.color}">D2</text>
    <text x="${f1(cx + rx / 2 + 8)}" y="${f1(cy + ry / 2 + 14)}" text-anchor="start" font-size="${fs}" font-weight="700" fill="${o.color}">D3</text>
    <text x="${f1(cx - rx / 2 - 8)}" y="${f1(cy + ry / 2 + 14)}" text-anchor="end" font-size="${fs}" font-weight="700" fill="${o.color}">D4</text>` : ''}`;
}

/**
 * Polarised (electrolytic) capacitor, vertical, IEC 60617-04-02-05 style:
 * positive plate = open rectangle with "+" sign (top), negative plate = solid bar (bottom).
 */
function polarCapV(x, y1, y2, opts = {}) {
  const ym = (y1 + y2) / 2;
  const w = opts.halfWidth || 17;
  const col = opts.color || '#0B2A4A';
  return `
    <line x1="${x}" y1="${y1}" x2="${x}" y2="${ym - 9}" stroke="#0B2A4A" stroke-width="2"/>
    <rect x="${x - w}" y="${ym - 9}" width="${2 * w}" height="5" fill="#FFFFFF" stroke="${col}" stroke-width="1.8"/>
    <rect x="${x - w}" y="${ym + 3}" width="${2 * w}" height="5" fill="${col}" stroke="${col}" stroke-width="1"/>
    <line x1="${x}" y1="${ym + 8}" x2="${x}" y2="${y2}" stroke="#0B2A4A" stroke-width="2"/>
    <text x="${x + w + 3}" y="${ym - 9}" font-size="12" font-weight="800" fill="#C92A2A">+</text>`;
}

/** Non-polarised capacitor, vertical (two equal plates). */
function capV(x, y1, y2, opts = {}) {
  const ym = (y1 + y2) / 2;
  const w = opts.halfWidth || 12;
  const col = opts.color || '#0B2A4A';
  return `
    <line x1="${x}" y1="${y1}" x2="${x}" y2="${ym - 5}" stroke="#0B2A4A" stroke-width="1.8"/>
    <line x1="${x - w}" y1="${ym - 5}" x2="${x + w}" y2="${ym - 5}" stroke="${col}" stroke-width="2.5"/>
    <line x1="${x - w}" y1="${ym + 5}" x2="${x + w}" y2="${ym + 5}" stroke="${col}" stroke-width="2.5"/>
    <line x1="${x}" y1="${ym + 5}" x2="${x}" y2="${y2}" stroke="#0B2A4A" stroke-width="1.8"/>`;
}

/**
 * NPN bipolar transistor (IEC 60617-05-05-01), vertical: collector up, emitter down, base from the left.
 * (cx, cy) = centre of the envelope circle; returns pin coordinates via the svg only.
 * Collector pin at (cx + 8, cy - r - lead), emitter pin at (cx + 8, cy + r + lead), base pin at (cx - r - lead, cy).
 */
function npnSym(cx, cy, opts = {}) {
  const r = opts.r || 18;
  const col = opts.color || '#0B2A4A';
  const fill = opts.fill || '#FFFFFF';
  const bx = cx - 6;           // base bar x
  const px = cx + 8;           // collector / emitter pin x
  const lead = opts.lead || 0; // extra lead length outside the circle
  const cY = cy - r - lead, eY = cy + r + lead;
  const bLead = opts.baseLead !== undefined ? opts.baseLead : lead;
  // emitter diagonal from base bar (bx, cy+5) to (px, cy+12); arrow head at the emitter end, pointing outward
  const ex1 = bx, ey1 = cy + 5, ex2 = px, ey2 = cy + 13;
  const ux = (ex2 - ex1) / Math.hypot(ex2 - ex1, ey2 - ey1), uy = (ey2 - ey1) / Math.hypot(ex2 - ex1, ey2 - ey1);
  const ax = ex2 - ux * 1, ay = ey2 - uy * 1;
  const hb = 7, hw = 3.6;
  const p1 = [ax - ux * hb - uy * hw, ay - uy * hb + ux * hw];
  const p2 = [ax - ux * hb + uy * hw, ay - uy * hb - ux * hw];
  return `
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${col}" stroke-width="1.6"/>
    <line x1="${bx}" y1="${cy - 10}" x2="${bx}" y2="${cy + 10}" stroke="${col}" stroke-width="2.6"/>
    <line x1="${cx - r - bLead}" y1="${cy}" x2="${bx}" y2="${cy}" stroke="${col}" stroke-width="2"/>
    <line x1="${bx}" y1="${cy - 5}" x2="${px}" y2="${cy - 13}" stroke="${col}" stroke-width="2"/>
    <line x1="${px}" y1="${cy - 13}" x2="${px}" y2="${cY}" stroke="${col}" stroke-width="2"/>
    <line x1="${ex1}" y1="${ey1}" x2="${ex2}" y2="${ey2}" stroke="${col}" stroke-width="2"/>
    <polygon points="${f1(ax)},${f1(ay)} ${f1(p1[0])},${f1(p1[1])} ${f1(p2[0])},${f1(p2[1])}" fill="${col}"/>
    <line x1="${px}" y1="${ey2}" x2="${px}" y2="${eY}" stroke="${col}" stroke-width="2"/>`;
}

module.exports = {
  diodeSym,
  bridgeRectifier,
  polarCapV,
  capV,
  npnSym,
  svgSeries,
  svgParallel,
  svgSeriesParallel,
  svgParallelSeries
};
