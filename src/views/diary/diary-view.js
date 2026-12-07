// Mi diario: el libro abierto con todas las entradas en orden cronológico.
import { h } from '../../core/dom.js';
import { on, emit } from '../../core/events.js';
import { t, formatDate } from '../../i18n/i18n.js';
import { getSetting, setSetting } from '../../settings/settings.js';
import { createFlowBook } from '../../components/flow-book.js';
import { renderEntry } from '../../entries/render-entry.js';
import { listEntries, toggleFavorite } from '../../entries/entries-store.js';
import { listCategories, categoryName } from '../../entries/categories.js';
import { mediaInfo } from '../../media/media-store.js';
import { openIndex } from './index-dialog.js';
import { icons, landscape, sprig, divider } from '../../art/sketches.js';

async function loadEntries(query) {
  // En desarrollo, #/diario?muestra=1 carga entradas de ejemplo para revisar el
  // diseño sin tocar tus datos. Vite lo elimina del build de producción.
  if (import.meta.env.DEV && query.muestra) {
    const { sampleEntries } = await import('../../dev/sample-entries.js');
    return sampleEntries();
  }
  return listEntries();
}

/** Resuelve las URLs de las imágenes antes de maquetar (la maquetación es síncrona). */
async function resolveMedia(entries) {
  const map = new Map();
  for (const e of entries) {
    if (e.media) {
      map.set(e.id, e.media);
      continue;
    }
    const list = [];
    for (const id of e.mediaIds || []) {
      const info = await mediaInfo(id);
      if (info) list.push({ id, src: info.full, ...info.meta });
    }
    map.set(e.id, list);
  }
  return map;
}

export function mount(root, { params, query, controls }) {
  let entries = [];
  let media = new Map();
  let cats = new Map();
  let alive = true;
  const subs = [];

  const book = createFlowBook({
    render: () => content(entries, media, cats, actions),
    onChange: updateControls,
    labels: { prev: t('diary.prev'), next: t('diary.next') },
  });
  root.append(book.el);

  // Controles bajo el libro
  const prevBtn = h('button', { class: 'btn-plain ctrl', type: 'button', onClick: () => book.prev() },
    h('span', { html: icons.arrowLeft }), h('span', { class: 'ctrl__label' }, t('diary.prev')));
  const nextBtn = h('button', { class: 'btn-plain ctrl', type: 'button', onClick: () => book.next() },
    h('span', { class: 'ctrl__label' }, t('diary.next')), h('span', { html: icons.arrowRight }));
  const indicator = h('span', { class: 'ctrl__pages', 'aria-live': 'polite' });
  const indexBtn = h('button', { class: 'btn-plain ctrl ctrl--side', type: 'button', onClick: showIndex },
    h('span', { html: icons.explorar }), h('span', { class: 'ctrl__label' }, t('diary.index')));
  const readBtn = h('button', { class: 'btn-plain ctrl ctrl--side', type: 'button', onClick: () => emit('reading', true) },
    h('span', { html: icons.eye }), h('span', { class: 'ctrl__label' }, t('diary.reading')));
  const exitRead = h('button', { class: 'btn-plain exit-reading', type: 'button', title: t('diary.exitReading'), 'aria-label': t('diary.exitReading'), onClick: () => emit('reading', false) },
    h('span', { html: icons.close }), h('span', { 'aria-hidden': 'true' }, t('diary.exitShort')));
  controls.append(h('div', { class: 'diary-controls' }, indexBtn, prevBtn, indicator, nextBtn, readBtn));
  root.append(exitRead);

  function updateControls(info) {
    prevBtn.disabled = info.page <= 0;
    nextBtn.disabled = info.last >= info.count - 1;
    indicator.textContent = info.spread && info.last > info.page
      ? t('diary.spreadOf', { a: info.page + 1, b: info.last + 1, n: info.count })
      : t('diary.pageOf', { a: info.page + 1, n: info.count });
    // Recordamos dónde quedó la lectura
    if (info.anchor?.id && info.anchor.id !== 'empty') sessionStorage.setItem('ddc.lastAnchor', info.anchor.id);
  }

  async function showIndex() {
    const id = await openIndex(entries, cats);
    if (id) book.goToAnchor(id, { animate: false });
  }

  // Acciones al pie de cada entrada (funcionan en ambas copias de la página)
  function actions(entry) {
    if (entry.media) return null; // entradas de muestra
    return h('p', { class: 'entry__actions' },
      h('a', { href: `#/crear/${entry.id}` }, t('diary.edit')),
      h('button', {
        type: 'button',
        class: 'btn-plain',
        onClick: async () => {
          await toggleFavorite(entry.id);
          await reload();
        },
      }, entry.favorite ? t('diary.unfavorite') : t('diary.makeFavorite')),
      h('a', { href: `#/crear/${entry.id}?cuaderno=1` }, t('diary.toNotebook')),
      h('button', { type: 'button', class: 'btn-plain link-like', onClick: () => import('../../export/print-diary.js').then((m) => m.printDiary({ entryIds: [entry.id] })) }, t('diary.print')),
    );
  }

  subs.push(on('settings:change', ({ key }) => {
    if (key === 'ownerName') {
      root.querySelectorAll('.owner__input').forEach((i) => {
        if (i !== document.activeElement) i.value = getSetting('ownerName');
      });
    }
    if (['fontScale', 'entryFont'].includes(key)) setTimeout(() => book.refresh(), 50);
  }));

  async function reload() {
    const list = await loadEntries(query);
    const [m, c] = await Promise.all([resolveMedia(list), listCategories()]);
    if (!alive) return;
    entries = list;
    media = m;
    cats = new Map(c.map((x) => [x.id, categoryName(x)]));
    await book.refresh();
  }

  reload().then(() => {
    const target = params[0] || (query.ir === 'ultima' ? sessionStorage.getItem('ddc.lastAnchor') : null);
    if (target) book.goToAnchor(target);
    else if (entries.length && !params[0]) {
      const last = sessionStorage.getItem('ddc.lastAnchor');
      if (last && entries.some((e) => e.id === last)) book.goToAnchor(last);
    }
  });

  return () => {
    alive = false;
    book.destroy();
    subs.forEach((off) => off());
    emit('reading', false);
  };
}

