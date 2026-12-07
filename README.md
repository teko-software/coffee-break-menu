# Coffee Break Oberá — Menú digital

Menú digital interactivo de **Coffee Break Oberá**. Los clientes pueden ver la carta, armar su pedido y enviarlo por WhatsApp. Está hecho con HTML, CSS y JavaScript puros: no necesita instalación, compilación ni servidor propio.

## Cómo usarlo

| Para… | Hacé esto |
|---|---|
| Verlo en tu compu | Abrí `index.html` con doble clic. |
| Probarlo como en internet | Desde esta carpeta: `python -m http.server 5174` y entrá a `http://localhost:5174`. |
| Publicarlo | Subí **toda** la carpeta `web/` a cualquier hosting de archivos estáticos. |

## Cómo actualizar el menú

Todo el contenido está en **`js/data/menu.js`**. No hace falta tocar otro archivo.

> Para actualizar precios, Teko Software usa el editor interno de `../admin-precios/` (ver su `LEEME.md`). **Esa carpeta no se publica**: al hosting se sube solo `web/`, y conviene no subir tampoco `tests/`.

```js
// [nombre, precio, descripción, foto, etiqueta]
["Pistacho Latte", 8889, "Café, leche & pistacho", "m-pistacho-latte.jpg", "Pistacho"],
```

- **Precio**: número entero, sin `$` ni puntos (`8889`, no `"$8.889"`).
- **Foto** (opcional): nombre de un archivo dentro de `img/`. Si se deja vacío, el producto aparece en la lista sin foto.
- **Etiqueta** (opcional): `Nuevo`, `Favorito`, `Pistacho` o `Sin TACC`.
- También ahí se editan el WhatsApp, el horario, el descuento en efectivo, los destacados y la galería.

> Después de cambiar archivos CSS o JS, subí el número de versión (`?v=1.4.1`) en `index.html` para que los navegadores no muestren la versión vieja guardada en caché.

## Estructura

```
web/
├── index.html            Estructura de la página (secciones, diálogos, íconos SVG)
├── css/
│   ├── tokens.css        Colores, tipografías, sombras y tiempos de la marca
│   ├── base.css          Reset, tipografía, botones y utilidades
│   ├── layout.css        Navegación, portada y secciones
│   ├── components.css    Tarjetas, menú, ficha de producto, pedido, avisos
│   └── animations.css    Animaciones y soporte de "reducir movimiento"
├── js/
│   ├── data/menu.js      ← Datos del menú (lo único que se edita a diario)
│   ├── core/             Lógica pura, sin DOM y con tests
│   │   ├── utils.js      Formato de precios, slugs, escape de HTML
│   │   ├── catalog.js    Normaliza y valida los productos
│   │   ├── cart.js       Estado del pedido, totales, persistencia
│   │   ├── order.js      Mensajes y links de WhatsApp (pedido y reserva de cumple)
│   │   └── schedule.js   Abierto / cerrado según la hora de Argentina
│   ├── ui/               Interfaz (DOM)
│   │   ├── dom.js        Helpers y diálogos accesibles
│   │   ├── render.js     Plantillas HTML
│   │   ├── effects.js    Pantalla de carga, apariciones y micro-interacciones
│   │   ├── waves.js      Olas entre secciones que se asientan al aparecer
│   │   ├── nav.js        Barra de navegación y menú móvil
│   │   ├── menu-filter.js Categorías, scroll y buscador
│   │   ├── order-ui.js   Ficha de producto, carrito y envío
│   │   └── reservations.js Reserva de Happy Coffee, Kids y tortas por WhatsApp
│   └── app.js            Arranque: conecta todos los módulos
├── img/                  Fotos optimizadas y logos
└── tests/                Tests automáticos
```

Los módulos se cargan como scripts clásicos (con `defer`) y se registran en un único espacio de nombres, `window.CoffeeBreak`. Así la página funciona incluso abierta con doble clic (`file://`), donde los módulos ES no cargan.

## Calidad y buenas prácticas

- **Separación de responsabilidades**: los datos, la lógica (`core/`) y la interfaz (`ui/`) están separados. La lógica no toca el DOM, por eso se puede testear.
- **Tests**: hay 40 casos sobre precios, catálogo, carrito, descuento en efectivo, mensaje de WhatsApp, reservas de cumple, horario, olas y existencia de las fotos.
- **Seguridad**: todo texto de datos pasa por `escapeHtml` antes de insertarse. Los links externos usan `rel="noopener"`.
- **Robustez**:
  - Si el navegador bloquea `localStorage`, el carrito sigue funcionando en memoria.
  - Si una foto falla, se reemplaza por el logo.
  - Si un dato del menú es inválido, se avisa en la consola sin romper la página.
- **Accesibilidad**:
  - HTML semántico, enlace "Saltar al menú" y etiquetas ARIA.
  - Foco atrapado y restaurado en los diálogos, que se cierran con Escape y dejan el fondo inerte.
  - Navegación completa con teclado.
  - Con "reducir movimiento" activado en el sistema se mantienen los fundidos y los movimientos cortos, y se apagan el parallax, la inclinación 3D, el confeti y la foto que vuela al carrito.
- **Rendimiento**:
  - Imágenes optimizadas, con carga diferida y fundido al cargar.
  - Precarga de la foto de portada.
  - El scroll se maneja con `requestAnimationFrame` y listeners pasivos.
  - Las animaciones usan solo `transform` y `opacity`.
- **SEO**: meta descripción, Open Graph y datos estructurados `CafeOrCoffeeShop` (dirección, teléfono y horario) para Google.

## Tests

Abrí `tests/index.html` en el navegador (o `http://localhost:5174/tests/`).

Desde la terminal, con el servidor local corriendo:

```powershell
powershell -File tests/run-tests.ps1
```

## Identidad visual

Paleta y tipografías según `../identidad/identidad-visual.html`:
Espresso `#361A03`, Mocha `#915E3D`, Latte `#B89381`, Grano `#C0A78F`, Arena `#EED9BE` y Crema `#F8F3E7`. Sorpresa Break usa además Rosa `#DD3B8F`, Violeta `#9168DD` y Vainilla `#FEF4D9`.
Tipografías: Poppins, Montserrat, Cormorant Garamond y Fredoka (solo para Sorpresa Break).
