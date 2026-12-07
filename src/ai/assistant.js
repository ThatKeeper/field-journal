// Asistente de redacción con Claude (Anthropic).
//
// Principios:
// - Modo manual por defecto: si no hay proveedor configurado nada sale del navegador.
// - Cada envío se muestra antes en una vista previa y requiere confirmación explícita.
// - Conexión recomendada: un proxy propio (Cloudflare Worker) que guarda la clave del lado
//   del servidor. La conexión directa existe solo como opción avanzada y con advertencia:
//   una clave en el navegador NUNCA está protegida (ni en localStorage, ni en IndexedDB,
//   ni en sessionStorage); quien use ese navegador o una extensión puede leerla.
import { h } from '../core/dom.js';
import { t, getLang } from '../i18n/i18n.js';
import { getSettings } from '../settings/settings.js';
import { navigate } from '../core/router.js';
import { showDialog, toast } from '../components/ui.js';
import { systemPrompt, SCHEMAS, EFFORT } from './prompts.js';
import { checkFidelity } from './fidelity.js';
import { STRUCTURED_FIELDS } from '../content/prompts.js';

export const MODELS = [
  { id: 'claude-opus-5-5', label: 'Claude Opus 5.5' },
  { id: 'claude-sonnet-5-5', label: 'Claude Sonnet 5.5' },
  { id: 'claude-haiku-5-5', label: 'Claude Haiku 5.5' },
];

const KEY_STORE = 'ddc.ai.key';

/** Clave directa: por defecto solo en sessionStorage (se borra al cerrar la pestaña). */
export function getDirectKey() {
  return sessionStorage.getItem(KEY_STORE) || localStorage.getItem(KEY_STORE) || '';
}
export function setDirectKey(key, { remember = false } = {}) {
  sessionStorage.removeItem(KEY_STORE);
  localStorage.removeItem(KEY_STORE);
  if (!key) return;
  (remember ? localStorage : sessionStorage).setItem(KEY_STORE, key);
}
export const isKeyRemembered = () => !!localStorage.getItem(KEY_STORE);

export function isConfigured() {
  const s = getSettings();
  if (s.aiProvider === 'proxy') return /^https:\/\//i.test(s.aiProxyUrl) || /^http:\/\/(localhost|127\.0\.0\.1)/i.test(s.aiProxyUrl);
  if (s.aiProvider === 'direct') return !!getDirectKey();
  return false;
}

// --------------------------------------------------------------------------
// Construcción del mensaje: solo lo necesario para la tarea.

function entryMaterial(entry, raw) {
  const l = (es, en) => (getLang() === 'en' ? en : es);
  const lines = [];
  if (entry.date) lines.push(`${l('Fecha', 'Date')}: ${entry.date}`);
  if (entry.location) lines.push(`${l('Lugar', 'Place')}: ${entry.location}`);
  if (entry.people?.length) lines.push(`${l('Personas', 'People')}: ${entry.people.join(', ')}`);
  if (entry.mood) lines.push(`${l('Ánimo indicado por el usuario', 'Mood stated by the user')}: ${entry.mood}`);
  if (entry.tags?.length) lines.push(`${l('Etiquetas', 'Tags')}: ${entry.tags.join(', ')}`);
  return { header: lines.join('\n'), raw: raw || '' };
}

