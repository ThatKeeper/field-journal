// SOLO DESARROLLO: entradas de ejemplo para revisar el diseño del libro.
// Se cargan con #/diario?muestra=1 y Vite las excluye del build de producción.
import { getLang } from '../i18n/i18n.js';
import { landscape, sprig } from '../art/sketches.js';

const toDataUrl = (svg, w, h) =>
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    svg
      .replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `)
      .replace(/ filter="url\(#pencil\)"/, '')
      .replaceAll('currentColor', '#3a3128'),
  );

const ES = [
  {
    id: 's1', date: '2026-11-24', title: 'Martes cualquiera', category: 'cotidiana', mood: 'cansado',
    body: 'Fui a comprar pan y había cola hasta la puerta. Una señora delante de mí contaba monedas como si le fuera la vida en ello. No me quejé. Tampoco tenía prisa, para ser honesto.\n\nVolví a casa con el pan todavía tibio. Eso compensó la espera.',
    tags: ['rutina'],
  },
  {
    id: 's2', date: '2026-12-01', title: 'Una tarde entre amigos', category: 'amistades', location: 'la cafetería de la esquina', people: ['Tomás'], mood: 'contento',
    body: 'Salí de la universidad con la cabeza hecha un nudo. Día largo, de esos en que uno sólo quiere llegar y tirarse en la cama. Pero en la parada me encontré con Tomás, al que no veía desde hace meses.\n\nTerminamos en la cafetería de la esquina. Él pidió lo de siempre, yo un café que se me enfrió porque no paraba de hablar. Me contó en qué anda metido, yo le conté lo mío, y en algún momento nos acordamos de cosas que creía olvidadas.\n\nNo sé bien qué tiene hablar con alguien que te conoció antes. Te recuerda quién eras, para bien y para mal.\n\nCuando salimos ya era de noche. Caminé de vuelta sin prisa. El día pesado seguía ahí, pero pesaba menos.',
    media: [{ kind: 'drawing', src: toDataUrl(landscape, 400, 140), width: 400, height: 140, caption: 'Camino de vuelta' }],
    tags: ['amigos', 'universidad'],
  },
  {
    id: 's3', date: '2026-12-04', title: 'El río', category: 'experiencias', location: 'el río, a las afueras', mood: 'tranquilo',
    body: 'Salí temprano, antes de que el sol terminara de levantarse. El camino estaba húmedo y olía a tierra mojada, a hojas que llevan días en el suelo.\n\nNo había nadie. Me senté en una piedra junto al agua y me quedé ahí más tiempo del que pensaba. Un pájaro, no sé de qué tipo, iba y venía entre las ramas de la orilla de enfrente. Intenté dibujarlo. No quedó parecido, pero quedó algo.\n\nPensé en las cosas que tengo pendientes. Son varias. Ninguna se arregló mirando el río, claro, pero al menos dejaron de hacer tanto ruido durante un rato.\n\nDe regreso me crucé con un hombre paseando a un perro viejo. Nos saludamos con la cabeza. A veces con eso alcanza.\n\nLlegué con los zapatos llenos de barro y la mañana todavía por delante. No está mal para un jueves.\n\nApunto esto para no olvidarlo: la luz entre los árboles a esa hora tiene un color que no sé nombrar. Algo entre amarillo y gris. Tendré que volver para encontrarle palabra.',
    media: [{ kind: 'drawing', src: toDataUrl(sprig, 240, 120), width: 240, height: 120, caption: 'Rama de la orilla' }],
    tags: ['naturaleza'],
    favorite: true,
  },
];

const EN = [
  {
    id: 's1', date: '2026-11-24', title: 'Any old Tuesday', mood: 'tired',
    body: "Went to buy bread and the line ran to the door. A woman ahead of me counted coins like her life depended on it. I didn't complain. Wasn't in a hurry either, truth be told.\n\nCame home with the bread still warm. Made up for the wait.",
    tags: ['routine'],
  },
  {
    id: 's2', date: '2026-12-01', title: 'An afternoon among friends', location: 'the corner café', people: ['Tom'], mood: 'glad',
    body: "Left the university with my head in a knot. Long day, the kind where you just want to get home and fall into bed. But at the bus stop I ran into Tom, who I hadn't seen in months.\n\nWe ended up at the corner café. He ordered the usual; I got a coffee that went cold because I wouldn't stop talking. He told me what he's been up to, I told him mine, and at some point we remembered things I thought were long gone.\n\nNot sure what it is about talking to someone who knew you before. Reminds you who you were, for better and worse.\n\nIt was dark when we left. I walked back slow. The heavy day was still there, but it weighed less.",
    media: [{ kind: 'drawing', src: toDataUrl(landscape, 400, 140), width: 400, height: 140, caption: 'Walk back' }],
    tags: ['friends', 'university'],
  },
  {
    id: 's3', date: '2026-12-04', title: 'The river', location: 'the river, out past town', mood: 'calm',
    body: "Went out early, before the sun had finished getting up. The path was damp and smelled of wet earth, of leaves that have been on the ground for days.\n\nNobody around. I sat on a rock by the water and stayed longer than I meant to. A bird, couldn't tell you what kind, kept coming and going in the branches on the far bank. Tried to draw it. Didn't look much like it, but it's something.\n\nThought about the things I've got pending. There are a few. None got fixed by staring at a river, of course, but they stopped making so much noise for a while.\n\nOn the way back I passed a man walking an old dog. We nodded. Sometimes that's enough.\n\nGot home with mud on my shoes and the whole morning still ahead. Not bad for a Thursday.\n\nWriting this down so I don't forget: the light between the trees at that hour is a color I can't name. Something between yellow and grey. I'll have to go back and find the word.",
    media: [{ kind: 'drawing', src: toDataUrl(sprig, 240, 120), width: 240, height: 120, caption: 'Branch on the bank' }],
    tags: ['nature'],
    favorite: true,
  },
];

export function sampleEntries() {
  return structuredClone(getLang() === 'en' ? EN : ES);
}
