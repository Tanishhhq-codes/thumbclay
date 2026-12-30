// The page: hero, library, motions, playground, docs.
import { finishes, lights, palettes } from '../thumbclay/catalog.js';
import { objects } from '../thumbclay/data.js';
import { avatarFor } from '../thumbclay/avatar.js';
import { docs } from './docs.js';
import { sceneBuilder } from './scene.js';

const $ = (id) => document.getElementById(id), root = document.documentElement, by = (l, id) => l.find((x) => x.id === id) ?? l[0], catalog = objects.map((o) => ({ ...o, id: o.name })), info = (id) => catalog.find((o) => o.id === id), framed = window.top !== window;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, nice = (s) => (s[0].toUpperCase() + s.slice(1)).replace(/(\d+)$/, ' $1'), pressed = (box, id) => box.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === id));
let noteT; const say = (t) => { $('note').textContent = t; $('note').classList.add('on'); clearTimeout(noteT); noteT = setTimeout(() => $('note').classList.remove('on'), 2600); };
const copy = async (t, ok) => { try { await navigator.clipboard.writeText(t); say(ok); } catch { say('Your browser blocked copying'); } };
const on = (id, f) => $(id).addEventListener('click', (e) => { const b = e.target.closest('button[data-id]'); if (b) f(b.dataset.id); });
export const backdrops = [
  { id: 'lilac', label: 'Lilac', color: '#d9cdee' }, { id: 'butter', label: 'Butter', color: '#f6e3b4' }, { id: 'sage', label: 'Sage', color: '#c9dac2' }, { id: 'clay', label: 'Terracotta', color: '#e9a78f' },
  { id: 'sky', label: 'Sky', color: '#c5d8ea' }, { id: 'paper', label: 'Paper', color: '#f7f1e5' }, { id: 'plum', label: 'Plum', color: '#46365c' }, { id: 'none', label: 'Transparent', color: '' },
];

// ---------- light and dark
const system = matchMedia('(prefers-color-scheme: dark)'), dark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : system.matches);
const themed = () => root.classList.toggle('dk', dark()); themed();
new MutationObserver(() => { themed(); retheme?.(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] }); system.addEventListener('change', () => { themed(); retheme?.(); });
let retheme = null; $('theme').onclick = () => { root.dataset.theme = dark() ? 'light' : 'dark'; try { localStorage.setItem('thumbclay.theme', root.dataset.theme); } catch { /* private window */ } };

// ---------- pictures: one small file each, fetched as they come into view
const pic = (palette, file) => `img/${palette}/${file}`;
const open = async () => {};
const { setFiles } = await import('../thumbclay/element.js'); setFiles(pic); document.querySelectorAll('thumb-clay').forEach((e) => e.draw());
const el = (name, a = '') => `<thumb-clay name="${name}" ${a}></thumb-clay>`;

// ---------- what is on the stage, and its short code for links: robot-press-clay-studio-m42-lilac
const start = { name: 'robot', palette: 'press', finish: 'clay', colors: {}, light: 'studio', angle: lights[0].angle, backdrop: dark() ? 'plum' : 'lilac' };
const encode = (s) => [s.name, s.palette, s.finish, s.light, (s.angle < 0 ? 'm' : 'p') + Math.abs(s.angle), s.backdrop, ...Object.entries(s.colors).map(([k, v]) => `${k}_${v.slice(1)}`.replace('_', 'x'))].join('-');
function decode(h) {
  const [name, palette, finish, light, a, backdrop, ...c] = h.split('-'); if (!info(name) || !palettes.some((p) => p.id === palette) || !finishes.some((f) => f.id === finish) || !lights.some((l) => l.id === light) || !/^[mp]\d{1,2}$/.test(a ?? '') || !backdrops.some((b) => b.id === backdrop)) return null;
  const colors = {}; for (const x of c) { const m = /^(\w+)x([0-9a-f]{6})$/.exec(x); if (m && m[1] in info(name).parts) colors[m[1]] = '#' + m[2]; }
  return { name, palette, finish, light, angle: Math.min(90, +a.slice(1)) * (a[0] === 'm' ? -1 : 1), backdrop, colors };
}
let look = decode(location.hash.slice(1)) ?? start, past = [], future = [], tag = '', tagAt = 0, stage = null;
function change(patch, join = '') {
  const now = Date.now(); if (!(join && join === tag && now - tagAt < 900)) past = [...past.slice(-60), look]; tag = join; tagAt = now; future = []; look = { ...look, ...patch }; paint(); save();
}
let saveT; const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { if ($('view-docs').hidden) history.replaceState(null, '', '#' + encode(look)); } catch { /* the frame does not allow it */ } }, 500); };

