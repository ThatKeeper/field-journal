// Aprender a escribir: técnicas, ejercicios y variedad.
import { h } from '../../core/dom.js';
import { t, L } from '../../i18n/i18n.js';
import { spread, sectionHead, difficultyMarks } from '../../components/ui.js';
import { TECHNIQUES, WRITING_EXERCISES, VARIETY } from '../../content/writing.js';
import { getProgressMap, setDone } from '../../progress/progress-store.js';

export async function mount(root, { params }) {
  const view = params[0] || 'tecnicas';
  const { left, right } = spread(root);
  const done = await getProgressMap('writing');

  const items = [
    { id: 'tecnicas', label: t('writing.techniques'), note: t('writing.techniquesNote') },
    { id: 'ejercicios', label: t('writing.exercises'), note: t('writing.exercisesDone', { n: WRITING_EXERCISES.filter((e) => done.has(`writing:${e.id}`)).length, total: WRITING_EXERCISES.length }) },
    { id: 'variedad', label: t('writing.variety'), note: t('writing.varietyNote') },
  ];
  left.append(
    sectionHead('escribir', { compact: true }),
    h('ol', { class: 'chapters' },
      items.map((it, i) =>
        h('li', {}, h('a', { href: `#/escribir/${it.id}`, 'aria-current': it.id === view ? 'page' : null },
          h('span', { class: 'chapters__num' }, String(i + 1).padStart(2, '0')),
          h('span', { class: 'chapters__text' }, it.label, h('small', {}, it.note)))))),
    view === 'tecnicas'
      ? h('ol', { class: 'toc-mini' }, TECHNIQUES.map((x) => h('li', {}, h('a', { href: `#tec-${x.id}`, onClick: (e) => jump(e, right, `tec-${x.id}`) }, L(x.title)))))
      : null,
  );

  if (view === 'ejercicios') {
    right.append(h('h2', { class: 'sheet-title' }, t('writing.exercises')), h('p', { class: 'guide__p' }, t('writing.exercisesIntro')));
    for (const ex of WRITING_EXERCISES) right.append(exerciseCard(ex, done.has(`writing:${ex.id}`)));
  } else if (view === 'variedad') {
    right.append(
      h('article', { class: 'guide' },
        h('h2', { class: 'sheet-title' }, t('writing.variety')),
        h('p', { class: 'guide__p' }, L(VARIETY.intro)),
        h('h3', { class: 'guide__h' }, t('writing.openings')),
        h('ul', { class: 'guide__list' }, L(VARIETY.openings).map((x) => h('li', {}, x))),
        h('h3', { class: 'guide__h' }, t('writing.closings')),
        h('ul', { class: 'guide__list' }, L(VARIETY.closings).map((x) => h('li', {}, x))),
        h('h3', { class: 'guide__h' }, t('writing.structures')),
        h('ul', { class: 'guide__list' }, L(VARIETY.structures).map((x) => h('li', {}, x))),
        h('h3', { class: 'guide__h' }, t('writing.voice')),
        h('p', { class: 'guide__p' }, L(VARIETY.voice)),
      ),
    );
  } else {
    right.append(h('h2', { class: 'sheet-title' }, t('writing.techniques')));
    TECHNIQUES.forEach((x, i) =>
      right.append(
        h('section', { class: 'technique', id: `tec-${x.id}` },
          h('h3', { class: 'guide__h' }, `${i + 1}. `, L(x.title)),
          h('p', { class: 'guide__p' }, L(x.body)),
          h('div', { class: 'example' },
            h('p', { class: 'example__label' }, t('writing.example')),
            L(x.examples).map((s) => h('p', { class: 'example__text hand' }, s))),
        )));
  }
}

function jump(e, container, id) {
  e.preventDefault();
  const el = container.querySelector(`#${id}`);
  if (!el) return;
  if (getComputedStyle(container).overflowY === 'auto') container.scrollTo({ top: el.offsetTop - 16, behavior: 'smooth' });
  else el.scrollIntoView({ behavior: 'smooth' });
}

function exerciseCard(ex, isDone) {
  const cb = h('input', { type: 'checkbox', checked: isDone });
  const card = h('section', { class: `exercise ${isDone ? 'is-done' : ''}` },
    h('header', { class: 'exercise__head' },
      h('h3', { class: 'guide__h' }, L(ex.title)),
      difficultyMarks(ex.difficulty)),
    h('p', { class: 'exercise__row' }, h('strong', {}, t('writing.goal')), ' ', L(ex.goal)),
    h('p', { class: 'exercise__row' }, h('strong', {}, t('writing.instructions')), ' ', L(ex.steps)),
    h('div', { class: 'example' }, h('p', { class: 'example__label' }, t('writing.example')), h('p', { class: 'example__text hand' }, L(ex.example))),
    h('div', { class: 'exercise__foot' },
      h('label', { class: 'fav' }, cb, h('span', {}, t('ui.markDone'))),
      h('a', { class: 'ink-link ink-link--small', href: '#/crear?nueva=1' }, t('writing.tryInEntry'))),
  );
  cb.addEventListener('change', async () => {
    await setDone('writing', ex.id, cb.checked);
    card.classList.toggle('is-done', cb.checked);
  });
  return card;
}