// --- Contenido del libro ----------------------------------------------------

function content(entries, media, cats, actions) {
  const frag = document.createDocumentFragment();
  frag.append(titlePage(entries), howToPage());
  if (!entries.length) frag.append(emptyPage());
  entries.forEach((e, i) =>
    frag.append(renderEntry(e, { index: i, media: media.get(e.id) || [], categoryLabel: cats.get(e.category) || '', actions: actions(e) })));
  return frag;
}

function titlePage(entries) {
  const input = h('input', {
    class: 'owner__input',
    type: 'text',
    maxlength: '60',
    autocomplete: 'name',
    placeholder: t('front.ownerPlaceholder'),
    'aria-label': t('front.ownerLabel'),
    value: getSetting('ownerName'),
  });
  const saved = h('span', { class: 'owner__saved', 'aria-live': 'polite' });
  input.addEventListener('change', () => {
    setSetting('ownerName', input.value.trim());
    saved.textContent = t('front.ownerSaved');
    setTimeout(() => (saved.textContent = ''), 1800);
  });
  const first = entries[0]?.date;
  return h('section', { class: 'front front--title' },
    h('h1', { class: 'front__title' }, t('app.name')),
    h('div', { class: 'front__art', html: landscape }),
    h('label', { class: 'owner' },
      h('span', { class: 'owner__label' }, t('front.ownerLabel')),
      input,
      saved,
    ),
    first ? h('p', { class: 'front__started' }, t('front.startedOn', { date: formatDate(first, { day: 'numeric', month: 'long', year: 'numeric' }) })) : null,
    h('p', { class: 'front__privacy' }, t('front.privacy')),
  );
}

function howToPage() {
  return h('section', { class: 'front front--how' },
    h('h2', { class: 'front__heading' }, t('front.howTitle')),
    h('div', { class: 'front__rule', html: divider }),
    t('front.howBody').map((p) => h('p', { class: 'front__p' }, p)),
    h('div', { class: 'front__sprig', html: sprig }),
  );
}

function emptyPage() {
  return h('section', { class: 'front front--empty', dataset: { anchor: 'empty' } },
    h('h2', { class: 'front__heading' }, t('diary.emptyTitle')),
    h('p', { class: 'front__p' }, t('diary.emptyBody')),
    h('a', { class: 'ink-link', href: '#/crear' }, t('diary.emptyAction')),
  );
}
