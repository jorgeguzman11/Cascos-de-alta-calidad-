import Logo from './Logo.jsx';
import { CIUDAD } from '../lib/config.js';
import { enlaceContacto } from '../lib/whatsapp.js';

export default function Footer() {
  return (
    <footer className="border-t border-tinta-800 bg-tinta-950">
      <div className="contenedor grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <div className="text-3xl">
            <Logo />
          </div>
          <p className="mt-4 max-w-xs text-sm text-topo">
            Cascos homologados, precio claro y entrega rápida. La única pieza de tu equipo
            que no admite ahorrar.
          </p>
        </div>

        <div>
          <h3 className="text-xs uppercase tracking-[0.14em] text-humo">Tienda</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <a href="#catalogo" className="text-arena transition-colors hover:text-voltio">
                Catálogo
              </a>
            </li>
            <li>
              <a href="#garantia" className="text-arena transition-colors hover:text-voltio">
                Por qué nosotros
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs uppercase tracking-[0.14em] text-humo">Contacto</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <a
                href={enlaceContacto()}
                target="_blank"
                rel="noreferrer"
                className="text-arena transition-colors hover:text-voltio"
              >
                WhatsApp
              </a>
            </li>
            <li className="text-topo">Delivery gratis en {CIUDAD}</li>
            <li className="text-topo">Pickup en tienda</li>
          </ul>
        </div>
      </div>

      <div className="contenedor flex flex-col gap-2 border-t border-tinta-800 py-6 text-xs text-humo sm:flex-row sm:justify-between">
        <p>© {new Date().getFullYear()} YELMO</p>
        <p>Precios en USD. Aceptamos USDT y transferencia.</p>
      </div>
    </footer>
  );
}
