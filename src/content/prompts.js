// "¿Qué debería escribir hoy?" — preguntas por tipo de día.
// Son sugerencias para recordar, nunca un formulario obligatorio.
export const PROMPT_GROUPS = [
  {
    id: 'normal',
    title: { es: 'Un día normal', en: 'A normal day' },
    intro: { es: 'Los días normales son la mayor parte de la vida. Merecen unas líneas.', en: 'Normal days are most of life. They deserve a few lines.' },
    q: {
      es: ['¿Qué fue lo primero que hiciste al despertar?', '¿Cómo estuvo el resto del día?', '¿Hubo algo que te llamó la atención?', '¿Con quién hablaste?', '¿Qué pequeño detalle recordarás?', '¿Hubo algo que te molestó o te alegró?', '¿Qué hiciste antes de terminar el día?'],
      en: ['What was the first thing you did when you woke up?', 'How did the rest of the day go?', 'Did anything catch your eye?', 'Who did you talk to?', 'What small detail will you remember?', 'Did anything annoy you or cheer you up?', 'What did you do before the day ended?'],
    },
  },
  {
    id: 'boring',
    title: { es: 'Un día aburrido', en: 'A boring day' },
    intro: { es: 'El aburrimiento también se puede contar, a veces con humor.', en: 'Boredom can be written about too, sometimes with humor.' },
    q: {
      es: ['¿Qué estabas esperando que pasara?', '¿En qué se te fue el tiempo?', '¿Qué estuviste mirando más rato del necesario?', '¿Qué pensaste mientras no pasaba nada?', '¿Qué habría hecho falta para que fuera distinto?', 'Describe el sitio donde más tiempo estuviste.'],
      en: ['What were you waiting to happen?', 'Where did the time go?', 'What did you stare at longer than necessary?', 'What did you think about while nothing happened?', 'What would it have taken to make it different?', 'Describe the place where you spent the most time.'],
    },
  },
  {
    id: 'hard',
    title: { es: 'Un día difícil', en: 'A hard day' },
    intro: { es: 'No hace falta contarlo todo. Basta con lo que quieras dejar escrito.', en: "You don't have to tell it all. Just what you want to leave written down." },
    q: {
      es: ['¿Qué salió mal?', '¿Qué fue lo que más te molestó?', '¿Cómo reaccionaste?', '¿Hubo algo que te ayudó?', '¿Qué aprendiste?', '¿Qué te gustaría hacer diferente?'],
      en: ['What went wrong?', 'What bothered you most?', 'How did you react?', 'Did anything help?', 'What did you learn?', 'What would you like to do differently?'],
    },
  },
  {
    id: 'fun',
    title: { es: 'Un día divertido', en: 'A fun day' },
    intro: { es: 'Lo que te hizo reír se olvida antes de lo que crees.', en: 'What made you laugh fades faster than you think.' },
    q: {
      es: ['¿Qué te hizo reír?', '¿Quién estaba contigo?', '¿Cómo empezó todo?', '¿Hubo una frase o un gesto que quieras recordar tal cual?', '¿Qué parte contarías primero si se lo explicaras a alguien?'],
      en: ['What made you laugh?', 'Who was with you?', 'How did it all start?', 'Was there a phrase or gesture you want to remember exactly?', 'Which part would you tell first if you were explaining it to someone?'],
    },
  },
  {
    id: 'special',
    title: { es: 'Un día especial', en: 'A special day' },
    intro: { es: 'Para los días importantes vale la pena una doble página.', en: 'Important days are worth a double page.' },
    q: {
      es: ['¿Por qué fue especial?', '¿Cómo te sentiste por la mañana, antes de que pasara?', '¿Quién estuvo ahí?', '¿Cuál fue el momento exacto que más recuerdas?', '¿Qué guardarías de este día (un objeto, una foto, un papel)?', '¿Qué cambió después?'],
      en: ['Why was it special?', 'How did you feel in the morning, before it happened?', 'Who was there?', 'Which exact moment do you remember most?', 'What would you keep from this day (an object, a photo, a piece of paper)?', 'What changed afterwards?'],
    },
  },
  {
    id: 'meeting',
    title: { es: 'Encuentro con alguien', en: 'Meeting someone' },
    intro: { es: 'Las personas son la mitad de cualquier diario.', en: 'People are half of any journal.' },
    q: {
      es: ['¿Cómo conociste a esa persona?', '¿Qué impresión te dio?', '¿Cómo comenzó la conversación?', '¿Qué fue lo más interesante que hablaron?', '¿Hubo algún detalle que te llamara la atención?', '¿Te gustaría volver a verla?'],
      en: ['How did you meet this person?', 'What impression did they give you?', 'How did the conversation start?', 'What was the most interesting thing you talked about?', 'Did any detail catch your attention?', 'Would you like to see them again?'],
    },
  },
  {
    id: 'conversation',
    title: { es: 'Una conversación interesante', en: 'An interesting conversation' },
    intro: { es: 'Apunta lo que recuerdes. Si no recuerdas las palabras exactas, cuéntalo con las tuyas.', en: "Write down what you remember. If you don't recall the exact words, tell it in your own." },
    q: {
      es: ['¿Con quién hablaste y dónde?', '¿De qué trataba la conversación?', '¿Qué frase se te quedó?', '¿Estuviste de acuerdo?', '¿Qué no dijiste y te hubiera gustado decir?'],
      en: ['Who did you talk to, and where?', 'What was the conversation about?', 'Which sentence stuck with you?', 'Did you agree?', "What didn't you say that you wish you had?"],
    },
  },
  {
    id: 'past',
    title: { es: 'Un recuerdo del pasado', en: 'A memory from the past' },
    intro: { es: 'No todo tiene que haber pasado hoy. Indica la fecha aproximada del recuerdo.', en: "Not everything has to have happened today. Note the approximate date of the memory." },
    q: {
      es: ['¿Qué te hizo recordarlo hoy?', '¿Cuántos años tenías?', '¿Dónde estabas?', '¿Qué detalle sigue nítido y qué se ha borrado?', '¿Cómo lo ves ahora, comparado con entonces?'],
      en: ['What made you remember it today?', 'How old were you?', 'Where were you?', 'Which detail is still sharp, and which has faded?', 'How do you see it now compared to then?'],
    },
  },
  {
    id: 'new',
    title: { es: 'Una experiencia nueva', en: 'A new experience' },
    intro: { es: 'La primera vez de algo solo pasa una vez.', en: 'The first time only happens once.' },
    q: {
      es: ['¿Qué hiciste por primera vez?', '¿Qué esperabas antes de hacerlo?', '¿Qué resultó distinto de lo que pensabas?', '¿Qué fue lo más difícil?', '¿Lo repetirías?'],
      en: ['What did you do for the first time?', 'What did you expect beforehand?', 'What turned out different from what you thought?', 'What was the hardest part?', 'Would you do it again?'],
    },
  },
  {
    id: 'learned',
    title: { es: 'Algo que aprendí', en: 'Something I learned' },
    intro: { es: 'Puede ser algo práctico o algo sobre ti.', en: 'It can be something practical or something about yourself.' },
    q: {
      es: ['¿Qué aprendiste?', '¿Quién o qué te lo enseñó?', '¿Cómo te diste cuenta?', '¿Para qué te va a servir?', '¿Qué te gustaría aprender después?'],
      en: ['What did you learn?', 'Who or what taught you?', 'How did you notice?', 'What will it be useful for?', 'What would you like to learn next?'],
    },
  },
  {
    id: 'awkward',
    title: { es: 'Una situación vergonzosa', en: 'An embarrassing moment' },
    intro: { es: 'Con el tiempo, estas suelen ser las entradas más divertidas de releer.', en: 'Over time, these are often the funniest entries to reread.' },
    q: {
      es: ['¿Qué pasó, exactamente?', '¿Quién lo vio?', '¿Qué hiciste justo después?', '¿Cómo lo ves ahora, unas horas más tarde?', '¿Qué dirías si alguien te lo recordara dentro de un año?'],
      en: ['What happened, exactly?', 'Who saw it?', 'What did you do right after?', 'How do you see it now, a few hours later?', 'What would you say if someone reminded you of it in a year?'],
    },
  },
  {
    id: 'unexpected',
    title: { es: 'Un momento inesperado', en: 'An unexpected moment' },
    intro: { es: 'Lo que no estaba en el plan.', en: "What wasn't in the plan." },
    q: {
      es: ['¿Qué estabas haciendo cuando pasó?', '¿Qué fue lo inesperado?', '¿Cuál fue tu primera reacción?', '¿Cambió algo del resto del día?'],
      en: ['What were you doing when it happened?', 'What was unexpected?', 'What was your first reaction?', 'Did it change anything about the rest of the day?'],
    },
  },
  {
    id: 'trip',
    title: { es: 'Un viaje', en: 'A trip' },
    intro: { es: 'Los viajes se cuentan mejor con un mapa al lado.', en: 'Trips are better told with a map beside them.' },
    q: {
      es: ['¿De dónde a dónde fuiste?', '¿Cómo viajaste?', '¿Qué viste por el camino?', '¿Qué fue lo primero que notaste al llegar?', '¿Qué comiste?', '¿Qué te llevarías de vuelta si pudieras?'],
      en: ['Where did you go from and to?', 'How did you travel?', 'What did you see on the way?', 'What was the first thing you noticed when you arrived?', 'What did you eat?', 'What would you bring back if you could?'],
    },
  },
  {
    id: 'place',
    title: { es: 'Visita a un lugar', en: 'Visiting a place' },
    intro: { es: 'Un lugar se recuerda por sus detalles pequeños.', en: 'A place is remembered by its small details.' },
    q: {
      es: ['¿Cómo era el lugar a primera vista?', '¿Qué olía, sonaba o se sentía?', '¿Quién más estaba ahí?', '¿Qué rincón te gustó más?', '¿Volverías?'],
      en: ['What did the place look like at first sight?', 'What did it smell, sound or feel like?', 'Who else was there?', 'Which corner did you like best?', 'Would you go back?'],
    },
  },
  {
    id: 'person',
    title: { es: 'Una persona importante', en: 'An important person' },
    intro: { es: 'Una página entera para alguien que importa.', en: 'A whole page for someone who matters.' },
    q: {
      es: ['¿Quién es y desde cuándo la conoces?', '¿Cómo la describirías a alguien que no la conoce?', '¿Qué recuerdo tienes con ella que nunca has escrito?', '¿Qué te ha enseñado?', '¿Qué le dirías si fuera a leer esto?'],
      en: ['Who are they and how long have you known them?', "How would you describe them to someone who doesn't know them?", 'What memory do you share that you have never written down?', 'What have they taught you?', 'What would you tell them if they were going to read this?'],
    },
  },
  {
    id: 'change',
    title: { es: 'Un cambio personal', en: 'A personal change' },
    intro: { es: 'Los cambios se notan mejor cuando quedan escritos.', en: 'Changes are easier to see once they are written down.' },
    q: {
      es: ['¿Qué ha cambiado?', '¿Cuándo empezaste a notarlo?', '¿Qué lo provocó?', '¿Cómo eras antes?', '¿Te gusta el cambio?'],
      en: ['What has changed?', 'When did you start noticing it?', 'What caused it?', 'What were you like before?', 'Do you like the change?'],
    },
  },
  {
    id: 'improve',
    title: { es: 'Algo que me gustaría mejorar', en: "Something I'd like to improve" },
    intro: { es: 'Sin sermones. Solo una nota honesta.', en: 'No sermons. Just an honest note.' },
    q: {
      es: ['¿Qué te gustaría mejorar?', '¿Cuándo lo notaste hoy?', '¿Qué pequeño paso podrías dar mañana?', '¿Qué te lo pone difícil?'],
      en: ['What would you like to improve?', 'When did you notice it today?', 'What small step could you take tomorrow?', 'What makes it hard?'],
    },
  },
  {
    id: 'nothing',
    title: { es: 'Un día en que aparentemente no pasó nada', en: 'A day when nothing seemed to happen' },
    intro: { es: 'Siempre pasa algo. Solo hay que mirar más de cerca.', en: 'Something always happens. You just have to look closer.' },
    q: {
      es: ['¿Qué comiste hoy?', '¿Qué tiempo hizo?', '¿Qué escuchaste?', '¿Qué objeto tuviste en las manos más veces?', '¿Qué viste por la ventana?', '¿Qué pensaste justo antes de dormir anoche?', 'Describe el lugar donde estás escribiendo ahora mismo.'],
      en: ['What did you eat today?', 'What was the weather like?', 'What did you listen to?', 'Which object did you hold most often?', 'What did you see out of the window?', 'What were you thinking about right before falling asleep last night?', 'Describe the place where you are writing right now.'],
    },
  },
];

// Campos de la versión estructurada (todos opcionales)
export const STRUCTURED_FIELDS = ['what', 'where', 'who', 'did', 'before', 'after', 'felt', 'thought', 'detail', 'dontForget'];
