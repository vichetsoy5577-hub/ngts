/* ---- Math display ----
 * mathShow(text)        lesson and question text (Khmer mixed with plain-text math) -> HTML
 * mathShow(text, true)  the same for chemistry: H₂SO₄, 2H₂ + O₂ → 2H₂O, →[t°], g/mol
 * mathShowTyped(type, text)  a student's typed answer -> HTML, drawn the way the checker reads it ('' when it can't be read)
 * Both draw stacked fractions, roots with a bar over everything under them, raised powers and lowered indices.
 * Input is plain text and every character is escaped, so the output is safe to put in the page. */
(function () {
  'use strict';
  var SUPS = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '−', 'ⁿ': 'n', 'ˣ': 'x', 'ᵐ': 'm', 'ᵘ': 'u', '′': '′', '″': '″' };
  var SUBS = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9' };
  var FN = /^(?:sin|cos|tan|cot|ln|log)(?![a-z])/;
  var UNIT = /^(?:m|km|cm)\/(?:s|h)(?![A-Za-z²³(])/;
  /* In chemistry everything stays upright except the quantities n and m; g/mol, mol/L ... stay on one line. */
  var chem = false, CUNIT = /^(?:(?:mol|kg|g|L|cm³|dm³)\/(?:mol|cm³|dm³|mL|L|g)|(?:mol|g|M|mL|L)\/(?:s|min|h))(?![A-Za-z²³(])/;
  var REV = '<svg class="m-rev" viewBox="0 0 26 14" role="img" aria-label="⇌"><path d="M1 5H25L18.5 1M25 9H1L7.5 13"/></svg>'; /* drawn, because many phones have no ⇌ in their fonts */
  var LIMITS = /^\(([^()→]+)→([^()→]+)\)/;
  var CLOSE = { '(': ')', '[': ']' };

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function frac(a, b) { return '<span class="m-frac"><span class="m-num">' + a + '</span><span class="m-den">' + b + '</span></span>'; }
  function root(x, idx) {
    return '<span class="m-rt' + (idx ? ' m-ixd' : '') + '">' + (idx ? '<span class="m-ix">' + idx + '</span>' : '') +
      '<svg class="m-rs" viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0.6 12.5 L2.6 11 L5.4 19 L9.9 0.6"/></svg><span class="m-rd">' + x + '</span></span>';
  }
  function limits(m) { /* π/2 stays on one line: a stacked fraction is too tall for a bound */
    function one(x) { return x.split('/').map(run).join('/'); }
    return '<span class="m-int"><span>' + one(m[2]) + '</span><span>' + one(m[1]) + '</span></span>';
  }
  function tall(h) { return h.indexOf('m-frac') >= 0; }
  function group(o, inner) {
    var c = o === '|' ? '|' : CLOSE[o];
    if (!tall(inner)) return esc(o) + inner + esc(c);
    var k = o === '(' ? 'r' : o === '[' ? 's' : 'v';
    return '<span class="m-g m-g' + k + '"><i class="m-pl"></i>' + inner + '<i class="m-pr"></i></span>';
  }
  function letters(w) { /* variables are italic; points (A, OP), words and units stay upright */
    if (chem) return /^[nm]$/.test(w) ? '<i class="m-v">' + w + '</i>' : esc(w);
    return /^[a-z]{1,2}$/.test(w) && !/^(?:cm|km|mm|dm|hm|kg|mg|cg|dg|hg|ha)$/.test(w) ? '<i class="m-v">' + w + '</i>' : esc(w);
  }
  function sup(raw) {
    if (/^[′″]+$/.test(raw)) return raw;
    var primes = (raw.match(/^[′″]+/) || [''])[0], rest = raw.slice(primes.length), t = '';
    for (var i = 0; i < rest.length; i++) t += /[′″]/.test(rest[i]) ? rest[i] : SUPS[rest[i]];
    return primes + '<sup>' + t.replace(/[a-z]/g, '<i class="m-v">$&</i>') + '</sup>';
  }
  function closeAt(s, i) {
    var o = s[i], c = CLOSE[o], d = 0;
    for (var k = i; k < s.length; k++) { if (s[k] === o) d++; else if (s[k] === c && --d === 0) return k; }
    return -1;
  }

  /* One factor starting at s[i]: {h: html, e: end, k: kind, in: html inside brackets} or null. */
  function atom(s, i, afterAtom) {
    var c = s[i], r = s.slice(i), m, a, e;
    if (!c) return null;
    m = /^([³⁴ⁿ]?)√/.exec(r);
    if (m && !(m[1] && afterAtom)) {
      var j = i + m[0].length;
      if (s[j] === '(' && (e = closeAt(s, j)) > 0) return { h: root(run(s.slice(j + 1, e)), m[1] ? SUPS[m[1]] : ''), e: e + 1, k: 'root' };
      m[2] = /^(?:\d+(?:\.\d+)?|[A-Za-z])/.exec(s.slice(j));
      if (m[2]) return { h: root(/\d/.test(m[2][0]) ? m[2][0] : letters(m[2][0]), m[1] ? SUPS[m[1]] : ''), e: j + m[2][0].length, k: 'root' };
      if ((a = s[j] === '√' && atom(s, j))) return { h: root(a.h, ''), e: a.e, k: 'root' };
      return null;
    }
    if (c === '(' || c === '[') {
      e = closeAt(s, i); if (e < 0) return null;
      var inner = run(s.slice(i + 1, e));
      m = c === '[' && LIMITS.exec(s.slice(e + 1)); /* [F(x)](a→b) */
      if (m) return { h: '<span class="m-nb">' + group(c, inner) + limits(m) + '</span>', e: e + 1 + m[0].length, k: 'bra' };
      return power(s, { h: group(c, inner), e: e + 1, k: 'grp', in: chem && c === '[' ? group(c, inner) : inner, raw: s.slice(i + 1, e) });
    }
    if (c === '|' && !afterAtom && (e = s.indexOf('|', i + 1)) > i + 1 && !/[\u1780-\u17ff]/.test(s.slice(i, e))) return power(s, { h: group('|', run(s.slice(i + 1, e))), e: e + 1, k: 'abs' });
    if ((m = /^\d+(?:\.\d+)?/.exec(r))) return power(s, { h: m[0], e: i + m[0].length, k: 'num' });
    if ((m = FN.exec(r))) { /* sin x, cos²x, ln(x + 1): the function keeps its argument */
      a = power(s, { h: m[0], e: i + m[0].length, k: 'fn' });
      var p = a.e, sp = '';
      if (s[p] === '(' || s[p] === '|') { var g = atom(s, p); if (g) return { h: a.h + g.h, e: g.e, k: 'fn' }; }
      if (s[p] === ' ') { sp = '\u00a0'; p++; }
      var arg = chain(s, p, /^[0-9a-zα-ω√]/);
      return arg ? { h: a.h + (sp || '\u2009') + arg.h, e: arg.e, k: 'fn' } : a;
    }
    if ((m = /^(vec|bar)\(([^()]+)\)/.exec(r))) return power(s, { h: '<span class="m-' + m[1] + '">' + run(m[2]) + '</span>', e: i + m[0].length, k: 'let', w: m[2] }); /* vec(AB), bar(z) */
    if ((m = /^[A-Za-z]+/.exec(r))) {
      var w = m[0], f = /(?:sin|cos|tan|cot|ln|log)$/.exec(w);
      if (f && f.index && w.length - f[0].length < 3) w = w.slice(0, f.index); /* xcos x */
      return power(s, { h: letters(w), e: i + w.length, k: 'let', w: w });
    }
    if (/[α-ωΔ]/.test(c)) return power(s, { h: c, e: i + 1, k: 'let', w: c });
    return null;
  }
  /* Indices and powers written after a factor. */
  function power(s, a) {
    var m, g;
    for (;;) {
      var r = s.slice(a.e);
      if ((m = /^_([A-Za-z])(?![A-Za-z])/.exec(r))) { a.h += '<sub>' + letters(m[1]) + '</sub>'; a.e += 2; a.p = true; } /* x_B */
      else if (r[0] === '_' && r[1] === '(' && (g = closeAt(s, a.e + 1)) > 0) { a.h += '<sub>' + run(s.slice(a.e + 2, g)) + '</sub>'; a.e = g + 1; a.p = true; } /* C_(2n+2) */
      else if (/^![^=]|^!$/.test(r) && a.k !== 'fn') { a.h += '!'; a.e++; }
      else if ((m = /^ᵢ/.exec(r))) { a.h += '<sub>' + letters('i') + '</sub>'; a.e++; }
      else if ((m = /^[₀-₉]+/.exec(r))) { a.h += '<sub>' + m[0].replace(/./g, function (c) { return SUBS[c]; }) + '</sub>'; a.e += m[0].length; a.p = true; }
      else if ((m = /^[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿˣᵐᵘ′″]+/.exec(r))) { a.h += sup(m[0]); a.e += m[0].length; a.p = true; }
      else if (r[0] === '^' && r[1] === '(' && (g = closeAt(s, a.e + 1)) > 0) { a.h += '<sup>' + run(s.slice(a.e + 2, g)) + '</sup>'; a.e = g + 1; a.p = true; }
      else if ((m = /^\^([-−]?)(\d+|[a-z])/.exec(r))) { a.h += '<sup>' + (m[1] ? '−' : '') + (/\d/.test(m[2]) ? m[2] : letters(m[2])) + '</sup>'; a.e += m[0].length; a.p = true; }
      else return a;
    }
  }
  /* Factors written side by side, e.g. 4xy, 2√x. */
  function chain(s, i, first) {
    var h = '', a, n = 0;
    while (i < s.length && first.test(s.slice(i)) && (a = atom(s, i, n > 0)) && a.k !== 'fn') { h += a.h; i = a.e; n++; }
    return n ? { h: h, e: i } : null;
  }
  function denominator(s, i) {
    var a = atom(s, i);
    if (!a) return null;
    if (a.k === 'grp' && !a.p) return { h: a.in, e: a.e };
    if (a.k !== 'num' && a.k !== 'let') return a;
    if (a.k === 'let' && a.w.length === 1 && s[a.e] === '(') { var g = atom(s, a.e); if (g) return { h: a.h + g.h, e: g.e }; }
    var rest = chain(s, a.e, /^(?:[a-zα-ω]|√)/);
    return rest ? { h: a.h + rest.h, e: rest.e } : a;
  }
  function run(s) {
    var out = '', side = [], minus = false, i = 0, a, m, d; /* side: factors since the last break; they become the numerator if a / follows */
    function flush() { /* 3√11 or (√a − √b) must not split over two lines */
      var h = side.map(function (x) { return x.h; }).join(''), glue = (side.length > 1 || (side[0] && side[0].k === 'grp')) && h.indexOf('m-') >= 0 && side.every(function (x) { return x.k !== 'grp' || x.raw.length < 12; }) && side.length < 4;
      if (minus) h = '−' + h;
      out += glue || (minus && h.indexOf('m-frac') >= 0) ? '<span class="m-nb">' + h + '</span>' : h; side = []; minus = false;
    }
    while (i < s.length) {
      if ((m = /^lim\s*\(([^()]*?→[^()]*?)\)/.exec(s.slice(i)))) {
        flush(); out += '<span class="m-lim">lim<span class="m-sub">' + esc(m[1]).replace(/([a-z])(?=\s*→)/, '<i class="m-v">$1</i>') + '</span></span>';
        i += m[0].length; continue;
      }
      if (s[i] === '∫') { /* ∫ f(x) dx , ∫ (a→b) f(x) dx */
        flush(); m = /^∫\s*/.exec(s.slice(i)); i += m[0].length;
        m = LIMITS.exec(s.slice(i));
        if (m) i += m[0].length;
        if (m && s[i] === ' ') i++;
        d = /^[^∫\u1780-\u17ff]{1,20}? d[xtu](?![a-z])/.exec(s.slice(i)); /* a short integral stays on one line */
        out += '<span class="m-nb"><span class="m-is">∫</span>' + (m ? limits(m) : '') + '\u2009' + (d ? run(d[0]) : '') + '</span>';
        if (d) i += d[0].length;
        continue;
      }
      if (chem && s.slice(i, i + 2) === '→[' && (d = s.indexOf(']', i)) > 0) { flush(); out += '<span class="m-ar"><small>' + esc(s.slice(i + 2, d)) + '</small>→</span>'; i = d + 1; continue; } /* →[t°]: a condition over the arrow */
      if (s[i] === '⇌') { flush(); out += REV; i++; continue; }
      if (!side.length && (m = (chem ? CUNIT : UNIT).exec(s.slice(i))) && !/[A-Za-z]/.test(s[i - 1] || '')) { out += m[0]; i += m[0].length; continue; }
      if (!side.length && /\d $/.test(s.slice(0, i)) && (m = /^(?:m|s)(?![A-Za-z(′])/.exec(s.slice(i)))) { out += m[0]; i += m[0].length; continue; } /* 28 m, 4 s */
      if ((m = /^`([^`]+)`/.exec(s.slice(i)))) { flush(); out += esc(m[1]); i += m[0].length; continue; } /* `x^2` is shown as typed */
      /* HF/F⁻ is an acid-base pair, not a fraction */
      if (chem && s[i] === '/' && (/[⁺⁻]$/.test(s.slice(0, i)) || (/[A-Z][a-z]?[₀-₉]*[A-Z][A-Za-z₀-₉]*$/.test(s.slice(0, i)) && /^\/[A-Z][a-z]?[₀-₉]*[A-Z]/.test(s.slice(i))) || /^\/[A-Z][A-Za-z0-9₀-₉()]*[²³]?[⁺⁻]/.test(s.slice(i)) || (/(?:^|[^A-Za-z])[A-Z][a-z]?[₂-₉]$/.test(s.slice(0, i)) && /^\/[A-Z][a-z]?[₀-₉]*[A-Z]/.test(s.slice(i))) || /^\/(?:Pt|Ni|[HNO]₂)(?![A-Za-z])/.test(s.slice(i)))) { flush(); out += '/'; i++; continue; }
      m = /^( ?)\/\1/.exec(s.slice(i));
      if (m && side.length && (d = denominator(s, i + m[0].length))) {
        var only = side.length === 1 && side[0].k === 'grp' && !side[0].p;
        side = [{ h: frac(only ? side[0].in : side.map(function (x) { return x.h; }).join(''), d.h), e: d.e, k: 'frac' }];
        i = d.e; continue;
      }
      a = atom(s, i, side.length > 0);
      if (a) {
        /* (2/5)x³: the brackets only group the slash, so a stacked fraction doesn't need them */
        if (a.k === 'grp' && !a.p && !side.length && /^[a-z√(|\[]/.test(s.slice(a.e)) && /^<span class="m-frac">/.test(a.in) && /^[^ ,+−-]+$/.test(a.raw)) a = { h: a.in, e: a.e, k: 'frac' };
        side.push(a); i = a.e; continue;
      }
      flush();
      if (s[i] === '−' && /(?:^|[=(,;:៖⇔⇒]) ?$/.test(s.slice(0, i)) && s[i + 1] !== ' ') { minus = true; i++; continue; } /* a leading minus stays with its fraction */
      out += esc(s[i]); i++;
    }
    flush();
    return out;
  }
  window.mathShow = function (str, isChem) {
    chem = isChem === true;
    if (chem) str = String(str).replace(/ \((s|l|g|aq)\)/g, '\u00a0($1)').replace(/→ \?/g, '→\u00a0?'); /* a state stays with its formula */
    str = String(str == null ? '' : str).replace(/=\u0338/g, '≠').replace(/ ([។៖?!])/g, '\u00a0$1'); /* a full stop never starts a line */
    str = str ? '<span class="mx">' + run(str) + '</span>' : '';
    chem = false;
    return str;
  };

  /* ---------- typed answers, drawn from the checker's own reading ---------- */
  function strip(n) { return n.t === 'grp' ? n.a : n; }
  function lead(n) { while (n.t === 'mul' || n.t === 'pow' || n.t === 'add') n = n.a; return n.t; }
  function draw(n, pi) {
    switch (n.t) {
      case 'num': return n.v === Math.PI ? (pi ? 'π' : '<i class="m-v">p</i>') : String(n.v);
      case 'var': return '<i class="m-v">' + n.v + '</i>';
      case 'grp': return group('(', draw(n.a, pi));
      case 'neg': return '−' + draw(n.a, pi);
      case 'add': return draw(n.a, pi) + (n.b.t === 'neg' ? ' − ' + draw(n.b.a, pi) : ' + ' + draw(n.b, pi));
      case 'mul': return draw(n.a, pi) + (/num|neg/.test(lead(n.b)) && n.b.v !== Math.PI ? ' × ' : '') + draw(n.b, pi);
      case 'div': return frac(draw(strip(n.a), pi), draw(strip(n.b), pi));
      case 'pow': var b = draw(n.a, pi); return (tall(b) && n.a.t !== 'grp' ? group('(', b) : b) + '<sup>' + draw(strip(n.b), pi) + '</sup>';
      case 'sqrt': return root(draw(strip(n.a), pi), '');
    }
    return '';
  }
  window.mathShowTyped = function (type, str) {
    str = String(str == null ? '' : str).trim();
    if (!str) return '';
    function one(x) { return draw(mathParse_(x), /π|pi/i.test(x)); }
    try {
      var h;
      if (type === 'point') {
        var p = mathPointParts_(str); if (!p) return '';
        h = group('(', p.map(one).join(' , '));
      } else if (type === 'eq') {
        h = str.split(/\s*=\s*/); if (h.length !== 2) return '';
        h = h.map(one).join(' = ');
      } else h = one(str);
      return '<span class="mx">' + h + '</span>';
    } catch (e) { return ''; }
  };
})();
