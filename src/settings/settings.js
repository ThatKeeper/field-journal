// Preferencias pequeñas (apariencia, idioma). Viven en localStorage.
// Los datos del diario NUNCA van aquí: van en IndexedDB.
import { emit } from '../core/events.js';

const KEY = 'ddc.settings.v1';

export const DEFAULTS = Object.freeze({
  lang: detectLang(),
  ownerName: '',
  animations: 'auto', // auto | on | off  (auto respeta prefers-reduced-motion)
  showCover: true,
  fontScale: 1, // 0.9 – 1.3
  entryFont: 'kalam', // kalam | caveat
  paperTexture: 'normal', // none | soft | normal
});

function detectLang() {
  const l = (typeof navigator !== 'undefined' && navigator.language) || 'es';
  return l.toLowerCase().startsWith('en') ? 'en' : 'es';
}

let current = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULTS };
    return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULTS };
  }
}

export function getSettings() {
  return current;
}

export function getSetting(key) {
  return current[key];
}

export function setSetting(key, value) {
  if (current[key] === value) return;
  current = { ...current, [key]: value };
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch (err) {
    console.warn('[settings] no se pudo guardar', err);
  }
  emit('settings:change', { key, value, settings: current });
}

export function resetSettings() {
  const lang = current.lang;
  current = { ...DEFAULTS, lang };
  localStorage.setItem(KEY, JSON.stringify(current));
  emit('settings:change', { key: '*', settings: current });
}

/** ¿Deben reproducirse animaciones ahora mismo? */
export function animationsEnabled() {
  const mode = current.animations;
  if (mode === 'off') return false;
  if (mode === 'on') return true;
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
