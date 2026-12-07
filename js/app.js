/**
 * Punto de entrada: arma el catálogo, dibuja las secciones y conecta los módulos.
 * Orden de carga (ver index.html): data → core → ui → app.
 */
(function (CB) {
  "use strict";
  const { $, $$ } = CB.dom;
  const R = CB.render;
  const config = CB.data;

  const catalog = CB.catalog.buildCatalog(config);
  if (catalog.errors.length) console.warn("[Coffee Break] Revisar data/menu.js:\n" + catalog.errors.join("\n"));
  const { products } = catalog;

  /* ---------- Contenido dinámico ---------- */
  function renderSections() {
    const featured = config.featured.map(n => CB.catalog.findByName(products, n)).filter(Boolean);
    $("#featured").innerHTML = featured.map(R.featured).join("");
    $("#chips").insertAdjacentHTML("beforeend", catalog.categories.map(R.chip).join(""));
    $("#menuBody").innerHTML = catalog.categories.map(R.category).join("");
    $("#combosGrid").innerHTML = catalog.combos.map(R.combo).join("");
    $("#sorpresaList").innerHTML = catalog.sorpresa.map(R.sorpresaItem).join("");
    $("#gallery").innerHTML = config.gallery.map((f, i) => R.galleryItem(f, i, config.instagram)).join("");
    $("#productCount").dataset.count = String(products.size); // siempre igual a la carta real
  }

  /* ---------- Links externos ---------- */
  function wireLinks() {
    const hello = CB.order.whatsappUrl(config.whatsapp, "¡Hola Coffee Break! ☕ Quería hacer una consulta.");
    $$(".js-wa").forEach(a => { a.href = hello; a.target = "_blank"; a.rel = "noopener"; });
    $$(".js-ig").forEach(a => { a.href = config.instagram; });
    $$(".js-maps").forEach(a => { a.href = config.maps; });
  }

  /* ---------- Estado abierto / cerrado ---------- */
  function renderStatus() {
    const status = CB.schedule.getStatus(CB.schedule.argentinaClock(), config.hours);
    $$(".js-status").forEach(el => {
      el.classList.toggle("is-open", status.open);
      $("b", el).textContent = status.label;
    });
  }

  /* ---------- Si una imagen falla, mostrar el logo en su lugar ---------- */
  document.addEventListener("error", e => {
    const img = e.target;
    if (img.tagName !== "IMG" || img.dataset.fallback) return;
    img.dataset.fallback = "1";
    img.src = "img/coffee-break-logo.png";
    img.classList.add("is-fallback");
  }, true);

  /* ---------- Las fotos aparecen con un fundido suave cuando terminan de cargar ---------- */
  document.addEventListener("load", e => {
    if (e.target.tagName === "IMG") e.target.classList.add("is-ready");
  }, true);
  function markLoadedImages() {
    $$("img").forEach(img => { if (img.complete && img.naturalWidth) img.classList.add("is-ready"); });
  }

  /* ---------- Carrusel de destacados ---------- */
  function wireRail() {
    const rail = $("#featured");
    $$("[data-rail]").forEach(b => b.addEventListener("click", () => {
      rail.scrollBy({ left: Number(b.dataset.rail) * rail.clientWidth * 0.8, behavior: "smooth" });
    }));
  }

  /* ---------- Inicio ---------- */
  CB.effects.preloader();
  renderSections();
  markLoadedImages();
  wireLinks();
  renderStatus();
  setInterval(renderStatus, 60 * 1000);
  wireRail();

  let storage = null;
  try { storage = window.localStorage; } catch (e) { /* navegación privada o almacenamiento bloqueado */ }
  const cart = CB.cart.createCart({ products, storage });
  CB.orderUI.initOrderUI({ cart, products, config });
  CB.reservations.initReservations({ config });
  CB.nav.initNav();
  CB.menuFilter.initMenuFilter();

  CB.effects.splitTitles();
  CB.effects.observeReveals();
  CB.effects.tilt();
  CB.effects.parallax();
  CB.effects.ripples();
  CB.effects.scrollProgress();
  CB.waves.initWaves();

  /* Si se entra con un ancla (#menu, #combos…), ir a esa sección una vez dibujado todo */
  if (location.hash.length > 1) {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) requestAnimationFrame(() => { target.scrollIntoView(); requestAnimationFrame(CB.effects.revealVisible); });
  }
  window.addEventListener("load", () => CB.effects.revealVisible(), { once: true });
})(window.CoffeeBreak = window.CoffeeBreak || {});
