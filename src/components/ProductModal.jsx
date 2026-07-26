import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCarrito } from '../store/CartContext.jsx';
import { enlaceDisponibilidad } from '../lib/whatsapp.js';
import Precio from './Precio.jsx';

/** Botón "Pedir más información 🐶": specs completas y foto ampliada. */
export default function ProductModal({ producto, onCerrar }) {
  const { agregar } = useCarrito();
  const menosMovimiento = useReducedMotion();
  const [talla, setTalla] = useState(null);

  const tallas = producto?.especificaciones?.tallas ?? [];

  useEffect(() => {
    setTalla(tallas[1] ?? tallas[0] ?? null);
  }, [producto?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Cerrar con Escape y bloquear el scroll del fondo mientras está abierto.
  useEffect(() => {
    if (!producto) return;
    const alTeclear = (e) => e.key === 'Escape' && onCerrar();
    const overflowPrevio = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', alTeclear);
    return () => {
      document.body.style.overflow = overflowPrevio;
      window.removeEventListener('keydown', alTeclear);
    };
  }, [producto, onCerrar]);

  const specs = producto?.especificaciones;

  const filas = specs
    ? [
        ['Tipo', specs.tipo],
        ['Línea', specs.linea],
        ['Acabado', specs.acabado],
        ['Certificación', specs.certificacion ?? 'Consultar por lote'],
        ['Material', specs.material],
        ['Colores', specs.colores?.length ? specs.colores.join(' · ') : null],
        ['Tallas', specs.tallas?.join(' · ')],
        ['Viseras', specs.viseras_disponibles?.length ? specs.viseras_disponibles.join(' · ') : null],
        ['Código', producto.sku],
      ].filter(([, valor]) => valor)
    : [];

  return (
    <AnimatePresence>
      {producto && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <div
            className="absolute inset-0 bg-tinta-950/85 backdrop-blur-sm"
            onClick={onCerrar}
            aria-hidden
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={producto.nombre}
            initial={menosMovimiento ? { opacity: 0 } : { opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={menosMovimiento ? { opacity: 0 } : { opacity: 0, y: 30, scale: 0.98 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-t-modal
                       border border-tinta-700 bg-tinta-900 shadow-panel sm:rounded-modal"
          >
            <button
              onClick={onCerrar}
              className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-pill
                         border border-tinta-600 bg-tinta-950/80 text-arena transition-colors
                         hover:border-voltio/50 hover:text-hueso"
              aria-label="Cerrar"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              </svg>
            </button>

            <div className="grid gap-0 md:grid-cols-2">
              <div className="bg-tinta-800">
                <img
                  src={producto.imagen}
                  alt={producto.nombre}
                  width="900"
                  height="900"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex flex-col gap-5 p-5 sm:p-7">
                <div>
                  <div className="flex flex-wrap gap-1.5">
                    <span className="etiqueta">{producto.marca}</span>
                    <span className="etiqueta">{specs.tipo}</span>
                  </div>
                  <h2 className="titular mt-3 text-2xl leading-tight text-hueso sm:text-3xl">
                    {producto.familia}
                  </h2>
                  {specs.acabado && <p className="mt-1 text-sm text-arena">{specs.acabado}</p>}
                </div>

                <Precio valor={producto.precio_usd} tamano="lg" />

                <dl className="divide-y divide-tinta-700 border-y border-tinta-700 text-sm">
                  {filas.map(([clave, valor]) => (
                    <div key={clave} className="flex gap-4 py-2.5">
                      <dt className="w-28 shrink-0 text-topo">{clave}</dt>
                      <dd className="text-hueso">{valor}</dd>
                    </div>
                  ))}
                </dl>

                {tallas.length > 0 && (
                  <div>
                    <p className="mb-2 text-xs uppercase tracking-[0.12em] text-topo">Talla</p>
                    <div className="flex flex-wrap gap-2">
                      {tallas.map((t) => (
                        <button
                          key={t}
                          onClick={() => setTalla(t)}
                          className={`h-10 min-w-10 rounded-xl border px-3 text-sm font-medium
                                      transition-colors duration-200 ${
                                        talla === t
                                          ? 'border-voltio bg-voltio text-tinta-950'
                                          : 'border-tinta-600 text-arena hover:border-voltio/50 hover:text-hueso'
                                      }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                    <p className="mt-2 text-xs text-humo">
                      ¿Dudás con la talla? Escribinos y la sacamos en un mensaje.
                    </p>
                  </div>
                )}

                <div className="mt-auto flex flex-col gap-2">
                  <button
                    onClick={() => {
                      agregar(producto, { talla });
                      onCerrar();
                    }}
                    className="boton-primario w-full py-3.5"
                  >
                    Agregar al carrito
                  </button>
                  <a
                    href={enlaceDisponibilidad(producto)}
                    target="_blank"
                    rel="noreferrer"
                    className="boton-secundario w-full py-3.5"
                  >
                    Solicitar disponibilidad
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
