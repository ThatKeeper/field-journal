// Cómo se ve una entrada dentro del libro.
// Entrada (campos opcionales salvo id/date):
// { id, date:'YYYY-MM-DD', title, body, location, people:[], mood, tags:[],
//   category, favorite, media:[{ id, kind:'photo'|'drawing', src, width, height, caption }], notes }
import { h } from '../core/dom.js';
import { t, formatDate } from '../i18n/i18n.js';
import { divider } from '../art/sketches.js';

export function renderEntry(entry, { index = 0 } = {}) {
  const paragraphs = (entry.body || '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const media = entry.media || [];
  // Las imágenes se intercalan entre párrafos para que no queden todas al final.
  const slots = new Map();
  media.forEach((m, i) => {
    const at = paragraphs.length ? Math.min(paragraphs.length - 1, Math.round(((i + 1) * paragraphs.length) / (media.length + 1)) - 1) : -1;
    if (!slots.has(at)) slots.set(at, []);
    slots.get(at).push(m);
  });

  const body = [];
  (slots.get(-1) || []).forEach((m, i) => body.push(figure(m, i)));
  paragraphs.forEach((p, i) => {
    body.push(h('p', {}, p));
    (slots.get(i) || []).forEach((m, j) => body.push(figure(m, i + j + index)));
  });

  const meta = [
    entry.location && t('diary.location', { place: entry.location }),
    entry.people?.length && t('diary.with', { people: listFormat(entry.people) }),
  ].filter(Boolean);

  return h('article', { class: 'entry', dataset: { anchor: entry.id } },
    h('header', { class: 'entry__head' },
      h('p', { class: 'entry__date' }, formatDate(entry.date)),
      entry.title ? h('h2', { class: 'entry__title' }, entry.title) : null,
      meta.length ? h('p', { class: 'entry__meta' }, meta.join(' · ')) : null,
    ),
    h('div', { class: 'entry__body' }, body),
    entry.mood || entry.tags?.length
      ? h('p', { class: 'entry__aside' },
        entry.mood ? h('span', { class: 'entry__mood' }, t('diary.mood', { mood: entry.mood })) : null,
        entry.tags?.length ? h('span', { class: 'entry__tags' }, entry.tags.map((x) => `#${x}`).join('  ')) : null)
      : null,
    h('div', { class: 'entry__end', html: divider }),
  );
}

function figure(m, i) {
  const tilt = [-1.6, 1.1, -0.7, 1.8][i % 4];
  return h('figure', { class: `entry__figure entry__figure--${m.kind || 'photo'}`, style: { '--tilt': `${tilt}deg` } },
    h('img', {
      src: m.src,
      alt: m.caption || '',
      width: m.width || null,
      height: m.height || null,
      loading: 'lazy',
      decoding: 'async',
    }),
    m.caption ? h('figcaption', {}, m.caption) : null,
  );
}

function listFormat(items) {
  try {
    return new Intl.ListFormat(document.documentElement.lang || 'es', { type: 'conjunction' }).format(items);
  } catch {
    return items.join(', ');
  }
}
