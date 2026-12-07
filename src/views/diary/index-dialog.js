// Índice del diario: búsqueda por título, fecha o contenido, filtros y lista cronológica.
import { h, clear } from '../../core/dom.js';
import { t, formatDate } from '../../i18n/i18n.js';
import { filterEntries, PHYSICAL_STATUS } from '../../entries/entries-store.js';
import { showDialog, field, input, select, emptyNote } from '../../components/ui.js';

const state = { text: '', field: 'all', from: '', to: '', category: '', favorite: false, status: '' };

/** Devuelve el id de la entrada elegida (o null). */
export function openIndex(entries, cats) {
  const q = input({ type: 'search', value: state.text, placeholder: t('index.searchPlaceholder'), autocomplete: 'off' });
  const fieldSel = select(['all', 'title', 'content'].map((v) => ({ value: v, label: t(`index.field.${v}`) })), { value: state.field });
  const from = input({ type: 'date', value: state.from });
  const to = input({ type: 'date', value: state.to });
  const catSel = select([{ value: '', label: t('index.allCategories') }, ...[...cats].map(([id, name]) => ({ value: id, label: name }))], { value: state.category });
  const statusSel = select([{ value: '', label: t('index.anyStatus') }, ...PHYSICAL_STATUS.map((s) => ({ value: s, label: t(`physical.status.${s}`) }))], { value: state.status });
  const fav = h('input', { type: 'checkbox', checked: state.favorite });
  const results = h('div', { class: 'index__results', 'aria-live': 'polite' });
  let pick;

  const render = () => {
    Object.assign(state, { text: q.value, field: fieldSel.value, from: from.value, to: to.value, category: catSel.value, favorite: fav.checked, status: statusSel.value });
    const list = filterEntries(entries, state);
    clear(results);
    if (!entries.length) return results.append(emptyNote(t('index.noEntries')));
    if (!list.length) return results.append(emptyNote(t('index.noResults')));
    results.append(h('p', { class: 'index__count' }, t('index.count', { n: list.length })));
    let month = '';
    let ul;
    for (const e of list) {
      const m = e.date.slice(0, 7);
      if (m !== month) {
        month = m;
        results.append(h('h3', { class: 'index__month' }, formatDate(`${m}-01`, { month: 'long', year: 'numeric' })));
        ul = h('ul', { class: 'index__list' });
        results.append(ul);
      }
      ul.append(
        h('li', {},
          h('button', { type: 'button', class: 'btn-plain index__item', onClick: () => pick?.(e.id) },
            h('span', { class: 'index__day' }, formatDate(e.date, { day: 'numeric', weekday: 'short' })),
            h('span', { class: 'index__title' }, e.favorite ? '✶ ' : '', e.title || snippet(e)),
            cats.get(e.category) ? h('small', {}, cats.get(e.category)) : null,
          ),
        ),
      );
    }
  };

  [q, fieldSel, from, to, catSel, statusSel, fav].forEach((el) => el.addEventListener('input', render));
  render();

  return showDialog({
    title: t('index.title'),
    wide: true,
    body: h('div', { class: 'index' },
      h('div', { class: 'index__filters' },
        h('div', { class: 'grid-2' }, field(t('index.search'), q), field(t('index.searchIn'), fieldSel)),
        h('div', { class: 'grid-3' }, field(t('index.from'), from), field(t('index.to'), to), field(t('index.category'), catSel)),
        h('div', { class: 'grid-2 grid--center' },
          field(t('index.status'), statusSel),
          h('label', { class: 'fav' }, fav, h('span', {}, t('index.onlyFavorites')))),
      ),
      results,
    ),
    onOpen: (_d, close) => {
      pick = close;
      q.focus();
    },
    actions: [{ label: t('ui.close'), value: null }],
  });
}

const snippet = (e) => (e.body || e.raw?.free || '').trim().split(/\s+/).slice(0, 8).join(' ') + '…';
