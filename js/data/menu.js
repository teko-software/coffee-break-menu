/**
 * Datos del menú de Coffee Break Oberá.
 * Fuente: menú online oficial (dic. 2026). Para actualizar precios, editar solo este archivo.
 * Formato de cada ítem: [nombre, precio, descripción?, foto?, etiqueta?]
 */
(function (CB) {
  "use strict";

  CB.data = {
  whatsapp: "543755659505",
  instagram: "https://www.instagram.com/coffeebreakobera/",
  maps: "https://maps.app.goo.gl/171odXgrh8JvopAEA",
  address: "Buenos Aires 228, Oberá, Misiones",
  hours: [[8, 0, 11, 30], [16, 30, 20, 30]], // lunes a sábado
  cashDiscount: 0.10,

  categories: [
    { id: "cafe", name: "Café", tagline: "Espresso de especialidad, recién molido",
      items: [
        ["Espresso", 4223, "Café solo 60ml"],
        ["Espresso doble", 5778, "Doble ración de café 170ml"],
        ["Americano", 4223, "Espresso rebajado con agua"],
        ["Café solo", 4223, "Café solo 170ml"],
        ["Café con leche", 5000, "Mitad café & leche", "cafe-con-leche-y-croissant-frutos-rojos.jpg"],
        ["Cortado", 5000, "Mucho café, poca leche"],
        ["Cortado doble", 6111, "Doble ración de café & leche"],
        ["Lágrima", 5223, "Poco café, mucha leche"],
        ["Capuccino", 7223, "Café, leche, canela & cacao amargo"],
        ["Mocha / Vienés", 8445, "Café con leche & chocolate", "m-mocha-vienes.jpg"],
        ["Breve", 7889, "Café, leche & crema", "cafe-breve-y-medialunas.jpg"],
        ["Panna", 7889, "Café & crema"],
        ["Irlandés", 8112, "Café, whisky & crema"],
        ["Amaretto", 8112, "Café, crema & amaretto", "m-amaretto.jpg"],
        ["Caramel Macchiato", 7223, "Café, leche & caramelo", "m-caramel-macchiato.jpg"],
        ["Nut", 7889, "Café, leche, avellana & chocolate"],
        ["Avellana Latte", 7223, "Café, leche & avellana"],
        ["Vainilla Latte", 7223, "Café, leche & vainilla"],
        ["Argento", 7889, "Café, leche, vainilla & dulce de leche", "m-cafe-argento.jpg"],
        ["Patagonia", 7889, "Café, leche, frambuesa & chocolate", "m-bombon-patagonia.jpg"],
        ["Pistacho Latte", 8889, "Café, leche & pistacho", "m-pistacho-latte.jpg", "Pistacho"],
        ["Café Bombón", 8112, "Espresso, leche condensada & microespuma", "m-cafe-bombon.jpg"],
        ["Bombón Crocante", 8889, "Espresso, leche condensada, crema & crocante de chocolate"],
        ["Mocha Imperial", 8889, "Espresso, leche, chocolate, crema & crocante"]
      ]},
    { id: "frias", name: "Bebidas frías", tagline: "Hielo, crema y mucho sabor",
      items: [
        ["Pistacho Cream Latte", 10778, "Espresso, leche, pistacho & crema", "pistacho-cream-latte.jpg", "Nuevo"],
        ["Tropical Break", 10778, "Ananá, leche condensada & uva — o frutilla", "tropical-break.jpg", "Nuevo"],
        ["Ice Lattes Saborizados", 9556, "Caramel, vainilla, ddl, capuccino, nutella, mocha, coco, avellana, amaretto, patagonia frozen", "caramel-mocha.jpg"],
        ["Ice Latte Clásico", 6889, "Espresso frío, leche & crema", "coconut-latte.jpg"],
        ["Ice Flat White", 7445, "Espresso doble frío & leche"],
        ["Café Frappé", 8445, "Espresso frío, endulzado & crema", "frappe-sandwich-campo-y-affogato.jpg"],
        ["Frappé de dulce de leche", 9889, "Espresso frío, dulce de leche & crema"],
        ["Frappuccino", 9667, "Dulce de leche, vainilla o chocolate", "frappuccino-de-dulce-de-leche.jpg"],
        ["Jugo de naranja natural", 7000, "Jarrita 500ml", "m-jugo-de-naranja-y-tostado-de-miga.jpg"],
        ["Agua 500ml", 2334, ""],
        ["Submarino grande", 6889, "Bebida caliente"],
        ["Submarino chico", 5223, "Bebida caliente"]
      ]},
    { id: "heladas", name: "Affogatos & Copas", tagline: "Helado + café: el antojo perfecto",
      items: [
        ["Copa Helada Break", 12223, "Helado, espresso & crema", "copa-break.jpg", "Favorito"],
        ["Copa Helada Oreo", 12223, "Helado, Oreo & crema", "copa-helada-oreo.jpg"],
        ["Copa Helada Rocklets", 12223, "Helado, Rocklets & crema", "copas-heladas-rocklets-y-oreo.jpg"],
        ["Copa Helada Milkshake", 11889, "Vainilla, chocolate o frutilla", "m-copa-helada-milkshake.jpg"],
        ["Copa Helada Banana Split", 11889, "Helado de banana split"],
        ["Milkshake Crocante", 12223, "Helado de vainilla & crocante de chocolate"],
        ["Affogato Clásico", 9778, "Espresso & helado de vainilla", "affogato-y-jamoncitos.jpg"],
        ["Affogato con Pistacho", 11223, "Espresso, helado de pistacho & pistacho", "affogato-de-pistacho.jpg", "Pistacho"],
        ["Affogato Dubai", 11223, "Espresso, helado de chocolate & pistacho", "pistacho-y-cafe-dubai.jpg", "Nuevo"],
        ["Affogato con Frutos Rojos", 10778, "Espresso, helado de vainilla & frutos rojos"],
        ["Affogato Crocante", 10778, "Espresso, helado de vainilla & crocante"],
        ["Submarino Affogato", 9778, "Submarino intenso & helado de vainilla"],
        ["Submarino Dubai", 11223, "Submarino intenso & helado de pistacho"]
      ]},
    { id: "dulces", name: "Dulces", tagline: "Hechos en casa, para tentarte",
      items: [
        ["Croissant prensado Nutella", 10667, "Nutella, chocolate blanco & crocante de maní", "croissants-smasheados-nutella.jpg", "Nuevo"],
        ["Croissant prensado Vainilla", 11556, "Helado de vainilla, Nutella & leche condensada"],
        ["Croissant prensado Pistacho", 12890, "Helado de pistacho, Nutella & leche condensada"],
        ["Croissants", 9667, "Pastelera con frutos rojos, ananá o dulce de leche", "croissants-dulces.jpg"],
        ["Roll de Canela", 3556, "Suave, esponjoso y con glaseado", "roll-de-canela.jpg", "Favorito"],
        ["Medialuna", 1889, "", "m-medialunas.jpg"],
        ["Cheesecakes", 9667, "Frutos rojos, ananá o dulce de leche", "cheesecake-de-frutos-rojos.jpg"],
        ["Brownie con helado y pistacho", 10223, "", "brownie-con-helado-y-pistacho.jpg", "Pistacho"],
        ["Brownie con helado y frutos rojos", 9778, ""],
        ["Brownie Clásico", 8778, "", "brownies.jpg"],
        ["Tarta Toffee / Bonobon", 7778, "Dulce de leche & ganache de chocolate", "tarta-tofi.jpg"],
        ["Mini Torta de Chocolate", 9667, "Buttercream & dulce de leche", "mini-torta-casera.jpg"],
        ["Mini Torta de Vainilla", 9667, "Dulce de leche, pastelera & frutas de estación", "mini-torta-de-vainilla-con-frutas.jpg"],
        ["Mini Tarta Frutal", 7778, "Dulce de leche, pastelera & frutas de estación", "m-mini-tarta-frutal.jpg"],
        ["Lemon Pie", 6890, ""],
        ["Yogurt con cereales y frutas", 8445, "Frutas de estación", "yogur-con-cereales-y-frutas.jpg"],
        ["Bowl de frutas de estación", 8445, "", "m-frutas-de-estacion.jpg"],
        ["Cookies sin TACC", 8778, "100% gluten free", "galletitas-sin-tacc.jpg", "Sin TACC"],
        ["Alfajores sin TACC", 6667, "Chocolate blanco, negro, frutos misioneros o yerba mate con naranja", "", "Sin TACC"]
      ]},
    { id: "saladas", name: "Salados", tagline: "Para el desayuno o la merienda",
      items: [
        ["Croissant de J&Q", 9667, "Jamón & queso", "m-croissant-jamon-y-queso.jpg"],
        ["Sándwich Estilo Campo", 7112, "Con gratinado de queso & semillas", "cafe-breve-y-sandwich-campo.jpg"],
        ["Estilo Campo Completo", 9667, "Jamón, queso, tomate, huevo & gratinado"],
        ["Tostado de miga", 8223, "", "m-jugo-de-naranja-y-tostado-de-miga.jpg"],
        ["Chipacitos", 6223, "", "m-chipacitos.jpg"],
        ["Jamoncitos", 6223, "", "m-jamoncitos.jpg"],
        ["Ciabatta Clásica", 9445, "Jamón & queso"],
        ["Ciabatta Completa", 10889, "Jamón, queso, tomate & huevo"],
        ["Sándwich de miga", 7445, ""],
        ["Omelette", 9667, "Huevo, jamón, queso, tomate, tostada integral & queso crema"],
        ["Mbejú Relleno", 6890, "Jamón & queso"]
      ]},
    { id: "licuados", name: "Licuados, Té & Cerveza", tagline: "Frutales, frescos y artesanales",
      items: [
        ["Smoothies", 11223, "Zarzamora & arándanos · Ananá & pera · Mango & durazno · Melón & kiwi · Frutilla & frambuesa", "smoothies.jpg"],
        ["Licuado de Frutilla", 9223, "Con leche o agua", "smoothies-y-licuados.jpg"],
        ["Licuado de Durazno", 9223, "Con leche o agua"],
        ["Licuado de Ananá", 9223, "Con leche o agua"],
        ["Té caliente", 5000, "Negro, frutos rojos, menta, mango, verde con jazmín, rosa & melocotón, mate cocido y más", "seleccion-de-te.jpg"],
        ["Té frío", 6445, "Frutos rojos, vainilla, avellanas, verde, caramelo, menta & jengibre"],
        ["Cerveza artesanal", 5334, "Kolsch · Scottish · IPPA", "cervezas-artesanales.jpg"]
      ]},
    { id: "extras", name: "Adicionales", tagline: "Sumá el extra que más te guste",
      items: [
        ["Chantilly", 2223, "Para cafés, submarino, bebidas y copas"],
        ["Pistacho", 1445, "Topping"],
        ["Crocante de chocolate", 1445, "Topping"],
        ["Crocante de maní", 890, "Topping"],
        ["Coco", 1223, "Topping"],
        ["Salsas dulces", 1223, "Topping"],
        ["Leche condensada", 1223, "Topping"],
        ["Canela", 890, "Topping"],
        ["Cacao amargo", 890, "Topping"],
        ["Vasito de jugo", 1223, ""],
        ["Dulce de leche", 889, ""],
        ["Dulce de frutas", 889, ""],
        ["Cereales", 1778, ""],
        ["Frutas frescas de estación", 2000, ""],
        ["Yogur", 2223, ""],
        ["Cucharita de chocolate", 2778, ""],
        ["Rocklets", 1778, ""],
        ["Maní japonés", 1223, ""],
        ["Mozzarella extra", 2000, ""],
        ["Jamón extra", 2000, ""],
        ["Huevo", 889, ""],
        ["Queso crema", 1223, ""],
        ["Mayonesa", 889, ""],
        ["Tomate", 1223, ""],
        ["Tomates cherry", 1889, ""],
        ["Tostadas de salvado x2", 1223, ""]
      ]}
  ],

  combos: [
    ["Combo 1", 8778, ["Café con leche", "2 medialunas", "Jugo de naranja natural"], "cafe-breve-y-medialunas.jpg"],
    ["Combo 2", 14667, ["Café con leche", "Croissant de J&Q", "Jugo de naranja natural"], "m-croissant-jamon-y-queso.jpg"],
    ["Combo 3", 12112, ["Café con leche", "Sándwich estilo campo", "Jugo de naranja natural"], "cafe-breve-y-sandwich-campo.jpg"],
    ["Combo 4", 14667, ["Café con leche", "Croissant de ddl o frutos rojos", "Jugo de naranja natural"], "croissant-frutos-rojos-y-cafe-con-leche.jpg"],
    ["Combo 5", 14667, ["Café con leche", "Mini torta o cheesecake", "Jugo de naranja natural"], "cheesecake-de-frutos-rojos-y-cafe.jpg"]
  ],

  sorpresa: [
    ["Cafés Clásicos Sorpresa", 13890, "Espresso, doble, americano, con leche, lágrima, cortado o capuccino"],
    ["Cafés Saborizados Sorpresa", 16445, "Breve, mocha, panna, caramel, irlandés, amaretto, nut, argento, patagonia, vainilla…"],
    ["Affogato Sorpresa", 18778, ""],
    ["Copa Helada Sorpresa", 19778, ""],
    ["Jugo Sorpresa", 14223, ""],
    ["Licuados Sorpresa", 18889, ""],
    ["Submarino Sorpresa", 15000, ""],
    ["Vaso Sorpresa Solo", 9778, "El vaso Sorpresa Break, sin bebida"]
  ],

  featured: ["Pistacho Cream Latte", "Copa Helada Break", "Croissant prensado Nutella", "Affogato con Pistacho", "Roll de Canela", "Brownie con helado y pistacho", "Tropical Break", "Tarta Toffee / Bonobon"],

  gallery: ["cafe-argentino.jpg", "copa-oreo-y-roll-de-canela.jpg", "affogato-de-pistacho-y-frappe-cream-latte.jpg", "cheesecake-de-anana.jpg", "mini-budines-navidenos.jpg", "box-dulce.jpg", "tortas-de-cumpleanos.jpg", "cafe-con-leche-y-roll-de-canela.jpg"]
};
})(window.CoffeeBreak = window.CoffeeBreak || {});
