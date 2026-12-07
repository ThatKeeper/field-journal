// Mi progreso: un registro tranquilo del hábito y de lo que ya pasó al papel.
import { h } from '../../core/dom.js';
import { t, L, formatDate } from '../../i18n/i18n.js';
import { spread, sectionHead, emptyNote } from '../../components/ui.js';
import { listEntries, today } from '../../entries/entries-store.js';
import { listAllMedia } from '../../media/media-store.js';
import { getProgressMap, setDone } from '../../progress/progress-store.js';
import { WRITING_EXERCISES } from '../../content/writing.js';
import { DRAWINGS } from '../../content/drawing.js';
import { MATERIALS } from '../../content/materials.js';
import { currentChallenge } from '../../content/challenges.js';

const TIPS = {
  es: ['Alterna páginas con mucho texto y páginas con un dibujo grande.', 'Deja un margen exterior libre para notas: la página respira.', 'Un solo dibujo bien colocado vale más que cinco pequeños dispersos.', 'Si una página queda vacía abajo, añade una anotación o un separador, no la rellenes a la fuerza.', 'Coloca el dibujo cerca del párrafo que lo menciona.'],
  en: ['Alternate text-heavy pages with pages built around one big drawing.', 'Keep an outer margin free for notes: the page breathes.', 'One well-placed drawing beats five small scattered ones.', "If a page is empty at the bottom, add an annotation or a divider; don't force-fill it.", 'Place the drawing near the paragraph that mentions it.'],
};

export async function mount(root) {
  const { left, right } = spread(root);
  const [entries, media, progress] = await Promise.all([listEntries(), listAllMedia(), getProgressMap()]);
  const has = (k) => progress.has(k);

  const dates = new Set(entries.map((e) => e.date));
  const month = today().slice(0, 7);
  const monthDays = [...dates].filter((d) => d.startsWith(month)).length;
  const status = { pending: 0, progress: 0, done: 0 };
  entries.forEach((e) => (status[e.physical?.status || 'pending'] += 1));
  const drawingsMade = media.filter((m) => m.kind === 'drawing').length;
  const writingDone = WRITING_EXERCISES.filter((x) => has(`writing:${x.id}`)).length;
  const drawingDone = DRAWINGS.filter((x) => has(`drawing:${x.id}`)).length;
  const favorites = entries.filter((e) => e.favorite).length;
  const materials = MATERIALS.filter((m) => has(`material:${m.id}`));

  const stat = (n, label, href) => h(href ? 'a' : 'div', { class: 'stat', href: href || null }, h('span', { class: 'stat__n' }, String(n)), h('span', { class: 'stat__label' }, label));

  left.append(
    sectionHead('progreso', { compact: true }),
    h('div', { class: 'stats' },
      stat(entries.length, t('progress.entries'), '#/diario'),
      stat(dates.size, t('progress.days'), '#/explorar/linea'),
      stat(status.done, t('progress.pagesDone')),
      stat(drawingsMade, t('progress.drawings'), '#/explorar/dibujos'),
      stat(`${writingDone}/${WRITING_EXERCISES.length}`, t('progress.writingEx'), '#/escribir/ejercicios'),
      stat(`${drawingDone}/${DRAWINGS.length}`, t('progress.drawingEx'), '#/dibujar'),
      stat(favorites, t('progress.favorites'), '#/explorar/destacados'),
      stat(materials.length, t('progress.materials'), '#/fisico/materiales'),
    ),
    h('h3', { class: 'guide__h' }, t('progress.thisMonth', { month: formatDate(`${month}-01`, { month: 'long', year: 'numeric' }) })),
    calendar(month, dates),
    h('p', { class: 'stat-line' }, t('progress.monthDays', { n: monthDays })),
  );

  // Retos de la semana
  const ch = currentChallenge();
  const year = new Date().getFullYear();
  const challengeRow = (part) => {
    const id = `${year}-w${ch.week}-${part}`;
    const cb = h('input', { type: 'checkbox', checked: has(`challenge:${id}`) });
    cb.addEventListener('change', () => setDone('challenge', id, cb.checked));
    return h('li', {}, h('label', { class: 'fav' }, cb, h('span', {}, h('strong', {}, t(`progress.challenge.${part}`)), ' ', L(ch[part]))));
  };

  const pending = entries.filter((e) => (e.physical?.status || 'pending') !== 'done').reverse().slice(0, 12);
  const done = entries.filter((e) => e.physical?.status === 'done').reverse().slice(0, 12);
  const entryLi = (e) =>
    h('li', { class: 'mem' },
      h('a', { href: `#/crear/${e.id}?cuaderno=1` },
        h('span', { class: 'mem__date' }, formatDate(e.date, { day: 'numeric', month: 'short' })),
        h('span', { class: 'mem__title' }, e.title || t('create.untitled')),
        e.physical?.status === 'done' && e.physical.page ? h('small', {}, t('progress.page', { page: e.physical.page })) : e.physical?.status === 'progress' ? h('small', {}, t('physical.status.progress')) : null));

  right.append(
    h('h2', { class: 'sheet-title' }, t('progress.weekTitle', { week: ch.week })),
    h('ul', { class: 'challenge-list' }, challengeRow('write'), challengeRow('draw'), challengeRow('observe')),
    h('h3', { class: 'guide__h' }, t('progress.notebookTitle')),
    h('p', { class: 'stat-line' }, t('progress.statusLine', { pending: status.pending, progress: status.progress, done: status.done })),
    h('div', { class: 'grid-2 grid--top' },
      h('div', {}, h('p', { class: 'field__label' }, t('progress.toCopy')), pending.length ? h('ul', { class: 'mem-list' }, pending.map(entryLi)) : emptyNote(t('progress.nothingPending'))),
      h('div', {}, h('p', { class: 'field__label' }, t('progress.copied')), done.length ? h('ul', { class: 'mem-list' }, done.map(entryLi)) : emptyNote(t('progress.nothingDone'))),
    ),
    h('h3', { class: 'guide__h' }, t('progress.materialsTitle')),
    materials.length ? h('p', { class: 'guide__p' }, materials.map((m) => L(m.name)).join(' · ')) : emptyNote(t('progress.noMaterials')),
    h('h3', { class: 'guide__h' }, t('progress.compositionTips')),
    h('p', { class: 'guide__tip' }, L(TIPS)[ch.week % L(TIPS).length]),
  );
}

function calendar(month, dates) {
  const [y, m] = month.split('-').map(Number);
  const first = new Date(y, m - 1, 1);
  const days = new Date(y, m, 0).getDate();
  const offset = (first.getDay() + 6) % 7; // lunes primero
  const names = [...Array(7)].map((_, i) => new Intl.DateTimeFormat(document.documentElement.lang, { weekday: 'narrow' }).format(new Date(2024, 0, 1 + i)));
  const cells = [];
  for (let i = 0; i < offset; i++) cells.push(h('span', { class: 'cal__cell is-empty' }));
  for (let d = 1; d <= days; d++) {
    const iso = `${month}-${String(d).padStart(2, '0')}`;
    const on = dates.has(iso);
    cells.push(h(on ? 'a' : 'span', { class: `cal__cell ${on ? 'is-on' : ''}`, href: on ? `#/explorar/linea` : null, title: on ? t('progress.dayWritten') : null }, String(d)));
  }
  return h('div', { class: 'cal' }, names.map((n) => h('span', { class: 'cal__name' }, n)), cells);
}
