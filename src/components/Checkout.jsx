import { useMemo, useState } from 'react';
import { useCarrito } from '../store/CartContext.jsx';
import { BANCO, ENVIOS, PAGOS, USDT } from '../lib/config.js';
import { formatUsd, formatUsdt } from '../lib/pricing.js';
import { enlacePedido } from '../lib/whatsapp.js';
import { guardarPedido } from '../lib/pedidos.js';
import QR from './QR.jsx';

function Copiable({ valor, etiqueta }) {
  const [copiado, setCopiado] = useState(false);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(valor);
    } catch {
      // Contextos sin permiso de portapapeles (http://, algún navegador viejo).
      const campo = document.createElement('textarea');
      campo.value = valor;
      campo.style.position = 'fixed';
      campo.style.opacity = '0';
      document.body.appendChild(campo);
      campo.select();
      document.execCommand('copy');
      campo.remove();
    }
    setCopiado(true);
    setTimeout(() => setCopiado(false), 1800);
  };

  return (
    <div className="flex items-center gap-2 rounded-xl border border-tinta-600 bg-tinta-950 p-2.5">
      <div className="min-w-0 flex-1">
        {etiqueta && <p className="text-[0.65rem] uppercase tracking-[0.12em] text-humo">{etiqueta}</p>}
        <p className="break-all font-mono text-xs text-hueso">{valor}</p>
      </div>
      <button
        onClick={copiar}
        className={`shrink-0 rounded-pill px-3 py-1.5 text-xs font-medium transition-all duration-300 ${
          copiado ? 'bg-exito text-tinta-950' : 'bg-voltio text-tinta-950 hover:bg-voltio-400'
        }`}
      >
        {copiado ? '¡Copiado!' : 'Copiar'}
      </button>
    </div>
  );
}

