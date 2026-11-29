// Baja los corralones de una provincia desde OpenStreetMap (Overpass API) y escribe js/corralones-datos.js.
// Uso: node tools/corralones.js [--provincia AR-M] [--desde respuesta.json] [--salida js/corralones-datos.js]
//   --provincia  código ISO 3166-2 de la provincia (AR-M es Mendoza)
//   --desde      usa una respuesta de Overpass ya guardada en lugar de consultar
// Datos © OpenStreetMap contributors, licencia ODbL: la atribución tiene que quedar visible en el mapa.
const fs = require('fs'), path = require('path');

const SERVIDORES = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
const consulta = iso => `[out:json][timeout:120];area["ISO3166-2"="${iso}"]["admin_level"="4"]->.a;(nwr["shop"~"^(trade|doityourself|building_materials|hardware)$"](area.a);nwr["name"~"corral[oó]n",i](area.a););out center tags;`;

// Corralón: venta de materiales de construcción. Ferretería: se guarda aparte y la vista decide si cuenta.
function clasificar(t = {}) {
  const nombre = String(t.name || ''), corral = /corral[oó]n/i.test(nombre);
  if (corral || t.shop === 'building_materials' || t.shop === 'doityourself') return 'corralon';
  if (t.shop === 'trade') return !t.trade || /building_supplies|building_materials/.test(t.trade) ? 'corralon' : null;
  if (t.shop === 'hardware') return 'ferreteria';
  return null;
}

// Respuesta de Overpass → [{ id, nombre, tipo, lat, lon }]. Función pura para poder testearla.
function convertir(resp) {
  const vistos = new Set(), out = [];
  for (const e of (resp && resp.elements) || []) {
    const lat = e.lat ?? (e.center && e.center.lat), lon = e.lon ?? (e.center && e.center.lon), tipo = clasificar(e.tags);
    const id = `${e.type}/${e.id}`;
    if (!tipo || lat == null || lon == null || vistos.has(id)) continue;
    vistos.add(id);
    out.push({ id, nombre: String((e.tags && e.tags.name) || '').trim(), tipo, lat: Math.round(lat * 1e5) / 1e5, lon: Math.round(lon * 1e5) / 1e5 });
  }
  return out.sort((a, b) => a.id.localeCompare(b.id));
}

async function bajar(iso) {
  const body = new URLSearchParams({ data: consulta(iso) });
  for (const url of SERVIDORES) {
    try {
      const r = await fetch(url, { method: 'POST', body, headers: { 'User-Agent': 'zen-territorio/0.1' }, signal: AbortSignal.timeout(180000) });
      if (r.ok) return { resp: await r.json(), url };
      console.error(`${url} respondió ${r.status}`);
    } catch (e) { console.error(`${url}: ${e.message}`); }
  }
  throw new Error('Ningún servidor de Overpass respondió. Probá más tarde o pasá una respuesta guardada con --desde.');
}

async function main() {
  const a = process.argv.slice(2), opt = k => { const i = a.indexOf(k); return i >= 0 ? a.splice(i, 2)[1] : null; };
  const iso = opt('--provincia') || 'AR-M', desde = opt('--desde'), salida = opt('--salida') || path.join(__dirname, '..', 'js', 'corralones-datos.js');
  const { resp, url } = desde ? { resp: JSON.parse(fs.readFileSync(desde, 'utf8')), url: 'archivo ' + path.basename(desde) } : await bajar(iso);
  const puntos = convertir(resp);
  const fuente = { nombre: 'OpenStreetMap (Overpass API)', licencia: 'ODbL, © OpenStreetMap contributors', provincia: iso, servidor: url,
    datosOSM: (resp.osm3s && resp.osm3s.timestamp_osm_base) || '', generado: new Date().toISOString().slice(0, 10), consulta: consulta(iso) };
  const js = `// Generado por tools/corralones.js. No editar a mano: volver a correr el script.\n// Datos © OpenStreetMap contributors (ODbL).\nwindow.Zen = window.Zen || {};\nZen.corralonesDatos = ${JSON.stringify({ fuente, puntos })};\n`;
  fs.writeFileSync(salida, js);
  const n = t => puntos.filter(p => p.tipo === t).length;
  console.log(`${n('corralon')} corralones y ${n('ferreteria')} ferreterías en ${iso} (${(resp.elements || []).length} elementos de OSM, base ${fuente.datosOSM}). Escrito en ${salida} (${Math.round(js.length / 1024)} KB).`);
}

if (require.main === module) main().catch(e => { console.error(e.message); process.exit(1); });
module.exports = { convertir, clasificar, consulta };
