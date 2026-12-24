/* Drawing a conic from its vertex, focus and axis (Grade 12).
 * NGTS_CONIC.bind(el, mx, kind, centred)   kind 'par', 'ell' or 'hyp'; centred: the exercises keep the vertex or centre at O
 * Used inside the conic lessons ({lab: 'conic:par'}) and on the page #tool-conic.
 * The state of a curve: (h, k) is the vertex of the parabola or the centre of the others, ax the axis ('x' level, 'y' upright),
 * p the signed distance VF of the parabola, a and c the distances from the centre to V₁, V₂ and to F₁, F₂ of the others,
 * s the side on which V₁ and F₁ stand (−1: left or below, as in the lessons). In the code V, F are V₁, F₁ and W, G are V₂, F₂. */
(function () {
  'use strict';
  var W = 340, EPS = 1e-7;
  var KINDS = [['par', 'ប៉ារ៉ាបូល'], ['ell', 'អេលីប'], ['hyp', 'អ៊ីពែបូល']];
  var START = {
    par: { h: 0, k: 0, ax: 'x', s: 1, p: 2 },
    ell: { h: 0, k: 0, ax: 'x', s: -1, a: 5, c: 4 },
    hyp: { h: 0, k: 0, ax: 'x', s: -1, a: 3, c: 5 }
  };

  /* ---------- numbers ---------- */
  function near(a, b) { return Math.abs(a - b) < EPS; }
  function whole(v) { return near(v, Math.round(v)); }
  function dec(v, d) { var p = Math.pow(10, d || 4), r = Math.round(v * p) / p; return String(r === 0 ? 0 : r).replace('-', '−'); }
  /* a length, exact when it is a simple root: 4, 1.5, √5, 2√3 */
  function len(v) {
    var n = v * v, k;
    if (whole(v * 100)) return dec(v);
    if (!whole(n) || n > 1e5) return dec(v, 2);
    n = Math.round(n);
    for (k = Math.floor(Math.sqrt(n)); k > 1; k--) if (n % (k * k) === 0) break;
    return (k > 1 ? k : '') + '√' + n / (k * k);
  }
  function signed(v) { return (v < 0 ? '−' : '') + len(Math.abs(v)); }
  /* the coordinate base + v */
  function coord(base, v) {
    if (near(base, 0) || near(v, 0) || len(Math.abs(v)).indexOf('√') < 0) return signed(near(v, 0) ? base : base + v);
    return dec(base) + (v < 0 ? ' − ' : ' + ') + len(Math.abs(v));
  }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  /* the ratio of two lengths */
  function ratio(u, v) {
    var q = u / v, d;
    for (d = 1; d <= 40; d++) if (whole(q * d)) return Math.round(q * d) + (d > 1 ? '/' + d : '');
    if (whole(v) && len(u).indexOf('√') >= 0) { /* 3√2/6 is √2/2 */
      var k = parseInt(len(u), 10) || 1, g = gcd(k, Math.round(v)), root = (k / g > 1 ? k / g : '') + len(u).replace(/^\d+/, '');
      return root + (Math.round(v) / g > 1 ? '/' + Math.round(v) / g : '');
    }
    return whole(u) && len(v).indexOf('√') === 0 ? dec(u) + '/' + len(v) : dec(q, 2);
  }
  /* what a student types: 3, −2.5, 1/2, √5, 2√3, 1 + √5 */
  function read(s) {
    s = String(s).replace(/[០-៩]/g, function (c) { return c.charCodeAt(0) - 0x17e0; }).replace(/[−–]/g, '-').replace(/,/g, '.').replace(/sqrt/gi, '√').replace(/[\s()]/g, '');
    if (!/^[+-]?[^+-]+([+-][^+-]+)*$/.test(s)) return NaN;
    return s.match(/[+-]?[^+-]+/g).reduce(function (sum, t) {
      var m = t.match(/^([+-]?)(\d*\.?\d*)(?:√(\d+\.?\d*))?(?:\/(\d+\.?\d*))?$/);
      if (!m || (!m[2] && !m[3]) || m[2] === '.') return NaN;
      return sum + (m[1] === '-' ? -1 : 1) * (m[2] ? +m[2] : 1) * (m[3] ? Math.sqrt(+m[3]) : 1) / (m[4] ? +m[4] : 1);
    }, 0);
  }

  /* ---------- the curve ---------- */
  function at(S, v, u) { return S.ax === 'x' ? [S.h + v, S.k + u] : [S.h + u, S.k + v]; }
  function dist(a, b) { return Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1])); }
  function half(kind, S) { return Math.sqrt(Math.max(0, kind === 'ell' ? S.a * S.a - S.c * S.c : S.c * S.c - S.a * S.a)); }
  function curve(kind, S, H) {
    var out = [], n = 360, i, t, b, T, side, far = 4 * H + Math.abs(S.h) + Math.abs(S.k);
    if (kind === 'par') {
      for (i = 0; i <= n; i++) { t = (i / n * 2 - 1); t = far * t * (0.3 + 0.7 * Math.abs(t)); out.push(at(S, t * t / (4 * S.p), t)); }
      return [out];
    }
    b = half(kind, S);
    if (kind === 'ell') {
      for (i = 0; i <= n; i++) { t = i / n * 2 * Math.PI; out.push(at(S, S.s * S.a * Math.cos(t), b * Math.sin(t))); }
      return [out];
    }
    T = Math.log(2 * far / Math.min(S.a, b) + 1);
    return [S.s, -S.s].map(function (sd) {
      side = [];
      for (i = 0; i <= n; i++) { t = (i / n * 2 - 1) * T; side.push(at(S, sd * S.a * (Math.exp(t) + Math.exp(-t)) / 2, sd * b * (Math.exp(t) - Math.exp(-t)) / 2)); }
      return side;
    });
  }

  /* ---------- equations and properties ---------- */
  function shift(v, c) { return near(c, 0) ? v : '(' + v + (c > 0 ? ' − ' : ' + ') + dec(Math.abs(c)) + ')'; }
  function plain(v, c) { return near(c, 0) ? v : v + (c > 0 ? ' − ' : ' + ') + dec(Math.abs(c)); }
  function equation(kind, S) {
    var X = shift('x', S.h), Y = shift('y', S.k), level = S.ax === 'x', a2, b2;
    if (kind === 'par') {
      var q = 4 * S.p, one = near(Math.abs(q), 1), bare = level ? plain('x', S.h) : plain('y', S.k), box = level ? X : Y;
      return (level ? Y : X) + '² = ' + (one ? (q < 0 ? '−' + box : bare) : dec(q) + box);
    }
    a2 = S.a * S.a; b2 = Math.pow(half(kind, S), 2);
    if (kind === 'ell' && near(S.c, 0)) return X + '² + ' + Y + '² = ' + dec(a2);
    function term(v, d) { return near(d, 1) ? v + '²' : v + '²/' + dec(d); }
    return kind === 'ell' ? term(X, level ? a2 : b2) + ' + ' + term(Y, level ? b2 : a2) + ' = 1' :
      level ? term(X, a2) + ' − ' + term(Y, b2) + ' = 1' : term(Y, a2) + ' − ' + term(X, b2) + ' = 1';
  }
  function pt(S, v, u) { return '(' + (S.ax === 'x' ? coord(S.h, v) + ', ' + coord(S.k, u) : coord(S.h, u) + ', ' + coord(S.k, v)) + ')'; }
  function facts(kind, S) {
    var level = S.ax === 'x', axis = level ? 'y = ' + dec(S.k) : 'x = ' + dec(S.h), b, m, lines;
    if (kind === 'par') return [['កំពូល', 'V' + pt(S, 0, 0)], ['កំណុំ', 'F' + pt(S, S.p, 0)], ['បន្ទាត់ប្រាប់ទិស d', (level ? 'x = ' : 'y = ') + coord(level ? S.h : S.k, -S.p)], ['អ័ក្សឆ្លុះ', axis], ['p', signed(S.p)]];
    b = half(kind, S);
    if (kind === 'ell' && near(S.c, 0)) return [['ផ្ចិត', 'I' + pt(S, 0, 0)], ['កាំ', 'R = ' + len(S.a)]];
    var list = [['ផ្ចិត', 'I' + pt(S, 0, 0)], ['កំពូល', 'V₁' + pt(S, S.s * S.a, 0) + ' , V₂' + pt(S, -S.s * S.a, 0)]];
    list.push([kind === 'ell' ? 'កំពូលលើអ័ក្សតូច' : 'ចំណុច B', 'B₁' + pt(S, 0, -b) + ' , B₂' + pt(S, 0, b)]);
    list.push(['កំណុំ', 'F₁' + pt(S, S.s * S.c, 0) + ' , F₂' + pt(S, -S.s * S.c, 0)], ['a , b , c', 'a = ' + len(S.a) + ' , b = ' + len(b) + ' , c = ' + len(S.c)]);
    if (kind === 'ell') list.push(['អ័ក្សធំ និងអ័ក្សតូច', '2a = ' + len(2 * S.a) + ' , 2b = ' + len(2 * b)]);
    else {
      m = level ? ratio(b, S.a) : ratio(S.a, b);
      m = m === '1' ? '' : m.indexOf('/') > 0 ? '(' + m + ')' : m;
      lines = '±' + m + shift('x', S.h);
      list.push(['អាស៊ីមតូត', plain('y', S.k) + ' = ' + lines]);
    }
    list.push(['អិចសង់ទ្រីស៊ីតេ', 'e = c/a = ' + ratio(S.c, S.a)]);
    return list;
  }

  /* ---------- the tool ---------- */
  var TWIN = { W: 'V', G: 'F' };
  function bind(el, mx, first, centred) {
    var kind = START[first] ? first : 'par', all = JSON.parse(JSON.stringify(START)), S = all[kind];
    var H = 8, zoom = 1, m = 0.36, run = null, task = null, solved = false, count = 0, svg, back, handles, grabbed = null, lastV = null;

    el.innerHTML = '<div class="labt">សង់កោនិក ៖ អូសកំពូល V និងកំណុំ F ឬវាយកូអរដោនេ រួចមើលខ្សែកោង</div>' +
      '<div class="chips" data-kinds>' + KINDS.map(function (k) { return '<button type="button" class="chip" data-kind="' + k[0] + '">' + k[1] + '</button>'; }).join('') + '</div>' +
      '<div class="cn-task" hidden></div>' +
      '<div class="cn-in"></div><div class="cn-msg" role="status"></div>' +
      '<div class="cn-pic"><svg viewBox="0 0 ' + W + ' ' + W + '" xmlns="http://www.w3.org/2000/svg"><g></g><g></g></svg>' +
      '<div class="cn-zoom"><button type="button" class="tbtn sm" data-z="0.8" aria-label="ពង្រីក">+</button><button type="button" class="tbtn sm" data-z="1.25" aria-label="បង្រួម">−</button></div></div>' +
      '<div class="cn-move"><button type="button" class="btn sm" data-play>▶ គូរ</button><label class="labs"><span>M</span><input type="range" min="0" max="1" step="0.002" aria-label="ចំណុច M"></label></div>' +
      '<div class="labr cn-m"></div><div class="cn-eq cn-res"></div><div class="gval cn-facts"></div>' +
      '<button type="button" class="btn ghost cn-go" data-task>សាកខ្លួន ៖ សង់តាមសមីការ</button>';
    function $(q) { return el.querySelector(q); }
    svg = $('svg'); back = svg.children[0]; handles = svg.children[1];

    function X(x) { return W / 2 + x / H * W / 2; }
    function Y(y) { return W / 2 - y / H * W / 2; }
    function f1(v) { return Math.round(v * 10) / 10; }
    function xy(p) { return f1(X(p[0])) + ' ' + f1(Y(p[1])); }
    function V() { return kind === 'par' ? [S.h, S.k] : at(S, S.s * S.a, 0); }
    function F(side) { return kind === 'par' ? at(S, S.p, 0) : at(S, (side || 1) * S.s * S.c, 0); }

    function title(n) { return kind === 'par' ? n : { V: 'V₁', W: 'V₂', F: 'F₁', G: 'F₂' }[n] || n; }

    /* the view keeps O in the middle and holds every important point */
    function fit(grow) {
      var pts = kind === 'par' ? [V(), F(), at(S, S.p, 2 * S.p), at(S, S.p, -2 * S.p), at(S, -S.p, 0)] : [V(), F(), F(-1), at(S, -S.s * S.a, 0), at(S, 0, half(kind, S)), at(S, 0, -half(kind, S))];
      var need = 0;
      pts.forEach(function (p) { need = Math.max(need, Math.abs(p[0]), Math.abs(p[1])); });
      need = Math.max(6, Math.ceil(need + 1.5)) * zoom;
      H = grow ? Math.max(H, need) : need;
    }
    function pick(list, min) { for (var i = 0; i < list.length; i++) if (list[i] / H * W / 2 >= min) return list[i]; return list[list.length - 1]; }
    function grid() {
      var S1 = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000], g = pick(S1, 9), n = pick(S1, 22), d = '', t = '', i;
      for (i = Math.ceil(-H / g); i * g <= H; i++) d += 'M' + f1(X(i * g)) + ' 0V' + W + 'M0 ' + f1(Y(i * g)) + 'H' + W;
      for (i = Math.ceil(-H / n); i * n <= H; i++) if (i && Math.abs(i * n) < H * 0.94) t += '<text x="' + f1(X(i * n)) + '" y="' + (W / 2 + 11) + '" text-anchor="middle" class="dg-n">' + dec(i * n) + '</text><text x="' + (W / 2 - 4) + '" y="' + f1(Y(i * n) + 3) + '" text-anchor="end" class="dg-n">' + dec(i * n) + '</text>';
      return '<path d="' + d + '" class="dg-l"/><path d="M0 ' + W / 2 + 'H' + W + 'M' + W / 2 + ' 0V' + W + '" class="dg-a"/>' + t +
        '<text x="' + (W - 8) + '" y="' + (W / 2 - 6) + '" class="dg-t" text-anchor="middle">x</text><text x="' + (W / 2 + 9) + '" y="12" class="dg-t" text-anchor="middle">y</text>';
    }
    function straight(p, q, cls) { return '<path d="M' + xy(p) + 'L' + xy(q) + '" class="' + cls + '"/>'; }
    function name(p, s, cls, dx, dy) { return '<text x="' + f1(Math.min(W - 9, Math.max(9, X(p[0]) + dx))) + '" y="' + f1(Math.min(W - 5, Math.max(13, Y(p[1]) + dy))) + '" text-anchor="middle" class="cn-t ' + (cls || '') + '">' + s + '</text>'; }
    function inside(p) { return Math.abs(p[0]) <= H * 0.97 && Math.abs(p[1]) <= H * 0.97; }
    function dot(p, cls) { return '<circle cx="' + f1(X(p[0])) + '" cy="' + f1(Y(p[1])) + '" r="4" class="' + cls + '"/>'; }

    function draw() {
      var parts = curve(kind, S, H), far = 9 * H, seen = [], out = grid(), known = !task || solved, up = S.ax === 'y', b, M, v = V(), f = F(), f2 = F(-1);
      var side = up ? [15, 4] : [0, 19], round = kind === 'ell' && near(S.c, 0);
      parts.forEach(function (p) { p.forEach(function (q) { if (inside(q)) seen.push(q); }); });
      out += straight(at(S, -far, 0), at(S, far, 0), 'cn-axis');
      if (kind === 'par') out += straight(at(S, -S.p, -far), at(S, -S.p, far), 'cn-d') + name(at(S, -S.p, 0), 'd', 'cn-dt', up ? W / 2 - 14 - (X(S.h) - W / 2) : 11, up ? -7 : 14 - Y(S.k));
      else if (!round) {
        b = half(kind, S);
        out += '<path d="M' + [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (s) { return xy(at(S, s[0] * S.a, s[1] * b)); }).join('L') + 'Z" class="cn-box"/>';
        if (kind === 'hyp') out += [1, -1].map(function (s) { var k = far / Math.min(S.a, b); return straight(at(S, -S.a * k, -s * b * k), at(S, S.a * k, s * b * k), 'cn-asy'); }).join('');
        out += [-b, b].map(function (u, i) { return dot(at(S, 0, u), 'cn-o') + name(at(S, 0, u), i ? 'B₂' : 'B₁', '', up ? (u > 0 ? 13 : -13) : 11, up ? -7 : (u > 0 ? -7 : 16)); }).join('');
      }
      if (run && seen.length) {
        M = seen[Math.round(m * (seen.length - 1))];
        parts = parts.map(function (p) { var end = seen.indexOf(p.filter(inside)[0]), last = Math.round(m * (seen.length - 1)); return end < 0 || end > last ? [] : p.filter(function (q) { var i = seen.indexOf(q); return i >= 0 && i <= last; }); });
      } else if (seen.length) M = seen[Math.round(m * (seen.length - 1))];
      parts.forEach(function (p) { if (p.length > 1) out += '<path d="M' + p.filter(function (q) { return Math.abs(q[0]) < far && Math.abs(q[1]) < far; }).map(xy).join('L') + '" class="cn-c"/>'; });
      if (M && known) {
        out += straight(M, f, 'cn-mf');
        if (kind === 'par') out += straight(M, S.ax === 'x' ? [S.h - S.p, M[1]] : [M[0], S.k - S.p], 'cn-md');
        else if (!round) out += straight(M, f2, 'cn-md');
        out += dot(M, 'cn-m1') + name(M, 'M', 'cn-mt', M[0] < S.h ? -11 : 11, M[1] < S.k ? 15 : -8);
      }
      back.innerHTML = out;
      var list = kind === 'par' ? [['V', v], ['F', f]] : [['I', [S.h, S.k]], ['V', v], ['W', at(S, -S.s * S.a, 0)], ['F', f], ['G', f2]];
      if (handles.childNodes.length !== list.length) handles.innerHTML = list.map(function (h) { return '<g class="cn-h cn-' + (TWIN[h[0]] || h[0]) + '" data-h="' + h[0] + '"><circle r="20" class="cn-hit"/><circle r="6.500"/><text text-anchor="middle" class="cn-t">' + title(h[0]) + '</text></g>'; }).join('');
      list.forEach(function (h, i) {
        var g = handles.childNodes[i], t = g.lastChild, k = TWIN[h[0]] || h[0], away = 0;
        /* on one axis the names of V and F stand apart: the outer one moves out, the inner one in */
        if (kind !== 'par' && k !== 'I') away = 6 * (h[0] === k ? S.s : -S.s) * ((k === 'V') === (kind === 'ell') ? 1 : -1);
        g.setAttribute('transform', 'translate(' + f1(X(h[1][0])) + ' ' + f1(Y(h[1][1])) + ')');
        t.setAttribute('x', side[0] + (up ? 0 : away)); t.setAttribute('y', round && k === 'I' ? -11 : side[1] - (up ? away : 0));
        g.style.display = round && (h[0] === 'I' || h[0] === 'G') ? 'none' : '';
      });
      return M;
    }
    function measure(M) {
      var a, b, box = $('.cn-m');
      if (!M || (task && !solved)) { box.innerHTML = ''; return; }
      a = dist(M, F());
      if (kind === 'par') { b = Math.abs(S.ax === 'x' ? M[0] - S.h + S.p : M[1] - S.k + S.p); box.innerHTML = '<div class="cn-mt">MF = ' + dec(a, 2) + '</div><div class="cn-dt">d(M, d) = ' + dec(b, 2) + '</div><div><b>MF = d(M, d)</b></div>'; return; }
      b = dist(M, F(-1));
      if (near(S.c, 0)) { box.innerHTML = '<div><b>MI = R = ' + dec(a, 2) + '</b></div>'; return; }
      box.innerHTML = '<div class="cn-mt">MF₁ = ' + dec(a, 2) + '</div><div class="cn-dt">MF₂ = ' + dec(b, 2) + '</div><div><b>' + (kind === 'ell' ? 'MF₁ + MF₂ = ' + dec(a + b, 2) : '|MF₁ − MF₂| = ' + dec(Math.abs(a - b), 2)) + ' = 2a</b></div>';
    }
    function fields() {
      function pair(n) { return '<span class="cn-p cn-' + (TWIN[n] || n) + '"><b>' + title(n) + '</b>(<input data-f="' + n + 'x" aria-label="' + title(n) + ' x" autocomplete="off">,<input data-f="' + n + 'y" aria-label="' + title(n) + ' y" autocomplete="off">)</span>'; }
      function one(n) { return '<span class="cn-p"><b>' + n + ' =</b><input data-f="' + n + '" aria-label="' + n + '" autocomplete="off"></span>'; }
      $('.cn-in').innerHTML = (kind === 'par' ? pair('V') + pair('F') + one('p') : pair('I') + '<i class="cn-br"></i>' + pair('V') + pair('W') + pair('F') + pair('G') + '<i class="cn-br"></i>' + one('a') + one('b')) +
        '<div class="chips cn-ax"><button type="button" class="chip" data-ax="x">អ័ក្សដេក</button><button type="button" class="chip" data-ax="y">អ័ក្សឈរ</button></div>';
      handles.innerHTML = '';
    }
    function fill() {
      var on = document.activeElement, keep = on && on.dataset && el.contains(on) ? on.dataset.f : '', along = kind === 'par' ? S.p : S.s * S.c, val = {};
      function put(n, v) { var lv = S.ax === 'x'; val[n + 'x'] = coord(S.h, lv ? v : 0); val[n + 'y'] = coord(S.k, lv ? 0 : v); }
      put('I', 0); put('V', kind === 'par' ? 0 : S.s * S.a); put('F', along); if (kind !== 'par') { put('W', -S.s * S.a); put('G', -along); }
      if (kind === 'par') val.p = signed(S.p); else { val.a = len(S.a); val.b = len(half(kind, S)); }
      [].forEach.call(el.querySelectorAll('[data-f]'), function (i) { if (i.dataset.f !== keep) i.value = val[i.dataset.f]; });
      [].forEach.call(el.querySelectorAll('[data-ax]'), function (b) { b.classList.toggle('on', b.dataset.ax === S.ax); });
    }
    function say(s) { $('.cn-msg').textContent = s || ''; }
    function show(typing) {
      var known = !task || solved, M = draw();
      measure(M); say('');
      if (typing !== 'still') fill();
      $('.cn-move').style.display = known ? '' : 'none';
      $('.cn-res').innerHTML = known ? '<span>' + (kind === 'ell' && near(S.c, 0) ? 'រង្វង់' : KINDS.filter(function (k) { return k[0] === kind; })[0][1]) + '</span>' + mx(equation(kind, S)) : '';
      $('.cn-facts').innerHTML = known ? facts(kind, S).map(function (r) { return '<div><span>' + mx(r[0]) + '</span><b>' + mx(r[1]) + '</b></div>'; }).join('') : '';
    }
    function choose(k) {
      stop(); kind = k; S = all[k]; zoom = 1;
      [].forEach.call(el.querySelectorAll('[data-kind]'), function (b) { b.classList.toggle('on', b.dataset.kind === k); });
      fields(); if (task) give(); else { fit(); show(); }
    }

    /* ---------- typed values: every message says what to change ---------- */
    function typed(key) {
      var g = {}, bad = false, n = key[0], me, side, dx, dy, d, N;
      [].forEach.call(el.querySelectorAll('[data-f]'), function (i) { g[i.dataset.f] = read(i.value); });
      if (isNaN(g[key]) || (/[IVWFG]/.test(n) && (isNaN(g[n + 'x']) || isNaN(g[n + 'y'])))) return say('វាយជាលេខ ដូចជា 3 , −2 , 1/2 ឬ √5');
      if (Math.abs(g[key]) > 200) return say('លេខនេះធំពេក');
      N = JSON.parse(JSON.stringify(S));
      if (n === 'p') { if (near(g.p, 0)) return say('p ត្រូវខុសពី 0'); N.p = g.p; }
      else if (n === 'a' || n === 'b') {
        if (n === 'a') g.b = half(kind, S); else g.a = S.a; /* the other box may show a rounded value */
        if (!(g.a > 0 && g.b > 0)) return say('a និង b ត្រូវធំជាង 0');
        if (kind === 'ell' && g.a < g.b - EPS) return say('អេលីប ៖ a ត្រូវធំជាង b ។ បើអ័ក្សធំឈរ ចុច «អ័ក្សឈរ»');
        N.a = g.a; N.c = Math.sqrt(kind === 'ell' ? Math.max(0, g.a * g.a - g.b * g.b) : g.a * g.a + g.b * g.b);
      } else if (n === 'I' || (n === 'V' && kind === 'par')) { N.h = g[n + 'x']; N.k = g[n + 'y']; }
      else {
        dx = g[n + 'x'] - S.h; dy = g[n + 'y'] - S.k; me = title(n); side = TWIN[n] ? -1 : 1; n = TWIN[n] || n;
        if (!near(dx, 0) && !near(dy, 0)) return say(me + ' ត្រូវនៅលើបន្ទាត់ដេក ឬបន្ទាត់ឈរជាមួយ ' + (kind === 'par' ? 'V' : 'I'));
        d = near(dy, 0) ? dx : dy;
        if (near(d, 0) && !(kind === 'ell' && n === 'F')) return say(me + ' ត្រូវខុសពី ' + (kind === 'par' ? 'V' : 'I'));
        if (!near(d, 0)) N.ax = near(dy, 0) ? 'x' : 'y';
        if (kind === 'par') N.p = d;
        else {
          if (!near(d, 0)) N.s = d < 0 ? -side : side;
          N[n === 'V' ? 'a' : 'c'] = Math.abs(d);
          if (kind === 'ell' ? N.c > N.a - EPS : N.c < N.a + EPS) bad = true;
          if (bad) return say(kind === 'ell' ? 'អេលីប ៖ F₁ , F₂ ត្រូវនៅជិត I ជាង V₁ , V₂ (c < a)' : 'អ៊ីពែបូល ៖ F₁ , F₂ ត្រូវនៅឆ្ងាយពី I ជាង V₁ , V₂ (c > a)');
        }
      }
      stop(); S = all[kind] = N; fit(); show();
    }

    /* ---------- dragging ---------- */
    function place(e) { var r = svg.getBoundingClientRect(); return [((e.clientX - r.left) / r.width * 2 - 1) * H, (1 - (e.clientY - r.top) / r.height * 2) * H]; }
    function drag(who, p) {
      var q = H <= 12.5 ? 0.5 : H <= 30 ? 1 : 5, lim = H * 0.97, dx, dy, d, v;
      function snap(x) { return Math.round(Math.max(-lim, Math.min(lim, x)) / q) * q; }
      if (who === 'I' || (who === 'V' && kind === 'par')) { S.h = snap(p[0]); S.k = snap(p[1]); return; }
      dx = p[0] - S.h; dy = p[1] - S.k;
      if (TWIN[who]) { dx = -dx; dy = -dy; who = TWIN[who]; } /* V₂ and F₂ mirror V₁ and F₁ */
      d = Math.abs(dx) >= Math.abs(dy) ? dx : dy;
      v = Math.round(Math.abs(d) / q) * q;
      if (kind === 'par') { if (v > 0) { S.ax = d === dx ? 'x' : 'y'; S.p = d < 0 ? -v : v; } return; }
      if (kind === 'ell') { if (who === 'V') v = Math.max(v, (Math.floor(S.c / q + EPS) + 1) * q); else v = Math.min(v, (Math.ceil(S.a / q - EPS) - 1) * q); }
      else if (who === 'V') v = Math.max(q, Math.min(v, (Math.ceil(S.c / q - EPS) - 1) * q)); else v = Math.max(v, (Math.floor(S.a / q + EPS) + 1) * q);
      if (who === 'V' && kind === 'hyp' && v >= S.c - EPS) return;
      if (v > 0) { S.ax = d === dx ? 'x' : 'y'; S.s = d < 0 ? -1 : 1; }
      S[who === 'V' ? 'a' : 'c'] = v;
    }
    svg.addEventListener('pointerdown', function (e) {
      var p = place(e), best = null, reach = 24 / (W / 2) * H, names = kind === 'par' ? { F: F(), V: V() } : { F: F(), G: F(-1), V: V(), W: at(S, -S.s * S.a, 0), I: [S.h, S.k] };
      Object.keys(names).forEach(function (n) { var d = dist(p, names[n]); if (d < reach - EPS) { reach = d; best = n; } });
      if (!best) return;
      stop(); grabbed = best; if (document.activeElement && el.contains(document.activeElement)) document.activeElement.blur();
      try { svg.setPointerCapture(e.pointerId); } catch (x) { /* works without capture */ }
      e.preventDefault();
    });
    svg.addEventListener('pointermove', function (e) { if (grabbed) { drag(grabbed, place(e)); show(); } });
    ['pointerup', 'pointercancel'].forEach(function (n) { svg.addEventListener(n, function () { if (grabbed) { grabbed = null; fit(true); show(); } }); });
    handles.addEventListener('touchstart', function (e) { e.preventDefault(); }, { passive: false });

    /* ---------- M runs along the curve and draws it ---------- */
    function stop() { if (run) { cancelAnimationFrame(run); run = null; $('[data-play]').textContent = '▶ គូរ'; } }
    function play() {
      var t0 = null;
      function step(t) {
        if (!document.body.contains(el)) { run = null; return; }
        if (t0 === null) t0 = t;
        m = Math.min(1, (t - t0) / 5000); $('[type=range]').value = m;
        measure(draw());
        if (m < 1) run = requestAnimationFrame(step); else { stop(); draw(); }
      }
      $('[data-play]').textContent = '■ ឈប់'; run = requestAnimationFrame(step);
    }

    /* ---------- exercise: an equation is given, the student places the points ---------- */
    function any(list) { return list[Math.floor(Math.random() * list.length)]; }
    function give() {
      var T = { ax: any(['x', 'y']), s: -1, h: 0, k: 0 }, prev = lastV;
      if (!centred && count % 3 === 2) { T.h = any([-3, -2, -1, 1, 2, 3]); T.k = any([-3, -2, -1, 1, 2, 3]); }
      do {
        if (kind === 'par') T.p = any([-3, -2, -1, 1, 2, 3]);
        else if (kind === 'ell') { T.a = any([3, 4, 5, 6]); T.c = any([1, 2, 3, 4, 5].filter(function (c) { return c < T.a; })); }
        else { T.a = any([1, 2, 3, 4]); T.c = any([2, 3, 4, 5, 6].filter(function (c) { return c > T.a; })); }
      } while (equation(kind, T) === prev);
      lastV = equation(kind, T); count++; task = T; solved = false;
      S = all[kind] = JSON.parse(JSON.stringify(START[kind])); zoom = 1; H = 10;
      $('.cn-task').hidden = false; $('.cn-go').hidden = true;
      $('.cn-task').innerHTML = '<p>ដាក់ ' + (kind === 'par' ? 'V និង F' : 'I , V₁ , V₂ និង F₁ , F₂') + ' ឱ្យបានកោនិកនេះ ៖</p><div class="cn-eq">' + mx(lastV) + '</div><div class="cn-ans" role="status"></div>' +
        '<div class="row"><button type="button" class="btn sm" data-check>ពិនិត្យ</button><button type="button" class="btn ghost sm" data-see>មើលចម្លើយ</button><button type="button" class="btn ghost sm" data-next>សមីការថ្មី</button><button type="button" class="btn ghost sm" data-end>បិទ</button></div>';
      show();
    }
    function check() {
      var T = task, w = [], q = kind === 'par' ? 'V' : 'I', ok = near(S.h, T.h) && near(S.k, T.k);
      if (!ok) w.push(q + ' មិនទាន់ត្រូវ');
      if (S.ax !== T.ax) w.push('ទិសអ័ក្សមិនទាន់ត្រូវ');
      else if (kind === 'par') { if (!near(S.p, T.p)) w.push(near(S.p, -T.p) ? 'F នៅម្ខាងទៀតនៃ V' : 'ចម្ងាយ VF មិនទាន់ត្រូវ (គិត 4p)'); }
      else { if (!near(S.a, T.a)) w.push('V₁ , V₂ មិនទាន់ត្រូវ (គិត a²)'); if (!near(S.c, T.c)) w.push('F₁ , F₂ មិនទាន់ត្រូវ (' + (kind === 'ell' ? 'c² = a² − b²' : 'c² = a² + b²') + ')'); }
      solved = !w.length; show();
      $('.cn-ans').className = 'cn-ans ' + (solved ? 'ok' : 'no');
      $('.cn-ans').innerHTML = solved ? '✓ ត្រឹមត្រូវ! អស្ចារ្យណាស់' : w.map(mx).join('<br>');
    }

    el.addEventListener('click', function (e) {
      var b = e.target.closest('button'), d; if (!b) return; d = b.dataset;
      if (d.kind) choose(d.kind);
      else if (d.ax) { stop(); S.ax = d.ax; fit(); show(); }
      else if (d.z) { zoom = Math.min(6, Math.max(0.3, zoom * d.z)); H = Math.min(400, Math.max(2, H * d.z)); show(); }
      else if (d.play != null) { if (run) { stop(); show(); } else play(); }
      else if (d.task != null || d.next != null) { stop(); give(); }
      else if (d.check != null) check();
      else if (d.see != null) { S = all[kind] = JSON.parse(JSON.stringify(task)); solved = true; fit(); show(); $('.cn-ans').className = 'cn-ans'; $('[data-check]').remove(); b.remove(); $('.cn-ans').textContent = 'នេះជាចម្លើយ។ មើលកំពូល កំណុំ និងអ័ក្សខាងក្រោម។'; }
      else if (d.end != null) { task = null; $('.cn-task').hidden = true; $('.cn-go').hidden = false; fit(); show(); }
    });
    el.addEventListener('input', function (e) {
      if (e.target.type === 'range') { stop(); m = +e.target.value; measure(draw()); }
      else if (e.target.dataset.f) typed(e.target.dataset.f);
    });
    el.addEventListener('focusout', function (e) { if (e.target.dataset && e.target.dataset.f) setTimeout(function () { if (!el.contains(document.activeElement) || !document.activeElement.dataset.f) { fill(); say(''); } }, 0); });
    $('[type=range]').value = m;
    choose(kind);
  }

  function view(ctx, head) {
    ctx.el.innerHTML = head(ctx, 'សង់កោនិក', 'ដាក់កំពូល V កំណុំ F និងអ័ក្ស រួចមើលប៉ារ៉ាបូល អេលីប ឬអ៊ីពែបូល') + '<div class="card tool"></div>';
    bind(ctx.el.querySelector('.card'), ctx.mx, 'par', false);
  }
  window.NGTS_CONIC = { bind: bind, view: view, read: read, equation: equation, facts: facts };
})();
