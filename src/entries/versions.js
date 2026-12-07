// Instantáneas de texto antes de reemplazarlo (p. ej. al regenerar con el asistente).
import * as db from '../storage/db.js';

export async function snapshotVersion(entryId, title, body, source = 'manual') {
  if (!body && !title) return;
  const exists = await db.get('entries', entryId);
  if (!exists) return; // entradas nuevas: aún no hay historial que proteger en la base de datos
  await db.put('versions', { id: db.uid('v-'), entryId, at: Date.now(), source, title, body });
}
