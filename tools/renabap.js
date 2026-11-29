// Convierte el GeoJSON del RENABAP (datos.gob.ar) en js/territorio-datos.js para la vista territorio.
// Uso: node tools/renabap.js <barrios.geojson> [--provincia Mendoza] [--censo datos/radios-50.json] [--salida js/territorio-datos.js]
// Con --censo (o si existe datos/radios-50.json para Mendoza) completa calidadBaja cruzando cada barrio con los radios del Censo 2022.
//
// Los nombres de los campos se buscan entre varios candidatos porque no están fijados en este repo:
// el servidor del dataset estaba caído cuando se escribió (nov 2026). Si falta un campo obligatorio,
// el script se detiene y lista las propiedades que trae el archivo, para agregar el nombre real abajo.
const fs = require('fs'), path = require('path'), censo = require('./censo.js');

const CAMPOS = {
  id: ['id_renabap', 'id_barrio', 'renabap_id', 'id'],
  nombre: ['nombre_barrio', 'nombre', 'barrio'],
  provincia: ['provincia', 'nombre_provincia', 'prov'],
  depto: ['departamento', 'nombre_departamento', 'depto', 'partido', 'localidad'],
  familias: ['cantidad_familias_aproximada', 'familias_aproximadas', 'cantidad_familias', 'familias', 'flias'],
  superficie: ['superficie_m2', 'superficie', 'area_m2', 'sup_m2'],
  alta: ['fecha_creacion', 'anio_creacion', 'fecha_alta', 'anio_alta']
};
const OBLIGATORIOS = ['nombre', 'provincia', 'familias'];

const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase();

function detectar(props) {
  const keys = Object.keys(props), byNorm = Object.fromEntries(keys.map(k => [norm(k), k]));
  const out = {};
  for (const [c, cands] of Object.entries(CAMPOS)) { const hit = cands.find(x => byNorm[x]); if (hit) out[c] = byNorm[hit]; }
  const falta = OBLIGATORIOS.filter(c => !out[c]);
  if (falta.length) throw new Error(`No encuentro los campos ${falta.join(', ')}. Propiedades del archivo: ${keys.join(', ')}. Agregá el nombre real en CAMPOS (tools/renabap.js).`);
  return out;
}

// Superficie aproximada de un anillo (lon, lat) en m², proyectando a metros alrededor de su latitud media.
function areaAnillo(r) {
  const R = 6371008.8, lat0 = r.reduce((a, p) => a + p[1], 0) / r.length * Math.PI / 180;
  let s = 0;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const xi = r[i][0] * Math.PI / 180 * R * Math.cos(lat0), yi = r[i][1] * Math.PI / 180 * R;
    const xj = r[j][0] * Math.PI / 180 * R * Math.cos(lat0), yj = r[j][1] * Math.PI / 180 * R;
    s += xj * yi - xi * yj;
  }
  return Math.abs(s) / 2;
}
function area(g) {
  const pol = rings => rings.reduce((a, r, i) => a + (i ? -1 : 1) * areaAnillo(r), 0);
  if (!g) return 0;
  if (g.type === 'Polygon') return pol(g.coordinates);
  if (g.type === 'MultiPolygon') return g.coordinates.reduce((a, p) => a + pol(p), 0);
  return 0;
}
// Centroide [lat, lon] del anillo exterior más grande (para medir la distancia al corralón).
function centro(g) {
  if (!g) return null;
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
  let best = null, bestA = -1;
  for (const p of polys) { const a = areaAnillo(p[0]); if (a > bestA) { bestA = a; best = p[0]; } }
  if (!best) return null;
  let A = 0, cx = 0, cy = 0;
  for (let i = 0, j = best.length - 1; i < best.length; j = i++) {
    const f = best[j][0] * best[i][1] - best[i][0] * best[j][1];
    A += f; cx += (best[j][0] + best[i][0]) * f; cy += (best[j][1] + best[i][1]) * f;
  }
  if (Math.abs(A) < 1e-14) { const n = best.length; return [best.reduce((s, q) => s + q[1], 0) / n, best.reduce((s, q) => s + q[0], 0) / n]; }
  return [Math.round(cy / (3 * A) * 1e5) / 1e5, Math.round(cx / (3 * A) * 1e5) / 1e5];
}
const redondear = (c, d = 5) => Array.isArray(c[0]) ? c.map(x => redondear(x, d)) : c.map(v => Math.round(v * 10 ** d) / 10 ** d);
const num = v => { if (v == null || v === '') return null; const n = Number(String(v).replace(',', '.')); return Number.isFinite(n) ? n : null; };

