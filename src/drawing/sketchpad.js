// Lienzo de dibujo: lápiz, borrador, grosores, color, deshacer/rehacer, limpiar.
// Los trazos se guardan como lista de puntos y se redibujan: así deshacer es exacto.
import { h } from '../core/dom.js';
import { t } from '../i18n/i18n.js';
import { showDialog, confirmDialog } from '../components/ui.js';

const W = 1400;
const H = 1000;
const COLORS = [
  { id: 'graphite', value: '#3b3732' },
  { id: 'ink', value: '#1f1a15' },
  { id: 'sepia', value: '#6f5433' },
  { id: 'red', value: '#7c3b2b' },
  { id: 'green', value: '#4d5b3a' },
  { id: 'blue', value: '#3d4f63' },
];
const SIZES = [2, 4, 8, 16];

export function createSketchpad() {
  const canvas = h('canvas', { class: 'pad__canvas', width: W, height: H, 'aria-label': t('draw.canvas') });
  const ctx = canvas.getContext('2d');
  const state = { tool: 'pencil', color: COLORS[0].value, size: SIZES[1], strokes: [], redo: [], current: null };

  const pos = (e) => {
    const r = canvas.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H, e.pressure > 0 ? e.pressure : 0.5];
  };

  function drawStroke(s) {
    const pts = s.points;
    if (!pts.length) return;
    ctx.save();
    ctx.globalCompositeOperation = s.tool === 'eraser' ? 'destination-out' : 'source-over';
    ctx.strokeStyle = s.color;
    ctx.fillStyle = s.color;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = s.tool === 'pencil' ? 0.82 : 1;
    if (pts.length === 1) {
      ctx.beginPath();
      ctx.arc(pts[0][0], pts[0][1], s.size / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Segmentos suavizados con grosor según la presión
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0, p0] = pts[i - 1];
        const [x1, y1, p1] = pts[i];
        ctx.lineWidth = s.tool === 'eraser' ? s.size * 2.5 : s.size * (0.55 + (p0 + p1) / 2);
        ctx.beginPath();
        if (i > 1) {
          const [xp, yp] = pts[i - 2];
          ctx.moveTo((xp + x0) / 2, (yp + y0) / 2);
          ctx.quadraticCurveTo(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
        } else {
          ctx.moveTo(x0, y0);
          ctx.lineTo((x0 + x1) / 2, (y0 + y1) / 2);
        }
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function redraw() {
    ctx.clearRect(0, 0, W, H);
    state.strokes.forEach(drawStroke);
    sync();
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    canvas.setPointerCapture(e.pointerId);
    state.current = { tool: state.tool, color: state.color, size: state.size, points: [pos(e)] };
    state.redo = [];
    drawStroke(state.current);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!state.current) return;
    const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of events) state.current.points.push(pos(ev));
    // redibujado incremental de los últimos segmentos
    const s = state.current;
    drawStroke({ ...s, points: s.points.slice(-events.length - 2) });
  });
  const end = () => {
    if (!state.current) return;
    state.strokes.push(state.current);
    state.current = null;
    redraw();
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);

  // --- Barra de herramientas ---
  const toolBtn = (id, label) =>
    h('button', { type: 'button', class: 'pad__tool', dataset: { tool: id }, onClick: () => { state.tool = id; sync(); } }, label);
  const undoBtn = h('button', { type: 'button', class: 'pad__tool', onClick: () => api.undo() }, t('draw.undo'));
  const redoBtn = h('button', { type: 'button', class: 'pad__tool', onClick: () => api.redo() }, t('draw.redo'));
  const clearBtn = h('button', {
    type: 'button',
    class: 'pad__tool',
    onClick: async () => {
      if (state.strokes.length && (await confirmDialog(t('draw.clearConfirm'), { danger: true }))) {
        state.redo = [...state.strokes].reverse();
        state.strokes = [];
        redraw();
      }
    },
  }, t('draw.clear'));
  const custom = h('input', { type: 'color', class: 'pad__custom', value: '#3b3732', 'aria-label': t('draw.customColor'), onInput: (e) => { state.color = e.target.value; sync(); } });

  const toolbar = h('div', { class: 'pad__bar' },
    h('div', { class: 'pad__group', role: 'group', 'aria-label': t('draw.tool') },
      toolBtn('pencil', t('draw.pencil')), toolBtn('pen', t('draw.pen')), toolBtn('eraser', t('draw.eraser'))),
    h('div', { class: 'pad__group', role: 'group', 'aria-label': t('draw.size') },
      SIZES.map((s) => h('button', { type: 'button', class: 'pad__size', dataset: { size: s }, 'aria-label': `${s}px`, onClick: () => { state.size = s; sync(); } },
        h('span', { style: { width: `${Math.max(3, s)}px`, height: `${Math.max(3, s)}px` } })))),
    h('div', { class: 'pad__group', role: 'group', 'aria-label': t('draw.color') },
      COLORS.map((c) => h('button', { type: 'button', class: 'pad__color', dataset: { color: c.value }, title: t(`draw.colors.${c.id}`), 'aria-label': t(`draw.colors.${c.id}`), style: { '--c': c.value }, onClick: () => { state.color = c.value; custom.value = c.value; sync(); } })),
      custom),
    h('div', { class: 'pad__group' }, undoBtn, redoBtn, clearBtn),
  );

  function sync() {
    toolbar.querySelectorAll('[data-tool]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tool === state.tool)));
    toolbar.querySelectorAll('[data-size]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.size) === state.size)));
    toolbar.querySelectorAll('[data-color]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.color === state.color)));
    undoBtn.disabled = !state.strokes.length;
    redoBtn.disabled = !state.redo.length;
    clearBtn.disabled = !state.strokes.length;
  }

  const api = {
    el: h('div', { class: 'pad' }, toolbar, h('div', { class: 'pad__sheet' }, canvas)),
    undo() {
      if (!state.strokes.length) return;
      state.redo.push(state.strokes.pop());
      redraw();
    },
    redo() {
      if (!state.redo.length) return;
      state.strokes.push(state.redo.pop());
      redraw();
    },
    isEmpty: () => !state.strokes.length,
    /** PNG recortado al contenido, con fondo transparente. */
    async toBlob() {
      const img = ctx.getImageData(0, 0, W, H).data;
      let minX = W, minY = H, maxX = -1, maxY = -1;
      for (let y = 0; y < H; y += 2) {
        for (let x = 0; x < W; x += 2) {
          if (img[(y * W + x) * 4 + 3] > 8) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (maxX < 0) return null;
      const pad = 24;
      minX = Math.max(0, minX - pad); minY = Math.max(0, minY - pad);
      maxX = Math.min(W, maxX + pad); maxY = Math.min(H, maxY + pad);
      const out = document.createElement('canvas');
      out.width = maxX - minX;
      out.height = maxY - minY;
      out.getContext('2d').drawImage(canvas, minX, minY, out.width, out.height, 0, 0, out.width, out.height);
      return new Promise((r) => out.toBlob(r, 'image/png'));
    },
  };
  sync();
  return api;
}

/** Abre el lienzo en un diálogo. Devuelve un Blob PNG o null. */
export async function openSketchpad({ title } = {}) {
  const pad = createSketchpad();
  const result = await showDialog({
    title: title || t('draw.title'),
    wide: true,
    body: pad.el,
    actions: [
      { label: t('ui.cancel'), value: 'cancel' },
      { label: t('draw.save'), value: 'save', kind: 'primary' },
    ],
  });
  if (result !== 'save' || pad.isEmpty()) return null;
  return pad.toBlob();
}
