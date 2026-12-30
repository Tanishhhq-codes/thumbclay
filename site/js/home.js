// The home page: type a name, get a mascot. Each key presses the clay; when you stop, it unfolds.
const $ = (id) => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, SITE = 'https://thumbclay.vercel.app/';

export async function home({ copy, say, give, loadStage }) {
  const input = $('appname'), room = $('home'), query = new URLSearchParams(location.search);
  let name = (query.get('app') ?? '').trim().slice(0, 18) || 'Pebble', variant = Math.max(0, Math.min(999, Math.floor(+query.get('v')) || 0)), touched = query.has('app'), hero = null, live = null, liveName = '', look = null, wait;
  const fit = () => input.style.setProperty('--fit', `${Math.min(innerWidth < 820 ? 19 : 12.5, 146 / Math.max(6, input.value.length || 8))}vw`);
  const tag = () => `<ClayMascot name=${/["{}<>\\]/.test(name) ? `{${JSON.stringify(name)}}` : `"${name}"`}${variant ? ` variant={${variant}}` : ''}`;
  const code = () => { $('usecode').textContent = `import { ClayMascot } from "thumbclay/3d";\n\n${tag()} mood="listening" size={320} />`; };
  const link = () => { const q = new URLSearchParams({ app: name }); if (variant) q.set('v', variant); return `${SITE}?${q}`; };
  const file = () => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'mascot';
  input.value = name; fit(); code();

  const [Stage, { mascot }] = await Promise.all([loadStage(), import('../thumbclay/mascot.js')]);
  const rgb = (hex) => hex.match(/\w\w/g).map((x) => parseInt(x, 16));
  // The room takes a tint of the character. A near-white one gets a warm room, so that it stands out.
  const paint = () => { const c = look.colors.body; room.style.setProperty('--tint', Math.min(...rgb(c)) > 200 ? '#d98a70' : c); };
  const show = () => { look = mascot(name, { variant, files: '.' }); paint(); code(); if (live && seenLive) dress(); return hero.become(look); };
  const settle = () => { if (touched && !room.closest('[hidden]')) try { history.replaceState(null, '', `?${link().split('?')[1]}${location.hash}`); } catch { /* the frame does not allow it */ } };
  // One thumb for one key.
  const thumb = () => {
    if (calm) return; hero.mood = undefined; hero.ball.to = 1; hero.touch.uLump.value.set(look.colors.body);
    const a = Math.random() * 2 - 1, u = Math.random() * .9 - .2, t = hero.touch, yaw = -hero.yaw * Math.PI / 180, x = Math.sin(yaw + a) * Math.cos(u), y = Math.sin(u), z = Math.cos(yaw + a) * Math.cos(u);
    t.uAt.value.set(x * .82, .86 + y * .82, z * .82); t.uDir.value.set(-x, -y, -z); hero.dent.x = .3; hero.pop.v = -2.2; hero.wake();
  };
  const typed = () => { fit(); clearTimeout(wait); variant = 0; thumb(); wait = setTimeout(() => { const n = input.value.trim(); if (!n) return; name = n; settle(); show(); }, 480); };
  const use = (n) => { touched = true; clearTimeout(wait); name = n; variant = 0; input.value = n; fit(); settle(); show(); };

  let seenLive = false;
  hero = new Stage($('heroclay'), { files: '.', yaw: -14, pitch: 8, zoom: 1.32, follow: true, motion: 'idle', still: calm }); hero.controls(); window.hero = hero;
  hero.onpress = () => { touched = true; };
  look = mascot(name, { variant, files: '.' }); paint(); await hero.set(look);
  const still = $('herostill'); const reveal = () => { if (!hero.n) return requestAnimationFrame(reveal); still.classList.add('gone'); }; if (touched) still.remove(); else reveal();

  input.addEventListener('input', () => { touched = true; typed(); });
  input.addEventListener('focus', () => { touched = true; });
  $('form').addEventListener('submit', (e) => { e.preventDefault(); input.blur(); });
  $('again').onclick = () => { touched = true; clearTimeout(wait); name = input.value.trim() || name; variant++; settle(); show(); };

  // Until someone takes over, it types a few names by itself to show what happens.
  const demo = ['Juniper', 'Otto', 'Waffle', 'Comet', 'Pebble'], pause = (ms) => new Promise((ok) => setTimeout(ok, ms)), away = () => document.hidden || scrollY > innerHeight * .5 || $('view-home').hidden;
  (async () => { if (calm) return; for (const n of demo) { await pause(4200); while (away() && !touched) await pause(600); if (touched) return; for (let i = input.value.length; i >= 0; i--) { if (touched) return; input.value = input.value.slice(0, i); fit(); thumb(); await pause(38); } for (const c of n) { if (touched) return; input.value += c; fit(); thumb(); await pause(105); } if (touched) return; name = n; show(); } })();

  // ---------- keeping it
  const card = async () => {
    const art = await createImageBitmap(await hero.png({ size: 1500, crop: true })), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1600; c.height = 900;
    const t = rgb(getComputedStyle(room).getPropertyValue('--tint').trim() || '#e07f62').map((v) => Math.round(v * .42 + 255 * .58)); x.fillStyle = `rgb(${t.join()})`; x.fillRect(0, 0, 1600, 900);
    const k = Math.min(900 / art.width, 560 / art.height); x.drawImage(art, 800 - art.width * k / 2, 846 - art.height * k, art.width * k, art.height * k);
    x.fillStyle = '#3b2c50'; x.textAlign = 'center'; let s = 200; do { x.font = `600 ${s}px Fredoka`; s -= 6; } while (x.measureText(name).width > 1420); x.fillText(name, 800, 218); x.font = '500 30px Onest'; x.textAlign = 'left'; x.fillText('thumbclay.vercel.app', 56, 850);
    return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('empty image'))), 'image/png'));
  };
  const busy = (id, f) => { $(id).onclick = async () => { touched = true; const b = $(id); b.disabled = true; try { await f(); } catch (e) { console.warn(e); say('That did not work. Try again.'); } b.disabled = false; }; };
  busy('m-card', async () => { await give(await card(), `${file()}-mascot.png`); say('Picture saved'); });
  busy('m-glb', async () => { await give(await hero.glb(), `${file()}.glb`); say('3D file saved'); });
  busy('m-post', async () => {
    // X cannot take a picture from a link, so it goes to the clipboard, ready to paste.
    let ready = false; try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': card() })]); ready = true; } catch { await give(await card(), `${file()}-mascot.png`); }
    say(ready ? 'Picture copied. Paste it into your post.' : 'Picture saved. Add it to your post.'); await new Promise((r) => setTimeout(r, 900));
    const to = `https://x.com/intent/post?${new URLSearchParams({ text: `Meet ${name}, my app's clay mascot. Type yours:`, url: link() })}`; if (!window.open(to, '_blank')) say('Your browser blocked the new tab. Open X and paste.');
  });
  $('m-link').onclick = () => { touched = true; copy(link(), 'Link copied'); };
  $('install').onclick = () => copy('npm i thumbclay three', 'Copied'); $('usecopy').onclick = () => copy($('usecode').textContent, 'Copied');

  // ---------- the wall of names
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { $('names').classList.add('in'); o.disconnect(); } }, { threshold: .1 }).observe($('names'));
  $('names').addEventListener('click', (e) => { const b = e.target.closest('[data-name]'); if (b) { scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); use(b.dataset.name); } });

  // ---------- the conversation, on a loop until someone picks a mood
  const steps = [['listening', 2600], ['thinking', 2600], ['talking', 3200], ['success', 2400]]; let step = 0, picked = false, turn = 0;
  const feel = (m) => { if (live) { live.mood = m; live.felt = null; live.wake(); } $('moods').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.mood === m)); $('talk').querySelectorAll('li').forEach((l) => l.classList.toggle('on', l.dataset.at === m)); };
  const dress = () => { if (liveName !== look.name) { liveName = look.name; live.become(look); } };
  const next = () => { clearTimeout(turn); if (!seenLive || picked) return; feel(steps[step][0]); turn = setTimeout(() => { step = (step + 1) % steps.length; next(); }, steps[step][1]); };
  feel('listening');
  new IntersectionObserver(([e]) => { seenLive = e.isIntersecting; if (!seenLive) return clearTimeout(turn); if (!live) { live = new Stage($('liveclay'), { files: '.', yaw: -26, pitch: 8, zoom: 1.12, follow: true, motion: 'idle', still: calm }); live.controls(); } dress(); if (calm) feel($('moods').querySelector('[aria-pressed=true]').dataset.mood); else next(); }, { threshold: .25 }).observe($('live'));
  $('moods').addEventListener('click', (e) => { const b = e.target.closest('[data-mood]'); if (b) { picked = true; clearTimeout(turn); feel(b.dataset.mood); } });
  addEventListener('resize', fit);
}
