/**
 * Fuente del catálogo.
 *
 * Si hay credenciales de Supabase, lee de la vista `productos_publicos` — que
 * por definición NO expone costo_base. Si no las hay, usa el JSON compilado que
 * viaja con el bundle. En los dos casos el cliente sólo ve precio_usd.
 */
import productosLocales from '../data/productos.json';
import { supabase } from './supabase.js';

export async function cargarProductos() {
  if (!supabase) return { productos: productosLocales, origen: 'local' };

  const { data, error } = await supabase
    .from('productos_publicos')
    .select('*')
    .order('marca')
    .order('familia');

  if (error || !data?.length) {
    if (error) console.warn('[yelmo] Supabase no respondió, uso el catálogo local:', error.message);
    return { productos: productosLocales, origen: 'local' };
  }
  return { productos: data, origen: 'supabase' };
}

/** Facetas para los filtros, derivadas del catálogo que haya cargado. */
export function facetas(productos) {
  const unicos = (clave) => [...new Set(productos.map(clave))].sort();
  return {
    marcas: unicos((p) => p.marca),
    tipos: unicos((p) => p.tipo),
  };
}

export function filtrar(productos, { marca, tipo, busqueda, orden }) {
  const q = busqueda.trim().toLowerCase();

  const resultado = productos.filter((p) => {
    if (marca && p.marca !== marca) return false;
    if (tipo && p.tipo !== tipo) return false;
    if (!q) return true;
    return (
      p.nombre.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.familia.toLowerCase().includes(q)
    );
  });

  const criterios = {
    destacados: (a, b) => Number(b.destacado) - Number(a.destacado) || a.precio_usd - b.precio_usd,
    'precio-asc': (a, b) => a.precio_usd - b.precio_usd,
    'precio-desc': (a, b) => b.precio_usd - a.precio_usd,
    nombre: (a, b) => a.nombre.localeCompare(b.nombre, 'es'),
  };
  return resultado.sort(criterios[orden] ?? criterios.destacados);
}