// Filtra una provincia y devuelve { barrios, geo, campos }. Función pura para poder testearla.
// radios: lista preparada con censo.preparar(); si viene, completa calidadBaja y el detalle del censo por barrio.
function convertir(gj, { provincia = 'Mendoza', radios = null } = {}) {
  const feats = (gj && gj.features) || [];
  if (!feats.length) throw new Error('El GeoJSON no tiene features.');
  const c = detectar(feats[0].properties || {}), prov = norm(provincia);
  const barrios = [], features = [];
  feats.filter(f => norm(f.properties[c.provincia]) === prov).forEach((f, i) => {
    const p = f.properties, id = String(c.id ? p[c.id] : i + 1);
    const supDato = c.superficie ? num(p[c.superficie]) : null;
    barrios.push({
      id, nombre: String(p[c.nombre] ?? '').trim() || `Barrio ${id}`,
      depto: c.depto ? String(p[c.depto] ?? '').trim() : '',
      familias: num(p[c.familias]) ?? 0,
      sup: supDato ?? Math.round(area(f.geometry)), supCalc: supDato == null,
      registro: true, alta: c.alta ? String(p[c.alta] ?? '') : '', centro: centro(f.geometry),
      // Lugares para las capas que faltan. distCorralon lo completa la vista con js/corralones-datos.js.
      calidadBaja: null, cubiertaPrecaria: null, distCorralon: null
    });
    if (radios) {
      const x = censo.cruzar(f.geometry, radios), b = barrios[barrios.length - 1], r3 = v => Math.round(v * 1000) / 1000;
      if (x) { b.calidadBaja = r3(x.calidadBaja); b.censo = { techo: r3(x.techo), piso: r3(x.piso), cielo: r3(x.cielo), radios: x.radios, cobertura: r3(x.cobertura) }; }
    }
    features.push({ type: 'Feature', properties: { id }, geometry: f.geometry && { type: f.geometry.type, coordinates: redondear(f.geometry.coordinates) } });
  });
  if (!barrios.length) throw new Error(`No hay barrios de la provincia "${provincia}". Valores encontrados: ${[...new Set(feats.map(f => f.properties[c.provincia]))].join(', ')}`);
  return { barrios, geo: { type: 'FeatureCollection', features }, campos: c };
}

function main() {
  const a = process.argv.slice(2), opt = k => { const i = a.indexOf(k); return i >= 0 ? a.splice(i, 2)[1] : null; };
  const provincia = opt('--provincia') || 'Mendoza', salida = opt('--salida') || path.join(__dirname, '..', 'js', 'territorio-datos.js');
  const defCenso = path.join(__dirname, '..', 'datos', 'radios-50.json');
  const censoPath = opt('--censo') || (/^mendoza$/i.test(provincia.trim()) && fs.existsSync(defCenso) ? defCenso : null);
  const cdata = censoPath ? JSON.parse(fs.readFileSync(censoPath, 'utf8')) : null;
  if (!a[0]) { console.error('Uso: node tools/renabap.js <barrios.geojson> [--provincia Mendoza] [--salida js/territorio-datos.js]'); process.exit(1); }
  const r = convertir(JSON.parse(fs.readFileSync(a[0], 'utf8')), { provincia, radios: cdata && censo.preparar(cdata) });
  const fuente = { nombre: 'Registro Nacional de Barrios Populares (RENABAP)', archivo: path.basename(a[0]), provincia, generado: new Date().toISOString().slice(0, 10), campos: r.campos, censo: cdata ? { ...cdata.fuente, archivo: path.basename(censoPath) } : null };
  const js = `// Generado por tools/renabap.js. No editar a mano: volver a correr el script.\nwindow.Zen = window.Zen || {};\nZen.territorioDatos = ${JSON.stringify({ fuente, barrios: r.barrios, geo: r.geo })};\n`;
  fs.writeFileSync(salida, js);
  const fam = r.barrios.reduce((s, b) => s + b.familias, 0);
  const conC = r.barrios.filter(b => b.calidadBaja != null).length;
  console.log(`${r.barrios.length} barrios de ${provincia}, ${fam} familias, ${cdata ? conC + ' con dato del censo' : 'sin censo'}. Campos: ${JSON.stringify(r.campos)}. Escrito en ${salida} (${Math.round(js.length / 1024)} KB).`);
}

if (require.main === module) main();
module.exports = { convertir, area, centro, detectar };
