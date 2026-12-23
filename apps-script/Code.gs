/**
 * New Generation Tutoring School - student exercises backend.
 * Paste this whole file into the Google Sheet's Apps Script editor
 * (Extensions > Apps Script) and deploy it as a Web app.
 *
 * The answer key stays in the sheet. The website only gets questions,
 * and grading happens here, so students can't see answers before they submit.
 */

var TABS = {
  Exercises:   ['id', 'subject', 'grade', 'title_en', 'title_km', 'minutes', 'active'],
  Questions:   ['exercise_id', 'n', 'type', 'question', 'options', 'answer', 'points'],
  Submissions: ['time', 'submission_id', 'name', 'grade', 'class', 'exercise_id', 'exercise_title', 'score', 'max', 'status', 'percent', 'student_id', 'track', 'school'],
  Students:    ['student_id', 'username', 'name', 'grade', 'class', 'created', 'salt', 'password_hash', 'track', 'school'],
  Answers:     ['submission_id', 'n', 'type', 'question', 'student_answer', 'correct_answer', 'points', 'max_points'],
  Settings:    ['key', 'value']
};

/* ---------- entry points ---------- */

function doGet(e) {
  var p = (e && e.parameter) || {};
  try {
    if (p.action === 'list') return out_(listExercises_());
    if (p.action === 'get') return out_(getExercise_(String(p.id || '')));
    return out_({ ok: true });
  } catch (err) {
    return out_({ ok: false, error: String(err.message || err) });
  }
}

function doPost(e) {
  var body = {};
  try { body = JSON.parse((e && e.postData && e.postData.contents) || '{}'); }
  catch (err) { return out_({ ok: false, error: 'សំណើមិនត្រឹមត្រូវ' }); }
  try {
    switch (body.action) {
      case 'submit':        return out_(submit_(body));
      case 'signup':        return out_(signup_(body));
      case 'login':         return out_(login_(body));
      case 'me':            return out_(me_(body));
      case 'set_class':     return out_(setClass_(body));
      case 'teacher_reset': checkTeacher_(body.code); return out_(teacherReset_(body));
      case 'teacher_login': checkTeacher_(body.code); return out_({ ok: true });
      case 'teacher_data':  checkTeacher_(body.code); return out_(teacherData_());
      case 'teacher_grade': checkTeacher_(body.code); return out_(teacherGrade_(body));
      default:              return out_({ ok: false, error: 'សំណើមិនត្រឹមត្រូវ' });
    }
  } catch (err) {
    return out_({ ok: false, error: String(err.message || err) });
  }
}

/* ---------- helpers ---------- */

