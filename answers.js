/* ---- Typed answers ----
 * NGTS_ANS.tidy(q, given, subject)        a typed answer in the plain form the marking code reads, so that
 *                                         x^²  f′(x) = 2x  +6  3 cm  x = 2, y = 3  are read the way the student means them
 * NGTS_ANS.why(q, given, right, subject)  what is wrong in an answer that was marked wrong -> HTML, or ''
 * NGTS_ANS.unsure(s)                     true when a fraction may be missing its brackets
 * None of these changes a value: a wrong answer stays wrong. */
(function () {
  'use strict';
  var KH = '០១២៣៤៥៦៧៨៩', SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', NUM = '\\d+(?:[.,]\\d+)?';
  var MATH = /^(?:expr|factor|rad|eq|point)$/;
  /* f(x) =   f′(x) =   AB =   x₁ =   P(A ∩ B) =   (d): */
  var LABEL = /^[A-Za-zΑ-Ωα-ωΔ][\wΑ-Ωα-ω₀-₉]{0,5}'*\s*(?:\([^()=]*\))?\s*=\s*/;
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function digits(s) { return s.replace(/[⁰¹²³⁴-⁹]/g, function (c) { return SUP.indexOf(c); }).replace(/⁻/g, '-'); }
  function clean(s) {
    return String(s == null ? '' : s).replace(/[០-៩]/g, function (d) { return KH.indexOf(d); })
      .replace(/[\u200b\u200c\u200d\ufeff]/g, '').replace(/\u00a0/g, ' ')
      .replace(/[\u2212\u2013\u2014]/g, '-').replace(/＝/g, '=').replace(/[′’‘ʹ`´]/g, "'")
      .replace(/\^\s*(?=[⁰¹²³⁴-⁹⁻])/g, '')   /* the ^ key and then the ² key */
      .trim().replace(/[\s.។]+$/, '');
  }
  function bare(q) { return String(q || '').split(' || ')[0].replace(/\s*⟪[^⟫]*⟫\s*$/, '').trim(); }
  function unit(s) { return digits(s).toLowerCase().replace(/[\s^]/g, '').replace(/l$/, 'l'); }

  /* The units a question asks for: គិតជា cm²   (g)   ដឺក្រេ   % */
  function units(q) {
    var out = [], m, re = /គិតជា\s*([^\s។?|()]+)/g;
    while ((m = re.exec(q))) out.push(m[1]);
    if ((m = /(?:^|\s)\(([^()]*)\)\s*$/.exec(q)) && !/^[a-z]$/i.test(m[1].replace(/^[gmsLNJWVAMC]$/, ''))) out.push(m[1]);   /* (g) is a unit, (x) is not */
    if (/ដឺក្រេ/.test(q)) out.push('°', 'ដឺក្រេ');
    if (/ភាគរយ|\(%\)|តែលេខមុខ %|គិតជា %/.test(q)) out.push('%', 'ភាគរយ');
    if (/រៀល|៛/.test(out.join(' '))) out.push('រៀល', '៛');
    return out.map(unit);
  }
  /* One number, with or without its name and unit -> plain number or fraction; null when it is something else. */
  function number(given, question) {
    var s = clean(given).replace(LABEL, '').replace(/(\d)\s*x\s*(?=10\s*[\^⁻⁰¹²³⁴-⁹])/i, '$1×'), us = units(question), money = us.indexOf('៛') >= 0, m, neg = '';
    if (/^\((.*)\)$/.test(s) && !/[()]/.test(s.slice(1, -1))) s = s.slice(1, -1).trim();
    m = /^([^A-Za-zΑ-ω\u1780-\u17b3°%៛]*?)\s*([A-Za-zΑ-ω\u1780-\u17b3°%៛].*)$/.exec(s);
    if (m) {
      if (us.indexOf(unit(m[2])) >= 0) s = m[1];
      else if (m[2] === '%' && new RegExp('^[+-]?' + NUM + '$').test(m[1])) s = m[1] + '/100';
      else return null;
    }
    s = s.replace(/^\+\s*/, '');
    if ((m = new RegExp('^(-?)(\\d+)\\s+(\\d+)\\s*/\\s*(\\d+)$').exec(s))) return m[1] + (+m[2] * +m[4] + +m[3]) + '/' + m[4];   /* 1 1/2 */
    if ((m = new RegExp('^(-?' + NUM + ')\\s*[×x*·.]\\s*10\\s*(?:\\^\\s*\\(?\\s*([+-]?\\d+)\\s*\\)?|([⁻⁺]?[⁰¹²³⁴-⁹]+))$').exec(s))) {   /* 1.2 × 10⁻³ */
      var e = +(m[2] || digits(m[3].replace('⁺', ''))), v = Number(m[1].replace(',', '.') + 'e' + e);
      if (!isFinite(v) || Math.abs(e) > 30) return null;
      return e < 0 ? v.toFixed(Math.min(40, 12 - e)).replace(/0+$/, '').replace(/\.$/, '') : String(v);
    }
    s = s.replace(/\s+/g, '');
    if (/^-?\d{1,3}([.,]\d{3}){2,}$/.test(s) || (money && /^-?\d{1,3}[.,]\d{3}$/.test(s))) s = s.replace(/[.,]/g, '');   /* 1,500,000 */
    if ((m = new RegExp('^(-?)\\(?([+-]?)(' + NUM + ')\\)?/\\(?([+-]?)(' + NUM + ')\\)?$').exec(s))) {
      neg = [m[1], m[2], m[4]].filter(function (x) { return x === '-'; }).length % 2 ? '-' : '';
      return neg + m[3] + '/' + m[5];
    }
    return new RegExp('^-?' + NUM + '$').test(s) ? s : null;
  }
  /* (3, -2)   (3 ; -2)   x = 3, y = -2   x = 3 និង y = -2   M(1,5 ; 2) */
  function point(s) {
    s = s.replace(/^\([^()=]*\)\s*=\s*/, '').replace(/^(?:S|vec)?\s*=\s*(?=[({[])/, '').replace(/^[A-Za-z][₀-₉\d']*\s*=?\s*(?=[({[])/, '');
    s = s.replace(/\s*(?:និង|ឬ|\band\b|\bor\b)\s*/g, ' ; ');
    var p = s.indexOf(';') >= 0 ? s.split(';') : s.split(','), names = [];
    var whole = /^[({[]([\s\S]*)[)}\]]$/.exec(s);
    if (whole && !/=/.test(s)) { /* take the outer brackets off only when they belong together: not in (1+√3)/2, (1−√3)/2 */
      var d = 0, ok = true; s.split('').forEach(function (c, i) { if (/[({[]/.test(c)) d++; if (/[)}\]]/.test(c) && --d === 0 && i < s.length - 1) ok = false; });
      if (ok) p = whole[1].split(s.indexOf(';') >= 0 ? ';' : ',');
    }
    if (p.length < 2) return null;
    if (s.indexOf(';') >= 0) p = p.map(function (x) { return x.replace(/(\d),(?=\d)/g, '$1.'); });
    p = p.map(function (x) { x = x.trim(); var m = /^([a-z][₀-₉\d]*)\s*=\s*/i.exec(x); if (m) { names.push(m[1]); x = x.slice(m[0].length); } return x.replace(/^\+/, ''); });
    if (names.length === p.length) p = p.map(function (x, i) { return [names[i], x]; }).sort(function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0; }).map(function (x) { return x[1]; });
    return p.every(function (x) { return x !== '' && x.indexOf('=') < 0; }) ? '(' + p.join(', ') + ')' : null;
  }
  function tidy(q, given, subject) {
    var s, question = bare(q.question), n;
    if (!/^(?:short|expr|factor|rad|eq|point)$/.test(q.type) || String(given == null ? '' : given).trim() === '') return given;
    if (q.type === 'short') { n = number(given, question); return n !== null ? n : subject === 'math' ? clean(given) : given; }
    s = clean(given);
    if (q.type === 'point') return point(s) || s;
    if (q.type === 'eq') return s.replace(/^\(?[A-Za-zΔ][₀-₉\d']*\)?\s*:\s*/, '');
    s = s.replace(LABEL, '').replace(/^\+\s*/, '');
    if (/\+ C\)/.test(question) && !/c/i.test(s)) s = s.replace(/k\s*$/i, 'C');   /* any letter may name the constant */
    n = /គិតជា|ដឺក្រេ/.test(question) ? units(question) : []; /* 5 cm, 2√3 cm */
    var u = /^(.*[\dπ)])\s*([A-Za-z\u1780-\u17b3°%៛][^()+=*]*)$/.exec(s);
    if (u && n.indexOf(unit(u[2])) >= 0) s = u[1].trim();
    return s;
  }

  /* ---------- what is wrong ---------- */
  function show(type, s) { return '<b>' + (window.mathShowTyped(type, s) || esc(s)) + '</b>'; }
  function parse(s) { try { return mathParse_(s); } catch (e) { return null; } }
  /* The top-level + and − pieces of an answer, as text: 3x² − 2x + 1 -> 3x², −2x, +1 */
  function pieces(s) {
    s = s.replace(/[\u2212\u2013]/g, '-').replace(/\s+/g, '');
    var out = [], cur = '', d = 0;
    s.split('').forEach(function (c, i) {
      if (/[({[]/.test(c)) d++; if (/[)}\]]/.test(c)) d--;
      if (d === 0 && /[+-]/.test(c) && i && !/[\^*/×·÷+(-]/.test(s[i - 1])) { out.push(cur); cur = ''; }
      cur += c;
    });
    out.push(cur);
    return out.map(function (x) { return x.replace(/^\+/, ''); }).filter(String);
  }
  function list(a) { return a.map(function (x) { return show('expr', x); }).join(' , '); }
  /* The same answer with brackets put where students often forget them */
  function bracketed(s) {
    var out = [], d = 0, cut = -1;
    s.split('').forEach(function (c, i) { if (c === '(') d++; if (c === ')') d--; if (c === '/' && d === 0) cut = i; });
    if (cut > 0) {
      var a = s.slice(0, cut).trim(), b = s.slice(cut + 1).trim(), sum = pieces(a).length > 1;
      if (sum) out.push('(' + a + ')/' + b);
      if (pieces(b).length > 1) { out.push(a + '/(' + b + ')'); if (sum) out.push('(' + a + ')/(' + b + ')'); }
    }
    var tight = s.replace(/\/\s*(\d+(?:\.\d+)?(?:√(?:\([^()]*\)|\w+)|[a-z](?:\^\w+|[²³⁴-⁹]+)?)+)/gi, '/($1)');   /* 1/2√x -> 1/(2√x) */
    if (tight !== s) out.push(tight);
    return out;
  }
  function value(s) { var m = /^(-?[\d.,]+)(?:\/([\d.,]+))?$/.exec(String(s).replace(/[\u2212\u2013]/g, '-').replace(/\s+/g, '')); return m ? parseFloat(m[1].replace(',', '.')) / (m[2] ? parseFloat(m[2].replace(',', '.')) : 1) : NaN; }

  function whyNumber(given, right, question) {
    var g = value(given), r = value(right), k;
    if (isNaN(r)) return '';
    if (isNaN(g)) {
      var m = /^\s*[-+]?[\d.,\s/]+\s*([^\d\s.,/].*)$/.exec(clean(given));
      if (m && units(question).length) return 'ឯកតា ' + esc(m[1]) + ' មិនមែនជាឯកតាដែលសំណួរសួរទេ។';
      return 'សំណួរនេះត្រូវការចម្លើយជាលេខ។';
    }
    if (r !== 0 && Math.abs(g + r) <= Math.abs(r) * 1e-3) return 'លេខត្រូវហើយ ប៉ុន្តែសញ្ញា (+ ឬ −) ខុស។';
    if (r !== 0 && g !== 0 && Math.abs(r) !== 1 && Math.abs(g * r - 1) < 1e-3) return 'អ្នកសរសេរប្រភាគបញ្ច្រាស។ ពិនិត្យភាគយក និងភាគបែងម្តងទៀត។';
    if (r !== 0 && g / r > 0) {
      k = Math.log(g / r) / Math.LN10;
      if (Math.abs(k) > 0.5 && Math.abs(k - Math.round(k)) < 1e-3) return 'តួលេខត្រូវហើយ ប៉ុន្តែទីតាំងក្បៀស ឬការប្តូរឯកតាខុស។';
      if (Math.abs(g - r) <= Math.abs(r) * 0.02) return 'ជិតត្រូវហើយ។ ពិនិត្យការបង្គត់ម្តងទៀត។';
      if (Math.abs(g / r - 2) < 1e-3 || Math.abs(g / r - 0.5) < 1e-3) return g > r ? 'ចម្លើយរបស់អ្នកធំជាងចម្លើយត្រឹមត្រូវ 2 ដង។' : 'ចម្លើយរបស់អ្នកស្មើពាក់កណ្តាលនៃចម្លើយត្រឹមត្រូវ។';
    }
    return '';
  }
  function whyExpr(q, s, right) {
    if (!parse(s)) return (s.split('(').length !== s.split(')').length) ? 'វង់ក្រចកបើក និងបិទមិនគ្រប់គូ។' : 'ប្រព័ន្ធអានចម្លើយនេះមិនបាន។ ពិនិត្យសញ្ញា និងវង់ក្រចកម្តងទៀត។';
    if (mathEqual_(s, right)) return q.type === 'factor' ? 'តម្លៃត្រូវហើយ ប៉ុន្តែត្រូវសរសេរជាផលគុណកត្តា។' : q.type === 'rad' ? 'តម្លៃត្រូវហើយ ប៉ុន្តែមិនទាន់សម្រួលដល់រាងសាមញ្ញបំផុត។' : '';
    var fix = bracketed(s).filter(function (x) { return mathEqual_(x, right); })[0];
    if (fix) return 'អ្នកភ្លេចវង់ក្រចក។ ចម្លើយរបស់អ្នកត្រូវបានអានជា ' + show('expr', s) + ' ។ ត្រូវវាយ <b class="typed">' + esc(fix) + '</b> ។';
    if (/C\s*$/.test(right) && mathEqual_(s + '+C', right)) return 'អ្នកភ្លេចបូកចំនួនថេរ C។';
    if (mathEqual_('-(' + s + ')', right)) return 'សញ្ញាខុសទាំងអស់៖ ត្រូវប្តូរ + ទៅ − និង − ទៅ +។';
    var mine = pieces(s), key = pieces(right), n = key.length;
    if (n < 2) return isNaN(value(right)) ? '' : whyNumber(s, right, '');
    mine = mine.filter(function (x) { for (var i = 0; i < key.length; i++) if (mathEqual_(x, key[i])) { key.splice(i, 1); return false; } return true; });
    if (key.length === n) return '';
    return (mine.length ? 'ផ្នែកខុស៖ ' + list(mine) + ' ។ ' : '') + (key.length ? (mine.length ? 'ត្រូវជា៖ ' : 'នៅខ្វះ៖ ') + list(key) + ' ។ ' : '') + 'ផ្នែកផ្សេងទៀតត្រូវហើយ។';
  }
  function whyPoint(s, right) {
    var g = mathPointParts_(s), r = mathPointParts_(right), bad;
    if (!g || !r) return 'ត្រូវសរសេរចម្លើយជាគូ ឧទាហរណ៍ (2, 3)។';
    if (g.length !== r.length) return 'ចម្លើយត្រូវមាន ' + r.length + ' តម្លៃ ប៉ុន្តែអ្នកសរសេរ ' + g.length + ' ។';
    if (g.length === 2 && mathEqual_(g[0], r[1]) && mathEqual_(g[1], r[0])) return 'តម្លៃត្រូវហើយ ប៉ុន្តែលំដាប់បញ្ច្រាស។';
    bad = r.map(function (x, i) { return mathEqual_(g[i], x) ? 0 : i + 1; }).filter(Boolean);
    if (bad.length === r.length) return '';
    return 'តម្លៃទី ' + bad.join(' និងទី ') + ' ខុស។ តម្លៃផ្សេងទៀតត្រូវហើយ។';
  }
  function whyEq(s, right) {
    var g = mathEqSplit_(s), r = mathEqSplit_(right);
    if (s.indexOf('=') < 0) return 'ត្រូវសរសេរជាសមីការ ដែលមានសញ្ញា =។';
    if (!g) return 'ប្រព័ន្ធអានសមីការនេះមិនបាន។ ពិនិត្យសញ្ញា និងវង់ក្រចកម្តងទៀត។';
    function line(t) { /* y = mx + c */
      if (Object.keys(mathVars_(t)).some(function (v) { return v !== 'x' && v !== 'y'; })) return null;
      function f(x, y) { return mathEval_(t, { x: x, y: y }); }
      var o = f(0, 0), a = f(1, 0) - o, b = f(0, 1) - o;
      return b && Math.abs(f(2, 3) - 2 * a - 3 * b - o) < 1e-9 && Math.abs(f(-1, 2) + a - 2 * b - o) < 1e-9 ? { m: -a / b, c: -o / b } : null;
    }
    var L = line(g), R = r && line(r);
    if (!L || !R) return '';
    if (Math.abs(L.m - R.m) < 1e-9) return 'មេគុណប្រាប់ទិសត្រូវហើយ ប៉ុន្តែចំនួនថេរខុស។';
    if (Math.abs(L.c - R.c) < 1e-9) return 'ចំនួនថេរត្រូវហើយ ប៉ុន្តែមេគុណប្រាប់ទិសខុស។';
    return '';
  }
  function whyChem(given, right, question) {
    var C = window.NGTS_CHEM, r = C.equation(right), g;
    if (!r || !/[→=]/.test(right)) return /[A-Za-z]/.test(right) ? (C.badCase(given) ? 'ពិនិត្យអក្សរធំ និងអក្សរតូច៖ NaCl មិនមែន NACL។' : '') : whyNumber(number(given, question) || given, right, question);
    if (C.badCase(given)) return 'ពិនិត្យអក្សរធំ និងអក្សរតូច៖ NaCl មិនមែន NACL។';
    g = C.equation(given);
    if (!g) return 'ត្រូវសរសេរសមីការពេញ ដែលមានសញ្ញា → ។';
    function names(e) { return e.sides.map(function (t) { return t.map(function (x) { return x.f; }).sort().join('+'); }).join('>'); }
    if (names(g) !== names(r)) return 'សារធាតុក្នុងសមីការមិនត្រឹមត្រូវ។ ពិនិត្យរូបមន្តប្រតិករ និងផលិតផល។';
    var c = C.check(given);
    return c && !c.ok ? 'សារធាតុត្រូវហើយ ប៉ុន្តែសមីការមិនទាន់ថ្លឹង៖ ចំនួនអាតូម ' + c.rows.filter(function (x) { return x[1] !== x[2]; }).map(function (x) { return x[0]; }).join(', ') + ' នៅសងខាងមិនស្មើគ្នា។' : 'មេគុណមិនមែនជាចំនួនគត់តូចបំផុត។ សម្រួលមេគុណទាំងអស់។';
  }
  function why(q, given, right, subject) {
    given = String(given == null ? '' : given).trim();
    if (!given || !right || !/^(?:short|expr|factor|rad|eq|point)$/.test(q.type)) return '';
    var s = tidy(q, given, subject), h = '';
    try {
      if (q.type === 'eq') h = whyEq(s, right);
      else if (q.type === 'point') h = whyPoint(s, right);
      else if (MATH.test(q.type)) h = whyExpr(q, s, right);
      else if (subject === 'chemistry') h = whyChem(given, right, bare(q.question));
      else h = whyNumber(s, right, bare(q.question));
    } catch (e) { h = ''; }
    return h || 'ចម្លើយនេះមិនស្មើនឹងចម្លើយត្រឹមត្រូវទេ។ ធ្វើម្តងទៀត ហើយប្រៀបធៀបជំហាននីមួយៗ។';
  }
  window.NGTS_ANS = { tidy: tidy, why: why, unsure: function (s) { return bracketed(String(s)).length > 0; } };
})();
