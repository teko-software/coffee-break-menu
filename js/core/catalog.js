/**
 * Catálogo: transforma los datos crudos del menú en productos normalizados
 * con id único, y valida que cada ítem tenga nombre y precio correctos.
 */
(function (CB) {
  "use strict";
  const { slug } = CB.utils;

  /**
   * @typedef {Object} Product
   * @property {string} id
   * @property {string} name
   * @property {number} price  Precio en pesos (entero)
   * @property {string} desc
   * @property {string} img    Nombre de archivo dentro de /img ("" si no hay foto)
   * @property {string} tag
   * @property {string} category
   * @property {string} categoryId
   */

  function isValidItem(name, price) {
    return typeof name === "string" && name.trim() !== "" && Number.isInteger(price) && price > 0;
  }

  /**
   * @param {object} data CB.data
   * @returns {{products: Map<string, Product>, categories: Array, combos: Product[], sorpresa: Product[], errors: string[]}}
   */
  function buildCatalog(data) {
    const products = new Map();
    const errors = [];

    function add(product) {
      if (!isValidItem(product.name, product.price)) {
        errors.push(`Ítem inválido en "${product.category}": ${JSON.stringify(product.name)} (${product.price})`);
        return null;
      }
      if (products.has(product.id)) {
        errors.push(`Ítem duplicado: ${product.id}`);
        return null;
      }
      products.set(product.id, product);
      return product;
    }

    const categories = (data.categories || []).map((cat, index) => ({
      id: cat.id,
      index,
      name: cat.name,
      tagline: cat.tagline || "",
      products: cat.items.map(([name, price, desc = "", img = "", tag = ""]) => add({
        id: slug(`${cat.id}-${name}`), name, price, desc, img, tag, category: cat.name, categoryId: cat.id
      })).filter(Boolean)
    }));

    const combos = (data.combos || []).map(([name, price, includes, img]) => add({
      id: slug(`combo-${name}`), name, price, desc: includes.join(" + "), includes, img, tag: "",
      category: "Combos", categoryId: "combos"
    })).filter(Boolean);

    const sorpresa = (data.sorpresa || []).map(([name, price, desc]) => add({
      id: slug(`sorpresa-${name}`), name, price,
      desc: desc || "Viene en el vaso Sorpresa Break con un regalito adentro.",
      img: "sorpresa-break.jpg", tag: "", category: "Sorpresa Break", categoryId: "sorpresa"
    })).filter(Boolean);

    return { products, categories, combos, sorpresa, errors };
  }

  /** Busca un producto por su nombre visible */
  function findByName(products, name) {
    for (const p of products.values()) if (p.name === name) return p;
    return null;
  }

  CB.catalog = Object.freeze({ buildCatalog, findByName });
})(window.CoffeeBreak = window.CoffeeBreak || {});
