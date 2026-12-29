/* ==========================================================================
   DJJ20263 Engineering Graph Engine (Auto-Scale, Academic Axes, Marking Points & Interactive Probe)
   Provides:
   - EETGraph.niceStep(rawMax, divs) / EETGraph.niceSymmetric(peakVal, divs)
   - EETGraph.drawGrid(ctx, W, H, pad, opts)
   - EETGraph.drawMarkers(ctx, plotBox, markers)
   - EETGraph.drawProbe(ctx, plotBox, probeX, xText, items)
   - EETGraph.bindPointerProbe(canvas, getPlotBox, onMove, onReset)
   ========================================================================== */
(function () {
  'use strict';

  function niceStep(range, targetDivs) {
    var divs = Math.max(2, targetDivs || 4);
    var safeRange = Math.max(1e-6, Math.abs(range));
    var rough = safeRange / divs;
    var exp = Math.floor(Math.log10(rough));
    var mag = Math.pow(10, exp);
    var frac = rough / mag;
    var niceFrac = 1;
    if (frac <= 1.0) niceFrac = 1;
    else if (frac <= 1.5) niceFrac = 1.5;
    else if (frac <= 2.0) niceFrac = 2;
    else if (frac <= 2.5) niceFrac = 2.5;
    else if (frac <= 5.0) niceFrac = 5;
    else niceFrac = 10;
    return niceFrac * mag;
  }

  function niceSymmetric(peakVal, halfDivs) {
    var d = Math.max(2, halfDivs || 4);
    var target = Math.max(1e-3, Math.abs(peakVal) * 1.18);
    var step = niceStep(target, d);
    return { yMin: -step * d, yMax: step * d, step: step, divs: d * 2 };
  }

  function niceRange(minVal, maxVal, divs) {
    var d = Math.max(2, divs || 5);
    var lo = Math.min(minVal, maxVal);
    var hi = Math.max(minVal, maxVal);
    if (Math.abs(hi - lo) < 1e-6) {
      hi = lo + 10;
    }
    var span = (hi - lo) * 1.15;
    var step = niceStep(span, d);
    var yMin = Math.floor(lo / step) * step;
    var yMax = Math.ceil((hi + (hi - lo) * 0.12) / step) * step;
    if (yMax <= yMin) yMax = yMin + step * d;
    return { yMin: yMin, yMax: yMax, step: step };
  }

  function fmtNum(val, step) {
    if (Math.abs(val) < 1e-9) return '0';
    var absStep = Math.abs(step || val);
    if (absStep >= 10) return Math.round(val).toString();
    if (absStep >= 1) return Number(val.toFixed(1)).toString();
    if (absStep >= 0.1) return Number(val.toFixed(2)).toString();
    return Number(val.toFixed(3)).toString();
  }

  function drawGrid(ctx, W, H, pad, opts) {
    var xMin = opts.xMin || 0;
    var xMax = opts.xMax || 100;
    var yMin = opts.yMin;
    var yMax = opts.yMax;
    var xTicks = opts.xTicks || 8;
    var yTicks = opts.yTicks || 6;
    var xLabel = opts.xLabel || 'X';
    var yLabel = opts.yLabel || 'Y';
    var xUnit = opts.xUnit || '';
    var yUnit = opts.yUnit || '';

    var plotW = W - pad.l - pad.r;
    var plotH = H - pad.t - pad.b;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#0B1324';
    ctx.fillRect(pad.l, pad.t, plotW, plotH);

    var xStep = (xMax - xMin) / xTicks;
    var yStep = (yMax - yMin) / yTicks;

    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 1;
    ctx.font = '10.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#94A3B8';

    for (var i = 0; i <= xTicks; i++) {
      var x = pad.l + (plotW * i) / xTicks;
      ctx.beginPath();
      ctx.moveTo(x, pad.t);
      ctx.lineTo(x, pad.t + plotH);
      ctx.stroke();

      var xv = xMin + xStep * i;
      ctx.textAlign = 'center';
      ctx.fillText(fmtNum(xv, xStep) + (xUnit && i === xTicks ? '' : ''), x, pad.t + plotH + 15);
    }

    for (var j = 0; j <= yTicks; j++) {
      var y = pad.t + (plotH * j) / yTicks;
      ctx.beginPath();
      ctx.moveTo(pad.l, y);
      ctx.lineTo(pad.l + plotW, y);
      ctx.stroke();

      var yv = yMax - yStep * j;
      ctx.textAlign = 'right';
      ctx.fillText(fmtNum(yv, yStep) + yUnit, pad.l - 7, y + 3.5);
    }

    // Zero reference line
    if (yMin <= 0 && yMax >= 0) {
      var y0 = pad.t + (plotH * yMax) / (yMax - yMin);
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(pad.l, y0);
      ctx.lineTo(pad.l + plotW, y0);
      ctx.stroke();
    }

    // Axes border
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(pad.l, pad.t, plotW, plotH);

    // Axis Titles
    ctx.fillStyle = '#E0A526';
    ctx.font = 'bold 11.5px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(xLabel, pad.l + plotW / 2, H - 7);

    ctx.save();
    ctx.translate(15, pad.t + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(yLabel, 0, 0);
    ctx.restore();

    return {
      l: pad.l, t: pad.t, w: plotW, h: plotH,
      plotW: plotW, plotH: plotH,
      xMin: xMin, xMax: xMax, yMin: yMin, yMax: yMax,
      mapX: function (v) { return pad.l + ((v - xMin) / (xMax - xMin)) * plotW; },
      mapY: function (v) { return pad.t + ((yMax - v) / (yMax - yMin)) * plotH; },
      unmapX: function (px) { return xMin + ((px - pad.l) / plotW) * (xMax - xMin); }
    };
  }

  // Draw key marking dots + clean value pills along a waveform
  function drawMarkers(ctx, box, markers) {
    if (!markers || !markers.length) return;
    ctx.save();
    ctx.font = 'bold 10px "Segoe UI", system-ui, sans-serif';
    for (var i = 0; i < markers.length; i++) {
      var m = markers[i];
      if (!isFinite(m.x) || !isFinite(m.y)) continue;
      if (m.x < box.l - 1 || m.x > box.l + box.w + 1) continue;
      var cy = Math.max(box.t + 4, Math.min(box.t + box.h - 4, m.y));

      // Glowing dot
      ctx.fillStyle = m.color || '#FDE047';
      ctx.beginPath();
      ctx.arc(m.x, cy, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      if (m.label) {
        var tw = ctx.measureText(m.label).width;
        var bw = tw + 10;
        var bh = 16;
        var above = (m.pos === 'below') ? false : (m.pos === 'above' ? true : (cy > box.t + 26));
        var bx = Math.max(box.l + 3, Math.min(box.l + box.w - bw - 3, m.x - bw / 2));
        var by = above ? Math.max(box.t + 3, cy - bh - 7) : Math.min(box.t + box.h - bh - 3, cy + 7);

        ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeStyle = m.color || '#FDE047';
        ctx.lineWidth = 1;
        ctx.strokeRect(bx, by, bw, bh);

        ctx.fillStyle = '#F8FAFC';
        ctx.textAlign = 'center';
        ctx.fillText(m.label, bx + bw / 2, by + 11.5);
      }
    }
    ctx.restore();
  }

  // Draw interactive vertical probe cursor + dots + floating HUD readout
  function drawProbe(ctx, box, probePx, headerText, items) {
    if (!isFinite(probePx)) return;
    var px = Math.max(box.l, Math.min(box.l + box.w, probePx));

    ctx.save();
    // Vertical crosshair line
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(px, box.t);
    ctx.lineTo(px, box.t + box.h);
    ctx.stroke();
    ctx.setLineDash([]);

    // Snap dots on each curve
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (!isFinite(it.py)) continue;
      var cy = Math.max(box.t + 2, Math.min(box.t + box.h - 2, it.py));
      ctx.fillStyle = it.color || '#38BDF8';
      ctx.beginPath();
      ctx.arc(px, cy, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Floating HUD box (auto-flips left/right)
    ctx.font = 'bold 10.5px "Segoe UI", system-ui, sans-serif';
    var maxW = ctx.measureText(headerText).width;
    for (var j = 0; j < items.length; j++) {
      var w = ctx.measureText(items[j].text).width + 12;
      if (w > maxW) maxW = w;
    }
    var hudW = Math.min(box.w - 12, maxW + 18);
    var hudH = 22 + items.length * 15 + 4;
    var placeRight = (px + 12 + hudW <= box.l + box.w - 4);
    var hx = placeRight ? (px + 10) : Math.max(box.l + 4, px - hudW - 10);
    var hy = box.t + 8;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
    ctx.fillRect(hx, hy, hudW, hudH);
    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(hx, hy, hudW, hudH);

    ctx.fillStyle = '#FDE047';
    ctx.textAlign = 'left';
    ctx.fillText(headerText, hx + 8, hy + 14);

    ctx.font = '600 10.5px "Segoe UI", system-ui, sans-serif';
    for (var k = 0; k < items.length; k++) {
      ctx.fillStyle = items[k].color || '#E2E8F0';
      ctx.fillText('● ' + items[k].text, hx + 8, hy + 29 + k * 15);
    }
    ctx.restore();
  }

  // Subtle interactive hint pill inside canvas bottom-right
  function drawHint(ctx, box, text) {
    ctx.save();
    ctx.font = '600 9.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
    ctx.textAlign = 'right';
    ctx.fillText(text || 'Click / drag graph to move marking point (dbl-click reset)', box.l + box.w - 6, box.t + box.h - 6);
    ctx.restore();
  }

  // Attach unified mouse + touch click/drag probe to any canvas
  function bindPointerProbe(canvas, getPlotBox, onMove, onReset) {
    if (!canvas || canvas.__eetProbeBound) return;
    canvas.__eetProbeBound = true;
    canvas.style.cursor = 'crosshair';
    canvas.style.touchAction = 'none';

    var dragging = false;

    function emit(e) {
      var box = getPlotBox();
      if (!box) return;
      var rect = canvas.getBoundingClientRect();
      var scaleX = canvas.width / rect.width;
      var scaleY = canvas.height / rect.height;
      var cx = (e.clientX - rect.left) * scaleX;
      var cy = (e.clientY - rect.top) * scaleY;
      var frac = Math.max(0, Math.min(1, (cx - box.l) / box.w));
      onMove(frac, cx, cy, box);
    }

    canvas.addEventListener('pointerdown', function (e) {
      dragging = true;
      if (canvas.setPointerCapture) {
        try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      }
      emit(e);
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      emit(e);
    });
    canvas.addEventListener('pointerup', function () { dragging = false; });
    canvas.addEventListener('pointercancel', function () { dragging = false; });
    canvas.addEventListener('dblclick', function () {
      dragging = false;
      if (typeof onReset === 'function') onReset();
    });
  }

  window.EETGraph = {
    niceStep: niceStep,
    niceSymmetric: niceSymmetric,
    niceRange: niceRange,
    fmtNum: fmtNum,
    drawGrid: drawGrid,
    drawMarkers: drawMarkers,
    drawProbe: drawProbe,
    drawHint: drawHint,
    bindPointerProbe: bindPointerProbe
  };
})();
