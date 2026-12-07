// Mi diario físico: guía práctica por capítulos.
import { h } from '../../core/dom.js';
import { t, L } from '../../i18n/i18n.js';
import { spread, sectionHead, chapterList } from '../../components/ui.js';
import { PHYSICAL_CHAPTERS } from '../../content/physical.js';
import { renderBlocks } from '../../content/render-blocks.js';

export function mount(root, { params }) {
  const current = PHYSICAL_CHAPTERS.find((c) => c.id === params[0]) || PHYSICAL_CHAPTERS[0];
  const { left, right } = spread(root);
  left.append(
    sectionHead('fisico', { compact: true }),
    chapterList('fisico', PHYSICAL_CHAPTERS.map((c) => ({ id: c.id, title: L(c.title), note: L(c.note) })), current.id),
    h('p', { class: 'aside-note' }, t('physical.sideNote'), ' ', h('a', { class: 'ink-link ink-link--small', href: '#/disenar' }, t('sections.disenar.title'))),
  );
  right.append(
    h('article', { class: 'guide' },
      h('h2', { class: 'sheet-title' }, L(current.title)),
      renderBlocks(current.blocks),
      nextLink('fisico', PHYSICAL_CHAPTERS, current),
    ),
  );
  right.scrollTop = 0;
}

export function nextLink(section, list, current) {
  const i = list.indexOf(current);
  const next = list[i + 1];
  return next ? h('p', { class: 'guide__next' }, h('a', { class: 'ink-link', href: `#/${section}/${next.id}` }, t('ui.next'), ': ', L(next.title), ' →')) : null;
}
