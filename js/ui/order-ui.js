/**
 * Interfaz del pedido: ficha de producto (modal), panel del carrito y envío por WhatsApp.
 */
(function (CB) {
  "use strict";
  const { $, $$, createDialog } = CB.dom;
  const { money, clamp } = CB.utils;
  const { buildOrderMessage, whatsappUrl } = CB.order;
  const R = CB.render;

  /* ---------- Avisos breves ---------- */
  let toastTimer;
  function toast(message) {
    const el = $("#toast");
    $(".toast__msg", el).textContent = message;
    el.classList.remove("show");
    void el.offsetWidth; // reinicia la animación
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
  }

  function initOrderUI({ cart, products, config }) {
    const form = $("#cartForm");
    const cartBtn = $("#cartBtn");
    const payCash = () => form.elements.pay.value !== "transfer";
    const totals = () => cart.totals({ payCash: payCash(), cashDiscount: config.cashDiscount });

    /* ---------- Ficha de producto ---------- */
    const modalEl = $("#modal");
    let current = null;
    let qty = 1;
    const modal = createDialog(modalEl, { initialFocus: () => $("#mAdd") });

    function setQty(n) {
      qty = clamp(n, 1, CB.cart.MAX_QTY);
      $("#mQty").textContent = qty;
      $("#mPrice").textContent = money(current.price * qty);
    }

    function openProduct(id) {
      current = products.get(id);
      if (!current) return;
      $("#mMedia").innerHTML = current.img
        ? R.image(current.img, current.name, { eager: true })
        : `<div class="ph"><img src="img/coffee-break-logo.png" alt=""></div>`;
      $("#mCat").textContent = current.category;
      $("#mTitle").textContent = current.name;
      $("#mDesc").textContent = current.desc || "Preparado al momento, como más te gusta.";
      $("#mTag").innerHTML = current.tag ? `<span class="badge badge--${CB.utils.slug(current.tag)}">${CB.utils.escapeHtml(current.tag)}</span>` : "";
      $("#mNote").value = "";
      setQty(1);
      modal.open();
    }

    $$("[data-close]", modalEl).forEach(b => b.addEventListener("click", () => modal.close()));
    $$("[data-q]", modalEl).forEach(b => b.addEventListener("click", () => setQty(qty + Number(b.dataset.q))));
    $("#mAdd").addEventListener("click", () => {
      const media = $("#mMedia");
      addToCart(current.id, qty, $("#mNote").value, media);
      modal.close();
    });

    /* ---------- Agregar al pedido ---------- */
    function addToCart(id, amount = 1, note = "", sourceEl = null) {
      cart.add(id, amount, note);
      const target = window.innerWidth <= 900 && !$("#cartbar").hidden && $("#cartbar").classList.contains("show") ? $("#cartbar") : cartBtn;
      CB.effects.flyToCart(sourceEl, target).then(() => {
        target.classList.remove("bump");
        void target.offsetWidth;
        target.classList.add("bump");
      });
      toast(`${products.get(id).name} se sumó a tu pedido`);
    }

    document.addEventListener("click", e => {
      const add = e.target.closest("[data-add]");
      if (add) {
        add.classList.add("is-added");
        setTimeout(() => add.classList.remove("is-added"), 900);
        addToCart(add.dataset.add, 1, "", add.closest("article, .row, li"));
        return;
      }
      const open = e.target.closest("[data-open]");
      if (open) openProduct(open.dataset.open);
    });

    /* ---------- Panel del pedido ---------- */
    const drawerEl = $("#drawer");
    const drawer = createDialog(drawerEl, {
      onOpen: () => { setStep(1, false); renderCart(); },
      onClose: renderCart,
      initialFocus: () => (cart.lines.length ? $("#toCheckout") : null)
    });

    /* Dos pasos: 1) productos y totales, 2) datos de entrega, pago y envío */
    const STEP_TITLES = { 1: "Tu pedido", 2: "Datos del pedido" };
    function setStep(step, moveFocus = true) {
      if (step === 2 && !cart.lines.length) step = 1;
      drawerEl.dataset.step = String(step);
      $("#drawerTitle").textContent = STEP_TITLES[step];
      $$(".drawer__progress li", drawerEl).forEach((li, i) => li.classList.toggle("is-on", i < step));
      $("#stepCart").inert = step !== 1;
      $("#stepCheckout").inert = step !== 2;
      $("#stepCheckout").scrollTop = 0;
      if (moveFocus) setTimeout(() => (step === 2 ? form.elements.name : $("#toCheckout")).focus({ preventScroll: true }), 420);
    }
    $("#toCheckout").addEventListener("click", () => setStep(2));
    $("#backToCart").addEventListener("click", () => setStep(1));
    $("#editOrder").addEventListener("click", () => setStep(1));
    cartBtn.addEventListener("click", () => drawer.open());
    $("#cartbar").addEventListener("click", () => drawer.open());
    $$("[data-close-cart]", drawerEl).forEach(b => b.addEventListener("click", () => {
      drawer.close();
      if (b.dataset.goto) document.querySelector(b.dataset.goto).scrollIntoView({ behavior: "smooth" });
    }));

    $("#cartItems").addEventListener("click", e => {
      const b = e.target.closest("[data-line]");
      if (!b) return;
      const index = Number(b.dataset.line);
      const line = cart.lines[index];
      const next = line.qty + Number(b.dataset.delta);
      if (next <= 0) {
        const row = b.closest(".ci");
        row.classList.add("is-leaving");
        row.addEventListener("animationend", () => cart.setQty(index, 0), { once: true });
        if (CB.dom.prefersReducedMotion()) cart.setQty(index, 0);
      } else cart.setQty(index, next);
    });

    $("#clearCart").addEventListener("click", () => {
      if (window.confirm("¿Vaciar todo el pedido?")) cart.clear();
    });

    form.addEventListener("change", e => {
      if (e.target.name === "mode") {
        const delivery = e.target.value.startsWith("Envío");
        $("#addrField").hidden = !delivery;
        form.elements.addr.required = delivery;
      }
      renderCart();
    });

    form.addEventListener("submit", e => {
      e.preventDefault();
      if (!cart.lines.length) return;
      if (!form.reportValidity()) return;
      const message = buildOrderMessage({
        lines: cart.lines,
        products,
        totals: totals(),
        customer: {
          name: form.elements.name.value.trim(),
          mode: form.elements.mode.value,
          address: form.elements.addr.value.trim(),
          payCash: payCash()
        }
      });
      window.open(whatsappUrl(config.whatsapp, message), "_blank", "noopener");
    });

    /* ---------- Dibujar el pedido ---------- */
    let lastCount = null;
    function renderCart() {
      const t = totals();
      const lines = cart.lines;
      $("#cartItems").innerHTML = lines.map((l, i) => R.cartLine(l, i, products.get(l.id))).join("");
      drawerEl.classList.toggle("is-empty", !lines.length);
      if (!lines.length && drawerEl.dataset.step === "2") setStep(1, false);
      const cash = cart.totals({ payCash: true, cashDiscount: config.cashDiscount });
      $("#tCash").textContent = money(cash.total);
      $("#tTransfer").textContent = money(cash.subtotal);
      $("#tItems").textContent = `${t.count} producto${t.count === 1 ? "" : "s"}`;
      $("#tSub").textContent = money(t.subtotal);
      $("#tOff").textContent = "-" + money(t.discount);
      $("#tOffRow").hidden = t.discount === 0;
      $("#tTotal").textContent = money(t.total);
      $("#drawerCount").textContent = t.count ? `${t.count} producto${t.count === 1 ? "" : "s"}` : "";

      const count = $("#cartCount");
      count.textContent = t.count;
      count.classList.toggle("has", t.count > 0);
      if (lastCount !== null && t.count !== lastCount) { count.classList.remove("pop"); void count.offsetWidth; count.classList.add("pop"); }
      lastCount = t.count;
      cartBtn.setAttribute("aria-label", t.count ? `Ver pedido, ${t.count} productos, ${money(t.total)}` : "Ver pedido, vacío");

      const bar = $("#cartbar");
      bar.hidden = false;
      bar.classList.toggle("show", t.count > 0 && !drawer.isOpen);
      $("#cartbarCount").textContent = t.count;
      $("#cartbarTotal").textContent = money(t.total);
    }

    cart.subscribe(renderCart);
    renderCart();
    return { openProduct };
  }

  CB.orderUI = Object.freeze({ initOrderUI, toast });
})(window.CoffeeBreak = window.CoffeeBreak || {});
