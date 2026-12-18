/* NAVIDAD — título 3D que sigue al ratón y globo que sube con el scroll */
(function () {
  "use strict";
  var quiet = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var nv = document.querySelector("[data-navi]");
  if (quiet) return;

  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var seg = function (p, a, b) { return clamp((p - a) / (b - a), 0, 1); };
  var out = function (t) { return 1 - Math.pow(1 - t, 3); };

  /* Título: se gira hacia el ratón y se aleja al bajar */
  var t3 = document.querySelector("[data-t3d] .t3d__g"), vista = false, mx = 0, my = 0, cx = 0, cy = 0, listo = false;
  if (t3) {
    setTimeout(function () { t3.style.animation = "none"; listo = true; }, 1800);
    new IntersectionObserver(function (e) { vista = e[e.length - 1].isIntersecting; if (vista) wake(); }).observe(t3.parentNode);
    addEventListener("pointermove", function (e) { if (e.pointerType === "touch") return; mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });
  }
  function titulo(t) {
    if (!listo) return;
    cx += (mx - cx) * 0.07; cy += (my - cy) * 0.07;
    var s = clamp(scrollY / innerHeight, 0, 1);
    t3.style.transform = "translate3d(" + (cx * -16).toFixed(1) + "px," + (s * 90).toFixed(1) + "px," + (-s * 320).toFixed(1) + "px) rotateY(" + (cx * 15).toFixed(2) + "deg) rotateX(" + (cy * -9 + s * 16).toFixed(2) + "deg)";
  }

  /* Escena */
  var tit, senal, cartel, poste, garco, golpe = 0, esc, globo, arcos, fotos, letras, arcs, now = -1;
  if (nv) {
    nv.classList.add("is-live");
    esc = nv.querySelector(".navi__esc"); globo = nv.querySelector(".navi__globo"); arcos = nv.querySelector(".navi__arcos");
    arcs = [].slice.call(nv.querySelectorAll(".arco")); fotos = arcs.map(function (a) { return a.querySelector("img"); });
    letras = [].slice.call(nv.querySelectorAll("h2 b")); tit = nv.querySelector("h2"); senal = nv.querySelector(".senal"); garco = nv.querySelector(".gui--arco"); cartel = nv.querySelector(".cartel"); poste = nv.querySelector(".poste");
  }
  if (nv) senal.addEventListener("pointerenter", function () { golpe = 1; });
  var enEscena = false;
  if (nv) new IntersectionObserver(function (e) { enEscena = e[e.length - 1].isIntersecting; if (enEscena) wake(); }).observe(nv);
  function escena(t) {
    var r = nv.getBoundingClientRect(), H = esc.clientHeight, W = innerWidth, movil = W <= 820;
    var to = clamp((H - r.top) / r.height, 0, 1);            /* 0 asoma · 1 ha pasado */
    now = now < 0 ? to : now + (to - now) * 0.13;
    var ent = seg(now, 0.1, 0.42);
    letras.forEach(function (b, i) { b.style.transform = "translate3d(0," + (110 * (1 - out(seg(ent, 0.35 + i * 0.15, 0.85 + i * 0.15)))).toFixed(1) + "%,0)"; });
    arcs.forEach(function (a, i) {
      var q = out(seg(ent, i * 0.14, 0.7 + i * 0.14));
      a.style.clipPath = "inset(" + (100 * (1 - q)).toFixed(1) + "% 0 0 0 round 999px 999px 0 0)";
      fotos[i].style.transform = "translate3d(0," + (7 - 14 * now).toFixed(2) + "%,0) scale(" + (1.16 - 0.14 * q).toFixed(3) + ")";
    });
    /* Móvil: la escena es más alta que la pantalla; el título se desvanece al pasar bajo la barra */
    var et = esc.getBoundingClientRect().top;
    tit.style.opacity = movil ? clamp(1 + et / (W * 0.4), 0, 1).toFixed(3) : "";
    arcos.style.transform = movil ? "translate3d(" + (-(arcos.scrollWidth - W + 2 * 20) * seg(now, 0.42, 0.9)).toFixed(1) + "px,0,0)" : "none";
    /* La señal brota del suelo, se pasa un poco y se queda; tiembla cuando pasa Papá Noel o la tocas */
    var sp = seg(now, 0.3, 0.46), re = sp === 0 ? 0 : sp === 1 ? 1 : 1 - Math.pow(2, -9 * sp) * Math.cos(sp * 12);
    golpe *= 0.955;
    var cerca = Math.max(0, 1 - Math.abs(now - 0.58) / 0.1);
    senal.style.transform = "translate3d(0," + ((1 - re) * 112).toFixed(1) + "%,0) rotate(" + (Math.sin(t * 0.0012) * 0.8 + Math.sin(t * 0.011) * cerca * 1.6 + Math.sin(t * 0.02) * golpe * 9).toFixed(2) + "deg)";
    var cp = seg(now, 0.2, 0.4), ce = cp === 1 ? 1 : 1 - Math.pow(2, -8 * cp) * Math.cos(cp * 9);
    poste.style.transform = "translate3d(-50%," + (-(1 - ce) * 118).toFixed(1) + "%,0) rotate(" + (Math.sin(t * 0.0008) * 0.35).toFixed(2) + "deg)";
    cartel.style.transform = "translate3d(0," + (-(1 - ce) * (movil ? 520 : 330)).toFixed(1) + "px,0) rotate(" + (Math.sin(t * 0.0009) * 1.5 + 1.2).toFixed(2) + "deg)";
    garco.style.opacity = seg(ent, 0.6, 0.95).toFixed(3);
    var hg = globo.offsetHeight, s = seg(now, 0.24, 0.94);
    var y = (H + 30) + (-hg - H - 60) * s, x = Math.sin(t * 0.0007) * 14 + Math.sin(s * 5.2) * W * (movil ? 0.07 : 0.035);
    globo.style.transform = "translate3d(" + x.toFixed(1) + "px," + (y + Math.sin(t * 0.0011) * 9).toFixed(1) + "px,0) rotate(" + (Math.sin(t * 0.0009) * 2.4).toFixed(2) + "deg)";
  }

  var raf = 0;
  function tick(t) {
    if (vista) titulo(t);
    if (enEscena) escena(t);
    raf = vista || enEscena ? requestAnimationFrame(tick) : 0;
  }
  function wake() { if (!raf) raf = requestAnimationFrame(tick); }
  if (nv) escena(0);
  wake();
})();

