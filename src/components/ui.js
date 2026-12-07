// Componentes reutilizables: diálogos, avisos, campos de formulario, pestañas.
import { h, clear } from '../core/dom.js';
import { t } from '../i18n/i18n.js';
import { icons } from '../art/sketches.js';

// --- Diálogo ---------------------------------------------------------------
/**
 * showDialog({ title, body, actions:[{label, value, kind:'primary'|'danger'|'plain'}], wide })
 * Devuelve una promesa con el value de la acción elegida (o null si se cierra).
 */
export function showDialog({ title, body, actions = [], wide = false, onOpen } = {}) {
  return new Promise((resolve) => {
    const dlg = h('dialog', { class: `dlg paper ${wide ? 'dlg--wide' : ''}`, 'aria-label': title || '' });
    const close = (value) => {
      dlg.close();
      dlg.remove();
      resolve(value);
    };
    dlg.append(
      h('div', { class: 'dlg__head' },
        title ? h('h2', { class: 'dlg__title' }, title) : h('span'),
        h('button', { class: 'btn-plain dlg__x', type: 'button', 'aria-label': t('ui.close'), onClick: () => close(null), html: icons.close }),
      ),
      h('div', { class: 'dlg__body' }, body),
      actions.length
        ? h('div', { class: 'dlg__actions' },
          actions.map((a) =>
            h('button', {
              type: 'button',
              class: a.kind === 'primary' ? 'btn-ink btn-ink--fill' : a.kind === 'danger' ? 'btn-ink btn-ink--danger' : 'btn-ink',
              onClick: async () => {
                if (a.validate && !(await a.validate())) return;
                close(typeof a.value === 'function' ? a.value() : a.value);
              },
            }, a.label),
          ))
        : null,
    );
    dlg.addEventListener('cancel', (e) => {
      e.preventDefault();
      close(null);
    });
    document.body.append(dlg);
    dlg.showModal();
    onOpen?.(dlg, close);
  });
}

export function confirmDialog(message, { title, ok, cancel, danger = false } = {}) {
  return showDialog({
    title: title || t('ui.confirm'),
    body: h('p', { class: 'dlg__text' }, message),
    actions: [
      { label: cancel || t('ui.cancel'), value: false },
      { label: ok || t('ui.accept'), value: true, kind: danger ? 'danger' : 'primary' },
    ],
  }).then((v) => v === true);
}

// --- Avisos ----------------------------------------------------------------
let toastHost;
export function toast(message, { kind = 'info', ms = 2600 } = {}) {
  if (!toastHost) {
    toastHost = h('div', { class: 'toasts', role: 'status', 'aria-live': 'polite' });
    document.body.append(toastHost);
  }
  const el = h('div', { class: `toast toast--${kind}` }, message);
  toastHost.append(el);
  const dismiss = () => {
    el.classList.add('is-leaving');
    setTimeout(() => el.remove(), 300);
  };
  if (ms > 0) setTimeout(dismiss, ms); // ms = 0 → permanece hasta dismiss()
  return { dismiss };
}

// --- Campos ----------------------------------------------------------------
let fieldSeq = 0;
/** field(label, control, { hint }) → <label> con el control dentro, accesible. */
export function field(label, control, { hint, className = '' } = {}) {
  const id = control.id || `f${++fieldSeq}`;
  control.id = id;
  return h('div', { class: `field ${className}` },
    h('label', { class: 'field__label', for: id }, label),
    control,
    hint ? h('small', { class: 'field__hint' }, hint) : null,
  );
}

export const input = (props = {}) => h('input', { type: 'text', class: 'inp', ...props });
export const textarea = (props = {}) => h('textarea', { class: 'inp inp--area', rows: 4, ...props });
export function select(options, props = {}) {
  const el = h('select', { class: 'inp inp--select', ...props });
  options.forEach((o) => el.append(h('option', { value: o.value, selected: o.value === props.value }, o.label)));
  if (props.value != null) el.value = props.value;
  return el;
}

/** Lista separada por comas ↔ array */
export const splitList = (s) => (s || '').split(/[,;\n]/).map((x) => x.trim()).filter(Boolean);
export const joinList = (a) => (a || []).join(', ');

// --- Pestañas simples ------------------------------------------------------
export function tabs(items, { current, onChange, label } = {}) {
  const bar = h('div', { class: 'ptabs', role: 'tablist', 'aria-label': label || '' });
  const render = (active) => {
    clear(bar);
    items.forEach((it) =>
      bar.append(
        h('button', {
          type: 'button',
          role: 'tab',
          class: 'ptabs__btn',
          'aria-selected': String(it.id === active),
          onClick: () => {
            render(it.id);
            onChange?.(it.id);
          },
        }, it.label),
      ),
    );
  };
  render(current ?? items[0]?.id);
  bar.select = (id) => render(id); // cambiar la pestaña activa desde fuera
  return bar;
}

/** Dos páginas (izquierda/derecha) dentro del libro. Devuelve ambas hojas. */
export function spread(root, { leftClass = '', rightClass = '' } = {}) {
  const left = h('section', { class: `page page--left sheet ${leftClass}` });
  const right = h('section', { class: `page page--right sheet ${rightClass}` });
  root.append(left, right);
  return { left, right };
}

export function sectionHead(id, { compact = false } = {}) {
  const s = t(`sections.${id}`);
  return h('div', { class: `section-head ${compact ? 'section-head--compact' : ''}` },
    h('span', { class: 'section-head__icon', html: icons[id] || '' }),
    h('h1', { class: 'section-head__title' }, s.title),
    h('p', { class: 'section-head__blurb' }, s.blurb),
  );
}

/** Lista de capítulos (página izquierda) con enlaces #/seccion/capitulo */
export function chapterList(section, chapters, current) {
  return h('ol', { class: 'chapters' },
    chapters.map((c, i) =>
      h('li', {},
        h('a', {
          href: `#/${section}/${c.id}`,
          'aria-current': c.id === current ? 'page' : null,
        },
          h('span', { class: 'chapters__num' }, String(i + 1).padStart(2, '0')),
          h('span', { class: 'chapters__text' }, c.title, c.note ? h('small', {}, c.note) : null),
        ),
      ),
    ),
  );
}

export function difficultyMarks(n, max = 3) {
  return h('span', { class: 'difficulty', title: t('ui.difficulty', { n, max }), 'aria-label': t('ui.difficulty', { n, max }) },
    Array.from({ length: max }, (_, i) => h('span', { class: i < n ? 'is-on' : '' }, '●')),
  );
}

export function emptyNote(text) {
  return h('p', { class: 'empty-note' }, text);
}
