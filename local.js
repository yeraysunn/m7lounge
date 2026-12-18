/* BORRADOR — portada (vídeo) y recorrido rótulo → barra */
(function () {
  "use strict";
  var quiet = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var seg = function (p, a, b) { return clamp((p - a) / (b - a)); };
  var mix = function (a, b, t) { return a + (b - a) * t; };
  var io = function (t) { return t * t * (3 - 2 * t); };

  /* El vídeo se para cuando no se ve */
  var hero = document.querySelector("[data-hero]");
  if (hero && quiet) { hero.removeAttribute("autoplay"); hero.pause(); }
  else if (hero) new IntersectionObserver(function (e) {
    if (e[e.length - 1].isIntersecting) { var p = hero.play(); if (p) p.catch(function () {}); } else hero.pause();
  }).observe(hero);

  /* Lista: la foto cambia con lo que señalas */
  var pide = document.querySelector("[data-pide]");
  if (pide) {
    var filas = [].slice.call(pide.querySelectorAll(".pide__l a")), fotos = pide.querySelectorAll(".pide__foto img");
    filas.forEach(function (a, i) {
      var pon = function () { filas.forEach(function (b, k) { b.classList.toggle("is-on", k === i); fotos[k].classList.toggle("is-on", k === i); }); };
      a.addEventListener("pointerenter", pon); a.addEventListener("focus", pon);
    });
  }

  /* Carné del M7 Club: se inclina con el ratón */
  var cn = document.querySelector("[data-carnet]");
  if (cn && matchMedia("(hover:hover)").matches && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
    var cc = cn.firstElementChild;
    addEventListener("pointermove", function (e) {
      var r = cn.getBoundingClientRect(), x = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / r.width)), y = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / r.height / 1.5));
      cc.style.setProperty("--ry", (x * 16).toFixed(1) + "deg"); cc.style.setProperty("--rx", (-y * 12).toFixed(1) + "deg"); cc.style.setProperty("--lx", (x * 45).toFixed(1) + "%");
    }, { passive: true });
  }

  var walk = document.querySelector("[data-walk]");
  if (!walk || quiet) return;
  walk.classList.add("is-live");
  var S = {};
  ["rotulo", "barra"].forEach(function (k) {
    var el = walk.querySelector('[data-sc="' + k + '"]');
    S[k] = { el: el, cam: el.querySelector("[data-cam]"), txt: el.querySelector("[data-txt]") };
  });
  var sign = walk.querySelector("[data-sign]");
  /* El aro se inclina hacia la opción que señalas */
  [].forEach.call(walk.querySelectorAll("[data-giro]"), function (a) {
    a.addEventListener("pointerenter", function () { sign.style.rotate = (+a.dataset.giro * 4) + "deg"; });
    a.addEventListener("pointerleave", function () { sign.style.rotate = "0deg"; });
  });
  function text(s, o, y) {
    s.txt.style.opacity = o.toFixed(3);
    s.txt.style.transform = "translate3d(0," + y.toFixed(1) + "px,0)";
    s.txt.style.visibility = o < 0.02 ? "hidden" : "visible";
  }
  /* p: 0 asoma por abajo · 1 ha terminado */
  function draw(p) {
    var d = io(seg(p, 0.56, 0.86));
    S.rotulo.el.classList.toggle("is-on", d < 1);
    sign.style.transform = "scale(" + mix(0.84, 1.04, seg(p, 0.1, 0.6)) + ")";
    if (p > 0.24) sign.classList.add("is-lit"); else if (p < 0.12) sign.classList.remove("is-lit");
    text(S.rotulo, seg(p, 0.3, 0.38), 0);
    S.rotulo.el.style.transform = "translate3d(0," + (-100 * d).toFixed(2) + "%,0)";
    S.barra.el.classList.toggle("is-on", d > 0);
    S.barra.el.style.transform = "translate3d(0," + (100 * (1 - d)).toFixed(2) + "%,0)";
    S.barra.cam.style.transform = "scale(" + mix(1.18, 1.02, d) + ")";
    text(S.barra, seg(p, 0.76, 0.9), 46 * (1 - seg(p, 0.76, 0.92)));
  }
  function target() { var r = walk.getBoundingClientRect(); return clamp((innerHeight - r.top) / r.height); }
  var now = target(), raf = 0;
  function tick() {
    var to = target(), dif = to - now;
    now = Math.abs(dif) < 0.0004 ? to : now + dif * 0.14;
    draw(now);
    raf = now === to ? 0 : requestAnimationFrame(tick);
  }
  function wake() { if (!raf) raf = requestAnimationFrame(tick); }
  addEventListener("scroll", wake, { passive: true });
  addEventListener("resize", wake);
  draw(now);
})();

