/* Picture games for kindergarten and Grade 1. No reading, no typing and no account needed: big buttons, spoken Khmer, and stars kept on this device.
 * The voice clips are in kids/voice, one short file per word; a prompt is a list of clip names played one after another. */
(function () {
  'use strict';
  var BRAND = window.NGTS_BRAND || {}, ROOT = BRAND.root || '', KEY = 'ngts_kids_' + (BRAND.id || 'ngts');

  /* ---------- words: id, Khmer, picture ---------- */
  var W = {};
  function add(kind, list) { list.trim().split('\n').forEach(function (l) { var p = l.trim().split(/\s+/); W[p[0]] = { id: p[0], km: p[1], pic: p[2], kind: kind }; }); }
  add('animal', 'w_frog កង្កែប 🐸\nw_tiger ខ្លា 🐯\nw_cow គោ 🐄\nw_bee ឃ្មុំ 🐝\nw_dog ឆ្កែ 🐶\nw_pig ជ្រូក 🐷\nw_elephant ដំរី 🐘\nw_mouse កណ្តុរ 🐭\nw_fish ត្រី 🐟\nw_duck ទា 🦆\nw_snake ពស់ 🐍\nw_chicken មាន់ 🐔\nw_rhino រមាស 🦏\nw_horse សេះ 🐴\nw_turtle អណ្តើក 🐢\nw_cat ឆ្មា 🐱\nw_rabbit ទន្សាយ 🐰\nw_monkey ស្វា 🐵\nw_crab ក្តាម 🦀\nw_shrimp បង្គា 🦐\nw_buffalo ក្របី 🐃\nw_croc ក្រពើ 🐊\nw_butterfly មេអំបៅ 🦋\nw_ant ស្រមោច 🐜\nw_goat ពពែ 🐐');
  add('food', 'w_banana ចេក 🍌\nw_mango ស្វាយ 🥭\nw_orange ក្រូច 🍊\nw_melon ឪឡឹក 🍉\nw_coconut ដូង 🥥\nw_pineapple ម្នាស់ 🍍\nw_apple ប៉ោម 🍎\nw_corn ពោត 🌽\nw_carrot ការ៉ុត 🥕\nw_egg ពងមាន់ 🥚\nw_rice បាយ 🍚\nw_cake នំ 🎂');
  add('thing', 'w_vase ថូ 🏺\nw_glasses វ៉ែនតា 👓\nw_car ឡាន 🚗\nw_plane យន្តហោះ ✈️\nw_bicycle កង់ 🚲\nw_boat ទូក 🛶\nw_book សៀវភៅ 📖\nw_pencil ខ្មៅដៃ ✏️\nw_ball បាល់ ⚽\nw_shoe ស្បែកជើង 👟\nw_hat មួក 👒\nw_umbrella ឆ័ត្រ ☂️\nw_drum ស្គរ 🥁\nw_key កូនសោ 🔑\nw_clock នាឡិកា ⏰\nw_hammer ញញួរ 🔨\nw_house ផ្ទះ 🏠');
  add('nature', 'w_tree ឈើ 🌳\nw_flower ផ្កា 🌸\nw_mountain ភ្នំ ⛰️\nw_sun ព្រះអាទិត្យ ☀️\nw_moon ព្រះចន្ទ 🌕\nw_rain ភ្លៀង 🌧️\nw_leaf ស្លឹក 🍃\nw_heaven ឋានសួគ៌ 🌈\nw_crescent អឌ្ឍចន្ទ 🌙');
  add('body', 'w_eye ភ្នែក 👁️\nw_ear ត្រចៀក 👂\nw_nose ច្រមុះ 👃\nw_hand ដៃ ✋\nw_foot ជើង 🦶\nw_mouth មាត់ 👄\nw_tooth ធ្មេញ 🦷');
  add('more', 'w_clam ងាវ 🦪\nw_dino ឌីណូស័រ 🦕\nw_heart បេះដូង ❤️\nw_dove លលក 🕊️\nw_swan ហង្ស 🦢');
  function pool(kind) { return Object.keys(W).map(function (k) { return W[k]; }).filter(function (w) { return kind.split(' ').indexOf(w.kind) >= 0; }); }

  /* the 33 consonants in order, each with a word that has the letter in it */
  var LET = 'ក frog,ខ tiger,គ cow,ឃ bee,ង clam,ច banana,ឆ dog,ជ pig,ឈ tree,ញ hammer,ដ elephant,ឋ heaven,ឌ dino,ឍ crescent,ណ mouse,ត fish,ថ vase,ទ duck,ធ tooth,ន cake,ប heart,ផ flower,ព snake,ភ mountain,ម chicken,យ plane,រ rhino,ល dove,វ glasses,ស horse,ហ swan,ឡ car,អ turtle'.split(',')
    .map(function (s, i) { var p = s.split(' '); return { id: 'k' + (i < 9 ? '0' : '') + (i + 1), ch: p[0], w: W['w_' + p[1]], first: W['w_' + p[1]].km.charAt(0) === p[0] }; });
  var VOW = 'កា កិ កី កឹ កឺ កុ កូ កួ កើ កឿ កៀ កេ កែ កៃ កោ កៅ កុំ កំ កាំ កះ កុះ កេះ កោះ'.split(' ').map(function (c, i) { return { id: 'v' + (i < 9 ? '0' : '') + (i + 1), ch: c }; });
  var COL = [['c_red', 'ក្រហម', '#e53935'], ['c_blue', 'ខៀវ', '#1e88e5'], ['c_yellow', 'លឿង', '#fdd835'], ['c_green', 'បៃតង', '#43a047'], ['c_orange', 'ទឹកក្រូច', '#fb8c00'], ['c_pink', 'ផ្កាឈូក', '#f06292'], ['c_purple', 'ស្វាយ', '#8e24aa'], ['c_brown', 'ត្នោត', '#795548'], ['c_black', 'ខ្មៅ', '#263238'], ['c_white', 'ស', '#ffffff']];
  var SHP = { s_circle: ['រង្វង់', '<circle cx="50" cy="50" r="42"/>'], s_square: ['ការ៉េ', '<rect x="10" y="10" width="80" height="80" rx="4"/>'], s_triangle: ['ត្រីកោណ', '<path d="M50 8L94 88H6z"/>'], s_rect: ['ចតុកោណកែង', '<rect x="3" y="24" width="94" height="52" rx="4"/>'], s_star: ['ផ្កាយ', '<path d="M50 5l13 29 32 4-24 21 7 32-28-16-28 16 7-32L5 38l32-4z"/>'], w_heart: ['បេះដូង', '<path d="M50 90C10 60 4 38 12 24 22 8 42 10 50 28 58 10 78 8 88 24c8 14 2 36-38 66z"/>'] };
  var DIG = '០១២៣៤៥៦៧៨៩';
  function kd(n) { return String(n).replace(/\d/g, function (d) { return DIG[d]; }); }

  /* ---------- helpers ---------- */
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a, n, not) { return shuf(a.filter(function (x) { return (not || []).indexOf(x) < 0; })).slice(0, n); }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function data() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* private window: play on without saving */ } }
  function shape(id, color) { return '<svg class="kshape" viewBox="0 0 100 100" aria-hidden="true" fill="' + (color || '#1e88e5') + '" stroke="rgba(0,0,0,.18)" stroke-width="2">' + SHP[id][1] + '</svg>'; }
  function balloon(c) { return '<svg class="kshape" viewBox="0 0 100 130" aria-hidden="true"><path d="M50 98q-8 14 2 30" fill="none" stroke="#90a4ae" stroke-width="3"/><ellipse cx="50" cy="50" rx="38" ry="46" fill="' + c + '" stroke="rgba(0,0,0,.25)" stroke-width="2"/><path d="M43 95h14l-7-9z" fill="' + c + '" stroke="rgba(0,0,0,.25)" stroke-width="2"/><ellipse cx="36" cy="32" rx="8" ry="13" fill="#fff" opacity=".45"/></svg>'; }
  function pic(e, cls) { return '<span class="kpic ' + (cls || '') + '" aria-hidden="true">' + e + '</span>'; }

  /* ---------- voice ---------- */
  var turn = 0, now = null, cache = {};
  function clip(id) { return cache[id] || (cache[id] = new Audio((window.NGTS_KV || {})[id] || ROOT + 'kids/voice/' + id + '.mp3')); }
  function hush() { turn++; if (now) { now.pause(); now = null; } }
  function say(ids, then) {
    hush();
    var me = turn, list = [].concat(ids || []);
    list.forEach(clip);
    (function next(i) {
      if (me !== turn) return;
      if (i >= list.length) { if (then) then(); return; }
      var a = now = clip(list[i]), gone = false;
      function on() { if (gone || me !== turn) return; gone = true; a.onended = a.onerror = null; next(i + 1); }
      a.onended = a.onerror = on;
      try { a.currentTime = 0; } catch (e) { /* not loaded yet */ }
      var p = a.play(); if (p && p.catch) p.catch(on);
    })(0);
  }
  /* the same prompt in small letters, for a grown-up who helps or a phone without sound */
  var PH = { p_find: 'រក', p_have: 'មាន', p_howmany: 'ប៉ុន្មាន?', p_which: 'ណា', p_big: 'ធំ', p_small: 'តូច', p_than: 'ជាង?', p_many: 'ច្រើន', p_few: 'តិច', p_next: 'បន្ទាប់', p_is: 'ជា', p_what: 'អ្វី?', p_diff: 'ខុស', p_they: 'គេ?', p_shadow: 'ម្ចាស់ស្រមោល', p_pair: 'គូ', p_plus: 'បូក', p_equal: 'ស្មើ', p_letter: 'អក្សរ', p_read: 'អាន', p_word: 'ពាក្យ', p_start: 'ចាប់ផ្តើម', p_by: 'ដោយ', c_color: 'ពណ៌', n1: 'មួយ' };
  function textOf(ids) { return ids.map(function (i) { var c = COL.filter(function (x) { return x[0] === i; })[0]; return PH[i] || (c ? c[1] : SHP[i] ? SHP[i][0] : W[i] ? W[i].km : /^n\d/.test(i) ? kd(i.slice(1)) : ''); }).join(' '); }
  var PRAISE = [['p_good', 'p_very'], ['p_clever', 'p_very']];

  /* ---------- the frame around every game ---------- */
  var gone = [];   // things to undo when the child leaves a game
  function later(f, ms) { var t = setTimeout(f, ms); gone.push(function () { clearTimeout(t); }); }
  function frame(el, g, n) {
    el.innerHTML = '<div class="kids kgame"><div class="kbar"><a class="kround" href="#kids" aria-label="ត្រឡប់ក្រោយ">◀</a>' +
      '<div class="kdots" role="progressbar" aria-valuemin="0" aria-valuemax="' + n + '" aria-label="' + g.km + '">' + new Array(n + 1).join('<i></i>') + '</div>' +
      '<button class="kround kspk" type="button" aria-label="ស្តាប់ម្តងទៀត">🔊</button></div><div class="kstage"></div></div>';
    var api = { stage: el.querySelector('.kstage'), at: 0, clean: 0, first: true, word: null };
    api.ask = function (ids) { api.word = ids; say(ids); };
    el.querySelector('.kspk').onclick = function () { say(api.word); };
    /* say the answer, then finish the round; the timer finishes it when the voice is cut off by a tap or cannot play */
    api.win = function (ids, next) { var over = false; function go() { if (!over) { over = true; api.done(next); } } say(ids, go); later(go, 4000); };
    /* one round is done: a dot fills, and the last one opens the reward */
    api.done = function (next) {
      var d = el.querySelectorAll('.kdots i')[api.at]; if (d) d.className = api.first ? 'on' : 'on so';
      if (api.first) api.clean++;
      api.at++; api.first = true;
      say(PRAISE[api.at % 2]);
      later(function () { if (api.at >= n) reward(el, g, api.clean / n); else next(); }, 1300);
    };
    api.miss = function (b) { api.first = false; if (b) { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); } say(['p_try', 'p_once', 'p_again']); };
    return api;
  }
  function burst() {
    var c = ['#e53935', '#1e88e5', '#fdd835', '#43a047', '#f06292', '#fb8c00'], h = '';
    for (var i = 0; i < 36; i++) h += '<i style="left:' + rnd(0, 100) + '%;background:' + c[i % 6] + ';animation-delay:' + (i % 9) / 10 + 's"></i>';
    return '<div class="kconf" aria-hidden="true">' + h + '</div>';
  }
  var STICK = '🦁 🐼 🦄 🐧 🐬 🦊 🐨 🦖 🚀 🌈 ⭐ 🎈 🍭 🎁 🏆 🪁 🐳 🦜 🌻 🍓 🐥 🎠 🚂 🛸'.split(' ');
  function reward(el, g, part) {
    var s = part >= .9 ? 3 : part >= .6 ? 2 : 1, d = data(); d.stars = d.stars || {}; d.st = d.st || [];
    d.stars[g.id] = Math.max(d.stars[g.id] || 0, s);
    var left = STICK.filter(function (x) { return d.st.indexOf(x) < 0; }), got = left.length ? left[rnd(0, left.length - 1)] : STICK[rnd(0, STICK.length - 1)];
    if (left.length) d.st.push(got);
    save(d);
    el.innerHTML = '<div class="kids kwin">' + burst() + '<div class="kstars" role="img" aria-label="ផ្កាយ ' + s + '">' + [1, 2, 3].map(function (i) { return '<span class="' + (i <= s ? 'on' : '') + '">★</span>'; }).join('') + '</div>' +
      '<div class="kgift">' + got + '</div><p>ពូកែណាស់!</p><div class="krow"><button class="kbig green" type="button" data-again aria-label="លេងម្តងទៀត">🔁</button><a class="kbig" href="#kids" aria-label="ហ្គេមផ្សេង">🏡</a></div></div>';
    el.querySelector('[data-again]').onclick = function () { open(g.id, el); };
    say(['p_clever', 'p_very']);
  }

  /* a quiz: make(i) gives {say, top, opts: [{h, ok, say, label}], cls} */
  function quiz(n, make) {
    return function (el, g) {
      var f = frame(el, g, n);
      (function round() {
        var q = make(f.at), busy = false;
        f.stage.innerHTML = (q.top ? '<div class="ktop">' + q.top + '</div>' : '') + '<div class="kopts ' + (q.cls || '') + '" data-n="' + q.opts.length + '">' +
          q.opts.map(function (o, i) { return '<button type="button" class="kopt" data-i="' + i + '" aria-label="' + (o.label || '') + '">' + o.h + '</button>'; }).join('') + '</div>' + (g.ear ? '' : '<p class="ksay">' + textOf(q.say) + '</p>');
        [].forEach.call(f.stage.querySelectorAll('.kopt'), function (b) {
          b.onclick = function () {
            if (busy) return;
            var o = q.opts[b.dataset.i];
            if (!o.ok) { f.miss(b); return; }
            busy = true; b.classList.add('yes');
            [].forEach.call(f.stage.querySelectorAll('.kopt'), function (x) { if (x !== b) x.classList.add('dim'); });
            if (o.say) f.win(o.say, round); else f.done(round);
          };
        });
        f.ask(q.say);
        if (q.after) q.after(f);
      })();
    };
  }
  function wordOpt(w, ok, h) { return { h: h || pic(w.pic), ok: ok, say: [w.id], label: w.km }; }
  /* cards to look at and listen to, without right or wrong */
  function cards(items) {
    return function (el, g) {
      el.innerHTML = '<div class="kids kgame"><div class="kbar"><a class="kround" href="#kids" aria-label="ត្រឡប់ក្រោយ">◀</a><b class="kname">' + g.km + '</b><button class="kround kspk" type="button" aria-label="ស្តាប់ម្តងទៀត">🔊</button></div>' +
        '<div class="kshow"></div><div class="kgrid">' + items.map(function (x, i) { return '<button type="button" class="kcell" data-i="' + i + '">' + x.face + '</button>'; }).join('') + '</div></div>';
      var at = 0, show = el.querySelector('.kshow'), cells = el.querySelectorAll('.kcell');
      function go(i, quiet) {
        at = (i + items.length) % items.length; var x = items[at];
        show.innerHTML = '<button type="button" class="kround" data-d="-1" aria-label="មុន">◀</button><button type="button" class="kcard">' + x.big + '</button><button type="button" class="kround" data-d="1" aria-label="បន្ទាប់">▶</button>';
        [].forEach.call(cells, function (c, k) { c.classList.toggle('on', k === at); });
        [].forEach.call(show.querySelectorAll('[data-d]'), function (b) { b.onclick = function () { go(at + Number(b.dataset.d)); }; });
        show.querySelector('.kcard').onclick = function () { say(x.say); };
        if (!quiet) say(x.say);
      }
      [].forEach.call(cells, function (c, i) { c.onclick = function () { go(i); show.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }; });
      el.querySelector('.kspk').onclick = function () { say(items[at].say); };
      go(0);
      var d = data(); d.stars = d.stars || {}; if (!d.stars[g.id]) { d.stars[g.id] = 1; save(d); }
    };
  }

  /* ---------- tracing ---------- */
  /* The big grey letter is a mask. Every sample point of it must be passed by the finger; dots show what is still missing. */
  function trace(list) {
    return function (el, g) {
      var todo = list(), f = frame(el, g, todo.length);
      (function round() {
        var it = todo[f.at], N = 300, hit, pts = [], down = false, last = null, busy = false;
        f.stage.innerHTML = (it.pic ? '<div class="center">' + pic(it.pic) + '</div>' : '') + '<div class="ktrace"><canvas width="600" height="600" aria-label="' + it.ch + '"></canvas></div><div class="krow"><button type="button" class="kbig small" data-c aria-label="លុប">🧽</button></div>';
        var cv = f.stage.querySelector('canvas'), x = cv.getContext('2d'), base = document.createElement('canvas'), ink = document.createElement('canvas');
        base.width = base.height = ink.width = ink.height = 600;
        var b = base.getContext('2d'), k = ink.getContext('2d');
        function prepare() {
          var font = function (s) { return '700 ' + s + 'px KidsKhmer, "Kantumruy Pro", sans-serif'; }, s = 380;
          b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, 600, 600); b.font = font(s);
          var m = b.measureText(it.ch), w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, r = Math.min(440 / w, 440 / h);
          s *= r; b.font = font(s); m = b.measureText(it.ch);
          b.fillStyle = '#cfd8dc';
          b.fillText(it.ch, 300 - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2, 300 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
          var px = b.getImageData(0, 0, 600, 600).data; pts = [];
          for (var yy = 8; yy < 600; yy += 16) for (var xx = 8; xx < 600; xx += 16) if (px[(yy * 600 + xx) * 4 + 3] > 128) pts.push([xx, yy, 0]);
          hit = 0; draw();
        }
        function draw() {
          x.clearRect(0, 0, 600, 600); x.drawImage(base, 0, 0); x.drawImage(ink, 0, 0);
          x.fillStyle = '#fff'; pts.forEach(function (p) { if (!p[2]) { x.beginPath(); x.arc(p[0], p[1], 4, 0, 7); x.fill(); } });
        }
        function at(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 600 / r.width, (e.clientY - r.top) * 600 / r.height]; }
        function mark(a, c) {
          var d = Math.max(1, Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) / 10));
          for (var i = 0; i <= d; i++) { var px = a[0] + (c[0] - a[0]) * i / d, py = a[1] + (c[1] - a[1]) * i / d; pts.forEach(function (p) { if (!p[2] && Math.hypot(p[0] - px, p[1] - py) < 34) { p[2] = 1; hit++; } }); }
          k.strokeStyle = '#1e88e5'; k.lineWidth = 34; k.lineCap = k.lineJoin = 'round'; k.beginPath(); k.moveTo(a[0], a[1]); k.lineTo(c[0], c[1]); k.stroke(); draw();
        }
        cv.onpointerdown = function (e) { if (busy) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (er) { /* fine without */ } down = true; last = at(e); mark(last, [last[0] + .1, last[1]]); };
        cv.onpointermove = function (e) { if (!down || busy) return; var p = at(e); mark(last, p); last = p; };
        cv.onpointerup = cv.onpointercancel = function () {
          if (!down) return; down = false;
          if (!busy && pts.length && hit / pts.length >= .87) { busy = true; k.globalCompositeOperation = 'source-in'; k.fillStyle = '#43a047'; k.fillRect(0, 0, 600, 600); pts.forEach(function (p) { p[2] = 1; }); draw(); f.win(it.say, round); }
        };
        f.stage.querySelector('[data-c]').onclick = function () { if (busy) return; k.clearRect(0, 0, 600, 600); prepare(); };
        prepare();
        if (document.fonts && document.fonts.load) document.fonts.load('700 100px KidsKhmer', it.ch).then(function () { if (!hit && !busy && cv.isConnected) prepare(); }, function () { /* the fallback font is already drawn */ });
        f.ask(['p_draw', 'p_follow'].concat(it.say));
      })();
    };
  }

  /* ---------- counting pictures ---------- */
  function heap(e, n, cls) { return '<div class="kheap ' + (cls || '') + '">' + new Array(n + 1).join('<button type="button" class="kitem">' + e + '</button>') + '</div>'; }
  function numOpts(n, lo, hi, c) {
    var o = [n]; while (o.length < c) { var m = Math.max(lo, Math.min(hi, n + rnd(-3, 3))); if (o.indexOf(m) < 0) o.push(m); }
    return o.sort(function (a, b) { return a - b; }).map(function (m) { return { h: '<b class="knum">' + kd(m) + '</b><small>' + m + '</small>', ok: m === n, say: ['n' + m], label: String(m) }; });
  }
  function countUp(f) {   // touching a picture counts it aloud
    var c = 0; [].forEach.call(f.stage.querySelectorAll('.kitem'), function (b) { b.onclick = function () { if (b.classList.contains('on')) return; b.classList.add('on'); c++; say(['n' + Math.min(c, 10)]); }; });
  }

  /* ---------- the games ---------- */
  var GAMES = [
    { id: 'abc', shelf: 0, km: 'អក្សរ ក ខ គ', pic: 'ក', color: '#1e88e5', hint: 'p_letter', run: cards(LET.map(function (l) { return { face: l.ch, big: '<b>' + l.ch + '</b><span>' + l.w.pic + '</span><small>' + l.w.km.replace(l.ch, '<u>' + l.ch + '</u>') + '</small>', say: [l.id, l.w.id] }; })) },
    { id: 'num', shelf: 0, km: 'លេខ ១ ដល់ ១០', pic: '១២៣', color: '#43a047', hint: 'p_count', run: cards([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) { return { face: kd(n), big: '<b>' + kd(n) + ' <i>' + n + '</i></b><span class="tiny">' + new Array(n + 1).join('🍎') + '</span>', say: ['n' + n] }; })) },
    { id: 'trace', shelf: 0, km: 'គូរតាមអក្សរ', pic: '✍️', color: '#fb8c00', hint: 'p_draw', run: trace(function () { var d = data(), s = (d.tr || 0) % LET.length, o = []; for (var i = 0; i < 5; i++) o.push(LET[(s + i) % LET.length]); d.tr = s + 5; save(d); return o.map(function (l) { return { ch: l.ch, say: [l.id] }; }); }) },
    { id: 'tracen', shelf: 0, km: 'គូរតាមលេខ', pic: '✏️<sub>៣</sub>', color: '#8e24aa', hint: 'p_draw', run: trace(function () { var a = rnd(0, 1); return [1, 2, 3, 4, 5].map(function (n) { n += a * 4; return { ch: kd(n), say: ['n' + n] }; }); }) },
    { id: 'count', shelf: 0, km: 'រាប់រូបភាព', pic: '🐥🐥', color: '#fdd835', hint: 'p_count', run: quiz(8, function (i) { var hi = i < 3 ? 5 : 10, n = i < 3 ? rnd(1, 5) : rnd(4, 10), w = pick(pool('animal food'), 1)[0]; return { say: ['p_have', w.id, 'p_howmany'], top: heap(w.pic, n), opts: numOpts(n, 1, hi, 3), after: countUp }; }) },
    { id: 'color', shelf: 0, km: 'រកពណ៌', pic: '🎈', color: '#e53935', hint: 'c_color', run: quiz(8, function (i) { var cs = pick(COL, i < 3 ? 3 : 4), c = cs[0]; return { say: ['p_find', 'c_color', c[0]], opts: shuf(cs).map(function (x) { return { h: balloon(x[2]), ok: x === c, say: [x[0]], label: x[1] }; }) }; }) },
    { id: 'shape', shelf: 0, km: 'រករូបរាង', pic: '🔺', color: '#00acc1', hint: 's_shape', run: quiz(8, function (i) { var ks = pick(Object.keys(SHP), i < 3 ? 3 : 4), k = ks[0], cs = shuf(COL.slice(0, 7)); return { say: ['p_find', k], opts: shuf(ks).map(function (x, j) { return { h: shape(x, cs[j][2]), ok: x === k, say: [x], label: SHP[x][0] }; }) }; }) },
    { id: 'word', shelf: 0, km: 'ស្តាប់ហើយរករូប', pic: '👂', color: '#5e35b1', hint: 'p_listen', run: quiz(8, function (i) { var p = i % 2 ? pool('food thing') : pool('animal body'), ws = pick(p, i < 4 ? 3 : 4), w = ws[0]; return { say: ['p_find', w.id], opts: shuf(ws).map(function (x) { return wordOpt(x, x === w); }) }; }) },
    { id: 'shadow', shelf: 0, km: 'រកស្រមោល', pic: '👤', color: '#546e7a', hint: 'p_shadow', run: quiz(8, function (i) { var ws = pick(pool('animal food'), i < 3 ? 3 : 4), w = ws[0]; return { say: ['p_find', 'p_shadow'], top: pic(w.pic, 'dark huge'), opts: shuf(ws).map(function (x) { return wordOpt(x, x === w); }) }; }) },
    { id: 'pairs', shelf: 0, km: 'រកគូ', pic: '🃏', color: '#d81b60', hint: 'p_pair', run: pairs },
    { id: 'big', shelf: 0, km: 'ធំ តូច ច្រើន តិច', pic: '🐘🐭', color: '#6d4c41', hint: 'p_big', run: quiz(8, function (i) {
      if (i % 2) { var w = pick(pool('food'), 1)[0], a = rnd(1, 4), b = a + rnd(2, 4), more = rnd(0, 1); return { cls: 'wide', say: ['n1', 'p_which', more ? 'p_many' : 'p_few', 'p_than'], opts: shuf([a, b]).map(function (n) { return { h: heap(w.pic, n, 'mini').replace(/button/g, 'span').replace(/ type="span"/g, ''), ok: (n === b) === !!more, label: String(n) }; }) }; }
      var v = pick(pool('animal'), 1)[0], big = rnd(0, 1); return { cls: 'wide', say: ['n1', 'p_which', big ? 'p_big' : 'p_small', 'p_than'], opts: shuf([0, 1]).map(function (s) { return { h: pic(v.pic, s ? 'giant' : 'little'), ok: s === big, label: s ? 'ធំ' : 'តូច' }; }) };
    }) },
    { id: 'paint', shelf: 0, km: 'គូររូបសេរី', pic: '🎨', color: '#c0ca33', hint: 'p_draw', run: paint },

    { id: 'hear', ear: 1, shelf: 1, km: 'ស្តាប់ហើយរកអក្សរ', pic: 'ខ👂', color: '#1e88e5', hint: 'p_letter', run: quiz(8, function (i) { var ls = pick(LET, i < 4 ? 3 : 4), l = ls[0]; return { say: ['p_find', 'p_letter', l.id], opts: shuf(ls).map(function (x) { return { h: '<b class="kltr">' + x.ch + '</b>', ok: x === l, say: [x.id, x.w.id], label: x.ch }; }) }; }) },
    { id: 'first', shelf: 1, km: 'អក្សរដំបូង', pic: '🐯ខ', color: '#fb8c00', hint: 'p_start', run: quiz(8, function (i) { var ls = pick(LET.filter(function (x) { return x.first; }), i < 3 ? 3 : 4), l = ls[0]; return { say: [l.w.id, 'p_start', 'p_by', 'p_letter', 'p_what'], top: pic(l.w.pic, 'huge'), opts: shuf(ls).map(function (x) { return { h: '<b class="kltr">' + x.ch + '</b>', ok: x === l, say: [x.id, l.w.id], label: x.ch }; }) }; }) },
    { id: 'vowel', shelf: 1, km: 'ស្រៈ កា កិ កី', pic: 'កា', color: '#43a047', hint: 'p_read', run: cards(VOW.map(function (v) { return { face: v.ch, big: '<b>' + v.ch + '</b>', say: [v.id] }; })) },
    { id: 'hearv', ear: 1, shelf: 1, km: 'ស្តាប់ហើយរកស្រៈ', pic: 'កូ👂', color: '#00897b', hint: 'p_listen', run: quiz(8, function (i) { var vs = pick(i < 4 ? VOW.filter(function (v) { return /^v(01|03|07|09|12|13|14|15|16|17)$/.test(v.id); }) : VOW, i < 4 ? 3 : 4), v = vs[0]; return { say: ['p_find', v.id], opts: shuf(vs).map(function (x) { return { h: '<b class="kltr">' + x.ch + '</b>', ok: x === v, say: [x.id], label: x.ch }; }) }; }) },
    { id: 'read', shelf: 1, km: 'អានពាក្យ', pic: 'គោ📖', color: '#8e24aa', hint: 'p_read', run: quiz(8, function (i) { var ws = pick('w_cow w_duck w_vase w_horse w_banana w_hand w_rice w_boat w_coconut w_cake w_fish w_tiger w_flower w_eye w_crab w_cat w_mountain w_car'.split(' ').slice(0, i < 4 ? 10 : 18).map(function (k) { return W[k]; }), i < 4 ? 3 : 4), w = ws[0]; return { say: ['p_read', 'p_word'], top: '<b class="kread">' + w.km + '</b>', opts: shuf(ws).map(function (x) { return wordOpt(x, x === w); }) }; }) },
    { id: 'tracew', shelf: 1, km: 'គូរតាមពាក្យ', pic: '✍️គោ', color: '#00acc1', hint: 'p_draw', run: trace(function () { return pick('w_cow w_duck w_vase w_hand w_boat w_coconut w_cake w_fish w_eye w_rice'.split(' '), 4).map(function (k) { return { ch: W[k].km, pic: W[k].pic, say: [k] }; }); }) },
    { id: 'order', shelf: 1, km: 'រាប់តាមលំដាប់', pic: '🔢', color: '#e53935', hint: 'p_order', run: order },
    { id: 'plus', shelf: 1, km: 'បូករូបភាព', pic: '➕', color: '#d81b60', hint: 'p_plus', run: quiz(8, function (i) { var a = rnd(1, i < 4 ? 3 : 5), b = rnd(1, i < 4 ? 2 : 5), w = pick(pool('food'), 1)[0]; return { say: ['n' + a, 'p_plus', 'n' + b, 'p_equal', 'p_howmany'], top: '<div class="ksum">' + heap(w.pic, a, 'mini') + '<b>+</b>' + heap(w.pic, b, 'mini') + '</div><div class="keq">' + kd(a) + ' + ' + kd(b) + ' = ?</div>', opts: numOpts(a + b, 1, 10, 3), after: countUp }; }) },
    { id: 'next', shelf: 1, km: 'បន្ទាប់ជាអ្វី', pic: '🍎🍌', color: '#fdd835', hint: 'p_next', run: quiz(8, function (i) { var ws = pick(pool('food animal'), 3), p = (i < 3 ? ['01010'] : i < 6 ? ['00110', '01101'] : ['01201', '0012001'])[i % (i < 3 ? 1 : 2)], ans = { '01010': 1, '00110': 0, '01101': 1, '01201': 2, '0012001': 2 }[p]; return { say: ['p_next', 'p_is', 'p_what'], top: '<div class="kline">' + p.split('').map(function (c) { return pic(ws[c].pic, 'mid'); }).join('') + '<i>?</i></div>', opts: shuf(ws).map(function (x) { return wordOpt(x, x === ws[ans]); }) }; }) },
    { id: 'odd', shelf: 1, km: 'មួយណាខុសគេ', pic: '🍌🚗', color: '#5e35b1', hint: 'p_diff', run: quiz(8, function () { var ks = pick(['animal', 'food', 'thing', 'body'], 2), g = pick(pool(ks[0]), 3), o = pick(pool(ks[1]), 1)[0]; return { say: ['n1', 'p_which', 'p_diff', 'p_they'], opts: shuf(g.concat(o)).map(function (x) { return wordOpt(x, x === o); }) }; }) }
  ];

  function pairs(el, g) {
    var f = frame(el, g, 2);
    (function round() {
      var ws = pick(pool('animal food thing'), f.at ? 6 : 3), cs = shuf(ws.concat(ws)), open1 = null, busy = false, left = ws.length, miss = 0;
      f.stage.innerHTML = '<div class="kmem n' + cs.length + '">' + cs.map(function (w, i) { return '<button type="button" class="kflip" data-i="' + i + '" aria-label="កាត ' + (i + 1) + '"><span>⭐</span><b>' + w.pic + '</b></button>'; }).join('') + '</div>';
      [].forEach.call(f.stage.querySelectorAll('.kflip'), function (b) {
        b.onclick = function () {
          if (busy || b.classList.contains('up')) return;
          b.classList.add('up'); var w = cs[b.dataset.i];
          if (!open1) { open1 = b; say([w.id]); return; }
          var a = open1; open1 = null;
          if (cs[a.dataset.i] === w) { a.classList.add('ok'); b.classList.add('ok'); left--; if (!left) { f.first = miss <= ws.length * 2; busy = true; f.win([w.id], round); } else say([w.id]); } else { miss++; busy = true; say([w.id]); later(function () { a.classList.remove('up'); b.classList.remove('up'); busy = false; }, 1000); }
        };
      });
      f.ask(['p_find', 'p_pair']);
    })();
  }
  function order(el, g) {
    var f = frame(el, g, 3);
    (function round() {
      var n = [5, 8, 10][f.at], want = 1, col = shuf(COL.slice(0, 8));
      f.stage.innerHTML = '<div class="kbub">' + shuf(Array.apply(null, { length: n }).map(function (_, i) { return i + 1; })).map(function (m, i) { return '<button type="button" data-m="' + m + '" style="background:' + (col[i % 8][2] === '#fdd835' ? '#f9a825' : col[i % 8][2]) + '" aria-label="' + m + '">' + kd(m) + '</button>'; }).join('') + '</div>';
      [].forEach.call(f.stage.querySelectorAll('[data-m]'), function (b) {
        b.onclick = function () {
          var m = Number(b.dataset.m); if (b.classList.contains('pop')) return;
          if (m !== want) { f.miss(b); return; }
          want++; b.classList.add('pop'); if (m === n) f.win(['n' + m], round); else say(['n' + m]);
        };
      });
      f.ask(['p_count', 'p_follow', 'p_order']);
    })();
  }
  function paint(el) {
    var cols = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#8e24aa', '#f06292', '#795548', '#263238'], st = ['🌳', '🌸', '🐟', '🏠', '☀️', '🦋'], cur = cols[0], stamp = '';
    el.innerHTML = '<div class="kids kgame"><div class="kbar"><a class="kround" href="#kids" aria-label="ត្រឡប់ក្រោយ">◀</a><b class="kname">គូររូបសេរី</b><button class="kround" type="button" data-c aria-label="លុបទាំងអស់">🧽</button></div>' +
      '<div class="kpaint"><canvas aria-label="ក្រដាសគូរ"></canvas></div><div class="kpal">' + cols.map(function (c, i) { return '<button type="button" data-k="' + c + '" class="' + (i ? '' : 'on') + '" style="background:' + c + '" aria-label="ពណ៌ ' + (i + 1) + '"></button>'; }).join('') + st.map(function (s) { return '<button type="button" class="st" data-s="' + s + '" aria-label="រូបតូច">' + s + '</button>'; }).join('') + '</div></div>';
    var cv = el.querySelector('canvas'), x = cv.getContext('2d'), box = cv.parentNode.getBoundingClientRect(), r = Math.min(2, window.devicePixelRatio || 1), last = null;
    cv.width = box.width * r; cv.height = box.height * r; x.scale(r, r); x.lineCap = x.lineJoin = 'round'; x.lineWidth = 14; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '64px sans-serif';
    function at(e) { var b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
    function line(a, b) { x.strokeStyle = cur; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
    cv.onpointerdown = function (e) { e.preventDefault(); var p = at(e); if (stamp) { x.fillStyle = '#000'; x.fillText(stamp, p[0], p[1]); return; } try { cv.setPointerCapture(e.pointerId); } catch (er) { /* fine without */ } last = p; line(p, [p[0] + .1, p[1]]); };
    cv.onpointermove = function (e) { if (!last) return; var p = at(e); line(last, p); last = p; };
    cv.onpointerup = cv.onpointercancel = function () { last = null; };
    [].forEach.call(el.querySelectorAll('.kpal button'), function (b) { b.onclick = function () { [].forEach.call(el.querySelectorAll('.kpal .on'), function (o) { o.classList.remove('on'); }); b.classList.add('on'); stamp = b.dataset.s || ''; if (b.dataset.k) cur = b.dataset.k; }; });
    el.querySelector('[data-c]').onclick = function () { x.clearRect(0, 0, cv.width, cv.height); };
  }

  /* ---------- the hub ---------- */
  function hub(el) {
    var d = data(), stars = d.stars || {}, st = d.st || [];
    var shelf = function (n, name, face) {
      return '<section class="kshelf"><h2><span aria-hidden="true">' + face + '</span> ' + name + '</h2><div class="ktiles">' + GAMES.filter(function (g) { return g.shelf === n; }).map(function (g) {
        return '<a class="ktile" href="#kids-' + g.id + '" style="--k:' + g.color + '" data-h="' + g.hint + '"><b aria-hidden="true">' + g.pic + '</b><span>' + g.km + '</span><em aria-label="ផ្កាយ ' + (stars[g.id] || 0) + '">' + [1, 2, 3].map(function (i) { return '<i class="' + (i <= (stars[g.id] || 0) ? 'on' : '') + '">★</i>'; }).join('') + '</em></a>';
      }).join('') + '</div></section>';
    };
    el.innerHTML = '<div class="kids khub"><div class="ksky"><a class="kround" href="#home" aria-label="ទំព័រដើម">🏠</a><h1>សួនរៀនលេង</h1><p>សម្រាប់មត្តេយ្យ និងថ្នាក់ទី 1</p><div class="kparade" aria-hidden="true"><span>🐘</span><span>🐵</span><span>🐰</span><span>🐢</span><span>🦋</span></div></div>' +
      shelf(0, 'មត្តេយ្យ', '🐣') + shelf(1, 'ត្រៀមថ្នាក់ទី 1', '🎒') +
      '<section class="kshelf"><h2><span aria-hidden="true">🎁</span> រង្វាន់របស់ខ្ញុំ</h2><div class="kstick">' + STICK.map(function (s) { return '<span class="' + (st.indexOf(s) >= 0 ? 'on' : '') + '">' + (st.indexOf(s) >= 0 ? s : '?') + '</span>'; }).join('') + '</div></section>' +
      '<p class="kpar">សម្រាប់ឪពុកម្តាយ និងគ្រូ ៖ សូមបើកសំឡេង។ កូនចុចរូប ស្តាប់ ហើយឆ្លើយ។ ចុច 🔊 ដើម្បីស្តាប់ម្តងទៀត។ ផ្កាយ និងរង្វាន់រក្សាទុកក្នុងឧបករណ៍នេះ។ លេងម្តង 10 ទៅ 15 នាទី ហើយសម្រាក។</p></div>';
    say(['p_hello']);
  }
  function open(id, el) {
    hush(); gone.forEach(function (f) { f(); }); gone = [];
    var g = GAMES.filter(function (x) { return x.id === id; })[0];
    if (id && !g) { location.hash = '#kids'; return; }
    window.scrollTo(0, 0);
    if (g) g.run(el, g); else hub(el);
  }
  /* the print letters children learn to write; kept with the games so that tracing never falls back to another shape */
  if (window.FontFace && document.fonts) { var face = new FontFace('KidsKhmer', 'url(' + ((window.NGTS_KV || {}).font || ROOT + 'kids/battambang-700.woff2') + ')', { weight: '700' }); document.fonts.add(face); face.load().catch(function () { /* the page font is used */ }); }

  window.NGTS_KIDS = {
    open: open,
    stop: function () { hush(); gone.forEach(function (f) { f(); }); gone = []; },
    card: function () { return '<a class="kdoor" href="#kids"><span class="kdpics" aria-hidden="true">🐘🎈🔤</span><span><b>ក្មេងតូច ចុចទីនេះ</b><small>មត្តេយ្យ និងថ្នាក់ទី 1 · លេង និងរៀន</small></span><span class="kgo" aria-hidden="true">▶</span></a>'; },
    ids: GAMES.map(function (g) { return g.id; })
  };
})();
