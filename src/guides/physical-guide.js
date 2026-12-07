// Guía para pasar una entrada al cuaderno de papel, calculada en el navegador.
// Se basa SOLO en los datos de la entrada; lo que es sugerencia creativa se marca.
import { t, formatDate } from '../i18n/i18n.js';
import { suggestDrawings, entryText } from './drawing-ideas.js';
import { normalize } from '../entries/entries-store.js';

const SPECIAL = ['cumpleanos', 'boda', 'graduacion', 'nacimiento', 'aniversario', 'mudanza', 'despedida', 'viaje', 'birthday', 'wedding', 'graduation', 'anniversary', 'moved', 'farewell', 'trip', 'funeral', 'nacio', 'born'];
const NATURE = ['arbol', 'bosque', 'rio', 'lago', 'montana', 'pajaro', 'flor', 'tree', 'forest', 'river', 'lake', 'mountain', 'bird', 'flower', 'campo', 'field'];
const ROUTE = ['viaje', 'ruta', 'camino', 'caminamos', 'recorrido', 'trip', 'route', 'road', 'walked', 'hike', 'excursion'];

const words = (s) => (s || '').trim().split(/\s+/).filter(Boolean).length;
const clip = (s, n = 14) => {
  const w = s.trim().split(/\s+/);
  return w.length > n ? w.slice(0, n).join(' ') + '…' : s.trim();
};
const sentences = (s) => (s || '').split(/(?<=[.!?…])\s+/).map((x) => x.trim()).filter((x) => x.length > 3);

/**
 * entry → guía (objeto de textos editables)
 * opts.media: [{kind, caption}] ; opts.avoidTemplate: id de la plantilla usada en la entrada anterior
 */
