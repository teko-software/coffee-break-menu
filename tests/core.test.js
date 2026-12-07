/* Tests de la lógica del núcleo: utils, catálogo, carrito, mensaje de pedido y horario */
(function (CB) {
  "use strict";
  const { money, slug, escapeHtml, clamp } = CB.utils;

  /* ---------- utils ---------- */
  describe("utils", () => {
    test("money formatea con punto de miles", () => {
      assert.equal(money(12223), "$12.223");
      assert.equal(money(889), "$889");
      assert.equal(money(1000000), "$1.000.000");
      assert.equal(money(0), "$0");
    });
    test("money redondea y maneja negativos y valores inválidos", () => {
      assert.equal(money(2788.9), "$2.789");
      assert.equal(money(-2789), "-$2.789");
      assert.equal(money("abc"), "$0");
    });
    test("slug quita acentos y símbolos", () => {
      assert.equal(slug("Café Bombón"), "cafe-bombon");
      assert.equal(slug("Croissant de J&Q"), "croissant-de-j-q");
      assert.equal(slug("  Mocha / Vienés  "), "mocha-vienes");
    });
    test("escapeHtml neutraliza HTML", () => {
      assert.equal(escapeHtml(`<img src=x onerror="a">`), "&lt;img src=x onerror=&quot;a&quot;&gt;");
      assert.equal(escapeHtml("Café & 'té'"), "Café &amp; &#39;té&#39;");
    });
    test("clamp limita al rango", () => {
      assert.equal(clamp(25, 1, 20), 20);
      assert.equal(clamp(-3, 1, 20), 1);
      assert.equal(clamp(7, 1, 20), 7);
    });
  });

  /* ---------- catálogo ---------- */
  describe("catálogo", () => {
    const catalog = CB.catalog.buildCatalog(CB.data);

    test("los datos reales del menú no tienen errores", () => {
      assert.deepEqual(catalog.errors, []);
    });
    test("incluye todas las categorías, combos y sorpresa", () => {
      assert.equal(catalog.categories.length, 7);
      assert.equal(catalog.combos.length, 5);
      assert.equal(catalog.sorpresa.length, 8);
      const inCategories = CB.data.categories.reduce((n, c) => n + c.items.length, 0);
      assert.equal(catalog.products.size, inCategories + CB.data.combos.length + CB.data.sorpresa.length);
    });
    test("todos los precios son enteros positivos", () => {
      for (const p of catalog.products.values()) assert.ok(Number.isInteger(p.price) && p.price > 0, `${p.name}: ${p.price}`);
    });
    test("todos los destacados existen en el menú", () => {
      CB.data.featured.forEach(n => assert.ok(CB.catalog.findByName(catalog.products, n), `Falta destacado: ${n}`));
    });
    test("detecta ítems inválidos y duplicados", () => {
      const bad = CB.catalog.buildCatalog({ categories: [{ id: "x", name: "X", items: [["", 100], ["Algo", -5], ["Café", 100], ["Café", 200]] }] });
      assert.equal(bad.products.size, 1);
      assert.equal(bad.errors.length, 3);
    });
  });

  /* ---------- carrito ---------- */
  describe("carrito", () => {
    const products = new Map([
      ["a", { id: "a", name: "Latte", price: 10000 }],
      ["b", { id: "b", name: "Roll", price: 3556 }]
    ]);
    const fakeStorage = () => {
      const mem = {};
      return { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, mem };
    };

    test("agrega y suma cantidades del mismo producto", () => {
      const cart = CB.cart.createCart({ products });
      cart.add("a"); cart.add("a", 2);
      assert.equal(cart.lines.length, 1);
      assert.equal(cart.lines[0].qty, 3);
    });
    test("la misma bebida con otra aclaración es otra línea", () => {
      const cart = CB.cart.createCart({ products });
      cart.add("a", 1, "sin azúcar"); cart.add("a", 1, "");
      assert.equal(cart.lines.length, 2);
    });
    test("no permite productos inexistentes", () => {
      const cart = CB.cart.createCart({ products });
      assert.throws(() => cart.add("zzz"));
    });
    test("limita la cantidad máxima", () => {
      const cart = CB.cart.createCart({ products });
      cart.add("b", 99);
      assert.equal(cart.lines[0].qty, CB.cart.MAX_QTY);
    });
    test("setQty en 0 elimina la línea", () => {
      const cart = CB.cart.createCart({ products });
      cart.add("a"); cart.add("b");
      cart.setQty(0, 0);
      assert.deepEqual(cart.lines.map(l => l.id), ["b"]);
    });
    test("calcula el 10% en efectivo y nada en transferencia", () => {
      const cart = CB.cart.createCart({ products });
      cart.add("a", 2); cart.add("b", 2); // 20000 + 7112 = 27112
      assert.deepEqual(cart.totals({ payCash: true, cashDiscount: 0.1 }), { subtotal: 27112, discount: 2712, total: 24400, count: 4 });
      assert.deepEqual(cart.totals({ payCash: false, cashDiscount: 0.1 }), { subtotal: 27112, discount: 0, total: 27112, count: 4 });
    });
    test("el precio en efectivo coincide con los precios redondos del local", () => {
      const real = CB.catalog.buildCatalog(CB.data).products;
      const cashOf = id => CB.cart.computeTotals([{ id, qty: 1 }], real, { payCash: true, cashDiscount: 0.1 }).total;
      assert.equal(cashOf("cafe-espresso"), 3800);          // lista $4.223
      assert.equal(cashOf("cafe-espresso-doble"), 5200);    // lista $5.778
      assert.equal(cashOf("cafe-mocha-imperial"), 8000);    // lista $8.889
      assert.equal(cashOf("cafe-cafe-con-leche"), 4500);    // lista $5.000
      assert.equal(cashOf("cafe-cortado-doble"), 5500);     // lista $6.111 (redondeado distinto en su carta)
    });
    test("todos los precios en efectivo del menú terminan en 0", () => {
      const real = CB.catalog.buildCatalog(CB.data).products;
      const odd = [...real.values()].filter(p => CB.cart.cashTotal(p.price, 0.1) % 10 !== 0).map(p => p.name);
      assert.deepEqual(odd, []);
    });
    test("avisa a los suscriptores en cada cambio", () => {
      const cart = CB.cart.createCart({ products });
      const seen = [];
      cart.subscribe((_, change) => seen.push(change.type));
      cart.add("a"); cart.setQty(0, 2); cart.clear();
      assert.deepEqual(seen, ["add", "update", "clear"]);
    });
    test("guarda y recupera el pedido", () => {
      const storage = fakeStorage();
      const c1 = CB.cart.createCart({ products, storage, storageKey: "k" });
      c1.add("b", 2, "tibio");
      const c2 = CB.cart.createCart({ products, storage, storageKey: "k" });
      assert.deepEqual(c2.lines, [{ id: "b", qty: 2, note: "tibio" }]);
    });
    test("ignora datos guardados corruptos o de productos que ya no existen", () => {
      const storage = fakeStorage();
      storage.setItem("k", "{no es json");
      assert.equal(CB.cart.createCart({ products, storage, storageKey: "k" }).lines.length, 0);
      storage.setItem("k", JSON.stringify([{ id: "viejo", qty: 1 }, { id: "a", qty: -2 }, { id: "a", qty: 2 }]));
      assert.deepEqual(CB.cart.createCart({ products, storage, storageKey: "k" }).lines, [{ id: "a", qty: 2, note: "" }]);
    });
    test("sigue funcionando si el almacenamiento falla", () => {
      const broken = { getItem() { throw new Error("bloqueado"); }, setItem() { throw new Error("bloqueado"); } };
      const cart = CB.cart.createCart({ products, storage: broken });
      cart.add("a");
      assert.equal(cart.lines.length, 1);
    });
  });

  /* ---------- mensaje de WhatsApp ---------- */
  describe("pedido por WhatsApp", () => {
    const products = new Map([["a", { id: "a", name: "Pistacho Cream Latte", price: 10778 }]]);
    const lines = [{ id: "a", qty: 2, note: "sin azúcar" }];
    const totals = CB.cart.computeTotals(lines, products, { payCash: true, cashDiscount: 0.1 });

    test("incluye productos, aclaraciones, totales y datos del cliente", () => {
      const msg = CB.order.buildOrderMessage({ lines, products, totals, customer: { name: "Ana", mode: "Retiro en el local", payCash: true } });
      assert.match(msg, /2x Pistacho Cream Latte — \$21\.556/);
      assert.match(msg, /_sin azúcar_/);
      assert.match(msg, /Descuento efectivo \(10%\): -\$2\.156/);
      assert.match(msg, /\*Total: \$19\.400\*/);
      assert.match(msg, /Nombre: Ana/);
      assert.ok(!/Dirección/.test(msg), "no debe pedir dirección en retiro");
    });
    test("con envío agrega la dirección; con transferencia no hay descuento", () => {
      const t = CB.cart.computeTotals(lines, products, { payCash: false, cashDiscount: 0.1 });
      const msg = CB.order.buildOrderMessage({ lines, products, totals: t, customer: { name: "Ana", mode: "Envío (a coordinar)", address: "Sarmiento 100", payCash: false } });
      assert.match(msg, /Dirección: Sarmiento 100/);
      assert.match(msg, /Pago: Transferencia/);
      assert.ok(!/Descuento/.test(msg));
    });
    test("el link de WhatsApp codifica el texto", () => {
      const url = CB.order.whatsappUrl("+54 3755 659505", "Hola & chau ☕");
      assert.equal(url, "https://wa.me/543755659505?text=" + encodeURIComponent("Hola & chau ☕"));
    });
  });

  /* ---------- listas largas ("Ver más") ---------- */
  describe("listas plegables", () => {
    test("muestra 6 y esconde el resto solo si sobran 2 o más", () => {
      assert.equal(CB.render.visibleRowCount(13), 6);
      assert.equal(CB.render.visibleRowCount(26), 6);
      assert.equal(CB.render.visibleRowCount(7), 7, "esconder uno solo no tiene sentido");
      assert.equal(CB.render.visibleRowCount(6), 6);
      assert.equal(CB.render.visibleRowCount(3), 3);
    });
    test("con el menú real se pliegan Café y Adicionales", () => {
      const catalog = CB.catalog.buildCatalog(CB.data);
      const collapsed = catalog.categories
        .filter(c => { const n = c.products.filter(p => !p.img).length; return CB.render.visibleRowCount(n) < n; })
        .map(c => c.id);
      assert.deepEqual(collapsed, ["cafe", "extras"]);
    });
    test("el botón indica cuántos productos hay ocultos", () => {
      const catalog = CB.catalog.buildCatalog(CB.data);
      const cafe = catalog.categories.find(c => c.id === "cafe");
      const hidden = cafe.products.filter(p => !p.img).length - CB.render.COLLAPSE_LIMIT;
      const html = CB.render.category(cafe);
      assert.ok(html.includes(`Ver ${hidden} opciones más`), `esperaba "Ver ${hidden} opciones más"`);
      assert.equal((html.match(/row--extra/g) || []).length, hidden);
      assert.match(html, /aria-expanded="false"/);
    });
  });

  /* ---------- reservas de cumpleaños ---------- */
  describe("reservas de cumple", () => {
    const today = new Date(2026, 11, 7); // lunes 7/12/2026
    const ok = { type: "happy", date: "2026-12-15", people: 6, name: "Ana" };

    test("una reserva completa no tiene errores", () => {
      assert.deepEqual(CB.order.validateReservation(ok, today), []);
    });
    test("Happy Coffee y Kids son desde 4 personas; la torta no", () => {
      assert.equal(CB.order.validateReservation({ ...ok, people: 3 }, today)[0], "El Happy Coffee es desde 4 personas.");
      assert.equal(CB.order.validateReservation({ ...ok, type: "kids", people: 2 }, today)[0], "El Happy Coffee Kids es desde 4 personas.");
      assert.deepEqual(CB.order.validateReservation({ ...ok, type: "torta", people: 1 }, today), []);
    });
    test("rechaza fechas pasadas, inválidas y domingos (salvo tortas)", () => {
      assert.equal(CB.order.validateReservation({ ...ok, date: "2026-12-01" }, today)[0], "La fecha no puede ser anterior a hoy.");
      assert.equal(CB.order.validateReservation({ ...ok, date: "2026-02-31" }, today)[0], "Elegí una fecha.");
      assert.equal(CB.order.validateReservation({ ...ok, date: "2026-12-13" }, today)[0], "Los domingos el local está cerrado. Elegí otro día.");
      assert.deepEqual(CB.order.validateReservation({ ...ok, type: "torta", date: "2026-12-13" }, today), []);
      assert.deepEqual(CB.order.validateReservation({ ...ok, date: "2026-12-07" }, today), [], "hoy se puede");
    });
    test("exige nombre", () => {
      assert.equal(CB.order.validateReservation({ ...ok, name: "  " }, today)[0], "Contanos tu nombre.");
    });
    test("el mensaje incluye fecha legible, personas, nombre y comentario", () => {
      const msg = CB.order.buildReservationMessage({ ...ok, note: "a la tarde" });
      assert.match(msg, /Happy Coffee/);
      assert.match(msg, /Fecha: martes 15\/12/);
      assert.match(msg, /Personas: 6/);
      assert.match(msg, /Nombre: Ana/);
      assert.match(msg, /Comentario: a la tarde/);
      assert.match(msg, /disponibilidad/);
    });
    test("la torta pide fecha de retiro y porciones", () => {
      const msg = CB.order.buildReservationMessage({ ...ok, type: "torta", people: 12, note: "" });
      assert.match(msg, /Fecha para retirar: martes 15\/12/);
      assert.match(msg, /Porciones aproximadas: 12/);
      assert.ok(!/Comentario/.test(msg));
    });
  });

  /* ---------- horario ---------- */
  describe("horario", () => {
    const hours = CB.data.hours;
    const at = (day, h, m = 0) => CB.schedule.getStatus({ day, minutes: h * 60 + m }, hours);

    test("abierto en la mañana y en la tarde de lunes a sábado", () => {
      assert.ok(at(1, 9).open);
      assert.ok(at(6, 17).open);
    });
    test("avisa cuando falta poco para cerrar", () => {
      assert.equal(at(3, 11, 15).label, "Abierto · cierra en 15 min");
    });
    test("cerrado entre turnos indica cuándo abre", () => {
      const s = at(2, 13);
      assert.ok(!s.open);
      assert.equal(s.label, "Cerrado · abre 16:30");
    });
    test("de noche abre mañana; el sábado a la noche y el domingo, según corresponda", () => {
      assert.equal(at(4, 22).label, "Cerrado · abre mañana 8:00");
      assert.equal(at(6, 21).label, "Cerrado · abre el lunes 8:00");
      assert.equal(at(0, 12).label, "Cerrado · abre mañana 8:00");
      assert.ok(!at(0, 9).open, "domingo cerrado");
    });
    test("los límites del horario son exactos", () => {
      assert.ok(at(1, 8, 0).open, "8:00 abre");
      assert.ok(!at(1, 11, 30).open, "11:30 ya cerró");
    });
  });

  /* ---------- olas ---------- */
  describe("olas", () => {
    const num = path => path.match(/-?\d+(\.\d+)?/g).map(Number);
    test("con amplitud 1 la ola coincide con el diseño original", () => {
      assert.deepEqual(num(CB.waves.wavePath(1, "top")), [0, 0, 40, 160, 70, 320, 80, 480, 60, 800, 10, 960, 30, 1280, 80, 1440, 60, 0]);
      assert.deepEqual(num(CB.waves.wavePath(1, "bottom")), [0, 80, 40, 160, 10, 320, 0, 480, 20, 800, 70, 960, 50, 1280, 0, 1440, 20, 80]);
    });
    test("con amplitud 0 es una línea recta", () => {
      const ys = num(CB.waves.wavePath(0, "top")).slice(2, -1).filter((_, i) => i % 2 === 0);
      assert.ok(ys.every(y => y === 40), ys.join(","));
    });
    test("el vaivén arranca plano, se pasa un poco y se asienta", () => {
      assert.equal(CB.waves.settle(0), 0);
      const peak = Math.max(...Array.from({ length: 50 }, (_, i) => CB.waves.settle(i / 50)));
      assert.ok(peak > 1 && peak < 1.5, `pico ${peak}`);
      assert.ok(Math.abs(CB.waves.settle(1.6) - 1) < 0.01);
    });
  });

  /* ---------- recursos ---------- */
  describe("recursos", () => {
    test("todas las fotos referenciadas existen", async () => {
      const files = new Set(["coffee-break-logo.png", "coffee-break-logo-crema.png", "hero.jpg", "local-fachada.jpg", "cumple-mini-torta.jpg", "cumple-torta.jpg", ...CB.data.gallery]);
      const catalog = CB.catalog.buildCatalog(CB.data);
      for (const p of catalog.products.values()) if (p.img) files.add(p.img);
      const missing = [];
      await Promise.all([...files].map(f => new Promise(res => {
        const img = new Image();
        img.onload = res;
        img.onerror = () => { missing.push(f); res(); };
        img.src = "../img/" + f;
      })));
      assert.deepEqual(missing, []);
    });
  });
})(window.CoffeeBreak);