function out_(obj) {
  if (obj.ok === undefined) obj.ok = true;
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function ss_() { return SpreadsheetApp.getActiveSpreadsheet(); }

function sheet_(name) {
  var sh = ss_().getSheetByName(name);
  if (!sh) {
    sh = ss_().insertSheet(name);
    sh.getRange(1, 1, 1, TABS[name].length).setValues([TABS[name]]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

/** Rows as objects, keyed by the header row. */
function rows_(name) {
  var values = sheet_(name).getDataRange().getValues();
  var head = values.shift().map(function (h) { return String(h).trim(); });
  return values.map(function (r, i) {
    var o = { _row: i + 2 };
    head.forEach(function (h, j) { o[h] = r[j]; });
    return o;
  });
}

function setting_(key) {
  var found = rows_('Settings').filter(function (r) { return String(r.key).trim() === key; })[0];
  return found ? String(found.value).trim() : '';
}

function splitOpts_(s) {
  return String(s || '').split('|').map(function (x) { return x.trim(); }).filter(String);
}

function isActive_(x) {
  var v = String(x).trim().toLowerCase();
  return !(v === 'no' || v === 'false' || v === 'n' || v === '0');
}

/** Column number of a header, adding the header at the end if the tab is missing it. */
function col_(name, header) {
  var sh = sheet_(name), last = Math.max(1, sh.getLastColumn());
  var head = sh.getRange(1, 1, 1, last).getValues()[0].map(function (h) { return String(h).trim(); });
  var i = head.indexOf(header);
  if (i >= 0) return i + 1;
  sh.getRange(1, last + 1).setValue(header).setFontWeight('bold');
  return last + 1;
}

/** Grade 12 has two tracks: 'sci' (science) and 'soc' (social science). Other grades have none. */
function track_(grade, t) {
  t = String(t || '').trim();
  return Number(grade) === 12 && (t === 'sci' || t === 'soc') ? t : '';
}

/** Which school's link a student uses ('ngts' or 'hope'). Empty means NGTS. */
function school_(s) { s = String(s || '').trim().toLowerCase(); return /^[a-z]{2,12}$/.test(s) ? s : 'ngts'; }

function clip_(s, n) { return String(s == null ? '' : s).slice(0, n); }

/** Text typed by students is stored as plain text, never as a formula, number or date. */
function safe_(s) { s = String(s == null ? '' : s); return /^=/.test(s) ? "'" + s : s; }

/* ---------- students ---------- */

function listExercises_() {
  var counts = {}, points = {};
  rows_('Questions').forEach(function (q) {
    var id = String(q.exercise_id).trim();
    counts[id] = (counts[id] || 0) + 1;
    points[id] = (points[id] || 0) + (Number(q.points) || 1);
  });
  var list = rows_('Exercises').filter(function (x) {
    return x.id !== '' && isActive_(x.active) && counts[String(x.id).trim()];
  }).map(function (x) {
    var id = String(x.id).trim();
    return {
      id: id, subject: String(x.subject).trim(), grade: Number(x.grade) || 0,
      title_en: String(x.title_en), title_km: String(x.title_km),
      minutes: Number(x.minutes) || 0, count: counts[id], max: points[id]
    };
  });
  return { exercises: list, show_answers: setting_('show_answers').toLowerCase() !== 'no' };
}

function findExercise_(id) {
  var ex = rows_('Exercises').filter(function (x) {
    return String(x.id).trim() === id && isActive_(x.active);
  })[0];
  if (!ex) throw new Error('រកមិនឃើញលំហាត់នេះទេ');
  var qs = rows_('Questions').filter(function (q) { return String(q.exercise_id).trim() === id; })
    .sort(function (a, b) { return Number(a.n) - Number(b.n); });
  return { ex: ex, qs: qs };
}

function getExercise_(id) {
  var f = findExercise_(id);
  return {
    exercise: {
      id: id, subject: String(f.ex.subject).trim(), grade: Number(f.ex.grade) || 0,
      title_en: String(f.ex.title_en), title_km: String(f.ex.title_km), minutes: Number(f.ex.minutes) || 0
    },
    questions: f.qs.map(function (q) {
      var type = normType_(q.type);
      return {
        n: Number(q.n), type: type, question: String(q.question),
        options: type === 'choice' ? splitOpts_(q.options) : (type === 'draw' || type === 'plot' ? [String(q.options || '')] : []),
        points: Number(q.points) || 1
      };
    })
  };
}

function normType_(t) {
  t = String(t || '').trim().toLowerCase();
  if (t.indexOf('choice') === 0 || t === 'mc') return 'choice';
  if (t.indexOf('long') === 0 || t === 'essay') return 'long';
  if (t === 'expr' || t === 'math') return 'expr';
  if (t === 'factor') return 'factor';
  if (t === 'eq' || t === 'equation') return 'eq';
  if (t === 'point') return 'point';
  if (t === 'rad') return 'rad';
  if (t === 'draw') return 'draw';
  if (t === 'plot') return 'plot';
  return 'short';
}

/* Grading. Keep in step with grade() in the website's app.js (demo mode). */

function norm_(s) {
  s = String(s == null ? '' : s);
  var kh = '០១២៣៤៥៦៧៨៩';
  s = s.replace(/[០-៩]/g, function (d) { return String(kh.indexOf(d)); });
  return s.toLowerCase().replace(/[\u2212\u2013]/g, '-').replace(/\s+/g, '').replace(/[.។]+$/, '');
}

function num_(s) {
  s = norm_(s);
  var m = s.match(/^(-?\d+(?:[.,]\d+)?)\/(-?\d+(?:[.,]\d+)?)$/);
  if (m) { var d = parseFloat(m[2].replace(',', '.')); return d ? parseFloat(m[1].replace(',', '.')) / d : NaN; }
  if (/^-?\d+(?:[.,]\d+)?$/.test(s)) return parseFloat(s.replace(',', '.'));
  return NaN;
}

function letterIndex_(a) {
  var m = String(a).trim().match(/^([A-Ha-h])$/);
  return m ? m[1].toUpperCase().charCodeAt(0) - 65 : -1;
}

/** Returns {correct: true|false|null, shown: correct answer text}. null = teacher grades it. */
function grade_(q, given) {
  var type = normType_(q.type);
  if (type === 'long' || type === 'draw') return { correct: null, shown: String(q.answer || '') };
  if (type === 'plot') {
    var plots = String(q.answer || '').split(/\s\|\s/).map(function (x) { return x.trim(); }).filter(String);
    return { correct: String(given).trim() !== '' && plots.some(function (a) { return mathPlotEqual_(given, a); }), shown: plots[0] || '' };
  }
  if (type === 'choice') {
    var opts = splitOpts_(q.options);
    var li = letterIndex_(q.answer);
    var right = li >= 0 ? opts[li] : String(q.answer).trim();
    return { correct: given !== '' && norm_(given) === norm_(right), shown: right };
  }
  if (type === 'expr' || type === 'factor' || type === 'rad') {
    var list = String(q.answer || '').split(/\s\|\s/).map(function (x) { return x.trim(); }).filter(String);
    var good = String(given).trim() !== '' && list.some(function (a) { return mathEqual_(given, a, type === 'factor'); }) && (type !== 'rad' || mathRadOk_(given));
    return { correct: good, shown: list[0] || '' };
  }
  if (type === 'eq' || type === 'point') {
    var keys = String(q.answer || '').split(/\s\|\s/).map(function (x) { return x.trim(); }).filter(String);
    var hit = String(given).trim() !== '' && keys.some(function (a) { return type === 'eq' ? mathEqEqual_(given, a) : mathPointEqual_(given, a); });
    return { correct: hit, shown: keys[0] || '' };
  }
  var accepted = splitOpts_(q.answer);
  var g = norm_(given), gn = num_(given);
  var ok = g !== '' && accepted.some(function (a) {
    var an = num_(a);
    if (!isNaN(an) && !isNaN(gn)) return Math.abs(an - gn) <= Math.max(1e-9, Math.abs(an) * 1e-3);
    return norm_(a) === g;
  });
  return { correct: ok, shown: accepted[0] || '' };
}

function submit_(b) {
  var st = b.token ? studentFromToken_(b.token) : null;
  if (setting_('require_account').toLowerCase() === 'yes' && !st) throw new Error('សូមចូលគណនីម្តងទៀត');
  var name = st ? String(st.name) : clip_(b.name, 60).trim();
  var grade = st ? Number(st.grade) : Number(b.grade);
  var className = st ? String(st['class']) : clip_(b.className, 30);
  if (!name) throw new Error('សូមសរសេរឈ្មោះ');
  if (!(grade >= 1 && grade <= 12)) throw new Error('ថ្នាក់ត្រូវតែពី ១ ដល់ ១២');
  var f = findExercise_(String(b.exerciseId || ''));
  var answers = b.answers || {};
  var showAnswers = setting_('show_answers').toLowerCase() !== 'no';
  var id = Utilities.getUuid().slice(0, 8);
  var title = String(f.ex.title_km || f.ex.title_en);
  var results = [], answerRows = [], auto = 0, max = 0, pending = 0;

  f.qs.forEach(function (q) {
    var n = Number(q.n), pts = Number(q.points) || 1;
    var qt = normType_(q.type);
    var given = clip_(answers[n] == null ? '' : answers[n], qt === 'draw' || qt === 'plot' ? 45000 : 5000);
    var r = grade_(q, given);
    var got = r.correct === null ? '' : (r.correct ? pts : 0);
    max += pts;
    if (r.correct === null) pending++; else auto += got;
    answerRows.push([id, n, normType_(q.type), clip_(q.question, 500), given, r.shown, got, pts]);
    results.push({ n: n, correct: r.correct, points: got === '' ? null : got, max: pts,
                   answer: showAnswers && r.correct !== null ? r.shown : null });
  });

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sub = sheet_('Submissions');
    var row = sub.getLastRow() + 1;
    sub.getRange(row, 3, 1, 5).setNumberFormat('@');
    sub.getRange(row, 12).setNumberFormat('@');
    sub.getRange(row, 1, 1, 12).setValues([[new Date(), id, safe_(name), grade, safe_(className), String(f.ex.id).trim(), safe_(title), '', max, '', '', st ? String(st.student_id) : '']]);
    var tr = st ? track_(st.grade, st.track) : track_(grade, b.track);
    if (tr) sub.getRange(row, col_('Submissions', 'track')).setValue(tr);
    sub.getRange(row, col_('Submissions', 'school')).setValue(st ? school_(st.school) : school_(b.school));
    sub.getRange(row, 8).setFormula('=SUMIF(Answers!A:A,B' + row + ',Answers!G:G)');
    sub.getRange(row, 10).setFormula('=IF(COUNTIFS(Answers!A:A,B' + row + ',Answers!G:G,"")>0,"Needs teacher","Graded")');
    sub.getRange(row, 11).setFormula('=IF(I' + row + '>0,H' + row + '/I' + row + ',"")').setNumberFormat('0%');
    var ans = sheet_('Answers');
    var start = ans.getLastRow() + 1;
    ans.getRange(start, 3, answerRows.length, 4).setNumberFormat('@');
    ans.getRange(start, 1, answerRows.length, answerRows[0].length).setValues(answerRows.map(function (r) {
      return [r[0], r[1], r[2], safe_(r[3]), safe_(r[4]), safe_(r[5]), r[6], r[7]];
    }));
  } finally {
    lock.releaseLock();
  }
  return { submission_id: id, score: auto, max: max, pending: pending, results: results };
}

/* ---- Math answer checker (shared by the website and the Apps Script; keep both copies the same) ----
 * Compares two algebra expressions by value, so 3x²−2x+1, 1−2x+3x^2 and 3*x^2-2*x+1 all match.
 * mathEqual_(given, expected)            -> true / false
 * mathEqual_(given, expected, true)      -> also requires the answer to be written as a product (factored)
 */
var MATH_SUP_ = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };

function mathPrep_(s) {
  s = String(s == null ? '' : s);
  s = s.replace(/[០-៩]/g, function (d) { return String('០១២៣៤៥៦៧៨៩'.indexOf(d)); });
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, function (m) {
    var t = ''; for (var i = 0; i < m.length; i++) t += MATH_SUP_[m.charAt(i)];
    return '^(' + t + ')';
  });
  s = s.toLowerCase()
    .replace(/[\u2212\u2013\u2014]/g, '-')
    .replace(/[×·∙]/g, '*').replace(/÷/g, '/')
    .replace(/\*\*/g, '^')
    .replace(/sqrt/g, '√').replace(/π|pi/g, 'p')
    .replace(/[\[{]/g, '(').replace(/[\]}]/g, ')')
    .replace(/\s+/g, '')
    .replace(/[.។=]+$/, '')
    .replace(/(\d),(\d)/g, '$1.$2');
  return s;
}

/* Parser: returns an AST node {t:'num'|'var'|'add'|'mul'|'div'|'pow'|'neg'|'sqrt'|'grp', ...} or throws. */
function mathParse_(src) {
  var s = mathPrep_(src), i = 0;
  if (!s) throw new Error('empty');
  function peek() { return s.charAt(i); }
  function startsAtom(c) { return /[0-9.a-z(√]/.test(c) && c !== ''; }
  function expr() {
    var node = term();
    while (peek() === '+' || peek() === '-') {
      var op = s.charAt(i++), r = term();
      node = { t: 'add', a: node, b: op === '-' ? { t: 'neg', a: r } : r };
    }
    return node;
  }
  function term() {
    var node = unary();
    for (;;) {
      var c = peek();
      if (c === '*') { i++; node = { t: 'mul', a: node, b: unary() }; }
      else if (c === '/') { i++; node = { t: 'div', a: node, b: unary() }; }
      else if (startsAtom(c)) { node = { t: 'mul', a: node, b: power() }; }
      else return node;
    }
  }
  function unary() {
    if (peek() === '-') { i++; return { t: 'neg', a: unary() }; }
    if (peek() === '+') { i++; return unary(); }
    return power();
  }
  function power() {
    var base = atom();
    if (peek() === '^') { i++; return { t: 'pow', a: base, b: unary() }; }
    return base;
  }
  function atom() {
    var c = peek(), m;
    if (c === '(') {
      i++; var e = expr();
      if (peek() !== ')') throw new Error('missing )');
      i++; return { t: 'grp', a: e };
    }
    if (c === '√') {
      i++;
      if (peek() === '(') return { t: 'sqrt', a: atom() };
      m = s.slice(i).match(/^(\d+(\.\d+)?|[a-z])/);
      if (!m) throw new Error('bad root');
      i += m[0].length;
      return { t: 'sqrt', a: /\d/.test(m[0]) ? { t: 'num', v: parseFloat(m[0]) } : { t: 'var', v: m[0] } };
    }
    m = s.slice(i).match(/^(\d+(\.\d+)?|\.\d+)/);
    if (m) { i += m[0].length; return { t: 'num', v: parseFloat(m[0]) }; }
    if (/[a-z]/.test(c)) { i++; return c === 'p' ? { t: 'num', v: Math.PI } : { t: 'var', v: c }; }
    throw new Error('unexpected ' + (c || 'end'));
  }
  var tree = expr();
  if (i < s.length) throw new Error('unexpected ' + s.charAt(i));
  return tree;
}

function mathVars_(n, out) {
  out = out || {};
  if (!n) return out;
  if (n.t === 'var') out[n.v] = 1;
  if (n.a) mathVars_(n.a, out);
  if (n.b) mathVars_(n.b, out);
  return out;
}

function mathEval_(n, env) {
  switch (n.t) {
    case 'num': return n.v;
    case 'var': return env[n.v];
    case 'grp': return mathEval_(n.a, env);
    case 'neg': return -mathEval_(n.a, env);
    case 'add': return mathEval_(n.a, env) + mathEval_(n.b, env);
    case 'mul': return mathEval_(n.a, env) * mathEval_(n.b, env);
    case 'div': return mathEval_(n.a, env) / mathEval_(n.b, env);
    case 'pow': return Math.pow(mathEval_(n.a, env), mathEval_(n.b, env));
    case 'sqrt': return Math.sqrt(mathEval_(n.a, env));
  }
  return NaN;
}

/* A factored answer is a product (or power) at the top level, not a sum. */
function mathIsProduct_(n) {
  while (n.t === 'neg' || n.t === 'grp') n = n.a;
  if (n.t === 'pow') return true;
  if (n.t !== 'mul' && n.t !== 'div') return false;
  var hasGroup = false;
  (function walk(x) {
    if (x.t === 'mul' || x.t === 'div') { walk(x.a); walk(x.b); }
    else if (x.t === 'grp' || x.t === 'pow' || x.t === 'neg') hasGroup = true;
  })(n);
  return hasGroup;
}

function mathEqual_(given, expected, needFactored) {
  var g, e;
  try { g = mathParse_(given); } catch (err) { return false; }
  try { e = mathParse_(expected); } catch (err2) { return false; }
  if (needFactored && !mathIsProduct_(g)) return false;
  var vars = mathVars_(e, mathVars_(g)), names = Object.keys(vars), seed = 7, ok = 0;
  function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
  for (var tries = 0; tries < 30 && ok < 6; tries++) {
    var env = {};
    names.forEach(function (v) { env[v] = 0.3 + rnd() * 2.4; });
    var ev = mathEval_(e, env), gv = mathEval_(g, env);
    if (!isFinite(ev)) continue;
    if (!isFinite(gv)) return false;
    if (Math.abs(ev - gv) > 1e-7 * Math.max(1, Math.abs(ev))) return false;
    ok++;
  }
  return ok >= 3;
}
/* Equations: the same line or circle written in any form, e.g. y = 2x + 3 and 2x − y + 3 = 0.
 * (left − right) of the answer must be a non-zero constant multiple of (left − right) of the key. */
function mathEqSplit_(s) {
  var p = String(s == null ? '' : s).split('=');
  if (p.length !== 2 || !p[0].trim() || !p[1].trim()) return null;
  try { return { t: 'add', a: mathParse_(p[0]), b: { t: 'neg', a: mathParse_(p[1]) } }; } catch (e) { return null; }
}
function mathEqEqual_(given, expected) {
  var g = mathEqSplit_(given), e = mathEqSplit_(expected);
  if (!g || !e) return false;
  var names = Object.keys(mathVars_(e, mathVars_(g))), seed = 11, ok = 0, ratio = null;
  function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
  for (var tries = 0; tries < 40 && ok < 8; tries++) {
    var env = {};
    names.forEach(function (v) { env[v] = -3 + rnd() * 6; });
    var ev = mathEval_(e, env), gv = mathEval_(g, env);
    if (!isFinite(ev) || Math.abs(ev) < 1e-6) continue;
    if (!isFinite(gv)) return false;
    var r = gv / ev;
    if (ratio === null) { if (Math.abs(r) < 1e-9) return false; ratio = r; }
    else if (Math.abs(r - ratio) > 1e-7 * Math.max(1, Math.abs(ratio))) return false;
    ok++;
  }
  return ok >= 4;
}

/* Points: (3, −2), (1/2, √3) or 3; −2. Each coordinate is compared by value. */
function mathPointParts_(s) {
  s = String(s == null ? '' : s).replace(/[០-៩]/g, function (d) { return String('០១២៣៤៥៦៧៨៩'.indexOf(d)); })
    .replace(/\s+/g, '').replace(/[.។]+$/, '');
  var m = s.match(/^[A-Za-z]?\((.*)\)$/);
  if (m) s = m[1];
  var p = s.split(/[,;]/);
  return p.length >= 2 && p.every(function (x) { return x !== ''; }) ? p : null;
}
function mathPointEqual_(given, expected) {
  var g = mathPointParts_(given), e = mathPointParts_(expected);
  if (!g || !e || g.length !== e.length) return false;
  for (var i = 0; i < e.length; i++) if (!mathEqual_(g[i], e[i])) return false;
  return true;
}
/* Radicals in simplest form: no square factor under √ (√8 → 2√2), no fraction under √, no √ in a denominator. */
function mathRadOk_(given) {
  var n;
  try { n = mathParse_(given); } catch (e) { return false; }
  function hasSqrt(x) { return !!x && (x.t === 'sqrt' || hasSqrt(x.a) || hasSqrt(x.b)); }
  function hasDiv(x) { return !!x && (x.t === 'div' || hasDiv(x.a) || hasDiv(x.b)); }
  var ok = true;
  (function walk(x) {
    if (!x || !ok) return;
    if (x.t === 'div' && hasSqrt(x.b)) ok = false;
    if (x.t === 'sqrt') {
      if (hasDiv(x.a)) ok = false;
      var v = Object.keys(mathVars_(x.a)).length ? NaN : mathEval_(x.a, {});
      if (isFinite(v) && Math.abs(v - Math.round(v)) < 1e-9) {
        v = Math.round(v);
        for (var k = 2; k * k <= v; k++) if (v % (k * k) === 0) { ok = false; break; }
      }
    }
    walk(x.a); walk(x.b);
  })(n);
  return ok;
}
/* Plotting on the grid ("plot" questions). The key lists what must be drawn, separated by ; for example
 *   (2, 3) ; (−1, 4)        two points
 *   y = 2x + 1              a line (a line or a segment on it counts)
 *   (x − 1)² + y² = 4       a circle
 * The drawing (JSON from the website) must hold exactly these shapes; pen and shading strokes are ignored. */
function mathPlotEqual_(given, expected) {
  var shapes;
  try { shapes = JSON.parse(String(given)).s; } catch (e) { return false; }
  if (!shapes || !shapes.length || shapes.length > 60) return false;
  function num(p) { return p && p.length === 2 && isFinite(p[0]) && isFinite(p[1]); }
  var mine = [];
  for (var i = 0; i < shapes.length; i++) {
    var s = shapes[i] || {};
    if (s.t === 'f' || s.t === 'h') continue;
    if (s.t === 'p' && num(s.a)) mine.push({ k: 'p', pts: [s.a] });
    else if ((s.t === 'l' || s.t === 's' || s.t === 'd') && num(s.a) && num(s.b) && (s.a[0] !== s.b[0] || s.a[1] !== s.b[1])) mine.push({ k: 'l', pts: [s.a, s.b] });
    else if ((s.t === 'c' || s.t === 'e') && num(s.a) && num(s.b)) {
      var r = Math.sqrt(Math.pow(s.b[0] - s.a[0], 2) + Math.pow(s.b[1] - s.a[1], 2));
      if (r > 0) mine.push({ k: 'c', pts: [[s.a[0] + r, s.a[1]], [s.a[0] - r, s.a[1]], [s.a[0], s.a[1] + r], [s.a[0], s.a[1] - r], [s.a[0] + r * 0.6, s.a[1] + r * 0.8]] });
    } else return false;
  }
  var keys = String(expected || '').split(';').map(function (x) { return x.trim(); }).filter(String);
  if (!keys.length || keys.length !== mine.length) return false;
  var used = [];
  for (var k = 0; k < keys.length; k++) {
    var key = keys[k], found = -1;
    var isEq = key.indexOf('=') >= 0, f = isEq ? mathEqSplit_(key) : null, pt = isEq ? null : mathPointParts_(key);
    if (isEq && !f) return false;
    if (!isEq && (!pt || pt.length !== 2)) return false;
    var curved = isEq && /\^|²|\by\s*\*\s*y|x\s*\*\s*x/.test(key);
    for (var j = 0; j < mine.length && found < 0; j++) {
      if (used[j]) continue;
      var m = mine[j];
      if (!isEq) {
        if (m.k !== 'p') continue;
        try {
          var px = mathEval_(mathParse_(pt[0]), {}), py = mathEval_(mathParse_(pt[1]), {});
          if (Math.abs(px - m.pts[0][0]) < 1e-6 && Math.abs(py - m.pts[0][1]) < 1e-6) found = j;
        } catch (e2) { return false; }
      } else {
        if (m.k === 'p' || (curved ? m.k !== 'c' : m.k !== 'l')) continue;
        var ok = m.pts.every(function (p) { var v = mathEval_(f, { x: p[0], y: p[1] }); return isFinite(v) && Math.abs(v) < 1e-6; });
        if (ok) found = j;
      }
    }
    if (found < 0) return false;
    used[found] = true;
  }
  return true;
}
/* ---- end math answer checker ---- */


/* ---------- student accounts ---------- */

function secret_() {
  var props = PropertiesService.getScriptProperties();
  var sec = props.getProperty('token_secret');
  if (!sec) { sec = Utilities.getUuid() + Utilities.getUuid(); props.setProperty('token_secret', sec); }
  return sec;
}

function b64_(bytes) { return Utilities.base64EncodeWebSafe(bytes).replace(/=+$/, ''); }

function hashPw_(salt, pw) {
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + '|' + pw, Utilities.Charset.UTF_8);
  for (var i = 0; i < 200; i++) bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, bytes.concat(bytes.slice(0, 8)));
  return b64_(bytes);
}

