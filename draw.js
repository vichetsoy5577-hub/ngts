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
  /* Editable drawing. kind: 'draw' or 'plot'. Returns html; call bind() after it is in the page. */
  function editorHtml(id, kind, opt) {
    var conic = /conic/i.test(String(Array.isArray(opt) ? opt.join(' ') : (opt || '')));
    var tools = conic ? ['p', 'l', 'pv', 'ph', 'el', 'hx', 'hy'] : kind === 'plot' ? ['p', 'l', 's', 'c'] : ['p', 'l', 'd', 's', 'c', 'e', 'f', 'h'];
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
  window.NGTS_DRAW = { picture: picture, editorHtml: editorHtml, bind: bind, gridOf: gridOf };
})();
