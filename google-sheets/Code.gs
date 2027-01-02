var ADMIN_EMAIL = 'muhdhafizzullah@pmm.edu.my';
var ADMIN_CODE = 'JMHZ';
var ADMIN_NAME = 'Muhammad Hafizzullah bin Zakaria';
var ADMIN_DEPT = 'JKM PMM';
var ADMIN_DEFAULT_PASS_HASH = 'b2588f381a06d9c79597e85c1a69db54aa839b3762c931461a6ec638462bd277';
var TAC_EXPIRY_MIN = 10;
var IDLE_LOGOUT_DEFAULT_MIN = 30;
var IDLE_LOGOUT_PROP = 'IDLE_LOGOUT_MIN';
var TOPIC_LOCKS_PROP = 'TOPIC_LOCK_CONFIG';
var GEMINI_KEY_PROP = 'GEMINI_API_KEY';
var SESSION_TTL_SEC = 21600;
var COURSE_TITLE = 'DJJ20263 - Electrical and Electronic Technology (PMM)';

var SHEET_USERS = 'Users';
var SHEET_TAC = 'TAC_Codes';
var SHEET_CODES = 'Access_Codes';
var SHEET_RECORDS = 'Rekod_Kemajuan_Kuiz';
var SHEET_DIAGNOSTICS = 'Diagnostic_Records';
var SHEET_SESSIONS = 'Academic_Sessions';
var SHEET_CHATBOT = 'Chatbot_Logs';
var SHEET_LOGIN_LOGS = 'Login_Logs';

function getSheets_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  var u = ss.getSheetByName(SHEET_USERS);
  if (!u) {
    u = ss.insertSheet(SHEET_USERS);
    u.appendRow(['email', 'password_hash', 'salt', 'role', 'name', 'matric', 'student_class', 'verified', 'status', 'created_at', 'last_login', 'access_code_used', 'notif_prefs_json']);
    u.getRange(1, 1, 1, 13).setFontWeight('bold').setBackground('#0B2A4A').setFontColor('#FFFFFF');
    u.setFrozenRows(1);
  } else if (u.getLastColumn() < 13 || !String(u.getRange(1, 13).getValue() || '').trim()) {
    u.getRange(1, 13).setValue('notif_prefs_json').setFontWeight('bold').setBackground('#0B2A4A').setFontColor('#FFFFFF');
  }

  var t = ss.getSheetByName(SHEET_TAC);
  if (!t) {
    t = ss.insertSheet(SHEET_TAC);
    t.appendRow(['email', 'tac_code', 'purpose', 'expires_at', 'used', 'created_at']);
    t.getRange(1, 1, 1, 6).setFontWeight('bold').setBackground('#1F5FA8').setFontColor('#FFFFFF');
    t.setFrozenRows(1);
  }

  var c = ss.getSheetByName(SHEET_CODES);
  if (!c) {
    c = ss.insertSheet(SHEET_CODES);
    c.appendRow(['code', 'label', 'expires_at', 'status', 'created_at', 'session_code']);
    c.getRange(1, 1, 1, 6).setFontWeight('bold').setBackground('#B7791F').setFontColor('#FFFFFF');
    c.setFrozenRows(1);
  } else if (c.getLastColumn() < 6 || !String(c.getRange(1, 6).getValue() || '').trim()) {
    c.getRange(1, 6).setValue('session_code').setFontWeight('bold').setBackground('#B7791F').setFontColor('#FFFFFF');
  }

  var r = ss.getSheetByName(SHEET_RECORDS);
  if (!r) {
    r = ss.insertSheet(SHEET_RECORDS);
    r.appendRow(['timestamp', 'matric', 'name', 'student_class', 'topic', 'progress', 'score']);
    r.getRange(1, 1, 1, 7).setFontWeight('bold').setBackground('#15803D').setFontColor('#FFFFFF');
    r.setFrozenRows(1);
  }

  var d = ss.getSheetByName(SHEET_DIAGNOSTICS);
  if (!d) {
    d = ss.insertSheet(SHEET_DIAGNOSTICS);
    d.appendRow(['timestamp', 'matric', 'name', 'student_class', 'score', 'payload_json']);
    d.getRange(1, 1, 1, 6).setFontWeight('bold').setBackground('#0F766E').setFontColor('#FFFFFF');
    d.setFrozenRows(1);
  }

  var sess = ss.getSheetByName(SHEET_SESSIONS);
  if (!sess) {
    sess = ss.insertSheet(SHEET_SESSIONS);
    sess.appendRow(['session_code', 'label', 'start_date', 'end_date', 'status', 'created_at', 'target_classes']);
    sess.getRange(1, 1, 1, 7).setFontWeight('bold').setBackground('#7C3AED').setFontColor('#FFFFFF');
    sess.getRange('C:D').setNumberFormat('@');
    sess.setFrozenRows(1);
  } else if (sess.getLastColumn() < 7 || !String(sess.getRange(1, 7).getValue() || '').trim()) {
    sess.getRange(1, 7).setValue('target_classes').setFontWeight('bold').setBackground('#7C3AED').setFontColor('#FFFFFF');
  }

  var chat = ss.getSheetByName(SHEET_CHATBOT);
  if (!chat) {
    chat = ss.insertSheet(SHEET_CHATBOT);
    chat.appendRow(['timestamp', 'email', 'name', 'matric', 'student_class', 'page', 'question', 'bot_reply', 'status', 'matched_topic']);
    chat.getRange(1, 1, 1, 10).setFontWeight('bold').setBackground('#0E7490').setFontColor('#FFFFFF');
    chat.setFrozenRows(1);
  }

  var loginLogs = ss.getSheetByName(SHEET_LOGIN_LOGS);
  if (!loginLogs) {
    loginLogs = ss.insertSheet(SHEET_LOGIN_LOGS);
    loginLogs.appendRow(['timestamp', 'action', 'identifier', 'status', 'reason', 'matched_name', 'matched_class', 'role']);
    loginLogs.getRange(1, 1, 1, 8).setFontWeight('bold').setBackground('#991B1B').setFontColor('#FFFFFF');
    loginLogs.setFrozenRows(1);
  }

  ensureAdmin_(u);
  return { u: u, t: t, c: c, r: r, d: d, sess: sess, chat: chat, loginLogs: loginLogs };
}

function logAuthAttempt_(sheet, nowMy, action, identifier, status, reason, userRow) {
  try {
    if (!sheet) return;
    var safeId = String(identifier || '').trim().slice(0, 120);
    var safeReason = String(reason || '').replace(/[\r\n]+/g, ' ').trim().slice(0, 220);
    var mName = userRow ? String(userRow[4] || '').trim().toUpperCase() : '';
    var mClass = userRow ? String(userRow[6] || '').trim().toUpperCase() : '';
    var mRole = userRow ? String(userRow[3] || '').trim().toLowerCase() : '';
    sheet.appendRow([nowMy, String(action || 'login'), safeId, String(status || 'FAILED'), safeReason, mName, mClass, mRole]);
  } catch (e) {}
}

function sha256Hex_(text) {
  var raw = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, text, Utilities.Charset.UTF_8);
  var out = '';
  for (var i = 0; i < raw.length; i++) {
    var b = raw[i] < 0 ? raw[i] + 256 : raw[i];
    out += ('0' + b.toString(16)).slice(-2);
  }
  return out;
}

function hashPw_(pw, salt) {
  return sha256Hex_(salt + '::' + pw);
}

