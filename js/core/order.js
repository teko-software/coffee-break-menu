/**
 * Arma el mensaje del pedido y el link de WhatsApp.
 */
(function (CB) {
  "use strict";
  const { money } = CB.utils;

  /**
   * @param {{lines:Array, products:Map, totals:object, customer:{name:string, mode:string, address?:string, payCash:boolean}}} order
   * @returns {string}
   */
  function buildOrderMessage({ lines, products, totals, customer }) {
    const items = lines.map(l => {
      const p = products.get(l.id);
      const note = l.note ? `\n   _${l.note}_` : "";
      return `• ${l.qty}x ${p.name} — ${money(p.price * l.qty)}${note}`;
    });
    const isDelivery = /^env/i.test(customer.mode);

    return [
      "¡Hola Coffee Break! ☕ Quiero hacer un pedido:",
      "",
      ...items,
      "",
      `Subtotal: ${money(totals.subtotal)}`,
      totals.discount > 0 ? `Descuento efectivo (10%): -${money(totals.discount)}` : null,
      `*Total: ${money(totals.total)}*`,
      "",
      `Pago: ${customer.payCash ? "Efectivo" : "Transferencia"}`,
      `Modalidad: ${customer.mode}`,
      isDelivery && customer.address ? `Dirección: ${customer.address}` : null,
      `Nombre: ${customer.name}`
    ].filter(line => line !== null).join("\n");
  }

  /** Link wa.me con el texto ya codificado */
  function whatsappUrl(phone, text) {
    const digits = String(phone).replace(/\D/g, "");
    return `https://wa.me/${digits}${text ? "?text=" + encodeURIComponent(text) : ""}`;
  }

  /* ---------- Reservas de cumpleaños ---------- */

  /** Tipos de reserva: texto del mensaje y mínimo de personas (condiciones publicadas por el local) */
  const RESERVATION_TYPES = Object.freeze({
    happy: { label: "Happy Coffee", intro: "Quiero reservar un Happy Coffee para festejar mi cumple 🎂", unit: "Personas", min: 4 },
    kids: { label: "Happy Coffee Kids", intro: "Quiero reservar un Happy Coffee Kids para festejar un cumple 🎈", unit: "Personas", min: 4 },
    torta: { label: "Torta de cumpleaños", intro: "Quiero encargar una torta de cumpleaños 🍰", unit: "Porciones aproximadas", min: 1 }
  });

  /** "2026-12-15" → Date local (sin desfase de zona horaria) */
  function parseISODate(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
    if (!m) return null;
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return d.getMonth() === Number(m[2]) - 1 ? d : null;
  }

  /** Fecha legible: "martes 15/12" */
  function formatDate(iso) {
    const d = parseISODate(iso);
    if (!d) return "";
    const day = d.toLocaleDateString("es-AR", { weekday: "long" });
    return `${day} ${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
  }

  /**
   * Valida los datos de la reserva.
   * @param {{type:string, date:string, people:number, name:string}} r
   * @param {Date} today
   * @returns {string[]} mensajes de error (vacío si está todo bien)
   */
  function validateReservation(r, today = new Date()) {
    const errors = [];
    const type = RESERVATION_TYPES[r.type];
    if (!type) errors.push("Elegí qué querés reservar.");
    const date = parseISODate(r.date);
    const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    if (!date) errors.push("Elegí una fecha.");
    else if (date < start) errors.push("La fecha no puede ser anterior a hoy.");
    else if (date.getDay() === 0 && r.type !== "torta") errors.push("Los domingos el local está cerrado. Elegí otro día.");
    const people = Number(r.people);
    if (type && (!Number.isInteger(people) || people < type.min)) {
      errors.push(type.min > 1 ? `El ${type.label} es desde ${type.min} personas.` : "Indicá cuántas porciones necesitás.");
    }
    if (!String(r.name || "").trim()) errors.push("Contanos tu nombre.");
    return errors;
  }

  /** Mensaje de WhatsApp para la reserva */
  function buildReservationMessage(r) {
    const type = RESERVATION_TYPES[r.type];
    return [
      "¡Hola Coffee Break! " + type.intro,
      "",
      `${r.type === "torta" ? "Fecha para retirar" : "Fecha"}: ${formatDate(r.date)}`,
      `${type.unit}: ${Number(r.people)}`,
      `Nombre: ${String(r.name).trim()}`,
      r.note && String(r.note).trim() ? `Comentario: ${String(r.note).trim()}` : null,
      "",
      r.type === "torta" ? "¿Me confirman si se puede y el precio? ¡Gracias!" : "¿Me confirman si hay disponibilidad? ¡Gracias!"
    ].filter(line => line !== null).join("\n");
  }

  CB.order = Object.freeze({ buildOrderMessage, whatsappUrl, RESERVATION_TYPES, parseISODate, formatDate, validateReservation, buildReservationMessage });
})(window.CoffeeBreak = window.CoffeeBreak || {});
