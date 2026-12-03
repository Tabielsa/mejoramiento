// Vista de familias: catálogo de mejoras con presupuesto y cuota. Abajo, la sección para el instituto.
window.Zen = window.Zen || {};

Zen.familias = (() => {
  const { R, P0, PL, sel0 } = Zen.datos.familias, M = Zen.modelo;
  const KEY = 'zen-familias';
  let S = { sel: { ...sel0 }, q: Object.fromEntries(R.map(r => [r.id, r.q])), mix: Object.fromEntries(R.map(r => [r.id, r.mix])), p: { ...P0 }, plazo: 30, ing: '' };
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s) S = { ...S, ...s, p: { ...P0, ...(s.p || {}) } }; } catch (e) {}

  const $ = id => document.getElementById(id);
  const nf = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 });
  const ars = x => '$ ' + nf.format(Math.round(x));
  const mill = x => x >= 1e6 ? '$ ' + (x / 1e6).toLocaleString('es-AR', { maximumFractionDigits: 1 }) + ' M' : ars(x);
  const cuota = (P, n) => M.cuota(P, n, S.p.tasa);
  const PF = [['of', 'Oficial UOCRA', '$ por hora'], ['ay', 'Ayudante UOCRA', '$ por hora'], ['fac', 'Factor sobre convenio', 'cargas y precio de mercado'], ['imp', 'Imprevistos', '% sobre materiales y mano de obra'], ['hon', 'Honorarios técnicos', '%'], ['tasa', 'Tasa real', '% mensual sobre el ajuste'], ['tope', 'Tope de cuota', '% del ingreso'], ['tc', 'Tipo de cambio', 'pesos por dólar']];
  let ticket = null;

  function init() {
    $('list').innerHTML = R.map(r => `<article class="item" data-id="${r.id}"><input type="checkbox" id="c-${r.id}" aria-label="${r.nombre}"><div><h3>${r.nombre}</h3><p>${r.desc}</p><div class="meta"><span class="qty"><button type="button" data-d="-1" aria-label="Menos">−</button><input type="number" id="q-${r.id}" min="${r.min}" max="${r.max}" step="${r.paso}" inputmode="numeric" aria-label="Cantidad en ${r.unidad}"><button type="button" data-d="1" aria-label="Más">+</button><span>${r.unidad}</span></span><b id="t-${r.id}"></b><span id="d-${r.id}" class="soft"></span></div></div></article>`).join('');
    $('list').addEventListener('click', e => {
      const it = e.target.closest('.item'); if (!it) return; const id = it.dataset.id, r = R.find(x => x.id === id);
      if (e.target.dataset.d) { S.q[id] = Math.min(r.max, Math.max(r.min, S.q[id] + (+e.target.dataset.d) * r.paso)); S.sel[id] = true; render(); return; }
      if (e.target.tagName === 'INPUT' && e.target.type === 'number') return;
      S.sel[id] = e.target.type === 'checkbox' ? e.target.checked : !S.sel[id];
      render();
    });
    $('list').addEventListener('input', e => { if (e.target.type !== 'number') return; const id = e.target.id.slice(2), r = R.find(x => x.id === id), v = parseFloat(e.target.value); if (isNaN(v)) return; S.q[id] = Math.min(r.max, Math.max(r.min, v)); S.sel[id] = true; render(false); });
    $('params').innerHTML = PF.map(([k, l, u]) => `<label>${l}<small>${u}</small><input type="number" id="p-${k}" step="any" min="0" inputmode="decimal"></label>`).join('');
    $('params').addEventListener('input', e => { const k = e.target.id.slice(2), v = parseFloat(e.target.value); if (isNaN(v) || v < 0) return; S.p[k] = v; render(false); });
    $('mix').innerHTML = R.map(r => `<div class="mix"><label for="m-${r.id}">${r.nombre}</label><input type="number" id="m-${r.id}" min="0" max="100" step="5" inputmode="numeric"></div>`).join('');
    $('mix').addEventListener('input', e => { const id = e.target.id.slice(2), v = parseFloat(e.target.value); if (isNaN(v) || v < 0) return; S.mix[id] = v; render(false); });
    $('sumBody').addEventListener('click', e => { const b = e.target.closest('button[data-n]'); if (!b) return; S.plazo = +b.dataset.n; render(false); });
    $('sumBody').addEventListener('change', e => { if (e.target.id !== 'ing') return; S.ing = e.target.value; render(false); });
    $('toMotor').addEventListener('click', () => { if (ticket) Zen.app.ticket.set({ ...ticket, ts: Date.now(), aplicar: true }); });
    $('barBtn').addEventListener('click', () => $('sum').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
  }

  function render(syncInputs = true) {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
    R.forEach(r => {
      const on = !!S.sel[r.id], c = M.presupuesto([[r, S.q[r.id]]], S.p);
      $('c-' + r.id).checked = on; document.querySelector(`.item[data-id="${r.id}"]`).classList.toggle('on', on);
      if (syncInputs || document.activeElement !== $('q-' + r.id)) $('q-' + r.id).value = S.q[r.id];
      $('t-' + r.id).textContent = ars(c.tot); $('t-' + r.id).title = 'Materiales y mano de obra, antes de imprevistos y técnico'; $('d-' + r.id).textContent = `${c.dias} días de obra`;
    });
    if (syncInputs) { Object.keys(S.p).forEach(k => { const el = $('p-' + k); if (el) el.value = S.p[k]; }); R.forEach(r => $('m-' + r.id).value = S.mix[r.id]); }

    // Presupuesto de la familia
    const items = R.filter(r => S.sel[r.id]).map(r => [r, S.q[r.id]]), T = M.presupuesto(items, S.p);
    $('barTxt').innerHTML = items.length ? `<b>${ars(cuota(T.tot, S.plazo))}</b> por mes a ${S.plazo} meses` : 'Elegí una mejora';
    if (!items.length) $('sumBody').innerHTML = '<p class="empty">Elegí al menos una mejora para ver el presupuesto.</p>';
    else {
      const c = cuota(T.tot, S.plazo), ing = parseFloat(S.ing), tope = S.p.tope / 100;
      let fit = '';
      if (ing > 0) {
        const share = c / ing, ok = PL.find(n => cuota(T.tot, n) / ing <= tope);
        fit = `<div class="fit">${share <= tope ? `La cuota es el ${Math.round(share * 100)}% de tu ingreso: entra en el tope del ${S.p.tope}%.` : ok ? `La cuota sería el ${Math.round(share * 100)}% de tu ingreso. Con ${ok} meses baja al ${Math.round(cuota(T.tot, ok) / ing * 100)}% y entra en el tope.` : `Aun a 36 meses la cuota pasa el ${S.p.tope}% de tu ingreso. Probá con menos mejoras o hacelas en dos etapas.`}</div>`;
      }
      $('sumBody').innerHTML = `<div><div class="big">${ars(c)} <small>por mes</small></div><div class="sumnote">Primera cuota a ${S.plazo} meses. Se ajusta con la inflación.</div></div>
      <div class="plazos" role="group" aria-label="Plazo">${PL.map(n => `<button type="button" data-n="${n}" class="${n === S.plazo ? 'on' : ''}"><b>${n} meses</b>${ars(cuota(T.tot, n))}</button>`).join('')}</div>
      <div class="lines"><div><span>Materiales</span><b>${ars(T.mat)}</b></div><div><span>Mano de obra</span><b>${ars(T.mo)}</b></div><div><span>Imprevistos</span><b>${ars(T.imp)}</b></div><div><span>Técnico que diseña y supervisa</span><b>${ars(T.tec)}</b></div><div class="tot"><span>Total de la obra</span><b>${ars(T.tot)}</b></div></div>
      <div><b>${T.dias} días de obra</b>, unas ${Math.max(1, Math.ceil(T.dias / 5))} semanas, contando la visita y la compra de materiales.</div>
      <div><label for="ing">¿Cuánto entra por mes en tu casa? (opcional)</label><input id="ing" type="number" min="0" step="10000" inputmode="numeric" placeholder="Ej. 700000" value="${S.ing}"></div>${fit}`;
    }

    // Sección para el instituto
    $('costT').innerHTML = R.map(r => { const c = M.presupuesto([[r, r.q]], S.p), k = (1 + S.p.imp / 100) * (1 + S.p.hon / 100); return `<tr><td>${r.nombre} <span class="soft">${r.q} ${r.unidad}</span></td><td>${mill(c.mat * k)}</td><td>${mill(c.mo * k)}</td><td><b>${mill(c.tot)}</b></td><td>${c.dias}</td></tr>`; }).join('');
    ticket = M.ticketCartera(R, S.mix, S.p);
    const t = ticket;
    $('mixRes').innerHTML = `<div><b>${mill(t.tot)}</b><span>Ticket promedio por familia</span></div><div><b>USD ${nf.format(t.tot / S.p.tc)}</b><span>Al tipo de cambio de ${nf.format(S.p.tc)}</span></div><div><b>${Math.round(t.mat / (t.mat + t.mo) * 100)}%</b><span>Materiales en el costo de obra</span></div><div><b>${Math.round(t.dias)} días</b><span>Obra promedio por familia</span></div>`;
    $('mixNote').textContent = `El botón lleva este promedio de la mezcla, no el presupuesto de una familia de arriba. Para el motor: materiales USD ${nf.format(t.matUSD)}, mano de obra USD ${nf.format(t.moUSD)} con honorarios técnicos del ${S.p.hon}%. Materiales y mano de obra ya incluyen ${S.p.imp}% de imprevistos.`;
    $('instTitle').textContent = `Para el instituto: una cartera típica cuesta ${mill(t.tot)} por familia`;
  }

  return { init, render };
})();