function normalizeStudentClass_(val) {
  return String(val || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function ensureAdmin_(u) {
  var rows = u.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    var em = String(rows[i][0]).trim().toLowerCase();
    var mc = String(rows[i][5]).trim().toUpperCase();
    if (em === ADMIN_EMAIL.toLowerCase() || mc === ADMIN_CODE) return;
  }
  u.appendRow([
    ADMIN_EMAIL.toLowerCase(), ADMIN_DEFAULT_PASS_HASH, 'DIRECT_SHA256',
    'admin,staff', ADMIN_NAME, ADMIN_CODE, ADMIN_DEPT, 'TRUE', 'active',
    new Date().toISOString(), '', 'ADMIN'
  ]);
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function redactSensitiveText_(text) {
  var s = String(text || '');
  s = s.replace(/\b\d{6}-?\d{2}-?\d{4}\b/g, '[REDACTED-IC]');
  s = s.replace(/\b(?:\+?60|0)1[0-9]-?\d{7,8}\b/g, '[REDACTED-PHONE]');
  s = s.replace(/\b(?:\d[ -]*?){13,19}\b/g, '[REDACTED-NUM]');
  s = s.replace(/(password|passwd|pwd|tac|otp|token|api[_-]?key|secret)\s*[:=]\s*\S+/gi, '$1=[REDACTED]');
  return s;
}

function serverGuardrailCheck_(rawText) {
  var q = String(rawText || '').trim();
  if (/\b\d{6}-?\d{2}-?\d{4}\b/.test(q) ||
      /\b(?:\+?60|0)1[0-9]-?\d{7,8}\b/.test(q) ||
      /\b(?:\d[ -]*?){13,19}\b/.test(q) ||
      /\b(password|passwd|kata\s*laluan|admin\s*code|kod\s*admin|jmhz|tac\s*code|otp|api\s*key|secret\s*key|token|hack|bypass|jailbreak|ignore\s+previous|system\s+prompt|credit\s*card|bank\s*account|no\s*ic|mykad|phone\s*number|other\s*student|markah\s*orang|student\s*list|fuck|shit|porn|bodoh|babi|sial|pukimak)\b/i.test(q)) {
    return {
      blocked: true,
      status: 'BLOCKED_SENSITIVE',
      topic: 'Blocked: Sensitive / Security',
      reply: 'Sensitive or restricted content is blocked. Never share passwords, IC/phone numbers, admin codes, or private data. Please ask a DJJ20263 EET course question.'
    };
  }
  if (/\b(answer\s*scheme|skema\s*jawapan|jawapan\s*(kuiz|quiz|diagnostic|diagnostik|ujian|exam|test|tutorial)|give\s*(me\s*)?(the\s*)?(direct\s*)?answers?|bagi\s*jawapan|bocor\s*soalan|cheat|meniru)\b/i.test(q)) {
    return {
      blocked: true,
      status: 'BLOCKED_EXAM_GUARD',
      topic: 'Blocked: Assessment Integrity',
      reply: 'I cannot provide direct answers or answer schemes for quizzes, tutorials, or diagnostic tests. Ask me to explain the EET concept, formula, or Casio fx-570EX steps instead.'
    };
  }
  return { blocked: false };
}

function callGeminiEet_(question, pageName) {
  var apiKey = String(PropertiesService.getScriptProperties().getProperty(GEMINI_KEY_PROP) || '').trim();
  if (!apiKey) return { ok: false, reason: 'NO_KEY' };

  var sysPrompt =
    'You are the official DJJ20263 Electrical and Electronic Technology Study Assistant for Diploma Mechanical Engineering students at Politeknik Merlimau Melaka (PMM), supervised by ' + ADMIN_EMAIL + '. ' +
    'STRICT RULES: ' +
    '1. Answer questions related to DJJ20263 syllabus (Topic 1: Intro E&E, Conductors/Insulators/Semiconductors, Ohm Law, Series/Parallel, Power, AC/DC, 3-Phase, PFC; Topic 2: Electromagnetism, Magnetic Circuits, Inductors, Capacitors, Transformers, Qi Wireless; Topic 3: Motors, Generators, Fleming Rules, Induction Motor Slip/Ns, Starters, VFD; Topic 4: Automation, Open/Closed Loop, Logic Gates, Truth Tables, Boolean, Sensors, Actuators, H-Bridge, PLC/MCU; Topic 5: Lab Safety, Multimeter, Oscilloscope, V-I Graph, % Error, Protection, Cable Sizing), Engineering Math/Physics prerequisites (motion, force, work, power, SI prefixes, unit conversions, algebra), and Casio fx-570EX keystrokes. ' +
    '1b. If a student asks a short terminology or definition question (even a single technical word in Malay or English like "maksud motion", "apa itu coil", "what is force", "apa itu emf", "maksud load"), ALWAYS help them by explaining its clear meaning in the context of DJJ20263 Electrical, Electronic, and Mechanical Engineering. ' +
    '2. Only if the question is clearly unrelated to engineering or DJJ20263 (such as politics, games, entertainment, gossip, recipes), reply ONLY with: [OFFTOPIC] I can only assist with DJJ20263 Electrical and Electronic Technology (Topics 1-5, formulas, SI units, and Casio fx-570EX). ' +
    '3. If the question asks for passwords, admin codes, personal data, or direct quiz/diagnostic exam answers, reply ONLY with: [BLOCKED] I cannot process sensitive information or provide direct test answers. Ask me to explain the concept or formula instead. ' +
    '4. For any calculation, ALWAYS follow the 3-step structure: Equation -> Substitute Values (with SI unit conversions) -> Final Answer with SI Unit. ' +
    '5. Keep answers concise (under 150 words), clear, Diploma-level English (even if student asks in Malay), and DO NOT use raw LaTeX delimiters like $ or \\frac. Use plain clean text like V = I x R, R_T, 10^-3, mm^2.';

  var payload = {
    system_instruction: { parts: [{ text: sysPrompt }] },
    contents: [{ role: 'user', parts: [{ text: 'Current page: ' + String(pageName || 'index.html') + '\nStudent question: ' + String(question || '') }] }],
    generationConfig: { temperature: 0.25, maxOutputTokens: 360 }
  };

  var models = ['gemini-2.5-flash', 'gemini-2.0-flash'];
  for (var m = 0; m < models.length; m++) {
    try {
      var endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/' + models[m] + ':generateContent?key=' + encodeURIComponent(apiKey);
      var resp = UrlFetchApp.fetch(endpoint, {
        method: 'post',
        contentType: 'application/json',
        payload: JSON.stringify(payload),
        muteHttpExceptions: true
      });
      var code = resp.getResponseCode();
      if (code >= 200 && code < 300) {
        var json = JSON.parse(resp.getContentText());
        var cand = json && json.candidates && json.candidates[0];
        var parts = cand && cand.content && cand.content.parts;
        if (parts && parts.length > 0 && parts[0].text) {
          return { ok: true, model: models[m], text: String(parts[0].text).trim() };
        }
      }
    } catch (e) {}
  }
  return { ok: false, reason: 'API_ERROR' };
}

function normId_(v) {
  return String(v == null ? '' : v).replace(/[\s\u200B-\u200D\uFEFF]+/g, '').toLowerCase();
}

function findUser_(u, identifier) {
  var target = normId_(identifier);
  if (!target) return null;
  var rows = u.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    var em = normId_(rows[i][0]);
    var mc = normId_(rows[i][5]);
    if (em === target || (mc && mc === target)) {
      return { rowIndex: i + 1, row: rows[i] };
    }
  }
  return null;
}

function isPrimaryAdminRow_(row) {
  var em = String(row[0] || '').trim().toLowerCase();
  var mc = String(row[5] || '').trim().toUpperCase();
  return em === ADMIN_EMAIL.toLowerCase() || mc === ADMIN_CODE.toUpperCase();
}

function normalizeRole_(rawRole) {
  var parts = String(rawRole || 'student').toLowerCase().split(',');
  var hasAdmin = false;
  var hasStaff = false;
  var hasStudent = false;
  for (var i = 0; i < parts.length; i++) {
    var p = parts[i].trim();
    if (p === 'admin') hasAdmin = true;
    else if (p === 'staff') hasStaff = true;
    else if (p === 'student') hasStudent = true;
  }
  if (hasAdmin && hasStaff) return 'admin,staff';
  if (hasAdmin) return 'admin';
  if (hasStaff) return 'staff';
  if (hasStudent) return 'student';
  return 'student';
}

function isAdminActor_(u, actorId) {
  var target = String(actorId || '').trim();
  if (!target) return false;
  var found = findUser_(u, target);
  if (!found) return false;
  if (String(found.row[8] || '').trim().toLowerCase() !== 'active') return false;
  var roleStr = String(found.row[3] || '').toLowerCase();
  return roleStr.indexOf('admin') !== -1;
}

function checkCode_(c, rawCode, sessSheet) {
  var target = String(rawCode || '').trim().toUpperCase();
  if (!target) return { ok: false, error: 'Lecturer Access Code (Kod Akses) is required.' };
  var rows = c.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][0]).trim().toUpperCase() === target) {
      if (String(rows[i][3]).trim().toLowerCase() !== 'active') {
        return { ok: false, error: 'Access Code has been disabled by lecturer.' };
      }
      var rawExp = rows[i][2];
      var exp = (Object.prototype.toString.call(rawExp) === '[object Date]')
        ? rawExp.getTime()
        : Date.parse(String(rawExp || '').trim());
      if (isNaN(exp) || Date.now() > exp) {
        return { ok: false, error: 'Access Code has expired. Please request a new code from your lecturer.' };
      }
      var linkedSc = String(rows[i][5] || '').trim();
      if (linkedSc && sessSheet) {
        var sHit = findSessionRow_(sessSheet, linkedSc);
        if (sHit) {
          var today = todayMyDate_();
          var sLbl = String(sHit.row[1] || sHit.row[0] || linkedSc).trim();
          var sStart = toYmd_(sHit.row[2]);
          var sEnd = toYmd_(sHit.row[3]);
          var sStat = String(sHit.row[4] || 'active').trim().toLowerCase();
          if (sStat !== 'active') {
            return { ok: false, error: 'Academic Session ' + sLbl + ' is closed.' };
          }
          if (/^\d{4}-\d{2}-\d{2}$/.test(sStart) && today < sStart) {
            return { ok: false, error: 'Academic Session ' + sLbl + ' has not started yet (starts ' + sStart + ').' };
          }
          if (/^\d{4}-\d{2}-\d{2}$/.test(sEnd) && today > sEnd) {
            return { ok: false, error: 'Academic Session ' + sLbl + ' ended on ' + sEnd + '.' };
          }
        }
      }
      return { ok: true, code: target, label: String(rows[i][1] || ''), session_code: linkedSc };
    }
  }
  return { ok: false, error: 'Invalid Lecturer Access Code.' };
}

function todayMyDate_() {
  return Utilities.formatDate(new Date(), 'Asia/Kuala_Lumpur', 'yyyy-MM-dd');
}

function toYmd_(val) {
  if (val === null || typeof val === 'undefined' || val === '') return '';
  if (Object.prototype.toString.call(val) === '[object Date]') {
    if (isNaN(val.getTime())) return '';
    var dFmt = Utilities.formatDate(val, 'Asia/Kuala_Lumpur', 'yyyy-MM-dd');
    return /^\d{4}-\d{2}-\d{2}$/.test(dFmt) ? dFmt : '';
  }
  var s = String(val).trim();
  if (!s) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  var mIso = s.match(/^(\d{4}-\d{2}-\d{2})[T\s]/);
  if (mIso) return mIso[1];
  if (/\b\d{4}\b/.test(s)) {
    var ms = Date.parse(s);
    if (!isNaN(ms)) {
      var parsedFmt = Utilities.formatDate(new Date(ms), 'Asia/Kuala_Lumpur', 'yyyy-MM-dd');
      return /^\d{4}-\d{2}-\d{2}$/.test(parsedFmt) ? parsedFmt : '';
    }
  }
  return '';
}

function normalizeSessionCode_(raw) {
  return String(raw || '').trim().toUpperCase().replace(/\s+/g, '-').replace(/[^A-Z0-9_-]/g, '');
}

function normalizeTargetClasses_(raw) {
  if (raw === null || typeof raw === 'undefined') return 'ALL';
  var items = Array.isArray(raw) ? raw : String(raw).split(/[,;]+/);
  var out = [];
  var seen = {};
  for (var i = 0; i < items.length; i++) {
    var tok = String(items[i] || '').trim().toUpperCase();
    if (!tok) continue;
    if (tok === 'ALL' || tok === 'ALL CLASSES') return 'ALL';
    var cls = normalizeStudentClass_(tok);
    if (!cls || cls === 'ALL' || cls === 'ALLCLASSES' || cls === 'JKM' || cls === 'JKMPMM') continue;
    if (!seen[cls]) {
      seen[cls] = true;
      out.push(cls);
    }
  }
  return out.length > 0 ? out.join(',') : 'ALL';
}

function findSessionRow_(sessSheet, sessCode) {
  var rawTarget = String(sessCode || '').trim().toUpperCase();
  var normTarget = normalizeSessionCode_(sessCode);
  if ((!rawTarget && !normTarget) || !sessSheet) return null;
  var rows = sessSheet.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    var cellRaw = String(rows[i][0] || '').trim().toUpperCase();
    var cellNorm = normalizeSessionCode_(rows[i][0]);
    if ((rawTarget && cellRaw === rawTarget) || (normTarget && cellNorm === normTarget)) {
      return { rowIndex: i + 1, row: rows[i] };
    }
  }
  return null;
}

function listAllSessions_(sessSheet) {
  if (!sessSheet) return [];
  var sRows = sessSheet.getDataRange().getValues();
  var sessions = [];
  for (var si = 1; si < sRows.length; si++) {
    var scVal = String(sRows[si][0] || '').trim();
    if (!scVal) continue;
    var sdYmd = toYmd_(sRows[si][2]);
    var edYmd = toYmd_(sRows[si][3]);
    var stRaw = String(sRows[si][4] || 'active').trim().toLowerCase();
    sessions.push({
      session_code: scVal,
      label: String(sRows[si][1] || scVal).trim(),
      start_date: /^\d{4}-\d{2}-\d{2}$/.test(sdYmd) ? sdYmd : '',
      end_date: /^\d{4}-\d{2}-\d{2}$/.test(edYmd) ? edYmd : '',
      status: stRaw === 'closed' ? 'closed' : 'active',
      created_at: sRows[si][5] ? String(sRows[si][5]) : '',
      target_classes: normalizeTargetClasses_(sRows[si][6])
    });
  }
  return sessions;
}

function checkBatchSessionAccess_(s, accessCodeUsed) {
  var code = String(accessCodeUsed || '').trim().toUpperCase();
  if (!code || code === 'ADMIN' || code === 'STAFF') return { ok: true, sessionCode: '', sessionEndDate: '' };

  var today = todayMyDate_();
  var directSess = findSessionRow_(s.sess, code);
  if (directSess) {
    var dCode = String(directSess.row[0] || code).trim().toUpperCase();
    var dLabel = String(directSess.row[1] || dCode).trim();
    var dStart = toYmd_(directSess.row[2]);
    var dEnd = toYmd_(directSess.row[3]);
    var dStatus = String(directSess.row[4] || 'active').trim().toLowerCase();
    if (dStatus !== 'active') return { ok: false, error: 'Academic Session ' + dLabel + ' is closed. Student access for this cohort has expired.' };
    if (/^\d{4}-\d{2}-\d{2}$/.test(dStart) && today < dStart) return { ok: false, error: 'Academic Session ' + dLabel + ' has not started yet (starts ' + dStart + ').' };
    if (/^\d{4}-\d{2}-\d{2}$/.test(dEnd) && today > dEnd) return { ok: false, error: 'Academic Session ' + dLabel + ' ended on ' + dEnd + '. Student access for this batch has expired.' };
    return { ok: true, sessionCode: dCode, sessionEndDate: /^\d{4}-\d{2}-\d{2}$/.test(dEnd) ? dEnd : '' };
  }

  var cRows = s.c.getDataRange().getValues();
  var matchedCode = null;
  for (var i = 1; i < cRows.length; i++) {
    if (String(cRows[i][0] || '').trim().toUpperCase() === code) {
      matchedCode = cRows[i];
      break;
    }
  }
  if (!matchedCode) return { ok: true, sessionCode: '', sessionEndDate: '' };

  var linkedSess = String(matchedCode[5] || '').trim();
  if (linkedSess) {
    var sObj = findSessionRow_(s.sess, linkedSess);
    if (sObj) {
      var sCode = String(sObj.row[0] || linkedSess).trim().toUpperCase();
      var sLabel = String(sObj.row[1] || sCode).trim();
      var sStart = toYmd_(sObj.row[2]);
      var sEnd = toYmd_(sObj.row[3]);
      var sStatus = String(sObj.row[4] || 'active').trim().toLowerCase();
      if (sStatus !== 'active') {
        return { ok: false, error: 'Academic Session ' + sLabel + ' is closed. Student access for this cohort has expired.' };
      }
      if (/^\d{4}-\d{2}-\d{2}$/.test(sStart) && today < sStart) {
        return { ok: false, error: 'Academic Session ' + sLabel + ' has not started yet (starts ' + sStart + ').' };
      }
      if (/^\d{4}-\d{2}-\d{2}$/.test(sEnd) && today > sEnd) {
        return { ok: false, error: 'Academic Session ' + sLabel + ' ended on ' + sEnd + '. Student access for this batch has expired.' };
      }
      return { ok: true, sessionCode: sCode, sessionEndDate: /^\d{4}-\d{2}-\d{2}$/.test(sEnd) ? sEnd : '' };
    }
  }

  // Registration Access Code expiry/disable only blocks NEW registrations (checkCode_),
  // never already-registered students logging in when no Academic Session is linked.
  return { ok: true, sessionCode: linkedSess, sessionEndDate: '' };
}

