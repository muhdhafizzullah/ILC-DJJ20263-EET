/**
 * Progress Tracker & Cloud Sync for DJJ20263 Electrical & Electronic Technology
 * Politeknik Merlimau Melaka (PMM)
 * Supports Local Persistence + Google Sheets Live Sync (Real JSON doPost/doGet)
 */

const EETTracker = (function() {
  const cfg = (typeof window !== 'undefined' && window.EET_AUTH_CONFIG) || {};
  const STORAGE_KEY = cfg.PROGRESS_KEY || 'djj20263_progress_v2025';
  const PROFILE_KEY = cfg.PROFILE_KEY || 'djj20263_student_profile';
  const ENDPOINT_KEY = cfg.ENDPOINT_KEY || 'djj20263_google_script_url_v2';

  let googleScriptUrl = cfg.DEFAULT_WEB_APP_URL || 'https://script.google.com/macros/s/AKfycbzyqMinna8Q8riamGqnuskBXo4JR-19wZFWuN_zg6l734vY0aA67VH_0cldyS2kOUjA/exec';

  // Persistent Active Study Timer (counts visible, engaged time & survives page switches / refreshes)
  const SESSION_STUDY_KEY_BASE = 'djj20263_active_session_study_v1';
  const LIFETIME_STUDY_KEY_BASE = 'djj20263_lifetime_study_v1';
  const ENGAGE_WINDOW_MS = 3 * 60 * 1000;      // 3 min active reading window after scroll/click/key/touch
  const IFRAME_ENGAGE_CAP_MS = 45 * 60 * 1000; // 45 min cap while focused inside YouTube / calculator iframe
  const INITIAL_HEARTBEAT_SEC = 30;            // Initial reading verification after 30s
  const SECOND_HEARTBEAT_SEC = 90;             // Second milestone at 1m 30s so >1 min study is recorded fast
  const PERIODIC_HEARTBEAT_SEC = 120;          // Periodic update every 2 min of additional active study
  const EXIT_FLUSH_DELTA_SEC = 20;             // Flush unsynced study time (>= 20s) on tab close / page switch

  let pageActiveSec = 0;
  let activeTopicId = '';
  let lastEngageMs = Date.now();
  let iframeEngageSinceMs = 0;
  let heartbeatInFlight = false;

  function formatDuration(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}m ${String(r).padStart(2, '0')}s`;
  }

  function inferTopicFromPath(explicitTopicId) {
    if (explicitTopicId && /^[1-5]$/.test(String(explicitTopicId).trim())) {
      return String(explicitTopicId).trim();
    }
    if (typeof window === 'undefined' || !window.location) return '';
    const page = (window.location.pathname.split('/').pop() || '').toLowerCase();
    let m = page.match(/^topic([1-5])(?:_diagnostic)?\.html$/);
    if (m) return m[1];
    m = page.match(/^tutorial([1-5])_1\.html$/);
    if (m) return m[1];
    return '';
  }

  function getAccountSlug(profOverride) {
    const p = profOverride !== undefined ? profOverride : getProfile();
    const acct = (p && (p.email || p.matric)) ? String(p.email || p.matric).trim().toLowerCase() : '';
    return acct || 'guest';
  }

  function getIdleExpiryMs() {
    if (typeof window !== 'undefined' && window.EETAuth && typeof window.EETAuth.getIdleMinutes === 'function') {
      return Math.max(5, Number(window.EETAuth.getIdleMinutes()) || 30) * 60000;
    }
    return (Number(cfg.IDLE_LOGOUT_DEFAULT_MIN) || 30) * 60000;
  }

  function freshSessionStore(nowMs) {
    return {
      totalSec: 0,
      topics: {},
      synced: {},
      startedAt: nowMs,
      updatedAt: nowMs,
      lastTickMs: 0
    };
  }

  function readSessionStudyStore() {
    const now = Date.now();
    const key = `${SESSION_STUDY_KEY_BASE}::${getAccountSlug()}`;
    let parsed = null;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const raw = localStorage.getItem(key);
        if (raw) parsed = JSON.parse(raw);
      }
    } catch (e) {}
    if (!parsed && typeof window !== 'undefined' && window.sessionStorage) {
      try {
        const rawS = sessionStorage.getItem(key);
        if (rawS) parsed = JSON.parse(rawS);
      } catch (e) {}
    }
    if (!parsed && typeof window !== 'undefined' && window.__eet_session_study) {
      parsed = window.__eet_session_study[key] || null;
    }
    if (!parsed || typeof parsed !== 'object') {
      return freshSessionStore(now);
    }
    // Start a fresh session counter if previous session exceeded the idle auto-logout window
    if (parsed.updatedAt && (now - Number(parsed.updatedAt)) > getIdleExpiryMs()) {
      return freshSessionStore(now);
    }
    parsed.totalSec = Math.max(0, Math.floor(Number(parsed.totalSec) || 0));
    parsed.topics = (parsed.topics && typeof parsed.topics === 'object') ? parsed.topics : {};
    parsed.synced = (parsed.synced && typeof parsed.synced === 'object') ? parsed.synced : {};
    return parsed;
  }

  function writeSessionStudyStore(store) {
    const key = `${SESSION_STUDY_KEY_BASE}::${getAccountSlug()}`;
    const json = JSON.stringify(store);
    try {
      if (typeof window !== 'undefined' && window.localStorage) localStorage.setItem(key, json);
    } catch (e) {}
    try {
      if (typeof window !== 'undefined' && window.sessionStorage) sessionStorage.setItem(key, json);
    } catch (e) {}
    if (typeof window !== 'undefined') {
      if (!window.__eet_session_study) window.__eet_session_study = {};
      window.__eet_session_study[key] = store;
    }
  }

  function clearSessionStudyStore(profOverride) {
    const key = `${SESSION_STUDY_KEY_BASE}::${getAccountSlug(profOverride)}`;
    try { if (typeof localStorage !== 'undefined') localStorage.removeItem(key); } catch (e) {}
    try { if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem(key); } catch (e) {}
    if (typeof window !== 'undefined' && window.__eet_session_study) {
      delete window.__eet_session_study[key];
    }
  }

  function addLifetimeStudySecond(tKey) {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return;
      const key = `${LIFETIME_STUDY_KEY_BASE}::${getAccountSlug()}`;
      const raw = localStorage.getItem(key);
      const obj = raw ? JSON.parse(raw) : { totalSec: 0, topics: {} };
      obj.totalSec = Math.max(0, Math.floor(Number(obj.totalSec) || 0)) + 1;
      if (!obj.topics || typeof obj.topics !== 'object') obj.topics = {};
      if (tKey) obj.topics[tKey] = Math.max(0, Math.floor(Number(obj.topics[tKey]) || 0)) + 1;
      obj.updatedAt = Date.now();
      localStorage.setItem(key, JSON.stringify(obj));
    } catch (e) {}
  }

  function getTopicStudySec(topicId) {
    const tKey = String(topicId || activeTopicId || '').trim();
    const store = readSessionStudyStore();
    if (tKey && /^[1-5]$/.test(tKey)) {
      return Math.max(pageActiveSec, Math.floor(Number(store.topics[tKey]) || 0));
    }
    return Math.max(pageActiveSec, Math.floor(Number(store.totalSec) || 0));
  }

  function getTotalSessionStudySec() {
    const store = readSessionStudyStore();
    return Math.max(pageActiveSec, Math.floor(Number(store.totalSec) || 0));
  }

  function getTopicSyncedSec(topicId) {
    const tKey = String(topicId || activeTopicId || '').trim();
    if (!tKey) return 0;
    const store = readSessionStudyStore();
    return Math.max(0, Math.floor(Number(store.synced[tKey]) || 0));
  }

  function markTopicSynced(topicId, syncedSec) {
    const tKey = String(topicId || activeTopicId || '').trim();
    if (!tKey || !/^[1-5]$/.test(tKey)) return;
    const store = readSessionStudyStore();
    const prev = Math.max(0, Math.floor(Number(store.synced[tKey]) || 0));
    store.synced[tKey] = Math.max(prev, Math.floor(Number(syncedSec) || 0));
    store.updatedAt = Date.now();
    writeSessionStudyStore(store);
  }

  function updateLiveStudyPill() {
    if (typeof document === 'undefined') return;
    const pill = document.getElementById('eet-live-study-pill');
    if (!pill) return;
    const totStr = formatDuration(getTotalSessionStudySec());
    if (activeTopicId && /^[1-5]$/.test(activeTopicId)) {
      const topStr = formatDuration(getTopicStudySec(activeTopicId));
      pill.textContent = `⏱️ T${activeTopicId}: ${topStr} • Session: ${totStr}`;
    } else {
      pill.textContent = `⏱️ Study Time: ${totStr}`;
    }
  }

  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    const markEngaged = () => {
      lastEngageMs = Date.now();
      iframeEngageSinceMs = 0;
    };
    ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'wheel', 'pointerdown'].forEach(evt => {
      window.addEventListener(evt, markEngaged, { passive: true });
    });
    window.addEventListener('blur', () => {
      setTimeout(() => {
        if (document.visibilityState === 'visible' && document.activeElement && document.activeElement.tagName === 'IFRAME') {
          const now = Date.now();
          lastEngageMs = now;
          iframeEngageSinceMs = now;
        }
      }, 0);
    });
    window.addEventListener('focus', markEngaged);

    setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      const now = Date.now();
      const inIframe = !!(document.activeElement && document.activeElement.tagName === 'IFRAME');
      let engaged = false;
      if (inIframe) {
        if (!iframeEngageSinceMs) iframeEngageSinceMs = now;
        engaged = (now - iframeEngageSinceMs) <= IFRAME_ENGAGE_CAP_MS;
      } else {
        iframeEngageSinceMs = 0;
        engaged = (now - lastEngageMs) <= ENGAGE_WINDOW_MS;
      }
      if (!engaged) return;

      pageActiveSec++;
      if (!activeTopicId) activeTopicId = inferTopicFromPath('');

      const prof = getProfile();
      if (prof && (prof.matric || prof.email)) {
        const store = readSessionStudyStore();
        // Multi-tab 1-second lock prevents double-counting when two ILC tabs are visible side by side
        if (!store.lastTickMs || (now - Number(store.lastTickMs)) >= 850) {
          store.totalSec = Math.max(0, Math.floor(Number(store.totalSec) || 0)) + 1;
          if (activeTopicId && /^[1-5]$/.test(activeTopicId)) {
            store.topics[activeTopicId] = Math.max(0, Math.floor(Number(store.topics[activeTopicId]) || 0)) + 1;
          }
          store.lastTickMs = now;
          store.updatedAt = now;
          writeSessionStudyStore(store);
          addLifetimeStudySecond(activeTopicId);
        }
      }
      updateLiveStudyPill();
    }, 1000);
  }

  function getUserStorageKey() {
    const p = getProfile();
    const acct = (p && (p.email || p.matric)) ? String(p.email || p.matric).trim().toLowerCase() : '';
    return acct ? `${STORAGE_KEY}::${acct}` : STORAGE_KEY;
  }

  function getStorageData() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const key = getUserStorageKey();
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : {};
      }
    } catch (e) {
      console.warn('localStorage is blocked; running in memory.', e);
    }
    return window.__eet_memory_store || {};
  }

  function setStorageData(data) {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(getUserStorageKey(), JSON.stringify(data));
      }
    } catch (e) {
      window.__eet_memory_store = data;
    }
  }

  function getProfile() {
    if (typeof window !== 'undefined' && window.EETAuth) return window.EETAuth.getSession();
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const p = localStorage.getItem(PROFILE_KEY);
        if (p) return JSON.parse(p);
      }
    } catch (e) {}
    return window.__eet_memory_profile || null;
  }

  function setProfile(profile) {
    const prevProf = getProfile();
    if (!profile && prevProf) {
      clearSessionStudyStore(prevProf);
    }
    if (typeof window !== 'undefined' && window.EETAuth) {
      window.EETAuth.setSession(profile);
    } else {
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          if (profile) localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
          else localStorage.removeItem(PROFILE_KEY);
        }
      } catch (e) {}
      window.__eet_memory_profile = profile;
    }
    updateStudentBar();
  }

  function getScriptUrl() {
    if (typeof window !== 'undefined' && window.EETAuth) return window.EETAuth.getApiUrl();
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const url = localStorage.getItem(ENDPOINT_KEY);
        if (url) return url;
      }
    } catch (e) {}
    return googleScriptUrl || '';
  }

  function setScriptUrl(url) {
    if (typeof window !== 'undefined' && window.EETAuth) window.EETAuth.setApiUrl(url);
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(ENDPOINT_KEY, url);
      }
    } catch (e) {}
    googleScriptUrl = url;
  }

  function isStaffOrAdmin() {
    const p = getProfile();
    return !!(p && (p.role === 'admin' || p.role === 'staff'));
  }

  let flushHookFn = null;

  function updateStudentBar() {
    const bar = document.getElementById('student-status-bar');
    if (!bar) return;

    const profile = getProfile();
    if (profile && (profile.role === 'admin' || profile.role === 'staff')) {
      const isAdminRole = profile.role === 'admin';
      const badgeLabel = isAdminRole ? 'ADMIN' : 'STAFF';
      const adminDashBtn = isAdminRole
        ? '<a href="lecturer_dashboard.html" class="btn-auth-action" style="background:#16A34A; color:#FFFFFF; text-decoration:none; font-weight:700;">🛡️ Admin Dashboard</a>'
        : '';
      bar.innerHTML = `
        <div class="student-info">
          <span style="background:#E0A526; color:#0B2A4A; font-weight:800; padding:2px 9px; border-radius:999px; font-size:0.78rem;">🛡️ ${badgeLabel}</span>
          <span class="student-badge-logged">${profile.name} (${profile.matric || 'JKM PMM'})</span>
        </div>
        <div style="display:flex; align-items:center; gap:0.5rem; flex-wrap:wrap;">
          ${adminDashBtn}
          <a href="student_analytics.html" class="btn-auth-action" style="background:#1F5FA8; color:#FFFFFF; text-decoration:none; font-weight:700;">📈 Student Analytics</a>
          <a href="diagnostic_analytics.html" class="btn-auth-action" style="background:#0F766E; color:#FFFFFF; text-decoration:none; font-weight:700;">🧭 Diagnostic Portal</a>
          <a href="interactive_slides.html" class="btn-auth-action" style="background:#E0A526; color:#0B2A4A; text-decoration:none; font-weight:700;">📡 Live Slides</a>
          <button type="button" class="btn-auth-action" id="btn-change-student">🚪 Logout</button>
        </div>
      `;
      const changeBtn = document.getElementById('btn-change-student');
      if (changeBtn) {
        changeBtn.addEventListener('click', () => {
          if (confirm('Log out from your Admin / Staff session?')) {
            setProfile(null);
            window.location.replace('login.html');
          }
        });
      }
    } else if (profile && profile.matric) {
      bar.innerHTML = `
        <div class="student-info">
          <span style="background:#1E69AA; color:#FFFFFF; font-weight:800; padding:2px 9px; border-radius:999px; font-size:0.78rem;">👤 STUDENT</span>
          <span class="student-badge-logged">${profile.name} (${profile.matric})</span>
          <span style="color:#A0B8D0;">&bull; Class: <strong>${profile.studentClass || '-'}</strong></span>
          <span id="eet-live-study-pill" title="Cumulative active study time in this session (preserved across page switches)" style="background:rgba(255,255,255,0.14); color:#FDE68A; font-weight:700; padding:2px 9px; border-radius:999px; font-size:0.76rem; white-space:nowrap;">⏱️ Study Time: ${formatDuration(getTotalSessionStudySec())}</span>
        </div>
        <div style="display:flex; align-items:center; gap:0.5rem; flex-wrap:wrap;">
          <a href="my_achievements.html" class="btn-auth-action" style="background:#E0A526; color:#0B2A4A; text-decoration:none; font-weight:800;">🏅 My Achievements &amp; Certificate</a>
          <button type="button" class="btn-auth-action" id="btn-change-student">🚪 Logout</button>
        </div>
      `;
      updateLiveStudyPill();
      const changeBtn = document.getElementById('btn-change-student');
      if (changeBtn) {
        changeBtn.addEventListener('click', () => {
          if (confirm('Log out from your student account on this device?')) {
            if (typeof flushHookFn === 'function') {
              try { flushHookFn('logout', 15); } catch (e) {}
            }
            setProfile(null);
            window.location.replace('login.html');
          }
        });
      }
    } else {
      bar.innerHTML = `
        <div class="student-info">
          <span>⚠️ You are not logged in (DJJ20263 Student / Staff Portal).</span>
        </div>
        <div style="display:flex; align-items:center; gap:0.5rem;">
          <a href="login.html" class="btn-auth-action" style="text-decoration:none;">🔐 Login / Register</a>
          <a href="login.html#staff" class="btn-auth-action" style="background:#E0A526; color:#0B2A4A; text-decoration:none; font-weight:700;">🛡️ Staff / Admin Login</a>
        </div>
      `;
    }
  }

  function getSectionTitle(cb, sectionId) {
    if (!cb) return String(sectionId || '');
    const sec = cb.closest('section, .content-section, .card, div');
    if (sec) {
      const h = sec.querySelector('h2, h3');
      if (h && h.textContent) return h.textContent.replace(/\s+/g, ' ').trim().slice(0, 90);
    }
    return String(sectionId || '');
  }

  return {
    getProfile,
    setProfile,
    isStaffOrAdmin,
    getScriptUrl,
    setScriptUrl,
    formatDuration,
    getActiveTimeStr: function(topicId) {
      return formatDuration(topicId ? getTopicStudySec(topicId) : (activeTopicId ? getTopicStudySec(activeTopicId) : getTotalSessionStudySec()));
    },
    getSessionStudySeconds: getTotalSessionStudySec,
    getTopicStudySeconds: getTopicStudySec,

    getStoredTopicPct: function(topicId, totalSections) {
      const data = getStorageData();
      const tData = data[String(topicId)] || {};
      const done = Object.values(tData).filter(Boolean).length;
      if (!totalSections) return 0;
      return Math.min(100, Math.round((done / totalSections) * 100));
    },

    getTopicSectionCounts: function(topicId) {
      const boxes = typeof document !== 'undefined'
        ? Array.from(document.querySelectorAll(`input.section-chk[data-topic="${topicId}"]`))
        : [];
      const uniqueIds = [];
      boxes.forEach(cb => {
        const sid = cb.getAttribute('data-section');
        if (sid && !uniqueIds.includes(sid)) uniqueIds.push(sid);
      });
      const data = getStorageData();
      const tData = data[String(topicId)] || {};
      if (uniqueIds.length === 0) {
        const storedDone = Object.values(tData).filter(Boolean).length;
        const fallbackTotal = 6;
        return {
          doneCount: Math.min(fallbackTotal, storedDone),
          total: fallbackTotal,
          pct: Math.min(100, Math.round((storedDone / fallbackTotal) * 100))
        };
      }
      let doneCount = 0;
      uniqueIds.forEach(sid => { if (tData[sid]) doneCount++; });
      return { doneCount, total: uniqueIds.length, pct: uniqueIds.length ? Math.round((doneCount / uniqueIds.length) * 100) : 0 };
    },

    setSectionDone: function(topicId, sectionId, isDone, triggerCb) {
      const data = getStorageData();
      if (!data[topicId]) data[topicId] = {};
      data[topicId][sectionId] = !!isDone;

      // Enforce sequential order: if unchecking an earlier section, uncheck subsequent ones
      if (!isDone) {
        const boxes = Array.from(document.querySelectorAll(`input.section-chk[data-topic="${topicId}"]`));
        let seenTarget = false;
        boxes.forEach(cb => {
          const sid = cb.getAttribute('data-section');
          if (sid === sectionId) { seenTarget = true; return; }
          if (seenTarget && sid) data[topicId][sid] = false;
        });
      }

      setStorageData(data);
      this.updateUI(topicId);

      // Auto-log verified Self-Study Progress to Google Sheets when student marks a section done
      if (isDone) {
        const profile = getProfile();
        if (profile && profile.matric) {
          const counts = this.getTopicSectionCounts(topicId);
          const timeStr = formatDuration(getTopicStudySec(topicId));
          const totStr = formatDuration(getTotalSessionStudySec());
          const secTitle = getSectionTitle(triggerCb, sectionId);
          const scoreStr = `${counts.doneCount}/${counts.total} sections (${counts.pct}%) | Time: ${timeStr}`;
          const detailStr = `Self-directed revision (${timeStr} on topic, Session total: ${totStr}) - Up to: ${secTitle}`;
          this.sendProgressToCloud(topicId, scoreStr, {
            activity: 'Self-Study Progress',
            progress: `${counts.pct}% (Self-Study)`,
            detail: detailStr
          }).then(res => {
            const statusMsg = document.getElementById(`sync-status-${topicId}`);
            if (statusMsg && res && res.ok && !res.local) {
              statusMsg.textContent = `✓ Auto-saved to Google Sheet (${counts.doneCount}/${counts.total} sections • ${timeStr})`;
              statusMsg.style.color = '#166534';
            }
          }).catch(() => {});
        }
      }
    },

    getTopicProgress: function(topicId) {
      return this.getTopicSectionCounts(topicId).pct;
    },

    fetchDashboardData: function() {
      const scriptUrl = getScriptUrl();
      if (!scriptUrl) return Promise.reject('Google Apps Script Web App URL has not been configured.');
      const prof = getProfile() || {};
      return fetch(`${scriptUrl}?action=list&token=${encodeURIComponent(prof.token || '')}`).then(res => res.json());
    },

    sendProgressToCloud: function(topicId, scoreString = '', opts = {}) {
      const profile = getProfile();
      if (!profile || !profile.matric) {
        if (!opts.silent && !opts.keepalive && typeof window !== 'undefined') {
          window.location.href = 'login.html';
        }
        return Promise.reject('Login required');
      }
      const scriptUrl = getScriptUrl();
      const pct = this.getTopicProgress(topicId);
      const topicSec = getTopicStudySec(topicId);
      const timeStr = formatDuration(topicSec);
      const totStr = formatDuration(getTotalSessionStudySec());
      const payload = {
        action: 'log_progress',
        course: 'DJJ20263',
        activity: opts.activity || 'Self-Study Progress',
        matric: String(profile.matric || '').trim().toUpperCase(),
        name: String(profile.name || '').trim().toUpperCase(),
        studentClass: String(profile.studentClass || 'PMM').trim().toUpperCase(),
        topic: 'Topic ' + topicId,
        progress: opts.progress != null ? opts.progress : `${pct}% (Self-Study)`,
        score: scoreString || `Completed Study (${pct}%) | Time: ${timeStr}`,
        detail: opts.detail || `Self-directed revision (${timeStr} on topic, Session total: ${totStr})`
      };
      markTopicSynced(topicId, topicSec);
      if (!scriptUrl) {
        return Promise.resolve({ local: true, ok: true });
      }
      const bodyJson = JSON.stringify(payload);
      if (opts.keepalive && typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function' && typeof Blob !== 'undefined') {
        try {
          const sent = navigator.sendBeacon(scriptUrl, new Blob([bodyJson], { type: 'text/plain;charset=UTF-8' }));
          if (sent) return Promise.resolve({ ok: true, success: true, beacon: true });
        } catch (e) {}
      }
      const fetchOpts = {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        body: bodyJson
      };
      if (opts.keepalive) fetchOpts.keepalive = true;
      return fetch(scriptUrl, fetchOpts)
        .then(res => res.json())
        .then(data => ({ ok: !!(data && data.ok), success: !!(data && data.ok), data }))
        .catch(() => ({ local: true, ok: false }));
    },

    updateUI: function(topicId) {
      const data = getStorageData();
      const boxes = Array.from(document.querySelectorAll(`input.section-chk[data-topic="${topicId}"]`));
      const bypassLock = isStaffOrAdmin();
      let prevDone = true;

      boxes.forEach((cb, idx) => {
        const secId = cb.getAttribute('data-section');
        const isDone = !!(data[topicId] && data[topicId][secId]);
        cb.checked = isDone;

        const locked = !bypassLock && idx > 0 && !prevDone;
        cb.disabled = locked;
        const lbl = cb.closest('label');
        if (lbl) {
          lbl.style.opacity = locked ? '0.62' : '1';
          lbl.style.cursor = locked ? 'not-allowed' : 'pointer';
          lbl.title = locked ? 'Complete previous section first' : '';
          let lockTag = lbl.querySelector('.seq-lock-hint');
          if (locked) {
            if (!lockTag) {
              lockTag = document.createElement('span');
              lockTag.className = 'seq-lock-hint';
              lockTag.style.cssText = 'margin-left:6px; font-size:0.75rem; color:#B45309; font-weight:700;';
              lockTag.textContent = '🔒 Complete previous section first';
              lbl.appendChild(lockTag);
            }
          } else if (lockTag) {
            lockTag.remove();
          }
        }
        // Chained section-body lock: dim & disable interaction on locked future sections for students
        const secContainer = cb.closest('section, .content-section');
        if (secContainer) {
          secContainer.style.opacity = locked ? '0.45' : '1';
          secContainer.style.pointerEvents = locked ? 'none' : '';
          let secBanner = secContainer.querySelector('.chain-lock-banner');
          if (locked) {
            if (!secBanner) {
              secBanner = document.createElement('div');
              secBanner.className = 'chain-lock-banner';
              secBanner.style.cssText = 'background:#FFFBEB; border:1.5px dashed #D97706; color:#92400E; padding:0.55rem 0.85rem; border-radius:8px; font-size:0.82rem; font-weight:700; margin-bottom:0.75rem;';
              secBanner.textContent = '🔒 Locked Part — Complete and tick the previous section first to unlock this section.';
              secContainer.insertBefore(secBanner, secContainer.firstChild);
            }
          } else if (secBanner) {
            secBanner.remove();
          }
        }
        prevDone = prevDone && isDone;
      });

      const counts = this.getTopicSectionCounts(topicId);
      const pct = counts.pct;
      const textElem = document.getElementById(`progress-text-${topicId}`);
      const barElem = document.getElementById(`progress-bar-${topicId}`);
      if (textElem) textElem.textContent = `${pct}%`;
      if (barElem) barElem.style.width = `${pct}%`;

      // Lock or unlock End-of-Topic Diagnostic button based on 100% section completion
      const diagBtn = document.getElementById(`btn-topic-diag-${topicId}`);
      const diagStat = document.getElementById(`topic-diag-status-${topicId}`);
      const allSectionsDone = bypassLock || (counts.total > 0 && counts.doneCount >= counts.total);
      if (diagBtn) {
        if (allSectionsDone) {
          diagBtn.style.pointerEvents = '';
          diagBtn.style.opacity = '1';
          diagBtn.innerHTML = `<span>🧭 Take Topic ${topicId}.0 Diagnostic &rarr;</span>`;
        } else {
          diagBtn.style.pointerEvents = 'none';
          diagBtn.style.opacity = '0.52';
          diagBtn.innerHTML = `<span>🔒 Complete All Sections (${counts.doneCount}/${counts.total})</span>`;
        }
      }
      if (diagStat && typeof window !== 'undefined' && window.EETAuth) {
        if (bypassLock) {
          diagStat.textContent = '🛡️ Staff/Admin Mode: Chained locks bypassed for preview.';
          diagStat.style.color = '#0F766E';
        } else if (!allSectionsDone) {
          diagStat.textContent = `🔒 Step 1 of 2: Complete all ${counts.total} sections above (${counts.doneCount}/${counts.total} done) to unlock Topic ${topicId}.0 Diagnostic.`;
          diagStat.style.color = '#B45309';
        } else if (window.EETAuth.isTopicDiagnosticDone(topicId)) {
          diagStat.textContent = Number(topicId) < 5
            ? `✓ Completed! Topic ${Number(topicId) + 1}.0 is now unlocked.`
            : '✓ Completed! All 5 DJJ20263 Topic Diagnostics finished.';
          diagStat.style.color = '#166534';
        } else {
          diagStat.textContent = Number(topicId) < 5
            ? `🔓 All sections complete! Now take Topic ${topicId}.0 Diagnostic to unlock Topic ${Number(topicId) + 1}.0.`
            : `🔓 All sections complete! Now take the final Topic ${topicId}.0 Diagnostic.`;
          diagStat.style.color = '#1F5FA8';
        }
      }

      // Live-update student progression banner on Topic 1-4 pages
      const unlockNotice = document.getElementById('student-unlock-notice');
      if (unlockNotice && !bypassLock && Number(topicId) < 5) {
        const nextT = Number(topicId) + 1;
        const diagDone = window.EETAuth && window.EETAuth.isTopicDiagnosticDone(topicId);
        if (allSectionsDone && diagDone) {
          unlockNotice.style.background = '#ECFDF5';
          unlockNotice.style.borderColor = '#34D399';
          unlockNotice.style.borderLeftColor = '#16A34A';
          unlockNotice.style.color = '#065F46';
          unlockNotice.innerHTML = `🎉 <strong>Topic ${nextT}.0 Unlocked!</strong> You have completed all Topic ${topicId}.0 activities, tasks, quizzes, and Diagnostic. <a href="topic${nextT}.html" style="color:#065F46; font-weight:800; text-decoration:underline; margin-left:6px;">Continue to Topic ${nextT}.0 &rarr;</a>`;
        } else if (allSectionsDone) {
          unlockNotice.style.background = '#EFF6FB';
          unlockNotice.style.borderColor = '#93C5FD';
          unlockNotice.style.borderLeftColor = '#1F5FA8';
          unlockNotice.style.color = '#0B2A4A';
          unlockNotice.innerHTML = `🔓 <strong>Almost there!</strong> All ${counts.total}/${counts.total} sections in Topic ${topicId}.0 are complete. Finish the <strong>End-of-Topic Diagnostic</strong> at the bottom of this page to unlock <strong>Topic ${nextT}.0</strong>.`;
        } else {
          unlockNotice.style.background = '#FFFBEB';
          unlockNotice.style.borderColor = '#FCD34D';
          unlockNotice.style.borderLeftColor = '#D97706';
          unlockNotice.style.color = '#78350F';
          unlockNotice.innerHTML = `📢 <strong>How to Unlock Topic ${nextT}.0:</strong> Complete all <strong>activities, tasks, and quizzes</strong> in Topic ${topicId}.0 (tick all sections: <strong>${counts.doneCount}/${counts.total} done</strong>) and finish the <strong>End-of-Topic Diagnostic</strong> to unlock the next topic.`;
        }
      }
    },

    init: function(topicId) {
      activeTopicId = inferTopicFromPath(topicId);
      updateStudentBar();

      // Helper: Floating toast notification when student clicks a locked topic
      function showTopicLockToast(targetTopicNum, currentTopicNum) {
        let toast = document.getElementById('eet-lock-toast');
        if (!toast) {
          toast = document.createElement('div');
          toast.id = 'eet-lock-toast';
          toast.setAttribute('role', 'alert');
          toast.style.cssText = 'position:fixed; top:18px; left:50%; transform:translateX(-50%); z-index:10070; max-width:92vw; width:540px; background:#0B2A4A; color:#FFFFFF; border:2px solid #F59E0B; border-radius:12px; padding:12px 16px; box-shadow:0 14px 36px rgba(2,6,23,0.45); display:flex; align-items:flex-start; justify-content:space-between; gap:12px; font-size:0.86rem; line-height:1.45;';
          document.body.appendChild(toast);
        }
        toast.innerHTML = `
          <div>
            <div style="font-weight:800; color:#FDE68A; margin-bottom:2px;">🔒 Topic ${targetTopicNum}.0 is Currently Locked</div>
            <div>Please complete all <strong>activities, tasks, quizzes</strong> (tick all sections), and the <strong>End-of-Topic Diagnostic</strong> in <strong>Topic ${currentTopicNum}.0</strong> first to unlock Topic ${targetTopicNum}.0.</div>
            <div style="margin-top:8px;">
              <a href="topic${currentTopicNum}.html" style="display:inline-block; background:#E0A526; color:#0B2A4A; font-weight:800; padding:4px 11px; border-radius:6px; text-decoration:none; font-size:0.8rem;">Go to Topic ${currentTopicNum}.0 &rarr;</a>
            </div>
          </div>
          <button type="button" id="eet-lock-toast-close" aria-label="Close notification" style="background:rgba(255,255,255,0.14); color:#FFFFFF; border:none; border-radius:6px; width:26px; height:26px; cursor:pointer; font-weight:800; flex-shrink:0;">✕</button>
        `;
        toast.style.display = 'flex';
        const closeBtn = document.getElementById('eet-lock-toast-close');
        if (closeBtn) closeBtn.onclick = () => { toast.style.display = 'none'; };
        clearTimeout(toast._hideTimer);
        toast._hideTimer = setTimeout(() => { toast.style.display = 'none'; }, 6500);
      }

      // Mark locked topics (Topic 2-5) clearly with 🔒 & notification for students (keeps all menus visible and explains how to unlock)
      if (typeof window !== 'undefined' && window.EETAuth && !isStaffOrAdmin()) {
        const topicLocks = (typeof window.EETAuth.getTopicLocks === 'function')
          ? window.EETAuth.getTopicLocks()
          : { mode: 'sequential', topics: {} };
        let lockedCount = 0;
        let highestUnlocked = 1;
        for (let tn = 2; tn <= 5; tn++) {
          const unlocked = window.EETAuth.isTopicUnlocked(tn);
          const isForceLocked = topicLocks && topicLocks.topics && topicLocks.topics[String(tn)] === 'locked';
          if (unlocked) {
            highestUnlocked = tn;
          } else {
            lockedCount++;
            document.querySelectorAll(`a[href="topic${tn}.html"]`).forEach(a => {
              a.setAttribute('aria-disabled', 'true');
              a.title = isForceLocked
                ? `Locked by Lecturer: Topic ${tn}.0 is not yet released`
                : `Locked: Complete Topic ${highestUnlocked}.0 activities, tasks, quizzes & Diagnostic first`;
              const li = a.closest('li');
              if (li && li.closest('.nav-links')) {
                if (!a.dataset.lockLabeled) {
                  a.dataset.lockLabeled = '1';
                  a.innerHTML = '🔒 ' + a.innerHTML;
                }
                a.style.opacity = '0.58';
                a.style.cursor = 'not-allowed';
              } else if (a.classList.contains('topic-card')) {
                a.style.opacity = '0.66';
                a.style.position = 'relative';
                a.style.cursor = 'not-allowed';
                if (!a.querySelector('.topic-lock-pill')) {
                  const pill = document.createElement('div');
                  pill.className = 'topic-lock-pill';
                  pill.style.cssText = 'margin-top:0.55rem; display:inline-block; background:#FEF3C7; color:#92400E; border:1px solid #F59E0B; border-radius:6px; padding:3px 9px; font-size:0.74rem; font-weight:800;';
                  pill.textContent = isForceLocked
                    ? `⛔ Locked by Lecturer`
                    : `🔒 Locked — Complete Topic ${tn - 1}.0 first`;
                  a.appendChild(pill);
                }
              } else {
                a.style.opacity = '0.58';
                a.style.cursor = 'not-allowed';
              }
              if (!a.dataset.lockBound) {
                a.dataset.lockBound = '1';
                a.addEventListener('click', (ev) => {
                  ev.preventDefault();
                  if (isForceLocked) {
                    let toast = document.getElementById('eet-lock-toast');
                    if (!toast) {
                      toast = document.createElement('div');
                      toast.id = 'eet-lock-toast';
                      toast.style.cssText = 'position:fixed; top:76px; left:50%; transform:translateX(-50%); z-index:9999; max-width:92vw; width:500px; background:#0B2A4A; color:#FFFFFF; border:2px solid #F59E0B; border-radius:12px; padding:0.9rem 1.15rem; box-shadow:0 12px 32px rgba(11,42,74,0.38); font-size:0.88rem; line-height:1.45;';
                      document.body.appendChild(toast);
                    }
                    toast.innerHTML = `<div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px;"><div><strong style="color:#FDE68A; font-size:0.93rem;">⛔ Topic ${tn}.0 is Locked by Lecturer</strong><br>Your lecturer has temporarily locked <strong>Topic ${tn}.0</strong>. Please wait until it is unlocked in class.</div><button type="button" onclick="this.closest('#eet-lock-toast').style.display='none'" style="background:rgba(255,255,255,0.16); color:#FFF; border:none; border-radius:6px; padding:2px 8px; font-weight:800; cursor:pointer;">✕</button></div>`;
                    toast.style.display = 'block';
                    clearTimeout(toast._hideTimer);
                    toast._hideTimer = setTimeout(() => { toast.style.display = 'none'; }, 6000);
                  } else {
                    showTopicLockToast(tn, highestUnlocked);
                  }
                });
              }
            });
          }
        }

        // Redirect notice if student tried to open a lecturer-locked topic
        try {
          const urlLocked = new URLSearchParams(window.location.search).get('topic_locked');
          if (urlLocked) {
            const grid = document.querySelector('.topics-grid');
            if (grid && !document.getElementById('hub-force-lock-notice')) {
              const fn = document.createElement('div');
              fn.id = 'hub-force-lock-notice';
              fn.style.cssText = 'background:#FEF2F2; border:1.5px solid #FCA5A5; border-left:5px solid #DC2626; color:#7F1D1D; padding:0.85rem 1.05rem; border-radius:9px; font-size:0.88rem; font-weight:700; margin-bottom:0.85rem;';
              fn.textContent = `⛔ Topic ${urlLocked}.0 is currently locked by your lecturer. Please check back once your lecturer unlocks it.`;
              grid.parentNode.insertBefore(fn, grid);
            }
          }
        } catch (e) {}

        // Hub notice on index.html (only when topics are locked)
        if (lockedCount > 0) {
          const grid = document.querySelector('.topics-grid');
          if (grid && !document.getElementById('hub-chain-hint')) {
            const hint = document.createElement('div');
            hint.id = 'hub-chain-hint';
            hint.style.cssText = 'background:#FFFBEB; border:1.5px solid #FCD34D; border-left:5px solid #D97706; color:#78350F; padding:0.85rem 1.05rem; border-radius:9px; font-size:0.88rem; font-weight:600; margin-bottom:1rem; line-height:1.5;';
            hint.innerHTML = `📢 <strong>Sequential Learning Mode:</strong> You currently have access up to <strong>Topic ${highestUnlocked}.0</strong> (${lockedCount} upcoming topic(s) marked 🔒). Complete all <strong>activities, tasks, quizzes</strong> (tick all sections), and the <strong>End-of-Topic Diagnostic</strong> in <strong>Topic ${highestUnlocked}.0</strong> to unlock <strong>Topic ${highestUnlocked + 1}.0</strong>.`;
            grid.parentNode.insertBefore(hint, grid);
          }
        }

        // Persistent progression notice on active Topic 1-4 pages (hidden when Admin sets Open Access)
        if (topicId && Number(topicId) >= 1 && Number(topicId) < 5 && topicLocks.mode !== 'open') {
          const mainEl = document.getElementById('main-content') || document.querySelector('main');
          if (mainEl && !document.getElementById('student-unlock-notice')) {
            const banner = document.createElement('div');
            banner.id = 'student-unlock-notice';
            banner.style.cssText = 'background:#FFFBEB; border:1.5px solid #FCD34D; border-left:5px solid #D97706; color:#78350F; padding:0.8rem 1.05rem; border-radius:9px; font-size:0.87rem; font-weight:600; margin-bottom:1rem; line-height:1.45;';
            mainEl.insertBefore(banner, mainEl.firstChild);
          }
        }
      }

      if (topicId && typeof window !== 'undefined' && window.location && window.location.search.includes('need_sections=1') && !isStaffOrAdmin()) {
        const mainEl = document.getElementById('main-content') || document.querySelector('main');
        if (mainEl && !document.getElementById('chain-redirect-notice')) {
          const notice = document.createElement('div');
          notice.id = 'chain-redirect-notice';
          notice.style.cssText = 'background:#FFFBEB; border:2px solid #F59E0B; border-left:6px solid #D97706; color:#78350F; padding:0.85rem 1.1rem; border-radius:10px; font-size:0.9rem; font-weight:700; margin-bottom:1rem;';
          notice.textContent = `🔒 Chained Progression: Complete and tick all sections in Topic ${topicId}.0 first to unlock the Topic ${topicId}.0 Diagnostic and the next topic.`;
          mainEl.insertBefore(notice, mainEl.firstChild);
        }
      }

      const data = getStorageData();
      document.querySelectorAll('input.section-chk').forEach(cb => {
        const tId = cb.getAttribute('data-topic');
        const sId = cb.getAttribute('data-section');
        if (data[tId] && data[tId][sId]) cb.checked = true;
        cb.addEventListener('change', (e) => this.setSectionDone(tId, sId, e.target.checked, cb));
      });

      if (topicId) {
        this.updateUI(topicId);

        const syncBtn = document.getElementById(`btn-sync-${topicId}`);
        const statusMsg = document.getElementById(`sync-status-${topicId}`);
        if (syncBtn) {
          syncBtn.addEventListener('click', () => {
            syncBtn.disabled = true;
            syncBtn.textContent = '⏳ Submitting...';
            this.sendProgressToCloud(topicId)
              .then((res) => {
                syncBtn.disabled = false;
                syncBtn.textContent = res.local ? '✓ Saved Locally' : '✓ Progress Submitted!';
                if (statusMsg) {
                  statusMsg.textContent = res.local
                    ? '✓ Progress saved locally on this device. Connect Google Apps Script URL for cloud sync.'
                    : '✓ Progress record successfully submitted to your lecturer\'s Google Sheet!';
                  statusMsg.style.color = '#166534';
                }
                setTimeout(() => { syncBtn.textContent = '📤 Submit Progress to Lecturer'; }, 3000);
              })
              .catch(() => {
                syncBtn.disabled = false;
                syncBtn.textContent = '📤 Submit Progress to Lecturer';
              });
          });
        }
      }

      // Verified Study-Time Cloud Heartbeats for Students:
      // 1) Initial ping after 30s active reading on a topic
      // 2) Periodic update every 5 min (300s) of additional active study
      // 3) Tab-close / page-switch / logout keepalive flush when >= 60s (or >= 15s on logout) unsynced
      const trackedTopic = activeTopicId;
      const visitProf = getProfile();
      if (trackedTopic && visitProf && visitProf.matric && !isStaffOrAdmin()) {
        const self = this;
        const sendStudyHeartbeat = (reason, minDeltaSec, useKeepalive) => {
          if (heartbeatInFlight && !useKeepalive) return;
          const profNow = getProfile();
          if (!profNow || !profNow.matric || isStaffOrAdmin()) return;
          const curSec = getTopicStudySec(trackedTopic);
          if (curSec < INITIAL_HEARTBEAT_SEC) return;
          const syncedSec = getTopicSyncedSec(trackedTopic);
          const isInitial = (syncedSec === 0);
          const deltaSec = curSec - syncedSec;
          if (!isInitial && deltaSec < minDeltaSec) return;

          const cNow = self.getTopicSectionCounts(trackedTopic);
          const tStr = formatDuration(curSec);
          const totStr = formatDuration(getTotalSessionStudySec());
          const labelPrefix = isInitial ? 'Active Reading' : 'Active Study';
          const actLabel = isInitial
            ? 'Topic Visit / Reading'
            : (reason === 'periodic' ? 'Active Study Heartbeat' : 'Study Session Checkpoint');
          const detailText = isInitial
            ? `Opened Topic ${trackedTopic}.0 notes (Session total: ${totStr})`
            : `Studying Topic ${trackedTopic}.0 (${tStr} on topic, Session total: ${totStr})`;

          heartbeatInFlight = true;
          self.sendProgressToCloud(
            trackedTopic,
            `${labelPrefix} (${cNow.doneCount}/${cNow.total} sections) | Time: ${tStr}`,
            {
              activity: actLabel,
              progress: `${cNow.pct}% (Reading)`,
              detail: detailText,
              keepalive: !!useKeepalive,
              silent: true
            }
          ).then(res => {
            heartbeatInFlight = false;
            const statusMsg = typeof document !== 'undefined' ? document.getElementById(`sync-status-${trackedTopic}`) : null;
            if (statusMsg && res && res.ok && !res.local && !isInitial) {
              statusMsg.textContent = `✓ Active study time auto-saved (${tStr} on Topic ${trackedTopic}.0 • Session: ${totStr})`;
              statusMsg.style.color = '#166534';
            }
          }).catch(() => {
            heartbeatInFlight = false;
          });
        };

        flushHookFn = (reason, minDelta) => {
          sendStudyHeartbeat(reason || 'logout', Math.max(15, Number(minDelta) || 15), true);
        };

        setInterval(() => {
          if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
          const curSec = getTopicStudySec(trackedTopic);
          const syncedSec = getTopicSyncedSec(trackedTopic);
          if (syncedSec === 0 && curSec >= INITIAL_HEARTBEAT_SEC) {
            sendStudyHeartbeat('initial', 0, false);
          } else if (syncedSec > 0 && syncedSec < SECOND_HEARTBEAT_SEC && curSec >= SECOND_HEARTBEAT_SEC) {
            sendStudyHeartbeat('periodic', 30, false);
          } else if (syncedSec >= SECOND_HEARTBEAT_SEC && (curSec - syncedSec) >= PERIODIC_HEARTBEAT_SEC) {
            sendStudyHeartbeat('periodic', PERIODIC_HEARTBEAT_SEC, false);
          }
        }, 5000);

        if (typeof document !== 'undefined') {
          document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'hidden') {
              sendStudyHeartbeat('hidden', EXIT_FLUSH_DELTA_SEC, true);
            }
          });
        }
        if (typeof window !== 'undefined') {
          window.addEventListener('pagehide', () => {
            sendStudyHeartbeat('pagehide', EXIT_FLUSH_DELTA_SEC, true);
          });
        }
      }
    }
  };
})();
