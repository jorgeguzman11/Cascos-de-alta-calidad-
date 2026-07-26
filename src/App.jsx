import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useLenis } from './hooks/useLenis.js';
import { cargarProductos } from './lib/catalogo.js';
import { CarritoProvider } from './store/CartContext.jsx';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Catalogo from './components/Catalogo.jsx';
import Garantia from './components/Garantia.jsx';
import Footer from './components/Footer.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import ProductModal from './components/ProductModal.jsx';

export default function App() {
  useLenis();
  const menosMovimiento = useReducedMotion();

  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [ficha, setFicha] = useState(null);

  useEffect(() => {
    let vigente = true;
    cargarProductos().then(({ productos }) => {
      if (!vigente) return;
      setProductos(productos);
      setCargando(false);
    });
    return () => {
      vigente = false;
    };
  }, []);

  // El más caro del catálogo hace de protagonista del hero.
  const destacado = productos.reduce(
    (mejor, p) => (!mejor || p.precio_usd > mejor.precio_usd ? p : mejor),
    null
  );

  return (
    <CarritoProvider productos={productos}>
      <Header />

      <AnimatePresence mode="wait">
        {cargando ? (
          <motion.div
            key="cargando"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="grid min-h-screen place-items-center"
          >
            <p className="titular animate-latido text-sm tracking-[0.3em] text-topo">
              CARGANDO
            </p>
          </motion.div>
        ) : (
          <motion.main
            key="tienda"
            initial={menosMovimiento ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <Hero destacado={destacado} onVerFicha={setFicha} />
            <Catalogo productos={productos} onAbrirFicha={setFicha} />
            <Garantia />
            <Footer />
          </motion.main>
        )}
      </AnimatePresence>

      <CartDrawer />
      <ProductModal producto={ficha} onCerrar={() => setFicha(null)} />
    </CarritoProvider>
  );
}
