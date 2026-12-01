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
  show();
  addEventListener('hashchange', show);
}
