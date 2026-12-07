// Portada: el cuaderno cerrado, encuadernado en cuero, con correa.
import { h } from '../core/dom.js';
import { t } from '../i18n/i18n.js';
import { navigate } from '../core/router.js';
import { getSetting, animationsEnabled } from '../settings/settings.js';
import { horseshoe, sprig } from '../art/sketches.js';

export function mount(root) {
  const owner = getSetting('ownerName');
  let opening = false;

  const open = () => {
    if (opening) return;
    opening = true;
    if (!animationsEnabled()) return navigate('diario');
    cover.classList.add('is-opening');
    setTimeout(() => navigate('diario'), 650);
  };

  const cover = h('div', { class: 'cover' },
    h('div', { class: 'cover__pages', 'aria-hidden': 'true' }),
    h('div', { class: 'cover__board' },
      h('div', { class: 'cover__stitch' }),
      h('div', { class: 'cover__emboss', html: horseshoe }),
      h('h1', { class: 'cover__title' }, t('app.name')),
      h('p', { class: 'cover__subtitle' }, t('app.subtitle')),
      owner ? h('p', { class: 'cover__owner' }, h('small', {}, t('cover.belongsTo')), h('span', {}, owner)) : null,
      h('div', { class: 'cover__sprig', html: sprig }),
      h('div', { class: 'cover__strap', 'aria-hidden': 'true' }, h('span', { class: 'cover__buckle' })),
    ),
    h('button', { class: 'cover__open btn-ink', type: 'button', onClick: open }, t('cover.open')),
  );

  root.append(cover);
}
