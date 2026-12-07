// Comprobación local de fidelidad: busca en el texto generado nombres propios,
// citas y cifras que no aparecen en el material que escribió el usuario.
// No es infalible; sirve para avisar, no para garantizar.

const norm = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

// Palabras que suelen ir en mayúscula sin ser nombres (inicio de frase, días, meses…)
const COMMON = new Set(
  ('el la los las un una unos unas yo me mi mis hoy ayer manana mañana luego despues después entonces cuando pero aunque y o ni que como mas más ya aun aún al del ese esa eso este esta esto aquel aquella alli allí aqui aquí ahi ahí nos lo le se su sus tu no si sí por para con sin sobre entre hacia desde hasta todo toda todos todas nada algo alguien nadie cada otro otra otros otras dios señor ' +
    'lunes martes miercoles miércoles jueves viernes sabado sábado domingo enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre ' +
    'i me my we our the a an it its this that these those then when but and or so yet today yesterday tomorrow later after before there here he she they his her their you your not no if as at by for from in into of on to with without god lord ' +
    'monday tuesday wednesday thursday friday saturday sunday january february march april may june july august september october november december').split(' '),
);

function properNouns(text) {
  const out = new Set();
  // Palabras en mayúscula que no están al inicio de una frase
  const re = /(^|[^.!?¿¡\n]\s+)([A-ZÁÉÍÓÚÑÜ][\wáéíóúñü'’-]{1,})/gu;
  let m;
  while ((m = re.exec(text))) {
    const w = m[2];
    if (!COMMON.has(norm(w))) out.add(w);
  }
  return [...out];
}

function quotes(text) {
  const out = [];
  const re = /[“"«]([^”"»]{3,120})[”"»]/g;
  let m;
  while ((m = re.exec(text))) out.push(m[1].trim());
  return out;
}

const numbers = (text) => [...new Set((text.match(/\b\d+(?:[.,:]\d+)?\b/g) || []))];

/**
 * @param {string} output  texto generado
 * @param {string} source  todo el material del usuario concatenado
 * @returns {{kind:'name'|'quote'|'number', value:string}[]}
 */
export function checkFidelity(output, source) {
  const src = norm(source);
  const warnings = [];
  for (const n of properNouns(output)) if (!src.includes(norm(n))) warnings.push({ kind: 'name', value: n });
  for (const q of quotes(output)) if (!src.includes(norm(q).slice(0, 40))) warnings.push({ kind: 'quote', value: q });
  for (const n of numbers(output)) if (!src.includes(n)) warnings.push({ kind: 'number', value: n });
  return warnings;
}
