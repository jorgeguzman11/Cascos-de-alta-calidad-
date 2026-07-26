import { formatUsd, formatUsdt } from '../lib/pricing.js';
import { USDT } from '../lib/config.js';

/**
 * Precio al cliente: siempre USD y su equivalente en USDT.
 * `costo_base` no existe en este lado de la aplicación.
 */
export default function Precio({ valor, tamano = 'md', className = '' }) {
  const tamanos = {
    sm: ['text-base', 'text-[0.7rem]'],
    md: ['text-xl', 'text-[0.72rem]'],
    lg: ['text-3xl sm:text-4xl', 'text-xs'],
  };
  const [usd, usdt] = tamanos[tamano] ?? tamanos.md;

  return (
    <div className={`flex flex-col ${className}`}>
      <span className={`titular ${usd} leading-none tracking-tight text-hueso`}>
        {formatUsd(valor)}
      </span>
      <span className={`${usdt} mt-1 font-mono uppercase tracking-wide text-topo`}>
        ≈ {formatUsdt(valor, USDT.tasa)}
      </span>
    </div>
  );
}
