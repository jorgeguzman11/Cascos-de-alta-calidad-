/**
 * Extrae las imágenes embebidas de los catálogos PDF del proveedor y las deja
 * en `assets/originales/` como PNG, numeradas por página y orden de aparición.
 *
 *   1. Poné los PDFs en  assets/pdf/
 *   2. npm run catalog:extract
 *   3. Renombrá cada archivo con el código del casco (assets/originales/HX25BN900.png)
 *   4. npm run catalog:images   -> genera los WebP usando las fotos reales
 *
 * El paso 3 es manual a propósito: el PDF no relaciona cada imagen con su
 * código, así que hace falta un ojo humano. El script imprime página y posición
 * de cada imagen para que sea rápido cruzarlas contra el catálogo.
 *
 * Uso opcional:  node scripts/extract-pdf-images.mjs --min 120
 *                (descarta imágenes menores a 120 px: logos, iconos, viñetas)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const entrada = path.join(raiz, 'assets/pdf');
const salida = path.join(raiz, 'assets/originales');

const argMin = process.argv.indexOf('--min');
const MINIMO = argMin > -1 ? Number(process.argv[argMin + 1]) : 100;

if (!fs.existsSync(entrada)) {
  console.error(`No existe ${path.relative(raiz, entrada)}/ — creála y poné ahí los PDFs.`);
  process.exit(1);
}

const pdfs = fs.readdirSync(entrada).filter((f) => f.toLowerCase().endsWith('.pdf'));
if (!pdfs.length) {
  console.error(`No hay PDFs en ${path.relative(raiz, entrada)}/`);
  process.exit(1);
}

fs.mkdirSync(salida, { recursive: true });

// pdfjs se distribuye como ESM con build específico para Node.
const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');

/** Espera a que pdfjs resuelva un objeto de imagen del pool de la página. */
function obtenerObjeto(pool, nombre) {
  return new Promise((resolve) => {
    try {
      if (pool.has?.(nombre)) return resolve(pool.get(nombre));
    } catch {
      /* todavía no resuelto: se pide con callback */
    }
    try {
      pool.get(nombre, resolve);
    } catch {
      resolve(null);
    }
  });
}

/** Convierte el bitmap crudo de pdfjs en un PNG. */
async function aPng(imagen, destino) {
  const { width, height, data, kind } = imagen;
  if (!width || !height || !data) return false;

  // ImageKind: 1 = GRAYSCALE_1BPP, 2 = RGB_24BPP, 3 = RGBA_32BPP
  let canales;
  let bruto = Buffer.from(data.buffer ?? data);

  if (kind === 3 || data.length === width * height * 4) canales = 4;
  else if (kind === 2 || data.length === width * height * 3) canales = 3;
  else if (data.length === width * height) canales = 1;
  else if (data.length >= width * height * 4) {
    canales = 4;
    bruto = bruto.subarray(0, width * height * 4);
  } else {
    return false;
  }

  await sharp(bruto, { raw: { width, height, channels: canales } }).png().toFile(destino);
  return true;
}

const { OPS } = pdfjs;
let total = 0;

for (const archivo of pdfs) {
  const nombreBase = path.basename(archivo, '.pdf').replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase();
  const documento = await pdfjs.getDocument({
    data: new Uint8Array(fs.readFileSync(path.join(entrada, archivo))),
    // El catálogo es sólo gráfico: no hacen falta fuentes ni canvas.
    disableFontFace: true,
    isEvalSupported: false,
  }).promise;

  console.log(`\n${archivo} — ${documento.numPages} páginas`);

  for (let n = 1; n <= documento.numPages; n++) {
    const pagina = await documento.getPage(n);
    const ops = await pagina.getOperatorList();
    let indice = 0;

    for (let i = 0; i < ops.fnArray.length; i++) {
      const fn = ops.fnArray[i];
      if (fn !== OPS.paintImageXObject && fn !== OPS.paintJpegXObject) continue;

      const nombre = ops.argsArray[i][0];
      const imagen =
        (await obtenerObjeto(pagina.objs, nombre)) ??
        (await obtenerObjeto(documento.commonObjs ?? pagina.commonObjs, nombre));
      if (!imagen) continue;

      if (Math.min(imagen.width ?? 0, imagen.height ?? 0) < MINIMO) continue;

      indice++;
      const destino = path.join(
        salida,
        `${nombreBase}-p${String(n).padStart(2, '0')}-${String(indice).padStart(2, '0')}.png`
      );

      try {
        if (await aPng(imagen, destino)) {
          total++;
          console.log(`  p${n} #${indice}  ${imagen.width}×${imagen.height}  -> ${path.basename(destino)}`);
        }
      } catch (error) {
        console.warn(`  p${n} #${indice}  no se pudo convertir: ${error.message}`);
      }
    }
    pagina.cleanup();
  }
  await documento.destroy();
}

console.log(
  `\n✓ ${total} imágenes en ${path.relative(raiz, salida)}/\n` +
    `  Renombrá cada una con el código del casco (ej. HX25BN900.png) y corré:\n` +
    `    npm run catalog:images`
);
