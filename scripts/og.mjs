// Draws the link preview for each object: node scripts/og.mjs (needs Chrome and `npm i playwright-core`).
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const site = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'site'), out = path.join(site, 'img/og');
const { chromium } = createRequire(path.join(process.cwd(), 'x.js'))('playwright-core');
const { objects } = await import(new URL('../package/dist/catalog.js', import.meta.url));
const types = { '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2' };
const page = `<!doctype html><script type="importmap">{"imports":{"three":"/vendor/three.module.min.js","three/addons/":"/vendor/addons/"}}</script><style>@font-face{font-family:F;src:url(/vendor/fredoka-latin-wght-normal.woff2)}</style><div style="width:440px;height:440px"><canvas id=c></canvas></div><script type="module">
import {Stage} from '/thumbclay/stage.js'; const s = new Stage(document.getElementById('c'), {files:'', still:true, zoom:1.35}); s.max = 0; await document.fonts.load('500 80px F');
window.card = async (name, label, bg, yaw) => { s.yaw = s.toYaw = yaw; await s.set({name}); s.second(false);
  const art = await createImageBitmap(await s.png({size:900, samples:12, square:true, shadow:true, crop:true}));
  const c = document.createElement('canvas'); c.width = 1200; c.height = 630; const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0,0,1200,630);
  const k = Math.min(560/art.width, 520/art.height); x.drawImage(art, 870 - art.width*k/2, 315 - art.height*k/2, art.width*k, art.height*k);
  x.fillStyle = '#3b2c50'; x.font = '500 34px F'; x.fillText('Thumbclay', 70, 100);
  let size = 96; do { x.font = '500 ' + size + 'px F'; size -= 4; } while (x.measureText(label).width > 470); x.fillText(label, 70, 340);
  x.font = '500 34px F'; x.fillText('Free clay object for React', 70, 410); return c.toDataURL('image/jpeg', 0.86); };
window.ready = 1;</script>`;
const server = http.createServer((q, r) => { const p = q.url.split('?')[0]; if (p === '/') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(page); }
  fs.readFile(path.join(site, p), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(p)] ?? 'application/octet-stream' }); r.end(d); }); });
await new Promise((ok) => server.listen(0, ok)); fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' }), tab = await browser.newPage(); await tab.goto(`http://localhost:${server.address().port}/`); await tab.waitForFunction('window.ready', null, { timeout: 60000 });
const colors = ['#d9cdee', '#f6e3b4', '#c9dac2', '#f2c9ba', '#c5d8ea'], YAW = { terminal: -20, pizza: -20, heart: -18, star: -18 };
for (const [i, o] of objects.entries()) { const url = await tab.evaluate((a) => window.card(...a), [o.name, o.label, colors[i % 5], YAW[o.name] ?? -28]); fs.writeFileSync(path.join(out, `${o.name}.jpg`), Buffer.from(url.split(',')[1], 'base64')); }
console.log(`${objects.length} previews`); await browser.close(); server.close();
