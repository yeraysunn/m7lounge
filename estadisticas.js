/* Estadísticas de M7 sin cookies: cuenta visitas y clics importantes (reservar, WhatsApp, llamar, cómo llegar, carta, M7 Club).
   No usa cookies ni localStorage. Los datos se guardan en la base de datos de Cloudflare (D1 «m7lounge»). */
(function () {
  if (window.M7_STATS || navigator.webdriver || !/m7lounge\.com$|\.pages\.dev$/.test(location.hostname)) return;
  function enviar(e, l) {
    try {
      var q = new URLSearchParams(location.search);
      var d = JSON.stringify({ p: location.pathname, r: document.referrer, u: q.get('utm_source') || '', e: e || 'vista', l: l || '' });
      if (!(navigator.sendBeacon && navigator.sendBeacon('/api/visita', new Blob([d], { type: 'application/json' })))) {
        fetch('/api/visita', { method: 'POST', body: d, keepalive: true, headers: { 'content-type': 'application/json' } });
      }
    } catch (x) {}
  }
  window.M7_STATS = { evento: enviar };
  enviar();

  var SALOU = /682078809|Salou/i, TGN = /656997896|Tarragona/i;
  function localDe(h) { return SALOU.test(h) ? 'Salou' : TGN.test(h) ? 'Tarragona' : ''; }
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest && ev.target.closest('a[href],button[data-reserve]');
    if (!t) return;
    if (t.matches('button[data-reserve]')) return enviar('reservar');
    var h = t.getAttribute('href') || '', h2 = decodeURIComponent(h);
    var e = /^tel:/.test(h) ? 'llamar'
      : /wa\.me|whatsapp/i.test(h) ? 'whatsapp'
      : /google\.[^/]+\/maps|maps\.apple|goo\.gl\/maps/i.test(h) ? 'como_llegar'
      : /(^|\/)reservas(\.html)?($|[?#])/.test(h) ? 'reservar'
      : /(^|\/)carta(\.html)?($|[?#])/.test(h) ? 'carta'
      : /kivly\.store/i.test(h) ? 'club'
      : /instagram\.com/i.test(h) ? 'instagram'
      : null;
    if (e) enviar(e, localDe(h2));
  }, true);
})();
