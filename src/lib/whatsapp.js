import { WHATSAPP } from './config.js';
import { formatUsd, formatUsdt } from './pricing.js';
import { USDT } from './config.js';

const enlace = (texto) =>
  `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;

/** Botón "Solicitar disponibilidad" de cada producto. */
export function enlaceDisponibilidad(producto) {
  return enlace(`Hola, quiero consultar disponibilidad del casco ${producto.nombre}`);
}

export function enlaceContacto() {
  return enlace('Hola, quiero hacer una consulta sobre los cascos.');
}

/** Pedido completo, formateado para pegarse en el chat. */
export function enlacePedido({ items, cliente, envio, pago, subtotal, total }) {
  const lineas = [
    '*NUEVO PEDIDO — YELMO*',
    '',
    '*Productos*',
    ...items.map(
      (i) =>
        `• ${i.cantidad}× ${i.nombre} (${i.sku})` +
        `${i.talla ? ` — talla ${i.talla}` : ''} — ${formatUsd(i.precio_usd * i.cantidad)}`
    ),
    '',
    `*Subtotal:* ${formatUsd(subtotal)}`,
    `*Envío:* ${envio.nombre} — ${envio.costo ? formatUsd(envio.costo) : 'Gratis'}`,
    `*Total:* ${formatUsd(total)}  ·  ${formatUsdt(total, USDT.tasa)}`,
    '',
    '*Cliente*',
    `Nombre: ${cliente.nombre}`,
    `Teléfono: ${cliente.telefono}`,
    ...(cliente.direccion ? [`Dirección: ${cliente.direccion}`] : []),
    ...(cliente.nota ? [`Nota: ${cliente.nota}`] : []),
    '',
    `*Método de pago:* ${pago.nombre}`,
  ];
  return enlace(lineas.join('\n'));
}
