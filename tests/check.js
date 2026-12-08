// Chequeo del modelo sin navegador: node tests/check.js
// Carga datos.js y modelo.js en un contexto aislado y verifica resultados de referencia.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ctx = { console }; ctx.window = ctx; vm.createContext(ctx);
for (const f of ['js/datos.js', 'js/modelo.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), ctx, { filename: f });
const { datos, modelo } = ctx.Zen;

const D = datos.motor, base = { ...Object.fromEntries(D.F.map(f => [f.id, f.v])), ...D.extra };
let fails = 0;
const near = (name, got, want, tol) => {
  const ok = Math.abs(got - want) <= tol;
  if (!ok) fails++;
  console.log(`${ok ? 'ok  ' : 'FALLA'} ${name}: ${got.toFixed(2)} (esperado ${want} ± ${tol})`);
};

// Motor: escenario por defecto (USD). Calibración del 8 dic 2026: la obra sale del catálogo (USD 643 + 469, honorarios 12%).
near('obra inicial del catálogo, materiales y mano de obra', base.mat + base.mo, 643 + 469, 0);
const r = modelo.port(base);
near('cuota / ingreso', r.ratio * 100, 12.3, .2);
near('resultado por crédito, UVA', r.perLoan, -53.2, 1);
near('recupero de cuotas %', r.recup * 100, 93.0, .2);
near('punto de equilibrio, créditos', r.be, 930, 2);
near('resultado por crédito, CVS', modelo.port({ ...base, idx: 'sal' }).perLoan, -90.0, 1);
near('resultado con operador, mora 8%', modelo.port({ ...base, op: 'ext' }).perLoan, 5.2, 1);
near('resultado sin operador, mora 18%', modelo.port({ ...base, pd: 18 }).perLoan, -171.1, 1);
near('resultado con operador, mora 18%', modelo.port({ ...base, pd: 18, op: 'ext' }).perLoan, -75.1, 1);

// Invariantes
const s = modelo.port({ ...base, pd: 0, elas: 0 });
near('sin mora la pérdida es cero', s.loss, 0, 1e-6);
const worse = modelo.port({ ...base, pd: 30 }).perLoan < modelo.port({ ...base, pd: 10 }).perLoan;
console.log(`${worse ? 'ok  ' : 'FALLA'} más mora empeora el resultado`); if (!worse) fails++;

// Estructura de capital: filantrópico 20%, público 10%, senior 70%
near('capas = cartera', r.filFund + r.pubFund + r.senFund, r.cartera, 1e-6);
const cs = modelo.cascada(r, r.cartera * .5, r.cartera * .1, 'prorata', 'prorata');
near('cascada: neto = bruto − recuperado', cs.net.fil + cs.net.pub + cs.net.sen, r.cartera * .4, 1e-6);
near('absorción 2:1 en proporción', cs.gross.fil / cs.gross.pub, 2, 1e-9);
near('sin tramos subordinados, el fondeo cuesta más', modelo.port({ ...base, fil: 0, pub: 0 }).fund > r.fund ? 1 : 0, 1, 0);
const ciclo = X => { const k = X.n / 12, rec = X.N * X.recv * k, g = Math.max(0, -X.res * k + rec); return [g, Math.min(rec, g)]; };
const senHit = modelo.umbral(base, q => { const X = modelo.port(q); return modelo.cascada(X, ...ciclo(X), 'prorata', 'prorata').net.sen > 1e-6; });
near('mora base desde la que pierde el senior', senHit, 12.8, .5);
near('mora base desde la que la línea pierde', modelo.umbral(base, q => modelo.port(q).res < 0), 3.7, .3);

// Título de la matriz mora × inflación: desde qué mora base la línea pierde, con el aporte si hay (motor.js, #gridTitle)
const corte = (p, infl) => modelo.umbral({ ...p, infl }, q => modelo.port(q).res < 0);
near('matriz: la línea pierde desde, valores iniciales', corte(base, base.infl), 3.7, .3);
near('matriz: con la inflación duplicada (UVA casi no cambia)', corte(base, base.infl * 2), 3.7, .3);
near('matriz: escenario Con asistencia técnica pública', corte({ ...base, ...D.PRE['Con asistencia técnica pública'] }, base.infl), 17.3, .3);
near('matriz: escenario Escala provincial', corte({ ...base, ...D.PRE['Escala provincial'] }, base.infl), 11.4, .3);
near('matriz: escenario Con operador y seguro', corte({ ...base, ...D.PRE['Con operador y seguro'] }, base.infl), 11.2, .3);
const fijos = { ...base, idx: 'pesos' };
near('matriz: pesos fijos, inflación actual', corte(fijos, base.infl), 1.1, .3);
near('matriz: pesos fijos con la inflación duplicada (pierde aun sin mora)', corte(fijos, base.infl * 2), 0, .3);

// Suelo: regularización negociada (USD)
const SU = datos.suelo, sq = { ...Object.fromEntries(SU.F.map(f => [f.id, f.v])), ...SU.extra }, z = modelo.suelo(sq);
near('suelo: capital necesario', z.need, 189720, 50);
near('suelo: mes de recuperación de caja', z.payback, 38, 0);
near('suelo: TIR anual %', z.tir * 100, 26.9, .3);
near('suelo: propietario % del valor', z.ownerPct * 100, 31.9, .2);
const zm = modelo.suelo({ ...sq, mora: 20 });
const ok2 = zm.margen < z.margen && zm.tir < z.tir;
console.log(`${ok2 ? 'ok  ' : 'FALLA'} suelo: más mora empeora margen y TIR`); if (!ok2) fails++;

// Catálogo: ticket promedio con la mezcla por defecto
const F = datos.familias, mix = Object.fromEntries(F.R.map(x => [x.id, x.mix]));
const t = modelo.ticketCartera(F.R, mix, F.P0);
near('ticket promedio USD', t.tot / F.P0.tc, 1245, 5);
near('cuota techo + humedad a 24 meses ($)', modelo.cuota(modelo.presupuesto([[F.R[0], 30], [F.R[1], 25]], F.P0).tot, 24, F.P0.tasa), 139374, 50);

// Territorio: índice de prioridad y ranking (barrios sintéticos, no son datos del RENABAP)
const ok = (name, cond) => { console.log(`${cond ? 'ok  ' : 'FALLA'} ${name}`); if (!cond) fails++; };
const B = [
  { id: 'a', nombre: 'A', depto: 'X', familias: 100, calidadBaja: null, cubiertaPrecaria: null, distCorralon: null },
  { id: 'b', nombre: 'B', depto: 'X', familias: 300, calidadBaja: null, cubiertaPrecaria: null, distCorralon: null },
  { id: 'c', nombre: 'C', depto: 'Y', familias: 200, calidadBaja: null, cubiertaPrecaria: null, distCorralon: null }
];
const pr = modelo.prioridad(B, { dist0: 2000 });
ok('territorio: sin capas, el ranking ordena por familias', pr.filas.map(f => f.id).join() === 'b,c,a');
near('territorio: sin capas, índice = familias', pr.filas[0].indice, 300, 1e-9);
near('territorio: el primero vale 100%', pr.filas[0].rel * 100, 100, 1e-9);
ok('territorio: cada barrio marca las tres capas que le faltan', pr.filas.every(f => f.faltan.length === 3));
const B2 = B.map(b => b.id === 'a' ? { ...b, calidadBaja: .9, cubiertaPrecaria: .7, distCorralon: 0 } : { ...b, calidadBaja: .2, cubiertaPrecaria: .2, distCorralon: 2000 });
const pr2 = modelo.prioridad(B2, { dist0: 2000 });
near('territorio: índice = familias × déficit × cercanía', pr2.filas.find(f => f.id === 'b').indice, 300 * .2 * .5, 1e-9);
ok('territorio: más déficit y un corralón cerca suben al barrio chico', pr2.filas[0].id === 'a');
const pf = modelo.prioridad(B, { minFam: 150, depto: 'X' });
ok('territorio: los filtros de familias y departamento se aplican', pf.filas.length === 1 && pf.filas[0].id === 'b' && pf.fam === 300);
ok('territorio: sin barrios no falla', modelo.prioridad([], {}).filas.length === 0);

// Conversor del RENABAP con un GeoJSON sintético
const { convertir, area } = require('../tools/renabap.js');
const cuad = (x, y, d) => ({ type: 'Polygon', coordinates: [[[x, y], [x + d, y], [x + d, y + d], [x, y + d], [x, y]]] });
const feat = (id, prov, fam, sup) => ({ type: 'Feature', properties: { id_renabap: id, nombre_barrio: 'B' + id, provincia: prov, departamento: 'D', cantidad_familias_aproximada: fam, ...(sup ? { superficie_m2: sup } : {}) }, geometry: cuad(-68.8, -32.9, .01) });
const cv = convertir({ type: 'FeatureCollection', features: [feat(1, 'Mendoza', 50, 12000), feat(2, 'MENDOZA ', '80'), feat(3, 'Córdoba', 900)] }, { provincia: 'Mendoza' });
ok('renabap: filtra la provincia sin importar mayúsculas ni espacios', cv.barrios.map(b => b.id).join() === '1,2' && cv.geo.features.length === 2);
ok('renabap: usa la superficie del registro cuando está', cv.barrios[0].sup === 12000 && !cv.barrios[0].supCalc);
ok('renabap: familias en texto se leen como número', cv.barrios[1].familias === 80);
// Un cuadrado de 0,01° a 32,9° S mide unos 1.112 m × 934 m
near('renabap: superficie calculada del polígono, ha', area(cuad(-68.8, -32.9, .01)) / 1e4, 103.8, 1);
let err = ''; try { convertir({ features: [{ properties: { nom: 'x' }, geometry: null }] }); } catch (e) { err = e.message; }
ok('renabap: si falta un campo obligatorio, avisa y lista las propiedades', /familias/.test(err) && /nom/.test(err));

const { centro } = require('../tools/renabap.js');
const cc = centro(cuad(-68.8, -32.9, .01));
ok('renabap: centro del polígono', Math.abs(cc[0] + 32.895) < 1e-6 && Math.abs(cc[1] + 68.795) < 1e-6);

// Corralones: distancia y conversión de OpenStreetMap (puntos sintéticos)
// 0,01° de latitud son unos 1.112 m
near('corralones: distancia al más cercano, m', modelo.distMin([-32.9, -68.8], [{ lat: -32.91, lon: -68.8 }, { lat: -32.95, lon: -68.8 }]).d, 1112, 2);
ok('corralones: sin puntos no hay distancia', modelo.distMin([-32.9, -68.8], []) === null);
const BC = modelo.conCorralones([{ id: 'a', centro: [-32.9, -68.8], distCorralon: null }, { id: 'b', centro: null, distCorralon: null }, { id: 'c', centro: [-32.9, -68.8], distCorralon: 50 }], [{ lat: -32.91, lon: -68.8, nombre: 'Corralón X' }]);
ok('corralones: completa la distancia y el nombre del corralón', BC[0].distCorralon === 1112 && BC[0].corralon === 'Corralón X');
ok('corralones: respeta el dato que ya trae el barrio y los barrios sin centro', BC[1].distCorralon === null && BC[2].distCorralon === 50);
const pc = modelo.prioridad([{ id: 'a', nombre: 'A', familias: 100, distCorralon: 0 }, { id: 'b', nombre: 'B', familias: 150, distCorralon: 4000 }], { dist0: 2000 });
ok('corralones: un corralón cerca compensa menos familias', pc.filas[0].id === 'a' && Math.abs(pc.filas[1].indice - 50) < 1e-9);
const OC = require('../tools/corralones.js');
const osm = OC.convertir({ elements: [
  { type: 'node', id: 1, lat: -32.9, lon: -68.8, tags: { shop: 'trade', trade: 'building_supplies', name: 'Materiales Uno' } },
  { type: 'way', id: 2, center: { lat: -32.8, lon: -68.7 }, tags: { shop: 'hardware', name: 'Corralón Dos' } },
  { type: 'node', id: 3, lat: -32.7, lon: -68.6, tags: { shop: 'hardware', name: 'Ferretería Tres' } },
  { type: 'node', id: 4, lat: -32.6, lon: -68.5, tags: { shop: 'trade', trade: 'plumbing' } },
  { type: 'node', id: 1, lat: -32.9, lon: -68.8, tags: { shop: 'trade', name: 'Materiales Uno' } }
] });
ok('corralones: clasifica corralón, ferretería y descarta otros rubros', osm.map(p => `${p.id}:${p.tipo}`).join() === 'node/1:corralon,node/3:ferreteria,way/2:corralon');
ok('corralones: toma el centro de las áreas y no repite elementos', osm.find(p => p.id === 'way/2').lat === -32.8 && osm.length === 3);

// Revisión de corralones: sacar, reclasificar y marcar a verificar
const PU = [{ id: 'n/1', tipo: 'corralon', nombre: 'Bueno', lat: 0, lon: 0 }, { id: 'n/2', tipo: 'corralon', nombre: 'Sanitario', lat: 0, lon: .01 },
  { id: 'n/3', tipo: 'corralon', nombre: 'Ferretería', lat: 0, lon: .02 }, { id: 'n/4', tipo: 'corralon', nombre: 'Dudoso', lat: 0, lon: .03 }, { id: 'n/5', tipo: 'ferreteria', nombre: 'F', lat: 0, lon: .04 }];
const AJ = { ajustes: { 'n/2': { tipo: null }, 'n/3': { tipo: 'ferreteria' } }, verificar: { 'n/4': 'sin nombre' } };
const cu = modelo.corralonesUsables(PU, AJ);
ok('corralones: los ajustes sacan y reclasifican', cu.map(p => p.id).join() === 'n/1,n/4');
ok('corralones: los reclasificados cuentan como ferretería si se suman', modelo.corralonesUsables(PU, { ...AJ, ferre: true }).map(p => p.id).join() === 'n/1,n/3,n/4,n/5');
ok('corralones: los dudosos siguen contando pero quedan marcados', cu[1].verificar === 'sin nombre' && !cu[0].verificar && PU[3].verificar === undefined);
const bv = modelo.conCorralones([{ id: 'x', centro: [0, .029], distCorralon: null }], cu)[0];
ok('corralones: el barrio sabe si su corralón está a verificar', bv.corralonId === 'n/4' && bv.corralonVerificar === 'sin nombre');
const cn = modelo.corralonesUsables([{ id: 'w/9', tipo: 'corralon', nombre: '', lat: 0, lon: 0 }], { ajustes: { 'w/9': { tipo: 'corralon', nombre: 'Materiales X' } } });
ok('corralones: un confirmado toma el nombre real sin quedar a verificar', cn[0].nombre === 'Materiales X' && !cn[0].verificar);
const PR = [{ id: 'propio/a', nombre: 'A', dir: 'Calle 1', lat: -34.6, lon: -68.3, verificado: false }, { id: 'propio/b', nombre: 'B', dir: 'Calle 2', lat: null, lon: null }, { id: 'propio/c', nombre: 'C', dir: 'Calle 3', lat: -34.7, lon: -68.4, verificado: true }];
const sp = modelo.sumarPropios([{ id: 'n/1', tipo: 'corralon', lat: 0, lon: 0 }], PR);
ok('corralones propios: solo suman los que tienen coordenadas', sp.map(p => p.id).join() === 'n/1,propio/a,propio/c' && sp.every(p => p.tipo === 'corralon'));
ok('corralones propios: los no verificados quedan a verificar, también después de los ajustes', /Calle 1/.test(modelo.corralonesUsables(sp, AJ).find(p => p.id === 'propio/a').verificar) && !sp.find(p => p.id === 'propio/c').verificar);
ok('corralones propios: cada uno tiene dirección y fuente, y lat y lon van juntas', datos.territorio.CORR_PROPIOS.every(p => p.dir && p.fuente && (p.lat == null) === (p.lon == null)));
const D0 = datos.territorio;
ok('corralones: los ajustes de datos.js tienen motivo', Object.values(D0.CORR_AJUSTES).every(a => a.motivo && [null, 'ferreteria', 'corralon'].includes(a.tipo)) && Object.values(D0.CORR_VERIFICAR).every(m => m.length > 10));

// Censo 2022: indicadores por radio y cruce con barrios (radios y barrios sintéticos)
const CE = require('../tools/censo.js');
const csv = '"Código de radio.","Total de hogares","Hogares sin cobertura de techo tipo 1 (Membrana)","Hogares sin cielorraso","Hogares sin piso tipo 1 (cerámica)","Superficie en km2"\n"500010101","200","100","50","20","1,5"\n"500010102","0","0","0","0","2"\n';
const IND = CE.indicadores(CE.leerCsv(csv));
ok('censo: lee el CSV con columnas buscadas por texto', IND['500010101'].techo === .5 && IND['500010101'].piso === .1 && IND['500010101'].cielo === .25 && IND['500010101'].sup === 1.5);
ok('censo: un radio sin hogares no tiene proporción', IND['500010102'].techo === null);
ok('censo: punto en polígono con hueco', CE.dentro([.5, .5], [[[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]]]) && !CE.dentro([.5, .5], [[[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]], [[.4, .4], [.6, .4], [.6, .6], [.4, .6], [.4, .4]]]));
// Dos radios lado a lado: el izquierdo con 4 veces la densidad de hogares
const RAD = CE.preparar({ radios: [
  { link: 'izq', hog: 400, sup: 1, techo: .6, piso: .2, cielo: .5, g: [[[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]]] },
  { link: 'der', hog: 100, sup: 1, techo: .1, piso: .1, cielo: .1, g: [[[1, 0], [2, 0], [2, 1], [1, 1], [1, 0]]] }] });
const X = CE.cruzar({ type: 'Polygon', coordinates: [[[.5, 0], [1.5, 0], [1.5, 1], [.5, 1], [.5, 0]]] }, RAD, 2000);
// Mitad de la superficie en cada radio, ponderada por densidad 4:1 → techo = 0,8 × 0,6 + 0,2 × 0,1 = 0,5
near('censo: cruce ponderado por hogares, techo', X.techo, .5, .01);
near('censo: calidad baja = promedio de techo y piso', X.calidadBaja, (X.techo + X.piso) / 2, 1e-12);
ok('censo: lista los radios que cruzan y la cobertura', X.radios.join() === 'der,izq' && X.cobertura === 1);
ok('censo: un barrio fuera de los radios no tiene dato', CE.cruzar({ type: 'Polygon', coordinates: [[[5, 5], [6, 5], [6, 6], [5, 6], [5, 5]]] }, RAD) === null);
const zig = Array.from({ length: 50 }, (_, i) => [i / 49, (i % 2) * 1e-6]).concat([[1, 1], [0, 1], [0, 0]]);
ok('censo: la simplificación saca vértices a menos de 5 m de la línea', CE.simplificar(zig).length < 10);
const cvc = convertir({ type: 'FeatureCollection', features: [{ ...feat(1, 'Mendoza', 50), geometry: { type: 'Polygon', coordinates: [[[.5, 0], [1.5, 0], [1.5, 1], [.5, 1], [.5, 0]]] } }] }, { provincia: 'Mendoza', radios: RAD });
ok('renabap: con radios completa calidadBaja y el detalle del censo', Math.abs(cvc.barrios[0].calidadBaja - .34) < .01 && cvc.barrios[0].censo.radios.length === 2);
// Capa del IGN: sin provincia ni departamento, el recorte y el departamento salen de los radios
const RADP = CE.preparar({ radios: [
  { link: 'a', depto: 'LUJAN DE CUYO', hog: 100, sup: 1, techo: .3, piso: .1, cielo: .2, g: [[[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]]] },
  { link: 'b', depto: 'LAVALLE', hog: 100, sup: 1, techo: .3, piso: .1, cielo: .2, g: [[[1.02, 0], [2, 0], [2, 1], [1.02, 1], [1.02, 0]]] }] });
const ign = (gid, nombre, fam, geom) => ({ type: 'Feature', properties: { gid, nombre_bar: nombre, cantidad_f: fam, clasificac: 'Asentamiento', categoria: 'Alto', agua_corri: 'Conexión irregular' }, geometry: geom });
const cvi = convertir({ type: 'FeatureCollection', features: [
  ign(1, 'Adentro', 40, cuad(.2, .2, .1)),
  ign(2, 'Afuera', 90, cuad(5, 5, .1)),
  // Franja angosta sobre la calle entre los dos radios: el centro cae en el hueco, la mayoría de los vértices en "b"
  ign(3, 'Calle', 30, { type: 'Polygon', coordinates: [[[.99, .5], [1.5, .5], [1.6, .5], [1.7, .5], [1.7, .51], [1.6, .51], [1.5, .51], [.99, .51], [.99, .5]]] })
] }, { radios: RADP });
ok('renabap IGN: sin campo de provincia recorta con los radios del censo', cvi.barrios.map(b => b.nombre).join() === 'Adentro,Calle' && cvi.fuera === 1);
ok('renabap IGN: el departamento sale del radio, con mayúsculas de nombre', cvi.barrios[0].depto === 'Lujan de Cuyo');
ok('renabap IGN: un barrio angosto sobre un límite va al radio con más vértices', cvi.barrios[1].depto === 'Lavalle');
ok('renabap IGN: guarda clasificación, vulnerabilidad y servicios', cvi.barrios[0].clasif === 'Asentamiento' && cvi.barrios[0].vulnerab === 'Alto' && cvi.barrios[0].servicios.agua === 'Conexión irregular');
let errP = ''; try { convertir({ features: [ign(1, 'X', 1, cuad(0, 0, .1))] }); } catch (e) { errP = e.message; }
ok('renabap IGN: sin provincia ni radios avisa', /provincia/.test(errP));
const pcen = modelo.prioridad([{ id: 'a', nombre: 'A', familias: 100, calidadBaja: .5 }, { id: 'b', nombre: 'B', familias: 300, calidadBaja: .1 }], {});
ok('censo: más déficit constructivo sube al barrio en el ranking', pcen.filas[0].id === 'a' && Math.abs(pcen.filas[0].indice - 50) < 1e-9);

// Cartera de un barrio: el barrio es un stock de familias y el motor trabaja con créditos por año (motor.js)
{
  const c3 = { console }; c3.window = c3; vm.createContext(c3);
  for (const f of ['js/datos.js', 'js/modelo.js', 'js/motor.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), c3, { filename: f });
  const T = c3.Zen.motor.prueba, P = T.p();
  ok('cartera: toma 35% y 3 años por defecto (estimación de Zenobia)', P.toma === 35 && P.anios === 3 && P.cartera === null);
  ok('cartera: las 682 familias de El Molino son 80 créditos por año', T.porAnio(682) === 80);
  T.vincular('terr', 3572, 'los 20 primeros barrios de Las Heras');
  const Rlh = c3.Zen.modelo.port(P);
  ok('cartera: 3.572 familias son 417 créditos por año y no cubren la estructura central (pide 930)', P.N === 417 && Rlh.be === 930);
  ok('cartera: vinculada mientras N sea la conversión', T.vinculada('terr', 3572));
  P.N = 500;
  ok('cartera: editar N a mano suelta el vínculo', !T.vinculada('terr', 3572));
  ok('cartera: un barrio chico da al menos un crédito por año', T.porAnio(1) === 1);
}

// Presets y palancas con la calibración del catálogo (en pesos, al tipo de cambio inicial)
{
  const c5 = { console, localStorage: { getItem: () => null, setItem() {} } }; c5.window = c5; vm.createContext(c5);
  for (const f of ['js/datos.js', 'js/modelo.js', 'js/motor.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), c5);
  const T = c5.Zen.motor.prueba, M5 = c5.Zen.modelo, ars = (v, P) => Math.round(v * P.tc), d1 = x => Math.round(x * 10) / 10;
  const res = (k, want) => { const P = T.preset(k), R = M5.port(P); return [Math.round(R.res * P.tc), Math.round(R.perLoan * P.tc), P]; };
  const umb = k => d1(M5.umbral(T.preset(k), q => M5.port(q).res < 0));
  let [rs, pl, P] = res('Piloto provincial'), L = T.palancas();
  ok(`Piloto provincial: la obra inicial es la del catálogo (USD ${P.mat} + ${P.mo}, honorarios ${P.hon}%)`, P.mat === 643 && P.mo === 469 && P.hon === 12);
  ok(`Piloto provincial: resultado −$ 49.492.190 y −$ 82.487 por crédito (${rs}, ${pl})`, rs === -49492190 && pl === -82487);
  ok(`Piloto provincial, palancas: 930 créditos, obra $ 2.210.126, tasa 2,1%, 100 obras por técnico (${L.be}, ${ars(L.obraHon, P)}, ${L.ta && L.ta.toFixed(3)}, ${L.otec})`, L.pierde && L.be === 930 && ars(L.obraHon, P) === 2210126 && d1(L.ta) === 2.1 && L.otec === 100);
  ok(`Piloto provincial, palancas: aporte de $ 82.487 por crédito (${ars(L.aporte, P)})`, ars(L.aporte, P) === 82487);
  ok(`Piloto provincial: la línea pierde desde 3,7% de mora base (${umb('Piloto provincial')})`, umb('Piloto provincial') === 3.7);
  [rs, pl, P] = res('Con asistencia técnica pública'); L = T.palancas();
  ok(`Con asistencia técnica pública: aporte de USD 98.000 por año y resultado +$ 102.407.810 (${P.sub}, ${rs})`, P.sub === 98000 && rs === 102407810);
  ok(`Con asistencia técnica pública: el aporte cubre la estructura, mínimo de créditos "Cualquiera" (sub ${P.sub} ≥ fijo ${P.fijo}, be ${L.be})`, !L.pierde && P.sub >= P.fijo && L.be === 1);
  ok(`Con asistencia técnica pública: pierde desde 17,3% de mora base (${umb('Con asistencia técnica pública')})`, umb('Con asistencia técnica pública') === 17.3);
  [rs] = res('Escala provincial');
  ok(`Escala provincial: +$ 254.278.067 y pierde desde 11,4% (${rs}, ${umb('Escala provincial')})`, rs === 254278067 && umb('Escala provincial') === 11.4);
  [rs] = res('Con operador y seguro');
  ok(`Con operador y seguro: +$ 19.008.372 y pierde desde 11,2% (${rs}, ${umb('Con operador y seguro')})`, rs === 19008372 && umb('Con operador y seguro') === 11.2);
  T.preset('Tasa social'); L = T.palancas();
  ok('palancas con "Tasa social": ningún volumen cierra (No llega)', L.pierde && L.be === null);
}

// Dinámica del suelo: tools/dinamica.js con un CSV de prueba en una carpeta temporal (no toca js/)
{
  const os = require('os'), cp = require('child_process');
  const real = path.join(__dirname, '..', 'js', 'territorio-dinamica.js'), antes = fs.readFileSync(real, 'utf8');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'zen-dw-')), csv = path.join(tmp, 'prueba.csv'), out = path.join(tmp, 'salida.js');
  fs.writeFileSync(csv, 'id,c1,c2,s1,s2,a1,a2,obs1,obs2,rc1,rc2,rs1,rs2,ob_n,ob_m2,tn1,tn2,th1,th2,ha\r\n"3100",0.41234,0.55,0.2,0.1,0.05,0.04,30,28,0.1,0.12,0.5,0.45,44,72.4,35,42,3.1,3.4,2.5\r\n3102,,0.3,,,,,,,,,,,,,,,,,\r\n');
  cp.execFileSync(process.execPath, [path.join(__dirname, '..', 'tools', 'dinamica.js'), csv, '--salida', out, '--p1', 'verano 2019', '--p2', 'verano 2025']);
  const c2 = { console }; c2.window = c2; vm.createContext(c2); vm.runInContext(fs.readFileSync(out, 'utf8'), c2);
  const dw = c2.Zen.territorioDinamica;
  ok('dinámica: convierte el CSV por id, redondeado a milésimas', dw.porId['3100'].c1 === .412 && dw.porId['3100'].c2 === .55 && dw.porId['3100'].rc2 === .12);
  ok('dinámica: un valor vacío queda como null, no como 0', dw.porId['3102'].c1 === null && dw.porId['3102'].c2 === .3);
  ok('dinámica: guarda fuente, períodos y anillo', /Dynamic World/.test(dw.fuente.nombre) && dw.fuente.p1 === 'verano 2019' && dw.fuente.anillo === 250);
  ok('dinámica: el archivo de la app no cambia', fs.readFileSync(real, 'utf8') === antes);
  ok('edificaciones: convierte huellas, superficie y serie temporal', dw.porId['3100'].obN === 44 && dw.porId['3100'].obM2 === 72.4 && dw.porId['3100'].tn2 === 42 && dw.porId['3100'].th1 === 3.1 && dw.porId['3102'].obN === null);
  ok('edificaciones: guarda las fuentes de Open Buildings', /Open Buildings V3/.test(dw.fuente.ob) && dw.fuente.temporal.a1 === 2016 && dw.fuente.temporal.a2 === 2023);
  // Ficha del barrio con el archivo convertido, cargado solo en este contexto (js/ no cambia).
  const c4 = { console, localStorage: { getItem: () => null, setItem() {} } }; c4.window = c4; vm.createContext(c4);
  for (const f of ['js/datos.js', 'js/modelo.js', 'js/territorio-datos.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), c4);
  vm.runInContext(fs.readFileSync(out, 'utf8'), c4);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'territorio.js'), 'utf8'), c4);
  const fam = c4.Zen.territorioDatos.barrios.find(b => b.id === '3100').familias, ficha = c4.Zen.territorio.prueba.dinamica('3100');
  ok(`edificaciones: la ficha muestra familias por edificación (${fam} familias, 44 edificaciones)`, fam === 66 && ficha.includes('Edificaciones detectadas en 2023, 1,5 familias por edificación'));
  ok('edificaciones: cambio 2016-2023 en cantidad y altura', ficha.includes('35 → 42') && ficha.includes('(+20%)') && ficha.includes('3,1 → 3,4 m') && ficha.includes('72 m²'));
  ok('edificaciones: lectura con los umbrales (1,3 familias, +15%, +0,5 m)', ficha.includes('1,5 familias por edificación: probables hogares') && ficha.includes('suma edificaciones') && !ficha.includes('crece en altura'));
  ok('edificaciones: sin huellas no agrega nada', !c4.Zen.territorio.prueba.dinamica('3102').includes('Edificaciones'));
  fs.rmSync(tmp, { recursive: true, force: true });
}

console.log(fails ? `\n${fails} chequeo(s) fallaron` : '\nTodo en orden');
process.exit(fails ? 1 : 0);
