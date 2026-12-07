// Impresión / PDF mediante el diálogo de impresión del navegador ("Guardar como PDF").
// Se monta un contenedor exclusivo de impresión y se oculta el resto de la app.
import { h } from '../core/dom.js';

let styleEl;

export function printNode(node, { size = 'auto', margin = '12mm', landscape = false } = {}) {
  document.getElementById('print-root')?.remove();
  const root = h('div', { id: 'print-root' }, node);
  document.body.append(root);
  styleEl?.remove();
  styleEl = h('style', {}, `@page { size: ${size}${landscape ? ' landscape' : ''}; margin: ${margin}; }`);
  document.head.append(styleEl);
  document.body.classList.add('is-printing');
  const cleanup = () => {
    document.body.classList.remove('is-printing');
    root.remove();
    styleEl?.remove();
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);
  // Espera a que las imágenes estén listas antes de imprimir
  const imgs = [...root.querySelectorAll('img')].filter((i) => !i.complete);
  Promise.all(imgs.map((i) => new Promise((r) => { i.onload = i.onerror = r; }))).then(() => {
    setTimeout(() => window.print(), 50);
  });
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = h('a', { href: url, download: filename });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export const safeFilename = (s) => (s || 'diario').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w.-]+/g, '-').replace(/-+/g, '-').slice(0, 60);
