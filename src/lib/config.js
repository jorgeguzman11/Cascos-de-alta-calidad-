/**
 * Configuración de tienda. Todo sale de variables VITE_* (ver .env.example),
 * con valores por defecto razonables para correr en local sin configurar nada.
 */

const env = import.meta.env;

export const WHATSAPP = env.VITE_WHATSAPP || '584149178194';

export const CIUDAD = env.VITE_CIUDAD || 'la ciudad';

export const USDT = {
  red: env.VITE_USDT_RED || 'TRC20',
  wallet: env.VITE_USDT_WALLET || '',
  tasa: Number(env.VITE_USDT_RATE || 1),
};

export const BANCO = {
  nombre: env.VITE_BANCO_NOMBRE || '',
  titular: env.VITE_BANCO_TITULAR || '',
  documento: env.VITE_BANCO_DOCUMENTO || '',
  cuenta: env.VITE_BANCO_CUENTA || '',
  telefono: env.VITE_BANCO_TELEFONO || '',
};

export const ENVIOS = [
  {
    id: 'delivery',
    nombre: `Delivery en ${CIUDAD}`,
    detalle: 'Te lo llevamos. Hoy si pedís temprano.',
    costo: 0,
    insignia: 'Gratis',
  },
  {
    id: 'pickup',
    nombre: 'Pickup en tienda',
    detalle: 'Lo apartamos y lo retirás cuando quieras.',
    costo: 0,
    insignia: 'Gratis',
  },
  {
    id: 'nacional',
    nombre: 'Envío nacional',
    detalle: 'A cualquier parte del país, 24–72 h.',
    costo: Number(env.VITE_ENVIO_NACIONAL || 8),
  },
];

export const PAGOS = [
  {
    id: 'usdt',
    nombre: 'USDT',
    detalle: `Red ${USDT.red}. Confirmación en minutos.`,
  },
  {
    id: 'transferencia',
    nombre: 'Transferencia bancaria',
    detalle: 'Pago móvil o transferencia en bolívares al cambio del día.',
  },
];
