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
        <div style="display:flex; align-items:center; gap:0.5rem; flex-wrap:wrap;">
          <a href="my_achievements.html" class="btn-auth-action" style="background:#E0A526; color:#0B2A4A; text-decoration:none; font-weight:800;">🏅 My Achievements &amp; Certificate</a>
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
    },

    init: function(topicId) {
      updateStudentBar();

      // Hide locked topics (Topic 2-5) completely for students until prior Topic sections (100%) + Diagnostic are completed
      if (typeof window !== 'undefined' && window.EETAuth && !isStaffOrAdmin()) {
        let hiddenCount = 0;
        for (let tn = 2; tn <= 5; tn++) {
          const unlocked = window.EETAuth.isTopicUnlocked(tn);
          if (!unlocked) {
            hiddenCount++;
            document.querySelectorAll(`a[href="topic${tn}.html"]`).forEach(a => {
              const li = a.closest('li');
              if (li && li.closest('.nav-links')) {
                li.style.display = 'none';
              } else if (a.classList.contains('topic-card')) {
                a.style.display = 'none';
              } else {
                a.style.display = 'none';
              }
            });
          }
        }
        if (hiddenCount > 0) {
          const grid = document.querySelector('.topics-grid');
          if (grid && !document.getElementById('hub-chain-hint')) {
            const hint = document.createElement('div');
            hint.id = 'hub-chain-hint';
            hint.style.cssText = 'background:#EFF6FB; border:1.5px solid #BFDBFE; border-left:5px solid #1F5FA8; color:#0B2A4A; padding:0.75rem 1rem; border-radius:8px; font-size:0.86rem; font-weight:600; margin-bottom:1rem;';
            hint.innerHTML = `🔒 <strong>Chained Learning Mode:</strong> ${hiddenCount} upcoming topic(s) are hidden until you complete 100% of your current topic&rsquo;s sections and its End-of-Topic Diagnostic Assessment.`;
            grid.parentNode.insertBefore(hint, grid);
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

        // Auto-log 1 verified Active Reading heartbeat per topic per browser session (after 30s active reading)
        const visitProf = getProfile();
        if (visitProf && visitProf.matric && !isStaffOrAdmin() && typeof sessionStorage !== 'undefined') {
          const visitKey = `djj20263_visit_logged_T${topicId}`;
          if (!sessionStorage.getItem(visitKey)) {
            const visitCheck = setInterval(() => {
              if (activeStudySec >= 30) {
                clearInterval(visitCheck);
                if (sessionStorage.getItem(visitKey)) return;
                sessionStorage.setItem(visitKey, '1');
                const cNow = this.getTopicSectionCounts(topicId);
                const tStr = formatDuration(activeStudySec);
                this.sendProgressToCloud(topicId, `Active Reading (${cNow.doneCount}/${cNow.total} sections) | Time: ${tStr}`, {
                  activity: 'Topic Visit / Reading',
                  progress: `${cNow.pct}% (Reading)`,
                  detail: `Opened Topic ${topicId}.0 notes (active reading ${tStr})`
                }).catch(() => {});
              }
            }, 5000);
          }
        }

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
