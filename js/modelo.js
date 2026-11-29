// Lógica pura del motor: sin DOM, sin almacenamiento. Se testea con tests/check.js.
// Unidades: el motor trabaja en USD de hoy (términos reales); el catálogo en pesos de hoy.
window.Zen = window.Zen || {};

Zen.modelo = (() => {
  // Un crédito promedio: cuotas reales, mora mensual, recupero, fondeo y costos variables.
  function unit(q) {
    const n = Math.max(1, Math.round(q.plazo)), r = q.tasa / 100, obra = q.mat + q.mo, P = obra * (1 + q.hon / 100);
    // Inflación mensual y factor medio del ingreso real con ajustes cada L meses (rezago)
    const pm = Math.pow(1 + q.infl / 100, 1 / 12) - 1, L = Math.max(1, Math.round(q.rez));
    let w = 0; for (let t = 0; t < L; t++) w += Math.pow(1 + pm, -t); w /= L;
    const ann = (x, rr) => rr > 0 ? x * rr / (1 - Math.pow(1 + rr, -n)) : x / n;
    const C0 = ann(P, r), pay = [0];
    if (q.idx === 'pesos') {
      // Cuota fija nominal pactada con una inflación esperada; se licúa con la realizada
      const pe = Math.pow(1 + q.pact / 100, 1 / 12) - 1, rn = (1 + r) * (1 + pe) - 1, Cn = ann(P, rn);
      for (let t = 1; t <= n; t++) pay.push(Cn / Math.pow(1 + pm, t));
    } else for (let t = 1; t <= n; t++) pay.push(q.idx === 'sal' ? C0 * w : C0);
    const ext = q.op === 'ext', seg = q.seg === 'si';
    const prima = seg ? q.segPrima / 100 : 0, rec = (ext ? q.opRec : q.rec) / 100, cov = seg ? q.segCob / 100 : 0;
    const ratio = (pay[1] + prima * P) / (q.ing * w);
    // Mora anual efectiva: base + castigo por exceso sobre el tope, reducida si cobra un operador
    const pd = Math.min(.95, Math.max(0, (q.pd / 100 + q.elas / 100 * Math.max(0, (ratio - q.tope / 100) * 100)) * (ext ? 1 - q.opRed / 100 : 1)));
    const h = 1 - Math.pow(1 - pd, 1 / 12), tail = new Array(n + 2).fill(0);
    for (let t = n; t >= 1; t--) tail[t] = tail[t + 1] + pay[t];
    let S = 1, B = P, col = 0, recv = 0, recIns = 0, sb = 0, cm = 0;
    for (let t = 1; t <= n; t++) {
      sb += S * B; cm += S;
      const d = S * h;
      recIns += d * cov * tail[t];          // lo paga el seguro de saldo
      recv += d * (1 - cov) * rec * tail[t]; // se rescata reestructurando
      S -= d; col += S * pay[t];
      B = Math.max(0, B * (1 + r) - C0);
    }
    const sched = tail[1], gross = sched - col, fm = Math.pow(1 + q.sen / 100, 1 / 12) - 1;
    // Pila de capital: primera pérdida sin costo, deuda concesional barata y senior comercial por el resto
    const mr = a => Math.pow(1 + (a || 0) / 100, 1 / 12) - 1, filS = (q.fil || 0) / 100, pubS = (q.pub || 0) / 100, senS = Math.max(0, 1 - filS - pubS);
    const fund = sb * (fm * senS + mr(q.filCost) * filS + mr(q.pubCost) * pubS), fee = P * q.fee / 100;
    const varc = q.eval + (ext ? 0 : q.cob * cm), opc = ext ? (q.opFee / 100 * col + q.opSucc / 100 * recv) : 0;
    const rTot = recv + recIns, loss = sched - col - rTot;
    return { n, gross, P, obra, pay1: pay[1] + prima * P, ratio, pd, sched, col, recv: rTot, loss, fund, fee, varc, opc,
      net: col + rTot + fee - obra - fund - varc - opc, balYears: sb / 12, recup: (col + rTot) / sched };
  }

  // La línea completa: estructura fija, técnicos, primera pérdida y fondo revolvente.
  function port(q) {
    const u = unit(q), N = Math.max(1, q.N), tec = Math.ceil(N / Math.max(1, q.otec)), uf = q.stec + .3 * q.ctec, fixedYr = q.fijo + tec * uf;
    const perLoan = u.net - fixedYr / N, income = u.sched - u.obra + u.fee, cost = u.fund + u.loss + u.varc + u.opc + fixedYr / N;
    const cartera = N * u.balYears, filFund = cartera * (q.fil || 0) / 100, pubFund = cartera * (q.pub || 0) / 100, senFund = Math.max(0, cartera - filFund - pubFund);
    const lossYr = N * u.loss, mU = u.net - uf / Math.max(1, q.otec);
    const rho = Math.max(0, (u.obra + perLoan + q.sub / N) / u.obra), cyc = Math.max(1, Math.floor(q.hor * 12 / u.n));
    let mult = 0; for (let k = 0; k < cyc; k++) mult += Math.pow(rho, k);
    return { ...u, N, tec, fixedYr, perLoan, res: N * u.net - fixedYr + q.sub, oss: income / cost, cartera, filFund, pubFund, senFund, lossYr, rho, cyc, mult,
      be: mU > 0 ? Math.max(1, Math.ceil((q.fijo - q.sub) / mU)) : null, cover: lossYr > 0 ? (filFund + pubFund) / lossYr : Infinity };
  }

  // Catálogo: costo de una mejora y presupuesto de varias (pesos de hoy)
  const tarifa = P => (P.of + P.ay) * P.fac;
  function costoMejora(r, q, P) { return { mat: q * r.mat, mo: q * r.h * tarifa(P), h: q * r.h }; }
  function presupuesto(items, P) {
    let mat = 0, mo = 0, h = 0;
    items.forEach(([r, q]) => { const c = costoMejora(r, q, P); mat += c.mat; mo += c.mo; h += c.h; });
    const sub = mat + mo, imp = sub * P.imp / 100, tec = (sub + imp) * P.hon / 100;
    return { mat, mo, imp, tec, tot: sub + imp + tec, dias: h ? Math.ceil(h / 8) + 2 : 0, h };
  }
  function cuota(monto, n, tasaMensual) { const r = tasaMensual / 100; return r > 0 ? monto * r / (1 - Math.pow(1 + r, -n)) : monto / n; }

  // Ticket promedio de una cartera según la mezcla de mejoras (para cargar en el motor)
  function ticketCartera(R, mix, P) {
    const ms = R.reduce((a, r) => a + (mix[r.id] || 0), 0) || 1, k = 1 + P.imp / 100;
    let tot = 0, mat = 0, mo = 0, dias = 0;
    R.forEach(r => { const w = (mix[r.id] || 0) / ms, c = presupuesto([[r, r.q]], P); tot += w * c.tot; mat += w * c.mat * k; mo += w * c.mo * k; dias += w * c.dias; });
    return { tot, mat, mo, dias, matUSD: mat / P.tc, moUSD: mo / P.tc, hon: P.hon, tc: P.tc };
  }

  // Cascada de pérdidas de un ciclo sobre la pila de capital: quién absorbe qué
  // Cascada de un ciclo: la pérdida bruta (cuotas impagas) se reparte entre las capas según el orden de absorción;
  // después lo que se recupera reestructurando se devuelve según la prioridad de recupero. Neto = bruto − recuperado.
  function cascada(R, gross, rec, orden = 'prorata', prio = 'prorata') {
    const cap = { fil: R.filFund, pub: R.pubFund, sen: R.senFund }, g = { fil: 0, pub: 0, sen: 0 };
    let l = gross;
    const take = k => { const x = Math.min(l, cap[k] - g[k]); g[k] += x; l -= x; };
    if (orden === 'prorata') {
      const sub = cap.fil + cap.pub, x = Math.min(l, sub);
      if (sub > 0) { g.fil = x * cap.fil / sub; g.pub = x * cap.pub / sub; } l -= x; take('sen');
    } else (orden === 'fil' ? ['fil', 'pub', 'sen'] : ['pub', 'fil', 'sen']).forEach(take);
    const alloc = g.fil + g.pub + g.sen, back = { fil: 0, pub: 0, sen: 0 };
    // si la pérdida supera todo el capital, solo la parte asignada a las capas participa del recupero
    let r = gross > 0 ? rec * alloc / gross : 0;
    if (prio === 'prorata') { if (alloc > 0) for (const k in g) back[k] = r * g[k] / alloc; }
    else (prio === 'sen' ? ['sen', 'pub', 'fil'] : ['pub', 'sen', 'fil']).forEach(k => { const x = Math.min(r, g[k]); back[k] = x; r -= x; });
    const net = {}, pct = {}; for (const k in g) { net[k] = g[k] - back[k]; pct[k] = cap[k] ? net[k] / cap[k] : 0; }
    return { net, pct, gross: g, back };
  }

  // Mora base a partir de la cual se cumple una condición (bisección sobre la mora base)
  function umbral(q, f) {
    let lo = 0, hi = 95; if (f({ ...q, pd: hi }) === false) return null; if (f({ ...q, pd: lo })) return 0;
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; f({ ...q, pd: m }) ? hi = m : lo = m; }
    return (lo + hi) / 2;
  }

  // TIR mensual por bisección, devuelta anualizada
  function tir(flows) {
    const npv = r => flows.reduce((a, f, t) => a + f / Math.pow(1 + r, t + 1), 0);
    let [lo, hi] = npv(0) >= 0 ? [0, .5] : [-.1, 0]; if (!(npv(lo) * npv(hi) <= 0)) return null;
    for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; (npv(lo) * npv(m) <= 0) ? hi = m : lo = m; }
    return Math.pow(1 + (lo + hi) / 2, 12) - 1;
  }

  // Regularización negociada: caja mensual del regularizador (USD)
  function suelo(q) {
    const L = Math.round(q.lotes * q.adh / 100), precio = q.sup * q.valor * (1 - q.desc / 100), n = Math.max(1, Math.round(q.plazo));
    const T0 = Math.max(1, Math.round(q.meses)), H = T0 + n, C = cuota(precio, n, q.tasa), h = 1 - Math.pow(1 - q.mora / 100, 1 / 12);
    const anticipo = L * precio * q.repasse / 100 * q.antic / 100;
    let S = L, cash = 0, minCash = 0, minAt = 0, ownerAcc = 0, ownerPaid = 0, cobrado = 0, costos = 0, elegibles = 0;
    const cum = [], flows = [];
    for (let t = 1; t <= H; t++) {
      let inf = 0, out = 0;
      if (t <= T0) out += q.judicial / T0 + q.lotes * q.mensura / T0;
      if (t === T0) { out += anticipo; ownerPaid += anticipo; }
      if (t > T0) {
        // Una parte de los lotes que caen en mora se reasigna a otra familia que sigue pagando
        const d = S * h; S -= d * (1 - q.rec / 100); inf += S * C;
        ownerAcc += inf * q.repasse / 100;
        const pay = Math.max(0, ownerAcc - ownerPaid); out += pay; ownerPaid += pay;
        out += S * q.social;
        if (t === T0 + 24) elegibles = S;
      }
      if (t === H) out += S * q.escr;
      cobrado += inf; costos += out;
      cash += inf - out; cum.push(cash); flows.push(inf - out);
      if (cash < minCash) { minCash = cash; minAt = t; }
    }
    let payback = null; for (let t = minAt; t < H; t++) if (cum[t] >= 0) { payback = t + 1; break; }
    const ownerCost = ownerPaid, opCost = costos - ownerPaid;
    return { L, precio, C, ratio: C / q.ing, anticipo, owner: ownerPaid, ownerPct: ownerPaid / (q.lotes * q.sup * q.valor), cobrado, opCost, margen: cash,
      need: -minCash, minAt, payback, cum, T0, H, titulos: S, elegibles: elegibles || S, tir: tir(flows) };
  }

  // Territorio: índice de prioridad por barrio y ranking.
  // déficit = promedio de los indicadores disponibles (calidad constructiva baja, cubiertas precarias), 1 si no hay ninguno;
  // cercanía = dist0 / (dist0 + distancia al corralón), 1 si no hay dato. Índice = familias × déficit × cercanía.
  function prioridad(barrios, P = {}) {
    const dist0 = P.dist0 || 2000;
    const filas = barrios.filter(b => (b.familias || 0) >= (P.minFam || 0) && (!P.depto || b.depto === P.depto)).map(b => {
      const ind = [b.calidadBaja, b.cubiertaPrecaria].filter(v => v != null), faltan = [];
      if (b.calidadBaja == null) faltan.push('calidadBaja');
      if (b.cubiertaPrecaria == null) faltan.push('cubiertaPrecaria');
      if (b.distCorralon == null) faltan.push('distCorralon');
      const deficit = ind.length ? ind.reduce((a, v) => a + v, 0) / ind.length : 1;
      const cercania = b.distCorralon == null ? 1 : dist0 / (dist0 + b.distCorralon);
      return { ...b, deficit, cercania, indice: (b.familias || 0) * deficit * cercania, faltan };
    }).sort((a, b) => b.indice - a.indice || b.familias - a.familias || String(a.nombre).localeCompare(b.nombre));
    const mx = filas.length ? filas[0].indice : 0;
    filas.forEach((f, i) => { f.rank = i + 1; f.rel = mx > 0 ? f.indice / mx : 0; });
    const fam = filas.reduce((s, f) => s + (f.familias || 0), 0);
    return { filas, fam, mx };
  }

  // Distancia en metros (haversine) entre [lat, lon] y el punto más cercano de una lista [{lat, lon}].
  function distMin(c, puntos) {
    if (!c || !puntos || !puntos.length) return null;
    const R = 6371008.8, rad = Math.PI / 180, [la1, lo1] = c;
    let best = Infinity, cual = null;
    for (const p of puntos) {
      const dLa = (p.lat - la1) * rad, dLo = (p.lon - lo1) * rad;
      const a = Math.sin(dLa / 2) ** 2 + Math.cos(la1 * rad) * Math.cos(p.lat * rad) * Math.sin(dLo / 2) ** 2;
      const d = 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
      if (d < best) { best = d; cual = p; }
    }
    return { d: best, p: cual };
  }

  // Corralones que cuentan para el índice: aplica los ajustes de la revisión (sacar o reclasificar) y suma las
  // ferreterías si se pide. Marca con `verificar` los que hay que confirmar en terreno.
  function corralonesUsables(puntos, { ajustes = {}, verificar = {}, ferre = false } = {}) {
    return (puntos || []).map(p => {
      const a = ajustes[p.id], tipo = a ? a.tipo : p.tipo, nombre = (a && a.nombre) || p.nombre;
      return tipo === p.tipo && nombre === p.nombre && !verificar[p.id] ? p : { ...p, tipo, nombre, verificar: verificar[p.id] || '' };
    }).filter(p => p.tipo === 'corralon' || (ferre && p.tipo === 'ferreteria'));
  }

  // Suma a los puntos de OSM los corralones de la lista propia que ya tienen coordenadas.
  // Los no verificados quedan marcados para confirmar.
  function sumarPropios(puntos, propios) {
    const ok = (propios || []).filter(p => Number.isFinite(p.lat) && Number.isFinite(p.lon));
    return (puntos || []).concat(ok.map(p => ({ id: p.id, nombre: p.nombre, tipo: 'corralon', lat: p.lat, lon: p.lon, propio: true,
      ...(p.verificado ? {} : { verificar: `Cargado a mano (${p.dir}); falta confirmar que vende materiales y la ubicación` }) })));
  }

  // Completa distCorralon (y el corralón más cercano) en los barrios que tienen centro y no traen el dato.
  function conCorralones(barrios, puntos) {
    if (!puntos || !puntos.length) return barrios;
    return barrios.map(b => {
      if (b.distCorralon != null || !b.centro) return b;
      const m = distMin(b.centro, puntos);
      return { ...b, distCorralon: Math.round(m.d), corralon: m.p.nombre || '', corralonId: m.p.id || '', corralonVerificar: m.p.verificar || '' };
    });
  }

  return { unit, port, costoMejora, presupuesto, cuota, ticketCartera, cascada, umbral, tir, suelo, prioridad, distMin, corralonesUsables, sumarPropios, conCorralones };
})();
