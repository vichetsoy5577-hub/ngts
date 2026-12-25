/* Two moving pictures for Grade 12 chemistry, both for strong acids and strong bases at 25 °C.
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

  function titration(el, mx) {
    var KIND = [['HCl + NaOH', 1, 1, 'C_A × V_A = C_B × V_B'], ['H₂SO₄ + NaOH', 2, 1, '2 × C_A × V_A = C_B × V_B'], ['HCl + Ca(OH)₂', 1, 2, 'C_A × V_A = 2 × C_B × V_B']], k = 0, A = 0.1, B = 0.1, V = 0, VA = 20, TOP = 50;
    el.innerHTML = '<div class="labt">អត្រាកម្ម ៖ អាស៊ីត 20 mL ក្នុងកែវ បាសក្នុងប៊ុយរ៉ែត</div>' + chips(KIND.map(function (x) { return mx(x[0]); }), 'c') +
      slider('a', 'C_A', 0.05, 0.2, 0.01, A).replace('C_A', 'C<sub>A</sub>') + slider('b', 'C_B', 0.05, 0.2, 0.01, B).replace('C_B', 'C<sub>B</sub>') + slider('v', 'V_B', 0, TOP, 0.5, V).replace('V_B', 'V<sub>B</sub>') +
      '<svg class="labsvg cl-w" viewBox="0 0 360 220" xmlns="http://www.w3.org/2000/svg"></svg><div class="row cl-go"><button type="button" class="btn sm" data-eq>ទៅចំណុចសមមូល</button></div><div class="labr"></div>';
    var svg = el.querySelector('svg');
    function at(v) { return pH((KIND[k][1] * A * VA - KIND[k][2] * B * v) / (VA + v)); }
    function X(v) { return 118 + v / TOP * 228; }
    function Y(p) { return 192 - p / 14 * 176; }
    function draw() {
      var E = KIND[k][1] * A * VA / (KIND[k][2] * B), p = at(V), q = Math.abs(V - E) < 0.001, line = '', v, i;
      for (v = 0; v <= TOP + 1e-9; v += 0.25) line += (v ? 'L' : 'M') + X(v).toFixed(1) + ' ' + Y(at(v)).toFixed(1);
      var col = p < 6 ? '#f2cf2e' : p > 7.6 ? '#2f6fd0' : '#4fae5a', grid = '', level = 150 - V / TOP * 22, drop = 12 + V / TOP * 70;
      for (i = 0; i <= 14; i += 2) grid += '<path d="M118 ' + Y(i) + 'H346" class="dg-l"/><text x="112" y="' + (Y(i) + 4) + '" text-anchor="end" class="dg-n">' + i + '</text>';
      for (i = 0; i <= TOP; i += 10) grid += '<path d="M' + X(i) + ' 16V192" class="dg-l"/><text x="' + X(i) + '" y="205" text-anchor="middle" class="dg-n">' + i + '</text>';
      svg.innerHTML = '<rect x="40" y="' + drop + '" width="14" height="' + (92 - drop) + '" class="cl-b"/><path d="M40 8V92L45 98V108H49V98L54 92V8" class="cl-g"/>' + (V > 0 && V < TOP ? '<circle cx="47" cy="116" r="2.500" class="cl-d"/>' : '') +
        '<path d="M' + (39 - (level - 128) * 0.42) + ' ' + level + 'H' + (55 + (level - 128) * 0.42) + 'L74 184Q75 190 68 190H26Q19 190 20 184Z" fill="' + col + '" opacity="0.75"/><path d="M39 122V128L19 184Q18 191 26 191H68Q76 191 75 184L55 128V122" class="cl-g"/>' +
        '<text x="47" y="208" text-anchor="middle" class="dg-n">V = ' + (VA + V) + ' mL</text>' + grid + '<text x="116" y="11" text-anchor="end" class="cl-t">pH</text><text x="346" y="217" text-anchor="end" class="dg-n">V(បាស) mL</text>' +
        (E <= TOP ? '<path d="M' + X(E) + ' ' + Y(7) + 'V192M118 ' + Y(7) + 'H' + X(E) + '" class="cl-e"/>' : '') + '<path d="' + line + '" class="gx-l"/>' + (E <= TOP ? '<circle cx="' + X(E) + '" cy="' + Y(7) + '" r="3.500" class="cl-q"/>' : '') +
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

  window.NGTS_CHEMLAB = { ph: scale, titr: titration };
})();
