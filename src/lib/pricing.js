/**
 * Formateo de precios para el cliente. CAPA PÚBLICA.
 *
 * Acá sólo hay presentación: recibe el `precio_usd` que ya viene calculado en
 * el catálogo y lo muestra. La fórmula de venta y el costo de compra viven en
 * `scripts/lib/precios.mjs`, que nunca se importa desde `src/`.
 */

/**
 * Equivalente en USDT. Es una stablecoin 1:1 con el dólar, pero la tasa queda
 * configurable por si se quiere aplicar el spread del exchange.
 */
export function aUsdt(precioUsd, tasa = 1) {
  return Math.round(precioUsd * tasa * 100) / 100;
}

export function formatUsd(valor) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(valor);
}

export function formatUsdt(valor, tasa = 1) {
  return `${aUsdt(valor, tasa).toFixed(2)} USDT`;
}
