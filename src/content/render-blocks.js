// Dibuja los bloques de contenido bilingüe de las guías.
import { h, clear } from '../core/dom.js';
import { t, L } from '../i18n/i18n.js';
import { PROMPT_GROUPS } from './prompts.js';
import { MATERIALS, MATERIAL_LEVELS } from './materials.js';
import { getProgressMap, setDone } from '../progress/progress-store.js';

export function renderBlocks(blocks) {
  const out = [];
  for (const b of blocks) {
    if (b.h) out.push(h('h3', { class: 'guide__h' }, L(b.h)));
    else if (b.p) out.push(h('p', { class: 'guide__p' }, L(b.p)));
    else if (b.list) out.push(h('ul', { class: 'guide__list' }, L(b.list).map((x) => h('li', {}, x))));
    else if (b.steps) out.push(h('ol', { class: 'guide__steps' }, L(b.steps).map((x) => h('li', {}, x))));
    else if (b.tip) out.push(h('p', { class: 'guide__tip' }, L(b.tip)));
    else if (b.adapt) out.push(h('div', { class: 'guide__adapt' }, h('p', { class: 'guide__adapt-title' }, t('inspiration.adapt')), h('ul', {}, L(b.adapt).map((x) => h('li', {}, x)))));
    else if (b.table) out.push(table(b.table));
    else if (b.prompts) out.push(promptsBlock());
    else if (b.materials) out.push(materialsBlock());
    else if (b.diagram) out.push(layoutDiagram(b.diagram));
  }
  return out;
}

function table(tb) {
  return h('div', { class: 'guide__table-wrap' },
    h('table', { class: 'guide__table' },
      h('thead', {}, h('tr', {}, L(tb.head).map((c) => h('th', {}, c)))),
      h('tbody', {}, L(tb.rows).map((r) => h('tr', {}, r.map((c) => h('td', {}, c))))),
    ));
}

function promptsBlock() {
  return h('div', { class: 'prompt-groups' },
    PROMPT_GROUPS.map((g) =>
      h('details', { class: 'fold prompt-group' },
        h('summary', {}, L(g.title)),
        h('p', { class: 'prompts__intro' }, L(g.intro)),
        h('ul', { class: 'prompts__list prompts__list--static' }, L(g.q).map((q) => h('li', {}, q))),
        h('a', { class: 'ink-link ink-link--small', href: `#/crear?grupo=${g.id}&nueva=1` }, t('physical.writeWithThese')),
      )));
}

function materialsBlock() {
  const box = h('div', { class: 'materials' });
  getProgressMap('material').then((have) => {
    clear(box);
    for (const level of MATERIAL_LEVELS) {
      box.append(h('h3', { class: 'guide__h' }, t(`materials.levels.${level}`)));
      box.append(
        h('ul', { class: 'materials__list' },
          MATERIALS.filter((m) => m.level === level).map((m) => {
            const cb = h('input', { type: 'checkbox', checked: have.has(`material:${m.id}`) });
            cb.addEventListener('change', () => setDone('material', m.id, cb.checked));
            return h('li', { class: 'materials__item' },
              h('label', { class: 'materials__check' }, cb, h('strong', {}, L(m.name)), h('small', {}, t('materials.have'))),
              h('p', {}, L(m.what)),
            );
          })));
    }
  });
  return box;
}

/** Esquema de distribución de página (bloques en % de la página). */
export function layoutDiagram(blocks, { className = '' } = {}) {
  const W = 70;
  const H = 100;
  const shapes = blocks.map((b) => {
    const x = (b.x / 100) * W;
    const y = (b.y / 100) * H;
    const w = (b.w / 100) * W;
    const hh = (b.h / 100) * H;
    if (b.k === 'text' || b.k === 'note') {
      const gap = b.k === 'note' ? 2.2 : 3;
      let lines = '';
      for (let yy = y + 1.5; yy < y + hh; yy += gap) lines += `M${x.toFixed(1)} ${yy.toFixed(1)} H${(x + w * (0.8 + ((yy * 7) % 20) / 100)).toFixed(1)} `;
      return `<path d="${lines}" class="dg-${b.k}"/>`;
    }
    if (b.k === 'title') return `<path d="M${x} ${y + hh / 2} H${x + w}" class="dg-title"/>`;
    if (b.k === 'sep') return `<path d="M${x} ${y} H${x + w}" class="dg-sep"/>`;
    if (b.k === 'photo') return `<rect x="${x}" y="${y}" width="${w}" height="${hh}" class="dg-photo"/>`;
    return `<rect x="${x}" y="${y}" width="${w}" height="${hh}" class="dg-draw"/><path d="M${x} ${y + hh} L${x + w * 0.35} ${y + hh * 0.45} L${x + w * 0.55} ${y + hh * 0.7} L${x + w * 0.75} ${y + hh * 0.35} L${x + w} ${y + hh}" class="dg-draw-art"/>`;
  });
  return h('div', {
    class: `diagram ${className}`,
    html: `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" class="dg-page"/>${shapes.join('')}</svg>`,
  });
}