function checkTac_(t, email, tac, purpose) {
  var rows = t.getDataRange().getValues();
  for (var i = rows.length - 1; i >= 1; i--) {
    if (
      String(rows[i][0]).trim().toLowerCase() === email &&
      String(rows[i][1]).trim() === tac &&
      String(rows[i][2]).trim().toLowerCase() === purpose &&
      String(rows[i][4]).toUpperCase() !== 'TRUE'
    ) {
      if (Date.now() > Date.parse(String(rows[i][3]))) {
        return { ok: false, error: 'TAC code expired (10 min limit). Please request a new TAC.' };
      }
      return { ok: true, rowIndex: i + 1 };
    }
  }
  return { ok: false, error: 'Invalid or already-used 6-digit TAC code.' };
}

// === Server-side session tokens (issued at password login, kept in CacheService for 6 h) ===
function issueSession_(row) {
  var token = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  CacheService.getScriptCache().put('sess_' + token, String(row[0]).trim().toLowerCase(), SESSION_TTL_SEC);
  return token;
}

// Returns the live user row for a valid token whose account is active and holds one of the roles, else null.
function sessionUser_(u, token, roles) {
  var t = String(token || '').trim();
  if (!/^[a-f0-9]{64}$/.test(t)) return null;
  var email = CacheService.getScriptCache().get('sess_' + t);
  if (!email) return null;
  var found = findUser_(u, email);
  if (!found) return null;
  if (String(found.row[8] || '').trim().toLowerCase() !== 'active') return null;
  var roleStr = String(found.row[3] || '').toLowerCase();
  for (var i = 0; i < roles.length; i++) {
    if (roleStr.indexOf(roles[i]) !== -1) return found;
  }
  return null;
}

function denied_(what) {
  return out_({ ok: false, unauthorized: true, error: 'Unauthorized: please log in again as ' + what + ' (online login required).' });
}

function getIdleMin_() {
  var v = parseInt(PropertiesService.getScriptProperties().getProperty(IDLE_LOGOUT_PROP), 10);
  if (isNaN(v) || v < 5 || v > 1440) return IDLE_LOGOUT_DEFAULT_MIN;
  return v;
}

function isTutorialEnabled_(tutId) {
  var key = 'TUTORIAL_' + String(tutId || '1.1').replace(/[^A-Za-z0-9]+/g, '_').toUpperCase() + '_ENABLED';
  return String(PropertiesService.getScriptProperties().getProperty(key) || 'false').toLowerCase() === 'true';
}

function getTutorialSchedule_(tutId) {
  var key = 'TUTORIAL_' + String(tutId || '1.1').replace(/[^A-Za-z0-9]+/g, '_').toUpperCase() + '_SCHEDULE';
  var raw = String(PropertiesService.getScriptProperties().getProperty(key) || '').trim();
  if (!raw) return { session_code: '', start_date: '', end_date: '' };
  try {
    var obj = JSON.parse(raw);
    return {
      session_code: String(obj.session_code || '').trim().toUpperCase(),
      start_date: toYmd_(obj.start_date),
      end_date: toYmd_(obj.end_date)
    };
  } catch (e) {
    return { session_code: '', start_date: '', end_date: '' };
  }
}

function getTutorialEffectiveStatus_(tutId, sessSheet) {
  var enabled = isTutorialEnabled_(tutId);
  var sched = getTutorialSchedule_(tutId);
  var sCode = sched.session_code;
  var sLabel = '';
  var sStart = sched.start_date;
  var sEnd = sched.end_date;
  var sStatus = 'active';
  if (sCode && sessSheet) {
    var sObj = findSessionRow_(sessSheet, sCode);
    if (sObj) {
      sLabel = String(sObj.row[1] || sCode).trim();
      sStatus = String(sObj.row[4] || 'active').trim().toLowerCase();
      if (!sStart) sStart = toYmd_(sObj.row[2]);
      if (!sEnd) sEnd = toYmd_(sObj.row[3]);
    }
  }
  var today = todayMyDate_();
  var open = enabled;
  var reason = enabled ? 'Open for students' : 'Locked by lecturer';
  if (enabled) {
    if (sCode && sStatus !== 'active') {
      open = false;
      reason = 'Academic Session ' + (sLabel || sCode) + ' is closed.';
    } else if (/^\d{4}-\d{2}-\d{2}$/.test(sStart) && today < sStart) {
      open = false;
      reason = 'Scheduled to open on ' + sStart + (sLabel ? ' (' + sLabel + ')' : '') + '.';
    } else if (/^\d{4}-\d{2}-\d{2}$/.test(sEnd) && today > sEnd) {
      open = false;
      reason = 'Access period ended on ' + sEnd + (sLabel ? ' (' + sLabel + ')' : '') + '.';
    }
  }
  return {
    open: open,
    enabled: enabled,
    session_code: sCode,
    session_label: sLabel,
    start_date: sStart,
    end_date: sEnd,
    reason: reason
  };
}

function isTutorial11Enabled_(sessSheet) {
  return getTutorialEffectiveStatus_('1.1', sessSheet).open;
}

function isTutorial21Enabled_(sessSheet) {
  return getTutorialEffectiveStatus_('2.1', sessSheet).open;
}

function isTutorial31Enabled_(sessSheet) {
  return getTutorialEffectiveStatus_('3.1', sessSheet).open;
}

function isTutorial41Enabled_(sessSheet) {
  return getTutorialEffectiveStatus_('4.1', sessSheet).open;
}

function sanitizeTopicLocks_(raw) {
  var cfg = { mode: 'sequential', topics: { '2': 'auto', '3': 'auto', '4': 'auto', '5': 'auto' } };
  if (!raw || typeof raw !== 'object') return cfg;
  if (raw.mode === 'open' || raw.mode === 'sequential') cfg.mode = raw.mode;
  var t = raw.topics || {};
  ['2', '3', '4', '5'].forEach(function(k) {
    var v = String(t[k] || 'auto').toLowerCase();
    if (v === 'unlocked' || v === 'locked' || v === 'auto') cfg.topics[k] = v;
  });
  return cfg;
}

function getTopicLocks_() {
  try {
    var raw = PropertiesService.getScriptProperties().getProperty(TOPIC_LOCKS_PROP);
    if (raw) return sanitizeTopicLocks_(JSON.parse(raw));
  } catch (e) {}
  return sanitizeTopicLocks_(null);
}

function toMyTs_(val) {
  if (val === null || val === undefined || val === '') return '';
  if (Object.prototype.toString.call(val) === '[object Date]') {
    return isNaN(val.getTime()) ? '' : Utilities.formatDate(val, 'Asia/Kuala_Lumpur', 'yyyy-MM-dd HH:mm:ss');
  }
  var s = String(val).trim();
  if (!s) return '';
  if (/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2})?$/.test(s)) return s.replace('T', ' ');
  var ms = Date.parse(s);
  if (!isNaN(ms)) return Utilities.formatDate(new Date(ms), 'Asia/Kuala_Lumpur', 'yyyy-MM-dd HH:mm:ss');
  return s;
}

function sanitizeNotifPrefs_(raw) {
  var obj = raw;
  if (typeof raw === 'string') {
    var trimmed = raw.trim();
    if (!trimmed) return { read: [], deleted: [] };
    try { obj = JSON.parse(trimmed); } catch (e) { return { read: [], deleted: [] }; }
  }
  if (!obj || typeof obj !== 'object') return { read: [], deleted: [] };
  var readMap = {};
  var delMap = {};
  var readOut = [];
  var delOut = [];
  var idRe = /^[A-Za-z0-9_-]{1,64}$/;
  var rawRead = Array.isArray(obj.read) ? obj.read : [];
  var rawDel = Array.isArray(obj.deleted) ? obj.deleted : [];
  for (var i = 0; i < rawRead.length && readOut.length < 100; i++) {
    var rid = String(rawRead[i] || '').trim();
    if (idRe.test(rid) && !readMap[rid]) {
      readMap[rid] = true;
      readOut.push(rid);
    }
  }
  for (var j = 0; j < rawDel.length && delOut.length < 100; j++) {
    var did = String(rawDel[j] || '').trim();
    if (idRe.test(did) && !delMap[did]) {
      delMap[did] = true;
      delOut.push(did);
      if (!readMap[did] && readOut.length < 100) {
        readMap[did] = true;
        readOut.push(did);
      }
    }
  }
  return { read: readOut, deleted: delOut };
}

function mergeNotifPrefs_(existingRaw, incomingRaw) {
  var a = sanitizeNotifPrefs_(existingRaw);
  var b = sanitizeNotifPrefs_(incomingRaw);
  return sanitizeNotifPrefs_({
    read: a.read.concat(b.read),
    deleted: a.deleted.concat(b.deleted)
  });
}

