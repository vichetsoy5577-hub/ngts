/* Drawing on a coordinate grid, for geometry questions.
 * Question types: "draw" (the teacher grades the drawing) and "plot" (marked automatically, see mathPlotEqual_).
 * A drawing is saved as JSON: {"v":1,"s":[shapes]} with shapes in grid units:
 *   {t:'p', a:[x,y]}            point
 *   {t:'l', a:[x,y], b:[x,y]}   line through two points (drawn across the whole grid); t:'d' is the same line dashed
 *   {t:'s', a:[x,y], b:[x,y]}   segment
 *   {t:'c', a:[x,y], b:[x,y]}   circle with centre a through point b; t:'e' is the same circle dashed
 *   {t:'f', pts:[[x,y],...]}    pen stroke
 *   {t:'h', pts:[[x,y],...]}    shading stroke (wide, see-through)
 *   {t:'pv', a:[h,k], b:[x,y]}  parabola with vertex a, axis up/down, through b; t:'ph' axis left/right
 *   {t:'el', a:[h,k], b:[x,y]}  ellipse with centre a; b is a corner of its box, so the semi-axes are |bx−h| and |by−k|
 *   {t:'hx', a:[h,k], b:[x,y]}  hyperbola opening left/right, centre a, box corner b (asymptotes through the box corners); t:'hy' opens up/down
 */
