const fs = require('fs');
const path = require('path');

const loginHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Login Portal | DJJ20263 – Electrical &amp; Electronic Technology</title>
  <link rel="stylesheet" href="assets/css/style.css">
  <link rel="stylesheet" href="assets/css/components.css">
  <script src="assets/js/auth-config.js"></script>
  <script src="assets/js/auth.js"></script>
  <style>
    body {
      min-height: 100vh;
      background: linear-gradient(135deg, #14304E 0%, #1E69AA 100%);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 1.25rem;
    }
    .login-card {
      width: 100%;
      max-width: 520px;
      background: #FFFFFF;
      border-radius: 16px;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.38);
      overflow: hidden;
      border-top: 5px solid #E1AB37;
    }
    .login-hero {
      background: #14304E;
      color: #FFFFFF;
      padding: 1.45rem 1.65rem 1.25rem;
      text-align: center;
    }
    .login-logo {
      height: 52px;
      background: #FFFFFF;
      padding: 5px 10px;
      border-radius: 8px;
      margin-bottom: 0.75rem;
      object-fit: contain;
    }
    .login-hero h1 { font-size: 1.2rem; font-weight: 800; margin-bottom: 0.2rem; }
    .login-hero p { font-size: 0.83rem; color: #C9DEF4; }
    .login-body { padding: 1.4rem 1.65rem 1.55rem; }

    .role-selector-box {
      background: #EFF6FB;
      border: 2px solid #1E69AA;
      border-radius: 10px;
      padding: 0.85rem 1rem;
      margin-bottom: 1.15rem;
    }
    .role-selector-box label {
      display: block; font-size: 0.82rem; font-weight: 800; color: #14304E;
      margin-bottom: 0.4rem; text-transform: uppercase; letter-spacing: 0.4px;
    }
    .role-dropdown {
      width: 100%; padding: 0.68rem 0.85rem; border: 1.5px solid #1E69AA;
      border-radius: 8px; font-size: 0.96rem; font-weight: 700; color: #14304E;
      background: #FFFFFF; cursor: pointer;
    }
    .student-subtabs { display: flex; gap: 0.45rem; margin-bottom: 1rem; }
    .subtab-btn {
      flex: 1; padding: 0.55rem 0.4rem; border: 1.5px solid #C9D3E0;
      background: #F4F7FB; color: #4A5B70; border-radius: 8px;
      font-weight: 700; font-size: 0.82rem; cursor: pointer;
    }
    .subtab-btn.active { background: #14304E; color: #FFFFFF; border-color: #14304E; }
    .role-section { display: none; }
    .role-section.active { display: block; }
    .form-group { margin-bottom: 0.85rem; }
    .form-group label { display: block; font-size: 0.83rem; font-weight: 700; color: #14304E; margin-bottom: 0.28rem; }
    .form-input {
      width: 100%; padding: 0.62rem 0.82rem; border: 1.5px solid #C9D3E0;
      border-radius: 8px; font-size: 0.93rem;
    }
    .form-input:focus { outline: none; border-color: #1E69AA; box-shadow: 0 0 0 3px rgba(30,105,170,0.16); }
    .btn-primary-login {
      width: 100%; padding: 0.74rem; background: linear-gradient(90deg, #14304E, #1E69AA);
      color: #FFFFFF; border: none; border-radius: 8px; font-size: 0.94rem;
      font-weight: 700; cursor: pointer; margin-top: 0.3rem;
    }
    .btn-primary-login:disabled { opacity: 0.6; cursor: not-allowed; }
    .btn-gold { background: linear-gradient(90deg, #B7791F, #E1AB37); color: #14304E; }
    .btn-green { background: #16A34A; color: #FFFFFF; }
    .btn-primary-login:hover:not(:disabled) { opacity: 0.94; }
    .staff-note {
      background: #FFF8E6; border-left: 4px solid #E1AB37; padding: 0.65rem 0.85rem;
      border-radius: 6px; font-size: 0.82rem; color: #5C3D00; margin-bottom: 0.95rem; line-height: 1.45;
    }
    .status-msg { margin-top: 0.65rem; font-size: 0.84rem; font-weight: 700; line-height: 1.4; }
    .logged-banner {
      background: #E6F4EA; border: 1px solid #A8DAB5; color: #13532B;
      border-radius: 8px; padding: 0.75rem 0.95rem; margin-bottom: 0.95rem;
      font-size: 0.85rem; display: none;
    }
    .login-footer-note {
      margin-top: 1.1rem; padding-top: 0.85rem; border-top: 1px solid #E6EFF8;
      font-size: 0.8rem; color: #5B6675; text-align: center;
    }
    .login-help-notice {
      background: #FFF8E1; border: 1px solid #F3D27A; border-left: 5px solid #D99A00;
      border-radius: 9px; padding: 0.6rem 0.85rem; margin: 0 0 0.95rem;
      font-size: 0.8rem; color: #3F3A2A; line-height: 1.45;
    }
    .login-help-notice summary { cursor: pointer; font-weight: 800; color: #7A4F00; font-size: 0.86rem; }
    .login-help-notice ul { margin: 0.45rem 0 0.1rem; padding-left: 1.1rem; }
    .login-help-notice li { margin-bottom: 0.28rem; }
  </style>
</head>
<body>
  <div class="login-card">
    <div class="login-hero">
      <img src="assets/img/pmm-logo.png" alt="Politeknik Merlimau Melaka" class="login-logo">
      <h1>DJJ20263 – Electrical &amp; Electronic Technology</h1>
      <p>Interactive Learning Course &bull; Department of Mechanical Engineering (PMM)</p>
    </div>

    <div class="login-body">
      <div id="already-logged" class="logged-banner"></div>

      <!-- Unified Role Dropdown -->
      <div class="role-selector-box">
        <label for="role-dropdown">Select Login Role</label>
        <select id="role-dropdown" class="role-dropdown">
          <option value="student">👤 Student</option>
          <option value="staff">🛡️ Staff / Lecturer</option>
          <option value="admin">👑 Course Administrator (Admin)</option>
        </select>
      </div>

      <!-- STUDENT SECTION (3-Layer Email TAC Registration + Login + Reset Password) -->
      <div id="section-student" class="role-section active">
        <div class="student-subtabs">
          <button type="button" class="subtab-btn active" id="sub-login">🔓 Login</button>
          <button type="button" class="subtab-btn" id="sub-reg">📧 Register (TAC)</button>
          <button type="button" class="subtab-btn" id="sub-reset">🔑 Reset Password</button>
        </div>

        <details class="login-help-notice" open>
          <summary>📢 Cannot log in? Read this first</summary>
          <ul>
            <li><strong>First time here?</strong> You must <strong>Register (TAC)</strong> first with your Lecturer Access Code. Logging in before registering shows <em>Account not found</em>.</li>
            <li><strong>Forgot your password?</strong> Use <strong>Reset Password</strong>. Do not register again, because your account already exists.</li>
            <li><strong>The 6-digit TAC is not your login ID or password.</strong> Type it only in the TAC box of the Register or Reset Password form. Only the <strong>newest</strong> TAC works, and it expires after 10 minutes.</li>
            <li><strong>Check your spelling.</strong> Use the exact email and Matric Number you registered with. Every dot and digit counts.</li>
            <li>Your password must be at least <strong>6 characters</strong>. Press the button <strong>once</strong> and wait for the reply.</li>
            <li>Inactive sessions log out automatically for safety. Just log in again, and your progress is kept.</li>
            <li>Still stuck? Tell your lecturer your Matric Number and the exact error message.</li>
          </ul>
        </details>

        <!-- 1. Student Login -->
        <form id="page-login-form">
          <div class="form-group">
            <label for="p-log-id">Email or Matric Number</label>
            <input type="text" id="p-log-id" class="form-input" placeholder="Enter your email or matric number" required>
          </div>
          <div class="form-group">
            <label for="p-log-pw">Password</label>
            <input type="password" id="p-log-pw" class="form-input" placeholder="Enter your password" required>
          </div>
          <button type="submit" class="btn-primary-login">Login &amp; Enter Course &rarr;</button>
          <div id="login-status-msg" class="status-msg"></div>
        </form>

        <!-- 2. Student 3-Layer Registration (Matric + Live Access Code Check + 6-Digit Email TAC) -->
        <form id="page-register-form" style="display:none;">
          <div class="staff-note">
            <strong>🔐 3-Layer Verification:</strong> (1) Student Matric No. &bull; (2) <strong>Lecturer Access Code</strong> (verified live before sending TAC) &bull; (3) <strong>6-Digit Email TAC</strong> (valid 10 minutes).
          </div>
          <div class="form-group">
            <label for="p-reg-name">Student Full Name</label>
            <input type="text" id="p-reg-name" class="form-input" placeholder="Enter your full name" style="text-transform:uppercase;" required>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.65rem;">
            <div class="form-group">
              <label for="p-reg-matric">Matric Number</label>
              <input type="text" id="p-reg-matric" class="form-input" placeholder="Enter your matric number" style="text-transform:uppercase;" required>
            </div>
            <div class="form-group">
              <label for="p-reg-class">Class / Section</label>
              <input type="text" id="p-reg-class" class="form-input" placeholder="e.g. DTP2C (no spaces)" style="text-transform:uppercase;" required>
            </div>
          </div>
          <div class="form-group">
            <label for="p-reg-email">Active Email Address (To Receive 6-Digit TAC)</label>
            <input type="email" id="p-reg-email" class="form-input" placeholder="Enter your active email" required>
          </div>
          <div class="form-group">
            <label for="p-reg-access">🔑 Lecturer Access Code</label>
            <input type="text" id="p-reg-access" class="form-input" placeholder="Enter active code from your lecturer" style="text-transform:uppercase; font-weight:700;" required>
          </div>

          <button type="button" id="btn-request-tac" class="btn-primary-login btn-gold">📧 Verify Code &amp; Send 6-Digit Email TAC</button>

          <div id="tac-step-2" style="display:none; margin-top:0.9rem; padding-top:0.9rem; border-top:1px dashed #C9D3E0;">
            <div class="form-group">
              <label for="p-reg-tac">Enter 6-Digit Email TAC</label>
              <input type="text" id="p-reg-tac" class="form-input" placeholder="6 digits" maxlength="6">
            </div>
            <div class="form-group">
              <label for="p-reg-pw">Create Password (Min. 6 characters)</label>
              <input type="password" id="p-reg-pw" class="form-input" placeholder="Minimum 6 characters" minlength="6">
            </div>
            <button type="submit" class="btn-primary-login btn-green">✅ Verify TAC &amp; Complete Registration</button>
          </div>
          <div id="reg-error-msg" class="status-msg"></div>
        </form>

        <!-- 3. Self-Service Forgot / Reset Password (6-Digit Email TAC) -->
        <form id="page-reset-form" style="display:none;">
          <div class="staff-note">
            <strong>🔑 Self-Service Password Reset:</strong> Enter your registered email address to receive a 6-digit TAC and set a new password.
          </div>
          <div class="form-group">
            <label for="p-res-email">Registered Email Address</label>
            <input type="email" id="p-res-email" class="form-input" placeholder="Email used during registration" required>
          </div>
          <button type="button" id="btn-send-reset-tac" class="btn-primary-login btn-gold">📧 Send 6-Digit Reset TAC to Email</button>

          <div id="reset-step-2" style="display:none; margin-top:0.9rem; padding-top:0.9rem; border-top:1px dashed #C9D3E0;">
            <div class="form-group">
              <label for="p-res-tac">Reset TAC Code (6-Digit)</label>
              <input type="text" id="p-res-tac" class="form-input" placeholder="6 digits" maxlength="6">
            </div>
            <div class="form-group">
              <label for="p-res-newpw">New Password (Min. 6 characters)</label>
              <input type="password" id="p-res-newpw" class="form-input" placeholder="Minimum 6 characters" minlength="6">
            </div>
            <button type="submit" class="btn-primary-login btn-green">✅ Update Password</button>
          </div>
          <div id="reset-status-msg" class="status-msg"></div>
        </form>
      </div>

      <!-- STAFF / ADMIN SECTION (Staff Code or Email + Offline SHA-256 Fallback) -->
      <div id="section-staff" class="role-section">
        <div class="staff-note" id="staff-role-desc">
          <strong>🛡️ Staff / Lecturer Mode:</strong> Log in using your <strong>Staff Code</strong> or PMM email to access Course Content &amp; Live Classroom Slides.
        </div>
        <form id="page-staff-form">
          <div class="form-group">
            <label for="p-staff-code" id="staff-name-label">Staff Code or PMM Email</label>
            <input type="text" id="p-staff-code" class="form-input" placeholder="Enter staff code or PMM email" autocomplete="username" required>
          </div>
          <div class="form-group">
            <label for="p-staff-pin">Password</label>
            <input type="password" id="p-staff-pin" class="form-input" placeholder="Enter staff password" autocomplete="current-password" required>
          </div>
          <button type="submit" class="btn-primary-login btn-gold" id="staff-submit-btn">🛡️ Login as Staff &amp; Enter Course &rarr;</button>
          <div id="staff-login-msg" class="status-msg"></div>
        </form>
      </div>

      <div class="login-footer-note">
        🔒 100% of DJJ20263 course content is protected until verified via login.
      </div>
    </div>
  </div>

  <script src="assets/js/tracker.js"></script>
  <script>
    document.addEventListener('DOMContentLoaded', () => {
      const cfg = window.EET_AUTH_CONFIG || {};
      const STAFF_DIRECTORY = cfg.STAFF_DIRECTORY || {};

      const roleDropdown = document.getElementById('role-dropdown');
      const secStudent = document.getElementById('section-student');
      const secStaff = document.getElementById('section-staff');
      const staffDesc = document.getElementById('staff-role-desc');
      const staffNameLabel = document.getElementById('staff-name-label');
      const staffSubmitBtn = document.getElementById('staff-submit-btn');

      const subBtns = {
        login: document.getElementById('sub-login'),
        reg: document.getElementById('sub-reg'),
        reset: document.getElementById('sub-reset')
      };
      const forms = {
        login: document.getElementById('page-login-form'),
        reg: document.getElementById('page-register-form'),
        reset: document.getElementById('page-reset-form')
      };

      function showSub(k) {
        Object.keys(subBtns).forEach(x => {
          subBtns[x].classList.toggle('active', x === k);
          forms[x].style.display = x === k ? 'block' : 'none';
        });
      }
      subBtns.login.addEventListener('click', () => showSub('login'));
      subBtns.reg.addEventListener('click', () => showSub('reg'));
      subBtns.reset.addEventListener('click', () => showSub('reset'));

      function updateRoleView() {
        const val = roleDropdown.value;
        if (val === 'student') {
          secStudent.classList.add('active'); secStaff.classList.remove('active');
        } else {
          secStudent.classList.remove('active'); secStaff.classList.add('active');
          if (val === 'admin') {
            staffNameLabel.textContent = 'Admin Code or PMM Email';
            document.getElementById('p-staff-code').placeholder = 'Enter admin code or PMM email';
            staffDesc.innerHTML = '<strong>👑 Course Administrator Mode:</strong> Full access to <strong>Admin Dashboard</strong> (Access Codes, Add/Edit/Remove Users &amp; Roles, Password Reset) &amp; <strong>Live Classroom Slides (MQTT)</strong>.';
            staffSubmitBtn.textContent = '👑 Login as Admin & Enter Course →';
          } else {
            staffNameLabel.textContent = 'Staff Code or PMM Email';
            document.getElementById('p-staff-code').placeholder = 'Enter staff code or PMM email';
            staffDesc.innerHTML = '<strong>🛡️ Staff / Lecturer Mode:</strong> Log in using your Staff Code or PMM email to access Course Content &amp; <strong>Live Classroom Slides (MQTT)</strong>.';
            staffSubmitBtn.textContent = '🛡️ Login as Staff & Enter Course →';
          }
        }
      }
      roleDropdown.addEventListener('change', updateRoleView);
      if (window.location.hash === '#staff') { roleDropdown.value = 'staff'; }
      if (window.location.hash === '#admin') { roleDropdown.value = 'admin'; }
      updateRoleView();

      const banner = document.getElementById('already-logged');
      const existing = EETTracker.getProfile();
      if (existing && (existing.role === 'admin' || existing.role === 'staff')) {
        banner.style.display = 'block';
        const dashLink = existing.role === 'admin'
          ? ' &bull; <a href="lecturer_dashboard.html" style="font-weight:700; color:#14304E;">Admin Dashboard</a>'
          : '';
        banner.innerHTML = \`🛡️ Active session: <strong>\${existing.name} (\${existing.matric})</strong>. <a href="index.html" style="font-weight:700; color:#14304E;">Course Hub</a>\${dashLink} &bull; <a href="student_analytics.html" style="font-weight:700; color:#14304E;">Student Analytics</a> &bull; <a href="interactive_slides.html" style="font-weight:700; color:#14304E;">Live Slides &rarr;</a>\`;
      } else if (existing && existing.matric) {
        banner.style.display = 'block';
        banner.innerHTML = \`✓ Active session: <strong>\${existing.name} (\${existing.matric})</strong>. <a href="index.html" style="font-weight:700; color:#14304E;">Enter Course Hub &rarr;</a>\`;
      }

      if (!existing && new URLSearchParams(window.location.search).get('timeout') === '1') {
        const idleMin = (window.EETAuth && window.EETAuth.getIdleMinutes) ? window.EETAuth.getIdleMinutes() : 30;
        banner.style.display = 'block';
        banner.innerHTML = \`⏱️ You were logged out automatically after <strong>\${idleMin} minutes</strong> of inactivity. Please log in again.\`;
      } else if (!existing && new URLSearchParams(window.location.search).get('expired') === '1') {
        banner.style.display = 'block';
        banner.innerHTML = '📅 Your Academic Session access has ended or changed. Please log in again or contact your lecturer.';
      }

      const nextParam = new URLSearchParams(window.location.search).get('next');
      function getSafeNext(fallback) {
        if (nextParam && /^[a-zA-Z0-9_.-]+\\.html(\\?[^\\s]*)?(#[^\\s]*)?$/.test(nextParam) && !nextParam.startsWith('login.html')) {
          return nextParam;
        }
        return fallback;
      }

      function startCooldown(btn, defaultLabel, seconds = 60) {
        let left = seconds;
        btn.disabled = true;
        btn.textContent = \`⏳ Resend available in \${left}s...\`;
        const timer = setInterval(() => {
          left--;
          if (left <= 0) {
            clearInterval(timer);
            btn.disabled = false;
            btn.textContent = defaultLabel;
          } else {
            btn.textContent = \`⏳ Resend available in \${left}s...\`;
          }
        }, 1000);
      }

      async function postApi(payload) {
        const url = EETTracker.getScriptUrl();
        if (!url) throw new Error('Google Apps Script Web App URL has not been configured.');
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
          body: JSON.stringify(payload)
        });
        return res.json();
      }

      // Strip spaces / invisible characters pasted from WhatsApp or email apps; lowercase emails.
      function normalizeIdentifier(raw) {
        const v = String(raw || '').replace(/[\\s\\u200B-\\u200D\\uFEFF]+/g, '');
        return v.includes('@') ? v.toLowerCase() : v.toUpperCase();
      }

      // A bare 6-digit number is a TAC code, never an email or matric number.
      function looksLikeTac(v) {
        return /^[0-9]{6}$/.test(String(v || ''));
      }

      function showTacInWrongFieldGuide(container, where) {
        const body = where === 'login'
          ? 'You typed a 6-digit number. That looks like an email <strong>TAC code</strong>, not your login ID.<br>Log in with your <strong>registered Email or Matric Number</strong> and your own <strong>password</strong>. TAC codes are only used inside the Register or Reset Password forms.'
          : 'The Email field contains a 6-digit number. Enter your <strong>email address</strong> here. Type the 6-digit TAC only in the <strong>TAC box</strong> that appears after the code is emailed to you.';
        renderActionGuide(container, '⚠️ TAC Code Entered in the Wrong Field', body, []);
      }

      // Prevent double submits while the Apps Script request is in flight.
      function lockForm(form, on) {
        if (!form) return true;
        if (on && form.dataset.busy === '1') return false;
        form.dataset.busy = on ? '1' : '';
        form.querySelectorAll('button[type="submit"]').forEach(b => { b.disabled = !!on; });
        return true;
      }

      function renderActionGuide(container, title, bodyHtml, actions) {
        container.style.color = '#7F1D1D';
        container.innerHTML =
          '<div style="background:#FEF2F2; border:1.5px solid #FCA5A5; border-left:5px solid #DC2626; border-radius:9px; padding:0.75rem 0.9rem; text-align:left; line-height:1.5; margin-top:0.35rem;">' +
            '<div style="font-weight:800; color:#991B1B; margin-bottom:0.3rem;">' + title + '</div>' +
            '<div style="font-size:0.84rem; color:#334155; font-weight:500;">' + bodyHtml + '</div>' +
            '<div class="ag-btn-row" style="display:flex; flex-wrap:wrap; gap:0.45rem; margin-top:0.6rem;"></div>' +
          '</div>';
        const row = container.querySelector('.ag-btn-row');
        (actions || []).forEach(act => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.textContent = act.label;
          btn.style.cssText = 'padding:6px 12px; border:none; border-radius:7px; font-size:0.8rem; font-weight:800; cursor:pointer; background:' + (act.bg || '#0B2A4A') + '; color:' + (act.fg || '#FFE6A8') + ';';
          btn.addEventListener('click', act.onClick);
          row.appendChild(btn);
        });
      }

      function showDuplicateAccountGuide(container, emailVal, matricVal) {
        renderActionGuide(
          container,
          '⚠️ Account Already Registered (Email or Matric Exists)',
          'You already have an account — <strong>you do not need to register again</strong>:<br>' +
          '1. Click <strong>Go to Login</strong> below and sign in with your existing password.<br>' +
          '2. Forgot your password? Click <strong>Reset Password</strong> to get a 6-digit reset TAC via email.<br>' +
          '3. Never registered before? Double-check that you did not mistype your Matric Number or Email.',
          [
            {
              label: '🔑 Go to Login',
              bg: '#0B2A4A',
              fg: '#FFE6A8',
              onClick: () => {
                showSub('login');
                const logId = document.getElementById('p-log-id');
                const logPw = document.getElementById('p-log-pw');
                if (logId && (matricVal || emailVal)) logId.value = matricVal || emailVal;
                if (logPw) logPw.focus();
              }
            },
            {
              label: '🔁 Reset Password',
              bg: '#1E69AA',
              fg: '#FFFFFF',
              onClick: () => {
                showSub('reset');
                const resEmail = document.getElementById('p-res-email');
                if (resEmail && emailVal) resEmail.value = emailVal;
                if (resEmail) resEmail.focus();
              }
            }
          ]
        );
      }

      function seedCloudNotifState(u, fallbackMatric) {
        try {
          if (!u || !u.notifState) return;
          const slugs = [];
          const em = String(u.email || '').trim().toLowerCase();
          const mc = String(u.matric || fallbackMatric || '').trim().toLowerCase();
          if (em) slugs.push(em);
          if (mc && !slugs.includes(mc)) slugs.push(mc);
          if (slugs.length === 0) return;
          const rSet = new Set(Array.isArray(u.notifState.read) ? u.notifState.read : []);
          const dSet = new Set(Array.isArray(u.notifState.deleted) ? u.notifState.deleted : []);
          dSet.forEach(id => rSet.add(id));
          slugs.forEach(sl => {
            const k2 = 'djj20263_notifs_state_v2::' + sl;
            try {
              const prev = JSON.parse(localStorage.getItem(k2) || 'null');
              if (prev && Array.isArray(prev.read)) prev.read.forEach(id => rSet.add(id));
              if (prev && Array.isArray(prev.deleted)) prev.deleted.forEach(id => { dSet.add(id); rSet.add(id); });
            } catch (e) {}
          });
          const payload = JSON.stringify({ read: Array.from(rSet), deleted: Array.from(dSet), updatedAt: Date.now() });
          const legacyPayload = JSON.stringify(Array.from(rSet));
          slugs.forEach(sl => {
            localStorage.setItem('djj20263_notifs_state_v2::' + sl, payload);
            localStorage.setItem('djj20263_notifs_read_v1::' + sl, legacyPayload);
          });
        } catch (e) {}
      }

      // === 1. STUDENT LOGIN ===
      forms.login.addEventListener('submit', async (e) => {
        e.preventDefault();
        const identifier = normalizeIdentifier(document.getElementById('p-log-id').value);
        const password = document.getElementById('p-log-pw').value;
        const msg = document.getElementById('login-status-msg');
        if (looksLikeTac(identifier)) {
          showTacInWrongFieldGuide(msg, 'login');
          return;
        }
        if (!lockForm(forms.login, true)) return;
        msg.style.color = '#1E69AA'; msg.textContent = '⏳ Verifying your account...';
        try {
          const data = await postApi({ action: 'login', identifier, password });
          if (!data || !data.ok) {
            const errTxt = (data && data.error) || 'Login failed.';
            if (/incorrect password/i.test(errTxt)) {
              renderActionGuide(
                msg,
                '✗ Incorrect Password',
                'The password you entered does not match this account. Check Caps Lock, or reset your password via email TAC.',
                [{
                  label: '🔁 Reset Password',
                  bg: '#1E69AA',
                  fg: '#FFFFFF',
                  onClick: () => {
                    showSub('reset');
                    const resEmail = document.getElementById('p-res-email');
                    if (resEmail && identifier.includes('@')) resEmail.value = identifier;
                    if (resEmail) resEmail.focus();
                  }
                }]
              );
            } else if (/not found/i.test(errTxt)) {
              renderActionGuide(
                msg,
                '✗ Account Not Found',
                'No account matches that Email or Matric Number. Check the spelling carefully (every dot and digit counts, e.g. a missing or extra dot in the email), or register a new student account if this is your first time.',
                [{
                  label: '📝 Go to Register',
                  bg: '#166534',
                  fg: '#FFFFFF',
                  onClick: () => {
                    showSub('reg');
                    const regMat = document.getElementById('p-reg-matric');
                    const regEm = document.getElementById('p-reg-email');
                    if (identifier.includes('@') && regEm) regEm.value = identifier;
                    else if (identifier && regMat) regMat.value = identifier.toUpperCase();
                  }
                }]
              );
            } else {
              msg.style.color = '#991B1B';
              msg.textContent = '✗ ' + errTxt;
            }
            lockForm(forms.login, false);
            return;
          }
          const u = data.user;
          const rStr = String(u.role || 'student').toLowerCase();
          const role = rStr.includes('admin') ? 'admin' : (rStr.includes('staff') ? 'staff' : 'student');
          seedCloudNotifState(u, u.matric);
          EETTracker.setProfile({ role, name: u.name, matric: u.matric, studentClass: u.studentClass, email: u.email, sessionCode: u.sessionCode || '', sessionEndDate: u.sessionEndDate || '' });
          msg.style.color = '#166534'; msg.textContent = \`✓ Welcome back, \${u.name}! Redirecting...\`;
          setTimeout(() => window.location.replace(getSafeNext('index.html')), 400);
        } catch (err) {
          lockForm(forms.login, false);
          msg.style.color = '#991B1B'; msg.textContent = '✗ Connection error: ' + err.message;
        }
      });

      // === 2. STUDENT 3-LAYER REGISTRATION (STEP 1: LIVE VERIFY ACCESS CODE -> REQUEST TAC + 60s COOLDOWN) ===
      const btnReqTac = document.getElementById('btn-request-tac');
      btnReqTac.addEventListener('click', async () => {
        const email = normalizeIdentifier(document.getElementById('p-reg-email').value).toLowerCase();
        const matric = document.getElementById('p-reg-matric').value.trim().toUpperCase();
        const access_code = document.getElementById('p-reg-access').value.trim().toUpperCase();
        const msg = document.getElementById('reg-error-msg');
        if (!email || !matric || !access_code) {
          msg.style.color = '#991B1B'; msg.textContent = '✗ Please enter your Matric Number, Email, and Lecturer Access Code first.';
          return;
        }
        if (looksLikeTac(email)) {
          showTacInWrongFieldGuide(msg, 'register');
          return;
        }
        const url = EETTracker.getScriptUrl();
        if (!url) {
          msg.style.color = '#991B1B'; msg.textContent = '✗ Google Apps Script URL is not configured.';
          return;
        }
        msg.style.color = '#1E69AA'; msg.textContent = '⏳ Step 1/2: Verifying Lecturer Access Code...';
        try {
          const checkRes = await fetch(\`\${url}?action=verify_code&code=\${encodeURIComponent(access_code)}\`).then(r => r.json());
          if (!checkRes || !checkRes.ok) {
            msg.style.color = '#991B1B';
            msg.textContent = '✗ ' + ((checkRes && checkRes.error) || 'Invalid or expired Lecturer Access Code.');
            return;
          }
          msg.style.color = '#1E69AA'; msg.textContent = '⏳ Step 2/2: Access Code valid! Sending 6-digit TAC to your email...';
          const data = await postApi({ action: 'request_tac', email, matric, access_code });
          if (!data || !data.ok) {
            const errTxt = (data && data.error) || 'Failed to send TAC.';
            if (/already registered/i.test(errTxt)) {
              showDuplicateAccountGuide(msg, email, matric);
            } else {
              msg.style.color = '#991B1B'; msg.textContent = '✗ ' + errTxt;
            }
            return;
          }
          msg.style.color = '#166534'; msg.textContent = '✓ ' + data.message;
          document.getElementById('tac-step-2').style.display = 'block';
          startCooldown(btnReqTac, '📧 Verify Code & Send 6-Digit Email TAC', 60);
        } catch (err) {
          msg.style.color = '#991B1B'; msg.textContent = '✗ Connection error: ' + err.message;
        }
      });

      // Auto-uppercase Full Name, Matric No., Class, and Access Code as user types
      // Student Class also strips spaces/hyphens/symbols so "dtp 2c" / "DTP-2C" becomes "DTP2C"
      ['p-reg-name', 'p-reg-matric', 'p-reg-class', 'p-reg-access'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('input', () => {
          const s = el.selectionStart, e = el.selectionEnd;
          const up = id === 'p-reg-class'
            ? el.value.toUpperCase().replace(/[^A-Z0-9]/g, '')
            : el.value.toUpperCase();
          if (el.value !== up) {
            const diff = el.value.length - up.length;
            el.value = up;
            if (s != null && e != null) el.setSelectionRange(Math.max(0, s - diff), Math.max(0, e - diff));
          }
        });
      });

      // === 2B. VERIFY TAC & COMPLETE REGISTRATION ===
      forms.reg.addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
          action: 'verify_register',
          name: document.getElementById('p-reg-name').value.trim().toUpperCase(),
          matric: document.getElementById('p-reg-matric').value.trim().toUpperCase(),
          student_class: document.getElementById('p-reg-class').value.toUpperCase().replace(/[^A-Z0-9]/g, ''),
          email: normalizeIdentifier(document.getElementById('p-reg-email').value).toLowerCase(),
          access_code: document.getElementById('p-reg-access').value.trim().toUpperCase(),
          tac: document.getElementById('p-reg-tac').value.replace(/[^0-9]/g, ''),
          password: document.getElementById('p-reg-pw').value
        };
        const msg = document.getElementById('reg-error-msg');
        if (looksLikeTac(payload.email)) {
          showTacInWrongFieldGuide(msg, 'register');
          return;
        }
        if (!payload.name || !payload.matric || !payload.student_class || !payload.email || !payload.access_code) {
          msg.style.color = '#991B1B'; msg.textContent = '✗ Please fill in Full Name, Matric Number, Class, Email and Lecturer Access Code.';
          return;
        }
        if (payload.tac.length !== 6) {
          msg.style.color = '#991B1B'; msg.textContent = '✗ Enter the 6-digit TAC from your latest email (only the newest TAC works).';
          return;
        }
        if (payload.password.length < 6) {
          msg.style.color = '#991B1B'; msg.textContent = '✗ Password must be at least 6 characters.';
          return;
        }
        if (!lockForm(forms.reg, true)) return;
        msg.style.color = '#1E69AA'; msg.textContent = '⏳ Verifying TAC and creating your account...';
        try {
          const data = await postApi(payload);
          if (!data || !data.ok) {
            const errTxt = (data && data.error) || 'Registration failed.';
            if (/already registered/i.test(errTxt)) {
              showDuplicateAccountGuide(msg, payload.email, payload.matric);
            } else {
              msg.style.color = '#991B1B'; msg.textContent = '✗ ' + errTxt;
            }
            lockForm(forms.reg, false);
            return;
          }
          const u = data.user;
          EETTracker.setProfile({ role: 'student', name: u.name, matric: u.matric, studentClass: u.studentClass, email: u.email });
          msg.style.color = '#166534'; msg.textContent = '✓ Registration successful! Entering course...';
          setTimeout(() => window.location.replace(getSafeNext('index.html')), 450);
        } catch (err) {
          lockForm(forms.reg, false);
          msg.style.color = '#991B1B'; msg.textContent = '✗ Connection error: ' + err.message;
        }
      });

      // === 3. SELF-SERVICE RESET PASSWORD (+ 60s COOLDOWN) ===
      const btnSendReset = document.getElementById('btn-send-reset-tac');
      btnSendReset.addEventListener('click', async () => {
        const email = document.getElementById('p-res-email').value.trim();
        const msg = document.getElementById('reset-status-msg');
        if (!email) { msg.style.color = '#991B1B'; msg.textContent = '✗ Please enter your registered email address.'; return; }
        msg.style.color = '#1E69AA'; msg.textContent = '⏳ Sending 6-digit Reset TAC...';
        try {
          const data = await postApi({ action: 'request_reset_tac', email });
          if (!data || !data.ok) { msg.style.color = '#991B1B'; msg.textContent = '✗ ' + ((data && data.error) || 'Failed to send Reset TAC.'); return; }
          msg.style.color = '#166534'; msg.textContent = '✓ ' + data.message;
          document.getElementById('reset-step-2').style.display = 'block';
          startCooldown(btnSendReset, '📧 Send 6-Digit Reset TAC to Email', 60);
        } catch (err) {
          msg.style.color = '#991B1B'; msg.textContent = '✗ Connection error: ' + err.message;
        }
      });

      forms.reset.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('p-res-email').value.trim();
        const tac = document.getElementById('p-res-tac').value.trim();
        const new_password = document.getElementById('p-res-newpw').value;
        const msg = document.getElementById('reset-status-msg');
        msg.style.color = '#1E69AA'; msg.textContent = '⏳ Updating password...';
        try {
          const data = await postApi({ action: 'verify_reset_password', email, tac, new_password });
          if (!data || !data.ok) { msg.style.color = '#991B1B'; msg.textContent = '✗ ' + ((data && data.error) || 'Password reset failed.'); return; }
          msg.style.color = '#166534'; msg.textContent = '✓ ' + data.message;
          setTimeout(() => showSub('login'), 1200);
        } catch (err) {
          msg.style.color = '#991B1B'; msg.textContent = '✗ Connection error: ' + err.message;
        }
      });

      // === 4. STAFF / ADMIN LOGIN (Online Cloud + Offline SHA-256 Fallback) ===
      document.getElementById('page-staff-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const rawInput = document.getElementById('p-staff-code').value.trim();
        const codeUp = rawInput.toUpperCase();
        const role = roleDropdown.value === 'admin' ? 'admin' : 'staff';
        const pass = document.getElementById('p-staff-pin').value;
        const msg = document.getElementById('staff-login-msg');
        msg.style.color = '#1E69AA'; msg.textContent = '⏳ Verifying Staff / Admin credentials...';

        // Try online verification first, fall back to offline SHA-256 directory if network unavailable
        try {
          const online = await postApi({ action: 'login', identifier: rawInput, password: pass });
          if (online && online.ok && online.user) {
            const uRole = String(online.user.role || '').toLowerCase();
            const canEnterRole = (role === 'admin')
              ? uRole.includes('admin')
              : (uRole.includes('staff') || uRole.includes('admin'));
            if (canEnterRole) {
              const roleLabel = role === 'admin' ? 'Admin' : 'Staff';
              seedCloudNotifState(online.user, codeUp);
              EETTracker.setProfile({
                role,
                name: online.user.name,
                matric: online.user.matric || codeUp,
                studentClass: online.user.studentClass || 'JKM PMM',
                email: online.user.email,
                token: online.token || ''
              });
              msg.style.color = '#166534';
              msg.textContent = \`✓ Welcome, \${online.user.name} (\${roleLabel})! Entering course...\`;
              setTimeout(() => window.location.replace(getSafeNext('index.html')), 400);
              return;
            }
            msg.style.color = '#991B1B';
            msg.textContent = role === 'admin'
              ? '✗ Your account does not have Admin privileges. Select Staff or contact an Admin.'
              : '✗ Your account does not have Staff/Lecturer privileges.';
            return;
          }
        } catch (netErr) {
          // Proceed to offline SHA-256 fallback below
        }

        // Offline SHA-256 Fallback for Staff/Admin
        const staff = STAFF_DIRECTORY[codeUp] || (codeUp === 'MUHDHAFIZZULLAH@PMM.EDU.MY' ? STAFF_DIRECTORY.JMHZ : null);
        if (!staff || !staff.allowedRoles.includes(role)) {
          msg.style.color = '#991B1B';
          msg.textContent = '✗ Staff Code / Email not found or unauthorized for this role.';
          return;
        }
        const enteredHash = await window.EETAuth.sha256Hex(pass);
        if (enteredHash !== staff.passHash) {
          msg.style.color = '#991B1B';
          msg.textContent = '✗ Incorrect password. Please try again.';
          return;
        }
        const roleLabel = role === 'admin' ? 'Admin' : 'Staff';
        EETTracker.setProfile({ role, name: staff.name, matric: 'JMHZ', studentClass: staff.department || 'JKM PMM', email: staff.email });
        msg.style.color = '#166534';
        msg.textContent = \`✓ Welcome, \${staff.name} (\${roleLabel})! Entering course...\`;
        setTimeout(() => window.location.replace(getSafeNext('index.html')), 400);
      });
    });
  </script>
</body>
</html>`;

fs.writeFileSync(path.join(__dirname, '..', 'login.html'), loginHtml, 'utf8');
console.log('Generated login.html (100% English, 3-Layer TAC + 60s Cooldown + Offline SHA-256 Fallback) successfully.');
