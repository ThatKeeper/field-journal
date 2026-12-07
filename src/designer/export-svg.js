// Genera la plantilla de un diseño como SVG en milímetros (para imprimir o descargar).
import { pageDims } from './layouts.js';
import { t } from '../i18n/i18n.js';
import { getMedia } from '../media/media-store.js';

const esc = (s) => String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const blobToDataUrl = (blob) =>
  new Promise((resolve) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.readAsDataURL(blob);
  });

export async function layoutToSvg(layout, { embedImages = true, guides = true } = {}) {
  const { pw, ph, W, H } = pageDims(layout);
  const m = Number(layout.margin) || 12;
  const ink = '#3b342c';
  const soft = '#9b8f80';
  const parts = [];
  parts.push(`<rect x="0" y="0" width="${W}" height="${H}" fill="#fffdf8" stroke="${soft}" stroke-width="0.3"/>`);
  if (layout.double) parts.push(`<line x1="${pw}" y1="0" x2="${pw}" y2="${H}" stroke="${soft}" stroke-width="0.4" stroke-dasharray="2 1.5"/>`);
  if (guides) parts.push(`<rect x="${m}" y="${m}" width="${W - 2 * m}" height="${H - 2 * m}" fill="none" stroke="#d8cdbd" stroke-width="0.25" stroke-dasharray="1 1.5"/>`);

  for (const b of layout.blocks) {
    const label = esc(b.text || t(`designer.types.${b.type}`));
    const fs = 2.6;
    switch (b.type) {
      case 'title':
        parts.push(`<text x="${b.x}" y="${b.y + b.h * 0.72}" font-family="Georgia, serif" font-size="${Math.min(b.h * 0.7, 9)}" fill="${ink}">${label}</text>`);
        parts.push(`<path d="M${b.x} ${b.y + b.h} q${b.w / 4} -0.8 ${b.w * 0.6} 0" stroke="${soft}" stroke-width="0.3" fill="none"/>`);
        break;
      case 'date':
        parts.push(`<text x="${b.x}" y="${b.y + b.h * 0.75}" font-family="Georgia, serif" font-size="${Math.min(b.h * 0.7, 4)}" fill="${soft}">${label}</text>`);
        break;
      case 'divider':
        parts.push(`<path d="M${b.x} ${b.y + b.h / 2} Q${b.x + b.w / 4} ${b.y + b.h / 2 - 1} ${b.x + b.w / 2} ${b.y + b.h / 2} T${b.x + b.w} ${b.y + b.h / 2}" stroke="${soft}" stroke-width="0.4" fill="none"/>`);
        break;
      case 'text':
      case 'note': {
        const gap = b.type === 'note' ? 5.5 : 7;
        let d = '';
        for (let y = b.y + gap; y <= b.y + b.h; y += gap) d += `M${b.x} ${y.toFixed(1)} H${b.x + b.w} `;
        parts.push(`<path d="${d}" stroke="#d6cab8" stroke-width="0.25"/>`);
        parts.push(`<text x="${b.x + 1}" y="${b.y + 3}" font-family="Georgia, serif" font-style="italic" font-size="${fs}" fill="${soft}">${label}</text>`);
        break;
      }
      case 'photo': {
        let img = '';
        if (b.mediaId && embedImages) {
          const mm = await getMedia(b.mediaId);
          if (mm) img = `<image href="${await blobToDataUrl(mm.blob)}" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" preserveAspectRatio="xMidYMid slice"/>`;
        }
        parts.push(img || `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="none" stroke="${soft}" stroke-width="0.4"/><path d="M${b.x} ${b.y} L${b.x + b.w} ${b.y + b.h} M${b.x + b.w} ${b.y} L${b.x} ${b.y + b.h}" stroke="#e1d7c8" stroke-width="0.25"/>`);
        if (!img) parts.push(`<text x="${b.x + 1.5}" y="${b.y + 4}" font-family="Georgia, serif" font-size="${fs}" fill="${soft}">${label}</text>`);
        break;
      }
      default: // drawing, map
        parts.push(`<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="none" stroke="${soft}" stroke-width="0.4" stroke-dasharray="2 1.2"/>`);
        parts.push(`<text x="${b.x + 1.5}" y="${b.y + 4}" font-family="Georgia, serif" font-style="italic" font-size="${fs}" fill="${soft}">${label}</text>`);
    }
  }
  if (layout.pageNumber) {
    const n = layout.pageNo || '';
    if (layout.double) {
      parts.push(`<text x="${m}" y="${H - m / 2}" font-family="Georgia, serif" font-size="3" fill="${soft}">${esc(n)}</text>`);
      const next = n && !isNaN(n) ? Number(n) + 1 : '';
      parts.push(`<text x="${W - m}" y="${H - m / 2}" text-anchor="end" font-family="Georgia, serif" font-size="3" fill="${soft}">${esc(next)}</text>`);
    } else parts.push(`<text x="${W - m}" y="${H - m / 2}" text-anchor="end" font-family="Georgia, serif" font-size="3" fill="${soft}">${esc(n)}</text>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}">${parts.join('')}</svg>`;
}
