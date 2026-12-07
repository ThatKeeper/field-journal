// Sugerencias de dibujo a partir de una entrada, sin IA.
// Distingue entre lo que TÚ mencionaste (basis: 'yours') y sugerencias simbólicas
// (basis: 'symbolic'). Nunca describe cómo era algo: solo propone qué dibujar.
import { t } from '../i18n/i18n.js';
import { normalize } from '../entries/entries-store.js';

// [raíces de palabra (es/en, sin tildes)] → sugerencias {key, ex (ejercicio de dibujo relacionado)}
const RULES = [
  { k: ['parque', 'park', 'plaza'], s: [{ key: 'tree', ex: 'arbol' }, { key: 'bench', ex: 'mesa' }, { key: 'landscape', ex: 'paisaje' }] },
  { k: ['cafe', 'cafeteria', 'coffee', 'te ', 'tea'], s: [{ key: 'cup', ex: 'taza' }] },
  { k: ['restaurante', 'restaurant', 'cena', 'almuerzo', 'comida', 'comimos', 'comi ', 'dinner', 'lunch', 'meal', 'ate '], s: [{ key: 'dish', ex: 'pan' }, { key: 'table', ex: 'mesa' }, { key: 'facade', ex: 'cabana' }] },
  { k: ['pan', 'bread', 'panaderia', 'bakery'], s: [{ key: 'bread', ex: 'pan' }] },
  { k: ['playa', 'mar ', 'beach', 'sea ', 'ocean', 'oceano', 'costa', 'coast'], s: [{ key: 'horizon', ex: 'paisaje' }, { key: 'shell', ex: 'circulos' }] },
  { k: ['montana', 'sierra', 'cerro', 'mountain', 'hill', 'hike', 'senderismo', 'excursion'], s: [{ key: 'mountains', ex: 'montanas' }, { key: 'path', ex: 'profundidad' }] },
  { k: ['rio', 'lago', 'river', 'lake', 'arroyo', 'stream'], s: [{ key: 'riverbank', ex: 'paisaje' }, { key: 'stone', ex: 'circulos' }, { key: 'fish', ex: 'pez' }] },
  { k: ['perro', 'perra', 'dog', 'puppy', 'cachorro'], s: [{ key: 'dog', ex: 'perro' }] },
  { k: ['gato', 'gata', 'cat ', 'cats', 'kitten'], s: [{ key: 'cat', ex: 'gato' }] },
  { k: ['caballo', 'yegua', 'horse', 'mare', 'pony'], s: [{ key: 'horse', ex: 'caballo' }] },
  { k: ['pajaro', 'ave ', 'aves', 'bird', 'paloma', 'pigeon', 'gorrion', 'sparrow'], s: [{ key: 'bird', ex: 'ave' }] },
  { k: ['arbol', 'bosque', 'tree', 'forest', 'woods'], s: [{ key: 'tree', ex: 'arbol' }] },
  { k: ['flor', 'jardin', 'flower', 'garden', 'planta', 'plant'], s: [{ key: 'flower', ex: 'flor' }, { key: 'leaf', ex: 'hoja' }] },
  { k: ['lluvia', 'llovio', 'llover', 'rain', 'tormenta', 'storm', 'nublado', 'cloud'], s: [{ key: 'clouds', ex: 'nubes' }, { key: 'umbrella', ex: 'lineas' }] },
  { k: ['libro', 'biblioteca', 'leer', 'lei ', 'book', 'library', 'read '], s: [{ key: 'book', ex: 'libro' }] },
  { k: ['universidad', 'facultad', 'clase', 'escuela', 'colegio', 'examen', 'university', 'college', 'class', 'school', 'exam'], s: [{ key: 'building', ex: 'cabana' }, { key: 'notebook', ex: 'libro' }, { key: 'desk', ex: 'mesa' }] },
  { k: ['trabajo', 'oficina', 'work', 'office', 'reunion', 'meeting'], s: [{ key: 'desk', ex: 'mesa' }, { key: 'cup', ex: 'taza' }] },
  { k: ['tren', 'autobus', 'bus ', 'metro', 'train', 'subway', 'estacion', 'station'], s: [{ key: 'ticket', ex: 'decorativos' }, { key: 'vehicle', ex: 'bici' }] },
  { k: ['coche', 'auto ', 'carro', 'car ', 'conduje', 'drove'], s: [{ key: 'car', ex: 'bici' }] },
  { k: ['bici', 'bicicleta', 'bike', 'bicycle'], s: [{ key: 'bike', ex: 'bici' }] },
  { k: ['casa', 'hogar', 'home', 'house', 'ventana', 'window'], s: [{ key: 'window', ex: 'cabana' }] },
  { k: ['viaje', 'viajamos', 'trip', 'travel', 'ruta', 'route', 'camino', 'road'], s: [{ key: 'map', ex: 'mapa' }, { key: 'ticket', ex: 'decorativos' }] },
  { k: ['cumpleanos', 'birthday', 'pastel', 'cake', 'tarta'], s: [{ key: 'cake', ex: 'cilindro' }] },
  { k: ['musica', 'concierto', 'cancion', 'guitarra', 'music', 'concert', 'song', 'guitar'], s: [{ key: 'instrument', ex: 'cilindro' }, { key: 'ticket', ex: 'decorativos' }] },
  { k: ['pelicula', 'cine', 'movie', 'film', 'cinema'], s: [{ key: 'ticket', ex: 'decorativos' }] },
  { k: ['hoguera', 'fogata', 'fuego', 'campfire', 'fire', 'acampar', 'camping'], s: [{ key: 'campfire', ex: 'escena' }, { key: 'lantern', ex: 'farol' }] },
  { k: ['noche', 'estrellas', 'luna', 'night', 'stars', 'moon'], s: [{ key: 'moon', ex: 'circulos' }] },
  { k: ['nieve', 'nevo', 'snow'], s: [{ key: 'snowy', ex: 'montanas' }] },
  { k: ['fruta', 'manzana', 'naranja', 'fruit', 'apple', 'orange', 'mercado', 'market'], s: [{ key: 'fruit', ex: 'circulos' }] },
  { k: ['zapato', 'zapatos', 'shoes', 'boots', 'botas'], s: [{ key: 'shoes', ex: 'cubo' }] },
];