let shown = {};
function paint() {
  const o = info(look.name), b = by(backdrops, look.backdrop), pal = by(palettes, look.palette);
  if (shown.name !== look.name) {
    $('name').textContent = o.label; pressed($('strip'), look.name); const btn = $('strip').querySelector('[aria-pressed=true]'); if (btn) $('strip').scrollTo({ left: btn.offsetLeft - $('strip').clientWidth / 2 + 33, behavior: shown.name ? 'smooth' : 'auto' });
    $('parts').innerHTML = Object.keys(o.parts).map((p) => `<label for="part-${p}"><input type="color" id="part-${p}" data-part="${p}">${nice(p)}</label>`).join('');
  }
  $('spec').textContent = `${o.category}, ${o.triangles.toLocaleString('en')} triangles`;
  for (const i of $('parts').querySelectorAll('input')) i.value = look.colors[i.dataset.part] ?? pal.colors[o.parts[i.dataset.part]];
  pressed($('palettes'), look.palette); pressed($('finish'), look.finish); pressed($('light'), look.light); pressed($('backdrop'), look.backdrop); $('angle').value = look.angle;
  $('stage').style.background = b.color; $('stage').classList.toggle('clear', !b.color); $('stage').classList.toggle('night', b.id === 'plum'); $('undo').disabled = !past.length; $('redo').disabled = !future.length;
  if (stage) { if (shown.light !== look.light || shown.angle !== look.angle || !shown.lit) { stage.setLight(look.light, look.angle); shown.lit = true; } stage.set(look).catch(() => say('That object did not load. Try again in a moment.')); }
  shown = { ...shown, ...look }; $('move').setAttribute('aria-pressed', moving);
}

// ---------- controls
$('strip').innerHTML = catalog.map((o) => `<button data-id="${o.id}" aria-label="${o.label}" title="${o.label}"><img src="${pic('press', o.id + '.webp')}" alt="" width="52" height="52"></button>`).join('');
$('palettes').innerHTML = palettes.map((p) => `<button data-id="${p.id}" aria-label="${p.label}" title="${p.label}">${[0, 1, 3, 4].map((i) => `<i style="background:${p.colors[i]}"></i>`).join('')}</button>`).join('');
$('finish').innerHTML = finishes.map((f) => `<button data-id="${f.id}">${f.label}</button>`).join('');
$('light').innerHTML = lights.map((l) => `<button data-id="${l.id}">${l.label}</button>`).join('');
$('backdrop').innerHTML = backdrops.map((b) => `<button data-id="${b.id}" class="${b.color ? '' : 'see'}" style="background-color:${b.color}" aria-label="${b.label}" title="${b.label}"></button>`).join('');
on('strip', (name) => name !== look.name && change({ name, colors: {} })); on('palettes', (palette) => change({ palette, colors: {} })); on('finish', (finish) => change({ finish })); on('light', (light) => change({ light, angle: by(lights, light).angle })); on('backdrop', (backdrop) => change({ backdrop }));
$('parts').addEventListener('input', (e) => change({ colors: { ...look.colors, [e.target.dataset.part]: e.target.value } }, 'part' + e.target.dataset.part));
$('angle').addEventListener('input', (e) => change({ angle: +e.target.value }, 'angle'));
const undo = () => { if (past.length) { future = [look, ...future]; look = past.pop(); tag = ''; paint(); save(); } }, redo = () => { if (future.length) { past.push(look); look = future.shift(); tag = ''; paint(); save(); } };
$('undo').onclick = undo; $('redo').onclick = redo;
addEventListener('keydown', (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.target.matches('input[type=search]')) { e.preventDefault(); e.shiftKey ? redo() : undo(); } });
const zoom = (k) => { if (stage) { stage.zoom = Math.max(.6, Math.min(1.9, stage.zoom * k)); stage.wake(); } }; $('in').onclick = () => zoom(1.18); $('out').onclick = () => zoom(1 / 1.18);
const any = (l, not) => { const o = l.filter((x) => x.id !== not); return o[Math.floor(Math.random() * o.length)].id; };
$('shuffle').onclick = () => { const light = any(lights); change({ name: any(catalog, look.name), palette: any(palettes), finish: any(finishes), light, angle: by(lights, light).angle, backdrop: any(backdrops.filter((b) => b.color), look.backdrop), colors: {} }); };
let moving = false; $('move').onclick = () => { moving = !moving; if (stage) { stage.motion = moving ? 'idle' : 'none'; stage.wake(); } paint(); };
$('playcopy').onclick = () => { const c = Object.keys(look.colors).length ? `\n  colors={${JSON.stringify(look.colors)}}` : ''; copy(`import { Clay3D } from "thumbclay/3d";\n\n<Clay3D\n  name="${look.name}"\n  palette="${look.palette}"\n  finish="${look.finish}"\n  light="${look.light}"${c}${moving ? '\n  motion="idle"' : ''}\n  size={320}\n/>`, 'Code copied'); };

