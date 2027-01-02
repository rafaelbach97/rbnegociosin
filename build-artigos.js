// Gera as páginas dos artigos e o índice de busca a partir de content/artigos/*.md.
// Uso: node build-artigos.js _site
const fs = require('fs');
const path = require('path');
const md = require('./md.js');

const OUT = path.resolve(process.argv[2] || '_site');
const SITE = 'https://rbnegociosin.com.br';
const SRC = path.join(__dirname, 'content', 'artigos');
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

function unq(v) {
  v = v.trim();
  if (v[0] === '"') { try { return JSON.parse(v); } catch (e) { return v.slice(1, -1); } }
  if (v[0] === "'") return v.slice(1, -1).replace(/''/g, "'");
  return v;
}
function parseFM(src) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(src);
  if (!m) return { data: {}, body: src };
  const data = {};
  const lines = m[1].split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const km = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(lines[i]);
    if (!km) continue;
    const k = km[1]; let v = km[2];
    if (v === '' || /^[>|][-+]?$/.test(v)) {
      const buf = [];
      while (i + 1 < lines.length && /^\s+/.test(lines[i + 1])) { i++; buf.push(lines[i].trim()); }
      if (buf.length && buf.every((b) => /^-\s/.test(b))) data[k] = buf.map((b) => unq(b.replace(/^-\s+/, '')));
      else data[k] = buf.join(v[0] === '|' ? '\n' : ' ');
    } else if (v[0] === '[') {
      try { data[k] = JSON.parse(v); } catch (e) { data[k] = v.slice(1, -1).split(',').map(unq).filter(Boolean); }
    } else if (v === 'true' || v === 'false') data[k] = v === 'true';
    else data[k] = unq(v);
  }
  return { data: data, body: m[2] };
}
function fmtDate(d) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d || '');
  return m ? Number(m[3]) + ' de ' + MESES[Number(m[2]) - 1] + ' de ' + m[1] : '';
}
const esc = md.esc;

