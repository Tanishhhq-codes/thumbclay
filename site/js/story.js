// A day inside your app: one robot, five moments, on a clay floor you can press.
const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const skies = { morning: '#3d4a78', day: '#2f4066', evening: '#4d3358', night: '#1b1a36' };
const part = (h) => (h >= 6 && h < 11 ? 'morning' : h >= 11 && h < 17 ? 'day' : h >= 17 && h < 23 ? 'evening' : 'night');

// The floor: soft clay lumps lit from one side. The pointer presses thumbprints that slowly heal.
function ground(canvas, tint) {
  const gl = canvas.getContext('webgl', { antialias: false }); if (!gl) return () => {};
  const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const p = gl.createProgram();
  gl.attachShader(p, shader(gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position=vec4(a,0.,1.); }'));
  gl.attachShader(p, shader(gl.FRAGMENT_SHADER, `precision mediump float;
    uniform vec2 size; uniform float time; uniform vec3 tint; uniform vec3 dent[8];
    float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y); }
    float height(vec2 q){ float h=noise(q*2.2+time*.03)*.5+noise(q*6.)*.08;
      for(int i=0;i<8;i++){ vec2 d=q-dent[i].xy; float l=length(d*vec2(1.,.8)); h-=dent[i].z*smoothstep(.11,.0,l)*(.16+.008*sin(l*260.)); }
      return h; }
    void main(){ vec2 q=gl_FragCoord.xy/size.y; vec2 e=vec2(.004,0.); float h=height(q);
      vec3 n=normalize(vec3(h-height(q+e.xy),h-height(q+e.yx),.028));
      float lit=dot(n,normalize(vec3(-.55,.6,.6)))-.6;
      float fade=smoothstep(1.,.15,gl_FragCoord.y/size.y);
      gl_FragColor=vec4(tint+lit*(.1+.24*fade),1.); }`));
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return () => {};
  gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const u = (n) => gl.getUniformLocation(p, n), dents = new Float32Array(24); let next = 0, seen = true, last = 0, lastX = 0, lastY = 0;
  let colour = tint(); const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const press = (x, y) => { const b = canvas.getBoundingClientRect(); dents.set([(x - b.left) / b.height, (b.bottom - y) / b.height, 1], next * 3); next = (next + 1) % 8; wake(); };
  addEventListener('pointermove', (e) => { if (!calm && seen && Math.hypot(e.clientX - lastX, e.clientY - lastY) > 90) { lastX = e.clientX; lastY = e.clientY; press(lastX, lastY); } }, { passive: true });
  addEventListener('pointerdown', (e) => { if (seen) press(e.clientX, e.clientY); }, { passive: true });
  let on = false;
  const draw = (t) => {
    if (!seen || document.hidden) { on = false; return; }
    if (t - last > 33) {
      const dt = Math.min(.1, (t - last) / 1000); last = t;
      // A small picture stretched over the screen: soft clay needs few pixels.
      const w = Math.max(1, Math.round(canvas.clientWidth * .6)), h = Math.max(1, Math.round(canvas.clientHeight * .6)); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
      for (let i = 2; i < 24; i += 3) dents[i] = Math.max(0, dents[i] - dt * .22);
      gl.uniform2f(u('size'), w, h); gl.uniform1f(u('time'), calm ? 0 : t / 1000); gl.uniform3fv(u('tint'), rgb(colour)); gl.uniform3fv(u('dent'), dents); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    if (calm) { on = false; return; }
    requestAnimationFrame(draw);
  };
  const wake = () => { if (!on) { on = true; requestAnimationFrame(draw); } };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }).observe(canvas.parentElement);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  wake();
  return (hex) => { colour = hex; wake(); };
}

