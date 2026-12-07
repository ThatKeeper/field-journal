// Diálogos: guía para el cuaderno (editable) y sugerencias de dibujo.
import { h, clear } from '../core/dom.js';
import { t, L } from '../i18n/i18n.js';
import { navigate } from '../core/router.js';
import { showDialog, confirmDialog, textarea, input, field, toast } from '../components/ui.js';
import { buildGuide, GUIDE_FIELDS } from './physical-guide.js';
import { suggestDrawings } from './drawing-ideas.js';
import { getEntry, updateEntryFields, listEntries } from '../entries/entries-store.js';
import { mediaInfo } from '../media/media-store.js';
import { createLayoutFromTemplate } from '../designer/layouts.js';
import { TEMPLATES, templateById } from '../designer/templates.js';
import { layoutDiagram } from '../content/render-blocks.js';
import { DRAWINGS } from '../content/drawing.js';

async function mediaOf(entry) {
  const out = [];
  for (const id of entry.mediaIds || []) {
    const info = await mediaInfo(id);
    if (info) out.push({ kind: info.meta.kind, caption: info.meta.caption });
  }
  return out;
}

async function previousTemplate(entry) {
  const all = await listEntries();
  const before = all.filter((e) => e.id !== entry.id && e.date <= entry.date && e.physical?.guide?.template);
  return before.length ? before[before.length - 1].physical.guide.template : null;
}

/** Abre la guía. Devuelve { physical } actualizado o null. */
export async function openGuideDialog(entry) {
  const media = await mediaOf(entry);
  let guide = entry.physical?.guide || buildGuide(entry, { media, avoidTemplate: await previousTemplate(entry) });
  let edited = false;
  let layoutId = entry.physical?.layoutId || null;
  const controls = {};
  const form = h('div', { class: 'guide-form' });
  const preview = h('div', { class: 'guide-form__preview' });

  const tplSelect = h('select', { class: 'inp inp--select' }, TEMPLATES.map((tp) => h('option', { value: tp.id }, L(tp.name))));

  const render = () => {
    clear(form);
    for (const k of GUIDE_FIELDS) {
      const multi = ['develop', 'highlight', 'summarize', 'drawings', 'photos', 'notes'].includes(k);
      const c = multi ? textarea({ rows: Math.min(6, Math.max(2, (guide[k] || '').split('\n').length + 1)) }) : input();
      c.value = guide[k] || '';
      c.addEventListener('input', () => {
        guide = { ...guide, [k]: c.value, source: guide.source === 'local' ? 'edited' : guide.source };
        edited = true;
      });
      controls[k] = c;
      form.append(field(t(`guide.fields.${k}`), c));
    }
    tplSelect.value = guide.template;
    renderPreview();
  };
  const renderPreview = () => {
    const tp = templateById(tplSelect.value);
    clear(preview).append(
      h('p', { class: 'field__label' }, t('guide.suggestedLayout')),
      layoutDiagram(tp.blocks.map((b) => ({ k: b.type === 'drawing' || b.type === 'map' ? 'draw' : b.type === 'photo' ? 'photo' : b.type === 'divider' ? 'sep' : b.type, x: b.x, y: b.y, w: b.w, h: b.h })), { className: tp.double ? 'diagram--double' : '' }),
      field(t('guide.template'), tplSelect),
      h('p', { class: 'field__hint' }, L(tp.desc)),
    );
  };
  tplSelect.addEventListener('change', () => {
    guide = { ...guide, template: tplSelect.value, layout: t(`guide.layout.${tplSelect.value}`) };
    if (controls.layout) controls.layout.value = guide.layout;
    edited = true;
    renderPreview();
  });

  const regenerate = async () => {
    if (edited && !(await confirmDialog(t('guide.regenerateConfirm')))) return;
    guide = buildGuide(entry, { media, avoidTemplate: await previousTemplate(entry) });
    edited = false;
    render();
  };
  const improveAI = async () => {
    const { runTask } = await import('../ai/assistant.js');
    const result = await runTask('physicalGuide', { entry, guide });
    if (!result?.guide) return;
    if (edited && !(await confirmDialog(t('guide.replaceEditedConfirm')))) return;
    guide = { ...guide, ...result.guide, source: 'ai' };
    render();
  };

  render();

  const result = await showDialog({
    title: t('guide.title'),
    wide: true,
    body: h('div', { class: 'guide-dialog' },
      h('p', { class: 'dlg__text' }, t('guide.lead')),
      h('div', { class: 'guide-dialog__cols' }, form, preview),
      h('div', { class: 'btn-row' },
        h('button', { type: 'button', class: 'btn-ink btn-ink--small', onClick: regenerate }, t('guide.regenerate')),
        h('button', { type: 'button', class: 'btn-ink btn-ink--small', onClick: improveAI }, t('guide.improveAI')),
        h('button', { type: 'button', class: 'btn-ink btn-ink--small', onClick: () => printGuide(guide) }, t('guide.print')),
      ),
    ),
    actions: [
      { label: t('ui.cancel'), value: null },
      { label: t('guide.openDesigner'), value: 'designer' },
      { label: t('guide.save'), value: 'save', kind: 'primary' },
    ],
  });
  if (!result) return null;

  if (result === 'designer') {
    const layout = await createLayoutFromTemplate(templateById(guide.template), { entry, guide });
    layoutId = layout.id;
  }
  const physical = { ...(entry.physical || {}), guide, layoutId };
  if (physical.status === 'pending' && result === 'designer') physical.status = 'progress';
  if (await getEntry(entry.id)) await updateEntryFields(entry.id, { physical });
  toast(t('guide.saved'));
  if (result === 'designer') navigate(`disenar/${layoutId}`);
  return { physical };
}

