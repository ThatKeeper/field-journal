// Internacionalización: español / inglés.
// t('clave', { var }) busca en el diccionario del idioma activo y, si falta,
// recurre al español para no mostrar nunca una clave vacía.
import es from './es.js';
import en from './en.js';
import { getSetting, setSetting } from '../settings/settings.js';
import { on } from '../core/events.js';

const dictionaries = { es, en };
export const LANGS = [
  { code: 'es', label: 'Español', short: 'ES' },
  { code: 'en', label: 'English', short: 'EN' },
];

export function getLang() {
  return dictionaries[getSetting('lang')] ? getSetting('lang') : 'es';
}

export function setLang(code) {
  if (!dictionaries[code]) return;
  setSetting('lang', code);
}

function lookup(dict, key) {
  return key.split('.').reduce((o, k) => (o == null ? undefined : o[k]), dict);
}

export function t(key, vars) {
  let value = lookup(dictionaries[getLang()], key);
  if (value === undefined) value = lookup(dictionaries.es, key);
  if (value === undefined) {
    if (import.meta.env.DEV) console.warn('[i18n] falta la clave', key);
    return key;
  }
  if (typeof value === 'string' && vars) {
    return value.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`));
  }
  return value;
}

/** Contenido bilingüe { es, en } → texto en el idioma activo. */
export function L(obj) {
  if (obj == null || typeof obj !== 'object') return obj ?? '';
  return obj[getLang()] ?? obj.es ?? '';
}

/** Locale para Intl (fechas, números). */
export function locale() {
  return getLang() === 'en' ? 'en-US' : 'es-419';
}

export function formatDate(iso, opts = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) {
  if (!iso) return '';
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const s = new Intl.DateTimeFormat(locale(), opts).format(date);
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Traduce los nodos estáticos marcados con data-i18n. */
export function translateStatic(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.documentElement.lang = getLang();
  document.title = t('app.name');
}

on('settings:change', ({ key }) => {
  if (key === 'lang' || key === '*') translateStatic();
});
