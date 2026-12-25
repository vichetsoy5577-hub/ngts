/* Chemistry: formulas, equations, the periodic table and the chemistry tool (#tool-chem).
 * NGTS_CHEM.text(s)        'H2SO4', '2H2 + O2 -> 2H2O', 'SO4^2-' -> the same with real subscripts, arrows and charges
 * NGTS_CHEM.typed(s)       the same for what a student typed, which may be untidy
 * NGTS_CHEM.send(v, q)     the typed answer in one standard form, so H₂O, H2O and 2H2+O2=2H2O are all marked the same way
 * NGTS_CHEM.mass(f)        molar mass; .check(eq) counts the atoms on both sides; .table(symbols) the periodic table
 * Atomic masses are the rounded ones used in the Grade 9 book.
 */
(function () {
  'use strict';
  /* symbol, atomic mass, Khmer name, valences (names and valences only where the Grade 9 book gives them) */
  var EL = ('H 1 អ៊ីដ្រូសែន 1|He 4 អេល្យូម 0|Li 7 លីចូម 1|Be 9 បេរីល្យូម 2|B 11 បរ 3|C 12 កាបូន 2,4|N 14 អាសូត 3,5|O 16 អុកស៊ីសែន 2|F 19 ភ្លុយអរ 1|Ne 20 ណេអុង 0|' +
    'Na 23 សូដ្យូម 1|Mg 24 ម៉ាញេស្យូម 2|Al 27 អាលុយមីញ៉ូម 3|Si 28 ស៊ីលីស្យូម 4|P 31 ផូស្វ័រ 3,5|S 32 ស្ពាន់ធ័រ 2,4,6|Cl 35.5 ក្លរ 1,3,5,7|Ar 40 អាកុង 0|' +
    'K 39 ប៉ូតាស្យូម 1|Ca 40 កាល់ស្យូម 2|Sc 45 ស្កង់ដ្យូម 3|Ti 48 ទីតាន 3,4|V 51|Cr 52 ក្រូម 2,3,6|Mn 55 ម៉ង់កាណែស 2,3,4,6,7|Fe 56 ដែក 2,3|Co 59 កូបាល់ 2,3|Ni 59 នីកែល 2,3|Cu 64 ទង់ដែង 1,2|Zn 65 ស័ង្កសី 2|Ga 70|Ge 73|As 75|Se 79|Br 80 ប្រូម 1,3,5,7|Kr 84 គ្រីបតុង 0|' +
    'Rb 85 រុយប៊ីដ្យូម 1|Sr 88 ស្ត្រង់ចូម 2|Y 89|Zr 91|Nb 93|Mo 96|Tc 98|Ru 101|Rh 103|Pd 106|Ag 108 ប្រាក់ 1|Cd 112|In 115|Sn 119 សំណប៉ាហាំង 2,4|Sb 122|Te 128 តែលូ 2,4,6|I 127 អ៊ីយ៉ូត 1,3,5,7|Xe 131 សេណុង 0|' +
    'Cs 133 សេស្យូម 1|Ba 137 បារ្យូម 2|La 139|Ce 140|Pr 141|Nd 144|Pm 145|Sm 150|Eu 152|Gd 157|Tb 159|Dy 163|Ho 165|Er 167|Tm 169|Yb 173|Lu 175|Hf 178|Ta 181|W 184 តង់ស្តែន 2,3,4,5,6|Re 186|Os 190|Ir 192|Pt 195 ប្លាទីន 2,4|Au 197 មាស 1,3|Hg 201 បារត 1,2|Tl 204|Pb 207 សំណ 2,4|Bi 209|Po 209 ប៉ូឡូញ៉ូម 2,4|At 210 អាស្តាត 1,3,5,7|Rn 222 រ៉ាដុង 0|' +
    'Fr 223 ហ្វ្រង់ស្យូម 1|Ra 226 រ៉ាដ្យូម 2|Ac 227|Th 232|Pa 231|U 238|Np 237|Pu 244|Am 243|Cm 247|Bk 247|Cf 251|Es 252|Fm 257|Md 258|No 259|Lr 262|Rf 267|Db 268|Sg 269|Bh 270|Hs 269|Mt 278|Ds 281|Rg 282|Cn 285|Nh 286|Fl 289|Mc 290|Lv 293|Ts 294|Og 294').split('|').map(function (r, i) {
      var p = r.split(' '); return { n: i + 1, s: p[0], m: +p[1], km: p[2] || '', v: p[3] || '' };
    });
  var BY = {}; EL.forEach(function (e) { BY[e.s] = e; });
  var SUB = '₀₁₂₃₄₅₆₇₈₉', SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', KH = '០១២៣៤៥៦៧៨៩';
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function sub(s) { return s.replace(/\d/g, function (d) { return SUB[d]; }); }
  function sup(s) { return s.replace(/\d/g, function (d) { return SUP[d]; }).replace('+', '⁺').replace(/[-−]/, '⁻'); }

  /* where each element sits: row 1-7 (8 and 9 are the two lower rows), column 1-18 */
  function place(n) {
    if (n === 1) return [1, 1]; if (n === 2) return [1, 18];
    if (n <= 10) return [2, n <= 4 ? n - 2 : n + 8]; if (n <= 18) return [3, n <= 12 ? n - 10 : n];
    if (n <= 36) return [4, n - 18]; if (n <= 54) return [5, n - 36];
    if (n >= 58 && n <= 71) return [8, n - 54]; if (n >= 90 && n <= 103) return [9, n - 86];
    if (n <= 57) return [6, n - 54]; if (n <= 86) return [6, n - 68];
    if (n <= 89) return [7, n - 86]; return [7, n - 100];
  }
  var SOFT = { B: 1, Si: 1, Ge: 1, As: 1, Sb: 1, Te: 1, Po: 1, At: 1 };                 /* on the stairs */
  function kind(e) { /* the four families of the book, then metal or non-metal */
    var c = place(e.n), g = c[1];
    if (e.s === 'H') return 'non'; if (c[0] > 7) return 'met';
    if (g === 1) return 'alk'; if (g === 17 && e.n < 85) return 'hal'; if (g === 18) return 'gas';
    if (SOFT[e.s]) return 'mid';
    return /^(?:C|N|O|P|S|Se)$/.test(e.s) ? 'non' : 'met';
  }
  var KIND = { alk: 'លោហៈអាល់កាឡាំង', met: 'លោហៈ', mid: 'នៅជាប់បន្ទាត់កាច់', non: 'អលោហៈ', hal: 'អាឡូសែន', gas: 'ឧស្ម័នកម្រ' };

  /* ---------- reading formulas ---------- */
  function plain(s) { /* subscripts, raised and Khmer digits -> ordinary digits */
    return String(s == null ? '' : s).replace(/[₀-₉]/g, function (c) { return SUB.indexOf(c); }).replace(/[០-៩]/g, function (c) { return KH.indexOf(c); });
  }
  /* 'Ca(OH)2' -> { Ca: 1, O: 2, H: 2 }, or null when it isn't a formula */
  function atoms(f) {
    var s = plain(f).replace(/\s+/g, ''), i = 0;
    function part(depth) {
      var out = {}, m, inner, k;
      while (i < s.length) {
        if (s[i] === '(') { i++; inner = part(depth + 1); if (!inner || s[i] !== ')') return null; i++; }
        else if (s[i] === ')') return depth ? out : null;
        else if ((m = /^[A-Z][a-z]?/.exec(s.slice(i)))) {
          var w = BY[m[0]] ? m[0] : m[0][0]; if (!BY[w]) return null;
          inner = {}; inner[w] = 1; i += w.length;
        } else return null;
        m = /^\d+/.exec(s.slice(i)); k = m ? +m[0] : 1; if (m) i += m[0].length;
        if (!k) return null;
        for (var e in inner) out[e] = (out[e] || 0) + inner[e] * k;
      }
      return depth ? null : out;
    }
    var r = s ? part(0) : null;
    return r && i === s.length ? r : null;
  }
  function round(v) { return Math.round(v * 1000) / 1000; }
  function mass(f) { var a = atoms(f), t = 0; if (!a) return NaN; for (var e in a) t += BY[e].m * a[e]; return round(t); }

  var ARROW = /\s*(?:->|=>|⟶|→|⇌|⇒|➝|➔|–>|—>|=)\s*/;
  /* '2H2 + O2 -> 2H2O' -> { sides: [[{k, f}], [{k, f}]] } or null */
  function equation(s) {
    s = plain(s).replace(/→\[[^\]]*\]/g, '→').replace(/\((?:s|l|g|aq)\)/gi, ' ');
    var h = s.split(ARROW); if (h.length !== 2) return null;
    var sides = h.map(function (x) {
      return x.split('+').map(function (t) { t = t.replace(/\s+/g, ''); var m = /^(\d*)(.*)$/.exec(t); return { k: m[1] ? +m[1] : 1, f: m[2] }; });
    });
    return sides.every(function (t) { return t.every(function (x) { return x.f && x.k; }); }) ? { sides: sides } : null;
  }
  function check(s) {
    var q = equation(s); if (!q) return null;
    var both = q.sides.map(function (t) {
      var sum = {};
      for (var i = 0; i < t.length; i++) { var a = atoms(t[i].f); if (!a) return null; for (var e in a) sum[e] = (sum[e] || 0) + a[e] * t[i].k; }
      return sum;
    });
    if (!both[0] || !both[1]) return null;
    var all = Object.keys(Object.assign({}, both[0], both[1]));
    return { rows: all.map(function (e) { return [e, both[0][e] || 0, both[1][e] || 0]; }), ok: all.every(function (e) { return both[0][e] === both[1][e]; }) };
  }

  /* ---------- writing formulas ---------- */
  var TOKEN = /(?:\((?:[A-Z][a-z]?\d*)+\)\d*|[A-Z][a-z]?\d*)+(?:\^\d?[+\-−])?/g;
  function text(s) {
    return String(s == null ? '' : s).replace(/\s*(?:->|=>)\s*/g, ' → ').replace(/→ \[/g, '→[').replace(/→(\[[^\]]*\])(?! )/g, '→$1 ').replace(TOKEN, function (w) {
      var m = /^(.*?)(?:\^(.*))?$/.exec(w);
      if (!/\d/.test(w) && !m[2]) return w;
      return atoms(m[1]) ? sub(m[1]) + (m[2] ? sup(m[2]) : '') : w;
    });
  }
  function typed(s) {
    s = plain(s);
    if (/[A-Za-z]/.test(s)) s = s.split(ARROW).join(' → ');
    s = s.replace(/\^(\d?[+\-−])/g, function (m, c) { return sup(c); });
    return s.replace(/([A-Za-z)])(\d+)/g, function (m, a, d) { return a + sub(d); }).replace(/\s*\+\s*(?=\S)/g, ' + ').trim();
  }
  function send(v, question) {
    var s = plain(v).trim(), u = /\(([^()]*)\)\s*$/.exec(String(question || '')), m, q;
    if (u && (m = /^([\d.,]+)\s*(\D[^\s]*)$/.exec(s)) && m[2].toLowerCase() === u[1].toLowerCase()) return m[1];   /* '4.4 g' when the question asks for (g) */
    if (/[A-Za-z]/.test(s) && (q = equation(s))) return q.sides.map(function (t) { /* any order of the substances on each side is right */
      return t.map(function (x) { return (x.k === 1 ? '' : x.k) + x.f; }).sort(function (a, b) { a = a.replace(/^\d+/, '').toLowerCase(); b = b.replace(/^\d+/, '').toLowerCase(); return a < b ? -1 : a > b ? 1 : 0; }).join(' + ');
    }).join(' → ');
    return /^[A-Za-z0-9()\s]+$/.test(s) && /[A-Za-z]/.test(s) ? s.replace(/\s+/g, '') : s;
  }
  /* A typed formula that only fails because of capital letters, such as h2o or NACL */
  function badCase(s) {
    var q = equation(s), list = q ? q.sides[0].concat(q.sides[1]).map(function (x) { return x.f; }) : [plain(s).trim().replace(/^\d+/, '')];
    return list.some(function (f) { return /^[A-Za-z][A-Za-z0-9()]*$/.test(f) && !atoms(f); });
  }

  /* ---------- pictures ---------- */
  function table(hi, tap) {
    var on = {}; (hi || []).forEach(function (s) { on[s] = 1; });
    var cells = EL.map(function (e) {
      var p = place(e.n), off = hi && hi.length && !on[e.s];
      return '<' + (tap ? 'button type="button" data-el="' + e.s + '"' : 'div') + ' class="pe k-' + kind(e) + (off ? ' off' : '') + '" style="grid-row:' + (p[0] + 1 + (p[0] > 7 ? 1 : 0)) + ';grid-column:' + (p[1] + 1) + '"><small>' + e.n + '</small><b>' + e.s + '</b></' + (tap ? 'button' : 'div') + '>';
    }).join('');
    for (var g = 1; g <= 18; g++) cells += '<span class="pg" style="grid-row:1;grid-column:' + (g + 1) + '">' + g + '</span>';
    for (var r = 1; r <= 7; r++) cells += '<span class="pg" style="grid-row:' + (r + 1) + ';grid-column:1">' + r + '</span>';
    return '<p class="pthint">អូសទៅឆ្វេង ដើម្បីមើលក្រុមទី 11 ដល់ 18។</p><div class="ptw"><div class="pt">' + cells + '</div></div><div class="ptk">' + Object.keys(KIND).map(function (k) { return '<span><i class="k-' + k + '"></i>' + KIND[k] + '</span>'; }).join('') + '</div>';
  }
  function info(s) {
    var e = BY[s], p = place(e.n), low = p[0] > 7;
    return '<div class="pinfo k-' + kind(e) + '"><div class="big">' + e.s + '</div><div><b>' + (e.km || e.s) + '</b><div>លេខអាតូម ' + e.n + ' · ម៉ាសអាតូម ' + e.m + '</div><div>' +
      (low ? 'ខួបទី ' + (p[0] - 2) : 'ក្រុមទី ' + p[1] + ' · ខួបទី ' + p[0]) + (e.v ? ' · វ៉ាឡង់ ' + e.v.replace(/,/g, ', ') : '') + '</div><div>' + KIND[kind(e)] + '</div></div></div>';
  }
  var BALL = { H: ['#eef3f8', '#12263a', 11], O: ['#dc3b3b', '#fff', 15], C: ['#3b4754', '#fff', 15], N: ['#3567d6', '#fff', 15], Cl: ['#1f9d55', '#fff', 17], Na: ['#8b5cf6', '#fff', 17], S: ['#eab308', '#12263a', 16], Cu: ['#c2703a', '#fff', 17], Mg: ['#64748b', '#fff', 17], Ca: ['#0f766e', '#fff', 18], Fe: ['#8a4b2f', '#fff', 17], Zn: ['#7c8a99', '#fff', 17] };
  function ballOf(e) { return BALL[e] || ['#94a3b8', '#fff', 16]; }
  function molecule(f) { /* a simple picture: the first atom of the rarest element in the middle, the others around it */
    var a = atoms(f), list = [], c;
    Object.keys(a).sort(function (x, y) { return a[x] - a[y] || (x === 'H' ? 1 : -1); }).forEach(function (e) { for (var i = 0; i < a[e]; i++) list.push(e); });
    c = ballOf(list[0]); var pos = [[0, 0, list[0]]], n = list.length - 1;
    var ang = n === 1 ? [0] : n === 2 ? (list[1] === 'H' ? [35, 145] : [0, 180]) : list.slice(1).map(function (x, i) { return 90 + i * 360 / n; });
    list.slice(1).forEach(function (e, i) { var d = (c[2] + ballOf(e)[2]) * 0.84, t = ang[i] * Math.PI / 180; pos.push([d * Math.cos(t), d * Math.sin(t), e]); });
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    pos.forEach(function (p) { var r = ballOf(p[2])[2] + 1; x0 = Math.min(x0, p[0] - r); x1 = Math.max(x1, p[0] + r); y0 = Math.min(y0, p[1] - r); y1 = Math.max(y1, p[1] + r); });
    var w = Math.ceil(x1 - x0), h = Math.ceil(y1 - y0);
    return '<svg width="' + w + '" height="' + h + '" viewBox="' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' ' + w + ' ' + h + '" aria-hidden="true">' + pos.slice(1).concat([pos[0]]).map(function (p) {
      var b = ballOf(p[2]);
      return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + b[2] + '" fill="' + b[0] + '" stroke="#22313f" stroke-width="1"/><text x="' + p[0].toFixed(1) + '" y="' + (p[1] + 4).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="600" fill="' + b[1] + '">' + p[2] + '</text>';
    }).join('') + '</svg>';
  }
  function balls(eq) {
    var q = equation(eq);
    return '<div class="balls">' + q.sides.map(function (t) {
      return t.map(function (x) { var one = molecule(x.f), g = ''; for (var i = 0; i < x.k; i++) g += one; return '<div class="bg"><div>' + g + '</div><span class="mx">' + window.mathShow(text((x.k === 1 ? '' : x.k) + x.f), true) + '</span></div>'; }).join('<em>+</em>');
    }).join('<em>→</em>') + '</div>';
  }
  var PHC = ['#c81e1e', '#dc2f1f', '#ea5a1c', '#f0821a', '#f5a81c', '#f3c91f', '#cfd22c', '#4caf50', '#2f9e7a', '#23929b', '#2478b8', '#2a5db0', '#3a45a5', '#4b3697', '#4c2a85'];
  function ph() {
    return '<div class="ph"><div class="phr">' + PHC.map(function (c, i) { return '<i style="background:' + c + '">' + i + '</i>'; }).join('') + '</div><div class="phl"><span>អាស៊ីត (pH &lt; 7)</span><span>ណឺត</span><span>បាស (pH &gt; 7)</span></div></div>';
  }
  /* The masses a student may need while doing exercises */
  function masses() {
    return '<details class="card masses"><summary>ម៉ាសអាតូម (g/mol) និងមាឌឧស្ម័ន</summary><div class="ml">' + 'H Li C N O F Na Mg Al Si P S Cl K Ca Mn Fe Cu Zn Br Ag I Ba Hg Pb'.split(' ').map(function (s) { return '<span><b>' + s + '</b> ' + BY[s].m + '</span>'; }).join('') +
      '</div><p class="muted">នៅលក្ខខណ្ឌធម្មតា ឧស្ម័ន 1 mol មានមាឌ 22.4 L ។ ឧទាហរណ៍៖ 2 g នៃ H₂ , 32 g នៃ O₂ និង 44 g នៃ CO₂ មានមាឌ 22.4 L ដូចគ្នា។</p></details>';
  }

  /* ---------- the tool page ---------- */
  function view(ctx, head) {
    var S = ctx.load('chem', null) || {}, tab = S.tab || 'pt', f = S.f || 'Ca(OH)2', q = S.q || 'Fe + O2 -> Fe3O4';
    function save() { ctx.store('chem', { tab: tab, f: f, q: q }); }
    var TABS = [['pt', 'តារាងខួប'], ['mm', 'ម៉ាសម៉ូល'], ['eq', 'ថ្លឹងសមីការ']];
    function massHtml() {
      var a = atoms(f); if (!f.trim()) return '';
      if (!a) return '<p class="err">' + (/[a-z]/i.test(f) ? 'រូបមន្តនេះមិនទាន់ត្រឹមត្រូវ។ ពិនិត្យអក្សរធំ អក្សរតូច (Na មិនមែន NA)។' : 'សរសេររូបមន្ត ឧទាហរណ៍ H2SO4') + '</p>';
      var k = Object.keys(a);
      return '<div class="tabwrap"><table class="dt"><tr><th>ធាតុ</th><th>ចំនួនអាតូម × ម៉ាស</th><th>ភាគរយ</th></tr>' + k.map(function (e) { return '<tr><td>' + (BY[e].km ? BY[e].km + ' ' : '') + e + '</td><td>' + a[e] + ' × ' + BY[e].m + ' = ' + round(a[e] * BY[e].m) + '</td><td>' + (a[e] * BY[e].m / mass(f) * 100).toFixed(1) + '%</td></tr>'; }).join('') +
        '</table></div><p class="ans big2">' + ctx.mx('M(' + typed(f) + ') = ' + mass(f) + ' g/mol') + '</p>';
    }
    function eqHtml() {
      if (!q.trim()) return '';
      var r = check(q);
      if (!r) return '<p class="err">សរសេរសមីការពេញ ដោយប្រើ → រវាងអង្គទាំងពីរ ឧទាហរណ៍ 2H2 + O2 → 2H2O ។ ពិនិត្យអក្សរធំ អក្សរតូចផង។</p>';
      return '<p class="big2">' + ctx.mx(typed(q)) + '</p><div class="tabwrap"><table class="dt"><tr><th>អាតូម</th><th>ប្រតិករ</th><th>ផលិតផល</th><th></th></tr>' + r.rows.map(function (x) { return '<tr><td>' + x[0] + '</td><td>' + x[1] + '</td><td>' + x[2] + '</td><td class="' + (x[1] === x[2] ? 'yes' : 'nope') + '">' + (x[1] === x[2] ? '✓' : '✗') + '</td></tr>'; }).join('') + '</table></div>' +
        '<p class="' + (r.ok ? 'yes' : 'nope') + '">' + (r.ok ? 'សមីការមានលំនឹងហើយ!' : 'សមីការមិនទាន់មានលំនឹងទេ។ ប្តូរលេខមេគុណខាងមុខ កុំប្តូរលេខសន្ទស្សន៍។') + '</p>';
    }
    function draw() {
      var h = head(ctx, 'ឧបករណ៍គីមី', 'មើលតារាងខួប គណនាម៉ាសម៉ូល និងពិនិត្យការថ្លឹងសមីការ។') +
        '<div class="tabs">' + TABS.map(function (t) { return '<button type="button" data-tab="' + t[0] + '" class="' + (t[0] === tab ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div><div class="card tool chemtool">';
      if (tab === 'pt') h += '<div id="pinfo">' + info(S.e || 'Na') + '</div><p class="muted">ចុចលើធាតុណាមួយ ដើម្បីមើលព័ត៌មាន។</p>' + table(null, true);
      else {
        var list = tab === 'mm' ? ['H2O', 'CO2', 'NaCl', 'H2SO4', 'CaCO3', 'Al2(SO4)3', 'C6H12O6'] : ['H2 + O2 -> H2O', 'Fe + O2 -> Fe3O4', 'P + O2 -> P2O5', 'Al + HCl -> AlCl3 + H2', 'Fe2O3 + HCl -> FeCl3 + H2O', 'C6H12O6 + O2 -> CO2 + H2O'];
        h += '<label class="field"><span>' + (tab === 'mm' ? 'រូបមន្តគីមី' : 'សមីការគីមី (បន្ថែមលេខមេគុណឱ្យមានលំនឹង)') + '</span><input type="text" class="math" id="cin" autocomplete="off" autocapitalize="off" spellcheck="false" value="' + esc(tab === 'mm' ? f : q.replace('->', '→')) + '"></label>' +
          (tab === 'eq' ? '<div class="keys"><button type="button" class="key" data-k=" + ">+</button><button type="button" class="key" data-k=" → ">→</button></div>' : '') + '<div id="cout">' + (tab === 'mm' ? massHtml() : eqHtml()) + '</div><h2>ឧទាហរណ៍</h2><div class="chips">' + list.map(function (x) { return '<button type="button" class="chip" data-x="' + esc(x) + '">' + ctx.mx(text(x)) + '</button>'; }).join('') + '</div>';
      }
      ctx.el.innerHTML = h + '</div>';
    }
    function out() { document.getElementById('cout').innerHTML = tab === 'mm' ? massHtml() : eqHtml(); save(); }
    draw();
    ctx.el.oninput = function (e) { if (e.target.id !== 'cin') return; if (tab === 'mm') f = e.target.value; else q = e.target.value; out(); };
    ctx.el.onclick = function (e) {
      var b = e.target.closest('button'), i; if (!b) return;
      if (b.dataset.tab) { tab = b.dataset.tab; save(); draw(); }
      else if (b.dataset.el) { S.e = b.dataset.el; document.getElementById('pinfo').innerHTML = info(S.e); [].forEach.call(ctx.el.querySelectorAll('.pe.sel'), function (x) { x.classList.remove('sel'); }); b.classList.add('sel'); }
      else if (b.dataset.x || b.dataset.k) {
        i = document.getElementById('cin');
        if (b.dataset.x) i.value = b.dataset.x.replace('->', '→');
        else { var a = i.selectionStart, z = i.selectionEnd; i.value = i.value.slice(0, a) + b.dataset.k + i.value.slice(z); i.focus(); i.setSelectionRange(a + b.dataset.k.length, a + b.dataset.k.length); }
        if (tab === 'mm') f = i.value; else q = i.value; out();
      }
    };
  }

  window.NGTS_CHEM = { text: text, typed: typed, send: send, badCase: badCase, atoms: atoms, mass: mass, equation: equation, check: check, table: table, balls: balls, ph: ph, masses: masses, view: view, el: BY };
})();