/* Sorteo: al llegar, el regalo tiembla y se abre; se puede cerrar y volver a abrir */
(function () {
  var s = document.querySelector("[data-sorteo]"); if (!s) return;
  var r = s.querySelector("[data-regalo]"), l = s.querySelector(".sorteo__l"), quieto = matchMedia("(prefers-reduced-motion:reduce)").matches, t;
  function pon(o) {
    if (o && l.classList.contains("is-wait")) {   // cada premio sale del regalo y se queda en su fila
      var a = r.getBoundingClientRect();
      [].forEach.call(l.children, function (li) {
        var c = li.lastElementChild, b = li.getBoundingClientRect();
        c.style.setProperty("--dx", (a.left + a.width * 0.52 - (b.right - c.offsetWidth / 2)).toFixed(0) + "px"); c.style.setProperty("--dy", (a.top + a.height * 0.45 - (b.top + b.height / 2)).toFixed(0) + "px");
      });
      l.offsetWidth; requestAnimationFrame(function () { l.classList.remove("is-wait"); });
    }
    r.classList.toggle("is-open", o);
    r.setAttribute("aria-expanded", o); r.setAttribute("aria-label", o ? "Cerrar el regalo" : "Abrir el regalo");
  }
  function abre() { r.classList.add("is-shake"); clearTimeout(t); t = setTimeout(function () { r.classList.remove("is-shake"); pon(true); }, quieto ? 0 : 740); }
  if (quieto || !("IntersectionObserver" in window)) pon(true);
  else {
    l.classList.add("is-wait");
    var io = new IntersectionObserver(function (e) { if (e.some(function (x) { return x.isIntersecting; })) { io.disconnect(); abre(); } }, { threshold: 0.3 });
    io.observe(r); io.observe(l);
  }
  r.addEventListener("click", function () { if (r.classList.contains("is-open")) { clearTimeout(t); pon(false); } else abre(); });
})();

/* Aviso de la cabecera → Navidad en M7, con la escena ya montada; el post se abre en grande */
(function () {
  var av = document.querySelector("[data-aviso]"), nv = document.querySelector("[data-navi]"), c = document.querySelector("[data-cartel]"), d = document.querySelector("[data-post]");
  if (av && nv) av.addEventListener("click", function (e) {
    e.preventDefault();
    var quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;
    scrollTo({ top: nv.getBoundingClientRect().top + scrollY + Math.max(0, nv.offsetHeight - innerHeight) * (innerWidth <= 820 ? 0.82 : 0.66), behavior: quieto ? "auto" : "smooth" });
  });
  if (c && d && d.showModal) {
    c.addEventListener("click", function () { d.showModal(); });
    d.addEventListener("click", function (e) { if (e.target === d || e.target.closest("[data-post-x],[data-post-ir]")) d.close(); });
  }
})();
