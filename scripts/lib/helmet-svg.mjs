/**
 * Ilustración vectorial de casco, de frente, parametrizada por tipo y colores.
 *
 * Genera las imágenes de catálogo (`npm run catalog:images`). Es un marcador de
 * posición deliberadamente gráfico: cuando existan las fotos reales del
 * proveedor, `scripts/extract-pdf-images.mjs` las deja en `assets/originales/`
 * y el generador las prefiere automáticamente.
 *
 * Se dibuja de frente porque la forma es simétrica y se lee igual de bien en
 * los 94 SKU: calota + abertura. La abertura es lo que distingue al integral
 * (visor en banda) del abierto (cara descubierta).
 */

const CALOTA_CERRADA = `M 400 138
  C 528 138 630 232 646 366
  C 652 414 654 468 648 516
  C 640 578 606 638 546 650
  L 492 650
  C 476 594 442 566 400 566
  C 358 566 324 594 308 650
  L 254 650
  C 194 638 160 578 152 516
  C 146 468 148 414 154 366
  C 170 232 272 138 400 138 Z`;

const CALOTA_ABIERTA = `M 400 144
  C 528 144 630 238 646 372
  C 652 420 654 474 648 522
  C 640 584 606 640 546 648
  L 254 648
  C 194 640 160 584 152 522
  C 146 474 148 420 154 372
  C 170 238 272 144 400 144 Z`;

const TIPOS = {
  Integral: {
    calota: CALOTA_CERRADA,
    // Banda de visor enrasada en la calota.
    abertura: `M 214 344
      C 214 314 300 294 400 294
      C 500 294 586 314 586 344
      L 586 426
      C 586 454 500 470 400 470
      C 300 470 214 454 214 426 Z`,
    ventilaMenton: true,
  },

  Modular: {
    calota: CALOTA_CERRADA,
    abertura: `M 214 344
      C 214 314 300 294 400 294
      C 500 294 586 314 586 344
      L 586 426
      C 586 454 500 470 400 470
      C 300 470 214 454 214 426 Z`,
    ventilaMenton: true,
    // Línea de apertura de la mentonera abatible.
    lineaModular: 'M 176 502 C 280 528 520 528 624 502',
  },

  Jet: {
    calota: CALOTA_ABIERTA,
    // Cara descubierta: la abertura llega hasta el borde inferior.
    abertura: `M 400 296
      C 486 296 552 336 552 396
      L 552 646
      L 248 646
      L 248 396
      C 248 336 314 296 400 296 Z`,
    abierto: true,
  },

  Semintegral: {
    calota: CALOTA_ABIERTA,
    abertura: `M 400 330
      C 478 330 538 366 538 420
      L 538 646
      L 262 646
      L 262 420
      C 262 366 322 330 400 330 Z`,
    abierto: true,
    // Demi jet: pantalla corta apoyada sobre la abertura.
    pantallaCorta: `M 262 420
      C 262 366 322 330 400 330
      C 478 330 538 366 538 420
      L 538 462
      C 538 414 478 386 400 386
      C 322 386 262 414 262 462 Z`,
  },
};

const PALETA = {
  negro: '#17171B',
  'negro mate': '#1B1B1F',
  blanco: '#E9E7E1',
  gris: '#6B6F75',
  titanio: '#8C8880',
  rojo: '#CE2B2F',
  azul: '#2350A8',
  'azul mate': '#2B4C86',
  celeste: '#4FA6DC',
  amarillo: '#EFC01F',
  'amarillo fluo': '#C3DE1E',
  fluorescente: '#B9D91C',
  'hi-viz': '#B9D91C',
  dorado: '#C4A02F',
  plata: '#B4B8BD',
  rosado: '#E4779C',
  fucsia: '#D22F7D',
  carbono: '#232630',
  mate: '#2A2A2F',
};

// Los códigos SMK "SOLID" no traen nombre de color en el catálogo; el sufijo
// numérico sólo tiñe la ilustración, no se publica como spec del producto.
const TINTE_SMK = {
  100: 'blanco',
  200: 'negro',
  300: 'rojo',
  400: 'hi-viz',
  500: 'azul',
  600: 'gris',
};

function aclarar(hex, cantidad) {
  const n = parseInt(hex.slice(1), 16);
  const canal = (d) => {
    const v = (n >> d) & 0xff;
    return Math.min(255, Math.round(v + (255 - v) * cantidad));
  };
  return `#${((canal(16) << 16) | (canal(8) << 8) | canal(0)).toString(16).padStart(6, '0')}`;
}

function oscurecer(hex, cantidad) {
  const n = parseInt(hex.slice(1), 16);
  const canal = (d) => Math.round(((n >> d) & 0xff) * (1 - cantidad));
  return `#${((canal(16) << 16) | (canal(8) << 8) | canal(0)).toString(16).padStart(6, '0')}`;
}

