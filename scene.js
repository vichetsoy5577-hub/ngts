/* A picture for every section, written as one short line per picture. Used by scenes-g6.js.
 * NGTS_SCENES(text) adds the pictures to lessons that are already in NGTS_CHAPTERS:
 *   @LESSON-ID background main small small small     the lesson, and the picture at its top
 *   0 scene background | emoji x y size label | ...    things placed on a background, 360 wide and 170 high
 *     also line x1 y1 x2 y2, and box x y width height
 *   0 flow emoji label > emoji label > ...             steps joined by arrows
 *   0 vs sign | emoji label | emoji label              two things side by side
 *   0 hub emoji label | emoji label | ...              one idea and its parts
 *   0 talk background | emoji words | emoji words      people speaking
 *   0 chips piece piece ...                            number tiles; + = > stand between tiles, {1/2} is a fraction, a~b puts b under a
 *   0- emoji|emoji|...                                 a small picture for each line of the section's list
 * The number is the place of the section in the lesson, from 0. In a label _ is a space. */
(function () {
  'use strict';
  var K = window.NGTS_KIT, p = K.p, r = K.r, c = K.c, t = K.t;
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function emo(s, x, y, size) { return '<text class="semo" x="' + x + '" y="' + y + '" text-anchor="middle" dominant-baseline="central" font-size="' + size + '">' + esc(s) + '</text>'; }
  function palm(x, y, k) {
    function leaf(a) { return '<path d="M0 0Q' + 9 * k + ' ' + -7 * k + ' ' + 17 * k + ' ' + 2 * k + 'Q' + 8 * k + ' ' + -1 * k + ' 0 0" fill="#2c7a4b" transform="translate(' + x + ' ' + (y - 46 * k) + ') rotate(' + a + ')"/>'; }
    return p('M' + x + ' ' + y + 'V' + (y - 46 * k), '#7a5a3a', '', 4 * k) + [0, 40, 80, 120, 160, 200, 240, 280, 320].map(leaf).join('');
  }
  function cloud(x, y, k) { return '<g fill="#fff" opacity=".9">' + '<ellipse cx="' + x + '" cy="' + y + '" rx="' + 20 * k + '" ry="' + 9 * k + '"/><ellipse cx="' + (x - 9 * k) + '" cy="' + (y - 6 * k) + '" rx="' + 10 * k + '" ry="' + 8 * k + '"/><ellipse cx="' + (x + 8 * k) + '" cy="' + (y - 7 * k) + '" rx="' + 11 * k + '" ry="' + 9 * k + '"/></g>'; }
  function sky(a, b) { return function (id) { return '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient></defs><rect width="360" height="170" fill="url(#' + id + ')"/>'; }; }
  function tower(x, y, k) { return p('M' + (x - 9 * k) + ' ' + y + 'V' + (y - 16 * k) + 'Q' + (x - 9 * k) + ' ' + (y - 32 * k) + ' ' + x + ' ' + (y - 44 * k) + 'Q' + (x + 9 * k) + ' ' + (y - 32 * k) + ' ' + (x + 9 * k) + ' ' + (y - 16 * k) + 'V' + y + 'Z', '', '#8b7355'); }
  var day = sky('#bfe3fb', '#f2faff');
  var BG = {
    field: function (i) { return day(i) + c(322, 28, 15, '#ffd34d') + cloud(80, 30, 1) + cloud(210, 24, 0.8) + p('M0 118Q90 92 190 114T360 104V170H0Z', '', '#a8d98a') + p('M0 138Q120 118 360 136V170H0Z', '', '#7cc06a') + palm(22, 122, 0.95) + palm(342, 118, 0.8); },
    river: function (i) { return day(i) + c(40, 28, 15, '#ffd34d') + cloud(150, 26, 1) + cloud(290, 34, 0.8) + p('M0 92Q80 76 180 90T360 84V110H0Z', '', '#8fcf7c') + p('M0 100Q180 92 360 100V170H0Z', '', '#6db9e8') + p('M20 120h34M96 134h46M210 122h40M280 142h44M40 154h40M190 156h34', '#c8e8fb', '', 2.5) + palm(330, 98, 0.8) + palm(16, 100, 0.65); },
    sea: function (i) { return day(i) + c(312, 34, 17, '#ffd34d') + cloud(90, 28, 1) + p('M0 88H360V170H0Z', '', '#4fa9de') + p('M0 142Q90 126 180 140T360 134V170H0Z', '', '#f3dda6') + p('M30 102h40M120 112h50M230 102h44M300 118h36', '#c8e8fb', '', 2.5); },
    room: function () { return r(0, 0, 360, 170, '#fdf0dd') + r(0, 124, 360, 46, '#e3b98a') + p('M0 124H360', '#c99a66', '', 2) + r(268, 18, 66, 52, '#bfe3fb', '#b98d5c', 3) + p('M301 18V70M268 44H334', '#b98d5c', '', 2) + p('M0 140H360M0 156H360', '#d7a873', '', 1); },
    class: function () { return r(0, 0, 360, 170, '#eef6ff') + r(0, 134, 360, 36, '#d9b48c') + r(86, 12, 188, 78, '#2f6b52', '#b98d5c', 5) + r(96, 90, 168, 5, '#b98d5c') + p('M0 134H360', '#b98d5c', '', 2); },
    market: function () { var s = '', i; for (i = 0; i < 9; i++) s += p('M' + i * 40 + ' 0h40v26a20 14 0 0 1 -40 0Z', '', i % 2 ? '#fff' : '#e8604c'); return r(0, 0, 360, 170, '#fff6e5') + s + r(0, 122, 360, 48, '#caa06f') + r(0, 116, 360, 9, '#a97f50'); },
    night: function (i) { var s = '', a = [20, 30, 62, 14, 100, 44, 140, 18, 178, 38, 226, 14, 262, 46, 300, 20, 338, 40, 40, 66, 205, 64, 318, 72], k; for (k = 0; k < a.length; k += 2) s += c(a[k], a[k + 1], k % 3 ? 1.4 : 2.2, '#ffe9a8'); return sky('#141d4b', '#3d4f94')(i) + s + p('M0 142Q90 124 190 140T360 132V170H0Z', '', '#22305f'); },
    space: function (i) { var s = '', k; for (k = 0; k < 34; k++) s += c((k * 73 + 11) % 360, (k * 47 + 9) % 170, k % 4 ? 1 : 1.9, '#fff'); return sky('#0e1338', '#2a2a63')(i) + s; },
    angkor: function (i) { return sky('#ffd9a0', '#fff3dc')(i) + c(180, 58, 26, '#ffb84d') + r(56, 112, 248, 16, '#9c8362') + tower(180, 112, 1.5) + tower(138, 112, 1.15) + tower(222, 112, 1.15) + tower(92, 112, 0.9) + tower(268, 112, 0.9) + p('M0 128H360V170H0Z', '', '#8cc79a') + p('M40 140H320L340 170H20Z', '', '#8cc6e6') + palm(20, 134, 0.9) + palm(344, 134, 0.9); },
    road: function (i) { return day(i) + cloud(70, 26, 1) + cloud(280, 30, 0.9) + r(18, 52, 44, 60, '#f6c08d') + r(70, 34, 40, 78, '#a9c8ea') + r(254, 46, 46, 66, '#c9b6e4') + r(306, 60, 40, 52, '#f3d38a') + p('M26 62h8M42 62h8M26 80h8M42 80h8M78 46h8M92 46h8M78 64h8M92 64h8M262 58h8M280 58h8M262 76h8M280 76h8M314 72h8M330 72h8', '#fff', '', 5) + r(0, 108, 360, 12, '#cfd6dd') + r(0, 118, 360, 52, '#66707c') + p('M10 144H350', '#fff', '', 3).replace('/>', ' stroke-dasharray="22 16"/>'); },
    lab: function () { return r(0, 0, 360, 170, '#e9f7f5') + r(0, 126, 360, 44, '#9cc5bd') + r(0, 122, 360, 6, '#6fa79c') + r(20, 34, 90, 6, '#b7d6d0') + r(250, 34, 90, 6, '#b7d6d0'); },
    clinic: function () { return r(0, 0, 360, 170, '#eefaf6') + r(0, 132, 360, 38, '#cfe6df') + r(26, 20, 42, 42, '#fff', '#cfe6df', 8) + p('M47 30V52M36 41H58', '#e2574c', '', 7) + p('M0 132H360', '#a9cfc3', '', 2); },
    stage: function () { return r(0, 0, 360, 170, '#5b1f2e') + p('M0 0H360V24Q337 40 315 24Q292 40 270 24Q247 40 225 24Q202 40 180 24Q157 40 135 24Q112 40 90 24Q67 40 45 24Q22 40 0 24Z', '', '#c8313f') + p('M0 0H48Q40 80 14 130H0ZM360 0H312Q320 80 346 130H360Z', '', '#c8313f') + '<ellipse cx="180" cy="142" rx="190" ry="30" fill="#d99a4e"/><ellipse cx="180" cy="138" rx="110" ry="17" fill="#ffe2a3"/>'; },
    map: function () { return r(0, 0, 360, 170, '#d5edf9') + p('M0 24Q60 10 96 40T170 58Q210 60 214 96T186 142Q150 160 120 138T52 132Q20 128 0 142Z', '', '#cfe5b0') + p('M250 40q26 -18 40 4t-6 34t-32 -8zM296 110q28 -14 38 6t-20 26t-26 -14z', '', '#cfe5b0') + p('M20 160H340M20 160V150M340 160V150', '#9ab6c4', '', 1.5); },
    art: function () { return r(0, 0, 360, 170, '#fff8ea') + '<circle cx="26" cy="24" r="34" fill="#ffd9d2"/><circle cx="334" cy="150" r="44" fill="#cfe9ff"/><circle cx="330" cy="16" r="24" fill="#ffeaa6"/><circle cx="30" cy="156" r="28" fill="#d3f0cf"/>'; },
    math: function () { var s = '', i; for (i = 18; i < 360; i += 18) s += 'M' + i + ' 0V170'; for (i = 18; i < 170; i += 18) s += 'M0 ' + i + 'H360'; return r(0, 0, 360, 170, '#f4f8ff') + p(s, '#dde8f8', '', 1); }
  };
  var uid = 0;
  function svg(bg, body, label) { return '<svg viewBox="0 0 360 170" role="img" aria-label="' + esc(label) + '" stroke-linecap="round" stroke-linejoin="round">' + BG[bg]('sc' + (++uid)) + body + '</svg>'; }
  function split(s) { s = s.trim(); var i = s.indexOf(' '); return i < 0 ? [s, ''] : [s.slice(0, i), s.slice(i + 1).trim()]; }
  function lab(s) { return esc(s).replace(/_/g, ' '); }
  function em(s, cls) { return /[^\x00-\x7f\u1780-\u17ff\u00b0-\u00f7]/.test(s) ? '<span class="kemo ' + (cls || '') + '">' + esc(s) + '</span>' : '<b class="sword ' + (cls || '') + '">' + frac(lab(s)) + '</b>'; }
  function frac(s) { return s.replace(/\{([^/}]+)\/([^}]+)\}/g, '<span class="bfr"><span>$1</span><span>$2</span></span>'); }
  function tag(x, y, s) { var w = Math.max(30, s.replace(/[\u17b4-\u17bd\u17c6-\u17d3]/g, '').length * 8.6 + 14); return r(x - w / 2, y - 11, w, 22, '#fff', '#c9d6e4', 11) + t(x, y + 4.5, lab(s), { b: 1, s: 12.5 }); }
  var KIND = {
    scene: function (a, label) {
      return svg(a[0].trim(), a.slice(1).map(function (it) {
        var q = it.trim().split(/\s+/), x = +q[1], y = +q[2], z = +q[3];
        if (q[0] === 'line') return p('M' + q[1] + ' ' + q[2] + 'L' + q[3] + ' ' + q[4], '#12263a', '', 2.5);
        if (q[0] === 'box') return r(x, y, z, +q[4], '#fff', '#12263a', 2);
        return (/^[\x00-\x7f\u1780-\u17ff\u00b0-\u00f7\u2212]+$/.test(q[0]) ? t(x, y + z / 3, lab(q[0]), { b: 1, s: z, c: q[5] || '#12263a' }) : emo(q[0], x, y, z)) + (q[4] && q[4] !== '-' ? tag(x, Math.min(156, y + z / 2 + 13), q[4]) : '');
      }).join(''), label);
    },
    flow: function (a) { return '<div class="sflow">' + a.join('|').split(' > ').map(function (x) { x = split(x); return '<div class="sitem"><span class="sdisc">' + em(x[0]) + '</span>' + (x[1] ? '<b>' + frac(lab(x[1])) + '</b>' : '') + '</div>'; }).join('<span class="sarr">➜</span>') + '</div>'; },
    vs: function (a) { return '<div class="svs">' + a.slice(1).map(function (x) { x = split(x); return '<div>' + em(x[0], 'sbig') + '<b>' + frac(lab(x[1])) + '</b></div>'; }).join('<span class="svsm">' + esc(a[0].trim() || '≠') + '</span>') + '</div>'; },
    hub: function (a) { var h = split(a[0]); return '<div class="shub"><div class="shc">' + em(h[0], 'sbig') + '<b>' + lab(h[1]) + '</b></div><div class="shs">' + a.slice(1).map(function (x) { x = split(x); return '<div class="sitem"><span class="sdisc">' + em(x[0]) + '</span><b>' + frac(lab(x[1])) + '</b></div>'; }).join('') + '</div></div>'; },
    talk: function (a, label) { return '<div class="stalk"><div class="sbg">' + svg(a[0].trim(), '', label) + '</div>' + a.slice(1).map(function (x, i) { x = split(x); return '<div class="sline' + (i % 2 ? ' sr' : '') + '"><span class="kemo">' + esc(x[0]) + '</span><span class="sbub">' + lab(x[1]) + '</span></div>'; }).join('') + '</div>'; },
    chips: function (a) {
      var n = 0;
      return '<div class="schips">' + a.join('|').trim().split(/\s+/).map(function (x) {
        if (/^[+−×÷=<>≈➜]$/.test(x)) return '<span class="sop">' + esc(x) + '</span>';
        if (x === '/') return '<span class="sbr"></span>';
        var y = x.split('~'); return '<span class="schip s' + (n++ % 5) + '"><b>' + frac(lab(y[0])) + '</b>' + (y[1] ? '<small>' + lab(y[1]) + '</small>' : '') + '</span>';
      }).join('') + '</div>';
    }
  };
  function cover(bg, list, label) {
    var at = [[180, 92, 84], [78, 104, 52], [284, 104, 52], [124, 40, 34], [240, 40, 34]];
    return '<div class="scene cover">' + svg(bg, list.map(function (x, i) { var q = at[i]; return /^[\x00-\x7f\u1780-\u17ff\u00b0-\u00f7\u2212]+$/.test(x) ? t(q[0], q[1] + q[2] * 0.28, lab(x), { b: 1, s: q[2] * 0.8, c: ['#0b63a8', '#c8313f', '#2f9e6b', '#8a4fc0', '#d97706'][i] }) : emo(x, q[0], q[1], q[2]); }).join(''), label) + '</div>';
  }
  /* one picture line, and one title picture: also used by story.js */
  function draw(line, label) { var k = split(line); return '<div class="scene k-' + k[0] + '">' + KIND[k[0]](k[1].split('|'), label) + '</div>'; }
  window.NGTS_SCENE = { draw: draw, cover: function (line, label) { var a = line.trim().split(/\s+/); return cover(a[0], a.slice(1), label); } };
  window.NGTS_SCENES = function (text) {
    var by = {}, L = null;
    window.NGTS_CHAPTERS.forEach(function (ch) { ch.lessons.forEach(function (l) { by[l.id] = l; }); });
    text.trim().split('\n').forEach(function (line) {
      var m = line.match(/^@(\S+) (\S+) (.*)$/), sec;
      if (m) { L = by[m[1]]; L.cover = cover(m[2], m[3].trim().split(/\s+/), L.title_km); return; }
      m = line.match(/^(\d+)(-)? (.*)$/); if (!m) return;
      sec = L.sections[+m[1]];
      if (m[2]) { sec.blocks.filter(function (b) { return b.list; })[0].icons = m[3].split('|'); return; }
      sec.blocks.unshift({ html: draw(m[3], sec.h) });
    });
  };
})();
