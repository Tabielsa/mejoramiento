// Vista territorio: mapa de barrios del RENABAP, índice de prioridad, ranking y puente al motor.
window.Zen = window.Zen || {};

Zen.territorio = (() => {
  const T = Zen.datos.territorio, M = Zen.modelo, D = Zen.territorioDatos || null, C = Zen.corralonesDatos || null, DW = Zen.territorioDinamica || null;
  const PROP = T.CORR_PROPIOS || [], propUb = PROP.filter(p => Number.isFinite(p.lat) && Number.isFinite(p.lon)).length;
  const barrios = (D && D.barrios) || [], todos = M.sumarPropios((C && C.puntos) || [], PROP);
  // Corralones que cuentan para el índice: los de materiales y, si se elige, también las ferreterías.
  const ajustes = { ajustes: T.CORR_AJUSTES || {}, verificar: T.CORR_VERIFICAR || {} };
  const puntos = () => M.corralonesUsables(todos, { ...ajustes, ferre: q.ferre === 'si' });
  const nCorr = M.corralonesUsables(todos.filter(p => !p.propio), ajustes).length, nExcl = todos.filter(p => p.tipo === 'corralon' && T.CORR_AJUSTES && T.CORR_AJUSTES[p.id] && T.CORR_AJUSTES[p.id].tipo !== 'corralon').length;
  const nConf = Object.entries(T.CORR_AJUSTES || {}).filter(([id, a]) => a.tipo === 'corralon' && !(T.CORR_VERIFICAR || {})[id]).length;
  const nVerif = Object.keys(T.CORR_VERIFICAR || {}).filter(id => todos.some(p => p.id === id && !p.propio)).length, nVerifProp = todos.filter(p => p.propio && p.verificar).length;
  const KEY = 'zen-territorio';
  let q = { ...T.P, sel: null }, last = null, map = null, capa = null, capaC = null, porId = {}, bs = barrios;
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s) q = { ...q, ...s }; } catch (e) {}

  const $ = id => document.getElementById(id);
  const nf = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 });
  const nf1 = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1 });
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const ha = m2 => nf1.format(m2 / 10000) + ' ha';
  const pct = x => Math.round(x * 100) + '%';
  const CAPA_L = Object.fromEntries(T.CAPAS.map(c => [c.id, c.l]));

  function init() {
    const deptos = [...new Set(barrios.map(b => b.depto).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    if (q.depto && !deptos.includes(q.depto)) q.depto = '';
    $('tInputs').innerHTML = `<div class="grp" data-g="ver"><h3>Qué barrios mirar</h3>
      <div class="f"><label for="t-depto">Departamento<small>${deptos.length ? 'del registro' : 'sin datos cargados'}</small></label><select id="t-depto"><option value="">Todos</option>${deptos.map(d => `<option value="${esc(d)}">${esc(d)}</option>`).join('')}</select></div>
      <div class="f"><label for="t-minFam">Familias mínimas<small>por barrio</small></label><input id="t-minFam" type="number" min="0" step="10" inputmode="decimal"></div>
      <div class="f"><label for="t-top">Barrios en el ranking<small>los primeros</small></label><select id="t-top"><option>10</option><option>20</option><option>50</option><option>100</option></select></div></div>
      <div class="grp" data-g="indice"><h3>El índice</h3>
      <div class="f"><label for="t-dist0">Distancia de referencia<small>metros al corralón en que la cercanía vale 0,5</small></label><input id="t-dist0" type="number" min="100" step="100" inputmode="decimal"></div>
      <div class="f"><label for="t-ferre">Contar ferreterías<small>además de los corralones de materiales</small></label><select id="t-ferre"><option value="no">No</option><option value="si">Sí</option></select></div></div>
      <div class="grp"><h3>Las fuentes</h3><p class="note" style="margin:0 0 8px">Barrios: ${D ? `${esc(D.fuente.nombre)}, ${esc(D.fuente.provincia)}. Archivo ${esc(D.fuente.archivo)}, convertido el ${esc(D.fuente.generado)}.` : 'sin datos cargados. Ver cómo generarlos en el panel de la derecha.'}</p>
      <p class="note" style="margin:0 0 8px">Censo 2022: ${D && D.fuente.censo ? `radios de ${esc(D.fuente.censo.provincia === '50' ? 'Mendoza' : D.fuente.censo.provincia)} cruzados con los barrios el ${esc(D.fuente.generado)}. Indicadores de De Grande y Salvia y radios de Rodríguez y De Grande (CONICET), desde el REDATAM del INDEC.` : 'se cruza al convertir los barrios, con datos/radios-50.json.'}</p>
      <p class="note" style="margin:0 0 8px">Lista propia de corralones que faltan en OSM: ${PROP.length ? `${nf.format(PROP.length)} cargados, ${nf.format(propUb)} con ubicación${PROP.length > propUb ? `. Los ${nf.format(PROP.length - propUb)} sin ubicar no cuentan en el índice hasta que se carguen sus coordenadas en datos.js${PROP.length - propUb <= 6 ? ` (${esc(PROP.filter(p => !Number.isFinite(p.lat)).map(p => p.nombre).join(', '))})` : ''}` : ''}.` : 'vacía.'}</p>
      <p class="note" style="margin:0 0 8px">Corralones: ${C ? `${esc(C.fuente.nombre)}, ${esc(C.fuente.licencia)}. ${nf.format(nCorr)} corralones y ${nf.format(todos.filter(p => p.tipo === 'ferreteria').length)} ferreterías, datos de OSM al ${esc(String(C.fuente.datosOSM).slice(0, 10))}. Se sacaron ${nf.format(nExcl)} comercios que no son corralones, ${nf.format(nConf)} ${nConf === 1 ? 'se confirmó' : 'se confirmaron'} con su nombre real y ${nf.format(nVerif)} ${nVerif === 1 ? "queda" : "quedan"} a verificar${nVerifProp ? `, más ${nf.format(nVerifProp)} de la lista propia` : ''} (borde terracota en el mapa).` : 'sin datos. Generarlos con node tools/corralones.js.'}</p></div>`;
    $('t-depto').value = q.depto; $('t-minFam').value = q.minFam; $('t-top').value = String(q.top); $('t-dist0').value = q.dist0; $('t-ferre').value = q.ferre || 'no';
    $('tInputs').addEventListener('input', e => {
      const id = e.target.id.slice(2);
      if (id === 'depto' || id === 'ferre') q[id] = e.target.value;
      else { const v = parseFloat(e.target.value); if (isNaN(v) || v < 0 || (id === 'dist0' && v < 100)) return; q[id] = v; }
      render(true);
    });
    $('tRank').addEventListener('click', e => { const tr = e.target.closest('tr[data-id]'); if (tr) elegir(tr.dataset.id, true); });
    $('tRank').addEventListener('keydown', e => { const tr = e.target.closest('tr[data-id]'); if (tr && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); elegir(tr.dataset.id, true); } });
    $('tToMotorTop').addEventListener('click', () => {
      const R = last; if (!R || !R.filas.length) return;
      const top = R.filas.slice(0, q.top), fam = Math.round(top.reduce((s, f) => s + f.familias, 0));
      Zen.app.territorio.set({ N: fam, barrio: `los ${top.length} primeros barrios de ${q.depto || (D && D.fuente.provincia) || 'la provincia'}`, ids: top.map(f => f.id), aplicar: true });
    });
    // Buscador: encuentra un barrio por nombre aunque esté fuera del ranking visible o del filtro.
    const norm = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    $('tBuscar').addEventListener('input', e => {
      const v = norm(e.target.value.trim()), out = $('tBuscarRes');
      if (v.length < 2) { out.innerHTML = ''; return; }
      const hits = barrios.filter(b => norm(b.nombre).includes(v)).slice(0, 8);
      out.innerHTML = hits.length ? hits.map(b => { const f = last && last.porId[b.id]; return `<li><button type="button" data-id="${esc(b.id)}"><b>${esc(b.nombre)}</b> <span>${esc(b.depto || '')}${f ? `, puesto ${f.rank} de ${nf.format(last.filas.length)}` : ', fuera del filtro'}</span></button></li>`; }).join('') : '<li class="nada">Ningún barrio con ese nombre en el registro cargado.</li>';
    });
    $('tBuscarRes').addEventListener('click', e => {
      const b = e.target.closest('button[data-id]'); if (!b) return;
      if (!(last && last.porId[b.dataset.id])) { q.depto = ''; q.minFam = 0; $('t-depto').value = ''; $('t-minFam').value = 0; }
      elegir(b.dataset.id, true); $('tBuscarRes').innerHTML = ''; $('tBuscar').value = '';
      $('tSel').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
    $('tToMotor').addEventListener('click', () => { const b = last && last.filas.find(f => f.id === q.sel); if (b) Zen.app.territorio.set({ N: Math.round(b.familias), barrio: b.nombre, id: b.id, aplicar: true }); });
  }

  // Dinámica del suelo con Dynamic World: describe el barrio, no entra en el índice.
  // Umbrales de lectura (estimación de Zenobia): 10 puntos de construido nuevo dentro o en el anillo.
  // Edificaciones con Open Buildings: cuántas hay, de qué tamaño y cómo cambiaron 2016-2023.
  // Lectura (estimación de Zenobia, sin validar): más de 1,3 familias por edificación sugiere hogares que comparten
  // la casa o el lote; +15% de edificaciones o +0,5 m de altura media sugiere ampliaciones, también en altura.
  function edificios(d, fam) {
    if (!d || !(d.obN > 0)) return '';
    const dato = (v, l) => `<div><b>${v}</b><span>${l}</span></div>`, T2 = DW.fuente.temporal || { a1: 2016, a2: 2023 };
    const fpe = fam > 0 ? fam / d.obN : null, dn = d.tn1 > 0 && d.tn2 != null ? d.tn2 / d.tn1 - 1 : null, dh = d.th1 != null && d.th2 != null ? d.th2 - d.th1 : null;
    const lect = [fpe != null && fpe > 1.3 ? `${nf1.format(fpe)} familias por edificación: probables hogares que comparten casa o lote, demanda de ampliación` : '',
      dh != null && dh >= .5 ? 'crece en altura: probables segundas plantas' : dn != null && dn >= .15 ? 'suma edificaciones: se densifica' : ''].filter(Boolean);
    return dato(nf.format(d.obN), `Edificaciones detectadas en 2023${fpe != null ? `, ${nf1.format(fpe)} familias por edificación` : ''}`)
      + (d.obM2 > 0 ? dato(`${nf.format(d.obM2)} m²`, 'Superficie media de cada huella') : '')
      + (dn != null ? dato(`${nf.format(d.tn1)} → ${nf.format(d.tn2)}`, `Edificaciones estimadas ${T2.a1} a ${T2.a2} (${dn >= 0 ? '+' : '−'}${Math.round(Math.abs(dn) * 100)}%)`) : '')
      + (dh != null ? dato(`${nf1.format(d.th1)} → ${nf1.format(d.th2)} m`, `Altura media de lo edificado, ${T2.a1} a ${T2.a2}`) : '')
      + (lect.length ? `<div style="grid-column:1/-1"><b style="font-size:15px">${lect.join('; ').replace(/^./, c => c.toUpperCase())}</b><span>Open Buildings detecta edificaciones, no viviendas ni hogares: una casa con dos hogares cuenta una vez. Contrastar con la recorrida y el Censo.</span></div>` : '');
  }

  function dinamica(id) {
    const d = DW && DW.porId[id], b = bs.find(x => x.id === id);
    const ed = edificios(d, b && b.familias);
    if (!d || d.c1 == null || d.c2 == null) return ed;
    const pts = x => (x >= 0 ? '+' : '−') + Math.round(Math.abs(x) * 100) + ' pts', dc = d.c2 - d.c1, dr = d.rc2 != null && d.rc1 != null ? d.rc2 - d.rc1 : null;
    const lect = dc >= .1 ? 'Se consolida: más superficie construida dentro del barrio, señal de autoconstrucción y de demanda de mejoras'
      : dr != null && dr >= .1 ? 'Se expande hacia afuera: el crecimiento está en el borde, más cerca de una agenda de suelo que de mejoramiento'
      : 'Estable entre los dos períodos';
    const dato = (v, l) => `<div><b>${v}</b><span>${l}</span></div>`;
    return dato(`${pct(d.c1)} → ${pct(d.c2)}`, `Suelo construido dentro del barrio, ${esc(DW.fuente.p1)} a ${esc(DW.fuente.p2)} (${pts(dc)})`)
      + (dr != null ? dato(`${pct(d.rc1)} → ${pct(d.rc2)}`, `Construido en un anillo de ${DW.fuente.anillo} m alrededor (${pts(dr)})`) : '')
      + (d.a2 != null ? dato(pct(d.a2), `Superficie con árboles, ${esc(DW.fuente.p2)}`) : '')
      + `<div style="grid-column:1/-1"><b style="font-size:15px">${lect}</b><span>Lectura satelital a 10 m de Dynamic World. No distingue casas ni techos: orienta la recorrida, no la reemplaza.</span></div>`
      + ed;
  }

  function capas() {
    const conCapa = T.CAPAS.filter(c => bs.some(b => b[c.id] != null));
    $('tCapasTitle').textContent = conCapa.length === T.CAPAS.length ? 'El índice ya usa las tres capas' : conCapa.length ? `El índice ya usa ${conCapa.map(c => c.l.toLowerCase()).join(' y ')}; ${T.CAPAS.length - conCapa.length === 1 ? "falta una capa" : `faltan ${T.CAPAS.length - conCapa.length} capas`}` : 'Qué falta para que el índice mida el déficit';
    $('tCapasSub').textContent = 'Mientras una capa no tenga datos vale 1 y no cambia el orden.' + (conCapa.length ? '' : ' Hoy el ranking ordena solo por familias.');
    $('tCapas').innerHTML = T.CAPAS.map(c => {
      const n = bs.filter(b => b[c.id] != null).length;
      const extra = c.id === 'distCorralon' && todos.length ? `Hay ${nf.format(puntos().length)} puntos de OpenStreetMap cargados${barrios.length ? '' : '; la distancia se calcula cuando estén los barrios'}.` : '';
      return `<div class="capa"><b>${c.l}</b><span>${c.d}.</span><small>${n ? `Con dato en ${nf.format(n)} de ${nf.format(bs.length)} barrios.` : 'Sin datos en los barrios todavía.'} ${extra} Fuente: ${c.f}.</small></div>`;
    }).join('')
      + `<div class="capa"><b>Dinámica del suelo y edificaciones (no entra en el índice)</b><span>Cuánto suelo construido, desnudo y con árboles hay en el barrio y alrededor, cuántas edificaciones hay, cuántas familias por edificación y si crece en cantidad o en altura.</span><small>${DW ? `Con dato en ${nf.format(bs.filter(b => DW.porId[b.id]).length)} de ${nf.format(bs.length)} barrios, ${esc(DW.fuente.p1)} contra ${esc(DW.fuente.p2)}.` : 'Sin datos todavía: se genera con tools/dinamica_gee.py en Google Earth Engine.'} Fuentes: Dynamic World V1 (Google y World Resources Institute) y Open Buildings V3 y 2.5D Temporal (Google Research).</small></div>`;
  }

  function capaCorralones() {
    if (!map) return;
    if (capaC) capaC.remove();
    capaC = L.layerGroup(puntos().map(p => L.circleMarker([p.lat, p.lon], {
      radius: p.tipo === 'corralon' ? 4 : 3, color: p.verificar ? '#9a5a3a' : '#EDE8DF', weight: p.verificar ? 2.5 : 1, fillColor: p.tipo === 'corralon' ? '#5A6B49' : '#2E3E46', fillOpacity: .95
    }).bindTooltip(`${esc(p.nombre || 'Sin nombre')}<br>${p.tipo === 'corralon' ? 'Corralón' : 'Ferretería'}${p.verificar ? `<br>A verificar: ${esc(p.verificar)}` : ''}`))).addTo(map);
  }

  function mapa() {
    if (map || typeof L === 'undefined') return;
    map = L.map('tMap', { scrollWheelZoom: false }).setView(T.centro, T.zoom);
    const osm = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
    if (T.cartoKey) L.tileLayer('https://basemaps.cartocdn.com/rastertiles/light_all/{z}/{x}/{y}.png?key=' + encodeURIComponent(T.cartoKey), { maxZoom: 19, attribution: osm + ', &copy; <a href="https://carto.com/attributions">CARTO</a>, barrios: RENABAP 2023 vía <a href="https://www.ign.gob.ar/NuestrasActividades/InformacionGeoespacial/CapasSIG">IGN</a>' }).addTo(map);
    else L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: osm + ', barrios: RENABAP 2023 vía <a href="https://www.ign.gob.ar/NuestrasActividades/InformacionGeoespacial/CapasSIG">IGN</a>' }).addTo(map);
    capaCorralones();
    if (D && D.geo) {
      capa = L.geoJSON(D.geo, { style: estilo, onEachFeature: (f, l) => { porId[f.properties.id] = l; l.on('click', () => elegir(f.properties.id, false)); } }).addTo(map);
      const b = capa.getBounds(); if (b.isValid()) map.fitBounds(b, { padding: [16, 16] });
    }
  }

  function estilo(f) {
    const id = f.properties.id, r = last && last.porId[id], sel = id === q.sel;
    if (!r) return { color: '#2E3E46', weight: .5, opacity: .35, fillOpacity: .04, fillColor: '#2E3E46' };
    return { color: sel ? '#1d2529' : '#2E3E46', weight: sel ? 3 : .8, opacity: .9, fillColor: '#9a5a3a', fillOpacity: .15 + .7 * r.rel };
  }

  function elegir(id, volar) {
    q.sel = id; render(false);
    const l = porId[id]; if (map && l && volar) map.fitBounds(l.getBounds(), { maxZoom: 16, padding: [24, 24] });
    if (!volar) $('tSel').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function render(refit) {
    try { localStorage.setItem(KEY, JSON.stringify(q)); } catch (e) {}
    bs = M.conCorralones(barrios, puntos());
    const R = M.prioridad(bs, q); last = R; R.porId = Object.fromEntries(R.filas.map(f => [f.id, f]));
    const top = R.filas.slice(0, q.top), famTop = top.reduce((s, f) => s + f.familias, 0), famTot = barrios.reduce((s, b) => s + (b.familias || 0), 0);
    const k = (v, l, big = false) => `<div class="kpi${big ? ' big' : ''}"><b>${v}</b><span>${l}</span></div>`;
    $('tVacio').hidden = !!barrios.length;

    if (!barrios.length) {
      $('tHead').textContent = 'Todavía no hay barrios cargados para priorizar';
      $('tKpis').innerHTML = k('Sin barrios', 'Falta convertir el GeoJSON del RENABAP', true)
        + (todos.length ? k(nf.format(puntos().length), q.ferre === 'si' ? 'Corralones y ferreterías de OpenStreetMap' : 'Corralones de OpenStreetMap') : '');
      $('tRankTitle').textContent = 'Ranking de barrios'; $('tRankSub').textContent = 'Aparece cuando se carguen los barrios del registro.';
      $('tRank').innerHTML = ''; $('tMapSub').textContent = todos.length ? 'Sin barrios cargados. Los puntos verdes son los corralones de OpenStreetMap.' : 'Sin barrios cargados.';
    } else {
      const zona = q.depto || (D.fuente.provincia || 'la provincia');
      $('tHead').textContent = !R.filas.length ? 'Ningún barrio cumple el filtro'
        : R.filas.length <= q.top ? `Los ${nf.format(R.filas.length)} barrios populares de ${zona} reúnen ${nf.format(R.fam)} familias`
        : `Los ${nf.format(top.length)} primeros barrios de ${zona} reúnen ${nf.format(famTop)} familias, el ${pct(R.fam ? famTop / R.fam : 0)} de las del filtro`;
      $('tKpis').innerHTML = k(nf.format(R.fam), `Familias en ${nf.format(R.filas.length)} barrios del filtro`, true)
        + k(nf.format(barrios.length), 'Barrios del registro cargados')
        + k(nf.format(famTot), 'Familias en todos los barrios cargados')
        + k(R.filas[0] ? esc(R.filas[0].nombre) : 'Ninguno', 'Primer barrio del ranking')
        + k(nf.format(T.CAPAS.filter(c => bs.some(b => b[c.id] != null)).length) + ' de ' + T.CAPAS.length, 'Capas de déficit y cercanía con datos');
      const soloFam = R.filas.every(f => f.faltan.length === T.CAPAS.length);
      { const n = Math.min(q.top, R.filas.length), fam = R.filas.slice(0, n).reduce((s, f) => s + f.familias, 0);
        $('tToMotorTop').hidden = n < 2; $('tToMotorTop').textContent = `Llevar los ${n} primeros barrios de ${zona} al motor (${nf.format(fam)} familias)`; }
      $('tRankTitle').textContent = R.filas[0] ? `${R.filas[0].nombre} encabeza el ranking con ${nf.format(R.filas[0].familias)} familias` : 'Ranking de barrios';
      $('tRankSub').textContent = soloFam ? 'Por ahora ordena solo por familias: faltan las capas de déficit constructivo y de cercanía al corralón.' : 'Índice relativo al primer barrio (100). Tocá una fila para verla en el mapa.';
      $('tRank').innerHTML = top.map(f => `<tr data-id="${esc(f.id)}" tabindex="0"${f.id === q.sel ? ' class="on" aria-selected="true"' : ''}><td>${f.rank}</td><td><b>${esc(f.nombre)}</b>${f.depto ? `<small>${esc(f.depto)}</small>` : ''}</td><td>${nf.format(f.familias)}</td><td>${ha(f.sup)}${f.supCalc ? '<small>calculada</small>' : ''}</td><td>${f.registro ? 'RENABAP' : 'No'}</td><td><b>${Math.round(f.rel * 100)}</b></td></tr>`).join('');
      $('tMapSub').textContent = `Cuanto más oscuro el barrio, más alto su índice.${todos.length ? ' Los puntos verdes son corralones.' : ''}${R.filas.length < barrios.length ? ' Los barrios fuera del filtro aparecen casi transparentes.' : ''}${T.cartoKey ? '' : ' Fondo de OpenStreetMap hasta cargar una clave de CARTO.'}`;
    }

    // Ficha del barrio elegido
    const b = q.sel && R.porId[q.sel], todo = q.sel && bs.find(x => x.id === q.sel);
    if (b) {
      $('tSelTitle').textContent = `${b.nombre}: ${nf.format(b.familias)} familias, puesto ${b.rank} de ${nf.format(R.filas.length)}`;
      $('tSelSub').textContent = [b.depto, b.clasif, b.registro ? `en el RENABAP${b.alta ? ' desde ' + b.alta : ''}` : 'fuera del registro', b.vulnerab ? `vulnerabilidad estructural ${b.vulnerab.toLowerCase().replace(/o$/, 'a')} según el IGN` : ''].filter(Boolean).join(', ') + '.'
        + (b.servicios && (b.servicios.agua || b.servicios.cloaca || b.servicios.energia) ? ` Lo que tiene la mayoría: ${[['agua', b.servicios.agua], ['cloaca', b.servicios.cloaca], ['luz', b.servicios.energia]].filter(x => x[1]).map(([k, s]) => `${k}, ${s.charAt(0).toLowerCase() + s.slice(1)}`).join('; ')}.` : '')
        + (b.censo ? ` Censo 2022: ${b.censo.radios.length} ${b.censo.radios.length === 1 ? 'radio cruza' : 'radios cruzan'} el barrio${b.censo.cobertura < .9 ? `, con datos para el ${pct(b.censo.cobertura)} de su superficie` : ''}.` : '');
      const dato = (v, l) => `<div><b>${v}</b><span>${l}</span></div>`;
      $('tFicha').innerHTML = dato(nf.format(b.familias), 'Familias')
        + dato(ha(b.sup), b.supCalc ? 'Superficie calculada del polígono' : 'Superficie')
        + dato(b.sup > 0 ? nf.format(b.familias / (b.sup / 10000)) : 'Sin dato', 'Familias por hectárea')
        + dato(b.calidadBaja == null ? 'Sin dato' : pct(b.calidadBaja), CAPA_L.calidadBaja)
        + (b.censo ? dato(pct(b.censo.techo), 'Hogares sin techo de membrana, losa o teja (chapa y otros)') + dato(pct(b.censo.piso), 'Hogares sin piso de cerámica, baldosa o madera') + dato(pct(b.censo.cielo), 'Hogares sin cielorraso') : '')
        + dato(b.cubiertaPrecaria == null ? 'Sin dato' : pct(b.cubiertaPrecaria), CAPA_L.cubiertaPrecaria)
        + dato(b.distCorralon == null ? 'Sin dato' : (b.distCorralon >= 1000 ? nf1.format(b.distCorralon / 1000) + ' km' : nf.format(b.distCorralon) + ' m'), b.corralonId ? `${CAPA_L.distCorralon}: ${esc(b.corralon || 'sin nombre en OSM')}${b.corralonVerificar ? ' (a verificar)' : ''}` : CAPA_L.distCorralon);
      $('tFicha').innerHTML += dinamica(b.id);
      $('tToMotor').hidden = !(b.familias > 0);
      $('tToMotor').textContent = `Llevar las ${nf.format(b.familias)} familias de ${b.nombre} al motor`;
    } else {
      $('tSelTitle').textContent = todo ? `${todo.nombre} quedó fuera del filtro` : 'Elegí un barrio';
      $('tSelSub').textContent = barrios.length ? 'Tocá un barrio en el mapa o en el ranking para ver sus datos.' : 'Cuando haya barrios cargados, vas a poder elegir uno y llevar sus familias al motor como cartera.';
      $('tFicha').innerHTML = ''; $('tToMotor').hidden = true;
    }

    mapa();
    capas();
    if (map) { map.invalidateSize(); if (capa) capa.setStyle(estilo); capaCorralones(); }
    else if (typeof L === 'undefined') $('tMap').innerHTML = '<p class="note" style="padding:16px">No se pudo cargar el mapa (Leaflet viene de internet). El ranking funciona igual.</p>';
    if (refit && capa && R.filas.length) {
      const g = L.featureGroup(R.filas.map(f => porId[f.id]).filter(Boolean)), bd = g.getBounds();
      if (bd.isValid()) map.fitBounds(bd, { padding: [16, 16], maxZoom: 15 });
    }
  }

  // prueba: la ficha de dinámica y edificaciones de un barrio, para tests/check.js (sin DOM).
  return { init, render: () => render(false), prueba: { dinamica: id => dinamica(id) } };
})();
