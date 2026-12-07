// Aprender a dibujar: ejercicios por niveles con referencias SVG originales.
// Cada ejercicio tiene pasos acumulativos (steps[i] = trazos que se añaden en el paso i).
// Clases de trazo: c = construcción (suave, discontinuo), s = sombreado fino, b = línea marcada.
// Las referencias son esquemas de construcción simplificados, pensados para entender
// el proceso; no pretenden ser ilustraciones terminadas.

// --- Generadores de sombreado ----------------------------------------------------
function hatch(x, y, w, h, gap = 5, slope = 1) {
  // líneas diagonales paralelas dentro de un rectángulo
  let d = '';
  for (let k = -h; k < w; k += gap) {
    const x1 = Math.max(x, x + k);
    const y1 = y + (x1 - (x + k)) * slope;
    const x2 = Math.min(x + w, x + k + h / slope);
    const y2 = y + (x2 - (x + k)) * slope;
    if (y1 <= y + h && y2 >= y) d += `M${x1.toFixed(1)} ${Math.min(y1, y + h).toFixed(1)} L${x2.toFixed(1)} ${Math.min(y2, y + h).toFixed(1)} `;
  }
  return `<path class="s" d="${d}"/>`;
}
function vhatch(x1, x2, yTop, yBot, gap = 4) {
  let d = '';
  for (let x = x1; x <= x2; x += gap) d += `M${x} ${yTop} L${x} ${yBot} `;
  return `<path class="s" d="${d}"/>`;
}

export const DRAW_LEVELS = [
  { level: 1, title: { es: 'Formas básicas', en: 'Basic shapes' } },
  { level: 2, title: { es: 'Objetos', en: 'Objects' } },
  { level: 3, title: { es: 'Naturaleza', en: 'Nature' } },
  { level: 4, title: { es: 'Animales', en: 'Animals' } },
  { level: 5, title: { es: 'Lugares y personas', en: 'Places and people' } },
  { level: 6, title: { es: 'Composiciones', en: 'Compositions' } },
];

export const DRAW_CATEGORIES = ['personas', 'rostros', 'animales', 'caballos', 'plantas', 'flores', 'arboles', 'paisajes', 'montanas', 'edificios', 'objetos', 'comida', 'vehiculos', 'mapas', 'escenas', 'decorativos', 'basicos'];

const M = {
  hb: { es: 'Lápiz HB', en: 'HB pencil' },
  b2: { es: 'Lápiz 2B o 4B para sombras', en: '2B or 4B pencil for shading' },
  eraser: { es: 'Goma', en: 'Eraser' },
  pen: { es: 'Rotulador fino (opcional, para repasar)', en: 'Fineliner (optional, to ink)' },
  ruler: { es: 'Regla (solo para las guías)', en: 'Ruler (for guides only)' },
};

