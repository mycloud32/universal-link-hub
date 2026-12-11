// FEATURE: backup - export/import ALL data of ALL features (any key starting with "uw:").
export default {
  title: 'Backup', icon: '⇵', order: 90,
  mount(root, { h, toast }) {
    const file = h('input', { type: 'file', accept: 'application/json', hidden: '' });
    file.onchange = async () => {
      try {
        const data = JSON.parse(await file.files[0].text());
        Object.entries(data).filter(([k]) => k.startsWith('uw:') && k !== 'uw:adult').forEach(([k, v]) => localStorage.setItem(k, v));
        toast('Imported. Reloading…'); setTimeout(() => location.reload(), 700);
      } catch { toast('Invalid backup file'); }
    };
    const exportAll = () => {
      const data = {};
      for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('uw:') && k !== 'uw:adult') data[k] = localStorage.getItem(k); }
      const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })), download: 'link-hub-backup.json' });
      a.click(); toast('Backup downloaded');
    };
    root.append(h('h1', {}, 'Backup'), h('p', {}, 'Your links live in this browser only. Export a backup to move them to another device.'),
      h('div', { class: 'row' }, h('button', { onclick: exportAll }, 'Download backup'), h('button', { class: 'ghost', onclick: () => file.click() }, 'Import backup'), file));
  },
};
