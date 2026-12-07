// Inspiración: análisis de recursos narrativos y visuales del diario de Arthur Morgan.
import { h } from '../../core/dom.js';
import { t, L } from '../../i18n/i18n.js';
import { spread, sectionHead, chapterList } from '../../components/ui.js';
import { INSPIRATION_CHAPTERS } from '../../content/inspiration.js';
import { renderBlocks } from '../../content/render-blocks.js';
import { nextLink } from './physical-view.js';

export function mount(root, { params }) {
  const current = INSPIRATION_CHAPTERS.find((c) => c.id === params[0]) || INSPIRATION_CHAPTERS[0];
  const { left, right } = spread(root);
  left.append(
    sectionHead('inspiracion', { compact: true }),
    chapterList('inspiracion', INSPIRATION_CHAPTERS.map((c) => ({ id: c.id, title: L(c.title) })), current.id),
    h('p', { class: 'aside-note' }, t('inspiration.disclaimer')),
  );
  right.append(
    h('article', { class: 'guide' },
      h('h2', { class: 'sheet-title' }, L(current.title)),
      renderBlocks(current.blocks),
      nextLink('inspiracion', INSPIRATION_CHAPTERS, current),
    ),
  );
}