/** Deriva los dos colores de la ilustración a partir del producto. */
export function coloresDe(producto) {
  const nombrados = (producto.especificaciones.colores ?? [])
    .map((c) => PALETA[c.toLowerCase()])
    .filter(Boolean);

  if (nombrados.length >= 2) return { principal: nombrados[0], secundario: nombrados[1] };
  if (nombrados.length === 1)
    return { principal: nombrados[0], secundario: aclarar(nombrados[0], 0.35) };

  const sufijo = producto.sku.match(/(\d{3})$/)?.[1];
  const base = PALETA[TINTE_SMK[sufijo]] ?? PALETA.negro;
  const esGrafico = !Object.prototype.hasOwnProperty.call(TINTE_SMK, sufijo);
  const acentos = ['#C3DE1E', '#CE2B2F', '#EFC01F', '#4FA6DC', '#D22F7D', '#C4A02F'];
  const hash = [...producto.sku].reduce((a, c) => a + c.charCodeAt(0), 0);
  return {
    principal: base,
    secundario: esGrafico ? acentos[hash % acentos.length] : aclarar(base, 0.3),
  };
}

/**
 * @param {object} producto entrada de src/data/productos.json
 * @param {object} opciones { fondo, ancho }
 */
export function helmetSvg(producto, { fondo = null, ancho = 900 } = {}) {
  const spec = TIPOS[producto.tipo] ?? TIPOS.Integral;
  const { principal, secundario } = coloresDe(producto);
  const esMate = /matt|mate/i.test(producto.especificaciones.acabado ?? '');
  const id = producto.id.replace(/[^a-z0-9]/g, '');
  const borde = oscurecer(principal, 0.6);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${ancho}" viewBox="0 0 800 800">
  <defs>
    <linearGradient id="c${id}" x1="0.16" y1="0" x2="0.84" y2="1">
      <stop offset="0%" stop-color="${aclarar(principal, esMate ? 0.14 : 0.34)}"/>
      <stop offset="46%" stop-color="${principal}"/>
      <stop offset="100%" stop-color="${oscurecer(principal, 0.44)}"/>
    </linearGradient>
    <linearGradient id="v${id}" x1="0.1" y1="0" x2="0.9" y2="1">
      <stop offset="0%" stop-color="#4A515E"/>
      <stop offset="38%" stop-color="#171A20"/>
      <stop offset="100%" stop-color="#07080B"/>
    </linearGradient>
    <linearGradient id="f${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${aclarar(secundario, 0.18)}"/>
      <stop offset="100%" stop-color="${oscurecer(secundario, 0.22)}"/>
    </linearGradient>
    <radialGradient id="p${id}" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0%" stop-color="#000" stop-opacity="0.5"/>
      <stop offset="100%" stop-color="#000" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="k${id}"><path d="${spec.calota}"/></clipPath>
  </defs>

  ${fondo ? `<rect width="800" height="800" fill="${fondo}"/>` : ''}
  <ellipse cx="400" cy="686" rx="248" ry="26" fill="url(#p${id})"/>

  <path d="${spec.calota}" fill="url(#c${id})"/>

  <g clip-path="url(#k${id})">
    <!-- franja gráfica central -->
    <path d="M 348 120 L 452 120 C 462 400 466 560 470 690 L 330 690 C 334 560 338 400 348 120 Z" fill="url(#f${id})" opacity="0.95"/>
    <!-- brillo especular -->
    <path d="M 196 372 C 200 250 268 176 356 158 C 292 202 250 282 244 380 Z"
          fill="#FFFFFF" opacity="${esMate ? 0.05 : 0.2}"/>
    <!-- sombras laterales, dan volumen a la calota -->
    <path d="M 592 120 L 700 120 L 700 700 L 566 700 Z" fill="#000000" opacity="0.2"/>
    <path d="M 100 120 L 176 120 L 200 700 L 100 700 Z" fill="#000000" opacity="0.12"/>
    <!-- ventilación superior -->
    <rect x="352" y="176" width="96" height="20" rx="10" fill="${borde}" opacity="0.9"/>
    <rect x="256" y="214" width="52" height="16" rx="8" fill="${borde}" opacity="0.7"/>
    <rect x="492" y="214" width="52" height="16" rx="8" fill="${borde}" opacity="0.7"/>
  </g>

  <!-- abertura / visor -->
  <path d="${spec.abertura}" fill="url(#v${id})"/>
  <path d="${spec.abertura}" fill="none" stroke="${borde}" stroke-width="8"/>
  ${spec.pantallaCorta
    ? `<path d="${spec.pantallaCorta}" fill="url(#v${id})" stroke="${borde}" stroke-width="6"/>`
    : ''}
  <!-- reflejo sobre el visor -->
  ${spec.abierto
    ? ''
    : `<path d="M 246 330 C 300 308 380 300 448 304 L 436 344 C 372 340 300 348 252 366 Z"
             fill="#FFFFFF" opacity="0.12"/>`}

  ${spec.lineaModular
    ? `<path d="${spec.lineaModular}" fill="none" stroke="${borde}" stroke-width="7" stroke-linecap="round" opacity="0.85"/>`
    : ''}
  ${spec.ventilaMenton
    ? `<rect x="356" y="592" width="88" height="22" rx="11" fill="${borde}" opacity="0.9"/>`
    : ''}

  <path d="${spec.calota}" fill="none" stroke="${borde}" stroke-width="5"/>
</svg>`;
}