export const DRAWINGS = [
  // ---------------- Nivel 1 ----------------
  {
    id: 'lineas', level: 1, difficulty: 1, cats: ['basicos'],
    title: { es: 'Líneas con intención', en: 'Lines with intent' },
    explain: { es: 'Todo dibujo a lápiz está hecho de líneas. Antes de dibujar cosas, conviene controlar la presión y la dirección del trazo: una línea suave para construir, una firme para definir y líneas paralelas para sombrear.', en: 'Every pencil drawing is made of lines. Before drawing things, learn to control pressure and direction: a light line to build, a firm one to define, and parallel lines to shade.' },
    steps: {
      es: ['Traza líneas horizontales de lado a lado sin levantar el lápiz. Primero suaves, luego firmes. Mueve el brazo, no solo la muñeca.', 'Haz líneas verticales y diagonales, en grupos, intentando que queden paralelas.', 'Rellena un cuadrado con sombreado: primero líneas paralelas (tramado), luego cruzadas (trama cruzada). Cuanto más juntas, más oscuro.'],
      en: ['Draw horizontal lines edge to edge without lifting the pencil. First light, then firm. Move your arm, not just your wrist.', 'Draw vertical and diagonal lines in groups, trying to keep them parallel.', 'Fill a square with shading: first parallel lines (hatching), then crossed ones (cross-hatching). The closer together, the darker.'],
    },
    materials: [M.hb, M.b2],
    svg: [
      '<path class="c" d="M20 25 H180"/><path d="M20 42 Q100 38 180 43"/><path class="b" d="M20 60 Q100 57 180 61"/>',
      '<path d="M25 80 V140 M40 80 V140 M55 80 V140"/><path d="M70 140 L100 80 M85 140 L115 80 M100 140 L130 80"/>',
      hatch(140, 80, 40, 60, 5) + hatch(140, 110, 40, 30, 5, -1),
    ],
  },
  {
    id: 'circulos', level: 1, difficulty: 1, cats: ['basicos'],
    title: { es: 'Círculos y esferas', en: 'Circles and spheres' },
    explain: { es: 'Muchas cosas parten de un círculo: cabezas, frutas, ruedas, copas de árboles. Darle volumen es cuestión de decidir de dónde viene la luz.', en: 'Many things start as a circle: heads, fruit, wheels, treetops. Giving it volume is a matter of deciding where the light comes from.' },
    steps: {
      es: ['Dibuja un cuadrado suave y marca el centro de cada lado. El círculo tocará esos cuatro puntos.', 'Une los puntos con curvas, girando el papel si hace falta. Repasa el círculo con una línea más firme.', 'Decide que la luz viene de arriba a la izquierda. Sombrea el lado contrario siguiendo la curva y añade una sombra proyectada en el suelo.'],
      en: ['Draw a light square and mark the middle of each side. The circle will touch those four points.', 'Join the points with curves, turning the paper if needed. Go over the circle with a firmer line.', 'Decide the light comes from the upper left. Shade the opposite side following the curve and add a cast shadow on the ground.'],
    },
    materials: [M.hb, M.b2, M.eraser],
    svg: [
      '<path class="c" d="M60 30 H140 V110 H60 Z M100 30 V110 M60 70 H140"/>',
      '<circle class="b" cx="100" cy="70" r="40"/>',
      '<path class="s" d="M128 50 Q138 72 126 96 M122 44 Q134 72 118 102 M114 40 Q128 74 108 108 M132 60 Q136 76 130 90"/><ellipse class="s" cx="112" cy="116" rx="36" ry="6"/><path class="s" d="M84 116 H140 M90 119 H136"/>',
    ],
  },
  {
    id: 'cubo', level: 1, difficulty: 2, cats: ['basicos'],
    title: { es: 'Cuadrados y volúmenes', en: 'Squares and volumes' },
    explain: { es: 'Una caja bien dibujada es la base de libros, casas, mesas y maletas. El truco es que las líneas que se alejan se juntan un poco (perspectiva).', en: 'A well-drawn box is the base of books, houses, tables and suitcases. The trick is that receding lines come slightly together (perspective).' },
    steps: {
      es: ['Dibuja la cara frontal como un cuadrado.', 'Desde las esquinas de arriba y de la derecha, traza líneas cortas hacia atrás, todas en la misma dirección. Únelas para cerrar la caja.', 'Sombrea la cara lateral (la más oscura) y deja la superior clara. Añade una sombra en el suelo.'],
      en: ['Draw the front face as a square.', 'From the top and right corners, draw short lines going back, all in the same direction. Join them to close the box.', 'Shade the side face (the darkest) and leave the top light. Add a shadow on the ground.'],
    },
    materials: [M.hb, M.b2, M.ruler],
    svg: [
      '<path class="b" d="M50 60 H110 V120 H50 Z"/>',
      '<path class="b" d="M50 60 L80 35 H140 L110 60 M140 35 V95 L110 120"/><path class="c" d="M80 35 V95 H140 M80 95 L50 120"/>',
      hatch(110, 36, 30, 84, 4) + '<path class="s" d="M110 122 L150 122 L172 104 L142 104 Z"/>',
    ],
  },
  {
    id: 'cilindro', level: 1, difficulty: 2, cats: ['basicos'],
    title: { es: 'Sombras sencillas: el cilindro', en: 'Simple shading: the cylinder' },
    explain: { es: 'El cilindro enseña a dibujar elipses (círculos vistos de lado) y a sombrear superficies curvas. Sirve para tazas, botellas, troncos y patas.', en: 'The cylinder teaches you to draw ellipses (circles seen at an angle) and to shade curved surfaces. Useful for mugs, bottles, trunks and legs.' },
    steps: {
      es: ['Traza un eje vertical y dibuja dos elipses iguales, una arriba y otra abajo.', 'Une los extremos de las elipses con dos líneas rectas. La mitad de atrás de la elipse inferior se borra o se deja suave.', 'Sombrea en bandas verticales: oscuro a la derecha, claro en el centro-izquierda, y una franja media en el borde izquierdo.'],
      en: ['Draw a vertical axis and two equal ellipses, one at the top and one at the bottom.', 'Join the ends of the ellipses with two straight lines. The back half of the bottom ellipse is erased or kept light.', 'Shade in vertical bands: dark on the right, light at center-left, and a mid-tone strip at the left edge.'],
    },
    materials: [M.hb, M.b2],
    svg: [
      '<path class="c" d="M100 20 V145"/><ellipse class="b" cx="100" cy="35" rx="35" ry="10"/><ellipse class="c" cx="100" cy="125" rx="35" ry="10"/>',
      '<path class="b" d="M65 35 V125 M135 35 V125 M65 125 Q100 145 135 125"/>',
      vhatch(118, 133, 40, 128, 3) + vhatch(67, 72, 40, 128, 3),
    ],
  },
  // ---------------- Nivel 2 ----------------
  {
    id: 'taza', level: 2, difficulty: 1, cats: ['objetos'],
    title: { es: 'Una taza', en: 'A mug' },
    explain: { es: 'La taza es un cilindro con asa. Aparece en muchas entradas (cafés, desayunos, visitas), así que merece la pena tenerla dominada.', en: 'A mug is a cylinder with a handle. It shows up in many entries (coffees, breakfasts, visits), so it pays to master it.' },
    steps: {
      es: ['Dibuja la elipse de la boca y la curva de la base, algo más plana.', 'Une los lados y añade el asa como una «C» con grosor (dos curvas paralelas).', 'Sombrea el interior bajo el borde, el lado opuesto a la luz y el hueco del asa. Un poco de vapor si es café.'],
      en: ['Draw the ellipse of the rim and the curve of the base, a bit flatter.', 'Join the sides and add the handle as a thick "C" (two parallel curves).', 'Shade the inside under the rim, the side away from the light and the handle\'s hole. A little steam if it\'s coffee.'],
    },
    materials: [M.hb, M.b2],
    svg: [
      '<ellipse class="b" cx="90" cy="50" rx="38" ry="10"/><path class="c" d="M56 120 Q90 132 124 120"/>',
      '<path class="b" d="M52 50 L56 120 Q90 132 124 120 L128 50"/><path class="b" d="M127 64 C152 62 156 100 124 106 M126 74 C142 74 142 96 125 96"/>',
      '<path class="s" d="M60 52 Q90 58 120 52 M64 54 Q90 59 116 54"/>' + vhatch(110, 122, 60, 120, 3) + '<path class="c" d="M80 36 Q74 26 82 18 M96 34 Q90 24 98 14"/>',
    ],
  },
  {
    id: 'libro', level: 2, difficulty: 2, cats: ['objetos'],
    title: { es: 'Un libro', en: 'A book' },
    explain: { es: 'Un libro cerrado es una caja plana; uno abierto, dos rectángulos inclinados. Practica el abierto: es el símbolo perfecto para un diario.', en: 'A closed book is a flat box; an open one, two tilted rectangles. Practice the open one: it\'s the perfect symbol for a journal.' },
    steps: {
      es: ['Traza la línea del lomo (central) y dos paralelogramos a cada lado, ligeramente inclinados hacia arriba en los extremos.', 'Curva los bordes superiores de las páginas hacia el lomo y añade el grosor del libro por debajo.', 'Dibuja líneas suaves de texto y sombrea cerca del lomo, donde las páginas se hunden.'],
      en: ['Draw the spine line (center) and two parallelograms on either side, tilting slightly up at the ends.', 'Curve the top edges of the pages toward the spine and add the book\'s thickness underneath.', 'Draw light lines of text and shade near the spine, where the pages sink.'],
    },
    materials: [M.hb, M.b2],
    svg: [
      '<path class="c" d="M100 45 V125 M100 45 L25 35 L30 115 L100 125 M100 45 L175 35 L170 115 L100 125"/>',
      '<path class="b" d="M100 50 Q65 32 25 38 L30 118 Q65 112 100 128 Q135 112 170 118 L175 38 Q135 32 100 50 Z"/><path class="b" d="M30 118 L30 124 Q65 118 100 134 Q135 118 170 124 L170 118"/>',
      '<path class="s" d="M38 52 Q60 48 88 58 M38 62 Q60 58 88 68 M38 72 Q60 68 88 78 M112 58 Q140 48 162 52 M112 68 Q140 58 162 62 M112 78 Q140 68 162 72"/><path class="s" d="M94 54 V124 M97 52 V126 M103 52 V126 M106 54 V124"/>',
    ],
  },
  {
    id: 'mesa', level: 2, difficulty: 2, cats: ['objetos'],
    title: { es: 'Una mesa', en: 'A table' },
    explain: { es: 'La mesa usa la caja del nivel 1: un tablero plano y cuatro patas. Es el escenario de muchas escenas cotidianas.', en: 'The table uses the box from level 1: a flat top and four legs. It\'s the stage for many everyday scenes.' },
    steps: {
      es: ['Dibuja el tablero como un rombo alargado (un rectángulo visto desde arriba en perspectiva).', 'Dale grosor al tablero y baja cuatro patas verticales de la misma longitud. La pata de atrás queda parcialmente oculta.', 'Sombrea el canto del tablero y el lado interior de las patas. Pon algo encima: una taza, un libro.'],
      en: ['Draw the top as a stretched diamond (a rectangle seen from above in perspective).', 'Give the top thickness and drop four vertical legs of equal length. The back leg is partly hidden.', 'Shade the edge of the top and the inner side of the legs. Put something on it: a mug, a book.'],
    },
    materials: [M.hb, M.b2],
    svg: [
      '<path class="b" d="M30 70 L110 50 L175 65 L95 88 Z"/>',
      '<path class="b" d="M30 70 V76 L95 94 L175 71 V65 M95 88 V94 M36 77 V135 M95 95 V145 M168 73 V130 M110 56 V62"/><path class="c" d="M110 62 V112"/>',
      '<path class="s" d="M32 72 L95 90 M34 74 L95 92 M97 90 L173 67 M97 92 L173 69"/><ellipse class="b" cx="105" cy="66" rx="10" ry="3"/><path class="b" d="M95 66 V76 Q105 80 115 76 V66"/>',
    ],
  },
  {
    id: 'farol', level: 2, difficulty: 2, cats: ['objetos', 'decorativos'],
    title: { es: 'Un farol', en: 'A lantern' },
    explain: { es: 'Un objeto con carácter de diario antiguo. Combina cilindro (cristal), formas simétricas y luz.', en: 'An object with old-journal character. It combines a cylinder (glass), symmetric shapes and light.' },
    steps: {
      es: ['Traza un eje vertical. Dibuja la base (una elipse ancha) y la tapa (un cono pequeño).', 'Une base y tapa con cuatro barras verticales y añade el cristal abombado y el asa en forma de arco.', 'Deja el centro blanco (la llama) y sombrea alrededor; oscurece las barras del lado en sombra.'],
      en: ['Draw a vertical axis. Draw the base (a wide ellipse) and the top (a small cone).', 'Join base and top with four vertical bars, then add the rounded glass and the arched handle.', 'Leave the center white (the flame) and shade around it; darken the bars on the shadow side.'],
    },
    materials: [M.hb, M.b2, M.eraser],
    svg: [
      '<path class="c" d="M100 10 V150"/><ellipse class="b" cx="100" cy="130" rx="30" ry="8"/><path class="b" d="M78 48 L100 30 L122 48 Z"/>',
      '<path class="b" d="M78 48 H122 M72 130 V122 H128 V130 M82 48 Q70 85 76 122 M118 48 Q130 85 124 122 M92 50 V121 M108 50 V121 M86 30 Q100 2 114 30"/>',
      '<path class="b" d="M100 95 Q94 86 100 74 Q106 86 100 95 Z"/>' + '<path class="s" d="M112 55 Q122 85 116 118 M115 55 Q125 85 119 118 M84 58 Q78 86 84 116"/>',
    ],
  },
  {
    id: 'pan', level: 2, difficulty: 1, cats: ['comida', 'objetos'],
    title: { es: 'Comida: pan en un plato', en: 'Food: bread on a plate' },
    explain: { es: 'Para la comida funciona dibujar primero el recipiente (elipses) y luego el alimento como formas redondeadas con textura.', en: 'For food, draw the dish first (ellipses) and then the food as rounded shapes with texture.' },
    steps: {
      es: ['Dibuja dos elipses concéntricas: el borde y el fondo del plato.', 'Encima, una forma alargada y abombada (la hogaza) que sobresale del plato. Añade los cortes diagonales en la corteza.', 'Sombrea la parte de abajo del pan y la sombra que proyecta en el plato; puntea un poco la corteza para darle textura.'],
      en: ['Draw two concentric ellipses: the rim and the bottom of the plate.', 'On top, a long domed shape (the loaf) sticking out of the plate. Add diagonal cuts on the crust.', 'Shade the underside of the bread and its shadow on the plate; dot the crust a little for texture.'],
    },
    materials: [M.hb, M.b2],
    svg: [
      '<ellipse class="b" cx="100" cy="105" rx="80" ry="24"/><ellipse class="c" cx="100" cy="105" rx="55" ry="15"/>',
      '<path class="b" d="M45 100 C45 60 155 55 160 95 C160 110 50 115 45 100 Z"/><path class="b" d="M70 75 Q78 82 80 92 M95 68 Q103 76 105 88 M120 68 Q128 76 130 88"/>',
      '<path class="s" d="M52 104 Q100 116 155 100 M56 108 Q100 118 150 104 M70 112 Q100 120 140 110"/><path class="s" d="M60 85 h.5 M85 80 h.5 M110 76 h.5 M140 82 h.5 M75 95 h.5 M125 92 h.5"/>',
    ],
  },
  {
    id: 'bici', level: 2, difficulty: 3, cats: ['vehiculos'],
    title: { es: 'Vehículos: una bicicleta', en: 'Vehicles: a bicycle' },
    explain: { es: 'Los vehículos se construyen con ruedas (círculos iguales) y un armazón de líneas rectas. La bicicleta es el más sencillo para empezar.', en: 'Vehicles are built from wheels (equal circles) and a frame of straight lines. The bicycle is the simplest to start with.' },
    steps: {
      es: ['Dibuja dos círculos iguales separados por un círculo de distancia, sobre la misma línea de suelo.', 'Traza el cuadro: un triángulo desde el eje trasero hasta el pedal, y otro hasta el manillar. Añade sillín y manillar.', 'Repasa las ruedas con doble línea, dibuja algunos radios y la cadena. Sombrea la sombra bajo las ruedas.'],
      en: ['Draw two equal circles one circle apart, on the same ground line.', 'Draw the frame: a triangle from the rear axle to the pedal, another up to the handlebar. Add seat and handlebar.', 'Double-line the wheels, draw a few spokes and the chain. Add the shadow under the wheels.'],
    },
    materials: [M.hb, M.ruler],
    svg: [
      '<path class="c" d="M10 140 H190"/><circle class="b" cx="50" cy="105" r="35"/><circle class="b" cx="150" cy="105" r="35"/>',
      '<path class="b" d="M50 105 L95 108 L82 60 L50 105 M95 108 L135 62 L82 60 M135 62 L150 105 M76 52 H92 M128 48 L135 62 M124 46 Q132 44 140 50"/>',
      '<circle cx="50" cy="105" r="31"/><circle cx="150" cy="105" r="31"/><path class="s" d="M50 74 V136 M19 105 H81 M150 74 V136 M119 105 H181"/><circle cx="95" cy="108" r="6"/><path class="s" d="M20 141 H80 M120 141 H180"/>',
    ],
  },
  {
    id: 'decorativos', level: 2, difficulty: 1, cats: ['decorativos'],
    title: { es: 'Elementos decorativos', en: 'Decorative elements' },
    explain: { es: 'Separadores, cintas para títulos y esquinas. Son rápidos, dan unidad al cuaderno y sirven para soltar la mano antes de escribir.', en: 'Dividers, title banners and corners. They\'re quick, give the notebook unity and loosen your hand before writing.' },
    steps: {
      es: ['Separador: una línea ondulada larga con un rombo en el centro y dos puntos a los lados.', 'Cinta para títulos: un rectángulo con los extremos doblados hacia atrás y cortados en «V».', 'Esquina: una rama pequeña con tres hojas, para el ángulo superior de una página.'],
      en: ['Divider: a long wavy line with a diamond in the middle and two dots on the sides.', 'Title banner: a rectangle with the ends folded back and cut in a "V".', 'Corner: a small twig with three leaves, for the top corner of a page.'],
    },
    materials: [M.hb, M.pen],
    svg: [
      '<path class="b" d="M15 25 Q55 20 90 25 M110 25 Q145 30 185 24 M100 17 L106 25 L100 33 L94 25 Z"/><path class="b" d="M84 25 h.6 M116 25 h.6"/>',
      '<path class="b" d="M50 60 H150 V85 H50 Z M50 66 H30 L38 76 L30 90 H62 V85 M150 66 H170 L162 76 L170 90 H138 V85"/>',
      '<path class="b" d="M120 150 Q150 130 185 105 M140 138 Q132 124 144 118 Q148 132 140 138 Z M158 126 Q154 110 168 106 Q170 120 158 126 Z M172 114 Q178 100 190 102 Q184 114 172 114 Z"/>',
    ],
  },
  // ---------------- Nivel 3 ----------------
  {
    id: 'hoja', level: 3, difficulty: 1, cats: ['plantas'],
    title: { es: 'Una hoja', en: 'A leaf' },
    explain: { es: 'Las hojas son simétricas respecto al nervio central, pero nunca del todo. Dibujar varias distintas entrena el ojo para la naturaleza.', en: 'Leaves are symmetrical around the central vein, but never perfectly. Drawing several different ones trains your eye for nature.' },
    steps: {
      es: ['Traza el nervio central como una curva suave, con el tallo al final.', 'Dibuja el contorno a ambos lados, más ancho cerca de la base y en punta al final. Un borde algo dentado le da realismo.', 'Añade los nervios secundarios en diagonal hacia la punta y sombrea una mitad de la hoja.'],
      en: ['Draw the central vein as a gentle curve, with the stem at the end.', 'Draw the outline on both sides, wider near the base and pointed at the tip. A slightly serrated edge adds realism.', 'Add the secondary veins diagonally toward the tip and shade one half of the leaf.'],
    },
    materials: [M.hb, M.b2],
    svg: [
      '<path class="b" d="M40 140 Q90 90 165 25"/>',
      '<path class="b" d="M58 122 C50 80 100 30 165 25 C150 80 110 125 58 122 Z"/>',
      '<path d="M80 102 L72 82 M95 88 L90 64 M110 74 L108 50 M125 60 L126 40 M85 98 L102 104 M100 84 L120 90 M115 70 L135 72 M130 56 L148 54"/>' + '<path class="s" d="M68 116 Q100 100 150 40 M74 118 Q106 100 154 46 M82 118 Q112 100 156 54"/>',
    ],
  },
  {
    id: 'flor', level: 3, difficulty: 2, cats: ['flores', 'plantas'],
    title: { es: 'Una flor sencilla', en: 'A simple flower' },
    explain: { es: 'Una margarita o una flor silvestre se construye desde el centro hacia fuera. No hace falta que todos los pétalos sean iguales.', en: 'A daisy or wildflower is built from the center outward. The petals don\'t all need to match.' },
    steps: {
      es: ['Dibuja un círculo pequeño para el centro y un círculo grande suave que marque hasta dónde llegan los pétalos. Traza el tallo curvo.', 'Dibuja los pétalos como óvalos alargados desde el centro hasta el círculo exterior, variando un poco su tamaño. Añade dos hojas al tallo.', 'Puntea el centro y sombrea la base de cada pétalo, donde se junta con el centro.'],
      en: ['Draw a small circle for the center and a large light circle showing how far the petals reach. Draw the curved stem.', 'Draw the petals as long ovals from the center to the outer circle, varying their size a little. Add two leaves to the stem.', 'Stipple the center and shade the base of each petal, where it meets the center.'],
    },
    materials: [M.hb, M.b2],
    svg: [
      '<circle class="b" cx="100" cy="55" r="10"/><circle class="c" cx="100" cy="55" r="38"/><path class="b" d="M100 65 Q95 110 104 152"/>',
      '<path class="b" d="M100 45 Q92 25 100 17 Q108 25 100 45 M110 55 Q130 47 138 55 Q130 63 110 55 M90 55 Q70 47 62 55 Q70 63 90 55 M100 65 Q92 85 100 93 Q108 85 100 65 M107 48 Q122 30 128 34 Q126 44 107 48 M93 48 Q78 30 72 34 Q74 44 93 48 M107 62 Q124 78 128 74 Q124 64 107 62 M93 62 Q76 78 72 74 Q76 64 93 62"/><path class="b" d="M99 112 Q80 100 70 106 Q82 118 99 112 M101 128 Q120 116 130 122 Q118 134 101 128"/>',
      '<path class="s" d="M96 52 h.5 M100 50 h.5 M104 53 h.5 M98 57 h.5 M103 58 h.5 M100 54 h.5 M95 58 h.5"/><path class="s" d="M100 45 L100 38 M110 55 L117 55 M90 55 L83 55 M100 65 L100 72"/>',
    ],
  },
  {
    id: 'arbol', level: 3, difficulty: 2, cats: ['arboles', 'paisajes'],
    title: { es: 'Un árbol', en: 'A tree' },
    explain: { es: 'Un árbol se dibuja como masas de follaje, no hoja por hoja. Primero el tronco y las ramas principales; después las masas; al final la sombra.', en: 'A tree is drawn as masses of foliage, not leaf by leaf. First trunk and main branches; then the masses; finally the shadow.' },
    steps: {
      es: ['Traza el tronco, más ancho en la base, y abre tres o cuatro ramas principales en forma de «Y».', 'Rodea las ramas con nubes irregulares de follaje, unas delante de otras, dejando algún hueco por donde se vea el cielo.', 'Sombrea la parte de abajo de cada masa y el lado opuesto a la luz con trazos cortos y rizados. Marca la sombra en el suelo.'],
      en: ['Draw the trunk, wider at the base, and split three or four main branches in a "Y" shape.', 'Surround the branches with irregular clouds of foliage, overlapping, leaving a gap or two where the sky shows.', 'Shade the underside of each mass and the side away from light with short curly strokes. Mark the shadow on the ground.'],
    },
    materials: [M.hb, M.b2],
    svg: [
      '<path class="b" d="M92 150 Q96 120 94 95 L80 70 M94 95 L100 60 M100 95 L120 72 M108 150 Q104 120 106 95"/><path class="c" d="M60 150 H150"/>',
      '<path class="b" d="M70 85 Q50 80 55 62 Q48 45 68 40 Q70 22 92 25 Q105 10 120 25 Q142 22 142 42 Q160 52 148 68 Q152 86 130 86 Q120 96 104 88 Q90 96 80 88 Q74 90 70 85 Z"/>',
      '<path class="s" d="M75 84 q4 -4 8 0 q4 -4 8 0 M110 86 q4 -4 8 0 q4 -4 8 0 M138 70 q4 -4 8 0 M58 66 q4 -4 8 0 M125 50 q4 -4 8 0 q4 -4 8 0"/><path class="s" d="M70 150 Q100 144 140 150 M78 153 Q100 149 132 153"/>',
    ],
  },
  {
    id: 'montanas', level: 3, difficulty: 2, cats: ['montanas', 'paisajes'],
    title: { es: 'Montañas', en: 'Mountains' },
    explain: { es: 'Las montañas lejanas son más claras y con menos detalle; las cercanas, más oscuras y definidas. Esa diferencia crea la sensación de distancia.', en: 'Distant mountains are lighter and less detailed; close ones darker and sharper. That difference creates the feeling of distance.' },
    steps: {
      es: ['Traza el horizonte bajo y la silueta de la cordillera del fondo con una línea suave y quebrada.', 'Dibuja una segunda cordillera más cercana, más grande y con un trazo más firme, que tape parte de la primera.', 'Sombrea las laderas de un solo lado de cada pico con líneas en la dirección de la pendiente. Deja nieve (blanco) en las cimas altas.'],
      en: ['Draw a low horizon and the outline of the far range with a light, broken line.', 'Draw a second, closer range, larger and with a firmer line, overlapping the first.', 'Shade one side of each peak with lines following the slope. Leave snow (white) on the high peaks.'],
    },
    materials: [M.hb, M.b2],
    svg: [
      '<path class="c" d="M10 130 H190"/><path d="M10 100 L45 70 L65 85 L100 45 L130 80 L150 65 L190 95" stroke-opacity=".6"/>',
      '<path class="b" d="M10 130 L55 85 L80 105 L120 60 L160 110 L175 100 L190 115"/>',
      '<path class="s" d="M120 60 L130 75 M120 60 L136 82 M124 68 L142 90 M128 76 L148 98 M132 84 L154 104 M55 85 L62 96 M58 90 L70 102 M62 96 L76 108"/><path d="M112 70 L120 60 L128 70 L122 67 L118 72 Z"/>',
    ],
  },
  {
    id: 'nubes', level: 3, difficulty: 1, cats: ['paisajes'],
    title: { es: 'Nubes', en: 'Clouds' },
    explain: { es: 'Las nubes de buen tiempo tienen la parte de arriba redondeada y la de abajo casi plana. Unas pocas bastan para llenar un cielo.', en: 'Fair-weather clouds are rounded on top and almost flat underneath. A few are enough to fill a sky.' },
    steps: {
      es: ['Traza una línea horizontal suave: será la base plana de la nube.', 'Sobre ella, encadena curvas de distinto tamaño, más grandes en el centro.', 'Sombrea la franja de abajo con trazos horizontales; añade una nube pequeña y lejana más clara.'],
      en: ['Draw a light horizontal line: it will be the flat base of the cloud.', 'On top of it, chain curves of different sizes, larger in the middle.', 'Shade the bottom strip with horizontal strokes; add a small, lighter cloud far away.'],
    },
    materials: [M.hb, M.b2],
    svg: [
      '<path class="c" d="M30 100 H170"/>',
      '<path class="b" d="M30 100 Q25 85 42 82 Q42 62 66 64 Q75 40 102 48 Q120 34 138 52 Q160 50 160 72 Q176 78 170 100"/>',
      '<path class="s" d="M36 96 H166 M42 92 H160 M54 88 H150"/><path d="M130 25 Q128 18 136 17 Q140 10 150 15 Q160 14 160 22 Q166 24 164 28 H130 Z" stroke-opacity=".6"/>',
    ],
  },
  // ---------------- Nivel 4 ----------------
  {
    id: 'ave', level: 4, difficulty: 2, cats: ['animales'],
    title: { es: 'Un ave posada', en: 'A perched bird' },
    explain: { es: 'Casi todos los pájaros pequeños se construyen con dos óvalos: uno grande inclinado para el cuerpo y uno pequeño para la cabeza.', en: 'Almost all small birds are built from two ovals: a large tilted one for the body and a small one for the head.' },
    steps: {
      es: ['Dibuja un óvalo inclinado (cuerpo) y un círculo pequeño arriba a la izquierda (cabeza). Traza la rama debajo.', 'Une cabeza y cuerpo con curvas suaves, añade el pico triangular, el ojo, la cola alargada y las patas agarradas a la rama.', 'Dibuja el ala como una forma de hoja sobre el cuerpo, con algunas plumas al final. Sombrea el ala y el vientre.'],
      en: ['Draw a tilted oval (body) and a small circle at the upper left (head). Draw the branch underneath.', 'Join head and body with smooth curves, add the triangular beak, the eye, the long tail and the feet gripping the branch.', 'Draw the wing as a leaf shape on the body, with a few feathers at the end. Shade the wing and belly.'],
    },
    materials: [M.hb, M.b2],
    svg: [
      '<ellipse class="c" cx="100" cy="80" rx="38" ry="25" transform="rotate(-20 100 80)"/><circle class="c" cx="68" cy="52" r="15"/><path class="b" d="M20 125 Q100 115 185 128"/>',
      '<path class="b" d="M55 48 Q62 36 76 40 Q86 46 84 60 Q120 56 136 76 L172 70 L168 82 L138 90 Q120 110 92 104 Q68 98 62 72 Q54 62 55 48 Z M55 50 L44 55 L56 57"/><circle cx="66" cy="50" r="2" fill="currentColor"/><path class="b" d="M92 104 L90 120 M84 120 L96 120 M108 104 L110 120 M104 120 L116 120"/>',
      '<path class="b" d="M88 70 Q118 64 138 86 Q112 92 92 84 Z"/><path class="s" d="M98 76 L130 84 M96 80 L124 88 M72 80 Q80 96 96 100 M76 86 Q84 98 100 102"/>',
    ],
  },
  {
    id: 'gato', level: 4, difficulty: 2, cats: ['animales'],
    title: { es: 'Un gato sentado', en: 'A sitting cat' },
    explain: { es: 'Un gato sentado es una pera con una cabeza redonda encima. La cola envolviendo las patas lo hace reconocible al instante.', en: 'A sitting cat is a pear with a round head on top. The tail wrapped around the paws makes it instantly recognizable.' },
    steps: {
      es: ['Dibuja un círculo (cabeza) y debajo una forma de pera (cuerpo), algo más ancha abajo.', 'Añade las orejas triangulares, une cabeza y cuerpo, marca las patas delanteras rectas y la cola rodeándolas.', 'Dibuja ojos, nariz y bigotes con trazos ligeros. Sombrea la espalda y debajo de la cabeza.'],
      en: ['Draw a circle (head) and below it a pear shape (body), a bit wider at the bottom.', 'Add triangular ears, join head and body, mark the straight front legs and the tail wrapping around them.', 'Draw eyes, nose and whiskers with light strokes. Shade the back and under the head.'],
    },
    materials: [M.hb, M.b2],
    svg: [
      '<circle class="c" cx="90" cy="45" r="22"/><path class="c" d="M75 65 Q55 100 62 140 H125 Q135 100 108 65"/>',
      '<path class="b" d="M72 34 L70 14 L84 25 M98 25 L110 14 L109 34 M70 34 Q66 58 80 66 Q92 70 104 66 Q114 58 109 34 M80 66 Q56 96 62 140 H124 Q134 102 104 66 M82 98 V140 M96 98 V140 M124 140 Q160 140 150 118"/>',
      '<path class="b" d="M80 44 h5 M96 44 h5 M90 52 l-2 2 h4 Z M74 54 L60 52 M74 57 L62 60 M106 54 L120 52 M106 57 L118 60"/><path class="s" d="M110 74 Q128 100 122 136 M114 76 Q132 102 126 136 M84 68 Q92 74 100 68"/>',
    ],
  },
  {
    id: 'perro', level: 4, difficulty: 3, cats: ['animales'],
    title: { es: 'Un perro de perfil', en: 'A dog in profile' },
    explain: { es: 'De perfil, el cuerpo de un perro cabe en un rectángulo con un círculo en cada extremo (pecho y cadera). La cabeza es un círculo con un hocico rectangular.', en: 'In profile, a dog\'s body fits in a rectangle with a circle at each end (chest and hips). The head is a circle with a rectangular muzzle.' },
    steps: {
      es: ['Dibuja dos círculos (pecho y cadera) unidos por la línea de la espalda. Arriba a la izquierda, un círculo para la cabeza y un rectángulo corto para el hocico.', 'Traza las cuatro patas como líneas con articulaciones marcadas, el cuello, la oreja caída y la cola.', 'Repasa el contorno uniendo todas las formas, borra las guías y sombrea la barriga y las patas del fondo.'],
      en: ['Draw two circles (chest and hips) joined by the back line. At the upper left, a circle for the head and a short rectangle for the muzzle.', 'Draw the four legs as lines with marked joints, the neck, the floppy ear and the tail.', 'Go over the outline joining all shapes, erase the guides and shade the belly and far legs.'],
    },
    materials: [M.hb, M.b2, M.eraser],
    svg: [
      '<circle class="c" cx="75" cy="85" r="22"/><circle class="c" cx="135" cy="85" r="20"/><path class="c" d="M75 63 H135"/><circle class="c" cx="50" cy="50" r="15"/><path class="c" d="M36 48 H20 V60 H40"/>',
      '<path class="c" d="M65 104 L62 125 L64 145 M82 106 L84 126 L82 145 M128 102 L126 125 L130 145 M145 100 L150 122 L146 145 M150 78 Q168 70 172 55"/><path class="b" d="M44 38 Q36 50 42 64"/>',
      '<path class="b" d="M22 50 Q30 36 50 35 Q62 36 66 52 L72 64 Q105 58 140 64 Q158 68 155 92 L150 120 L148 145 H142 L140 120 L130 108 Q110 112 88 108 L86 128 L86 145 H80 L76 112 L68 110 L66 128 L68 145 H62 L58 110 Q52 90 54 72 Q44 66 38 62 L22 60 Z M150 74 Q166 66 172 52"/><circle cx="44" cy="46" r="1.8" fill="currentColor"/><path class="s" d="M90 104 Q110 108 128 104 M92 100 Q110 104 126 100"/>',
    ],
  },
  {
    id: 'caballo', level: 4, difficulty: 3, cats: ['caballos', 'animales'],
    title: { es: 'Un caballo de perfil', en: 'A horse in profile' },
    explain: { es: 'El caballo es el animal del diario de Arthur. Se construye como el perro, pero con el pecho alto, el cuello largo y patas finas con articulaciones marcadas. Es difícil: repítelo varias veces sin buscar la perfección.', en: "The horse is the animal of Arthur's journal. It's built like the dog, but with a high chest, a long neck and thin legs with marked joints. It's hard: repeat it several times without chasing perfection." },
    steps: {
      es: ['Dibuja dos círculos grandes (pecho y cuartos traseros) a la misma altura, separados un círculo. Desde el pecho, un cuello inclinado hacia arriba que termina en una cuña (cabeza).', 'Traza las patas: largas, rectas, con la rodilla delantera y el corvejón trasero marcados, y cascos pequeños. Añade crin y cola.', 'Une todo en un contorno continuo, borra las guías y sombrea el vientre, el cuello por debajo y las patas del fondo.'],
      en: ['Draw two large circles (chest and hindquarters) at the same height, one circle apart. From the chest, a neck slanting upward ending in a wedge (head).', 'Draw the legs: long, straight, with the front knee and rear hock marked, and small hooves. Add mane and tail.', 'Join everything into one continuous outline, erase the guides and shade the belly, the underside of the neck and the far legs.'],
    },
    materials: [M.hb, M.b2, M.eraser],
    svg: [
      '<circle class="c" cx="72" cy="78" r="24"/><circle class="c" cx="140" cy="78" r="24"/><path class="c" d="M60 58 L40 28 M40 28 L22 40 L30 50 L52 44"/>',
      '<path class="c" d="M62 100 L60 122 L62 148 M80 100 L84 122 L82 148 M132 100 L128 120 L134 148 M150 98 L158 118 L152 148"/><path class="b" d="M44 24 Q58 30 66 52 M162 70 Q180 90 172 124"/>',
      '<path class="b" d="M24 38 L40 22 Q48 18 52 24 L66 52 Q100 56 138 54 Q166 56 164 86 Q162 100 154 104 L158 120 L154 146 H148 L150 120 L138 106 Q110 110 86 106 L86 124 L84 146 H78 L78 124 L70 106 L66 126 L66 146 H60 L58 124 Q50 100 52 76 Q46 62 44 50 L32 50 Z"/><circle cx="38" cy="32" r="1.6" fill="currentColor"/><path class="s" d="M88 102 Q112 106 136 102 M90 98 Q112 102 134 98 M52 66 Q56 78 58 90"/>',
    ],
  },
  {
    id: 'pez', level: 4, difficulty: 1, cats: ['animales'],
    title: { es: 'Otros animales: un pez', en: 'Other animals: a fish' },
    explain: { es: 'Un buen ejercicio de transición: forma simple, detalles repetitivos (escamas) y una curva de movimiento.', en: 'A good transition exercise: a simple shape, repetitive details (scales) and a curve of motion.' },
    steps: {
      es: ['Dibuja un óvalo alargado con una ligera curva, como si el pez nadara.', 'Añade la cola en «V», las aletas (dorsal, pectoral y ventral), la boca y el ojo.', 'Marca la línea lateral y unas escamas en forma de «U» pequeñas; sombrea el lomo.'],
      en: ['Draw a long oval with a slight curve, as if the fish were swimming.', 'Add the "V" tail, the fins (dorsal, pectoral and ventral), the mouth and the eye.', 'Mark the lateral line and a few small "U" scales; shade the back.'],
    },
    materials: [M.hb],
    svg: [
      '<path class="c" d="M30 80 Q90 40 150 75 Q90 110 30 80 Z"/>',
      '<path class="b" d="M30 80 Q90 40 150 75 Q90 110 30 80 Z M150 75 L180 52 L172 78 L182 102 Z M80 56 Q95 40 112 56 M70 96 L64 110 L84 100 M60 84 L52 96 L68 92"/><circle cx="45" cy="76" r="3"/><path class="b" d="M30 80 L38 84"/>',
      '<path class="s" d="M48 80 Q100 70 148 76"/><path class="s" d="M80 72 q4 4 8 0 M92 70 q4 4 8 0 M104 70 q4 4 8 0 M116 71 q4 4 8 0 M86 82 q4 4 8 0 M98 80 q4 4 8 0 M110 80 q4 4 8 0 M50 72 Q90 52 140 70"/>',
    ],
  },
  // ---------------- Nivel 5 ----------------
  {
    id: 'paisaje', level: 5, difficulty: 2, cats: ['paisajes'],
    title: { es: 'Un paisaje sencillo', en: 'A simple landscape' },
    explain: { es: 'Un paisaje se ordena en tres planos: cerca (detalle y oscuro), medio y lejos (claro y simple). Coloca el horizonte en un tercio, no en el centro.', en: 'A landscape is organized in three planes: near (detailed, dark), middle, and far (light, simple). Put the horizon on a third, not in the middle.' },
    steps: {
      es: ['Divide el recuadro en tercios con líneas suaves y traza el horizonte sobre el tercio inferior.', 'Dibuja las colinas lejanas, un grupo de árboles en el plano medio y una roca o un poste en primer plano.', 'Sombrea más fuerte lo cercano y deja suave lo lejano. Un camino que se estrecha hacia el fondo une los tres planos.'],
      en: ['Divide the frame into thirds with light lines and draw the horizon on the lower third.', 'Draw the far hills, a group of trees in the middle ground and a rock or post in the foreground.', 'Shade the near things strongly and keep the far ones light. A path narrowing into the distance ties the three planes together.'],
    },
    materials: [M.hb, M.b2],
    svg: [
      '<path class="c" d="M10 10 H190 V150 H10 Z M70 10 V150 M130 10 V150 M10 57 H190 M10 103 H190"/><path class="b" d="M10 103 H190"/>',
      '<path d="M10 95 Q50 75 90 90 Q130 70 190 88" stroke-opacity=".6"/><path class="b" d="M120 103 L126 82 L132 103 M134 103 L141 76 L148 103 M150 103 L155 86 L160 103"/><path class="b" d="M25 150 Q30 128 50 126 Q66 128 68 150"/>',
      '<path class="b" d="M90 150 Q100 125 112 104 M130 150 Q118 125 116 104"/>' + hatch(28, 132, 36, 18, 3) + '<path class="s" d="M128 98 L132 92 M138 98 L144 88 M152 99 L156 92"/>',
    ],
  },
  {
    id: 'cabana', level: 5, difficulty: 3, cats: ['edificios'],
    title: { es: 'Un edificio: cabaña', en: 'A building: a cabin' },
    explain: { es: 'Los edificios usan la caja del nivel 1 con un tejado triangular. Las líneas de los troncos o tablas siguen la perspectiva y dan textura.', en: 'Buildings use the box from level 1 with a triangular roof. Log or plank lines follow the perspective and add texture.' },
    steps: {
      es: ['Dibuja la fachada (rectángulo) y la pared lateral que se aleja, más estrecha.', 'Sube el triángulo del tejado sobre la fachada y une su cumbre con la pared lateral. Añade puerta, ventana y chimenea.', 'Traza las líneas horizontales de los troncos siguiendo la inclinación de cada pared. Sombrea la pared lateral y bajo el alero.'],
      en: ['Draw the front wall (rectangle) and the receding side wall, narrower.', 'Raise the roof triangle over the front and join its peak to the side wall. Add door, window and chimney.', 'Draw the horizontal log lines following each wall\'s slant. Shade the side wall and under the eaves.'],
    },
    materials: [M.hb, M.b2, M.ruler],
    svg: [
      '<path class="b" d="M40 80 H110 V140 H40 Z M110 80 L165 70 V128 L110 140"/>',
      '<path class="b" d="M34 82 L75 40 L116 82 M75 40 L130 32 L170 72 M60 140 V108 H82 V140 M125 92 H145 V110 H125 Z M140 38 V22 H150 V44"/>',
      '<path class="s" d="M40 92 H60 M82 92 H110 M40 104 H60 M82 104 H110 M40 116 H60 M82 116 H110 M40 128 H60 M82 128 H110 M110 90 L165 80 M110 102 L125 99 M145 95 L165 91 M110 116 L165 106 M110 128 L165 117"/>' + '<path class="s" d="M118 84 L168 74 M122 88 L166 79"/>',
    ],
  },
  {
    id: 'silueta', level: 5, difficulty: 2, cats: ['personas'],
    title: { es: 'Siluetas humanas', en: 'Human silhouettes' },
    explain: { es: 'Una figura de pie mide unas siete cabezas. Empieza por una línea de acción (la postura) y un esqueleto de palos; el volumen viene después.', en: 'A standing figure is about seven heads tall. Start with a line of action (the pose) and a stick skeleton; volume comes later.' },
    steps: {
      es: ['Marca siete divisiones iguales en vertical. Dibuja la cabeza en la primera y una línea de acción curva para la postura.', 'Construye el esqueleto: hombros a la altura 2, cadera a la 4, rodillas a la 5,5. Brazos hasta medio muslo.', 'Rellena con formas sencillas (óvalos para torso y cadera, cilindros para extremidades) y oscurece la silueta completa.'],
      en: ['Mark seven equal vertical divisions. Draw the head in the first and a curved line of action for the pose.', 'Build the skeleton: shoulders at mark 2, hips at 4, knees at 5.5. Arms reach mid-thigh.', 'Fill with simple shapes (ovals for torso and hips, cylinders for limbs) and darken the whole silhouette.'],
    },
    materials: [M.hb, M.b2],
    svg: [
      '<path class="c" d="M40 12 H60 M40 32 H60 M40 52 H60 M40 72 H60 M40 92 H60 M40 112 H60 M40 132 H60 M40 152 H60"/><ellipse class="b" cx="100" cy="22" rx="8" ry="10"/><path class="c" d="M102 32 Q96 80 104 152"/>',
      '<path class="b" d="M100 32 V40 M84 44 H116 M100 44 L98 82 M90 82 H108 M90 82 L86 118 L88 150 M108 82 L112 118 L110 150 M84 44 L78 70 L76 96 M116 44 L124 70 L122 96"/>',
      '<path class="b" d="M86 44 Q100 40 114 44 L112 78 Q100 84 90 78 Z M89 82 Q100 86 109 82 L112 118 L110 150 H104 L100 100 L94 150 H88 L86 118 Z M84 46 L76 96 L80 96 L88 60 M116 46 L124 96 L120 96 L112 60"/>' + '<path class="s" d="M90 50 L110 50 M90 56 L110 56 M90 62 L110 62 M91 68 L109 68 M92 74 L108 74"/>',
    ],
  },
  {
    id: 'rostro', level: 5, difficulty: 3, cats: ['rostros', 'personas'],
    title: { es: 'Proporciones del rostro', en: 'Face proportions' },
    explain: { es: 'Los ojos están a media altura de la cabeza (casi todos los principiantes los ponen demasiado arriba). Con unas pocas guías, cualquier cara empieza a parecer una cara.', en: 'The eyes sit halfway down the head (almost every beginner puts them too high). With a few guides, any face starts to look like a face.' },
    steps: {
      es: ['Dibuja un óvalo con forma de huevo invertido. Traza una línea vertical por el centro y una horizontal a media altura: ahí van los ojos.', 'Divide la mitad inferior: la base de la nariz a la mitad de esa parte, la boca a un tercio por debajo de la nariz. Las orejas van entre la línea de los ojos y la nariz.', 'Dibuja ojos (separados por el ancho de un ojo), nariz, boca, cejas y el pelo, que empieza por encima del óvalo. Sombrea bajo la nariz, el labio inferior y los laterales.'],
      en: ['Draw an upside-down egg oval. Draw a vertical center line and a horizontal one halfway down: the eyes go there.', 'Divide the lower half: the base of the nose halfway, the mouth a third below the nose. The ears sit between the eye line and the nose.', 'Draw eyes (one eye-width apart), nose, mouth, eyebrows and hair, which starts above the oval. Shade under the nose, the lower lip and the sides.'],
    },
    materials: [M.hb, M.b2, M.eraser],
    svg: [
      '<path class="b" d="M100 15 C140 15 150 60 140 95 C132 125 115 145 100 145 C85 145 68 125 60 95 C50 60 60 15 100 15 Z"/><path class="c" d="M100 15 V145 M55 80 H145"/>',
      '<path class="c" d="M60 112 H140 M70 125 H130"/><path class="b" d="M58 80 Q50 90 56 106 Q60 112 63 110 M142 80 Q150 90 144 106 Q140 112 137 110"/>',
      '<path class="b" d="M72 80 Q80 74 88 80 Q80 84 72 80 Z M112 80 Q120 74 128 80 Q120 84 112 80 Z M70 70 Q80 64 90 69 M110 69 Q120 64 130 70 M100 84 L96 108 Q100 112 106 108 M88 124 Q100 128 112 124 M88 124 Q100 122 112 124"/><circle cx="80" cy="79" r="2" fill="currentColor"/><circle cx="120" cy="79" r="2" fill="currentColor"/><path class="b" d="M60 60 Q66 20 100 18 Q140 18 142 62 Q130 34 100 34 Q74 34 60 60 Z"/><path class="s" d="M98 108 Q100 114 104 110 M92 128 Q100 132 108 128 M138 90 Q136 110 128 124 M62 90 Q64 110 72 124"/>',
    ],
  },
  {
    id: 'figuras', level: 6, difficulty: 3, cats: ['personas'],
    title: { es: 'Personas en diferentes posiciones', en: 'People in different poses' },
    explain: { es: 'Para dibujar posturas, olvida los detalles: captura el gesto en 30 segundos con una línea de acción y palos. Haz muchas, rápido.', en: 'To draw poses, forget the details: capture the gesture in 30 seconds with a line of action and sticks. Do many, fast.' },
    steps: {
      es: ['Observa a alguien (o una foto) y traza solo la línea de acción: la curva principal del cuerpo.', 'Añade cabeza, hombros, cadera y extremidades como palos, respetando el ángulo de cada uno.', 'Engrosa las formas con trazo rápido. Prueba: alguien sentado, alguien caminando, alguien agachado.'],
      en: ['Watch someone (or a photo) and draw only the line of action: the main curve of the body.', 'Add head, shoulders, hips and limbs as sticks, keeping each one\'s angle.', 'Thicken the shapes with quick strokes. Try: someone sitting, someone walking, someone crouching.'],
    },
    materials: [M.hb],
    svg: [
      '<path class="c" d="M40 30 Q30 80 45 140 M100 30 Q110 70 95 110 M160 40 Q150 90 160 140"/>',
      '<circle class="b" cx="42" cy="22" r="7"/><path class="b" d="M40 30 L38 75 M28 40 H50 M38 75 L30 110 L36 145 M38 75 L50 108 L44 145 M28 40 L20 70 M50 40 L58 68"/><circle class="b" cx="100" cy="22" r="7"/><path class="b" d="M100 30 L104 70 M90 38 H112 M104 70 H130 L130 110 M104 70 L120 72 L122 110 M90 38 L96 66 L110 64 M112 38 L120 58"/><path class="b" d="M80 70 H140 M84 70 V110 M136 70 V110"/><circle class="b" cx="160" cy="62" r="7"/><path class="b" d="M158 70 L152 100 M148 76 H170 M152 100 L170 112 L162 140 M152 100 L140 120 L150 140 M148 76 L140 96 M170 76 L176 100"/>',
      '<path class="s" d="M34 36 L46 36 M34 44 L44 44 M34 52 L44 52 M96 40 L110 40 M98 48 L108 48 M152 80 L166 80 M152 88 L164 88"/>',
    ],
  },
  // ---------------- Nivel 6 ----------------
  {
    id: 'escena', level: 6, difficulty: 3, cats: ['escenas'],
    title: { es: 'Una escena completa: la hoguera', en: 'A full scene: the campfire' },
    explain: { es: 'Una escena necesita un protagonista claro. Haz antes un boceto en miniatura (del tamaño de un sello) para decidir dónde va cada cosa.', en: 'A scene needs a clear main subject. First make a tiny thumbnail (stamp-sized) to decide where everything goes.' },
    steps: {
      es: ['Miniatura: encuadra la escena y coloca el protagonista (la hoguera) en un punto fuerte, cerca de un cruce de tercios.', 'Dibuja la hoguera (troncos cruzados y llamas), una figura sentada a un lado y los árboles del fondo como siluetas.', 'Deja la luz del fuego en blanco y sombrea lo que está de espaldas a la llama. El fondo, oscuro y simple.'],
      en: ['Thumbnail: frame the scene and place the subject (the fire) on a strong point, near a crossing of thirds.', 'Draw the fire (crossed logs and flames), a seated figure on one side and the background trees as silhouettes.', 'Keep the firelight white and shade what faces away from the flame. The background, dark and simple.'],
    },
    materials: [M.hb, M.b2, M.eraser],
    svg: [
      '<path class="c" d="M10 10 H190 V150 H10 Z M70 10 V150 M130 10 V150 M10 57 H190 M10 103 H190"/><circle class="c" cx="70" cy="103" r="14"/>',
      '<path class="b" d="M50 120 L92 108 M52 108 L90 122 M70 112 Q58 96 66 80 Q70 92 74 86 Q76 98 82 90 Q86 104 74 112"/><path class="b" d="M120 120 Q118 96 128 92 Q140 92 140 120 M128 92 Q128 80 134 80 Q140 82 138 92"/><path class="b" d="M150 110 L160 40 L170 110 M172 110 L182 50 L190 110 M20 108 L28 50 L36 108"/>',
      hatch(150, 40, 40, 70, 4) + hatch(15, 50, 24, 58, 4) + '<path class="s" d="M10 125 Q100 118 190 126 M10 135 Q100 128 190 136 M136 96 L140 118"/>',
    ],
  },
  {
    id: 'profundidad', level: 6, difficulty: 3, cats: ['paisajes', 'escenas'],
    title: { es: 'Paisaje con profundidad', en: 'Landscape with depth' },
    explain: { es: 'La profundidad sale de tres trucos: lo lejano es más pequeño, más alto en el papel y más claro. Un camino o un río que se estrecha lo refuerza.', en: 'Depth comes from three tricks: far things are smaller, higher on the page and lighter. A path or river that narrows reinforces it.' },
    steps: {
      es: ['Marca el horizonte y un punto de fuga en él. Traza un camino ancho abajo que se estrecha hacia ese punto.', 'Coloca árboles a lo largo del camino: grandes y detallados abajo, cada vez más pequeños y simples hacia el horizonte.', 'Sombrea fuerte el primer plano y casi nada el fondo. Añade montañas lejanas con una sola línea suave.'],
      en: ['Mark the horizon and a vanishing point on it. Draw a wide path at the bottom narrowing toward that point.', 'Place trees along the path: large and detailed at the bottom, smaller and simpler toward the horizon.', 'Shade the foreground strongly and the background barely. Add distant mountains with one light line.'],
    },
    materials: [M.hb, M.b2],
    svg: [
      '<path class="c" d="M10 70 H190"/><circle class="c" cx="110" cy="70" r="2"/><path class="b" d="M40 150 L106 72 M180 150 L114 72"/>',
      '<path class="b" d="M30 140 L40 90 L50 140 M35 115 H45 M148 140 L158 92 L168 140 M152 115 H164 M70 108 L76 86 L82 108 M128 106 L133 88 L138 106 M94 82 L97 74 L100 82 M118 82 L121 75 L124 82"/>',
      '<path d="M10 66 Q50 48 90 60 Q130 44 190 62" stroke-opacity=".45"/>' + hatch(32, 95, 16, 45, 3) + hatch(150, 97, 16, 43, 3) + '<path class="s" d="M60 150 L70 130 M75 150 L82 132 M150 150 L142 132 M165 150 L154 130"/>',
    ],
  },
  {
    id: 'mapa', level: 6, difficulty: 2, cats: ['mapas'],
    title: { es: 'Un mapa del recorrido', en: 'A map of the route' },
    explain: { es: 'Un mapa de diario no tiene que ser exacto: es un recuerdo del camino. Usa símbolos simples para los lugares y una línea discontinua para el recorrido.', en: "A journal map doesn't need to be accurate: it's a memory of the route. Use simple symbols for places and a dashed line for the path." },
    steps: {
      es: ['Dibuja la rosa de los vientos en una esquina y los límites naturales: un río, una costa o una cordillera.', 'Coloca los lugares que visitaste con símbolos (casa, árbol, puente, montaña) y únelos con una línea discontinua.', 'Escribe los nombres en letra pequeña, marca una «X» en el lugar más importante y añade alguna nota al margen.'],
      en: ['Draw a compass rose in a corner and the natural borders: a river, a coast or a mountain range.', 'Place the spots you visited with symbols (house, tree, bridge, mountain) and link them with a dashed line.', 'Write the names in small letters, mark an "X" on the most important spot and add a note in the margin.'],
    },
    materials: [M.hb, M.pen],
    svg: [
      '<circle class="b" cx="165" cy="30" r="12"/><path class="b" d="M165 14 V46 M149 30 H181 M165 18 L168 30 L165 42 L162 30 Z"/><path class="b" d="M10 110 Q50 100 70 120 Q90 140 130 130 Q160 122 190 140"/>',
      '<path class="b" d="M30 50 L40 40 L50 50 V62 H30 Z M100 60 L94 72 H106 Z M100 72 V76 M140 80 L150 64 L160 80 M76 118 L90 112 M76 124 L90 118"/><path class="b" d="M42 62 Q60 80 98 76 Q120 74 142 82" stroke-dasharray="4 4"/>',
      '<path class="b" d="M146 96 L154 104 M154 96 L146 104"/><path class="s" d="M28 70 H54 M88 84 H112 M135 112 H170"/>',
    ],
  },
  {
    id: 'pagina', level: 6, difficulty: 3, cats: ['escenas', 'decorativos'],
    title: { es: 'Ilustración para una página completa', en: 'A full-page illustration' },
    explain: { es: 'En una página ilustrada, el dibujo se desvanece por los bordes (viñeta) en lugar de terminar en un marco. El texto puede rodearlo o ir en una cinta.', en: 'On an illustrated page, the drawing fades out at the edges (vignette) instead of ending in a frame. The text can wrap around it or sit on a banner.' },
    steps: {
      es: ['Encaja la página: deja márgenes, reserva arriba una cinta para el título y un hueco abajo para una línea de texto.', 'Dibuja el motivo principal en el centro (aquí, un paisaje con árbol) sin cerrarlo con un marco.', 'Sombrea más en el centro y deja que el trazo se aclare y se abra hacia los bordes. Escribe el título en la cinta.'],
      en: ['Lay out the page: leave margins, reserve a banner at the top for the title and a space at the bottom for a line of text.', 'Draw the main subject in the center (here, a landscape with a tree) without closing it in a frame.', 'Shade more in the center and let the strokes lighten and open toward the edges. Write the title on the banner.'],
    },
    materials: [M.hb, M.b2, M.pen],
    svg: [
      '<path class="c" d="M45 5 H155 V155 H45 Z"/><path class="b" d="M65 18 H135 V32 H65 Z M65 22 H55 L60 28 L55 34 H70 M135 22 H145 L140 28 L145 34 H130"/><path class="c" d="M60 140 H140"/>',
      '<path class="b" d="M55 110 Q80 96 100 104 Q120 96 145 108 M98 104 Q100 80 96 64 M96 64 Q80 62 80 52 Q78 42 92 42 Q96 34 106 40 Q118 38 118 50 Q122 62 106 64 Z"/>',
      '<path class="s" d="M60 116 Q100 110 140 116 M66 122 Q100 117 134 122 M76 127 Q100 124 124 127"/><path class="s" d="M84 54 q3 -3 6 0 M100 58 q3 -3 6 0 M108 48 q3 -3 6 0"/><path class="b" d="M78 26 H122" stroke-opacity=".6"/>',
    ],
  },
];
