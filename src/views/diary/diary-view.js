// Mi diario: el libro abierto con todas las entradas en orden cronológico.
import { h } from '../../core/dom.js';
import { on, emit } from '../../core/events.js';
import { t, formatDate } from '../../i18n/i18n.js';
import { getSetting, setSetting } from '../../settings/settings.js';
import { createFlowBook } from '../../components/flow-book.js';
import { renderEntry } from '../../entries/render-entry.js';
import { icons, landscape, sprig, divider } from '../../art/sketches.js';

async function loadEntries(query) {
  // Fase 1: aún no hay almacenamiento. En desarrollo, #/diario?muestra=1 carga
  // entradas de ejemplo para revisar el diseño; nunca se incluyen en el build.
  if (import.meta.env.DEV && query.muestra) {
    const { sampleEntries } = await import('../../dev/sample-entries.js');
    return sampleEntries();
  }
  return [];
}

export function mount(root, { query, controls }) {
  let entries = [];
  const subs = [];

  const book = createFlowBook({
    render: () => content(entries),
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
  const readBtn = h('button', { class: 'btn-plain ctrl ctrl--reading', type: 'button', onClick: () => emit('reading', true) },
    h('span', { html: icons.eye }), h('span', { class: 'ctrl__label' }, t('diary.reading')));
  const exitRead = h('button', { class: 'btn-plain exit-reading', type: 'button', title: t('diary.exitReading'), 'aria-label': t('diary.exitReading'), onClick: () => emit('reading', false) },
    h('span', { html: icons.close }), h('span', { 'aria-hidden': 'true' }, t('diary.exitShort')));
  controls.append(h('div', { class: 'diary-controls' }, prevBtn, indicator, nextBtn, readBtn));
  root.append(exitRead);

  function updateControls(info) {
    prevBtn.disabled = info.page <= 0;
    nextBtn.disabled = info.last >= info.count - 1;
    indicator.textContent = info.spread && info.last > info.page
      ? t('diary.spreadOf', { a: info.page + 1, b: info.last + 1, n: info.count })
      : t('diary.pageOf', { a: info.page + 1, n: info.count });
  }

  // El nombre del dueño se edita en la primera página; mantenemos las copias sincronizadas.
  subs.push(on('settings:change', ({ key }) => {
    if (key === 'ownerName') {
      root.querySelectorAll('.owner__input').forEach((i) => {
        if (i !== document.activeElement) i.value = getSetting('ownerName');
      });
    }
    if (key === 'fontScale' || key === 'entryFont') book.refresh();
  }));

  loadEntries(query).then((list) => {
    entries = list.sort((a, b) => a.date.localeCompare(b.date));
    book.refresh();
  });

  return () => {
    book.destroy();
    subs.forEach((off) => off());
    emit('reading', false);
  };
}

// --- Contenido del libro ----------------------------------------------------

function content(entries) {
  const frag = document.createDocumentFragment();
  frag.append(titlePage(entries), howToPage());
  if (!entries.length) frag.append(emptyPage());
  entries.forEach((e, i) => frag.append(renderEntry(e, { index: i })));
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
