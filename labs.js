/* Small moving pictures inside a lesson.
 * {lab: 'circle'}   angle on the unit circle with its sin, cos and tan
 * {lab: 'move:t'}   a triangle and its image: t translation, s reflection, r rotation about O, h dilation with centre O */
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

  window.NGTS_LAB = { bind: function (el, mx) { var n = el.dataset.lab; if (n === 'circle') circle(el, mx); else move(el, mx, n.split(':')[1]); } };
})();
