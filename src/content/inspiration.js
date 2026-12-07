// Inspiración: cómo está construido el diario de Arthur Morgan y qué se puede adaptar.
// Análisis propio basado en la observación del diario del juego; sin reproducir sus páginas.
// Los esquemas son diagramas originales de distribución (x, y, w, h en % de la página).

export const INSPIRATION_CHAPTERS = [
  {
    id: 'organizacion',
    title: { es: 'Organización de las páginas', en: 'How the pages are organized' },
    blocks: [
      { p: { es: 'El diario de Arthur avanza de forma continua: las entradas empiezan donde terminó la anterior, sin respetar páginas nuevas. Eso le da el aspecto de un cuaderno usado de verdad y no de un álbum planificado. Las entradas siguen el orden de la historia, pero no llevan una fecha exacta en cada una: el tiempo se intuye por lo que se cuenta.', en: "Arthur's journal flows continuously: entries start where the last one ended, without waiting for a fresh page. That gives it the look of a notebook truly used rather than a planned album. Entries follow the story's order, but they don't each carry an exact date: time is sensed through what is told." } },
      { adapt: { es: ['No empieces cada entrada en página nueva salvo para días importantes.', 'Pon la fecha de forma discreta (en una esquina o junto al título), no como encabezado formal.', 'Deja que algunas páginas queden más llenas que otras.'], en: ['Don\'t start every entry on a new page except for important days.', 'Place the date discreetly (in a corner or next to the title), not as a formal header.', 'Let some pages be fuller than others.'] } },
      { diagram: [{ k: 'title', x: 10, y: 6, w: 50, h: 6 }, { k: 'text', x: 10, y: 15, w: 80, h: 32 }, { k: 'sep', x: 30, y: 50, w: 40, h: 2 }, { k: 'title', x: 10, y: 56, w: 40, h: 5 }, { k: 'text', x: 10, y: 63, w: 80, h: 28 }] },
    ],
  },
  {
    id: 'texto-dibujo',
    title: { es: 'Texto y dibujos juntos', en: 'Text and drawings together' },
    blocks: [
      { p: { es: 'Los dibujos no están en recuadros separados: ocupan un hueco de la página y el texto los rodea o se coloca al lado. A veces un dibujo ocupa casi toda la página y el texto se reduce a una o dos frases. Lo que no hay es simetría rígida.', en: 'Drawings aren\'t in separate boxes: they take a space on the page and the text wraps around them or sits beside them. Sometimes a drawing fills almost the whole page and the text shrinks to a sentence or two. What there isn\'t is rigid symmetry.' } },
      { adapt: { es: ['Reserva el hueco del dibujo antes de escribir.', 'Alterna: una página con dibujo pequeño en una esquina, otra con dibujo grande y poco texto.', 'Deja que el dibujo «salga» un poco del bloque de texto; no lo encierres.'], en: ['Reserve the drawing\'s space before writing.', 'Alternate: one page with a small corner drawing, another with a big drawing and little text.', 'Let the drawing "break out" of the text block a little; don\'t box it in.'] } },
      { diagram: [{ k: 'title', x: 10, y: 6, w: 45, h: 6 }, { k: 'text', x: 10, y: 15, w: 45, h: 40 }, { k: 'draw', x: 58, y: 12, w: 34, h: 40 }, { k: 'text', x: 10, y: 60, w: 80, h: 30 }] },
    ],
  },
  {
    id: 'margenes',
    title: { es: 'Márgenes y anotaciones', en: 'Margins and annotations' },
    blocks: [
      { p: { es: 'Los márgenes son irregulares y a menudo se usan: pequeñas notas, nombres de animales o plantas junto a su dibujo, flechas que señalan algo. Las anotaciones van en letra más pequeña y parecen añadidas después, como si se hubiera vuelto a la página.', en: 'Margins are irregular and often used: small notes, names of animals or plants next to their drawing, arrows pointing at something. Annotations are in smaller writing and look added later, as if the page had been revisited.' } },
      { adapt: { es: ['Deja un margen exterior más ancho para notas.', 'Anota nombres junto a los dibujos con una flecha corta.', 'Vuelve a entradas antiguas y añade una nota con la fecha de hoy: «(meses después: …)».'], en: ['Leave a wider outer margin for notes.', 'Label drawings with a short arrow.', 'Go back to old entries and add a note with today\'s date: "(months later: …)".'] } },
      { diagram: [{ k: 'text', x: 8, y: 8, w: 62, h: 84 }, { k: 'note', x: 74, y: 12, w: 20, h: 8 }, { k: 'draw', x: 74, y: 30, w: 20, h: 18 }, { k: 'note', x: 74, y: 52, w: 20, h: 6 }] },
    ],
  },
  {
    id: 'titulos',
    title: { es: 'Títulos y fechas', en: 'Titles and dates' },
    blocks: [
      { p: { es: 'Los títulos son cortos y manuscritos, a menudo el nombre de un lugar, de una persona o de lo que pasó, y suelen ir subrayados o algo más grandes. No parecen titulares: parecen una forma de encontrar la entrada después.', en: "Titles are short and handwritten, often the name of a place, a person or what happened, usually underlined or a bit larger. They don't look like headlines: they look like a way to find the entry later." } },
      { adapt: { es: ['Títulos de dos a cuatro palabras: «La cabaña del lago», «Tomás, otra vez».', 'Un subrayado a mano alzada basta como adorno.', 'Si no se te ocurre título, usa el lugar.'], en: ['Two- to four-word titles: "The lake cabin", "Tom, again".', 'A freehand underline is decoration enough.', "If you can't think of a title, use the place."] } },
    ],
  },
  {
    id: 'personas',
    title: { es: 'Dibujos de personas', en: 'Drawings of people' },
    blocks: [
      { p: { es: 'Las personas aparecen sobre todo como retratos de busto o de cabeza, con sombreado a lápiz y un nombre o comentario al lado. A menudo el comentario es una opinión breve y franca sobre esa persona. No son retratos perfectos: capturan una expresión o un rasgo.', en: 'People appear mostly as bust or head portraits, pencil-shaded, with a name or comment beside them. Often the comment is a brief, frank opinion about that person. They aren\'t perfect portraits: they capture an expression or a feature.' } },
      { adapt: { es: ['Dibuja a alguien de memoria en tres minutos, solo cabeza y hombros.', 'Escribe al lado una línea honesta sobre esa persona.', 'Si no recuerdas su cara, dibuja un objeto suyo: su sombrero, su taza, su bicicleta.'], en: ['Draw someone from memory in three minutes, head and shoulders only.', 'Write one honest line about them beside it.', "If you don't remember their face, draw one of their things: their hat, mug, bicycle."] } },
    ],
  },
  {
    id: 'animales',
    title: { es: 'Dibujos de animales', en: 'Drawings of animals' },
    blocks: [
      { p: { es: 'Los animales —sobre todo caballos, pero también pájaros, peces y fauna salvaje— se dibujan de perfil o en tres cuartos, con anotaciones sobre dónde se vieron. Funcionan como un cuaderno de campo de naturalista mezclado con el diario personal.', en: "Animals — mostly horses, but also birds, fish and wildlife — are drawn in profile or three-quarter view, with notes about where they were seen. They work like a naturalist's field notebook blended into a personal diary." } },
      { adapt: { es: ['Cuando veas un animal, apunta dónde y cuándo, aunque no lo dibujes en ese momento.', 'Dibuja de perfil: es la vista más fácil de reconocer.', 'Usa los ejercicios del nivel 4 de la sección de dibujo.'], en: ['When you see an animal, note where and when, even if you don\'t draw it right away.', 'Draw in profile: the easiest view to recognize.', 'Use the level 4 exercises in the drawing section.'] } },
    ],
  },
  {
    id: 'paisajes',
    title: { es: 'Representación de paisajes', en: 'Landscapes' },
    blocks: [
      { p: { es: 'Los paisajes son bocetos rápidos de lugares: montañas, ríos, campamentos. Se resuelven con pocas líneas, mucho espacio en blanco y sombreado concentrado en el primer plano. A menudo se desvanecen en los bordes sin marco.', en: 'Landscapes are quick sketches of places: mountains, rivers, camps. They are done with few lines, lots of white space and shading concentrated in the foreground. They often fade out at the edges without a frame.' } },
      { adapt: { es: ['Limítate a cinco minutos por paisaje.', 'Deja el cielo casi vacío.', 'Termina los bordes con trazos que se aclaran, no con un rectángulo.'], en: ['Limit yourself to five minutes per landscape.', 'Leave the sky almost empty.', 'Finish edges with fading strokes, not a rectangle.'] } },
      { diagram: [{ k: 'title', x: 25, y: 6, w: 50, h: 6 }, { k: 'draw', x: 8, y: 16, w: 84, h: 56 }, { k: 'text', x: 15, y: 78, w: 70, h: 14 }] },
    ],
  },
  {
    id: 'cotidiano',
    title: { es: 'Observaciones cotidianas', en: 'Everyday observations' },
    blocks: [
      { p: { es: 'Buena parte del diario no cuenta grandes acontecimientos, sino impresiones del día: el tiempo, el cansancio, lo que alguien hizo, una duda. Son entradas breves, directas, a veces con un punto de ironía. Esa mezcla de lo pequeño y lo importante es lo que lo hace creíble.', en: 'Much of the journal isn\'t about big events but impressions of the day: weather, tiredness, what someone did, a doubt. Short, direct entries, sometimes with a touch of irony. That mix of small and important is what makes it believable.' } },
      { adapt: { es: ['Permítete entradas de dos líneas.', 'Apunta una observación al día aunque no escribas entrada.', 'No conviertas lo pequeño en grande: cuéntalo a su tamaño.'], en: ['Allow yourself two-line entries.', 'Note one observation a day even if you don\'t write an entry.', "Don't turn small things into big ones: tell them at their size."] } },
    ],
  },
  {
    id: 'composiciones',
    title: { es: 'Diferentes composiciones', en: 'Different compositions' },
    blocks: [
      { p: { es: 'Al hojear el diario se nota que ninguna página se repite: unas son solo texto, otras un retrato con una frase, otras un paisaje grande con una entrada corta debajo. Esa variedad mantiene el interés al releer.', en: 'Leafing through the journal you notice no page repeats: some are all text, others a portrait with one sentence, others a big landscape with a short entry below. That variety keeps rereading interesting.' } },
      { adapt: { es: ['Usa el diseñador de páginas para probar distribuciones antes de escribir.', 'Evita usar la misma distribución dos entradas seguidas.', 'Reserva la doble página para lo que de verdad la merece.'], en: ['Use the page designer to try layouts before writing.', 'Avoid using the same layout for two entries in a row.', 'Save the double spread for what truly deserves it.'] } },
    ],
  },
  {
    id: 'personalidad',
    title: { es: 'La personalidad de la escritura', en: 'The personality of the writing' },
    blocks: [
      { p: { es: 'La voz de Arthur es la de alguien reservado que escribe para sí mismo: primera persona, frases directas, humor seco, poca autocompasión y una honestidad que a veces incomoda. Reflexiona, pero no sermonea. Describe lo que ve con precisión y lo que siente con pocas palabras.', en: "Arthur's voice is that of a reserved man writing for himself: first person, direct sentences, dry humor, little self-pity and an honesty that sometimes stings. He reflects, but doesn't preach. He describes what he sees precisely and what he feels in few words." } },
      { adapt: { es: ['Escribe para ti, no para un lector imaginario.', 'Di lo que piensas sin adornarlo.', 'Si algo te hace gracia, déjalo en una frase.', 'La meta no es sonar como Arthur, sino aprender de él a sonar como tú.'], en: ['Write for yourself, not an imaginary reader.', 'Say what you think without dressing it up.', 'If something amuses you, leave it at one sentence.', 'The goal isn\'t to sound like Arthur, but to learn from him how to sound like yourself.'] } },
    ],
  },
];
