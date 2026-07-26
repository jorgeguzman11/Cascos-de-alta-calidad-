import { ItemStagger, Reveal, Stagger } from './Reveal.jsx';
import { CIUDAD } from '../lib/config.js';

const PUNTOS = [
  {
    titulo: 'Homologación de verdad',
    texto:
      'ECE 22.06 en toda la línea SMK. No vendemos cascos de adorno ni "tipo" nada.',
  },
  {
    titulo: 'El precio que ves',
    texto:
      'Sin descuentos inventados sobre precios inflados. Un número, en USD, y su equivalente en USDT.',
  },
  {
    titulo: `Delivery gratis en ${CIUDAD}`,
    texto:
      'Cero costo de envío dentro de la ciudad. Si preferís, lo apartamos y lo retirás en tienda.',
  },
  {
    titulo: 'Te respondemos',
    texto:
      'Un humano del otro lado del WhatsApp. Te ayudamos con la talla antes de que compres, no después.',
  },
];

export default function Garantia() {
  return (
    <section id="garantia" className="scroll-mt-24 border-y border-tinta-800 bg-tinta-900/40 py-seccion">
      <div className="contenedor">
        <Reveal>
          <p className="etiqueta">Por qué nosotros</p>
          <h2 className="titular mt-4 max-w-2xl text-display-sm texto-equilibrado text-hueso">
            Un casco malo se nota una sola vez
          </h2>
        </Reveal>

        <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4" escalon={0.07}>
          {PUNTOS.map((punto, indice) => (
            <ItemStagger key={punto.titulo}>
              <div className="h-full rounded-card border border-tinta-700 bg-tinta-900 p-6
                              transition-colors duration-500 hover:border-voltio/40">
                <span className="titular text-sm text-voltio">
                  {String(indice + 1).padStart(2, '0')}
                </span>
                <h3 className="titular mt-4 text-lg text-hueso">{punto.titulo}</h3>
                <p className="mt-2 text-sm leading-relaxed text-topo">{punto.texto}</p>
              </div>
            </ItemStagger>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
