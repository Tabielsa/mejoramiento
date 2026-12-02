// Arranque, navegación entre vistas y puentes al motor: ticket del catálogo, cartera del suelo y del territorio.
window.Zen = window.Zen || {};

{
  let mem = null, memS = null, memT = null;
  Zen.app = {
    ticket: {
      get() { try { return JSON.parse(localStorage.getItem('zen-ticket') || 'null') || mem; } catch (e) { return mem; } },
      set(t) { mem = t; try { localStorage.setItem('zen-ticket', JSON.stringify(t)); } catch (e) {} }
    },
    suelo: {
      get() { try { return JSON.parse(localStorage.getItem('zen-suelo-cartera') || 'null') || memS; } catch (e) { return memS; } },
      set(t) { memS = t; try { localStorage.setItem('zen-suelo-cartera', JSON.stringify(t)); } catch (e) {} }
    },
    territorio: {
      get() { try { return JSON.parse(localStorage.getItem('zen-territorio-cartera') || 'null') || memT; } catch (e) { return memT; } },
      set(t) { memT = t; try { localStorage.setItem('zen-territorio-cartera', JSON.stringify(t)); } catch (e) {} }
    }
  };

  // Grupos de supuestos plegables: el título abre y cierra; cerrado muestra un resumen de los valores.
  // Los campos siguen en la página, así que los módulos los leen y escriben igual que antes.
  Zen.app.plegar = (secId, abiertos) => {
    const sec = document.getElementById(secId);
    const resumen = g => [...g.querySelectorAll('.f')].map(f => {
      const el = f.querySelector('input,select'); if (!el) return '';
      const lab = f.querySelector('label'), l = lab.childNodes[0].textContent.trim(), u = (lab.querySelector('small')?.textContent || '').trim();
      const v = el.tagName === 'SELECT' ? el.options[el.selectedIndex]?.text : Number(el.value).toLocaleString('es-AR');
      return el.tagName === 'SELECT' || !u || u.length > 14 ? `${l} ${v}` : `${l} ${v} ${u}`;
    }).filter(Boolean).join(', ') || 'Abrir para leer';
    const grupos = [...sec.querySelectorAll('.grp:not([data-fijo])')];
    grupos.forEach((g, i) => {
      const h = g.querySelector('h3'), id = `${secId}-g${i}`, cuerpo = document.createElement('div');
      cuerpo.className = 'cuerpo'; cuerpo.id = id;
      [...g.childNodes].filter(n => n !== h).forEach(n => cuerpo.appendChild(n));
      const r = document.createElement('p'); r.className = 'res';
      h.innerHTML = `<button type="button" aria-controls="${id}">${h.textContent}</button>`;
      g.append(r, cuerpo);
      const b = h.firstChild, set = open => { b.setAttribute('aria-expanded', open); cuerpo.hidden = !open; r.hidden = open; if (!open) r.textContent = resumen(cuerpo); };
      b.addEventListener('click', () => set(cuerpo.hidden));
      g._set = set; set(abiertos === true || (abiertos || []).includes(g.dataset.g));
    });
    const bar = document.createElement('div'); bar.className = 'plg';
    bar.innerHTML = '<span>Supuestos</span><button type="button" data-a="1">Abrir todos</button><button type="button" data-a="0">Cerrar todos</button>';
    bar.addEventListener('click', e => { const a = e.target.dataset.a; if (a) grupos.forEach(g => g._set(a === '1')); });
    sec.prepend(bar);
    sec._resumir = () => grupos.forEach(g => { const r = g.querySelector('.res'); if (!r.hidden) r.textContent = resumen(g.querySelector('.cuerpo')); });
  };
  Zen.app.resumir = secId => { const sec = document.getElementById(secId); if (sec && sec._resumir) sec._resumir(); };

  const VIEWS = { instituto: 'v-instituto', familias: 'v-familias', suelo: 'v-suelo', territorio: 'v-territorio' };
  let cur = null;
  function show() {
    const h = location.hash.slice(1);
    const k = VIEWS[h] ? h : (cur || 'instituto');
    if (k !== cur) window.scrollTo(0, 0);
    cur = k;
    for (const [name, id] of Object.entries(VIEWS)) {
      document.getElementById(id).hidden = name !== k;
      const a = document.querySelector(`.tabs a[href="#${name}"]`);
      if (name === k) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    }
    ({ instituto: Zen.motor, familias: Zen.familias, suelo: Zen.suelo, territorio: Zen.territorio })[k].render();
  }

  Zen.motor.init();
  Zen.familias.init();
  Zen.suelo.init();
  Zen.territorio.init();
  const movil = matchMedia('(max-width:900px)').matches;
  Zen.app.plegar('inputs', movil ? [] : ['obra', 'fam', 'cred']);
  Zen.app.plegar('sInputs', movil ? [] : true);
  Zen.app.plegar('tInputs', movil ? [] : ['ver', 'indice']);
  show();
  addEventListener('hashchange', show);
}