function printGuide(guide) {
  const sheet = h('div', { class: 'print-guide' },
    h('h1', {}, guide.title),
    h('p', {}, guide.date),
    GUIDE_FIELDS.filter((k) => !['title', 'date'].includes(k)).map((k) =>
      h('section', {}, h('h2', {}, t(`guide.fields.${k}`)), (guide[k] || '').split('\n').map((l) => h('p', {}, l)))),
  );
  import('../export/print.js').then(({ printNode }) => printNode(sheet, { size: 'A5' }));
}

/** Sugerencias de dibujo según la entrada. */
export async function openDrawingIdeasDialog(entry) {
  const ideas = suggestDrawings(entry);
  const exTitle = (id) => L(DRAWINGS.find((d) => d.id === id)?.title || '');
  const list = (basis) =>
    h('ul', { class: 'ideas' },
      ideas.filter((i) => i.basis === basis).map((i) =>
        h('li', {},
          h('strong', {}, i.text),
          h('small', {}, ' — ', i.why),
          i.ex ? h('a', { class: 'ink-link ink-link--small', href: `#/dibujar/${i.ex}`, onClick: () => document.querySelector('dialog.dlg')?.close() }, t('ideas.howTo', { ex: exTitle(i.ex) })) : null,
        )));
  const yours = ideas.filter((i) => i.basis === 'yours');
  const aiBox = h('div');
  await showDialog({
    title: t('ideas.title'),
    wide: true,
    body: h('div', {},
      h('p', { class: 'dlg__text' }, t('ideas.lead')),
      h('h3', { class: 'guide__h' }, t('ideas.fromYou')),
      yours.length ? list('yours') : h('p', { class: 'empty-note' }, t('ideas.nothingFromYou')),
      h('h3', { class: 'guide__h' }, t('ideas.symbolic')),
      list('symbolic'),
      h('p', { class: 'guide__tip' }, t('ideas.honest')),
      h('button', {
        type: 'button',
        class: 'btn-ink btn-ink--small',
        onClick: async () => {
          const { runTask } = await import('../ai/assistant.js');
          const r = await runTask('drawings', { entry });
          if (r?.ideas) {
            clear(aiBox).append(
              h('h3', { class: 'guide__h' }, t('ideas.fromAI')),
              h('ul', { class: 'ideas' }, r.ideas.map((i) => h('li', {}, h('strong', {}, i.text), h('small', {}, ' — ', i.basis === 'yours' ? t('guide.basisYours') : t('guide.basisSymbolic'))))),
            );
          }
        },
      }, t('ideas.askAI')),
      aiBox,
    ),
    actions: [{ label: t('ui.close'), value: null }],
  });
}