export async function story({ copy, loadStage }) {
  const day = $('home'), now = part(new Date().getHours());
  const paint = ground($('ground'), () => skies[now]);
  const sky = (k) => { day.style.setProperty('--sky', skies[k]); paint(skies[k]); };
  sky(now);
  let robot = null, mood;
  const feel = (m, stop = false) => { mood = m; document.querySelectorAll('[data-feel]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.feel === (m ?? ''))); if (!robot) return; robot.stopMotion = stop; robot.mood = m; robot.felt = null; robot.wake(); };

  // Each moment sets the sky and the robot, then brings its words in one after another.
  const moments = { hero: [now, undefined], wake: ['morning', undefined], work: ['day', 'loading'], break: ['day', 'error'], ship: ['evening', 'success'], sleep: ['night', 'sleeping'] };
  const scenes = [...day.querySelectorAll('.scene')];
  scenes.forEach((s) => [...s.children].forEach((c, i) => c.style.setProperty('--d', i)));
  const enter = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) e.target.classList.add('in'); }), { threshold: .15 });
  let current = 'hero';
  const middle = new IntersectionObserver((list) => list.forEach((e) => { if (!e.isIntersecting) return; const k = e.target.dataset.moment; if (k === current) return; current = k; sky(moments[k][0]); feel(moments[k][1], k === 'sleep'); }), { rootMargin: '-50% 0px -49% 0px' });
  scenes.forEach((s) => { enter.observe(s); middle.observe(s); });
  new IntersectionObserver(([e]) => document.body.classList.toggle('at-day', e.isIntersecting), { rootMargin: '0px 0px -95% 0px' }).observe(day);

  day.addEventListener('click', (e) => { const b = e.target.closest('[data-feel]'); if (b) feel(b.dataset.feel || undefined); });
  $('install').onclick = $('install2').onclick = () => copy('npm i thumbclay', 'Install command copied');

  // 11:00, a task that runs and finishes.
  let saving;
  $('save').onclick = () => { clearTimeout(saving); $('loader').hidden = false; $('saved').textContent = 'Saving'; feel('loading'); saving = setTimeout(() => { $('loader').hidden = true; $('saved').textContent = 'Saved'; feel('success'); }, 2200); };
  // 14:00, losing the network and getting it back.
  $('offline').onclick = () => { const off = $('offline').getAttribute('aria-pressed') !== 'true'; $('offline').setAttribute('aria-pressed', off); $('offline').textContent = off ? 'Go back online' : 'Go offline'; $('net').textContent = off ? 'You are offline. Check your connection.' : 'Back online.'; feel(off ? 'sleeping' : 'success'); };
  // 18:00, an envelope reshapes into a star.
  let sent = false;
  $('send').onclick = () => {
    const lump = $('lump'), img = lump.querySelector('img'); if (lump.classList.contains('tc-lump-ball')) return;
    lump.classList.add('tc-lump-ball');
    setTimeout(() => { sent = !sent; img.src = `img/press/${sent ? 'star' : 'envelope'}.webp`; lump.className = 'tc-lump tc-lump-out'; $('send').textContent = sent ? 'Start again' : 'Send it'; if (sent) { $('burst').innerHTML = Array.from({ length: 12 }, (_, i) => `<i style="--x:${Math.round(Math.cos(i * Math.PI / 6) * 70)}px;--y:${Math.round(Math.sin(i * Math.PI / 6) * 70)}px;background:${['#e07f62', '#f0b84e', '#9cc09a', '#b9a3dc'][i % 4]}"></i>`).join(''); feel('success'); } }, 320);
  };

  // The corner buddy appears after the first screen and dozes when nothing happens.
  const buddy = $('buddy'); let idle;
  const stir = () => { buddy.querySelector('span').className = 'tc'; clearTimeout(idle); idle = setTimeout(() => { buddy.querySelector('span').className = 'tc tc-mood-sleeping'; }, 8000); };
  ['pointermove', 'pointerdown', 'keydown', 'scroll'].forEach((e) => addEventListener(e, stir, { passive: true })); stir();
  const inView = new Set();
  const hide = new IntersectionObserver((list) => { list.forEach((e) => inView[e.isIntersecting ? 'add' : 'delete'](e.target)); buddy.hidden = inView.size > 0; });
  hide.observe(scenes[0]); hide.observe(document.querySelector('footer'));

  const Stage = await loadStage();
  robot = new Stage($('heroclay'), { files: '.', zoom: 1.2, pitch: 10, follow: true, motion: 'idle', still: calm });
  robot.controls(); window.hero = robot;
  await robot.set({ name: 'robot' });
  const reveal = () => { if (!robot.n) return requestAnimationFrame(reveal); $('herostill').classList.add('gone'); };
  reveal();
  if (mood) feel(mood);
}
