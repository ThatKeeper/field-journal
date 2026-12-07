// Categorías editables. Las predeterminadas se crean la primera vez.
import * as db from '../storage/db.js';
import { getLang } from '../i18n/i18n.js';
import { on } from '../core/events.js';

export const DEFAULT_CATEGORIES = [
  { id: 'cotidiana', name: { es: 'Vida cotidiana', en: 'Everyday life' } },
  { id: 'personas', name: { es: 'Personas', en: 'People' } },
  { id: 'amistades', name: { es: 'Amistades', en: 'Friendships' } },
  { id: 'familia', name: { es: 'Familia', en: 'Family' } },
  { id: 'estudios', name: { es: 'Estudios', en: 'Studies' } },
  { id: 'trabajo', name: { es: 'Trabajo', en: 'Work' } },
  { id: 'viajes', name: { es: 'Viajes', en: 'Travel' } },
  { id: 'experiencias', name: { es: 'Experiencias', en: 'Experiences' } },
  { id: 'reflexiones', name: { es: 'Reflexiones', en: 'Reflections' } },
  { id: 'recuerdos', name: { es: 'Recuerdos', en: 'Memories' } },
  { id: 'otros', name: { es: 'Otros', en: 'Other' } },
];

let cache = null;
// Importar una copia o borrar datos cambia el almacén por debajo: se invalida la caché.
on('db:change', ({ store }) => {
  if (store === 'categories' || store === 'meta') cache = null;
});

export async function ensureCategories() {
  if (await db.getMeta('categoriesSeeded')) return;
  await db.putMany(DEFAULT_CATEGORIES.map((c, i) => ({ store: 'categories', value: { ...c, order: i, builtin: true } })));
  await db.setMeta('categoriesSeeded', true);
  cache = null;
}

export async function listCategories() {
  if (!cache) {
    await ensureCategories();
    cache = (await db.getAll('categories')).sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
  }
  return cache;
}

export function categoryName(cat) {
  if (!cat) return '';
  return cat.name?.[getLang()] || cat.name?.es || cat.name?.en || cat.id;
}

export async function categoryLabel(id) {
  const c = (await listCategories()).find((x) => x.id === id);
  return c ? categoryName(c) : '';
}

export async function saveCategory(cat) {
  const all = await listCategories();
  const value = {
    id: cat.id || db.uid('cat-'),
    name: cat.name,
    order: cat.order ?? all.length,
    builtin: !!cat.builtin,
  };
  await db.put('categories', value);
  cache = null;
  return value;
}

export async function removeCategory(id) {
  await db.del('categories', id);
  cache = null;
}
