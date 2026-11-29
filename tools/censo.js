// Censo 2022 por radio para la vista territorio: lee los radios (shapefile) y los indicadores de hogares (CSV),
// guarda los de una provincia en datos/radios-<prov>.json y ofrece el cruce con los polígonos de los barrios.
//
// Uso: node tools/censo.js --radios radios2022_v1.0.shp --indicadores "Indicadores de hogares. Radios, 2022.csv"
//                         [--provincia 50] [--salida datos/radios-mendoza.json]
// Fuentes (CONICET): radios de Rodríguez y De Grande (hdl 11336/238198, CC BY-SA 2.5 AR) e indicadores de
// De Grande y Salvia (hdl 11336/277944, CC BY), procesados desde el REDATAM del INDEC.
//
// El CSV no trae la variable del INDEC "calidad de los materiales" (INMAT) sino sus componentes por separado.
// Se guardan tres proporciones de hogares por radio:
//   techo: sin cubierta de techo tipo 1 (membrana, baldosa, losa o teja); incluye la chapa
//   piso:  sin piso tipo 1 (cerámica, baldosa, mosaico, mármol, madera, alfombrado)
//   cielo: sin cielorraso
// calidad baja del radio = promedio de techo y piso (los dos componentes de INMAT). Criterio de Zenobia, no del INDEC.
const fs = require('fs'), path = require('path');

const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();

// ---------- Lectura de archivos ----------
function leerDbf(buf) {
  const n = buf.readUInt32LE(4), hl = buf.readUInt16LE(8), rl = buf.readUInt16LE(10), F = [];
  for (let o = 32, off = 1; buf[o] !== 0x0d; o += 32) { const l = buf[o + 16]; F.push({ n: buf.toString('latin1', o, o + 11).replace(/\0.*$/, ''), off, l }); off += l; }
  return { n, campos: F.map(f => f.n), fila: i => Object.fromEntries(F.map(f => [f.n, buf.toString('utf8', hl + i * rl + f.off, hl + i * rl + f.off + f.l).trim()])) };
}

// Polígono del shapefile → lista de anillos [[lon, lat], ...] (regla par-impar para huecos)
function leerShp(shp, shx, i) {
  const off = shx.readInt32BE(100 + i * 8) * 2 + 8, tipo = shp.readInt32LE(off);
  if (tipo === 0) return [];
  if (tipo !== 5 && tipo !== 15 && tipo !== 25) throw new Error(`Tipo de geometría ${tipo} no soportado (se esperan polígonos)`);
  const np = shp.readInt32LE(off + 36), nPts = shp.readInt32LE(off + 40), p0 = off + 44 + np * 4, rings = [];
  for (let k = 0; k < np; k++) {
    const a = shp.readInt32LE(off + 44 + k * 4), b = k + 1 < np ? shp.readInt32LE(off + 44 + (k + 1) * 4) : nPts, r = [];
    for (let j = a; j < b; j++) r.push([Math.round(shp.readDoubleLE(p0 + j * 16) * 1e5) / 1e5, Math.round(shp.readDoubleLE(p0 + j * 16 + 8) * 1e5) / 1e5]);
    rings.push(r);
  }
  return rings;
}

