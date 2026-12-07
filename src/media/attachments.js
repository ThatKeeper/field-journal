// Lista editable de adjuntos de una entrada: fotos (galería o cámara), dibujos
// hechos a mano en el lienzo, escaneos, referencias y documentos.
import { h, clear } from '../core/dom.js';
import { t } from '../i18n/i18n.js';
import { addMedia, addDrawingBlob, mediaInfo, removeMedia, updateMedia } from './media-store.js';
import { openSketchpad } from '../drawing/sketchpad.js';
import { confirmDialog, toast } from '../components/ui.js';

/**
 * createAttachments({ entryId, ids, kinds, defaultKind, onChange, allowDrawing, label })
 * ids: array de ids de media (se modifica y se notifica con onChange(ids)).
 */
export function createAttachments({ entryId, ids = [], defaultKind = 'photo', kinds = ['photo', 'drawing', 'scan', 'reference', 'document'], onChange, allowDrawing = true, allowDocs = true, label }) {
  let list = [...ids];
  const grid = h('div', { class: 'att__grid' });
  const busy = h('span', { class: 'att__busy', 'aria-live': 'polite' });

  const pick = (accept, capture) => {
    const inp = h('input', { type: 'file', accept, multiple: !capture, capture: capture || null, class: 'visually-hidden' });
    inp.addEventListener('change', async () => {
      const files = [...inp.files];
      inp.remove();
      if (!files.length) return;
      busy.textContent = t('att.processing');
      for (const f of files) {
        try {
          const m = await addMedia(f, { entryId, kind: f.type.startsWith('image/') ? defaultKind : 'document' });
          list.push(m.id);
        } catch (err) {
          toast(err.message === 'too-large' ? t('att.tooLarge') : t('att.error'), { kind: 'error' });
        }
      }
      busy.textContent = '';
      changed();
    });
    document.body.append(inp);
    inp.click();
  };

  const draw = async () => {
    const blob = await openSketchpad();
    if (!blob) return;
    const m = await addDrawingBlob(blob, { entryId });
    list.push(m.id);
    changed();
  };

  const actions = h('div', { class: 'att__actions' },
    h('button', { type: 'button', class: 'btn-ink btn-ink--small', onClick: () => pick('image/*') }, t('att.addPhoto')),
    h('button', { type: 'button', class: 'btn-ink btn-ink--small att__camera', onClick: () => pick('image/*', 'environment') }, t('att.camera')),
    allowDrawing ? h('button', { type: 'button', class: 'btn-ink btn-ink--small', onClick: draw }, t('att.draw')) : null,
    allowDocs ? h('button', { type: 'button', class: 'btn-ink btn-ink--small', onClick: () => pick('image/*,application/pdf,.txt,.md,.doc,.docx,.odt') }, t('att.file')) : null,
    busy,
  );

  async function renderGrid() {
    clear(grid);
    for (const id of list) {
      const info = await mediaInfo(id);
      if (!info) continue;
      const isImg = info.meta.kind !== 'document';
      const kindSel = h('select', { class: 'inp inp--select inp--tiny', 'aria-label': t('att.kind') },
        kinds.filter((k) => k !== 'document' || !isImg).map((k) => h('option', { value: k, selected: k === info.meta.kind }, t(`att.kinds.${k}`))));
      kindSel.addEventListener('change', async () => {
        await updateMedia(id, { kind: kindSel.value });
        info.meta.kind = kindSel.value;
        onChange?.(list, { kindChanged: true });
      });
      const cap = h('input', { class: 'inp inp--tiny', value: info.meta.caption || '', placeholder: t('att.caption'), 'aria-label': t('att.caption') });
      cap.addEventListener('change', async () => {
        await updateMedia(id, { caption: cap.value.trim() });
        info.meta.caption = cap.value.trim();
        onChange?.(list, { captionChanged: true });
      });
      const idx = list.indexOf(id);
      grid.append(
        h('figure', { class: 'att__item' },
          isImg
            ? h('img', { src: info.thumb || info.full, alt: info.meta.caption || '', loading: 'lazy' })
            : h('a', { class: 'att__doc', href: info.full, download: info.meta.name || 'archivo' }, info.meta.name || t('att.kinds.document')),
          h('figcaption', {},
            cap,
            h('div', { class: 'att__row' },
              kinds.length > 1 && isImg ? kindSel : null,
              h('button', { type: 'button', class: 'btn-plain att__mini', 'aria-label': t('att.moveUp'), title: t('att.moveUp'), disabled: idx === 0, onClick: () => move(idx, -1) }, '↑'),
              h('button', { type: 'button', class: 'btn-plain att__mini', 'aria-label': t('att.remove'), title: t('att.remove'), onClick: () => remove(id) }, '✕'),
            ),
          ),
        ),
      );
    }
  }

  function move(i, d) {
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    changed();
  }

  async function remove(id) {
    if (!(await confirmDialog(t('att.removeConfirm'), { danger: true }))) return;
    await removeMedia(id);
    list = list.filter((x) => x !== id);
    changed();
  }

  function changed() {
    renderGrid();
    onChange?.(list);
  }

  renderGrid();
  return {
    el: h('div', { class: 'att' }, label ? h('p', { class: 'att__label' }, label) : null, grid, actions),
    get ids() {
      return list;
    },
  };
}
