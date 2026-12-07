// Gestión de entradas: crear, guardar con historial de versiones, borrar, buscar.
import * as db from '../storage/db.js';
import { removeMediaForEntry } from '../media/media-store.js';

export const PHYSICAL_STATUS = ['pending', 'progress', 'done'];
const MAX_VERSIONS = 40;

export function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function newEntry(partial = {}) {
  const now = Date.now();
  return {
    id: db.uid('e-'),
    createdAt: now,
    updatedAt: now,
    date: today(),
    title: '',
    body: '',
    category: '',
    tags: [],
    location: '',
    people: [],
    mood: '',
    notes: '',
    favorite: false,
    mediaIds: [],
    raw: { free: '', fields: {} },
    length: 'auto',
    instructions: '',
    origin: 'manual', // manual | ai
    editedAfterAI: false,
    physical: { status: 'pending', page: '', photoIds: [], guide: null, layoutId: null },
    ...partial,
  };
}

export async function listEntries() {
  const all = await db.getAll('entries');
  return all.sort((a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt);
}

export const getEntry = (id) => db.get('entries', id);

/**
 * Guarda una entrada. Si cambia el título o el texto, guarda una versión
 * para poder compararla o restaurarla después.
 * source: 'manual' | 'ai' | 'restore' | 'import'
 */
export async function saveEntry(entry, { source = 'manual' } = {}) {
  const prev = await db.get('entries', entry.id);
  const value = { ...entry, updatedAt: Date.now() };
  if (!prev) value.createdAt = value.createdAt || Date.now();
  const changedText = !prev || prev.body !== value.body || prev.title !== value.title;
  if (changedText && (value.body || value.title)) {
    await db.put('versions', {
      id: db.uid('v-'),
      entryId: value.id,
      at: value.updatedAt,
      source,
      title: value.title,
      body: value.body,
    });
    await pruneVersions(value.id);
  }
  await db.put('entries', value);
  return value;
}

async function pruneVersions(entryId) {
  const list = await listVersions(entryId);
  const extra = list.slice(MAX_VERSIONS);
  for (const v of extra) await db.del('versions', v.id);
}

export async function listVersions(entryId) {
  const list = await db.getAllByIndex('versions', 'entryId', entryId);
  return list.sort((a, b) => b.at - a.at);
}

export async function deleteEntry(id) {
  await removeMediaForEntry(id);
  for (const v of await listVersions(id)) await db.del('versions', v.id);
  await db.del('drafts', id);
  await db.del('entries', id);
}

export async function toggleFavorite(id) {
  const e = await getEntry(id);
  if (!e) return null;
  e.favorite = !e.favorite;
  await db.put('entries', { ...e, updatedAt: Date.now() });
  return e.favorite;
}

export async function updateEntryFields(id, fields) {
  const e = await getEntry(id);
  if (!e) return null;
  const value = { ...e, ...fields, updatedAt: Date.now() };
  await db.put('entries', value);
  return value;
}

// --- Borradores ---------------------------------------------------------------
export const getDraft = (id) => db.get('drafts', id);
export const saveDraft = (draft) => db.put('drafts', { ...draft, savedAt: Date.now() });
export const deleteDraft = (id) => db.del('drafts', id);
export const listDrafts = async () => (await db.getAll('drafts')).sort((a, b) => b.savedAt - a.savedAt);

// --- Búsqueda -----------------------------------------------------------------
export const normalize = (s) =>
  (s || '').toString().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

/**
 * filters: { text, field: 'all'|'title'|'content', from, to, category, favorite, person, place, tag, status }
 */
export function filterEntries(entries, f = {}) {
  const q = normalize(f.text).trim();
  return entries.filter((e) => {
    if (f.category && e.category !== f.category) return false;
    if (f.favorite && !e.favorite) return false;
    if (f.from && e.date < f.from) return false;
    if (f.to && e.date > f.to) return false;
    if (f.status && (e.physical?.status || 'pending') !== f.status) return false;
    if (f.person && !(e.people || []).some((p) => normalize(p) === normalize(f.person))) return false;
    if (f.place && normalize(e.location) !== normalize(f.place)) return false;
    if (f.tag && !(e.tags || []).some((t) => normalize(t) === normalize(f.tag))) return false;
    if (!q) return true;
    const title = normalize(e.title);
    if (f.field === 'title') return title.includes(q);
    const content = normalize([e.body, e.raw?.free, e.notes, e.location, (e.people || []).join(' '), (e.tags || []).join(' ')].join(' '));
    if (f.field === 'content') return content.includes(q);
    return title.includes(q) || content.includes(q) || e.date.includes(q);
  });
}

/** Personas, lugares y etiquetas mencionados en las entradas (para sugerencias y Explorar). */
export function collectFacets(entries) {
  const people = new Map();
  const places = new Map();
  const tags = new Map();
  const add = (map, key, entry) => {
    const k = key.trim();
    if (!k) return;
    const n = normalize(k);
    if (!map.has(n)) map.set(n, { name: k, entries: [] });
    map.get(n).entries.push(entry);
  };
  for (const e of entries) {
    (e.people || []).forEach((p) => add(people, p, e));
    if (e.location) add(places, e.location, e);
    (e.tags || []).forEach((t) => add(tags, t, e));
  }
  const sort = (m) => [...m.values()].sort((a, b) => b.entries.length - a.entries.length || a.name.localeCompare(b.name));
  return { people: sort(people), places: sort(places), tags: sort(tags) };
}
