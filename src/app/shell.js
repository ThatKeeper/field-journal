// Estructura fija de la aplicación: mesa, libro abierto, pestañas de índice,
// menú móvil y selector de idioma. Las vistas se montan dentro del libro.
import { h, clear } from '../core/dom.js';
import { on, emit } from '../core/events.js';
import { navigate, parseHash } from '../core/router.js';
import { SECTIONS, sectionById } from '../core/sections.js';
import { t, getLang, setLang, LANGS } from '../i18n/i18n.js';
import { getSetting } from '../settings/settings.js';
import { icons } from '../art/sketches.js';

let current = { id: null, cleanup: null, token: 0 };
let els;

export function createShell(app) {
  els = {
    coverHost: h('div', { class: 'cover-host' }),
    pages: h('main', { class: 'book__pages', id: 'main', tabindex: '-1' }),
    tabs: h('nav', { class: 'tabs', 'aria-label': t('a11y.sections') }),
    controls: h('div', { class: 'book__controls' }),
    bar: h('header', { class: 'deskbar' }),
    drawer: h('div', { class: 'drawer', hidden: true }),
  };
  els.book = h('div', { class: 'book' }, h('div', { class: 'book__spine', 'aria-hidden': 'true' }), els.pages, els.tabs);
  els.desk = h('div', { class: 'desk' }, els.bar, els.coverHost, h('div', { class: 'book-wrap' }, els.book, els.controls), els.drawer);
  app.append(els.desk);

  renderChrome();
  els.drawer.addEventListener('click', (e) => {
    if (e.target === els.drawer) closeDrawer();
  });

  on('route', (route) => show(route));
  on('settings:change', ({ key }) => {
    if (key === 'lang' || key === '*') {
      renderChrome();
      show(parseHash(), { force: true });
    }
  });
  on('reading', (enabled) => document.body.classList.toggle('is-reading', !!enabled));

  document.querySelector('.skip-link')?.addEventListener('click', (e) => {
    e.preventDefault();
    els.pages.focus();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!els.drawer.hidden) closeDrawer();
      else if (document.body.classList.contains('is-reading')) emit('reading', false);
    }
  });
}

/** Controles bajo el libro (los rellena cada vista; se vacían al cambiar de sección). */
export const getControlsHost = () => els.controls;

function renderChrome() {
  // Pestañas (escritorio)
  clear(els.tabs).setAttribute('aria-label', t('a11y.sections'));
  SECTIONS.forEach((s, i) => {
    els.tabs.append(
      h('a', {
        class: 'tab',
        href: `#/${s.id}`,
        dataset: { section: s.id },
        style: { '--i': i },
        title: t(`sections.${s.id}.title`),
      },
        h('span', { class: 'tab__icon', html: icons[s.id] }),
        h('span', { class: 'tab__label' }, t(`sections.${s.id}.tab`)),
      ),
    );
  });

  // Barra superior: título (móvil), menú y selector de idioma
  clear(els.bar).append(
    h('a', { class: 'deskbar__title', href: '#/', title: t('nav.cover') }, t('app.name')),
    h('div', { class: 'deskbar__right' },
      langSwitch(),
      h('button', { class: 'deskbar__menu btn-plain', type: 'button', 'aria-expanded': 'false', onClick: openDrawer },
        h('span', { html: icons.menu }), h('span', {}, t('nav.menu'))),
    ),
  );

  // Menú móvil
  clear(els.drawer).append(
    h('div', { class: 'drawer__sheet paper', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('nav.menu') },
      h('div', { class: 'drawer__head' },
        h('h2', {}, t('nav.menu')),
        h('button', { class: 'btn-plain', type: 'button', 'aria-label': t('nav.close'), onClick: closeDrawer, html: icons.close }),
      ),
      h('ol', { class: 'drawer__list' },
        SECTIONS.map((s, i) =>
          h('li', {},
            h('a', { href: `#/${s.id}`, dataset: { section: s.id }, onClick: closeDrawer },
              h('span', { class: 'drawer__num' }, toRoman(i + 1)),
              h('span', { class: 'drawer__icon', html: icons[s.id] }),
              h('span', { class: 'drawer__text' },
                h('strong', {}, t(`sections.${s.id}.title`)),
                h('small', {}, t(`sections.${s.id}.blurb`)),
              ),
            ),
          ),
        ),
      ),
    ),
  );
  markActive(current.id);
}

function langSwitch() {
  return h('div', { class: 'lang', role: 'group', 'aria-label': t('a11y.language') },
    LANGS.map((l, i) => [
      i > 0 ? h('span', { class: 'lang__sep', 'aria-hidden': 'true' }, '·') : null,
      h('button', {
        type: 'button',
        class: 'lang__btn btn-plain',
        'aria-pressed': String(getLang() === l.code),
        lang: l.code,
        title: l.label,
        onClick: () => setLang(l.code),
      }, l.short),
    ]),
  );
}

function openDrawer() {
  els.drawer.hidden = false;
  els.bar.querySelector('.deskbar__menu')?.setAttribute('aria-expanded', 'true');
  els.drawer.querySelector('a[aria-current="page"], a')?.focus();
}

function closeDrawer() {
  els.drawer.hidden = true;
  els.bar.querySelector('.deskbar__menu')?.setAttribute('aria-expanded', 'false');
}

function markActive(id) {
  els.desk.querySelectorAll('[data-section]').forEach((a) => {
    if (a.dataset.section === id) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

async function show(route, { force = false } = {}) {
  let id = route.section;
  if (!id) {
    if (getSetting('showCover')) return mountCover();
    return navigate('diario', { replace: true });
  }
  if (!sectionById(id)) return navigate('diario', { replace: true });
  const key = route.params.join('/') + '?' + new URLSearchParams(route.query);
  if (!force && current.id === id && current.paramsKey === key) return;

  const token = ++current.token;
  const section = sectionById(id);
  const mod = await section.load();
  if (token !== current.token) return; // otra navegación llegó antes

  teardown();
  els.desk.dataset.mode = 'book';
  els.book.dataset.section = id;
  emit('reading', false);
  current.id = id;
  current.paramsKey = key;
  markActive(id);
  setCleanup(token, mod.mount(els.pages, { section, params: route.params, query: route.query, controls: els.controls }));
}

// mount() puede devolver la función de limpieza o una promesa de ella.
function setCleanup(token, result) {
  if (typeof result === 'function') current.cleanup = result;
  else if (result && typeof result.then === 'function') {
    result.then((fn) => {
      if (typeof fn !== 'function') return;
      if (token === current.token) current.cleanup = fn;
      else fn();
    });
  } else current.cleanup = null;
}

/** Cambia la URL sin volver a montar la vista (p. ej. tras guardar una entrada nueva). */
export function replaceRoute(path) {
  history.replaceState(null, '', '#/' + path);
  const r = parseHash();
  current.paramsKey = r.params.join('/') + '?' + new URLSearchParams(r.query);
}

async function mountCover() {
  const token = ++current.token;
  const mod = await import('../views/cover-view.js');
  if (token !== current.token) return;
  teardown();
  els.desk.dataset.mode = 'cover';
  current.id = '';
  current.paramsKey = '';
  current.cleanup = mod.mount(els.coverHost) || null;
}

function teardown() {
  try {
    current.cleanup?.();
  } catch (err) {
    console.error(err);
  }
  current.cleanup = null;
  clear(els.pages);
  clear(els.controls);
  clear(els.coverHost);
}

export function toRoman(n) {
  const map = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let out = '';
  for (const [v, s] of map) while (n >= v) { out += s; n -= v; }
  return out;
}
