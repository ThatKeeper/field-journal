// Guía del diario físico. Bloques bilingües que dibuja render-blocks.js.
// Tipos: h (subtítulo), p, list, steps, tip, table, prompts (lista de "¿Qué escribir hoy?"), materials (lista marcable).

export const PHYSICAL_CHAPTERS = [
  {
    id: 'empezar',
    title: { es: 'Por dónde empezar', en: 'Where to start' },
    note: { es: 'Lo mínimo para mañana mismo', en: 'The minimum, for tomorrow' },
    blocks: [
      { p: { es: 'Un diario como el de Arthur no empieza con un cuaderno caro ni con buena letra. Empieza con la costumbre de sentarse unos minutos al final del día y apuntar algo que pasó. Lo demás —los dibujos, los títulos bonitos, las fotos pegadas— llega con el tiempo.', en: "A journal like Arthur's doesn't start with an expensive notebook or nice handwriting. It starts with the habit of sitting down for a few minutes at the end of the day and noting something that happened. The rest — drawings, nice titles, glued-in photos — comes with time." } },
      { h: { es: 'Para la primera semana', en: 'For the first week' } },
      { steps: {
        es: ['Consigue cualquier cuaderno que tengas a mano y un lápiz HB. No compres nada todavía.', 'Escribe en la primera página tu nombre y la fecha de hoy. Ya es tuyo.', 'Cada noche, escribe la fecha y tres o cuatro líneas sobre algo concreto del día. No el día entero: una cosa.', 'Si te sobra espacio, haz un dibujo pequeño (del tamaño de una moneda) de un objeto que aparezca en lo que escribiste.', 'Al final de la semana, relee lo que escribiste. Fíjate en qué te gustó y qué te costó.'],
        en: ['Grab any notebook you already have and an HB pencil. Don\'t buy anything yet.', 'Write your name and today\'s date on the first page. Now it\'s yours.', 'Every night, write the date and three or four lines about one concrete thing from the day. Not the whole day: one thing.', 'If there is space left, make a small drawing (coin-sized) of an object that appears in what you wrote.', 'At the end of the week, reread what you wrote. Notice what you liked and what was hard.'],
      } },
      { tip: { es: 'La regla más útil: una entrada corta escrita vale más que una entrada larga pensada. Si un día no tienes ganas, escribe una sola línea.', en: 'The most useful rule: a short entry written beats a long entry imagined. If one day you don\'t feel like it, write a single line.' } },
      { h: { es: 'Cómo encaja con el diario digital', en: 'How it fits with the digital journal' } },
      { p: { es: 'Usa la app como borrador: cuenta ahí lo que pasó con calma, adjunta fotos y deja que la guía te proponga cómo repartirlo en la página. Después pásalo al cuaderno a mano, a tu ritmo. Cuando termines, marca la entrada como «Escrita en el cuaderno», apunta el número de página y, si quieres, fotografía la página terminada.', en: 'Use the app as a draft: tell what happened calmly, attach photos and let the guide suggest how to lay it out on the page. Then copy it into the notebook by hand, at your own pace. When you finish, mark the entry as "Written in the notebook", note the page number and, if you like, photograph the finished page.' } },
    ],
  },
  {
    id: 'cuaderno',
    title: { es: 'Elegir el cuaderno', en: 'Choosing the notebook' },
    note: { es: 'Tamaño, papel, encuadernación', en: 'Size, paper, binding' },
    blocks: [
      { h: { es: 'Tamaño', en: 'Size' } },
      { table: {
        head: { es: ['Tamaño', 'Medidas aprox.', 'Para quién'], en: ['Size', 'Approx. size', 'Who it suits'] },
        rows: {
          es: [['A6 / bolsillo', '10,5 × 15 cm', 'Llevarlo siempre encima. Poco espacio para dibujar.'], ['B6', '12,5 × 17,6 cm', 'Buen equilibrio: cabe en una mochila pequeña y deja dibujar.'], ['A5', '14,8 × 21 cm', 'La opción más recomendable para empezar: texto y dibujo en la misma página.'], ['B5 / A4', '17,6 × 25 cm o más', 'Ideal en casa y para dobles páginas grandes. Pesa y abulta.']],
          en: [['A6 / pocket', '4.1 × 5.8 in', 'Always with you. Little room to draw.'], ['B6', '4.9 × 6.9 in', 'Good balance: fits a small bag and leaves room to draw.'], ['A5', '5.8 × 8.3 in', 'The best choice to start: text and drawing on the same page.'], ['B5 / A4', '6.9 × 9.8 in or more', 'Great at home and for big spreads. Heavy and bulky.']],
        },
      } },
      { tip: { es: 'Recomendación para principiantes: A5. El diario de Arthur tiene un formato parecido, algo más alto que ancho.', en: "Beginner recommendation: A5. Arthur's journal has a similar format, a little taller than wide." } },
      { h: { es: 'Rayado, cuadriculado, punteado o liso', en: 'Lined, grid, dotted or plain' } },
      { list: {
        es: ['Rayado: la letra queda recta sin esfuerzo, pero las líneas atraviesan los dibujos.', 'Cuadriculado: ayuda con mapas y planos; visualmente es más «técnico».', 'Punteado: guía discreta para el texto y casi no molesta al dibujar. Un buen término medio.', 'Liso: el más parecido al diario de Arthur. Texto y dibujo conviven sin interferencias, pero la letra tiende a torcerse al principio (una plantilla de líneas debajo de la hoja lo soluciona).'],
        en: ['Lined: handwriting stays straight effortlessly, but lines cut through drawings.', 'Grid: helps with maps and plans; looks more "technical".', 'Dotted: a discreet guide for text that barely gets in the way of drawings. A good middle ground.', "Plain: the closest to Arthur's journal. Text and drawings live together, but handwriting tends to slope at first (a lined guide sheet under the page fixes that)."],
      } },
      { h: { es: 'Gramaje del papel', en: 'Paper weight' } },
      { list: {
        es: ['70–80 g/m²: papel de cuaderno común. Bien para lápiz; el bolígrafo de gel y el rotulador traspasan o se transparentan.', '90–120 g/m²: el punto dulce. Aguanta lápiz, tinta fina y pegamento en barra sin ondularse mucho.', '150 g/m² o más: papel de dibujo. Aguanta acuarela ligera y collage, pero el cuaderno engorda rápido.'],
        en: ['70–80 gsm: ordinary notebook paper. Fine for pencil; gel pens and markers bleed or ghost through.', '90–120 gsm: the sweet spot. Handles pencil, fine ink and glue stick without much warping.', '150 gsm or more: drawing paper. Takes light watercolor and collage, but the notebook gets fat fast.'],
      } },
      { tip: { es: 'Si vas a pegar fotos, papel de 100 g/m² o más. El tono crema o marfil da el aspecto antiguo sin hacer nada.', en: 'If you will glue in photos, go for 100 gsm or more. Cream or ivory paper gives the old look for free.' } },
      { h: { es: 'Encuadernación', en: 'Binding' } },
      { list: {
        es: ['Cosida: se abre bastante plana y aguanta años. La más recomendable.', 'Encolada: más barata, pero se cuartea si fuerzas el lomo o pegas mucho material.', 'Espiral: se abre del todo y es cómoda, pero no parece un diario antiguo y las hojas se sueltan.', 'Hojas sueltas o anillas: flexibles para reordenar, pero se pierde la sensación de libro.'],
        en: ['Sewn: opens fairly flat and lasts for years. The best choice.', 'Glued: cheaper, but cracks if you force the spine or glue in a lot.', "Spiral: opens fully and is comfortable, but doesn't look like an old journal and pages tear out.", 'Loose leaf or rings: flexible for reordering, but you lose the feeling of a book.'],
      } },
      { h: { es: 'Tapa dura o blanda', en: 'Hard or soft cover' } },
      { p: { es: 'La tapa dura sirve de mesa cuando escribes fuera de casa y protege las esquinas. La tapa blanda (o de cuero flexible) se adapta al bolsillo y envejece con más carácter: se arquea, se marca, se oscurece. El diario de Arthur es de cuero flexible con una correa.', en: "A hard cover works as a desk when you write outside and protects the corners. A soft cover (or flexible leather) fits a pocket and ages with more character: it curves, creases, darkens. Arthur's journal is flexible leather with a strap." } },
      { h: { es: 'Opciones económicas', en: 'Budget options' } },
      { list: {
        es: ['Cuaderno escolar A5 de tapa blanda con papel liso o punteado: lo más barato y suficiente para el primer año.', 'Cuaderno de dibujo de estudiante (sketchbook básico): papel más grueso por poco más dinero.', 'Hazlo tú: dobla 5 o 6 hojas A4 de papel crema por la mitad, cóselas por el pliegue con hilo encerado y ponles una cubierta de cartulina. Así puedes empezar por cuadernillos y unirlos después.', 'Una funda de cuero o tela reutilizable para cuadernos baratos: el aspecto de diario lo da la funda.'],
        en: ['A soft-cover A5 school notebook with plain or dotted paper: the cheapest and enough for the first year.', 'A student sketchbook: thicker paper for a little more money.', 'Make your own: fold 5 or 6 sheets of cream A4/Letter paper in half, sew through the fold with waxed thread and add a cardstock cover. You can start with booklets and bind them together later.', 'A reusable leather or cloth cover for cheap notebooks: the cover provides the journal look.'],
      } },
    ],
  },
  {
    id: 'materiales',
    title: { es: 'Materiales', en: 'Materials' },
    note: { es: 'Qué hace falta de verdad', en: 'What you really need' },
    blocks: [
      { p: { es: 'Para empezar solo necesitas tres cosas: cuaderno, lápiz y goma. Todo lo demás es opcional y conviene añadirlo poco a poco, cuando notes que te hace falta. Marca lo que ya tienes: quedará registrado en tu progreso.', en: 'To start you only need three things: notebook, pencil and eraser. Everything else is optional and best added little by little, when you notice you need it. Tick what you already have: it will be recorded in your progress.' } },
      { materials: true },
    ],
  },
  {
    id: 'artesanal',
    title: { es: 'Apariencia artesanal', en: 'Handmade look' },
    note: { es: 'Títulos, márgenes, fotos, separadores', en: 'Titles, margins, photos, dividers' },
    blocks: [
      { h: { es: 'Títulos manuscritos', en: 'Handwritten titles' } },
      { steps: {
        es: ['Escribe el título primero a lápiz, muy suave, para ver cuánto ocupa.', 'Repásalo con tinta usando letras algo más grandes y separadas que tu letra normal.', 'Para que parezca antiguo, usa mayúsculas con pequeños remates (una rayita horizontal al pie y en la cabeza de cada trazo vertical).', 'Subráyalo con una línea a mano alzada que no sea perfecta; puedes terminarla en un pequeño rombo o rizo.', 'Borra el lápiz cuando la tinta esté completamente seca.'],
        en: ['Write the title in very light pencil first, to see how much room it takes.', 'Go over it in ink with letters a bit larger and more spaced than your normal handwriting.', 'For an old look, use capitals with small serifs (a tiny horizontal stroke at the foot and head of each vertical stroke).', 'Underline it with a freehand line that isn\'t perfect; you can end it with a small diamond or curl.', 'Erase the pencil once the ink is completely dry.'],
      } },
      { h: { es: 'Pequeñas anotaciones', en: 'Small annotations' } },
      { p: { es: 'Las notas al margen son lo que más hace que un cuaderno parezca vivido: una flecha hacia un dibujo con el nombre de la planta, la hora a la que pasó algo, el precio de lo que compraste, el tiempo que hacía. Escríbelas más pequeñas que el texto principal y, si puedes, con otro instrumento (lápiz si el texto va en tinta, o al revés).', en: 'Margin notes are what most makes a notebook feel lived-in: an arrow to a drawing with the plant\'s name, the time something happened, the price of what you bought, the weather. Write them smaller than the main text and, if you can, with a different tool (pencil if the text is in ink, or the other way around).' } },
      { h: { es: 'Márgenes y decoración', en: 'Margins and decoration' } },
      { list: {
        es: ['Deja un margen exterior de 1,5–2 cm sin texto: ahí van las anotaciones y los dibujos pequeños.', 'No decores todos los márgenes. Uno o dos detalles por página bastan: una rama, una huella, una piedra.', 'Las esquinas son buen sitio para la fecha, el lugar o un pequeño dibujo del tiempo (sol, nube, lluvia).', 'Si algo sale mal, no lo tapes: táchalo con una línea y sigue. Los tachones forman parte del encanto.'],
        en: ['Leave an outer margin of 1.5–2 cm (about ¾ in) free of text: that\'s where annotations and small drawings go.', "Don't decorate every margin. One or two details per page is enough: a twig, a footprint, a stone.", 'Corners are a good place for the date, the location or a tiny weather drawing (sun, cloud, rain).', "If something goes wrong, don't cover it: strike it through with a line and move on. Crossings-out are part of the charm."],
      } },
      { h: { es: 'Incorporar dibujos', en: 'Adding drawings' } },
      { p: { es: 'Reserva el hueco del dibujo antes de escribir (un rectángulo muy suave a lápiz) y haz que el texto lo rodee. Un dibujo no necesita marco: en el diario de Arthur los bocetos flotan sobre el papel y el texto se adapta a su forma.', en: "Reserve the drawing's space before writing (a very light pencil rectangle) and let the text wrap around it. A drawing doesn't need a frame: in Arthur's journal sketches float on the paper and the text adapts to their shape." } },
      { h: { es: 'Pegar fotografías y recortes', en: 'Gluing photos and clippings' } },
      { list: {
        es: ['Imprime las fotos pequeñas (6 × 9 cm o menos) en papel normal o fotográfico mate; el brillante refleja y se ve moderno.', 'Usa pegamento en barra o cinta de doble cara; la cola líquida ondula el papel.', 'Las esquinas para fotos (como en los álbumes antiguos) permiten quitarlas sin romper nada.', 'Recorta entradas, tickets, etiquetas o mapas y pégalos inclinados; anota al lado de dónde salieron.', 'Una tira de cinta de papel (washi) en tono crema o marrón sujeta y queda bien.'],
        en: ['Print photos small (2.5 × 3.5 in or less) on plain or matte photo paper; glossy reflects and looks modern.', 'Use a glue stick or double-sided tape; liquid glue warps paper.', 'Photo corners (like old albums) let you remove them without tearing anything.', 'Cut out tickets, labels or maps and glue them at an angle; note next to them where they came from.', 'A strip of paper (washi) tape in cream or brown holds things in place and looks right.'],
      } },
      { h: { es: 'Diferentes tintas', en: 'Different inks' } },
      { p: { es: 'Combinar dos tonos basta: negro o sepia para el texto, grafito para dibujos y notas. Una tinta marrón oscuro da aspecto antiguo inmediatamente. Si usas pluma, prueba antes en la última hoja: algunas tintas traspasan.', en: 'Two tones are enough: black or sepia for text, graphite for drawings and notes. A dark brown ink looks old instantly. If you use a fountain pen, test on the last page first: some inks bleed through.' } },
      { h: { es: 'Separadores', en: 'Dividers' } },
      { p: { es: 'Entre entradas, una línea corta a mano alzada con un pequeño adorno en el centro (un punto, un rombo, una hoja) separa sin ocupar espacio. Para cambios de mes o de etapa, dedica media página a un título grande y un dibujo.', en: 'Between entries, a short freehand line with a small ornament in the middle (a dot, a diamond, a leaf) separates without taking space. For a new month or chapter, give half a page to a big title and a drawing.' } },
      { h: { es: 'Organizar las páginas', en: 'Organizing pages' } },
      { list: {
        es: ['Numera las páginas en la esquina inferior exterior. Así podrás anotar en la app dónde está cada entrada.', 'Reserva las dos primeras páginas para un índice que irás completando.', 'No hace falta que cada entrada empiece en página nueva: empieza donde terminó la anterior, como hacía Arthur.', 'Para acontecimientos grandes, deja una doble página libre y escribe primero el resto: así no te quedarás sin espacio.'],
        en: ['Number pages in the outer bottom corner. Then you can note in the app where each entry is.', 'Reserve the first two pages for an index you fill in as you go.', "Entries don't need to start on a new page: start where the last one ended, as Arthur did.", "For big events, leave a spread free and write the rest first: that way you won't run out of space."],
      } },
    ],
  },
  {
    id: 'envejecer',
    title: { es: 'Envejecer el cuaderno sin riesgos', en: 'Aging the notebook safely' },
    note: { es: 'Sin fuego ni productos peligrosos', en: 'No fire, no hazardous products' },
    blocks: [
      { p: { es: 'El mejor envejecido es el natural: llevar el cuaderno encima, abrirlo mucho, escribir fuera. Si quieres adelantar un poco el proceso, estos métodos son seguros y no dañan el cuaderno. Nunca uses fuego, mecheros, lejía, disolventes ni el horno.', en: 'The best aging is natural: carry the notebook, open it a lot, write outdoors. If you want to speed it up a bit, these methods are safe and don\'t damage the notebook. Never use fire, lighters, bleach, solvents or the oven.' } },
      { h: { es: 'Métodos recomendados', en: 'Recommended methods' } },
      { list: {
        es: ['Bordes con lápiz o pastel: frota un lápiz de color marrón claro o una tiza pastel por el canto de las hojas y difumina con un dedo o un algodón. Es el método más limpio.', 'Tampón de tinta marrón (de manualidades): toca suavemente los bordes de la página con él. Practica primero en una hoja suelta.', 'Té o café en hojas sueltas: pinta hojas aparte con té frío, déjalas secar planas bajo libros y luego pégalas dentro como «páginas viejas» o para notas. No mojes el cuaderno entero: se deforma y el moho aparece.', 'Papel ya envejecido: compra papel kraft, crema o «papel antiguo» y úsalo para recortes, etiquetas y páginas pegadas.', 'Cubierta: el cuero se oscurece con el uso y con una crema para cuero incolora. Una tapa de cartón se puede forrar con papel kraft arrugado y alisado.'],
        en: ['Edges with pencil or pastel: rub a light brown colored pencil or a pastel chalk along the page edges and blend with a finger or cotton pad. The cleanest method.', 'Brown ink pad (craft): gently tap the page edges with it. Practice on a loose sheet first.', "Tea or coffee on loose sheets: paint separate sheets with cold tea, let them dry flat under books, then glue them in as \"old pages\" or for notes. Don't soak the whole notebook: it warps and mold appears.", 'Already-aged paper: buy kraft, cream or "antique" paper and use it for clippings, labels and glued-in pages.', 'Cover: leather darkens with use and a colorless leather cream. A cardboard cover can be wrapped in crumpled and flattened kraft paper.'],
      } },
      { tip: { es: 'Prueba siempre en una hoja suelta del mismo papel antes de tocar el cuaderno. Y no envejezcas las páginas en las que vas a escribir hasta después de escribirlas: la tinta sobre papel teñido puede correrse.', en: "Always test on a loose sheet of the same paper before touching the notebook. And don't age pages you'll write on until after writing: ink on stained paper can run." } },
      { h: { es: 'Lo que no conviene hacer', en: 'What to avoid' } },
      { list: {
        es: ['Quemar bordes o páginas (riesgo de incendio y el humo daña el papel).', 'Mojar el cuaderno encadernado (se ondula, se pega y puede salir moho).', 'Lijar mucho el papel (se debilita y se rompe al escribir).', 'Usar productos químicos o de limpieza.'],
        en: ['Burning edges or pages (fire risk, and smoke damages paper).', 'Wetting the bound notebook (it ripples, sticks and can grow mold).', 'Sanding the paper hard (it weakens and tears when you write).', 'Using chemicals or cleaning products.'],
      } },
    ],
  },
  {
    id: 'que-escribir',
    title: { es: '¿Qué debería escribir hoy?', en: 'What should I write today?' },
    note: { es: 'Preguntas según el tipo de día', en: 'Questions by kind of day' },
    blocks: [
      { p: { es: 'No todos los días son extraordinarios, y no hace falta. Elige el tipo de día que más se parezca al tuyo y usa las preguntas como punto de partida. No tienes que responderlas todas: con una basta.', en: "Not every day is extraordinary, and it doesn't need to be. Pick the kind of day that most resembles yours and use the questions as a starting point. You don't have to answer them all: one is enough." } },
      { prompts: true },
    ],
  },
  {
    id: 'habito',
    title: { es: 'Mantener el hábito', en: 'Keeping the habit' },
    note: { es: 'Sin presión', en: 'Without pressure' },
    blocks: [
      { list: {
        es: ['Escribe siempre a la misma hora y en el mismo sitio durante las primeras semanas.', 'Deja el cuaderno abierto por la página siguiente, con el lápiz encima.', 'Si te saltas días, no los recuperes todos: escribe una línea sobre «estos días» y sigue.', 'Una vez por semana, pasa al papel una de las entradas digitales. No todas: la que más te importe.', 'Relee de vez en cuando entradas de hace un mes. Ver el cuaderno crecer es lo que más motiva.'],
        en: ['Write at the same time and place for the first few weeks.', 'Leave the notebook open at the next page, with the pencil on top.', "If you skip days, don't catch up on all of them: write a line about \"these days\" and move on.", 'Once a week, copy one digital entry onto paper. Not all of them: the one that matters most.', 'Now and then, reread entries from a month ago. Watching the notebook grow is the best motivation.'],
      } },
    ],
  },
];
