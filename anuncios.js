/* Anúncios (Google AdSense) e aviso de cookies das páginas de artigo.
   Nada do Google é carregado antes de o visitante tocar em "Aceitar". */
(function () {
  var CLIENT = 'ca-pub-8557406862877611', SLOT = '1511404394';
  function consent() { try { return localStorage.getItem('rb-consent') || ''; } catch (e) { return ''; } }
  function loadAds() {
    if (window.rbAdsLoaded) return; window.rbAdsLoaded = true;
    var a = document.createElement('script'); a.async = true; a.crossOrigin = 'anonymous';
    a.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + CLIENT; document.head.appendChild(a);
  }
  function mount(box) {
    if (consent() !== 'ads-accepted' || box.getAttribute('data-ad') === '1' || !box.offsetWidth) return;
    loadAds(); box.setAttribute('data-ad', '1');
    var ins = document.createElement('ins'); ins.className = 'adsbygoogle'; ins.style.display = 'block';
    ins.setAttribute('data-ad-client', CLIENT); ins.setAttribute('data-ad-slot', SLOT); ins.setAttribute('data-ad-format', 'auto'); ins.setAttribute('data-full-width-responsive', 'true');
    box.appendChild(ins);
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) { }
  }
  function mountAll() { Array.prototype.forEach.call(document.querySelectorAll('[data-keep]'), mount); }
  function save(v) { try { localStorage.setItem('rb-consent', v); } catch (e) { } var b = document.getElementById('rb-banner'); if (b) b.remove(); mountAll(); }
  function banner() {
    if (document.getElementById('rb-banner')) return;
    var d = document.createElement('div'); d.id = 'rb-banner'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Preferências de cookies');
    d.style.cssText = 'position:fixed;left:16px;right:16px;bottom:16px;z-index:50;max-width:760px;margin:0 auto;padding:22px 24px;background:#fff;border:2px solid #0E2238;border-radius:18px;box-shadow:0 16px 40px rgba(14,34,56,.25);display:flex;flex-direction:column;gap:14px;font-family:Inter,system-ui,sans-serif';
    d.innerHTML = '<strong style="font-family:Newsreader,Georgia,serif;font-weight:500;font-size:22px;line-height:1.2">Sua privacidade</strong><p style="margin:0;font-size:15px;line-height:1.6;color:#46586B">Se você aceitar, este site exibe anúncios do Google AdSense, que usa cookies e dados como o endereço IP. Se recusar, os anúncios não são carregados e o site funciona do mesmo jeito. Guardamos no seu navegador apenas esta escolha. As fontes vêm do Google Fonts, que recebe o seu endereço IP.</p><div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center"></div>';
    var row = d.lastChild;
    function btn(t, bg, fg, fn) { var b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.style.cssText = 'padding:12px 24px;border-radius:999px;font:inherit;font-size:15px;font-weight:600;cursor:pointer;border:2px solid #0E2238;background:' + bg + ';color:' + fg; b.addEventListener('click', fn); row.appendChild(b); }
    btn('Recusar opcionais', '#fff', '#0E2238', function () { save('rejected'); });
    btn('Aceitar', '#0E2238', '#F7F4EE', function () { save('ads-accepted'); });
    var a = document.createElement('a'); a.href = '/privacidade.html'; a.textContent = 'Ler a política de privacidade'; a.style.cssText = 'font-size:15px;font-weight:600;color:#0E2238'; row.appendChild(a);
    document.body.appendChild(d);
  }
  function start() {
    var c = document.getElementById('rb-cookies'); if (c) c.addEventListener('click', function (e) { e.preventDefault(); banner(); });
    if (!/^(ads-accepted|rejected)$/.test(consent())) banner();
    mountAll(); window.addEventListener('resize', mountAll);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
