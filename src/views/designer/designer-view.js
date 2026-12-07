// Diseñar una página: planificar una hoja del cuaderno antes de escribirla.
// Izquierda: configuración, plantillas y diseños guardados. Derecha: la hoja.
import { h, clear, debounce } from '../../core/dom.js';
import { navigate } from '../../core/router.js';
import { replaceRoute } from '../../app/shell.js';
import { t, L, formatDate } from '../../i18n/i18n.js';
import { spread, sectionHead, field, input, select, confirmDialog, toast, showDialog } from '../../components/ui.js';
import { TEMPLATES, PAGE_SIZES, BLOCK_TYPES, templateById } from '../../designer/templates.js';
import { newLayout, applyTemplate, saveLayout, getLayout, listLayouts, deleteLayout, pageDims, contentArea, blockId } from '../../designer/layouts.js';
import { layoutToSvg } from '../../designer/export-svg.js';
import { layoutDiagram } from '../../content/render-blocks.js';
import { printNode, downloadBlob, safeFilename } from '../../export/print.js';
import { listEntries, getEntry, updateEntryFields } from '../../entries/entries-store.js';
import { addMedia, mediaUrl, mediaInfo } from '../../media/media-store.js';

const MIN = 6; // tamaño mínimo de un bloque en mm

export async function mount(root, { params }) {
  const { left, right } = spread(root, { leftClass: 'designer-left', rightClass: 'designer-right' });
  let layout = params[0] ? await getLayout(params[0]) : null;
  if (!layout) {
    layout = applyTemplate(newLayout(), templateById('texto-ilustracion'), {});
    layout.name = '';
  }
  let saved = !!params[0];
  let selected = null;
  const entries = await listEntries();

  let removed = false;
  const persist = debounce(async () => {
    if (removed) return;
    layout = await saveLayout(layout);
    if (!saved) {
      saved = true;
      replaceRoute(`disenar/${layout.id}`);
      renderSaved();
    }
    status.textContent = t('designer.saved');
  }, 500);
  let dirty = false;
  const changed = () => {
    dirty = true;
    status.textContent = t('create.editing');
    persist();
  };

  // ------------------------- Página izquierda --------------------------
  const nameInp = input({ value: layout.name, placeholder: t('designer.namePlaceholder') });
  nameInp.addEventListener('input', () => { layout.name = nameInp.value; changed(); });
  const sizeSel = select([...PAGE_SIZES.map((s) => ({ value: s.id, label: `${t(`designer.sizes.${s.id}`)} (${s.w}×${s.h} mm)` }))], { value: layout.pageSize });
  const orientSel = select([{ value: 'portrait', label: t('designer.portrait') }, { value: 'landscape', label: t('designer.landscape') }], { value: layout.orientation });
  const doubleSel = select([{ value: 'single', label: t('designer.single') }, { value: 'double', label: t('designer.double') }], { value: layout.double ? 'double' : 'single' });
  const marginInp = input({ type: 'number', min: 4, max: 30, step: 1, value: layout.margin });
  const pnCb = h('input', { type: 'checkbox', checked: layout.pageNumber });
  const pnInp = input({ value: layout.pageNo || '', inputmode: 'numeric', placeholder: '12' });
  const entrySel = select([{ value: '', label: t('designer.noEntry') }, ...entries.slice().reverse().map((e) => ({ value: e.id, label: `${formatDate(e.date, { day: 'numeric', month: 'short', year: 'numeric' })} · ${e.title || t('create.untitled')}` }))], { value: layout.entryId || '' });

  const rescale = (oldLayout) => {
    // Al cambiar tamaño/orientación/márgenes se escalan los bloques proporcionalmente
    const a0 = contentArea(oldLayout);
    const a1 = contentArea(layout);
    layout.blocks = layout.blocks.map((b) => ({
      ...b,
      x: +(a1.x + ((b.x - a0.x) / a0.w) * a1.w).toFixed(1),
      y: +(a1.y + ((b.y - a0.y) / a0.h) * a1.h).toFixed(1),
      w: +((b.w / a0.w) * a1.w).toFixed(1),
      h: +((b.h / a0.h) * a1.h).toFixed(1),
    }));
  };
  const onGeom = () => {
    const old = { ...layout };
    layout.pageSize = sizeSel.value;
    layout.orientation = orientSel.value;
    layout.double = doubleSel.value === 'double';
    layout.margin = Math.min(30, Math.max(4, Number(marginInp.value) || 12));
    layout.pageNumber = pnCb.checked;
    rescale(old);
    renderCanvas();
    changed();
  };
  [sizeSel, orientSel, doubleSel, marginInp].forEach((el) => el.addEventListener('change', onGeom));
  pnCb.addEventListener('change', onGeom);
  pnInp.addEventListener('input', () => { layout.pageNo = pnInp.value.trim(); renderCanvas(); changed(); });
  entrySel.addEventListener('change', () => { layout.entryId = entrySel.value || null; changed(); });

  const tplGrid = h('div', { class: 'tpl-grid' },
    TEMPLATES.map((tp) =>
      h('button', {
        type: 'button',
        class: 'tpl',
        'aria-pressed': String(layout.template === tp.id),
        title: L(tp.desc),
        onClick: async () => {
          if (layout.blocks.length && !(await confirmDialog(t('designer.applyTemplateConfirm')))) return;
          const keep = Object.fromEntries(['title', 'date'].map((k) => [k, layout.blocks.filter((b) => b.type === k).map((b) => b.text)]));
          layout = applyTemplate(layout, tp, keep);
          doubleSel.value = layout.double ? 'double' : 'single';
          selected = null;
          tplGrid.querySelectorAll('.tpl').forEach((b) => b.setAttribute('aria-pressed', String(b === document.activeElement)));
          renderCanvas();
          changed();
        },
      },
        layoutDiagram(tp.blocks.map((b) => ({ k: b.type === 'drawing' || b.type === 'map' ? 'draw' : b.type === 'divider' ? 'sep' : b.type, ...b })), { className: tp.double ? 'diagram--double' : '' }),
        h('span', {}, L(tp.name)),
      )),
  );

  const savedBox = h('div', { class: 'saved-layouts' });
  async function renderSaved() {
    const list = await listLayouts();
    clear(savedBox);
    if (!list.length) return;
    savedBox.append(
      h('h3', { class: 'guide__h' }, t('designer.savedTitle')),
      h('ul', { class: 'mem-list' },
        list.map((l) =>
          h('li', { class: 'mem' },
            h('a', { href: `#/disenar/${l.id}`, 'aria-current': l.id === layout.id ? 'page' : null },
              h('span', { class: 'mem__title' }, l.name || t('designer.untitled')),
              h('small', {}, ` ${l.pageSize}${l.double ? ' · ' + t('designer.double') : ''}`))))),
    );
  }

  left.append(
    sectionHead('disenar', { compact: true }),
    h('div', { class: 'btn-row' },
      h('button', { type: 'button', class: 'btn-ink btn-ink--small', onClick: () => navigate('disenar') }, t('designer.new')),
      h('button', { type: 'button', class: 'btn-ink btn-ink--small', onClick: printLayout }, t('designer.print')),
      h('button', { type: 'button', class: 'btn-ink btn-ink--small', onClick: downloadSvg }, t('designer.download')),
      h('button', { type: 'button', class: 'btn-ink btn-ink--small btn-ink--danger', onClick: removeLayout }, t('designer.delete')),
    ),
    field(t('designer.name'), nameInp),
    field(t('designer.entry'), entrySel, { hint: t('designer.entryHint') }),
    h('div', { class: 'grid-2' }, field(t('designer.size'), sizeSel), field(t('designer.orientation'), orientSel)),
    h('div', { class: 'grid-2' }, field(t('designer.pages'), doubleSel), field(t('designer.margin'), marginInp)),
    h('div', { class: 'grid-2 grid--center' }, h('label', { class: 'fav' }, pnCb, h('span', {}, t('designer.pageNumber'))), field(t('designer.pageNo'), pnInp)),
    h('h3', { class: 'guide__h' }, t('designer.templates')),
    tplGrid,
    savedBox,
  );
  renderSaved();

  // ------------------------- Página derecha --------------------------
  const status = h('span', { class: 'save-status', 'aria-live': 'polite' }, saved ? t('designer.saved') : t('designer.notSaved'));
  const canvas = h('div', { class: 'dz', tabindex: '0', 'aria-label': t('designer.canvas') });
  const props = h('div', { class: 'dz-props' });
  const addBar = h('div', { class: 'dz-add' },
    h('span', { class: 'field__label' }, t('designer.add')),
    BLOCK_TYPES.map((type) => h('button', { type: 'button', class: 'pad__tool', onClick: () => addBlock(type) }, t(`designer.types.${type}`))),
  );
  const capacity = h('p', { class: 'field__hint' });
  right.append(
    h('header', { class: 'sheet-head sheet-head--row' }, h('h2', { class: 'sheet-title' }, t('designer.sheet')), status),
    addBar,
    h('div', { class: 'dz-wrap' }, canvas),
    capacity,
    props,
  );

  function addBlock(type) {
    const a = contentArea(layout);
    const sizes = { title: [a.w * 0.6, 8], date: [a.w * 0.35, 5], text: [a.w * 0.6, 40], drawing: [a.w * 0.4, 40], photo: [a.w * 0.4, 30], note: [a.w * 0.35, 10], divider: [a.w * 0.4, 4], map: [a.w * 0.6, 45] };
    const [w, hh] = sizes[type];
    const b = { id: blockId(), type, x: +(a.x + (a.w - w) / 2).toFixed(1), y: +(a.y + (a.h - hh) / 2).toFixed(1), w: +w.toFixed(1), h: hh, text: '' };
    layout.blocks.push(b);
    selected = b.id;
    renderCanvas();
    changed();
  }

  // Dibujo de la hoja
  function renderCanvas() {
    const { pw, W, H } = pageDims(layout);
    canvas.style.aspectRatio = `${W} / ${H}`;
    canvas.style.setProperty('--ar', String(W / H));
    canvas.classList.toggle('is-double', layout.double);
    canvas.style.setProperty('--gutter', `${(pw / W) * 100}%`);
    canvas.style.setProperty('--margin-x', `${(layout.margin / W) * 100}%`);
    canvas.style.setProperty('--margin-y', `${(layout.margin / H) * 100}%`);
    clear(canvas);
    canvas.append(h('div', { class: 'dz-margins' }));
    if (layout.pageNumber && layout.pageNo) {
      canvas.append(h('span', { class: 'dz-pn dz-pn--right' }, layout.double && !isNaN(layout.pageNo) ? String(Number(layout.pageNo) + 1) : layout.pageNo));
      if (layout.double) canvas.append(h('span', { class: 'dz-pn dz-pn--left' }, layout.pageNo));
    }
    let words = 0;
    for (const b of layout.blocks) {
      const el = h('div', {
        class: `dz-block dz-block--${b.type} ${b.id === selected ? 'is-selected' : ''}`,
        dataset: { id: b.id },
        style: { left: `${(b.x / W) * 100}%`, top: `${(b.y / H) * 100}%`, width: `${(b.w / W) * 100}%`, height: `${(b.h / H) * 100}%` },
        tabindex: '-1',
      },
        h('span', { class: 'dz-block__label' }, b.text || t(`designer.types.${b.type}`)),
        h('span', { class: 'dz-handle', 'aria-hidden': 'true' }),
      );
      if (b.type === 'text') {
        const w = estimateWords(b);
        words += w;
        el.append(h('span', { class: 'dz-block__meta' }, t('designer.approxWords', { n: w })));
      }
      if (b.type === 'photo' && b.mediaId) {
        mediaUrl(b.mediaId, { thumb: true }).then((url) => url && el.style.setProperty('background-image', `url("${url}")`));
        el.classList.add('has-image');
      }
      canvas.append(el);
    }
    capacity.textContent = words ? t('designer.capacity', { n: words }) : '';
    renderProps();
  }

  function estimateWords(b) {
    // Letra a mano: ~7 mm por línea y ~2,4 mm por carácter; ~6 caracteres por palabra
    const lines = Math.max(1, Math.floor(b.h / 7));
    const chars = b.w / 2.4;
    return Math.round((lines * chars) / 6);
  }

  // Arrastrar y redimensionar
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('.dz-block');
    if (!el) {
      selected = null;
      renderCanvas();
      return;
    }
    const b = layout.blocks.find((x) => x.id === el.dataset.id);
    selected = b.id;
    canvas.querySelectorAll('.dz-block').forEach((x) => x.classList.toggle('is-selected', x === el));
    const rect = canvas.getBoundingClientRect();
    const { W } = pageDims(layout);
    drag = { b, el, mode: e.target.classList.contains('dz-handle') ? 'resize' : 'move', sx: e.clientX, sy: e.clientY, ox: b.x, oy: b.y, ow: b.w, oh: b.h, scale: W / rect.width };
    canvas.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const { W, H } = pageDims(layout);
    const dx = (e.clientX - drag.sx) * drag.scale;
    const dy = (e.clientY - drag.sy) * drag.scale;
    const b = drag.b;
    if (drag.mode === 'move') {
      b.x = +clamp(drag.ox + dx, 0, W - b.w).toFixed(1);
      b.y = +clamp(drag.oy + dy, 0, H - b.h).toFixed(1);
    } else {
      b.w = +clamp(drag.ow + dx, MIN, W - b.x).toFixed(1);
      b.h = +clamp(drag.oh + dy, MIN, H - b.y).toFixed(1);
    }
    Object.assign(drag.el.style, { left: `${(b.x / W) * 100}%`, top: `${(b.y / H) * 100}%`, width: `${(b.w / W) * 100}%`, height: `${(b.h / H) * 100}%` });
  });
  const endDrag = () => {
    if (!drag) return;
    const moved = drag.b.x !== drag.ox || drag.b.y !== drag.oy || drag.b.w !== drag.ow || drag.b.h !== drag.oh;
    drag = null;
    renderCanvas();
    if (moved) changed();
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  // Teclado: mover el bloque seleccionado con las flechas, Supr para borrar
  canvas.addEventListener('keydown', (e) => {
    const b = layout.blocks.find((x) => x.id === selected);
    if (!b) return;
    const step = e.shiftKey ? 5 : 1;
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (moves[e.key]) {
      e.preventDefault();
      b.x += moves[e.key][0];
      b.y += moves[e.key][1];
      renderCanvas();
      changed();
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      removeBlock(b.id);
    }
  });

  function removeBlock(id) {
    layout.blocks = layout.blocks.filter((x) => x.id !== id);
    selected = null;
    renderCanvas();
    changed();
  }

  // Propiedades del bloque seleccionado
  function renderProps() {
    clear(props);
    const b = layout.blocks.find((x) => x.id === selected);
    if (!b) {
      props.append(h('p', { class: 'field__hint' }, t('designer.selectHint')));
      return;
    }
    const typeSel = select(BLOCK_TYPES.map((x) => ({ value: x, label: t(`designer.types.${x}`) })), { value: b.type });
    typeSel.addEventListener('change', () => { b.type = typeSel.value; renderCanvas(); changed(); });
    const txt = input({ value: b.text || '', placeholder: t('designer.blockTextPlaceholder') });
    txt.addEventListener('input', () => {
      b.text = txt.value;
      const label = canvas.querySelector(`[data-id="${b.id}"] .dz-block__label`);
      if (label) label.textContent = b.text || t(`designer.types.${b.type}`);
      changed();
    });
    const num = (k) => {
      const el = input({ type: 'number', step: 1, value: b[k] });
      el.addEventListener('change', () => { b[k] = Math.max(k === 'w' || k === 'h' ? MIN : 0, Number(el.value) || 0); renderCanvas(); changed(); });
      return field(`${t(`designer.dim.${k}`)} (mm)`, el);
    };
    props.append(
      h('div', { class: 'grid-2' }, field(t('designer.blockType'), typeSel), field(t('designer.blockText'), txt)),
      h('div', { class: 'grid-4' }, num('x'), num('y'), num('w'), num('h')),
      h('div', { class: 'btn-row' },
        b.type === 'photo' ? h('button', { type: 'button', class: 'btn-ink btn-ink--small', onClick: () => pickImage(b) }, b.mediaId ? t('designer.changeImage') : t('designer.addImage')) : null,
        b.type === 'photo' && b.mediaId ? h('button', { type: 'button', class: 'btn-ink btn-ink--small', onClick: () => { delete b.mediaId; renderCanvas(); changed(); } }, t('designer.removeImage')) : null,
        h('button', { type: 'button', class: 'btn-ink btn-ink--small', onClick: () => { const c = { ...b, id: blockId(), x: b.x + 4, y: b.y + 4 }; layout.blocks.push(c); selected = c.id; renderCanvas(); changed(); } }, t('designer.duplicate')),
        h('button', { type: 'button', class: 'btn-ink btn-ink--small', onClick: () => { layout.blocks = [...layout.blocks.filter((x) => x !== b), b]; renderCanvas(); changed(); } }, t('designer.toFront')),
        h('button', { type: 'button', class: 'btn-ink btn-ink--small btn-ink--danger', onClick: () => removeBlock(b.id) }, t('designer.removeBlock')),
      ),
    );
  }

  async function pickImage(b) {
    // Elegir entre las fotos de la entrada vinculada o subir una nueva
    const entry = layout.entryId ? await getEntry(layout.entryId) : null;
    const ids = [...(entry?.mediaIds || [])];
    const grid = h('div', { class: 'att__grid' });
    let closeFn;
    for (const id of ids) {
      const info = await mediaInfo(id);
      if (!info || info.meta.kind === 'document') continue;
      grid.append(h('button', { type: 'button', class: 'att__item btn-plain', onClick: () => { b.mediaId = id; closeFn?.(null); renderCanvas(); changed(); } }, h('img', { src: info.thumb || info.full, alt: info.meta.caption || '' })));
    }
    const upload = h('input', { type: 'file', accept: 'image/*' });
    upload.addEventListener('change', async () => {
      const f = upload.files[0];
      if (!f) return;
      const m = await addMedia(f, { entryId: null, kind: 'reference' });
      b.mediaId = m.id;
      closeFn?.(null);
      renderCanvas();
      changed();
    });
    showDialog({
      title: t('designer.addImage'),
      body: h('div', {}, ids.length ? h('p', { class: 'dlg__text' }, t('designer.fromEntry')) : null, grid, field(t('designer.uploadImage'), upload)),
      onOpen: (_d, close) => (closeFn = close),
      actions: [{ label: t('ui.close'), value: null }],
    });
  }

  async function printLayout() {
    const svg = await layoutToSvg(layout);
    const { W, H } = pageDims(layout);
    const holder = h('div', { class: 'print-layout', html: svg });
    printNode(holder, { size: `${W}mm ${H}mm`, margin: '0' });
  }
  async function downloadSvg() {
    const svg = await layoutToSvg(layout);
    downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), `${safeFilename(layout.name || 'plantilla')}.svg`);
  }
  async function removeLayout() {
    if (!saved) return navigate('disenar');
    if (!(await confirmDialog(t('designer.deleteConfirm'), { danger: true }))) return;
    removed = true;
    dirty = false;
    await deleteLayout(layout.id);
    if (layout.entryId) {
      const e = await getEntry(layout.entryId);
      if (e?.physical?.layoutId === layout.id) await updateEntryFields(e.id, { physical: { ...e.physical, layoutId: null } });
    }
    toast(t('designer.deleted'));
    navigate('disenar');
  }

  renderCanvas();
  return () => {
    if (dirty) saveLayout(layout);
  };
}

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
