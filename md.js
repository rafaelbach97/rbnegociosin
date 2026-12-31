// Conversor de Markdown simples e seguro (escapa todo HTML). Usado no build e no painel.
(function (root) {
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function safeUrl(u) { u = String(u).trim(); return /^(https?:|mailto:|\/|#|\.\.?\/)/i.test(u) ? u : '#'; }
  function inline(t) {
    t = esc(t);
    var codes = [];
    t = t.replace(/`([^`]+)`/g, function (m, c) { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000'; });
    t = t.replace(/!\[([^\]]*)\]\(([^)\s]+)[^)]*\)/g, function (m, a, u) { return '<img src="' + safeUrl(u) + '" alt="' + a + '" loading="lazy">'; });
    t = t.replace(/\[([^\]]+)\]\(([^)\s]+)[^)]*\)/g, function (m, a, u) {
      u = safeUrl(u);
      var ext = /^https?:/i.test(u);
      return '<a href="' + u + '"' + (ext ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + a + '</a>';
    });
    t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/__([^_]+)__/g, '<strong>$1</strong>');
    t = t.replace(/(^|[^*\w])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>').replace(/(^|[^_\w])_([^_\s][^_]*)_/g, '$1<em>$2</em>');
    t = t.replace(/\u0000(\d+)\u0000/g, function (m, i) { return '<code>' + codes[+i] + '</code>'; });
    return t;
  }
  var gcount = 0;
  var GCSS = '<style>.gf{margin:0 0 24px;border:1px solid #d9d2c3;border-radius:14px;padding:18px 18px 14px;background:#fbf9f4}.gf h4{margin:0 0 4px;font-size:18px}.gf .gs{margin:0 0 12px;font-size:13px;color:#5a6b7c}.gf input{position:absolute;opacity:0;pointer-events:none}.gf .gt{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}.gf .gt label{cursor:pointer;border:1px solid #c9c0ad;border-radius:999px;padding:6px 14px;font-size:14px;font-weight:600;color:#33475b;background:#fff}.gf input:focus-visible+label{outline:2px solid #9E3720}.gf .gp{display:none}.gf .gl{display:flex;flex-direction:column;gap:8px;font-size:14px;margin:0;padding:0;list-style:none}.gf .gl li{display:grid;grid-template-columns:minmax(90px,150px) 1fr auto;gap:4px 12px;align-items:center}.gf .gn{font-weight:600}.gf .gb{background:#ece6d8;border-radius:8px;height:22px;overflow:hidden}.gf .gb i{display:block;height:100%;background:#D9694F;border-radius:8px;transform-origin:left;animation:gfx .8s ease-out both}.gf .gl li:hover .gb i{background:#9E3720}.gf .gv{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}.gf .gv em{font-style:normal;font-size:12px;font-weight:700;margin-left:6px;padding:2px 6px;border-radius:6px}.gf .up{background:#dff1e4;color:#1d6b35}.gf .dn{background:#f8e0da;color:#9a2d16}.gf .gf-f{margin:12px 0 0;font-size:12px;color:#5a6b7c}@keyframes gfx{from{transform:scaleX(0)}to{transform:scaleX(1)}}@media(max-width:520px){.gf .gl li{grid-template-columns:1fr auto}.gf .gb{grid-column:1/-1;grid-row:2}}@media(prefers-reduced-motion:reduce){.gf .gb i{animation:none}}</style>';
  function num(v) { return parseFloat(String(v).replace(/\./g, '').replace(',', '.')) || 0; }
  function grafico(lns) {
    var id = 'gf' + (++gcount), titulo = '', fonte = '', sub = '', tabs = [], cur = null;
    lns.forEach(function (ln) {
      var k;
      if ((k = /^titulo:\s*(.*)$/i.exec(ln))) titulo = k[1];
      else if ((k = /^subtitulo:\s*(.*)$/i.exec(ln))) sub = k[1];
      else if ((k = /^fonte:\s*(.*)$/i.exec(ln))) fonte = k[1];
      else if ((k = /^aba:\s*(.*)$/i.exec(ln))) { cur = { nome: k[1], rows: [] }; tabs.push(cur); }
      else if (ln.indexOf('|') >= 0 && cur) { var c = ln.split('|').map(function (x) { return x.trim(); }); if (c[0] && c[1]) cur.rows.push(c); }
    });
    if (!tabs.length) return '';
    var h = GCSS + '<figure class="gf" aria-label="' + esc(titulo) + '">' + (titulo ? '<h4>' + inline(titulo) + '</h4>' : '') + (sub ? '<p class="gs">' + inline(sub) + '</p>' : '');
    var css = '<style>';
    tabs.forEach(function (t, n) { css += '#' + id + '-' + n + ':checked~.gp' + n + '{display:block}#' + id + '-' + n + ':checked~.gt label[for="' + id + '-' + n + '"]{background:#0E2238;color:#fff;border-color:#0E2238}'; });
    h += css + '</style>';
    tabs.forEach(function (t, n) { h += '<input type="radio" name="' + id + '" id="' + id + '-' + n + '"' + (n === 0 ? ' checked' : '') + '>'; });
    h += '<div class="gt">' + tabs.map(function (t, n) { return '<label for="' + id + '-' + n + '">' + inline(t.nome) + '</label>'; }).join('') + '</div>';
    tabs.forEach(function (t, n) {
      var mx = Math.max.apply(null, t.rows.map(function (r) { return num(r[1]); })) || 1;
      h += '<div class="gp gp' + n + '"><ul class="gl">' + t.rows.map(function (r) {
        var d = r[2] || '', cls = /^-|^−/.test(d) ? 'dn' : 'up';
        return '<li><span class="gn">' + inline(r[0]) + '</span><span class="gb"><i style="width:' + (num(r[1]) / mx * 100).toFixed(1) + '%"></i></span><span class="gv">' + esc(r[1]) + (d ? '<em class="' + cls + '">' + esc(d) + '</em>' : '') + '</span></li>';
      }).join('') + '</ul></div>';
    });
    return h + (fonte ? '<figcaption class="gf-f">' + inline(fonte) + '</figcaption>' : '') + '</figure>';
  }
  function render(md) {
    var lines = String(md || '').replace(/\r\n?/g, '\n').split('\n');
    var out = [], i = 0;
    function isBlank(l) { return /^\s*$/.test(l); }
    function isTableSep(l) { return /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l) && l.indexOf('-') >= 0 && l.indexOf('|') >= 0; }
    function cells(l) { l = l.trim().replace(/^\|/, '').replace(/\|$/, ''); return l.split('|').map(function (c) { return c.trim(); }); }
    while (i < lines.length) {
      var l = lines[i], m;
      if (isBlank(l)) { i++; continue; }
      if ((m = /^```grafico\s*$/.exec(l))) {
        var gb = []; i++;
        while (i < lines.length && !/^```/.test(lines[i])) { gb.push(lines[i]); i++; }
        i++; out.push(grafico(gb)); continue;
      }
      if ((m = /^```/.exec(l))) {
        var buf = []; i++;
        while (i < lines.length && !/^```/.test(lines[i])) { buf.push(lines[i]); i++; }
        i++; out.push('<pre><code>' + esc(buf.join('\n')) + '</code></pre>'); continue;
      }
      if ((m = /^(#{1,4})\s+(.*?)\s*#*\s*$/.exec(l))) { var n = Math.min(m[1].length + 1, 4); out.push('<h' + n + '>' + inline(m[2]) + '</h' + n + '>'); i++; continue; }
      if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
      if (/^>\s?/.test(l)) {
        var q = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) { q.push(lines[i].replace(/^>\s?/, '')); i++; }
        out.push('<blockquote>' + render(q.join('\n')) + '</blockquote>'); continue;
      }
      if (l.indexOf('|') >= 0 && i + 1 < lines.length && isTableSep(lines[i + 1])) {
        var head = cells(l); i += 2; var rows = [];
        while (i < lines.length && lines[i].indexOf('|') >= 0 && !isBlank(lines[i])) { rows.push(cells(lines[i])); i++; }
        out.push('<div class="tabela"><table><thead><tr>' + head.map(function (c) { return '<th>' + inline(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
          rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + inline(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>');
        continue;
      }
      if (/^\s*[-*+]\s+/.test(l) || /^\s*\d+[.)]\s+/.test(l)) {
        var ord = /^\s*\d+[.)]\s+/.test(l), items = [];
        var re = ord ? /^\s*\d+[.)]\s+(.*)$/ : /^\s*[-*+]\s+(.*)$/;
        while (i < lines.length && re.test(lines[i])) { items.push(re.exec(lines[i])[1]); i++; }
        var tag = ord ? 'ol' : 'ul';
        out.push('<' + tag + '>' + items.map(function (it) { return '<li>' + inline(it) + '</li>'; }).join('') + '</' + tag + '>'); continue;
      }
      var p = [];
      while (i < lines.length && !isBlank(lines[i]) && !/^(#{1,4}\s|```|>\s?|\s*[-*+]\s+|\s*\d+[.)]\s+)/.test(lines[i])) { p.push(lines[i]); i++; }
      if (!p.length) { p.push(lines[i]); i++; }
      out.push('<p>' + p.map(function (x, k) { return inline(x.replace(/\s+$/, '')) + (/ {2,}$/.test(p[k]) && k < p.length - 1 ? '<br>' : ''); }).join(' ').replace(/<br> /g, '<br>') + '</p>');
    }
    return out.join('\n');
  }
  function plain(md) {
    return render(md).replace(/<[^>]+>/g, ' ').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  }
  var api = { render: render, plain: plain, esc: esc };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RBmd = api;
})(typeof window !== 'undefined' ? window : this);
