import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

/** QR de la wallet, generado en el cliente — no sale ninguna petición a terceros. */
export default function QR({ valor, tamano = 168 }) {
  const [src, setSrc] = useState(null);

  useEffect(() => {
    let vigente = true;
    if (!valor) return setSrc(null);

    QRCode.toDataURL(valor, {
      width: tamano * 2,
      margin: 1,
      color: { dark: '#0A0A0B', light: '#F2EEE6' },
      errorCorrectionLevel: 'M',
    })
      .then((url) => vigente && setSrc(url))
      .catch(() => vigente && setSrc(null));

    return () => {
      vigente = false;
    };
  }, [valor, tamano]);

  if (!src) return null;

  return (
    <img
      src={src}
      alt="Código QR de la wallet"
      width={tamano}
      height={tamano}
      className="rounded-xl border border-tinta-600"
      style={{ width: tamano, height: tamano }}
    />
  );
}
