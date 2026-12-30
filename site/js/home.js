// The home page: the heap, the crowd, the ready-made parts and the letters at the end.
import { pile } from './pile.js';
const $ = (id) => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

export async function home({ copy, objects, loadStage }) {
  const small = () => innerWidth < 820, component = (n) => objects.find((o) => o.name === n).component;
  $('install').onclick = $('install2').onclick = () => copy('npm i thumbclay', 'Install command copied');

  // The heap. Tapping a thing turns the big clay into it.
  let big = null, want = null;
  const grow = (name) => { want = name; $('bigcode').textContent = `<${component(name)} />`; $('heroclay').setAttribute('aria-label', `A big clay ${name}. Press it to dent it, drag to turn it.`); if (big) big.become({ name }); };
  const heap = ['donut', 'mushroom', 'star', 'camera', 'heart', 'cactus', 'computer', 'gear', 'cupcake', 'rainbow', 'rocket', 'cloud', 'flower', 'gamepad', 'pizza', 'lock', 'bug', 'moon', 'coffee', 'chat', 'plant', 'headphones', 'icecream', 'database', 'envelope', 'bulb', 'knot', 'pencil'];
  pile($('pile'), { names: small() ? heap.slice(0, 9) : heap, size: () => (small() ? 70 : Math.max(112, Math.min(168, innerWidth * .103))), tap: grow,
    block: () => { const w = $('big').offsetWidth; return { x: $('pile').clientWidth / 2, y: $('pile').clientHeight - w * .36, r: w * (small() ? .36 : .33) }; } });

  // The crowd. It runs through the moods until someone picks one.
  const says = { loading: ['loading', 'loading'], success: ['shipped', 'success'], error: ['broken', 'error'], sleeping: ['asleep', 'sleeping'] };
  let mood = 'loading', picked = false, inView = false;
  const feel = (m) => { mood = m; const w = $('moodword'); w.textContent = says[m][0] + '.'; w.classList.remove('swap'); void w.offsetWidth; w.classList.add('swap'); $('moodcode').textContent = `<Robot mood="${m}" />`; $('crowd').querySelectorAll('thumb-clay').forEach((e) => e.setAttribute('mood', m)); $('moods').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.mood === m)); };
  $('moods').addEventListener('click', (e) => { const b = e.target.closest('[data-mood]'); if (b) { picked = true; feel(b.dataset.mood); } });
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView) $('crowd').classList.add('in'); }, { threshold: .15 }).observe($('crowd'));
  if (!calm) setInterval(() => { if (inView && !picked && !document.hidden) { const k = Object.keys(says); feel(k[(k.indexOf(mood) + 1) % k.length]); } }, 3200);

  // Ready-made parts.
  let sent = false;
  $('send').onclick = () => { const l = $('lump'); if (l.classList.contains('tc-lump-ball')) return; l.classList.add('tc-lump-ball'); setTimeout(() => { sent = !sent; l.querySelector('img').src = `img/press/${sent ? 'star' : 'envelope'}.webp`; l.className = 'tc-lump tc-lump-out'; $('send').textContent = sent ? 'Again' : 'Send'; }, 320); };
  let nap; const bud = $('budpic'); const stir = () => { bud.removeAttribute('mood'); $('budsays').textContent = 'Awake, because you moved.'; clearTimeout(nap); nap = setTimeout(() => { bud.setAttribute('mood', 'sleeping'); $('budsays').textContent = 'Asleep. Move to wake it.'; }, 3000); };
  ['pointermove', 'pointerdown', 'keydown', 'scroll'].forEach((e) => addEventListener(e, stir, { passive: true })); stir();

  // Things land on the wordmark: the floor is the top of its short letters.
  pile($('landing'), { names: small() ? ['robot', 'donut', 'star', 'cactus', 'heart', 'mushroom'] : ['robot', 'donut', 'star', 'cactus', 'heart', 'mushroom', 'computer', 'flower', 'rocket', 'cupcake'], size: () => Math.max(74, innerWidth * .105), floor: () => $('word').offsetTop + $('word').offsetHeight * .3 });

  const Stage = await loadStage();
  big = new Stage($('heroclay'), { files: '.', zoom: 1.2, pitch: 10, follow: true, motion: 'idle', still: calm }); big.controls();
  await big.set({ name: want ?? 'robot' });
  const reveal = () => { if (!big.n) return requestAnimationFrame(reveal); $('herostill').classList.add('gone'); }; reveal();
}