function makeToken_(id) {
  return id + '.' + b64_(Utilities.computeHmacSha256Signature(String(id), secret_()));
}

function studentFromToken_(token) {
  var parts = String(token || '').split('.');
  if (parts.length !== 2 || makeToken_(parts[0]) !== String(token)) return null;
  return rows_('Students').filter(function (r) { return String(r.student_id) === parts[0]; })[0] || null;
}

function normUser_(u) { return String(u || '').trim().toLowerCase(); }

function publicStudent_(r) {
  return { id: String(r.student_id), username: String(r.username), name: String(r.name), grade: Number(r.grade), className: String(r['class']), track: track_(r.grade, r.track), school: school_(r.school) };
}

function signup_(b) {
  var user = normUser_(b.username), name = clip_(b.name, 60).trim(), grade = Number(b.grade), pw = String(b.password || '');
  if (!/^[^\s]{3,30}$/.test(user)) throw new Error('ឈ្មោះអ្នកប្រើត្រូវមាន ៣ ដល់ ៣០ តួ គ្មានដកឃ្លា');
  if (!name) throw new Error('សូមសរសេរឈ្មោះ');
  if (!(grade >= 1 && grade <= 12)) throw new Error('ថ្នាក់ត្រូវតែពី ១ ដល់ ១២');
  if (pw.length < 4 || pw.length > 64) throw new Error('ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៤ តួ');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var taken = rows_('Students').some(function (r) { return normUser_(r.username) === user; });
    if (taken) throw new Error('ឈ្មោះអ្នកប្រើនេះមានគេប្រើហើយ។ សូមជ្រើសឈ្មោះផ្សេង។');
    var id = 'S' + Utilities.getUuid().replace(/-/g, '').slice(0, 9).toUpperCase();
    var salt = Utilities.getUuid();
    var sh = sheet_('Students'), row = sh.getLastRow() + 1;
    sh.getRange(row, 1, 1, 8).setNumberFormat('@');
    sh.getRange(row, 4).setNumberFormat('0');
    sh.getRange(row, 6).setNumberFormat('yyyy-mm-dd hh:mm');
    sh.getRange(row, 1, 1, 8).setValues([[id, safe_(user), safe_(name), grade, safe_(clip_(b.className, 30)), new Date(), salt, hashPw_(salt, pw)]]);
    var tr = track_(grade, b.track);
    if (tr) sh.getRange(row, col_('Students', 'track')).setValue(tr);
    sh.getRange(row, col_('Students', 'school')).setValue(school_(b.school));
    return { token: makeToken_(id), student: { id: id, username: user, name: name, grade: grade, className: clip_(b.className, 30), track: tr, school: school_(b.school) } };
  } finally {
    lock.releaseLock();
  }
}

