// Vista provisional para secciones que se construyen en fases posteriores.
// Es honesta: dice en qué fase se escribe y no muestra botones vacíos.
import { h } from '../core/dom.js';
import { t } from '../i18n/i18n.js';
import { icons, landscape, divider } from '../art/sketches.js';

export function mount(root, { section }) {
  const s = t(`sections.${section.id}`);
  root.append(
    h('section', { class: 'page page--left sheet' },
      h('div', { class: 'section-head' },
        h('span', { class: 'section-head__icon', html: icons[section.id] || '' }),
        h('h1', { class: 'section-head__title' }, s.title),
        h('p', { class: 'section-head__blurb' }, s.blurb),
      ),
      h('div', { class: 'section-head__art', html: landscape }),
    ),
    h('section', { class: 'page page--right sheet' },
      h('div', { class: 'blank-note' },
        h('p', { class: 'hand' }, t('placeholder.note')),
        h('p', { class: 'hand hand--pencil' }, t('placeholder.phase', { phase: section.phase })),
        h('div', { html: divider }),
        h('a', { class: 'ink-link', href: '#/diario' }, t('placeholder.back')),
      ),
    ),
  );
}
