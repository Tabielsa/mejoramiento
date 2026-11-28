// Vista territorio: mapa de barrios del RENABAP, índice de prioridad, ranking y puente al motor.
window.Zen = window.Zen || {};

Zen.territorio = (() => {
  const T = Zen.datos.territorio, M = Zen.modelo, D = Zen.territorioDatos || null;
  const barrios = (D && D.barrios) || [];
  const KEY = 'zen-territorio';
  let q = { ...T.P, sel: null }, last = null, map = null, capa = null, porId = {};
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
    $('tInputs').innerHTML = `<div class="grp"><h3>Qué barrios mirar</h3>
      <div class="f"><label for="t-depto">Departamento<small>${deptos.length ? 'del registro' : 'sin datos cargados'}</small></label><select id="t-depto"><option value="">Todos</option>${deptos.map(d => `<option value="${esc(d)}">${esc(d)}</option>`).join('')}</select></div>
      <div class="f"><label for="t-minFam">Familias mínimas<small>por barrio</small></label><input id="t-minFam" type="number" min="0" step="10" inputmode="decimal"></div>
      <div class="f"><label for="t-top">Barrios en el ranking<small>los primeros</small></label><select id="t-top"><option>10</option><option>20</option><option>50</option><option>100</option></select></div></div>
      <div class="grp"><h3>El índice</h3>
      <div class="f"><label for="t-dist0">Distancia de referencia<small>metros al corralón en que la cercanía vale 0,5</small></label><input id="t-dist0" type="number" min="100" step="100" inputmode="decimal"></div></div>
      <div class="grp"><h3>La fuente</h3><p class="note" style="margin:0 0 8px">${D ? `${esc(D.fuente.nombre)}, ${esc(D.fuente.provincia)}. Archivo ${esc(D.fuente.archivo)}, convertido el ${esc(D.fuente.generado)}.` : 'Sin datos cargados. Ver cómo generarlos en el panel de la derecha.'}</p></div>`;
    $('t-depto').value = q.depto; $('t-minFam').value = q.minFam; $('t-top').value = String(q.top); $('t-dist0').value = q.dist0;
    $('tInputs').addEventListener('input', e => {
      const id = e.target.id.slice(2);
      if (id === 'depto') q.depto = e.target.value;
      else { const v = parseFloat(e.target.value); if (isNaN(v) || v < 0 || (id === 'dist0' && v < 100)) return; q[id] = v; }
      render(true);
    });
    $('tRank').addEventListener('click', e => { const tr = e.target.closest('tr[data-id]'); if (tr) elegir(tr.dataset.id, true); });
    $('tRank').addEventListener('keydown', e => { const tr = e.target.closest('tr[data-id]'); if (tr && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); elegir(tr.dataset.id, true); } });
    $('tToMotor').addEventListener('click', () => { const b = last && last.filas.find(f => f.id === q.sel); if (b) Zen.app.territorio.set({ N: Math.round(b.familias), barrio: b.nombre, id: b.id }); });
    $('tCapas').innerHTML = T.CAPAS.map(c => {
      const n = barrios.filter(b => b[c.id] != null).length;
      return `<div class="capa"><b>${c.l}</b><span>${c.d}.</span><small>${n ? `Con dato en ${nf.format(n)} de ${nf.format(barrios.length)} barrios.` : 'Sin datos todavía.'} Fuente prevista: ${c.f}.</small></div>`;
    }).join('');
  }

  function mapa() {
    if (map || typeof L === 'undefined') return;
    map = L.map('tMap', { scrollWheelZoom: false }).setView(T.centro, T.zoom);
    const osm = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
    if (T.cartoKey) L.tileLayer('https://basemaps.cartocdn.com/rastertiles/light_all/{z}/{x}/{y}.png?key=' + encodeURIComponent(T.cartoKey), { maxZoom: 19, attribution: osm + ', &copy; <a href="https://carto.com/attributions">CARTO</a>, barrios del RENABAP' }).addTo(map);
    else L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: osm + ', barrios del RENABAP' }).addTo(map);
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
    const R = M.prioridad(barrios, q); last = R; R.porId = Object.fromEntries(R.filas.map(f => [f.id, f]));
    const top = R.filas.slice(0, q.top), famTop = top.reduce((s, f) => s + f.familias, 0), famTot = barrios.reduce((s, b) => s + (b.familias || 0), 0);
    const k = (v, l, big = false) => `<div class="kpi${big ? ' big' : ''}"><b>${v}</b><span>${l}</span></div>`;
    $('tVacio').hidden = !!barrios.length;

    if (!barrios.length) {
      $('tHead').textContent = 'Todavía no hay barrios cargados para priorizar';
      $('tKpis').innerHTML = k('Sin datos', 'Falta convertir el GeoJSON del RENABAP', true);
      $('tRankTitle').textContent = 'Ranking de barrios'; $('tRankSub').textContent = 'Aparece cuando se carguen los barrios del registro.';
      $('tRank').innerHTML = ''; $('tMapSub').textContent = 'Sin barrios cargados.';
    } else {
      const zona = q.depto || (D.fuente.provincia || 'la provincia');
      $('tHead').textContent = !R.filas.length ? 'Ningún barrio cumple el filtro'
        : R.filas.length <= q.top ? `Los ${nf.format(R.filas.length)} barrios populares de ${zona} reúnen ${nf.format(R.fam)} familias`
        : `Los ${nf.format(top.length)} primeros barrios de ${zona} reúnen ${nf.format(famTop)} familias, el ${pct(R.fam ? famTop / R.fam : 0)} de las del filtro`;
      $('tKpis').innerHTML = k(nf.format(R.fam), `Familias en ${nf.format(R.filas.length)} barrios del filtro`, true)
        + k(nf.format(barrios.length), 'Barrios del registro cargados')
        + k(nf.format(famTot), 'Familias en todos los barrios cargados')
        + k(R.filas[0] ? esc(R.filas[0].nombre) : 'Ninguno', 'Primer barrio del ranking')
        + k(nf.format(T.CAPAS.filter(c => barrios.some(b => b[c.id] != null)).length) + ' de ' + T.CAPAS.length, 'Capas de déficit y cercanía con datos');
      const soloFam = R.filas.every(f => f.faltan.length === T.CAPAS.length);
      $('tRankTitle').textContent = R.filas[0] ? `${R.filas[0].nombre} encabeza el ranking con ${nf.format(R.filas[0].familias)} familias` : 'Ranking de barrios';
      $('tRankSub').textContent = soloFam ? 'Por ahora ordena solo por familias: faltan las capas de déficit constructivo y de cercanía al corralón.' : 'Índice relativo al primer barrio (100). Tocá una fila para verla en el mapa.';
      $('tRank').innerHTML = top.map(f => `<tr data-id="${esc(f.id)}" tabindex="0"${f.id === q.sel ? ' class="on" aria-selected="true"' : ''}><td>${f.rank}</td><td><b>${esc(f.nombre)}</b>${f.depto ? `<small>${esc(f.depto)}</small>` : ''}</td><td>${nf.format(f.familias)}</td><td>${ha(f.sup)}${f.supCalc ? '<small>calculada</small>' : ''}</td><td>${f.registro ? 'RENABAP' : 'No'}</td><td><b>${Math.round(f.rel * 100)}</b></td></tr>`).join('');
      $('tMapSub').textContent = `Cuanto más oscuro el barrio, más alto su índice.${R.filas.length < barrios.length ? ' Los barrios fuera del filtro aparecen casi transparentes.' : ''}${T.cartoKey ? '' : ' Fondo de OpenStreetMap hasta cargar una clave de CARTO.'}`;
    }

    // Ficha del barrio elegido
    const b = q.sel && R.porId[q.sel], todo = q.sel && barrios.find(x => x.id === q.sel);
    if (b) {
      $('tSelTitle').textContent = `${b.nombre}: ${nf.format(b.familias)} familias, puesto ${b.rank} de ${nf.format(R.filas.length)}`;
      $('tSelSub').textContent = [b.depto, b.registro ? `en el RENABAP${b.alta ? ' desde ' + b.alta : ''}` : 'fuera del registro'].filter(Boolean).join(', ') + '.';
      const dato = (v, l) => `<div><b>${v}</b><span>${l}</span></div>`;
      $('tFicha').innerHTML = dato(nf.format(b.familias), 'Familias')
        + dato(ha(b.sup), b.supCalc ? 'Superficie calculada del polígono' : 'Superficie')
        + dato(b.sup > 0 ? nf.format(b.familias / (b.sup / 10000)) : 'Sin dato', 'Familias por hectárea')
        + dato(b.calidadBaja == null ? 'Sin dato' : pct(b.calidadBaja), CAPA_L.calidadBaja)
        + dato(b.cubiertaPrecaria == null ? 'Sin dato' : pct(b.cubiertaPrecaria), CAPA_L.cubiertaPrecaria)
        + dato(b.distCorralon == null ? 'Sin dato' : nf.format(b.distCorralon) + ' m', CAPA_L.distCorralon);
      $('tToMotor').hidden = !(b.familias > 0);
      $('tToMotor').textContent = `Llevar las ${nf.format(b.familias)} familias al motor`;
    } else {
      $('tSelTitle').textContent = todo ? `${todo.nombre} quedó fuera del filtro` : 'Elegí un barrio';
      $('tSelSub').textContent = barrios.length ? 'Tocá un barrio en el mapa o en el ranking para ver sus datos.' : 'Cuando haya barrios cargados, vas a poder elegir uno y llevar sus familias al motor como cartera.';
      $('tFicha').innerHTML = ''; $('tToMotor').hidden = true;
    }

    mapa();
    if (map) { map.invalidateSize(); if (capa) capa.setStyle(estilo); }
    else if (typeof L === 'undefined') $('tMap').innerHTML = '<p class="note" style="padding:16px">No se pudo cargar el mapa (Leaflet viene de internet). El ranking funciona igual.</p>';
    if (refit && capa && R.filas.length) {
      const g = L.featureGroup(R.filas.map(f => porId[f.id]).filter(Boolean)), bd = g.getBounds();
      if (bd.isValid()) map.fitBounds(bd, { padding: [16, 16], maxZoom: 15 });
    }
  }

  return { init, render: () => render(false) };
})();
