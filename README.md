# YELMO

Tienda de cascos. React + Vite + Tailwind + Supabase.
94 productos extraídos de los catálogos SMK 2025 y GIVI 11.7 / 12.5.

> ⚠️ **Este repositorio contiene costos de compra.**
> `data/catalogo.fuente.json`, `data/catalogo.privado.json` y `supabase/seed.sql`
> incluyen `costo_base`. Mantené el repo privado.

---

## Arrancar

```bash
npm install
cp .env.example .env      # opcional: sin esto igual funciona con el catálogo local
npm run dev               # http://localhost:5173
```

Sin configurar nada, la tienda levanta contra `src/data/productos.json`. Supabase
es opcional y sólo hace falta para persistir pedidos.

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run catalog:build` | Recompila el catálogo desde `data/catalogo.fuente.json` |
| `npm run catalog:images` | Regenera los WebP de producto |
| `npm run catalog:extract` | Extrae las imágenes embebidas de los PDFs |
| `npm run catalog` | `catalog:build` + `catalog:images` |

---

## Cómo está separado el costo del precio

El requisito es que `costo_base` no llegue nunca al cliente. Se resuelve en tres capas:

```
data/catalogo.fuente.json      ← costos. Se edita a mano.
        │  npm run catalog:build
        ├──> data/catalogo.privado.json   costos + margen. Nunca se importa desde src/.
        ├──> supabase/seed.sql            costos. Se corre con service_role.
        └──> src/data/productos.json      SIN costos. Es lo único que ve el navegador.
