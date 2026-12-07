// Crear / editar una entrada.
// Página izquierda: lo que pasó, con tus palabras (relato libre o preguntas).
// Página derecha: la entrada tal como quedará en el diario.
import { h, clear, debounce } from '../../core/dom.js';
import { navigate } from '../../core/router.js';
import { replaceRoute } from '../../app/shell.js';
import { t, L, formatDate } from '../../i18n/i18n.js';
import {
  getEntry, newEntry, saveEntry, deleteEntry, getDraft, saveDraft, deleteDraft, listDrafts, listEntries, today, PHYSICAL_STATUS,
} from '../../entries/entries-store.js';
import { snapshotVersion } from '../../entries/versions.js';
import { listCategories, categoryName } from '../../entries/categories.js';
import { removeMediaForEntry } from '../../media/media-store.js';
import { createAttachments } from '../../media/attachments.js';
import { PROMPT_GROUPS, STRUCTURED_FIELDS } from '../../content/prompts.js';
import { spread, field, input, textarea, select, splitList, joinList, tabs, showDialog, confirmDialog, toast } from '../../components/ui.js';
import { openVersions } from './versions-dialog.js';
import { getSetting } from '../../settings/settings.js';

const MOODS = { es: ['contento', 'tranquilo', 'cansado', 'pensativo', 'agradecido', 'nervioso', 'triste', 'molesto', 'animado'], en: ['glad', 'calm', 'tired', 'thoughtful', 'grateful', 'nervous', 'sad', 'annoyed', 'lively'] };