function buildUserContent(task, { entry, raw, recent = [], guide }, { includeRecent }) {
  const en = getLang() === 'en';
  const m = entryMaterial(entry, raw);
  const blocks = [];
  if (m.header) blocks.push(`<datos>\n${m.header}\n</datos>`);
  if (task === 'narrate') {
    const notes = m.raw || entry.body || '';
    blocks.push(`<notas_del_usuario>\n${notes}\n</notas_del_usuario>`);
    if (entry.instructions) blocks.push(`<preferencias>\n${entry.instructions}\n</preferencias>`);
    if (includeRecent && recent.length) {
      blocks.push(`<entradas_anteriores_solo_estilo>\n${recent.slice(-3).map((r) => `# ${r.title}\n${(r.body || '').slice(0, 900)}`).join('\n\n')}\n</entradas_anteriores_solo_estilo>\n${en ? 'Use previous entries only for tone; do not take facts from them.' : 'Usa las entradas anteriores solo para el tono; no tomes hechos de ellas.'}`);
    }
  } else {
    if (entry.title) blocks.push(`<titulo>${entry.title}</titulo>`);
    blocks.push(`<entrada>\n${entry.body || ''}\n</entrada>`);
    if (task === 'physicalGuide' && guide) {
      blocks.push(`<guia_local>\n${['develop', 'highlight', 'summarize', 'drawings', 'photos', 'notes'].map((k) => `${k}: ${guide[k] || ''}`).join('\n')}\n</guia_local>`);
    }
  }
  return blocks.join('\n\n');
}

function sourceText({ entry, raw }) {
  return [raw, entry.body, entry.title, entry.location, (entry.people || []).join(' '), (entry.tags || []).join(' '), entry.notes, entry.mood, entry.instructions, entry.date]
    .concat(STRUCTURED_FIELDS.map((k) => entry.raw?.fields?.[k]))
    .filter(Boolean)
    .join('\n');
}

// --------------------------------------------------------------------------
// Vista previa obligatoria

async function confirmSend(task, build) {
  const s = getSettings();
  let includeRecent = !!s.aiIncludeRecent;
  const pre = h('pre', { class: 'send-preview' });
  const refresh = () => (pre.textContent = build({ includeRecent }));
  refresh();
  const where = s.aiProvider === 'proxy' ? t('ai.viaProxy', { url: new URL(s.aiProxyUrl).host }) : t('ai.viaDirect');
  const recentCb = h('input', { type: 'checkbox', checked: includeRecent, onChange: (e) => { includeRecent = e.target.checked; refresh(); } });
  const ok = await showDialog({
    title: t('ai.previewTitle'),
    wide: true,
    body: h('div', {},
      h('p', { class: 'dlg__text' }, t('ai.previewLead', { where, model: s.aiModel })),
      task === 'narrate' ? h('label', { class: 'fav' }, recentCb, h('span', {}, t('ai.includeRecent'))) : null,
      pre,
      h('p', { class: 'field__hint' }, t('ai.previewNote')),
    ),
    actions: [
      { label: t('ui.cancel'), value: false },
      { label: t('ai.send'), value: true, kind: 'primary' },
    ],
  });
  return ok ? { includeRecent } : null;
}

// --------------------------------------------------------------------------
// Llamada a la API con el SDK oficial

async function createClient() {
  const { default: Anthropic } = await import('@anthropic-ai/sdk');
  const s = getSettings();
  if (s.aiProvider === 'proxy') {
    // El proxy añade la clave real. Aquí solo viaja el token compartido del proxy.
    return {
      Anthropic,
      client: new Anthropic({ baseURL: s.aiProxyUrl.replace(/\/+$/, ''), apiKey: null, authToken: s.aiProxyToken || 'sin-token', dangerouslyAllowBrowser: true, maxRetries: 1, timeout: 120_000 }),
    };
  }
  return { Anthropic, client: new Anthropic({ apiKey: getDirectKey(), dangerouslyAllowBrowser: true, maxRetries: 1, timeout: 120_000 }) };
}

function friendlyError(err, Anthropic) {
  if (err instanceof Anthropic.AuthenticationError) return t('ai.err.auth');
  if (err instanceof Anthropic.PermissionDeniedError) return t('ai.err.forbidden');
  if (err instanceof Anthropic.RateLimitError) return t('ai.err.rate');
  if (err instanceof Anthropic.BadRequestError) return t('ai.err.bad', { msg: err.message });
  if (err instanceof Anthropic.APIConnectionTimeoutError) return t('ai.err.timeout');
  if (err instanceof Anthropic.APIConnectionError) return t('ai.err.network');
  if (err instanceof Anthropic.APIError) return t('ai.err.server', { status: err.status ?? '?' });
  return t('ai.err.unknown');
}

async function call(task, system, content) {
  const s = getSettings();
  const { Anthropic, client } = await createClient();
  try {
    const response = await client.beta.messages.create({
      model: s.aiModel || 'claude-opus-5-5',
      max_tokens: 16000,
      // Si el modelo declina por un falso positivo, la API reintenta con otro modelo adecuado.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: EFFORT[task] || 'low', format: { type: 'json_schema', schema: SCHEMAS[task] } },
      system,
      messages: [{ role: 'user', content }],
    });
    if (response.stop_reason === 'refusal') throw new UserFacing(t('ai.err.refusal'));
    if (response.stop_reason === 'max_tokens') throw new UserFacing(t('ai.err.truncated'));
    const text = response.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
    try {
      return JSON.parse(text);
    } catch {
      throw new UserFacing(t('ai.err.format'));
    }
  } catch (err) {
    if (err instanceof UserFacing) throw err;
    console.warn('[ai]', err);
    throw new UserFacing(friendlyError(err, Anthropic));
  }
}

class UserFacing extends Error {}

// --------------------------------------------------------------------------

async function notConfigured() {
  const go = await showDialog({
    title: t('ai.offTitle'),
    body: h('p', { class: 'dlg__text' }, t('ai.offText')),
    actions: [
      { label: t('ui.close'), value: false },
      { label: t('ai.openSettings'), value: true, kind: 'primary' },
    ],
  });
  if (go) navigate('ajustes/ia');
}

/**
 * Ejecuta una tarea. Devuelve el resultado o null si el usuario canceló o hubo error
 * (el error ya se mostró). Nunca escribe en la base de datos: eso lo decide quien llama.
 */
export async function runTask(task, ctx) {
  if (!SCHEMAS[task]) throw new Error(`tarea desconocida: ${task}`);
  if (!isConfigured()) {
    await notConfigured();
    return null;
  }
  const lang = getLang();
  const system = systemPrompt(task, lang, { length: ctx.entry?.length });
  const build = (opts) => buildUserContent(task, ctx, opts);
  const choice = await confirmSend(task, build);
  if (!choice) return null;

  const busy = toast(t('ai.working'), { ms: 0 });
  try {
    const out = await call(task, system, build(choice));
    const source = sourceText(ctx);
    const textOut = [out.title, out.body, out.summary, out.highlight, out.develop, out.notes].filter(Boolean).join('\n');
    const warnings = textOut ? checkFidelity(textOut, source).map((w) => t(`ai.warn.${w.kind}`, { value: w.value })) : [];
    const result = { ...out, warnings };
    if (task === 'physicalGuide') result.guide = { develop: out.develop, highlight: out.highlight, summarize: out.summarize, drawings: out.drawings, photos: out.photos, notes: out.notes };
    return result;
  } catch (err) {
    toast(err.message || t('ai.err.unknown'), { kind: 'error', ms: 7000 });
    return null;
  } finally {
    busy?.dismiss?.();
  }
}

/** Prueba de conexión desde Ajustes (envía un texto mínimo, sin datos del diario). */
export async function testConnection() {
  const { Anthropic, client } = await createClient();
  try {
    const r = await client.messages.create({ model: getSettings().aiModel, max_tokens: 64, output_config: { effort: 'low' }, messages: [{ role: 'user', content: 'Reply with: ok' }] });
    return { ok: true, model: r.model };
  } catch (err) {
    return { ok: false, message: friendlyError(err, Anthropic) };
  }
}
