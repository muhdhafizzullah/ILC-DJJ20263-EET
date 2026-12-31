const fs = require('fs');
const path = require('path');
const { getHead, getHeader, getFooter, getCommonScripts } = require('./build_helpers');

const extraCss = `
  .an-wrap { max-width: 1320px; width: 100%; margin: 1.5rem auto; padding: 0 1.25rem; flex: 1; }
  .an-card {
    background: #FFFFFF; border: 1px solid #C9D3E0; border-radius: 12px;
    padding: 1.25rem 1.4rem; margin-bottom: 1.35rem; box-shadow: var(--shadow-sm);
  }
  .an-card h2 {
    color: #0B2A4A; font-size: 1.12rem; margin: 0 0 0.85rem;
    border-bottom: 2px solid #E0A526; padding-bottom: 0.35rem;
  }
  .an-controls {
    display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: flex-end;
    background: #F8FAFC; border: 1px solid #D8E2EE; border-radius: 10px;
    padding: 0.95rem 1.1rem; margin-bottom: 1.35rem;
  }
  .an-ctrl-group { display: flex; flex-direction: column; gap: 0.25rem; min-width: 185px; flex: 1; }
  .an-ctrl-group label { font-size: 0.78rem; font-weight: 800; color: #0B2A4A; text-transform: uppercase; letter-spacing: 0.03em; }
  .an-ctrl-group select, .an-ctrl-group input {
    padding: 0.55rem 0.75rem; border: 1.5px solid #C9D3E0; border-radius: 8px;
    font-size: 0.9rem; background: #FFFFFF; color: #0F172A; font-weight: 600;
  }
  .an-ctrl-group select:focus, .an-ctrl-group input:focus { outline: none; border-color: #1F5FA8; }
  .an-ctrl-actions { display: flex; gap: 0.5rem; flex-wrap: wrap; align-items: center; }

  .an-kpi-grid {
    display: grid; grid-template-columns: repeat(auto-fit, minmax(215px, 1fr));
    gap: 1rem; margin-bottom: 1.35rem;
  }
  .an-kpi {
    background: linear-gradient(135deg, #0B2A4A 0%, #1F5FA8 100%);
    color: #FFFFFF; border-radius: 12px; padding: 1.05rem 1.2rem;
    border-bottom: 4px solid #E0A526; box-shadow: var(--shadow-sm);
  }
  .an-kpi-val { font-size: 1.8rem; font-weight: 800; color: #FFE6A8; line-height: 1.15; }
  .an-kpi-lbl { font-size: 0.84rem; font-weight: 700; color: #FFFFFF; margin-top: 0.2rem; }
  .an-kpi-sub { font-size: 0.76rem; color: #CBDDF2; margin-top: 0.25rem; }

  .an-charts-grid {
    display: grid; grid-template-columns: 1.25fr 1fr; gap: 1.25rem; margin-bottom: 1.35rem;
  }
  @media (max-width: 900px) { .an-charts-grid { grid-template-columns: 1fr; } }

  .chart-legend { display: flex; gap: 1rem; flex-wrap: wrap; font-size: 0.78rem; font-weight: 700; color: #334155; margin-bottom: 0.75rem; }
  .legend-dot { display: inline-block; width: 11px; height: 11px; border-radius: 3px; margin-right: 5px; vertical-align: middle; }

  .topic-bar-row { margin-bottom: 0.78rem; }
  .topic-bar-row:last-child { margin-bottom: 0; }
  .topic-bar-head { display: flex; justify-content: space-between; font-size: 0.82rem; font-weight: 700; color: #0B2A4A; margin-bottom: 0.28rem; gap: 0.5rem; }
  .topic-bar-track {
    background: #E8EEF5; border-radius: 999px; height: 11px; overflow: hidden; margin-bottom: 4px;
  }
  .topic-bar-fill-study { height: 100%; border-radius: 999px; background: linear-gradient(90deg, #0B2A4A, #1F5FA8); transition: width 0.35s ease; }
  .topic-bar-fill-quiz { height: 100%; border-radius: 999px; background: linear-gradient(90deg, #C88A16, #E0A526); transition: width 0.35s ease; }

  .dist-row { margin-bottom: 0.85rem; }
  .dist-row:last-child { margin-bottom: 0; }
  .dist-head { display: flex; justify-content: space-between; font-size: 0.83rem; font-weight: 700; color: #0B2A4A; margin-bottom: 0.28rem; }
  .dist-track { background: #E8EEF5; border-radius: 999px; height: 15px; overflow: hidden; }
  .dist-fill { height: 100%; border-radius: 999px; transition: width 0.35s ease; }

  .matrix-table { width: 100%; border-collapse: collapse; font-size: 0.84rem; }
  .matrix-table th {
    background: #0B2A4A; color: #FFFFFF; padding: 0.65rem 0.55rem;
    text-align: left; font-weight: 700; white-space: nowrap; position: sticky; top: 0;
  }
  .matrix-table td {
    padding: 0.58rem 0.55rem; border-bottom: 1px solid #E2E8F0; vertical-align: middle;
  }
  .matrix-table tbody tr:hover { background: #F5F9FF; }
  .t-pill {
    display: inline-block; padding: 3px 7px; border-radius: 999px;
    font-size: 0.74rem; font-weight: 700; white-space: nowrap;
  }
  .t-pill-high { background: #DCFCE7; color: #166534; border: 1px solid #86EFAC; }
  .t-pill-mid { background: #FEF3C7; color: #92400E; border: 1px solid #FCD34D; }
  .t-pill-low { background: #E0F2FE; color: #075985; border: 1px solid #7DD3FC; }
  .t-pill-none { background: #F1F5F9; color: #64748B; border: 1px solid #CBD5E1; }
  .t-pill-warn { background: #FEE2E2; color: #991B1B; border: 1px solid #FCA5A5; }

  .an-modal-backdrop {
    position: fixed; inset: 0; background: rgba(11, 42, 74, 0.62);
    display: none; align-items: center; justify-content: center; z-index: 2100; padding: 1rem;
  }
  .an-modal-backdrop.open { display: flex; }
  .an-modal {
    background: #FFFFFF; border-radius: 14px; max-width: 760px; width: 100%;
    max-height: 88vh; display: flex; flex-direction: column;
    box-shadow: 0 22px 50px rgba(11, 42, 74, 0.35); border-top: 5px solid #E0A526;
  }
  .an-modal-head {
    padding: 1.1rem 1.35rem; border-bottom: 1px solid #E2E8F0;
    display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem;
  }
  .an-modal-body { padding: 1.1rem 1.35rem; overflow-y: auto; }
  .tl-item {
    border-left: 3px solid #1F5FA8; padding: 0.55rem 0.85rem; margin-bottom: 0.65rem;
    background: #F8FAFC; border-radius: 0 8px 8px 0;
  }
  .tl-item.tl-flagged { border-left-color: #DC2626; background: #FEF2F2; }
  .tl-meta { font-size: 0.76rem; color: #475569; font-weight: 700; margin-bottom: 0.2rem; display: flex; gap: 0.5rem; flex-wrap: wrap; align-items: center; }
  .tl-main { font-size: 0.88rem; color: #0F172A; font-weight: 600; }
`;

