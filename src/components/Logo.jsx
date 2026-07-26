/**
 * Identidad YELMO.
 *
 * Isotipo — silueta de calota con la pantalla calada en forma de Y. La Y es a
 * la vez la inicial y el visor: se lee como casco a 16px y como monograma a
 * cualquier tamaño.
 *
 * Wordmark — dibujado a mano en geometría monolineal, no depende de ninguna
 * fuente. Eso lo hace idéntico en la web, en un vinilo y en un sello.
 *
 * Ambos se dibujan con `currentColor`, así que heredan el color del contenedor
 * y la versión clara/oscura sale de aplicar `text-hueso` o `text-tinta-950`.
 */

export function Isotipo({ className = '', acento = 'currentColor' }) {
  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-label="YELMO">
      <defs>
        <mask id="yelmo-visor">
          <rect width="100" height="100" fill="#fff" />
          <path
            d="M 22 30 L 50 54 L 78 30 M 50 54 L 50 86"
            fill="none"
            stroke="#000"
            strokeWidth="13"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </mask>
      </defs>
      <path
        d="M 50 6
           C 75 6 91 24 91 49
           L 91 78 C 91 87 85 93 76 93
           L 24 93 C 15 93 9 87 9 78
           L 9 49 C 9 24 25 6 50 6 Z"
        fill={acento}
        mask="url(#yelmo-visor)"
      />
    </svg>
  );
}

/** Wordmark geométrico. Trazo constante, ojo abierto, sin serifas. */
export function Wordmark({ className = '' }) {
  const trazo = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 14,
    strokeLinecap: 'square',
    strokeLinejoin: 'miter',
  };
  return (
    <svg viewBox="0 0 396 80" className={className} role="img" aria-label="YELMO">
      {/* Y */}
      <path d="M 7 7 L 33 40 L 59 7 M 33 40 L 33 73" {...trazo} />
      {/* E */}
      <g transform="translate(84 0)">
        <path d="M 7 7 L 7 73 M 7 7 L 56 7 M 7 40 L 45 40 M 7 73 L 56 73" {...trazo} />
      </g>
      {/* L */}
      <g transform="translate(165 0)">
        <path d="M 7 7 L 7 73 L 56 73" {...trazo} />
      </g>
      {/* M */}
      <g transform="translate(246 0)">
        <path d="M 7 73 L 7 7 L 33 44 L 59 7 L 59 73" {...trazo} />
      </g>
      {/* O */}
      <g transform="translate(330 0)">
        <ellipse cx="33" cy="40" rx="26" ry="33" {...trazo} />
      </g>
    </svg>
  );
}

/** Lockup horizontal: isotipo + wordmark. Es la firma por defecto. */
export default function Logo({ className = '', acento = '#D6FF35' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Isotipo className="h-[1.6em] w-[1.6em] shrink-0" acento={acento} />
      <Wordmark className="h-[0.82em] w-auto" />
    </span>
  );
}
