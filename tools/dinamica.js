// Convierte el CSV de tools/dinamica_gee.py (Dynamic World y Open Buildings) en js/territorio-dinamica.js.
// Uso: node tools/dinamica.js dinamica_barrios.csv [--p1 "verano 2019"] [--p2 "verano 2025"] [--salida otro.js]
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const csv = args.find(a => !a.startsWith('--') && a.endsWith('.csv'));
if (!csv) { console.error('Uso: node tools/dinamica.js dinamica_barrios.csv'); process.exit(1); }
const [cab, ...filas] = fs.readFileSync(csv, 'utf8').trim().split(/\r?\n/).map(l => l.split(','));
const ix = Object.fromEntries(cab.map((c, i) => [c.trim(), i]));
const num = (f, k) => { const v = parseFloat(f[ix[k]]); return Number.isFinite(v) ? Math.round(v * 1000) / 1000 : null; };
const porId = {};
for (const f of filas) {
  const id = String(f[ix.id]).replace(/"/g, '').trim(); if (!id) continue;
  porId[id] = { c1: num(f, 'c1'), c2: num(f, 'c2'), s1: num(f, 's1'), s2: num(f, 's2'), a1: num(f, 'a1'), a2: num(f, 'a2'), obs1: num(f, 'obs1'), obs2: num(f, 'obs2'), rc1: num(f, 'rc1'), rc2: num(f, 'rc2'), rs1: num(f, 'rs1'), rs2: num(f, 'rs2'),
    obN: num(f, 'ob_n'), obM2: num(f, 'ob_m2'), tn1: num(f, 'tn1'), tn2: num(f, 'tn2'), th1: num(f, 'th1'), th2: num(f, 'th2'), ha: num(f, 'ha') };
}
const out = {
  fuente: { nombre: 'Dynamic World V1 (Google y World Resources Institute), Sentinel-2 a 10 m, vía Google Earth Engine', archivo: path.basename(csv), generado: new Date().toISOString().slice(0, 10), p1: arg('--p1', 'verano 2019'), p2: arg('--p2', 'verano 2025'), anillo: 250, ob: 'Open Buildings V3 (Google Research), imágenes de 50 cm, mayo 2023, confianza 0,75 o más', temporal: { a1: 2016, a2: 2023, nombre: 'Open Buildings 2.5D Temporal V1 (Google Research), 4 m efectivos' } },
  porId
};
const dest = arg('--salida', path.join(__dirname, '..', 'js', 'territorio-dinamica.js'));
fs.writeFileSync(dest, '// Generado por tools/dinamica.js. No editar a mano: volver a correr el script.\nwindow.Zen = window.Zen || {};\nZen.territorioDinamica = ' + JSON.stringify(out) + ';\n');
console.log(`${Object.keys(porId).length} barrios escritos en ${dest}`);