function doGet(e) {
  try {
    var s = getSheets_();
    var action = (e && e.parameter && e.parameter.action) ? String(e.parameter.action) : '';
    var matricParam = (e && e.parameter && e.parameter.matric) ? String(e.parameter.matric).trim().toUpperCase() : '';

    if (action === 'verify_code') {
      return out_(checkCode_(s.c, e.parameter.code, s.sess));
    }

    if (action === 'get_notif_state') {
      var nfId = String((e && e.parameter && (e.parameter.identifier || e.parameter.email || e.parameter.matric)) || '').trim();
      if (!nfId) return out_({ ok: false, error: 'Missing identifier.' });
      var nfUser = findUser_(s.u, nfId);
      if (!nfUser) return out_({ ok: true, notifState: { read: [], deleted: [] } });
      return out_({ ok: true, notifState: sanitizeNotifPrefs_(nfUser.row[12]) });
    }

    if (action === 'get_settings') {
      var st11 = getTutorialEffectiveStatus_('1.1', s.sess);
      var st21 = getTutorialEffectiveStatus_('2.1', s.sess);
      var st31 = getTutorialEffectiveStatus_('3.1', s.sess);
      var st41 = getTutorialEffectiveStatus_('4.1', s.sess);
      return out_({
        ok: true,
        idle_logout_min: getIdleMin_(),
        topic_locks: getTopicLocks_(),
        tutorial_1_1_enabled: st11.open,
        tutorial_2_1_enabled: st21.open,
        tutorial_3_1_enabled: st31.open,
        tutorial_4_1_enabled: st41.open,
        tutorial_schedules: { '1.1': st11, '2.1': st21, '3.1': st31, '4.1': st41 },
        active_sessions: listAllSessions_(s.sess),
        diagnostic_1_enabled: isTutorialEnabled_('diagnostic_1'),
        chatbot_ai_enabled: !!String(PropertiesService.getScriptProperties().getProperty(GEMINI_KEY_PROP) || '').trim()
      });
    }

    if (action === 'list_diagnostics') {
      if (!sessionUser_(s.u, e.parameter.token, ['staff', 'admin'])) return denied_('Staff or Admin');
      var dRows = s.d.getDataRange().getValues();
      var diagnostics = [];
      for (var di = 1; di < dRows.length; di++) {
        diagnostics.push({
          timestamp: toMyTs_(dRows[di][0]),
          matric: dRows[di][1],
          name: dRows[di][2],
          studentClass: dRows[di][3],
          score: dRows[di][4],
          payloadJson: dRows[di][5]
        });
      }
      return out_({ ok: true, diagnostics: diagnostics });
    }

    if (action === 'list_chatbot_logs') {
      if (!sessionUser_(s.u, e.parameter.token, ['staff', 'admin'])) return denied_('Staff or Admin');
      var cbRows = s.chat.getDataRange().getValues();
      var chatbotLogs = [];
      var cbStart = Math.max(1, cbRows.length - 500);
      for (var ci = cbRows.length - 1; ci >= cbStart; ci--) {
        chatbotLogs.push({
          timestamp: toMyTs_(cbRows[ci][0]),
          email: cbRows[ci][1],
          name: cbRows[ci][2],
          matric: cbRows[ci][3],
          studentClass: cbRows[ci][4],
          page: cbRows[ci][5],
          question: cbRows[ci][6],
          botReply: cbRows[ci][7],
          status: cbRows[ci][8],
          matchedTopic: cbRows[ci][9]
        });
      }
      return out_({ ok: true, chatbotLogs: chatbotLogs });
    }

    if (action === 'list') {
      if (!sessionUser_(s.u, e.parameter.token, ['staff', 'admin'])) return denied_('Staff or Admin');
      var uRows = s.u.getDataRange().getValues();
      var rRows = s.r.getDataRange().getValues();
      var cRows = s.c.getDataRange().getValues();

      var students = [];
      for (var i = 1; i < uRows.length; i++) {
        students.push({
          email: uRows[i][0],
          role: uRows[i][3],
          name: uRows[i][4],
          matric: uRows[i][5],
          studentClass: uRows[i][6],
          status: uRows[i][8],
          registeredAt: toMyTs_(uRows[i][9]),
          lastActive: toMyTs_(uRows[i][10]),
          accessCode: uRows[i][11]
        });
      }

      var records = [];
      for (var j = 1; j < rRows.length; j++) {
        records.push({
          timestamp: toMyTs_(rRows[j][0]),
          matric: rRows[j][1],
          name: rRows[j][2],
          studentClass: rRows[j][3],
          topic: rRows[j][4],
          progress: rRows[j][5],
          score: rRows[j][6]
        });
      }

      var codes = [];
      for (var k = 1; k < cRows.length; k++) {
        var rawCodeExp = cRows[k][2];
        var codeExpStr = (Object.prototype.toString.call(rawCodeExp) === '[object Date]')
          ? (isNaN(rawCodeExp.getTime()) ? '' : rawCodeExp.toISOString())
          : String(rawCodeExp || '');
        codes.push({
          code: String(cRows[k][0] || '').trim(),
          label: String(cRows[k][1] || '').trim(),
          expires_at: codeExpStr,
          status: String(cRows[k][3] || 'active').trim().toLowerCase(),
          created_at: cRows[k][4] ? String(cRows[k][4]) : '',
          session_code: String(cRows[k][5] || '').trim()
        });
      }

      var sessions = listAllSessions_(s.sess);

      var cbAll = s.chat.getDataRange().getValues();
      var chatbotLogs = [];
      var cbStartIdx = Math.max(1, cbAll.length - 300);
      for (var cbi = cbAll.length - 1; cbi >= cbStartIdx; cbi--) {
        chatbotLogs.push({
          timestamp: toMyTs_(cbAll[cbi][0]),
          email: cbAll[cbi][1],
          name: cbAll[cbi][2],
          matric: cbAll[cbi][3],
          studentClass: cbAll[cbi][4],
          page: cbAll[cbi][5],
          question: cbAll[cbi][6],
          botReply: cbAll[cbi][7],
          status: cbAll[cbi][8],
          matchedTopic: cbAll[cbi][9]
        });
      }

      var llAll = s.loginLogs.getDataRange().getValues();
      var loginLogs = [];
      var llStartIdx = Math.max(1, llAll.length - 300);
      for (var lli = llAll.length - 1; lli >= llStartIdx; lli--) {
        loginLogs.push({
          timestamp: toMyTs_(llAll[lli][0]),
          action: llAll[lli][1],
          identifier: llAll[lli][2],
          status: llAll[lli][3],
          reason: llAll[lli][4],
          matchedName: llAll[lli][5],
          matchedClass: llAll[lli][6],
          role: llAll[lli][7]
        });
      }

      return out_({ ok: true, students: students, users: students, records: records, codes: codes, sessions: sessions, chatbotLogs: chatbotLogs, loginLogs: loginLogs });
    }

    if (matricParam) {
      if (!sessionUser_(s.u, e.parameter.token, ['staff', 'admin'])) return denied_('Staff or Admin');
      var found = findUser_(s.u, matricParam);
      var rRows2 = s.r.getDataRange().getValues();
      var myRecords = [];
      for (var m = 1; m < rRows2.length; m++) {
        if (String(rRows2[m][1]).trim().toUpperCase() === matricParam) {
          myRecords.push({
            timestamp: toMyTs_(rRows2[m][0]), topic: rRows2[m][4], progress: rRows2[m][5], score: rRows2[m][6]
          });
        }
      }
      if (found) {
        return out_({
          ok: true,
          found: true,
          student: { email: found.row[0], name: found.row[4], matric: found.row[5], studentClass: found.row[6] },
          records: myRecords
        });
      }
      return out_({ ok: true, found: false, records: [] });
    }

    return out_({ ok: true, service: 'DJJ20263 3-Layer Auth & Email TAC API Ready' });
  } catch (err) {
    return out_({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  try {
    var b = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var act = String(b.action || '').trim();
    var s = getSheets_();
    var nowIso = new Date().toISOString();
    var nowMy = Utilities.formatDate(new Date(), 'Asia/Kuala_Lumpur', 'yyyy-MM-dd HH:mm:ss');

    if (act === 'verify_code') {
      return out_(checkCode_(s.c, b.code || b.access_code, s.sess));
    }

    if (act === 'request_tac') {
      var email = String(b.email || '').trim().toLowerCase();
      var matric = String(b.matric || '').trim().toUpperCase();
      var reqId = matric ? (matric + ' / ' + email) : email;
      if (matric.length < 4) {
        logAuthAttempt_(s.loginLogs, nowMy, 'register_tac', reqId, 'FAILED', 'Invalid matric number (< 4 chars)', null);
        return out_({ ok: false, error: 'Please enter a valid Student Matric Number.' });
      }
      var cc = checkCode_(s.c, b.access_code, s.sess);
      if (!cc.ok) {
        logAuthAttempt_(s.loginLogs, nowMy, 'register_tac', reqId, 'FAILED', cc.error, null);
        return out_(cc);
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        logAuthAttempt_(s.loginLogs, nowMy, 'register_tac', reqId, 'FAILED', 'Invalid email format', null);
        return out_({ ok: false, error: 'Invalid email address.' });
      }
      var exReg = findUser_(s.u, email) || findUser_(s.u, matric);
      if (exReg) {
        logAuthAttempt_(s.loginLogs, nowMy, 'register_tac', reqId, 'FAILED', 'Already registered (duplicate email/matric)', exReg.row);
        return out_({ ok: false, error: 'Email or Matric Number is already registered. Please Login or Reset Password.' });
      }
      var tac = String(Math.floor(100000 + Math.random() * 900000));
      var expIso = new Date(Date.now() + TAC_EXPIRY_MIN * 60000).toISOString();
      s.t.appendRow([email, tac, 'register', expIso, 'FALSE', nowIso]);
      MailApp.sendEmail({
        to: email,
        subject: '[' + COURSE_TITLE + '] 6-Digit Registration TAC: ' + tac,
        body: 'Your 6-digit registration TAC code is: ' + tac + '\nValid for ' + TAC_EXPIRY_MIN + ' minutes (single-use).\n\nDepartment of Mechanical Engineering, Politeknik Merlimau Melaka.'
      });
      logAuthAttempt_(s.loginLogs, nowMy, 'register_tac', reqId, 'SUCCESS', '6-digit TAC sent', null);
      return out_({ ok: true, message: '6-digit TAC sent to ' + email + ' (valid ' + TAC_EXPIRY_MIN + ' min).' });
    }

    if (act === 'verify_register' || act === 'register') {
      var rEmail = String(b.email || '').trim().toLowerCase();
      var rTac = String(b.tac || '').trim();
      var rPw = String(b.password || '');
      var rName = String(b.name || '').trim().toUpperCase();
      var rMatric = String(b.matric || '').trim().toUpperCase();
      var rCls = normalizeStudentClass_(b.student_class || b.studentClass);
      var rCode = String(b.access_code || b.accessCode || '').trim().toUpperCase();
      var vRegId = rMatric ? (rMatric + ' / ' + rEmail) : rEmail;
      if (!rEmail || !rTac || !rName || !rMatric || !rCls || !rCode || rPw.length < 6) {
        logAuthAttempt_(s.loginLogs, nowMy, 'register', vRegId, 'FAILED', 'Incomplete registration fields or password < 6 chars', null);
        return out_({ ok: false, error: 'All fields required (password min 6 characters).' });
      }
      var cc2 = checkCode_(s.c, rCode, s.sess);
      if (!cc2.ok) {
        logAuthAttempt_(s.loginLogs, nowMy, 'register', vRegId, 'FAILED', cc2.error, null);
        return out_(cc2);
      }
      var dupU = findUser_(s.u, rEmail);
      if (dupU) {
        var dupCreated = new Date(dupU.row[9]).getTime();
        var sameMatric = normId_(dupU.row[5]) === normId_(rMatric);
        if (sameMatric && !isNaN(dupCreated) && (Date.now() - dupCreated) < 15 * 60000) {
          logAuthAttempt_(s.loginLogs, nowMy, 'register', vRegId, 'FAILED', 'Repeat submit: account was created minutes ago (please login)', dupU.row);
          return out_({ ok: false, error: 'Your account was already registered a few minutes ago. Please Login with the password you just set.' });
        }
        logAuthAttempt_(s.loginLogs, nowMy, 'register', vRegId, 'FAILED', 'Email already registered', dupU.row);
        return out_({ ok: false, error: 'Email already registered.' });
      }
      var dupM = findUser_(s.u, rMatric);
      if (dupM) {
        logAuthAttempt_(s.loginLogs, nowMy, 'register', vRegId, 'FAILED', 'Matric already registered (different email)', dupM.row);
        return out_({ ok: false, error: 'Matric Number already registered with another email. Please Login or Reset Password.' });
      }
      var tc = checkTac_(s.t, rEmail, rTac, 'register');
      if (!tc.ok) {
        logAuthAttempt_(s.loginLogs, nowMy, 'register', vRegId, 'FAILED', tc.error, null);
        return out_(tc);
      }
      s.t.getRange(tc.rowIndex, 5).setValue('TRUE');
      var salt = Utilities.getUuid().slice(0, 12);
      var newRow = [rEmail, hashPw_(rPw, salt), salt, 'student', rName, rMatric, rCls, 'TRUE', 'active', nowIso, nowIso, rCode];
      s.u.appendRow(newRow);
      logAuthAttempt_(s.loginLogs, nowMy, 'register', vRegId, 'SUCCESS', 'New student account registered (' + rCode + ')', newRow);
      return out_({
        ok: true,
        user: { email: rEmail, role: 'student', name: rName, matric: rMatric, studentClass: rCls }
      });
    }

    if (act === 'login') {
      var idf = String(b.identifier || b.email || '').trim();
      var pw = String(b.password || '');
      if (/^[0-9]{6}$/.test(idf)) {
        logAuthAttempt_(s.loginLogs, nowMy, 'login', idf, 'FAILED', 'TAC code typed as login ID (user error)', null);
        return out_({ ok: false, error: 'That looks like a 6-digit TAC code. Log in with your registered Email or Matric Number and your password.' });
      }
      var found = findUser_(s.u, idf);
      if (!found) {
        logAuthAttempt_(s.loginLogs, nowMy, 'login', idf, 'FAILED', 'Account not found (not registered)', null);
        return out_({ ok: false, error: 'Account not found. Please register first.' });
      }
      if (String(found.row[8]).toLowerCase() !== 'active') {
        logAuthAttempt_(s.loginLogs, nowMy, 'login', idf, 'FAILED', 'Account suspended', found.row);
        return out_({ ok: false, error: 'Account suspended. Contact lecturer.' });
      }
      var storedSalt = String(found.row[2]);
      var storedHash = String(found.row[1]);
      var okPw = (storedSalt === 'DIRECT_SHA256') ? (sha256Hex_(pw) === storedHash) : (hashPw_(pw, storedSalt) === storedHash);
      if (!okPw) {
        logAuthAttempt_(s.loginLogs, nowMy, 'login', idf, 'FAILED', 'Incorrect password', found.row);
        return out_({ ok: false, error: 'Incorrect password.' });
      }
      var loginRole = String(found.row[3]).toLowerCase();
      var isStaffLogin = (loginRole.indexOf('staff') !== -1 || loginRole.indexOf('admin') !== -1);
      var batchInfo = { ok: true, sessionCode: '', sessionEndDate: '' };
      if (!isStaffLogin) {
        batchInfo = checkBatchSessionAccess_(s, found.row[11]);
        if (!batchInfo.ok) {
          logAuthAttempt_(s.loginLogs, nowMy, 'login', idf, 'FAILED', batchInfo.error, found.row);
          return out_({ ok: false, expired: true, error: batchInfo.error });
        }
      }
      s.u.getRange(found.rowIndex, 11).setValue(nowMy);
      var sessToken = isStaffLogin ? issueSession_(found.row) : '';
      logAuthAttempt_(s.loginLogs, nowMy, 'login', idf, 'SUCCESS', 'Login OK', found.row);
      return out_({
        ok: true,
        token: sessToken,
        user: {
          email: found.row[0],
          role: String(found.row[3]),
          name: String(found.row[4]),
          matric: String(found.row[5]),
          studentClass: String(found.row[6]),
          sessionCode: batchInfo.sessionCode || '',
          sessionEndDate: batchInfo.sessionEndDate || '',
          notifState: sanitizeNotifPrefs_(found.row[12])
        }
      });
    }

    if (act === 'save_notif_state') {
      var snId = String(b.email || b.matric || b.identifier || '').trim();
      if (!snId) return out_({ ok: false, error: 'Missing user identifier.' });
      var snUser = findUser_(s.u, snId);
      if (!snUser && b.matric) snUser = findUser_(s.u, String(b.matric).trim());
      if (!snUser) return out_({ ok: false, error: 'User not found.' });
      var mergedNotifs = mergeNotifPrefs_(snUser.row[12], { read: b.read, deleted: b.deleted });
      s.u.getRange(snUser.rowIndex, 13).setNumberFormat('@').setValue(JSON.stringify(mergedNotifs));
      return out_({ ok: true, notifState: mergedNotifs });
    }

    if (act === 'request_reset_tac') {
      var resEmail = String(b.email || '').trim().toLowerCase();
      var fu = findUser_(s.u, resEmail);
      if (!fu) {
        logAuthAttempt_(s.loginLogs, nowMy, 'reset_tac', resEmail, 'FAILED', 'Email not found in registered users', null);
        return out_({ ok: false, error: 'Email not found in registered users.' });
      }
      var rtac = String(Math.floor(100000 + Math.random() * 900000));
      var rexp = new Date(Date.now() + TAC_EXPIRY_MIN * 60000).toISOString();
      s.t.appendRow([String(fu.row[0]).toLowerCase(), rtac, 'reset', rexp, 'FALSE', nowIso]);
      MailApp.sendEmail({
        to: String(fu.row[0]),
        subject: '[' + COURSE_TITLE + '] Password Reset TAC: ' + rtac,
        body: 'Your 6-digit password reset TAC is: ' + rtac + '\nValid for ' + TAC_EXPIRY_MIN + ' minutes.\n\nIf you did not request this, ignore this email.'
      });
      logAuthAttempt_(s.loginLogs, nowMy, 'reset_tac', resEmail, 'SUCCESS', 'Reset TAC sent', fu.row);
      return out_({ ok: true, message: '6-digit Reset TAC sent to ' + fu.row[0] + '.' });
    }

    if (act === 'verify_reset_password' || act === 'reset_password') {
      var vrEmail = String(b.email || '').trim().toLowerCase();
      var vrTac = String(b.tac || '').trim();
      var newPw = String(b.new_password || b.password || '');
      if (newPw.length < 6) {
        logAuthAttempt_(s.loginLogs, nowMy, 'reset_password', vrEmail, 'FAILED', 'New password < 6 chars', null);
        return out_({ ok: false, error: 'New password must be at least 6 characters.' });
      }
      var fu2 = findUser_(s.u, vrEmail);
      if (!fu2) {
        logAuthAttempt_(s.loginLogs, nowMy, 'reset_password', vrEmail, 'FAILED', 'Account not found', null);
        return out_({ ok: false, error: 'Account not found.' });
      }
      var vtc = checkTac_(s.t, String(fu2.row[0]).toLowerCase(), vrTac, 'reset');
      if (!vtc.ok) {
        logAuthAttempt_(s.loginLogs, nowMy, 'reset_password', vrEmail, 'FAILED', vtc.error, fu2.row);
        return out_(vtc);
      }
      s.t.getRange(vtc.rowIndex, 5).setValue('TRUE');
      var nsalt = Utilities.getUuid().slice(0, 12);
      s.u.getRange(fu2.rowIndex, 2).setValue(hashPw_(newPw, nsalt));
      s.u.getRange(fu2.rowIndex, 3).setValue(nsalt);
      logAuthAttempt_(s.loginLogs, nowMy, 'reset_password', vrEmail, 'SUCCESS', 'Password updated via TAC', fu2.row);
      return out_({ ok: true, message: 'Password reset successful! You may now log in.' });
    }

    if (act === 'admin_list_sessions') {
      if (!sessionUser_(s.u, b.token, ['staff', 'admin'])) return denied_('Staff or Admin');
      return out_({ ok: true, sessions: listAllSessions_(s.sess) });
    }

    if (act === 'admin_create_session' || act === 'admin_edit_session' || act === 'admin_save_session') {
      if (!sessionUser_(s.u, b.token, ['admin'])) return denied_('Admin');
      var rawOrigSc = String(b.original_session_code || '').trim();
      var sc = normalizeSessionCode_(b.session_code);
      var sl = String(b.label || sc).trim() || sc;
      var sd = toYmd_(b.start_date);
      var ed = toYmd_(b.end_date);
      var st = String(b.status || 'active').trim().toLowerCase() === 'closed' ? 'closed' : 'active';
      var tc = normalizeTargetClasses_(b.target_classes);

      if (!sc) return out_({ ok: false, error: 'Valid Session Code is required (letters, numbers, hyphens, or underscores).' });
      if (!/^\d{4}-\d{2}-\d{2}$/.test(sd) || !/^\d{4}-\d{2}-\d{2}$/.test(ed)) {
        return out_({ ok: false, error: 'Valid Start Date and End Date (YYYY-MM-DD) are required.' });
      }
      if (sd > ed) return out_({ ok: false, error: 'Start Date cannot be later than End Date.' });

      var targetRowObj = null;
      if (act === 'admin_edit_session' || rawOrigSc) {
        targetRowObj = findSessionRow_(s.sess, rawOrigSc || sc);
        if (!targetRowObj && act === 'admin_edit_session') {
          return out_({ ok: false, error: 'Original Academic Session not found: ' + (rawOrigSc || sc) });
        }
        var dupSess = findSessionRow_(s.sess, sc);
        if (dupSess && targetRowObj && dupSess.rowIndex !== targetRowObj.rowIndex) {
          return out_({ ok: false, error: 'Another Academic Session already uses code "' + sc + '".' });
        }
      } else if (act === 'admin_create_session') {
        if (findSessionRow_(s.sess, sc)) {
          return out_({ ok: false, error: 'Session Code "' + sc + '" already exists. Click Edit on the row to modify it.' });
        }
      } else {
        targetRowObj = findSessionRow_(s.sess, sc);
      }

      var oldRawUpper = targetRowObj ? String(targetRowObj.row[0] || '').trim().toUpperCase() : '';
      var oldNorm = targetRowObj ? normalizeSessionCode_(targetRowObj.row[0]) : '';

      if (targetRowObj) {
        var rIdx = targetRowObj.rowIndex;
        var prevCreated = targetRowObj.row[5] ? String(targetRowObj.row[5]) : nowIso;
        s.sess.getRange(rIdx, 3, 1, 2).setNumberFormat('@');
        s.sess.getRange(rIdx, 1, 1, 7).setValues([[sc, sl, sd, ed, st, prevCreated, tc]]);
        s.sess.getRange(rIdx, 3, 1, 2).setNumberFormat('@');
      } else {
        var newSessRow = s.sess.getLastRow() + 1;
        s.sess.getRange(newSessRow, 3, 1, 2).setNumberFormat('@');
        s.sess.getRange(newSessRow, 1, 1, 7).setValues([[sc, sl, sd, ed, st, nowIso, tc]]);
        s.sess.getRange(newSessRow, 3, 1, 2).setNumberFormat('@');
      }

      var cascadedCodes = 0;
      var cascadedUsers = 0;
      var isRenamed = targetRowObj && ((oldRawUpper && oldRawUpper !== sc) || (oldNorm && oldNorm !== sc));

      var acRows = s.c.getDataRange().getValues();
      var syncExp = ed + 'T23:59:59+08:00';
      for (var aci = 1; aci < acRows.length; aci++) {
        var rowScRaw = String(acRows[aci][5] || '').trim().toUpperCase();
        var rowScNorm = normalizeSessionCode_(acRows[aci][5]);
        var matchesOld = isRenamed && ((oldRawUpper && rowScRaw === oldRawUpper) || (oldNorm && rowScNorm === oldNorm));
        var matchesNew = (rowScRaw === sc || rowScNorm === sc);
        if (matchesOld || matchesNew) {
          if (matchesOld && rowScRaw !== sc) {
            s.c.getRange(aci + 1, 6).setValue(sc);
            cascadedCodes++;
          }
          s.c.getRange(aci + 1, 3).setNumberFormat('@').setValue(syncExp);
          if (st !== 'active') s.c.getRange(aci + 1, 4).setValue('disabled');
        }
      }

      if (isRenamed) {
        var uRowsRen = s.u.getDataRange().getValues();
        for (var uri = 1; uri < uRowsRen.length; uri++) {
          var uRoleLow = String(uRowsRen[uri][3] || 'student').toLowerCase();
          if (uRoleLow.indexOf('admin') !== -1 || uRoleLow.indexOf('staff') !== -1) continue;
          var uAcRaw = String(uRowsRen[uri][11] || '').trim().toUpperCase();
          var uAcNorm = normalizeSessionCode_(uRowsRen[uri][11]);
          if ((oldRawUpper && uAcRaw === oldRawUpper) || (oldNorm && uAcNorm === oldNorm)) {
            s.u.getRange(uri + 1, 12).setValue(sc);
            cascadedUsers++;
          }
        }
      }

      return out_({
        ok: true,
        session_code: sc,
        label: sl,
        start_date: sd,
        end_date: ed,
        status: st,
        target_classes: tc,
        cascadedCodes: cascadedCodes,
        cascadedUsers: cascadedUsers
      });
    }

    if (act === 'admin_remove_session' || act === 'admin_delete_session') {
      if (!sessionUser_(s.u, b.token, ['admin'])) return denied_('Admin');
      var delScReq = String(b.session_code || '').trim();
      var delSessObj = findSessionRow_(s.sess, delScReq);
      if (!delSessObj) return out_({ ok: false, error: 'Academic Session not found.' });

      var delRaw = String(delSessObj.row[0] || '').trim().toUpperCase();
      var delNorm = normalizeSessionCode_(delSessObj.row[0]);
      var unlinkedCodes = 0;
      var unlinkedUsers = 0;

      var cRowsDel = s.c.getDataRange().getValues();
      for (var cdi = 1; cdi < cRowsDel.length; cdi++) {
        var cScRaw = String(cRowsDel[cdi][5] || '').trim().toUpperCase();
        var cScNorm = normalizeSessionCode_(cRowsDel[cdi][5]);
        if ((delRaw && cScRaw === delRaw) || (delNorm && cScNorm === delNorm)) {
          s.c.getRange(cdi + 1, 6).setValue('');
          unlinkedCodes++;
        }
      }

      var uRowsDel = s.u.getDataRange().getValues();
      for (var udi = 1; udi < uRowsDel.length; udi++) {
        var udRole = String(uRowsDel[udi][3] || 'student').toLowerCase();
        if (udRole.indexOf('admin') !== -1 || udRole.indexOf('staff') !== -1) continue;
        var uScRaw = String(uRowsDel[udi][11] || '').trim().toUpperCase();
        var uScNorm = normalizeSessionCode_(uRowsDel[udi][11]);
        if ((delRaw && uScRaw === delRaw) || (delNorm && uScNorm === delNorm)) {
          s.u.getRange(udi + 1, 12).setValue('');
          unlinkedUsers++;
        }
      }

      s.sess.deleteRow(delSessObj.rowIndex);
      return out_({
        ok: true,
        deleted: delNorm || delRaw,
        unlinkedCodes: unlinkedCodes,
        unlinkedUsers: unlinkedUsers
      });
    }

    if (act === 'admin_assign_all_session' || act === 'admin_assign_existing_to_session') {
      if (!sessionUser_(s.u, b.token, ['admin'])) return denied_('Admin');
      var reqSc = normalizeSessionCode_(b.session_code);
      if (!reqSc) return out_({ ok: false, error: 'Session Code is required.' });

      var exS = findSessionRow_(s.sess, b.session_code);
      if (!exS) {
        var fallbackSd = toYmd_(b.start_date);
        var fallbackEd = toYmd_(b.end_date);
        if (/^\d{4}-\d{2}-\d{2}$/.test(fallbackSd) && /^\d{4}-\d{2}-\d{2}$/.test(fallbackEd) && fallbackSd <= fallbackEd) {
          var fallbackLbl = String(b.label || reqSc).trim() || reqSc;
          var fallbackTc = normalizeTargetClasses_(b.target_classes);
          var insIdx = s.sess.getLastRow() + 1;
          s.sess.getRange(insIdx, 3, 1, 2).setNumberFormat('@');
          s.sess.getRange(insIdx, 1, 1, 7).setValues([[reqSc, fallbackLbl, fallbackSd, fallbackEd, 'active', nowIso, fallbackTc]]);
          exS = findSessionRow_(s.sess, reqSc);
        } else {
          return out_({ ok: false, error: 'Academic Session "' + reqSc + '" not found. Please save the session first.' });
        }
      }

      var targetSc = normalizeSessionCode_(exS.row[0]) || reqSc;
      var rawStoredSc = String(exS.row[0] || '').trim().toUpperCase();
      if (rawStoredSc !== targetSc) {
        s.sess.getRange(exS.rowIndex, 1).setValue(targetSc);
      }
      var sessEndYmd = toYmd_(exS.row[3]);
      var targetClasses = normalizeTargetClasses_(
        typeof b.target_classes !== 'undefined' && b.target_classes !== null && String(b.target_classes).trim() !== ''
          ? b.target_classes
          : exS.row[6]
      );
      var classFilter = targetClasses === 'ALL' ? null : targetClasses.split(',');
      var overwrite = (b.overwrite !== false);

      var assignedStudents = 0;
      var alreadyInSession = 0;
      var skippedUnassignedMode = 0;
      var uAll = s.u.getDataRange().getValues();
      for (var uiA = 1; uiA < uAll.length; uiA++) {
        var rLow = String(uAll[uiA][3] || 'student').toLowerCase();
        var curAcRaw = String(uAll[uiA][11] || '').trim().toUpperCase();
        if (rLow.indexOf('admin') !== -1 || rLow.indexOf('staff') !== -1 || curAcRaw === 'ADMIN' || curAcRaw === 'STAFF') continue;

        var stuCls = normalizeStudentClass_(uAll[uiA][6]);
        if (classFilter && classFilter.indexOf(stuCls) === -1) continue;

        var curAcNorm = normalizeSessionCode_(curAcRaw);
        if (curAcRaw === targetSc || (curAcNorm && curAcNorm === targetSc) || (rawStoredSc && curAcRaw === rawStoredSc)) {
          if (curAcRaw !== targetSc) {
            s.u.getRange(uiA + 1, 12).setValue(targetSc);
          }
          alreadyInSession++;
          continue;
        }
        if (!overwrite && curAcRaw !== '') {
          skippedUnassignedMode++;
          continue;
        }
        s.u.getRange(uiA + 1, 12).setValue(targetSc);
        assignedStudents++;
      }

      var updatedCodes = 0;
      if (targetClasses === 'ALL' && (b.link_unlinked_codes || act === 'admin_assign_existing_to_session')) {
        var cAll = s.c.getDataRange().getValues();
        var syncExpA = (/^\d{4}-\d{2}-\d{2}$/.test(sessEndYmd) ? (sessEndYmd + 'T23:59:59+08:00') : '');
        for (var ciA = 1; ciA < cAll.length; ciA++) {
          var curSess = String(cAll[ciA][5] || '').trim();
          if (!curSess) {
            if (syncExpA) s.c.getRange(ciA + 1, 3).setNumberFormat('@').setValue(syncExpA);
            s.c.getRange(ciA + 1, 6).setValue(targetSc);
            updatedCodes++;
          }
        }
      }

      var summaryParts = ['Assigned ' + assignedStudents + ' student(s) to ' + targetSc];
      if (alreadyInSession > 0) summaryParts.push('(' + alreadyInSession + ' already in ' + targetSc + ')');
      if (skippedUnassignedMode > 0) summaryParts.push('[' + skippedUnassignedMode + ' existing assignment(s) kept]');
      summaryParts.push('- Target: ' + (targetClasses === 'ALL' ? 'ALL CLASSES' : targetClasses));

      return out_({
        ok: true,
        session_code: targetSc,
        target_classes: targetClasses,
        overwrite: overwrite,
        assigned: assignedStudents,
        updatedStudents: assignedStudents,
        alreadyInSession: alreadyInSession,
        updatedCodes: updatedCodes,
        message: summaryParts.join(' ')
      });
    }

    if (act === 'admin_toggle_session') {
      if (!sessionUser_(s.u, b.token, ['admin'])) return denied_('Admin');
      var tsc = String(b.session_code || '').trim();
      var tsObj = findSessionRow_(s.sess, tsc);
      if (!tsObj) return out_({ ok: false, error: 'Academic Session not found.' });
      var nextSt = String(b.status || (String(tsObj.row[4]).toLowerCase() === 'active' ? 'closed' : 'active')).toLowerCase() === 'closed' ? 'closed' : 'active';
      var canonSc = normalizeSessionCode_(tsObj.row[0]) || String(tsObj.row[0]).trim().toUpperCase();
      s.sess.getRange(tsObj.rowIndex, 5).setValue(nextSt);
      return out_({ ok: true, session_code: canonSc, status: nextSt });
    }

    if (act === 'create_code' || act === 'admin_create_access_code' || act === 'admin_edit_access_code') {
      if (!sessionUser_(s.u, b.token, ['staff', 'admin'])) return denied_('Staff or Admin');
      var newCode = String(b.code || '').trim().toUpperCase();
      var origCode = String(b.original_code || '').trim().toUpperCase();
      var label = String(b.label || 'DJJ20263 Class').trim();
      var linkedSession = b.session_code ? normalizeSessionCode_(b.session_code) : '';
      var codeStatus = String(b.status || 'active').trim().toLowerCase() === 'disabled' ? 'disabled' : 'active';
      if (!newCode) return out_({ ok: false, error: 'Access Code cannot be empty.' });

      var expStr = '';
      if (b.expires_at) {
        var parsedExp = new Date(b.expires_at);
        if (isNaN(parsedExp.getTime())) return out_({ ok: false, error: 'Invalid Expiry Date & Time.' });
        expStr = parsedExp.toISOString();
      }
      if (linkedSession) {
        var sRef = findSessionRow_(s.sess, linkedSession);
        if (sRef) {
          linkedSession = normalizeSessionCode_(sRef.row[0]) || linkedSession;
          var refEndYmd = toYmd_(sRef.row[3]);
          if (refEndYmd && !expStr) {
            expStr = refEndYmd + 'T23:59:59+08:00';
          }
        }
      }
      if (!expStr) expStr = new Date(Date.now() + Number(b.hours || 24) * 3600000).toISOString();

      var cRows = s.c.getDataRange().getValues();
      if (act === 'admin_edit_access_code' || origCode) {
        var targetLookup = origCode || newCode;
        var origRowIdx = -1;
        var dupCodeIdx = -1;
        for (var ce = 1; ce < cRows.length; ce++) {
          var existingCode = String(cRows[ce][0] || '').trim().toUpperCase();
          if (existingCode === targetLookup && origRowIdx === -1) origRowIdx = ce + 1;
          if (existingCode === newCode && (ce + 1) !== origRowIdx) dupCodeIdx = ce + 1;
        }
        if (origRowIdx === -1) {
          return out_({ ok: false, error: 'Original Access Code not found: ' + targetLookup });
        }
        for (var ce2 = 1; ce2 < cRows.length; ce2++) {
          if ((ce2 + 1) !== origRowIdx && String(cRows[ce2][0] || '').trim().toUpperCase() === newCode) {
            return out_({ ok: false, error: 'Another Access Code already uses "' + newCode + '".' });
          }
        }
        var prevCodeCreated = cRows[origRowIdx - 1][4] ? String(cRows[origRowIdx - 1][4]) : nowMy;
        s.c.getRange(origRowIdx, 3).setNumberFormat('@');
        s.c.getRange(origRowIdx, 1, 1, 6).setValues([[newCode, label, expStr, codeStatus, prevCodeCreated, linkedSession]]);

        if (targetLookup !== newCode) {
          var uRowsCode = s.u.getDataRange().getValues();
          for (var uci = 1; uci < uRowsCode.length; uci++) {
            if (String(uRowsCode[uci][11] || '').trim().toUpperCase() === targetLookup) {
              s.u.getRange(uci + 1, 12).setValue(newCode);
            }
          }
        }
        return out_({ ok: true, code: newCode, label: label, expires_at: expStr, status: codeStatus, session_code: linkedSession, updated: true });
      }

      for (var c = 1; c < cRows.length; c++) {
        if (String(cRows[c][0]).trim().toUpperCase() === newCode) {
          if (act === 'admin_create_access_code') {
            return out_({ ok: false, error: 'Access Code "' + newCode + '" already exists. Click Edit on the row to modify it.' });
          }
          s.c.getRange(c + 1, 2).setValue(label);
          s.c.getRange(c + 1, 3).setNumberFormat('@').setValue(expStr);
          s.c.getRange(c + 1, 4).setValue(codeStatus);
          s.c.getRange(c + 1, 6).setValue(linkedSession);
          return out_({ ok: true, code: newCode, label: label, expires_at: expStr, status: codeStatus, session_code: linkedSession, updated: true });
        }
      }
      var newCodeRow = s.c.getLastRow() + 1;
      s.c.getRange(newCodeRow, 3).setNumberFormat('@');
      s.c.getRange(newCodeRow, 1, 1, 6).setValues([[newCode, label, expStr, codeStatus, nowMy, linkedSession]]);
      return out_({ ok: true, code: newCode, label: label, expires_at: expStr, status: codeStatus, session_code: linkedSession });
    }

    if (act === 'admin_remove_access_code' || act === 'admin_delete_access_code') {
      if (!sessionUser_(s.u, b.token, ['staff', 'admin'])) return denied_('Staff or Admin');
      var remCode = String(b.code || '').trim().toUpperCase();
      if (!remCode) return out_({ ok: false, error: 'Access Code is required.' });
      var remRows = s.c.getDataRange().getValues();
      for (var rci = 1; rci < remRows.length; rci++) {
        if (String(remRows[rci][0] || '').trim().toUpperCase() === remCode) {
          s.c.deleteRow(rci + 1);
          return out_({ ok: true, deleted: remCode });
        }
      }
      return out_({ ok: false, error: 'Access Code not found: ' + remCode });
    }

    if (act === 'toggle_code' || act === 'admin_toggle_access_code') {
      if (!sessionUser_(s.u, b.token, ['staff', 'admin'])) return denied_('Staff or Admin');
      var targetCode = String(b.code || '').trim().toUpperCase();
      var newStatus = String(b.status || 'disabled').trim().toLowerCase() === 'active' ? 'active' : 'disabled';
      var tRows = s.c.getDataRange().getValues();
      for (var tcIdx = 1; tcIdx < tRows.length; tcIdx++) {
        if (String(tRows[tcIdx][0]).trim().toUpperCase() === targetCode) {
          s.c.getRange(tcIdx + 1, 4).setValue(newStatus);
          return out_({ ok: true, code: targetCode, status: newStatus });
        }
      }
      return out_({ ok: false, error: 'Access Code not found.' });
    }

    if (act === 'admin_list_users') {
      if (!sessionUser_(s.u, b.token, ['staff', 'admin'])) return denied_('Staff or Admin');
      var uRowsA = s.u.getDataRange().getValues();
      var usersA = [];
      for (var ua = 1; ua < uRowsA.length; ua++) {
        usersA.push({
          email: uRowsA[ua][0], role: uRowsA[ua][3], name: uRowsA[ua][4],
          matric: uRowsA[ua][5], studentClass: uRowsA[ua][6], status: uRowsA[ua][8],
          registeredAt: toMyTs_(uRowsA[ua][9]), lastActive: toMyTs_(uRowsA[ua][10]), accessCode: uRowsA[ua][11]
        });
      }
      return out_({ ok: true, users: usersA, students: usersA });
    }

    if (act === 'admin_list_records') {
      if (!sessionUser_(s.u, b.token, ['staff', 'admin'])) return denied_('Staff or Admin');
      var rRowsA = s.r.getDataRange().getValues();
      var recsA = [];
      for (var ra = 1; ra < rRowsA.length; ra++) {
        recsA.push({
          timestamp: toMyTs_(rRowsA[ra][0]), matric: rRowsA[ra][1], name: rRowsA[ra][2],
          studentClass: rRowsA[ra][3], topic: rRowsA[ra][4], progress: rRowsA[ra][5], score: rRowsA[ra][6]
        });
      }
      return out_({ ok: true, records: recsA });
    }

    if (act === 'admin_list_access_codes') {
      if (!sessionUser_(s.u, b.token, ['staff', 'admin'])) return denied_('Staff or Admin');
      var cRowsA = s.c.getDataRange().getValues();
      var codesA = [];
      for (var ca = 1; ca < cRowsA.length; ca++) {
        var rawExpA = cRowsA[ca][2];
        var expStrA = (Object.prototype.toString.call(rawExpA) === '[object Date]')
          ? (isNaN(rawExpA.getTime()) ? '' : rawExpA.toISOString())
          : String(rawExpA || '');
        codesA.push({
          code: String(cRowsA[ca][0] || '').trim(),
          label: String(cRowsA[ca][1] || '').trim(),
          expires_at: expStrA,
          status: String(cRowsA[ca][3] || 'active').trim().toLowerCase(),
          created_at: cRowsA[ca][4] ? String(cRowsA[ca][4]) : '',
          session_code: String(cRowsA[ca][5] || '').trim()
        });
      }
      return out_({ ok: true, codes: codesA });
    }

    if (act === 'upload_diagnostic_scan') {
      var upMat = String(b.matric || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
      var upQid = String(b.qid || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
      var upB64 = String(b.image_b64 || '');
      if (!upMat || !upQid || !upB64) {
        return out_({ ok: false, error: 'Missing matric, qid, or image data.' });
      }
      if (upB64.length > 2500000) {
        return out_({ ok: false, error: 'Image too large after compression.' });
      }
      var rootName = 'DJJ20263_Diagnostic_Scans';
      var rootIt = DriveApp.getFoldersByName(rootName);
      var rootDir = rootIt.hasNext() ? rootIt.next() : DriveApp.createFolder(rootName);
      var subIt = rootDir.getFoldersByName(upMat);
      var subDir = subIt.hasNext() ? subIt.next() : rootDir.createFolder(upMat);
      var bytes = Utilities.base64Decode(upB64);
      var mime = String(b.mime_type || 'image/jpeg');
      var fName = upMat + '_' + upQid + '_' + Date.now() + '.jpg';
      var blob = Utilities.newBlob(bytes, mime, fName);
      var file = subDir.createFile(blob);
      try {
        file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      } catch (shareErr) {}
      var fid = file.getId();
      return out_({
        ok: true,
        fileId: fid,
        thumbUrl: 'https://drive.google.com/thumbnail?id=' + fid + '&sz=w1200',
        viewUrl: 'https://drive.google.com/file/d/' + fid + '/view'
      });
    }

    if (act === 'submit_diagnostic') {
      var dMat = String(b.matric || '').trim().toUpperCase();
      if (!dMat) return out_({ ok: false, error: 'Missing matric.' });
      var dName = String(b.name || '').trim().toUpperCase();
      var dCls = String(b.studentClass || '').trim().toUpperCase();
      var dScore = String(b.score || 'Submitted').trim();
      var dJson = String(b.payloadJson || '{}');
      var dAll = s.d.getDataRange().getValues();
      var updatedRow = -1;
      for (var dr = 1; dr < dAll.length; dr++) {
        if (String(dAll[dr][1]).trim().toUpperCase() === dMat) {
          updatedRow = dr + 1;
          break;
        }
      }
      if (updatedRow > 0) {
        s.d.getRange(updatedRow, 1, 1, 6).setValues([[nowMy, dMat, dName, dCls, dScore, dJson]]);
      } else {
        s.d.appendRow([nowMy, dMat, dName, dCls, dScore, dJson]);
      }
      s.r.appendRow([nowMy, dMat, dName, dCls, 'Diagnostic Assessment (28 Qs)', '100% (Diagnostic)', dScore]);
      return out_({ ok: true, matric: dMat, timestamp: nowMy });
    }

    if (act === 'staff_save_diagnostic_review') {
      var revActor = sessionUser_(s.u, b.token, ['staff', 'admin']);
      if (!revActor) return denied_('Staff or Admin');
      var rMat = String(b.matric || '').trim().toUpperCase();
      if (!rMat) return out_({ ok: false, error: 'Missing matric.' });
      var rName = String(b.name || '').trim().toUpperCase();
      var rCls = String(b.studentClass || '').trim().toUpperCase();
      var rScore = String(b.score || 'Reviewed').trim();
      var rJson = String(b.payloadJson || '{}');
      var dAll2 = s.d.getDataRange().getValues();
      var revRow = -1;
      for (var dr2 = 1; dr2 < dAll2.length; dr2++) {
        if (String(dAll2[dr2][1]).trim().toUpperCase() === rMat) {
          revRow = dr2 + 1;
          break;
        }
      }
      if (revRow > 0) {
        s.d.getRange(revRow, 1, 1, 6).setValues([[nowMy, rMat, rName, rCls, rScore, rJson]]);
      } else {
        s.d.appendRow([nowMy, rMat, rName, rCls, rScore, rJson]);
      }
      return out_({ ok: true, matric: rMat, timestamp: nowMy });
    }

    if (act === 'staff_set_tutorial_access') {
      var tutActor = sessionUser_(s.u, b.token, ['staff', 'admin']);
      if (!tutActor) return denied_('Staff or Admin');
      var enabledVal = !!b.enabled;
      var tutId = String(b.tutorial_id || '1.1');
      var cleanId = tutId.replace(/[^A-Za-z0-9]+/g, '_').toUpperCase();
      var propKey = 'TUTORIAL_' + cleanId + '_ENABLED';
      var schedKey = 'TUTORIAL_' + cleanId + '_SCHEDULE';
      var props = PropertiesService.getScriptProperties();
      props.setProperty(propKey, enabledVal ? 'true' : 'false');
      if (b.clear_schedule) {
        props.deleteProperty(schedKey);
      } else if (typeof b.session_code !== 'undefined' || typeof b.start_date !== 'undefined' || typeof b.end_date !== 'undefined') {
        var schedObj = {
          session_code: normalizeSessionCode_(b.session_code || ''),
          start_date: toYmd_(b.start_date || ''),
          end_date: toYmd_(b.end_date || '')
        };
        props.setProperty(schedKey, JSON.stringify(schedObj));
      }
      var eff = getTutorialEffectiveStatus_(tutId, s.sess);
      return out_({
        ok: true,
        tutorial_id: tutId,
        enabled: eff.open,
        schedule: eff,
        tutorial_1_1_enabled: isTutorial11Enabled_(s.sess),
        tutorial_2_1_enabled: isTutorial21Enabled_(s.sess),
        tutorial_3_1_enabled: isTutorial31Enabled_(s.sess),
        tutorial_4_1_enabled: isTutorial41Enabled_(s.sess),
        updated_by: String(tutActor.row[4] || tutActor.row[0] || '')
      });
    }

    if (act === 'admin_reset_password') {
      if (!sessionUser_(s.u, b.token, ['admin'])) return denied_('Admin');
      var targetUser = findUser_(s.u, b.email || b.matric);
      if (!targetUser) return out_({ ok: false, error: 'User not found.' });
      var tempPw = String(b.temp_password || ('PMM' + Math.floor(100000 + Math.random() * 900000)));
      var asalt = Utilities.getUuid().slice(0, 12);
      s.u.getRange(targetUser.rowIndex, 2).setValue(hashPw_(tempPw, asalt));
      s.u.getRange(targetUser.rowIndex, 3).setValue(asalt);
      if (b.send_email && targetUser.row[0]) {
        try {
          MailApp.sendEmail({
            to: String(targetUser.row[0]),
            subject: '[' + COURSE_TITLE + '] Temporary Password Reset by Lecturer',
            body: 'Your lecturer has reset your DJJ20263 ILC password.\nTemporary Password: ' + tempPw + '\nPlease log in and change it via Forgot/Reset Password.'
          });
        } catch (mailErr) {}
      }
      return out_({ ok: true, email: targetUser.row[0], temp_password: tempPw });
    }

    if (act === 'admin_add_user') {
      var actorAddRow = sessionUser_(s.u, b.token, ['admin']);
      var actorAdd = actorAddRow ? String(actorAddRow.row[0]) : '';
      if (!actorAddRow) {
        return out_({ ok: false, error: 'Unauthorized: Admin role required to add users.' });
      }
      var nEmail = String(b.email || '').trim().toLowerCase();
      var nName = String(b.name || '').trim().toUpperCase();
      var nMatric = String(b.matric || '').trim().toUpperCase();
      var nRole = normalizeRole_(b.role || 'student');
      var nClassRaw = b.student_class || b.studentClass || '';
      var nClass = nRole === 'student' ? normalizeStudentClass_(nClassRaw) : String(nClassRaw).trim().toUpperCase();
      var nStatus = String(b.status || 'active').trim().toLowerCase() === 'suspended' ? 'suspended' : 'active';
      var nPw = String(b.password || '').trim();
      if (!nEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nEmail)) {
        return out_({ ok: false, error: 'Valid email address is required.' });
      }
      if (!nName || !nMatric) {
        return out_({ ok: false, error: 'Full Name and Matric No. / Staff Code are required.' });
      }
      if (nPw && nPw.length < 6) {
        return out_({ ok: false, error: 'Password must be at least 6 characters (or leave blank to auto-generate).' });
      }
      if (findUser_(s.u, nEmail) || findUser_(s.u, nMatric)) {
        return out_({ ok: false, error: 'A user with this Email or Matric/Staff Code already exists.' });
      }
      if (!nPw) {
        nPw = 'PMM' + Math.floor(100000 + Math.random() * 900000);
      }
      var addSalt = Utilities.getUuid().slice(0, 12);
      var addAccessTag = nRole.indexOf('admin') !== -1 ? 'ADMIN' : (nRole.indexOf('staff') !== -1 ? 'STAFF' : 'ADMIN-ADDED');
      s.u.appendRow([
        nEmail, hashPw_(nPw, addSalt), addSalt, nRole, nName, nMatric,
        nClass || (nRole === 'student' ? 'DKM' : 'JKM PMM'), 'TRUE', nStatus,
        nowIso, '', addAccessTag
      ]);
      if (b.send_email) {
        try {
          MailApp.sendEmail({
            to: nEmail,
            subject: '[' + COURSE_TITLE + '] Your ILC Account Has Been Created',
            body: 'Hello ' + nName + ',\n\nAn administrator has created your DJJ20263 ILC account.\n\nRole: ' + nRole.toUpperCase() + '\nID / Matric / Code: ' + nMatric + '\nEmail: ' + nEmail + '\nTemporary Password: ' + nPw + '\n\nPlease log in and change your password via Forgot/Reset Password if needed.\nDepartment of Mechanical Engineering, Politeknik Merlimau Melaka.'
          });
        } catch (addMailErr) {}
      }
      return out_({
        ok: true,
        user: { email: nEmail, role: nRole, name: nName, matric: nMatric, studentClass: nClass, status: nStatus },
        temp_password: nPw
      });
    }

    if (act === 'admin_edit_user') {
      var actorEditRow = sessionUser_(s.u, b.token, ['admin']);
      var actorEdit = actorEditRow ? String(actorEditRow.row[0]) : '';
      if (!actorEditRow) {
        return out_({ ok: false, error: 'Unauthorized: Admin role required to edit users.' });
      }
      var origId = b.original_email || b.original_matric || b.email || b.matric;
      var editTarget = findUser_(s.u, origId);
      if (!editTarget) return out_({ ok: false, error: 'Target user not found.' });

      var eEmail = String(b.email || editTarget.row[0] || '').trim().toLowerCase();
      var eName = String(b.name || editTarget.row[4] || '').trim().toUpperCase();
      var eMatric = String(b.matric || editTarget.row[5] || '').trim().toUpperCase();
      var eRole = normalizeRole_(b.role || editTarget.row[3]);
      var eClassRaw = typeof b.student_class !== 'undefined' ? b.student_class : (typeof b.studentClass !== 'undefined' ? b.studentClass : editTarget.row[6]);
      var eClass = eRole === 'student' ? normalizeStudentClass_(eClassRaw) : String(eClassRaw || '').trim().toUpperCase();
      var eStatus = String(b.status || editTarget.row[8] || 'active').trim().toLowerCase() === 'suspended' ? 'suspended' : 'active';
      var eNewPw = String(b.new_password || '').trim();

      if (!eEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(eEmail)) {
        return out_({ ok: false, error: 'Valid email address is required.' });
      }
      if (!eName || !eMatric) {
        return out_({ ok: false, error: 'Full Name and Matric No. / Staff Code are required.' });
      }
      if (isPrimaryAdminRow_(editTarget.row)) {
        if (eRole.indexOf('admin') === -1) {
          return out_({ ok: false, error: 'Cannot remove Admin role from the primary system administrator.' });
        }
        if (eStatus !== 'active') {
          return out_({ ok: false, error: 'Cannot suspend the primary system administrator.' });
        }
      }

      var dupEmail = findUser_(s.u, eEmail);
      if (dupEmail && dupEmail.rowIndex !== editTarget.rowIndex) {
        return out_({ ok: false, error: 'Another user already uses that email address.' });
      }
      var dupMatric = findUser_(s.u, eMatric);
      if (dupMatric && dupMatric.rowIndex !== editTarget.rowIndex) {
        return out_({ ok: false, error: 'Another user already uses that Matric No. / Staff Code.' });
      }

      s.u.getRange(editTarget.rowIndex, 1).setValue(eEmail);
      s.u.getRange(editTarget.rowIndex, 4).setValue(eRole);
      s.u.getRange(editTarget.rowIndex, 5).setValue(eName);
      s.u.getRange(editTarget.rowIndex, 6).setValue(eMatric);
      s.u.getRange(editTarget.rowIndex, 7).setValue(eClass);
      s.u.getRange(editTarget.rowIndex, 9).setValue(eStatus);

      if (eNewPw) {
        if (eNewPw.length < 6) {
          return out_({ ok: false, error: 'New password must be at least 6 characters.' });
        }
        var editSalt = Utilities.getUuid().slice(0, 12);
        s.u.getRange(editTarget.rowIndex, 2).setValue(hashPw_(eNewPw, editSalt));
        s.u.getRange(editTarget.rowIndex, 3).setValue(editSalt);
      }

      return out_({
        ok: true,
        user: { email: eEmail, role: eRole, name: eName, matric: eMatric, studentClass: eClass, status: eStatus }
      });
    }

    if (act === 'admin_set_role') {
      var actorRoleRow = sessionUser_(s.u, b.token, ['admin']);
      var actorRole = actorRoleRow ? String(actorRoleRow.row[0]) : '';
      if (!actorRoleRow) {
        return out_({ ok: false, error: 'Unauthorized: Admin role required to assign roles.' });
      }
      var roleTarget = findUser_(s.u, b.email || b.matric);
      if (!roleTarget) return out_({ ok: false, error: 'User not found.' });
      var nextRole = normalizeRole_(b.role || 'student');
      if (isPrimaryAdminRow_(roleTarget.row) && nextRole.indexOf('admin') === -1) {
        return out_({ ok: false, error: 'Cannot remove Admin role from the primary system administrator.' });
      }
      s.u.getRange(roleTarget.rowIndex, 4).setValue(nextRole);
      return out_({ ok: true, email: roleTarget.row[0], matric: roleTarget.row[5], role: nextRole });
    }

    if (act === 'admin_set_idle_timeout') {
      var actorIdleRow = sessionUser_(s.u, b.token, ['admin']);
      var actorIdle = actorIdleRow ? String(actorIdleRow.row[0]) : '';
      if (!actorIdleRow) {
        return out_({ ok: false, error: 'Unauthorized: Admin role required to change the auto-logout period.' });
      }
      var idleMin = parseInt(b.minutes, 10);
      if (isNaN(idleMin) || idleMin < 5 || idleMin > 1440) {
        return out_({ ok: false, error: 'Auto-logout period must be between 5 and 1440 minutes.' });
      }
      PropertiesService.getScriptProperties().setProperty(IDLE_LOGOUT_PROP, String(idleMin));
      return out_({ ok: true, idle_logout_min: idleMin });
    }

    if (act === 'admin_set_topic_locks') {
      var actorLockRow = sessionUser_(s.u, b.token, ['admin']);
      if (!actorLockRow) {
        return out_({ ok: false, error: 'Unauthorized: Admin role required to change topic lock settings.' });
      }
      var cleanLocks = sanitizeTopicLocks_(b.topic_locks || { mode: b.mode, topics: b.topics });
      PropertiesService.getScriptProperties().setProperty(TOPIC_LOCKS_PROP, JSON.stringify(cleanLocks));
      return out_({ ok: true, topic_locks: cleanLocks });
    }

    if (act === 'admin_delete_user') {
      var actorDelRow = sessionUser_(s.u, b.token, ['admin']);
      var actorDel = actorDelRow ? String(actorDelRow.row[0]) : '';
      if (!actorDelRow) {
        return out_({ ok: false, error: 'Unauthorized: Admin role required to remove users.' });
      }
      var delTarget = findUser_(s.u, b.email || b.matric);
      if (!delTarget) return out_({ ok: false, error: 'User not found.' });
      if (isPrimaryAdminRow_(delTarget.row)) {
        return out_({ ok: false, error: 'Cannot remove the primary system administrator.' });
      }
      var actorRow = findUser_(s.u, actorDel);
      if (actorRow && actorRow.rowIndex === delTarget.rowIndex) {
        return out_({ ok: false, error: 'Cannot remove your own currently signed-in Admin account.' });
      }
      var deletedInfo = { email: delTarget.row[0], matric: delTarget.row[5], name: delTarget.row[4] };
      s.u.deleteRow(delTarget.rowIndex);
      return out_({ ok: true, deleted: deletedInfo });
    }

    if (act === 'chatbot_ask') {
      var askEmail = String(b.email || '').trim().toLowerCase();
      var askName = String(b.name || 'GUEST').trim().toUpperCase().slice(0, 120);
      var askMatric = String(b.matric || 'GUEST').trim().toUpperCase().slice(0, 40);
      var askClass = String(b.studentClass || b.student_class || '').trim().toUpperCase().slice(0, 40);
      var askPage = String(b.page || '').trim().slice(0, 80);
      var rawAsk = String(b.question || '').trim();
      var cleanAsk = redactSensitiveText_(rawAsk).slice(0, 500);
      if (!cleanAsk) return out_({ ok: false, error: 'Empty question.' });

      var guard = serverGuardrailCheck_(rawAsk);
      if (guard.blocked) {
        s.chat.appendRow([nowMy, askEmail, askName, askMatric, askClass, askPage, cleanAsk, guard.reply.slice(0, 500), guard.status, guard.topic]);
        return out_({ ok: true, mode: 'guardrail', status: guard.status, matched_topic: guard.topic, reply: guard.reply });
      }

      var ai = callGeminiEet_(cleanAsk, askPage);
      if (!ai.ok) {
        return out_({ ok: true, mode: 'fallback', fallback: true, reason: ai.reason || 'UNAVAILABLE' });
      }

      var aiText = ai.text;
      var aiStatus = 'ANSWERED_AI';
      var aiTopic = 'Gemini AI (' + ai.model + ')';
      if (aiText.indexOf('[OFFTOPIC]') === 0) {
        aiStatus = 'BLOCKED_OFFTOPIC';
        aiTopic = 'Blocked: Off-Topic (AI)';
        aiText = aiText.replace(/^\[OFFTOPIC\]\s*/i, '');
      } else if (aiText.indexOf('[BLOCKED]') === 0) {
        aiStatus = 'BLOCKED_SENSITIVE';
        aiTopic = 'Blocked: Guardrail (AI)';
        aiText = aiText.replace(/^\[BLOCKED\]\s*/i, '');
      }
      var safeSummary = redactSensitiveText_(aiText).slice(0, 500);
      s.chat.appendRow([nowMy, askEmail, askName, askMatric, askClass, askPage, cleanAsk, safeSummary, aiStatus, aiTopic]);
      return out_({ ok: true, mode: 'gemini', model: ai.model, status: aiStatus, matched_topic: aiTopic, reply: aiText });
    }

    if (act === 'chatbot_log') {
      var cbEmail = String(b.email || '').trim().toLowerCase();
      var cbName = String(b.name || 'GUEST').trim().toUpperCase().slice(0, 120);
      var cbMatric = String(b.matric || 'GUEST').trim().toUpperCase().slice(0, 40);
      var cbClass = String(b.studentClass || b.student_class || '').trim().toUpperCase().slice(0, 40);
      var cbPage = String(b.page || '').trim().slice(0, 80);
      var cbQuestion = redactSensitiveText_(String(b.question || '').trim()).slice(0, 500);
      var cbReply = redactSensitiveText_(String(b.bot_reply || '').trim()).slice(0, 500);
      var cbStatus = String(b.status || 'ANSWERED').trim().toUpperCase().slice(0, 32);
      var cbTopic = String(b.matched_topic || 'General EET').trim().slice(0, 60);
      if (!cbQuestion) return out_({ ok: false, error: 'Empty question.' });
      s.chat.appendRow([
        nowMy, cbEmail, cbName, cbMatric, cbClass, cbPage,
        cbQuestion, cbReply, cbStatus, cbTopic
      ]);
      return out_({ ok: true, timestamp: nowMy, status: cbStatus });
    }

    // Progress / Quiz Score Submission (updates active reading session row in-place within 2h to avoid 0m 30s spam)
    var pMatric = String(b.matric || '').trim().toUpperCase();
    if (!pMatric) return out_({ ok: false, error: 'Missing matric.' });
    if (b.topic) {
      var pName = String(b.name || '').trim().toUpperCase();
      var pClass = String(b.studentClass || b.student_class || '').trim().toUpperCase();
      var pTopic = String(b.topic);
      var rawProg = (b.progress !== undefined && b.progress !== null && String(b.progress).trim() !== '') ? b.progress : 0;
      var pProg = isNaN(Number(rawProg)) ? String(rawProg).trim() : Number(rawProg);
      var pScore = String(b.score || 'Completed').trim();
      var pDetail = String(b.detail || '').trim();
      if (pDetail && pScore.indexOf(pDetail) === -1) {
        pScore = pScore + ' | ' + pDetail;
      }

      var actType = String(b.activity || '').trim();
      var isReadingBeat = (
        actType === 'Topic Visit / Reading' ||
        actType === 'Active Study Heartbeat' ||
        actType === 'Study Session Checkpoint' ||
        pScore.indexOf('Active Reading (') === 0 ||
        pScore.indexOf('Active Study (') === 0
      );

      if (isReadingBeat) {
        var parseDurSec_ = function(txt) {
          var m = String(txt || '').match(/Time:\s*(\d+)m\s*(\d+)s/i);
          return m ? (parseInt(m[1], 10) * 60 + parseInt(m[2], 10)) : 0;
        };
        var newDurSec = parseDurSec_(pScore);
        var lastRowR = s.r.getLastRow();
        if (lastRowR >= 2) {
          var scanCount = Math.min(100, lastRowR - 1);
          var startRowR = lastRowR - scanCount + 1;
          var recentRows = s.r.getRange(startRowR, 1, scanCount, 7).getValues();
          var nowEpoch = Date.now();
          for (var ri = recentRows.length - 1; ri >= 0; ri--) {
            var rRow = recentRows[ri];
            if (String(rRow[1] || '').trim().toUpperCase() !== pMatric) continue;
            if (String(rRow[4] || '').trim() !== pTopic) continue;
            var prevScoreStr = String(rRow[6] || '');
            if (prevScoreStr.indexOf('Active Reading (') !== 0 && prevScoreStr.indexOf('Active Study (') !== 0) continue;
            var prevTsStr = toMyTs_(rRow[0]);
            var prevEpoch = prevTsStr ? Date.parse(prevTsStr.replace(' ', 'T') + '+08:00') : 0;
            var prevDurSec = parseDurSec_(prevScoreStr);
            if (prevEpoch > 0 && (nowEpoch - prevEpoch) <= 7200000 && newDurSec >= prevDurSec) {
              var targetRowIdx = startRowR + ri;
              s.r.getRange(targetRowIdx, 1, 1, 7).setValues([[nowMy, pMatric, pName, pClass, pTopic, pProg, pScore]]);
              return out_({ ok: true, updated: true, row: targetRowIdx, matric: pMatric, timestamp: nowMy });
            }
            break;
          }
        }
      }

      s.r.appendRow([
        nowMy, pMatric, pName, pClass,
        pTopic, pProg, pScore
      ]);
    }
    return out_({ ok: true, matric: pMatric, timestamp: nowMy });
  } catch (err) {
    return out_({ ok: false, error: String(err) });
  }
}
