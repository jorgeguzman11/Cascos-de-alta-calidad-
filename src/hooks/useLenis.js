import { useEffect } from 'react';
import Lenis from 'lenis';
import { useReducedMotion } from 'framer-motion';

/**
 * Scroll suave global. Se apaga por completo si el sistema pide menos
 * movimiento: en ese caso el scroll nativo es el comportamiento correcto.
 * Devuelve nada; el rAF se limpia al desmontar.
 */
export function useLenis() {
  const menosMovimiento = useReducedMotion();

  useEffect(() => {
    if (menosMovimiento) return;

    const lenis = new Lenis({
      duration: 1.05,
      // Exponencial invertida: arranca rápido y frena largo.
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      // En táctil el scroll nativo ya se siente bien y evita pelear con el SO.
      smoothTouch: false,
    });

    let cuadro;
    const bucle = (tiempo) => {
      lenis.raf(tiempo);
      cuadro = requestAnimationFrame(bucle);
    };
    cuadro = requestAnimationFrame(bucle);

    return () => {
      cancelAnimationFrame(cuadro);
      lenis.destroy();
    };
  }, [menosMovimiento]);
}
