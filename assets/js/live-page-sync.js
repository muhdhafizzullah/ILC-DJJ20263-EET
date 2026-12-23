/**
 * Live Page Sync for DJJ20263 Electrical and Electronic Technology
 * Politeknik Merlimau Melaka (PMM)
 *
 * Lets students see the lecturer's cursor, laser pointer, pen/highlighter
 * annotations, scroll position, open sections and current page in real time.
 *
 * - Staff/Admin broadcast (via the Laser / Annotate dock in app.js).
 * - Students join a classroom room code and follow (or free browse).
 * - Coordinates are anchor-relative: every point is stored as a fraction
 *   (0..1) of a content element's box, so positions stay correct on any
 *   screen size, zoom level or sidebar layout.
 * - MQTT over secure WebSocket (same broker as Live Slides).
 *   Topic prefix: pmm/djj20263/page/<ROOM>
 *     /state    retained  {live, page, focus, open[], ts}
 *     /strokes  retained  {page, strokes[], ts}
 *     /ink      transient {page, stroke|null}
 *     /pointer  transient {page, visible, tool, a, x, y, click, ts}
 *     /presence transient {id, ts}  (students only)
 */
(function () {
  'use strict';
  if (window.EETLivePage) return;

  var PAGE = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
  var EXCLUDED = ['login.html', 'interactive_slides.html', 'lecturer_dashboard.html', 'student_analytics.html', 'diagnostic_analytics.html'];
  if (EXCLUDED.indexOf(PAGE) !== -1) return;

  var BROKER = 'wss://broker.emqx.io:8084/mqtt';
  var MQTT_SRC = 'https://unpkg.com/mqtt@5.10.1/dist/mqtt.min.js';
  var STAFF_KEY = 'djj20263_livepage_staff_v1';
  var STUDENT_KEY = 'djj20263_livepage_student_v1';
  var DEFAULT_ROOM = 'PMM-EET-2026';
  var PENDING_ROOM_KEY = 'djj20263_livepage_pending_room'; // written by auth.js, survives login and lock redirects
  var NAV_KEY = 'djj20263_livepage_last_nav';
  var STALE_MS = 120000;
  var OFFLINE_MS = 40000;
  var FOCUS_RATIO = 0.3;

  var auth = window.EETAuth;
  var isStaff = !!(auth && typeof auth.isStaffOrAdmin === 'function' && auth.isStaffOrAdmin());
  var myId = 'p_' + Math.random().toString(36).slice(2, 10);

  var client = null;
  var room = DEFAULT_ROOM;
  var connected = false;

  // ---------------------------------------------------------------- utils
  function sanitizeRoom(r) {
    return String(r || '').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 40) || DEFAULT_ROOM;
  }
  function prefix() { return 'pmm/djj20263/page/' + room; }
  function readStore(key) {
    try { return JSON.parse(window.sessionStorage.getItem(key) || 'null'); } catch (e) { return null; }
  }
  function writeStore(key, val) {
    try {
      if (val === null) window.sessionStorage.removeItem(key);
      else window.sessionStorage.setItem(key, JSON.stringify(val));
    } catch (e) { /* storage unavailable */ }
  }
  function r5(n) { return Math.round(n * 100000) / 100000; }
  function sx() { return window.scrollX || window.pageXOffset || 0; }
  function sy() { return window.scrollY || window.pageYOffset || 0; }

  function loadMqtt(cb) {
    if (window.mqtt && typeof window.mqtt.connect === 'function') { cb(); return; }
    var existing = document.querySelector('script[data-eet-mqtt]');
    if (existing) { existing.addEventListener('load', cb); return; }
    var s = document.createElement('script');
    s.src = MQTT_SRC;
    s.async = true;
    s.setAttribute('data-eet-mqtt', '1');
    s.onload = cb;
    s.onerror = function () {
      s.remove();
      staff.error = 'Live connection library failed to load. Check your internet connection, then click to try again.';
      if (isStaff) { staff.live = false; refreshStaffButton(); }
      else setStatusText('Live connection library failed to load. Check your internet connection.');
    };
    document.head.appendChild(s);
  }

  function publish(sub, obj, retain) {
    if (!client || !connected) return;
    try { client.publish(prefix() + '/' + sub, JSON.stringify(obj), { retain: !!retain, qos: 0 }); } catch (e) { /* ignore */ }
  }

  // ------------------------------------------------------ anchor encoding
  var OVERLAY_SEL = '#eet-ann-canvas, #eet-laser-canvas, #eet-ann-dock, #eet-ann-fab, .eet-live-layer, .eet-live-pill, #eet-cb-fab, #eet-cb-panel';
  // Notices that tracker.js adds for students only. They must not count as siblings,
  // otherwise the same path would point at different elements for staff and students.
  var ROLE_SEL = '.chain-lock-banner, #student-unlock-notice, #chain-redirect-notice, #hub-chain-hint, .topic-lock-pill, .seq-lock-hint, #eet-lock-toast';
  var MEDIA_TAGS = /^(svg|img|canvas|video)$/i;
  var INLINE_TAGS = /^(SPAN|A|STRONG|EM|B|I|U|S|CODE|SMALL|SUB|SUP|MARK|KBD|ABBR|LABEL|BR|Q|CITE|VAR|SAMP|TIME|DFN)$/;

  function isOverlay(el) { return !!(el && el.closest && el.closest(OVERLAY_SEL)); }
  function contentChildren(p) {
    var out = [];
    for (var i = 0; i < p.children.length; i++) {
      var c = p.children[i];
      if (c.tagName === 'SCRIPT' || c.tagName === 'STYLE' || c.matches(OVERLAY_SEL) || c.matches(ROLE_SEL)) continue;
      out.push(c);
    }
    return out;
  }
  function blockAnchor(el) {
    var cur = el;
    if (cur && cur.ownerSVGElement) {
      var top = cur.ownerSVGElement;
      while (top.ownerSVGElement) top = top.ownerSVGElement;
      cur = top;
    }
    while (cur && cur !== document.body && INLINE_TAGS.test(cur.tagName)) cur = cur.parentElement;
    return cur || document.body;
  }
  // In a gap or padding the hit element is a tall container. Use the nearest child block
  // instead, because a fraction of a tall box drifts when text wraps differently.
  function refineAnchor(el, cx, cy) {
    for (var depth = 0; depth < 8; depth++) {
      if (MEDIA_TAGS.test(el.tagName) || INLINE_TAGS.test(el.tagName)) return el;
      var pr = el.getBoundingClientRect();
      var best = null, bestD = 90;
      var kids = contentChildren(el);
      for (var i = 0; i < kids.length; i++) {
        if (INLINE_TAGS.test(kids[i].tagName)) continue;
        var r = kids[i].getBoundingClientRect();
        if (r.height <= 0 || r.width < pr.width * 0.3) continue;
        var dx = Math.max(r.left - cx, 0, cx - r.right), dy = Math.max(r.top - cy, 0, cy - r.bottom);
        var d = Math.sqrt(dx * dx + dy * dy);
        if (d < bestD) { bestD = d; best = kids[i]; }
      }
      if (!best) return el;
      el = best;
    }
    return el;
  }
  function anchorAt(cx, cy) {
    var list = document.elementsFromPoint ? document.elementsFromPoint(cx, cy) : [document.elementFromPoint(cx, cy)];
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (!el || isOverlay(el)) continue;
      if (el === document.documentElement) return document.body;
      return refineAnchor(blockAnchor(el), cx, cy);
    }
    return document.body;
  }
  // The fullscreen figure viewer shows a copy of a figure. Point students at the original on the page.
  function lightboxSource(el) {
    var lb = document.getElementById('eet-fig-lightbox');
    if (!lb || !lb._sourceMedia || !lb.classList.contains('open')) return null;
    if (el && !(MEDIA_TAGS.test(el.tagName) && lb.contains(el))) return null;
    return lb._sourceMedia;
  }
  function anchorPath(el) { return pathFor(lightboxSource(el) || el); }
  function pathFor(el) {
    var parts = [];
    var cur = el;
    while (cur && cur !== document.body && cur.nodeType === 1) {
      if (cur.id && !isOverlay(cur)) return '#' + cur.id + (parts.length ? '/' + parts.join('/') : '');
      var p = cur.parentElement;
      if (!p) break;
      parts.unshift(contentChildren(p).indexOf(cur));
      cur = p;
    }
    return '/' + parts.join('/');
  }
  function resolvePath(path, cache) {
    if (!path) return document.body;
    if (cache && Object.prototype.hasOwnProperty.call(cache, path)) return cache[path];
    var base, rest;
    if (path.charAt(0) === '#') {
      var cut = path.indexOf('/');
      base = document.getElementById(cut < 0 ? path.slice(1) : path.slice(1, cut));
      rest = cut < 0 ? '' : path.slice(cut + 1);
    } else {
      base = document.body;
      rest = path.slice(1);
    }
    if (base && rest) {
      var idx = rest.split('/');
      for (var i = 0; i < idx.length; i++) {
        var kids = contentChildren(base);
        var n = parseInt(idx[i], 10);
        if (!(n >= 0) || !kids[n]) { base = null; break; }
        base = kids[n];
      }
    }
    if (cache) cache[path] = base || null;
    return base || null;
  }
  function visibleRect(el) {
    if (!el) return null;
    var r = el.getBoundingClientRect();
    if (r.width <= 0 && r.height <= 0) return null;
    return r;
  }
  function encodeClient(cx, cy) {
    var el = anchorAt(cx, cy);
    var r = el.getBoundingClientRect();
    return { a: anchorPath(el), x: r5((cx - r.left) / (r.width || 1)), y: r5((cy - r.top) / (r.height || 1)) };
  }
  function decodeClient(a, x, y, cache) {
    var r = visibleRect(resolvePath(a, cache));
    if (!r) return null;
    return { x: r.left + x * r.width, y: r.top + y * r.height };
  }
  function encodeStroke(s) {
    if (!s || !s.points || !s.points.length) return null;
    if (s._liveEnc) return s._liveEnc;
    var el = s._liveEl || document.body;
    var r = el.getBoundingClientRect();
    var left = r.left + sx(), top = r.top + sy();
    var w = r.width || 1, h = r.height || 1;
    var pts = [];
    for (var i = 0; i < s.points.length; i++) {
      pts.push([r5((s.points[i].x - left) / w), r5((s.points[i].y - top) / h)]);
    }
    var enc = { a: s._liveAnchor || '/', c: s.color, w: s.width, o: s.alpha, p: pts };
    if (MEDIA_TAGS.test(el.tagName)) enc.bw = Math.round(r.width); // figures scale, so scale the pen width too
    return enc;
  }
  function focusPoint() {
    var main = document.querySelector('main') || document.querySelector('.topic-content') || document.querySelector('.container') || document.body;
    var mr = main.getBoundingClientRect();
    var cx = Math.max(4, Math.min(window.innerWidth - 4, mr.left + Math.min(mr.width, window.innerWidth) / 2));
    return { cx: cx, cy: Math.round(window.innerHeight * FOCUS_RATIO) };
  }
  function sectionKey(s) { return s.id || pathFor(s); } // glossary sections have no id
  function openSectionIds() {
    var ids = [];
    document.querySelectorAll('.topic-section.open').forEach(function (s) { ids.push(sectionKey(s)); });
    return ids;
  }

  // ------------------------------------------------------------- styles
  function injectStyles() {
    if (document.getElementById('eet-live-style')) return;
    var st = document.createElement('style');
    st.id = 'eet-live-style';
    st.textContent = [
      '.eet-live-layer{position:fixed;inset:0;pointer-events:none;z-index:10045;}',
      '.eet-live-canvas{position:absolute;inset:0;width:100%;height:100%;}',
      '.eet-live-cursor{position:absolute;left:0;top:0;display:none;transform:translate(-3px,-2px);transition:left 0.06s linear,top 0.06s linear;}',
      '.eet-live-cursor svg{display:block;filter:drop-shadow(0 2px 3px rgba(2,6,23,0.45));}',
      '.eet-live-cursor-tag{position:absolute;left:18px;top:18px;background:#1F5FA8;color:#FFFFFF;font:700 11px/1 system-ui,sans-serif;padding:4px 7px;border-radius:6px;white-space:nowrap;border:1px solid #E0A526;}',
      '.eet-live-laser{position:absolute;left:0;top:0;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;display:none;background:radial-gradient(circle,rgba(255,255,255,0.98) 0%,rgba(239,68,68,0.95) 30%,rgba(239,68,68,0.35) 65%,rgba(239,68,68,0) 100%);box-shadow:0 0 16px 5px rgba(239,68,68,0.55);transition:left 0.05s linear,top 0.05s linear;}',
      '.eet-live-ripple{position:absolute;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;border:2.5px solid rgba(239,68,68,0.85);animation:eetLiveRipple 0.45s ease-out forwards;}',
      '@keyframes eetLiveRipple{from{transform:scale(1);opacity:1;}to{transform:scale(3.6);opacity:0;}}',
      '.eet-live-pill{position:fixed;left:20px;bottom:20px;z-index:10057;display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;max-width:calc(100vw - 200px);background:rgba(15,23,42,0.94);color:#F8FAFC;border:1.5px solid rgba(225,171,55,0.75);border-radius:999px;padding:6px 8px 6px 12px;font:700 0.78rem/1.2 system-ui,sans-serif;box-shadow:0 8px 22px rgba(11,42,74,0.34);}',
      '.eet-live-pill.idle{padding:9px 15px;cursor:pointer;background:linear-gradient(135deg,#0B2A4A 0%,#1F5FA8 100%);}',
      '.eet-live-dot{width:8px;height:8px;border-radius:50%;background:#94A3B8;display:inline-block;}',
      '.eet-live-dot.on{background:#EF4444;box-shadow:0 0 8px #EF4444;animation:eetLivePulse 1.4s infinite;}',
      '@keyframes eetLivePulse{50%{opacity:0.35;}}',
      '.eet-live-pill button{background:rgba(255,255,255,0.1);color:#E2E8F0;border:1px solid rgba(255,255,255,0.2);border-radius:999px;padding:4px 9px;font:700 0.72rem/1 system-ui,sans-serif;cursor:pointer;}',
      '.eet-live-pill button:hover{background:rgba(255,255,255,0.22);color:#FFFFFF;}',
      '.eet-ann-btn.live-on{background:#DC2626;border-color:#FCA5A5;color:#FFFFFF;}',
      '@media (max-width:640px){.eet-live-pill{left:12px;bottom:14px;font-size:0.72rem;max-width:calc(100vw - 96px);border-radius:16px;}}',
      '@media print{.eet-live-layer,.eet-live-pill{display:none !important;}}'
    ].join('\n');
    document.head.appendChild(st);
  }

  // ================================================================ STAFF
  var staff = {
    live: false,
    error: '',
    pointerTimer: null,
    pointerLast: 0,
    pointerArgs: null,
    keepTimer: null,
    lastInk: 0,
    inkTimer: null,
    stateTimer: null,
    beatTimer: null,
    peers: {},
    getStrokes: null,
    inkVisible: true
  };

  function staffPeerCount() {
    var now = Date.now(), n = 0;
    Object.keys(staff.peers).forEach(function (k) { if (now - staff.peers[k] < OFFLINE_MS) n++; else delete staff.peers[k]; });
    return n;
  }
  function refreshStaffButton() {
    var btn = document.getElementById('eet-ann-live');
    var fab = document.getElementById('eet-ann-fab');
    if (btn) {
      btn.classList.toggle('live-on', staff.live);
      btn.textContent = staff.live ? (connected ? '🔴 LIVE ' + room + ' (' + staffPeerCount() + ')' : '⏳ Connecting ' + room) : (staff.error ? '⚠️ Go Live failed' : '📡 Go Live');
      btn.title = staff.live ? 'Broadcasting to students in room ' + room + '. Click to stop.' : staff.error || 'Broadcast cursor, laser, annotations and scrolling to students in real time';
    }
    var linkBtn = document.getElementById('eet-ann-live-link');
    if (linkBtn) linkBtn.style.display = staff.live ? 'inline-flex' : 'none';
    if (fab) {
      var label = fab.querySelector('span:last-child');
      if (label) label.textContent = staff.live ? 'LIVE ' + room + ' | Laser / Annotate' : 'Laser / Annotate';
    }
  }
  function staffState(live) {
    var fig = lightboxSource(null);
    var f = focusPoint();
    var focus = fig ? { a: pathFor(fig), x: 0.5, y: 0.15 } : encodeClient(f.cx, f.cy);
    return { live: live, page: PAGE, focus: focus, open: openSectionIds(), ts: Date.now() };
  }
  function publishStaffState() {
    if (!staff.live) return;
    var st = staffState(true);
    // A hidden tab must not pull students away from the tab the lecturer is presenting
    if (document.hidden) { st.bg = true; publish('state', st, false); return; }
    publish('state', st, true);
  }
  function scheduleStaffState() {
    if (!staff.live || staff.stateTimer) return;
    staff.stateTimer = setTimeout(function () { staff.stateTimer = null; publishStaffState(); }, 220);
  }
  function publishStrokes() {
    if (!staff.live || document.hidden) return;
    var list = (staff.inkVisible && typeof staff.getStrokes === 'function') ? (staff.getStrokes() || []) : [];
    var enc = [];
    var budget = 12000; // points; the newest strokes win
    for (var i = list.length - 1; i >= 0 && budget > 0; i--) {
      var e = encodeStroke(list[i]);
      if (!e) continue;
      budget -= e.p.length;
      enc.unshift(e);
    }
    publish('strokes', { page: PAGE, strokes: enc, ts: Date.now() }, true);
  }
  function connectStaff() {
    loadMqtt(function () {
      if (isStaff ? !staff.live : !stu.joined) return; // stopped while the library was loading
      if (client) { try { client.end(true); } catch (e) { /* ignore */ } }
      var c = client = window.mqtt.connect(BROKER, { clientId: 'eetpg_l_' + myId + '_' + Date.now().toString(36), clean: true, reconnectPeriod: 3000, connectTimeout: 10000 });
      client.on('connect', function () {
        if (c !== client) return;
        connected = true;
        client.subscribe(prefix() + '/presence');
        publishStaffState();
        publishStrokes();
        refreshStaffButton();
      });
      client.on('close', function () { if (c !== client) return; connected = false; refreshStaffButton(); });
      client.on('message', function (topic, payload) {
        if (!topic.endsWith('/presence')) return;
        var d; try { d = JSON.parse(payload.toString()); } catch (e) { return; }
        if (!d || !d.id) return;
        var isNew = !staff.peers[d.id];
        staff.peers[d.id] = Date.now();
        if (isNew) { publishStaffState(); publishStrokes(); }
        refreshStaffButton();
      });
    });
    if (staff.keepTimer) clearInterval(staff.keepTimer);
    staff.keepTimer = setInterval(function () { if (staff.pointerArgs && !document.hidden) sendPointer(); }, 2500); // keep a resting pointer visible
    if (staff.beatTimer) clearInterval(staff.beatTimer);
    staff.beatTimer = setInterval(function () { publishStaffState(); refreshStaffButton(); }, 10000);
  }
  function startBroadcast(r) {
    room = sanitizeRoom(r);
    staff.live = true;
    staff.error = '';
    writeStore(STAFF_KEY, { room: room, live: true });
    connectStaff();
    refreshStaffButton();
  }
  function stopBroadcast() {
    clearPointer();
    if (staff.stateTimer) { clearTimeout(staff.stateTimer); staff.stateTimer = null; }
    if (staff.keepTimer) { clearInterval(staff.keepTimer); staff.keepTimer = null; }
    if (connected) {
      publish('state', { live: false, page: PAGE, ts: Date.now() }, true);
      publish('strokes', { page: PAGE, strokes: [], ts: Date.now() }, true);
      publish('pointer', { page: PAGE, visible: false, ts: Date.now() }, false);
    }
    staff.live = false;
    writeStore(STAFF_KEY, { room: room, live: false });
    if (staff.beatTimer) { clearInterval(staff.beatTimer); staff.beatTimer = null; }
    var c = client;
    setTimeout(function () { if (c) { try { c.end(); } catch (e) { /* ignore */ } } }, 400);
    client = null;
    connected = false;
    staff.peers = {};
    refreshStaffButton();
  }
  function sendPointer() {
    if (staff.pointerTimer) { clearTimeout(staff.pointerTimer); staff.pointerTimer = null; }
    var a = staff.pointerArgs;
    if (!a || !staff.live || !connected) return;
    staff.pointerLast = Date.now();
    var p = encodeClient(a.cx, a.cy);
    publish('pointer', { page: PAGE, visible: true, tool: a.tool, a: p.a, x: p.x, y: p.y, ts: Date.now() }, false);
  }
  function clearPointer() {
    staff.pointerArgs = null;
    if (staff.pointerTimer) { clearTimeout(staff.pointerTimer); staff.pointerTimer = null; }
  }
  function studentLink() {
    var base = window.location.href.split('#')[0].split('?')[0];
    return base + '?liveroom=' + encodeURIComponent(room);
  }

  var staffApi = {
    isBroadcasting: function () { return staff.live; },
    toggleBroadcast: function () {
      if (staff.live) {
        if (window.confirm('Stop the live broadcast for room ' + room + '? Students will stop seeing your cursor, laser and annotations.')) stopBroadcast();
        return;
      }
      var saved = readStore(STAFF_KEY);
      var r = window.prompt('Classroom Room Code (students join with the same code, e.g. PMM-EET-2026 or DTP2C):', (saved && saved.room) || DEFAULT_ROOM);
      if (r === null) return;
      startBroadcast(r);
    },
    copyStudentLink: function () {
      var link = studentLink();
      var btn = document.getElementById('eet-ann-live-link');
      var done = function () {
        if (!btn) return;
        btn.textContent = '✓ Link Copied';
        setTimeout(function () { btn.textContent = '🔗 Student Link'; }, 2000);
      };
      var manual = function () { window.prompt('Copy this student link:', link); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).then(done, manual);
      else manual();
    },
    registerStrokeSource: function (fn) { staff.getStrokes = fn; },
    beginStroke: function (stroke, cx, cy) {
      stroke._liveEl = anchorAt(cx, cy);
      stroke._liveAnchor = anchorPath(stroke._liveEl);
    },
    // Freeze the finished stroke against its anchor, so later layout changes cannot move it
    endStroke: function (stroke) {
      stroke._liveEnc = encodeStroke(stroke);
      stroke._liveEl = null;
    },
    pointer: function (cx, cy, tool) {
      if (!staff.live || !connected) return;
      staff.pointerArgs = { cx: cx, cy: cy, tool: tool || 'cursor' };
      if (staff.pointerTimer) return;
      var wait = 40 - (Date.now() - staff.pointerLast);
      if (wait <= 0) sendPointer();
      else staff.pointerTimer = setTimeout(sendPointer, wait);
    },
    pointerClick: function (cx, cy, tool) {
      if (!staff.live || !connected) return;
      var p = encodeClient(cx, cy);
      publish('pointer', { page: PAGE, visible: true, click: true, tool: tool || 'laser', a: p.a, x: p.x, y: p.y, ts: Date.now() }, false);
    },
    pointerHide: function () {
      clearPointer();
      if (!staff.live || !connected) return;
      publish('pointer', { page: PAGE, visible: false, ts: Date.now() }, false);
    },
    ink: function (stroke) {
      if (!staff.live || !connected) return;
      var send = function () {
        staff.lastInk = Date.now();
        publish('ink', { page: PAGE, stroke: stroke ? encodeStroke(stroke) : null }, false);
      };
      if (!stroke) { if (staff.inkTimer) { clearTimeout(staff.inkTimer); staff.inkTimer = null; } send(); return; }
      var wait = 70 - (Date.now() - staff.lastInk);
      if (wait <= 0) send();
      else if (!staff.inkTimer) staff.inkTimer = setTimeout(function () { staff.inkTimer = null; send(); }, wait);
    },
    strokesChanged: function (visible) {
      if (typeof visible === 'boolean') staff.inkVisible = visible;
      if (staff.inkTimer) { clearTimeout(staff.inkTimer); staff.inkTimer = null; }
      if (!staff.live) return;
      publishStrokes(); // students drop the in-progress ink when this arrives
    }
  };

  function initStaff() {
    injectStyles();
    window.addEventListener('scroll', scheduleStaffState, { passive: true });
    window.addEventListener('resize', scheduleStaffState);
    document.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('.section-header, .sidebar a, .fig-fs-btn, .fig-lb-close, .we-steps-toggle')) {
        setTimeout(publishStaffState, 120);
      }
    }, true);
    document.documentElement.addEventListener('mouseleave', function () { staffApi.pointerHide(); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) staffApi.pointerHide();
      else { publishStaffState(); publishStrokes(); }
    });
    var saved = readStore(STAFF_KEY);
    if (saved && saved.live) startBroadcast(saved.room);
    setTimeout(refreshStaffButton, 300);
  }

  // ============================================================== STUDENT
  var stu = {
    joined: false,
    follow: true,
    state: null,
    lastHeard: 0,
    strokes: [],
    ink: null,
    pointer: null,
    pointerTimer: null,
    beatTimer: null,
    watchTimer: null,
    navTimer: null,
    layer: null, canvas: null, ctx: null, cursorEl: null, laserEl: null, pill: null,
    raf: null
  };

  function lecturerOnline() {
    return !!(stu.state && stu.state.live && (Date.now() - stu.lastHeard) < OFFLINE_MS);
  }
  function samePage() { return !!(stu.state && stu.state.page === PAGE); }
  function figureOpen() { return !!document.querySelector('#eet-fig-lightbox.open'); }
  function overlaysAllowed() { return stu.joined && stu.follow && lecturerOnline() && samePage() && !figureOpen(); }
  // A timed test in progress must never be scrolled or navigated away from
  function testInProgress() {
    return ['td-workspace', 'diag-test-workspace', 'tutorial-workspace'].some(function (id) {
      var el = document.getElementById(id);
      return !!(el && el.getClientRects().length);
    });
  }
  function lecturerPage() {
    var dest = String((stu.state && stu.state.page) || '').toLowerCase();
    return (/^[a-z0-9_-]+\.html$/.test(dest) && EXCLUDED.indexOf(dest) === -1) ? dest : '';
  }
  // Same rule as the topic lock in auth.js. Following a locked page would only bounce back here.
  function pageLocked(dest) {
    if (!auth || typeof auth.isTopicUnlocked !== 'function') return false;
    var m = dest.match(/^(?:topic|tutorial)([1-5])(_diagnostic|_1)?\.html$/);
    if (!m) return false;
    if (!auth.isTopicUnlocked(m[1])) return true;
    return m[2] === '_diagnostic' && !auth.isTopicSectionsComplete(m[1]);
  }
  function pageLabel(dest) { return dest.replace('.html', '').replace(/_/g, ' '); }

  function buildLayer() {
    if (stu.layer) return;
    stu.layer = document.createElement('div');
    stu.layer.className = 'eet-live-layer';
    stu.layer.setAttribute('aria-hidden', 'true');
    stu.canvas = document.createElement('canvas');
    stu.canvas.className = 'eet-live-canvas';
    stu.cursorEl = document.createElement('div');
    stu.cursorEl.className = 'eet-live-cursor';
    stu.cursorEl.innerHTML = '<svg width="22" height="26" viewBox="0 0 22 26"><path d="M2 2 L2 21 L7.5 16 L11 24 L14.5 22.5 L11 15 L18.5 15 Z" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.6" stroke-linejoin="round"/></svg><span class="eet-live-cursor-tag">Lecturer</span>';
    stu.laserEl = document.createElement('div');
    stu.laserEl.className = 'eet-live-laser';
    stu.layer.appendChild(stu.canvas);
    stu.layer.appendChild(stu.cursorEl);
    stu.layer.appendChild(stu.laserEl);
    document.body.appendChild(stu.layer);
    stu.ctx = stu.canvas.getContext('2d');
    sizeCanvas();
  }
  function sizeCanvas() {
    if (!stu.canvas) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    stu.canvas.width = Math.round(window.innerWidth * dpr);
    stu.canvas.height = Math.round(window.innerHeight * dpr);
    stu.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function drawEncoded(ctx, s, cache) {
    var r = visibleRect(resolvePath(s.a, cache));
    if (!r || !s.p || !s.p.length) return;
    var pts = s.p.map(function (q) { return { x: r.left + q[0] * r.width, y: r.top + q[1] * r.height }; });
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = s.c || '#EF4444';
    ctx.fillStyle = s.c || '#EF4444';
    var lw = (s.w || 4) * (s.bw ? Math.max(0.25, Math.min(3, r.width / s.bw)) : 1);
    ctx.lineWidth = lw;
    ctx.globalAlpha = typeof s.o === 'number' ? s.o : 0.95;
    if (pts.length === 1) {
      ctx.beginPath();
      ctx.arc(pts[0].x, pts[0].y, lw / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (var i = 1; i < pts.length - 1; i++) {
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2);
    }
    ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
    ctx.stroke();
    ctx.restore();
  }
  function render() {
    stu.raf = null;
    if (!stu.layer) return;
    var cache = {};
    stu.ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    var allowed = overlaysAllowed();
    if (allowed) {
      for (var i = 0; i < stu.strokes.length; i++) drawEncoded(stu.ctx, stu.strokes[i], cache);
      if (stu.ink) drawEncoded(stu.ctx, stu.ink, cache);
    }
    var p = stu.pointer;
    var pos = (allowed && p && p.visible) ? decodeClient(p.a, p.x, p.y, cache) : null;
    var isLaser = !!(p && p.tool === 'laser');
    if (pos && isLaser) {
      stu.laserEl.style.display = 'block';
      stu.laserEl.style.left = pos.x + 'px';
      stu.laserEl.style.top = pos.y + 'px';
      stu.cursorEl.style.display = 'none';
    } else if (pos) {
      stu.cursorEl.style.display = 'block';
      stu.cursorEl.style.left = pos.x + 'px';
      stu.cursorEl.style.top = pos.y + 'px';
      stu.laserEl.style.display = 'none';
    } else {
      stu.cursorEl.style.display = 'none';
      stu.laserEl.style.display = 'none';
    }
  }
  function scheduleRender() { if (!stu.raf) stu.raf = requestAnimationFrame(render); }

  function ripple(p) {
    var pos = decodeClient(p.a, p.x, p.y);
    if (!pos || !stu.layer) return;
    var d = document.createElement('div');
    d.className = 'eet-live-ripple';
    d.style.left = pos.x + 'px';
    d.style.top = pos.y + 'px';
    stu.layer.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 500);
  }

  function applyOpenSections(ids) {
    if (!Array.isArray(ids)) return;
    document.querySelectorAll('.topic-section').forEach(function (sec) {
      var shouldOpen = ids.indexOf(sectionKey(sec)) !== -1;
      if (sec.classList.contains('open') !== shouldOpen) sec.classList.toggle('open', shouldOpen);
    });
  }
  function followScroll(focus) {
    if (!focus) return;
    var pos = decodeClient(focus.a, focus.x, focus.y);
    if (!pos) return;
    var target = sy() + pos.y - window.innerHeight * FOCUS_RATIO;
    if (Math.abs(pos.y - window.innerHeight * FOCUS_RATIO) < 6) return;
    window.scrollTo({ top: Math.max(0, target), behavior: 'instant' });
  }
  function applyFollow() {
    if (!stu.joined || !stu.follow || !lecturerOnline() || testInProgress()) return;
    if (!samePage()) {
      var dest = lecturerPage();
      if (!dest || pageLocked(dest) || stu.navTimer) return;
      // If the last attempt bounced us back here, do not loop
      var last = readStore(NAV_KEY);
      if (last && last.to === dest && last.from === PAGE && Date.now() - last.ts < 20000) return;
      setStatusText('Lecturer moved to ' + pageLabel(dest) + '. Following...');
      stu.navTimer = setTimeout(function () {
        stu.navTimer = null;
        if (!stu.joined || !stu.follow || lecturerPage() !== dest || samePage()) { setStatusText(''); return; }
        writeStore(NAV_KEY, { to: dest, from: PAGE, ts: Date.now() });
        window.location.href = dest;
      }, 700);
      return;
    }
    writeStore(NAV_KEY, null);
    applyOpenSections(stu.state.open);
    requestAnimationFrame(function () { followScroll(stu.state.focus); scheduleRender(); });
  }

  // ---------------------------------------------------------- student UI
  var statusOverride = '';
  function setStatusText(t) { statusOverride = t || ''; refreshPill(); }
  function refreshPill() {
    if (!stu.pill) return;
    if (!stu.joined) {
      stu.pill.className = 'eet-live-pill idle';
      stu.pill.innerHTML = '<span class="eet-live-dot"></span><span>Join Live Class</span>';
      stu.pill.title = 'Follow the lecturer\'s cursor, laser pointer and annotations in real time';
      return;
    }
    var online = lecturerOnline();
    var dest = online && !samePage() ? lecturerPage() : '';
    var locked = !!dest && pageLocked(dest);
    var label;
    if (statusOverride) label = statusOverride;
    else if (!connected) label = 'Connecting to ' + room + '...';
    else if (!online) label = room + ' | Waiting for lecturer';
    else if (!samePage()) label = room + ' | Lecturer is on ' + (dest ? pageLabel(dest) : 'another page') + (locked ? ' (locked for you)' : '');
    else if (testInProgress()) label = 'LIVE ' + room + ' | Paused during your test';
    else label = 'LIVE ' + room + ' | ' + (stu.follow ? 'Following' : 'Free Browse');
    stu.pill.className = 'eet-live-pill';
    stu.pill.innerHTML = '<span class="eet-live-dot' + (online ? ' on' : '') + '"></span><span class="eet-live-label"></span>' +
      ((dest && !locked && (!stu.follow || testInProgress())) ? '<button type="button" data-act="go">Go to page</button>' : '') +
      '<button type="button" data-act="follow">' + (stu.follow ? 'Free Browse' : 'Follow Lecturer') + '</button>' +
      '<button type="button" data-act="leave">Leave</button>';
    stu.pill.querySelector('.eet-live-label').textContent = label;
    stu.pill.title = 'Live Class room ' + room;
  }
  function onPillClick(e) {
    if (!stu.joined) {
      var saved = readStore(STUDENT_KEY);
      var r = window.prompt('Enter the Classroom Room Code given by your lecturer (e.g. PMM-EET-2026 or DTP2C):', (saved && saved.room) || DEFAULT_ROOM);
      if (r === null) return;
      joinRoom(r, true);
      return;
    }
    var btn = e.target && e.target.closest ? e.target.closest('button[data-act]') : null;
    if (!btn) return;
    var act = btn.getAttribute('data-act');
    if (act === 'leave') leaveRoom();
    else if (act === 'follow') {
      stu.follow = !stu.follow;
      writeStore(STUDENT_KEY, { room: room, joined: true, follow: stu.follow });
      if (stu.follow) applyFollow();
      refreshPill();
      scheduleRender();
    } else if (act === 'go') {
      var dest = lecturerPage();
      if (!dest) return;
      if (testInProgress() && !window.confirm('Leave this test and go to the lecturer page?')) return;
      window.location.href = dest;
    }
  }

  function handleStudentMessage(topic, payload, packet) {
    var d; try { d = JSON.parse(payload.toString()); } catch (e) { return; }
    if (!d) return;
    if (topic.endsWith('/state')) {
      // Only a retained copy can be stale; a live message is current even if the clocks differ
      if (d.live && packet && packet.retain && Math.abs(Date.now() - (d.ts || 0)) > STALE_MS) { refreshPill(); return; }
      if (d.bg && stu.state && stu.state.live && d.page !== stu.state.page) { stu.lastHeard = Date.now(); return; }
      stu.state = d;
      stu.lastHeard = Date.now();
      if (!stu.navTimer) statusOverride = '';
      if (!d.live) { stu.strokes = []; stu.ink = null; stu.pointer = null; }
      applyFollow();
      refreshPill();
      scheduleRender();
    } else if (topic.endsWith('/strokes')) {
      if (d.page !== PAGE) { stu.strokes = []; stu.ink = null; scheduleRender(); return; }
      stu.strokes = Array.isArray(d.strokes) ? d.strokes : [];
      stu.ink = null;
      scheduleRender();
    } else if (topic.endsWith('/ink')) {
      stu.lastHeard = Date.now();
      stu.ink = (d.page === PAGE) ? d.stroke : null;
      scheduleRender();
    } else if (topic.endsWith('/pointer')) {
      stu.lastHeard = Date.now();
      if (d.page !== PAGE) { stu.pointer = null; scheduleRender(); return; }
      stu.pointer = d;
      if (d.click && overlaysAllowed()) ripple(d);
      if (stu.pointerTimer) clearTimeout(stu.pointerTimer);
      stu.pointerTimer = setTimeout(function () { stu.pointer = null; scheduleRender(); }, 6000);
      scheduleRender();
    }
  }

  function joinRoom(r, follow) {
    room = sanitizeRoom(r);
    stu.joined = true;
    stu.follow = follow !== false;
    writeStore(STUDENT_KEY, { room: room, joined: true, follow: stu.follow });
    buildLayer();
    refreshPill();
    loadMqtt(function () {
      if (isStaff ? !staff.live : !stu.joined) return; // stopped while the library was loading
      if (client) { try { client.end(true); } catch (e) { /* ignore */ } }
      var c = client = window.mqtt.connect(BROKER, { clientId: 'eetpg_s_' + myId + '_' + Date.now().toString(36), clean: true, reconnectPeriod: 3000, connectTimeout: 10000 });
      client.on('connect', function () {
        if (c !== client) return;
        connected = true;
        ['state', 'strokes', 'ink', 'pointer'].forEach(function (t) { client.subscribe(prefix() + '/' + t); });
        publish('presence', { id: myId, ts: Date.now() }, false);
        refreshPill();
      });
      client.on('close', function () { if (c !== client) return; connected = false; refreshPill(); });
      client.on('message', handleStudentMessage);
    });
    if (stu.beatTimer) clearInterval(stu.beatTimer);
    stu.beatTimer = setInterval(function () { publish('presence', { id: myId, ts: Date.now() }, false); }, 15000);
    if (stu.watchTimer) clearInterval(stu.watchTimer);
    stu.watchTimer = setInterval(function () { refreshPill(); scheduleRender(); }, 5000);
  }
  function leaveRoom() {
    stu.joined = false;
    if (stu.navTimer) { clearTimeout(stu.navTimer); stu.navTimer = null; }
    stu.state = null;
    stu.strokes = [];
    stu.ink = null;
    stu.pointer = null;
    writeStore(STUDENT_KEY, { room: room, joined: false, follow: true });
    if (stu.beatTimer) { clearInterval(stu.beatTimer); stu.beatTimer = null; }
    if (stu.watchTimer) { clearInterval(stu.watchTimer); stu.watchTimer = null; }
    if (client) { try { client.end(true); } catch (e) { /* ignore */ } }
    client = null;
    connected = false;
    statusOverride = '';
    refreshPill();
    scheduleRender();
  }

  function initStudent() {
    injectStyles();
    stu.pill = document.createElement('div');
    stu.pill.setAttribute('role', 'button');
    stu.pill.setAttribute('tabindex', '0');
    stu.pill.addEventListener('click', onPillClick);
    stu.pill.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !stu.joined) { e.preventDefault(); onPillClick(e); } });
    document.body.appendChild(stu.pill);
    refreshPill();
    window.addEventListener('scroll', scheduleRender, { passive: true });
    window.addEventListener('resize', function () {
      sizeCanvas();
      if (samePage()) applyFollow(); // text rewraps, so return to the lecturer's place
      scheduleRender();
    });

    var urlRoom = null;
    try { urlRoom = new URLSearchParams(window.location.search).get('liveroom'); } catch (e) { urlRoom = null; }
    var saved = readStore(STUDENT_KEY);
    if (!urlRoom) urlRoom = readStore(PENDING_ROOM_KEY);
    writeStore(PENDING_ROOM_KEY, null);
    if (urlRoom && !(saved && saved.joined && saved.room === sanitizeRoom(urlRoom))) joinRoom(urlRoom, true);
    else if (saved && saved.joined) joinRoom(saved.room, saved.follow !== false);
  }

  // ------------------------------------------------------------- public
  window.EETLivePage = isStaff ? staffApi : {
    isBroadcasting: function () { return false; },
    toggleBroadcast: function () {},
    copyStudentLink: function () {},
    registerStrokeSource: function () {},
    beginStroke: function () {}, endStroke: function () {},
    pointer: function () {}, pointerClick: function () {}, pointerHide: function () {},
    ink: function () {}, strokesChanged: function () {}
  };

  if (isStaff) initStaff();
  else if (auth && typeof auth.getSession === 'function' ? auth.getSession() : true) initStudent();
})();
