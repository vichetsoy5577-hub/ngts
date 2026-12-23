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
 *   y² = 8x , x²/25 + y²/9 = 1 , x²/16 − y²/9 = 1   a parabola, ellipse or hyperbola drawn with the conic tools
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
    } else if (/^(pv|ph|el|hx|hy)$/.test(s.t) && num(s.a) && num(s.b)) {
      var h = s.a[0], kk = s.a[1], wx = Math.abs(s.b[0] - h), wy = Math.abs(s.b[1] - kk), cp = [];
      if (s.t === 'pv') { if (!wx) return false; var A = (s.b[1] - kk) / (wx * wx); [-2, -1, -0.5, 0, 1, 3].forEach(function (t) { cp.push([h + t, kk + A * t * t]); }); }
      else if (s.t === 'ph') { if (!wy) return false; var B = (s.b[0] - h) / (wy * wy); [-2, -1, -0.5, 0, 1, 3].forEach(function (t) { cp.push([h + B * t * t, kk + t]); }); }
      else { if (!wx || !wy) return false;
        if (s.t === 'el') cp = [[h + wx, kk], [h - wx, kk], [h, kk + wy], [h, kk - wy], [h + wx * 0.6, kk + wy * 0.8], [h - wx * 0.8, kk - wy * 0.6]];
        else [-1.3, -0.4, 0, 0.7, 1.6].forEach(function (t) { var ch = (Math.exp(t) + Math.exp(-t)) / 2, sh = (Math.exp(t) - Math.exp(-t)) / 2;
          if (s.t === 'hx') { cp.push([h + wx * ch, kk + wy * sh]); cp.push([h - wx * ch, kk - wy * sh]); } else { cp.push([h + wx * sh, kk + wy * ch]); cp.push([h - wx * sh, kk - wy * ch]); } });
      }
      mine.push({ k: 'c', pts: cp });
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
        var ok = m.pts.every(function (p) { var v = mathEval_(f, { x: p[0], y: p[1] }); return isFinite(v) && Math.abs(v) < 1e-6 * (1 + Math.abs(p[0]) + Math.abs(p[1])) * (1 + Math.abs(p[0]) + Math.abs(p[1])); });
        if (ok) found = j;
      }
    }
    if (found < 0) return false;
    used[found] = true;
  }
  return true;
}
/* ---- end math answer checker ---- */
