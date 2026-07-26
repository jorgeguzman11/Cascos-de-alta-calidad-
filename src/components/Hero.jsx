import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

/**
 * Hero: tipografía grande con el casco por detrás, en parallax ligero.
 * El casco se mueve más lento que el texto, lo que da profundidad sin que nada
 * “flote”. Con prefers-reduced-motion el parallax se apaga y todo queda quieto.
 */
export default function Hero({ destacado, onVerFicha }) {
  const seccion = useRef(null);
  const menosMovimiento = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: seccion,
    offset: ['start start', 'end start'],
  });

  const yCasco = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const yTexto = useTransform(scrollYProgress, [0, 1], ['0%', '-14%']);
  const opacidad = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const estiloCasco = menosMovimiento ? undefined : { y: yCasco };
  const estiloTexto = menosMovimiento ? undefined : { y: yTexto, opacity: opacidad };

  const aparecer = (delay) =>
    menosMovimiento
      ? {}
      : {
          initial: { opacity: 0, y: 26 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] },
        };

  return (
    <section
      id="inicio"
      ref={seccion}
      className="relative flex min-h-[100svh] items-center overflow-hidden pb-16 pt-24 sm:pt-28"
    >
      {/* halo de acento */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[34rem] w-[34rem] -translate-x-1/2
                   -translate-y-1/2 rounded-full bg-voltio/10 blur-[120px] sm:h-[46rem] sm:w-[46rem]"
      />

      {/* El casco vive detrás del titular. El centrado va en el contenedor y el
          parallax en el hijo: framer escribe `transform`, así que si se
          mezclaran, el translate de centrado se perdería. */}
      {destacado && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-0 grid place-items-center"
        >
          <motion.div style={estiloCasco} {...aparecer(0.15)} className="relative">
            {/* halo detrás del casco: lo despega del fondo casi negro */}
            <div
              className="absolute left-1/2 top-1/2 h-[125%] w-[125%] -translate-x-1/2 -translate-y-1/2
                         rounded-full bg-voltio/[0.13] blur-[90px]"
            />
            <img
              src={destacado.imagen}
              alt=""
              width="900"
              height="900"
              fetchpriority="high"
              className="relative w-[min(86vw,32rem)] brightness-[1.35] contrast-[1.05]
                         drop-shadow-[0_50px_70px_rgba(0,0,0,0.85)] lg:w-[min(58vw,40rem)]"
            />
          </motion.div>
        </div>
      )}

      {/* Velo que despega el texto del casco sin apagarlo del todo. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[5]
                   bg-[radial-gradient(ellipse_at_center,rgba(10,10,11,0.55)_0%,rgba(10,10,11,0.35)_45%,rgba(10,10,11,0.88)_100%)]"
      />

      <div className="contenedor relative z-10">
        <motion.div style={estiloTexto} className="text-center">
          <motion.p
            {...aparecer(0)}
            className="etiqueta mx-auto border-voltio/30 bg-voltio/10 text-voltio backdrop-blur-sm"
          >
            Homologados · SMK &amp; GIVI
          </motion.p>

          <motion.h1
            {...aparecer(0.08)}
            className="titular mt-6 text-display-lg texto-equilibrado text-hueso
                       [text-shadow:0_2px_40px_rgba(10,10,11,0.9)]"
          >
            Tu cabeza
            <br />
            <span className="text-voltio">no tiene</span> repuesto
          </motion.h1>

          <motion.p
            {...aparecer(0.16)}
            className="mx-auto mt-7 max-w-xl texto-equilibrado text-base text-arena sm:text-lg"
          >
            94 cascos que sí te vas a poner. Certificación real, precio sin vueltas y
            delivery gratis en toda la ciudad.
          </motion.p>

          <motion.div
            {...aparecer(0.24)}
            className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <a href="#catalogo" className="boton-primario w-full px-7 py-3.5 sm:w-auto">
              Ver los 94 cascos
            </a>
            {destacado && (
              <button
                onClick={() => onVerFicha(destacado)}
                className="boton-secundario w-full px-7 py-3.5 backdrop-blur-sm sm:w-auto"
              >
                Mirá el HX29 Carbon
              </button>
            )}
          </motion.div>

          <motion.ul
            {...aparecer(0.34)}
            className="mx-auto mt-10 flex max-w-3xl flex-wrap items-center justify-center gap-2"
          >
            {['ECE 22.06', 'Delivery gratis en la ciudad', 'USDT o transferencia'].map((item) => (
              <li key={item} className="etiqueta backdrop-blur-sm">
                {item}
              </li>
            ))}
          </motion.ul>
        </motion.div>
      </div>
    </section>
  );
}
