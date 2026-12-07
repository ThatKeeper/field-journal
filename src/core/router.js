// Router por hash (#/seccion/param?clave=valor).
// GitHub Pages no reescribe rutas, así que el hash es la opción fiable:
// recargar cualquier URL siempre sirve index.html.
import { emit } from './events.js';

export function parseHash(hash = location.hash) {
  const raw = hash.replace(/^#\/?/, '');
  const [path, qs = ''] = raw.split('?');
  const parts = path.split('/').filter(Boolean).map(decodeURIComponent);
  return {
    section: parts[0] || '',
    params: parts.slice(1),
    query: Object.fromEntries(new URLSearchParams(qs)),
  };
}

export function navigate(path, { replace = false } = {}) {
  const target = '#/' + path.replace(/^#?\/?/, '');
  if (replace) history.replaceState(null, '', target);
  else if (location.hash !== target) location.hash = target;
  else return;
  if (replace) emit('route', parseHash());
}

export function startRouter() {
  window.addEventListener('hashchange', () => {
    // Anclas internas (#main, etc.) no son rutas.
    if (location.hash && !location.hash.startsWith('#/')) return;
    emit('route', parseHash());
  });
  emit('route', parseHash());
}
