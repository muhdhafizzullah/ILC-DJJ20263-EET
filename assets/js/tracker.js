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

  function getStorageData() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const data = localStorage.getItem(STORAGE_KEY);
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
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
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

  return {
    getProfile,
    setProfile,
    isStaffOrAdmin,
    getScriptUrl,
    setScriptUrl,

    getStoredTopicPct: function(topicId, totalSections) {
      const data = getStorageData();
      const tData = data[String(topicId)] || {};
      const done = Object.values(tData).filter(Boolean).length;
      if (!totalSections) return 0;
      return Math.min(100, Math.round((done / totalSections) * 100));
    },

    setSectionDone: function(topicId, sectionId, isDone) {
      const data = getStorageData();
      if (!data[topicId]) data[topicId] = {};
      data[topicId][sectionId] = !!isDone;
      setStorageData(data);
      this.updateUI(topicId);
    },

    getTopicProgress: function(topicId) {
      const uniqueSections = new Set();
      document.querySelectorAll(`input.section-chk[data-topic="${topicId}"]`).forEach(cb => {
        uniqueSections.add(cb.getAttribute('data-section'));
      });
      if (uniqueSections.size === 0) return 0;
      const data = getStorageData();
      const topicData = data[topicId] || {};
      let doneCount = 0;
      uniqueSections.forEach(secId => { if (topicData[secId]) doneCount++; });
      return Math.round((doneCount / uniqueSections.size) * 100);
    },

    fetchDashboardData: function() {
      const scriptUrl = getScriptUrl();
      if (!scriptUrl) return Promise.reject('Google Apps Script Web App URL has not been configured.');
      const prof = getProfile() || {};
      return fetch(`${scriptUrl}?action=list&token=${encodeURIComponent(prof.token || '')}`).then(res => res.json());
    },

    sendProgressToCloud: function(topicId, scoreString = '') {
      const profile = getProfile();
      if (!profile || !profile.matric) {
        window.location.href = 'login.html';
        return Promise.reject('Login required');
      }
      const scriptUrl = getScriptUrl();
      const progress = this.getTopicProgress(topicId);
      const payload = {
        action: 'log_progress',
        course: 'DJJ20263',
        matric: profile.matric,
        name: profile.name,
        studentClass: profile.studentClass || 'PMM',
        topic: 'Topic ' + topicId,
        progress: progress,
        score: scoreString || 'Completed Study'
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
      document.querySelectorAll(`input.section-chk[data-topic="${topicId}"]`).forEach(cb => {
        const secId = cb.getAttribute('data-section');
        cb.checked = !!(data[topicId] && data[topicId][secId]);
      });
      const pct = this.getTopicProgress(topicId);
      const textElem = document.getElementById(`progress-text-${topicId}`);
      const barElem = document.getElementById(`progress-bar-${topicId}`);
      if (textElem) textElem.textContent = `${pct}%`;
      if (barElem) barElem.style.width = `${pct}%`;
    },

    init: function(topicId) {
      updateStudentBar();

      const data = getStorageData();
      document.querySelectorAll('input.section-chk').forEach(cb => {
        const tId = cb.getAttribute('data-topic');
        const sId = cb.getAttribute('data-section');
        if (data[tId] && data[tId][sId]) cb.checked = true;
        cb.addEventListener('change', (e) => this.setSectionDone(tId, sId, e.target.checked));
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
