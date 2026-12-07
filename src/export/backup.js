// Copias de seguridad: exportar / importar todo el diario en un único archivo JSON.
// Las imágenes y documentos viajan dentro en base64. El archivo es legible y portátil.
import * as db from '../storage/db.js';
import { getSettings, setSetting } from '../settings/settings.js';
import { downloadBlob } from './print.js';

export const BACKUP_FORMAT = 'diario-de-campo-backup';
export const BACKUP_VERSION = 1;
const DATA_STORES = ['entries', 'versions', 'media', 'layouts', 'progress', 'categories', 'drafts'];

const blobToB64 = (blob) =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1] || '');
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });

function b64ToBlob(b64, type) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: type || 'application/octet-stream' });
}

async function serializeMedia(m) {
  const out = { ...m };
  for (const k of ['blob', 'thumb']) {
    if (m[k] instanceof Blob) out[k] = { $blob: await blobToB64(m[k]), type: m[k].type };
  }
  return out;
}
function deserializeMedia(m) {
  const out = { ...m };
  for (const k of ['blob', 'thumb']) if (m[k]?.$blob != null) out[k] = b64ToBlob(m[k].$blob, m[k].type);
  return out;
}

const PUBLIC_SETTINGS = ['lang', 'ownerName', 'animations', 'showCover', 'fontScale', 'entryFont', 'paperTexture', 'defaultLength', 'defaultInstructions', 'backupReminderDays'];

/** Exporta todo (o solo ciertas entradas). Nunca incluye claves ni tokens del asistente. */
export async function buildBackup({ entryIds = null } = {}) {
  const data = {};
  for (const s of DATA_STORES) data[s] = await db.getAll(s);
  if (entryIds) {
    const set = new Set(entryIds);
    data.entries = data.entries.filter((e) => set.has(e.id));
    data.versions = data.versions.filter((v) => set.has(v.entryId));
    data.drafts = [];
    const mediaIds = new Set(data.entries.flatMap((e) => [...(e.mediaIds || []), ...(e.physical?.photoIds || [])]));
    const layoutIds = new Set(data.entries.map((e) => e.physical?.layoutId).filter(Boolean));
    data.layouts = data.layouts.filter((l) => layoutIds.has(l.id) || set.has(l.entryId));
    data.layouts.forEach((l) => l.blocks?.forEach((b) => b.mediaId && mediaIds.add(b.mediaId)));
    data.media = data.media.filter((m) => mediaIds.has(m.id) || set.has(m.entryId));
    data.progress = [];
  }
  data.media = await Promise.all(data.media.map(serializeMedia));
  const s = getSettings();
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    schema: db.DB_VERSION,
    exportedAt: new Date().toISOString(),
    partial: !!entryIds,
    settings: Object.fromEntries(PUBLIC_SETTINGS.map((k) => [k, s[k]])),
    data,
  };
}

export async function downloadBackup(opts = {}) {
  const backup = await buildBackup(opts);
  const blob = new Blob([JSON.stringify(backup)], { type: 'application/json' });
  const stamp = new Date().toISOString().slice(0, 10);
  downloadBlob(blob, opts.filename || `diario-de-campo-${stamp}.json`);
  if (!opts.entryIds) setSetting('lastBackupAt', Date.now());
  return { size: blob.size, entries: backup.data.entries.length, media: backup.data.media.length };
}

/** Lee y valida un archivo. Lanza Error con code si no es válido. */
export async function readBackupFile(file) {
  let obj;
  try {
    obj = JSON.parse(await file.text());
  } catch {
    throw Object.assign(new Error('invalid-json'), { code: 'invalid-json' });
  }
  if (obj?.format !== BACKUP_FORMAT || typeof obj.data !== 'object') throw Object.assign(new Error('not-backup'), { code: 'not-backup' });
  if (obj.version > BACKUP_VERSION) throw Object.assign(new Error('too-new'), { code: 'too-new' });
  for (const s of DATA_STORES) {
    const list = obj.data[s] ?? [];
    if (!Array.isArray(list) || list.some((r) => !r || typeof r.id !== 'string')) throw Object.assign(new Error('corrupt'), { code: 'corrupt', store: s });
    obj.data[s] = list;
  }
  return {
    backup: obj,
    summary: { entries: obj.data.entries.length, media: obj.data.media.length, layouts: obj.data.layouts.length, exportedAt: obj.exportedAt, partial: !!obj.partial },
  };
}

/**
 * Importa una copia.
 * mode 'merge': añade lo nuevo; si un registro existe, se queda el más reciente (updatedAt).
 * mode 'replace': borra los datos actuales y restaura la copia (pide confirmación fuera).
 */
export async function importBackup(backup, { mode = 'merge', applySettings = false } = {}) {
  const stats = { added: 0, updated: 0, kept: 0 };
  if (mode === 'replace') for (const s of DATA_STORES) await db.clearStore(s);
  const records = [];
  for (const s of DATA_STORES) {
    for (const raw of backup.data[s]) {
      const value = s === 'media' ? deserializeMedia(raw) : raw;
      if (mode === 'merge') {
        const cur = await db.get(s, value.id);
        if (cur) {
          if ((value.updatedAt || 0) > (cur.updatedAt || 0)) stats.updated++;
          else {
            stats.kept++;
            continue;
          }
        } else stats.added++;
      } else stats.added++;
      records.push({ store: s, value });
    }
  }
  // Por tandas para no crear una transacción enorme con muchas imágenes
  for (let i = 0; i < records.length; i += 50) await db.putMany(records.slice(i, i + 50));
  if (applySettings && backup.settings) for (const [k, v] of Object.entries(backup.settings)) if (PUBLIC_SETTINGS.includes(k)) setSetting(k, v);
  return stats;
}

/** ¿Toca recordar una copia? */
export async function backupDue() {
  const s = getSettings();
  if (!s.backupReminderDays) return false;
  const entries = await db.getAll('entries');
  if (!entries.length) return false;
  // Sin copia previa se cuenta desde la entrada más antigua: no se avisa el primer día.
  const since = s.lastBackupAt || Math.min(...entries.map((e) => e.createdAt || Date.now()));
  return Date.now() - since > s.backupReminderDays * 86400000;
}

/** Borra todos los datos del diario (no las preferencias). */
export async function wipeAll() {
  for (const s of db.STORES) await db.clearStore(s);
}
