import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Logo from './Logo.jsx';
import { useCarrito } from '../store/CartContext.jsx';
import { enlaceContacto } from '../lib/whatsapp.js';

export default function Header() {
  const { unidades, abrir } = useCarrito();
  const [compacto, setCompacto] = useState(false);

  useEffect(() => {
    const alScroll = () => setCompacto(window.scrollY > 24);
    alScroll();
    window.addEventListener('scroll', alScroll, { passive: true });
    return () => window.removeEventListener('scroll', alScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ease-salida ${
        compacto
          ? 'border-b border-tinta-700/80 bg-tinta-950/85 backdrop-blur-xl'
          : 'border-b border-transparent'
      }`}
    >
      <div className="contenedor flex h-16 items-center justify-between gap-4 sm:h-20">
        <a href="#inicio" className="text-2xl sm:text-[1.7rem]" aria-label="YELMO, inicio">
          <Logo />
        </a>

        <nav className="hidden items-center gap-1 md:flex">
          <a href="#catalogo" className="boton-fantasma">
            Catálogo
          </a>
          <a href="#garantia" className="boton-fantasma">
            Por qué nosotros
          </a>
          <a
            href={enlaceContacto()}
            target="_blank"
            rel="noreferrer"
            className="boton-fantasma"
          >
            Escribinos
          </a>
        </nav>

        <button onClick={abrir} className="boton-secundario relative pr-4" aria-label="Abrir carrito">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M3 5h2l2.2 10.5a2 2 0 0 0 2 1.5h7.4a2 2 0 0 0 2-1.6L20 8H6" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="10" cy="20" r="1.4" fill="currentColor" stroke="none" />
            <circle cx="17" cy="20" r="1.4" fill="currentColor" stroke="none" />
          </svg>
          <span className="hidden sm:inline">Carrito</span>
          {unidades > 0 && (
            <motion.span
              key={unidades}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 500, damping: 26 }}
              className="ml-0.5 grid h-5 min-w-5 place-items-center rounded-pill bg-voltio px-1.5
                         text-[0.7rem] font-semibold text-tinta-950"
            >
              {unidades}
            </motion.span>
          )}
        </button>
      </div>
    </header>
  );
}
