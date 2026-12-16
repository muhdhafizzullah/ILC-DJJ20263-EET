/**
 * Progress Tracker & Cloud Sync for DJJ20263 Electrical & Electronic Technology
 * Politeknik Merlimau Melaka (PMM)
 * Supports Local Persistence + Google Sheets Live Sync (Real JSON doPost/doGet)
 */

const EETTracker = (function() {
  const cfg = (typeof window !== 'undefined' && window.EET_AUTH_CONFIG) || {};
  const STORAGE_KEY = cfg.PROGRESS_KEY || 'djj20263_progress_v2025';
  const PROFILE_KEY = cfg.PROFILE_KEY || 'djj20263_student_profile';
  const ENDPOINT_KEY = cfg.ENDPOINT_KEY || 'djj20263_google_script_url';

  let googleScriptUrl = cfg.DEFAULT_WEB_APP_URL || 'https://script.google.com/macros/s/AKfycbzyqMinna8Q8riamGqnuskBXo4JR-19wZFWuN_zg6l734vY0aA67VH_0cldyS2kOUjA/exec';

  try {
    if (typeof window !== 'undefined' && window.location && window.location.search) {
      const apiParam = new URLSearchParams(window.location.search).get('api');
      if (apiParam && apiParam.startsWith('https://script.google.com/')) {
        localStorage.setItem(ENDPOINT_KEY, apiParam);
        googleScriptUrl = apiParam;
      }
    }
  } catch (e) {}

  // Active study timer (counts only while tab is visible)
  let activeStudySec = 0;
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    setInterval(() => {
      if (document.visibilityState === 'visible') activeStudySec++;
    }, 1000);
  }

  function formatDuration(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}m ${String(r).padStart(2, '0')}s`;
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
        </div>
        <div style="display:flex; align-items:center; gap:0.5rem;">
          <button type="button" class="btn-auth-action" id="btn-change-student">🚪 Logout</button>
        </div>
      `;
      const changeBtn = document.getElementById('btn-change-student');
      if (changeBtn) {
        changeBtn.addEventListener('click', () => {
          if (confirm('Log out from your student account on this device?')) {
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
    getActiveTimeStr: function() { return formatDuration(activeStudySec); },

    getStoredTopicPct: function(topicId, totalSections) {
      const data = getStorageData();
      const tData = data[String(topicId)] || {};
      const done = Object.values(tData).filter(Boolean).length;
      if (!totalSections) return 0;
      return Math.min(100, Math.round((done / totalSections) * 100));
    },

    getTopicSectionCounts: function(topicId) {
      const boxes = Array.from(document.querySelectorAll(`input.section-chk[data-topic="${topicId}"]`));
      const uniqueIds = [];
      boxes.forEach(cb => {
        const sid = cb.getAttribute('data-section');
        if (sid && !uniqueIds.includes(sid)) uniqueIds.push(sid);
      });
      const data = getStorageData();
      const tData = data[topicId] || {};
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
          const timeStr = formatDuration(activeStudySec);
          const secTitle = getSectionTitle(triggerCb, sectionId);
          const scoreStr = `${counts.doneCount}/${counts.total} sections (${counts.pct}%)`;
          const detailStr = `Self-directed revision (${timeStr}) - Up to: ${secTitle}`;
          this.sendProgressToCloud(topicId, scoreStr, {
            activity: 'Self-Study Progress',
            progress: `${counts.pct}% (Self-Study)`,
            detail: detailStr
          }).then(res => {
            const statusMsg = document.getElementById(`sync-status-${topicId}`);
            if (statusMsg && res && res.ok && !res.local) {
              statusMsg.textContent = `✓ Auto-saved to Google Sheet (${scoreStr} • ${timeStr})`;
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
        window.location.href = 'login.html';
        return Promise.reject('Login required');
      }
      const scriptUrl = getScriptUrl();
      const pct = this.getTopicProgress(topicId);
      const timeStr = formatDuration(activeStudySec);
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
        detail: opts.detail || `Self-directed revision (${timeStr})`
      };
      if (!scriptUrl) {
        return Promise.resolve({ local: true, ok: true });
      }
      return fetch(scriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        body: JSON.stringify(payload)
      })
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
        prevDone = prevDone && isDone;
      });

      const pct = this.getTopicProgress(topicId);
      const textElem = document.getElementById(`progress-text-${topicId}`);
      const barElem = document.getElementById(`progress-bar-${topicId}`);
      if (textElem) textElem.textContent = `${pct}%`;
      if (barElem) barElem.style.width = `${pct}%`;
    },

    init: function(topicId) {
      updateStudentBar();

      // Visually indicate locked topics (Topic 2-5) for students until prior Topic Diagnostic is completed
      if (typeof window !== 'undefined' && window.EETAuth && !isStaffOrAdmin()) {
        for (let tn = 2; tn <= 5; tn++) {
          const unlocked = window.EETAuth.isTopicUnlocked(tn);
          if (!unlocked) {
            document.querySelectorAll(`a[href="topic${tn}.html"]`).forEach(a => {
              a.title = `Complete Topic ${tn - 1}.0 Diagnostic Assessment first to unlock Topic ${tn}.0`;
              if (a.classList.contains('topic-card')) {
                a.style.opacity = '0.78';
                if (!a.querySelector('.topic-gate-lock-tag')) {
                  const tag = document.createElement('div');
                  tag.className = 'topic-gate-lock-tag';
                  tag.style.cssText = 'margin-top:0.55rem; font-size:0.78rem; font-weight:700; color:#B45309;';
                  tag.textContent = `🔒 Complete Topic ${tn - 1}.0 Diagnostic to unlock`;
                  a.appendChild(tag);
                }
              } else if (!a.textContent.includes('🔒')) {
                a.textContent = '🔒 ' + a.textContent;
              }
            });
          }
        }
      }

      if (topicId && typeof window !== 'undefined' && window.EETAuth) {
        const tdStat = document.getElementById(`topic-diag-status-${topicId}`);
        if (tdStat) {
          const done = window.EETAuth.isTopicDiagnosticDone(topicId);
          if (isStaffOrAdmin()) {
            tdStat.textContent = '🛡️ Staff/Admin Mode: All topics are unlocked for preview.';
            tdStat.style.color = '#0F766E';
          } else if (done) {
            tdStat.textContent = Number(topicId) < 5
              ? `✓ Completed! Topic ${Number(topicId) + 1}.0 is now unlocked.`
              : '✓ Completed! All 5 DJJ20263 Topic Diagnostics finished.';
            tdStat.style.color = '#166534';
          } else {
            tdStat.textContent = Number(topicId) < 5
              ? `🔒 Not completed yet — required before entering Topic ${Number(topicId) + 1}.0.`
              : '📝 Not completed yet.';
            tdStat.style.color = '#B45309';
          }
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
    }
  };
})();
