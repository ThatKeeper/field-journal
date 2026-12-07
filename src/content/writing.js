// Aprender a escribir: técnicas con ejemplos originales, ejercicios y variedad.

export const TECHNIQUES = [
  {
    id: 'comenzar',
    title: { es: 'Cómo comenzar una entrada', en: 'How to start an entry' },
    body: {
      es: 'La primera frase no tiene que resumir el día: basta con que te meta en él. Empieza por un hecho concreto, un lugar, una hora o una sensación física. Evita «Hoy fue un día…»: es cómodo, pero si lo usas siempre todas las entradas suenan igual.',
      en: 'The first sentence doesn\'t need to sum up the day: it just has to drop you into it. Start with a concrete fact, a place, a time or a physical sensation. Avoid "Today was a…": it\'s easy, but if you always use it every entry sounds the same.',
    },
    examples: {
      es: ['Llovió toda la mañana, de esa lluvia fina que no moja hasta que ya estás empapado.', 'A las siete ya estaba en la parada, y el autobús, como siempre, no.', 'Me encontré a Tomás donde menos lo esperaba: en la cola de la farmacia.'],
      en: ["It rained all morning, that fine rain that doesn't soak you until you're already drenched.", 'By seven I was at the bus stop, and the bus, as usual, was not.', 'Ran into Tom where I least expected: in line at the pharmacy.'],
    },
  },
  {
    id: 'narrar',
    title: { es: 'Cómo narrar acontecimientos', en: 'How to narrate events' },
    body: {
      es: 'Cuenta las cosas en el orden en que pasaron y elige: no todo merece el mismo espacio. Resume lo rutinario en una frase y detente en el momento que importa. Los verbos concretos («crucé», «me senté», «esperé») hacen más que los adjetivos.',
      en: 'Tell things in the order they happened, and choose: not everything deserves the same space. Sum up the routine in one sentence and slow down at the moment that matters. Concrete verbs ("crossed", "sat down", "waited") do more than adjectives.',
    },
    examples: {
      es: ['La mañana se fue entre papeles y café recalentado. Lo interesante pasó a las cinco, cuando ya estaba recogiendo.'],
      en: ['The morning went by in paperwork and reheated coffee. The interesting part came at five, when I was already packing up.'],
    },
  },
  {
    id: 'lugares',
    title: { es: 'Cómo describir lugares', en: 'How to describe places' },
    body: {
      es: 'No describas todo el lugar: elige dos o tres detalles que solo tenga ese sitio. Usa más de un sentido (olor, ruido, temperatura). Un detalle pequeño y exacto dice más que una lista de adjetivos.',
      en: "Don't describe the whole place: pick two or three details only that place has. Use more than one sense (smell, noise, temperature). One small, exact detail says more than a list of adjectives.",
    },
    examples: {
      es: ['La cafetería olía a pan tostado y a lejía. Había una mesa coja que todos evitaban menos yo.'],
      en: ['The café smelled of toast and bleach. There was a wobbly table everyone avoided except me.'],
    },
  },
  {
    id: 'personas',
    title: { es: 'Cómo describir personas', en: 'How to describe people' },
    body: {
      es: 'A una persona se la recuerda por lo que hace más que por cómo es. Un gesto, una costumbre, una forma de hablar. Si no te acuerdas de cómo iba vestida, no lo inventes: cuenta lo que sí recuerdas.',
      en: "People are remembered by what they do more than by how they look. A gesture, a habit, a way of talking. If you don't remember what they wore, don't make it up: tell what you do remember.",
    },
    examples: {
      es: ['Marta tiene la costumbre de contestar a una pregunta con otra. Hoy lo hizo tres veces y ni se dio cuenta.'],
      en: ['Martha has a habit of answering a question with another one. Today she did it three times and never noticed.'],
    },
  },
  {
    id: 'conversaciones',
    title: { es: 'Cómo incorporar conversaciones', en: 'How to include conversations' },
    body: {
      es: 'No hace falta reproducir el diálogo entero. Cita solo la frase que se te quedó, y resume el resto. Si no recuerdas las palabras exactas, dilo: «me dijo algo así como…». Un diario honesto no inventa diálogos.',
      en: "You don't need the whole dialogue. Quote only the line that stuck with you, and summarize the rest. If you don't remember the exact words, say so: \"he said something like…\". An honest journal doesn't invent dialogue.",
    },
    examples: {
      es: ['Hablamos de todo un poco. Lo único que recuerdo palabra por palabra es: «tú siempre llegas tarde a lo que te importa». No supe qué contestar.'],
      en: ['We talked about a bit of everything. The only thing I remember word for word is: "you\'re always late to the things you care about." I didn\'t know what to say.'],
    },
  },
  {
    id: 'emociones',
    title: { es: 'Cómo expresar emociones', en: 'How to express emotions' },
    body: {
      es: 'En vez de nombrar la emoción, muestra lo que hizo contigo: qué hiciste, qué no pudiste hacer, qué notaste en el cuerpo. Nombrarla al final, en pocas palabras, suele bastar. No hace falta exagerar para que sea verdad.',
      en: "Instead of naming the emotion, show what it did to you: what you did, what you couldn't do, what you felt in your body. Naming it at the end, in a few words, is usually enough. It doesn't need exaggerating to be true.",
    },
    examples: {
      es: ['Leí el mensaje dos veces y dejé el móvil boca abajo. Tardé un rato en volver a lo que estaba haciendo. Me sentó peor de lo que pensaba.'],
      en: ['Read the message twice and put the phone face down. Took me a while to get back to what I was doing. Hit me harder than I expected.'],
    },
  },
  {
    id: 'pensamientos',
    title: { es: 'Cómo escribir pensamientos personales', en: 'How to write personal thoughts' },
    body: {
      es: 'Las reflexiones funcionan mejor pegadas a algo concreto que pasó. Una o dos frases después del hecho dicen más que un párrafo abstracto. No hace falta sacar una lección de todo.',
      en: "Reflections work best attached to something concrete that happened. One or two sentences after the event say more than an abstract paragraph. You don't need to draw a lesson from everything.",
    },
    examples: {
      es: ['Me pasé el viaje de vuelta pensando en por qué me cuesta tanto pedir ayuda. No llegué a ninguna conclusión, pero al menos lo pensé.'],
      en: ["Spent the ride home wondering why it's so hard for me to ask for help. Didn't reach any conclusion, but at least I thought about it."],
    },
  },
  {
    id: 'cotidiano',
    title: { es: 'Cómo hacer observaciones cotidianas', en: 'How to make everyday observations' },
    body: {
      es: 'El diario de Arthur está lleno de cosas pequeñas: un pájaro, el tiempo, un caballo cansado. Apunta lo que nadie más apuntaría. Una observación breve y exacta al final del día vale tanto como un gran acontecimiento.',
      en: "Arthur's journal is full of small things: a bird, the weather, a tired horse. Write down what nobody else would. One short, exact observation at the end of the day is worth as much as a big event.",
    },
    examples: {
      es: ['El vecino de enfrente ha pintado la puerta de verde. Llevaba diez años siendo marrón. No sé por qué me alegra.'],
      en: ["The neighbor across the street painted his door green. It had been brown for ten years. Not sure why that pleases me."],
    },
  },
  {
    id: 'humor',
    title: { es: 'Cómo utilizar el humor', en: 'How to use humor' },
    body: {
      es: 'El humor seco funciona mejor que el chiste: cuenta las cosas tal cual y deja que el absurdo hable solo. Una frase corta después de algo ridículo basta. Ríete de ti antes que de los demás.',
      en: "Dry humor works better than jokes: tell things as they are and let the absurdity speak for itself. One short sentence after something ridiculous is enough. Laugh at yourself before laughing at others.",
    },
    examples: {
      es: ['Llevé el paraguas todo el día y no llovió. Lo dejé en casa una hora y cayó el diluvio. El cielo tiene sentido del humor, y no es bueno.'],
      en: ["Carried the umbrella all day and it didn't rain. Left it home for one hour and the sky opened. The weather has a sense of humor, and it isn't a kind one."],
    },
  },
  {
    id: 'terminar',
    title: { es: 'Cómo terminar una entrada', en: 'How to end an entry' },
    body: {
      es: 'No hace falta una conclusión. Puedes cerrar con lo último que hiciste, con un detalle, con una pregunta abierta o con lo que esperas de mañana. Lo que conviene evitar es terminar siempre igual.',
      en: "You don't need a conclusion. You can close with the last thing you did, a detail, an open question or what you expect tomorrow. What's best avoided is always ending the same way.",
    },
    examples: {
      es: ['Apago la luz. Mañana, más de lo mismo, supongo.', 'Todavía no sé qué pensar de todo esto.', 'El té se enfrió mientras escribía esto.'],
      en: ['Lights out. Tomorrow, more of the same, I suppose.', "Still don't know what to make of all this.", 'The tea went cold while I wrote this.'],
    },
  },
];

