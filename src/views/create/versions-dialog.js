// Comparar versiones de una entrada y restaurar una anterior.
import { h, clear } from '../../core/dom.js';
import { t } from '../../i18n/i18n.js';
import { listVersions } from '../../entries/entries-store.js';
import { diffText } from '../../entries/diff.js';
import { showDialog, confirmDialog, emptyNote } from '../../components/ui.js';

export async function openVersions(entry, { onRestore } = {}) {
  const versions = await listVersions(entry.id);
  const current = entry.body || '';
  const view = h('div', { class: 'versions__view' });
  const list = h('ol', { class: 'versions__list' });
  let restoreTarget = null;

  const fmt = (ms) => new Date(ms).toLocaleString(document.documentElement.lang, { dateStyle: 'medium', timeStyle: 'short' });

  const show = (v) => {
    restoreTarget = v;
    list.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === v.id)));
    const parts = diffText(v.body || '', current);
    clear(view).append(
      h('p', { class: 'versions__legend' },
        h('span', { class: 'diff-del' }, t('versions.onlyOld')), ' · ',
        h('span', { class: 'diff-add' }, t('versions.onlyNew'))),
      v.title !== entry.title ? h('p', { class: 'versions__title' }, t('versions.titleWas', { title: v.title || '—' })) : null,
      h('div', { class: 'versions__diff hand' },
        parts.map((p) => (p.op === '=' ? p.text : h(p.op === '+' ? 'ins' : 'del', { class: p.op === '+' ? 'diff-add' : 'diff-del' }, p.text)))),
    );
  };

  if (!versions.length) {
    view.append(emptyNote(t('versions.none')));
  } else {
    versions.forEach((v) =>
      list.append(
        h('li', {},
          h('button', { type: 'button', class: 'btn-plain versions__item', dataset: { id: v.id }, onClick: () => show(v) },
            h('span', {}, fmt(v.at)),
            h('small', {}, t(`versions.source.${v.source}`) || v.source)),
        ),
      ),
    );
    show(versions[0]);
  }

  const result = await showDialog({
    title: t('versions.title'),
    wide: true,
    body: h('div', { class: 'versions' }, list, view),
    actions: versions.length
      ? [
        { label: t('ui.close'), value: null },
        { label: t('versions.restore'), value: 'restore', kind: 'primary' },
      ]
      : [{ label: t('ui.close'), value: null }],
  });
  if (result === 'restore' && restoreTarget && (await confirmDialog(t('versions.restoreConfirm')))) {
    onRestore?.(restoreTarget);
  }
}
