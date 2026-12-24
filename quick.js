/* Questions for quick practice (#tool-quick), made fresh each time from random numbers.
 * Each topic has make(), which returns { q: question, a: right answer, d: [wrong answers], s: short solution }.
 * Maths is written as in lessons.js, for example "x² − 3x", "3/4", "√(16)".
 */
(function () {
  var SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', SUB = '₀₁₂₃₄₅₆₇₈₉';
  function R(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function nz(a, b) { var v; do { v = R(a, b); } while (!v); return v; }
  function pick(a) { return a[R(0, a.length - 1)]; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function n(v) { return String(Math.round(v * 1e6) / 1e6).replace('-', '−'); }
  function par(v) { return v < 0 ? '(' + n(v) + ')' : n(v); }                       /* −3 as (−3) after a sign */
  function sup(v) { return String(v).replace('-', '⁻').replace(/\d/g, function (c) { return SUP[c]; }); }
  function sub(v) { return String(v).replace(/\d/g, function (c) { return SUB[c]; }); }
  function fr(a, b) { if (b < 0) { a = -a; b = -b; } var g = gcd(a, b); a /= g; b /= g; return b === 1 ? n(a) : n(a) + '/' + b; }
  function plus(v) { return v < 0 ? ' − ' + n(-v) : ' + ' + n(v); }
  function term(c, x) { return c === 1 ? x : c === -1 ? '−' + x : n(c) + x; }       /* 1x as x */
  function poly(cs, x) { /* highest power first */
    var out = '', d = cs.length - 1; x = x || 'x';
    cs.forEach(function (c, i) {
      if (!c) return; var p = d - i, u = p === 0 ? '' : p === 1 ? x : x + sup(p), a = Math.abs(c), t = u ? (a === 1 ? u : n(a) + u) : n(a);
      out += out ? (c < 0 ? ' − ' : ' + ') + t : (c < 0 ? '−' : '') + t;
    });
    return out || '0';
  }
  function root(k) { /* √k in simplest form */
    var a = 1; for (var i = 2; i * i <= k; i++) while (k % (i * i) === 0) { k /= i * i; a *= i; }
    return k === 1 ? n(a) : (a === 1 ? '' : n(a)) + '√' + k;
  }
  function near(a) { return [a + 1, a - 1, a + 2, a + 10, a - 2].filter(function (v) { return v >= 0; }).map(n); }
  function T(id, name, make) { return { id: id, name: name, make: make }; }

  /* ---------- used in several grades ---------- */
  function addTo(max) { return function () { var a = R(1, max - 1), b = R(1, max - a); return { q: n(a) + ' + ' + n(b) + ' = ?', a: n(a + b), d: near(a + b), s: n(a) + ' + ' + n(b) + ' = ' + n(a + b) }; }; }
  function subTo(max) { return function () { var a = R(2, max), b = R(1, a); return { q: n(a) + ' − ' + n(b) + ' = ?', a: n(a - b), d: near(a - b), s: n(a - b) + ' + ' + n(b) + ' = ' + n(a) }; }; }
  function times(as, lo, hi) { return function () { var a = pick(as), b = R(lo, hi); return { q: n(a) + ' × ' + n(b) + ' = ?', a: n(a * b), d: [n(a * (b + 1)), n(a * (b - 1)), n(a * b + 1), n(a * b + 10)], s: n(a) + ' × ' + n(b) + ' = ' + n(a * b) }; }; }
  var ALL = [2, 3, 4, 5, 6, 7, 8, 9];

  var G = {
    1: [
      T('add', 'បូកដល់ 10', addTo(10)), T('sub', 'ដកដល់ 10', subTo(10)),
      T('next', 'លេខបន្ទាប់ និងលេខមុន', function () { var a = R(2, 18), up = Math.random() < 0.5; return { q: up ? 'លេខបន្ទាប់ពី ' + a + ' គឺ ?' : 'លេខមុន ' + a + ' គឺ ?', a: n(up ? a + 1 : a - 1), d: [n(up ? a - 1 : a + 1), n(a), n(a + 2), n(a + 3)], s: up ? a + ' + 1 = ' + (a + 1) : a + ' − 1 = ' + (a - 1) }; }),
      T('big', 'លេខធំជាងគេ', function () { var s = {}, l = []; while (l.length < 4) { var v = R(1, 20); if (!s[v]) { s[v] = 1; l.push(v); } } l.sort(function (a, b) { return a - b; }); return { q: 'លេខណាធំជាងគេ?', a: n(l[3]), d: [n(l[0]), n(l[1]), n(l[2])], s: l.join(' < ') }; })
    ],
    2: [
      T('add', 'បូកដល់ 100', addTo(100)), T('sub', 'ដកដល់ 100', subTo(100)), T('mul', 'គុណនឹង 2, 5 និង 10', times([2, 5, 10], 1, 10)),
      T('miss', 'រកលេខដែលបាត់', function () { var a = R(5, 60), b = R(5, 39); return { q: a + ' + ? = ' + (a + b), a: n(b), d: near(b).concat(n(a + b)), s: (a + b) + ' − ' + a + ' = ' + b }; })
    ],
    3: [
      T('mul', 'តារាងគុណ', times(ALL, 2, 10)),
      T('div', 'ចែក', function () { var a = pick(ALL), b = R(2, 10); return { q: a * b + ' ÷ ' + a + ' = ?', a: n(b), d: near(b), s: a + ' × ' + b + ' = ' + a * b }; }),
      T('add', 'បូកដល់ 1000', addTo(1000)), T('sub', 'ដកដល់ 1000', subTo(1000))
    ],
    4: [
      T('mul', 'គុណលេខពីរខ្ទង់', function () { var a = R(12, 89), b = R(3, 9), t = Math.floor(a / 10) * 10, u = a % 10; return { q: a + ' × ' + b + ' = ?', a: n(a * b), d: [n(a * b + 10), n(a * b - 10), n(a * b + b), n(t * b + u)], s: t + ' × ' + b + ' + ' + u + ' × ' + b + ' = ' + t * b + ' + ' + u * b + ' = ' + a * b }; }),
      T('rem', 'ចែកមានសំណល់', function () { var b = R(3, 9), c = R(4, 12), r = R(1, b - 1), a = b * c + r; return { q: 'រកសំណល់នៃ ' + a + ' ÷ ' + b, a: n(r), d: [n(r + 1), n(r - 1), n(c), n(b)], s: a + ' = ' + b + ' × ' + c + ' + ' + r }; }),
      T('frac', 'បូកប្រភាគភាគបែងដូចគ្នា', function () { var b = R(5, 12), a = R(1, b - 3), c = R(1, b - a - 1); return { q: a + '/' + b + ' + ' + c + '/' + b + ' = ?', a: fr(a + c, b), d: [fr(a + c, 2 * b), fr(a * c, b), fr(a + c + 1, b), fr(Math.abs(a - c) + 1, b + 1)], s: '(' + a + ' + ' + c + ')/' + b + ' = ' + (a + c) + '/' + b + (fr(a + c, b) === (a + c) + '/' + b ? '' : ' = ' + fr(a + c, b)) }; }),
      T('rect', 'បរិមាត្រ និងក្រឡាផ្ទៃចតុកោណកែង', function () { var a = R(5, 15), b = R(2, a - 1), S = Math.random() < 0.5; return { q: 'ចតុកោណកែងមានបណ្តោយ ' + a + ' cm និងទទឹង ' + b + ' cm ។ រក' + (S ? 'ក្រឡាផ្ទៃ' : 'បរិមាត្រ'), a: S ? a * b + ' cm²' : 2 * (a + b) + ' cm', d: S ? [2 * (a + b) + ' cm²', a + b + ' cm²', a * b + a + ' cm²'] : [a * b + ' cm', a + b + ' cm', 2 * a + b + ' cm'], s: S ? 'S = ' + a + ' × ' + b + ' = ' + a * b + ' cm²' : 'P = 2 × (' + a + ' + ' + b + ') = ' + 2 * (a + b) + ' cm' }; })
    ],
    5: [
      T('dec', 'បូក និងដកទសភាគ', function () { var a = R(21, 99) / 10, b = R(11, 199) / 100, m = Math.random() < 0.5, v = m ? a + b : a - b; return { q: n(a) + (m ? ' + ' : ' − ') + n(b) + ' = ?', a: n(v), d: [n(v + 0.1), n(v - 0.1), n(v + 1), n(v + 0.01)], s: 'តម្រៀបក្បៀសឱ្យត្រង់គ្នា៖ ' + n(a) + (m ? ' + ' : ' − ') + n(b) + ' = ' + n(v) }; }),
      T('frac', 'បូកប្រភាគភាគបែងខុសគ្នា', function () { var b = R(2, 6), d; do { d = R(2, 8); } while (d === b); var a = R(1, b - 1), c = R(1, d - 1), L = b * d / gcd(b, d); return { q: a + '/' + b + ' + ' + c + '/' + d + ' = ?', a: fr(a * d + b * c, b * d), d: [fr(a + c, b + d), fr(a + c, L), fr(a * d + b * c + 1, b * d), fr(a * c, b * d)], s: 'ភាគបែងរួម ' + L + ' ៖ ' + a * L / b + '/' + L + ' + ' + c * L / d + '/' + L + ' = ' + fr(a * d + b * c, b * d) }; }),
      T('pct', 'ភាគរយនៃចំនួន', function () { var p = pick([10, 20, 25, 50, 75, 5]), v = R(2, 20) * 20, r = p * v / 100; return { q: p + '% នៃ ' + v + ' = ?', a: n(r), d: [n(r * 2), n(r / 2), n(r + 10), n(v - r)], s: p + '/100 × ' + v + ' = ' + n(r) }; }),
      T('avg', 'មធ្យមភាគ', function () { var m = R(5, 15), a = R(1, 4), b = R(1, 4), l = [m - a, m + b, m + a - b]; return { q: 'រកមធ្យមភាគនៃ ' + l.join(' , '), a: n(m), d: near(m).concat(n(3 * m)), s: '(' + l.join(' + ') + ')/3 = ' + 3 * m + '/3 = ' + m }; }),
      T('vol', 'មាឌប្រលេពីប៉ែតកែង', function () { var a = R(3, 9), b = R(2, 6), c = R(2, 5); return { q: 'ប្រអប់មួយមានបណ្តោយ ' + a + ' cm ទទឹង ' + b + ' cm និងកម្ពស់ ' + c + ' cm ។ រកមាឌ', a: a * b * c + ' cm³', d: [a + b + c + ' cm³', a * b + ' cm³', 2 * a * b * c + ' cm³', a * b * c + a + ' cm³'], s: 'V = ' + a + ' × ' + b + ' × ' + c + ' = ' + a * b * c + ' cm³' }; })
    ],
    6: [
      T('fmul', 'គុណ និងចែកប្រភាគ', function () { var a = R(1, 7), b = R(a + 1, 9), c = R(1, 7), d = R(2, 9), m = Math.random() < 0.5; return { q: a + '/' + b + (m ? ' × ' : ' ÷ ') + c + '/' + d + ' = ?', a: m ? fr(a * c, b * d) : fr(a * d, b * c), d: [m ? fr(a * d, b * c) : fr(a * c, b * d), fr(b * c, a * d), fr(a + c, b + d), fr(a * c + 1, b * d)], s: m ? 'គុណភាគយកនឹងភាគយក ភាគបែងនឹងភាគបែង៖ ' + fr(a * c, b * d) : 'ចែកគឺគុណនឹងប្រភាគច្រាស៖ ' + a + '/' + b + ' × ' + d + '/' + c + ' = ' + fr(a * d, b * c) }; }),
      T('prop', 'សមាមាត្រ', function () { var u = R(3, 12) * 500, a = R(2, 5), b = R(6, 9); return { q: 'សៀវភៅ ' + a + ' ក្បាលថ្លៃ ' + u * a + ' រៀល។ ' + b + ' ក្បាលថ្លៃប៉ុន្មានរៀល?', a: n(u * b), d: [n(u * a * b), n(u * (b + 1)), n(u * (b - 1)), n(u * a + b)], s: '1 ក្បាល៖ ' + u * a + ' ÷ ' + a + ' = ' + u + ' រៀល ; ' + b + ' ក្បាល៖ ' + u * b + ' រៀល' }; }),
      T('speed', 'ល្បឿន ចម្ងាយ និងពេល', function () { var v = R(4, 12) * 5, t = R(2, 5); return { q: 'ម៉ូតូមួយបើកល្បឿន ' + v + ' km/h ក្នុងរយៈពេល ' + t + ' ម៉ោង។ រកចម្ងាយ', a: v * t + ' km', d: [v + t + ' km', v * (t + 1) + ' km', v * (t - 1) + ' km', v * t + 10 + ' km'], s: 'd = v × t = ' + v + ' × ' + t + ' = ' + v * t + ' km' }; }),
      T('disc', 'បញ្ចុះតម្លៃ', function () { var p = pick([10, 20, 25, 50]), v = R(4, 20) * 1000, r = v * (100 - p) / 100; return { q: 'អាវមួយថ្លៃ ' + v + ' រៀល បញ្ចុះ ' + p + '% ។ ត្រូវបង់ប៉ុន្មានរៀល?', a: n(r), d: [n(v * p / 100), n(v - p), n(r + 500), n(r - 500)], s: v + ' − ' + p + '/100 × ' + v + ' = ' + n(r) + ' រៀល' }; }),
      T('order', 'លំដាប់ប្រមាណវិធី', function () { var a = R(2, 20), b = R(2, 9), c = R(2, 9); return { q: a + ' + ' + b + ' × ' + c + ' = ?', a: n(a + b * c), d: [n((a + b) * c), n(a * b + c), n(a + b + c), n(a + b * c + 1)], s: 'គុណមុន៖ ' + a + ' + ' + b * c + ' = ' + (a + b * c) }; })
    ],
    7: [
      T('int', 'បូក ដក ចំនួនគត់រ៉ឺឡាទីហ្វ', function () { var a = nz(-15, 15), b = nz(-15, 15), m = Math.random() < 0.5, v = m ? a + b : a - b; return { q: n(a) + (m ? ' + ' : ' − ') + par(b) + ' = ?', a: n(v), d: [n(-v), n(m ? a - b : a + b), n(v + 2), n(v - 2), n(v + 1)], s: n(a) + (m ? plus(b) : plus(-b)) + ' = ' + n(v) }; }),
      T('intm', 'គុណ ចែក ចំនួនគត់រ៉ឺឡាទីហ្វ', function () { var a = nz(-9, 9), b = nz(-9, 9), m = Math.random() < 0.5, v = m ? a * b : a; return { q: m ? par(a) + ' × ' + par(b) + ' = ?' : par(a * b) + ' ÷ ' + par(b) + ' = ?', a: n(v), d: [n(-v), n(v + 1), n(v - 1), n(-v + 1), n(a + b)], s: 'សញ្ញាដូចគ្នាបាន + សញ្ញាខុសគ្នាបាន − ដូចនេះ ' + n(v) }; }),
      T('pow', 'ស្វ័យគុណ', function () { var a = R(2, 5), e = R(2, a > 3 ? 3 : 5), v = Math.pow(a, e); return { q: a + sup(e) + ' = ?', a: n(v), d: [n(a * e), n(v + a), n(Math.pow(a, e - 1)), n(a + e)], s: Array(e + 1).join(a + ' × ').slice(0, -3) + ' = ' + v }; }),
      T('eq', 'សមីការ ax + b = c', function () { var x = nz(-9, 9), a = R(2, 9), b = nz(-12, 12), c = a * x + b; return { q: 'ដោះស្រាយសមីការ ' + poly([a, b]) + ' = ' + n(c), a: 'x = ' + n(x), d: [-x, x + 1, x - 1, c - b, x + 2].map(function (v) { return 'x = ' + n(v); }), s: a + 'x = ' + n(c) + plus(-b) + ' = ' + n(c - b) + ' ⇒ x = ' + n(x) }; }),
      T('tri', 'មុំក្នុងត្រីកោណ', function () { var a = R(25, 80), b = R(25, 80), c = 180 - a - b; return { q: 'ត្រីកោណ ABC មាន A = ' + a + '° និង B = ' + b + '° ។ រកមុំ C', a: c + '°', d: [a + b + '°', c + 10 + '°', c - 10 + '°', 360 - a - b + '°'], s: 'C = 180° − ' + a + '° − ' + b + '° = ' + c + '°' }; }),
      T('area', 'ក្រឡាផ្ទៃត្រីកោណ', function () { var b = R(2, 9) * 2, h = R(3, 12); return { q: 'ត្រីកោណមានបាត ' + b + ' cm និងកម្ពស់ ' + h + ' cm ។ រកក្រឡាផ្ទៃ', a: b * h / 2 + ' cm²', d: [b * h + ' cm²', b + h + ' cm²', b * h / 2 + b + ' cm²', b * h / 2 + 1 + ' cm²'], s: 'S = ' + b + ' × ' + h + ' ÷ 2 = ' + b * h / 2 + ' cm²' }; })
    ],
    8: [
      T('exp', 'ពន្លាតកន្សោម', function () { var a = nz(-7, 7), b = nz(-7, 7); return { q: 'ពន្លាត (x' + plus(a) + ')(x' + plus(b) + ')', a: poly([1, a + b, a * b]), d: [poly([1, a * b, a + b]), poly([1, -(a + b), a * b]), poly([1, a + b, -a * b]), poly([1, 0, a * b]), poly([1, a - b, a * b])], s: 'x² + (' + n(a) + plus(b) + ')x' + plus(a * b) + ' = ' + poly([1, a + b, a * b]) }; }),
      T('law', 'ច្បាប់ស្វ័យគុណ', function () { var a = pick(['x', 'a', '2', '3', '5']), m = R(3, 9), k = R(2, m - 1), w = R(0, 2), v = [m + k, m - k, m * k][w]; return { q: w === 0 ? 'សម្រួល ' + a + sup(m) + ' × ' + a + sup(k) : w === 1 ? 'សម្រួល ' + a + sup(m) + ' ÷ ' + a + sup(k) : 'សម្រួល (' + a + sup(m) + ')' + sup(k), a: a + (v === 1 ? '' : sup(v)), d: [m + k, m - k, m * k, m + k + 1, m * k + 1].map(function (e) { return a + (e === 1 ? '' : sup(e)); }), s: w === 0 ? 'គុណ៖ បូកនិទស្សន្ត ' + m + ' + ' + k + ' = ' + v : w === 1 ? 'ចែក៖ ដកនិទស្សន្ត ' + m + ' − ' + k + ' = ' + v : 'ស្វ័យគុណនៃស្វ័យគុណ៖ គុណនិទស្សន្ត ' + m + ' × ' + k + ' = ' + v }; }),
      T('eq2', 'សមីការ ax + b = cx + d', function () { var x = nz(-7, 7), a = R(4, 9), c = R(1, a - 1), b = nz(-12, 12), e = a * x + b - c * x; return { q: 'ដោះស្រាយសមីការ ' + poly([a, b]) + ' = ' + poly([c, e]), a: 'x = ' + n(x), d: [-x, x + 1, x - 1, x + 2, e - b].map(function (v) { return 'x = ' + n(v); }), s: poly([a - c, 0]) + ' = ' + n(e - b) + ' ⇒ x = ' + n(x) }; }),
      T('pyt', 'ទ្រឹស្តីបទពីតាគ័រ', function () { var t = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [7, 24, 25]]), h = Math.random() < 0.5; return { q: h ? 'ត្រីកោណកែងមានជ្រុងជាប់មុំកែង ' + t[0] + ' និង ' + t[1] + ' ។ រកអ៊ីប៉ូតេនុស' : 'ត្រីកោណកែងមានអ៊ីប៉ូតេនុស ' + t[2] + ' និងជ្រុងមួយ ' + t[0] + ' ។ រកជ្រុងមួយទៀត', a: n(h ? t[2] : t[1]), d: (h ? [t[0] + t[1], t[2] + 1, t[2] - 1, t[1] - t[0]] : [t[2] - t[0], t[1] + 1, t[1] - 1, t[2] + t[0]]).map(n), s: h ? '√(' + t[0] + '² + ' + t[1] + '²) = √' + t[2] * t[2] + ' = ' + t[2] : '√(' + t[2] + '² − ' + t[0] + '²) = √' + t[1] * t[1] + ' = ' + t[1] }; }),
      T('id', 'ឯកលក្ខណៈភាព', function () { var a = R(1, 9), k = R(1, 3), w = R(0, 2), A = term(k, 'x'); return w === 2 ? { q: 'ពន្លាត (' + A + ' + ' + a + ')(' + A + ' − ' + a + ')', a: poly([k * k, 0, -a * a]), d: [poly([k * k, 0, a * a]), poly([k * k, 2 * k * a, -a * a]), poly([k * k, -2 * k * a, a * a]), poly([k * k, 0, -2 * a])], s: '(a + b)(a − b) = a² − b² ⇒ ' + poly([k * k, 0, -a * a]) } : (function (s) { return { q: 'ពន្លាត (' + A + plus(s * a) + ')²', a: poly([k * k, 2 * s * k * a, a * a]), d: [poly([k * k, 0, a * a]), poly([k * k, -2 * s * k * a, a * a]), poly([k * k, s * k * a, a * a]), poly([k * k, 2 * s * k * a, -a * a])], s: '(a ± b)² = a² ± 2ab + b² ⇒ ' + poly([k * k, 2 * s * k * a, a * a]) }; })(w ? 1 : -1); })
    ],
    9: [
      T('rad', 'សម្រួលឫសការេ', function () { var k = R(2, 6), m = pick([2, 3, 5, 6, 7]); return { q: 'សម្រួល √' + k * k * m, a: k + '√' + m, d: [m + '√' + k, k * k + '√' + m, k + '√' + (m + 1), n(k * m), (k + 1) + '√' + m], s: '√' + k * k * m + ' = √(' + k * k + ' × ' + m + ') = ' + k + '√' + m }; }),
      T('fac', 'ដាក់ជាផលគុណកត្តា', function () { var a = nz(-7, 7), b; do { b = nz(-7, 7); } while (b === -a); var f = function (p, q) { if (p > q) { var t = p; p = q; q = t; } return p === q ? '(x' + plus(p) + ')²' : '(x' + plus(q) + ')(x' + plus(p) + ')'; }; return { q: 'ដាក់ជាផលគុណកត្តា ' + poly([1, a + b, a * b]), a: f(a, b), d: [f(-a, -b), f(a, -b), f(-a, b), f(a + 1, b - 1), f(a * b, 1)], s: 'រកពីរចំនួនដែលមានផលបូក ' + n(a + b) + ' និងផលគុណ ' + n(a * b) + ' ៖ ' + n(a) + ' និង ' + n(b) }; }),
      T('line', 'មេគុណប្រាប់ទិសនៃបន្ទាត់', function () { var m = nz(-4, 4), x = R(-4, 3), dx = R(1, 4), y = R(-5, 5), A = '(' + n(x) + ', ' + n(y) + ')', B = '(' + n(x + dx) + ', ' + n(y + m * dx) + ')'; return { q: 'រកមេគុណប្រាប់ទិសនៃបន្ទាត់កាត់តាម A' + A + ' និង B' + B, a: n(m), d: [n(-m), fr(1, m), n(m + 1), n(m * dx), n(m - 1)], s: 'a = (' + n(y + m * dx) + ' − ' + par(y) + ')/(' + n(x + dx) + ' − ' + par(x) + ') = ' + n(m * dx) + '/' + dx + (dx === 1 ? '' : '') + ' = ' + n(m) }; }),
      T('sys', 'ប្រព័ន្ធសមីការ', function () { var x = nz(-6, 6), y = nz(-6, 6), f = function (a, b) { return '(' + n(a) + ', ' + n(b) + ')'; }; return { q: 'រកគូ (x, y) ដែល x + y = ' + n(x + y) + ' និង x − y = ' + n(x - y), a: f(x, y), d: [f(y, x), f(-x, -y), f(x, -y), f(x + 1, y - 1), f(x + 1, y)], s: 'បូកសមីការទាំងពីរ៖ 2x = ' + n(2 * x) + ' ⇒ x = ' + n(x) + ' , y = ' + n(y) }; }),
      T('trig', 'sin cos tan ក្នុងត្រីកោណកែង', function () { var t = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17]]), w = pick(['sin', 'cos', 'tan']), v = { sin: [t[0], t[2]], cos: [t[1], t[2]], tan: [t[0], t[1]] }; return { q: 'ត្រីកោណ ABC កែងត្រង់ A មាន AC = ' + t[0] + ' , AB = ' + t[1] + ' និង BC = ' + t[2] + ' ។ រក ' + w + ' B', a: v[w].join('/'), d: ['sin', 'cos', 'tan'].map(function (k) { return v[k].join('/'); }).concat([t[1] + '/' + t[0], t[2] + '/' + t[0]]), s: { sin: 'sin B = ឈម/អ៊ីប៉ូតេនុស = AC/BC', cos: 'cos B = ជាប់/អ៊ីប៉ូតេនុស = AB/BC', tan: 'tan B = ឈម/ជាប់ = AC/AB' }[w] + ' = ' + v[w].join('/') }; }),
      T('prob', 'ប្រូបាប៊ីលីតេ', function () { var r = R(2, 7), b = R(2, 7), g = R(1, 5), N = r + b + g; return { q: 'ថង់មួយមានឃ្លីក្រហម ' + r + ' ខៀវ ' + b + ' និងបៃតង ' + g + ' ។ ចាប់យកឃ្លីមួយដោយចៃដន្យ។ រកប្រូបាប៊ីលីតេដែលបានក្រហម', a: fr(r, N), d: [fr(r, b + g), fr(b, N), fr(g, N), fr(1, r), fr(N - r, N)], s: 'ករណីស្រប ' + r + ' ករណីអាច ' + N + ' ៖ P = ' + fr(r, N) }; })
    ],
    10: [
      T('disc', 'ឌីសគ្រីមីណង់', function () { var a = R(1, 4), b = nz(-8, 8), c = nz(-6, 6), D = b * b - 4 * a * c; return { q: 'គណនា Δ នៃសមីការ ' + poly([a, b, c]) + ' = 0', a: n(D), d: [n(b * b + 4 * a * c), n(b - 4 * a * c), n(D + 4), n(-D), n(b * b - a * c)], s: 'Δ = b² − 4ac = ' + b * b + plus(-4 * a * c) + ' = ' + n(D) }; }),
      T('quad', 'សមីការដឺក្រេទី 2', function () { var a = nz(-7, 7), b; do { b = nz(-7, 7); } while (b === a || b === -a); var f = function (p, q) { return 'x = ' + n(Math.min(p, q)) + ' ឬ x = ' + n(Math.max(p, q)); }; return { q: 'ដោះស្រាយសមីការ ' + poly([1, -a - b, a * b]) + ' = 0', a: f(a, b), d: [f(-a, -b), f(a, -b), f(-a, b), f(a + 1, b), f(a, b + 1)], s: '(x' + plus(-a) + ')(x' + plus(-b) + ') = 0' }; }),
      T('vert', 'កំពូលប៉ារ៉ាបូល', function () { var h = nz(-5, 5), k = nz(-6, 6), f = function (a, b) { return '(' + n(a) + ', ' + n(b) + ')'; }; return { q: 'រកកំពូលនៃប៉ារ៉ាបូល y = ' + poly([1, -2 * h, h * h + k]), a: f(h, k), d: [f(-h, k), f(h, -k), f(-2 * h, h * h + k), f(h, h * h + k), f(-h, -k)], s: 'x = −b/(2a) = ' + n(h) + ' ; y = ' + n(k) }; }),
      T('rem', 'សំណល់នៃវិធីចែកពហុធា', function () { var c = nz(-3, 3), p = [1, R(-4, 4), nz(-5, 5), nz(-6, 6)], v = function (x) { return p.reduce(function (s, k) { return s * x + k; }, 0); }; return { q: 'រកសំណល់នៃ P(x) = ' + poly(p) + ' ចែកនឹង x' + plus(-c), a: n(v(c)), d: [n(v(-c)), n(p[3]), n(v(c) + 1), n(-v(c)), n(v(c) - 2)], s: 'តាមទ្រឹស្តីបទសំណល់ r = P(' + n(c) + ') = ' + n(v(c)) }; }),
      T('dist', 'ចម្ងាយរវាងពីរចំណុច', function () { var x = R(-4, 4), y = R(-4, 4), a = nz(-6, 6), b = nz(-6, 6), K = a * a + b * b; return { q: 'គណនា AB បើ A(' + n(x) + ', ' + n(y) + ') និង B(' + n(x + a) + ', ' + n(y + b) + ')', a: root(K), d: [n(Math.abs(a) + Math.abs(b)), root(K + 1), n(K), root(Math.abs(a * a - b * b) || 2), root(K + 3)], s: 'AB = √(' + par(a) + '² + ' + par(b) + '²) = √' + K + (root(K) === '√' + K ? '' : ' = ' + root(K)) }; }),
      T('set', 'សំណុំ៖ ប្រសព្វ និងប្រជុំ', function () { var a = R(8, 20), b = R(8, 20), c = R(2, 7); return { q: 'គេឱ្យ n(A) = ' + a + ' , n(B) = ' + b + ' និង n(A ∩ B) = ' + c + ' ។ រក n(A ∪ B)', a: n(a + b - c), d: [n(a + b), n(a + b + c), n(a + b - 2 * c), n(a - c), n(b - c)], s: 'n(A ∪ B) = n(A) + n(B) − n(A ∩ B) = ' + (a + b - c) }; })
    ],
    11: [
      T('arit', 'ស្វ៊ីតនព្វន្ត', function () { var a = R(-5, 9), d = nz(-4, 6), k = R(8, 25), v = a + (k - 1) * d; return { q: 'ស្វ៊ីតនព្វន្តមាន u₁ = ' + n(a) + ' និងផលសងរួម d = ' + n(d) + ' ។ រក u' + sub(k), a: n(v), d: [n(a + k * d), n(v - d), n(a * d), n(v + 1), n(k * d)], s: 'uₙ = u₁ + (n − 1)d = ' + n(a) + ' + ' + (k - 1) + ' × ' + par(d) + ' = ' + n(v) }; }),
      T('geo', 'ស្វ៊ីតធរណីមាត្រ', function () { var a = R(1, 5), q = pick([2, 3, -2]), k = R(4, 6), v = a * Math.pow(q, k - 1); return { q: 'ស្វ៊ីតធរណីមាត្រមាន u₁ = ' + a + ' និងផលធៀបរួម q = ' + n(q) + ' ។ រក u' + sub(k), a: n(v), d: [n(v * q), n(v / q), n(a + (k - 1) * q), n(-v), n(a * q * (k - 1))], s: 'uₙ = u₁ × qⁿ⁻¹ = ' + a + ' × ' + par(q) + sup(k - 1) + ' = ' + n(v) }; }),
      T('sum', 'ផលបូកស្វ៊ីតនព្វន្ត', function () { var a = R(1, 8), d = R(1, 5), k = pick([10, 20]), l = a + (k - 1) * d, S = k * (a + l) / 2; return { q: 'គណនាផលបូក ' + k + ' តួដំបូងនៃស្វ៊ីតនព្វន្ត u₁ = ' + a + ' , d = ' + d, a: n(S), d: [n(S * 2), n(S + k), n(k * a), n(S - k), n(k * l)], s: 'u' + sub(k) + ' = ' + l + ' ⇒ S = ' + k + ' × (' + a + ' + ' + l + ')/2 = ' + S }; }),
      T('log', 'លោការីត', function () { var b = pick([2, 3, 5, 10]), k = R(2, b === 2 ? 6 : b === 3 ? 4 : 3), w = Math.random() < 0.5; return w ? { q: 'គណនា log' + sub(b) + '(' + Math.pow(b, k) + ')', a: n(k), d: [n(k + 1), n(k - 1), n(Math.pow(b, k) / b), n(-k), n(b)], s: b + sup(k) + ' = ' + Math.pow(b, k) } : { q: 'ដោះស្រាយសមីការ ' + b + 'ˣ = ' + Math.pow(b, k), a: 'x = ' + k, d: [k + 1, k - 1, Math.pow(b, k) / b, -k].map(function (v) { return 'x = ' + n(v); }), s: Math.pow(b, k) + ' = ' + b + sup(k) + ' ⇒ x = ' + k }; }),
      T('trig', 'តម្លៃត្រីកោណមាត្រ', function () { var t = [['π/6', '1/2', '√3/2', '√3/3'], ['π/4', '√2/2', '√2/2', '1'], ['π/3', '√3/2', '1/2', '√3'], ['2π/3', '√3/2', '−1/2', '−√3'], ['3π/4', '√2/2', '−√2/2', '−1'], ['5π/6', '1/2', '−√3/2', '−√3/3'], ['π', '0', '−1', '0']], r = pick(t), w = R(1, 3), f = ['', 'sin', 'cos', 'tan'][w]; return { q: 'គណនា ' + f + '(' + r[0] + ')', a: r[w], d: [r[1], r[2], r[3], '1/2', '−1/2', '√3/2', '−√2/2'], s: f + '(' + r[0] + ') = ' + r[w] }; }),
      T('rad', 'ដឺក្រេ និងរ៉ាដ្យង់', function () { var t = pick([[30, 'π/6'], [45, 'π/4'], [60, 'π/3'], [90, 'π/2'], [120, '2π/3'], [135, '3π/4'], [150, '5π/6'], [270, '3π/2']]); return { q: 'ប្តូរ ' + t[0] + '° ជារ៉ាដ្យង់', a: t[1], d: ['π/6', 'π/3', '2π/3', '3π/4', 'π/2', '5π/6'].sort(function () { return Math.random() - 0.5; }), s: t[0] + ' × π/180 = ' + t[1] }; })
    ],
    12: [
      T('der', 'ដេរីវេពហុធា', function () { var a = nz(-5, 5), b = nz(-6, 6), c = nz(-9, 9), p = R(2, 3), f = p === 2 ? [a, b, c] : [a, b, 0, c], g = p === 2 ? [2 * a, b] : [3 * a, 2 * b, 0]; return { q: 'រក f′(x) បើ f(x) = ' + poly(f), a: poly(g), d: [poly(g.slice(0, -1).concat(g[g.length - 1] + c)), poly(p === 2 ? [a, b] : [a, b, 0]), poly(g.map(function (v) { return -v; })), poly(p === 2 ? [2 * a, b, 0] : [3 * a, b, 0])], s: '(xⁿ)′ = nxⁿ⁻¹ ⇒ f′(x) = ' + poly(g) }; }),
      T('der2', 'ដេរីវេ eˣ ln x sin x cos x', function () { var k = R(2, 6), t = pick([['e' + sup(k) + 'ˣ', k + 'e' + sup(k) + 'ˣ', ['e' + sup(k) + 'ˣ', k + 'xe' + sup(k) + 'ˣ', '−' + k + 'e' + sup(k) + 'ˣ'], '(eᵘ)′ = u′eᵘ'], [k + 'ln x', k + '/x', [k + 'x', '1/x', '−' + k + '/x²'], '(ln x)′ = 1/x'], ['sin(' + k + 'x)', k + 'cos(' + k + 'x)', ['cos(' + k + 'x)', '−' + k + 'cos(' + k + 'x)', k + 'sin(' + k + 'x)'], '(sin u)′ = u′cos u'], ['cos(' + k + 'x)', '−' + k + 'sin(' + k + 'x)', [k + 'sin(' + k + 'x)', '−sin(' + k + 'x)', '−' + k + 'cos(' + k + 'x)'], '(cos u)′ = −u′sin u'], ['√x', '1/(2√x)', ['2√x', '1/√x', '−1/(2√x)'], '(√x)′ = 1/(2√x)']]); return { q: 'រក f′(x) បើ f(x) = ' + t[0], a: t[1], d: t[2], s: t[3] }; }),
      T('lim', 'លីមីត', function () { if (Math.random() < 0.5) { var a = nz(-6, 6), b; do { b = nz(-6, 6); } while (b === a); return { q: 'គណនា lim (x→' + n(a) + ') (' + poly([1, -a - b, a * b]) + ')/(x' + plus(-a) + ')', a: n(a - b), d: ['0', '+∞', n(a + b), n(b - a), n(a - b + 1)], s: 'ភាគយក = (x' + plus(-a) + ')(x' + plus(-b) + ') ⇒ លីមីត = ' + n(a) + plus(-b) + ' = ' + n(a - b) }; } var p = nz(-8, 8), q = R(2, 6), r = nz(-9, 9), t = nz(-9, 9); return { q: 'គណនា lim (x→+∞) (' + poly([p, r]) + ')/(' + poly([q, t]) + ')', a: fr(p, q), d: ['0', '+∞', fr(r, t), fr(q, p), fr(-p, q)], s: 'យកតួដែលមានដឺក្រេខ្ពស់ជាងគេ៖ ' + poly([p, 0]) + '/(' + poly([q, 0]) + ')' + ' = ' + fr(p, q) }; }),
      T('int', 'អាំងតេក្រាលកំណត់', function () { var a = R(1, 4), b = nz(-5, 5), u = R(1, 4), v = a * u * u + b * u; return { q: 'គណនា ∫ (0→' + u + ') (' + poly([2 * a, b]) + ') dx', a: n(v), d: [n(2 * a * u + b), n(v + u), n(2 * a * u * u + b * u), n(-v), n(v - 2)], s: '= [' + poly([a, b, 0]) + '](0→' + u + ') = ' + n(v) }; }),
      T('cx', 'ចំនួនកុំផ្លិច', function () { var a = nz(-4, 4), b = nz(-4, 4), c = nz(-4, 4), d = nz(-4, 4), z = function (p, q) { return !q ? n(p) : !p ? term(q, 'i') : n(p) + (q < 0 ? ' − ' : ' + ') + term(Math.abs(q), 'i'); }, x = a * c - b * d, y = a * d + b * c; return { q: 'គណនា (' + z(a, b) + ')(' + z(c, d) + ')', a: z(x, y), d: [z(a * c + b * d, y), z(x, -y), z(a * c, b * d), z(-x, y), z(x + 1, y)], s: 'ប្រើ i² = −1 ៖ ' + n(a * c) + plus(-b * d) + ' + (' + n(a * d) + plus(b * c) + ')i = ' + z(x, y) }; }),
      T('comb', 'បន្សំ C(n, p)', function () { var N = R(5, 10), p = R(2, 3), v = p === 2 ? N * (N - 1) / 2 : N * (N - 1) * (N - 2) / 6; return { q: 'គេជ្រើសរើសសិស្ស ' + p + ' នាក់ក្នុងចំណោម ' + N + ' នាក់។ មានប៉ុន្មានរបៀប?', a: n(v), d: [n(p === 2 ? v * 2 : v * 6), n(N * p), n(v + N), n(v - 1), n(N + p)], s: 'C(' + N + ', ' + p + ') = ' + (p === 2 ? N + ' × ' + (N - 1) + '/2' : '(' + N + ' × ' + (N - 1) + ' × ' + (N - 2) + ')/6') + ' = ' + v }; })
    ]
  };

  /* four different answers in random order */
  function make(topic) {
    for (var k = 0; k < 50; k++) {
      var o = topic.make(), seen = {}, list = [o.a]; seen[o.a] = 1;
      o.d.forEach(function (d) { if (list.length < 4 && !seen[d] && !/NaN|Infinity|undefined/.test(d)) { seen[d] = 1; list.push(d); } });
      if (list.length < 4) continue;
      for (var i = 3; i > 0; i--) { var j = R(0, i), t = list[i]; list[i] = list[j]; list[j] = t; }
      return { q: o.q, a: o.a, options: list, s: o.s };
    }
    throw new Error('quick: ' + topic.id);
  }
  window.NGTS_QUICK = { topics: G, make: make };
})();