export async function mount(root, { params, query }) {
  const { left, right } = spread(root, { leftClass: 'create-left', rightClass: 'create-right' });
  let alive = true;
  let entry;
  let isNew = false;

  // --- Cargar entrada / borrador ---------------------------------------------
  if (params[0]) {
    entry = await getEntry(params[0]);
    if (!entry) {
      left.append(h('p', { class: 'hand' }, t('create.notFound')));
      right.append(h('a', { class: 'ink-link', href: '#/diario' }, t('create.backToDiary')));
      return;
    }
    const draft = await getDraft(entry.id);
    if (draft && draft.savedAt > entry.updatedAt && alive) {
      const restore = await confirmDialog(t('create.draftNewer', { time: timeOf(draft.savedAt) }), { ok: t('create.restoreDraft'), cancel: t('create.discardDraft') });
      if (restore) entry = { ...entry, ...draft.entry };
      else await deleteDraft(entry.id);
    }
  } else {
    const pending = (await listDrafts()).filter((d) => d.isNew);
    if (pending.length && !query.nueva) {
      const choice = await chooseDraft(pending);
      if (choice === 'new') entry = null;
      else if (choice) entry = choice.entry;
      else entry = null;
    }
    if (!entry) entry = newEntry({ date: query.fecha || today(), length: getSetting('defaultLength') || 'auto', instructions: getSetting('defaultInstructions') || '' });
    isNew = !(await getEntry(entry.id));
    if (query.grupo) entry.raw.promptGroup = query.grupo;
  }
  if (!alive) return;

  const categories = await listCategories();
  const original = JSON.stringify(entry);
  let dirty = false;

  // --- Página izquierda: lo que pasó -------------------------------------------
  const free = textarea({ class: 'inp inp--area inp--hand', rows: 9, placeholder: t('create.freePlaceholder'), value: entry.raw?.free || '' });
  free.value = entry.raw?.free || '';
  const fieldInputs = {};
  const structured = h('div', { class: 'structured' },
    STRUCTURED_FIELDS.map((k) => {
      const ta = textarea({ rows: 2, class: 'inp inp--area inp--hand inp--short' });
      ta.value = entry.raw?.fields?.[k] || '';
      fieldInputs[k] = ta;
      return field(t(`create.fields.${k}`), ta);
    }),
  );
  const freeBox = h('div', { class: 'free' }, field(t('create.freeLabel'), free, { hint: t('create.freeHint') }));
  const mode = entry.raw?.mode || 'free';
  const setMode = (m) => {
    entry.raw = { ...(entry.raw || {}), mode: m };
    freeBox.hidden = m !== 'free';
    structured.hidden = m !== 'fields';
  };
  setMode(mode);
  const modeTabs = tabs([{ id: 'free', label: t('create.modeFree') }, { id: 'fields', label: t('create.modeFields') }], { current: mode, onChange: (m) => { setMode(m); markDirty(); }, label: t('create.mode') });

  const lengthSel = select(['auto', 'short', 'normal', 'long'].map((v) => ({ value: v, label: t(`create.length.${v}`) })), { value: entry.length || 'auto' });
  const instr = input({ value: entry.instructions || '', placeholder: t('create.instructionsPlaceholder') });

  const promptsBtn = h('button', { type: 'button', class: 'btn-plain link-like', onClick: () => openPrompts() }, t('create.whatToWrite'));

  left.append(
    h('header', { class: 'sheet-head' },
      h('p', { class: 'sheet-kicker' }, isNew ? t('create.kickerNew') : t('create.kickerEdit')),
      h('h1', { class: 'sheet-title' }, t('create.leftTitle')),
      h('p', { class: 'sheet-lead' }, t('create.leftLead')),
    ),
    modeTabs,
    freeBox,
    structured,
    promptsBtn,
    h('div', { class: 'narrate-box' },
      h('p', { class: 'narrate-box__title' }, t('create.turnInto')),
      h('div', { class: 'grid-2' },
        field(t('create.lengthLabel'), lengthSel),
        field(t('create.instructionsLabel'), instr),
      ),
      h('div', { class: 'btn-row' },
        h('button', { type: 'button', class: 'btn-ink', onClick: useOwnWords }, t('create.useOwn')),
        h('button', { type: 'button', class: 'btn-ink btn-ink--fill', onClick: () => runAI('narrate') }, t('create.narrateAI')),
      ),
      h('p', { class: 'field__hint' }, t('create.aiNote')),
    ),
  );

  // --- Página derecha: la entrada --------------------------------------------------
  const dateInp = input({ type: 'date', value: entry.date, required: true });
  const titleInp = input({ class: 'inp inp--title', value: entry.title || '', placeholder: t('create.titlePlaceholder') });
  const body = textarea({ class: 'inp inp--area inp--hand inp--body', rows: 12, placeholder: t('create.bodyPlaceholder') });
  body.value = entry.body || '';
  const catSel = select([{ value: '', label: t('create.noCategory') }, ...categories.map((c) => ({ value: c.id, label: categoryName(c) }))], { value: entry.category || '' });
  const tagsInp = input({ value: joinList(entry.tags), placeholder: t('create.listHint') });
  const placeInp = input({ value: entry.location || '', list: 'dl-places' });
  const peopleInp = input({ value: joinList(entry.people), placeholder: t('create.listHint') });
  const moodInp = input({ value: entry.mood || '', list: 'dl-moods' });
  const notesInp = textarea({ rows: 2, class: 'inp inp--area inp--short' });
  notesInp.value = entry.notes || '';
  const favInp = h('input', { type: 'checkbox', checked: !!entry.favorite });

  const all = await listEntries();
  const places = [...new Set(all.map((e) => e.location).filter(Boolean))];
  const datalists = h('div', { hidden: true },
    h('datalist', { id: 'dl-places' }, places.map((p) => h('option', { value: p }))),
    h('datalist', { id: 'dl-moods' }, L(MOODS).map((m) => h('option', { value: m }))),
  );

  const attachments = createAttachments({
    entryId: entry.id,
    ids: entry.mediaIds || [],
    onChange: (ids) => { entry.mediaIds = [...ids]; markDirty(); },
  });

  // En el cuaderno (estado físico)
  const statusSel = select(PHYSICAL_STATUS.map((s) => ({ value: s, label: t(`physical.status.${s}`) })), { value: entry.physical?.status || 'pending' });
  const pageInp = input({ value: entry.physical?.page || '', placeholder: t('physical.pagePlaceholder'), inputmode: 'numeric' });
  const pagePhotos = createAttachments({
    entryId: entry.id,
    ids: entry.physical?.photoIds || [],
    defaultKind: 'page',
    kinds: ['page'],
    allowDrawing: false,
    allowDocs: false,
    label: t('physical.photosLabel'),
    onChange: (ids) => { entry.physical = { ...entry.physical, photoIds: [...ids] }; markDirty(); },
  });

  const status = h('p', { class: 'save-status', 'aria-live': 'polite' });
  const aiBar = h('div', { class: 'ai-bar' },
    h('span', { class: 'ai-bar__label' }, t('create.aiTools')),
    h('button', { type: 'button', class: 'btn-plain link-like', onClick: () => runAI('title') }, t('create.ai.title')),
    h('button', { type: 'button', class: 'btn-plain link-like', onClick: () => runAI('correct') }, t('create.ai.correct')),
    h('button', { type: 'button', class: 'btn-plain link-like', onClick: () => runAI('retone') }, t('create.ai.retone')),
    h('button', { type: 'button', class: 'btn-plain link-like', onClick: () => runAI('summarize') }, t('create.ai.summarize')),
  );

  const delBtn = h('button', { type: 'button', class: 'btn-plain link-like danger', onClick: remove }, t('create.delete'));
  const versionsBtn = h('button', { type: 'button', class: 'btn-plain link-like', onClick: () => openVersions(entry, { onRestore: restoreVersion }) }, t('create.versions'));
  const viewBtn = h('a', { class: 'btn-plain link-like', href: `#/diario/${entry.id}` }, t('create.viewInDiary'));

  right.append(
    h('header', { class: 'sheet-head sheet-head--row' },
      h('h2', { class: 'sheet-title' }, t('create.rightTitle')),
      h('label', { class: 'fav' }, favInp, h('span', {}, t('create.favorite'))),
    ),
    h('div', { class: 'grid-2' }, field(t('create.date'), dateInp), field(t('create.category'), catSel)),
    field(t('create.titleLabel'), titleInp),
    field(t('create.bodyLabel'), body),
    aiBar,
    h('details', { class: 'fold', open: !!(entry.location || entry.people?.length || entry.tags?.length || entry.mood) },
      h('summary', {}, t('create.details')),
      h('div', { class: 'grid-2' },
        field(t('create.place'), placeInp),
        field(t('create.people'), peopleInp),
        field(t('create.mood'), moodInp),
        field(t('create.tags'), tagsInp),
      ),
      field(t('create.notes'), notesInp, { hint: t('create.notesHint') }),
    ),
    h('details', { class: 'fold', open: !!entry.mediaIds?.length },
      h('summary', {}, t('create.attachments')),
      attachments.el,
    ),
    h('details', { class: 'fold fold--physical', open: !!query.cuaderno || (entry.physical?.status && entry.physical.status !== 'pending') },
      h('summary', {}, t('physical.title')),
      h('div', { class: 'grid-2' }, field(t('physical.statusLabel'), statusSel), field(t('physical.pageLabel'), pageInp)),
      pagePhotos.el,
      h('div', { class: 'btn-row' },
        h('button', { type: 'button', class: 'btn-ink', onClick: () => openGuide() }, t('physical.openGuide')),
        h('button', { type: 'button', class: 'btn-ink', onClick: () => openDrawingIdeas() }, t('physical.drawIdeas')),
      ),
    ),
    h('div', { class: 'entry-tools' }, viewBtn, versionsBtn, delBtn),
    h('div', { class: 'btn-row btn-row--end save-row' },
      status,
      h('button', { type: 'button', class: 'btn-ink btn-ink--fill', onClick: save }, t('create.save')),
    ),
    datalists,
  );

  if (query.cuaderno) requestAnimationFrame(() => right.querySelector('.fold--physical')?.scrollIntoView({ block: 'start' }));

  const syncButtons = () => {
    delBtn.hidden = isNew;
    versionsBtn.hidden = isNew;
    viewBtn.hidden = isNew;
  };
  syncButtons();

  // --- Estado del formulario -------------------------------------------------------
  function collect() {
    const fields = {};
    STRUCTURED_FIELDS.forEach((k) => {
      const v = fieldInputs[k].value.trim();
      if (v) fields[k] = v;
    });
    return {
      ...entry,
      date: dateInp.value || today(),
      title: titleInp.value.trim(),
      body: body.value.replace(/\s+$/, ''),
      category: catSel.value,
      tags: splitList(tagsInp.value),
      location: placeInp.value.trim(),
      people: splitList(peopleInp.value),
      mood: moodInp.value.trim(),
      notes: notesInp.value.trim(),
      favorite: favInp.checked,
      raw: { ...entry.raw, free: free.value, fields },
      length: lengthSel.value,
      instructions: instr.value.trim(),
      physical: { ...entry.physical, status: statusSel.value, page: pageInp.value.trim() },
    };
  }

  const persistDraft = debounce(async () => {
    if (!alive || !dirty) return;
    const value = collect();
    if (JSON.stringify(value) === original && !isNew) return;
    await saveDraft({ id: value.id, isNew, entry: value });
    status.textContent = t('create.draftSaved', { time: timeOf(Date.now()) });
  }, 700);

  function markDirty() {
    dirty = true;
    status.textContent = t('create.editing');
    persistDraft();
  }

  root.addEventListener('input', (e) => {
    if (e.target === body && entry.origin === 'ai') entry.editedAfterAI = true;
    markDirty();
  });
  root.addEventListener('change', markDirty);

  // --- Acciones -------------------------------------------------------------------
  async function save() {
    const value = collect();
    if (!value.body && !value.title && !value.raw.free && !Object.keys(value.raw.fields).length && !value.mediaIds.length) {
      toast(t('create.emptyWarning'), { kind: 'error' });
      return;
    }
    entry = await saveEntry(value, { source: value.origin === 'ai' && !value.editedAfterAI ? 'ai' : 'manual' });
    await deleteDraft(entry.id);
    dirty = false;
    if (isNew) {
      isNew = false;
      replaceRoute(`crear/${entry.id}`);
      syncButtons();
    }
    status.textContent = t('create.saved', { time: timeOf(Date.now()) });
    toast(t('create.savedToast'));
  }

  async function remove() {
    if (!(await confirmDialog(t('create.deleteConfirm'), { danger: true, ok: t('create.delete') }))) return;
    await deleteEntry(entry.id);
    dirty = false;
    toast(t('create.deleted'));
    navigate('diario');
  }

  function rawText() {
    if (entry.raw?.mode === 'fields') {
      return STRUCTURED_FIELDS.map((k) => fieldInputs[k].value.trim()).filter(Boolean).join('\n\n');
    }
    return free.value.trim();
  }

  /** Reemplaza el texto de la entrada pidiendo confirmación si fue escrito/editado a mano. */
  async function replaceBody(newText, { origin, title } = {}) {
    const current = body.value.trim();
    const manual = current && (entry.origin !== 'ai' || entry.editedAfterAI);
    if (manual && current !== newText.trim()) {
      const ok = await confirmDialog(t('create.replaceConfirm'), { ok: t('create.replace') });
      if (!ok) return false;
    }
    if (current && !isNew) await snapshotVersion(entry.id, titleInp.value, current, entry.origin === 'ai' && !entry.editedAfterAI ? 'ai' : 'manual');
    body.value = newText;
    if (title && !titleInp.value.trim()) titleInp.value = title;
    entry.origin = origin || entry.origin;
    entry.editedAfterAI = false;
    markDirty();
    return true;
  }

  async function useOwnWords() {
    const text = rawText();
    if (!text) return toast(t('create.nothingToUse'), { kind: 'error' });
    await replaceBody(text, { origin: 'manual' });
    entry.origin = 'manual';
  }

  async function runAI(task) {
    const { runTask } = await import('../../ai/assistant.js');
    const value = collect();
    const recent = (await listEntries()).filter((e) => e.id !== value.id).slice(-6);
    if (task === 'narrate' && !rawText() && !value.body) return toast(t('create.nothingToUse'), { kind: 'error' });
    if (task !== 'narrate' && !value.body) return toast(t('create.noBodyYet'), { kind: 'error' });
    const result = await runTask(task, { entry: value, raw: rawText(), recent });
    if (!result || !alive) return;
    if (task === 'title') {
      titleInp.value = result.title;
      markDirty();
    } else if (task === 'summarize') {
      showDialog({ title: t('create.ai.summarize'), body: h('p', { class: 'dlg__text hand' }, result.summary), actions: [{ label: t('ui.close'), value: null }] });
    } else if (result.body) {
      await replaceBody(result.body, { origin: 'ai', title: result.title });
      if (result.warnings?.length) showWarnings(result.warnings);
    }
  }

  async function restoreVersion(v) {
    await replaceBody(v.body, { origin: v.source === 'ai' ? 'ai' : 'manual' });
    titleInp.value = v.title || titleInp.value;
    markDirty();
  }

  async function openGuide() {
    const { openGuideDialog } = await import('../../guides/guide-dialog.js');
    const updated = await openGuideDialog(collect());
    if (updated) {
      entry.physical = { ...entry.physical, ...updated.physical };
      statusSel.value = entry.physical.status || 'pending';
      // Si la entrada ya existe, la guía se guardó directamente; solo las nuevas necesitan borrador.
      if (isNew) markDirty();
    }
  }

  async function openDrawingIdeas() {
    const { openDrawingIdeasDialog } = await import('../../guides/guide-dialog.js');
    openDrawingIdeasDialog(collect());
  }

  function openPrompts() {
    const content = h('div', { class: 'prompts' });
    const groupSel = select(PROMPT_GROUPS.map((g) => ({ value: g.id, label: L(g.title) })), { value: entry.raw?.promptGroup || 'normal' });
    const list = h('div');
    const render = () => {
      const g = PROMPT_GROUPS.find((x) => x.id === groupSel.value);
      clear(list).append(
        h('p', { class: 'prompts__intro' }, L(g.intro)),
        h('ul', { class: 'prompts__list' },
          L(g.q).map((q) => h('li', {}, h('button', { type: 'button', class: 'btn-plain link-like', onClick: () => insertQuestion(q) }, q)))),
        h('p', { class: 'field__hint' }, t('create.promptsHint')),
      );
    };
    groupSel.addEventListener('change', render);
    render();
    content.append(field(t('create.dayKind'), groupSel), list);
    let closeFn;
    const insertQuestion = (q) => {
      setMode('free');
      modeTabs.select('free');
      free.value = (free.value.trim() ? free.value.trim() + '\n\n' : '') + q + '\n';
      free.focus();
      free.selectionStart = free.selectionEnd = free.value.length;
      markDirty();
      closeFn?.(null);
    };
    showDialog({ title: t('create.whatToWrite'), body: content, onOpen: (_d, close) => (closeFn = close), actions: [{ label: t('ui.close'), value: null }] });
  }

  function showWarnings(warnings) {
    showDialog({
      title: t('ai.warningsTitle'),
      body: h('div', {}, h('p', { class: 'dlg__text' }, t('ai.warningsLead')), h('ul', { class: 'warn-list' }, warnings.map((w) => h('li', {}, w)))),
      actions: [{ label: t('ui.understood'), value: null, kind: 'primary' }],
    });
  }

  const beforeUnload = (e) => {
    if (dirty) {
      persistDraft();
      e.preventDefault();
    }
  };
  window.addEventListener('beforeunload', beforeUnload);

  return () => {
    alive = false;
    window.removeEventListener('beforeunload', beforeUnload);
    // Guardado final del borrador al salir (no se pierde nada)
    if (dirty) {
      const value = collect();
      saveDraft({ id: value.id, isNew, entry: value });
    }
  };
}

