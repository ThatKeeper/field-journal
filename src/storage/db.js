// Envoltorio mínimo de IndexedDB con versiones de esquema y migraciones.
//
// Reglas para modificar el esquema en el futuro:
//  1. Añade una función al final de MIGRATIONS (nunca edites las anteriores).
//  2. Las migraciones solo crean/transforman: no borran almacenes con datos.
//  3. DB_VERSION = MIGRATIONS.length, automáticamente.
import { emit } from '../core/events.js';

export const DB_NAME = 'diario-de-campo';

const MIGRATIONS = [
  // v1: esquema inicial
  (db) => {
    const entries = db.createObjectStore('entries', { keyPath: 'id' });
    entries.createIndex('date', 'date');
    entries.createIndex('updatedAt', 'updatedAt');
    const versions = db.createObjectStore('versions', { keyPath: 'id' });
    versions.createIndex('entryId', 'entryId');
    db.createObjectStore('drafts', { keyPath: 'id' });
    const media = db.createObjectStore('media', { keyPath: 'id' });
    media.createIndex('entryId', 'entryId');
    db.createObjectStore('layouts', { keyPath: 'id' });
    db.createObjectStore('progress', { keyPath: 'id' });
    db.createObjectStore('categories', { keyPath: 'id' });
    db.createObjectStore('meta', { keyPath: 'key' });
  },
];

export const DB_VERSION = MIGRATIONS.length;
export const STORES = ['entries', 'versions', 'drafts', 'media', 'layouts', 'progress', 'categories', 'meta'];

let dbPromise;

export function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) return reject(new Error('IndexedDB no disponible'));
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = req.result;
      for (let v = e.oldVersion; v < DB_VERSION; v++) MIGRATIONS[v](db, req.transaction);
    };
    req.onsuccess = () => {
      const db = req.result;
      // Si otra pestaña actualiza el esquema, cerramos para no bloquearla.
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
        emit('db:outdated');
      };
      resolve(db);
    };
    req.onerror = () => reject(req.error);
    req.onblocked = () => emit('db:blocked');
  });
  return dbPromise;
}

const wrap = (req) =>
  new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

async function store(name, mode = 'readonly') {
  const db = await openDB();
  return db.transaction(name, mode).objectStore(name);
}

export const get = async (name, key) => wrap((await store(name)).get(key));
export const getAll = async (name) => wrap((await store(name)).getAll());
export const getAllByIndex = async (name, index, value) => wrap((await store(name)).index(index).getAll(value));
export const count = async (name) => wrap((await store(name)).count());

export async function put(name, value) {
  const r = await wrap((await store(name, 'readwrite')).put(value));
  emit('db:change', { store: name, op: 'put', key: r });
  return r;
}

export async function del(name, key) {
  await wrap((await store(name, 'readwrite')).delete(key));
  emit('db:change', { store: name, op: 'delete', key });
}

export async function clearStore(name) {
  await wrap((await store(name, 'readwrite')).clear());
  emit('db:change', { store: name, op: 'clear' });
}

/** Escribe varios registros en varios almacenes en una sola transacción. */
export async function putMany(records) {
  const db = await openDB();
  const names = [...new Set(records.map((r) => r.store))];
  if (!names.length) return;
  await new Promise((resolve, reject) => {
    const tx = db.transaction(names, 'readwrite');
    records.forEach((r) => tx.objectStore(r.store).put(r.value));
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
  names.forEach((store) => emit('db:change', { store, op: 'bulk' }));
}

export async function getMeta(key, fallback = null) {
  const r = await get('meta', key);
  return r ? r.value : fallback;
}
export const setMeta = (key, value) => put('meta', { key, value });

export function uid(prefix = '') {
  const rnd = crypto.getRandomValues(new Uint32Array(2));
  return prefix + Date.now().toString(36) + rnd[0].toString(36) + rnd[1].toString(36).slice(0, 4);
}

/** Pide al navegador que no borre los datos automáticamente cuando falte espacio. */
export async function requestPersistence() {
  try {
    if (!navigator.storage?.persist) return null;
    if (await navigator.storage.persisted()) return true;
    return await navigator.storage.persist();
  } catch {
    return null;
  }
}

export async function storageInfo() {
  const out = { persisted: null, usage: null, quota: null };
  try {
    if (navigator.storage?.persisted) out.persisted = await navigator.storage.persisted();
    if (navigator.storage?.estimate) Object.assign(out, await navigator.storage.estimate());
  } catch {
    /* sin datos */
  }
  return out;
}
