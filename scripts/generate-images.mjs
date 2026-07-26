/**
 * Genera las imágenes de catálogo en WebP optimizado.
 *
 * Si existe una foto real en `assets/originales/<sku>.<ext>` (por ejemplo la que
 * deja `scripts/extract-pdf-images.mjs`), se usa esa. Si no, se dibuja la
 * ilustración vectorial de `scripts/lib/helmet-svg.mjs`.
 *
 * Salida:  public/img/productos/<id>.webp        (900x900, calidad 82)
 *          public/img/productos/<id>@sm.webp     (420x420, para la grilla)
 *
 * Ejecutar:  npm run catalog:images
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { helmetSvg } from './lib/helmet-svg.mjs';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const productos = JSON.parse(
  fs.readFileSync(path.join(raiz, 'src/data/productos.json'), 'utf8')
);

const salida = path.join(raiz, 'public/img/productos');
const originales = path.join(raiz, 'assets/originales');
fs.mkdirSync(salida, { recursive: true });

const EXTENSIONES = ['.png', '.jpg', '.jpeg', '.webp', '.tif', '.tiff'];

function fotoReal(sku) {
  for (const ext of EXTENSIONES) {
    const p = path.join(originales, sku + ext);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

let conFoto = 0;
let ilustrados = 0;

for (const producto of productos) {
  const destino = path.join(salida, `${producto.id}.webp`);
  const destinoSm = path.join(salida, `${producto.id}@sm.webp`);

  const real = fotoReal(producto.sku);
  let entrada;

  if (real) {
    entrada = sharp(real)
      .resize(900, 900, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .ensureAlpha();
    conFoto++;
  } else {
    // density alto para que el rasterizado sea nítido; el resize fija el tamaño final.
    entrada = sharp(Buffer.from(helmetSvg(producto), 'utf8'), { density: 144 }).resize(900, 900);
    ilustrados++;
  }

  const base = await entrada.toBuffer();

  await sharp(base).webp({ quality: 82, effort: 5, alphaQuality: 90 }).toFile(destino);
  await sharp(base).resize(420, 420, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: 78, effort: 5, alphaQuality: 90 }).toFile(destinoSm);
}

// Borra los WebP de productos que ya no existen (renombres, SKU dados de baja).
const esperados = new Set(productos.flatMap((p) => [`${p.id}.webp`, `${p.id}@sm.webp`]));
let huerfanos = 0;
for (const archivo of fs.readdirSync(salida)) {
  if (!esperados.has(archivo)) {
    fs.unlinkSync(path.join(salida, archivo));
    huerfanos++;
  }
}

const peso = fs
  .readdirSync(salida)
  .reduce((total, f) => total + fs.statSync(path.join(salida, f)).size, 0);

if (huerfanos) console.log(`  huérfanos eliminados       : ${huerfanos}`);

console.log(`✓ ${productos.length} productos -> ${productos.length * 2} archivos WebP`);
console.log(`  fotos reales del proveedor : ${conFoto}`);
console.log(`  ilustraciones generadas    : ${ilustrados}`);
console.log(`  peso total                 : ${(peso / 1024 / 1024).toFixed(2)} MB`);
if (!conFoto) {
  console.log(
    `\n  Para usar las fotos del catálogo PDF: colocá los PDFs en assets/pdf/ y\n` +
      `  corré "npm run catalog:extract" (ver README, sección Imágenes).`
  );
}
