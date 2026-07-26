import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY;

/**
 * `null` cuando no hay credenciales: la tienda funciona igual contra el
 * catálogo local. Sólo se usa la anon key — la service_role jamás toca el
 * frontend, porque con ella se podría leer costo_base.
 */
export const supabase = url && anon ? createClient(url, anon) : null;

export const hayBaseDeDatos = Boolean(supabase);
