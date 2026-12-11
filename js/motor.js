// Vista del instituto: motor de la línea de crédito.
window.Zen = window.Zen || {};

Zen.motor = (() => {
  const { G, F, IDX, ORDEN, PRIO, REFS, PRE, extra } = Zen.datos.motor, M = Zen.modelo;
  // toma y anios: con qué parte de las familias de un barrio se coloca un crédito y en cuántos años (estimación de Zenobia, editable).
  // La obra inicial sale del catálogo de Familias: el ticket promedio de la mezcla típica, con imprevistos.
  // Así el motor y el catálogo parten del mismo costo; si cambian los precios del catálogo, cambia el escenario inicial.
  const CAT = (() => { try { const { R, P0 } = Zen.datos.familias, t = M.ticketCartera(R, Object.fromEntries(R.map(r => [r.id, r.mix])), P0); return { mat: Math.round(t.matUSD), mo: Math.round(t.moUSD), hon: t.hon }; } catch (e) { return {}; } })();
  const DEF = { ...Object.fromEntries(F.map(f => [f.id, f.v])), ...extra, ...CAT, toma: 35, anios: 3, cartera: null, at: 'pub' };
  // Clave del estado guardado: zen-motor-2 con la obra del catálogo (8 dic 2026), zen-motor-3 con la asistencia técnica
  // pública por defecto (11 dic 2026). Un estado viejo pisaría el escenario inicial (o sumaría dos veces el aporte de la v8).
  const KEY = 'zen-motor-3';
  let p = { ...DEF }, last = null;
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s) p = { ...DEF, ...s }; } catch (e) {}

  const $ = id => document.getElementById(id);
  const nf = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 });
  const K = () => p.cur === 'ARS' ? p.tc : 1, CUR = () => p.cur === 'ARS' ? '$' : 'USD';
  const mon = x => { const v = Math.round(x * K()); return (v < 0 ? '−' : '') + CUR() + ' ' + nf.format(Math.abs(v)); };
  const pct = (x, d = 0) => (x * 100).toLocaleString('es-AR', { maximumFractionDigits: d, minimumFractionDigits: d }) + '%';
  // Asistencia técnica: si la paga el instituto (at = 'pub'), el costo de los técnicos sale de la línea y entra como aporte
  // no reembolsable. Todo el motor calcula a través de este envoltorio; modelo.js no cambia.
  const tecPub = q => q.at === 'pub' ? Math.ceil(Math.max(1, q.N) / Math.max(1, q.otec)) * (q.stec + q.ctec) : 0;
  const port = q => M.port(q.at === 'pub' ? { ...q, sub: (q.sub || 0) + tecPub(q) } : q);
  // Con la asistencia pública el aporte crece con las obras, así que el mínimo de créditos se busca recalculando la línea.
  const minN = q => { const ok = n => port({ ...q, N: n }).res >= 0; if (!ok(20000)) return null; let lo = 1, hi = 20000; if (ok(lo)) return 1; while (hi - lo > 1) { const md = (lo + hi) >> 1; ok(md) ? hi = md : lo = md; } return hi; };
  const conBe = R => { if (p.at === 'pub') R.be = minN(p); return R; };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  function init() {
    $('presets').innerHTML = Object.keys(PRE).map(k => `<button type="button" data-p="${k}">${k}</button>`).join('');
    $('presets').addEventListener('click', e => { const k = e.target.dataset.p; if (!k) return; p = { ...DEF, cur: p.cur, tc: p.tc, ...PRE[k] }; fill(); render(); });
    const sel = (id, label, sub, opts) => `<div class="f"><label for="i-${id}">${label}<small>${sub}</small></label><select id="i-${id}">${Object.entries(opts).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div>`;
    $('inputs').innerHTML = `<div class="grp puentes" data-fijo><h3>Datos de las otras vistas</h3><div class="tk" id="tk"></div><div class="tk" id="terrBox"></div><div class="tk" id="sueloBox"></div></div><div class="grp" data-g="cur"><h3>La moneda</h3>${sel('cur', 'Mostrar en', 'los montos se convierten solos', { ARS: 'Pesos', USD: 'Dólares' })}<div class="f"><label for="i-tc">Tipo de cambio<small>pesos por dólar</small></label><input id="i-tc" type="number" step="10" min="1" inputmode="decimal"></div></div>`
      + Object.keys(G).map(g => `<div class="grp" data-g="${g}"><h3>${G[g]}</h3>`
        + F.filter(f => f.g === g).map(f => `<div class="f"><label for="i-${f.id}">${f.l}<small>${f.m ? '<span class="cu"></span> ' : ''}${f.u}</small></label><input id="i-${f.id}" type="number" min="0" inputmode="decimal"></div>`).join('')
        + (g === 'ope' ? sel('at', 'Asistencia técnica', 'quién paga a los técnicos que diseñan y supervisan', { pub: 'La paga el instituto', linea: 'La paga la línea' }) : '')
        + (g === 'cobr' ? sel('op', 'Quién cobra', 'la línea o un operador especializado', { int: 'La línea', ext: 'Operador' }) + sel('seg', 'Seguro de saldo deudor', 'vida y desempleo, lo paga la familia', { no: 'No', si: 'Sí' }) : '')
        + (g === 'cred' ? sel('idx', 'Ajuste de la cuota', 'cómo sigue a la inflación', IDX) : '')
        + (g === 'fon' ? sel('orden', 'Absorción de pérdidas', 'entre los tramos subordinados', ORDEN) + sel('prio', 'Prioridad de recupero', 'qué tramo se repone primero', PRIO) : '')
        + '</div>').join('');
    $('inputs').addEventListener('input', e => {
      const id = e.target.id.slice(2);
      if (['idx', 'op', 'seg', 'orden', 'prio', 'at'].includes(id)) p[id] = e.target.value;
      else if (id === 'cur') { p.cur = e.target.value; fill(); }
      else {
        const v = parseFloat(e.target.value); if (isNaN(v) || v < 0) return;
        if (id === 'tc') { if (!v) return; p.tc = v; fill(); }
        else { const f = F.find(x => x.id === id); if (!f) return; p[id] = f.m ? v / K() : v; }
      }
      render();
    });
    $('refs').addEventListener('click', e => { const v = e.target.dataset.pd; if (!v) return; p.pd = +v; fill(); render(); });
    $('copy').addEventListener('click', copy);
    $('inputs').addEventListener('change', e => {
      const k = { 'c-toma': 'toma', 'c-anios': 'anios' }[e.target.id]; if (!k) return;
      const v = parseFloat(e.target.value); if (!(v > 0)) { fill(); render(); return; }
      p[k] = k === 'toma' ? Math.min(100, v) : Math.min(10, Math.round(v));
      if (p.cartera && p.cartera.stock) p.N = porAnio(p.cartera.stock);
      fill(); render();
    });
    // Resultados en cuatro pestañas: la información queda toda, se ve de a una pregunta por vez.
    const TK = 'zen-motor-tab', tabs = [...document.querySelectorAll('#v-instituto .vtabs [role=tab]')];
    const pick = t => {
      if (!tabs.some(b => b.dataset.t === t)) t = 'linea';
      tabs.forEach(b => { const on = b.dataset.t === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
      document.querySelectorAll('#v-instituto [data-panel]').forEach(c => c.hidden = c.dataset.panel !== t);
      try { localStorage.setItem(TK, t); } catch (e) {}
    };
    tabs.forEach((b, i) => {
      b.addEventListener('click', () => pick(b.dataset.t));
      b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; const n = tabs[(i + d + tabs.length) % tabs.length]; pick(n.dataset.t); n.focus(); });
    });
    let t0 = 'linea'; try { t0 = localStorage.getItem(TK) || t0; } catch (e) {}
    pick(t0);
    fill();
  }

  function fill() {
    F.forEach(f => { const el = $('i-' + f.id), k = f.m ? K() : 1; el.step = f.s * k; el.value = +(p[f.id] * k).toFixed(f.m && p.cur === 'ARS' ? 0 : 2); });
    ['idx', 'op', 'seg', 'cur', 'orden', 'prio', 'at'].forEach(k => $('i-' + k).value = p[k]); $('i-tc').value = p.tc;
    document.querySelectorAll('#v-instituto .cu').forEach(s => s.textContent = p.cur === 'ARS' ? 'Pesos' : 'USD');
  }

  // Un puente pedido desde otra vista ("Llevar al motor") se aplica una sola vez al llegar; después queda como sugerencia.
  const llegar = (api, aplicar) => { const t = api.get(); if (t && t.aplicar) { aplicar(t); const { aplicar: _, ...resto } = t; api.set(resto); fill(); } return t; };

  function tkBox() {
    const t = llegar(Zen.app.ticket, t => { if (t.matUSD > 0) { p.mat = t.matUSD; p.mo = t.moUSD; p.hon = t.hon; } }), el = $('tk');
    if (t && t.matUSD > 0) {
      const used = Math.abs(p.mat - t.matUSD) < .5 && Math.abs(p.mo - t.moUSD) < .5;
      el.innerHTML = used
        ? `<span>La obra usa el ticket del catálogo: ${mon(t.matUSD)} de materiales y ${mon(t.moUSD)} de mano de obra.</span><a href="#familias">Cambiar la mezcla en el catálogo</a>`
        : `<span>El catálogo armó un ticket de ${mon(t.matUSD + t.moUSD)} de obra (${mon(t.matUSD)} de materiales y ${mon(t.moUSD)} de mano de obra), con honorarios del ${t.hon}%.</span><button type="button" id="useTk">Usar el ticket del catálogo</button><a href="#familias">Ver o cambiar la mezcla</a>`;
      const b = $('useTk'); if (b) b.onclick = () => { p.mat = t.matUSD; p.mo = t.moUSD; p.hon = t.hon; fill(); render(); };
    } else el.innerHTML = '<a href="#familias" title="Catálogo de mejoras y precios de obra">Costo de obra desde el catálogo</a>';
  }

  // Un barrio es un stock de familias; el motor trabaja con créditos por año. La conversión: familias × toma ÷ años.
  const porAnio = stock => Math.max(1, Math.round(stock * p.toma / 100 / Math.max(1, p.anios)));
  const vincular = (desde, stock, nombre) => { p.cartera = { desde, stock, nombre }; p.N = porAnio(stock); };
  const vinculada = (desde, stock) => p.cartera && p.cartera.desde === desde && p.cartera.stock === stock && p.N === porAnio(stock);
  const conversion = stock => `<span class="conv">Con <input type="number" id="c-toma" min="1" max="100" step="5" value="${p.toma}" aria-label="Toma esperada, % de familias"> % de toma en <input type="number" id="c-anios" min="1" max="10" step="1" value="${p.anios}" aria-label="Años para colocar la cartera"> años son <b>${nf.format(porAnio(stock))}</b> créditos por año.</span><span class="escala"></span>`;

  function sueloBox() {
    const s = llegar(Zen.app.suelo, s => { if (s.N > 0) { vincular('suelo', s.N, 'el barrio del módulo Suelo'); p.pd = s.pd; } }), el = $('sueloBox');
    if (s && s.N > 0) {
      el.innerHTML = vinculada('suelo', s.N) && p.pd === s.pd ? `<span>La cartera y la mora base vienen del módulo Suelo: ${nf.format(s.N)} familias con el lote al día y ${s.pd}% de mora en el pago del lote.</span>${conversion(s.N)}<a href="#suelo">Volver al suelo</a>`
        : `<span>El módulo Suelo proyecta ${nf.format(s.N)} familias con 24 cuotas del lote y ${s.pd}% de mora en ese pago.</span><button type="button" id="useSuelo">Usar como cartera y mora base</button><a href="#suelo">Ver el suelo</a>`;
      const b = $('useSuelo'); if (b) b.onclick = () => { vincular('suelo', s.N, 'el barrio del módulo Suelo'); p.pd = s.pd; fill(); render(); };
    } else el.innerHTML = '<a href="#suelo" title="Si el barrio está en suelo privado, el pago del lote da un historial de mora propio">Mora base desde el suelo</a>';
  }

  function terrBox() {
    const t = llegar(Zen.app.territorio, t => { if (t.N > 0) vincular('terr', t.N, t.barrio); }), el = $('terrBox');
    if (t && t.N > 0) {
      el.innerHTML = vinculada('terr', t.N) ? `<span>La cartera viene del territorio: ${nf.format(t.N)} familias en ${esc(t.barrio)}.</span>${conversion(t.N)}<a href="#territorio">Volver al territorio</a>`
        : `<span>En el territorio elegiste ${esc(t.barrio)}, con ${nf.format(t.N)} familias.</span><button type="button" id="useTerr">Usar como cartera</button><a href="#territorio">Ver el ranking</a>`;
      const b = $('useTerr'); if (b) b.onclick = () => { vincular('terr', t.N, t.barrio); fill(); render(); };
    } else el.innerHTML = '<a href="#territorio" title="El ranking ordena los barrios populares por familias y déficit">Cartera desde un barrio del territorio</a>';
  }

  // Aviso de escala: un barrio solo rara vez cubre la estructura central de la línea.
  function escala(R) {
    const hn = $('headNote'), c = p.cartera, ligada = c && c.stock && p.N === porAnio(c.stock);
    if (!ligada && R.res < 0) {
      const P = calcPal(R), sep = [P.be ? `${nf.format(P.be)} créditos por año` : '', P.obraHon ? `una obra de ${mon(P.obraHon)} por familia` : '', P.ta ? `una tasa real de ${pct(P.ta / 100, 1)} mensual` : '', `un aporte público de ${mon(P.aporte)} por crédito`].filter(Boolean);
      hn.hidden = false;
      const lista = sep.length > 1 ? `una de estas: ${sep.slice(0, -1).join(', ')} o ${sep[sep.length - 1]}` : sep[0];
      hn.innerHTML = `Para que cierre hace falta ${lista}.${p.at === 'pub' ? '' : ' Probá con la asistencia técnica a cargo del instituto.'}`;
      return;
    }
    hn.hidden = !ligada;
    if (ligada) hn.innerHTML = `Son ${nf.format(p.N)} créditos por año de ${nf.format(c.stock)} familias en ${esc(c.nombre)}, con ${p.toma}% de toma en ${p.anios} ${p.anios === 1 ? 'año' : 'años'}. `
      + (!R.be ? 'Con estos supuestos ningún volumen cubre la estructura central.' : R.be <= R.N ? 'Cubre la estructura central.'
        : `No alcanza para la estructura central, que pide ${nf.format(R.be)} por año: ${c.desde === 'terr' ? '<a href="#territorio">sumá barrios desde el territorio</a>' : 'sumá barrios o bajá la estructura'}.`);
    const el = document.querySelector('#inputs .escala'); if (!el) return;
    const n = p.cartera && p.cartera.stock ? porAnio(p.cartera.stock) : 0;
    el.className = 'escala' + (R.be && R.be <= R.N ? ' ok' : '');
    el.textContent = !R.be ? 'Con estos supuestos ningún volumen cubre la estructura central: revisá tasa, mora o costos.'
      : R.be <= R.N ? `Cubre la estructura central, que pide ${nf.format(R.be)} créditos por año.`
      : `No alcanza para cubrir la estructura central: pide ${nf.format(R.be)} créditos por año, unas ${nf.format(Math.ceil(R.be / Math.max(1, n)))} carteras como esta. ${p.cartera.desde === 'terr' ? 'Desde el territorio podés llevar los primeros barrios del departamento.' : 'Sumá barrios o bajá la estructura central.'}`;
  }

  // Palancas: cuánto tendría que cambiar cada supuesto, solo, para que la línea quede en cero.
  // Búsqueda por bisección sobre el resultado anual; si en el rango no cambia de signo, se informa que no alcanza.
  function cero(k, lo, hi, set) {
    // Barrido primero: algunas palancas no son monótonas (una obra más cara sube la cuota y, sobre el tope, la mora).
    const r = v => port({ ...p, ...set(v) }).res, s0 = Math.sign(r(lo)), paso = (hi - lo) / 40;
    let a = lo, b = null;
    for (let v = lo + paso; v <= hi + 1e-9; v += paso) { if (Math.sign(r(v)) !== s0) { b = v; break; } a = v; }
    if (b == null) return null;
    for (let i = 0; i < 40; i++) { const m = (a + b) / 2; Math.sign(r(m)) === s0 ? a = m : b = m; }
    return (a + b) / 2;
  }
  // El cálculo va aparte del pintado para poder probarlo sin DOM (tests/check.js, vía prueba.palancas).
  function calcPal(R) {
    const pierde = R.res < 0, obra = p.mat + p.mo;
    const tk = cero('obra', pierde ? 1 : .2, pierde ? 4 : 1, s => ({ mat: p.mat * s, mo: p.mo * s }));
    const ta = cero('tasa', pierde ? p.tasa : 0, pierde ? 5 : p.tasa, v => ({ tasa: v }));
    const ot = cero('otec', pierde ? p.otec : 5, pierde ? 400 : p.otec, v => ({ otec: v }));
    return { pierde, obra, tk, ta, ot, be: R.be, obraHon: tk ? obra * tk * (1 + p.hon / 100) : null, otec: ot ? Math.ceil(ot) : null, aporte: pierde ? -R.res / R.N : 0 };
  }
  function palancas(R) {
    const { pierde, obra, tk, ta, ot } = calcPal(R), usdK = v => mon(v);
    const pal = (v, l, d) => `<div><b>${v}</b><span>${l}</span>${d ? `<small>${d}</small>` : ''}</div>`;
    $('palTitle').textContent = pierde ? '¿Qué hace falta para que cierre?' : '¿Cuánto margen tiene?';
    $('palSub').textContent = pierde ? 'Cada palanca por separado, con el resto de los supuestos como están.' : 'Hasta dónde puede bajar cada supuesto, solo, antes de que la línea pierda.';
    $('pal').innerHTML = (pierde
      ? pal(R.be ? nf.format(R.be) : 'No llega', 'Créditos por año', `hoy ${nf.format(R.N)}`)
        + pal(tk ? usdK(obra * tk * (1 + p.hon / 100)) : 'No alcanza', 'Obra por familia, con honorarios', `hoy ${usdK(obra * (1 + p.hon / 100))}`)
        + pal(ta ? pct(ta / 100, 1) : 'Más de 5%', 'Tasa real mensual', `hoy ${pct(p.tasa / 100, 1)}`)
        + pal(ot ? nf.format(Math.ceil(ot)) : 'Más de 400', 'Obras por técnico al año', `hoy ${nf.format(p.otec)}`)
        + pal(mon(-R.res / R.N), 'Aporte por crédito para asistencia técnica', `${mon(-R.res)} por año`)
      : pal(R.be > 1 ? nf.format(R.be) : 'Cualquiera', 'Créditos por año como mínimo', `hoy ${nf.format(R.N)}`)
        + pal(tk ? usdK(obra * tk * (1 + p.hon / 100)) : 'Cualquiera', 'Obra mínima por familia, con honorarios', `hoy ${usdK(obra * (1 + p.hon / 100))}`)
        + pal(ta ? pct(ta / 100, 1) : 'Cualquiera', 'Tasa real mensual mínima', `hoy ${pct(p.tasa / 100, 1)}`)
        + pal(ot ? nf.format(Math.ceil(ot)) : 'Cualquiera', 'Obras por técnico al año, mínimo', `hoy ${nf.format(p.otec)}`));
    const fijoCred = R.fixedYr / R.N;
    $('palNote').textContent = `Los costos fijos por crédito (evaluación, cobranza, técnicos y estructura) son ${mon(fijoCred + (R.opc || 0) + (R.varc || 0))}: pesan más cuanto más chica es la obra. Por eso juntar dos mejoras en un mismo crédito ayuda más que bajar la tasa. El aporte por crédito es una forma de que el sector público ponga plata pagando la asistencia técnica, sin subsidiar la tasa.`;
  }

  const nf1 = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1 });
  // Lo que pone el instituto: aporte, apalancamiento, comparación con el subsidio directo, productividad y colchón de mora.
  function instituto(R) {
    const ap = tecPub(p) + (p.sub || 0), ref = REFS.find(r => /Programas provinciales/.test(r.n)), um = M.umbral(p, q => port(q).res < 0);
    const dato = (v, l, d) => `<div><b>${v}</b><span>${l}</span>${d ? `<small>${d}</small>` : ''}</div>`;
    if (ap > 0) {
      const tec = Math.ceil(Math.max(1, p.N) / Math.max(1, p.otec)), x = R.obra * R.N / ap, dir = Math.floor(ap / R.P);
      const ap100 = p.at === 'pub' && p.otec < 100 ? Math.ceil(R.N / 100) * (p.stec + p.ctec) + (p.sub || 0) : null;
      $('ipvTitle').textContent = `El instituto pone ${mon(ap)} por año y la línea financia ${mon(R.obra * R.N)} de obra`;
      $('ipvSub').textContent = p.at === 'pub' ? `Paga ${nf.format(tec)} técnicos para ${nf.format(R.N)} obras${p.sub > 0 ? ', más otro aporte' : ''}; no subsidia la tasa ni pone capital que no vuelva.` : 'Un aporte no reembolsable por año, con la asistencia técnica a cargo de la línea.';
      $('ipv').innerHTML = dato(mon(ap / R.N), 'Aporte por familia', `${mon(ap)} por año`)
        + dato(`$ ${nf1.format(x)}`, 'De obra por cada $ 1 público')
        + dato(nf.format(R.N), 'Familias con la línea', `con subsidio directo de la obra, el mismo aporte alcanza para ${nf.format(dir)}`)
        + dato(um == null ? 'Más de 95%' : pct(um / 100, 1), 'Mora base que aguanta', ref ? `los programas provinciales del IPV Mendoza tienen ${ref.v}%` : '');
      $('ipvNote').textContent = (ap100 != null ? `Con 100 obras por técnico, en lugar de ${p.otec}, el aporte baja a ${mon(ap100 / R.N)} por familia. Es la palanca que más rinde: catálogo cerrado, presupuesto automático y visitas ordenadas por barrio. ` : '')
        + (R.res > 0 ? `Lo que sobra (${mon(R.res)} por año) queda en el fondo: es el colchón contra la mora y vuelve a prestarse.` : 'Aun con el aporte, la línea pierde: revisá volumen, mora o estructura.');
    } else {
      const alt = port({ ...p, at: 'pub' }), apA = tecPub({ ...p, at: 'pub' });
      $('ipvTitle').textContent = 'Hoy el instituto no pone aporte';
      $('ipvSub').textContent = 'Así se vería si pagara la asistencia técnica, con el resto igual.';
      $('ipv').innerHTML = dato(mon(apA / R.N), 'Aporte por familia', `${mon(apA)} por año`) + dato(mon(alt.res), 'Resultado de la línea', `hoy ${mon(R.res)}`)
        + dato(pct((M.umbral({ ...p, at: 'pub' }, q => port(q).res < 0) || 0) / 100, 1), 'Mora base que aguantaría', `hoy ${pct((um || 0) / 100, 1)}`);
      $('ipvNote').textContent = 'Elegilo en La operación, Asistencia técnica.';
    }
  }

  function render() {
    try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {}
    tkBox(); sueloBox(); terrBox(); if (Zen.app.resumir) Zen.app.resumir('inputs');
    const R = conBe(port(p)), ok = R.res >= 0; last = R; escala(R);
    $('headline').textContent = `Con ${nf.format(R.N)} créditos por año${p.at === 'pub' ? ' y la asistencia técnica a cargo del instituto' : ''}, la línea ${ok ? 'deja' : 'pierde'} ${mon(Math.abs(R.res))}`;
    const k = (v, l, c = '', big = false) => `<div class="kpi${big ? ' big' : ''}"><b class="${c}">${v}</b><span>${l}</span></div>`;
    $('kpis').innerHTML = k(mon(R.res / R.N), 'Resultado por crédito' + (p.sub || tecPub(p) ? ', con el aporte del instituto' : ''), R.res >= 0 ? 'pos' : 'neg', true)
      + k(pct(R.recup), 'Recupero de cuotas, comparable con el de un instituto', R.recup >= .85 ? 'pos' : 'neg')
      + k(pct(R.oss), 'Autosuficiencia: ingresos sobre costos', R.oss >= 1 ? 'pos' : 'neg')
      + k(mon(R.pay1), `Cuota del primer mes, ${pct(R.ratio)} del ingreso`, R.ratio > p.tope / 100 ? 'neg' : '')
      + k(R.be ? nf.format(R.be) : 'No llega', 'Créditos por año para cubrir la estructura', R.be && R.be <= R.N ? 'pos' : 'neg');

    // Cascada por crédito
    const tot = R.sched + R.fee;
    const costs = [['Obra: materiales y mano de obra', R.obra], ['Mora, neta de recupero', R.loss], ['Fondeo del tramo senior', R.fund], ['Evaluación y cobranza propia', R.varc], ['Operador de cobranza', R.opc], ['Técnicos y estructura central', R.fixedYr / R.N]];
    let run = tot, rows = `<div class="row tot"><span>Lo que la familia se compromete a pagar</span><div class="track"><div class="bar" style="left:0;width:100%;background:var(--pz)"></div></div><span class="v">${mon(tot)}</span></div>`;
    costs.filter(([l, c]) => c > 0 || !l.startsWith('Operador')).forEach(([l, c]) => {
      const left = Math.max(0, run - c) / tot * 100, wd = Math.max(0, Math.min(run, c)) / tot * 100;
      rows += `<div class="row"><span>${l}</span><div class="track"><div class="bar" style="left:${left}%;width:${wd}%;background:var(--te)"></div></div><span class="v">−${nf.format(Math.round(c * K()))}</span></div>`; run -= c;
    });
    [['Asistencia técnica que paga el instituto', tecPub(p)], ['Otro aporte no reembolsable', p.sub]].filter(([, v]) => v > 0).forEach(([l, v]) => {
      const a = v / R.N; rows += `<div class="row"><span>${l}</span><div class="track"><div class="bar" style="left:${Math.max(0, run) / tot * 100}%;width:${Math.min(100, a / tot * 100)}%;background:var(--ol)"></div></div><span class="v">+${nf.format(Math.round(a * K()))}</span></div>`; run += a;
    });
    rows += `<div class="row tot"><span>Le queda a la línea</span><div class="track"><div class="bar" style="left:0;width:${Math.min(100, Math.abs(run) / tot * 100)}%;background:${run >= 0 ? 'var(--ol)' : 'var(--te)'}"></div></div><span class="v">${mon(run)}</span></div>`;
    $('wf').innerHTML = rows;
    palancas(R);
    instituto(R);
    $('wfTitle').textContent = `Cada crédito de ${mon(R.P)} ${run >= 0 ? 'deja' : 'cuesta'} ${mon(Math.abs(run))}`;

    // Termómetro de mora
    const MX = 40, pos = v => Math.min(100, v / MX * 100), pdp = R.pd * 100;
    const band = pdp <= 8 ? 'en la banda de las carteras de microcrédito para vivienda que mejor funcionan' : pdp <= 18 ? 'en la banda del crédito a familias y del promedio provincial' : pdp <= 30 ? 'en la banda de las líneas provinciales con problemas' : 'por encima de la cartera general de un instituto con mora histórica';
    $('moraTitle').textContent = `Con ${pct(R.pd, 1)} de mora efectiva, la línea queda ${band}`;
    $('thermo').innerHTML = `<div class="scale"></div><div class="you" style="left:${pos(pdp)}%">Esta línea ${pct(R.pd, 1)}</div>` + [0, 10, 20, 30, 40].map(v => `<span class="tick" style="left:${pos(v)}%">${v}%</span>`).join('');
    $('refs').innerHTML = REFS.map(r => `<div class="ref"><b>${r.v.toLocaleString('es-AR')}%</b><span>${r.n}<small>${r.d}</small></span><button type="button" data-pd="${r.v}">Usar como mora base</button></div>`).join('');

    // Operador de cobranza
    const Ri = port({ ...p, op: 'int' }), Re = port({ ...p, op: 'ext' }), cc = x => x.varc - p.eval + x.opc;
    $('opT').innerHTML = [['La línea', Ri, 'int'], ['Operador especializado', Re, 'ext']].map(([l, x, m]) => `<tr${m === p.op ? ' style="font-weight:700"' : ''}><td>${l}</td><td>${pct(x.pd, 1)}</td><td>${pct(x.recup)}</td><td>${mon(cc(x))}</td><td style="color:${x.perLoan >= 0 ? 'var(--ol)' : 'var(--te)'}">${mon(x.perLoan)}</td></tr>`).join('');
    const gain = Re.perLoan - Ri.perLoan;
    $('opTitle').textContent = gain >= 0 ? `Con un operador, cada crédito mejora ${mon(gain)}` : `Con estos supuestos, el operador cuesta más de lo que rescata: ${mon(gain)} por crédito`;
    $('opRev').textContent = mon(Re.opc * Re.N);
    $('opRevL').textContent = `Facturación anual del operador con ${nf.format(Re.N)} familias; con 10.000 familias serían ${mon(Re.opc * 10000)}`;
    const fMax = p.opFee + gain / Math.max(1e-9, Re.col) * 100;
    $('opMax').textContent = fMax > 0 ? pct(fMax / 100, 1) : 'Ninguna';
    $('opMaxL').textContent = 'Comisión máxima sobre lo cobrado que la línea puede pagar sin perder frente a cobrar por su cuenta';

    // Recupero y fondo revolvente
    $('recTitle').textContent = `Vuelve ${pct(R.recup)} de lo cobrable; cada 100 familias financian ${nf.format(Math.round(100 * R.mult))} en ${p.hor} años`;
    $('recSub').textContent = `Por cada peso prestado, al fondo vuelven ${R.rho.toLocaleString('es-AR', { maximumFractionDigits: 2 })} después de mora y costos, en ciclos de ${R.n} meses.`;
    $('recBar').style.width = Math.min(100, R.recup * 100) + '%';
    $('recNote').textContent = R.rho >= 1 ? 'El fondo se mantiene o crece: puede seguir prestando sin aportes nuevos.' : 'El fondo se achica en cada ciclo: para sostener el ritmo de familias necesita aportes periódicos.';

    // Estructura de capital: el margen absorbe primero; los tramos subordinados cubren el déficit del ciclo
    const ciclo = X => { const k = X.n / 12, rec = X.N * X.recv * k, g = Math.max(0, -X.res * k + rec); return { g, r: Math.min(rec, g) }; };
    const cas = (X, o = p.orden, pr = p.prio) => { const c = ciclo(X); return M.cascada(X, c.g, c.r, o, pr); };
    const R18 = port({ ...p, pd: 18 }), R26 = port({ ...p, pd: 26 });
    const cA = cas(R), c18 = cas(R18), c26 = cas(R26), sub = R.filFund + R.pubFund;
    const senHit = M.umbral(p, q => cas(port(q)).net.sen > 1e-6), lineLoss = M.umbral(p, q => port(q).res < 0);
    const filS = p.fil / 100, pubS = p.pub / 100, senS = Math.max(0, 1 - filS - pubS), blend = filS * p.filCost + pubS * p.pubCost + senS * p.sen;
    const f1 = v => v == null ? 'más de 95%' : v.toLocaleString('es-AR', { maximumFractionDigits: 1 }) + '%';
    $('capTitle').textContent = sub > 0 ? `El tramo subordinado de ${p.fil + p.pub}% protege al senior hasta una mora base de ${f1(senHit)}` : 'Sin tramos subordinados, el senior absorbe todo el déficit';
    $('capSub').textContent = `Hasta una mora base de ${f1(lineLoss)}, el margen de la línea cubre la mora y nadie pierde capital. Cartera promedio de ${mon(R.cartera)}; fondeo a ${blend.toLocaleString('es-AR', { maximumFractionDigits: 1 })}% real anual, contra ${p.sen}% si todo fuera senior.`;
    const lay = [['Filantrópico', 'fil', R.filFund, p.filCost, 'var(--ol)'], ['Público', 'pub', R.pubFund, p.pubCost, 'color-mix(in srgb,var(--ol) 55%,var(--pz))'], ['Senior', 'sen', R.senFund, p.sen, 'var(--pz)']];
    $('stack').innerHTML = lay.filter(l => l[2] > 0).map(l => `<i style="width:${l[2] / R.cartera * 100}%;background:${l[4]}">${l[2] / R.cartera >= .15 ? l[0] + ' ' + Math.round(l[2] / R.cartera * 100) + '%' : l[2] / R.cartera >= .05 ? Math.round(l[2] / R.cartera * 100) + '%' : ''}</i>`).join('');
    const cell = (c, k) => { const v = c.pct[k]; return `<td class="${v <= 0 ? 'ok' : k === 'sen' ? 'bad' : 'mid'}">${v <= 0 ? 'Sin pérdida' : pct(v)}</td>`; };
    $('capT').innerHTML = lay.map(l => `<tr><td>${l[0]}</td><td>${mon(l[2])}</td><td>${l[3]}%</td>${cell(cA, l[1])}${cell(c18, l[1])}${cell(c26, l[1])}</tr>`).join('');
    const combos = [['prorata', 'prorata'], ['prorata', 'sen'], ['prorata', 'pub'], ['fil', 'sen'], ['pub', 'sen']];
    $('ordT').innerHTML = combos.map(([o, pr]) => { const c = cas(R26, o, pr), cur = o === p.orden && pr === p.prio; return `<tr${cur ? ' style="font-weight:700"' : ''}><td>${ORDEN[o]}</td><td>${PRIO[pr]}</td>${cell(c, 'fil')}${cell(c, 'pub')}${cell(c, 'sen')}</tr>`; }).join('');
    $('capNote').textContent = `Con absorción en proporción al tamaño, los dos tramos subordinados pierden el mismo porcentaje: la relación 2:1 se mantiene. La prioridad de recupero pesa tanto como el orden: si lo recuperado de la mora repone primero al senior, el senior queda protegido más tiempo pero el filantrópico pierde más; si repone primero al público, el filantrópico carga casi todo. Para el contrato conviene fijar las dos cosas juntas.`;

    // Tablero operativo
    const sobre = R.obra > 0 ? Math.max(0, (R.res / R.N) / R.obra) : 0;
    $('flow').innerHTML = [['Relevamiento', 'El técnico visita y releva la vivienda'], ['Factibilidad', 'Valida la obra y la capacidad de pago'], ['Reforma presupuestada', 'Presupuesto cerrado desde el catálogo'], ['Desembolso por hitos', 'Materiales y mano de obra contra avance'], ['Asistencia técnica', 'El mismo técnico sigue la obra'], ['Cobranza digital', 'Billetera, QR y recordatorios firmados por el técnico'], ['Control', 'Costos, satisfacción y mora en un tablero']].map(([t, d]) => `<div><b>${t}</b>${d}</div>`).join('');
    const dias = (Zen.app.ticket.get() || {}).dias;
    const ctrl = [
      ['Mora base de la cartera', `Hasta ${f1(lineLoss)}`, `Entre ${f1(lineLoss)} y ${f1(senHit)}`, `Más de ${f1(senHit)}`, 'En alerta, la línea consume capital subordinado: revisar tope de cuota y reforzar cobranza temprana. En crítico, el senior empieza a perder.'],
      ['Sobrecosto de obra sobre presupuesto', `Hasta ${pct(sobre * .5, 1)}`, `Entre ${pct(sobre * .5, 1)} y ${pct(sobre, 1)}`, `Más de ${pct(sobre, 1)}`, 'Con presupuesto cerrado, el sobrecosto lo paga la compañía: por encima del límite el crédito deja de dejar margen.'],
      ['Obras con el último hito liberado', 'Más de 90%', '75% a 90%', 'Menos de 75%', 'El último desembolso se libera con la conformidad de la familia: es la medida de satisfacción que no depende de una encuesta.'],
      ['Satisfacción de la familia', 'Meta del piloto', 'A definir', 'A definir', 'Sin datos todavía: se fija la línea de base en los primeros 50 casos.'],
      ['Plazo de obra', dias ? `Hasta ${Math.round(dias)} días` : 'Según el catálogo', dias ? `Hasta ${Math.round(dias * 1.5)} días` : 'A definir', dias ? `Más de ${Math.round(dias * 1.5)} días` : 'A definir', 'Las demoras atrasan el primer pago y elevan la mora temprana.']];
    $('ctrlT').innerHTML = ctrl.map(r => `<tr><td><b>${r[0]}</b><small>${r[4]}</small></td><td class="ok">${r[1]}</td><td class="mid">${r[2]}</td><td class="bad">${r[3]}</td></tr>`).join('');
    $('opsTitle').textContent = `La compañía tiene margen para ${pct(sobre, 1)} de sobrecosto por obra y ${f1(lineLoss)} de mora antes de consumir capital`;
    $('opsNote').textContent = 'Los hitos de desembolso sugeridos son 40% al inicio para materiales, 40% con la obra gruesa verificada y 20% con la conformidad de la familia. Son una propuesta a validar con el primer corralón y las primeras cuadrillas.';

    // Indexación
    $('cmp').innerHTML = Object.keys(IDX).map(m => { const x = port({ ...p, idx: m }); return `<tr${m === p.idx ? ' style="font-weight:700"' : ''}><td>${IDX[m]}</td><td>${pct(x.ratio)}</td><td>${pct(x.pd, 1)}</td><td>${pct(x.recup)}</td><td style="color:${x.perLoan >= 0 ? 'var(--ol)' : 'var(--te)'}">${mon(x.perLoan)}</td></tr>`; }).join('');

    // Matriz de estrés
    const pds = [4, 8, 12, 18, 26, 36], inf = [15, 22, 35, 60, 120, 200];
    $('gridSub').textContent = `Con ajuste ${IDX[p.idx]}, ${nf.format(p.N)} créditos por año y el resto de los supuestos de la izquierda.`;
    $('gridNote').textContent = `Resultado por crédito en ${p.cur === 'ARS' ? 'miles de pesos' : 'dólares'}, ya descontados técnicos y estructura central${p.at === 'pub' || p.sub > 0 ? ' y sumado el aporte del instituto' : ''}. El recuadro marca el escenario actual.`;
    const near = (arr, x) => arr.reduce((a, v, i) => Math.abs(v - x) < Math.abs(arr[a] - x) ? i : a, 0), ci = near(inf, p.infl), cr = near(pds, p.pd);
    $('gh').innerHTML = `<tr><th>Mora base ↓ / inflación →</th>${inf.map(v => `<th>${v}%</th>`).join('')}</tr>`;
    const vals = pds.map(d => inf.map(i => { const x = port({ ...p, pd: d, infl: i }); return x.res / x.N; })), mx = Math.max(1e-9, ...vals.flat().map(Math.abs)), dv = p.cur === 'ARS' ? 1000 : 1;
    $('gb').innerHTML = vals.map((r, a) => `<tr><th scope="row">${pds[a]}%</th>${r.map((v, b) => { const s = Math.round(15 + 60 * Math.min(1, Math.abs(v) / mx)); return `<td class="${a === cr && b === ci ? 'cur' : ''}" style="background:color-mix(in srgb,${v >= 0 ? 'var(--ol)' : 'var(--te)'} ${s}%,transparent)">${nf.format(Math.round(v * K() / dv))}</td>`; }).join('')}</tr>`).join('');
    const spread = Math.max(...vals.map(r => Math.max(...r) - Math.min(...r)));
    if (spread < .02 * mx) $('gridNote').textContent += ' Con este ajuste y la cuota bajo el tope, la inflación casi no mueve el resultado: el riesgo está en la mora. Probá con pesos fijos o con un rezago de ingresos mayor.';
    // Título con la respuesta: desde qué mora base la línea pierde, hoy y con el doble de inflación.
    const corte = infl => M.umbral({ ...p, infl }, q => port(q).res < 0), fm = u => u == null ? 'más del 95%' : u === 0 ? 'cualquier mora' : pct(u / 100);
    const u1 = corte(p.infl), u2 = corte(p.infl * 2), plano = u1 != null && u2 != null ? Math.abs(u1 - u2) < .5 : u1 === u2;
    $('gridTitle').textContent = u1 === 0 ? `Con estos supuestos cada crédito pierde aun sin mora`
      : plano ? `La inflación casi no cambia el resultado: cada crédito pierde desde ${fm(u1)} de mora base, con ${p.infl}% o con ${p.infl * 2}% de inflación`
      : `Cada crédito pierde desde ${fm(u1)} de mora base; si la inflación se duplica (${p.infl * 2}%), ${u2 === 0 ? 'pierde aun sin mora' : `desde ${fm(u2)}`}`;
  }

  async function copy() {
    const R = last; if (!R) return;
    const t = `Línea de mejoramiento habitacional (Zenobia Studio)
Créditos por año: ${nf.format(R.N)}${p.cartera && p.cartera.stock && p.N === porAnio(p.cartera.stock) ? ` (cartera de ${nf.format(p.cartera.stock)} familias en ${p.cartera.nombre}, con ${p.toma}% de toma en ${p.anios} años)` : ''}
Crédito promedio: ${mon(R.P)} a ${p.plazo} meses, tasa real ${p.tasa.toLocaleString('es-AR')}% mensual, ajuste ${IDX[p.idx]}
Cuota inicial: ${mon(R.pay1)} (${pct(R.ratio)} del ingreso; tope ${p.tope}%)
Mora efectiva: ${pct(R.pd, 1)} anual
Recupero de cuotas: ${pct(R.recup)}
Inflación ${p.infl}% anual, rezago de ingresos ${p.rez} meses
Asistencia técnica: ${p.at === 'pub' ? `a cargo del instituto, ${mon(tecPub(p))} por año (${mon(tecPub(p) / R.N)} por familia; $ ${nf1.format(R.obra * R.N / (tecPub(p) + (p.sub || 0)))} de obra por cada $ 1 público)` : 'a cargo de la línea'}
Cobranza: ${p.op === 'ext' ? `operador con ${p.opFee}% sobre lo cobrado y ${p.opSucc}% sobre lo recuperado` : 'a cargo de la línea'}${p.seg === 'si' ? `; seguro de saldo deudor al ${p.segPrima}% mensual` : ''}
Tramos subordinados: filantrópico ${p.fil}% y público ${p.pub}% (${mon(R.filFund + R.pubFund)}), absorción ${ORDEN[p.orden].toLowerCase()}; senior ${Math.max(0, 100 - p.fil - p.pub)}% al ${p.sen}% real
Resultado por crédito, con aporte: ${mon(R.res / R.N)}
Resultado anual: ${mon(R.res)}
Fondo revolvente: cada 100 familias financian ${nf.format(Math.round(100 * R.mult))} en ${p.hor} años
Supuestos ilustrativos, no calibrados con cartera real.`;
    try { await navigator.clipboard.writeText(t); $('copyMsg').textContent = 'Copiado.'; } catch (e) { $('copyMsg').textContent = 'El navegador no permitió copiar.'; }
  }

  return { init, render, prueba: { port: q => port(q || p), tecPub: q => tecPub(q || p), minN: q => minN(q || p), palancas: () => calcPal(conBe(port(p))), preset: k => { p = { ...DEF, ...(k ? PRE[k] : {}) }; return p; }, porAnio: s => porAnio(s), vincular: (d, s, n) => vincular(d, s, n), vinculada: (d, s) => !!vinculada(d, s), p: () => p } };
})();