export function buildGuide(entry, { media = [], avoidTemplate = null } = {}) {
  const body = entry.body || entry.raw?.free || Object.values(entry.raw?.fields || {}).join('\n\n');
  const paragraphs = body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const wc = words(body);
  const text = ' ' + normalize(entryText(entry)) + ' ';
  const has = (list) => list.some((w) => text.includes(w));
  const photos = media.filter((m) => ['photo', 'scan'].includes(m.kind));
  const drawingsAttached = media.filter((m) => m.kind === 'drawing');
  const people = entry.people || [];

  // Importancia
  let score = 0;
  if (entry.favorite) score += 2;
  if (['viajes', 'experiencias', 'familia', 'recuerdos'].includes(entry.category)) score += 1;
  if (wc > 350) score += 1;
  if (photos.length >= 2) score += 1;
  if (people.length >= 2) score += 1;
  if (has(SPECIAL)) score += 2;
  const pages = score >= 4 ? 2 : 1;

  // Extensión
  let lengthKey;
  if (wc < 60) lengthKey = 'lines';
  else if (wc < 200) lengthKey = 'half';
  else if (wc < 420 || pages === 2) lengthKey = 'page';
  else lengthKey = 'pageSummarize';

  // Qué desarrollar / resumir
  const scored = paragraphs.map((p, i) => {
    let s = words(p) / 40;
    if (people.some((n) => p.includes(n))) s += 2;
    if (entry.location && p.toLowerCase().includes(entry.location.toLowerCase())) s += 1;
    if (/[«"“]/.test(p)) s += 1;
    if (i === paragraphs.length - 1 && paragraphs.length > 1) s += 0.5;
    return { p, s, i };
  });
  const byScore = [...scored].sort((a, b) => b.s - a.s);
  const developN = paragraphs.length <= 2 ? paragraphs.length : Math.min(3, Math.ceil(paragraphs.length / 2));
  const develop = byScore.slice(0, developN).sort((a, b) => a.i - b.i).map((x) => `«${clip(x.p)}»`);
  const summarize = paragraphs.length > 3 ? byScore.slice(developN).sort((a, b) => a.i - b.i).map((x) => `«${clip(x.p, 10)}»`) : [];

  // Detalles que destacar: lo que tú marcaste + frases con nombres, cifras o citas
  const highlight = [];
  const f = entry.raw?.fields || {};
  if (f.detail) highlight.push(t('guide.yourDetail', { text: clip(f.detail, 20) }));
  if (f.dontForget) highlight.push(t('guide.yourDontForget', { text: clip(f.dontForget, 20) }));
  for (const s of sentences(body)) {
    if (highlight.length >= 4) break;
    if (/\d/.test(s) || /[«"“]/.test(s) || people.some((n) => s.includes(n))) highlight.push(`«${clip(s, 18)}»`);
  }
  if (!highlight.length && sentences(body).length) highlight.push(`«${clip(sentences(body).sort((a, b) => a.length - b.length)[0], 18)}»`);

  // Dibujos
  const ideas = suggestDrawings(entry);
  const drawings = ideas.slice(0, 4).map((d) => `${d.text} — ${d.basis === 'yours' ? t('guide.basisYours') : t('guide.basisSymbolic')}`);
  if (drawingsAttached.length) drawings.unshift(t('guide.copyYourDrawing', { n: drawingsAttached.length }));

  // Fotografías
  const photoTips = photos.length
    ? photos.slice(0, 3).map((p, i) => (p.caption ? t('guide.usePhotoCaption', { caption: p.caption }) : t('guide.usePhotoN', { n: i + 1 })))
    : [t('guide.noPhotos')];

  // Anotaciones secundarias (solo con datos tuyos)
  const notes = [];
  if (entry.location) notes.push(t('guide.noteLocation', { place: entry.location }));
  if (entry.mood) notes.push(t('guide.noteMood', { mood: entry.mood }));
  if (people.length) notes.push(t('guide.notePeople', { people: people.join(', ') }));
  const short = sentences(body).filter((s) => words(s) <= 10).sort((a, b) => a.length - b.length)[0];
  if (short) notes.push(t('guide.noteQuote', { text: short }));
  if (!notes.length) notes.push(t('guide.noteDate'));

  // Distribución
  let template;
  const candidates = [];
  if (pages === 2) candidates.push('doble');
  if (photos.length >= 2) candidates.push('fotografias');
  if (has(ROUTE) && (entry.category === 'viajes' || wc > 120)) candidates.push('mapa');
  if (people.length === 1 && ['personas', 'familia', 'amistades'].includes(entry.category)) candidates.push('retrato');
  if (entry.category === 'recuerdos' || (photos.length === 1 && wc < 250)) candidates.push('recuerdos');
  if (has(NATURE) && wc < 220) candidates.push('observaciones');
  if (wc < 60) candidates.push('notas');
  if (wc < 120 && ideas.some((i) => i.basis === 'yours')) candidates.push('ilustrada');
  if (wc >= 120 && ideas.some((i) => i.basis === 'yours')) candidates.push('texto-ilustracion');
  candidates.push(wc > 300 ? 'narrativa' : 'texto-ilustracion', 'narrativa');
  template = candidates.find((c) => c !== avoidTemplate) || candidates[0];

  // Materiales
  const materials = [t('guide.mat.pencil'), t('guide.mat.eraser'), t('guide.mat.pen')];
  if (ideas.length) materials.push(t('guide.mat.soft'));
  if (photos.length) materials.push(t('guide.mat.glue'));
  if (has(NATURE)) materials.push(t('guide.mat.colors'));
  if (template === 'mapa') materials.push(t('guide.mat.ruler'));

  return {
    generatedAt: Date.now(),
    source: 'local',
    title: entry.title || suggestTitle(entry),
    date: formatDate(entry.date, { day: 'numeric', month: 'long', year: 'numeric' }),
    length: t(`guide.length.${lengthKey}`, { words: wc }),
    pages: String(pages),
    develop: develop.join('\n') || t('guide.developAll'),
    highlight: highlight.join('\n'),
    summarize: summarize.join('\n') || t('guide.nothingToSummarize'),
    drawings: drawings.join('\n'),
    photos: photoTips.join('\n'),
    notes: notes.join('\n'),
    template,
    layout: t(`guide.layout.${template}`),
    materials: materials.join(', '),
  };
}

function suggestTitle(entry) {
  if (entry.location) return entry.location.charAt(0).toUpperCase() + entry.location.slice(1);
  if (entry.people?.length) return entry.people.join(` ${t('guide.and')} `);
  return formatDate(entry.date, { weekday: 'long', day: 'numeric', month: 'long' });
}

export const GUIDE_FIELDS = ['title', 'date', 'length', 'pages', 'develop', 'highlight', 'summarize', 'drawings', 'photos', 'notes', 'layout', 'materials'];
