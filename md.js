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
  function render(md) {
    var lines = String(md || '').replace(/\r\n?/g, '\n').split('\n');
    var out = [], i = 0;
    function isBlank(l) { return /^\s*$/.test(l); }
    function isTableSep(l) { return /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l) && l.indexOf('-') >= 0 && l.indexOf('|') >= 0; }
    function cells(l) { l = l.trim().replace(/^\|/, '').replace(/\|$/, ''); return l.split('|').map(function (c) { return c.trim(); }); }
    while (i < lines.length) {
      var l = lines[i], m;
      if (isBlank(l)) { i++; continue; }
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