function login_(b) {
  var user = normUser_(b.username), cache = CacheService.getScriptCache(), key = 'lf_' + user.slice(0, 60);
  var fails = Number(cache.get(key) || 0);
  if (fails >= 8) throw new Error('ព្យាយាមខុសច្រើនដងពេក។ សូមរង់ចាំ ១០ នាទី។');
  var r = rows_('Students').filter(function (x) { return normUser_(x.username) === user; })[0];
  if (!r || hashPw_(String(r.salt), String(b.password || '')) !== String(r.password_hash)) {
    cache.put(key, String(fails + 1), 600);
    throw new Error('ឈ្មោះអ្នកប្រើ ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ');
  }
  cache.remove(key);
  return { token: makeToken_(String(r.student_id)), student: publicStudent_(r) };
}

function me_(b) {
  var st = studentFromToken_(b.token);
  if (!st) throw new Error('សូមចូលគណនីម្តងទៀត');
  var id = String(st.student_id);
  var history = rows_('Submissions').filter(function (s) { return String(s.student_id) === id; }).map(function (s) {
    return { id: String(s.exercise_id), title_km: String(s.exercise_title), score: Number(s.score) || 0, max: Number(s.max) || 0,
             pending: String(s.status) === 'Needs teacher' ? 1 : 0, at: s.time instanceof Date ? s.time.getTime() : Date.parse(s.time) || 0 };
  }).reverse().slice(0, 200);
  return { student: publicStudent_(st), history: history };
}

