// Registro del service worker (solo en producción) y aviso de nueva versión.
// La actualización nunca es automática a mitad de uso: el usuario decide cuándo recargar.
// El service worker solo gestiona archivos de la app; jamás toca IndexedDB.
import { h } from '../core/dom.js';
import { t } from '../i18n/i18n.js';

export function registerServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('./sw.js', { scope: './' });
      const firstInstall = !navigator.serviceWorker.controller;
      const watch = (worker) => {
        worker?.addEventListener('statechange', () => {
          if (worker.state !== 'installed') return;
          if (firstInstall) notice(t('pwa.offlineReady'));
          else notice(t('pwa.updated'), () => worker.postMessage('skip-waiting'));
        });
      };
      if (reg.waiting && navigator.serviceWorker.controller) notice(t('pwa.updated'), () => reg.waiting.postMessage('skip-waiting'));
      reg.addEventListener('updatefound', () => watch(reg.installing));
      let reloading = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (reloading || firstInstall) return;
        reloading = true;
        location.reload();
      });
    } catch (err) {
      console.warn('[sw] no se pudo registrar', err);
    }
  });
}

function notice(text, onUpdate) {
  document.querySelector('.pwa-notice')?.remove();
  const box = h('div', { class: 'toasts pwa-notice', role: 'status' },
    h('div', { class: 'toast' },
      text,
      onUpdate ? h('button', { type: 'button', class: 'btn-plain link-like', onClick: () => { onUpdate(); box.remove(); } }, t('pwa.reload')) : null,
      h('button', { type: 'button', class: 'btn-plain', 'aria-label': t('ui.close'), onClick: () => box.remove() }, '✕'),
    ),
  );
  document.body.append(box);
  if (!onUpdate) setTimeout(() => box.remove(), 5000);
}
