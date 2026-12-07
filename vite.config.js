import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

// Política de seguridad de contenido (solo en el build; en desarrollo Vite necesita scripts en línea).
// connect-src admite https: porque la dirección del proxy del asistente la elige cada usuario.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  "connect-src 'self' https: http://localhost:* http://127.0.0.1:*",
  "worker-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ');

/** Inserta la CSP en index.html y rellena la lista de precaché del service worker. */
function pwaPlugin() {
  let outDir = 'dist';
  return {
    name: 'ddc-pwa',
    apply: 'build',
    configResolved(cfg) {
      outDir = path.resolve(cfg.root, cfg.build.outDir);
    },
    transformIndexHtml(html) {
      return html.replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`);
    },
    closeBundle() {
      const files = [];
      (function walk(dir) {
        for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
          const p = path.join(dir, f.name);
          if (f.isDirectory()) walk(p);
          else files.push(path.relative(outDir, p).split(path.sep).join('/'));
        }
      })(outDir);
      // .woff es solo respaldo para navegadores antiguos (todos los actuales usan .woff2)
      const precache = files.filter((f) => f !== 'sw.js' && !f.endsWith('.map') && !f.endsWith('.woff') && f !== '.nojekyll').map((f) => `./${f}`).sort();
      const hash = crypto.createHash('sha256');
      for (const f of precache) hash.update(f).update(fs.readFileSync(path.join(outDir, f.slice(2))));
      const swPath = path.join(outDir, 'sw.js');
      const sw = fs
        .readFileSync(swPath, 'utf8')
        .replace('__BUILD_VERSION__', hash.digest('hex').slice(0, 12))
        .replace('/*__PRECACHE__*/ []', JSON.stringify(precache));
      fs.writeFileSync(swPath, sw);
    },
  };
}

// base './' → todas las rutas del build son relativas, así funciona en
// https://usuario.github.io/<cualquier-repo>/ sin configurar nada más.
export default defineConfig({
  base: './',
  plugins: [pwaPlugin()],
  build: {
    target: 'es2020',
    outDir: 'dist',
    assetsInlineLimit: 0,
  },
});
