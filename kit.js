/* Picture tools for the younger grades.
 * NGTS_KIT.svg, .t, .line ...   small helpers for drawings, used by the lesson files
 * Study formats, used in a lesson as {lab: 'NAME:KEY'} with the data in NGTS_KIT.data[KEY]:
 *   cards  picture cards that turn over      [[picture, name, text], ...]
 *   match  join each picture and its name    the same list as cards
 *   sort   put each thing in the right group {g: [group, ...], i: [[picture and name, group number], ...]}
 *   order  tap the steps in the right order  [step, step, ...]
 *   frac   fraction bars                     no data
 *   pct    a hundred squares                 no data */
(function () {
  'use strict';
  function t(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.a || 'middle') + '" font-size="' + (o.s || 15) + '"' + (o.b ? ' font-weight="700"' : '') + ' fill="' + (o.c || '#12263a') + '">' + s + '</text>';
  }
  function svg(w, h, label, body) {
    return '<div style="width:' + w + 'px"><svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + label + '" stroke-linecap="round" stroke-linejoin="round">' + body + '</svg></div>';
  }
  function p(d, stroke, fill, w) { return '<path d="' + d + '" stroke="' + (stroke || 'none') + '" fill="' + (fill || 'none') + '" stroke-width="' + (w || 2) + '"/>'; }
  function r(x, y, w, h, fill, stroke, rx) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx || 0) + '" fill="' + fill + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width="1.5"' : '') + '/>'; }
  function c(x, y, rad, fill, stroke, w) { return '<circle cx="' + x + '" cy="' + y + '" r="' + rad + '" fill="' + fill + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width="' + (w || 1.5) + '"' : '') + '/>'; }
  /* an arrow with its head at the second point */
  function ar(x1, y1, x2, y2, col, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), k = 8;
    function q(d) { return (x2 - k * Math.cos(a + d)).toFixed(1) + ' ' + (y2 - k * Math.sin(a + d)).toFixed(1); }
    return p('M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + 'M' + q(0.5) + 'L' + x2 + ' ' + y2 + 'L' + q(-0.5), col || '#0b63a8', '', w || 2);
  }
  /* a slice of a circle from angle a to b, in turns, starting at the top */
  function slice(x, y, rad, a, b, fill, stroke) {
    if (b - a > 0.9999) return c(x, y, rad, fill, stroke);
    function at(v) { return (x + rad * Math.sin(v * 2 * Math.PI)).toFixed(1) + ' ' + (y - rad * Math.cos(v * 2 * Math.PI)).toFixed(1); }
    return p('M' + x + ' ' + y + 'L' + at(a) + 'A' + rad + ' ' + rad + ' 0 ' + (b - a > 0.5 ? 1 : 0) + ' 1 ' + at(b) + 'Z', stroke || '#fff', fill, 1.5);
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }); }
  function km(n) { return String(n).replace(/\d/g, function (d) { return '០១២៣៤៥៦៧៨៩'[d]; }); }
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function all(el, s) { return [].slice.call(el.querySelectorAll(s)); }
  function pic(s) { return s.charAt(0) === '<' ? s : '<span class="kemo">' + s + '</span>'; }

  function cards(el, mx, key) {
    var D = data[key];
    el.innerHTML = '<div class="labt">ចុចលើកាត ដើម្បីមើលខាងក្រោយ</div><div class="kcards">' + D.map(function (d) {
      return '<button type="button" class="kcard" aria-pressed="false"><span class="kf">' + pic(d[0]) + '<b>' + esc(d[1]) + '</b></span><span class="kb">' + mx(d[2]) + '</span></button>';
    }).join('') + '</div>';
    all(el, '.kcard').forEach(function (b) { b.onclick = function () { b.setAttribute('aria-pressed', String(b.classList.toggle('on'))); }; });
  }

  function match(el, mx, key) {
    var D, left, L, R, pickL, pickR, miss;
    function start() {
      D = mix(data[key]).slice(0, 5); left = D.length; pickL = pickR = null; miss = 0;
      function col(side, list) { return '<div>' + list.map(function (d) { return '<button type="button" class="kpair" data-' + side + '="' + D.indexOf(d) + '">' + (side === 'l' ? pic(d[0]) : esc(d[1])) + '</button>'; }).join('') + '</div>'; }
      el.innerHTML = '<div class="labt">ល្បែងផ្គូផ្គង ៖ ចុចរូប រួចចុចឈ្មោះដែលត្រូវគ្នា</div><div class="kmatch">' + col('l', D) + col('r', mix(D)) + '</div><div class="kmsg" aria-live="polite"></div>';
      L = all(el, '[data-l]'); R = all(el, '[data-r]');
      L.concat(R).forEach(function (b) { b.onclick = function () { tap(b, b.hasAttribute('data-l')); }; });
    }
    function tap(b, isL) {
      (isL ? L : R).forEach(function (x) { x.classList.toggle('on', x === b); });
      if (isL) pickL = b; else pickR = b;
      if (!pickL || !pickR) return;
      var a = pickL, z = pickR; pickL = pickR = null;
      a.classList.remove('on'); z.classList.remove('on');
      if (a.dataset.l === z.dataset.r) {
        a.disabled = z.disabled = true; a.classList.add('ok'); z.classList.add('ok');
        if (!--left) done(el, miss, start);
      } else { miss++; shake([a, z]); }
    }
    start();
  }
  function shake(list) { list.forEach(function (x) { x.classList.add('no'); setTimeout(function () { x.classList.remove('no'); }, 500); }); }
  function done(el, miss, again) {
    el.querySelector('.kmsg').innerHTML = '<b>' + (miss ? 'ល្អណាស់! អ្នកធ្វើចប់ហើយ។' : 'អស្ចារ្យ! ត្រូវទាំងអស់។ ⭐') + '</b> <button type="button" class="chip">លេងម្តងទៀត</button>';
    el.querySelector('.kmsg button').onclick = again;
  }

  function sort(el, mx, key) {
    var D = data[key], list, k, miss;
    function start() { list = mix(D.i); k = 0; miss = 0; el.innerHTML = '<div class="labt">ល្បែងចាត់ក្រុម ៖ តើវានៅក្រុមណា?</div><div class="kone"></div><div class="kgroups">' + D.g.map(function (g, i) { return '<div><button type="button" class="btn sm" data-g="' + i + '">' + esc(g) + '</button><div class="kin"></div></div>'; }).join('') + '</div><div class="kmsg" aria-live="polite"></div>'; all(el, '[data-g]').forEach(function (b) { b.onclick = function () { put(b, +b.dataset.g); }; }); show(); }
    function show() { el.querySelector('.kone').innerHTML = k < list.length ? mx(list[k][0]) : '✓'; }
    function put(b, g) {
      if (k >= list.length) return;
      if (list[k][1] !== g) { miss++; shake([el.querySelector('.kone')]); return; }
      b.parentNode.querySelector('.kin').insertAdjacentHTML('beforeend', '<span>' + mx(list[k][0]) + '</span>'); k++; show();
      if (k === list.length) done(el, miss, start);
    }
    start();
  }

  function order(el, mx, key) {
    var D = data[key], k, miss;
    function start() {
      k = 0; miss = 0;
      el.innerHTML = '<div class="labt">ល្បែងរៀបលំដាប់ ៖ ចុចតាមលំដាប់ពីដំបូងដល់ចុងក្រោយ</div><div class="korder">' + mix(D).map(function (s) { return '<button type="button" class="kpair" data-o="' + D.indexOf(s) + '"><i></i>' + mx(s) + '</button>'; }).join('') + '</div><div class="kmsg" aria-live="polite"></div>';
      all(el, '[data-o]').forEach(function (b) {
        b.onclick = function () {
          if (+b.dataset.o !== k) { miss++; shake([b]); return; }
          k++; b.disabled = true; b.classList.add('ok'); b.querySelector('i').textContent = km(k);
          if (k === D.length) done(el, miss, start);
        };
      });
    }
    start();
  }

  function slider(key, name, min, max, v) { return '<label class="labs"><span>' + name + '</span><input type="range" data-k="' + key + '" min="' + min + '" max="' + max + '" value="' + v + '"><b data-v="' + key + '"></b></label>'; }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function frac(el, mx) {
    var a = 2, b = 3;
    el.innerHTML = '<div class="labt">សាកល្បង ៖ អូសដើម្បីប្តូរប្រភាគ</div><svg class="labsvg" viewBox="0 0 320 60"></svg>' + slider('a', 'ភាគយក', 0, 12, a) + slider('b', 'ភាគបែង', 1, 12, b) + '<div class="labr"></div>';
    var A = el.querySelector('[data-k=a]'), B = el.querySelector('[data-k=b]');
    function draw() {
      b = +B.value; A.max = b; a = Math.min(+A.value, b); A.value = a; var w = 300 / b, s = '';
      for (var i = 0; i < b; i++) s += r(10 + i * w, 10, w, 40, i < a ? '#1b96e2' : '#fff', '#0b63a8');
      el.querySelector('svg').innerHTML = s; el.querySelector('[data-v=a]').textContent = a; el.querySelector('[data-v=b]').textContent = b;
      var g = gcd(a, b) || 1, f = a / g + '/' + b / g;
      el.querySelector('.labr').innerHTML = '<div>' + mx(a + '/' + b + (a === 0 ? ' = 0' : a === b ? ' = 1' : g > 1 ? ' = ' + f : '')) + '</div><div>' + mx((100 * a % b ? '≈ ' : '= ') + Math.round(1000 * a / b) / 10 + '%') + '</div>';
    }
    A.oninput = B.oninput = draw; draw();
  }
  function pct(el, mx) {
    el.innerHTML = '<div class="labt">សាកល្បង ៖ អូសដើម្បីប្តូរភាគរយ</div><svg class="labsvg" viewBox="0 0 320 210"></svg>' + slider('p', '%', 0, 100, 25) + '<div class="chips">' + [10, 25, 50, 75, 100].map(function (v) { return '<button type="button" class="chip" data-p="' + v + '">' + v + '%</button>'; }).join('') + '</div><div class="labr"></div>';
    var P = el.querySelector('[data-k=p]');
    function draw() {
      var v = +P.value, s = '';
      for (var i = 0; i < 100; i++) s += r(60 + (i % 10) * 20, 5 + Math.floor(i / 10) * 20, 20, 20, i < v ? '#f2a93b' : '#fff', '#d59a3a');
      el.querySelector('svg').innerHTML = s; el.querySelector('[data-v]').textContent = v + '%'; var g = gcd(v, 100);
      el.querySelector('.labr').innerHTML = '<div>' + mx(v + '% = ' + v + '/100' + (g > 1 && v && v < 100 ? ' = ' + v / g + '/' + 100 / g : '') + ' = ' + v / 100) + '</div>';
    }
    P.oninput = draw; all(el, '[data-p]').forEach(function (b) { b.onclick = function () { P.value = b.dataset.p; draw(); }; }); draw();
  }

  var data = {};
  window.NGTS_KIT = {
    data: data, svg: svg, t: t, p: p, r: r, c: c, ar: ar, slice: slice, km: km, mix: mix, esc: esc,
    labs: { cards: cards, match: match, sort: sort, order: order, frac: frac, pct: pct }
  };
})();
