import { motion, useReducedMotion } from 'framer-motion';

/**
 * Aparición al entrar en viewport: fade + traslación corta.
 * Sólo anima `opacity` y `transform`, que el compositor resuelve sin repintar.
 */
export function Reveal({ children, delay = 0, y = 24, className = '', as = 'div' }) {
  const menosMovimiento = useReducedMotion();
  const Etiqueta = motion[as] ?? motion.div;

  if (menosMovimiento) {
    const Plano = as;
    return <Plano className={className}>{children}</Plano>;
  }

  return (
    <Etiqueta
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-64px' }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Etiqueta>
  );
}

/** Contenedor que escalona a sus hijos `<ItemStagger>`. */
export function Stagger({ children, className = '', escalon = 0.05 }) {
  const menosMovimiento = useReducedMotion();
  if (menosMovimiento) return <div className={className}>{children}</div>;

  return (
    <motion.div
      className={className}
      initial="oculto"
      whileInView="visible"
      viewport={{ once: true, margin: '-80px' }}
      variants={{ visible: { transition: { staggerChildren: escalon } } }}
    >
      {children}
    </motion.div>
  );
}

export const variantesItem = {
  oculto: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

export function ItemStagger({ children, className = '' }) {
  const menosMovimiento = useReducedMotion();
  if (menosMovimiento) return <div className={className}>{children}</div>;
  return (
    <motion.div className={className} variants={variantesItem}>
      {children}
    </motion.div>
  );
}