/** A student changes their own grade, and their track for grade 12. */
function setClass_(b) {
  var st = studentFromToken_(b.token);
  if (!st) throw new Error('សូមចូលគណនីម្តងទៀត');
  var grade = Number(b.grade);
  if (!(grade >= 1 && grade <= 12)) throw new Error('ថ្នាក់ត្រូវតែពី ១ ដល់ ១២');
  var tr = track_(grade, b.track);
  if (grade === 12 && !tr) throw new Error('សូមជ្រើសថ្នាក់វិទ្យាសាស្ត្រ ឬថ្នាក់សង្គម');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = sheet_('Students');
    sh.getRange(st._row, 4).setValue(grade);
    sh.getRange(st._row, col_('Students', 'track')).setValue(tr);
  } finally {
    lock.releaseLock();
  }
  st.grade = grade; st.track = tr;
  return { student: publicStudent_(st) };
}

function teacherReset_(b) {
  var user = normUser_(b.username);
  var r = rows_('Students').filter(function (x) { return normUser_(x.username) === user; })[0];
  if (!r) throw new Error('រកមិនឃើញឈ្មោះអ្នកប្រើនេះទេ');
  var pin = String(Math.floor(100000 + Math.random() * 900000)), salt = Utilities.getUuid();
  sheet_('Students').getRange(r._row, 7, 1, 2).setValues([[salt, hashPw_(salt, pin)]]);
  return { username: String(r.username), name: String(r.name), password: pin };
}