async function give(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000);
}
async function out(btn, busy, make, name) {
  if (!stage) return; const t = btn.textContent; btn.disabled = true; btn.textContent = busy; await new Promise((r) => setTimeout(r, 30));
  try { const b = await make(); await give(b, name); say(`${name} is ready, ${b.size > 1e6 ? (b.size / 1048576).toFixed(1) + ' MB' : Math.round(b.size / 1024) + ' KB'}`); } catch (e) { console.warn(e); say('That file was not saved'); } btn.disabled = false; btn.textContent = t;
}
$('png').onclick = () => { const c = by(backdrops, look.backdrop).color; out($('png'), 'Rendering', () => stage.png({ size: +$('px').value, background: c, crop: !c }), `thumbclay-${look.name}.png`); };
$('glb').onclick = () => out($('glb'), 'Packing', () => stage.glb(), `thumbclay-${look.name}.glb`);


retheme = () => { const a = dark() ? 'lilac' : 'plum', b = dark() ? 'plum' : 'lilac'; if (look.backdrop === a) { look = { ...look, backdrop: b }; paint(); } };

// ---------- library, and the tray for one object
let cat = 'All', shelfPal = 'press', held = null; const cats = ['All', ...new Set(catalog.map((o) => o.category))], tints = ['lilac', 'butter', 'sage', 'rose', 'sky'], visit = (id) => $(id).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
$('cats').innerHTML = cats.map((c) => `<button data-id="${c}" aria-pressed="${c === 'All'}">${c}</button>`).join('');
$('shelfpalettes').innerHTML = $('palettes').innerHTML; pressed($('shelfpalettes'), 'press');
$('shelf').innerHTML = catalog.map((o, i) => `<li data-id="${o.id}"><button data-id="${o.id}" style="--c:var(--${tints[i % 5]})">${el(o.id, 'motion="idle" loading="lazy"')}${o.label}</button></li>`).join('');
const filter = () => { const w = $('q').value.trim().toLowerCase(); let n = 0; for (const li of $('shelf').children) { const o = info(li.dataset.id), y = w ? [o.label, o.category, ...o.tags].some((t) => t.toLowerCase().includes(w)) : cat === 'All' || o.category === cat; li.hidden = !y; n += y; } $('none').hidden = n > 0; pressed($('cats'), w ? '' : cat); };
on('cats', (c) => { cat = c; $('q').value = ''; filter(); }); $('q').addEventListener('input', filter);
on('shelfpalettes', async (p) => { try { await open(p); } catch { say('That palette did not load'); return; } shelfPal = p; pressed($('shelfpalettes'), p); $('shelf').querySelectorAll('thumb-clay').forEach((e) => e.setAttribute('palette', p)); tray(); });
const snippet = (o) => ({ line: `<${o.component} ${shelfPal === 'press' ? '' : `palette="${shelfPal}" `}motion="idle" />`, full: `import { ${o.component} } from "thumbclay";\n\n<${o.component} size={96} ${shelfPal === 'press' ? '' : `palette="${shelfPal}" `}motion="idle" />` });
function tray() { $('sheet').hidden = !held; pressed($('shelf'), held); if (!held) return; const o = info(held); $('sheetpic').setAttribute('palette', shelfPal); $('sheetpic').setAttribute('name', held); $('sheetname').textContent = o.label; $('sheetcode').textContent = snippet(o).line; $('s-page').href = `o/${held}/${shelfPal === 'press' ? '' : `?p=${shelfPal}`}`; }
on('shelf', (id) => { held = held === id ? null : id; tray(); }); $('s-close').onclick = () => { held = null; tray(); }; addEventListener('keydown', (e) => { if (e.key === 'Escape' && held) { held = null; tray(); } });
const bytes = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(url); return new Uint8Array(await r.arrayBuffer()); };
const hand = async (f, name) => { try { await give(await f(), name); say(`${name} is ready`); } catch (e) { console.warn(e); say('That file was not saved'); } };
$('s-link').onclick = () => copy(`https://cdn.jsdelivr.net/npm/thumbclay/img/${shelfPal}/${held}.webp`, 'Image link copied');
$('s-copy').onclick = () => copy(snippet(info(held)).full, 'Code copied'); $('s-img').onclick = () => hand(async () => new Blob([await bytes(pic(shelfPal, held + '.webp'))], { type: 'image/webp' }), `${held}-${shelfPal}.webp`); $('s-glb').onclick = () => hand(async () => new Blob([await bytes(`objects/${held}.glb`)], { type: 'model/gltf-binary' }), `${held}.glb`);
$('s-play').onclick = () => { const name = held; held = null; tray(); change({ name, palette: shelfPal, colors: {} }); visit('playground'); };
new IntersectionObserver(([e]) => { if (!e.isIntersecting && held) { held = null; tray(); } }).observe($('library'));

