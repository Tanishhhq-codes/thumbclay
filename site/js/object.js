// The page for one object. It reads fine without this; the script adds live 3D, palettes and copying.
const $ = (id) => document.getElementById(id), { name, component } = document.body.dataset;
let timer; const say = (t) => { $('note').textContent = t; $('note').classList.add('on'); clearTimeout(timer); timer = setTimeout(() => $('note').classList.remove('on'), 2400); };
const copy = async (t, ok) => { try { await navigator.clipboard.writeText(t); say(ok); } catch { say('Your browser blocked copying'); } };
document.querySelector('main').addEventListener('click', (e) => { const b = e.target.closest('.box button'); if (b) copy(b.parentElement.querySelector('code').textContent, 'Copied'); });

let stage = null;
const picture = (p) => `https://cdn.jsdelivr.net/npm/thumbclay/img/${p}/${name}.webp`;
function use(palette, remember) {
  const extra = palette === 'press' ? '' : ` palette="${palette}"`;
  $('react').textContent = `npm i thumbclay\n\nimport { ${component} } from "thumbclay";\nimport "thumbclay/styles.css";\n\n<${component}${extra} size={96} motion="idle" />`;
  $('live').textContent = `npm i thumbclay three\n\nimport { Clay3D } from "thumbclay/3d";\n\n<Clay3D name="${name}"${extra} size={320} />`;
  $('html').textContent = `<img src="${picture(palette)}" alt="" width="96" height="96">`;
  $('still').src = picture(palette); $('picture').href = picture(palette);
  $('palettes').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === palette));
  stage?.set({ name, palette }).catch(() => say('The 3D model did not load'));
  if (remember) history.replaceState(null, '', palette === 'press' ? location.pathname : `?p=${palette}`);
}
$('palettes').addEventListener('click', (e) => { const b = e.target.closest('button[data-id]'); if (b) use(b.dataset.id, true); });
const asked = new URLSearchParams(location.search).get('p'), first = $('palettes').querySelector(`[data-id="${CSS.escape(asked ?? '')}"]`) ? asked : 'press';
if (first !== 'press') use(first, false);

$('share').onclick = async () => {
  if (navigator.share) { try { await navigator.share({ title: document.title, url: location.href }); } catch { /* they closed it */ } return; }
  copy(location.href, 'Link copied');
};

// A browser without WebGL keeps the picture.
try {
  const { Stage } = await import('/thumbclay/stage.js');
  $('clay').hidden = false;
  const s = new Stage($('clay'), { files: '', zoom: 1.2, motion: 'idle', still: matchMedia('(prefers-reduced-motion: reduce)').matches }); s.controls();
  await s.set({ name, palette: $('palettes').querySelector('[aria-pressed=true]').dataset.id }); stage = s; $('still').hidden = true;
} catch (e) { console.warn(e); $('clay').hidden = true; }