/* ---------- teachers ---------- */

function checkTeacher_(code) {
  var cache = CacheService.getScriptCache();
  var fails = Number(cache.get('fails') || 0);
  if (fails >= 10) throw new Error('លេខកូដខុសច្រើនដងពេក។ សូមព្យាយាមម្តងទៀតក្នុង ១០ នាទី។');
  var real = setting_('teacher_code');
  if (!real || String(code || '').trim() !== real) {
    cache.put('fails', String(fails + 1), 600);
    throw new Error('លេខកូដគ្រូមិនត្រឹមត្រូវ');
  }
}

function teacherData_() {
  var subs = rows_('Submissions');
  var byId = {};
  subs.forEach(function (s) { byId[String(s.submission_id)] = s; });
  var qopt = {};
  rows_('Questions').forEach(function (q) { qopt[String(q.exercise_id).trim() + '|' + Number(q.n)] = String(q.options || ''); });
  var pending = rows_('Answers').filter(function (a) {
    var at = normType_(a.type);
    return (at === 'long' || at === 'draw') && a.points === '' && byId[String(a.submission_id)];
  }).map(function (a) {
    var s = byId[String(a.submission_id)];
    return { submission_id: String(a.submission_id), n: Number(a.n), question: String(a.question), type: normType_(a.type), grid: qopt[String(s.exercise_id).trim() + '|' + Number(a.n)] || '',
             answer: String(a.student_answer), guide: String(a.correct_answer), max: Number(a.max_points) || 1,
             name: String(s.name), grade: Number(s.grade), className: String(s['class']), track: String(s.track || ''), school: school_(s.school),
             exercise: String(s.exercise_title), time: s.time instanceof Date ? s.time.toISOString() : String(s.time) };
  });
  var recent = subs.slice(-3000).reverse().map(function (s) {
    return { time: s.time instanceof Date ? s.time.toISOString() : String(s.time), id: String(s.submission_id),
             name: String(s.name), grade: Number(s.grade), className: String(s['class']), track: String(s.track || ''), school: school_(s.school), student_id: String(s.student_id || ''),
             exercise_id: String(s.exercise_id), exercise: String(s.exercise_title),
             score: Number(s.score) || 0, max: Number(s.max) || 0, status: String(s.status) };
  });
  var students = rows_('Students').map(function (r) { return { id: String(r.student_id), username: String(r.username), name: String(r.name), grade: Number(r.grade), className: String(r['class']), track: track_(r.grade, r.track), school: school_(r.school) }; });
  return { pending: pending, recent: recent, students: students };
}

function teacherGrade_(b) {
  var id = String(b.submission_id || ''), n = Number(b.n);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var row = rows_('Answers').filter(function (a) { return String(a.submission_id) === id && Number(a.n) === n; })[0];
    if (!row) throw new Error('រកមិនឃើញចម្លើយនេះទេ');
    var max = Number(row.max_points) || 1;
    var pts = Math.max(0, Math.min(max, Number(b.points)));
    if (isNaN(pts)) throw new Error('ពិន្ទុត្រូវតែជាលេខ');
    sheet_('Answers').getRange(row._row, 7).setValue(pts);
    return { points: pts };
  } finally {
    lock.releaseLock();
  }
}

/** Optional: run once from the editor to add any missing tabs. */
function setup() {
  Object.keys(TABS).forEach(sheet_);
  if (!setting_('teacher_code')) {
    sheet_('Settings').appendRow(['teacher_code', String(Math.floor(100000 + Math.random() * 900000))]);
  }
  if (!setting_('show_answers')) sheet_('Settings').appendRow(['show_answers', 'yes']);
  if (!setting_('require_account')) sheet_('Settings').appendRow(['require_account', 'yes']);
}
