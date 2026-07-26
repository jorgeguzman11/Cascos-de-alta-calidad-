/**
 * Tokens de diseño de YELMO.
 * Base oscura profunda + un único acento eléctrico (voltio) + neutros cálidos.
 * Nada de azul corporativo: el azul sólo existe como color de producto.
 */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Base: casi negro, con temperatura levemente cálida.
        tinta: {
          950: '#0A0A0B',
          900: '#101012',
          800: '#17171A',
          700: '#1F1F23',
          600: '#2A2A30',
          500: '#3A3A42',
        },
        // Acento eléctrico. Único, alto contraste sobre tinta.
        voltio: {
          DEFAULT: '#D6FF35',
          400: '#E2FF6B',
          600: '#B8DE1F',
          700: '#94B313',
        },
        // Neutros cálidos para texto y superficies claras.
        hueso: '#F2EEE6',
        arena: '#D8CFC0',
        topo: '#8C8377',
        humo: '#57514A',
        // Semánticos
        exito: '#5BD97F',
        alerta: '#FFB020',
      },
      fontFamily: {
        display: ['"Clash Display"', '"General Sans"', 'system-ui', 'sans-serif'],
        sans: ['"General Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      fontSize: {
        // Escala display para titulares grandes.
        'display-sm': ['clamp(2.5rem, 8vw, 3.5rem)', { lineHeight: '0.95', letterSpacing: '-0.03em' }],
        'display-md': ['clamp(3.5rem, 12vw, 6rem)', { lineHeight: '0.9', letterSpacing: '-0.035em' }],
        'display-lg': ['clamp(3.5rem, 12.5vw, 8.5rem)', { lineHeight: '0.85', letterSpacing: '-0.04em' }],
      },
      spacing: {
        // Ritmo vertical de secciones.
        seccion: '6rem',
        'seccion-lg': '9rem',
        18: '4.5rem',
        22: '5.5rem',
      },
      borderRadius: {
        card: '1.25rem',
        pill: '999px',
        modal: '1.75rem',
      },
      boxShadow: {
        // Elevaciones sobre fondo oscuro: sombra + halo sutil.
        card: '0 1px 2px rgba(0,0,0,.4), 0 8px 24px -12px rgba(0,0,0,.7)',
        'card-hover':
          '0 2px 4px rgba(0,0,0,.45), 0 24px 48px -16px rgba(0,0,0,.85), 0 0 0 1px rgba(214,255,53,.14)',
        panel: '0 32px 80px -24px rgba(0,0,0,.9)',
        voltio: '0 0 0 1px rgba(214,255,53,.35), 0 8px 32px -8px rgba(214,255,53,.28)',
      },
      transitionTimingFunction: {
        salida: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      keyframes: {
        marquesina: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        latido: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.35' },
        },
      },
      animation: {
        marquesina: 'marquesina 40s linear infinite',
        latido: 'latido 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
