// The scene builder: drag objects about, then save a sharp PNG or copy the code.
import { scenes } from '../thumbclay/scenes.js';

const RATIOS = [['wide', 16 / 9, 'Wide'], ['card', 1.6, 'Card'], ['square', 1, 'Square'], ['tall', 4 / 5, 'Tall']];
const COLORS = ['#d9cdee', '#c5d8ea', '#c9dac2', '#f6e3b4', '#e9a78f', '#f7f1e5', '#46365c', 'transparent'];
const $ = (id) => document.getElementById(id), clamp = (n, a, b) => Math.min(b, Math.max(a, n)), round = (n) => Math.round(n * 10) / 10;

export function sceneBuilder({ objects, palettes, pic, open, say, copy }) {
  const board = $('board'), known = new Set(objects.map((o) => o.name));
  let items = [], background = '', ratio = 'card', palette = 'press', sel = -1;
  const ratioOf = () => RATIOS.find((r) => r[0] === ratio)[1];

  function draw() {
    board.style.background = background === 'transparent' ? '' : background; board.classList.toggle('clear', background === 'transparent'); board.style.aspectRatio = ratioOf(); board.style.setProperty('--r', ratioOf());
    board.replaceChildren(...items.map((it, i) => {
      const b = document.createElement('button'), img = new Image(); b.type = 'button'; b.dataset.i = i; b.setAttribute('aria-label', `${it.name}. Arrow keys move it, plus and minus resize it, delete removes it.`); b.setAttribute('aria-pressed', i === sel);
      Object.assign(b.style, { left: `${it.x}%`, top: `${it.y}%`, width: `${it.size}%` }); img.src = pic(palette, `${it.name}.webp`); img.alt = ''; img.draggable = false; b.append(img); return b;
    }));
    for (const id of ['sc-small', 'sc-big', 'sc-front', 'sc-drop']) $(id).disabled = !items[sel];
    for (const [box, value] of [['sc-ratio', ratio], ['sc-colors', background], ['sc-palettes', palette]]) $(box).querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === value));
  }
  const focus = () => board.querySelector(`[data-i="${sel}"]`)?.focus({ preventScroll: true });
  const use = (id) => { const s = scenes[id]; items = s.items.map((i) => ({ ...i })); background = s.background; sel = -1; draw(); };
  const size = (k) => { const it = items[sel]; if (!it) return; it.size = round(clamp(it.size * k, 6, 90)); draw(); focus(); };
  const drop = () => { if (!items[sel]) return; items.splice(sel, 1); sel = -1; draw(); };

  $('sc-presets').innerHTML = Object.entries(scenes).map(([id, s]) => `<button data-id="${id}">${s.label}</button>`).join('');
  $('sc-add').innerHTML = '<option value="">Add an object</option>' + objects.map((o) => `<option value="${o.name}">${o.label}</option>`).join('');
  $('sc-ratio').innerHTML = RATIOS.map(([id, , l]) => `<button data-id="${id}">${l}</button>`).join('');
  $('sc-colors').innerHTML = COLORS.map((c) => `<button data-id="${c}" class="${c === 'transparent' ? 'see' : ''}" style="background-color:${c}" aria-label="${c === 'transparent' ? 'Transparent' : c}"></button>`).join('');
  $('sc-palettes').innerHTML = palettes.map((p) => `<button data-id="${p.id}" aria-label="${p.label}" title="${p.label}">${[0, 1, 3, 4].map((i) => `<i style="background:${p.colors[i]}"></i>`).join('')}</button>`).join('');
  const on = (id, f) => $(id).addEventListener('click', (e) => { const b = e.target.closest('button[data-id]'); if (b) f(b.dataset.id); });
  on('sc-presets', use); on('sc-ratio', (v) => { ratio = v; draw(); }); on('sc-colors', (v) => { background = v; draw(); });
  on('sc-palettes', (v) => open(v).then(() => { palette = v; draw(); }).catch(() => say('That palette did not load')));
  $('sc-add').onchange = (e) => { const name = e.target.value; e.target.value = ''; if (!name) return; if (items.length >= 20) return say('A scene holds up to 20 objects'); items.push({ name, x: 50, y: 50, size: 24 }); sel = items.length - 1; draw(); focus(); };
  $('sc-small').onclick = () => size(1 / 1.15); $('sc-big').onclick = () => size(1.15); $('sc-drop').onclick = drop;
  $('sc-front').onclick = () => { if (!items[sel]) return; items.push(...items.splice(sel, 1)); sel = items.length - 1; draw(); focus(); };

  let drag = null;
  board.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('button[data-i]'); sel = b ? +b.dataset.i : -1;
    if (b) { const it = items[sel]; drag = { x: e.clientX, y: e.clientY, at: [it.x, it.y] }; board.setPointerCapture(e.pointerId); e.preventDefault(); }
    board.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); for (const id of ['sc-small', 'sc-big', 'sc-front', 'sc-drop']) $(id).disabled = !b; b?.focus({ preventScroll: true });
  });
  board.addEventListener('pointermove', (e) => {
    if (!drag || !items[sel]) return; const r = board.getBoundingClientRect(), it = items[sel], el = board.querySelector(`[data-i="${sel}"]`);
    it.x = round(clamp(drag.at[0] + (e.clientX - drag.x) / r.width * 100, 0, 100)); it.y = round(clamp(drag.at[1] + (e.clientY - drag.y) / r.height * 100, 0, 100)); Object.assign(el.style, { left: `${it.x}%`, top: `${it.y}%` });
  });
  const stop = () => { drag = null; }; board.addEventListener('pointerup', stop); board.addEventListener('pointercancel', stop);
  board.addEventListener('keydown', (e) => {
    const b = e.target.closest('button[data-i]'); if (!b) return; sel = +b.dataset.i; const it = items[sel], move = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key];
    if (move) { it.x = clamp(it.x + move[0], 0, 100); it.y = clamp(it.y + move[1], 0, 100); draw(); focus(); } else if (e.key === '+' || e.key === '=') size(1.15); else if (e.key === '-') size(1 / 1.15); else if (e.key === 'Delete' || e.key === 'Backspace') drop(); else return;
    e.preventDefault();
  });

  // ---------- code, link and picture
  const code = () => `import { ClayScene } from "thumbclay";\n\n<ClayScene\n  ratio={${ratio === 'wide' ? '16 / 9' : ratio === 'tall' ? '4 / 5' : ratioOf()}}\n  background="${background}"${palette === 'press' ? '' : `\n  palette="${palette}"`}\n  items={[\n${items.map((i) => `    { name: "${i.name}", x: ${i.x}, y: ${i.y}, size: ${i.size} },`).join('\n')}\n  ]}\n/>`;
  const link = () => 'scene=' + [ratio, palette, background.replace('#', ''), ...items.map((i) => [i.name, i.x, i.y, i.size].join('_'))].join('~');
  function load(text) {
    const [r, p, c, ...list] = text.split('~'), bg = c === 'transparent' ? c : `#${c}`;
    if (!RATIOS.some((x) => x[0] === r) || !palettes.some((x) => x.id === p) || !COLORS.includes(bg)) return false;
    const next = list.slice(0, 20).map((s) => { const [name, x, y, z] = s.split('_'); return { name, x: clamp(+x || 0, 0, 100), y: clamp(+y || 0, 0, 100), size: clamp(+z || 24, 6, 90) }; }).filter((i) => known.has(i.name));
    open(p).then(() => { ratio = r; palette = p; background = bg; items = next; sel = -1; draw(); }); return true;
  }
  $('sc-code').onclick = () => copy(code(), 'Code copied');
  $('sc-link').onclick = () => copy(`${location.origin}${location.pathname}#${link()}`, 'Link to this scene copied');

  // Each object is photographed again, large, the same way the library pictures were made.
  async function sprites(names) {
    const { Stage } = await import('../thumbclay/stage.js'), box = document.createElement('div'), canvas = document.createElement('canvas'), out = {};
    box.style.cssText = 'position:fixed;left:-9999px;top:0;width:440px;height:440px'; box.append(canvas); document.body.append(box);
    const s = new Stage(canvas, { files: '.', still: true, zoom: 1.35, pitch: 14 }); s.max = 0;
    const YAW = { terminal: -20, pizza: -20, heart: -18, star: -18 };
    try {
      for (const name of names) {
        s.yaw = s.toYaw = YAW[name] ?? -28; await s.set({ name, palette }); s.ball.x = 0; s.second(false);
        const shot = await createImageBitmap(await s.png({ size: 1024, samples: 16, square: true, shadow: false })), c = document.createElement('canvas'); c.width = shot.width; c.height = shot.height;
        const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(shot, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; let l = c.width, r = 0, t = c.height, b = 0;
        for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) if (d[(j * c.width + i) * 4 + 3] > 6) { l = Math.min(l, i); r = Math.max(r, i); t = Math.min(t, j); b = Math.max(b, j); }
        const w = r - l + 1, h = b - t + 1, k = Math.min(0.9 * 1024 / w, 0.88 * 1024 / h), f = document.createElement('canvas'); f.width = f.height = 1024;
        f.getContext('2d').drawImage(c, l, t, w, h, (1024 - w * k) / 2, 1024 * 0.94 - h * k, w * k, h * k); out[name] = f;
      }
    } finally { s.dispose(); box.remove(); }
    return out;
  }
  $('sc-png').onclick = async () => {
    const button = $('sc-png'); if (!items.length) return say('Add an object first'); button.disabled = true; button.textContent = 'Rendering';
    try {
      const art = await sprites([...new Set(items.map((i) => i.name))]), c = document.createElement('canvas'), W = 2400, H = Math.round(W / ratioOf()), x = c.getContext('2d'); c.width = W; c.height = H;
      if (background !== 'transparent') { x.fillStyle = background; x.fillRect(0, 0, W, H); }
      for (const i of items) {
        const s = i.size / 100 * W, left = i.x / 100 * W - s / 2, top = i.y / 100 * H - s / 2;
        x.save(); x.translate(left + s / 2, top + s * 0.935); x.scale(s * 0.32, s * 0.055); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, '#2d1b4659'); g.addColorStop(1, '#2d1b4600'); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore();
        x.drawImage(art[i.name], left, top, s, s);
      }
      const blob = await new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('empty'))), 'image/png')), a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'thumbclay-scene.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); say(`Scene saved, ${W} by ${H}`);
    } catch (e) { console.warn(e); say('The picture was not saved. It needs WebGL 2.'); }
    button.disabled = false; button.textContent = 'Save PNG';
  };

  use('desk');
  return { load };
}