```

- La fórmula de venta vive en `scripts/lib/precios.mjs`, **fuera de `src/`**. Nada del
  frontend puede importarla, así que ni el markup ni la fórmula entran al bundle.
- `src/lib/pricing.js` sólo formatea el `precio_usd` que ya viene calculado.
- `npm run catalog:build` falla si aparece `costo_base`/`markup`/`margen` en
  `src/data/productos.json`, o si algún archivo de `src/` importa `precios.mjs`.
- En Supabase, `productos` tiene RLS sin ninguna policy de SELECT. La tienda lee la
  vista `productos_publicos`, que no tiene la columna.

Para verificarlo sobre el build:

```bash
npm run build
grep -rE "costo_base|markup|1\.35" dist/assets/*.js   # no debe devolver nada
```

### La regla de precios

```
precio_venta = ceil(costo_base × 1.35) + 0.99
```

Sube siempre al dólar entero siguiente y termina en `.99`.

| Costo | ×1.35 | Precio |
| --- | --- | --- |
| $80 | 108.00 | **$108.99** |
| $110 | 148.50 | **$149.99** |
| $120 | 162.00 | **$162.99** |
| $360 | 486.00 | **$486.99** |

> **Una diferencia con el enunciado.** De los tres ejemplos del brief, la fórmula
> reproduce dos exactos: `43.20 → 44.99` ✅ y `12.05 → 13.99` ✅. El tercero,
> `87.10 → 89.99`, se sale de la regla: redondear hacia arriba a terminación .99 da
> **88.99**, y 89.99 saltea un dólar entero. Se implementó la regla consistente.
> Si querés que sea 89.99, avisá y ajusto `redondeoArriba99`.

El equivalente en USDT se calcula a la paridad 1:1 (`VITE_USDT_RATE`, editable si
querés aplicar el spread de tu exchange).

---

## Imágenes de producto

**Estado actual: los 94 productos usan ilustraciones vectoriales generadas**, no las
fotos del proveedor.

Los PDFs viven en tu Drive, pero desde el entorno donde se armó esto
`drive.google.com` está bloqueado por la política de red, y bajarlos por el conector
de Drive habría significado meter 30 MB de base64 en memoria. Así que las fotos
reales no se pudieron extraer acá. El camino queda armado y probado:

```bash
mkdir -p assets/pdf && cp "CATALOGO CASCO SMK 2025.pdf" assets/pdf/
npm run catalog:extract          # -> assets/originales/*.png
# renombrá cada archivo con el código del casco: assets/originales/HX25BN900.png
npm run catalog:images           # los detecta y arma los WebP
```

`generate-images.mjs` prefiere `assets/originales/<SKU>.<ext>` sobre la ilustración,
así que la migración es incremental: los que renombres pasan a foto real, el resto
sigue ilustrado. El renombrado es manual porque el PDF no asocia cada imagen con su
código.

Las ilustraciones se dibujan de frente y se colorean según el tipo (integral,
modular, jet, semintegral) y los colores del catálogo. Salen en WebP con alfa,
900 px y 420 px, ~2.3 MB en total para las 188.

---

## Supabase

```sql
-- SQL Editor, en este orden:
\i supabase/schema.sql
\i supabase/seed.sql   -- contiene costos: corré esto vos, con service_role
```

**Tablas**

- `productos` — catálogo con `costo_base`. `precio_usd` es columna generada
  (`ceil(costo_base * 1.35) + 0.99`), así que no puede desincronizarse del costo.
- `productos_publicos` — vista sin `costo_base`. Es lo que consume la tienda.
- `pedidos` / `pedido_items` — pedidos con el precio congelado al momento de la compra.
- `margenes` — vista de trabajo con margen bruto y porcentual. Sólo `service_role`.

**RLS**

- `productos`: sin policies. Ni anon ni authenticated pueden tocarla.
- `pedidos` y `pedido_items`: sólo INSERT para anon. No hay SELECT — por eso el id
  del pedido se genera en el cliente en vez de leerlo de vuelta.

---

## Configuración

Todo en `.env` (ver `.env.example`). Lo que hace falta antes de vender de verdad:

| Variable | Para qué |
| --- | --- |
| `VITE_USDT_WALLET` | Sin esto el checkout avisa que la wallet se coordina por WhatsApp |
| `VITE_BANCO_*` | Datos de la transferencia |
| `VITE_ENVIO_NACIONAL` | Costo del envío nacional (por defecto $8) |
| `VITE_CIUDAD` | Aparece en "Delivery gratis en …" |
| `VITE_WHATSAPP` | Por defecto 584149178194 |

Nunca pongas la `service_role` key en un `VITE_*`: todo lo que lleva ese prefijo
termina en el bundle del cliente, y con esa key se podría leer `costo_base`.

---

## Estructura

```
data/                    catálogo fuente y compilado (PRIVADO, con costos)
scripts/
  build-catalog.mjs      fuente -> JSON público + seed.sql + guardias anti-fuga
  generate-images.mjs    ilustraciones o fotos reales -> WebP
  extract-pdf-images.mjs PDFs -> PNG
  lib/precios.mjs        markup y redondeo (privado, fuera de src/)
  lib/helmet-svg.mjs     ilustración vectorial de casco
src/
  lib/                   supabase, catálogo, pedidos, whatsapp, formato de precios
  store/CartContext.jsx  carrito persistente en localStorage
  components/            Header, Hero, Catalogo, ProductCard, ProductModal,
                         CartDrawer, Checkout, Logo, Reveal, QR, Precio
supabase/                schema.sql + seed.sql
public/marca/            logo claro, oscuro e isotipo
BRAND.md                 guía de marca
```

---

## Movimiento

- **Lenis** para el scroll suave, desactivado entero con `prefers-reduced-motion`.
- **Framer Motion** para los reveals (fade + 24-28px de traslación, stagger de 40 ms
  en la grilla), el modal, y el carrito que entra deslizando desde la derecha.
- Hover: la card se eleva 6px y la imagen hace zoom al 106%.
- Sólo se animan `opacity` y `transform` — el compositor los resuelve sin repintar.
- Con movimiento reducido todos los componentes renderizan en su estado final: nada
  queda invisible esperando una animación que no va a correr.

---

## Verificado

- Build de producción limpio, 116 kB gzip de JS.
- Recorrido completo en Chromium (1440×900 y 390×844): catálogo, filtros, modal de
  specs, carrito, checkout, QR de wallet, totales con y sin envío.
- Sin errores de consola salvo la CDN de fuentes, bloqueada por la red del entorno
  donde se construyó.
- `prefers-reduced-motion`: la primera tarjeta renderiza con `opacity: 1`.
- El extractor de PDFs, probado contra un PDF sintético con JPEG embebidos.
- Sin rastro de `costo_base`, `markup` ni `1.35` en el bundle.
