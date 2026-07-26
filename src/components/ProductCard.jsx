import { useCarrito } from '../store/CartContext.jsx';
import { enlaceDisponibilidad } from '../lib/whatsapp.js';
import Precio from './Precio.jsx';

/**
 * Ficha de producto. Los tres botones del brief:
 *   1. Pedir más información 🐶  -> abre el modal
 *   2. Solicitar disponibilidad  -> WhatsApp con mensaje precargado
 *   3. Agregar al carrito
 *
 * El hover eleva la card y hace un zoom leve de la imagen; ambas cosas son
 * `transform`, así que no fuerzan layout.
 */
export default function ProductCard({ producto, onAbrirFicha }) {
  const { agregar } = useCarrito();
  const { certificacion, acabado } = producto.especificaciones;

  return (
    <article
      className="group relative flex flex-col overflow-hidden rounded-card border border-tinta-700
                 bg-tinta-900 shadow-card transition-all duration-500 ease-salida
                 hover:-translate-y-1.5 hover:border-tinta-600 hover:shadow-card-hover
                 motion-reduce:hover:translate-y-0"
    >
      <button
        onClick={() => onAbrirFicha(producto)}
        className="relative block aspect-square overflow-hidden bg-tinta-800"
        aria-label={`Ver ficha de ${producto.nombre}`}
      >
        <img
          src={producto.imagen.replace('.webp', '@sm.webp')}
          alt={producto.nombre}
          width="420"
          height="420"
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-700 ease-salida
                     group-hover:scale-[1.06] motion-reduce:group-hover:scale-100"
        />
        {producto.destacado && (
          <span className="absolute left-3 top-3 etiqueta border-voltio/40 bg-voltio/15 text-voltio">
            Nuevo diseño
          </span>
        )}
      </button>

      <div className="flex flex-1 flex-col gap-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="etiqueta">{producto.marca}</span>
          <span className="etiqueta">{producto.tipo}</span>
          {certificacion && <span className="etiqueta">{certificacion}</span>}
        </div>

        <div>
          <h3 className="titular text-base leading-tight text-hueso sm:text-lg">
            {producto.familia}
          </h3>
          <p className="mt-1 text-sm text-topo">
            {acabado ? `${acabado} · ` : ''}
            <span className="font-mono text-xs">{producto.sku}</span>
          </p>
        </div>

        <Precio valor={producto.precio_usd} className="mt-auto" />

        <div className="flex flex-col gap-2">
          <button
            onClick={() => agregar(producto)}
            className="boton-primario w-full"
          >
            Agregar al carrito
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => onAbrirFicha(producto)} className="boton-secundario px-2 text-xs">
              Más info <span aria-hidden>🐶</span>
            </button>
            <a
              href={enlaceDisponibilidad(producto)}
              target="_blank"
              rel="noreferrer"
              className="boton-secundario px-2 text-center text-xs"
            >
              Disponibilidad
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