// Ejercicios: difficulty 1–3
export const WRITING_EXERCISES = [
  { id: 'objeto', difficulty: 1, title: { es: 'Observar algo cotidiano', en: 'Observe something ordinary' },
    goal: { es: 'Mirar con atención lo que normalmente ignoras.', en: 'Look closely at what you usually ignore.' },
    steps: { es: 'Elige un objeto que tengas cerca y descríbelo en cinco o seis líneas sin decir qué es. Habla de su forma, su peso, sus marcas de uso, de dónde salió.', en: 'Pick an object near you and describe it in five or six lines without saying what it is. Talk about its shape, weight, signs of use, where it came from.' },
    example: { es: 'Cabe en una mano y pesa menos de lo que parece. Tiene el borde mellado por un golpe que no recuerdo. Por dentro está manchado de marrón, una mancha que ya no sale. Lo uso todas las mañanas y nunca lo había mirado.', en: "Fits in one hand and weighs less than it looks. Its rim is chipped from a knock I don't remember. Inside it's stained brown, a stain that won't come out anymore. I use it every morning and had never looked at it." } },
  { id: 'conversacion', difficulty: 2, title: { es: 'Recordar una conversación', en: 'Remember a conversation' },
    goal: { es: 'Contar una conversación sin inventar lo que no recuerdas.', en: "Tell a conversation without inventing what you don't remember." },
    steps: { es: 'Reconstruye una conversación reciente. Cita solo lo que recuerdes casi literal; el resto, resúmelo. Termina con cómo te hizo sentir.', en: "Rebuild a recent conversation. Quote only what you remember almost word for word; summarize the rest. End with how it made you feel." },
    example: { es: 'Mamá llamó para preguntar si había comido. Le dije que sí. Luego habló un buen rato del vecino y de su perro. Al final dijo «bueno, te dejo, que estarás ocupado». No lo estaba. Me quedé con ganas de seguir.', en: 'Mom called to ask if I had eaten. I said yes. Then she talked for a good while about the neighbor and his dog. At the end she said "well, I\'ll let you go, you must be busy." I wasn\'t. I wished she had kept going.' } },
  { id: 'lugar', difficulty: 2, title: { es: 'Describir un lugar', en: 'Describe a place' },
    goal: { es: 'Encontrar los detalles que hacen único un sitio.', en: 'Find the details that make a place unique.' },
    steps: { es: 'Describe un lugar que hayas visitado usando tres detalles que normalmente pasarías por alto: un olor, un ruido y un objeto fuera de sitio.', en: 'Describe a place you visited using three details you would normally overlook: a smell, a sound and an out-of-place object.' },
    example: { es: 'En la sala de espera sonaba una radio que nadie escuchaba. Olía a desinfectante y a abrigo mojado. En la ventana alguien había dejado una maceta con una planta de plástico, y aun así estaba mustia.', en: 'In the waiting room a radio played that nobody listened to. It smelled of disinfectant and wet coats. Someone had left a pot with a plastic plant on the windowsill, and somehow it still looked wilted.' } },
  { id: 'tres-lineas', difficulty: 1, title: { es: 'El día en tres líneas', en: 'The day in three lines' },
    goal: { es: 'Practicar la síntesis: elegir lo importante.', en: 'Practice condensing: choosing what matters.' },
    steps: { es: 'Escribe el día de hoy en exactamente tres líneas: una para la mañana, una para la tarde, una para la noche.', en: 'Write today in exactly three lines: one for the morning, one for the afternoon, one for the evening.' },
    example: { es: 'Mañana: examen; mejor de lo que temía. Tarde: siesta que no estaba en el plan. Noche: pasta y una película a medias.', en: 'Morning: exam; better than I feared. Afternoon: a nap that wasn\'t in the plan. Night: pasta and half a movie.' } },
  { id: 'sentidos', difficulty: 1, title: { es: 'Cinco sentidos', en: 'Five senses' },
    goal: { es: 'Salir de la descripción solo visual.', en: 'Go beyond purely visual description.' },
    steps: { es: 'Desde donde estás ahora, escribe una línea por cada sentido: qué ves, oyes, hueles, tocas y saboreas.', en: 'From where you are right now, write one line for each sense: what you see, hear, smell, touch and taste.' },
    example: { es: 'Veo la lámpara encendida aunque aún es de día. Oigo una moto que no acaba de arrancar. Huele a la cena de alguien. La silla está fría. Todavía me sabe la boca a café.', en: "I see the lamp on even though it's still daylight. I hear a motorbike that won't quite start. Smells like someone's dinner. The chair is cold. My mouth still tastes of coffee." } },
  { id: 'sin-adjetivos', difficulty: 2, title: { es: 'Sin adjetivos', en: 'No adjectives' },
    goal: { es: 'Descubrir la fuerza de los verbos y los hechos.', en: 'Discover the strength of verbs and facts.' },
    steps: { es: 'Cuenta algo que te pasó hoy sin usar ni un solo adjetivo. Solo hechos y verbos.', en: 'Tell something that happened today without a single adjective. Only facts and verbs.' },
    example: { es: 'Salí tarde. Corrí hasta la esquina. El autobús arrancó cuando llegué. Esperé veinte minutos. Llegué cuando ya habían empezado.', en: 'Left late. Ran to the corner. The bus pulled away as I got there. Waited twenty minutes. Arrived after they had started.' } },
  { id: 'retrato', difficulty: 2, title: { es: 'Retrato en un gesto', en: 'Portrait in one gesture' },
    goal: { es: 'Describir a una persona por lo que hace.', en: 'Describe a person by what they do.' },
    steps: { es: 'Piensa en alguien que viste hoy. Descríbelo solo a través de un gesto o una costumbre, en cuatro o cinco líneas.', en: 'Think of someone you saw today. Describe them only through one gesture or habit, in four or five lines.' },
    example: { es: 'El hombre del quiosco dobla cada periódico dos veces antes de dártelo, aunque no se lo pidas. Lo hace despacio, como si fuera un trámite importante. Nunca mira a quién se lo da.', en: "The newsstand man folds every paper twice before handing it over, even if you don't ask. He does it slowly, like an important formality. He never looks at who he hands it to." } },
  { id: 'recuerdo-objeto', difficulty: 2, title: { es: 'Un objeto con historia', en: 'An object with a story' },
    goal: { es: 'Llegar a un recuerdo a través de una cosa.', en: 'Reach a memory through a thing.' },
    steps: { es: 'Busca en casa algo que tengas desde hace años. Cuenta de dónde salió y qué recuerdas cuando lo ves.', en: 'Find something at home you have had for years. Tell where it came from and what you remember when you see it.' },
    example: { es: 'La navaja era de mi abuelo. No corta casi nada, pero la llevo en la mochila desde hace años. Él la usaba para pelar naranjas en una sola tira, y nunca aprendí cómo lo hacía.', en: "The pocketknife was my grandfather's. It barely cuts anything, but it has lived in my bag for years. He used it to peel oranges in a single strip, and I never learned how he did it." } },
  { id: 'humor-seco', difficulty: 2, title: { es: 'Humor seco', en: 'Dry humor' },
    goal: { es: 'Contar algo molesto con distancia y gracia.', en: 'Tell something annoying with distance and wit.' },
    steps: { es: 'Elige una pequeña molestia del día y cuéntala tal cual, sin quejarte. Añade una frase final corta que la ponga en perspectiva.', en: 'Pick a small annoyance from today and tell it as it is, without complaining. Add one short final sentence that puts it in perspective.' },
    example: { es: 'La impresora decidió que hoy no imprimía. Probé todo: apagarla, encenderla, hablarle con cariño. Al final imprimí en la biblioteca. La impresora sigue en casa, pensando en lo que hizo.', en: "The printer decided it wasn't printing today. I tried everything: off, on, speaking kindly to it. In the end I printed at the library. The printer is still at home, thinking about what it did." } },
  { id: 'cambiar-final', difficulty: 2, title: { es: 'Tres finales', en: 'Three endings' },
    goal: { es: 'Practicar distintas formas de cerrar.', en: 'Practice different ways to close.' },
    steps: { es: 'Toma una entrada que ya escribiste y escríbele tres finales distintos: uno con un detalle, uno con una pregunta y uno con lo que harás mañana. Quédate con el que más te guste.', en: 'Take an entry you already wrote and give it three different endings: one with a detail, one with a question and one with what you will do tomorrow. Keep the one you like best.' },
    example: { es: 'Detalle: «La taza sigue en la mesa, a medias». Pregunta: «¿Por qué no se lo dije?». Mañana: «Mañana lo llamo. Esta vez sí».', en: 'Detail: "The cup is still on the table, half full." Question: "Why didn\'t I tell him?" Tomorrow: "Tomorrow I\'ll call him. This time for real."' } },
  { id: 'tiempo', difficulty: 1, title: { es: 'El tiempo que hace', en: "Today's weather" },
    goal: { es: 'Convertir el tiempo en algo que se siente, no solo que se informa.', en: 'Turn the weather into something felt, not just reported.' },
    steps: { es: 'Describe el tiempo de hoy en tres frases sin usar las palabras «frío», «calor», «sol» ni «lluvia».', en: 'Describe today\'s weather in three sentences without using the words "cold", "hot", "sun" or "rain".' },
    example: { es: 'Las manos se me quedaron tiesas en la parada. El vaho de la gente subía como humo de pipa. A mediodía el banco del parque ya estaba tibio.', en: 'My hands went stiff at the bus stop. People\'s breath rose like pipe smoke. By noon the park bench was already warm.' } },
  { id: 'carta', difficulty: 3, title: { es: 'Entrada en forma de carta', en: 'An entry as a letter' },
    goal: { es: 'Probar otra estructura y otra voz.', en: 'Try a different structure and voice.' },
    steps: { es: 'Escribe la entrada de hoy como una carta breve a alguien (que no tiene por qué leerla). Cuéntale lo que pasó y por qué pensaste en esa persona.', en: "Write today's entry as a short letter to someone (who never has to read it). Tell them what happened and why you thought of them." },
    example: { es: 'Abuela: hoy vi en el mercado las mismas ciruelas que comprabas tú. Compré medio kilo. No saben igual, pero casi.', en: "Grandma: today at the market I saw the same plums you used to buy. I got a pound. They don't taste the same, but almost." } },
  { id: 'nada', difficulty: 3, title: { es: 'El día en que no pasó nada', en: 'The day nothing happened' },
    goal: { es: 'Encontrar material en un día vacío.', en: 'Find material in an empty day.' },
    steps: { es: 'Escribe media página sobre un día en el que «no pasó nada». Solo con lo que comiste, viste, oíste y pensaste.', en: 'Write half a page about a day when "nothing happened". Only with what you ate, saw, heard and thought.' },
    example: { es: 'Hoy no salí. Desayuné tarde, tostadas un poco quemadas. Ordené el cajón de los cables y encontré un cargador de un móvil que ya no existe. Por la tarde llovió y estuve un rato mirando cómo resbalaban las gotas por el cristal. No pasó nada, y no estuvo mal.', en: "Didn't go out today. Late breakfast, toast a bit burnt. Sorted the cable drawer and found a charger for a phone that no longer exists. In the afternoon it rained, and I spent a while watching drops slide down the glass. Nothing happened, and it wasn't bad." } },
  { id: 'antes-despues', difficulty: 3, title: { es: 'Antes y después', en: 'Before and after' },
    goal: { es: 'Mostrar un cambio sin explicarlo.', en: 'Show a change without explaining it.' },
    steps: { es: 'Describe el mismo sitio o la misma rutina tal como era hace un año y como es hoy, en dos párrafos cortos. No digas qué cambió: deja que se note.', en: "Describe the same place or routine as it was a year ago and as it is today, in two short paragraphs. Don't say what changed: let it show." },
    example: { es: 'Hace un año, la mesa estaba llena de apuntes y tazas. Hoy hay una sola libreta, una planta y la luz de la ventana. Sigo sentándome en el mismo lado.', en: 'A year ago the desk was covered in notes and mugs. Today there\'s one notebook, a plant and the light from the window. I still sit on the same side.' } },
  { id: 'margen', difficulty: 1, title: { es: 'Notas al margen', en: 'Margin notes' },
    goal: { es: 'Practicar las anotaciones breves que dan vida a la página.', en: 'Practice the short notes that bring a page to life.' },
    steps: { es: 'Después de escribir una entrada, añade tres notas al margen de menos de cinco palabras: una hora, un precio o cifra, y un detalle del tiempo.', en: 'After writing an entry, add three margin notes under five words each: a time, a price or number, and a weather detail.' },
    example: { es: '«18:40, aún de día» · «café: 1,80» · «viento del norte»', en: '"6:40 pm, still light" · "coffee: $1.80" · "north wind"' } },
];

