/* Turns the plain-text lessons of the younger grades into lesson objects. One mark at the start of each line:
 *   @ lesson title      > goal              # section title (#* important)      $ picture name
 *   = in general        : definition        ! note        - list item           | table | row | (first row is the head)
 *   ? question | answer | answer line 2     c picture|name|text  (cards, and a matching game at the end; #name takes a drawing from pics.i)
 *   s: group|group  then  s 0 thing         (sorting game)      o step|step|step  (ordering game)
 *   w word|meaning      (new words)         anything else is a paragraph
 *   ^ background picture picture   the picture under the title      ~ kind of picture ...   a picture, both as in scene.js
 *   - with a small picture first   puts that picture before the list item
 * NGTS_STORY({id, subject, grade, n, title, pics, text, tests}) adds one chapter. */
(function () {
  'use strict';
  var K = window.NGTS_KIT;
  window.NGTS_STORY = function (o) {
    var lessons = [], L, S, last;
    function add(b) { if (!S) section('១. សេចក្តីផ្តើម'); S.blocks.push(b); last = b; }
    function section(h) { var imp = h[0] === '*'; S = { h: h.replace(/^\*\s*/, ''), important: imp, blocks: [] }; L.sections.push(S); last = null; }
    function finish() {
      if (!L) return;
      if (L.w.length) { section('ពាក្យថ្មី'); add({ tb: [['ពាក្យ', 'ន័យ']].concat(L.w), wrap: true }); }
      if (L.c.length > 3) { section('លេងផ្គូផ្គងរូប និងឈ្មោះ'); add({ lab: 'match:' + L.id }); }
      delete L.w; delete L.c;
    }
    o.text.split('\n').forEach(function (raw) {
      var line = raw.trim(), k = line.slice(0, 2), v = line.slice(2).trim(), list;
      if (!line) { last = null; return; }
      if (k === '@ ') {
        finish(); var n = lessons.length + 1, id = o.id + '-L' + n;
        L = { id: id, n: n, title_km: v, goals: [], sections: [], practice: [id + 'A'], w: [], c: [] }; S = null; lessons.push(L);
      } else if (k === '> ') L.goals.push(v);
      else if (k === '# ' || k === '#*') section((k === '#*' ? '*' : '') + v);
      else if (k === '$ ') add({ html: '<div class="pics">' + v.split(/\s+/).map(function (n) { if (!o.pics[n]) throw new Error('no picture ' + n); return o.pics[n]; }).join('') + '</div>' });
      else if (k === '= ') add({ rule: v });
      else if (k === ': ') add({ def: v });
      else if (k === '! ') add({ note: v });
      else if (k === '- ') {
        var ic = v.match(/^([^\x00-\x7f\u00a0-\u00ff\u1780-\u17ff\u2000-\u20cf]\S*) (.*)$/); if (ic) v = ic[2];
        if (last && last.list) last.list.push(v); else add({ list: [v], icons: [] });
        if (ic) last.icons[last.list.length - 1] = ic[1];
      }
      else if (k === '~ ') add({ html: window.NGTS_SCENE.draw(v, S.h) });
      else if (k === '^ ') L.cover = window.NGTS_SCENE.cover(v, L.title_km);
      else if (k === '| ') { var row = v.replace(/\|$/, '').split('|').map(function (x) { return x.trim(); }); if (last && last.tb) last.tb.push(row); else add({ tb: [row], wrap: true }); }
      else if (k === '? ') { list = v.split('|'); add({ ask: 1, ex: list[0].trim(), sol: list.slice(1).map(function (x) { return x.trim(); }) }); }
      else if (k === 'c ') {
        var d = v.split('|'); if (d[0][0] === '#') d[0] = o.pics.i[d[0].slice(1)]; L.c.push(d);
        if (last && last.cards) K.data[last.key].push(d); else { var key = L.id + '-' + L.sections.length + '-' + S.blocks.length; K.data[key] = [d]; add({ lab: 'cards:' + key, cards: 1, key: key }); }
        K.data[L.id] = L.c;
      } else if (k === 's:') { var sk = L.id + '-s' + L.sections.length + S.blocks.length; K.data[sk] = { g: v.split('|'), i: [] }; add({ lab: 'sort:' + sk, key: sk }); }
      else if (/^s \d /.test(line)) K.data[last.key].i.push([line.slice(4), +line[2]]);
      else if (k === 'o ') { var ok = L.id + '-o' + L.sections.length + S.blocks.length; K.data[ok] = v.split('|'); add({ lab: 'order:' + ok }); }
      else if (k === 'w ') L.w.push(v.split('|'));
      else add({ p: line });
    });
    finish();
    window.NGTS_CHAPTERS.push({ id: o.id, subject: o.subject, grade: o.grade, n: o.n, title_km: o.title, lessons: lessons, tests: o.tests });
  };
})();
