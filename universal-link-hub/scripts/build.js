// Copies src -> public and auto-discovers every folder in src/features.
// Folders starting with "_" are ignored. A feature needs index.js (style.css optional).
const fs = require('fs'), path = require('path');
const src = 'src', out = 'public', dir = path.join(src, 'features');
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(src, out, { recursive: true });
const feats = fs.readdirSync(dir, { withFileTypes: true })
  .filter(d => d.isDirectory() && !d.name.startsWith('_') && fs.existsSync(path.join(dir, d.name, 'index.js')))
  .map(d => ({ id: d.name, css: fs.existsSync(path.join(dir, d.name, 'style.css')) }));
fs.writeFileSync(path.join(out, 'features.json'), JSON.stringify(feats));
console.log('Features found:', feats.map(f => f.id).join(', ') || 'none');
