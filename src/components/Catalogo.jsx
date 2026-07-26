import { useMemo, useState } from 'react';
import { facetas, filtrar } from '../lib/catalogo.js';
import { ItemStagger, Reveal, Stagger } from './Reveal.jsx';
import ProductCard from './ProductCard.jsx';

export default function Catalogo({ productos, onAbrirFicha }) {
  const [marca, setMarca] = useState('');
  const [tipo, setTipo] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [orden, setOrden] = useState('destacados');
  const [visibles, setVisibles] = useState(24);

  const { marcas, tipos } = useMemo(() => facetas(productos), [productos]);
  const resultado = useMemo(
    () => filtrar(productos, { marca, tipo, busqueda, orden }),
    [productos, marca, tipo, busqueda, orden]
  );

  const reiniciar = (accion) => () => {
    accion();
    setVisibles(24);
  };

  const Chip = ({ activo, children, onClick }) => (
    <button
      onClick={onClick}
      className={`shrink-0 rounded-pill border px-3.5 py-2 text-sm transition-colors duration-300 ${
        activo
          ? 'border-voltio bg-voltio text-tinta-950'
          : 'border-tinta-600 text-arena hover:border-voltio/50 hover:text-hueso'
      }`}
    >
      {children}
    </button>
  );

  return (
    <section id="catalogo" className="scroll-mt-24 py-seccion">
      <div className="contenedor">
        <Reveal>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="etiqueta">El catálogo</p>
              <h2 className="titular mt-4 text-display-sm text-hueso">
                Elegí el tuyo
              </h2>
              <p className="mt-3 max-w-md text-arena">
                Integral, modular o jet. Todos con homologación y todos en stock rotativo —
                si no está, lo conseguimos.
              </p>
            </div>

            <label className="relative block w-full sm:max-w-xs">
              <span className="sr-only">Buscar casco</span>
              <input
                type="search"
                value={busqueda}
                onChange={(e) => {
                  setBusqueda(e.target.value);
                  setVisibles(24);
                }}
                placeholder="Buscar modelo o código…"
                className="campo pl-10"
              />
              <svg
                viewBox="0 0 24 24"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-humo"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
              </svg>
            </label>
          </div>
        </Reveal>

        <Reveal delay={0.05}>
          <div className="mt-8 flex flex-col gap-3">
            <div className="sin-barra flex gap-2 overflow-x-auto pb-1">
              <Chip activo={!marca && !tipo} onClick={reiniciar(() => { setMarca(''); setTipo(''); })}>
                Todos
              </Chip>
              {marcas.map((m) => (
                <Chip key={m} activo={marca === m} onClick={reiniciar(() => setMarca(marca === m ? '' : m))}>
                  {m}
                </Chip>
              ))}
              <span className="mx-1 w-px shrink-0 bg-tinta-600" aria-hidden />
              {tipos.map((t) => (
                <Chip key={t} activo={tipo === t} onClick={reiniciar(() => setTipo(tipo === t ? '' : t))}>
                  {t}
                </Chip>
              ))}
            </div>

            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-topo">
                {resultado.length} {resultado.length === 1 ? 'casco' : 'cascos'}
              </p>
              <label className="flex items-center gap-2 text-sm text-topo">
                Ordenar
                <select
                  value={orden}
                  onChange={(e) => setOrden(e.target.value)}
                  className="rounded-xl border border-tinta-600 bg-tinta-900 px-3 py-2 text-sm text-hueso
                             focus:border-voltio/60 focus:outline-none"
                >
                  <option value="destacados">Destacados</option>
                  <option value="precio-asc">Precio: menor a mayor</option>
                  <option value="precio-desc">Precio: mayor a menor</option>
                  <option value="nombre">Nombre</option>
                </select>
              </label>
            </div>
          </div>
        </Reveal>

        {resultado.length === 0 ? (
          <p className="mt-16 text-center text-arena">
            Nada con ese criterio. Probá con menos filtros — o escribinos y lo buscamos nosotros.
          </p>
        ) : (
          <Stagger
            className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            escalon={0.04}
          >
            {resultado.slice(0, visibles).map((producto) => (
              <ItemStagger key={producto.id}>
                <ProductCard producto={producto} onAbrirFicha={onAbrirFicha} />
              </ItemStagger>
            ))}
          </Stagger>
        )}

        {visibles < resultado.length && (
          <div className="mt-10 flex justify-center">
            <button onClick={() => setVisibles((n) => n + 24)} className="boton-secundario px-8 py-3.5">
              Ver {Math.min(24, resultado.length - visibles)} más
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
