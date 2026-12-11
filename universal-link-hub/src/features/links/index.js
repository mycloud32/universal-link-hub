// FEATURE: links - save favorite websites (Normal / Adult 18+).
export default {
  title: 'My Links', icon: '⌁', order: 1,
  mount(root, { h, store, age, toast }) {
    let links = store.get('links', []);
    let filter = 'all', q = '';
    const save = () => store.set('links', links);
    const norm = u => { u = u.trim(); if (!/^https?:\/\//i.test(u)) u = 'https://' + u; try { return new URL(u).href; } catch { return null; } };

    const title = h('input', { placeholder: 'Name', required: '', maxlength: '60' });
    const url = h('input', { placeholder: 'example.com', required: '', 'aria-label': 'URL' });
    const cat = h('select', { 'aria-label': 'Category' }, h('option', { value: 'normal' }, 'Normal'), h('option', { value: 'adult' }, 'Adult 18+'));
    const form = h('div', { class: 'lk-form' }, title, url, cat, h('button', { onclick: add }, 'Save link'));
    const search = h('input', { type: 'search', placeholder: 'Search…', oninput: e => { q = e.target.value.toLowerCase(); draw(); } });
    const tabs = h('div', { class: 'row' }), grid = h('div', { class: 'lk-grid' });
    root.append(h('h1', {}, 'My Links'), form, h('div', { class: 'row lk-bar' }, tabs, search), grid);

    async function add() {
      if (!title.value.trim() || !url.value.trim()) return toast('Enter a name and a URL');
      const u = norm(url.value); if (!u) return toast('That URL is not valid');
      if (cat.value === 'adult' && !(await age.ask())) return;
      links.unshift({ id: Date.now(), t: title.value.trim(), u, c: cat.value });
      save(); title.value = url.value = ''; draw(); toast('Saved');
    }
    function draw() {
      tabs.replaceChildren(...[['all', 'All'], ['normal', 'Normal'], ['adult', 'Adult 18+']].map(([k, l]) =>
        h('button', { class: k === filter ? '' : 'ghost', onclick: () => { filter = k; draw(); } }, l)));
      const shown = links.filter(l => (filter === 'all' || l.c === filter) && (l.t + l.u).toLowerCase().includes(q));
      grid.replaceChildren(...(shown.length ? shown.map(card) : [h('p', { class: 'lk-empty' }, 'No links yet. Add your first one above.')]));
    }
    function card(l) {
      const locked = l.c === 'adult' && !age.ok();
      const host = new URL(l.u).hostname;
      const del = h('button', { class: 'ghost', 'aria-label': 'Delete ' + l.t, onclick: () => { links = links.filter(x => x.id !== l.id); save(); draw(); } }, '✕');
      if (locked) return h('div', { class: 'lk-card adult' }, h('b', {}, '🔒 18+ link'), h('small', {}, 'Locked until age confirmed'),
        h('div', { class: 'row' }, h('button', { onclick: async () => { if (await age.ask()) draw(); } }, 'Unlock'), del));
      const a = h('a', { href: l.u, target: '_blank', rel: 'noopener noreferrer' }, h('img', { src: 'https://www.google.com/s2/favicons?sz=64&domain=' + host, alt: '', width: '32', height: '32' }), h('span', {}, h('b', {}, l.t), h('small', {}, host)));
      return h('div', { class: 'lk-card' + (l.c === 'adult' ? ' adult' : '') }, a, del);
    }
    draw();
  },
};
