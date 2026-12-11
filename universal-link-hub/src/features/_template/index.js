// HOW TO ADD A FEATURE: copy this folder, rename it (no leading "_"), edit, push to GitHub.
// Vercel rebuilds and the feature appears in the sidebar automatically. Nothing else to change.
// Optional: add style.css next to this file and it loads automatically.
export default {
  title: 'My Feature',   // sidebar name
  icon: '★',             // sidebar icon
  order: 50,             // lower = higher in the sidebar
  mount(root, { h, store, age, toast }) {
    // h(tag, props, ...children) builds elements. store.get/set saves data. age.ask() asks 18+ confirmation.
    root.append(h('h1', {}, 'My Feature'), h('p', {}, 'Hello from a new feature.'));
  },
};
