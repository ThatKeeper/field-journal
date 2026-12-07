// Configuración: apariencia, escritura, categorías, asistente (IA) y datos.
// Izquierda: capítulos. Derecha: el capítulo elegido (#/ajustes/<id>).
import { h, clear } from '../../core/dom.js';
import { navigate } from '../../core/router.js';
import { t, getLang, setLang, LANGS, formatDate } from '../../i18n/i18n.js';
import { getSettings, setSetting, resetSettings } from '../../settings/settings.js';
import { spread, sectionHead, chapterList, field, input, textarea, select, confirmDialog, showDialog, toast } from '../../components/ui.js';
import { listCategories, categoryName, saveCategory, removeCategory } from '../../entries/categories.js';
import { listEntries } from '../../entries/entries-store.js';
import * as db from '../../storage/db.js';

const CHAPTERS = ['apariencia', 'escritura', 'categorias', 'ia', 'datos'];

export async function mount(root, { params }) {
  const current = CHAPTERS.includes(params[0]) ? params[0] : 'apariencia';
  const { left, right } = spread(root);
  left.append(
    sectionHead('ajustes', { compact: true }),
    chapterList('ajustes', CHAPTERS.map((id) => ({ id, title: t(`settings.ch.${id}.title`), note: t(`settings.ch.${id}.note`) })), current),
    h('p', { class: 'aside-note' }, t('settings.privacy')),
  );
  right.append(h('header', { class: 'sheet-head' }, h('p', { class: 'sheet-kicker' }, t('sections.ajustes.title')), h('h2', { class: 'sheet-title' }, t(`settings.ch.${current}.title`))));
  const body = h('div', { class: 'settings' });
  right.append(body);
  await RENDER[current](body);
}

// Un control enlazado a una preferencia
function bound(key, control, { parse = (v) => v, event = 'change' } = {}) {
  const s = getSettings();
  if (control.type === 'checkbox') control.checked = !!s[key];
  else control.value = s[key] ?? '';
  control.addEventListener(event, () => setSetting(key, control.type === 'checkbox' ? control.checked : parse(control.value)));
  return control;
}
const opts = (prefix, values) => values.map((v) => ({ value: v, label: t(`${prefix}.${v}`) }));
const check = (key, label) => h('label', { class: 'fav' }, bound(key, h('input', { type: 'checkbox' })), h('span', {}, label));

