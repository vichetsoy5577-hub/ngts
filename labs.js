/* Small moving pictures inside a lesson.
 * {lab: 'circle'}   angle on the unit circle with its sin, cos and tan
 * {lab: 'move:t'}   a triangle and its image: t translation, s reflection, r rotation about O, h dilation with centre O
 * {lab: 'line'}     the line y = ax + b with sliders for a and b
 * {lab: 'centers'}  the special lines of a triangle and the point where they meet
 * {lab: 'conic:par'} the conic tool of conic.js ('par', 'ell' or 'hyp'; ':o' at the end keeps its exercises centred at O)
 * {lab: 'ph'}, {lab: 'titr'}  the pH scale and the titration of chemlab.js
 * {lab: 'cards:KEY'}, 'match', 'sort', 'order', 'frac', 'pct'  the picture tools of kit.js
 * {lab: 'graph:x² − 4;1/x'} the graph tool of tools.js with these examples */
(function () {
  'use strict';
  var EXACT = {
    0: ['0', '1', '0'], 30: ['1/2', '√3/2', '√3/3'], 45: ['√2/2', '√2/2', '1'], 60: ['√3/2', '1/2', '√3'], 90: ['1', '0', 'គ្មាន'],
    120: ['√3/2', '−1/2', '−√3'], 135: ['√2/2', '−√2/2', '−1'], 150: ['1/2', '−√3/2', '−√3/3'], 180: ['0', '−1', '0']
  };
  var TRI = [[[1, 1], [4, 1], [2, 4]], [[-3, 1], [-1, 2], [-2, 4]], [[2, -3], [4, -1], [1, -1]], [[-4, -2], [-1, -3], [-2, 0]]];
  var AXES = [
    ['អ័ក្សអាប់ស៊ីស', function (p) { return [p[0], -p[1]]; }, [[-8, 0], [8, 0]]],
    ['អ័ក្សអរដោនេ', function (p) { return [-p[0], p[1]]; }, [[0, -8], [0, 8]]],
    ['y = x', function (p) { return [p[1], p[0]]; }, [[-8, -8], [8, 8]]],
    ['y = −x', function (p) { return [-p[1], -p[0]]; }, [[-8, 8], [8, -8]]],
    ['x = 1', function (p) { return [2 - p[0], p[1]]; }, [[1, -8], [1, 8]]],
    ['គល់ O', function (p) { return [-p[0], -p[1]]; }, null]
  ];
  var TURNS = [['90°', function (p) { return [-p[1], p[0]]; }], ['180°', function (p) { return [-p[0], -p[1]]; }], ['−90°', function (p) { return [p[1], -p[0]]; }]];

  function num(v) { return String(Math.round(v * 100) / 100).replace('-', '−'); }
  function pair(p) { return '(' + num(p[0]) + ', ' + num(p[1]) + ')'; }
  function slider(key, name, min, max, step, value) {
    return '<label class="labs"><span>' + name + '</span><input type="range" data-k="' + key + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + value + '"><b data-v="' + key + '"></b></label>';
  }
  function chips(list) {
    return '<div class="chips">' + list.map(function (x, i) { return '<button type="button" class="chip' + (i ? '' : ' on') + '" data-c="' + i + '">' + x[0] + '</button>'; }).join('') + '</div>';
  }

  function circle(el, mx) {
    var a = 60;
    el.innerHTML = '<div class="labt">សាកល្បង ៖ អូសដើម្បីប្តូរមុំ α</div><svg class="labsvg" viewBox="0 0 320 190" xmlns="http://www.w3.org/2000/svg"></svg>' +
      slider('a', 'α', 0, 180, 1, a) + '<div class="chips">' + [30, 45, 60, 90, 120, 135, 150].map(function (d) { return '<button type="button" class="chip" data-d="' + d + '">' + d + '°</button>'; }).join('') + '</div><div class="labr"></div>';
    var svg = el.querySelector('svg'), inp = el.querySelector('input');
    function draw() {
      var t = a * Math.PI / 180, R = 130, ox = 160, oy = 160, x = ox + R * Math.cos(t), y = oy - R * Math.sin(t), ax = ox + 30 * Math.cos(t), ay = oy - 30 * Math.sin(t), e = EXACT[a], s = Math.sin(t), c = Math.cos(t);
      svg.innerHTML = '<path d="M10 160H310M160 180V12" class="dg-a" fill="none"/><path d="M30 160A130 130 0 0 1 290 160" class="gx-l"/>' +
        '<path d="M190 160A30 30 0 0 0 ' + ax.toFixed(1) + ' ' + ay.toFixed(1) + '" class="gx-m"/>' +
        '<path d="M160 160L' + x.toFixed(1) + ' ' + y.toFixed(1) + '" class="gx-l"/><path d="M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'V160" class="lab-s"/><path d="M160 160H' + x.toFixed(1) + '" class="lab-c"/>' +
        '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="5" class="gx-d"/><text x="' + (x + (c < 0 ? -12 : 12)).toFixed(1) + '" y="' + (y - 6).toFixed(1) + '" text-anchor="middle" class="gx-p">P</text>' +
        '<text x="150" y="175" class="gx-t">O</text><text x="290" y="176" text-anchor="middle" class="gx-t">1</text><text x="28" y="176" text-anchor="middle" class="gx-t">−1</text>';
      el.querySelector('[data-v]').textContent = a + '°';
      el.querySelector('.labr').innerHTML = [['sin', s, 0, 'lab-si'], ['cos', c, 1, 'lab-ci'], ['tan', a === 90 ? NaN : s / c, 2, '']].map(function (r) {
        return '<div class="' + r[3] + '">' + r[0] + ' ' + a + '° ' + (e ? '= ' + mx(e[r[2]]) : '≈ ' + num(r[1])) + '</div>';
      }).join('');
    }
    inp.oninput = function () { a = +inp.value; draw(); };
    [].forEach.call(el.querySelectorAll('[data-d]'), function (b) { b.onclick = function () { a = +b.dataset.d; inp.value = a; draw(); }; });
    draw();
  }

  function move(el, mx, kind) {
    var k = 0, pick = 0, V = { a: -4, b: 2, c: 1.5 };
    var ctl = kind === 't' ? slider('a', 'a', -6, 6, 1, V.a) + slider('b', 'b', -6, 6, 1, V.b) : kind === 'h' ? slider('c', 'c', -2, 2, 0.5, V.c) : chips(kind === 's' ? AXES : TURNS);
    var title = { t: 'អូសដើម្បីប្តូរវ៉ិចទ័រកិល (a, b)', s: 'ជ្រើសអ័ក្សឆ្លុះ', r: 'ជ្រើសមុំវិលជុំវិញ O', h: 'អូសដើម្បីប្តូរផលធៀប c' }[kind];
    el.innerHTML = '<div class="labt">សាកល្បង ៖ ' + title + '</div><div class="labp"></div>' + ctl + '<div class="labr"></div><button type="button" class="linkbtn" data-new>ត្រីកោណផ្សេងទៀត</button>';
    function image(p) {
      if (kind === 't') return [p[0] + V.a, p[1] + V.b];
      if (kind === 'h') return [p[0] * V.c, p[1] * V.c];
      return (kind === 's' ? AXES : TURNS)[pick][1](p);
    }
    function draw() {
      var A = TRI[k], B = A.map(image), sh = [{ t: 'g', pts: A, n: 'ABC' }, { t: 'g', pts: B, n: 'A′B′C′', i: 1 }], ax = kind === 's' && AXES[pick][2];
      if (ax) sh.unshift({ t: 'd', a: ax[0], b: ax[1] });
      if (kind === 't' && (V.a || V.b)) sh.push({ t: 'v', a: A[0], b: B[0] });
      if (kind === 'h' || kind === 'r') A.forEach(function (p, i) { sh.unshift({ t: 's', a: [0, 0], b: p }, { t: 's', a: [0, 0], b: B[i] }); });
      if (kind === 'h' && !V.c) sh = [sh[sh.length - 2]];
      el.querySelector('.labp').innerHTML = window.NGTS_DRAW.picture(JSON.stringify({ v: 1, s: sh }), '-8 8 -8 8');
      [].forEach.call(el.querySelectorAll('[data-v]'), function (b) { b.textContent = num(V[b.dataset.v]); });
      el.querySelector('.labr').innerHTML = kind === 'h' && !V.c ? '<div>c ត្រូវតែខុសពី 0</div>' : A.map(function (p, i) { return '<div>' + mx('ABC'[i] + pair(p) + ' → ' + 'ABC'[i] + '′' + pair(B[i])) + '</div>'; }).join('');
    }
    [].forEach.call(el.querySelectorAll('input'), function (i) { i.oninput = function () { V[i.dataset.k] = +i.value; draw(); }; });
    [].forEach.call(el.querySelectorAll('[data-c]'), function (b) {
      b.onclick = function () { pick = +b.dataset.c; [].forEach.call(el.querySelectorAll('[data-c]'), function (o) { o.classList.toggle('on', o === b); }); draw(); };
    });
    el.querySelector('[data-new]').onclick = function () { k = (k + 1) % TRI.length; draw(); };
    draw();
  }

  function line(el, mx) {
    var V = { a: 1, b: 2 };
    el.innerHTML = '<div class="labt">សាកល្បង ៖ អូសដើម្បីប្តូរ a និង b ក្នុង y = ax + b</div><div class="labp"></div>' + slider('a', 'a', -4, 4, 0.5, V.a) + slider('b', 'b', -5, 5, 1, V.b) + '<div class="labr"></div>';
    function term() {
      var a = V.a === 1 ? 'x' : V.a === -1 ? '−x' : V.a ? num(V.a) + 'x' : '';
      return !a ? num(V.b) : a + (V.b ? (V.b < 0 ? ' − ' : ' + ') + Math.abs(V.b) : '');
    }
    function draw() {
      var sh = [{ t: 'l', a: [0, V.b], b: [1, V.a + V.b] }, { t: 'q', a: [0, V.b] }], root = V.a ? -V.b / V.a : null;
      if (root !== null && Math.abs(root) <= 6) sh.push({ t: 'q', a: [root, 0] });
      el.querySelector('.labp').innerHTML = window.NGTS_DRAW.picture(JSON.stringify({ v: 1, s: sh }), '-6 6 -6 6');
      [].forEach.call(el.querySelectorAll('[data-v]'), function (b) { b.textContent = num(V[b.dataset.v]); });
      el.querySelector('.labr').innerHTML = '<div>' + mx('y = ' + term()) + '</div><div>' + (V.a > 0 ? 'បន្ទាត់ឡើង' : V.a < 0 ? 'បន្ទាត់ចុះ' : 'បន្ទាត់ដេក') + '</div><div>' + mx('កាត់ Oy ត្រង់ (0, ' + num(V.b) + ')') + '</div>' +
        (root === null ? '' : '<div>' + mx('កាត់ Ox ត្រង់ ' + pair([root, 0])) + '</div>');
    }
    [].forEach.call(el.querySelectorAll('input'), function (i) { i.oninput = function () { V[i.dataset.k] = +i.value; draw(); }; });
    draw();
  }

  var CENTERS = [
    ['មេដ្យាទ័រ', 'O', 'O ជាផ្ចិតរង្វង់ចារឹកក្រៅ ៖ OA = OB = OC'],
    ['កន្លះបន្ទាត់ពុះ', 'I', 'I ជាផ្ចិតរង្វង់ចារឹកក្នុង ៖ ចម្ងាយស្មើគ្នាពីជ្រុងទាំងបី'],
    ['មេដ្យាន', 'G', 'G ជាទីប្រជុំទម្ងន់ ៖ AG = 2GM'],
    ['កម្ពស់', 'H', 'H ជាអរតូសង់']
  ];
  function centers(el, mx) {
    var x = 110, y = 60, pick = 0, B = [60, 200], C = [250, 200];
    el.innerHTML = '<div class="labt">សាកល្បង ៖ ជ្រើសបន្ទាត់ រួចចុច ឬអូសក្នុងរូបដើម្បីប្តូរកំពូល A</div>' + chips(CENTERS) + '<svg class="labsvg" viewBox="0 0 320 260" xmlns="http://www.w3.org/2000/svg" style="touch-action:pan-y"></svg><div class="labr"></div>';
    var svg = el.querySelector('svg'), down = false;
    function dist(p, q) { return Math.sqrt(Math.pow(p[0] - q[0], 2) + Math.pow(p[1] - q[1], 2)); }
    function foot(p, a, b) { var dx = b[0] - a[0], dy = b[1] - a[1], k = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy); return [a[0] + dx * k, a[1] + dy * k]; }
    function mid(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
    function seg(p, q, cls) { return '<line x1="' + p[0].toFixed(1) + '" y1="' + p[1].toFixed(1) + '" x2="' + q[0].toFixed(1) + '" y2="' + q[1].toFixed(1) + '" class="' + cls + '"/>'; }
    function long(p, q) { var l = dist(p, q) || 1, u = [(q[0] - p[0]) / l * 500, (q[1] - p[1]) / l * 500]; return [[p[0] - u[0], p[1] - u[1]], [p[0] + u[0], p[1] + u[1]]]; }
    function draw() {
      var A = [x, y], T3 = [A, B, C], a = dist(B, C), b = dist(A, C), c = dist(A, B), s = a + b + c;
      var g = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3], i = [(a * A[0] + b * B[0] + c * C[0]) / s, (a * A[1] + b * B[1] + c * C[1]) / s];
      var ox = (B[0] + C[0]) / 2, oy = (Math.pow(A[0] - ox, 2) - Math.pow(B[0] - ox, 2) + A[1] * A[1] - B[1] * B[1]) / (2 * (A[1] - B[1])), o = [ox, oy], h = [3 * g[0] - 2 * o[0], 3 * g[1] - 2 * o[1]];
      var p = [o, i, g, h][pick], out = '<polygon points="' + T3.map(function (v) { return v.join(','); }).join(' ') + '" class="gx-f"/>';
      T3.forEach(function (v, k) {
        var q = T3[(k + 1) % 3], r = T3[(k + 2) % 3], m = mid(q, r), f = foot(v, q, r), L;
        if (pick === 0) { L = dist(m, o) < 1 ? long(m, [m[0] - (r[1] - q[1]), m[1] + (r[0] - q[0])]) : long(m, o); out += seg(L[0], L[1], 'lab-c'); }
        if (pick === 1) { L = long(v, i); out += seg(v, L[1], 'lab-c'); }
        if (pick === 2) out += seg(v, m, 'lab-c') + '<circle cx="' + m[0].toFixed(1) + '" cy="' + m[1].toFixed(1) + '" r="3" class="gx-d"/>';
        if (pick === 3) { L = long(v, f); out += dist(v, f) < 1 ? '' : seg(L[0], L[1], 'lab-c'); }
      });
      if (pick < 2) out += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (pick ? dist(p, foot(p, B, C)) : dist(p, A)).toFixed(1) + '" class="lab-s" fill="none"/>';
      out += '<polygon points="' + T3.map(function (v) { return v.join(','); }).join(' ') + '" class="gx-l" fill="none"/>' + '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4.5" class="gx-d"/>';
      out += [[A, 'A', 0, -9], [B, 'B', -10, 12], [C, 'C', 10, 12], [p, CENTERS[pick][1], 11, -7]].map(function (t) { return '<text x="' + (t[0][0] + t[2]).toFixed(1) + '" y="' + (t[0][1] + t[3]).toFixed(1) + '" text-anchor="middle" class="gx-p">' + t[1] + '</text>'; }).join('');
      svg.innerHTML = out + '<circle cx="' + x + '" cy="' + y + '" r="7" class="lab-h"/>';
      el.querySelector('.labr').innerHTML = '<div>' + mx(CENTERS[pick][2]) + '</div>';
    }
    function at(e) {
      var r = svg.getBoundingClientRect();
      x = Math.round(Math.min(290, Math.max(30, (e.clientX - r.left) / r.width * 320))); y = Math.round(Math.min(150, Math.max(25, (e.clientY - r.top) / r.height * 260))); draw();
    }
    svg.addEventListener('pointerdown', function (e) { down = true; at(e); });
    svg.addEventListener('pointermove', function (e) { if (down) at(e); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { svg.addEventListener(n, function () { down = false; }); });
    [].forEach.call(el.querySelectorAll('[data-c]'), function (b) {
      b.onclick = function () { pick = +b.dataset.c; [].forEach.call(el.querySelectorAll('[data-c]'), function (q) { q.classList.toggle('on', q === b); }); draw(); };
    });
    draw();
  }

  window.NGTS_LAB = { bind: function (el, mx) { var n = el.dataset.lab; var c = n.split(':'); if (window.NGTS_KIT && NGTS_KIT.labs[c[0]]) NGTS_KIT.labs[c[0]](el, mx, c[1]); else if (window.NGTS_CHEMLAB && NGTS_CHEMLAB[c[0]]) NGTS_CHEMLAB[c[0]](el, mx, c[1]); else if (n === 'circle') circle(el, mx); else if (n === 'line') line(el, mx); else if (n === 'centers') centers(el, mx); else if (n.indexOf('graph:') === 0) window.NGTS_TOOLS.graph(el, mx, n.slice(6)); else if (n.indexOf('conic:') === 0) window.NGTS_CONIC.bind(el, mx, n.split(':')[1], n.split(':')[2] === 'o'); else move(el, mx, n.split(':')[1]); } };
})();
