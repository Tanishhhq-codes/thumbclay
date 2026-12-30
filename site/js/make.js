// Type a name: the keys press a ball of clay, and when you stop it unfolds into that name's own character.
import { Stage, addObject } from '../thumbclay/stage.js';
import { sculpt } from './mascot.js';
const $ = (id) => document.getElementById(id), input = $('name'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let noteT; const say = (t) => { $('note').textContent = t; $('note').classList.add('on'); clearTimeout(noteT); noteT = setTimeout(() => $('note').classList.remove('on'), 2400); };
const read = () => { try { const [n, t] = location.hash.slice(1).split('~'); return [decodeURIComponent(n).slice(0, 18), Math.max(0, +t || 0)]; } catch { return ['', 0]; } };
let [name, turn] = read(), now = null, stage; if (!name) name = 'Pebble'; input.value = name;
const fit = () => input.style.setProperty('--fit', `${Math.min(innerWidth < 820 ? 20 : 13, 150 / Math.max(6, input.value.length || 11))}vw`);

const show = () => {
  const m = sculpt(name, turn); addObject(m.info, m.parts, '.'); now = m;
  // The room takes a pale tint of the character, so it always stands out from it.
  const c = m.colors.body.match(/\w\w/g).map((h) => parseInt(h, 16)); document.body.style.setProperty('--field', c.every((v) => v > 200) ? '#e6b7a6' : `rgb(${c.map((v) => Math.round(v * .42 + 255 * .58)).join(' ')})`);
  const look = { name: m.info.name, colors: m.colors }; try { history.replaceState(null, '', `#${encodeURIComponent(name)}${turn ? `~${turn}` : ''}`); } catch { /* the frame does not allow it */ } document.title = `${name}, a clay mascot`;
  return stage.become(look);
};
const feel = (mood) => { stage.mood = mood || undefined; stage.felt = null; stage.wake(); $('states').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.mood === (mood || ''))); };

let wait;
input.addEventListener('input', () => {
  fit(); clearTimeout(wait); turn = 0;
  if (!calm) { stage.mood = undefined; stage.ball.to = 1; // a thumb for every key
    const a = Math.random() * 2 - 1, u = Math.random() * .9 - .2, t = stage.touch, yaw = -stage.yaw * Math.PI / 180, x = Math.sin(yaw + a) * Math.cos(u), y = Math.sin(u), z = Math.cos(yaw + a) * Math.cos(u);
    t.uAt.value.set(x * .82, .86 + y * .82, z * .82); t.uDir.value.set(-x, -y, -z); stage.dent.x = .3; stage.pop.v = -2.2; stage.wake(); }
  wait = setTimeout(() => { const n = input.value.trim(); if (n) { name = n; feel(''); show(); } }, 520);
});
$('form').addEventListener('submit', (e) => { e.preventDefault(); input.blur(); });
$('again').onclick = () => { turn++; feel(''); show(); };
$('states').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) feel(b.dataset.mood); });
$('link').onclick = async () => { try { await navigator.clipboard.writeText(location.href); say('Link copied'); } catch { say('Your browser blocked copying'); } };
const save = (id, make, ext) => { $(id).onclick = async () => { const b = $(id); b.disabled = true; try { const a = document.createElement('a'); a.href = URL.createObjectURL(await make()); a.download = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'mascot'}.${ext}`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); say('Saved'); } catch (e) { console.warn(e); say('That file was not saved'); } b.disabled = false; }; };
save('png', () => stage.png({ size: 1600, crop: true }), 'png'); save('glb', () => stage.glb(), 'glb');
addEventListener('hashchange', () => { [name, turn] = read(); if (name) { input.value = name; fit(); show(); } }); addEventListener('resize', fit); fit();
try { stage = new Stage($('clay'), { files: '.', yaw: -14, pitch: 8, zoom: 1.35, follow: true, motion: 'idle', still: calm }); stage.controls(); window.mascot = stage; await show(); } catch (e) { console.warn(e); say('This needs WebGL 2, which this browser does not offer.'); }
