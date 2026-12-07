// Composiciones prediseñadas. Coordenadas en % del área útil (dentro de márgenes).
// En las dobles, el % es sobre el ancho total de la doble página.
// Tipos de bloque: title, date, text, drawing, photo, note, divider, map

export const TEMPLATES = [
  {
    id: 'narrativa', double: false,
    name: { es: 'Página narrativa', en: 'Narrative page' },
    desc: { es: 'Casi todo texto. Para días contados con calma.', en: 'Mostly text. For days told at length.' },
    blocks: [
      { type: 'date', x: 0, y: 0, w: 40, h: 4 },
      { type: 'title', x: 0, y: 5, w: 75, h: 7 },
      { type: 'text', x: 0, y: 15, w: 100, h: 74 },
      { type: 'divider', x: 30, y: 92, w: 40, h: 3 },
    ],
  },
  {
    id: 'texto-ilustracion', double: false,
    name: { es: 'Texto con ilustración', en: 'Text with illustration' },
    desc: { es: 'Texto a la izquierda, un dibujo mediano a la derecha.', en: 'Text on the left, a medium drawing on the right.' },
    blocks: [
      { type: 'title', x: 0, y: 0, w: 60, h: 7 },
      { type: 'date', x: 64, y: 1, w: 36, h: 4 },
      { type: 'text', x: 0, y: 10, w: 56, h: 50 },
      { type: 'drawing', x: 60, y: 12, w: 40, h: 42 },
      { type: 'note', x: 60, y: 55, w: 40, h: 5 },
      { type: 'text', x: 0, y: 63, w: 100, h: 34 },
    ],
  },
  {
    id: 'ilustrada', double: false,
    name: { es: 'Página ilustrada', en: 'Illustrated page' },
    desc: { es: 'Un dibujo grande y una o dos frases.', en: 'One big drawing and a sentence or two.' },
    blocks: [
      { type: 'title', x: 15, y: 0, w: 70, h: 7 },
      { type: 'drawing', x: 0, y: 10, w: 100, h: 66 },
      { type: 'note', x: 55, y: 77, w: 45, h: 5 },
      { type: 'text', x: 8, y: 84, w: 84, h: 13 },
    ],
  },
  {
    id: 'recuerdos', double: false,
    name: { es: 'Página de recuerdos', en: 'Keepsake page' },
    desc: { es: 'Fotos, tickets y notas pegadas alrededor de un texto breve.', en: 'Photos, tickets and notes glued around a short text.' },
    blocks: [
      { type: 'title', x: 0, y: 0, w: 70, h: 7 },
      { type: 'photo', x: 0, y: 10, w: 48, h: 30 },
      { type: 'photo', x: 54, y: 16, w: 46, h: 26 },
      { type: 'note', x: 0, y: 42, w: 48, h: 6 },
      { type: 'text', x: 0, y: 51, w: 62, h: 44 },
      { type: 'drawing', x: 66, y: 50, w: 34, h: 26 },
      { type: 'note', x: 66, y: 79, w: 34, h: 8 },
    ],
  },
  {
    id: 'mapa', double: false,
    name: { es: 'Página de mapa', en: 'Map page' },
    desc: { es: 'El recorrido dibujado, con notas sobre cada lugar.', en: 'The route drawn, with notes about each place.' },
    blocks: [
      { type: 'title', x: 0, y: 0, w: 70, h: 7 },
      { type: 'map', x: 0, y: 10, w: 100, h: 55 },
      { type: 'note', x: 0, y: 67, w: 30, h: 7 },
      { type: 'note', x: 35, y: 67, w: 30, h: 7 },
      { type: 'note', x: 70, y: 67, w: 30, h: 7 },
      { type: 'text', x: 0, y: 77, w: 100, h: 20 },
    ],
  },
  {
    id: 'observaciones', double: false,
    name: { es: 'Página de observaciones', en: 'Field notes page' },
    desc: { es: 'Tres dibujos pequeños con su nota, como un cuaderno de campo.', en: 'Three small drawings with notes, like a field notebook.' },
    blocks: [
      { type: 'title', x: 0, y: 0, w: 70, h: 7 },
      { type: 'drawing', x: 0, y: 10, w: 40, h: 22 },
      { type: 'note', x: 44, y: 14, w: 56, h: 14 },
      { type: 'drawing', x: 60, y: 36, w: 40, h: 22 },
      { type: 'note', x: 0, y: 40, w: 56, h: 14 },
      { type: 'drawing', x: 0, y: 62, w: 40, h: 22 },
      { type: 'note', x: 44, y: 66, w: 56, h: 14 },
      { type: 'text', x: 0, y: 87, w: 100, h: 10 },
    ],
  },
  {
    id: 'fotografias', double: false,
    name: { es: 'Página con fotografías', en: 'Photo page' },
    desc: { es: 'Varias fotos con pie y un texto corto.', en: 'Several photos with captions and a short text.' },
    blocks: [
      { type: 'title', x: 0, y: 0, w: 70, h: 7 },
      { type: 'photo', x: 0, y: 10, w: 100, h: 34 },
      { type: 'note', x: 0, y: 45, w: 60, h: 4 },
      { type: 'photo', x: 0, y: 52, w: 48, h: 24 },
      { type: 'photo', x: 52, y: 52, w: 48, h: 24 },
      { type: 'text', x: 0, y: 80, w: 100, h: 17 },
    ],
  },
  {
    id: 'doble', double: true,
    name: { es: 'Doble página (acontecimiento importante)', en: 'Double spread (big event)' },
    desc: { es: 'Texto largo a la izquierda; dibujo grande, foto y notas a la derecha.', en: 'Long text on the left; big drawing, photo and notes on the right.' },
    blocks: [
      { type: 'date', x: 0, y: 0, w: 20, h: 4 },
      { type: 'title', x: 0, y: 5, w: 44, h: 8 },
      { type: 'text', x: 0, y: 16, w: 46, h: 81 },
      { type: 'drawing', x: 54, y: 0, w: 46, h: 52 },
      { type: 'photo', x: 54, y: 56, w: 26, h: 26 },
      { type: 'note', x: 83, y: 58, w: 17, h: 22 },
      { type: 'text', x: 54, y: 86, w: 46, h: 11 },
    ],
  },
  {
    id: 'notas', double: false,
    name: { es: 'Notas rápidas', en: 'Quick notes' },
    desc: { es: 'Varias anotaciones breves y un dibujo en la esquina.', en: 'Several short notes and a corner drawing.' },
    blocks: [
      { type: 'date', x: 0, y: 0, w: 50, h: 5 },
      { type: 'note', x: 0, y: 8, w: 70, h: 10 },
      { type: 'note', x: 0, y: 21, w: 70, h: 10 },
      { type: 'note', x: 0, y: 34, w: 70, h: 10 },
      { type: 'drawing', x: 72, y: 8, w: 28, h: 22 },
      { type: 'divider', x: 0, y: 48, w: 40, h: 3 },
      { type: 'note', x: 0, y: 54, w: 100, h: 10 },
      { type: 'note', x: 0, y: 67, w: 100, h: 10 },
    ],
  },
  {
    id: 'retrato', double: false,
    name: { es: 'Página de una persona o lugar', en: 'Page about a person or place' },
    desc: { es: 'Un retrato o boceto del lugar en el centro, con el texto alrededor.', en: 'A portrait or sketch of the place in the center, with text around it.' },
    blocks: [
      { type: 'title', x: 20, y: 0, w: 60, h: 7 },
      { type: 'drawing', x: 22, y: 10, w: 56, h: 40 },
      { type: 'note', x: 0, y: 14, w: 20, h: 18 },
      { type: 'note', x: 80, y: 30, w: 20, h: 16 },
      { type: 'text', x: 0, y: 54, w: 100, h: 43 },
    ],
  },
];

export const PAGE_SIZES = [
  { id: 'A6', w: 105, h: 148 },
  { id: 'B6', w: 125, h: 176 },
  { id: 'A5', w: 148, h: 210 },
  { id: 'B5', w: 176, h: 250 },
  { id: 'A4', w: 210, h: 297 },
  { id: 'half-letter', w: 140, h: 216 },
  { id: 'pocket', w: 90, h: 140 },
];

export const BLOCK_TYPES = ['title', 'date', 'text', 'drawing', 'photo', 'note', 'divider', 'map'];

export const templateById = (id) => TEMPLATES.find((x) => x.id === id) || TEMPLATES[0];
