/**
 * Compila data/catalogo.fuente.json (PRIVADO, con costos) en tres salidas:
 *
 *   data/catalogo.privado.json   capa de datos privada (costo_base + margen)
 *   src/data/productos.json      lo único que llega al frontend (sin costos)
 *   supabase/seed.sql            upsert de productos con costo_base
 *
 * Ejecutar:  npm run catalog:build
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { precioVenta, MARKUP } from './lib/precios.mjs';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fuente = JSON.parse(
  fs.readFileSync(path.join(raiz, 'data/catalogo.fuente.json'), 'utf8')
);

const TALLAS_POR_DEFECTO = ['S', 'M', 'L', 'XL'];

const slug = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

/** GL283 -> "Glossy 283" / MA771 -> "Matt 771" / HV400 -> "Hi-Viz 400" */
const ACABADO_SMK = { GL: 'Glossy', MA: 'Matt', HV: 'Hi-Viz' };
function acabadoDesdeCodigo(codigo) {
  const m = codigo.replace(/^GTJ-/, '').match(/^(GL|MA|HV)(\d+)$/);
  return m ? ACABADO_SMK[m[1]] : null;
}

const privados = [];
const publicos = [];

for (const fam of fuente.familias) {
  for (const modelo of fam.modelos) {
    const acabado =
      modelo.nombre_color ?? acabadoDesdeCodigo(modelo.codigo) ?? fam.acabado_serie;

    const nombre = `${fam.marca} ${fam.familia}${acabado ? ` · ${acabado}` : ''}`;
    // Los códigos SMK se repiten entre familias (GL200 existe en GULLWIN,
    // TYPHOON, LAMINAR y PATRIOT), así que el id lleva la familia.
    const id = slug(`${fam.marca}-${fam.familia}-${modelo.codigo}`);

    const precio_usd = precioVenta(modelo.costo_base);

    const especificaciones = {
      tipo: fam.tipo,
      certificacion: fam.certificacion,
      linea: fam.linea,
      acabado,
      colores: modelo.colores ?? [],
      tallas: TALLAS_POR_DEFECTO,
      viseras_disponibles: fam.viseras ?? [],
      material: modelo.material ?? null,
    };

    const base = {
      id,
      sku: modelo.codigo,
      nombre,
      marca: fam.marca,
      familia: fam.familia,
      tipo: fam.tipo,
      especificaciones,
      imagen: `/img/productos/${id}.webp`,
      destacado: Boolean(fam.destacado),
    };

    publicos.push({ ...base, precio_usd });
    privados.push({
      ...base,
      costo_base: modelo.costo_base,
      markup: MARKUP,
      precio_usd,
      margen_bruto: Math.round((precio_usd - modelo.costo_base) * 100) / 100,
    });
  }
}

// Los códigos completos (marca + familia + código) deben ser únicos.
const vistos = new Set();
for (const p of publicos) {
  if (vistos.has(p.id)) throw new Error(`id duplicado: ${p.id}`);
  vistos.add(p.id);
}

const esc = (s) => String(s).replace(/'/g, "''");
const sql = [
  '-- Generado por scripts/build-catalog.mjs — no editar a mano.',
  '-- Contiene costo_base: sólo se ejecuta contra Supabase con service_role.',
  'begin;',
  'insert into public.productos',
  '  (id, sku, nombre, marca, familia, tipo, especificaciones, imagen, destacado, costo_base)',
  'values',
  privados
    .map(
      (p) =>
        `  ('${esc(p.id)}', '${esc(p.sku)}', '${esc(p.nombre)}', '${esc(p.marca)}', ` +
        `'${esc(p.familia)}', '${esc(p.tipo)}', '${esc(JSON.stringify(p.especificaciones))}'::jsonb, ` +
        `'${esc(p.imagen)}', ${p.destacado}, ${p.costo_base})`
    )
    .join(',\n'),
  'on conflict (id) do update set',
  '  sku = excluded.sku,',
  '  nombre = excluded.nombre,',
  '  marca = excluded.marca,',
  '  familia = excluded.familia,',
  '  tipo = excluded.tipo,',
  '  especificaciones = excluded.especificaciones,',
  '  imagen = excluded.imagen,',
  '  destacado = excluded.destacado,',
  '  costo_base = excluded.costo_base;',
  'commit;',
  '',
].join('\n');

fs.mkdirSync(path.join(raiz, 'src/data'), { recursive: true });
fs.mkdirSync(path.join(raiz, 'supabase'), { recursive: true });

fs.writeFileSync(
  path.join(raiz, 'data/catalogo.privado.json'),
  JSON.stringify({ generado: new Date().toISOString(), markup: MARKUP, productos: privados }, null, 2)
);
fs.writeFileSync(
  path.join(raiz, 'src/data/productos.json'),
  JSON.stringify(publicos, null, 2)
);
fs.writeFileSync(path.join(raiz, 'supabase/seed.sql'), sql);

// Verificación dura: ningún costo puede filtrarse al bundle del cliente.
const publicoTexto = fs.readFileSync(path.join(raiz, 'src/data/productos.json'), 'utf8');
for (const clave of ['costo_base', 'costo', 'markup', 'margen']) {
  if (publicoTexto.includes(clave)) {
    throw new Error(`FUGA: "${clave}" aparece en src/data/productos.json`);
  }
}

// Y nada de src/ puede importar el motor de precios privado.
const recorrer = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const ruta = path.join(dir, e.name);
    return e.isDirectory() ? recorrer(ruta) : [ruta];
  });
for (const archivo of recorrer(path.join(raiz, 'src'))) {
  if (!/\.(js|jsx)$/.test(archivo)) continue;
  // Sólo importaciones reales: las menciones en comentarios son legítimas.
  const importa = /(?:^|\n)\s*import[^;]*?from\s*['"][^'"]*precios\.mjs['"]|require\(\s*['"][^'"]*precios\.mjs['"]|import\(\s*['"][^'"]*precios\.mjs['"]/;
  if (importa.test(fs.readFileSync(archivo, 'utf8'))) {
    throw new Error(
      `FUGA: ${path.relative(raiz, archivo)} importa scripts/lib/precios.mjs (capa privada)`
    );
  }
}

const precios = privados.map((p) => p.precio_usd);
console.log(`✓ ${publicos.length} productos`);
console.log(`  privado  -> data/catalogo.privado.json`);
console.log(`  público  -> src/data/productos.json (sin costos, verificado)`);
console.log(`  supabase -> supabase/seed.sql`);
console.log(`  precios  -> $${Math.min(...precios).toFixed(2)} … $${Math.max(...precios).toFixed(2)}`);
