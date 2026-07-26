/**
 * Motor de precios — TAREA 2. CAPA PRIVADA.
 *
 * Vive en scripts/ a propósito: nada del frontend puede importar de acá, así
 * que ni el markup ni la fórmula viajan al bundle del cliente. El cliente sólo
 * recibe el `precio_usd` ya calculado.
 *
 * Regla:  precio_venta = redondeoArriba99(costo_base * MARKUP)
 *
 * `redondeoArriba99` sube al siguiente dólar entero y le pone terminación .99:
 *
 *    43.20  -> 44.99
 *    12.05  -> 13.99
 *   162.00  -> 162.99
 */

export const MARKUP = 1.35;

/** Redondea hacia arriba al siguiente entero y aplica terminación .99. */
export function redondeoArriba99(valor) {
  // Centavos enteros para no arrastrar error de coma flotante.
  const centavos = Math.round(valor * 100);
  const dolares = Math.ceil(centavos / 100);
  return (dolares * 100 + 99) / 100;
}

/** costo_base (USD) -> precio de venta (USD) con terminación .99 */
export function precioVenta(costoBase) {
  return redondeoArriba99(costoBase * MARKUP);
}
