// Clay things that fall, stack and can be thrown. Each one is a circle; that is enough for a believable heap.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function pile(box, { names, size, floor = () => box.clientHeight, block = () => null, tap }) {
  let W = 0, H = 0, on = false, seen = false, last = 0, quiet = 0, held = null;
  const things = names.map((name, i) => {
    const el = document.createElement('button'); el.type = 'button'; el.tabIndex = -1; el.innerHTML = `<img src="img/press/${name}.webp" alt="" draggable="false">`; box.append(el);
    return { name, el, i, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, r: 1, s: 1 };
  });
  const place = () => {
    const first = !W; W = box.clientWidth; H = floor(); if (!W) return;
    things.forEach((t) => { t.s = size() * (.84 + ((t.i * 7) % 5) * .08); t.r = t.s * .41; t.el.style.width = t.el.style.height = `${t.s}px`; t.x = first ? W * (((t.i * .618) % 1) * .9 + .05) : Math.min(t.x, W - t.r); if (first) { t.y = -t.s * (1 + t.i * .55); t.a = ((t.i * 37) % 50 - 25) / 60; } else t.y = Math.min(t.y, H - t.r); });
    if (first && calm) { for (let i = 0; i < 900; i++) step(1 / 60); draw(); }
    wake();
  };
  const step = (dt) => {
    const n = 4, h = dt / n, b = block();
    for (let k = 0; k < n; k++) {
      for (const t of things) {
        if (t === held) { t.vx = (t.tx - t.x) * 14; t.vy = (t.ty - t.y) * 14; } else t.vy += 2600 * h;
        t.vx *= 1 - .5 * h; t.x += t.vx * h; t.y += t.vy * h;
        // Things lean as they roll but come back upright, so the light on them stays right.
        t.va += (-Math.sin(t.a) * 26 + t.vx * .012) * h; t.va *= 1 - 3.5 * h; t.a += t.va * h;
        if (t.y > H - t.r) { t.y = H - t.r; if (t.vy > 0) t.vy *= -.22; t.vx *= 1 - 5 * h; }
        if (t.x < t.r) { t.x = t.r; t.vx = Math.abs(t.vx) * .4; } else if (t.x > W - t.r) { t.x = W - t.r; t.vx = -Math.abs(t.vx) * .4; }
        if (b && t !== held) { const dx = t.x - b.x, dy = t.y - b.y, d = Math.hypot(dx, dy) || 1, o = b.r + t.r - d; if (o > 0) { const nx = Math.abs(dx) < 2 ? (t.i % 2 ? .2 : -.2) : dx / d, ny = dy / d, v = t.vx * nx + t.vy * ny; t.x += nx * o; t.y += ny * o; if (v < 0) { t.vx -= 1.2 * v * nx; t.vy -= 1.2 * v * ny; } } }
      }
      for (let i = 0; i < things.length; i++) for (let j = i + 1; j < things.length; j++) {
        const p = things[i], q = things[j], dx = q.x - p.x, dy = q.y - p.y, m = p.r + q.r; if (Math.abs(dx) > m || Math.abs(dy) > m) continue;
        const d = Math.hypot(dx, dy) || 1, o = m - d; if (o <= 0) continue;
        const nx = dx / d, ny = dy / d, a = p === held ? 0 : q === held ? 1 : .5, v = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
        p.x -= nx * o * a * .8; p.y -= ny * o * a * .8; q.x += nx * o * (1 - a) * .8; q.y += ny * o * (1 - a) * .8;
        if (v < 0) { const f = v * 1.15; p.vx += f * nx * a; p.vy += f * ny * a; q.vx -= f * nx * (1 - a); q.vy -= f * ny * (1 - a); }
      }
    }
  };
  const draw = () => { for (const t of things) t.el.style.transform = `translate3d(${(t.x - t.s / 2).toFixed(1)}px,${(t.y - t.s / 2).toFixed(1)}px,0) rotate(${t.a.toFixed(3)}rad)`; };
  const tick = (now) => {
    if (!seen || document.hidden) { on = false; return; }
    const dt = Math.min(.032, (now - last) / 1000 || .016); last = now; const was = things.map((t) => t.x + t.y * 3); step(dt); draw();
    quiet = held || things.some((t, i) => Math.abs(t.x + t.y * 3 - was[i]) > .25) ? 0 : quiet + 1;
    if (quiet > 40) { on = false; things.forEach((t) => { t.vx = t.vy = 0; }); return; }
    requestAnimationFrame(tick);
  };
  const wake = () => { quiet = 0; if (!on && seen) { on = true; last = performance.now(); requestAnimationFrame(tick); } };

  let startX = 0, startY = 0, startT = 0;
  const at = (e) => { const b = box.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  box.addEventListener('pointerdown', (e) => { const t = things.find((x) => x.el === e.target.closest('button')); if (!t) return; [t.tx, t.ty] = at(e); held = t; startX = e.clientX; startY = e.clientY; startT = e.timeStamp; t.el.setPointerCapture(e.pointerId); t.el.style.zIndex = 2; wake(); });
  box.addEventListener('pointermove', (e) => { if (held) { [held.tx, held.ty] = at(e); held.ty = Math.min(held.ty, H - held.r); wake(); } });
  const drop = (e) => { if (!held) return; const t = held; held = null; t.el.style.zIndex = ''; t.vx = Math.max(-1800, Math.min(1800, t.vx)); t.vy = Math.max(-1800, Math.min(1800, t.vy)); if (e.type === 'pointerup' && Math.hypot(e.clientX - startX, e.clientY - startY) < 8 && e.timeStamp - startT < 500) { if (!calm) t.vy = -720; tap?.(t.name); } wake(); };
  box.addEventListener('pointerup', drop); box.addEventListener('pointercancel', drop);
  // Scrolling shakes the heap a little.
  let y = scrollY; addEventListener('scroll', () => { const d = scrollY - y; y = scrollY; if (calm || !seen || Math.abs(d) < 6 || Math.abs(d) > 400) return; for (const t of things) if (t.y > H * .2) { t.vy -= Math.min(90, Math.abs(d) * 1.6) * (.4 + (t.i % 4) * .2); t.vx += ((t.i % 3) - 1) * 12; } wake(); }, { passive: true });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { if (!W) place(); wake(); } }).observe(box.parentElement);
  new ResizeObserver(() => { if (W && box.clientWidth) place(); }).observe(box);
}