function timeOf(ms) {
  return new Date(ms).toLocaleTimeString(document.documentElement.lang, { hour: '2-digit', minute: '2-digit' });
}

async function chooseDraft(drafts) {
  const body = h('div', {},
    h('p', { class: 'dlg__text' }, t('create.pendingDrafts')),
    h('ul', { class: 'draft-list' },
      drafts.map((d) =>
        h('li', {},
          h('strong', {}, d.entry.title || firstWords(d.entry.raw?.free || d.entry.body) || t('create.untitled')),
          h('small', {}, ` — ${formatDate(d.entry.date, { day: 'numeric', month: 'short', year: 'numeric' })}`),
        ))),
  );
  const choice = await showDialog({
    title: t('create.draftsTitle'),
    body,
    actions: [
      { label: t('create.discardDrafts'), value: 'discard', kind: 'danger' },
      { label: t('create.startNew'), value: 'new' },
      { label: t('create.continueDraft'), value: 'continue', kind: 'primary' },
    ],
  });
  if (choice === 'continue') return drafts[0];
  if (choice === 'discard') {
    if (await confirmDialog(t('create.discardDraftsConfirm'), { danger: true })) {
      for (const d of drafts) {
        await removeMediaForEntry(d.id);
        await deleteDraft(d.id);
      }
    }
    return 'new';
  }
  return 'new';
}

const firstWords = (s) => (s || '').trim().split(/\s+/).slice(0, 6).join(' ');
