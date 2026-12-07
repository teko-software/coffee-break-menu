/**
 * Plantillas HTML de la interfaz. Todo texto de datos pasa por escapeHtml.
 * Cada tarjeta tiene dos botones reales: uno que abre el detalle (cubre la tarjeta)
 * y otro que agrega directo al pedido. Así no hay botones anidados.
 */
(function (CB) {
  "use strict";
  const { money, escapeHtml: esc, slug } = CB.utils;

  const IMG_DIR = "img/";
  const icon = (name, cls = "") => `<svg class="icon ${cls}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;

  function image(file, alt, { eager = false, cls = "" } = {}) {
    return `<img class="${cls}" src="${IMG_DIR}${esc(file)}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  }

  function badge(tag) {
    if (!tag) return "";
    return `<span class="badge badge--${slug(tag)}">${esc(tag)}</span>`;
  }

  const addButton = (p, extra = "") =>
    `<button type="button" class="add ${extra}" data-add="${p.id}" aria-label="Agregar ${esc(p.name)} al pedido">${icon("plus")}</button>`;

  const openButton = p =>
    `<button type="button" class="stretched" data-open="${p.id}" aria-label="Ver detalle de ${esc(p.name)}, ${money(p.price)}"></button>`;

  const searchKey = p => slug(`${p.name} ${p.desc} ${p.tag}`);

  function featured(p, i) {
    return `
      <article class="feat" style="--i:${i}" data-tilt>
        ${image(p.img, p.name)}
        <span class="feat__glare" aria-hidden="true"></span>
        ${badge(p.tag)}
        ${openButton(p)}
        <div class="feat__body">
          <div><h3>${esc(p.name)}</h3><span class="feat__price">${money(p.price)}</span></div>
          ${addButton(p)}
        </div>
      </article>`;
  }

  function card(p, i) {
    return `
      <article class="card" style="--i:${i % 8}" data-search="${searchKey(p)}">
        <div class="card__img">${image(p.img, p.name)}${badge(p.tag)}</div>
        ${openButton(p)}
        <div class="card__body">
          <div>
            <h4>${esc(p.name)}</h4>
            ${p.desc ? `<p>${esc(p.desc)}</p>` : ""}
            <span class="price">${money(p.price)}</span>
          </div>
          ${addButton(p)}
        </div>
      </article>`;
  }

  /** Listas largas: cuántas filas se ven antes de "Ver más" (no se esconde si sobraría solo una) */
  const COLLAPSE_LIMIT = 6;
  function visibleRowCount(total, limit = COLLAPSE_LIMIT) {
    return total > limit + 1 ? limit : total;
  }

  function row(p, i, visible = Infinity) {
    const extra = i >= visible;
    return `
      <div class="row${extra ? " row--extra" : ""}" style="--i:${extra ? i - visible : i % 10}" data-search="${searchKey(p)}">
        ${openButton(p)}
        <div class="row__txt">
          <h4>${esc(p.name)}${p.tag ? `<small>${esc(p.tag)}</small>` : ""}</h4>
          ${p.desc ? `<p>${esc(p.desc)}</p>` : ""}
        </div>
        <span class="row__dots" aria-hidden="true"></span>
        <span class="price">${money(p.price)}</span>
        ${addButton(p)}
      </div>`;
  }

  function list(cat, rows) {
    const visible = visibleRowCount(rows.length);
    const hidden = rows.length - visible;
    const listId = `list-${cat.id}`;
    return `
      <div class="list stagger${hidden ? " is-collapsed" : ""}" id="${listId}">${rows.map((p, i) => row(p, i, visible)).join("")}</div>
      ${hidden ? `
      <div class="more">
        <button type="button" class="more__btn" data-more="${listId}" data-hidden="${hidden}" aria-expanded="false" aria-controls="${listId}">
          <span class="more__txt">Ver ${hidden} opciones más</span>${icon("chev", "more__icon")}
        </button>
      </div>` : ""}`;
  }

  function category(cat) {
    const withImg = cat.products.filter(p => p.img);
    const noImg = cat.products.filter(p => !p.img);
    return `
      <section class="cat" id="cat-${cat.id}" data-cat="${cat.id}" aria-labelledby="h-${cat.id}">
        <div class="cat__head reveal">
          <span class="cat__num" aria-hidden="true">${String(cat.index + 1).padStart(2, "0")}</span>
          <h3 id="h-${cat.id}">${esc(cat.name)}</h3>
          <p>${esc(cat.tagline)}</p>
        </div>
        ${withImg.length ? `<div class="cards stagger">${withImg.map(card).join("")}</div>` : ""}
        ${noImg.length ? list(cat, noImg) : ""}
      </section>`;
  }

  const chip = (cat, i) =>
    `<button type="button" class="chip${i ? "" : " is-active"}" data-cat="${cat.id}" aria-controls="cat-${cat.id}">${esc(cat.name)}</button>`;

  function combo(p, i) {
    return `
      <article class="combo" style="--i:${i}">
        <div class="combo__img">${image(p.img, p.name)}</div>
        ${openButton(p)}
        <div class="combo__body">
          <span class="combo__n">${esc(p.name.toUpperCase())}</span>
          <ul>${p.includes.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
          <div class="combo__foot"><b>${money(p.price)}</b>${addButton(p)}</div>
        </div>
      </article>`;
  }

  function sorpresaItem(p, i) {
    return `
      <li style="--i:${i}">
        ${openButton(p)}
        <h4>${esc(p.name)}</h4><b>${money(p.price)}</b>${addButton(p)}
      </li>`;
  }

  function galleryItem(file, i, href) {
    return `<a href="${esc(href)}" target="_blank" rel="noopener" style="--i:${i}" aria-label="Ver publicación en Instagram (se abre en otra pestaña)">${image(file, "Foto de Coffee Break en Instagram")}${icon("instagram", "gallery__ig")}</a>`;
  }

  function cartLine(line, index, p) {
    const media = p.img ? image(p.img, "") : `<img class="mono" src="img/coffee-break-logo.png" alt="">`;
    return `
      <li class="ci" data-index="${index}">
        <div class="ci__img">${media}</div>
        <div class="ci__txt"><h4>${esc(p.name)}</h4><small>${money(p.price)} c/u${line.note ? " · " + esc(line.note) : ""}</small></div>
        <div class="ci__right">
          <b>${money(p.price * line.qty)}</b>
          <div class="qty qty--sm" role="group" aria-label="Cantidad de ${esc(p.name)}">
            <button type="button" data-line="${index}" data-delta="-1" aria-label="Quitar uno">${icon(line.qty === 1 ? "trash" : "minus")}</button>
            <output aria-live="polite">${line.qty}</output>
            <button type="button" data-line="${index}" data-delta="1" aria-label="Sumar uno">${icon("plus")}</button>
          </div>
        </div>
      </li>`;
  }

  CB.render = Object.freeze({ COLLAPSE_LIMIT, visibleRowCount, icon, image, featured, category, chip, combo, sorpresaItem, galleryItem, cartLine });
})(window.CoffeeBreak = window.CoffeeBreak || {});