const html = `${getHead('Student Progress Matrix & Class Analytics', extraCss)}
<body>
  ${getHeader('')}

  <main id="main-content" class="an-wrap">
    <div class="topic-header">
      <span class="topic-badge">📈 ADMIN &amp; STAFF ANALYTICS &bull; DJJ20263</span>
      <h1 class="topic-title">📊 Student Progress Matrix &amp; Class Analytics</h1>
      <p class="topic-meta">Filter registered DJJ20263 students by class, sort cleanly by Matric No., inspect per-topic progress &amp; best quiz scores at a glance, and review individual activity timelines directly from Google Sheets.</p>
    </div>

    <!-- Filter, Sort & Search Controls Bar -->
    <section class="an-controls" aria-label="Class analytics filters">
      <div class="an-ctrl-group">
        <label for="selClass">Filter by Class</label>
        <select id="selClass">
          <option value="ALL">All Classes (Loading...)</option>
        </select>
      </div>
      <div class="an-ctrl-group">
        <label for="selSort">Sort Order</label>
        <select id="selSort">
          <option value="matric_asc" selected>Matric No. (A &rarr; Z)</option>
          <option value="matric_desc">Matric No. (Z &rarr; A)</option>
          <option value="progress_desc">Overall Progress (High &rarr; Low)</option>
          <option value="progress_asc">Overall Progress (Low &rarr; High)</option>
          <option value="study_desc">Study Time (High &rarr; Low)</option>
          <option value="quiz_desc">Avg Quiz Score (High &rarr; Low)</option>
          <option value="name_asc">Student Name (A &rarr; Z)</option>
        </select>
      </div>
      <div class="an-ctrl-group" style="flex: 1.3;">
        <label for="txtSearch">Search Student</label>
        <input type="text" id="txtSearch" placeholder="Search matric, name, email, or class...">
      </div>
      <div class="an-ctrl-actions">
        <button type="button" class="sim-btn" id="btnRefresh" style="background:#0B2A4A; color:#FFF;">🔄 Refresh</button>
        <button type="button" class="sim-btn" id="btnExportCsv" style="background:#16A34A; color:#FFF;">📥 Export Class CSV</button>
      </div>
    </section>

    <div id="an-status" style="margin-bottom:1rem; font-size:0.88rem; font-weight:700; color:#1F5FA8;">⏳ Loading live student and activity records from Google Sheets...</div>

    <!-- Top 4 Class KPI Cards -->
    <section class="an-kpi-grid" aria-label="Class KPI Summary">
      <div class="an-kpi">
        <div class="an-kpi-val" id="kpi-class-students">0</div>
        <div class="an-kpi-lbl">Students in Selected Class</div>
        <div class="an-kpi-sub" id="kpi-class-students-sub">0 active &bull; 0 not started</div>
      </div>
      <div class="an-kpi">
        <div class="an-kpi-val" id="kpi-avg-progress">0%</div>
        <div class="an-kpi-lbl">Average Topic Progress</div>
        <div class="an-kpi-sub" id="kpi-avg-progress-sub">Across Topics 1.0 &ndash; 5.0</div>
      </div>
      <div class="an-kpi">
        <div class="an-kpi-val" id="kpi-avg-quiz">&mdash;</div>
        <div class="an-kpi-lbl">Average Best Quiz Score</div>
        <div class="an-kpi-sub" id="kpi-avg-quiz-sub">0 students attempted quizzes</div>
      </div>
      <div class="an-kpi">
        <div class="an-kpi-val" id="kpi-total-logs">0</div>
        <div class="an-kpi-lbl">Total Logged Activities</div>
        <div class="an-kpi-sub" id="kpi-total-logs-sub">0 integrity / paste flags</div>
      </div>
    </section>

    <!-- 2 Visual Achievement Charts (Pure HTML/CSS) -->
    <section class="an-charts-grid">
      <div class="an-card" style="margin-bottom:0;">
        <h2>📈 Average Progress &amp; Best Quiz Score by Topic</h2>
        <div class="chart-legend">
          <span><span class="legend-dot" style="background:#1F5FA8;"></span>Avg Self-Study Progress (%)</span>
          <span><span class="legend-dot" style="background:#E0A526;"></span>Avg Best Quiz Score (%)</span>
        </div>
        <div id="chart-topics"></div>
      </div>

      <div class="an-card" style="margin-bottom:0;">
        <h2>🎯 Student Mastery Distribution</h2>
        <p style="font-size:0.8rem; color:#475569; margin:0 0 0.75rem;">Grouped by each student&rsquo;s overall self-study progress across Topics 1.0 &ndash; 5.0.</p>
        <div id="chart-distribution"></div>
      </div>
    </section>

    <!-- Organized Per-Student Progress Matrix -->
    <section class="an-card">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.75rem;">
        <h2 style="margin:0; border:none; padding:0;">📋 Per-Student Progress Matrix (1 Row = 1 Registered Student)</h2>
        <span id="matrix-count-lbl" style="font-size:0.82rem; font-weight:700; color:#475569;">0 students shown</span>
      </div>
      <div class="eet-table-wrap" style="max-height: 620px; overflow: auto;">
        <table class="matrix-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Matric No.</th>
              <th>Student Name</th>
              <th>Class</th>
              <th>T1</th>
              <th>T2</th>
              <th>T3</th>
              <th>T4</th>
              <th>T5</th>
              <th>Overall (%)</th>
              <th>Avg Quiz (%)</th>
              <th>Study Time</th>
              <th>Last Activity</th>
              <th>Integrity</th>
              <th>Detail</th>
            </tr>
          </thead>
          <tbody id="matrixTbody">
            <tr><td colspan="15" style="text-align:center; color:#64748B; padding:1.5rem;">Loading registered students...</td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Individual Student Activity Timeline Modal -->
    <div id="student-detail-modal" class="an-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="sdm-title">
      <div class="an-modal">
        <div class="an-modal-head">
          <div>
            <h3 id="sdm-title" style="margin:0; color:#0B2A4A; font-size:1.12rem;">Student Activity Timeline</h3>
            <div id="sdm-subtitle" style="font-size:0.83rem; color:#475569; margin-top:0.2rem;"></div>
          </div>
          <button type="button" class="sim-btn" id="sdm-close" style="background:#E2E8F0; color:#0B2A4A; padding:5px 12px;">✕ Close</button>
        </div>
        <div class="an-modal-body">
          <div id="sdm-summary" style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.9rem;"></div>
          <div id="sdm-timeline"></div>
        </div>
      </div>
    </div>
  </main>

  ${getFooter()}
  ${getCommonScripts()}
  <script>
    document.addEventListener('DOMContentLoaded', () => {
      EETTracker.init();

      const TOPICS = [
        { id: 1, short: 'T1', title: 'Topic 1: Basic Electrical Principles' },
        { id: 2, short: 'T2', title: 'Topic 2: Electromagnetism & Transformers' },
        { id: 3, short: 'T3', title: 'Topic 3: Electrical Machines' },
        { id: 4, short: 'T4', title: 'Topic 4: Basic Digital Electronics' },
        { id: 5, short: 'T5', title: 'Topic 5: Electrical Measurement' }
      ];

      const selClass = document.getElementById('selClass');
      const selSort = document.getElementById('selSort');
      const txtSearch = document.getElementById('txtSearch');
      const btnRefresh = document.getElementById('btnRefresh');
      const btnExportCsv = document.getElementById('btnExportCsv');
      const statusEl = document.getElementById('an-status');
      const matrixTbody = document.getElementById('matrixTbody');
      const matrixCountLbl = document.getElementById('matrix-count-lbl');
      const chartTopicsEl = document.getElementById('chart-topics');
      const chartDistEl = document.getElementById('chart-distribution');

      const detailModal = document.getElementById('student-detail-modal');
      const sdmTitle = document.getElementById('sdm-title');
      const sdmSubtitle = document.getElementById('sdm-subtitle');
      const sdmSummary = document.getElementById('sdm-summary');
      const sdmTimeline = document.getElementById('sdm-timeline');

      let rawStudents = [];
      let rawRecords = [];
      let computedRows = [];
      let currentFilteredRows = [];

      function escHtml(v) {
        return String(v == null ? '' : v)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');
      }

      function isStaffUser(u) {
        const roleStr = String((u && u.role) || '').toLowerCase();
        const codeStr = String((u && u.accessCode) || '').trim().toUpperCase();
        return /\\b(admin|staff)\\b/.test(roleStr) || codeStr === 'ADMIN' || codeStr === 'STAFF';
      }

      function parseTopicNum(topicStr) {
        const s = String(topicStr || '').trim();
        let m = s.match(/topic\\s*([1-5])/i);
        if (m) return parseInt(m[1], 10);
        m = s.match(/^t([1-5])\\b/i);
        if (m) return parseInt(m[1], 10);
        m = s.match(/^([1-5])(?:\\.0)?$/);
        if (m) return parseInt(m[1], 10);
        return null;
      }

      function parseQuizScore(scoreStr) {
        const s = String(scoreStr || '').trim();
        if (!s || /^completed/i.test(s) || /section|self-study|self-directed|active reading|active study|study checkpoint|paper scan|paper check/i.test(s)) return null;
        const frac = s.match(/(\\d+(?:\\.\\d+)?)\\s*\\/\\s*(\\d+(?:\\.\\d+)?)/);
        if (frac) {
          const num = parseFloat(frac[1]);
          const den = parseFloat(frac[2]);
          if (den > 0) {
            const pct = Math.min(100, Math.round((num / den) * 100));
            return { label: num + '/' + den, pct };
          }
        }
        const pctMatch = s.match(/(\\d+(?:\\.\\d+)?)\\s*%/);
        if (pctMatch && /quiz|score|attempt|pass|correct/i.test(s)) {
          const pct = Math.min(100, Math.round(parseFloat(pctMatch[1])));
          return { label: pct + '%', pct };
        }
        return null;
      }

      function parseProgressPct(val) {
        if (typeof val === 'number' && !isNaN(val)) return Math.min(100, Math.max(0, Math.round(val)));
        const m = String(val == null ? '' : val).match(/(\\d+(?:\\.\\d+)?)/);
        if (!m) return 0;
        const n = parseFloat(m[1]);
        return isNaN(n) ? 0 : Math.min(100, Math.max(0, Math.round(n)));
      }

      function isIntegrityFlagged(rec) {
        const combined = (String(rec.topic || '') + ' ' + String(rec.score || '')).toLowerCase();
        if (combined.includes('integrity clean')) return false;
        return /paste|flagged|suspicious|reject_not_handwritten|ai_flagged|tab-switch|copy-paste|integrity\\s*flag/.test(combined);
      }

      function classifyActivity(rec) {
        const sc = String(rec.score || '');
        if (isIntegrityFlagged(rec)) return 'Integrity Flag';
        if (/diagnostic/i.test(String(rec.topic || '') + ' ' + sc)) return 'Diagnostic';
        if (/active reading|active study|study checkpoint|opened topic/i.test(sc)) return 'Reading / Study';
        if (parseQuizScore(sc)) return 'Quiz';
        if (/ocr|photo|paper|working|calc/i.test(sc)) return 'Paper-Work / OCR';
        if (/lab|sim|task|submit/i.test(sc)) return 'Lab / Task';
        return 'Self-Study';
      }

      function formatMyTimestamp(raw, includeSec) {
        if (!raw) return '';
        const s = String(raw).trim();
        if (!s) return '';
        if (/^\\d{4}-\\d{2}-\\d{2}\\s+\\d{2}:\\d{2}(:\\d{2})?$/.test(s)) {
          return includeSec ? s : s.slice(0, 16);
        }
        const d = new Date(s);
        if (isNaN(d.getTime())) return s.slice(0, includeSec ? 19 : 16);
        try {
          const parts = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Asia/Kuala_Lumpur',
            year: 'numeric', month: '2-digit', day: '2-digit',
            hour: '2-digit', minute: '2-digit', second: '2-digit',
            hour12: false
          }).formatToParts(d);
          const getP = t => (parts.find(p => p.type === t) || {}).value || '00';
          const hh = getP('hour') === '24' ? '00' : getP('hour');
          return includeSec
            ? (getP('year') + '-' + getP('month') + '-' + getP('day') + ' ' + hh + ':' + getP('minute') + ':' + getP('second'))
            : (getP('year') + '-' + getP('month') + '-' + getP('day') + ' ' + hh + ':' + getP('minute'));
        } catch (e) {
          const pad = n => String(n).padStart(2, '0');
          return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
        }
      }

      function formatLastLogin(raw) {
        return formatMyTimestamp(raw, false);
      }

      function parseTimestampMs(raw) {
        const my = formatMyTimestamp(raw, true);
        if (!my) return 0;
        const iso = my.length === 16 ? (my.replace(' ', 'T') + ':00+08:00') : (my.replace(' ', 'T') + '+08:00');
        const ms = Date.parse(iso);
        return isNaN(ms) ? 0 : ms;
      }

      function parseLoggedDurationSec(scoreStr) {
        const s = String(scoreStr || '');
        let m = s.match(/Time:\\s*(\\d+)m\\s*(\\d+)s/i);
        if (m) return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
        m = s.match(/[(](\\d+)m\\s*(\\d+)s(?:\\s+on\\s+topic)?[)]/i);
        if (m) return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
        return 0;
      }

      function formatStudyDuration(sec) {
        const s = Math.max(0, Math.floor(Number(sec) || 0));
        if (s === 0) return '0m';
        if (s < 60) return s + 's';
        if (s < 3600) {
          const m = Math.floor(s / 60);
          const r = s % 60;
          return m + 'm ' + String(r).padStart(2, '0') + 's';
        }
        const h = Math.floor(s / 3600);
        const m = Math.floor((s % 3600) / 60);
        return h + 'h ' + String(m).padStart(2, '0') + 'm';
      }

      function computeStudentStudySeconds(logs) {
        if (!logs || logs.length === 0) return 0;
        const items = logs.map((r, idx) => ({
          idx,
          tsMs: parseTimestampMs(r.timestamp),
          tKey: 'T' + (parseTopicNum(r.topic) || '0'),
          sec: parseLoggedDurationSec(r.score),
          isTrackerCumulative: /active reading|active study|study checkpoint|self-directed|completed study|paper scan/i.test(String(r.score || ''))
        })).filter(x => x.sec > 0);
        if (items.length === 0) return 0;

        items.sort((a, b) => (a.tsMs - b.tsMs) || (a.idx - b.idx));
        const SESSION_GAP_MS = 3 * 3600 * 1000;
        const trackerRuns = {};
        const trackerTimestamps = {};
        let totalSec = 0;

        items.forEach(it => {
          if (!it.isTrackerCumulative) return;
          if (!trackerTimestamps[it.tKey]) trackerTimestamps[it.tKey] = [];
          trackerTimestamps[it.tKey].push(it.tsMs);
          const prev = trackerRuns[it.tKey];
          if (prev && prev.tsMs && it.tsMs && (it.tsMs - prev.tsMs) <= SESSION_GAP_MS && it.sec >= prev.sec) {
            totalSec += (it.sec - prev.sec);
          } else {
            totalSec += it.sec;
          }
          trackerRuns[it.tKey] = { sec: it.sec, tsMs: it.tsMs || (prev && prev.tsMs) || 0 };
        });

        // Add standalone quiz/tutorial/diagnostic timer logs only when not superseded by a subsequent tracker heartbeat on that topic
        items.forEach(it => {
          if (it.isTrackerCumulative) return;
          const tList = trackerTimestamps[it.tKey] || [];
          const coveredByLaterHeartbeat = it.tsMs > 0 && tList.some(tMs => tMs >= (it.tsMs - 5000) && (tMs - it.tsMs) <= SESSION_GAP_MS);
          if (!coveredByLaterHeartbeat) {
            totalSec += it.sec;
          }
        });

        return totalSec;
      }

      function buildStudentMatrixData() {
        const recByMatric = {};
        rawRecords.forEach(r => {
          const key = String(r.matric || '').trim().toUpperCase();
          if (!key) return;
          if (!recByMatric[key]) recByMatric[key] = [];
          recByMatric[key].push(r);
        });

        computedRows = rawStudents.map(stu => {
          const matric = String(stu.matric || '').trim().toUpperCase();
          const name = String(stu.name || '').trim().toUpperCase() || '-';
          const email = String(stu.email || '').trim();
          const studentClass = String(stu.studentClass || 'UNASSIGNED').trim().toUpperCase() || 'UNASSIGNED';
          const logs = (recByMatric[matric] || []).slice();

          const topicStats = {};
          TOPICS.forEach(t => {
            topicStats[t.id] = { maxProgress: 0, bestQuizPct: null, bestQuizLabel: '', logCount: 0 };
          });

          let integrityFlags = 0;
          let latestLogStr = '';

          logs.forEach(r => {
            if (isIntegrityFlagged(r)) integrityFlags++;
            const logTs = formatLastLogin(r.timestamp || '');
            if (logTs && logTs > latestLogStr) latestLogStr = logTs;
            const tNum = parseTopicNum(r.topic);
            if (!tNum || !topicStats[tNum]) return;
            const st = topicStats[tNum];
            st.logCount++;
            const prog = parseProgressPct(r.progress);
            if (prog > st.maxProgress) {
              st.maxProgress = prog;
            }
            const q = parseQuizScore(r.score);
            if (q && (st.bestQuizPct === null || q.pct > st.bestQuizPct)) {
              st.bestQuizPct = q.pct;
              st.bestQuizLabel = q.label;
            }
          });

          let sumProg = 0;
          let quizPcts = [];
          TOPICS.forEach(t => {
            sumProg += topicStats[t.id].maxProgress;
            if (topicStats[t.id].bestQuizPct !== null) quizPcts.push(topicStats[t.id].bestQuizPct);
          });

          const overallPct = Math.round(sumProg / TOPICS.length);
          const avgQuizPct = quizPcts.length > 0
            ? Math.round(quizPcts.reduce((a, b) => a + b, 0) / quizPcts.length)
            : null;
          const loginTs = formatLastLogin(stu.lastActive || '');
          const lastActive = (latestLogStr && (!loginTs || latestLogStr > loginTs)) ? latestLogStr : loginTs;
          const studySec = computeStudentStudySeconds(logs);

          return {
            matric,
            name,
            email,
            studentClass,
            loginTs,
            lastActive,
            studySec,
            studyLabel: studySec > 0 ? formatStudyDuration(studySec) : '',
            topicStats,
            overallPct,
            avgQuizPct,
            logCount: logs.length,
            integrityFlags,
            logs
          };
        });
      }

      function populateClassDropdown() {
        const prev = selClass.value || 'ALL';
        const counts = {};
        computedRows.forEach(r => {
          const cls = r.studentClass || 'UNASSIGNED';
          if (cls === 'JKM' || cls === 'JKM PMM') return;
          counts[cls] = (counts[cls] || 0) + 1;
        });
        const sortedClasses = Object.keys(counts).sort((a, b) =>
          a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })
        );
        let opts = '<option value="ALL">All Classes (' + computedRows.length + ' students)</option>';
        sortedClasses.forEach(cls => {
          const n = counts[cls];
          opts += '<option value="' + escHtml(cls) + '">' + escHtml(cls) + ' (' + n + (n === 1 ? ' student' : ' students') + ')</option>';
        });
        selClass.innerHTML = opts;
        if (prev === 'ALL' || counts[prev]) selClass.value = prev;
        else selClass.value = 'ALL';
      }

      function renderTopicCell(st) {
        if (!st || (st.maxProgress === 0 && st.bestQuizPct === null && st.logCount === 0)) {
          return '<span class="t-pill t-pill-none">&mdash;</span>';
        }
        const parts = [];
        parts.push(st.maxProgress + '%');
        if (st.bestQuizLabel) parts.push('Q:' + st.bestQuizLabel);
        let cls = 't-pill-low';
        if (st.maxProgress >= 80 || (st.bestQuizPct !== null && st.bestQuizPct >= 80)) cls = 't-pill-high';
        else if (st.maxProgress >= 40 || (st.bestQuizPct !== null && st.bestQuizPct >= 50)) cls = 't-pill-mid';
        return '<span class="t-pill ' + cls + '">' + escHtml(parts.join(' • ')) + '</span>';
      }

      function renderCharts(rows) {
        const total = rows.length;
        // Chart 1: Topic Averages
        chartTopicsEl.innerHTML = TOPICS.map(t => {
          let sumProg = 0;
          let quizSum = 0;
          let quizCount = 0;
          rows.forEach(r => {
            const st = r.topicStats[t.id];
            sumProg += st.maxProgress;
            if (st.bestQuizPct !== null) { quizSum += st.bestQuizPct; quizCount++; }
          });
          const avgProg = total > 0 ? Math.round(sumProg / total) : 0;
          const avgQuiz = quizCount > 0 ? Math.round(quizSum / quizCount) : 0;
          const quizTxt = quizCount > 0 ? (avgQuiz + '% (' + quizCount + ' att.)') : 'No quiz attempts';
          return '<div class="topic-bar-row">' +
            '<div class="topic-bar-head"><span>' + escHtml(t.title) + '</span><span>Study: ' + avgProg + '% &bull; Quiz: ' + escHtml(quizTxt) + '</span></div>' +
            '<div class="topic-bar-track"><div class="topic-bar-fill-study" style="width:' + avgProg + '%;"></div></div>' +
            '<div class="topic-bar-track"><div class="topic-bar-fill-quiz" style="width:' + avgQuiz + '%;"></div></div>' +
          '</div>';
        }).join('');

        // Chart 2: Mastery Distribution
        let bHigh = 0, bMid = 0, bLow = 0, bZero = 0;
        rows.forEach(r => {
          if (r.overallPct >= 80) bHigh++;
          else if (r.overallPct >= 40) bMid++;
          else if (r.overallPct > 0 || r.logCount > 0) bLow++;
          else bZero++;
        });
        const buckets = [
          { label: '80% - 100% (Mastered)', count: bHigh, color: '#16A34A' },
          { label: '40% - 79% (Developing)', count: bMid, color: '#1F5FA8' },
          { label: '1% - 39% (Early Progress)', count: bLow, color: '#E0A526' },
          { label: '0% (Not Started)', count: bZero, color: '#94A3B8' }
        ];
        chartDistEl.innerHTML = buckets.map(b => {
          const pct = total > 0 ? Math.round((b.count / total) * 100) : 0;
          return '<div class="dist-row">' +
            '<div class="dist-head"><span>' + escHtml(b.label) + '</span><span>' + b.count + ' (' + pct + '%)</span></div>' +
            '<div class="dist-track"><div class="dist-fill" style="width:' + pct + '%; background:' + b.color + ';"></div></div>' +
          '</div>';
        }).join('');
      }

      function renderAll() {
        const chosenClass = selClass.value || 'ALL';
        const q = txtSearch.value.trim().toLowerCase();
        const sortBy = selSort.value || 'matric_asc';

        // 1. Class-filtered rows (used for KPIs & Charts so search doesn't distort class stats unless desired;
        //    we filter by class first, then search for table)
        const classRows = computedRows.filter(r => chosenClass === 'ALL' || r.studentClass === chosenClass);

        // Update KPIs based on classRows
        const nClass = classRows.length;
        const activeCount = classRows.filter(r => r.logCount > 0 || r.overallPct > 0).length;
        const notStartedCount = nClass - activeCount;
        const avgOverall = nClass > 0 ? Math.round(classRows.reduce((s, r) => s + r.overallPct, 0) / nClass) : 0;
        const quizTakers = classRows.filter(r => r.avgQuizPct !== null);
        const avgQuiz = quizTakers.length > 0
          ? Math.round(quizTakers.reduce((s, r) => s + r.avgQuizPct, 0) / quizTakers.length)
          : null;
        const totalLogs = classRows.reduce((s, r) => s + r.logCount, 0);
        const totalFlags = classRows.reduce((s, r) => s + r.integrityFlags, 0);

        document.getElementById('kpi-class-students').textContent = nClass;
        document.getElementById('kpi-class-students-sub').textContent = activeCount + ' active • ' + notStartedCount + ' not started';
        document.getElementById('kpi-avg-progress').textContent = avgOverall + '%';
        document.getElementById('kpi-avg-quiz').textContent = avgQuiz !== null ? (avgQuiz + '%') : '—';
        document.getElementById('kpi-avg-quiz-sub').textContent = quizTakers.length + ' of ' + nClass + ' students attempted quizzes';
        document.getElementById('kpi-total-logs').textContent = totalLogs;
        document.getElementById('kpi-total-logs-sub').textContent = totalFlags + (totalFlags === 1 ? ' integrity / paste flag' : ' integrity / paste flags');

        renderCharts(classRows);

        // 2. Apply Search + Sort for the Matrix Table
        const filtered = classRows.filter(r => {
          if (!q) return true;
          return r.matric.toLowerCase().includes(q) ||
            r.name.toLowerCase().includes(q) ||
            r.email.toLowerCase().includes(q) ||
            r.studentClass.toLowerCase().includes(q);
        });

        filtered.sort((a, b) => {
          if (sortBy === 'matric_desc') return b.matric.localeCompare(a.matric, undefined, { numeric: true, sensitivity: 'base' });
          if (sortBy === 'progress_desc') return (b.overallPct - a.overallPct) || a.matric.localeCompare(b.matric, undefined, { numeric: true, sensitivity: 'base' });
          if (sortBy === 'progress_asc') return (a.overallPct - b.overallPct) || a.matric.localeCompare(b.matric, undefined, { numeric: true, sensitivity: 'base' });
          if (sortBy === 'study_desc') return (b.studySec - a.studySec) || a.matric.localeCompare(b.matric, undefined, { numeric: true, sensitivity: 'base' });
          if (sortBy === 'quiz_desc') {
            const qa = a.avgQuizPct === null ? -1 : a.avgQuizPct;
            const qb = b.avgQuizPct === null ? -1 : b.avgQuizPct;
            return (qb - qa) || a.matric.localeCompare(b.matric, undefined, { numeric: true, sensitivity: 'base' });
          }
          if (sortBy === 'name_asc') return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
          return a.matric.localeCompare(b.matric, undefined, { numeric: true, sensitivity: 'base' });
        });

        currentFilteredRows = filtered;
        matrixCountLbl.textContent = filtered.length + (filtered.length === 1 ? ' student shown' : ' students shown');

        if (filtered.length === 0) {
          matrixTbody.innerHTML = '<tr><td colspan="15" style="text-align:center; color:#64748B; padding:1.5rem;">No registered students match the current class/search filter.</td></tr>';
          return;
        }

        matrixTbody.innerHTML = filtered.map((r, idx) => {
          const ovCls = r.overallPct >= 80 ? 't-pill-high' : (r.overallPct >= 40 ? 't-pill-mid' : (r.overallPct > 0 ? 't-pill-low' : 't-pill-none'));
          const qBadge = r.avgQuizPct !== null
            ? '<span class="t-pill ' + (r.avgQuizPct >= 80 ? 't-pill-high' : (r.avgQuizPct >= 50 ? 't-pill-mid' : 't-pill-warn')) + '">' + r.avgQuizPct + '%</span>'
            : '<span class="t-pill t-pill-none">&mdash;</span>';
          const studyCls = r.studySec >= 1800 ? 't-pill-high' : (r.studySec >= 600 ? 't-pill-mid' : (r.studySec > 0 ? 't-pill-low' : 't-pill-none'));
          const studyBadge = r.studySec > 0
            ? '<span class="t-pill ' + studyCls + '" title="Cumulative logged active study time">' + escHtml(r.studyLabel) + '</span>'
            : '<span class="t-pill t-pill-none">&mdash;</span>';
          const loginTip = (r.loginTs && r.lastActive && r.loginTs !== r.lastActive)
            ? (' title="Last login: ' + escHtml(r.loginTs) + ' • Latest activity: ' + escHtml(r.lastActive) + '"')
            : '';
          const loginBadge = r.lastActive
            ? '<span' + loginTip + ' style="font-size:0.75rem; font-weight:700; color:#1E293B; white-space:nowrap;">' + escHtml(r.lastActive) + '</span>'
            : '<span class="t-pill t-pill-none">Never</span>';
          const intBadge = r.integrityFlags > 0
            ? '<span class="t-pill t-pill-warn">⚠️ ' + r.integrityFlags + ' Flag' + (r.integrityFlags > 1 ? 's' : '') + '</span>'
            : '<span class="t-pill t-pill-high">✓ Clean</span>';
          return '<tr>' +
            '<td>' + (idx + 1) + '</td>' +
            '<td><strong>' + escHtml(r.matric) + '</strong></td>' +
            '<td>' + escHtml(r.name) + '</td>' +
            '<td><span style="font-weight:700; color:#0B2A4A;">' + escHtml(r.studentClass) + '</span></td>' +
            '<td>' + renderTopicCell(r.topicStats[1]) + '</td>' +
            '<td>' + renderTopicCell(r.topicStats[2]) + '</td>' +
            '<td>' + renderTopicCell(r.topicStats[3]) + '</td>' +
            '<td>' + renderTopicCell(r.topicStats[4]) + '</td>' +
            '<td>' + renderTopicCell(r.topicStats[5]) + '</td>' +
            '<td><span class="t-pill ' + ovCls + '">' + r.overallPct + '%</span></td>' +
            '<td>' + qBadge + '</td>' +
            '<td>' + studyBadge + '</td>' +
            '<td>' + loginBadge + '</td>' +
            '<td>' + intBadge + '</td>' +
            '<td><button type="button" class="sim-btn btn-detail-stu" data-matric="' + escHtml(r.matric) + '" style="padding:4px 9px; font-size:0.76rem; background:#1F5FA8; color:#FFF; white-space:nowrap;">🔍 Detail (' + r.logCount + ')</button></td>' +
          '</tr>';
        }).join('');

        matrixTbody.querySelectorAll('.btn-detail-stu').forEach(btn => {
          btn.addEventListener('click', () => {
            const m = btn.getAttribute('data-matric');
            const row = computedRows.find(x => x.matric === m);
            if (row) openStudentModal(row);
          });
        });
      }

      function openStudentModal(row) {
        sdmTitle.textContent = row.name + ' (' + row.matric + ')';
        sdmSubtitle.textContent = 'Class: ' + row.studentClass + (row.email ? ' • ' + row.email : '');
        sdmSummary.innerHTML =
          '<span class="t-pill t-pill-low">Overall Progress: ' + row.overallPct + '%</span>' +
          '<span class="t-pill t-pill-mid">Avg Best Quiz: ' + (row.avgQuizPct !== null ? (row.avgQuizPct + '%') : '—') + '</span>' +
          '<span class="t-pill ' + (row.studySec > 0 ? 't-pill-high' : 't-pill-none') + '">⏱️ Total Study Time: ' + escHtml(row.studyLabel || '0m') + '</span>' +
          '<span class="t-pill t-pill-none">Total Logs: ' + row.logCount + '</span>' +
          (row.integrityFlags > 0
            ? '<span class="t-pill t-pill-warn">⚠️ ' + row.integrityFlags + ' Integrity Flag(s)</span>'
            : '<span class="t-pill t-pill-high">✓ Integrity Clean</span>');

        if (!row.logs || row.logs.length === 0) {
          sdmTimeline.innerHTML = '<p style="color:#64748B; text-align:center; padding:1.25rem 0;">No logged activities yet for this student.</p>';
        } else {
          const ordered = row.logs.slice().reverse();
          sdmTimeline.innerHTML = ordered.map(l => {
            const flagged = isIntegrityFlagged(l);
            const kind = classifyActivity(l);
            const progTxt = (l.progress !== '' && l.progress != null) ? (l.progress + '% progress') : '';
            return '<div class="tl-item' + (flagged ? ' tl-flagged' : '') + '">' +
              '<div class="tl-meta">' +
                '<span>🕒 ' + escHtml(formatMyTimestamp(l.timestamp, true) || 'Unknown time') + '</span>' +
                '<span class="t-pill ' + (flagged ? 't-pill-warn' : 't-pill-low') + '">' + escHtml(kind) + '</span>' +
                '<span>' + escHtml(l.topic || '-') + '</span>' +
              '</div>' +
              '<div class="tl-main">' + escHtml(l.score || 'Activity logged') + (progTxt ? ' &bull; <span style="color:#475569; font-weight:600;">' + escHtml(progTxt) + '</span>' : '') + '</div>' +
            '</div>';
          }).join('');
        }
        detailModal.classList.add('open');
      }

      document.getElementById('sdm-close').addEventListener('click', () => detailModal.classList.remove('open'));
      detailModal.addEventListener('click', (e) => { if (e.target === detailModal) detailModal.classList.remove('open'); });

      function fetchViaPostFallback(url) {
        const prof = EETTracker.getProfile() || {};
        const postJson = (action) => fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
          body: JSON.stringify({ action, token: prof.token || '' })
        }).then(r => r.json());
        return Promise.all([postJson('admin_list_users'), postJson('admin_list_records')]).then(([uRes, rRes]) => ({
          ok: !!(uRes && uRes.ok),
          error: (uRes && uRes.error) || (rRes && rRes.error) || '',
          users: (uRes && (uRes.users || uRes.students)) || [],
          records: (rRes && rRes.records) || []
        }));
      }

      function loadAnalytics() {
        const url = EETTracker.getScriptUrl();
        if (!url || !url.startsWith('http')) {
          statusEl.style.color = '#991B1B';
          statusEl.textContent = '✗ Google Apps Script Web App URL is not configured. Open Admin Dashboard to save your /exec URL.';
          return;
        }
        statusEl.style.color = '#1F5FA8';
        statusEl.textContent = '⏳ Syncing live student & progress data from Google Sheets...';

        EETTracker.fetchDashboardData()
          .then(data => {
            if (data && data.ok && (data.users || data.students)) return data;
            return fetchViaPostFallback(url);
          })
          .catch(() => fetchViaPostFallback(url))
          .then(data => {
            if (!data || !data.ok) throw new Error((data && data.error) || 'Invalid server response');
            const allUsers = data.users || data.students || [];
            rawStudents = allUsers.filter(u => !isStaffUser(u));
            rawRecords = data.records || [];
            buildStudentMatrixData();
            populateClassDropdown();
            renderAll();
            statusEl.style.color = '#166534';
            statusEl.textContent = '✓ Live data synced (' + rawStudents.length + ' registered students, ' + rawRecords.length + ' logged activities).';
          })
          .catch(err => {
            statusEl.style.color = '#991B1B';
            statusEl.textContent = '✗ Failed to load analytics data: ' + err;
          });
      }

      selClass.addEventListener('change', renderAll);
      selSort.addEventListener('change', renderAll);
      txtSearch.addEventListener('input', renderAll);
      btnRefresh.addEventListener('click', loadAnalytics);

      btnExportCsv.addEventListener('click', () => {
        if (!currentFilteredRows || currentFilteredRows.length === 0) {
          alert('No student rows to export for the current filter.');
          return;
        }
        const clsTag = (selClass.value || 'ALL').replace(/[^A-Za-z0-9_-]/g, '_');
        const header = [
          'Matric No', 'Student Name', 'Email', 'Class',
          'T1 Progress (%)', 'T1 Best Quiz',
          'T2 Progress (%)', 'T2 Best Quiz',
          'T3 Progress (%)', 'T3 Best Quiz',
          'T4 Progress (%)', 'T4 Best Quiz',
          'T5 Progress (%)', 'T5 Best Quiz',
          'Overall Progress (%)', 'Avg Best Quiz (%)', 'Total Study Time', 'Last Activity', 'Logged Activities', 'Integrity Flags'
        ].join(',');
        const qCsv = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
        const lines = currentFilteredRows.map(r => {
          const cols = [r.matric, qCsv(r.name), qCsv(r.email), r.studentClass];
          TOPICS.forEach(t => {
            const st = r.topicStats[t.id];
            cols.push(st.maxProgress, qCsv(st.bestQuizLabel || '-'));
          });
          cols.push(r.overallPct, r.avgQuizPct !== null ? r.avgQuizPct : '-', qCsv(r.studyLabel || '0m'), qCsv(r.lastActive || 'Never'), r.logCount, r.integrityFlags);
          return cols.join(',');
        });
        const blob = new Blob([header + '\\n' + lines.join('\\n')], { type: 'text/csv;charset=utf-8;' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'DJJ20263_Student_Analytics_' + clsTag + '.csv';
        a.click();
      });

      loadAnalytics();
    });
  </script>
</body>
</html>`;

fs.writeFileSync(path.join(__dirname, '..', 'student_analytics.html'), html, 'utf8');
console.log('Generated student_analytics.html (Class Analytics & Student Progress Matrix) successfully.');
