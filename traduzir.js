/* Tradução para o inglês com o Google Tradutor (widget de sites).
   O script do Google só é carregado depois que o visitante clica em "English"
   (ou se ele já escolheu inglês antes, escolha guardada no navegador em rb-lang). */
(function () {
  var KEY = 'rb-lang', loaded = false;
  function isOn() { try { return localStorage.getItem(KEY) === 'en'; } catch (e) { return false; } }
  function save(v) { try { if (v) localStorage.setItem(KEY, 'en'); else localStorage.removeItem(KEY); } catch (e) { } }
  function cookie(v) {
    var host = location.hostname, exp = v ? '' : ';expires=Thu, 01 Jan 1970 00:00:00 GMT', val = v ? '/pt/en' : '';
    document.cookie = 'googtrans=' + val + ';path=/' + exp;
    document.cookie = 'googtrans=' + val + ';path=/;domain=' + host + exp;
    document.cookie = 'googtrans=' + val + ';path=/;domain=.' + host + exp;
  }
  function load() {
    if (loaded) return; loaded = true;
    var box = document.createElement('div'); box.id = 'google_translate_element'; box.style.display = 'none'; box.setAttribute('translate', 'no');
    document.body.appendChild(box);
    window.rbGTInit = function () { new window.google.translate.TranslateElement({ pageLanguage: 'pt', includedLanguages: 'en', autoDisplay: false }, 'google_translate_element'); };
    var s = document.createElement('script'); s.async = true; s.src = 'https://translate.google.com/translate_a/element.js?cb=rbGTInit'; document.head.appendChild(s);
  }
  function label() { return isOn() ? 'Português' : 'English'; }
  function paint() {
    var b = document.getElementById('rb-lang'); if (b) { b.textContent = label(); b.setAttribute('aria-label', isOn() ? 'Voltar o site para o português' : 'Translate this site to English'); }
  }
  window.rbLang = {
    on: isOn, label: label,
    toggle: function (done) {
      if (isOn()) { save(false); cookie(false); location.reload(); return; }
      save(true); cookie(true); load(); paint(); if (done) done();
    }
  };
  function start() {
    var b = document.getElementById('rb-lang');
    if (b && !b.hasAttribute('data-h-click')) b.addEventListener('click', function () { window.rbLang.toggle(); });
    paint();
    if (isOn()) { cookie(true); load(); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
