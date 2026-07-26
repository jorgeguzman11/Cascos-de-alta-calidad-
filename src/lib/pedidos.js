import { supabase } from './supabase.js';

/**
 * Registra el pedido en Supabase. Best-effort: la venta se cierra por WhatsApp,
 * así que si no hay base configurada esto no hace nada y no rompe el checkout.
 *
 * El id se genera acá en vez de leerlo de vuelta: la RLS de `pedidos` sólo
 * permite INSERT, no SELECT, así que un `.select()` posterior fallaría.
 *
 * Se guardan los precios de venta tal como los vio el cliente. El costo no
 * viaja nunca desde el navegador — vive sólo en la tabla `productos`.
 */
export async function guardarPedido({ items, cliente, envio, pago, subtotal, total }) {
  if (!supabase) return null;

  const pedidoId =
    globalThis.crypto?.randomUUID?.() ??
    // Navegadores sin randomUUID (o contextos no seguros).
    'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
    });

  const { error } = await supabase.from('pedidos').insert({
    id: pedidoId,
    cliente_nombre: cliente.nombre.trim(),
    cliente_telefono: cliente.telefono.trim(),
    cliente_direccion: cliente.direccion?.trim() || null,
    nota: cliente.nota?.trim() || null,
    envio_metodo: envio.id,
    envio_costo: envio.costo,
    pago_metodo: pago.id,
    subtotal,
    total,
  });

  if (error) throw error;

  const { error: errorItems } = await supabase.from('pedido_items').insert(
    items.map((i) => ({
      pedido_id: pedidoId,
      producto_id: i.id,
      sku: i.sku,
      nombre: i.nombre,
      talla: i.talla,
      cantidad: i.cantidad,
      precio_unitario: i.precio_usd,
    }))
  );

  if (errorItems) throw errorItems;
  return pedidoId;
}
