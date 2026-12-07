// Recordatorio de copia de seguridad: como mucho una vez por sesión, nunca bloquea.
import { h } from '../core/dom.js';
import { t } from '../i18n/i18n.js';
import { showDialog, toast } from '../components/ui.js';

const SNOOZE = 'ddc.backupSnoozed';

export async function checkBackupReminder() {
  if (sessionStorage.getItem(SNOOZE)) return;
  if (document.querySelector('dialog[open]')) return; // no interrumpir otro diálogo
  const { backupDue, downloadBackup } = await import('../export/backup.js');
  if (!(await backupDue())) return;
  sessionStorage.setItem(SNOOZE, '1');
  const choice = await showDialog({
    title: t('settings.data.backupTitle'),
    body: h('p', { class: 'dlg__text' }, t('backup.reminder')),
    actions: [
      { label: t('backup.later'), value: null },
      { label: t('backup.now'), value: 'now', kind: 'primary' },
    ],
  });
  if (choice === 'now') {
    const r = await downloadBackup();
    toast(t('settings.data.exported', { entries: r.entries, size: (r.size / 1048576).toFixed(1) }));
  }
}
