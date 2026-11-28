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

// Motor: escenario por defecto (USD)
const r = modelo.port(base);
near('cuota / ingreso', r.ratio * 100, 17.7, .2);
near('resultado por crédito, UVA', r.perLoan, 108.0, 1);
near('recupero de cuotas %', r.recup * 100, 93.0, .2);
near('punto de equilibrio, familias', r.be, 349, 2);
near('resultado por crédito, CVS', modelo.port({ ...base, idx: 'sal' }).perLoan, 55.1, 1);
near('resultado con operador, mora 8%', modelo.port({ ...base, op: 'ext' }).perLoan, 156.3, 1);
near('resultado sin operador, mora 18%', modelo.port({ ...base, pd: 18 }).perLoan, -66.0, 1);
near('resultado con operador, mora 18%', modelo.port({ ...base, pd: 18, op: 'ext' }).perLoan, 40.7, 1);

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
near('mora base desde la que pierde el senior', senHit, 19.4, .5);
near('mora base desde la que la línea pierde', modelo.umbral(base, q => modelo.port(q).res < 0), 14.1, .3);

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

console.log(fails ? `\n${fails} chequeo(s) fallaron` : '\nTodo en orden');
process.exit(fails ? 1 : 0);