// A plain zip, stored without compression: the pictures and models are already compact.
const crcT = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
function zip(files) {
  const out = [], dir = []; let at = 0; const enc = new TextEncoder();
  for (const [name, d] of files) { let c = ~0; for (const b of d) c = crcT[(c ^ b) & 255] ^ (c >>> 8); c = ~c >>> 0; const n = enc.encode(name), h = (sig, extra) => { const v = new DataView(new ArrayBuffer(sig === 0x04034b50 ? 30 : 46)); let p = 0; const u4 = (x) => { v.setUint32(p, x, true); p += 4; }, u2 = (x) => { v.setUint16(p, x, true); p += 2; }; u4(sig); if (extra) u2(20); u2(20); u2(0); u2(0); u2(0); u2(0x5c21); u4(c); u4(d.length); u4(d.length); u2(n.length); u2(0); if (extra) { u2(0); u2(0); u2(0); u4(0); u4(at); } return new Uint8Array(v.buffer); }; dir.push(h(0x02014b50, true), n); const l = h(0x04034b50); out.push(l, n, d); at += l.length + n.length + d.length; }
  const size = dir.reduce((s, a) => s + a.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, at, true); return new Blob([...out, ...dir, new Uint8Array(e.buffer)], { type: 'application/zip' });
}
$('zip').onclick = async () => { const b = $('zip'); b.disabled = true; b.textContent = 'Packing'; await hand(async () => zip((await Promise.all(catalog.map(async (o) => [[`pictures/${o.id}.webp`, await bytes(pic(shelfPal, o.id + '.webp'))], [`models/${o.id}.glb`, await bytes(`objects/${o.id}.glb`)]]))).flat()), `thumbclay-${shelfPal}.zip`); b.disabled = false; b.textContent = 'Download all'; };

// ---------- scenes
const scene = sceneBuilder({ objects, palettes, pic, open, say, copy });

