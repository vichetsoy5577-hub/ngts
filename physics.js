/* ---- Physics text ----
 * Physics lessons and questions keep a formula between dollar signs, in a small part of TeX:
 *   $v=\frac{d}{t}$   $E_K=\frac{1}{2}mv^2$   $\sqrt{2gh}$   $\vec{F}$   $20\,\text{m/s}$   \, is a thin space
 * NGTS_PHYS.text(s)  text with formulas and **bold** -> HTML (everything is escaped first)
 * NGTS_PHYS.block(b) one block of a book lesson -> HTML
 * NGTS_PHYS.send(v, question)  a typed answer without its unit, when the question names that unit at its end */
(function () {
  'use strict';
  var SYM = { times: '×', div: '÷', circ: '°', Omega: 'Ω', approx: '≈', mu: 'μ', lambda: 'λ', theta: 'θ', cdot: '·', dots: '…', to: '→', ge: '≥', le: '≤', sum: 'Σ' };
  var REL = /^[=<>≈≥≤→]$/, OP = /^[+−×÷·]$/;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var THIN = '<i class="th"></i>';

  function tex(src) {
    var i = 0;
    function arg() { /* {…} or one sign */
      while (src[i] === ' ') i++;
      if (src[i] === '{') { i++; var h = run('}'); i++; return h; }
      return one();
    }
    function raw() { var e = src.indexOf('}', i), s = src.slice(i + 1, e); i = e + 1; return s; }
    function one() {
      var c = src[i++], m;
      if (c === '\\') {
        m = /^[A-Za-z]+/.exec(src.slice(i));
        if (!m) { c = src[i++]; return c === ',' ? THIN : ' '; }
        i += m[0].length;
        switch (m[0]) {
          case 'text': return '<span class="u">' + esc(raw()) + '</span>';
          case 'frac': return '<span class="m-frac"><span class="m-num">' + arg() + '</span><span class="m-den">' + arg() + '</span></span>';
          case 'sqrt': return '<span class="m-rt"><svg class="m-rs" viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0.6 12.5 L2.6 11 L5.4 19 L9.9 0.6"/></svg><span class="m-rd">' + arg() + '</span></span>';
          case 'vec': return '<span class="m-vec">' + arg() + '</span>';
          case 'qquad': return '<span class="qq"></span> ';
          case 'cos': case 'sin': case 'max': return m[0] + (m[0] === 'max' ? '' : '&nbsp;');
        }
        c = SYM[m[0]] || m[0];
        return /[λμθ]/.test(c) ? '<i class="m-v">' + c + '</i>' : c;
      }
      if (c === '{') { m = run('}'); i++; return m; }
      if (c === '-') return '−';
      if (/[A-Za-z]/.test(c)) return '<i class="m-v">' + c + '</i>';
      return esc(c);
    }
    function run(end) {
      var out = '', prev = 'rel', h, c;
      while (i < src.length && src[i] !== end) {
        c = src[i];
        if (c === ' ') { i++; continue; }
        if (c === '^' || c === '_') { i++; h = arg(); out += h === '°' ? '°' : (c === '^' ? '<sup>' : '<sub>') + h + (c === '^' ? '</sup>' : '</sub>'); continue; }
        h = one();
        var t = h.replace(/&lt;/, '<').replace(/&gt;/, '>');
        if (REL.test(t)) { out += (out ? ' ' : '') + h + '&nbsp;'; prev = 'rel'; }
        else if (OP.test(t) && prev !== 'rel') { out += '&nbsp;' + h + '&nbsp;'; prev = 'op'; if (t !== '×') prev = 'rel'; }
        else if (h === ';') { out += '&nbsp;; '; prev = 'rel'; }
        else if (h === THIN && (!out || /\($/.test(out))) continue;
        else { out += h; prev = /^[(\[]$/.test(h) ? 'rel' : 'x'; }
      }
      return out;
    }
    return '<span class="fm' + (src.length < 30 ? ' nb' : '') + '">' + run() + '</span>';
  }
  function text(s) {
    return String(s == null ? '' : s).split(/\$([^$]*)\$/).map(function (p, k) {
      if (k % 2) return tex(p);
      return esc(p).replace(/([។?]) +ក\. /g, '$1<br>ក. ').replace(k ? /(?:^|[ \u2003])[ \u2003]*(?=[ខគឃងច]\. )/g : /[ \u2003]+(?=[ខគឃងច]\. )/g, '<br>').replace(/\*\*/g, '\u0001').replace(/ {3}|\u2003/g, '&emsp;')
        .replace(/(\d) (?=\d{3}(?!\d))/g, '$1' + THIN).replace(/(\d) (?=(?:[A-Za-zΩμ°%]))/g, '$1&nbsp;');
    }).join('').replace(/\u0001([\s\S]*?)\u0001/g, '<b>$1</b>').replace(/\u0001/g, '').replace(/ ក\. (?=[\s\S]*<br>ខ\. )/, '<br>ក. ');
  }

  var uid = 0;
  function pic(f) { var p = window.NGTS_PICS['p8' + f.figure]; return '<div class="pics"><div style="width:' + Math.round(f.widthMm * 3.6) + 'px">' + p[1] + '</div></div>'; }
  function body(list) {
    return (list || []).map(function (x) {
      if (x.figure) return pic(x);
      if (x.math) return '<div class="beq">' + tex(x.math) + '</div>';
      if (x.bullet) return '<div class="bli">' + text(x.bullet) + '</div>';
      if (x.table) return '<div class="tabwrap"><table class="dt btb">' + x.table.map(function (r) { return '<tr>' + r.map(function (c, i) { return (i ? '<td>' : '<th>') + text(c) + (i ? '</td>' : '</th>'); }).join('') + '</tr>'; }).join('') + '</table></div>';
      return '<p>' + text(x.text) + '</p>';
    }).join('');
  }
  function reveal(html, label) { var id = 'p' + (++uid); return '<button type="button" class="linkbtn sol" data-sol="' + id + '">' + esc(label || 'មើលចម្លើយ') + '</button><div class="solbox" id="sol' + id + '" hidden>' + html + '</div>'; }
  var LET = ['ក', 'ខ', 'គ', 'ឃ', 'ង', 'ច', 'ឆ', 'ជ', 'ឈ', 'ញ'];
  function parts(list) { /* questions, then all their answers behind one button */
    var one = list.length < 2;
    function tag(i) { return one ? '' : '<b>' + LET[i] + '.</b> '; }
    return list.map(function (p, i) { return (p.q || !one ? '<p>' + tag(i) + text(p.q) + '</p>' : '') + (p.fig ? pic(p.fig) : ''); }).join('') +
      reveal(list.map(function (p, i) { return '<p>' + tag(i) + text(p.answer) + '</p>'; }).join(''));
  }
  function box(cls, label, html) { return '<div class="box ' + cls + '">' + (label ? '<div class="bl">' + text(label) + '</div>' : '') + html + '</div>'; }
  function block(b) {
    var h;
    switch (b.type) {
      case 'warmup': h = box('rule', 'គិតមុនរៀន', body(b.body)); break;
      case 'definition': h = box('def', b.title, body(b.body)); break;
      case 'tip': h = box('note', 'គន្លឹះ', body(b.body)); break;
      case 'warning': h = box('note', 'ប្រយ័ត្ន', body(b.body)); break;
      case 'experiment': h = box('rule', 'ពិសោធន៍៖ ' + b.title, body(b.body)); break;
      case 'real_life': h = box('rule', 'ក្នុងជីវិតប្រចាំថ្ងៃ', body(b.body)); break;
      case 'worked_example': h = box('ex', 'ឧទាហរណ៍ ' + b.no, body(b.body) + reveal(body(b.solution), 'មើលដំណោះស្រាយ')); break;
      case 'practice': h = box('ex pr', 'អនុវត្ត', body(b.body) + (b.items ? parts(b.items) : reveal(body(b.solution)))); break;
      case 'exercise': h = box('ex pr', 'លំហាត់ ' + b.no, body(b.body) + (b.parts && b.parts.length ? parts(b.parts) : reveal(b.answer.map(function (a) { return '<p>' + text(a) + '</p>'; }).join('')))); break;
      case 'puzzle': h = box('ex', 'សំណួរគិតលេង', body(b.body) + reveal(b.answer.map(function (a) { return '<p>' + text(a) + '</p>'; }).join(''))); break;
      default: h = body(b.body);
    }
    return '<div class="bk phys">' + h + '</div>';
  }
  /* '20 m/s' is right when the question ends with (m/s) */
  function unit(s) { return s.toLowerCase().replace(/²/g, '2').replace(/³/g, '3').replace(/[\s^]/g, ''); }
  function send(v, question) {
    var s = String(v == null ? '' : v).trim().replace(/[\u2212\u2013]/g, '-'), u = /\(([^()]*)\)\s*$/.exec(String(question || '')), m;
    if (u && (m = /^(-?[\d០-៩.,\s]+?)\s*([^\d\s០-៩.,].*)$/.exec(s)) && unit(m[2]) === unit(u[1])) return m[1].trim();
    return s;
  }
  window.NGTS_PHYS = { text: text, block: block, send: send };
})();
