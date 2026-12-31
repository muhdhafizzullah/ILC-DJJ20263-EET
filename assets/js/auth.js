/*
 * DJJ20263 - Electrical & Electronic Technology (PMM)
 * Zero-Flash Pre-Paint Auth Gate & Unified Session Manager
 */
(function() {
  var cfg = window.EET_AUTH_CONFIG || {
    PROFILE_KEY: 'djj20263_student_profile',
    ENDPOINT_KEY: 'djj20263_google_script_url_v2',
    DEFAULT_WEB_APP_URL: ''
  };

  // Idle auto-logout settings (admin-adjustable via Admin Dashboard -> Code.gs Script Property)
  var LAST_ACTIVE_KEY = cfg.LAST_ACTIVE_KEY || 'djj20263_last_active';
  var IDLE_MIN_KEY = cfg.IDLE_MIN_KEY || 'djj20263_idle_logout_min';
  var IDLE_SYNC_KEY = 'djj20263_idle_logout_synced_at';
  var IDLE_MIN_FLOOR = 5;
  var IDLE_MIN_CEIL = 1440;
  var DEFAULT_IDLE_MIN = Number(cfg.IDLE_LOGOUT_DEFAULT_MIN) || 30;

  // The backend address never comes from a link: a forged ?api= link could send passwords to
  // someone else's script. Only the Admin Dashboard (setApiUrl) can override DEFAULT_WEB_APP_URL.
  // The old key may hold an address saved from such a link, so it is dropped.
  try { localStorage.removeItem('djj20263_google_script_url'); } catch (e) {}

  // Remember ?liveroom= (Live Class link) so it survives a login or locked-topic redirect
  try {
    var liveRoom = new URLSearchParams(window.location.search).get('liveroom');
    if (liveRoom) sessionStorage.setItem('djj20263_livepage_pending_room', JSON.stringify(liveRoom));
  } catch (e) {}

  function getSession() {
    try {
      var raw = localStorage.getItem(cfg.PROFILE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return window.__eet_memory_profile || null;
  }

  // Browser-session marker: a cookie with no expiry is deleted when the browser closes,
  // so a saved login is not reused after the browser is reopened (no auto-login on shared PCs).
  var BROWSER_COOKIE = cfg.BROWSER_SESSION_COOKIE || 'djj20263_browser_session';
  function cookiePath() {
    var p = window.location.pathname || '/';
    return p.substring(0, p.lastIndexOf('/') + 1) || '/';
  }
  function setBrowserCookie(on) {
    try {
      var secure = window.location.protocol === 'https:' ? '; Secure' : '';
      document.cookie = BROWSER_COOKIE + '=' + (on ? '1' : '') + '; path=' + cookiePath() + '; SameSite=Lax' + secure + (on ? '' : '; max-age=0');
    } catch (e) {}
    try {
      if (on) sessionStorage.setItem(BROWSER_COOKIE, '1');
      else sessionStorage.removeItem(BROWSER_COOKIE);
    } catch (e) {}
  }
  function hasBrowserCookie() {
    try {
      if (sessionStorage.getItem(BROWSER_COOKIE) === '1') return true;
    } catch (e) {}
    try {
      return document.cookie.split(';').some(function(c) { return c.trim() === BROWSER_COOKIE + '=1'; });
    } catch (e) { return true; }
  }

  function setSession(profile) {
    try {
      if (profile) {
        localStorage.setItem(cfg.PROFILE_KEY, JSON.stringify(profile));
        localStorage.setItem(LAST_ACTIVE_KEY, String(Date.now()));
      } else {
        localStorage.removeItem(cfg.PROFILE_KEY);
        localStorage.removeItem(LAST_ACTIVE_KEY);
      }
    } catch (e) {}
    setBrowserCookie(!!profile);
    window.__eet_memory_profile = profile;
  }

  function clampIdleMin(v) {
    var n = parseInt(v, 10);
    if (isNaN(n)) return DEFAULT_IDLE_MIN;
    if (n < IDLE_MIN_FLOOR) return IDLE_MIN_FLOOR;
    if (n > IDLE_MIN_CEIL) return IDLE_MIN_CEIL;
    return n;
  }

  function getIdleMinutes() {
    try {
      var v = localStorage.getItem(IDLE_MIN_KEY);
      if (v) return clampIdleMin(v);
    } catch (e) {}
    return DEFAULT_IDLE_MIN;
  }

  function setIdleMinutes(min) {
    var n = clampIdleMin(min);
    try { localStorage.setItem(IDLE_MIN_KEY, String(n)); } catch (e) {}
    return n;
  }

  function getLastActive() {
    try {
      var v = parseInt(localStorage.getItem(LAST_ACTIVE_KEY), 10);
      if (!isNaN(v)) return v;
    } catch (e) {}
    return 0;
  }

  function touchActivity() {
    try { localStorage.setItem(LAST_ACTIVE_KEY, String(Date.now())); } catch (e) {}
  }

  function isIdleExpired() {
    var last = getLastActive();
    if (!last) return false;
    return (Date.now() - last) > getIdleMinutes() * 60000;
  }

  function isStaffOrAdmin(p) {
    var s = p || getSession();
    return !!(s && (s.role === 'admin' || s.role === 'staff'));
  }

  function isAdmin(p) {
    var s = p || getSession();
    return !!(s && s.role === 'admin');
  }

  var TOPIC_SECTION_COUNTS = { 1: 6, 2: 6, 3: 6, 4: 6, 5: 6 };

  function getProgressStorageKey(p) {
    var s = p || getSession();
    var base = cfg.PROGRESS_KEY || 'djj20263_progress_v2025';
    var acct = (s && (s.email || s.matric)) ? String(s.email || s.matric).trim().toLowerCase() : '';
    return acct ? (base + '::' + acct) : base;
  }

  function isTopicSectionsComplete(topicNum, p) {
    var s = p || getSession();
    if (isStaffOrAdmin(s)) return true;
    var n = parseInt(topicNum, 10);
    var required = TOPIC_SECTION_COUNTS[n] || 6;
    try {
      var raw = localStorage.getItem(getProgressStorageKey(s));
      var data = raw ? JSON.parse(raw) : {};
      var tData = data[String(n)] || {};
      var done = Object.keys(tData).filter(function(k) { return !!tData[k]; }).length;
      return done >= required;
    } catch (e) { return false; }
  }

  function getTopicDiagStorageKey(p) {
    var s = p || getSession();
    var acct = (s && (s.email || s.matric)) ? String(s.email || s.matric).trim().toLowerCase() : '';
    return acct ? ('djj20263_topic_diag_v1::' + acct) : 'djj20263_topic_diag_v1';
  }

  function getTopicDiagStore(p) {
    try {
      var raw = localStorage.getItem(getTopicDiagStorageKey(p));
      return raw ? JSON.parse(raw) : {};
    } catch (e) { return {}; }
  }

  function isTopicDiagnosticDone(topicNum, p) {
    var s = p || getSession();
    if (isStaffOrAdmin(s)) return true;
    var store = getTopicDiagStore(s);
    return !!(store && store[String(topicNum)] && store[String(topicNum)].done);
  }

  function markTopicDiagnosticDone(topicNum, meta, p) {
    var s = p || getSession();
    var store = getTopicDiagStore(s);
    store[String(topicNum)] = Object.assign({ done: true, completedAt: new Date().toISOString() }, meta || {});
    try { localStorage.setItem(getTopicDiagStorageKey(s), JSON.stringify(store)); } catch (e) {}
  }

  var TOPIC_LOCKS_KEY = 'djj20263_topic_locks_v1';

  function getTopicLocks() {
    var def = { mode: 'sequential', topics: { '2': 'auto', '3': 'auto', '4': 'auto', '5': 'auto' } };
    try {
      var raw = JSON.parse(localStorage.getItem(TOPIC_LOCKS_KEY) || 'null');
      if (raw && typeof raw === 'object') {
        if (raw.mode === 'open' || raw.mode === 'sequential') def.mode = raw.mode;
        if (raw.topics && typeof raw.topics === 'object') {
          ['2', '3', '4', '5'].forEach(function(k) {
            var v = String(raw.topics[k] || 'auto').toLowerCase();
            if (v === 'unlocked' || v === 'locked' || v === 'auto') def.topics[k] = v;
          });
        }
      }
    } catch (e) {}
    return def;
  }

  function setTopicLocks(cfgObj) {
    if (!cfgObj || typeof cfgObj !== 'object') return;
    var clean = { mode: (cfgObj.mode === 'open' ? 'open' : 'sequential'), topics: { '2': 'auto', '3': 'auto', '4': 'auto', '5': 'auto' } };
    if (cfgObj.topics && typeof cfgObj.topics === 'object') {
      ['2', '3', '4', '5'].forEach(function(k) {
        var v = String(cfgObj.topics[k] || 'auto').toLowerCase();
        if (v === 'unlocked' || v === 'locked' || v === 'auto') clean.topics[k] = v;
      });
    }
    try { localStorage.setItem(TOPIC_LOCKS_KEY, JSON.stringify(clean)); } catch (e) {}
  }

  function isTopicUnlocked(topicNum, p) {
    var n = parseInt(topicNum, 10);
    if (isNaN(n) || n <= 1) return true;
    var s = p || getSession();
    if (isStaffOrAdmin(s)) return true;
    var locks = getTopicLocks();
    var override = (locks.topics && locks.topics[String(n)]) || 'auto';
    if (override === 'locked') return false;
    if (locks.mode === 'open' || override === 'unlocked') return true;
    return isTopicSectionsComplete(n - 1, s) && isTopicDiagnosticDone(n - 1, s);
  }

  function getApiUrl() {
    try {
      var u = localStorage.getItem(cfg.ENDPOINT_KEY);
      if (u) return u;
    } catch (e) {}
    return cfg.DEFAULT_WEB_APP_URL || '';
  }

  function setApiUrl(url) {
    try {
      localStorage.setItem(cfg.ENDPOINT_KEY, url);
    } catch (e) {}
  }

  async function sha256Hex(str) {
    var buf = new TextEncoder().encode(str);
    var hashBuf = await crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(hashBuf))
      .map(function(b) { return b.toString(16).padStart(2, '0'); })
      .join('');
  }

  function logout() {
    setSession(null);
    window.location.replace('login.html');
  }

  function idleLogout() {
    var target = (window.location.pathname.split('/').pop() || 'index.html') + window.location.search + window.location.hash;
    setSession(null);
    window.location.replace('login.html?timeout=1&next=' + encodeURIComponent(target));
  }

  // Zero-Flash Pre-Paint Gate (runs immediately in <head>)
  var pageName = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
  var isLoginPage = (pageName === 'login.html');
  var isDashboardPage = (pageName === 'lecturer_dashboard.html');
  var isAnalyticsPage = (pageName === 'student_analytics.html' || pageName === 'diagnostic_analytics.html');

  if (!isLoginPage) {
    var gateStyle = document.createElement('style');
    gateStyle.id = 'eet-auth-gate-style';
    gateStyle.textContent = 'body { display: none !important; }';
    document.head.appendChild(gateStyle);

    var session = getSession();
    var allowed = false;

    // Idle auto-logout: expire a saved session after N idle minutes (default 30)
    var idleExpired = false;
    if (session && !hasBrowserCookie()) {
      // Browser was closed and reopened since login: require a fresh login
      setSession(null);
      session = null;
    }
    if (session) {
      // Automatic Student Academic Session / Semester Expiry Check (never blocks Staff/Admin)
      if (!isStaffOrAdmin(session) && session.sessionEndDate) {
        var endYmd = String(session.sessionEndDate).trim().slice(0, 10);
        if (/^\d{4}-\d{2}-\d{2}$/.test(endYmd)) {
          var nowD = new Date();
          var todayStr = nowD.getFullYear() + '-' + String(nowD.getMonth() + 1).padStart(2, '0') + '-' + String(nowD.getDate()).padStart(2, '0');
          if (todayStr > endYmd) {
            idleExpired = true;
            setSession(null);
            window.location.replace('login.html?expired=1');
          }
        }
      }
      if (!idleExpired && isIdleExpired()) {
        idleExpired = true;
        idleLogout();
      } else if (!idleExpired && !getLastActive()) {
        touchActivity();
      }
    }

    if (idleExpired) {
      allowed = false;
    } else if (isDashboardPage) {
      if (isAdmin(session)) {
        allowed = true;
      } else {
        window.location.replace(session ? 'index.html' : 'login.html#admin');
      }
    } else if (isAnalyticsPage) {
      if (isStaffOrAdmin(session)) {
        allowed = true;
      } else {
        window.location.replace(session ? 'index.html' : 'login.html#staff');
      }
    } else {
      if (session && (session.matric || isStaffOrAdmin(session))) {
        // Mandatory Chained Progression Gate (Topic N Sections 100% -> Topic N Diagnostic -> Topic N+1)
        var diagPageMatch = pageName.match(/^topic([1-5])_diagnostic\.html$/);
        var nextTopicMatch = pageName.match(/^(?:topic|tutorial)([2-5])(?:_1)?\.html$/);
        if (diagPageMatch && !isStaffOrAdmin(session)) {
          var diagT = parseInt(diagPageMatch[1], 10);
          var dLocks = getTopicLocks();
          var dOverride = (dLocks.topics && dLocks.topics[String(diagT)]) || 'auto';
          if (diagT > 1 && dOverride === 'locked') {
            window.location.replace('index.html?topic_locked=' + diagT);
            allowed = false;
          } else if (diagT > 1 && !isTopicUnlocked(diagT, session)) {
            window.location.replace('topic' + (diagT - 1) + '.html?need_sections=1');
            allowed = false;
          } else if (dLocks.mode !== 'open' && dOverride !== 'unlocked' && !isTopicSectionsComplete(diagT, session)) {
            window.location.replace('topic' + diagT + '.html?need_sections=1');
            allowed = false;
          } else {
            allowed = true;
          }
        } else if (nextTopicMatch && !isStaffOrAdmin(session)) {
          var reqTopic = parseInt(nextTopicMatch[1], 10);
          var tLocks = getTopicLocks();
          var tOverride = (tLocks.topics && tLocks.topics[String(reqTopic)]) || 'auto';
          if (tOverride === 'locked') {
            window.location.replace('index.html?topic_locked=' + reqTopic);
            allowed = false;
          } else if (tLocks.mode === 'open' || tOverride === 'unlocked') {
            allowed = true;
          } else if (!isTopicSectionsComplete(reqTopic - 1, session)) {
            window.location.replace('topic' + (reqTopic - 1) + '.html?need_sections=1');
            allowed = false;
          } else if (!isTopicDiagnosticDone(reqTopic - 1, session)) {
            window.location.replace('topic' + (reqTopic - 1) + '_diagnostic.html?locked_target=' + encodeURIComponent(pageName));
            allowed = false;
          } else {
            allowed = true;
          }
        } else {
          allowed = true;
        }
      } else {
        var target = (window.location.pathname.split('/').pop() || 'index.html') + window.location.search + window.location.hash;
        window.location.replace('login.html?next=' + encodeURIComponent(target));
      }
    }

    if (allowed) {
      gateStyle.remove();
    }
  }

  // Live idle tracking (throttled; shared across tabs via localStorage)
  if (!isLoginPage && getSession()) {
    var lastWrite = 0;
    var iframeFocusSince = 0;
    var IFRAME_ACTIVE_CAP_MS = 45 * 60 * 1000;
    var onActivity = function() {
      iframeFocusSince = 0;
      var now = Date.now();
      if (now - lastWrite < 15000) return;
      if (isIdleExpired()) { idleLogout(); return; }
      lastWrite = now;
      touchActivity();
    };
    ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'wheel', 'pointerdown'].forEach(function(evt) {
      window.addEventListener(evt, onActivity, { passive: true });
    });
    // Keep session active while student interacts with or watches an embedded <iframe> (YouTube lecture video / fx-570EX simulator)
    window.addEventListener('blur', function() {
      setTimeout(function() {
        if (document.visibilityState === 'visible' && document.activeElement && document.activeElement.tagName === 'IFRAME') {
          var nowMs = Date.now();
          iframeFocusSince = nowMs;
          lastWrite = nowMs;
          touchActivity();
        }
      }, 0);
    });
    window.addEventListener('focus', function() {
      iframeFocusSince = 0;
      onActivity();
    });
    setInterval(function() {
      if (!getSession()) return;
      if (document.visibilityState === 'visible' && document.activeElement && document.activeElement.tagName === 'IFRAME') {
        var nowMs = Date.now();
        if (!iframeFocusSince) iframeFocusSince = nowMs;
        if ((nowMs - iframeFocusSince) <= IFRAME_ACTIVE_CAP_MS) {
          lastWrite = nowMs;
          touchActivity();
          return;
        }
      } else {
        iframeFocusSince = 0;
      }
      if (isIdleExpired()) idleLogout();
    }, 30000);

    // Refresh admin-set idle period & topic lock settings from Google Sheets every 2 minutes
    try {
      var syncedAt = parseInt(localStorage.getItem(IDLE_SYNC_KEY), 10) || 0;
      var apiUrl = getApiUrl();
      if (apiUrl && apiUrl.indexOf('https://script.google.com/') === 0 && (Date.now() - syncedAt) > 120000 && window.fetch) {
        localStorage.setItem(IDLE_SYNC_KEY, String(Date.now()));
        fetch(apiUrl + '?action=get_settings')
          .then(function(r) { return r.json(); })
          .then(function(res) {
            if (res && res.ok) {
              if (res.idle_logout_min) setIdleMinutes(res.idle_logout_min);
              if (res.topic_locks) setTopicLocks(res.topic_locks);
            }
          })
          .catch(function() {});
      }
    } catch (e) {}
  }

  window.EETAuth = {
    getIdleMinutes: getIdleMinutes,
    setIdleMinutes: setIdleMinutes,
    getTopicLocks: getTopicLocks,
    setTopicLocks: setTopicLocks,
    getLastActive: getLastActive,
    touchActivity: touchActivity,
    getSession: getSession,
    setSession: setSession,
    isStaffOrAdmin: isStaffOrAdmin,
    isAdmin: isAdmin,
    isTopicSectionsComplete: isTopicSectionsComplete,
    isTopicDiagnosticDone: isTopicDiagnosticDone,
    markTopicDiagnosticDone: markTopicDiagnosticDone,
    isTopicUnlocked: isTopicUnlocked,
    getApiUrl: getApiUrl,
    setApiUrl: setApiUrl,
    sha256Hex: sha256Hex,
    logout: logout
  };
})();
