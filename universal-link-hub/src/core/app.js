// CORE: loads every feature listed in /features.json (generated at build time).
const $ = s => document.querySelector(s);
export const h = (tag, props = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else el.setAttribute(k, v);
  }
  el.append(...kids.flat().filter(k => k != null));
  return el;
};
const store = {
  get(k, d) { try { const v = localStorage.getItem('uw:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('uw:' + k, JSON.stringify(v)); } catch {} },
};
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2200); };
const age = {
  ok: () => store.get('adult', false),
  ask() {
    if (age.ok()) return Promise.resolve(true);
    const d = $('#gate');
    return new Promise(res => {
      const done = v => { d.close(); if (v) store.set('adult', true); res(v); };
      $('#gate-yes').onclick = () => done(true);
      $('#gate-no').onclick = () => done(false);
      d.oncancel = () => res(false);
      d.showModal();
    });
  },
};
$('#lock').onclick = () => { store.set('adult', false); toast('18+ content locked'); route(); };
const api = { h, store, age, toast };

let features = [];
async function boot() {
  const list = await (await fetch('/features.json')).json();
  for (const f of list) {
    try {
      if (f.css) document.head.append(h('link', { rel: 'stylesheet', href: `/features/${f.id}/style.css` }));
      const mod = (await import(`/features/${f.id}/index.js`)).default;
      features.push({ order: 50, icon: '◆', ...mod, id: f.id });
    } catch (e) { console.error('Feature failed:', f.id, e); }
  }
  features.sort((a, b) => a.order - b.order);
  const nav = $('#nav');
  features.forEach(f => nav.append(h('a', { href: '#' + f.id, 'data-id': f.id }, `${f.icon} ${f.title}`)));
  addEventListener('hashchange', route);
  route();
}
function route() {
  const id = location.hash.slice(1) || features[0]?.id;
  const f = features.find(x => x.id === id) || features[0];
  document.querySelectorAll('#nav a').forEach(a => a.toggleAttribute('aria-current', a.dataset.id === f?.id) || (a.dataset.id === f?.id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  document.querySelectorAll('#nav a').forEach(a => a.dataset.id === f?.id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const stage = $('#stage');
  stage.replaceChildren();
  if (!f) return stage.append(h('p', {}, 'No features found. Add a folder in src/features.'));
  f.mount(stage, api);
}
boot();
