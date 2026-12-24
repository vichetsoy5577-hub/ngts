/* Study tools for every grade: geometry board (#tool-geo), graph tool (#tool-graph), quick practice (#tool-quick)
 * and the chemistry tool (#tool-chem, in chem.js).
 * Everything runs on the student's device. Nothing here is sent to the school's sheet.
 * The questions for quick practice are in quick.js.
 */
(function () {
  var INK = '#12263a', BLUE = '#0b63a8', GRID = '#e3ebf3', AXIS = '#8fa3b6';
  var COLORS = ['#0b63a8', '#c2410c', '#15803d', '#7e22ce', '#be185d', '#0f766e'];

  function round(v, d) { var p = Math.pow(10, d == null ? 2 : d), r = Math.round(v * p) / p; return r === 0 ? 0 : r; }
  function txt(v, d) { return String(round(v, d)).replace('-', '−'); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function n1(v) { return Math.round(v * 10) / 10; }
  function dist(a, b) { return Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y)); }

  /* ---------- a plane that can be moved and zoomed, shared by the geometry board and the graph tool ----------
   * on.draw(pane) returns the SVG of the content; on.tap(p) is a short press; on.grab(p) returns a handler
   * {move(p), up(p, moved)} when a press should do something other than move the plane. p has pixels (px, py) and units (x, y). */
  function Pane(el, on, scale) {
    var me = this;
    me.el = el; me.on = on; me.s = scale || 32; me.grid = true;
    me.w = Math.max(280, el.clientWidth); me.h = Math.round(Math.min(me.w * (on.ratio || 1.05), 480));
    me.ox = me.w / 2; me.oy = me.h / 2;
    var touches = {}, held = null, start = null, moved = false, pinch = 0;
    function at(e) {
      var r = el.getBoundingClientRect();
      return me.point(e.clientX - r.left, e.clientY - r.top);
    }
    el.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      try { el.setPointerCapture(e.pointerId); } catch (x) { /* the press still works without capture */ }
      touches[e.pointerId] = at(e);
      if (Object.keys(touches).length > 1) { if (held && held.cancel) held.cancel(); held = null; start = null; pinch = 0; return; }
      start = at(e); moved = false; held = on.grab ? on.grab(start) : null;
      e.preventDefault();
    });
    el.addEventListener('pointermove', function (e) {
      if (!touches[e.pointerId]) return;
      var p = at(e), ids = Object.keys(touches), before = touches[e.pointerId];
      touches[e.pointerId] = p;
      if (ids.length === 2) {
        var a = touches[ids[0]], b = touches[ids[1]], d = Math.hypot(a.px - b.px, a.py - b.py);
        if (pinch) me.zoom(d / pinch, (a.px + b.px) / 2, (a.py + b.py) / 2);
        pinch = d; return;
      }
      if (!start) return;
      if (!moved && Math.hypot(p.px - start.px, p.py - start.py) < 8) return;
      moved = true;
      if (held) held.move(p);
      else { me.ox += p.px - before.px; me.oy += p.py - before.py; me.draw(); }
    });
    function end(e) {
      if (!touches[e.pointerId]) return;
      var p = at(e); delete touches[e.pointerId]; pinch = 0;
      if (!start) return;
      if (e.type === 'pointercancel') { if (held && held.cancel) held.cancel(); }
      else if (held) held.up(p, moved);
      else if (!moved && on.tap) on.tap(p);
      start = null; held = null;
    }
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('wheel', function (e) { e.preventDefault(); var p = at(e); me.zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12, p.px, p.py); }, { passive: false });
  }
  Pane.prototype = {
    X: function (x) { return this.ox + x * this.s; },
    Y: function (y) { return this.oy - y * this.s; },
    point: function (px, py) { return { px: px, py: py, x: (px - this.ox) / this.s, y: (this.oy - py) / this.s }; },
    zoom: function (k, px, py) {
      var s = Math.min(400, Math.max(4, this.s * k)), p = this.point(px == null ? this.w / 2 : px, py == null ? this.h / 2 : py);
      this.s = s; this.ox = p.px - p.x * s; this.oy = p.py + p.y * s; this.draw();
    },
    home: function (s) { this.s = s || 32; this.ox = this.w / 2; this.oy = this.h / 2; this.draw(); },
    resize: function () { var w = Math.max(280, this.el.clientWidth); if (w === this.w) return; this.ox += (w - this.w) / 2; this.w = w; this.draw(); },
    step: function () { var k = 26 / this.s, p = Math.pow(10, Math.floor(Math.log(k) / Math.LN10)), m = k / p; return p * (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10); },
    gridSvg: function () {
      if (!this.grid) return '';
      var st = this.step(), out = '', i, v, p, a = this.point(0, this.h), b = this.point(this.w, 0), lab = '';
      var ax = Math.min(Math.max(this.oy, 0), this.h - 14), ay = Math.min(Math.max(this.ox, 18), this.w);
      for (i = Math.ceil(a.x / st); i * st <= b.x; i++) {
        v = i * st; p = n1(this.X(v)); out += 'M' + p + ' 0V' + this.h;
        if (i) lab += '<text x="' + p + '" y="' + (ax + 12) + '" text-anchor="middle">' + txt(v, 4) + '</text>';
      }
      for (i = Math.ceil(a.y / st); i * st <= b.y; i++) {
        v = i * st; p = n1(this.Y(v)); out += 'M0 ' + p + 'H' + this.w;
        if (i) lab += '<text x="' + (ay - 4) + '" y="' + (p + 3.5) + '" text-anchor="end">' + txt(v, 4) + '</text>';
      }
      return '<path d="' + out + '" stroke="' + GRID + '" fill="none"/><path d="M0 ' + n1(this.oy) + 'H' + this.w + 'M' + n1(this.ox) + ' 0V' + this.h + '" stroke="' + AXIS + '" stroke-width="1.4" fill="none"/>' +
        '<g fill="#7b8ea1" font-size="10" font-family="sans-serif">' + lab + '</g>';
    },
    draw: function () {
      this.el.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="' + this.w + '" height="' + this.h + '" viewBox="0 0 ' + this.w + ' ' + this.h + '"><rect width="100%" height="100%" fill="#fff"/>' +
        this.gridSvg() + this.on.draw(this) + '</svg>';
    },
    savePng: function (name) {
      var img = new Image(), w = this.w, h = this.h;
      img.onload = function () {
        var c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2;
        c.getContext('2d').drawImage(img, 0, 0, w * 2, h * 2);
        var a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = name + '.png';
        document.body.appendChild(a); a.click(); a.remove();
      };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(this.el.innerHTML);
    }
  };
  /* text with a white edge, so that it can be read on top of lines */
  function label(x, y, s, color, size, anchor) {
    return '<text x="' + n1(x) + '" y="' + n1(y) + '" fill="' + color + '" font-size="' + (size || 14) + '" font-weight="600" font-family="sans-serif" text-anchor="' + (anchor || 'middle') + '" stroke="#fff" stroke-width="3.5" paint-order="stroke" stroke-linejoin="round">' + esc(s) + '</text>';
  }
  function head(ctx, title, sub) {
    return '<a class="back" href="#home">‹ ' + esc(ctx.t('back')) + '</a><h1 class="tooltitle">' + title + '</h1><p class="muted toolsub">' + sub + '</p>';
  }
  var ICON = {
    zoomin: '<path d="M10 4v12M4 10h12"/>', zoomout: '<path d="M4 10h12"/>', home: '<path d="M4 9V4h5M16 11v5h-5M4 4l5.500 5.500M16 16l-5.500-5.500"/>',
    undo: '<path d="M7 5 3.500 8.500 7 12M4 8.500h8a4 4 0 0 1 0 8H9"/>', redo: '<path d="M13 5l3.500 3.500L13 12M16 8.500H8a4 4 0 0 0 0 8h3"/>',
    move: '<path d="M10 3v14M3 10h14M10 3 8 5M10 3l2 2M10 17l-2-2M10 17l2-2M3 10l2-2M3 10l2 2M17 10l-2-2M17 10l-2 2"/>',
    P: '<circle cx="10" cy="10" r="3" fill="currentColor"/>', S: '<path d="M4 15 16 5"/><g fill="currentColor"><circle cx="4" cy="15" r="2"/><circle cx="16" cy="5" r="2"/></g>',
    L: '<path d="M2 17 18 3"/><g fill="currentColor"><circle cx="7" cy="12.600" r="1.800"/><circle cx="13" cy="7.400" r="1.800"/></g>', R: '<path d="M4 15 18 3"/><g fill="currentColor"><circle cx="4" cy="15" r="2"/><circle cx="11" cy="9" r="1.800"/></g>',
    C: '<circle cx="10" cy="10" r="7"/><circle cx="10" cy="10" r="1.600" fill="currentColor"/>', G: '<path d="M10 3 17 9l-3 8H6L3 9z"/>',
    M: '<path d="M3 15 17 5"/><circle cx="10" cy="10" r="2.500" fill="currentColor"/>', N: '<path d="M3 15h14M10 15V3M10 12h3v3"/>', Q: '<path d="M3 13 15 5M5 17l12-8"/>',
    B: '<path d="M3 16h14M3 16 13 4M3 16l13-6" /><path d="M3 16 16 10" stroke-dasharray="2 2"/>', A: '<path d="M3 16h14M3 16 13 4M9 16a7 7 0 0 0-2.300-4.600"/>',
    del: '<path d="M4 6h12M8 6V4h4v2M6 6l1 11h6l1-11"/>', clear: '<path d="M5 5l10 10M15 5 5 15"/>', png: '<path d="M10 3v9M6 9l4 4 4-4M4 16h12"/>'
  };
  function icon(k) { return '<svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[k] + '</svg>'; }
  function iconBtn(k, name) { return '<button type="button" class="tbtn" data-act="' + k + '" title="' + name + '" aria-label="' + name + '">' + icon(k) + '</button>'; }

  /* ================= geometry board =================
   * Objects are kept in the order they were made, and each one only refers to earlier ones:
   *   P free point {x,y} · O point on a line or circle {on,u} · M midpoint {a,b} · X intersection {a,b,i}
   *   S segment, L line, R ray, C circle with centre a through b {a,b} · N perpendicular, Q parallel through a to line {a,on}
   *   B bisector of the angle a-b-c · A angle a-b-c · G polygon {p:[…]}
   */
  var GEO = [
    ['move', 'ផ្លាស់ទី', 'អូសចំណុច ដើម្បីប្តូររូប។ អូសកន្លែងទទេ ដើម្បីរំកិលក្តារ។'],
    ['P', 'ចំណុច', 'ចុចលើក្តារ ដើម្បីដាក់ចំណុច។ ចុចលើបន្ទាត់ ឬត្រង់កន្លែងប្រសព្វក៏បាន។'],
    ['S', 'អង្កត់', 'ចុចចំណុចពីរ ឬអូសពីចំណុចមួយទៅចំណុចមួយ។'],
    ['L', 'បន្ទាត់', 'ចុចចំណុចពីរដែលបន្ទាត់កាត់តាម។'],
    ['R', 'កន្លះបន្ទាត់', 'ចុចចំណុចដើម រួចចំណុចមួយទៀត។'],
    ['C', 'រង្វង់', 'ចុចផ្ចិត រួចចំណុចមួយនៅលើរង្វង់។'],
    ['G', 'ពហុកោណ', 'ចុចកំពូលម្តងមួយៗ រួចចុចកំពូលទីមួយម្តងទៀត ដើម្បីបិទរូប។'],
    ['M', 'ចំណុចកណ្តាល', 'ចុចចំណុចពីរ ដើម្បីរកចំណុចកណ្តាល។'],
    ['N', 'បន្ទាត់កែង', 'ចុចបន្ទាត់ ឬអង្កត់មួយ រួចចុចចំណុចដែលបន្ទាត់កែងកាត់តាម។'],
    ['Q', 'បន្ទាត់ស្រប', 'ចុចបន្ទាត់ ឬអង្កត់មួយ រួចចុចចំណុចដែលបន្ទាត់ស្របកាត់តាម។'],
    ['B', 'បន្ទាត់ពុះ', 'ចុច 3 ចំណុច។ ចំណុចទី 2 ជាកំពូលមុំ។'],
    ['A', 'មុំ', 'ចុច 3 ចំណុច។ ចំណុចទី 2 ជាកំពូលមុំ។'],
    ['del', 'លុប', 'ចុចលើអ្វីដែលចង់លុប។']
  ];
  var NEED = { S: 2, L: 2, R: 2, C: 2, M: 2, A: 3, B: 3 };
  var TRI = [{ k: 'P', x: -4, y: -3, n: 'A' }, { k: 'P', x: 4, y: -3, n: 'B' }, { k: 'P', x: -1, y: 4, n: 'C' }, { k: 'G', p: [0, 1, 2] }];
  var SAMPLES = {
    tri: ['ត្រីកោណ និងមុំ', TRI.concat([{ k: 'A', a: 1, b: 0, c: 2 }, { k: 'A', a: 0, b: 1, c: 2 }, { k: 'A', a: 0, b: 2, c: 1 }])],
    right: ['ត្រីកោណកែង', [{ k: 'P', x: -3, y: -2, n: 'A' }, { k: 'P', x: 1, y: -2, n: 'B' }, { k: 'S', a: 0, b: 1 }, { k: 'N', a: 0, on: 2 }, { k: 'O', on: 3, u: 3, n: 'C' }, { k: 'G', p: [0, 1, 4] }, { k: 'A', a: 1, b: 0, c: 4 }, { k: 'A', a: 0, b: 1, c: 4 }]],
    med: ['មេដ្យាន', TRI.concat([{ k: 'M', a: 1, b: 2, n: 'M' }, { k: 'M', a: 0, b: 2, n: 'N' }, { k: 'M', a: 0, b: 1, n: 'K' }, { k: 'S', a: 0, b: 4 }, { k: 'S', a: 1, b: 5 }, { k: 'S', a: 2, b: 6 }, { k: 'X', a: 7, b: 8, i: 0, n: 'G' }])],
    circ: ['រង្វង់ចារឹកក្រៅ', TRI.concat([{ k: 'S', a: 0, b: 1 }, { k: 'S', a: 1, b: 2 }, { k: 'M', a: 0, b: 1, n: 'M' }, { k: 'M', a: 1, b: 2, n: 'N' }, { k: 'N', a: 6, on: 4 }, { k: 'N', a: 7, on: 5 }, { k: 'X', a: 8, b: 9, i: 0, n: 'O' }, { k: 'C', a: 10, b: 0 }])]
  };

  function lineHits(v, w) { /* where two lines or circles meet; an entry is null when it is outside a segment or ray */
    function on(l, u) { return u >= l.lo - 1e-9 && u <= l.hi + 1e-9; }
    function at(l, u) { return { x: l.x + u * l.dx, y: l.y + u * l.dy }; }
    if (v.r != null && w.r != null) {
      var d = dist(v, w); if (d < 1e-9 || d > v.r + w.r + 1e-9 || d < Math.abs(v.r - w.r) - 1e-9) return [];
      var a = (d * d + v.r * v.r - w.r * w.r) / (2 * d), h = Math.sqrt(Math.max(0, v.r * v.r - a * a)), ex = (w.x - v.x) / d, ey = (w.y - v.y) / d;
      return [1, -1].map(function (s) { return { x: v.x + a * ex - s * h * ey, y: v.y + a * ey + s * h * ex }; });
    }
    if (v.r != null) return lineHits(w, v);
    if (w.r != null) {
      var fx = v.x - w.x, fy = v.y - w.y, A = v.dx * v.dx + v.dy * v.dy, B = fx * v.dx + fy * v.dy, D = B * B - A * (fx * fx + fy * fy - w.r * w.r);
      if (D < -1e-9) return [];
      return [-1, 1].map(function (s) { var u = (-B + s * Math.sqrt(Math.max(0, D))) / A; return on(v, u) ? at(v, u) : null; });
    }
    var det = v.dx * w.dy - v.dy * w.dx; if (Math.abs(det) < 1e-9) return [];
    var u = ((w.x - v.x) * w.dy - (w.y - v.y) * w.dx) / det, q = ((w.x - v.x) * v.dy - (w.y - v.y) * v.dx) / det;
    return [on(v, u) && on(w, q) ? at(v, u) : null];
  }
  function geoValues(list) {
    var V = [];
    list.forEach(function (o) {
      var a = V[o.a], b = V[o.b], c = V[o.c], l = V[o.on], r = null, d, e;
      function line(x, y, dx, dy, lo, hi) { return Math.abs(dx) + Math.abs(dy) < 1e-9 ? null : { x: x, y: y, dx: dx, dy: dy, lo: lo, hi: hi }; }
      if (o.k === 'P') r = { x: o.x, y: o.y };
      else if (o.k === 'O' && l) { r = l.r != null ? { x: l.x + l.r * Math.cos(o.u), y: l.y + l.r * Math.sin(o.u) } : null; if (!r) { d = l.lo === 0 && l.hi === 1 ? 1 : Math.hypot(l.dx, l.dy); r = { x: l.x + o.u * l.dx / d, y: l.y + o.u * l.dy / d }; } }
      else if (o.k === 'M' && a && b) r = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      else if (o.k === 'X' && a && b) r = lineHits(a, b)[o.i] || null;
      else if (o.k === 'C' && a && b) r = { x: a.x, y: a.y, r: dist(a, b) };
      else if ((o.k === 'S' || o.k === 'L' || o.k === 'R') && a && b) r = line(a.x, a.y, b.x - a.x, b.y - a.y, o.k === 'L' ? -Infinity : 0, o.k === 'S' ? 1 : Infinity);
      else if (o.k === 'N' && a && l) r = line(a.x, a.y, -l.dy, l.dx, -Infinity, Infinity);
      else if (o.k === 'Q' && a && l) r = line(a.x, a.y, l.dx, l.dy, -Infinity, Infinity);
      else if ((o.k === 'A' || o.k === 'B') && a && b && c) {
        d = dist(a, b); e = dist(c, b);
        if (d > 1e-9 && e > 1e-9) {
          if (o.k === 'A') r = { x: b.x, y: b.y, from: Math.atan2(a.y - b.y, a.x - b.x), to: Math.atan2(c.y - b.y, c.x - b.x), deg: Math.acos(Math.max(-1, Math.min(1, ((a.x - b.x) * (c.x - b.x) + (a.y - b.y) * (c.y - b.y)) / d / e))) * 180 / Math.PI };
          else { r = line(b.x, b.y, (a.x - b.x) / d + (c.x - b.x) / e, (a.y - b.y) / d + (c.y - b.y) / e, 0, Infinity) || line(b.x, b.y, -(a.y - b.y) / d, (a.x - b.x) / d, 0, Infinity); }
        }
      } else if (o.k === 'G') { r = o.p.map(function (i) { return V[i]; }); if (r.some(function (p) { return !p; })) r = null; }
      V.push(r);
    });
    return V;
  }
  var isPoint = function (o) { return 'POMX'.indexOf(o.k) >= 0; }, isLine = function (o) { return 'SLRNQB'.indexOf(o.k) >= 0; };
  function polyArea(p) { return Math.abs(p.reduce(function (s, a, i) { var b = p[(i + 1) % p.length]; return s + a.x * b.y - b.x * a.y; }, 0)) / 2; }
  function lineEq(v) {
    if (Math.abs(v.dx) < 1e-9) return 'x = ' + txt(v.x);
    var a = round(v.dy / v.dx), b = round(v.y - v.x * v.dy / v.dx);
    var s = a === 0 ? '' : (a === 1 ? '' : a === -1 ? '−' : txt(a)) + 'x';
    return 'y = ' + (s ? s + (b ? (b > 0 ? ' + ' : ' − ') + txt(Math.abs(b)) : '') : txt(b));
  }

  function viewGeo(ctx) {
    var saved = ctx.load('geo', null) || {}, list = Array.isArray(saved.list) ? saved.list : [], tool = list.length ? 'move' : 'S', pick = [], pickOn = null, V = [], ghost = null;
    var undo = [], redo = [], opt = { grid: saved.grid !== false, snap: saved.snap !== false, len: saved.len !== false };
    ctx.el.innerHTML = head(ctx, 'ក្តារធរណីមាត្រ', 'គូររូប អូសចំណុច ហើយមើលរង្វាស់ប្តូរភ្លាមៗ។') +
      '<div class="card tool"><div class="gtools" role="toolbar">' + GEO.map(function (g) { return '<button type="button" class="gt" data-tool="' + g[0] + '">' + icon(g[0]) + '<span>' + g[1] + '</span></button>'; }).join('') + '</div>' +
      '<p class="ghint" id="ghint"></p><div class="pane" id="pane"></div>' +
      '<div class="tbar">' + iconBtn('undo', 'ត្រឡប់ក្រោយ') + iconBtn('redo', 'ធ្វើវិញ') + iconBtn('zoomin', 'ពង្រីក') + iconBtn('zoomout', 'បង្រួម') + iconBtn('home', 'មើលកណ្តាល') + iconBtn('png', 'រក្សាទុកជារូបភាព') + iconBtn('clear', 'លុបទាំងអស់') + '</div>' +
      '<div class="tbar opts">' + [['grid', 'ក្រឡា'], ['snap', 'ចាប់តាមក្រឡា'], ['len', 'បង្ហាញប្រវែង']].map(function (o) { return '<label><input type="checkbox" data-opt="' + o[0] + '"' + (opt[o[0]] ? ' checked' : '') + '> ' + o[1] + '</label>'; }).join('') + '</div></div>' +
      '<div class="card"><h2>រូបគំរូ</h2><div class="chips">' + Object.keys(SAMPLES).map(function (k) { return '<button type="button" class="chip" data-sample="' + k + '">' + SAMPLES[k][0] + '</button>'; }).join('') + '</div></div>' +
      '<div class="card"><h2>រង្វាស់</h2><div id="gval" class="gval"></div></div>';
    var q = function (s) { return ctx.el.querySelector(s); };
    var pane = new Pane(q('#pane'), { draw: draw, grab: grab }, 30); pane.grid = opt.grid;

    function save() { ctx.store('geo', { list: list, grid: opt.grid, snap: opt.snap, len: opt.len }); }
    function keep(before) { undo.push(before); if (undo.length > 60) undo.shift(); redo = []; }
    function refresh() { V = geoValues(list); pane.draw(); values(); save(); buttons(); }
    function buttons() {
      [].forEach.call(ctx.el.querySelectorAll('[data-tool]'), function (b) { var on = b.dataset.tool === tool; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      q('[data-act="undo"]').disabled = !undo.length; q('[data-act="redo"]').disabled = !redo.length;
      GEO.forEach(function (g) { if (g[0] === tool) q('#ghint').textContent = g[2]; });
    }
    function nextName() {
      var used = {}; list.forEach(function (o) { if (o.n) used[o.n] = 1; });
      for (var r = 0; ; r++) for (var i = 0; i < 26; i++) { var n = String.fromCharCode(65 + i) + (r ? r : ''); if (!used[n]) return n; }
    }
    function px(v) { return { x: pane.X(v.x), y: pane.Y(v.y) }; }
    function hitPoint(p, r) {
      var best = -1, bd = r || 18;
      list.forEach(function (o, i) { if (isPoint(o) && V[i]) { var a = px(V[i]), d = Math.hypot(a.x - p.px, a.y - p.py); if (d < bd) { bd = d; best = i; } } });
      return best;
    }
    function along(v, p) { return ((p.x - v.x) * v.dx + (p.y - v.y) * v.dy) / (v.dx * v.dx + v.dy * v.dy); }
    function hitCurve(p, linesOnly) {
      var best = -1, bd = 11;
      list.forEach(function (o, i) {
        var v = V[i], d; if (!v) return;
        if (isLine(o)) { var u = Math.max(v.lo, Math.min(v.hi, along(v, p))); d = Math.hypot(v.x + u * v.dx - p.x, v.y + u * v.dy - p.y) * pane.s; }
        else if (o.k === 'C' && !linesOnly) d = Math.abs(dist(v, p) - v.r) * pane.s;
        else return;
        if (d < bd) { bd = d; best = i; }
      });
      return best;
    }
    function slide(i, p) { /* parameter of the place on curve i that is nearest to p */
      var v = V[i]; if (v.r != null) return Math.atan2(p.y - v.y, p.x - v.x);
      var u = Math.max(v.lo, Math.min(v.hi, along(v, p)));
      return v.lo === 0 && v.hi === 1 ? u : u * Math.hypot(v.dx, v.dy);
    }
    function snap(p) {
      if (!opt.snap || !opt.grid) return { x: round(p.x, 3), y: round(p.y, 3) };
      var st = pane.step(), x = Math.round(p.x / st) * st, y = Math.round(p.y / st) * st;
      return Math.hypot(x - p.x, y - p.y) * pane.s < 13 ? { x: round(x, 6), y: round(y, 6) } : { x: round(p.x, 3), y: round(p.y, 3) };
    }
    function add(o) { list.push(o); V = geoValues(list); return list.length - 1; }
    function getPoint(p) { /* the point under the finger, or a new one: at a crossing, on a line or circle, or free */
      var i = hitPoint(p); if (i >= 0) return i;
      var best = null, bd = 13;
      list.forEach(function (o, a) {
        if (!V[a] || !(isLine(o) || o.k === 'C')) return;
        for (var b = 0; b < a; b++) if (V[b] && (isLine(list[b]) || list[b].k === 'C')) lineHits(V[a], V[b]).forEach(function (h, k) {
          if (!h) return; var d = dist(h, p) * pane.s; if (d < bd) { bd = d; best = { k: 'X', a: a, b: b, i: k }; }
        });
      });
      if (best) { best.n = nextName(); return add(best); }
      var c = hitCurve(p); if (c >= 0) return add({ k: 'O', on: c, u: slide(c, p), n: nextName() });
      var s = snap(p); return add({ k: 'P', x: s.x, y: s.y, n: nextName() });
    }
    function remove(i) { /* also removes everything that was built on it */
      var gone = {}; gone[i] = 1;
      list.forEach(function (o, j) { if ([o.a, o.b, o.c, o.on].concat(o.p || []).some(function (d) { return d != null && gone[d]; })) gone[j] = 1; });
      var map = {}, k = 0; list.forEach(function (o, j) { if (!gone[j]) map[j] = k++; });
      list = list.filter(function (o, j) { return !gone[j]; }).map(function (o) {
        var c = JSON.parse(JSON.stringify(o)); ['a', 'b', 'c', 'on'].forEach(function (f) { if (c[f] != null) c[f] = map[c[f]]; });
        if (c.p) c.p = c.p.map(function (d) { return map[d]; }); return c;
      });
    }
    function inside(poly, p) { var on = false; poly.forEach(function (a, i) { var b = poly[(i + 1) % poly.length]; if ((a.y > p.y) !== (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) on = !on; }); return on; }
    function hitAny(p) {
      var i = hitPoint(p); if (i >= 0) return i;
      for (i = list.length - 1; i >= 0; i--) if (list[i].k === 'A' && V[i] && dist(V[i], p) * pane.s < 38 && inAngle(V[i], p)) return i;
      i = hitCurve(p); if (i >= 0) return i;
      for (i = list.length - 1; i >= 0; i--) if (list[i].k === 'G' && V[i] && inside(V[i], p)) return i;
      return -1;
    }
    function sweep(v) { var d = v.to - v.from; while (d > Math.PI) d -= 2 * Math.PI; while (d <= -Math.PI) d += 2 * Math.PI; return d; }
    function inAngle(v, p) { var d = Math.atan2(p.y - v.y, p.x - v.x) - (v.from + sweep(v) / 2); while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return Math.abs(d) <= Math.abs(sweep(v)) / 2; }
    function same(o) { return list.some(function (x) { return x.k === o.k && x.on === o.on && x.c === o.c && ((x.a === o.a && x.b === o.b) || ((o.k === 'S' || o.k === 'L') && x.a === o.b && x.b === o.a)); }); }

    function tap(p) {
      var before = JSON.stringify(list); build(p);
      if (JSON.stringify(list) !== before) keep(before);
      refresh();
    }
    function build(p) {
      var i;
      if (tool === 'del') { i = hitAny(p); if (i >= 0) remove(i); return; }
      if (tool === 'N' || tool === 'Q') {
        i = hitPoint(p);
        if (pickOn == null && i < 0 && hitCurve(p, true) >= 0) { pickOn = hitCurve(p, true); }
        else if (!pick.length) pick = [getPoint(p)];
        if (pickOn != null && pick.length) { add({ k: tool, a: pick[0], on: pickOn }); pick = []; pickOn = null; }
        return;
      }
      i = getPoint(p);
      if (tool === 'P') return;
      if (tool === 'G') {
        if (pick.length > 2 && i === pick[0]) { add({ k: 'G', p: pick }); pick = []; }
        else if (pick.indexOf(i) < 0) pick.push(i);
        return;
      }
      if (pick.indexOf(i) < 0) pick.push(i);
      if (pick.length === NEED[tool]) {
        var o = { k: tool, a: pick[0], b: pick[1] }; if (NEED[tool] === 3) o.c = pick[2];
        if (!same(o)) { if (tool === 'M') o.n = nextName(); add(o); }
        pick = [];
      }
    }
    function grab(p) {
      if (tool === 'move') {
        var i = hitPoint(p, 24); if (i < 0 || (list[i].k !== 'P' && list[i].k !== 'O')) return null;
        var before = JSON.stringify(list), done = false;
        return {
          move: function (p2) {
            if (!done) { keep(before); done = true; }
            if (list[i].k === 'P') { var s = snap(p2); list[i].x = s.x; list[i].y = s.y; } else if (V[list[i].on]) list[i].u = slide(list[i].on, p2);
            V = geoValues(list); pane.draw(); values();
          },
          up: refresh, cancel: refresh
        };
      }
      var two = NEED[tool] === 2 && !pick.length;
      return {
        move: function (p2) { if (two) { ghost = [p, p2]; pane.draw(); } },
        up: function (p2, moved) { ghost = null; if (moved && two) { tap(p); if (Math.hypot(p.px - p2.px, p.py - p2.py) > 20) tap(p2); } else tap(moved ? p2 : p); },
        cancel: function () { ghost = null; pane.draw(); }
      };
    }
    function draw() {
      var under = '', mid = '', top = '', far = (pane.w + pane.h) * 2;
      list.forEach(function (o, i) {
        var v = V[i]; if (!v) return;
        var hot = pickOn === i ? ' stroke-width="4"' : ' stroke-width="2.200"';
        if (o.k === 'G') {
          under += '<path d="M' + v.map(function (p) { return n1(pane.X(p.x)) + ' ' + n1(pane.Y(p.y)); }).join('L') + 'Z" fill="' + BLUE + '" fill-opacity=".1" stroke="' + INK + '" stroke-width="2.200" stroke-linejoin="round"/>';
          if (opt.len) v.forEach(function (a, k) { var b = v[(k + 1) % v.length]; top += lengthLabel(a, b, v); });
        } else if (isLine(o)) {
          var L = Math.hypot(v.dx, v.dy) * pane.s, lo = Math.max(v.lo, -far / L), hi = Math.min(v.hi, far / L);
          if (o.k !== 'S') { /* keep the drawn part around the view even when the line starts far away */
            var c = along(v, pane.point(pane.w / 2, pane.h / 2)); lo = Math.max(v.lo, c - far / L); hi = Math.max(lo, Math.min(v.hi, c + far / L));
          }
          mid += '<path d="M' + n1(pane.X(v.x + lo * v.dx)) + ' ' + n1(pane.Y(v.y + lo * v.dy)) + 'L' + n1(pane.X(v.x + hi * v.dx)) + ' ' + n1(pane.Y(v.y + hi * v.dy)) + '" stroke="' + ('NQB'.indexOf(o.k) >= 0 ? '#c2410c' : INK) + '"' + hot + ' fill="none"/>';
          if (o.k === 'S' && opt.len && !isSide(o)) top += lengthLabel(v, { x: v.x + v.dx, y: v.y + v.dy });
        } else if (o.k === 'C') mid += '<circle cx="' + n1(pane.X(v.x)) + '" cy="' + n1(pane.Y(v.y)) + '" r="' + n1(v.r * pane.s) + '" fill="none" stroke="' + BLUE + '" stroke-width="2.200"/>';
        else if (o.k === 'A') {
          var d = sweep(v), R = 24, x = pane.X(v.x), y = pane.Y(v.y), P = function (r, t) { return n1(x + r * Math.cos(t)) + ' ' + n1(y - r * Math.sin(t)); };
          under += Math.abs(v.deg - 90) < 0.005 ? '<path d="M' + P(15, v.from) + 'L' + P(15 * Math.SQRT2, v.from + d / 2) + 'L' + P(15, v.to) + '" fill="none" stroke="#15803d" stroke-width="2"/>'
            : '<path d="M' + n1(x) + ' ' + n1(y) + 'L' + P(R, v.from) + 'A' + R + ' ' + R + ' 0 0 ' + (d > 0 ? 0 : 1) + ' ' + P(R, v.from + d) + 'Z" fill="#15803d" fill-opacity=".15" stroke="#15803d" stroke-width="1.600"/>';
          var m = v.from + d / 2, far2 = v.deg < 30 ? 58 : 42; top += label(x + far2 * Math.cos(m), y - far2 * Math.sin(m) + 4, txt(v.deg, 1) + '°', '#15803d', 12);
        } else if (isPoint(o)) {
          var a = px(v), on = pick.indexOf(i) >= 0;
          top += '<circle cx="' + n1(a.x) + '" cy="' + n1(a.y) + '" r="' + (on ? 7 : 5) + '" fill="' + (on ? '#c2410c' : o.k === 'P' || o.k === 'O' ? BLUE : '#64748b') + '" stroke="#fff" stroke-width="1.500"/>' + nameLabel(a, o.n, i);
        }
      });
      if (tool === 'G' && pick.length > 1) mid += '<path d="M' + pick.map(function (i) { var a = V[i] ? px(V[i]) : { x: 0, y: 0 }; return n1(a.x) + ' ' + n1(a.y); }).join('L') + '" fill="none" stroke="#c2410c" stroke-width="2" stroke-dasharray="5 4"/>';
      if (ghost) mid += tool === 'C' ? '<circle cx="' + ghost[0].px + '" cy="' + ghost[0].py + '" r="' + Math.hypot(ghost[0].px - ghost[1].px, ghost[0].py - ghost[1].py) + '" fill="none" stroke="#c2410c" stroke-dasharray="5 4"/>'
        : '<path d="M' + ghost[0].px + ' ' + ghost[0].py + 'L' + ghost[1].px + ' ' + ghost[1].py + '" stroke="#c2410c" stroke-width="2" stroke-dasharray="5 4"/>';
      return under + mid + top;
    }
    function isSide(s) { return list.some(function (g) { return g.k === 'G' && g.p.some(function (a, k) { var b = g.p[(k + 1) % g.p.length]; return (a === s.a && b === s.b) || (a === s.b && b === s.a); }); }); } /* the polygon already shows this length */
    function nameLabel(a, name, i) { /* put the letter on the side with the fewest lines */
      var sx = 0, sy = 0;
      list.forEach(function (o, j) {
        if (!V[j]) return; var ends = o.k === 'G' ? o.p : isLine(o) && o.b != null && o.c == null ? [o.a, o.b] : null; if (!ends) return;
        var k = ends.indexOf(i); if (k < 0) return;
        (o.k === 'G' ? [ends[(k + 1) % ends.length], ends[(k + ends.length - 1) % ends.length]] : [ends[1 - k]]).forEach(function (e) { if (V[e]) { var b = px(V[e]), d = Math.hypot(b.x - a.x, b.y - a.y) || 1; sx -= (b.x - a.x) / d; sy -= (b.y - a.y) / d; } });
      });
      var d = Math.hypot(sx, sy); if (d < 0.2) { sx = 0.7; sy = -0.7; d = 1; }
      return label(a.x + 16 * sx / d, a.y + 16 * sy / d + 5, name, INK, 14);
    }
    function lengthLabel(a, b, poly) {
      var p = px(a), r = px(b), d = Math.hypot(p.x - r.x, p.y - r.y); if (d < 34) return '';
      var nx = (r.y - p.y) / d, ny = -(r.x - p.x) / d, at = 0.5;
      list.forEach(function (o, i) { if (isPoint(o) && V[i]) { var k = px(V[i]); if (Math.hypot(k.x - (p.x + r.x) / 2, k.y - (p.y + r.y) / 2) < 26) at = 0.27; } }); /* leave room for the name of a point in the middle */
      var mx = p.x + (r.x - p.x) * at, my = p.y + (r.y - p.y) * at;
      if (poly) { var c = poly.reduce(function (s, v) { return { x: s.x + v.x / poly.length, y: s.y + v.y / poly.length }; }, { x: 0, y: 0 }), k = px(c); if ((k.x - mx) * nx + (k.y - my) * ny > 0) { nx = -nx; ny = -ny; } }
      else if (ny > 0) { nx = -nx; ny = -ny; }
      return label(mx + 14 * nx, my + 14 * ny + 4, txt(dist(a, b)), BLUE, 12);
    }
    function values() {
      var nm = function (i) { return list[i].n; }, rows = [];
      list.forEach(function (o, i) {
        var v = V[i]; if (!v) return;
        if (o.k === 'S') rows.push(['អង្កត់', nm(o.a) + nm(o.b) + ' = ' + txt(dist(V[o.a], V[o.b]))]);
        else if (o.k === 'L') rows.push(['បន្ទាត់ ' + nm(o.a) + nm(o.b), lineEq(v)]);
        else if (o.k === 'N') rows.push(['បន្ទាត់កែង តាម ' + nm(o.a), lineEq(v)]);
        else if (o.k === 'Q') rows.push(['បន្ទាត់ស្រប តាម ' + nm(o.a), lineEq(v)]);
        else if (o.k === 'C') rows.push(['រង្វង់ផ្ចិត ' + nm(o.a), 'r = ' + txt(v.r) + ' ; បរិមាត្រ = ' + txt(2 * Math.PI * v.r) + ' ; S = ' + txt(Math.PI * v.r * v.r)]);
        else if (o.k === 'A') rows.push(['មុំ', '∠' + nm(o.a) + nm(o.b) + nm(o.c) + ' = ' + txt(v.deg, 1) + '°']);
        else if (o.k === 'G') rows.push([(['', '', '', 'ត្រីកោណ ', 'ចតុកោណ '][o.p.length] || 'ពហុកោណ ') + o.p.map(nm).join(''), 'បរិមាត្រ = ' + txt(v.reduce(function (s, a, k) { return s + dist(a, v[(k + 1) % v.length]); }, 0)) + ' ; S = ' + txt(polyArea(v))]);
      });
      var pts = list.map(function (o, i) { return isPoint(o) && V[i] ? o.n + '(' + txt(V[i].x) + ', ' + txt(V[i].y) + ')' : ''; }).filter(Boolean);
      if (pts.length) rows.push(['ចំណុច', pts.join(' ; ')]);
      q('#gval').innerHTML = rows.length ? rows.map(function (r) { return '<div><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>'; }).join('') : '<p class="muted">គូររូប ដើម្បីមើលប្រវែង មុំ និងក្រឡាផ្ទៃ។</p>';
    }
    function step(from, to) { if (!from.length) return; to.push(JSON.stringify(list)); list = JSON.parse(from.pop()); pick = []; pickOn = null; refresh(); }
    function act(k) {
      if (k === 'undo') step(undo, redo); else if (k === 'redo') step(redo, undo);
      else if (k === 'zoomin') pane.zoom(1.25); else if (k === 'zoomout') pane.zoom(0.8); else if (k === 'home') pane.home(30);
      else if (k === 'png') pane.savePng('geometry');
      else if (k === 'clear' && list.length) { keep(JSON.stringify(list)); list = []; pick = []; pickOn = null; tool = 'S'; refresh(); }
    }
    ctx.el.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.tool) { tool = b.dataset.tool; pick = []; pickOn = null; buttons(); pane.draw(); }
      else if (b.dataset.act) act(b.dataset.act);
      else if (b.dataset.sample) { keep(JSON.stringify(list)); list = JSON.parse(JSON.stringify(SAMPLES[b.dataset.sample][1])); pick = []; pickOn = null; tool = 'move'; refresh(); pane.home(Math.min(30, pane.w / 13)); }
    };
    ctx.el.onchange = function (e) { var k = e.target.dataset.opt; if (!k) return; opt[k] = e.target.checked; pane.grid = opt.grid; refresh(); };
    ctx.onResize(function () { pane.resize(); });
    refresh();
  }

  /* ================= graph tool ================= */
  var FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, ln: Math.log, log: function (x) { return Math.log(x) / Math.LN10; }, sqrt: Math.sqrt, abs: Math.abs };
  /* Turns text such as "2x² − 3x + 1" or "ln(x)/x" into { f(x, letters), letters:[…] }. Returns null when it cannot be read. */
  function compile(src) {
    var sup = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };
    var s = String(src).toLowerCase().replace(/^\s*(y|[f-h]\s*\(\s*x\s*\))\s*=/, '').replace(/[−–]/g, '-').replace(/[×·]/g, '*').replace(/[÷:]/g, '/')
      .replace(/[⁰¹²³⁴-⁹]+/g, function (m) { return '^' + m.split('').map(function (c) { return sup[c]; }).join(''); }).replace(/ˣ/g, '^x').replace(/π/g, 'pi').replace(/√/g, 'sqrt').replace(/(\d),(\d)/g, '$1.$2').replace(/\s+/g, ' ').trim();
    var toks = [], letters = {}, m, i = 0, inAbs = 0;
    while (s) {
      if ((m = /^ /.exec(s))) { s = s.slice(1); continue; }
      m = /^(\d+\.?\d*|\.\d+|sin|cos|tan|ln|log|sqrt|abs|pi|[a-z]|[-+*\/^()|\[\]])/.exec(s); if (!m) return null;
      toks.push(m[0].replace('[', '(').replace(']', ')')); s = s.slice(m[0].length);
    }
    function fail() { throw new Error('syntax'); }
    function sum() {
      var a = product(), t; while ((t = toks[i]) === '+' || t === '-') { i++; a = bin(t, a, product()); } return a;
    }
    function product() {
      var a = signed(), t;
      for (;;) { t = toks[i]; if (t === '*' || t === '/') { i++; a = bin(t, a, signed()); } else if (starts(t)) a = bin('*', a, power()); else return a; }
    }
    function starts(t) { return t != null && (/^[\d.a-z(]/.test(t) || (t === '|' && !inAbs)); }
    function signed() { if (toks[i] === '-') { i++; var a = signed(); return function (x, L) { return -a(x, L); }; } if (toks[i] === '+') { i++; return signed(); } return power(); }
    function power() { var a = atom(); if (toks[i] === '^') { i++; var b = signed1(); return pow(a, b); } return a; }
    function signed1() { if (toks[i] === '-') { i++; var a = signed1(); return function (x, L) { return -a(x, L); }; } return power(); }
    function pow(a, b) { return function (x, L) { return Math.pow(a(x, L), b(x, L)); }; }
    function bin(t, a, b) {
      return t === '+' ? function (x, L) { return a(x, L) + b(x, L); } : t === '-' ? function (x, L) { return a(x, L) - b(x, L); } : t === '*' ? function (x, L) { return a(x, L) * b(x, L); } : function (x, L) { return a(x, L) / b(x, L); };
    }
    function atom() {
      var t = toks[i++], a;
      if (t == null) fail();
      if (/^[\d.]/.test(t)) { a = parseFloat(t); return function () { return a; }; }
      if (t === '(') { var was = inAbs; inAbs = 0; a = sum(); if (toks[i++] !== ')') fail(); inAbs = was; return a; }
      if (t === '|') { inAbs = 1; a = sum(); if (toks[i++] !== '|') fail(); inAbs = 0; return function (x, L) { return Math.abs(a(x, L)); }; }
      if (FN[t]) {
        var f = FN[t], e = null;
        if (toks[i] === '^' && /^\d/.test(toks[i + 1] || '')) { e = parseFloat(toks[i + 1]); i += 2; } /* sin²x */
        if (toks[i] === '(') a = atom();
        else if (t === 'sqrt') a = power();
        else { a = power(); while (/^([\d.]|pi$|[a-z]$)/.test(toks[i] || '')) a = bin('*', a, power()); } /* sin 2x */
        return function (x, L) { var v = f(a(x, L)); return e == null ? v : Math.pow(v, e); };
      }
      if (t === 'x') return function (x) { return x; };
      if (t === 'e') return function () { return Math.E; };
      if (t === 'pi') return function () { return Math.PI; };
      if (/^[a-z]$/.test(t)) { letters[t] = 1; return function (x, L) { return L[t]; }; }
      fail();
    }
    try { if (!toks.length) return null; var f = sum(); if (i !== toks.length) return null; return { f: f, letters: Object.keys(letters).sort() }; } catch (x) { return null; }
  }
  /* One line of the graph tool: a function y = f(x), or an equation or inequality in x and y such as x² + y² = 9, x = 2 or y > x + 1.
   * The second kind comes back as {rel: '=', '<' or '>', edge: true when the border belongs to it, F(x, y, letters)}. */
  function readLine(src) {
    var all = String(src).replace(/<=/g, '≤').replace(/>=/g, '≥'), s = all.replace(/^\s*(y|[f-h]\s*\(\s*x\s*\))\s*=/i, ''), p = s.split(/([=<>≤≥])/), c, a, b, L;
    if (p.length === 1) { c = compile(s); return c && c.letters.indexOf('y') < 0 ? c : c && s !== all ? relation('=', compile('y'), c) : null; }
    if (p.length !== 3) return null;
    if (s !== all) return null;
    a = compile(p[0]); b = compile(p[2]);
    return a && b ? relation(p[1], a, b) : null;
  }
  function relation(op, a, b) {
    var names = {}; a.letters.concat(b.letters).forEach(function (n) { if (n !== 'y') names[n] = 1; });
    return { rel: op === '≤' ? '<' : op === '≥' ? '>' : op, edge: op !== '<' && op !== '>', letters: Object.keys(names).sort(),
      F: function (x, y, L) { var M = { y: y }; for (var n in L) if (n !== 'y') M[n] = L[n]; return a.f(x, M) - b.f(x, M); } };
  }
  /* straight lines that the curve comes close to: {x: 1}, or {a: 1, b: 0} for y = ax + b */
  function asymptotes(g, x0, x1) {
    var out = [], n = 600, h = (x1 - x0) / n, inv = function (x) { return 1 / g(x); }, c = zeros(inv, x0 + h / 7, x1 + h / 7, n), i, k, x, y, l, r, m;
    for (i = 1; i < n; i++) {
      x = x0 + i * h + h / 7; y = g(x);
      if (isFinite(y) !== isFinite(g(x + h))) {
        l = isFinite(y) ? x : x + h; r = isFinite(y) ? x + h : x;
        for (k = 0; k < 50; k++) { m = (l + r) / 2; if (isFinite(g(m))) l = m; else r = m; }
        c.push(l);
      } else if (Math.abs(y) > Math.abs(g(x - h)) && Math.abs(y) >= Math.abs(g(x + h)) && y * g(x - h) > 0 && y * g(x + h) > 0) {
        l = x - h; r = x + h;
        for (k = 0; k < 90; k++) { m = (r - l) / 3; if (Math.abs(g(l + m)) > Math.abs(g(r - m))) r -= m; else l += m; }
        c.push((l + r) / 2);
      }
    }
    c.forEach(function (p) {
      var near = Math.round(p * 1e4) / 1e4; if (Math.abs(near - p) < 1e-7) p = near;
      var ok = [1, -1].some(function (s) { var d = [1e-3, 1e-5, 1e-7].map(function (e) { return Math.abs(g(p + s * e)); }); return isFinite(d[0] + d[1] + d[2]) && d[1] - d[0] > 1 && d[2] - d[1] > 0.9 * (d[1] - d[0]); });
      if (ok && !out.some(function (o) { return Math.abs(o.x - p) < 1e-4; })) out.push({ x: p });
    });
    if (out.length > 12) out = [];
    [1, -1].forEach(function (s) {
      var X = 1e4 * s, a = (g(2 * X) - g(X)) / X, b = g(X) - a * X, tidy = function (v) { var t = Math.round(v * 200) / 200; return Math.abs(t - v) < 2e-3 ? t : v; };
      if (!isFinite(a) || !isFinite(b) || !(Math.abs(g(5 * X) - (a * 5 * X + b)) < 1e-2)) return;
      a = Math.abs(Math.round(a * 1e4) / 1e4 - a) < 1e-6 ? Math.round(a * 1e4) / 1e4 : a; b = tidy(b);
      if ([0.37, 1.9, 2.3, 3.1].every(function (t) { var v = g(t * s); return !isFinite(v) || Math.abs(v - a * t * s - b) < 1e-3; })) return;
      if (!out.some(function (o) { return o.x == null && Math.abs(o.a - a) < 1e-4 && Math.abs(o.b - b) < 1e-2; })) out.push({ a: a, b: b });
    });
    return out;
  }
  function lineText(o) {
    if (o.x != null) return 'x = ' + txt(o.x);
    var a = txt(o.a), b = txt(Math.abs(o.b));
    return 'y = ' + (a === '0' ? txt(o.b) : (a === '1' ? '' : a === '−1' ? '−' : a) + 'x' + (b === '0' ? '' : (o.b < 0 ? ' − ' : ' + ') + b));
  }
  /* zeros of g between x0 and x1, found where the sign changes; jumps at a pole are not zeros */
  function zeros(g, x0, x1, n) {
    var out = [], h = (x1 - x0) / n, a = x0, fa = g(a), i, b, fb, l, r, fl, k, m, fm;
    for (i = 1; i <= n; i++) {
      b = x0 + i * h; fb = g(b);
      if (fa === 0) out.push(a);
      else if (isFinite(fa) && isFinite(fb) && fb !== 0 && fa * fb < 0) {
        l = a; r = b; fl = fa;
        for (k = 0; k < 60; k++) { m = (l + r) / 2; fm = g(m); if (fm === 0) { l = r = m; break; } if (fl * fm < 0) r = m; else { l = m; fl = fm; } }
        if (Math.abs(g((l + r) / 2)) < 1e-6 * (1 + Math.abs(fa) + Math.abs(fb))) out.push((l + r) / 2);
      }
      a = b; fa = fb;
    }
    return out;
  }
  function turns(g, x0, x1, n) { /* highest and lowest places inside the view */
    var h = (x1 - x0) / n, d = function (x) { return (g(x + 1e-5) - g(x - 1e-5)) / 2e-5; };
    return zeros(d, x0 + h / 3, x1 + h / 3, n).filter(function (x) { return isFinite(g(x)); }).map(function (x) { return { x: x, max: g(x) > g(x + h / 4) }; });
  }
  var EXAMPLES = [['2x + 1'], ['x² − 4'], ['ax² + bx + c'], ['1/x'], ['√x'], ['|x| − 2'], ['sin x', 'cos x'], ['eˣ', 'ln x'], ['(x² + 1)/x'], ['x² + y² = 9'], ['y > x + 1', 'y ≤ 3']];
  var KEYS = ['x', 'y', '=', '²', '^', '√(', '(', ')', '/', '−', '|', 'π', 'sin ', 'cos ', 'ln ', 'e^', '≤', '≥'];

  /* ctx.start: a small version for a lesson or an exercise, with its own list of examples [[lines], ...] and nothing saved */
  function viewGraph(ctx) {
    var small = !!ctx.start, samples = small ? ctx.start : EXAMPLES, saved = ctx.load('graph', null) || {}, fs = Array.isArray(saved.fs) && saved.fs.length ? saved.fs.slice(0, 6) : small ? (samples[0] || ['']).slice() : ['x² − 4'], L = saved.L || {}, C = [], trace = null, focus = 0, showTable = false;
    var board = '<div id="fxs"></div><div class="gkeys">' + KEYS.map(function (k) { return '<button type="button" data-key="' + esc(k) + '">' + esc(k.trim()) + '</button>'; }).join('') + '</div><div id="sliders"></div>' +
      '<div class="pane" id="pane"></div><div class="tbar">' + iconBtn('zoomin', 'ពង្រីក') + iconBtn('zoomout', 'បង្រួម') + iconBtn('home', 'មើលកណ្តាល') + iconBtn('png', 'រក្សាទុកជារូបភាព') + '<button type="button" class="chip" id="tab">តារាងតម្លៃ</button></div><div id="gtab"></div>';
    var chips = '<div class="chips">' + samples.map(function (e, i) { return e.join('') ? '<button type="button" class="chip" data-ex="' + i + '">' + e.map(function (f) { return ctx.mx(/[=<>≤≥]/.test(f) ? f : 'y = ' + f); }).join(' , ') + '</button>' : ''; }).join('') + '</div>';
    ctx.el.innerHTML = small ? '<div class="labt">គូរក្រាបដោយខ្លួនឯង ៖ វាយអនុគមន៍ រួចមើលក្រាប</div>' + (samples.length > 1 ? chips : '') + board + '<div id="gval" class="gval"></div>' :
      head(ctx, 'គូរក្រាបអនុគមន៍', 'វាយអនុគមន៍ ហើយមើលក្រាប ឫស អតិបរមា អាស៊ីមតូត និងចំណុចប្រសព្វ។') + '<div class="card tool">' + board + '</div><div class="card"><h2>ឧទាហរណ៍</h2>' + chips + '</div>' +
      '<div class="card"><h2>អ្វីដែលឃើញលើក្រាប</h2><div id="gval" class="gval"></div></div>';
    var q = function (s) { return ctx.el.querySelector(s); };
    var pane = new Pane(q('#pane'), { draw: draw, tap: tap, ratio: small ? 0.85 : 0 }, small ? 26 : 32);
    function val(i) { return function (x) { return C[i].f(x, L); }; }
    function rows() {
      q('#fxs').innerHTML = fs.map(function (f, i) {
        return '<div class="fxrow"><span class="sw" style="background:' + COLORS[i] + '"></span><label for="fx' + i + '">' + (/[=<>≤≥]/.test(f) ? '' : 'y =') + '</label><input id="fx' + i + '" data-fx="' + i + '" value="' + esc(f) + '" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="text" placeholder="2x + 1"' + (small ? ' aria-label="អនុគមន៍"' : '') + '>' +
          (fs.length > 1 ? '<button type="button" class="tbtn sm" data-rm="' + i + '" aria-label="លុប">' + icon('clear') + '</button>' : '') + '</div><p class="fxerr" id="er' + i + '" hidden>មិនទាន់អានបានទេ។ ឧទាហរណ៍៖ 2x + 1</p>';
      }).join('') + (fs.length < 6 ? '<button type="button" class="linkbtn" id="addfx">+ បន្ថែមអនុគមន៍</button>' : '');
    }
    function sliders() {
      var names = {}; C.forEach(function (c) { if (c) c.letters.forEach(function (n) { names[n] = 1; }); });
      var list = Object.keys(names).sort(); list.forEach(function (n) { if (typeof L[n] !== 'number') L[n] = 1; });
      var key = list.join(''); if (q('#sliders').dataset.k === key && (key || !q('#sliders').innerHTML)) return; q('#sliders').dataset.k = key;
      q('#sliders').innerHTML = list.map(function (n) { return '<label class="sl"><i>' + n + '</i><input type="range" min="-5" max="5" step="0.1" value="' + L[n] + '" data-l="' + n + '"><b id="v_' + n + '">' + txt(L[n]) + '</b></label>'; }).join('');
    }
    function update() {
      C = fs.map(readLine); trace = null;
      fs.forEach(function (f, i) { q('#er' + i).hidden = !!C[i] || !f.trim(); q('#fx' + i).previousSibling.textContent = /[=<>≤≥]/.test(f) ? '' : 'y ='; });
      sliders(); pane.draw(); info(); table(); ctx.store('graph', { fs: fs, L: L });
    }
    function edge(g, good, bad) { /* where the curve stops, for example x = 0 for √x */
      for (var k = 0; k < 40; k++) { var m = (good + bad) / 2; if (isFinite(g(m))) good = m; else bad = m; } return good;
    }
    function curve(g, color) {
      var d = '', pen = false, lim = pane.h * 3, py = 0, i, x, y, Y, px, vx = 0, gap = 1.5, bad = null, m;
      function high(v) { return n1(Math.max(-lim, Math.min(pane.h + lim, pane.Y(v)))); }
      for (i = 0; i * gap <= pane.w + gap; i++) {
        px = i * gap; x = (px - pane.ox) / pane.s; y = g(x);
        if (!isFinite(y)) { if (pen) { m = edge(g, vx, x); d += 'L' + n1(pane.X(m)) + ' ' + high(g(m)); } pen = false; bad = x; continue; }
        if (bad != null) { m = edge(g, x, bad); d += 'M' + n1(pane.X(m)) + ' ' + high(g(m)); pen = true; py = high(g(m)); vx = m; bad = null; }
        Y = high(y);
        if (pen && Math.abs(Y - py) > pane.h) { var a = g(vx); m = g((x + vx) / 2); if (!isFinite(m) || (m - a) * (y - m) < 0 || Math.abs(m) > Math.max(Math.abs(a), Math.abs(y))) pen = false; else if (a * y < 0 && Math.abs(Y - py) > pane.h * 2.5) pen = false; }
        d += (pen ? 'L' : 'M') + n1(px) + ' ' + n1(Y); pen = true; py = Y; vx = x;
      }
      return '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="2.400" stroke-linejoin="round"/>';
    }
    function dot(x, y, color, name) { return '<circle cx="' + n1(pane.X(x)) + '" cy="' + n1(pane.Y(y)) + '" r="4.500" fill="' + color + '" stroke="#fff" stroke-width="1.500"/>' + (name ? label(pane.X(x), pane.Y(y) - 10, name, color, 12) : ''); }
    function found() { /* special points of each curve inside the view */
      var a = pane.point(0, 0).x, b = pane.point(pane.w, 0).x, n = 600;
      return C.map(function (c, i) {
        if (!c || c.rel) return null; var g = val(i), z = zeros(g, a, b, n), y0 = g(0);
        return { roots: z.length > 12 ? [] : z, y0: isFinite(y0) ? y0 : null, turns: turns(g, a, b, n).slice(0, 12), lines: asymptotes(g, a, b), meet: C.map(function (d, j) { if (j <= i || !d || d.rel) return []; var h = val(j); return zeros(function (x) { return g(x) - h(x); }, a, b, n).slice(0, 8); }) };
      });
    }
    /* an equation or inequality in x and y: the plane is cut into small squares and the border is drawn where F changes sign */
    function region(c, color) {
      var k = 4, nx = Math.ceil(pane.w / k), ny = Math.ceil(pane.h / k), v = [], i, j, d = '', fill = '', from, now, F = function (px, py) { return c.F((px - pane.ox) / pane.s, (pane.oy - py) / pane.s, L); };
      for (j = 0; j <= ny; j++) { v[j] = []; for (i = 0; i <= nx; i++) v[j][i] = F(i * k + 0.013, j * k + 0.017); }
      function cut(a, b) { return a / (a - b); }
      for (j = 0; j < ny; j++) {
        from = -1;
        for (i = 0; i <= nx; i++) {
          now = i < nx && c.rel !== '=' && (c.rel === '<' ? v[j][i] + v[j + 1][i + 1] < 0 : v[j][i] + v[j + 1][i + 1] > 0);
          if (now && from < 0) from = i; if (!now && from >= 0) { fill += 'M' + from * k + ' ' + j * k + 'H' + i * k + 'v' + k + 'H' + from * k + 'z'; from = -1; }
          if (i === nx) continue;
          var a = v[j][i], b = v[j][i + 1], e = v[j + 1][i + 1], g = v[j + 1][i], p = [];
          if (!isFinite(a + b + e + g)) continue;
          if (a * b < 0) p.push([i + cut(a, b), j]); if (b * e < 0) p.push([i + 1, j + cut(b, e)]); if (g * e < 0) p.push([i + cut(g, e), j + 1]); if (a * g < 0) p.push([i, j + cut(a, g)]);
          if (p.length < 2 || Math.abs(F((p[0][0] + p[1][0]) / 2 * k + 0.013, (p[0][1] + p[1][1]) / 2 * k + 0.017)) > Math.max(Math.abs(a), Math.abs(b), Math.abs(e), Math.abs(g))) continue;
          for (a = 0; a + 1 < p.length; a += 2) if (c.edge || (Math.abs(p[a][0] - p[a + 1][0]) > Math.abs(p[a][1] - p[a + 1][1]) ? i : j) % 4 < 2) d += 'M' + n1(p[a][0] * k) + ' ' + n1(p[a][1] * k) + 'L' + n1(p[a + 1][0] * k) + ' ' + n1(p[a + 1][1] * k);
        }
      }
      return (fill ? '<path d="' + fill + '" fill="' + color + '" opacity="0.16"/>' : '') + '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + 2.4 + '" stroke-linecap="round"/>';
    }
    function dash(o, color) { return '<path d="' + (o.x != null ? 'M' + n1(pane.X(o.x)) + ' 0V' + pane.h : 'M0 ' + n1(pane.Y(o.a * pane.point(0, 0).x + o.b)) + 'L' + pane.w + ' ' + n1(pane.Y(o.a * pane.point(pane.w, 0).x + o.b))) + '" fill="none" stroke="' + color + '" stroke-width="1.300" stroke-dasharray="6 5" opacity="0.75"/>'; }
    function draw() {
      var S = found(), out = C.map(function (c, i) { return !c ? '' : c.rel ? region(c, COLORS[i]) : S[i].lines.map(function (o) { return dash(o, COLORS[i]); }).join('') + curve(val(i), COLORS[i]); }).join('');
      S.forEach(function (s, i) {
        if (!s) return; var g = val(i);
        s.roots.forEach(function (x) { out += dot(x, 0, COLORS[i]); }); s.turns.forEach(function (p) { out += dot(p.x, g(p.x), COLORS[i]); });
        s.meet.forEach(function (m) { m.forEach(function (x) { out += dot(x, g(x), INK); }); });
      });
      if (trace) out += '<path d="M' + n1(pane.X(trace.x)) + ' ' + n1(pane.oy) + 'V' + n1(pane.Y(trace.y)) + 'H' + n1(pane.ox) + '" fill="none" stroke="#64748b" stroke-dasharray="4 4"/>' + dot(trace.x, trace.y, COLORS[trace.i], '(' + txt(trace.x) + ', ' + txt(trace.y) + ')');
      return out;
    }
    function tap(p) {
      var best = null, bd = 60;
      C.forEach(function (c, i) { if (!c || c.rel) return; var y = val(i)(p.x), d = Math.abs(pane.Y(y) - p.py); if (d < bd) { bd = d; best = { i: i, x: p.x, y: y }; } });
      if (best) { var x = Math.round(best.x * 4) / 4; if (Math.abs(x - best.x) * pane.s < 8 && isFinite(val(best.i)(x))) { best.x = x; best.y = val(best.i)(x); } }
      trace = best; pane.draw();
    }
    function info() {
      var out = '';
      found().forEach(function (s, i) {
        if (C[i] && C[i].rel) out += '<h3 style="color:' + COLORS[i] + '">' + ctx.mx(fs[i]) + '</h3>';
        if (!s) return; var g = val(i), pt = function (x) { return '(' + txt(x) + ', ' + txt(g(x)) + ')'; }, r = [];
        if (s.roots.length) r.push(['ប្រសព្វអ័ក្ស x ត្រង់', s.roots.map(function (x) { return 'x = ' + txt(x); }).join(' ; ')]);
        if (s.y0 != null) r.push(['ប្រសព្វអ័ក្ស y ត្រង់', 'y = ' + txt(s.y0)]);
        var mx = s.turns.filter(function (p) { return p.max; }), mn = s.turns.filter(function (p) { return !p.max; });
        if (mx.length) r.push(['ចំណុចអតិបរមា', mx.map(function (p) { return pt(p.x); }).join(' ; ')]);
        if (mn.length) r.push(['ចំណុចអប្បបរមា', mn.map(function (p) { return pt(p.x); }).join(' ; ')]);
        if (s.lines.length) r.push(['អាស៊ីមតូត', s.lines.map(lineText).join(' ; ')]);
        s.meet.forEach(function (m, j) { if (m.length) r.push(['ប្រសព្វក្រាបទី ' + (j + 1), m.map(pt).join(' ; ')]); });
        out += '<h3 style="color:' + COLORS[i] + '">' + ctx.mx('y = ' + fs[i].replace(/^\s*y\s*=\s*/, '')) + '</h3>' + r.map(function (k) { return '<div><span>' + k[0] + '</span><b>' + esc(k[1]) + '</b></div>'; }).join('');
      });
      q('#gval').innerHTML = out ? out + '<p class="muted">តម្លៃគិតត្រឹម 0.01 និងតែផ្នែកដែលឃើញលើអេក្រង់។ ចុចលើក្រាប ដើម្បីមើលកូអរដោនេ។</p>' : '<p class="muted">វាយអនុគមន៍មួយ។</p>';
    }
    function table() {
      q('#tab').classList.toggle('on', showTable); if (!showTable) { q('#gtab').innerHTML = ''; return; }
      var xs = [-4, -3, -2, -1, 0, 1, 2, 3, 4], cell = function (v) { return isFinite(v) ? txt(v) : '||'; };
      q('#gtab').innerHTML = '<div class="tabwrap"><table class="dt"><tr><th>x</th>' + xs.map(function (x) { return '<td>' + txt(x) + '</td>'; }).join('') + '</tr>' +
        C.map(function (c, i) { return c && !c.rel ? '<tr><th style="color:' + COLORS[i] + '">y</th>' + xs.map(function (x) { return '<td>' + cell(val(i)(x)) + '</td>'; }).join('') + '</tr>' : ''; }).join('') + '</table></div>';
    }
    var later = 0;
    function soon() { clearTimeout(later); later = setTimeout(function () { if (document.body.contains(pane.el)) info(); }, 150); }
    var plain = pane.draw; pane.draw = function () { plain.call(pane); soon(); };
    ctx.el.oninput = function (e) {
      var d = e.target.dataset;
      if (d.fx != null) { fs[+d.fx] = e.target.value; update(); }
      else if (d.l) { L[d.l] = +e.target.value; q('#v_' + d.l).textContent = txt(L[d.l]); trace = null; pane.draw(); table(); ctx.store('graph', { fs: fs, L: L }); }
    };
    ctx.el.addEventListener('focusin', function (e) { if (e.target.dataset.fx != null) focus = +e.target.dataset.fx; });
    ctx.el.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return; var d = b.dataset;
      if (d.key) {
        var inp = q('#fx' + focus) || q('#fx0'), a = inp.selectionStart == null ? inp.value.length : inp.selectionStart, z = inp.selectionEnd == null ? a : inp.selectionEnd;
        inp.value = inp.value.slice(0, a) + d.key + inp.value.slice(z); inp.focus(); inp.setSelectionRange(a + d.key.length, a + d.key.length); fs[+inp.dataset.fx] = inp.value; update();
      } else if (d.rm) { fs.splice(+d.rm, 1); focus = 0; rows(); update(); }
      else if (b.id === 'addfx') { fs.push(''); rows(); update(); q('#fx' + (fs.length - 1)).focus(); }
      else if (d.ex) { fs = samples[+d.ex].slice(); L = {}; q('#sliders').dataset.k = ''; focus = 0; rows(); update(); pane.home(small ? 26 : 32); if (!small) window.scrollTo(0, 0); }
      else if (b.id === 'tab') { showTable = !showTable; table(); }
      else if (d.act === 'zoomin') pane.zoom(1.25); else if (d.act === 'zoomout') pane.zoom(0.8); else if (d.act === 'home') pane.home(small ? 26 : 32); else if (d.act === 'png') pane.savePng('graph');
    };
    ctx.onResize(function () { pane.resize(); });
    rows(); update();
  }

  /* ================= quick practice ================= */
  function viewQuick(ctx) {
    var N = 10, best = ctx.load('quick', {}) || {}, grade = String(ctx.load('quickGrade', ctx.grade || 9)), timer = 0;
    if (!window.NGTS_QUICK.topics[grade]) grade = '9';
    function menu() {
      clearInterval(timer);
      var T = window.NGTS_QUICK.topics;
      ctx.el.innerHTML = head(ctx, 'ហាត់រហ័ស', 'សំណួរថ្មីរាល់ពេល។ ដឹងចម្លើយ និងដំណោះស្រាយភ្លាមៗ។') +
        '<div class="card"><div class="chips">' + Object.keys(T).map(function (g) { return '<button type="button" class="chip' + (g === grade ? ' on' : '') + '" data-g="' + g + '">ថ្នាក់ទី ' + ctx.km(g) + '</button>'; }).join('') + '</div>' +
        '<button type="button" class="btn wide" data-topic="mix">លាយគ្រប់មេរៀន</button><div class="qtopics">' + T[grade].map(function (t, i) {
          var b = best[grade + '-' + t.id]; return '<button type="button" class="qt" data-topic="' + i + '"><span>' + esc(t.name) + '</span>' + (b != null ? '<em>ល្អបំផុត ' + ctx.km(b) + '/' + ctx.km(N) + '</em>' : '') + '</button>';
        }).join('') + '</div></div>';
      ctx.el.onclick = function (e) {
        var b = e.target.closest('button'); if (!b) return;
        if (b.dataset.g) { grade = b.dataset.g; ctx.store('quickGrade', grade); menu(); }
        else if (b.dataset.topic) play(b.dataset.topic === 'mix' ? null : T[grade][+b.dataset.topic]);
      };
      window.scrollTo(0, 0);
    }
    function play(topic) {
      var T = window.NGTS_QUICK.topics[grade], qs = [], seen = {}, i = 0, score = 0, run = 0, wrong = [], t0 = Date.now(), tries = 0;
      while (qs.length < N && tries++ < 400) { var k = window.NGTS_QUICK.make(topic || T[qs.length % T.length]); if (!seen[k.q] || tries > 200) { seen[k.q] = 1; qs.push(k); } }
      if (!topic) qs.sort(function () { return Math.random() - 0.5; });
      function clock() { var s = Math.floor((Date.now() - t0) / 1000), el = document.getElementById('qclock'); if (!el) return clearInterval(timer); el.textContent = ctx.km(Math.floor(s / 60)) + ':' + ctx.km((s % 60 < 10 ? '0' : '') + s % 60); }
      function show() {
        var k = qs[i];
        ctx.el.innerHTML = '<button type="button" class="linkbtn back" data-quit>‹ ចាកចេញ</button><div class="qtop"><b>' + ctx.km(i + 1) + '/' + ctx.km(N) + '</b><div class="qbar"><i style="width:' + i * 100 / N + '%"></i></div><span id="qclock"></span></div>' +
          '<div class="card quick"><p class="qq">' + ctx.mx(k.q) + '</p><div class="qopts">' + k.options.map(function (o, n) { return '<button type="button" data-o="' + n + '">' + ctx.mx(o) + '</button>'; }).join('') + '</div><div id="qfb" aria-live="polite"></div></div>';
        clock(); window.scrollTo(0, 0);
      }
      function answer(b) {
        var k = qs[i], ok = k.options[+b.dataset.o] === k.a;
        if (ok) { score++; run++; } else { run = 0; wrong.push(k); }
        [].forEach.call(ctx.el.querySelectorAll('[data-o]'), function (x) { x.disabled = true; if (k.options[+x.dataset.o] === k.a) x.classList.add('ok'); else if (x === b) x.classList.add('no'); });
        document.getElementById('qfb').innerHTML = '<p class="' + (ok ? 'yes' : 'nope') + '">' + (ok ? 'ត្រឹមត្រូវ!' + (run > 2 ? ' ត្រូវ ' + ctx.km(run) + ' ដងជាប់គ្នា។' : '') : 'មិនទាន់ត្រូវទេ។') + '</p><p class="qs">' + ctx.mx(k.s) + '</p><button type="button" class="btn wide" data-next>' + (i + 1 < N ? 'សំណួរបន្ទាប់' : 'មើលពិន្ទុ') + '</button>';
        var nx = ctx.el.querySelector('[data-next]'); nx.focus({ preventScroll: true }); if (nx.getBoundingClientRect().bottom > window.innerHeight) nx.scrollIntoView({ block: 'end' });
      }
      function finish() {
        clearInterval(timer);
        var id = grade + '-' + (topic ? topic.id : 'mix'), old = best[id], s = Math.round((Date.now() - t0) / 1000);
        if (old == null || score > old) { best[id] = score; ctx.store('quick', best); }
        ctx.el.innerHTML = '<div class="card qend"><p class="muted">' + esc(topic ? topic.name : 'លាយគ្រប់មេរៀន') + '</p><div class="big">' + ctx.km(score) + '/' + ctx.km(N) + '</div><p>' + (score === N ? 'អស្ចារ្យ! ត្រូវទាំងអស់។' : score >= 8 ? 'ល្អណាស់!' : score >= 5 ? 'ល្អ! ហាត់ម្តងទៀត អ្នកនឹងបានច្រើនជាងនេះ។' : 'មិនអីទេ។ មើលដំណោះស្រាយខាងក្រោម រួចសាកម្តងទៀត។') + '</p><p class="muted">ប្រើពេល ' + ctx.km(Math.floor(s / 60)) + ' នាទី ' + ctx.km(s % 60) + ' វិនាទី</p>' +
          '<div class="row"><button type="button" class="btn" data-again>ធ្វើម្តងទៀត</button><button type="button" class="btn ghost" data-quit>ជ្រើសមេរៀន</button></div></div>' +
          (wrong.length ? '<h2>សំណួរដែលត្រូវមើលឡើងវិញ</h2>' + wrong.map(function (k) { return '<div class="card"><p class="qq sm">' + ctx.mx(k.q) + '</p><p><b>ចម្លើយ៖ ' + ctx.mx(k.a) + '</b></p><p class="qs">' + ctx.mx(k.s) + '</p></div>'; }).join('') : '');
        window.scrollTo(0, 0);
      }
      ctx.el.onclick = function (e) {
        var b = e.target.closest('button'); if (!b) return;
        if (b.dataset.quit != null) menu(); else if (b.dataset.again != null) play(topic); else if (b.dataset.o != null) answer(b);
        else if (b.dataset.next != null) { i++; if (i < N) show(); else finish(); }
      };
      show(); clearInterval(timer); timer = setInterval(clock, 1000);
    }
    menu();
  }

  /* cards on the home page */
  var LIST = [['geo', 'ក្តារធរណីមាត្រ', 'គូររូប វាស់មុំ និងប្រវែង', 'M4 16 L10 4 L16 16 Z'], ['graph', 'គូរក្រាប', 'មើលក្រាបអនុគមន៍', 'M3 3V17H17M5 13C8 13 8 5 11 5S13 10 17 10'], ['quick', 'ហាត់រហ័ស', '១០ សំណួរថ្មីរាល់ពេល', 'M11 2 4 11h5l-1 7 8-10h-5z'], ['chem', 'ឧបករណ៍គីមី', 'តារាងខួប ម៉ាសម៉ូល ថ្លឹងសមីការ', 'M7 2h6M8 2v6L3.500 16a1.500 1.500 0 0 0 1.300 2h10.400a1.500 1.500 0 0 0 1.300-2L12 8V2M6 13h8']];
  var CONIC = ['conic', 'សង់កោនិក', 'ដាក់ V , F និងអ័ក្ស មើលប៉ារ៉ាបូល អេលីប អ៊ីពែបូល', 'M10 5C15.500 5 18.500 7.200 18.500 10S15.500 15 10 15 1.500 12.800 1.500 10 4.500 5 10 5M6 10h.01M14 10h.01'];
  window.NGTS_TOOLS = {
    cards: function (grade) { return '<section class="tools"><h2>ឧបករណ៍រៀន</h2><div class="toolrow' + (grade === 12 ? ' five' : '') + '">' + (grade === 12 ? [CONIC].concat(LIST) : LIST).map(function (l) { return '<a class="toolcard t-' + l[0] + '" href="#tool-' + l[0] + '"><i aria-hidden="true"><svg viewBox="0 0 20 20" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"><path d="' + l[3] + '"/></svg></i><b>' + l[1] + '</b><span>' + l[2] + '</span></a>'; }).join('') + '</div></section>'; },
    view: function (name, ctx) { var f = { geo: viewGeo, graph: viewGraph, quick: viewQuick, chem: function (c) { window.NGTS_CHEM.view(c, head); }, conic: function (c) { window.NGTS_CONIC.view(c, head); } }[name]; if (f) f(ctx); return !!f; },
    /* the graph tool inside a lesson or an exercise; list: 'x² − 4;sin x & cos x', the first one is drawn at the start */
    graph: function (el, mx, list) {
      viewGraph({ el: el, mx: mx, start: String(list || '').split(';').map(function (e) { return e.split('&').map(function (f) { return f.trim(); }); }), load: function (k, d) { return d; }, store: function () {},
        onResize: function (f) { if (window.ResizeObserver) new ResizeObserver(f).observe(el); } });
    },
    compile: compile, readLine: readLine, asymptotes: asymptotes, zeros: zeros, geoValues: geoValues
  };
})();
