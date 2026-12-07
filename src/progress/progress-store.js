// Progreso: ejercicios hechos, materiales que tienes, retos completados.
// Registro sencillo, sin puntos ni recompensas.
import * as db from '../storage/db.js';

export const progressId = (kind, id) => `${kind}:${id}`;

export async function getProgressMap(kind) {
  const all = await db.getAll('progress');
  return new Map(all.filter((r) => !kind || r.kind === kind).map((r) => [r.id, r]));
}

export async function setDone(kind, id, done, extra = {}) {
  const key = progressId(kind, id);
  if (done) await db.put('progress', { id: key, kind, ref: id, doneAt: Date.now(), ...extra });
  else await db.del('progress', key);
}

export async function isDone(kind, id) {
  return !!(await db.get('progress', progressId(kind, id)));
}
