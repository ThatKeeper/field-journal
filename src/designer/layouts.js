// Diseños de página guardados (IndexedDB 'layouts'). Unidades en milímetros.
import * as db from '../storage/db.js';
import { t, L, formatDate } from '../i18n/i18n.js';
import { PAGE_SIZES, templateById } from './templates.js';

export function pageDims(layout) {
  const size = PAGE_SIZES.find((s) => s.id === layout.pageSize) || { w: layout.customW || 148, h: layout.customH || 210 };
  const portrait = layout.orientation !== 'landscape';
  const pw = portrait ? size.w : size.h;
  const ph = portrait ? size.h : size.w;
  return { pw, ph, W: layout.double ? pw * 2 : pw, H: ph };
}

/** Área útil dentro de los márgenes (deja sitio abajo para el número de página). */
export function contentArea(layout) {
  const { W, H } = pageDims(layout);
  const m = Number(layout.margin) || 12;
  const bottom = layout.pageNumber ? m + 5 : m;
  return { x: m, y: m, w: W - 2 * m, h: H - m - bottom };
}

export function newLayout(partial = {}) {
  return {
    id: db.uid('l-'),
    name: '',
    entryId: null,
    pageSize: 'A5',
    orientation: 'portrait',
    double: false,
    margin: 12,
    pageNumber: true,
    pageNo: '',
    template: 'narrativa',
    blocks: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
    ...partial,
  };
}

let seq = 0;
export const blockId = () => `b${Date.now().toString(36)}${(seq++).toString(36)}`;

/** Convierte una plantilla (en %) a bloques en mm para el diseño dado. */
export function applyTemplate(layout, template, labels = {}) {
  const tpl = template || templateById(layout.template);
  const next = { ...layout, template: tpl.id, double: tpl.double };
  const a = contentArea(next);
  const counters = {};
  next.blocks = tpl.blocks.map((b) => {
    counters[b.type] = (counters[b.type] || 0) + 1;
    const list = labels[b.type] || [];
    return {
      id: blockId(),
      type: b.type,
      x: +(a.x + (b.x / 100) * a.w).toFixed(1),
      y: +(a.y + (b.y / 100) * a.h).toFixed(1),
      w: +((b.w / 100) * a.w).toFixed(1),
      h: +((b.h / 100) * a.h).toFixed(1),
      text: list[counters[b.type] - 1] || '',
    };
  });
  return next;
}

export async function createLayoutFromTemplate(template, { entry = null, guide = null } = {}) {
  const lines = (s) => (s || '').split('\n').map((x) => x.replace(/ — .*$/, '').trim()).filter(Boolean);
  const labels = {
    title: [guide?.title || entry?.title || ''],
    date: [guide?.date || (entry ? formatDate(entry.date, { day: 'numeric', month: 'long', year: 'numeric' }) : '')],
    drawing: lines(guide?.drawings),
    photo: lines(guide?.photos),
    note: lines(guide?.notes),
    map: [t('designer.labels.map')],
  };
  const base = newLayout({
    name: entry?.title || (entry ? formatDate(entry.date, { day: 'numeric', month: 'short', year: 'numeric' }) : L(template.name)),
    entryId: entry?.id || null,
    pageNo: entry?.physical?.page || '',
  });
  const layout = applyTemplate(base, template, labels);
  await saveLayout(layout);
  return layout;
}

export async function saveLayout(layout) {
  const v = { ...layout, updatedAt: Date.now() };
  await db.put('layouts', v);
  return v;
}
export const getLayout = (id) => db.get('layouts', id);
export const deleteLayout = (id) => db.del('layouts', id);
export async function listLayouts() {
  return (await db.getAll('layouts')).sort((a, b) => b.updatedAt - a.updatedAt);
}
