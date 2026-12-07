// Imprimir / guardar como PDF el diario completo o algunas entradas.
import { h } from '../core/dom.js';
import { t, formatDate, getLang } from '../i18n/i18n.js';
import { getSetting } from '../settings/settings.js';
import { listEntries } from '../entries/entries-store.js';
import { categoryLabel } from '../entries/categories.js';
import { mediaInfo } from '../media/media-store.js';
import { printNode } from './print.js';
import { toast } from '../components/ui.js';

const IMAGE_KINDS = ['photo', 'drawing', 'scan', 'reference'];

async function entryNode(e) {
  const imgs = [];
  for (const id of e.mediaIds || []) {
    const info = await mediaInfo(id);
    if (info && IMAGE_KINDS.includes(info.meta.kind)) imgs.push(h('figure', {}, h('img', { src: info.full, alt: info.meta.caption || '' }), info.meta.caption ? h('figcaption', {}, info.meta.caption) : null));
  }
  const meta = [await categoryLabel(e.category), e.location, (e.people || []).join(', ')].filter(Boolean).join(' · ');
  return h('article', { class: 'pr-entry' },
    h('p', { class: 'pr-date' }, formatDate(e.date)),
    h('h2', {}, e.title || t('create.untitled')),
    meta ? h('p', { class: 'pr-meta' }, meta) : null,
    (e.body || '').split(/\n{2,}/).map((p) => h('p', {}, p)),
    imgs.length ? h('div', { class: 'pr-images' }, imgs) : null,
    e.tags?.length ? h('p', { class: 'pr-meta' }, e.tags.map((x) => `#${x}`).join(' ')) : null,
  );
}

export async function printDiary({ entryIds = null } = {}) {
  let entries = await listEntries();
  if (entryIds) entries = entries.filter((e) => entryIds.includes(e.id));
  if (!entries.length) return toast(t('print.nothing'), { kind: 'error' });
  const owner = getSetting('ownerName');
  const nodes = await Promise.all(entries.map(entryNode));
  const doc = h('div', { class: 'pr-diary', lang: getLang() },
    entryIds ? null : h('section', { class: 'pr-title' },
      h('h1', {}, t('app.name')),
      owner ? h('p', {}, owner) : null,
      h('p', {}, `${formatDate(entries[0].date, { month: 'long', year: 'numeric' })} — ${formatDate(entries[entries.length - 1].date, { month: 'long', year: 'numeric' })}`),
    ),
    nodes,
  );
  printNode(doc, { size: 'A5', margin: '14mm' });
}