function leerCsv(txt) {
  const filas = [];
  let f = [], c = '', q = false;
  for (let i = 0; i < txt.length; i++) {
    const ch = txt[i];
    if (q) { if (ch === '"') { if (txt[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',') { f.push(c); c = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && txt[i + 1] === '\n') i++; f.push(c); filas.push(f); f = []; c = ''; }
    else c += ch;
  }
  if (c || f.length) { f.push(c); filas.push(f); }
  return filas.filter(r => r.length > 1);
}

// Columnas del CSV de indicadores, buscadas por texto (el orden puede cambiar entre versiones)
const COLS = {
  cod: 'codigo de radio.', hog: 'total de hogares', sup: 'superficie en km2',
  techo: 'hogares sin cobertura de techo tipo 1', piso: 'hogares sin piso tipo 1', cielo: 'hogares sin cielorraso'
};
function indicadores(filas) {
  const h = filas[0].map(norm), idx = {};
  for (const [k, t] of Object.entries(COLS)) { const i = h.findIndex(x => x.startsWith(t)); if (i < 0) throw new Error(`No encuentro la columna "${t}" en el CSV. Columnas: ${filas[0].join(' | ')}`); idx[k] = i; }
  const out = {};
  for (const r of filas.slice(1)) {
    const hog = Number(r[idx.hog]) || 0, num = k => Number(r[idx[k]]) || 0;
    out[r[idx.cod].padStart(9, '0')] = { hog, sup: Number(String(r[idx.sup]).replace(',', '.')) || 0, techo: hog ? num('techo') / hog : null, piso: hog ? num('piso') / hog : null, cielo: hog ? num('cielo') / hog : null };
  }
  return out;
}

// ---------- Geometría ----------
function dentro(pt, rings) {
  let c = false;
  for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, yi] = r[i], [xj, yj] = r[j];
    if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const bbox = rings => { let a = [Infinity, Infinity, -Infinity, -Infinity]; for (const r of rings) for (const [x, y] of r) { if (x < a[0]) a[0] = x; if (y < a[1]) a[1] = y; if (x > a[2]) a[2] = x; if (y > a[3]) a[3] = y; } return a; };
// Simplificación Douglas-Peucker de un anillo, en grados (5e-5 ≈ 5 m); mantiene al menos 4 puntos
function simplificar(r, tol = 5e-5) {
  if (r.length <= 4) return r;
  const keep = new Uint8Array(r.length); keep[0] = keep[r.length - 1] = 1;
  const pila = [[0, r.length - 1]];
  while (pila.length) {
    const [a, b] = pila.pop(); let md = 0, mi = -1;
    const [ax, ay] = r[a], [bx, by] = r[b], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    for (let i = a + 1; i < b; i++) {
      const t = L ? Math.max(0, Math.min(1, ((r[i][0] - ax) * dx + (r[i][1] - ay) * dy) / L)) : 0;
      const d = Math.hypot(r[i][0] - ax - t * dx, r[i][1] - ay - t * dy);
      if (d > md) { md = d; mi = i; }
    }
    if (md > tol && mi > 0) { keep[mi] = 1; pila.push([a, mi], [mi, b]); }
  }
  const out = r.filter((_, i) => keep[i]);
  return out.length >= 4 ? out : r;
}
// GeoJSON Polygon/MultiPolygon → lista de anillos (par-impar)
const anillos = g => !g ? [] : g.type === 'Polygon' ? g.coordinates : g.type === 'MultiPolygon' ? g.coordinates.flat() : [];

// Cruce de un barrio con los radios: muestrea una grilla de puntos dentro del barrio y pondera cada radio
// por los hogares que caen en la parte superpuesta (superficie superpuesta × densidad de hogares del radio).
// Devuelve { calidadBaja, techo, piso, cielo, radios, cobertura } o null si ningún punto cae en un radio con hogares.
function cruzar(geom, radios, n = 400) {
  const R = anillos(geom); if (!R.length) return null;
  const [x0, y0, x1, y1] = bbox(R), paso = Math.sqrt((x1 - x0) * (y1 - y0) / n) || 1e-4;
  const cand = radios.filter(r => r.bb[0] <= x1 && r.bb[2] >= x0 && r.bb[1] <= y1 && r.bb[3] >= y0);
  const peso = {}; let tot = 0, cub = 0;
  for (let x = x0 + paso / 2; x < x1; x += paso) for (let y = y0 + paso / 2; y < y1; y += paso) {
    if (!dentro([x, y], R)) continue; tot++;
    const r = cand.find(c => x >= c.bb[0] && x <= c.bb[2] && y >= c.bb[1] && y <= c.bb[3] && dentro([x, y], c.g));
    if (!r || !r.hog || r.techo == null) continue; cub++;
    peso[r.link] = (peso[r.link] || 0) + (r.sup > 0 ? r.hog / r.sup : r.hog);
  }
  const ids = Object.keys(peso); if (!ids.length) return null;
  const W = ids.reduce((s, k) => s + peso[k], 0), por = Object.fromEntries(radios.filter(r => peso[r.link]).map(r => [r.link, r]));
  const prom = k => ids.reduce((s, id) => s + peso[id] * por[id][k], 0) / W;
  const techo = prom('techo'), piso = prom('piso');
  return { calidadBaja: (techo + piso) / 2, techo, piso, cielo: prom('cielo'), radios: ids.sort(), cobertura: tot ? cub / tot : 0 };
}

// ---------- Armado del archivo de radios ----------
function construir(shpPath, csvPath, prov) {
  const dbf = leerDbf(fs.readFileSync(shpPath.replace(/\.shp$/i, '.dbf'))), shp = fs.readFileSync(shpPath), shx = fs.readFileSync(shpPath.replace(/\.shp$/i, '.shx'));
  for (const c of ['PROV', 'LINK']) if (!dbf.campos.includes(c)) throw new Error(`El shapefile no tiene el campo ${c}. Campos: ${dbf.campos.join(', ')}`);
  const ind = indicadores(leerCsv(fs.readFileSync(csvPath, 'utf8').replace(/^﻿/, '')));
  const radios = []; let sinInd = 0;
  for (let i = 0; i < dbf.n; i++) {
    const a = dbf.fila(i); if (a.PROV !== prov) continue;
    const g = leerShp(shp, shx, i).map(r => simplificar(r)); if (!g.length) continue;
    const d = ind[a.LINK]; if (!d) sinInd++;
    const r3 = v => v == null ? null : Math.round(v * 1000) / 1000;
    radios.push({ link: a.LINK, depto: a.NOMDEPTO, tipo: a.TIPO, hog: d ? d.hog : 0, sup: d ? d.sup : 0, techo: r3(d && d.techo), piso: r3(d && d.piso), cielo: r3(d && d.cielo), g });
  }
  return { radios, sinInd };
}

function main() {
  const a = process.argv.slice(2), opt = k => { const i = a.indexOf(k); return i >= 0 ? a.splice(i, 2)[1] : null; };
  const shpPath = opt('--radios'), csvPath = opt('--indicadores'), prov = opt('--provincia') || '50';
  const salida = opt('--salida') || path.join(__dirname, '..', 'datos', `radios-${prov}.json`);
  if (!shpPath || !csvPath) { console.error('Uso: node tools/censo.js --radios <radios.shp> --indicadores <indicadores.csv> [--provincia 50] [--salida datos/radios-50.json]'); process.exit(1); }
  const { radios, sinInd } = construir(shpPath, csvPath, prov);
  if (!radios.length) throw new Error(`No hay radios de la provincia ${prov}.`);
  const fuente = {
    radios: 'Rodríguez y De Grande, Base cartográfica de radios del censo 2022, v1.0, CONICET (hdl.handle.net/11336/238198), CC BY-SA 2.5 AR',
    indicadores: 'De Grande y Salvia, Indicadores del Censo 2022, hogares por radio, CONICET (hdl.handle.net/11336/277944), CC BY; procesados desde REDATAM del INDEC',
    provincia: prov, generado: new Date().toISOString().slice(0, 10),
    criterio: 'calidad baja = promedio de la proporción de hogares sin cubierta de techo tipo 1 y sin piso tipo 1 (criterio de Zenobia; no es la variable INMAT del INDEC)'
  };
  fs.mkdirSync(path.dirname(salida), { recursive: true });
  const js = JSON.stringify({ fuente, radios });
  fs.writeFileSync(salida, js);
  const hog = radios.reduce((s, r) => s + r.hog, 0);
  console.log(`${radios.length} radios de la provincia ${prov} (${sinInd} sin indicadores), ${hog} hogares. Escrito en ${salida} (${(js.length / 1e6).toFixed(1)} MB).`);
}

// Prepara los radios leídos de datos/radios-*.json para cruzar (agrega la caja de cada uno)
const preparar = data => data.radios.map(r => ({ ...r, bb: bbox(r.g) }));

if (require.main === module) { try { main(); } catch (e) { console.error(e.message); process.exit(1); } }
module.exports = { cruzar, preparar, indicadores, leerCsv, dentro, simplificar };
