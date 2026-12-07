// Libro paginado: reparte un contenido continuo en páginas de tamaño fijo
// usando columnas CSS (cada columna = una página) y muestra una o dos a la vez.
//
//  - En escritorio (--spread: 1) se ven dos páginas: izquierda = páginas pares.
//  - En móvil (--spread: 0) se ve una página.
//  - Cada página tiene su propia copia del contenido, generada por render(),
//    para que los elementos interactivos funcionen en ambas.
//  - El paso de página es una hoja que gira sobre el lomo (opcional).
import { h, debounce } from '../core/dom.js';
import { animationsEnabled } from '../settings/settings.js';

const GAP = 48; // separación entre columnas (no visible: cada visor recorta su página)
const TURN_MS = 620;

export function createFlowBook({ render, onChange, labels = {} }) {
  const state = { page: 0, count: 1, stride: 0, turning: false, spread: true, anchors: [] };

  const makePage = (side) => {
    const content = h('div', { class: 'flow__content' });
    const viewport = h('div', { class: 'flow__viewport' }, content);
    const folio = h('div', { class: 'flow__folio', 'aria-hidden': 'true' });
    const el = h('div', { class: `flow__page flow__page--${side} page` }, viewport, folio);
    return { el, viewport, content, folio, shown: 0 };
  };

  const left = makePage('left');
  const right = makePage('right');
  const zonePrev = h('button', { class: 'flow__zone flow__zone--prev', type: 'button', tabindex: '-1', 'aria-label': labels.prev || 'prev', onClick: () => api.prev() });
  const zoneNext = h('button', { class: 'flow__zone flow__zone--next', type: 'button', tabindex: '-1', 'aria-label': labels.next || 'next', onClick: () => api.next() });
  const root = h('div', { class: 'flow' }, left.el, right.el, zonePrev, zoneNext);

  // --- Contenido -----------------------------------------------------------
  function fill() {
    for (const p of [left, right]) {
      p.content.replaceChildren(render(), h('span', { class: 'flow__end' }));
    }
  }

  // --- Medición --------------------------------------------------------------
  function measure() {
    state.spread = getComputedStyle(root).getPropertyValue('--spread').trim() !== '0';
    root.classList.toggle('is-single', !state.spread);
    const W = left.viewport.clientWidth;
    const H = left.viewport.clientHeight;
    if (!W || !H) return false;
    for (const p of [left, right]) {
      Object.assign(p.content.style, {
        width: `${W}px`,
        height: `${H}px`,
        columnWidth: `${W}px`,
        columnGap: `${GAP}px`,
      });
      p.content.style.setProperty('--flow-h', `${H}px`);
    }
    state.stride = W + GAP;
    const base = left.content.getBoundingClientRect().left;
    const pageOf = (el) => Math.max(0, Math.round((el.getBoundingClientRect().left - base) / state.stride));
    const end = left.content.querySelector('.flow__end');
    state.count = pageOf(end) + 1;
    // Si el marcador final cae solo al inicio de una página nueva, esa página está vacía.
    if (state.count > 1 && end.getBoundingClientRect().top - left.content.getBoundingClientRect().top < 2) {
      state.count -= 1;
    }
    state.anchors = [...left.content.querySelectorAll('[data-anchor]')].map((el) => ({ id: el.dataset.anchor, page: pageOf(el) }));
    return true;
  }

  function show(p, page) {
    p.shown = page;
    p.content.style.transform = `translateX(${-page * state.stride}px)`;
    const visible = page >= 0 && page < state.count;
    p.viewport.style.visibility = visible ? '' : 'hidden';
    p.folio.textContent = visible ? String(page + 1) : '';
    p.content.inert = !visible;
  }

  const normalize = (page) => {
    page = Math.min(Math.max(0, page), state.count - 1);
    return state.spread ? page - (page % 2) : page;
  };

  function paint() {
    show(left, state.page);
    if (state.spread) show(right, state.page + 1);
    zonePrev.disabled = state.page <= 0;
    zoneNext.disabled = state.page + (state.spread ? 2 : 1) >= state.count;
    onChange?.(api.info());
  }

  // --- Paso de página animado ------------------------------------------------
  function face(page, side) {
    const content = left.content.cloneNode(true);
    content.inert = true;
    content.style.transform = `translateX(${-page * state.stride}px)`;
    const visible = page >= 0 && page < state.count;
    return h('div', { class: `leaf__face leaf__face--${side} page` },
      h('div', { class: 'flow__viewport' }, visible ? content : null),
      h('div', { class: 'flow__folio' }, visible ? String(page + 1) : ''),
    );
  }

  function turn(to) {
    if (state.turning) state.finishTurn?.(); // pulsaciones rápidas: termina la anterior y sigue
    const from = state.page;
    if (to === from) return;
    const forward = to > from;
    if (!animationsEnabled()) {
      state.page = to;
      return paint();
    }
    state.turning = true;
    root.classList.add('is-turning');

    let leaf;
    let finish;
    if (state.spread) {
      const front = forward ? face(from + 1, 'r') : face(from, 'l');
      const back = forward ? face(to, 'l') : face(to + 1, 'r');
      back.classList.add('leaf__face--back');
      leaf = h('div', { class: `leaf leaf--${forward ? 'right' : 'left'}` }, front, back);
      // Debajo de la hoja ya aparece la página que quedará descubierta.
      if (forward) show(right, to + 1);
      else show(left, to);
      finish = () => {
        state.page = to;
        paint();
      };
    } else {
      // Una página: la hoja actual se levanta hacia la izquierda (o vuelve).
      leaf = h('div', { class: `leaf leaf--single ${forward ? 'leaf--out' : 'leaf--in'}` }, face(forward ? from : to, 'l'));
      if (forward) show(left, to);
      finish = () => {
        state.page = to;
        paint();
      };
    }

    root.append(leaf);
    // fuerza estilo inicial y lanza la transición
    leaf.getBoundingClientRect();
    leaf.classList.add('is-moving');
    const done = () => {
      if (state.finishTurn !== done) return;
      state.finishTurn = null;
      clearTimeout(timer);
      leaf.remove();
      root.classList.remove('is-turning');
      state.turning = false;
      finish();
    };
    state.finishTurn = done;
    const timer = setTimeout(done, TURN_MS + 120);
    leaf.addEventListener('transitionend', (e) => e.target === leaf && done(), { once: true });
  }

  // --- Gestos y teclado -------------------------------------------------------
  let touch = null;
  root.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    touch = { x: e.clientX, y: e.clientY, t: Date.now() };
  });
  root.addEventListener('pointerup', (e) => {
    if (!touch) return;
    const dx = e.clientX - touch.x;
    const dy = e.clientY - touch.y;
    const fast = Date.now() - touch.t < 700;
    touch = null;
    if (fast && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      dx < 0 ? api.next() : api.prev();
    }
  });

  const onKey = (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement?.isContentEditable) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); api.next(); }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); api.prev(); }
    if (e.key === 'Home') { e.preventDefault(); api.goTo(0); }
    if (e.key === 'End') { e.preventDefault(); api.goTo(state.count - 1); }
  };
  document.addEventListener('keydown', onKey);

  // --- Re-maquetación al cambiar el tamaño ------------------------------------
  const relayout = () => {
    if (state.turning) return void setTimeout(relayout, TURN_MS);
    const anchor = api.currentAnchor();
    const offset = anchor ? state.page - anchor.page : 0;
    if (!measure()) return;
    const a = anchor && state.anchors.find((x) => x.id === anchor.id);
    state.page = normalize(a ? a.page + Math.max(0, offset) : state.page);
    paint();
  };
  const ro = new ResizeObserver(debounce(relayout, 120));
  ro.observe(left.viewport);

  const api = {
    el: root,
    async refresh() {
      fill();
      if (document.fonts?.ready) await document.fonts.ready;
      measure();
      state.page = normalize(state.page);
      paint();
      // Las imágenes cambian la maquetación al cargar.
      left.content.querySelectorAll('img').forEach((img) => {
        if (!img.complete) img.addEventListener('load', debounce(relayout, 60), { once: true });
      });
    },
    relayout,
    next() {
      if (state.turning) state.finishTurn?.();
      const step = state.spread ? 2 : 1;
      if (state.page + step < state.count) turn(state.page + step);
    },
    prev() {
      if (state.turning) state.finishTurn?.();
      if (state.page > 0) turn(normalize(state.page - (state.spread ? 2 : 1)));
    },
    goTo(page, { animate = false } = {}) {
      const target = normalize(page);
      if (animate) turn(target);
      else {
        state.page = target;
        paint();
      }
    },
    goToAnchor(id, opts) {
      const a = state.anchors.find((x) => x.id === id);
      if (a) api.goTo(a.page, opts);
    },
    currentAnchor() {
      const visibleEnd = state.page + (state.spread ? 1 : 0);
      return [...state.anchors].reverse().find((a) => a.page <= visibleEnd && a.page >= state.page) ||
        [...state.anchors].reverse().find((a) => a.page <= state.page) || null;
    },
    info() {
      return {
        page: state.page,
        count: state.count,
        spread: state.spread,
        last: Math.min(state.count - 1, state.page + (state.spread ? 1 : 0)),
        anchor: api.currentAnchor(),
      };
    },
    destroy() {
      ro.disconnect();
      document.removeEventListener('keydown', onKey);
    },
  };
  return api;
}