(function () {
  var W = 320, H = 320, PAD = 0;
  var TOOLS = {
    p: 'ចំណុច', l: 'បន្ទាត់', d: 'បន្ទាត់ដាច់ៗ', s: 'អង្កត់', c: 'រង្វង់', e: 'រង្វង់ដាច់ៗ', f: 'ខ្មៅដៃ', h: 'ពណ៌តំបន់',
    pv: 'ប៉ារ៉ាបូល ↕', ph: 'ប៉ារ៉ាបូល ↔', el: 'អេលីប', hx: 'អ៊ីពែបូល ↔', hy: 'អ៊ីពែបូល ↕'
  };
  var CONIC = { pv: 1, ph: 1, el: 1, hx: 1, hy: 1 };

  function gridOf(opt) {
    var nums = String(Array.isArray(opt) ? opt.join(' ') : (opt || '')).replace(/[\u2212\u2013]/g, '-').match(/-?\d+(\.\d+)?/g);
    var g = nums && nums.length >= 4 ? nums.slice(0, 4).map(Number) : [-6, 6, -6, 6];
    if (!(g[1] > g[0]) || !(g[3] > g[2])) g = [-6, 6, -6, 6];
    return { x0: g[0], x1: g[1], y0: g[2], y1: g[3] };
  }
  function parse(v) {
    try { var o = JSON.parse(v); return o && Array.isArray(o.s) ? o.s : []; } catch (e) { return []; }
  }
  function fmt(n) {
    var r = Math.round(n * 100) / 100;
    return String(r).replace('-', '−');
  }
  function sx(g, x) { return PAD + (x - g.x0) / (g.x1 - g.x0) * (W - 2 * PAD); }
  function sy(g, y) { return PAD + (g.y1 - y) / (g.y1 - g.y0) * (H - 2 * PAD); }

  function gridSvg(g) {
    var out = [], step = (g.x1 - g.x0) > 14 ? 2 : 1, x, y;
    for (x = Math.ceil(g.x0); x <= g.x1; x++) out.push('<line x1="' + sx(g, x) + '" y1="0" x2="' + sx(g, x) + '" y2="' + H + '" class="dg-l"/>');
    for (y = Math.ceil(g.y0); y <= g.y1; y++) out.push('<line x1="0" y1="' + sy(g, y) + '" x2="' + W + '" y2="' + sy(g, y) + '" class="dg-l"/>');
    if (g.y0 <= 0 && g.y1 >= 0) out.push('<line x1="0" y1="' + sy(g, 0) + '" x2="' + W + '" y2="' + sy(g, 0) + '" class="dg-a"/><text x="' + (W - 10) + '" y="' + (sy(g, 0) - 6) + '" class="dg-t">x</text>');
    if (g.x0 <= 0 && g.x1 >= 0) out.push('<line x1="' + sx(g, 0) + '" y1="0" x2="' + sx(g, 0) + '" y2="' + H + '" class="dg-a"/><text x="' + (sx(g, 0) + 6) + '" y="12" class="dg-t">y</text>');
    var ay = Math.min(Math.max(sy(g, 0), 10), H - 4), ax = Math.min(Math.max(sx(g, 0), 4), W - 14);
    for (x = Math.ceil(g.x0); x <= g.x1; x += step) if (x !== 0 && x !== g.x0 && x !== g.x1) out.push('<text x="' + sx(g, x) + '" y="' + (ay + 11) + '" class="dg-n" text-anchor="middle">' + fmt(x) + '</text>');
    for (y = Math.ceil(g.y0); y <= g.y1; y += step) if (y !== 0 && y !== g.y0 && y !== g.y1) out.push('<text x="' + (ax - 3) + '" y="' + (sy(g, y) + 4) + '" class="dg-n" text-anchor="end">' + fmt(y) + '</text>');
    if (g.x0 <= 0 && g.x1 >= 0 && g.y0 <= 0 && g.y1 >= 0) out.push('<text x="' + (sx(g, 0) - 4) + '" y="' + (sy(g, 0) + 12) + '" class="dg-n" text-anchor="end">O</text>');
    return out.join('');
  }
  function dot(g, p, cls) { return '<circle cx="' + sx(g, p[0]) + '" cy="' + sy(g, p[1]) + '" r="4" class="' + (cls || 'dg-p') + '"/>'; }
  function label(g, p) { return '<text x="' + (sx(g, p[0]) + 6) + '" y="' + (sy(g, p[1]) - 6) + '" class="dg-c">(' + fmt(p[0]) + ', ' + fmt(p[1]) + ')</text>'; }
  /* An arrow from a to b in picture units, as path data. */
  function arrow(a, b) {
    var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.sqrt(dx * dx + dy * dy) || 1, u = [dx / l * 10, dy / l * 10];
    function at(p, q) { return p.toFixed(1) + ' ' + q.toFixed(1); }
    return 'M' + at(a[0], a[1]) + ' L' + at(b[0], b[1]) + ' M' + at(b[0] - u[0] - u[1] * 0.45, b[1] - u[1] + u[0] * 0.45) + ' L' + at(b[0], b[1]) + ' L' + at(b[0] - u[0] + u[1] * 0.45, b[1] - u[1] - u[0] * 0.45);
  }
  function vecName(x, y, n) {
    var w = String(n).length * 4.5;
    return '<text x="' + x.toFixed(1) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="middle" class="dg-vn">' + escT(n) + '</text><path d="' + arrow([x - w, y - 9], [x + w + 2, y - 9]).replace(/ M.*/, '') + ' m-3.5 -2.5 l3.5 2.5 l-3.5 2.5" class="dg-vb"/>';
  }
  function points(g, P) { return P.map(function (p) { return sx(g, p[0]).toFixed(1) + ',' + sy(g, p[1]).toFixed(1); }).join(' '); }
  function curve(e, from, to, n) {
    n = n || 80;
    var tree = mathParse_(e), P = [], x;
    for (var i = 0; i <= n; i++) { x = from + (to - from) * i / n; P.push([x, mathEval_(tree, { x: x, e: Math.E, l: Math.log(x) })]); } /* l stands for ln x */
    return P;
  }
  function shapeSvg(g, s) {
    var big = 4 * (g.x1 - g.x0 + g.y1 - g.y0);
    if (s.t === 'p') return dot(g, s.a) + label(g, s.a);
    if (s.t === 'l' || s.t === 's' || s.t === 'd') {
      var a = s.a, b = s.b;
      if (s.t !== 's') {
        var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy) || 1;
        a = [s.a[0] - dx / len * big, s.a[1] - dy / len * big]; b = [s.a[0] + dx / len * big, s.a[1] + dy / len * big];
      }
      return '<line x1="' + sx(g, a[0]) + '" y1="' + sy(g, a[1]) + '" x2="' + sx(g, b[0]) + '" y2="' + sy(g, b[1]) + '" class="dg-s' + (s.t === 'd' ? ' dash' : '') + '"/>' + dot(g, s.a, 'dg-q') + dot(g, s.b, 'dg-q');
    }
    if (s.t === 'c' || s.t === 'e') {
      var r = Math.sqrt(Math.pow(s.b[0] - s.a[0], 2) + Math.pow(s.b[1] - s.a[1], 2));
      return '<ellipse cx="' + sx(g, s.a[0]) + '" cy="' + sy(g, s.a[1]) + '" rx="' + (r / (g.x1 - g.x0) * W) + '" ry="' + (r / (g.y1 - g.y0) * H) + '" class="dg-s' + (s.t === 'e' ? ' dash' : '') + '" fill="none"/>' + dot(g, s.a, 'dg-q') + label(g, s.a);
    }
    if (CONIC[s.t] && s.a && s.b) {
      var h = s.a[0], k = s.a[1], wx = Math.abs(s.b[0] - h), wy = Math.abs(s.b[1] - k), P = [], P2 = [], i, tt;
      var path = function (arr) { return '<polyline points="' + arr.map(function (q) { return sx(g, q[0]).toFixed(1) + ',' + sy(g, q[1]).toFixed(1); }).join(' ') + '" class="dg-s" fill="none"/>'; };
      if (s.t === 'pv' && s.b[0] !== h) { var A = (s.b[1] - k) / Math.pow(s.b[0] - h, 2); for (i = 0; i <= 120; i++) { tt = g.x0 - 1 + (g.x1 - g.x0 + 2) * i / 120; P.push([tt, k + A * (tt - h) * (tt - h)]); } return path(P) + dot(g, s.a, 'dg-q') + label(g, s.a); }
      if (s.t === 'ph' && s.b[1] !== k) { var B = (s.b[0] - h) / Math.pow(s.b[1] - k, 2); for (i = 0; i <= 120; i++) { tt = g.y0 - 1 + (g.y1 - g.y0 + 2) * i / 120; P.push([h + B * (tt - k) * (tt - k), tt]); } return path(P) + dot(g, s.a, 'dg-q') + label(g, s.a); }
      if (s.t === 'el' && wx && wy) return '<ellipse cx="' + sx(g, h) + '" cy="' + sy(g, k) + '" rx="' + (wx / (g.x1 - g.x0) * W) + '" ry="' + (wy / (g.y1 - g.y0) * H) + '" class="dg-s" fill="none"/>' + dot(g, s.a, 'dg-q') + label(g, s.a);
      if ((s.t === 'hx' || s.t === 'hy') && wx && wy) {
        var M = 3.2, out = '', sl = wy / wx, span = 2 * (g.x1 - g.x0 + g.y1 - g.y0);
        for (i = 0; i <= 80; i++) {
          tt = -M + 2 * M * i / 80; var ch = (Math.exp(tt) + Math.exp(-tt)) / 2, sh = (Math.exp(tt) - Math.exp(-tt)) / 2;
          if (s.t === 'hx') { P.push([h + wx * ch, k + wy * sh]); P2.push([h - wx * ch, k + wy * sh]); }
          else { P.push([h + wx * sh, k + wy * ch]); P2.push([h + wx * sh, k - wy * ch]); }
        }
        [1, -1].forEach(function (m) { out += '<line x1="' + sx(g, h - span) + '" y1="' + sy(g, k - m * sl * span) + '" x2="' + sx(g, h + span) + '" y2="' + sy(g, k + m * sl * span) + '" class="dg-asy"/>'; });
        return out + path(P) + path(P2) + dot(g, s.a, 'dg-q') + label(g, s.a);
      }
      return '';
    }
    /* Ready-made figures only: {t:'y', e:'4-x^2'} is a curve, {t:'a', e:[top, bottom], x:[from, to]} shades between two curves */
    if (s.t === 'q') return dot(g, s.a);
    /* {t:'v', a, b, n:'u'} is a vector with its name, {t:'g', pts, n:'ABC', i:1} a polygon with its corner letters (i: it is an image) */
    if (s.t === 'v' && s.a && s.b) {
      var va = [sx(g, s.a[0]), sy(g, s.a[1])], vb = [sx(g, s.b[0]), sy(g, s.b[1])], up = va[0] === vb[0] ? 0 : 1;
      return '<path d="' + arrow(va, vb) + '" class="dg-v"/>' + (s.n ? vecName((va[0] + vb[0]) / 2 + (up ? 0 : 14), (va[1] + vb[1]) / 2 - (up ? 12 : 0), s.n) : '');
    }
    if (s.t === 'g' && s.pts && s.pts.length) {
      var gc = [0, 0], gn = String(s.n || '').match(/[A-Z][′″]*/g) || [];
      s.pts.forEach(function (p) { gc[0] += sx(g, p[0]) / s.pts.length; gc[1] += sy(g, p[1]) / s.pts.length; });
      return '<polygon points="' + points(g, s.pts) + '" class="dg-g' + (s.i ? ' img' : '') + '"/>' + s.pts.map(function (p, i) {
        var dx = sx(g, p[0]) - gc[0], dy = sy(g, p[1]) - gc[1], l = Math.sqrt(dx * dx + dy * dy) || 1;
        return gn[i] ? '<text x="' + (sx(g, p[0]) + dx / l * 13).toFixed(1) + '" y="' + (sy(g, p[1]) + dy / l * 13 + 4).toFixed(1) + '" text-anchor="middle" class="dg-gn' + (s.i ? ' img' : '') + '">' + gn[i] + '</text>' : '';
      }).join('');
    }
    if (s.t === 'y') {
      /* one line for each branch: it stops where the curve leaves the picture or has no value */
      var runs = [[]], lo = g.y0 - 2, hi = g.y1 + 2;
      curve(s.e, g.x0, g.x1, 400).forEach(function (p, i, all) {
        var last = runs[runs.length - 1], y = p[1], inside = y > lo && y < hi;
        var near = [all[i - 1], all[i + 1]].some(function (n) { return n && n[1] > lo && n[1] < hi; });
        if (inside || (near && isFinite(y))) last.push([p[0], Math.min(Math.max(y, lo), hi)]);
        if (!inside && last.length) runs.push(last.length > 1 ? [] : [last[0]]);
      });
      return runs.filter(function (P) { return P.length > 1; }).map(function (P) { return '<polyline points="' + points(g, P) + '" class="dg-f"/>'; }).join('');
    }
    if (s.t === 'a') return '<polygon points="' + points(g, curve(s.e[0], s.x[0], s.x[1]).concat(curve(s.e[1], s.x[0], s.x[1]).reverse())) + '" class="dg-a"/>';
    if ((s.t === 'f' || s.t === 'h') && s.pts && s.pts.length) {
      var pts = s.pts.map(function (p) { return sx(g, p[0]).toFixed(1) + ',' + sy(g, p[1]).toFixed(1); });
      if (pts.length === 1) pts.push(pts[0]);
      return '<polyline points="' + pts.join(' ') + '" class="' + (s.t === 'f' ? 'dg-f' : 'dg-h') + '"/>';
    }
    return '';
  }
  function svgInner(g, shapes, temp) {
    return gridSvg(g) + shapes.filter(function (s) { return s.t === 'h' || s.t === 'a'; }).map(function (s) { return shapeSvg(g, s); }).join('') +
      shapes.filter(function (s) { return s.t !== 'h' && s.t !== 'a'; }).map(function (s) { return shapeSvg(g, s); }).join('') +
      (temp ? dot(g, temp, 'dg-tmp') : '');
  }
  /* Read-only picture of a saved drawing. */
  function picture(value, opt) {
    var g = gridOf(opt);
    return '<svg class="dg-svg ro" viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg">' + svgInner(g, parse(value), null) + '</svg>';
  }
  /* ---------- geometry figures without a grid, written as short text ----------
   * NGTS_DRAW.geo('A 0 0; B 6 0; C 0 4; ABCA; r BAC; l AB 6 cm; a ABC 34°')
   *   A 0 0          point (its letter is shown)       A* 0 0      point without its letter
   *   A @O 3 40      on the circle with centre O, radius 3, at 40 degrees
   *   M =AB 0.5      on AB, half of the way from A     H _A BC     foot of the perpendicular from A to BC
   *   ABCA           line through the points           AB~         the same, dashed
   *   AB>            a vector (arrow at B)
   *   f ABC          light fill                        c O 3       circle       q A B     dots
   *   e 0 0 3 1      ellipse (e~ dashed back half)     k 2 4 5     bar from x = 2 to x = 4, height 5
   *   r BAC          right angle at A                  a BAC 30°   angle at A with its size
   *   l AB 6 cm      length beside AB                  t 1 2 text  text at a place */
  function escT(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function geo(src) {
    var P = {}, hide = {}, shapes = [], xs = [], ys = [];
    function see(x, y) { xs.push(x); ys.push(y); }
    function names(w) { return (w.match(/[A-Z]′?/g) || []).filter(function (n) { return P[n]; }); }
    String(src || '').split(';').forEach(function (part) {
      var w = part.trim().split(/\s+/), k = w[0], v = w.slice(1), n = v.map(Number), m, a, b, u;
      if (!k) return;
      if ((m = /^([A-Z]′?)(\*?)$/.exec(k)) && v.length > 1) {
        if (v[0][0] === '@') { a = P[v[0].slice(1)]; u = n[2] * Math.PI / 180; P[m[1]] = [a[0] + n[1] * Math.cos(u), a[1] + n[1] * Math.sin(u)]; }
        else if (v[0][0] === '=') { u = names(v[0]); a = P[u[0]]; b = P[u[1]]; P[m[1]] = [a[0] + (b[0] - a[0]) * n[1], a[1] + (b[1] - a[1]) * n[1]]; }
        else if (v[0][0] === '_') {
          var p = P[v[0].slice(1)]; u = names(v[1]); a = P[u[0]]; b = P[u[1]];
          var dx = b[0] - a[0], dy = b[1] - a[1], q = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
          P[m[1]] = [a[0] + dx * q, a[1] + dy * q];
        } else P[m[1]] = [n[0], n[1]];
        if (m[2]) hide[m[1]] = 1;
        see(P[m[1]][0], P[m[1]][1]);
      } else if (/^([A-Z]′?){2,}[~>]?$/.test(k)) shapes.push({ k: 'path', p: names(k), d: /~$/.test(k), v: /[>]$/.test(k) });
      else {
        shapes.push({ k: k, v: v, n: n, text: part.trim().slice(k.length).trim() });
        if (k === 'c' && P[v[0]]) { a = P[v[0]]; see(a[0] - n[1], a[1] - n[1]); see(a[0] + n[1], a[1] + n[1]); }
        if (k[0] === 'e') { see(n[0] - n[2], n[1] - n[3]); see(n[0] + n[2], n[1] + n[3]); }
        if (k === 'k') { see(n[0], 0); see(n[1], n[2]); }
        if (k === 't') see(n[0], n[1]);
      }
    });
    if (!xs.length) return '';
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    var pad = 30, k0 = Math.min(260 / ((x1 - x0) || 1), 210 / ((y1 - y0) || 1)), w0 = (x1 - x0) * k0 + 2 * pad, h0 = (y1 - y0) * k0 + 2 * pad, off = Math.max(0, (320 - w0) / 2);
    function X(x) { return off + pad + (x - x0) * k0; }
    function Y(y) { return pad + (y1 - y) * k0; }
    function S(p) { return [X(p[0]), Y(p[1])]; }
    function f1(v) { return v.toFixed(1); }
    var left = 0, right = Math.max(320, Math.ceil(w0));   /* long labels widen the picture */
    function text(x, y, s, cls) { var half = String(s).length * 3.8 + 5; left = Math.min(left, x - half); right = Math.max(right, x + half); return '<text x="' + f1(x) + '" y="' + f1(y + 4.5) + '" text-anchor="middle" class="' + cls + '">' + escT(s) + '</text>'; }
    function unit(a, b) { var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.sqrt(dx * dx + dy * dy) || 1; return [dx / l, dy / l]; }
    var keys = Object.keys(P), cx = 0, cy = 0;
    keys.forEach(function (n) { cx += X(P[n][0]) / keys.length; cy += Y(P[n][1]) / keys.length; });
    var circ = shapes.filter(function (s) { return s.k === 'c' && P[s.v[0]]; })[0];
    if (circ) { cx = X(P[circ.v[0]][0]); cy = Y(P[circ.v[0]][1]); }
    var under = '', lines = '', over = '', edges = {};
    shapes.forEach(function (s) {
      var a, b, c, u, v, p, m;
      if (s.k === 'path') {
        if (s.v) lines += '<path d="' + arrow(S(P[s.p[0]]), S(P[s.p[s.p.length - 1]])) + '" class="gx-l"/>';
        else lines += '<polyline points="' + s.p.map(function (n) { return S(P[n]).map(f1).join(','); }).join(' ') + '" class="gx-l' + (s.d ? ' dash' : '') + '"/>';
        s.p.forEach(function (n, i) { if (i) { edges[n] = (edges[n] || []).concat(s.p[i - 1]); edges[s.p[i - 1]] = (edges[s.p[i - 1]] || []).concat(n); } });
      }
      if (s.k === 'f') under += '<polygon points="' + names(s.v[0]).map(function (n) { return S(P[n]).map(f1).join(','); }).join(' ') + '" class="gx-f"/>';
      if (s.k === 'c' && P[s.v[0]]) { a = S(P[s.v[0]]); lines += '<circle cx="' + f1(a[0]) + '" cy="' + f1(a[1]) + '" r="' + f1(s.n[1] * k0) + '" class="gx-l"/><circle cx="' + f1(a[0]) + '" cy="' + f1(a[1]) + '" r="2.6" class="gx-d"/>'; }
      if (s.k === 'e' || s.k === 'e~') {
        a = [X(s.n[0]), Y(s.n[1])]; b = f1(s.n[2] * k0) + ' ' + f1(s.n[3] * k0);
        lines += '<path d="M' + f1(a[0] - s.n[2] * k0) + ' ' + f1(a[1]) + ' A' + b + ' 0 0 0 ' + f1(a[0] + s.n[2] * k0) + ' ' + f1(a[1]) + '" class="gx-l"/>' +
          '<path d="M' + f1(a[0] - s.n[2] * k0) + ' ' + f1(a[1]) + ' A' + b + ' 0 0 1 ' + f1(a[0] + s.n[2] * k0) + ' ' + f1(a[1]) + '" class="gx-l' + (s.k === 'e~' ? ' dash' : '') + '"/>';
      }
      if (s.k === 'k') under += '<rect x="' + f1(X(s.n[0])) + '" y="' + f1(Y(s.n[2])) + '" width="' + f1((s.n[1] - s.n[0]) * k0) + '" height="' + f1(s.n[2] * k0) + '" class="gx-k"/>';
      if (s.k === 'q') s.v.forEach(function (n) { a = S(P[n]); over += '<circle cx="' + f1(a[0]) + '" cy="' + f1(a[1]) + '" r="3" class="gx-d"/>'; });
      if (s.k === 'r' || s.k === 'a') {
        p = names(s.v[0]).map(function (n) { return S(P[n]); }); a = p[1]; u = unit(a, p[0]); v = unit(a, p[2]);
        if (s.k === 'r') lines += '<polyline points="' + [[u[0] * 11, u[1] * 11], [(u[0] + v[0]) * 11, (u[1] + v[1]) * 11], [v[0] * 11, v[1] * 11]].map(function (q) { return f1(a[0] + q[0]) + ',' + f1(a[1] + q[1]); }).join(' ') + '" class="gx-m"/>';
        else {
          m = u[0] * v[1] - u[1] * v[0]; c = unit([0, 0], [u[0] + v[0], u[1] + v[1]]);
          if (Math.abs(u[0] + v[0]) + Math.abs(u[1] + v[1]) < 1e-6) c = [u[1], -u[0]];
          var wide = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]))), rr = wide < 0.7 ? 26 : 18, lab = s.v.slice(1).join(' ');
          lines += '<path d="M' + f1(a[0] + u[0] * rr) + ' ' + f1(a[1] + u[1] * rr) + ' A' + rr + ' ' + rr + ' 0 0 ' + (m > 0 ? 1 : 0) + ' ' + f1(a[0] + v[0] * rr) + ' ' + f1(a[1] + v[1] * rr) + '" class="gx-m"/>';
          var far = Math.min(62, rr + 12 + (wide < 1.2 ? 5 / Math.sin(Math.max(wide, 0.35) / 2) : 0));
          over += text(a[0] + c[0] * far, a[1] + c[1] * far, lab, 'gx-t');
        }
      }
      if (s.k === 'l') {
        p = names(s.v[0]).map(function (n) { return S(P[n]); }); u = unit(p[0], p[1]); m = [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2]; lab = s.v.slice(1).join(' ');
        v = [-u[1], u[0]]; if ((m[0] - cx) * v[0] + (m[1] - cy) * v[1] < 0) v = [-v[0], -v[1]];
        var d = 9 + Math.abs(v[0]) * lab.length * 3.6; over += text(m[0] + v[0] * d, m[1] + v[1] * d, lab, 'gx-t');
      }
      if (s.k === 't') over += text(X(s.n[0]), Y(s.n[1]), s.v.slice(2).join(' '), 'gx-t');
    });
    keys.forEach(function (n) { /* the letter goes on the side with no lines */
      if (hide[n]) return;
      var a = S(P[n]), dir = [0, 0];
      (edges[n] || []).forEach(function (o) { var u = unit(a, S(P[o])); dir[0] -= u[0]; dir[1] -= u[1]; });
      if (Math.abs(dir[0]) + Math.abs(dir[1]) < 0.3) dir = [a[0] - cx, a[1] - cy];
      if (Math.abs(dir[0]) + Math.abs(dir[1]) < 0.3) dir = [-0.6, 0.8];
      if (circ && n !== circ.v[0]) { var rc = [a[0] - cx, a[1] - cy], lc = Math.sqrt(rc[0] * rc[0] + rc[1] * rc[1]); if (Math.abs(lc - circ.n[1] * k0) < 2) dir = rc; }
      var u2 = unit([0, 0], dir); over += text(a[0] + u2[0] * 13, a[1] + u2[1] * 13, n, 'gx-p');
    });
    return '<svg class="gx" viewBox="' + f1(left) + ' 0 ' + f1(right - left) + ' ' + Math.ceil(h0) + '" xmlns="http://www.w3.org/2000/svg">' + under + lines + over + '</svg>';
  }
  /* Editable drawing. kind: 'draw' or 'plot'. Returns html; call bind() after it is in the page. */
  function editorHtml(id, kind, opt) {
    var os = String(Array.isArray(opt) ? opt.join(' ') : (opt || ''));
    var conic = /conic/i.test(os), curve = /curve/i.test(os);
    /* "curve": function graphs. Asymptotes as (dashed) lines and key points are marked; the pen sketch of the curve is for the teacher and is not marked. */
    var tools = conic ? ['p', 'l', 'pv', 'ph', 'el', 'hx', 'hy'] : kind === 'plot' && curve ? ['p', 'd', 'l', 'f'] : kind === 'plot' ? ['p', 'l', 's', 'c'] : ['p', 'l', 'd', 's', 'c', 'e', 'f', 'h'];
    return '<div class="dg" id="dg' + id + '"><div class="dg-tools">' +
      tools.map(function (k, i) { return '<button type="button" class="dg-b' + (i === 0 ? ' on' : '') + '" data-tool="' + k + '">' + TOOLS[k] + '</button>'; }).join('') +
      '<button type="button" class="dg-b alt" data-act="undo">↶ ត្រឡប់</button><button type="button" class="dg-b alt" data-act="clear">លុបទាំងអស់</button></div>' +
      '<svg class="dg-svg" viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg"></svg>' +
      '<div class="dg-hint"></div></div>';
  }
  var HINTS = {
    p: 'ចុចលើក្រឡា ដើម្បីដាក់ចំណុច', l: 'ចុចពីរចំណុច ដើម្បីគូសបន្ទាត់', d: 'ចុចពីរចំណុច ដើម្បីគូសបន្ទាត់ដាច់ៗ', s: 'ចុចចំណុចចុងទាំងពីរនៃអង្កត់',
    c: 'ចុចផ្ចិតសិន រួចចុចចំណុចមួយនៅលើរង្វង់', e: 'ចុចផ្ចិតសិន រួចចុចចំណុចមួយនៅលើរង្វង់ដាច់ៗ', f: 'អូសម្រាមដៃ ដើម្បីគូស', h: 'អូសម្រាមដៃ ដើម្បីដាក់ពណ៌លើតំបន់',
    pv: 'ចុចកំពូលសិន រួចចុចចំណុចមួយទៀតនៅលើប៉ារ៉ាបូល', ph: 'ចុចកំពូលសិន រួចចុចចំណុចមួយទៀតនៅលើប៉ារ៉ាបូល',
    el: 'ចុចផ្ចិតសិន រួចចុចចំណុច (ផ្ចិត + a , ផ្ចិត + b) ដែលជាជ្រុងនៃចតុកោណព័ទ្ធអេលីប',
    hx: 'ចុចផ្ចិតសិន រួចចុចចំណុច (ផ្ចិត + a , ផ្ចិត + b) ។ អាស៊ីមតូតកាត់តាមជ្រុងនៃចតុកោណនេះ', hy: 'ចុចផ្ចិតសិន រួចចុចចំណុច (ផ្ចិត + b , ផ្ចិត + a) ។ អាស៊ីមតូតកាត់តាមជ្រុងនៃចតុកោណនេះ'
  };
  function bind(id, value, opt, onChange) {
    var root = document.getElementById('dg' + id); if (!root) return;
    var svg = root.querySelector('svg'), hint = root.querySelector('.dg-hint');
    var g = gridOf(opt), shapes = parse(value), tool = 'p', temp = null, stroke = null, last = null;
    function draw() { svg.innerHTML = svgInner(g, shapes, temp); }
    function save() { onChange(shapes.length ? JSON.stringify({ v: 1, s: shapes }) : ''); }
    function setHint() { hint.textContent = HINTS[tool] + (last ? '  ·  (' + fmt(last[0]) + ', ' + fmt(last[1]) + ')' : ''); }
    function at(e) {
      var r = svg.getBoundingClientRect(), w = r.width || W, h = r.height || H;
      var px = (e.clientX - r.left) / w * W, py = (e.clientY - r.top) / h * H;
      return [g.x0 + (px - PAD) / (W - 2 * PAD) * (g.x1 - g.x0), g.y1 - (py - PAD) / (H - 2 * PAD) * (g.y1 - g.y0)];
    }
    function snap(p) {
      return [Math.min(g.x1, Math.max(g.x0, Math.round(p[0] * 2) / 2)), Math.min(g.y1, Math.max(g.y0, Math.round(p[1] * 2) / 2))];
    }
    function r2(p) { return [Math.round(p[0] * 100) / 100, Math.round(p[1] * 100) / 100]; }
    svg.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      var p = at(e);
      if (tool === 'f' || tool === 'h') {
        stroke = { t: tool, pts: [r2(p)] }; shapes.push(stroke);
        try { svg.setPointerCapture(e.pointerId); } catch (err) {}
        draw(); return;
      }
      var q = snap(p); last = q;
      if (tool === 'p') { shapes.push({ t: 'p', a: q }); save(); }
      else if (!temp) temp = q;
      else if (temp[0] !== q[0] || temp[1] !== q[1]) {
        var bad = (tool === 'pv' && q[0] === temp[0]) || (tool === 'ph' && q[1] === temp[1]) || ((tool === 'el' || tool === 'hx' || tool === 'hy') && (q[0] === temp[0] || q[1] === temp[1]));
        if (!bad) { shapes.push({ t: tool, a: temp, b: q }); temp = null; save(); }
      }
      draw(); setHint();
    });
    svg.addEventListener('pointermove', function (e) {
      if (!stroke) return;
      var p = r2(at(e)), l = stroke.pts[stroke.pts.length - 1];
      if (Math.abs(p[0] - l[0]) + Math.abs(p[1] - l[1]) < 0.08 * (g.x1 - g.x0) / 12) return;
      var total = 0; shapes.forEach(function (s) { total += s.pts ? s.pts.length : 1; });
      if (stroke.pts.length < 400 && total < 2500) stroke.pts.push(p);
      draw();
    });
    function end() { if (stroke) { stroke = null; save(); draw(); } }
    svg.addEventListener('pointerup', end);
    svg.addEventListener('pointercancel', end);
    [].forEach.call(root.querySelectorAll('[data-tool]'), function (b) {
      b.onclick = function () {
        tool = b.dataset.tool; temp = null;
        [].forEach.call(root.querySelectorAll('[data-tool]'), function (o) { o.classList.toggle('on', o === b); });
        draw(); setHint();
      };
    });
    root.querySelector('[data-act="undo"]').onclick = function () { if (temp) temp = null; else shapes.pop(); draw(); save(); };
    root.querySelector('[data-act="clear"]').onclick = function () { shapes = []; temp = null; draw(); save(); };
    draw(); setHint();
    return { shapes: function () { return shapes; } };
  }
  window.NGTS_DRAW = { picture: picture, geo: geo, editorHtml: editorHtml, bind: bind, gridOf: gridOf };
})();