// ---------- motions, finishes, footer
$('moves').innerHTML = [['float', 'rocket', 'Float'], ['sway', 'plant', 'Sway'], ['beat', 'heart', 'Beat'], ['turn', 'gear', 'Turn'], ['wiggle', 'pencil', 'Wiggle'], ['breathe', 'mushroom', 'Breathe']].map(([m, n, l]) => `<li>${el(n, `motion="${m}" shadow press loading="lazy"`)}<b>${l}</b></li>`).join('');
$('cards').innerHTML = [['clay', 'lilac', 'Soft, with fingerprints'], ['matte', 'raise', 'Dry and even'], ['glossy', 'sage', 'Glazed and wet'], ['jelly', 'rose', 'Gel that lets light in']].map(([id, c, t]) => `<button data-id="${id}" style="--c:var(--${c})"><img src="img/finish-${id}.webp" alt="" width="900" height="900" loading="lazy"><b>${by(finishes, id).label}</b><span>${t}</span></button>`).join('');
on('cards', (finish) => { change({ name: 'mushroom', finish, colors: look.name === 'mushroom' ? look.colors : {} }); visit('playground'); });
$('line').innerHTML = ['cactus', 'robot', 'heart', 'computer', 'mushroom', 'rocket', 'star', 'icecream'].map((n) => el(n, 'motion="idle" press loading="lazy"')).join('');
document.querySelectorAll('.demo thumb-clay').forEach((e) => e.draw());

// ---------- docs, and which view is showing
$('view-docs').innerHTML = docs(catalog, el);
// Little pictures that are off screen stop moving.
const rest = new IntersectionObserver((list) => list.forEach((e) => e.target.classList.toggle('resting', !e.isIntersecting)), { rootMargin: '80px' });
document.querySelectorAll('#shelf li, #line, #moves, #view-docs').forEach((e) => rest.observe(e));
$('view-docs').addEventListener('click', (e) => { const m = e.target.closest('[data-mood]'); if (m && docStage) { docStage.mood = m.dataset.mood === 'none' ? undefined : m.dataset.mood; docStage.felt = null; docStage.wake(); m.parentElement.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === m)); } });
$('view-docs').addEventListener('click', (e) => { const b = e.target.closest('.box button'); if (b) copy(b.parentElement.querySelector('code').textContent, 'Copied'); });
const face = () => { const a = avatarFor($('who').value), pic_ = $('facepic'); open(a.palette).then(() => { pic_.setAttribute('palette', a.palette); pic_.setAttribute('name', a.object); $('face').style.background = a.background; $('facename').textContent = `${info(a.object).label}, ${a.palette}`; }).catch(() => say('That picture did not load')); };
$('who').addEventListener('input', face); face();
const links = [...document.querySelectorAll('.docs aside a')], here = () => { if ($('view-docs').hidden) return; let id = 'docs'; for (const s of document.querySelectorAll('.docs section')) if (s.getBoundingClientRect().top < 160) id = s.id; links.forEach((a) => a.classList.toggle('here', a.hash === '#' + id)); };
let docStage = null;
function route(first) {
  const h = location.hash.slice(1), inDocs = h === 'docs' || h.startsWith('docs-'), was = $('view-docs').hidden; $('view-docs').hidden = !inDocs; $('view-home').hidden = inDocs; if (inDocs && held) { held = null; tray(); }
  if (inDocs) { if (was || h === 'docs') scrollTo({ top: 0, behavior: 'instant' }); if (h !== 'docs') $(h)?.scrollIntoView({ behavior: 'instant' }); here(); if (!docStage && Stage) docStage = small('docclay', 'cactus', ['cactus', 'donut', 'camera', 'moon']); return; }
  if (h.startsWith('scene=')) { if (scene.load(h.slice(6))) visit('scenes'); return; }
  const d = decode(h); if (d) { look = d; paint(); visit('playground'); } else if (h && (!was || first)) $(h)?.scrollIntoView({ behavior: 'instant' });
}
addEventListener('hashchange', () => route());
const topbar = document.querySelector('.top'); let was = 0;
const bar = () => { const y = scrollY, r = $('playground').getBoundingClientRect(), over = r.height > 0 && r.top < 60 && r.bottom > 120; topbar.classList.toggle('on', y > 30); if (Math.abs(y - was) > 4 || over) { topbar.classList.toggle('away', over || (y > was && y > 200 && $('view-docs').hidden)); was = y; } here(); };
addEventListener('scroll', bar, { passive: true }); bar();