export default function Checkout({ onVolver }) {
  const { items, subtotal, vaciar } = useCarrito();

  const [envio, setEnvio] = useState(ENVIOS[0]);
  const [pago, setPago] = useState(PAGOS[0]);
  const [cliente, setCliente] = useState({ nombre: '', telefono: '', direccion: '', nota: '' });
  const [enviando, setEnviando] = useState(false);

  const total = useMemo(
    () => Math.round((subtotal + envio.costo) * 100) / 100,
    [subtotal, envio]
  );

  const requiereDireccion = envio.id !== 'pickup';
  const listo =
    cliente.nombre.trim().length > 1 &&
    cliente.telefono.trim().length > 5 &&
    (!requiereDireccion || cliente.direccion.trim().length > 4);

  const confirmar = async () => {
    if (!listo || enviando) return;
    setEnviando(true);

    const pedido = { items, cliente, envio, pago, subtotal, total };
    // La venta se cierra por WhatsApp; el registro en base es best-effort y no
    // debe bloquear al cliente si Supabase no está configurado o falla.
    const url = enlacePedido(pedido);
    const ventana = window.open(url, '_blank', 'noopener');

    try {
      await guardarPedido(pedido);
    } catch (error) {
      console.warn('[yelmo] no se pudo registrar el pedido:', error.message);
    }

    if (!ventana) window.location.href = url;
    vaciar();
    setEnviando(false);
  };

  const Opcion = ({ activo, onClick, titulo, detalle, extra, insignia }) => (
    <button
      onClick={onClick}
      className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors duration-300 ${
        activo ? 'border-voltio bg-voltio/5' : 'border-tinta-600 hover:border-tinta-500'
      }`}
    >
      <span
        className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border ${
          activo ? 'border-voltio' : 'border-tinta-500'
        }`}
      >
        {activo && <span className="h-2 w-2 rounded-full bg-voltio" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className="text-sm font-medium text-hueso">{titulo}</span>
          {insignia && (
            <span className="rounded-pill bg-voltio/15 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide text-voltio">
              {insignia}
            </span>
          )}
        </span>
        <span className="mt-0.5 block text-xs text-topo">{detalle}</span>
      </span>
      {extra && <span className="shrink-0 text-sm text-hueso">{extra}</span>}
    </button>
  );

  return (
    <div className="flex flex-1 flex-col overflow-y-auto">
      <div className="flex-1 space-y-6 px-5 py-5">
        <p className="text-sm text-topo">
          Sin tarjetas ni formularios eternos. Elegís cómo te llega, cómo pagás, y cerramos
          por WhatsApp.
        </p>

        <section>
          <h3 className="mb-2.5 text-xs uppercase tracking-[0.14em] text-topo">Cómo te llega</h3>
          <div className="space-y-2">
            {ENVIOS.map((opcion) => (
              <Opcion
                key={opcion.id}
                activo={envio.id === opcion.id}
                onClick={() => setEnvio(opcion)}
                titulo={opcion.nombre}
                detalle={opcion.detalle}
                insignia={opcion.insignia}
                extra={opcion.costo ? formatUsd(opcion.costo) : null}
              />
            ))}
          </div>
        </section>

        <section>
          <h3 className="mb-2.5 text-xs uppercase tracking-[0.14em] text-topo">Cómo pagás</h3>
          <div className="space-y-2">
            {PAGOS.map((opcion) => (
              <Opcion
                key={opcion.id}
                activo={pago.id === opcion.id}
                onClick={() => setPago(opcion)}
                titulo={opcion.nombre}
                detalle={opcion.detalle}
              />
            ))}
          </div>

          {pago.id === 'usdt' && (
            <div className="mt-3 space-y-3 rounded-xl border border-tinta-700 bg-tinta-950/60 p-3">
              {USDT.wallet ? (
                <>
                  <div className="flex items-start gap-3">
                    <QR valor={USDT.wallet} tamano={132} />
                    <div className="min-w-0 flex-1 space-y-2">
                      <p className="text-xs text-topo">
                        Red <span className="text-hueso">{USDT.red}</span>. Mandá exactamente{' '}
                        <span className="text-voltio">{formatUsdt(total, USDT.tasa)}</span>.
                      </p>
                      <Copiable valor={USDT.wallet} etiqueta="Wallet" />
                    </div>
                  </div>
                  <p className="text-xs text-humo">
                    Enviá el comprobante por WhatsApp y despachamos.
                  </p>
                </>
              ) : (
                <p className="text-xs text-alerta">
                  Falta cargar <code className="font-mono">VITE_USDT_WALLET</code> en el archivo{' '}
                  <code className="font-mono">.env</code>. Mientras tanto coordinamos la wallet
                  por WhatsApp.
                </p>
              )}
            </div>
          )}

          {pago.id === 'transferencia' && (
            <div className="mt-3 space-y-2 rounded-xl border border-tinta-700 bg-tinta-950/60 p-3">
              {BANCO.nombre || BANCO.cuenta ? (
                <>
                  {BANCO.nombre && <Copiable valor={BANCO.nombre} etiqueta="Banco" />}
                  {BANCO.titular && <Copiable valor={BANCO.titular} etiqueta="Titular" />}
                  {BANCO.documento && <Copiable valor={BANCO.documento} etiqueta="Documento" />}
                  {BANCO.cuenta && <Copiable valor={BANCO.cuenta} etiqueta="Cuenta" />}
                  {BANCO.telefono && <Copiable valor={BANCO.telefono} etiqueta="Pago móvil" />}
                </>
              ) : (
                <p className="text-xs text-alerta">
                  Faltan los datos bancarios en <code className="font-mono">.env</code>{' '}
                  (<code className="font-mono">VITE_BANCO_*</code>). Por ahora se coordinan
                  por WhatsApp.
                </p>
              )}
            </div>
          )}
        </section>

        <section className="space-y-2">
          <h3 className="mb-2.5 text-xs uppercase tracking-[0.14em] text-topo">Tus datos</h3>
          <input
            className="campo"
            placeholder="Nombre y apellido"
            value={cliente.nombre}
            onChange={(e) => setCliente({ ...cliente, nombre: e.target.value })}
          />
          <input
            className="campo"
            type="tel"
            placeholder="Teléfono / WhatsApp"
            value={cliente.telefono}
            onChange={(e) => setCliente({ ...cliente, telefono: e.target.value })}
          />
          {requiereDireccion && (
            <input
              className="campo"
              placeholder={envio.id === 'nacional' ? 'Dirección y ciudad' : 'Dirección de entrega'}
              value={cliente.direccion}
              onChange={(e) => setCliente({ ...cliente, direccion: e.target.value })}
            />
          )}
          <textarea
            className="campo min-h-20 resize-y"
            placeholder="Nota (opcional): talla, color, referencia…"
            value={cliente.nota}
            onChange={(e) => setCliente({ ...cliente, nota: e.target.value })}
          />
        </section>

        <section className="rounded-xl border border-tinta-700 bg-tinta-950/60 p-4">
          <h3 className="mb-3 text-xs uppercase tracking-[0.14em] text-topo">Resumen</h3>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-topo">Subtotal</dt>
              <dd className="text-hueso">{formatUsd(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-topo">{envio.nombre}</dt>
              <dd className="text-hueso">{envio.costo ? formatUsd(envio.costo) : 'Gratis'}</dd>
            </div>
            <div className="flex items-end justify-between border-t border-tinta-700 pt-3">
              <dt className="titular text-base text-hueso">Total</dt>
              <dd className="text-right">
                <span className="titular block text-2xl leading-none text-hueso">
                  {formatUsd(total)}
                </span>
                <span className="mt-1 block font-mono text-xs text-topo">
                  ≈ {formatUsdt(total, USDT.tasa)}
                </span>
              </dd>
            </div>
          </dl>
        </section>
      </div>

      <footer className="border-t border-tinta-700 px-5 py-4">
        <button
          onClick={confirmar}
          disabled={!listo || enviando}
          className="boton-primario w-full py-3.5"
        >
          {enviando ? 'Abriendo WhatsApp…' : 'Confirmar pedido por WhatsApp'}
        </button>
        <button onClick={onVolver} className="boton-fantasma mt-1.5 w-full">
          Volver al carrito
        </button>
        {!listo && (
          <p className="mt-2 text-center text-xs text-humo">
            Completá nombre, teléfono{requiereDireccion ? ' y dirección' : ''} para continuar.
          </p>
        )}
      </footer>
    </div>
  );
}
