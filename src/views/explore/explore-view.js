// Explorar recuerdos: línea temporal, personas, lugares, etiquetas, destacados,
// fotografías e ilustraciones. Todo sale de tus entradas; nada se inventa.
import { h, clear } from '../../core/dom.js';
import { t, formatDate } from '../../i18n/i18n.js';
import { listEntries, collectFacets, normalize } from '../../entries/entries-store.js';
import { listCategories, categoryName } from '../../entries/categories.js';
import { listAllMedia, mediaUrl } from '../../media/media-store.js';
import { spread, sectionHead, emptyNote } from '../../components/ui.js';

const TABS = ['linea', 'personas', 'lugares', 'etiquetas', 'categorias', 'destacados', 'fotos', 'dibujos'];

export async function mount(root, { params }) {
  const tab = TABS.includes(params[0]) ? params[0] : 'linea';
  const value = params[1] || '';
  const { left, right } = spread(root);
  const [entries, cats] = await Promise.all([listEntries(), listCategories()]);
  const facets = collectFacets(entries);

  const days = new Set(entries.map((e) => e.date)).size;
  left.append(
    sectionHead('explorar', { compact: true }),
    h('p', { class: 'stat-line' }, t('explore.summary', { entries: entries.length, days, people: facets.people.length, places: facets.places.length })),
    h('ol', { class: 'chapters' },
      TABS.map((id, i) =>
        h('li', {},
          h('a', { href: `#/explorar/${id}`, 'aria-current': id === tab ? 'page' : null },
            h('span', { class: 'chapters__num' }, String(i + 1).padStart(2, '0')),
            h('span', { class: 'chapters__text' }, t(`explore.tabs.${id}`)),
          )))),
  );

  if (!entries.length) {
    right.append(h('h2', { class: 'sheet-title' }, t(`explore.tabs.${tab}`)), emptyNote(t('explore.empty')), h('a', { class: 'ink-link', href: '#/crear' }, t('diary.emptyAction')));
    return;
  }

  right.append(h('h2', { class: 'sheet-title' }, t(`explore.tabs.${tab}`)));
  const box = h('div', { class: 'explore' });
  right.append(box);

  const entryLink = (e) =>
    h('li', { class: 'mem' },
      h('a', { href: `#/diario/${e.id}` },
        h('span', { class: 'mem__date' }, formatDate(e.date, { day: 'numeric', month: 'short', year: 'numeric' })),
        h('span', { class: 'mem__title' }, e.favorite ? '✶ ' : '', e.title || snippet(e)),
      ),
    );

  const facetList = (items, base) => {
    if (!items.length) return box.append(emptyNote(t('explore.noneOfThis')));
    if (value) {
      const item = items.find((x) => normalize(x.name) === normalize(value));
      box.append(
        h('a', { class: 'link-like back-link', href: `#/explorar/${base}` }, '← ', t('explore.back')),
        h('h3', { class: 'explore__sub' }, item?.name || value),
        item ? h('ul', { class: 'mem-list' }, item.entries.map(entryLink)) : emptyNote(t('explore.noneOfThis')),
      );
      return;
    }
    box.append(h('ul', { class: 'facet-list' },
      items.map((x) => h('li', {}, h('a', { href: `#/explorar/${base}/${encodeURIComponent(x.name)}` }, h('span', {}, x.name), h('small', {}, t('explore.times', { n: x.entries.length })))))));
  };

  switch (tab) {
    case 'linea': {
      const byYear = new Map();
      for (const e of [...entries].reverse()) {
        const y = e.date.slice(0, 4);
        const m = e.date.slice(0, 7);
        if (!byYear.has(y)) byYear.set(y, new Map());
        const months = byYear.get(y);
        if (!months.has(m)) months.set(m, []);
        months.get(m).push(e);
      }
      const tl = h('div', { class: 'timeline' });
      for (const [y, months] of byYear) {
        tl.append(h('h3', { class: 'timeline__year' }, y));
        for (const [m, list] of months) {
          tl.append(
            h('div', { class: 'timeline__month' },
              h('h4', {}, formatDate(`${m}-01`, { month: 'long' }), h('small', {}, ` · ${list.length}`)),
              h('ul', { class: 'mem-list' }, list.map(entryLink)),
            ),
          );
        }
      }
      box.append(tl);
      break;
    }
    case 'personas':
      facetList(facets.people, 'personas');
      break;
    case 'lugares':
      facetList(facets.places, 'lugares');
      break;
    case 'etiquetas':
      facetList(facets.tags, 'etiquetas');
      break;
    case 'categorias': {
      const items = cats
        .map((c) => ({ name: categoryName(c), id: c.id, entries: entries.filter((e) => e.category === c.id) }))
        .filter((x) => x.entries.length);
      if (value) {
        const item = items.find((x) => x.id === value);
        box.append(
          h('a', { class: 'link-like back-link', href: '#/explorar/categorias' }, '← ', t('explore.back')),
          h('h3', { class: 'explore__sub' }, item?.name || ''),
          item ? h('ul', { class: 'mem-list' }, item.entries.map(entryLink)) : emptyNote(t('explore.noneOfThis')),
        );
      } else if (!items.length) box.append(emptyNote(t('explore.noCategories')));
      else box.append(h('ul', { class: 'facet-list' }, items.map((x) => h('li', {}, h('a', { href: `#/explorar/categorias/${x.id}` }, h('span', {}, x.name), h('small', {}, t('explore.times', { n: x.entries.length })))))));
      break;
    }
    case 'destacados': {
      const fav = entries.filter((e) => e.favorite).reverse();
      box.append(fav.length ? h('ul', { class: 'mem-list' }, fav.map(entryLink)) : emptyNote(t('explore.noFavorites')));
      break;
    }
    case 'fotos':
    case 'dibujos': {
      const kinds = tab === 'fotos' ? ['photo', 'scan', 'page'] : ['drawing'];
      const byId = new Map(entries.map((e) => [e.id, e]));
      const media = (await listAllMedia()).filter((m) => kinds.includes(m.kind) && byId.has(m.entryId)).sort((a, b) => byId.get(b.entryId).date.localeCompare(byId.get(a.entryId).date));
      if (!media.length) {
        box.append(emptyNote(tab === 'fotos' ? t('explore.noPhotos') : t('explore.noDrawings')));
        break;
      }
      const gallery = h('div', { class: 'gallery' });
      for (const m of media) {
        const e = byId.get(m.entryId);
        gallery.append(
          h('a', { class: `gallery__item gallery__item--${m.kind}`, href: `#/diario/${e.id}` },
            h('img', { src: await mediaUrl(m.id, { thumb: true }), alt: m.caption || e.title || '', loading: 'lazy' }),
            h('span', {}, m.caption || e.title || formatDate(e.date, { day: 'numeric', month: 'short' })),
          ),
        );
      }
      box.append(gallery);
      break;
    }
  }
}

const snippet = (e) => (e.body || e.raw?.free || '').trim().split(/\s+/).slice(0, 8).join(' ') + '…';
