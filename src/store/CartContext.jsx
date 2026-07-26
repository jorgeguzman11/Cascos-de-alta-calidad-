/**
 * Carrito persistente en localStorage.
 *
 * Guarda sólo id, sku, nombre, imagen, precio_usd, talla y cantidad. El precio
 * se revalida contra el catálogo al cargar, así una lista vieja en el navegador
 * no puede fijar un precio que ya cambió.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const CLAVE = 'yelmo:carrito:v1';
const CarritoContext = createContext(null);

const leerAlmacenado = () => {
  try {
    const bruto = localStorage.getItem(CLAVE);
    return bruto ? JSON.parse(bruto) : [];
  } catch {
    return [];
  }
};

const claveItem = (producto, talla) => `${producto.id}::${talla ?? ''}`;

export function CarritoProvider({ children, productos = [] }) {
  const [items, setItems] = useState(leerAlmacenado);
  const [abierto, setAbierto] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(items));
    } catch {
      /* modo privado sin cuota: el carrito sigue viviendo en memoria */
    }
  }, [items]);

  // Revalida precios y descarta SKU que ya no existen en el catálogo.
  useEffect(() => {
    if (!productos.length) return;
    setItems((previos) => {
      const porId = new Map(productos.map((p) => [p.id, p]));
      const siguientes = previos
        .filter((i) => porId.has(i.id))
        .map((i) => ({ ...i, precio_usd: porId.get(i.id).precio_usd }));
      const cambio =
        siguientes.length !== previos.length ||
        siguientes.some((s, n) => s.precio_usd !== previos[n].precio_usd);
      return cambio ? siguientes : previos;
    });
  }, [productos]);

  const agregar = useCallback((producto, { talla = null, cantidad = 1 } = {}) => {
    setItems((previos) => {
      const clave = claveItem(producto, talla);
      const existente = previos.find((i) => claveItem(i, i.talla) === clave);
      if (existente) {
        return previos.map((i) =>
          claveItem(i, i.talla) === clave ? { ...i, cantidad: i.cantidad + cantidad } : i
        );
      }
      return [
        ...previos,
        {
          id: producto.id,
          sku: producto.sku,
          nombre: producto.nombre,
          imagen: producto.imagen,
          precio_usd: producto.precio_usd,
          talla,
          cantidad,
        },
      ];
    });
    setAbierto(true);
  }, []);

  const cambiarCantidad = useCallback((id, talla, cantidad) => {
    setItems((previos) =>
      cantidad <= 0
        ? previos.filter((i) => !(i.id === id && i.talla === talla))
        : previos.map((i) => (i.id === id && i.talla === talla ? { ...i, cantidad } : i))
    );
  }, []);

  const quitar = useCallback((id, talla) => {
    setItems((previos) => previos.filter((i) => !(i.id === id && i.talla === talla)));
  }, []);

  const vaciar = useCallback(() => setItems([]), []);

  const valor = useMemo(() => {
    const unidades = items.reduce((n, i) => n + i.cantidad, 0);
    const subtotal =
      Math.round(items.reduce((n, i) => n + i.precio_usd * i.cantidad, 0) * 100) / 100;
    return {
      items,
      unidades,
      subtotal,
      abierto,
      abrir: () => setAbierto(true),
      cerrar: () => setAbierto(false),
      agregar,
      cambiarCantidad,
      quitar,
      vaciar,
    };
  }, [items, abierto, agregar, cambiarCantidad, quitar, vaciar]);

  return <CarritoContext.Provider value={valor}>{children}</CarritoContext.Provider>;
}

export function useCarrito() {
  const ctx = useContext(CarritoContext);
  if (!ctx) throw new Error('useCarrito debe usarse dentro de <CarritoProvider>');
  return ctx;
}
