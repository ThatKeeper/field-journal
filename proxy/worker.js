// Proxy mínimo para "Diario de campo" → API de Anthropic (Cloudflare Worker).
//
// Guarda la clave de la API como secreto del Worker (nunca llega al navegador) y
// solo reenvía peticiones POST /v1/messages que cumplan las reglas de abajo.
//
// Variables (wrangler.toml [vars] o panel de Cloudflare):
//   ALLOWED_ORIGINS  orígenes permitidos separados por comas, p. ej.
//                    "https://usuario.github.io,http://localhost:5173"
//   ALLOWED_MODELS   modelos permitidos separados por comas (por defecto los tres actuales)
//   MAX_TOKENS       tope de max_tokens por petición (por defecto 16000)
// Secretos (wrangler secret put …):
//   ANTHROPIC_API_KEY  tu clave de https://platform.claude.com
//   PROXY_TOKEN        token compartido que pegarás en Ajustes → Asistente (opcional
//                      pero recomendado; no es un secreto fuerte: vive en el navegador)

const UPSTREAM = 'https://api.anthropic.com/v1/messages';
const DEFAULT_MODELS = 'claude-opus-5-5,claude-sonnet-5-5,claude-haiku-5-5';
const MAX_BODY = 200_000; // bytes

function cors(origin) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'authorization, content-type, anthropic-version, anthropic-beta, anthropic-dangerous-direct-browser-access, x-stainless-arch, x-stainless-lang, x-stainless-os, x-stainless-package-version, x-stainless-retry-count, x-stainless-runtime, x-stainless-runtime-version, x-stainless-timeout, x-stainless-helper-method',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

const json = (status, obj, headers = {}) =>
  new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json', ...headers } });

const apiError = (status, type, message, headers) => json(status, { type: 'error', error: { type, message } }, headers);

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
    if (!allowed.includes(origin)) return apiError(403, 'permission_error', 'Origin not allowed');
    const ch = cors(origin);

    if (request.method === 'OPTIONS') {
      // El SDK añade cabeceras x-stainless-* que cambian entre versiones: se aceptan las pedidas
      // (el origen ya está validado y el token se comprueba en el POST).
      const asked = request.headers.get('Access-Control-Request-Headers');
      return new Response(null, { status: 204, headers: asked ? { ...ch, 'Access-Control-Allow-Headers': asked } : ch });
    }

    const url = new URL(request.url);
    if (request.method !== 'POST' || !url.pathname.endsWith('/v1/messages')) {
      return apiError(404, 'not_found_error', 'Only POST /v1/messages is served', ch);
    }

    if (env.PROXY_TOKEN) {
      const auth = request.headers.get('Authorization') || '';
      if (auth !== `Bearer ${env.PROXY_TOKEN}`) return apiError(401, 'authentication_error', 'Invalid proxy token', ch);
    }

    const text = await request.text();
    if (text.length > MAX_BODY) return apiError(413, 'request_too_large', 'Request too large', ch);
    let body;
    try {
      body = JSON.parse(text);
    } catch {
      return apiError(400, 'invalid_request_error', 'Invalid JSON', ch);
    }

    const models = (env.ALLOWED_MODELS || DEFAULT_MODELS).split(',').map((s) => s.trim());
    if (!models.includes(body.model)) return apiError(400, 'invalid_request_error', `Model not allowed: ${body.model}`, ch);
    const cap = Number(env.MAX_TOKENS) || 16000;
    body.max_tokens = Math.min(Number(body.max_tokens) || cap, cap);
    // Sin herramientas ni streaming: la app no los usa y así el proxy no se reutiliza para otra cosa.
    delete body.tools;
    delete body.mcp_servers;
    body.stream = false;

    const headers = {
      'content-type': 'application/json',
      'x-api-key': env.ANTHROPIC_API_KEY,
      'anthropic-version': request.headers.get('anthropic-version') || '2023-06-01',
    };
    const beta = request.headers.get('anthropic-beta');
    if (beta) headers['anthropic-beta'] = beta;

    const upstream = await fetch(UPSTREAM, { method: 'POST', headers, body: JSON.stringify(body) });
    const out = new Headers(ch);
    out.set('content-type', upstream.headers.get('content-type') || 'application/json');
    const rid = upstream.headers.get('request-id');
    if (rid) out.set('request-id', rid);
    return new Response(upstream.body, { status: upstream.status, headers: out });
  },
};