function page(a, html, newer, older) {
  const arrow = (dir) => '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">' + (dir === 'l' ? '<path d="M19 12H5M11 6l-6 6 6 6"/>' : '<path d="M5 12h14M13 6l6 6-6 6"/>') + '</svg>';
  const pn = true ? '<nav class="pn" aria-label="Outras publicações">' + (newer ? '<a class="pn-l" href="/publicacoes/' + newer.slug + '/" rel="prev" title="' + esc(newer.title) + '" aria-label="Publicação anterior (mais recente): ' + esc(newer.title) + '">' + arrow('l') + '<span>Mais recente</span></a>' : '<a class="pn-l" href="/publicacoes" title="Todas as publicações" aria-label="Voltar para a lista de publicações">' + arrow('l') + '<span>Todas as publicações</span></a>') + (older ? '<a class="pn-r" href="/publicacoes/' + older.slug + '/" rel="next" title="' + esc(older.title) + '" aria-label="Próxima publicação (publicada antes): ' + esc(older.title) + '"><span>Mais antigo</span>' + arrow('r') + '</a>' : '<span></span>') + '</nav>' : '';
  const url = SITE + '/publicacoes/' + a.slug + '/';
  const desc = esc(a.summary || a.text.slice(0, 160));
  const im = /<img[^>]+src="([^"]+)"/.exec(html || '');
  const ogImg = im ? (/^https?:/.test(im[1]) ? im[1] : SITE + im[1]) : SITE + '/logo.png';
  const iso = (a.date || '') + 'T' + (a.time || '12:00') + ':00-03:00';
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Article', headline: a.title, description: a.summary || a.text.slice(0, 160), datePublished: iso, dateModified: iso, inLanguage: 'pt-BR', image: [ogImg], mainEntityOfPage: url, author: { '@type': 'Organization', name: 'RB Negócios Internacionais', url: SITE + '/' }, publisher: { '@type': 'Organization', name: 'RB Negócios Internacionais', url: SITE + '/', logo: { '@type': 'ImageObject', url: SITE + '/logo.png' } } }).replace(/</g, '\\u003c');
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" href="/icon-192.png" sizes="192x192">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<title>${esc(a.title)} | RB Negócios Internacionais</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(a.title)}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="RB Negócios Internacionais">
<meta property="og:locale" content="pt_BR">
<meta property="og:image" content="${ogImg}">
<meta property="article:published_time" content="${iso}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(a.title)}">
<meta name="twitter:description" content="${desc}">
<meta name="twitter:image" content="${ogImg}">
<script type="application/ld+json">${ld}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,400;6..72,500;6..72,600&display=optional" rel="stylesheet">
<style>
@font-face{font-family:'Inter Fallback';src:local('Arial'),local('Helvetica Neue'),local('Liberation Sans');size-adjust:107.4%;ascent-override:90.2%;descent-override:22.5%;line-gap-override:0%}
*{box-sizing:border-box}
body{margin:0;background:#F7F4EE;color:#0E2238;font-family:'Inter','Inter Fallback',system-ui,sans-serif;font-size:18px;line-height:1.7}
a{color:#9E3720}a:hover{color:#0E2238}
.skip{position:absolute;left:-999px}.skip:focus{left:16px;top:16px;background:#fff;padding:8px 12px;z-index:9}
header{border-bottom:1px solid #DDD5C4;position:sticky;top:0;z-index:50;background:#F7F4EE}
.bar{max-width:1200px;margin:0 auto;padding:16px 24px;display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center;justify-content:space-between}
.bar a{font-weight:600;font-size:15px;text-decoration:none;color:#0E2238}
.bar nav{display:flex;flex-wrap:wrap;gap:4px}
.bar nav a{padding:9px 16px;border-radius:999px}
.bar nav a:hover{background:#EDE7DA;color:#0E2238}
.bar .dd{position:relative}.bar .dd-menu{display:none;position:absolute;top:100%;left:0;z-index:30;min-width:210px;padding:8px;background:#fff;border:1px solid #D9D1C0;border-radius:14px;box-shadow:0 12px 32px rgba(14,34,56,.16);flex-direction:column;gap:2px}.bar .dd:hover .dd-menu,.bar .dd:focus-within .dd-menu{display:flex}.bar .dd-menu a{border-radius:9px;padding:11px 14px}.ad-rail{display:none;position:fixed;top:110px;width:160px}.ad-l{left:calc(50% - 652px)}.ad-r{left:calc(50% + 492px)}.ad-bot{max-width:760px;margin:0 auto;padding:0 24px}.ad-bot ins{margin:0 0 32px}
@media(min-width:1320px){.ad-rail{display:block}.ad-bot{display:none!important}}
.langbtn{font:inherit;font-size:14px;font-weight:600;padding:8px 16px;border-radius:999px;border:2px solid #0E2238;background:transparent;color:#0E2238;cursor:pointer}.langbtn:hover{background:#0E2238;color:#F7F4EE}
.skiptranslate iframe,.goog-te-banner-frame{display:none!important}body{top:0!important;position:static!important}#goog-gt-tt,.goog-tooltip{display:none!important}font{background:none!important}
.bar .chev{font-size:11px;margin-left:4px}
.bar nav a[aria-current]{background:#0E2238;color:#F7F4EE}
.bar .brand{display:flex;align-items:center;gap:14px;max-width:100%}
.bar .brand img{display:block;width:auto;height:44px}
.bar .brand canvas{display:block;width:46px;height:46px;flex:none}
main{max-width:760px;margin:0 auto;padding:48px 24px 72px;position:relative}
.pn{display:flex;justify-content:space-between;gap:12px;margin:-16px 0 24px}
.pn a{display:inline-flex;align-items:center;gap:8px;padding:10px 16px;border-radius:999px;border:2px solid #0E2238;color:#0E2238;font-size:15px;font-weight:600;text-decoration:none;background:#fff}
.pn a:hover{background:#0E2238;color:#F7F4EE}
@media(min-width:1180px){.pn{position:absolute;left:-96px;right:-96px;top:150px;margin:0;pointer-events:none}.pn a{pointer-events:auto;width:56px;height:56px;padding:0;justify-content:center}.pn a span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}}
.meta{font-size:14px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#46586B}
h1{font-family:'Newsreader',Georgia,serif;font-weight:500;font-size:clamp(34px,6vw,52px);line-height:1.08;letter-spacing:-.02em;margin:12px 0 16px}
.lead{font-size:21px;line-height:1.55;color:#46586B;margin:0 0 32px}
h2,h3,h4{font-family:'Newsreader',Georgia,serif;font-weight:500;line-height:1.2;margin:40px 0 12px}
h2{font-size:32px}h3{font-size:26px}h4{font-size:21px}
p,ul,ol,blockquote,pre,.tabela{margin:0 0 20px}
li{margin-bottom:6px}
blockquote{border-left:4px solid #9E3720;padding:4px 0 4px 20px;color:#46586B}
blockquote p{margin:0 0 8px}
img{max-width:100%;height:auto;border-radius:12px}
code{background:#EDE7DA;padding:2px 6px;border-radius:6px;font-size:.9em}
pre{background:#0E2238;color:#F7F4EE;padding:16px;border-radius:12px;overflow:auto}pre code{background:none;padding:0}
hr{border:0;border-top:1px solid #DDD5C4;margin:32px 0}
.tabela{overflow:auto}table{border-collapse:collapse;width:100%;font-size:16px}th,td{border:1px solid #DDD5C4;padding:8px 12px;text-align:left}th{background:#EDE7DA}
.aviso{margin-top:48px;padding-top:20px;border-top:1px solid #DDD5C4;font-size:15px;color:#46586B}
footer{border-top:1px solid #DDD5C4;max-width:1200px;margin:0 auto;padding:32px 24px;font-size:14px;line-height:1.6;color:#46586B}
.f1{display:flex;flex-wrap:wrap;gap:8px 32px;justify-content:space-between;margin-bottom:16px}.fn{font-weight:600;color:#0E2238}
footer nav{display:flex;flex-wrap:wrap;gap:8px 24px;margin-bottom:16px}footer nav a{color:#0E2238;font-weight:600}
.f3{font-size:13px;margin:0}
</style>
</head>
<body>
<a class="skip" href="#conteudo">Pular para o conteúdo</a>
<header><div class="bar"><a class="brand" href="/" aria-label="RB Negócios Internacionais, ir para o início"><img src="/logo.png" alt="" height="44"><canvas class="rb-mini-globe" aria-hidden="true"></canvas></a><nav aria-label="Principal"><a href="/">Início</a><div class="dd"><a href="/comex" aria-haspopup="true">Comex <span aria-hidden="true" class="chev">▾</span></a><div class="dd-menu"><a href="/ncm">NCM</a><a href="/cambio">Câmbio</a><a href="/containers">Tipos de containers</a><a href="/incoterms">Incoterms</a></div></div><a href="/publicacoes" aria-current="page">Publicações</a><a href="/horarios">Horários</a><a href="/sobre">Sobre e contato</a></nav><button type="button" id="rb-lang" translate="no" lang="en" class="langbtn">English</button></div></header>
<main id="conteudo">
${pn}
<p class="meta">${esc(fmtDate(a.date))}${a.tags.length ? ' · ' + esc(a.tags.join(' · ')) : ''} · ${a.min} min de leitura</p>
<h1>${esc(a.title)}</h1>
${a.summary ? '<p class="lead">' + esc(a.summary) + '</p>' : ''}
${html}
<p class="aviso">Conteúdo educativo. Não substitui consultoria profissional. Confira sempre as regras vigentes nas fontes oficiais.</p>
</main>
<div class="ad-bot" data-keep="1" role="region" aria-label="Publicidade"></div>
<div class="ad-rail ad-l" data-keep="1" role="region" aria-label="Publicidade"></div><div class="ad-rail ad-r" data-keep="1" role="region" aria-label="Publicidade"></div>
<footer><div class="f1"><span class="fn">© 2026 RB Negócios Internacionais</span><span>Conteúdo educativo. Não substitui consultoria profissional.</span></div><nav aria-label="Informações legais"><a href="/privacidade.html">Política de privacidade</a><a href="/termos">Termos de uso</a><a href="#" id="rb-cookies">Preferências de cookies</a></nav><p class="f3">Incoterms® é marca registrada da Câmara de Comércio Internacional (ICC). Este site é independente e não tem vínculo com a ICC nem com os órgãos citados. As cotações e as regras vêm de fontes oficiais, indicadas em cada página.</p></footer>
<script src="/globo-mini.js" defer></script>
<script src="/traduzir.js"></script>
<script src="/anuncios.js"></script>
</body>
</html>
`;
}

function main() {
  const arts = [];
  if (fs.existsSync(SRC)) {
    for (const f of fs.readdirSync(SRC)) {
      if (!/\.md$/i.test(f)) continue;
      const slug = f.replace(/\.md$/i, '');
      if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) { console.warn('ignorado (nome inválido):', f); continue; }
      const { data, body } = parseFM(fs.readFileSync(path.join(SRC, f), 'utf8'));
      if (data.draft === true || data.rascunho === true) continue;
      const text = md.plain(body);
      arts.push({
        slug: slug,
        title: String(data.title || slug),
        date: String(data.date || '').slice(0, 10),
        time: /^\d{2}:\d{2}$/.test(String(data.time || '')) ? String(data.time) : '00:00',
        summary: String(data.summary || ''),
        tags: (Array.isArray(data.tags) ? data.tags : String(data.tags || '').split(',')).map((t) => String(t).trim()).filter(Boolean),
        text: text,
        min: Math.max(1, Math.round(text.split(/\s+/).length / 200)),
        html: md.render(body)
      });
    }
  }
  const key = (a) => a.date + ' ' + a.time;
  arts.sort((a, b) => (key(a) < key(b) ? 1 : key(a) > key(b) ? -1 : a.title.localeCompare(b.title)));
  fs.mkdirSync(path.join(OUT, 'publicacoes'), { recursive: true });
  for (const [i, a] of arts.entries()) {
    const d = path.join(OUT, 'publicacoes', a.slug);
    fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(d, 'index.html'), page(a, a.html, arts[i - 1], arts[i + 1]));
    // endereço antigo (/artigos/...) leva ao novo
    const old = path.join(OUT, 'artigos', a.slug);
    fs.mkdirSync(old, { recursive: true });
    const nu = SITE + '/publicacoes/' + a.slug + '/';
    fs.writeFileSync(path.join(old, 'index.html'), '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Redirecionando</title><meta name="robots" content="noindex"><link rel="canonical" href="' + nu + '"><meta http-equiv="refresh" content="0; url=/publicacoes/' + a.slug + '/"></head><body><p><a href="/publicacoes/' + a.slug + '/">Ir para a publicação</a></p></body></html>');
  }
  fs.writeFileSync(path.join(OUT, 'publicacoes', 'index.json'), JSON.stringify(arts.map((a) => ({ slug: a.slug, title: a.title, date: a.date, summary: a.summary, tags: a.tags, min: a.min, text: a.text.slice(0, 30000) }))));
  // imagens enviadas pelo painel
  const img = path.join(__dirname, 'imagens-artigos');
  if (fs.existsSync(img)) fs.cpSync(img, path.join(OUT, 'imagens-artigos'), { recursive: true });
  // painel
  const adm = path.join(__dirname, 'admin');
  if (fs.existsSync(adm)) fs.cpSync(adm, path.join(OUT, 'admin'), { recursive: true });
  // mapa do site e robots
  // cada página do site tem o seu endereço (cópia do index.html com roteamento por caminho)
  const spa = ['exportar', 'ncm', 'comex', 'cambio', 'containers', 'incoterms', 'horarios', 'publicacoes', 'sobre', 'termos', 'privacidade'];
  const home = path.join(OUT, 'index.html');
  for (let n = 2; n <= Math.ceil(arts.length / 10); n++) spa.push('publicacoes/pagina/' + n);
  const META = {
    '': ['RB Negócios Internacionais | Comércio exterior sem complicação', 'Conteúdo educativo sobre negócios internacionais: NCM, câmbio, Incoterms, tipos de containers e horários pelo mundo, com ferramentas interativas e dados oficiais.'],
    exportar: ['Exportar pela primeira vez: por onde começar | RB Negócios Internacionais', 'Passo a passo para exportar pela primeira vez: classificação NCM, mercado-alvo, requisitos, preço, pagamento, financiamento e operação, com dados oficiais do MDIC.'],
    ncm: ['NCM: entenda a Nomenclatura Comum do Mercosul | RB Negócios Internacionais', 'Entenda como funciona a NCM, o código de 8 dígitos que classifica mercadorias no comércio exterior, e como consultar alíquotas na fonte oficial.'],
    comex: ['Comex: ferramentas de comércio exterior | RB Negócios Internacionais', 'Ferramentas de comércio exterior: NCM, câmbio com cotações oficiais, tipos de containers e Incoterms.'],
    cambio: ['Câmbio: dólar, euro e peso com cotações oficiais | RB Negócios Internacionais', 'Cotações de dólar, euro e peso argentino com a PTAX do Banco Central, para quem exporta e importa.'],
    containers: ['Tipos de containers: medidas, volumes e cargas | RB Negócios Internacionais', 'Conheça os tipos de container marítimo, como 20 e 40 pés, dry, high cube e reefer, com medidas, volumes e cargas máximas.'],
    incoterms: ['Incoterms 2020: quem paga o quê e quem assume o risco | RB Negócios Internacionais', 'Os 11 Incoterms 2020 explicados de forma visual: como cada um divide custos, riscos e responsabilidades entre comprador e vendedor.'],
    horarios: ['Horários pelo mundo: globo de fusos | RB Negócios Internacionais', 'Globo interativo com a hora em cada parte do mundo, útil para combinar reuniões e prazos com parceiros internacionais.'],
    publicacoes: ['Publicações sobre comércio exterior | RB Negócios Internacionais', 'Notícias e análises de comércio exterior com fontes oficiais: exportação, importação, tarifas, cotas, frete e câmbio.'],
    sobre: ['Sobre e contato | RB Negócios Internacionais', 'Conheça o projeto RB Negócios Internacionais e fale com a gente pelo e-mail, Instagram ou LinkedIn.'],
    termos: ['Termos de uso | RB Negócios Internacionais', 'Termos de uso do site RB Negócios Internacionais.'],
    privacidade: ['Política de privacidade | RB Negócios Internacionais', 'Política de privacidade e cookies do site RB Negócios Internacionais, conforme a LGPD.']
  };
  const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const orgLd = JSON.stringify({ '@context': 'https://schema.org', '@graph': [{ '@type': 'Organization', name: 'RB Negócios Internacionais', url: SITE + '/', logo: SITE + '/logo.png', sameAs: ['https://www.linkedin.com/company/rbnegociosin', 'https://www.instagram.com/rb_negociosin'] }, { '@type': 'WebSite', name: 'RB Negócios Internacionais', url: SITE + '/', inLanguage: 'pt-BR' }] });
  const seo = (html, d) => {
    let key = d, m = META[d];
    if (!m && d.indexOf('publicacoes/pagina/') === 0) { const n = d.split('/').pop(); m = ['Publicações sobre comércio exterior, página ' + n + ' | RB Negócios Internacionais', META.publicacoes[1]]; }
    if (!m) return html;
    const url = SITE + '/' + (d ? d + '/' : '');
    let tags = '<link rel="canonical" href="' + url + '">\n<meta property="og:type" content="website">\n<meta property="og:site_name" content="RB Negócios Internacionais">\n<meta property="og:locale" content="pt_BR">\n<meta property="og:title" content="' + attr(m[0]) + '">\n<meta property="og:description" content="' + attr(m[1]) + '">\n<meta property="og:url" content="' + url + '">\n<meta property="og:image" content="' + SITE + '/logo.png">\n<meta name="twitter:card" content="summary">\n<meta name="twitter:title" content="' + attr(m[0]) + '">\n<meta name="twitter:description" content="' + attr(m[1]) + '">\n';
    if (d === '') tags += '<script type="application/ld+json">' + orgLd + '</script>\n';
    html = html.replace(/<title>[^<]*<\/title>/, '<title>' + attr(m[0]) + '</title>');
    html = html.replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="' + attr(m[1]) + '">');
    return html.replace('</title>', '</title>\n' + tags);
  };
  if (fs.existsSync(home)) {
    const raw = fs.readFileSync(home, 'utf8');
    spa.forEach((d) => { fs.mkdirSync(path.join(OUT, d), { recursive: true }); fs.writeFileSync(path.join(OUT, d, 'index.html'), seo(raw, d)); });
    fs.writeFileSync(home, seo(raw, ''));
  }
  const urls = [SITE + '/'].concat(spa.filter((d) => d !== 'privacidade' && d.indexOf('pagina/') < 0).map((d) => SITE + '/' + d + '/')).concat(arts.map((a) => SITE + '/publicacoes/' + a.slug + '/'));
  fs.writeFileSync(path.join(OUT, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.map((u) => '<url><loc>' + u + '</loc></url>').join('\n') + '\n</urlset>\n');
  if (!fs.existsSync(path.join(OUT, 'robots.txt'))) fs.writeFileSync(path.join(OUT, 'robots.txt'), 'User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ' + SITE + '/sitemap.xml\n');
  console.log(arts.length + ' artigo(s) gerado(s) em ' + OUT);
}
main();
