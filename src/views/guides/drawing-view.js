// Aprender a dibujar: niveles, categorías y ejercicios paso a paso.
import { h, clear } from '../../core/dom.js';
import { t, L } from '../../i18n/i18n.js';
import { spread, sectionHead, difficultyMarks, select, field } from '../../components/ui.js';
import { DRAWINGS, DRAW_LEVELS, DRAW_CATEGORIES } from '../../content/drawing.js';
import { referenceSvg } from '../../art/reference.js';
import { getProgressMap, setDone } from '../../progress/progress-store.js';

export async function mount(root, { params, query }) {
  const { left, right } = spread(root);
  const done = await getProgressMap('drawing');
  const current = DRAWINGS.find((d) => d.id === params[0]);
  const cat = query.cat || '';

  // Página izquierda: niveles y lista de ejercicios
  const catSel = select([{ value: '', label: t('drawing.allCategories') }, ...DRAW_CATEGORIES.map((c) => ({ value: c, label: t(`drawing.cats.${c}`) }))], { value: cat });
  catSel.addEventListener('change', () => {
    location.hash = `#/dibujar${current ? '/' + current.id : ''}${catSel.value ? '?cat=' + catSel.value : ''}`;
  });
  const qs = cat ? `?cat=${cat}` : '';
  left.append(
    sectionHead('dibujar', { compact: true }),
    h('p', { class: 'stat-line' }, t('drawing.progress', { n: DRAWINGS.filter((d) => done.has(`drawing:${d.id}`)).length, total: DRAWINGS.length })),
    field(t('drawing.category'), catSel),
    ...DRAW_LEVELS.map((lv) => {
      const list = DRAWINGS.filter((d) => d.level === lv.level && (!cat || d.cats.includes(cat)));
      if (!list.length) return null;
      return h('section', { class: 'level' },
        h('h3', { class: 'level__title' }, t('drawing.level', { n: lv.level }), ' · ', L(lv.title)),
        h('ul', { class: 'level__list' },
          list.map((d) =>
            h('li', {},
              h('a', { href: `#/dibujar/${d.id}${qs}`, 'aria-current': current?.id === d.id ? 'page' : null, class: done.has(`drawing:${d.id}`) ? 'is-done' : '' },
                h('span', { class: 'level__check', 'aria-hidden': 'true' }, done.has(`drawing:${d.id}`) ? '✓' : '·'),
                L(d.title))))));
    }).filter(Boolean),
  );

  // Página derecha: el ejercicio elegido (o la introducción)
  if (!current) {
    right.append(
      h('article', { class: 'guide' },
        h('h2', { class: 'sheet-title' }, t('drawing.introTitle')),
        t('drawing.intro').map((p) => h('p', { class: 'guide__p' }, p)),
        h('div', { class: 'ref-frame', html: referenceSvg(DRAWINGS.find((d) => d.id === 'caballo'), 2, { highlight: false }) }),
        h('p', { class: 'guide__tip' }, t('drawing.honest')),
        h('a', { class: 'ink-link', href: `#/dibujar/${DRAWINGS[0].id}` }, t('drawing.start')),
      ));
    return;
  }

  let step = current.svg.length - 1;
  const frame = h('div', { class: 'ref-frame' });
  const stepList = h('ol', { class: 'guide__steps guide__steps--draw' });
  const stepBtns = h('div', { class: 'step-btns', role: 'group', 'aria-label': t('drawing.steps') });
  const renderStep = () => {
    frame.innerHTML = referenceSvg(current, step);
    clear(stepBtns);
    current.svg.forEach((_, i) =>
      stepBtns.append(h('button', { type: 'button', class: 'pad__tool', 'aria-pressed': String(i === step), onClick: () => { step = i; renderStep(); } }, t('drawing.stepN', { n: i + 1 }))));
    stepList.querySelectorAll('li').forEach((li, i) => li.classList.toggle('is-current', i === step));
  };
  L(current.steps).forEach((s, i) => stepList.append(h('li', { onClick: () => { step = i; renderStep(); } }, s)));

  const cb = h('input', { type: 'checkbox', checked: done.has(`drawing:${current.id}`) });
  cb.addEventListener('change', async () => {
    await setDone('drawing', current.id, cb.checked);
    left.querySelector(`a[href^="#/dibujar/${current.id}"]`)?.classList.toggle('is-done', cb.checked);
  });

  const idx = DRAWINGS.indexOf(current);
  const next = DRAWINGS[idx + 1];
  right.append(
    h('article', { class: 'guide drawing-ex' },
      h('p', { class: 'sheet-kicker' }, t('drawing.level', { n: current.level }), ' · ', current.cats.map((c) => t(`drawing.cats.${c}`)).join(', ')),
      h('header', { class: 'exercise__head' }, h('h2', { class: 'sheet-title' }, L(current.title)), difficultyMarks(current.difficulty)),
      frame,
      stepBtns,
      h('p', { class: 'guide__p' }, L(current.explain)),
      h('h3', { class: 'guide__h' }, t('drawing.steps')),
      stepList,
      h('h3', { class: 'guide__h' }, t('drawing.materials')),
      h('ul', { class: 'guide__list' }, current.materials.map((m) => h('li', {}, L(m)))),
      h('div', { class: 'exercise__foot' },
        h('label', { class: 'fav' }, cb, h('span', {}, t('ui.markDone'))),
        next ? h('a', { class: 'ink-link ink-link--small', href: `#/dibujar/${next.id}${qs}` }, t('ui.next'), ': ', L(next.title), ' →') : null),
    ),
  );
  renderStep();
}
