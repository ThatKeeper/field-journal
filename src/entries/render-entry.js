// Cómo se ve una entrada dentro del libro.
// media: [{ id, kind, src, width, height, caption, name }] ya resuelto a URLs.
import { h } from '../core/dom.js';
import { t, formatDate } from '../i18n/i18n.js';
import { divider } from '../art/sketches.js';

const SHOWN_KINDS = new Set(['photo', 'drawing', 'scan', 'reference']);

export function renderEntry(entry, { index = 0, media = [], categoryLabel = '', actions = null } = {}) {
  const paragraphs = (entry.body || entry.raw?.free || '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const images = media.filter((m) => SHOWN_KINDS.has(m.kind));
  const docs = media.filter((m) => m.kind === 'document');

  // Las imágenes se intercalan entre párrafos para que no queden todas al final.
  const slots = new Map();
  images.forEach((m, i) => {
    const at = paragraphs.length ? Math.min(paragraphs.length - 1, Math.round(((i + 1) * paragraphs.length) / (images.length + 1)) - 1) : -1;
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

  const physical = entry.physical?.status === 'done'
    ? t('diary.inNotebook', { page: entry.physical.page || '?' })
    : entry.physical?.status === 'progress' ? t('diary.inProgress') : '';

  return h('article', { class: `entry ${entry.favorite ? 'entry--favorite' : ''}`, dataset: { anchor: entry.id } },
    h('header', { class: 'entry__head' },
      h('p', { class: 'entry__date' },
        formatDate(entry.date),
        categoryLabel ? h('span', { class: 'entry__cat' }, ` · ${categoryLabel}`) : null),
      entry.title ? h('h2', { class: 'entry__title' }, entry.favorite ? h('span', { class: 'entry__star', title: t('diary.favorite') }, '✶ ') : null, entry.title) : null,
      meta.length ? h('p', { class: 'entry__meta' }, meta.join(' · ')) : null,
    ),
    h('div', { class: 'entry__body' }, body),
    docs.length
      ? h('p', { class: 'entry__docs' }, t('diary.attached'), ' ',
        docs.map((d, i) => [i ? ', ' : '', h('a', { href: d.src, download: d.name || 'archivo' }, d.name || t('att.kinds.document'))]))
      : null,
    entry.mood || entry.tags?.length || physical
      ? h('p', { class: 'entry__aside' },
        entry.mood ? h('span', { class: 'entry__mood' }, t('diary.mood', { mood: entry.mood })) : null,
        entry.tags?.length ? h('span', { class: 'entry__tags' }, entry.tags.map((x) => `#${x}`).join('  ')) : null,
        physical ? h('span', { class: 'entry__physical' }, physical) : null)
      : null,
    actions,
    h('div', { class: 'entry__end', html: divider }),
  );
}

function figure(m, i) {
  const tilt = [-1.6, 1.1, -0.7, 1.8][i % 4];
  const kind = m.kind === 'drawing' ? 'drawing' : 'photo';
  return h('figure', { class: `entry__figure entry__figure--${kind}`, style: { '--tilt': `${kind === 'drawing' ? 0 : tilt}deg` } },
    h('img', {
      src: m.src,
      alt: m.caption || '',
      width: m.width || null,
      height: m.height || null,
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