// Variedad: aperturas y cierres alternativos para no repetirse
export const VARIETY = {
  intro: {
    es: 'Si todas las entradas empiezan con «Hoy…» y terminan con «En fin, mañana será otro día», el diario se vuelve monótono al releerlo. Estas son formas distintas de empezar y terminar. Úsalas como menú, no como fórmula.',
    en: 'If every entry starts with "Today…" and ends with "Anyway, tomorrow is another day," the journal gets monotonous to reread. These are different ways to begin and end. Use them as a menu, not a formula.',
  },
  openings: {
    es: ['Empieza por un lugar: «En la parada del 34…»', 'Empieza por una hora: «A las seis y cuarto…»', 'Empieza por una frase que alguien dijo (si la recuerdas bien).', 'Empieza por el tiempo que hacía.', 'Empieza por el final y luego explica cómo llegaste ahí.', 'Empieza por un objeto que tenías en la mano.', 'Empieza por algo que no pasó: «No llegué a tiempo, otra vez.»', 'Empieza por una pregunta que te hiciste.'],
    en: ['Start with a place: "At the number 34 bus stop…"', 'Start with a time: "At a quarter past six…"', 'Start with something someone said (if you remember it well).', 'Start with the weather.', 'Start with the ending, then explain how you got there.', 'Start with an object you were holding.', 'Start with something that didn\'t happen: "Didn\'t make it in time, again."', 'Start with a question you asked yourself.'],
  },
  closings: {
    es: ['Termina con lo último que hiciste antes de escribir.', 'Termina con un detalle pequeño, sin comentarlo.', 'Termina con una pregunta sin respuesta.', 'Termina con lo que piensas hacer mañana.', 'Termina con una frase corta y seca.', 'Termina volviendo al detalle con el que empezaste.'],
    en: ['End with the last thing you did before writing.', 'End with a small detail, without commenting on it.', 'End with an unanswered question.', 'End with what you plan to do tomorrow.', 'End with a short, dry sentence.', 'End by returning to the detail you began with.'],
  },
  structures: {
    es: ['Cronológica: de la mañana a la noche (la más común; altérnala).', 'Un solo momento: toda la entrada sobre diez minutos del día.', 'Lista: cinco cosas del día, una línea cada una.', 'Contraste: lo que esperabas frente a lo que pasó.', 'Retrato: la entrada entera sobre una persona.', 'Carta: dirigida a alguien.', 'Notas de campo: frases cortas, como apuntes de explorador.'],
    en: ['Chronological: morning to night (the most common; vary it).', 'One moment: the whole entry about ten minutes of the day.', 'List: five things from the day, one line each.', 'Contrast: what you expected versus what happened.', 'Portrait: the whole entry about one person.', 'Letter: addressed to someone.', 'Field notes: short phrases, like an explorer\'s notes.'],
  },
  voice: {
    es: 'Tu voz aparece cuando escribes como hablas y dejas de buscar frases bonitas. Relee tus entradas en voz alta: si una frase no la dirías nunca, cámbiala. Con el tiempo notarás palabras y giros que son solo tuyos; protégelos.',
    en: "Your voice shows up when you write the way you talk and stop reaching for pretty sentences. Reread your entries out loud: if you would never say a sentence, change it. Over time you will notice words and turns of phrase that are only yours; protect them.",
  },
};