const RENDER = {
  // ------------------------------------------------------------------ Apariencia
  apariencia(body) {
    const lang = select(LANGS.map((l) => ({ value: l.code, label: l.label })), { value: getLang() });
    lang.addEventListener('change', () => setLang(lang.value));
    const scale = h('input', { type: 'range', min: 0.9, max: 1.3, step: 0.05, class: 'inp-range' });
    const scaleOut = h('output', {}, `${Math.round(getSettings().fontScale * 100)}%`);
    bound('fontScale', scale, { parse: Number, event: 'input' });
    scale.addEventListener('input', () => (scaleOut.textContent = `${Math.round(scale.value * 100)}%`));
    body.append(
      field(t('settings.language'), lang),
      field(t('settings.ownerName'), bound('ownerName', input({ placeholder: t('settings.ownerNamePh') }), { event: 'input' }), { hint: t('settings.ownerNameHint') }),
      h('div', { class: 'field' }, h('span', { class: 'field__label' }, t('settings.fontScale')), h('div', { class: 'range-row' }, scale, scaleOut)),
      h('div', { class: 'grid-2' },
        field(t('settings.entryFont'), bound('entryFont', select(opts('settings.fonts', ['kalam', 'caveat'])))),
        field(t('settings.texture'), bound('paperTexture', select(opts('settings.textures', ['none', 'soft', 'normal'])))),
      ),
      field(t('settings.animations'), bound('animations', select(opts('settings.anim', ['auto', 'on', 'off']))), { hint: t('settings.animationsHint') }),
      check('showCover', t('settings.showCover')),
      h('div', { class: 'btn-row' },
        h('button', {
          type: 'button',
          class: 'btn-ink btn-ink--small',
          onClick: async () => {
            if (!(await confirmDialog(t('settings.resetConfirm')))) return;
            resetSettings();
            toast(t('settings.resetDone'));
          },
        }, t('settings.reset')),
      ),
    );
  },

  // ------------------------------------------------------------------ Escritura
  escritura(body) {
    body.append(
      h('p', { class: 'sheet-lead' }, t('settings.writingLead')),
      field(t('create.lengthLabel'), bound('defaultLength', select(opts('create.length', ['auto', 'short', 'normal', 'long'])))),
      field(t('settings.defaultInstructions'), bound('defaultInstructions', textarea({ rows: 3, placeholder: t('create.instructionsPlaceholder') }), { event: 'input' }), { hint: t('settings.defaultInstructionsHint') }),
    );
  },

  // ------------------------------------------------------------------ Categorías
  async categorias(body) {
    const list = h('ul', { class: 'cat-edit' });
    const entries = await listEntries();
    const render = async () => {
      clear(list);
      const cats = await listCategories();
      cats.forEach((c, i) => {
        const used = entries.filter((e) => e.category === c.id).length;
        const es = input({ value: c.name?.es || '', 'aria-label': `${t('settings.catName')} (ES)` });
        const en = input({ value: c.name?.en || '', 'aria-label': `${t('settings.catName')} (EN)` });
        const save = () => saveCategory({ ...c, name: { es: es.value.trim() || en.value.trim(), en: en.value.trim() || es.value.trim() } });
        es.addEventListener('change', save);
        en.addEventListener('change', save);
        list.append(h('li', { class: 'cat-edit__row' },
          h('span', { class: 'cat-edit__lang' }, 'ES'), es, h('span', { class: 'cat-edit__lang' }, 'EN'), en,
          h('small', { class: 'cat-edit__used' }, t('settings.catUsed', { n: used })),
          h('button', { type: 'button', class: 'btn-plain link-like', disabled: i === 0, 'aria-label': t('settings.moveUp'), onClick: async () => {
            const prev = cats[i - 1];
            await saveCategory({ ...prev, order: c.order ?? i });
            await saveCategory({ ...c, order: prev.order ?? i - 1 });
            render();
          } }, '↑'),
          h('button', { type: 'button', class: 'btn-plain link-like danger', onClick: async () => {
            if (!(await confirmDialog(used ? t('settings.catRemoveUsed', { name: categoryName(c), n: used }) : t('settings.catRemove', { name: categoryName(c) }), { danger: true }))) return;
            await removeCategory(c.id);
            render();
          } }, t('ui.remove')),
        ));
      });
    };
    const newName = input({ placeholder: t('settings.catNewPh') });
    body.append(
      h('p', { class: 'sheet-lead' }, t('settings.catLead')),
      list,
      h('form', { class: 'inline-form', onSubmit: async (e) => {
        e.preventDefault();
        const n = newName.value.trim();
        if (!n) return;
        await saveCategory({ name: { es: n, en: n } });
        newName.value = '';
        render();
      } }, newName, h('button', { type: 'submit', class: 'btn-ink btn-ink--small' }, t('settings.catAdd'))),
    );
    await render();
  },

  // ------------------------------------------------------------------ Asistente
  async ia(body) {
    const ai = await import('../../ai/assistant.js');
    const s = getSettings();
    const provider = select(opts('settings.ai.providers', ['none', 'proxy', 'direct']), { value: s.aiProvider });
    const detail = h('div', { class: 'ai-detail' });
    const status = h('p', { class: 'field__hint', 'aria-live': 'polite' });

    const renderDetail = () => {
      clear(detail);
      const p = provider.value;
      if (p === 'none') {
        detail.append(h('p', { class: 'guide__tip' }, t('settings.ai.noneText')));
        return;
      }
      const model = bound('aiModel', select(ai.MODELS.map((m) => ({ value: m.id, label: m.label }))));
      const test = h('button', { type: 'button', class: 'btn-ink btn-ink--small', onClick: async () => {
        if (!ai.isConfigured()) return (status.textContent = t('settings.ai.incomplete'));
        if (!(await confirmDialog(t('settings.ai.testConfirm')))) return;
        status.textContent = t('ai.working');
        const r = await ai.testConnection();
        status.textContent = r.ok ? t('settings.ai.testOk', { model: r.model }) : r.message;
      } }, t('settings.ai.test'));

      if (p === 'proxy') {
        const url = bound('aiProxyUrl', input({ type: 'url', placeholder: 'https://diario-de-campo-proxy.TU-CUENTA.workers.dev' }), { parse: (v) => v.trim(), event: 'change' });
        const tok = bound('aiProxyToken', input({ type: 'password', autocomplete: 'off' }), { event: 'change' });
        detail.append(
          h('p', { class: 'sheet-lead' }, t('settings.ai.proxyText')),
          field(t('settings.ai.proxyUrl'), url, { hint: t('settings.ai.proxyUrlHint') }),
          field(t('settings.ai.proxyToken'), tok, { hint: t('settings.ai.proxyTokenHint') }),
          field(t('settings.ai.model'), model, { hint: t('settings.ai.modelHint') }),
          h('div', { class: 'btn-row' }, test), status,
        );
      } else {
        const key = input({ type: 'password', autocomplete: 'off', value: ai.getDirectKey() ? '••••••••' : '', placeholder: 'sk-ant-…' });
        const remember = h('input', { type: 'checkbox', checked: ai.isKeyRemembered() });
        const apply = () => {
          if (key.value && !key.value.startsWith('•')) ai.setDirectKey(key.value.trim(), { remember: remember.checked });
          else if (!key.value) ai.setDirectKey('');
          else if (ai.getDirectKey()) ai.setDirectKey(ai.getDirectKey(), { remember: remember.checked });
        };
        key.addEventListener('change', apply);
        remember.addEventListener('change', async () => {
          if (remember.checked && !(await confirmDialog(t('settings.ai.rememberConfirm'), { danger: true }))) remember.checked = false;
          apply();
        });
        detail.append(
          h('div', { class: 'warn-box', role: 'note' }, h('strong', {}, t('settings.ai.directWarnTitle')), h('p', {}, t('settings.ai.directWarn'))),
          field(t('settings.ai.key'), key, { hint: t('settings.ai.keyHint') }),
          h('label', { class: 'fav' }, remember, h('span', {}, t('settings.ai.remember'))),
          field(t('settings.ai.model'), model, { hint: t('settings.ai.modelHint') }),
          h('div', { class: 'btn-row' },
            test,
            h('button', { type: 'button', class: 'btn-ink btn-ink--small btn-ink--danger', onClick: () => { ai.setDirectKey(''); key.value = ''; remember.checked = false; toast(t('settings.ai.keyForgotten')); } }, t('settings.ai.forget')),
          ),
          status,
        );
      }
      detail.append(check('aiIncludeRecent', t('ai.includeRecent')));
    };
    provider.addEventListener('change', async () => {
      if (provider.value === 'direct' && !(await confirmDialog(t('settings.ai.directConfirm'), { danger: true }))) {
        provider.value = getSettings().aiProvider;
        return;
      }
      setSetting('aiProvider', provider.value);
      renderDetail();
    });
    body.append(
      h('p', { class: 'sheet-lead' }, t('settings.ai.lead')),
      h('ul', { class: 'rules' }, t('settings.ai.rules').map((r) => h('li', {}, r))),
      field(t('settings.ai.provider'), provider),
      detail,
    );
    renderDetail();
  },

  // ------------------------------------------------------------------ Datos
  async datos(body) {
    const bk = await import('../../export/backup.js');
    const info = h('div', { class: 'stats stats--small' });
    const renderInfo = async () => {
      const [n, media, layouts, si] = await Promise.all([db.count('entries'), db.count('media'), db.count('layouts'), db.storageInfo()]);
      const mb = (b) => (b == null ? '—' : `${(b / 1048576).toFixed(1)} MB`);
      const last = getSettings().lastBackupAt;
      clear(info).append(
        stat(n, t('settings.data.entries')), stat(media, t('settings.data.media')), stat(layouts, t('settings.data.layouts')),
        stat(mb(si.usage), t('settings.data.used', { quota: mb(si.quota) })),
      );
      persistLine.textContent = si.persisted ? t('settings.data.persisted') : t('settings.data.notPersisted');
      persistBtn.hidden = !!si.persisted || !navigator.storage?.persist;
      lastLine.textContent = last ? t('settings.data.lastBackup', { date: formatDate(new Date(last).toISOString().slice(0, 10)) }) : t('settings.data.neverBackup');
    };
    const stat = (v, label) => h('div', { class: 'stat' }, h('span', { class: 'stat__n' }, String(v)), h('span', { class: 'stat__label' }, label));
    const persistLine = h('p', { class: 'field__hint' });
    const persistBtn = h('button', { type: 'button', class: 'btn-ink btn-ink--small', onClick: async () => {
      const ok = await db.requestPersistence();
      toast(ok ? t('settings.data.persistOk') : t('settings.data.persistNo'), { kind: ok ? 'info' : 'error' });
      renderInfo();
    } }, t('settings.data.persist'));
    const lastLine = h('p', { class: 'field__hint' });

    const fileInp = h('input', { type: 'file', accept: 'application/json,.json', class: 'visually-hidden' });
    fileInp.addEventListener('change', async () => {
      const f = fileInp.files[0];
      fileInp.value = '';
      if (!f) return;
      let parsed;
      try {
        parsed = await bk.readBackupFile(f);
      } catch (err) {
        return toast(t(`settings.data.importErr.${err.code || 'corrupt'}`), { kind: 'error', ms: 6000 });
      }
      const sm = parsed.summary;
      const applySet = h('input', { type: 'checkbox' });
      const mode = await showDialog({
        title: t('settings.data.importTitle'),
        body: h('div', {},
          h('p', { class: 'dlg__text' }, t('settings.data.importSummary', { entries: sm.entries, media: sm.media, layouts: sm.layouts, date: sm.exportedAt ? formatDate(sm.exportedAt.slice(0, 10)) : '?' })),
          sm.partial ? h('p', { class: 'field__hint' }, t('settings.data.partial')) : null,
          h('p', { class: 'dlg__text' }, t('settings.data.importModes')),
          h('label', { class: 'fav' }, applySet, h('span', {}, t('settings.data.applySettings'))),
        ),
        actions: [
          { label: t('ui.cancel'), value: null },
          { label: t('settings.data.replace'), value: 'replace', kind: 'danger' },
          { label: t('settings.data.merge'), value: 'merge', kind: 'primary' },
        ],
      });
      if (!mode) return;
      if (mode === 'replace' && !(await confirmDialog(t('settings.data.replaceConfirm'), { danger: true }))) return;
      try {
        const st = await bk.importBackup(parsed.backup, { mode, applySettings: applySet.checked });
        toast(t('settings.data.importDone', st), { ms: 5000 });
      } catch (err) {
        console.error(err);
        toast(t('settings.data.importFail'), { kind: 'error', ms: 6000 });
      }
      renderInfo();
    });

    const reminder = bound('backupReminderDays', select([0, 7, 14, 30].map((d) => ({ value: String(d), label: d ? t('settings.data.everyDays', { n: d }) : t('settings.data.noReminder') }))), { parse: Number });
    reminder.value = String(getSettings().backupReminderDays);

    body.append(
      h('p', { class: 'sheet-lead' }, t('settings.data.lead')),
      info,
      h('h3', { class: 'guide__h' }, t('settings.data.backupTitle')),
      lastLine,
      h('div', { class: 'btn-row' },
        h('button', { type: 'button', class: 'btn-ink btn-ink--fill', onClick: async () => {
          const r = await bk.downloadBackup();
          toast(t('settings.data.exported', { entries: r.entries, size: (r.size / 1048576).toFixed(1) }));
          renderInfo();
        } }, t('settings.data.export')),
        h('button', { type: 'button', class: 'btn-ink', onClick: () => fileInp.click() }, t('settings.data.import')),
        h('button', { type: 'button', class: 'btn-ink', onClick: () => import('../../export/print-diary.js').then((m) => m.printDiary()) }, t('settings.data.printAll')),
        fileInp,
      ),
      field(t('settings.data.reminder'), reminder),
      h('h3', { class: 'guide__h' }, t('settings.data.storageTitle')),
      h('p', { class: 'field__hint' }, t('settings.data.storageText')),
      persistLine,
      h('div', { class: 'btn-row' }, persistBtn),
      h('h3', { class: 'guide__h danger' }, t('settings.data.dangerTitle')),
      h('div', { class: 'btn-row' },
        h('button', { type: 'button', class: 'btn-ink btn-ink--danger', onClick: async () => {
          if (!(await confirmDialog(t('settings.data.wipeConfirm1'), { danger: true }))) return;
          const word = t('settings.data.wipeWord');
          const typed = input({ 'aria-label': word });
          const ok = await showDialog({
            title: t('settings.data.wipeTitle'),
            body: h('div', {}, h('p', { class: 'dlg__text' }, t('settings.data.wipeConfirm2', { word })), typed),
            actions: [{ label: t('ui.cancel'), value: false }, { label: t('settings.data.wipe'), value: () => typed.value.trim().toUpperCase() === word.toUpperCase(), kind: 'danger' }],
          });
          if (!ok) return toast(t('settings.data.wipeCancelled'));
          await bk.wipeAll();
          toast(t('settings.data.wiped'));
          navigate('diario');
        } }, t('settings.data.wipe')),
      ),
    );
    renderInfo();
  },
};
