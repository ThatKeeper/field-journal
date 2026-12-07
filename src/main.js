// Punto de entrada.
// Tipografías alojadas en la propia app (licencia OFL): funcionan sin conexión.
import '@fontsource/im-fell-english/latin-400.css';
import '@fontsource/im-fell-english/latin-400-italic.css';
import '@fontsource/im-fell-english-sc/latin-400.css';
import '@fontsource/kalam/latin-400.css';
import '@fontsource/caveat/latin-400.css';

import './styles/tokens.css';
import './styles/base.css';
import './styles/desk.css';
import './styles/book.css';
import './styles/flow.css';
import './styles/cover.css';
import './styles/ui.css';
import './styles/components.css';
import './styles/guides.css';
import './styles/designer.css';
import './styles/responsive.css';
import './styles/print.css';

import { createShell } from './app/shell.js';
import { startRouter } from './core/router.js';
import { translateStatic } from './i18n/i18n.js';
import { getSettings } from './settings/settings.js';
import { on } from './core/events.js';
import { registerServiceWorker } from './app/pwa.js';
import { checkBackupReminder } from './app/reminders.js';

function applyAppearance(s = getSettings()) {
  const root = document.documentElement;
  root.style.setProperty('--font-scale', String(s.fontScale));
  root.dataset.entryFont = s.entryFont;
  root.dataset.texture = s.paperTexture;
}

applyAppearance();
on('settings:change', ({ settings }) => applyAppearance(settings));
translateStatic();
createShell(document.getElementById('app'));
startRouter();
registerServiceWorker();
// Recordatorio de copia de seguridad, sin interrumpir el arranque
setTimeout(checkBackupReminder, 4000);