/* Fútbol: lista de partidos → tele de la cueva. El plano de la pantalla se ajusta a las 4 esquinas de la foto */
(function () {
  var s = document.querySelector("[data-fut]"); if (!s) return;
  var tele = s.querySelector("[data-tele]"), pan = s.querySelector("[data-tele-s]"), c = s.querySelector("[data-tele-c]"), lista = s.querySelector("[data-fut-l]");
  var Q = [[89, 124], [536, 74.5], [537, 357], [90, 388]].map(function (p) { return [p[0] / 908, p[1] / 706]; });
  function plano() {
    var W = tele.clientWidth, H = tele.clientHeight, w = 800, h = 450, p = Q.map(function (q) { return [q[0] * W, q[1] * H]; });
    var x0 = p[0][0], y0 = p[0][1], x1 = p[1][0], y1 = p[1][1], x2 = p[2][0], y2 = p[2][1], x3 = p[3][0], y3 = p[3][1];
    var dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3, d = dx1 * dy2 - dx2 * dy1;
    var g = (sx * dy2 - dx2 * sy) / d, k = (dx1 * sy - sx * dy1) / d;
    pan.style.transform = "matrix3d(" + [(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + k * x3) / h, (y3 - y0 + k * y3) / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].join() + ")";
  }
  plano(); tele.classList.add("is-on"); addEventListener("resize", plano);
  if ("ResizeObserver" in window) new ResizeObserver(plano).observe(tele);
  /* fuera los ya jugados (2 h 15 min después de empezar; diciembre = UTC+1) */
  [].slice.call(lista.children).forEach(function (li) { if (Date.now() > Date.parse(li.firstElementChild.getAttribute("data-p") + ":00+01:00") + 8100000) li.remove(); });
  var bs = [].slice.call(lista.querySelectorAll("button"));
  function pinta(html) { c.innerHTML = html; c.classList.remove("entra"); void c.offsetWidth; c.classList.add("entra"); }
  function elige(b) {
    bs.forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
    var e = b.querySelectorAll("img"), n = b.querySelector("b").textContent, dia = b.getAttribute("data-dia"), h = b.querySelector(".fut__h").textContent;
    pinta("<p>" + dia + "</p>" + '<img src="' + e[0].getAttribute("src") + '" alt=""><b>' + h + '</b><img src="' + e[1].getAttribute("src") + '" alt=""><p>' + n + "</p>");
    s.querySelectorAll("[data-wa]").forEach(function (a) {
      a.href = "https://wa.me/" + a.getAttribute("data-wa") + "?text=" + encodeURIComponent("Hola, quiero reservar una mesa en " + a.getAttribute("data-local") + " para ver el " + n + " (" + dia.toLowerCase() + ", " + h + ")");
    });
  }
  if (!bs.length) { lista.remove(); pinta('<p class="tele__v">Fútbol en directo</p>'); return; }
  bs.forEach(function (b) { b.addEventListener("click", function () { elige(b); }); });
  elige(bs[0]);
})();

/* carta.html#shishas, #cocteles, #combinados…: abre esa categoría */
(function () {
  var t = document.querySelector("[data-tabs]"); if (!t) return;
  function slug(x) { return x.toLowerCase().normalize("NFD").replace(/[^a-z ]/g, "").split(" ")[0]; }
  function ve() {
    var h = location.hash.slice(1); if (!h) return;
    [].forEach.call(t.querySelectorAll(".tab"), function (b) {
      if (slug(b.getAttribute("data-k")) !== h) return;
      b.click(); var m = document.getElementById("carta"); if (m) scrollTo({ top: m.getBoundingClientRect().top + scrollY - 90, behavior: "auto" });
    });
  }
  ve(); addEventListener("hashchange", ve);
})();

/* Menú: la lámpara baja sobre el apartado que miras y vuelve al de la página */
(function () {
  var n = document.querySelector(".nav__links"); if (!n) return;
  var l = document.createElement("span"), as = [].slice.call(n.querySelectorAll("a")), act = n.querySelector(".is-active"), ult = null;
  l.className = "lamp"; l.setAttribute("aria-hidden", "true");
  l.innerHTML = '<i><svg viewBox="0 0 34 17"><path d="M15 0h4v4h-4z" fill="#8a6a35"/><path d="M14 4h6c1.500 3.500 6 6 14 9v1.500H0V13c8-3 12.500-5.500 14-9z" fill="var(--gold)"/><ellipse cx="17" cy="14.800" rx="8" ry="2.200" fill="#fff6dd"/></svg></i>';
  n.appendChild(l);
  function ve(a) {
    as.forEach(function (x) { x.classList.toggle("is-luz", x === a); });
    if (!a) { l.classList.remove("is-on"); ult = null; return; }
    if (!l.classList.contains("is-on")) { l.style.transitionProperty = "translate,opacity"; }
    l.style.left = a.offsetLeft + a.offsetWidth / 2 + "px"; void l.offsetWidth; l.style.transitionProperty = "";
    l.classList.add("is-on");
    if (ult !== a) { l.classList.remove("mueve"); void l.offsetWidth; l.classList.add("mueve"); ult = a; }
  }
  as.forEach(function (a) { a.addEventListener("pointerenter", function () { ve(a); }); a.addEventListener("focus", function () { ve(a); }); });
  n.addEventListener("pointerleave", function () { ve(act); }); n.addEventListener("focusout", function () { ve(act); });
  function re() { if (act) ve(act); }
  re(); addEventListener("resize", re); if (document.fonts && document.fonts.ready) document.fonts.ready.then(re);
})();

/* Teléfono de la cabecera: se cierra al tocar fuera o con Escape */
(function () {
  var t = document.querySelector("[data-tel]"); if (!t) return;
  document.addEventListener("click", function (e) { if (t.open && !t.contains(e.target)) t.open = false; });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") t.open = false; });
})();