// ---------- the big lump of clay
const tour = 'robot rocket cactus donut computer heart mushroom camera star icecream gamepad plant cupcake bug envelope moon'.split(' '), fields = { robot: 'lilac', rocket: 'sky', cactus: 'butter', donut: 'sage', computer: 'lilac', heart: 'butter', mushroom: 'sage', camera: 'sky', star: 'lilac', icecream: 'butter', gamepad: 'sage', plant: 'rose', cupcake: 'sky', bug: 'sage', envelope: 'rose', moon: 'lilac' };
let step = 0, Stage = null, busy = false;
$('print').innerHTML = Array.from({ length: 9 }, (_, i) => { const x = 34 + i * 42, y = 48 + i * 46; return `<path d="M${400 - 400 + x} ${880 - i * 8}C${x - 26} ${y - 30 + i * 14} ${800 - x + 26} ${y - 30 + i * 14} ${800 - x} ${880 - i * 8 - (i % 3) * 60}"/>`; }).join('');
const heroText = (n) => { const o = info(n); $('heroname').textContent = o.label; $('herocode').innerHTML = `import { <b>${o.component}</b> } from "thumbclay";\n\n&lt;<b>${o.component}</b> motion="idle" /&gt;`; $('home').style.setProperty('--field', `var(--${fields[n]})`); }; heroText(tour[0]);
$('herocopy').onclick = () => copy($('herocode').textContent, 'Code copied'); $('install').onclick = () => copy('npm i thumbclay', 'Install command copied');
function small(id, name, next) { const s = new Stage($(id), { files: '.', zoom: 1.12, still: calm, motion: 'idle' }); let i = 0; s.controls(); s.set({ name }); s.onpress = () => { i = (i + 1) % next.length; s.become({ name: next[i] }); }; return s; }
paint(); route(true);
try {
  ({ Stage } = await import('../thumbclay/stage.js'));
  const hero = new Stage($('heroclay'), { files: '.', zoom: 1.42, pitch: 10, follow: true, motion: 'idle', still: calm }); hero.controls(); window.hero = hero; await hero.set({ name: tour[0] });
  // The still picture stays until the first live frame is on screen.
  const still = $('herostill'); const reveal = () => { if (!hero.n) return requestAnimationFrame(reveal); still.classList.add('gone'); setTimeout(() => still.remove(), 400); last = Date.now(); };
  const next = async () => { if (busy) return; busy = true; step = (step + 1) % tour.length; const n = tour[step]; $('print').classList.add('down'); setTimeout(() => $('print').classList.remove('down'), 240); try { $('home').style.setProperty('--field', `var(--${fields[n]})`); await hero.become({ name: n }); heroText(n); } catch { /* it stays as it was */ } busy = false; import('../thumbclay/stage.js').then((m) => m.loadParts(tour[(step + 1) % tour.length], '.')).catch(() => {}); };
  let last = Date.now(); reveal(); hero.onpress = () => { last = Date.now(); $('herotip').classList.add('off'); next(); };
  // Left alone, it changes by itself now and then.
  if (!calm) setInterval(() => { if (Date.now() - last > 6000 && hero.seen && !document.hidden && !hero.held && !$('view-home').hidden) { last = Date.now(); next(); } }, 1000);
  stage = new Stage($('clay'), { files: '.', still: calm }); stage.controls(); window.thumbclay = stage; shown.light = null; paint();
  $('clay').addEventListener('pointerdown', () => $('tip').classList.add('off'), { once: true });
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); small('democlay', 'donut', ['donut', 'pizza', 'coffee', 'cupcake']); } }, { rootMargin: '300px' }); io.observe($('demo3d')); route(false);
} catch (e) { console.warn(e); $('tip').textContent = 'The live 3D view needs WebGL 2, which this browser does not offer.'; $('lump').innerHTML = el('robot', 'motion="idle" press size="380" style="position:absolute;left:50%;top:50%;translate:-50% -50%"'); $('hint').hidden = true; ['png', 'glb'].forEach((i) => { $(i).disabled = true; }); }