const SYMBOLIC_BY_CATEGORY = {
  cotidiana: ['cup', 'window'], personas: ['objectOfPerson'], amistades: ['meetingPlace', 'objectOfPerson'], familia: ['window', 'objectOfPerson'],
  estudios: ['book', 'desk'], trabajo: ['desk', 'cup'], viajes: ['map', 'ticket'], experiencias: ['landscape'], reflexiones: ['lantern', 'path'],
  recuerdos: ['oldObject'], otros: ['landscape'],
};
const EX_FOR = { cup: 'taza', window: 'cabana', book: 'libro', desk: 'mesa', map: 'mapa', ticket: 'decorativos', landscape: 'paisaje', lantern: 'farol', path: 'profundidad', oldObject: 'farol', meetingPlace: 'paisaje', objectOfPerson: 'cubo', portrait: 'rostro', place: 'paisaje' };

export function entryText(entry) {
  const f = entry.raw?.fields || {};
  return [entry.title, entry.body, entry.raw?.free, ...Object.values(f), entry.location, entry.notes].filter(Boolean).join(' ');
}

/** [{ text, basis:'yours'|'symbolic', ex, why }] */
export function suggestDrawings(entry) {
  const text = ' ' + normalize(entryText(entry)).replace(/[^\p{L}\p{N}]+/gu, ' ') + ' ';
  const out = [];
  const seen = new Set();
  const add = (key, basis, why, ex) => {
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ key, text: t(`ideas.items.${key}`), basis, why, ex: ex || EX_FOR[key] });
  };

  for (const rule of RULES) {
    const hit = rule.k.find((w) => text.includes(' ' + w.trim()));
    if (hit) rule.s.forEach((s) => add(s.key, 'yours', t('ideas.becauseWord', { word: hit.trim() }), s.ex));
  }
  if (entry.location) add('place', 'yours', t('ideas.becausePlace', { place: entry.location }), 'paisaje');
  (entry.people || []).slice(0, 2).forEach((p) => {
    out.push({ key: `portrait-${p}`, text: t('ideas.portraitOf', { name: p }), basis: 'yours', why: t('ideas.becausePerson'), ex: 'rostro' });
  });

  // Simbólicas: siempre al menos dos opciones, marcadas como tales
  const symbolic = SYMBOLIC_BY_CATEGORY[entry.category] || ['landscape', 'cup'];
  for (const key of symbolic) if (out.filter((x) => x.basis === 'symbolic').length < 2) add(key, 'symbolic', t('ideas.becauseCategory'));
  if (out.filter((x) => x.basis === 'symbolic').length < 2) add('lantern', 'symbolic', t('ideas.generic'));
  return out;
}
