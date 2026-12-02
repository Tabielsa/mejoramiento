// Vista suelo: regularización negociada (esquema tipo Terra Nova) y puente al crédito de mejora.
window.Zen = window.Zen || {};

Zen.suelo = (() => {
  const { G, F, extra } = Zen.datos.suelo, M = Zen.modelo;
  const DEF = { ...Object.fromEntries(F.map(f => [f.id, f.v])), ...extra };
  const KEY = 'zen-suelo';
  let q = { ...DEF }, last = null;
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s) q = { ...DEF, ...s }; } catch (e) {}

  const $ = id => document.getElementById(id);
  const nf = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 });
  const usd = x => (x < 0 ? '−' : '') + 'USD ' + nf.format(Math.abs(Math.round(x)));
  const ars = x => '$ ' + nf.format(Math.round(x * q.tc));
  const pct = (x, d = 0) => (x * 100).toLocaleString('es-AR', { maximumFractionDigits: d, minimumFractionDigits: d }) + '%';

  function init() {
    $('sInputs').innerHTML = `<div class="grp"><h3>La moneda</h3><div class="f"><label for="s-tc">Tipo de cambio<small>para mostrar la cuota en pesos</small></label><input id="s-tc" type="number" step="10" min="1" inputmode="decimal"></div></div>`
      + Object.keys(G).map(g => `<div class="grp" data-g="${g}"><h3>${G[g]}</h3>` + F.filter(f => f.g === g).map(f => `<div class="f"><label for="s-${f.id}">${f.l}<small>${f.u}</small></label><input id="s-${f.id}" type="number" min="0" step="${f.s}" inputmode="decimal"></div>`).join('') + '</div>').join('');
    $('sInputs').addEventListener('input', e => { const id = e.target.id.slice(2), v = parseFloat(e.target.value); if (isNaN(v) || v < 0) return; if (id === 'tc' && !v) return; q[id] = v; render(); });
    $('sToMotor').addEventListener('click', () => { if (last) Zen.app.suelo.set({ N: Math.round(last.elegibles), pd: q.mora, aplicar: true }); });
    new ResizeObserver(chart).observe($('sChart'));
    F.forEach(f => $('s-' + f.id).value = q[f.id]); $('s-tc').value = q.tc;
  }

  function render() {
    try { localStorage.setItem(KEY, JSON.stringify(q)); } catch (e) {}
    const z = M.suelo(q); last = z;
    $('sHead').textContent = `Regularizar ${nf.format(z.L)} lotes necesita ${usd(z.need)} de capital y le devuelve al propietario el ${pct(z.ownerPct)} del valor del suelo`;
    const k = (v, l, c = '', big = false) => `<div class="kpi${big ? ' big' : ''}"><b class="${c}">${v}</b><span>${l}</span></div>`;
    $('sKpis').innerHTML = k(usd(z.need), `Capital que hace falta antes de cobrar; la caja toca fondo en el mes ${z.minAt}`, 'neg', true)
      + k(ars(z.C), `Cuota del lote, ${pct(z.ratio)} del ingreso`, z.ratio > .2 ? 'neg' : 'pos')
      + k(z.tir == null ? 'Sin TIR' : pct(z.tir, 1), 'TIR anual del regularizador, en dólares', z.tir > 0 ? 'pos' : 'neg')
      + k(usd(z.owner), `Cobra el propietario, ${pct(z.ownerPct)} del valor del suelo`)
      + k(nf.format(Math.round(z.titulos)), 'Lotes pagos y escriturados al final', 'pos');

    $('sChartTitle').textContent = z.payback ? `La caja toca fondo en el mes ${z.minAt} y se recupera en el mes ${z.payback}` : `La caja toca fondo en el mes ${z.minAt} y no se recupera en el plazo`;
    chart();

    const rows = [['Pagan las familias', z.cobrado, 'var(--pz)'], ['Recibe el propietario', z.owner, 'var(--ol)'], ['Costos del regularizador', z.opCost, 'var(--te)'], ['Margen del regularizador', z.margen, z.margen >= 0 ? 'color-mix(in srgb,var(--ol) 55%,var(--pz))' : 'var(--te)']];
    const mx = Math.max(...rows.map(r => Math.abs(r[1])), 1);
    $('sSplit').innerHTML = rows.map((r, i) => `<div class="row${i ? '' : ' tot'}"><span>${r[0]}</span><div class="track"><div class="bar" style="left:0;width:${Math.abs(r[1]) / mx * 100}%;background:${r[2]}"></div></div><span class="v">${usd(r[1])}</span></div>`).join('');
    $('sSplitTitle').textContent = `De cada dólar que pagan las familias, ${Math.round(z.owner / z.cobrado * 100)} centavos van al propietario y ${Math.round(z.margen / z.cobrado * 100)} quedan de margen`;

    $('sBridgeTitle').textContent = `${nf.format(Math.round(z.elegibles))} familias llegan al mes 24 con el lote al día`;
    $('sBridgeSub').textContent = `Son la primera cartera de la línea de mejoramiento, con mora medida en su propio pago (${q.mora}% anual en este escenario) en lugar de referencias de otras provincias. El mismo operador puede cobrar la cuota del lote y la de la mejora.`;
  }

  function chart() {
    const s = $('sChart'), z = last; if (!z) return;
    const W = s.clientWidth, H = s.clientHeight; if (!W || !H) return;
    const narrow = W < 520, pad = { l: 8, r: 8, t: 28, b: 26 }, n = z.cum.length;
    const xs = t => pad.l + t / n * (W - pad.l - pad.r);
    const mn = Math.min(0, ...z.cum), mx = Math.max(0, ...z.cum), ys = v => pad.t + (mx - v) / ((mx - mn) || 1) * (H - pad.t - pad.b);
    const y0 = ys(0), line = z.cum.map((v, i) => `L${xs(i + 1).toFixed(1)},${ys(v).toFixed(1)}`).join('');
    const area = `M${xs(0)},${y0}${line}L${xs(n)},${y0}Z`;
    const years = []; for (let y = 1; y * 12 <= n; y++) if (!narrow || y % 2 === 0) years.push(y);
    const clampX = x => Math.min(W - 60, Math.max(60, x));
    const mxp = xs(z.minAt), myp = ys(-z.need);
    let marks = `<circle cx="${mxp}" cy="${myp}" r="5" fill="var(--te)"/><text x="${mxp + 12}" y="${Math.min(H - pad.b - 14, myp + 4)}" text-anchor="start">Fondo de caja ${usd(-z.need)}</text>`;
    if (z.payback) { const px = xs(z.payback); marks += `<circle cx="${px}" cy="${y0}" r="5" fill="var(--ol)"/><text x="${clampX(px)}" y="${y0 - 10}" text-anchor="middle">Mes ${z.payback}</text>`; }
    const endV = z.cum[n - 1];
    s.innerHTML = `<defs><clipPath id="sPos"><rect x="0" y="0" width="${W}" height="${y0}"/></clipPath><clipPath id="sNeg"><rect x="0" y="${y0}" width="${W}" height="${Math.max(0, H - y0)}"/></clipPath></defs>
      <path d="${area}" fill="var(--ol)" opacity=".8" clip-path="url(#sPos)"/><path d="${area}" fill="var(--te)" opacity=".8" clip-path="url(#sNeg)"/>
      <rect x="${pad.l}" y="${y0 - 1}" width="${W - pad.l - pad.r}" height="2" fill="var(--ink)"/>
      ${years.map(y => `<text x="${xs(y * 12)}" y="${H - 8}" text-anchor="middle" fill="var(--soft)">Año ${y}</text>`).join('')}
      ${marks}
      <text x="${W - pad.r - 6}" y="${Math.max(16, ys(Math.max(...z.cum)) - 10)}" text-anchor="end">${endV >= 0 ? 'Margen final ' : 'Pérdida final '}${usd(endV)}</text>`;
  }

  return { init, render };
})();
