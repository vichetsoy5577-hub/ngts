/* Interactive pictures for Grade 12 chemistry. The solutions are at 25 °C.
 * {lab: 'ph'}     choose a solution, its concentration and how often it is diluted: [H3O+], [OH-], pH and pOH follow
 * {lab: 'titr'}   titration: base from the burette into 20 mL of acid, with the pH curve and the colour of the indicator */
(function () {
  'use strict';
  var KW = 1e-14;
  var COLORS = ['#c81e1e', '#dc2f1f', '#ea5a1c', '#f0821a', '#f5a81c', '#f3c91f', '#cfd22c', '#4caf50', '#2f9e7a', '#23929b', '#2478b8', '#2a5db0', '#3a45a5', '#4b3697', '#4c2a85'];
  /* excess acid minus base in mol/L -> pH; water itself is counted, so pure water gives 7 */
  function pH(x) { return -Math.log10(x >= 0 ? (x + Math.sqrt(x * x + 4 * KW)) / 2 : 2 * KW / (Math.sqrt(x * x + 4 * KW) - x)); }
  function sci(v) { /* 0.0025 -> 2.5 × 10⁻³ */
    var e = Math.floor(Math.log10(v) + 1e-9), m = Math.round(v / Math.pow(10, e) * 100) / 100;
    if (m >= 10) { m = 1; e++; }
    if (e >= -2) return String(Math.round(v * 1e4) / 1e4);
    return m + ' × 10⁻' + String(-e).replace(/\d/g, function (d) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]; });
  }
  function chips(list, key) { return '<div class="chips">' + list.map(function (x, i) { return '<button type="button" class="chip' + (i ? '' : ' on') + '" data-' + key + '="' + i + '">' + x + '</button>'; }).join('') + '</div>'; }
  function slider(key, name, min, max, step, value) { return '<label class="labs"><span>' + name + '</span><input type="range" data-k="' + key + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + value + '"><b data-v="' + key + '"></b></label>'; }
  function choose(el, key, then) {
    var all = el.querySelectorAll('[data-' + key + ']');
    [].forEach.call(all, function (b) { b.onclick = function () { [].forEach.call(all, function (q) { q.classList.toggle('on', q === b); }); then(+b.getAttribute('data-' + key)); }; });
  }

  function scale(el, mx) {
    var KIND = [['HCl', 1], ['H₂SO₄', 2], ['NaOH', -1], ['Ca(OH)₂', -2]], CS = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5], k = 0, c = 3, d = 1;
    el.innerHTML = '<div class="labt">សាកល្បង ៖ ជ្រើសសូលុយស្យុង រួចអូសកំហាប់</div>' + chips(KIND.map(function (x) { return mx(x[0]); }), 'c') + slider('c', 'C', 0, CS.length - 1, 1, c) +
      '<div class="chips">' + [1, 10, 100, 1000].map(function (n, i) { return '<button type="button" class="chip' + (i ? '' : ' on') + '" data-d="' + i + '">' + (n === 1 ? 'មិនពង្រាវ' : 'ពង្រាវ ' + n + ' ដង') + '</button>'; }).join('') + '</div>' +
      '<svg class="labsvg" viewBox="0 0 330 64" xmlns="http://www.w3.org/2000/svg"></svg><div class="labr"></div>';
    var inp = el.querySelector('input');
    function draw() {
      var C = CS[c] / d, x = KIND[k][1] * C, p = pH(x), h = Math.pow(10, -p);
      el.querySelector('[data-v]').textContent = CS[c] + ' M';
      el.querySelector('svg').innerHTML = COLORS.map(function (q, i) { return '<rect x="' + (i * 22) + '" y="28" width="22" height="22" fill="' + q + '"/><text x="' + (i * 22 + 11) + '" y="43" text-anchor="middle" class="cl-n">' + i + '</text>'; }).join('') +
        '<path d="M' + (11 + p * 22) + ' 27l-7 -11h14z" class="cl-p"/><text x="' + Math.max(26, Math.min(304, 11 + p * 22)) + '" y="12" text-anchor="middle" class="cl-t">pH ' + p.toFixed(1) + '</text>';
      el.querySelector('.labr').innerHTML = [(d > 1 ? 'C = ' + sci(C) + ' M' : ''), '[H₃O⁺] = ' + sci(h) + ' M', '[OH⁻] = ' + sci(KW / h) + ' M', 'pH = ' + p.toFixed(2), 'pOH = ' + (14 - p).toFixed(2), p < 6.95 ? 'អាស៊ីត' : p > 7.05 ? 'បាស' : 'ណឺត'].filter(String).map(function (s, i, a) { return '<div>' + (i === a.length - 1 ? '<b>សូលុយស្យុង' + s + '</b>' : mx(s)) + '</div>'; }).join('');
    }
    inp.oninput = function () { c = +inp.value; draw(); };
    choose(el, 'c', function (i) { k = i; draw(); });
    choose(el, 'd', function (i) { d = [1, 10, 100, 1000][i]; draw(); });
    draw();
  }

  function titration(el, mx, weak) { /* weak: a weak acid, pH from the charge balance, phenolphthalein instead of bromothymol blue */
    var KA = 1.8e-5, KIND = weak ? [['CH₃COOH + NaOH', 1, 1, 'C_A × V_A = C_B × V_B', 1.8e-5], ['HCOOH + NaOH', 1, 1, 'C_A × V_A = C_B × V_B', 1.8e-4], ['HClO + NaOH', 1, 1, 'C_A × V_A = C_B × V_B', 5e-8]] : [['HCl + NaOH', 1, 1, 'C_A × V_A = C_B × V_B'], ['H₂SO₄ + NaOH', 2, 1, '2 × C_A × V_A = C_B × V_B'], ['HCl + Ca(OH)₂', 1, 2, 'C_A × V_A = 2 × C_B × V_B']], k = 0, A = 0.1, B = 0.1, V = 0, VA = 20, TOP = 50;
    el.innerHTML = '<div class="labt">អត្រាកម្ម ៖ អាស៊ីត 20 mL ក្នុងកែវ បាសក្នុងប៊ុយរ៉ែត</div>' + chips(KIND.map(function (x) { return mx(x[0]); }), 'c') +
      slider('a', 'C_A', 0.05, 0.2, 0.01, A).replace('C_A', 'C<sub>A</sub>') + slider('b', 'C_B', 0.05, 0.2, 0.01, B).replace('C_B', 'C<sub>B</sub>') + slider('v', 'V_B', 0, TOP, 0.5, V).replace('V_B', 'V<sub>B</sub>') +
      '<svg class="labsvg cl-w" viewBox="0 0 360 220" xmlns="http://www.w3.org/2000/svg"></svg><div class="row cl-go"><button type="button" class="btn sm" data-eq>ទៅចំណុចសមមូល</button></div><div class="labr"></div>';
    var svg = el.querySelector('svg');
    function at(v) {
      if (weak) {
        KA = KIND[k][4]; var a = A * VA / (VA + v), b = B * v / (VA + v), lo = 0, hi = 14, i, m, h;
        for (i = 0; i < 40; i++) { m = (lo + hi) / 2; h = Math.pow(10, -m); if (h + b > KW / h + a * KA / (KA + h)) lo = m; else hi = m; }
        return lo;
      }
      return pH((KIND[k][1] * A * VA - KIND[k][2] * B * v) / (VA + v));
    }
    function X(v) { return 118 + v / TOP * 228; }
    function Y(p) { return 192 - p / 14 * 176; }
    function draw() {
      var E = KIND[k][1] * A * VA / (KIND[k][2] * B), pe = weak ? at(E) : 7, p = at(V), q = Math.abs(V - E) < 0.001, line = '', v, i;
      for (v = 0; v <= TOP + 1e-9; v += 0.25) line += (v ? 'L' : 'M') + X(v).toFixed(1) + ' ' + Y(at(v)).toFixed(1);
      var col = weak ? (p < 8.2 ? '#e8f1f7' : p < 9.3 ? '#f3b3cf' : '#e0609a') : p < 6 ? '#f2cf2e' : p > 7.6 ? '#2f6fd0' : '#4fae5a', grid = '', level = 150 - V / TOP * 22, drop = 12 + V / TOP * 70;
      for (i = 0; i <= 14; i += 2) grid += '<path d="M118 ' + Y(i) + 'H346" class="dg-l"/><text x="112" y="' + (Y(i) + 4) + '" text-anchor="end" class="dg-n">' + i + '</text>';
      for (i = 0; i <= TOP; i += 10) grid += '<path d="M' + X(i) + ' 16V192" class="dg-l"/><text x="' + X(i) + '" y="205" text-anchor="middle" class="dg-n">' + i + '</text>';
      svg.innerHTML = '<rect x="40" y="' + drop + '" width="14" height="' + (92 - drop) + '" class="cl-b"/><path d="M40 8V92L45 98V108H49V98L54 92V8" class="cl-g"/>' + (V > 0 && V < TOP ? '<circle cx="47" cy="116" r="2.500" class="cl-d"/>' : '') +
        '<path d="M' + (39 - (level - 128) * 0.42) + ' ' + level + 'H' + (55 + (level - 128) * 0.42) + 'L74 184Q75 190 68 190H26Q19 190 20 184Z" fill="' + col + '" opacity="0.75"/><path d="M39 122V128L19 184Q18 191 26 191H68Q76 191 75 184L55 128V122" class="cl-g"/>' +
        '<text x="47" y="208" text-anchor="middle" class="dg-n">V = ' + (VA + V) + ' mL</text>' + grid + '<text x="116" y="11" text-anchor="end" class="cl-t">pH</text><text x="346" y="217" text-anchor="end" class="dg-n">V(បាស) mL</text>' +
        (E <= TOP ? '<path d="M' + X(E) + ' ' + Y(pe) + 'V192M118 ' + Y(pe) + 'H' + X(E) + '" class="cl-e"/>' : '') + '<path d="' + line + '" class="gx-l"/>' + (E <= TOP ? '<circle cx="' + X(E) + '" cy="' + Y(pe) + '" r="3.500" class="cl-q"/>' : '') +
        '<circle cx="' + X(V) + '" cy="' + Y(p) + '" r="5.500" class="gx-d"/>';
      el.querySelector('[data-v=a]').textContent = A.toFixed(2) + ' M'; el.querySelector('[data-v=b]').textContent = B.toFixed(2) + ' M'; el.querySelector('[data-v=v]').textContent = (Math.round(V * 100) / 100) + ' mL';
      el.querySelector('.labr').innerHTML = '<div>pH = ' + p.toFixed(2) + '</div><div><b>' + (q ? 'ចំណុចសមមូល' : V < E ? 'មុនសមមូល ៖ នៅសល់អាស៊ីត' : 'ក្រោយសមមូល ៖ លើសបាស') + '</b></div><div>' + mx(KIND[k][3]) + '</div><div>' + (E <= TOP ? 'មាឌបាសនៅសមមូល ' + Math.round(E * 100) / 100 + ' mL' : 'សមមូលនៅលើសពី 50 mL ៖ បន្ថយ C<sub>A</sub> ឬបង្កើន C<sub>B</sub>') + '</div>';
      el.querySelector('[data-eq]').disabled = E > TOP;
    }
    [].forEach.call(el.querySelectorAll('input'), function (i) { i.oninput = function () { var w = +i.value; if (i.dataset.k === 'a') A = w; else if (i.dataset.k === 'b') B = w; else V = w; draw(); }; });
    el.querySelector('[data-eq]').onclick = function () { V = KIND[k][1] * A * VA / (KIND[k][2] * B); el.querySelector('[data-k=v]').value = V; draw(); };
    choose(el, 'c', function (i) { k = i; draw(); });
    draw();
  }

  /* {lab: 'rate'}  a reaction R -> P: mean rate between two times (dashed) and rate at t1 (the tangent) */
  function rate(el, mx) {
    var K = 0.1, C0 = 1, TOP = 30, t1 = 5, t2 = 15, prod = false;
    el.innerHTML = '<div class="labt">' + mx('ល្បឿនប្រតិកម្ម ៖ R → P ដែល [R]₀ = 1.00 M') + '</div>' + chips(['អង្គធាតុប្រតិករ R', 'ផលិតផល P'], 'c') +
      slider('a', 't<sub>1</sub>', 0, TOP - 1, 1, t1) + slider('b', 't<sub>2</sub>', 1, TOP, 1, t2) +
      '<svg class="labsvg cl-w" viewBox="0 0 360 230" xmlns="http://www.w3.org/2000/svg"></svg><div class="labr"></div>';
    var a = el.querySelector('[data-k=a]'), b = el.querySelector('[data-k=b]');
    function c(t) { var r = C0 * Math.exp(-K * t); return prod ? C0 - r : r; }
    function X(t) { return 44 + t / TOP * 300; }
    function Y(v) { return 194 - v * 172; }
    function draw() {
      var s = '', i, line = '', half = Math.log(2) / K, c1 = c(t1), c2 = c(t2), m = (prod ? K : -K) * C0 * Math.exp(-K * t1), w = 6, name = prod ? '[P]' : '[R]';
      for (i = 0; i <= 5; i++) s += '<path d="M44 ' + Y(i / 5) + 'H344" class="dg-l"/><text x="38" y="' + (Y(i / 5) + 4) + '" text-anchor="end" class="dg-n">' + (i / 5).toFixed(1) + '</text>';
      for (i = 0; i <= TOP; i += 5) s += '<path d="M' + X(i) + ' 22V194" class="dg-l"/><text x="' + X(i) + '" y="208" text-anchor="middle" class="dg-n">' + i + '</text>';
      for (i = 0; i <= TOP; i += 0.5) line += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(c(i)).toFixed(1);
      var from = Math.max(0, t1 - w), to = Math.min(TOP, t1 + w); /* keep the tangent inside the grid */
      if (prod) from = Math.max(from, t1 - c1 / m); else to = Math.min(to, t1 - c1 / m);
      if (prod) to = Math.min(to, t1 + (1 - c1) / m); else from = Math.max(from, t1 - (1 - c1) / -m);
      s += '<path d="M44 ' + Y(0.5) + 'H' + X(half) + 'V194" class="cl-h"/><text x="' + (X(half) + 4) + '" y="190" class="dg-n">t½</text>' +
        '<text x="44" y="14" text-anchor="middle" class="cl-t">' + name + ' M</text><text x="344" y="224" text-anchor="end" class="dg-n">t (min)</text><path d="' + line + '" class="gx-l"/>' +
        '<path d="M' + X(t1) + ' ' + Y(c1) + 'L' + X(t2) + ' ' + Y(c2) + '" class="cl-e"/>' +
        '<path d="M' + X(from) + ' ' + Y(c1 + m * (from - t1)) + 'L' + X(to) + ' ' + Y(c1 + m * (to - t1)) + '" class="cl-k"/>' +
        '<circle cx="' + X(t1) + '" cy="' + Y(c1) + '" r="5" class="gx-d"/><circle cx="' + X(t2) + '" cy="' + Y(c2) + '" r="5" class="cl-q"/>';
      el.querySelector('svg').innerHTML = s;
      el.querySelector('[data-v=a]').textContent = t1 + ' min'; el.querySelector('[data-v=b]').textContent = t2 + ' min';
      var N = prod ? '[P]' : '[R]';
      el.querySelector('.labr').innerHTML = ['t = ' + t1 + ' min ៖ ' + N + ' = ' + c1.toFixed(2) + ' M', 't = ' + t2 + ' min ៖ ' + N + ' = ' + c2.toFixed(2) + ' M',
        'V_m = ' + (prod ? '' : '−') + 'Δ' + N + '/Δt = ' + Math.abs((c2 - c1) / (t2 - t1)).toFixed(3) + ' M/min'].map(function (x) { return '<div>' + mx(x) + '</div>'; }).join('') +
        '<div><i class="cl-i d"></i>' + 'ល្បឿនមធ្យម (បន្ទាត់ដាច់)</div><div><i class="cl-i"></i>' + mx('ល្បឿនខណៈនៅ t₁ = ' + Math.abs(m).toFixed(3) + ' M/min') + ' (បន្ទាត់ប៉ះ)</div>';
    }
    a.oninput = function () { t1 = +a.value; if (t2 <= t1) { t2 = t1 + 1; b.value = t2; } draw(); };
    b.oninput = function () { t2 = +b.value; if (t1 >= t2) { t1 = t2 - 1; a.value = t1; } draw(); };
    choose(el, 'c', function (i) { prod = i === 1; draw(); });
    draw();
  }

  /* {lab: 'equil'}  N2 + 3H2 <-> 2NH3: disturb the equilibrium, compare Q with K and watch where it settles */
  function equil(el, mx) {
    var NAME = ['N₂', 'H₂', 'NH₃'], NU = [-1, -3, 2], COL = ['#3567d6', '#5b7286', '#1f9d55'], KT = [2, 0.5, 0.125], TT = ['សីតុណ្ហភាពទាប', 'សីតុណ្ហភាពមធ្យម', 'សីតុណ្ហភាពខ្ពស់'];
    var ACT = ['+ N₂', '+ H₂', '+ NH₃', '− NH₃', 'បង្កើនសម្ពាធ', 'បន្ថយសម្ពាធ', 'បង្កើនសីតុណ្ហភាព', 'បន្ថយសីតុណ្ហភាព', 'ដាក់កាតាលីករ'], T, now, was, msg;
    el.innerHTML = '<div class="labt">' + mx('រំខានលំនឹង ៖ N₂ (g) + 3H₂ (g) ⇌ 2NH₃ (g)') + '<small> ប្រតិកម្មទៅមុខបញ្ចេញកម្ដៅ</small></div><div class="chips">' + ACT.map(function (x, i) { return '<button type="button" class="chip" data-a="' + i + '">' + (i < 4 ? mx(x) : x) + '</button>'; }).join('') +
      '<button type="button" class="chip" data-a="r">ចាប់ផ្ដើមឡើងវិញ</button></div><svg class="labsvg cl-w" viewBox="0 0 360 200" xmlns="http://www.w3.org/2000/svg"></svg><div class="labr"></div>';
    function Q(c) { return c[2] * c[2] / (c[0] * Math.pow(c[1], 3)); }
    function settle(c) { /* move x mol/L along the reaction until Q = K */
      var lo = -c[2] / 2, hi = Math.min(c[0], c[1] / 3), i, x, d;
      for (i = 0; i < 60; i++) { x = (lo + hi) / 2; d = c.map(function (v, j) { return v + NU[j] * x; }); if (Q(d) < KT[T]) lo = x; else hi = x; }
      return d;
    }
    function f2(v) { return v.toFixed(2); }
    function draw() {
      var top = Math.max(1.8, Math.max.apply(0, now.concat(was)) * 1.08), s = '';
      function Y(v) { return 164 - v / top * 142; }
      NAME.forEach(function (n, i) {
        var x = 34 + i * 112;
        s += '<rect x="' + x + '" y="' + Y(was[i]) + '" width="32" height="' + (164 - Y(was[i])) + '" fill="' + COL[i] + '" opacity="0.28"/><rect x="' + (x + 36) + '" y="' + Y(now[i]) + '" width="32" height="' + (164 - Y(now[i])) + '" fill="' + COL[i] + '"/>' +
          '<text x="' + (x + 16) + '" y="' + (Y(was[i]) - 4) + '" text-anchor="middle" class="dg-n">' + f2(was[i]) + '</text><text x="' + (x + 52) + '" y="' + (Y(now[i]) - 4) + '" text-anchor="middle" class="dg-n">' + f2(now[i]) + '</text>' +
          '<text x="' + (x + 34) + '" y="182" text-anchor="middle" class="cl-t">[' + n.replace('₂', '<tspan dy="3" font-size="9">2</tspan><tspan dy="-3"></tspan>').replace('₃', '<tspan dy="3" font-size="9">3</tspan><tspan dy="-3"></tspan>') + ']</text>';
      });
      el.querySelector('.labsvg').innerHTML = s + '<path d="M20 164H344" class="cl-g"/>';
      el.querySelector('.labr').innerHTML = '<div>ស្រាល ៖ ក្រោយរំខាន · ដិត ៖ លំនឹងថ្មី (M)</div>' + msg.map(function (x) { return '<div>' + x + '</div>'; }).join('');
    }
    function start() { T = 1; now = settle([1, 1.5, 0.6]); was = now; msg = ['<b>ប្រព័ន្ធមានលំនឹង</b>', TT[T], mx('K = ' + KT[T])]; draw(); }
    function act(i) {
      var c = now.slice(), kind;
      if (i === 6 && T === 2 || i === 7 && T === 0) { msg = ['<b>សីតុណ្ហភាពដល់កម្រិតហើយ</b>', TT[T], mx('K = ' + KT[T])]; was = now; draw(); return; }
      if (i < 3) c[i] += 0.5; else if (i === 3) c[2] *= 0.3; else if (i === 4) c = c.map(function (v) { return v * 1.5; }); else if (i === 5) c = c.map(function (v) { return v / 1.5; }); else if (i === 6) T++; else if (i === 7) T--;
      if (Math.max.apply(0, c) > 6 || Math.min.apply(0, c) < 0.05) { msg = ['<b>ដល់កម្រិតនៃឧបករណ៍ហើយ ៖ ចាប់ផ្ដើមឡើងវិញ</b>']; draw(); return; }
      var q = Q(c), K = KT[T], d = Math.abs(q / K - 1) < 1e-6 ? 0 : q < K ? 1 : -1;
      was = c; now = settle(c);
      kind = d ? 'លំនឹងរំកិលទៅ' + (d > 0 ? 'ស្ដាំ (បង្កើត NH₃)' : 'ឆ្វេង (បំបែក NH₃)') : 'លំនឹងមិនរំកិលទេ គ្រាន់តែដល់លឿនជាងមុន';
      msg = [mx(ACT[i]) + ' ៖ ' + mx('Q = ' + sci(q)) + (d > 0 ? ' &lt; ' : d ? ' &gt; ' : ' = ') + mx('K = ' + K), '<b>' + mx(kind) + '</b>', TT[T]];
      draw();
    }
    [].forEach.call(el.querySelectorAll('[data-a]'), function (b) { b.onclick = function () { if (b.dataset.a === 'r') start(); else act(+b.dataset.a); }; });
    start();
  }

  /* {lab: 'mol:phenol,aniline'}  drawn structures: benzene rings, Fischer projections and the two glucose rings.
   * A ring lists its groups by position; position 1 is at the top and 2 to 6 go clockwise. */
  var RING = {
    benzene: ['C6H6', 'បង់សែន'], toluene: ['C6H5-CH3', 'តូលុយអែន', 'CH3'], chloro: ['C6H5-Cl', 'ក្លរ៉ូបង់សែន', 'Cl'], bromo: ['C6H5-Br', 'ប្រូម៉ូបង់សែន', 'Br'], sulfo: ['C6H5-SO3H', 'អាស៊ីតបង់សែនស៊ុលផូនិច', 'SO3H'],
    nitro: ['C6H5-NO2', 'នីត្រូបង់សែន', 'NO2'], phenol: ['C6H5-OH', 'ផេណុល', 'OH'], aniline: ['C6H5-NH2', 'អានីលីន', 'NH2'], benzyl: ['C6H5-CH2OH', 'បង់ស៊ីលអាល់កុល', 'CH2OH'],
    aldehyde: ['C6H5-CHO', 'បង់សាល់ដេអ៊ីត', 'CHO'], benzoic: ['C6H5-COOH', 'អាស៊ីតបង់សូអ៊ិច', 'COOH'], terephthalic: ['C6H4(COOH)2', 'អាស៊ីតតេរ៉េផ្តាលិច', 'COOH', '', '', 'COOH'],
    tribromo: ['C6H2Br3OH', '2,4,6-ទ្រីប្រូម៉ូផេណុល', 'OH', 'Br', '', 'Br', '', 'Br'], picric: ['C6H2(NO2)3OH', 'អាស៊ីតពីគ្រិច', 'OH', 'NO2', '', 'NO2', '', 'NO2'],
    tnt: ['C6H2(NO2)3CH3', 'TNT', 'CH3', 'NO2', '', 'NO2', '', 'NO2'], ortho: ['C6H4(CH3)NO2', 'ទីតាំងអ័រតូ (o-)', 'CH3', 'NO2'], meta: ['C6H4(COOH)NO2', 'ទីតាំងមេតា (m-)', 'COOH', '', 'NO2'], para: ['C6H4(CH3)NO2', 'ទីតាំងប៉ារ៉ា (p-)', 'CH3', '', '', 'NO2']
  };
  /* Fischer: the end groups and, from C2 down, R = OH on the right, L = OH on the left, O = C=O */
  var CHAIN = { glucose: ['D-គ្លុយកូស', 'RLRR'], mannose: ['D-ម៉ាណូស', 'LLRR'], galactose: ['D-កាឡាក់តូស', 'RLLR'], fructose: ['D-ព្រុចតូស', 'OLRR'] };
  function label(x, y, s, side) { /* the bond meets the first atom of the group, so a group on the left is written backwards */
    if (side < 0) s = { OH: 'HO', NO2: 'O2N', NH2: 'H2N', COOH: 'HOOC', CH3: 'H3C', CH2OH: 'HOCH2' }[s] || s;
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (side < 0 ? 'end' : side > 0 ? 'start' : 'middle') + '" class="cl-m">' + s.replace(/\d/g, '<tspan dy="3" font-size="9">$&</tspan><tspan dy="-3">\u200b</tspan>') + '</text>';
  }
  function ringSvg(r) {
    var cx = 85, cy = 76, R = 27, P = [], s = '', i;
    for (i = 0; i < 6; i++) { var t = (i * 60 - 90) * Math.PI / 180; P.push([Math.cos(t), Math.sin(t)]); }
    function at(i, d) { return (cx + P[i][0] * d).toFixed(1) + ' ' + (cy + P[i][1] * d).toFixed(1); }
    s += '<path d="M' + [0, 1, 2, 3, 4, 5].map(function (i) { return at(i, R); }).join('L') + 'Z" class="cl-r"/><circle cx="85" cy="76" r="16" class="cl-r"/>';
    for (i = 0; i < 6; i++) if (r[i + 2]) {
      s += '<path d="M' + at(i, R) + 'L' + at(i, R + 14) + '" class="cl-r"/>';
      var one = i === 0 || i === 3, x = cx + P[i][0] * (R + 17), y = cy + P[i][1] * (R + 17);
      if (one) { /* centre the first atom of the group over the bond */
        var g = r[i + 2]; s += label(cx - 5, i ? y + 9 : y, g, 1);
      } else s += label(x, y + 5, r[i + 2], P[i][0] > 0 ? 1 : -1);
    }
    return '<svg viewBox="0 0 170 146" role="img" aria-label="' + r[1] + '">' + s + '</svg>';
  }
  function chainSvg(c) {
    var s = '', y = 16, x = 85, first = c[1][0] === 'O', rows = [[first ? 'CH2OH' : 'CHO', 0]].concat(c[1].split('').map(function (k) { return ['', k]; }), [['CH2OH', 0]]);
    rows.forEach(function (r, i) {
      var Yy = y + i * 24;
      if (i) s += '<path d="M' + x + ' ' + (Yy - (rows[i - 1][0] ? 19 : 24)) + 'V' + (Yy - (r[0] ? 11 : 0)) + '" class="cl-r"/>';
      if (r[0]) s += label(x - 5, Yy + 1, r[0], 1);
      else if (r[1] === 'O') s += '<path d="M' + x + ' ' + (Yy - 2) + 'H' + (x + 18) + 'M' + x + ' ' + (Yy + 2) + 'H' + (x + 18) + '" class="cl-r"/>' + label(x + 21, Yy + 5, 'O', 1);
      else s += '<path d="M' + (x - 18) + ' ' + Yy + 'H' + (x + 18) + '" class="cl-r"/>' + label(x - 21, Yy + 5, r[1] === 'R' ? 'H' : 'OH', -1) + label(x + 21, Yy + 5, r[1] === 'R' ? 'OH' : 'H', 1);
    });
    return '<svg viewBox="0 0 170 146" role="img" aria-label="' + c[0] + '">' + s + '</svg>';
  }
  function glucoseRing(up) { /* the OH on C1 is below the ring in the alpha form and above it in the beta form */
    var C = [[132, 74], [108, 98], [62, 98], [38, 74], [62, 50], [108, 50]], s = '<path d="M' + C.slice(0, 5).map(function (p) { return p.join(' '); }).join('L') + 'L100 50M114 55L132 74" class="cl-r"/><path d="M38 74L62 98H108L132 74" class="cl-r cl-f"/>' + '<text x="107" y="54" text-anchor="middle" class="cl-m">O</text>';
    function v(i, d, g, dx) { s += '<path d="M' + C[i][0] + ' ' + C[i][1] + 'v' + (d * 15) + '" class="cl-r"/>' + label(C[i][0] - 5 + (dx || 0), C[i][1] + (d > 0 ? 28 : -18), g, 1); }
    v(0, up ? -1 : 1, 'OH'); v(1, 1, 'OH'); v(2, -1, 'OH'); v(3, 1, 'OH'); v(4, -1, 'CH2OH');
    return '<svg viewBox="0 0 170 146" role="img" aria-label="' + (up ? 'β' : 'α') + '-D-គ្លុយកូស">' + s + '</svg>';
  }
  function molecules(el, mx, list) {
    el.className += ' cl-mg';
    el.innerHTML = list.split(',').map(function (n) {
      var r = RING[n], c = CHAIN[n];
      return '<figure>' + (r ? ringSvg(r) : c ? chainSvg(c) : glucoseRing(n === 'beta')) + '<figcaption><b>' + (r ? r[1] : c ? c[0] : (n === 'beta' ? 'β' : 'α') + '-D-គ្លុយកូស') + '</b>' + (r ? '<span>' + mx(window.NGTS_CHEM.text(r[0])) + '</span>' : '') + '</figcaption></figure>';
    }).join('');
  }

  window.NGTS_CHEMLAB = { ph: scale, titr: titration, titrw: function (el, mx) { titration(el, mx, true); }, rate: rate, equil: equil, mol: molecules };
})();
