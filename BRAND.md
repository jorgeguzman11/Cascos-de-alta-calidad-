# YELMO — guía de marca

Tienda de cascos premium. Una página, todo lo que hace falta para usar la marca bien.

---

## 1. El nombre

Se propusieron tres. Los criterios: corto, memorable, pronunciable en español sin
explicar cómo se escribe, y con espacio legal para registrarse.

| Nombre | A favor | En contra |
| --- | --- | --- |
| **YELMO** ✅ | Casco de armadura en español. Dos sílabas, una sola lectura posible, sin equivalente inglés que confunda. Carga de protección y oficio sin sonar a ferretería. La Y da un isotipo obvio. | Palabra poco usada en el habla diaria — hay que darle contexto la primera vez. |
| KASKO | Directísimo, se entiende al instante. | Demasiado genérico: imposible de registrar y suena a repuesto, no a producto premium. |
| VÉRTIGO | Evoca velocidad y adrenalina. | Tres sílabas, y para un producto de seguridad el significado juega en contra: nadie quiere vértigo con casco puesto. |

**Elegido: YELMO.** Corto, único, español, y el isotipo sale del nombre.

Se escribe siempre en mayúsculas: `YELMO`. Nunca "Yelmo", nunca "yelmo".

---

## 2. Logo

Tres piezas, en `public/marca/` y como componentes React en `src/components/Logo.jsx`.

**Isotipo** — silueta de calota con la pantalla calada en forma de Y. La Y es a la
vez la inicial y el visor. Se lee como casco a 16 px y como monograma a cualquier
tamaño. Es la pieza para favicon, avatar y app.

**Wordmark** — dibujado a mano en geometría monolineal, trazo constante. No depende
de ninguna fuente: se ve idéntico en la web, en un vinilo y en un sello.

**Lockup** — isotipo + wordmark en horizontal, separados por un espacio igual a la
mitad del ancho del isotipo. Es la firma por defecto.

### Uso

- **Área de respeto**: como mínimo la altura de la Y del wordmark en los cuatro lados.
- **Tamaño mínimo**: isotipo 16 px; lockup 120 px de ancho.
- Sobre fondo oscuro → `logo-oscuro.svg` (isotipo voltio, wordmark hueso).
- Sobre fondo claro → `logo-claro.svg` (todo en tinta).
- Sobre foto → sólo la versión de un color, encima de una zona tranquila.

### Qué no hacer

No rotarlo, no estirarlo, no ponerle sombra ni degradado, no cambiarle los colores,
no encerrarlo en una caja, no rehacer el wordmark con otra tipografía.

---

## 3. Color

Base casi negra con temperatura cálida, un único acento eléctrico y neutros cálidos
para el texto. Sin azul corporativo — el azul en esta marca sólo existe como color de
producto.

| Token | Hex | Uso |
| --- | --- | --- |
| `tinta-950` | `#0A0A0B` | Fondo de la página |
| `tinta-900` | `#101012` | Superficie de tarjetas y paneles |
| `tinta-800` | `#17171A` | Superficie elevada, fondo de imagen |
| `tinta-700` | `#1F1F23` | Bordes |
| `tinta-600` | `#2A2A30` | Bordes de control |
| `tinta-500` | `#3A3A42` | Bordes activos |
| **`voltio`** | **`#D6FF35`** | **Acento. CTA, precios destacados, estados activos** |
| `voltio-400` | `#E2FF6B` | Hover del acento |
| `voltio-600` | `#B8DE1F` | Acento presionado |
| `hueso` | `#F2EEE6` | Texto principal |
| `arena` | `#D8CFC0` | Texto secundario |
| `topo` | `#8C8377` | Texto terciario, etiquetas |
| `humo` | `#57514A` | Texto deshabilitado, notas al pie |
| `exito` | `#5BD97F` | Confirmaciones |
| `alerta` | `#FFB020` | Avisos de configuración |

**Regla del acento**: el voltio es uno solo por pantalla en jerarquía. Si todo es
voltio, nada es voltio. Va en la acción principal, no en la decoración.

`voltio` sobre `tinta-950` da 15.8:1 de contraste; `hueso` sobre `tinta-950`, 16.4:1.
Los dos pasan AAA. **Texto en voltio sobre blanco no pasa nada** — no usarlo.

Los cascos hi-viz del catálogo se ilustran en `#B9D91C`, deliberadamente más apagado
que el acento, para que un producto nunca se confunda con un botón.

---

## 4. Tipografía

| Rol | Fuente | Peso | Ajuste |
| --- | --- | --- | --- |
| Titulares | **Clash Display** | 600 / 700 | Mayúsculas, `letter-spacing` negativo (−0.03 a −0.04em), `line-height` 0.85–0.95 |
| Cuerpo e interfaz | **General Sans** | 400 / 500 / 600 | Normal, `line-height` 1.5 |
| Datos y códigos | Monoespaciada del sistema | 400 | SKU, wallets, montos en USDT |

Ambas se sirven desde Fontshare (`index.html`). El *fallback* es
`system-ui`, así que si la CDN no responde la página sigue leyéndose.

Escala display (en `tailwind.config.js`, fluida con `clamp`):

- `display-lg` — hero, hasta 8.5rem
- `display-md` — aperturas de sección, hasta 6rem
- `display-sm` — títulos de sección, hasta 3.5rem

---

## 5. Tokens de diseño

Todo vive en `tailwind.config.js`.

**Espaciado** — `seccion` 6rem, `seccion-lg` 9rem, más la escala normal de Tailwind.

**Radios** — `card` 1.25rem, `modal` 1.75rem, `pill` 999px (todos los botones son pastilla).

**Sombras** — sobre fondo oscuro una sombra sola no se ve, así que las elevaciones
combinan sombra con un halo de un píxel:

- `card` — reposo
- `card-hover` — elevada, con halo voltio al 14%
- `panel` — carrito y modal
- `voltio` — glow del botón primario en hover

**Movimiento** — curva de salida `cubic-bezier(0.22, 1, 0.36, 1)` en todo.
Reveals de 0.6–0.7s, hover 0.3s, paneles 0.45s. Sólo se animan `opacity` y
`transform`. Todo respeta `prefers-reduced-motion`.

---

## 6. Tono de voz

**Seguro, directo, un poco irreverente.** Le hablamos de vos a alguien que anda en
moto y no quiere que le vendan humo.

- Frases cortas. Sin adjetivos de folleto ("excelencia", "calidad superior").
- Se puede ser filoso con el producto, nunca con el cliente.
- Nada de urgencia falsa, descuentos inventados ni "¡últimas unidades!".
- La seguridad es el argumento, y se dice sin dramatizar.

| En vez de | Decimos |
| --- | --- |
| "Bienvenidos a nuestra tienda de cascos de alta calidad" | **Tu cabeza no tiene repuesto** |
| "Amplio catálogo disponible" | **94 cascos que sí te vas a poner** |
| "Su carrito se encuentra vacío" | **Todavía no elegiste nada. El asfalto no espera.** |
| "Proceso de pago simplificado" | **Sin tarjetas ni formularios eternos** |
| "Consulte por disponibilidad" | **Solicitar disponibilidad** |
| "Envío gratuito en el área metropolitana" | **Delivery gratis en toda la ciudad** |
| "Garantía de calidad certificada" | **Un casco malo se nota una sola vez** |

El emoji 🐶 aparece en un solo lugar: el botón "Pedir más información". Es un guiño,
no un recurso — no se repite en el resto de la interfaz.
