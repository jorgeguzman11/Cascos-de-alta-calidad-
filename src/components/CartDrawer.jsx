import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCarrito } from '../store/CartContext.jsx';
import { formatUsd } from '../lib/pricing.js';
import Checkout from './Checkout.jsx';
import Precio from './Precio.jsx';

/** Panel lateral: entra deslizando desde la derecha. */
export default function CartDrawer() {
  const { items, subtotal, abierto, cerrar, cambiarCantidad, quitar } = useCarrito();
  const menosMovimiento = useReducedMotion();
  const [enCheckout, setEnCheckout] = useState(false);

  useEffect(() => {
    if (!abierto) return;
    const alTeclear = (e) => e.key === 'Escape' && cerrar();
    const overflowPrevio = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', alTeclear);
    return () => {
      document.body.style.overflow = overflowPrevio;
      window.removeEventListener('keydown', alTeclear);
    };
  }, [abierto, cerrar]);

  useEffect(() => {
    if (!abierto) setEnCheckout(false);
  }, [abierto]);

  const desliza = menosMovimiento
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : { initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '100%' } };

  return (
    <AnimatePresence>
      {abierto && (
        <motion.div
          className="fixed inset-0 z-[80] flex justify-end"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <div className="absolute inset-0 bg-tinta-950/80 backdrop-blur-sm" onClick={cerrar} aria-hidden />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Carrito"
            {...desliza}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex h-full w-full max-w-md flex-col border-l border-tinta-700
                       bg-tinta-900 shadow-panel"
          >
            <header className="flex items-center justify-between border-b border-tinta-700 px-5 py-4">
              <h2 className="titular text-lg text-hueso">
                {enCheckout ? 'Cerrar el pedido' : 'Tu carrito'}
              </h2>
              <button
                onClick={cerrar}
                className="grid h-9 w-9 place-items-center rounded-pill border border-tinta-600
                           text-arena transition-colors hover:border-voltio/50 hover:text-hueso"
                aria-label="Cerrar carrito"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                </svg>
              </button>
            </header>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
                <p className="titular text-xl text-hueso">Todavía no elegiste nada</p>
                <p className="text-sm text-topo">
                  El asfalto no espera. Volvé al catálogo y agarrá el tuyo.
                </p>
                <button onClick={cerrar} className="boton-secundario mt-2">
                  Ver cascos
                </button>
              </div>
            ) : enCheckout ? (
              <Checkout onVolver={() => setEnCheckout(false)} />
            ) : (
              <>
                <ul className="flex-1 divide-y divide-tinta-700 overflow-y-auto px-5">
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <motion.li
                        key={`${item.id}-${item.talla ?? ''}`}
                        layout={!menosMovimiento}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        className="flex gap-3 overflow-hidden py-4"
                      >
                        <img
                          src={item.imagen.replace('.webp', '@sm.webp')}
                          alt=""
                          width="72"
                          height="72"
                          className="h-18 w-18 shrink-0 rounded-xl border border-tinta-700 object-cover"
                          style={{ width: 72, height: 72 }}
                        />
                        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                          <p className="truncate text-sm font-medium text-hueso">{item.nombre}</p>
                          <p className="font-mono text-xs text-topo">
                            {item.sku}
                            {item.talla ? ` · talla ${item.talla}` : ''}
                          </p>

                          <div className="mt-auto flex items-center justify-between gap-2">
                            <div className="flex items-center rounded-pill border border-tinta-600">
                              <button
                                onClick={() => cambiarCantidad(item.id, item.talla, item.cantidad - 1)}
                                className="grid h-8 w-8 place-items-center text-arena transition-colors hover:text-voltio"
                                aria-label="Quitar una unidad"
                              >
                                −
                              </button>
                              <span className="w-6 text-center text-sm tabular-nums">{item.cantidad}</span>
                              <button
                                onClick={() => cambiarCantidad(item.id, item.talla, item.cantidad + 1)}
                                className="grid h-8 w-8 place-items-center text-arena transition-colors hover:text-voltio"
                                aria-label="Agregar una unidad"
                              >
                                +
                              </button>
                            </div>
                            <span className="text-sm font-medium text-hueso">
                              {formatUsd(item.precio_usd * item.cantidad)}
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => quitar(item.id, item.talla)}
                          className="self-start text-xs text-humo transition-colors hover:text-hueso"
                          aria-label={`Quitar ${item.nombre}`}
                        >
                          Quitar
                        </button>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>

                <footer className="border-t border-tinta-700 px-5 py-4">
                  <div className="flex items-end justify-between">
                    <span className="text-sm text-topo">Subtotal</span>
                    <Precio valor={subtotal} className="items-end" />
                  </div>
                  <p className="mt-1 text-xs text-humo">El envío se elige en el paso siguiente.</p>
                  <button
                    onClick={() => setEnCheckout(true)}
                    className="boton-primario mt-4 w-full py-3.5"
                  >
                    Continuar
                  </button>
                </footer>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
