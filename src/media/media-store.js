// Fotos, dibujos y archivos. Las imágenes se reducen antes de guardarse:
// máx. 1600 px por lado (calidad 0,82) + miniatura de 360 px.
import * as db from '../storage/db.js';

export const MEDIA_KINDS = ['photo', 'drawing', 'scan', 'page', 'reference', 'document'];
const MAX_SIDE = 1600;
const THUMB_SIDE = 360;
const MAX_DOC_BYTES = 15 * 1024 * 1024;

const urlCache = new Map(); // id -> { full, thumb }

async function loadBitmap(file) {
  if ('createImageBitmap' in window) {
    try {
      return await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch {
      /* algunos formatos no: usamos <img> */
    }
  }
  return await new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('imagen no válida'));
    };
    img.src = url;
  });
}

function canvasBlob(canvas, type, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

async function scaleTo(bitmap, maxSide, type, quality, background) {
  const w0 = bitmap.width;
  const h0 = bitmap.height;
  const scale = Math.min(1, maxSide / Math.max(w0, h0));
  const w = Math.max(1, Math.round(w0 * scale));
  const h = Math.max(1, Math.round(h0 * scale));
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, 0, 0, w, h);
  let blob = await canvasBlob(c, type, quality);
  if (!blob || (type === 'image/webp' && blob.type !== 'image/webp')) blob = await canvasBlob(c, 'image/jpeg', quality);
  return { blob, width: w, height: h };
}

/** Convierte un archivo de imagen en {blob, thumb, width, height} optimizados. */
export async function processImage(file, { keepTransparency = false } = {}) {
  const bitmap = await loadBitmap(file);
  const type = keepTransparency ? 'image/png' : 'image/webp';
  const bg = keepTransparency ? null : '#ffffff';
  const full = await scaleTo(bitmap, MAX_SIDE, type, 0.82, bg);
  const thumb = await scaleTo(bitmap, THUMB_SIDE, 'image/webp', 0.75, keepTransparency ? null : bg);
  bitmap.close?.();
  // Si el original ya era pequeño y ligero, no lo empeoramos.
  if (!keepTransparency && file.size < full.blob.size && /jpe?g|webp/.test(file.type) && Math.max(full.width, full.height) < MAX_SIDE) {
    full.blob = file;
  }
  return { blob: full.blob, thumb: thumb.blob, width: full.width, height: full.height };
}

/** Guarda un archivo (imagen o documento) asociado a una entrada (o suelto). */
export async function addMedia(file, { entryId = null, kind = 'photo', caption = '' } = {}) {
  const isImage = file.type.startsWith('image/');
  const record = {
    id: db.uid('m-'),
    entryId,
    kind: isImage ? kind : 'document',
    caption,
    name: file.name || '',
    createdAt: Date.now(),
  };
  if (isImage) {
    Object.assign(record, await processImage(file, { keepTransparency: kind === 'drawing' }));
    record.mime = record.blob.type;
  } else {
    if (file.size > MAX_DOC_BYTES) throw new Error('too-large');
    record.blob = file;
    record.mime = file.type || 'application/octet-stream';
  }
  await db.put('media', record);
  return record;
}

/** Guarda un dibujo hecho en el lienzo (Blob PNG). */
export async function addDrawingBlob(blob, opts = {}) {
  const file = new File([blob], 'dibujo.png', { type: 'image/png' });
  return addMedia(file, { ...opts, kind: 'drawing' });
}

export const getMedia = (id) => db.get('media', id);
export const listMediaForEntry = (entryId) => db.getAllByIndex('media', 'entryId', entryId);
export const listAllMedia = () => db.getAll('media');

export async function updateMedia(id, fields) {
  const m = await getMedia(id);
  if (!m) return null;
  const v = { ...m, ...fields };
  await db.put('media', v);
  return v;
}

export async function removeMedia(id) {
  revoke(id);
  await db.del('media', id);
}

export async function removeMediaForEntry(entryId) {
  for (const m of await listMediaForEntry(entryId)) await removeMedia(m.id);
}

/** URL de objeto (cacheada) para mostrar una imagen. */
export async function mediaUrl(id, { thumb = false } = {}) {
  let c = urlCache.get(id);
  if (!c) {
    const m = await getMedia(id);
    if (!m) return null;
    c = {
      full: URL.createObjectURL(m.blob),
      thumb: m.thumb ? URL.createObjectURL(m.thumb) : null,
      meta: { width: m.width, height: m.height, kind: m.kind, caption: m.caption, name: m.name, mime: m.mime },
    };
    urlCache.set(id, c);
  }
  return thumb ? c.thumb || c.full : c.full;
}

export async function mediaInfo(id) {
  await mediaUrl(id);
  return urlCache.get(id) || null;
}

function revoke(id) {
  const c = urlCache.get(id);
  if (!c) return;
  URL.revokeObjectURL(c.full);
  if (c.thumb) URL.revokeObjectURL(c.thumb);
  urlCache.delete(id);
}

export function revokeAll() {
  [...urlCache.keys()].forEach(revoke);
}
