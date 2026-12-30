// A clay character from a name. The same name always gives the same one.
// Bodies are smooth blends of simple shapes, turned into a surface, so arms and ears grow out of the body like real clay.
import * as THREE from 'three';
import { addObject, dropObject, type Look } from './stage.js';
import type { ObjectInfo } from './types.js';

type Shape = (x: number, y: number, z: number) => number;
type P3 = [number, number, number];
type Box = [number, number, number, number, number, number];

const { hypot, min, max, abs, sin, cos, PI } = Math;
const blend = (a: number, b: number, k: number) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; };
const cut = (a: number, b: number, k: number) => -blend(-a, b, k);
const ball = (x: number, y: number, z: number, r: number, sx = 1, sy = 1, sz = 1): Shape => (p, q, s) => { const a = (p - x) / sx, b = (q - y) / sy, c = (s - z) / sz; return (hypot(a, b, c) - r) * min(sx, sy, sz); };
const rod = (a: P3, b: P3, r1: number, r2 = r1): Shape => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = d[0] ** 2 + d[1] ** 2 + d[2] ** 2; return (x, y, z) => { const t = max(0, min(1, ((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / l)); return hypot(x - a[0] - d[0] * t, y - a[1] - d[1] * t, z - a[2] - d[2] * t) - (r1 + (r2 - r1) * t); }; };
const brick = (y: number, w: number, h: number, d: number, r: number): Shape => (px, py, pz) => { const a = abs(px) - w + r, b = abs(py - y) - h + r, c = abs(pz) - d + r; return hypot(max(a, 0), max(b, 0), max(c, 0)) + min(max(a, b, c), 0) - r; };
const join = (k: number, ...f: Shape[]): Shape => (x, y, z) => { let d = f[0](x, y, z); for (let i = 1; i < f.length; i++) d = blend(d, f[i](x, y, z), k); return d; };
const pair = (f: Shape): Shape => (x, y, z) => f(abs(x), y, z);

// Each body says how it is shaped, how high it is, and where a face sits.
interface Body { f: Shape; top: number; face: number; wide: number; arm: [number, number]; legless?: boolean }
const bodies: Record<string, Body> = {
  egg: { f: join(.3, ball(0, .72, 0, .62, 1, 1.05, .9), ball(0, 1.0, 0, .48)), top: 1.47, face: .98, wide: .19, arm: [.55, .72] },
  gumdrop: { f: join(.35, ball(0, .5, 0, .72, 1, .72, .88), ball(0, .92, 0, .5)), top: 1.4, face: .92, wide: .18, arm: [.6, .6] },
  bean: { f: join(.3, ball(0, .55, 0, .5, 1, 1, .9), ball(.02, 1.18, 0, .46, 1, 1, .92)), top: 1.63, face: 1.2, wide: .17, arm: [.46, .74] },
  round: { f: ball(0, .74, 0, .72, 1.02, .97, .92), top: 1.42, face: .84, wide: .24, arm: [.68, .66] },
  pear: { f: join(.32, ball(0, .52, 0, .66, 1, .8, .9), ball(0, 1.13, 0, .4)), top: 1.52, face: 1.12, wide: .16, arm: [.52, .74] },
  block: { f: brick(.76, .6, .66, .48, .26), top: 1.4, face: .92, wide: .22, arm: [.6, .64] },
  ghost: { f: (x, y, z) => { const r = hypot(x, z * 1.1), a = Math.atan2(z, x), w = .56 + max(0, .5 - y) * .22 + sin(a * 6) * .045 * max(0, 1 - y * 2.2); return y > .86 ? hypot(r, y - .86) - .56 : max((r - w) * .9, .06 - y); }, top: 1.42, face: .94, wide: .19, arm: [.55, .7], legless: true },
};
// What grows on top. 'own' joins the body; the rest are separate pieces in another colour.
type Top = 'own' | 'bright' | 'dark' | 'plant' | 'accent' | 'pale';
const tops: Record<string, (t: number) => Partial<Record<Top, Shape>>> = {
  cat: (t) => ({ own: pair(rod([.3, t - .22, 0], [.42, t + .16, 0], .17, .05)) }),
  bunny: (t) => ({ own: pair(rod([.17, t - .1, 0], [.27, t + .42, -.04], .12, .11)) }),
  bear: (t) => ({ own: pair(ball(.4, t - .06, 0, .17, 1, 1, .7)) }),
  horns: (t) => ({ bright: pair(rod([.26, t - .12, 0], [.4, t + .2, .02], .105, .03)) }),
  antenna: (t) => ({ bright: ball(0, t + .32, 0, .125), dark: rod([0, t - .1, 0], [0, t + .3, 0], .035) }),
  sprout: (t) => ({ plant: join(.05, rod([0, t - .1, 0], [0, t + .16, 0], .035), ball(.17, t + .26, 0, .17, 1, .5, .55), ball(-.15, t + .23, 0, .15, 1, .5, .55)) }),
  cap: (t) => ({ accent: (x, y, z) => cut(ball(0, t - .16, 0, .56, 1.12, .82, 1.05)(x, y, z), y - t + .14, .1), pale: join(.01, ball(.02, t + .27, .16, .12, 1, .6, 1), ball(.4, t + .1, .2, .1), ball(-.36, t + .13, .24, .11), ball(-.1, t + .12, -.4, .11)) }),
  beanie: (t) => ({ accent: join(.04, (x, y, z) => cut(ball(0, t - .17, 0, .47, 1, .86, .98)(x, y, z), y - t + .1, .06), (x, y, z) => hypot(hypot(x, z) - .44, y - t + .1) - .07), pale: ball(0, t + .29, 0, .12) }),
  curl: (t) => ({ own: join(.1, rod([0, t - .1, 0], [.03, t + .13, 0], .09, .07), rod([.03, t + .13, 0], [.15, t + .19, 0], .07, .045)) }),
  crown: (t) => ({ bright: (x, y, z) => { const a = Math.atan2(z, x), h = t + .08 + .1 * cos(a * 5); return max(abs(hypot(x, z) - .29) - .05, abs(y - (h + t - .13) / 2) - (h - t + .13) / 2) * .8; } }),
};
const eyeKinds = ['dot', 'wide', 'tall', 'one'], mouths = ['smile', 'grin', 'tooth', 'tiny'], extras = ['cheeks', 'belly', 'both', 'plain'];
const looks = [
  ['#e07f62', '#f0b84e'], ['#b9a3dc', '#f0b84e'], ['#8fb8de', '#e07f62'], ['#8dbb8b', '#e58aa0'], ['#f0b84e', '#e07f62'], ['#ee9db0', '#8fb8de'],
  ['#6fb7b0', '#f0b84e'], ['#f2d79c', '#b9a3dc'], ['#8a7fd0', '#f79a72'], ['#dc6a5c', '#f2d79c'], ['#a9c86a', '#8a7fd0'], ['#f6efe2', '#e07f62'],
];
/** How many different characters there are. */
export const mascotCount = Object.keys(bodies).length * Object.keys(tops).length * eyeKinds.length * mouths.length * extras.length * looks.length;

export interface MascotTraits { body: string; top: string; eyes: string; mouth: string; extra: string; look: string[] }
/** What a name turns into, without building it. */
export function mascotTraits(name: string, variant = 0): MascotTraits {
  let h = 2166136261; for (const c of `${name.trim().toLowerCase()}#${variant}`) h = Math.imul(h ^ c.codePointAt(0)!, 16777619);
  const next = () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  const pick = <T,>(l: T[]) => l[Math.floor(next() * l.length)];
  return { body: pick(Object.keys(bodies)), top: pick(Object.keys(tops)), eyes: pick(eyeKinds), mouth: pick(mouths), extra: pick(extras), look: pick(looks) };
}

// Surface nets: one point in every cell the surface passes through, joined into quads.
function surface(f: Shape, box: Box, n: number, all: Shape = f, eye = 0) {
  const [x0, y0, z0, x1, y1, z1] = box, s = max(x1 - x0, y1 - y0, z1 - z0) / n, X = Math.ceil((x1 - x0) / s) + 1, Y = Math.ceil((y1 - y0) / s) + 1, Z = Math.ceil((z1 - z0) / s) + 1;
  const v = new Float32Array(X * Y * Z), id = (i: number, j: number, k: number) => i + X * (j + Y * k); 
  // Blocks far from the surface need only their sign, which one sample in the middle gives.
  const B = 6, far = s * B * .866 * 1.7;
  for (let c = 0; c < Z; c += B) for (let b = 0; b < Y; b += B) for (let a = 0; a < X; a += B) {
    const mid = f(x0 + (a + B / 2) * s, y0 + (b + B / 2) * s, z0 + (c + B / 2) * s), skip = Math.abs(mid) > far, k1 = min(Z, c + B), j1 = min(Y, b + B), i1 = min(X, a + B);
    for (let k = c; k < k1; k++) for (let j = b; j < j1; j++) for (let i = a; i < i1; i++) v[id(i, j, k)] = skip ? mid : f(x0 + i * s, y0 + j * s, z0 + k * s);
  }
  const at = new Int32Array(X * Y * Z).fill(-1), P: number[] = [], I: number[] = [];
  for (let k = 0; k < Z - 1; k++) for (let j = 0; j < Y - 1; j++) for (let i = 0; i < X - 1; i++) {
    let mask = 0, c = 0, px = 0, py = 0, pz = 0; const g: number[] = []; for (let q = 0; q < 8; q++) { const d = v[id(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]; g.push(d); if (d < 0) mask |= 1 << q; }
    if (!mask || mask === 255) continue;
    for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) { if (a & b) continue; const d = a | b; if ((g[a] < 0) === (g[d] < 0)) continue; const t = g[a] / (g[a] - g[d]); px += (a & 1) + (b === 1 ? t : 0); py += ((a >> 1) & 1) + (b === 2 ? t : 0); pz += (a >> 2) + (b === 4 ? t : 0); c++; }
    at[id(i, j, k)] = P.length / 3; P.push(x0 + (i + px / c) * s, y0 + (j + py / c) * s, z0 + (k + pz / c) * s);
  }
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) I.push(a, c, b, a, d, c); else I.push(a, b, c, a, c, d); };
  for (let k = 1; k < Z - 1; k++) for (let j = 1; j < Y - 1; j++) for (let i = 1; i < X - 1; i++) {
    const a = v[id(i, j, k)] < 0;
    if (a !== v[id(i + 1, j, k)] < 0) quad(at[id(i, j - 1, k - 1)], at[id(i, j, k - 1)], at[id(i, j, k)], at[id(i, j - 1, k)], !a);
    if (a !== v[id(i, j + 1, k)] < 0) quad(at[id(i - 1, j, k - 1)], at[id(i - 1, j, k)], at[id(i, j, k)], at[id(i, j, k - 1)], !a);
    if (a !== v[id(i, j, k + 1)] < 0) quad(at[id(i - 1, j - 1, k)], at[id(i, j - 1, k)], at[id(i, j, k)], at[id(i - 1, j, k)], !a);
  }
  const N = new Float32Array(P.length), C = new Float32Array(P.length), e = .004;
  for (let i = 0; i < P.length; i += 3) {
    const x = P[i], y = P[i + 1], z = P[i + 2]; let a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e); const l = hypot(a, b, c) || 1; a /= l; b /= l; c /= l; N[i] = a; N[i + 1] = b; N[i + 2] = c;
    // Creases darken where another piece, or the body itself, is close by.
    let o = 0; for (const [d, w] of [[.05, 1], [.12, .7], [.22, .4]]) o += w * max(0, d - all(x + a * d, y + b * d, z + c * d)) / d; C[i] = C[i + 1] = C[i + 2] = max(.35, 1 - o * .42);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); geo.setAttribute('normal', new THREE.BufferAttribute(N, 3)); geo.setAttribute('color', new THREE.BufferAttribute(C, 3)); geo.setAttribute('eye', new THREE.BufferAttribute(new Float32Array(P.length / 3).fill(eye), 1)); geo.setIndex(I); return geo;
}

function sculpt(name: string, variant: number) {
  const t = mascotTraits(name, variant), b = bodies[t.body], own: Shape[] = [b.f], top = tops[t.top](b.top);
  const [ax, ay] = b.arm; own.push(pair(rod([ax - .06, ay, .06], [ax + .2, ay - .2, .16], .12, .105)));
  if (!b.legless) own.push(pair(rod([.25, .24, .03], [.27, .1, .1], .17, .16)));
  if (top.own) own.push(top.own);
  const shape = join(.1, ...own), body: Shape = (x, y, z) => max(shape(x, y, z), .012 - y);
  // Where the front of the body is at a point of the face.
  const front = (x: number, y: number) => { let z = 1.2; for (let i = 0; i < 60; i++) { const d = body(x, y, z); if (d < .002) break; z -= d * .7; } return z; };
  const F = b.face, w = b.wide, pieces: Record<string, { f: Shape; box: Box; n: number; eye?: number }> = {}, put = (part: string, f: Shape, box: Box, n: number, eye?: number) => { pieces[part] = { f, box, n, eye }; };
  const dab = (x: number, y: number, r: number, sx: number, sy: number, sz: number) => ball(x, y, front(x, y), r, sx, sy, sz), face = (a: number, c: number, y0: number, y1: number, z: number): Box => [a, y0, z - .2, c, y1, z + .22];
  const one = t.eyes === 'one', ex = one ? 0 : w, ey = F + (one ? .06 : .03);
  // Small pieces get small boxes, so their edges stay smooth in a close-up.
  const ez = front(ex, ey), er = one ? .24 : ex + .18;
  const twin = (f: Shape) => (one ? f : pair(f));
  if (t.eyes === 'dot' || t.eyes === 'tall') put('eyes', twin(dab(ex, ey, .075, 1, t.eyes === 'tall' ? 1.65 : 1.15, .5)), face(-er, er, ey - .16, ey + .16, ez), 120, ey);
  else { const r = one ? .2 : .135; put('eyes', twin(dab(ex, ey, r, 1, 1, .5)), face(-er, er, ey - .24, ey + .24, ez), one ? 90 : 120, ey); const z = front(ex, ey) + r * .5; put('pupils', twin(ball(ex - (one ? 0 : .02), ey - .005, z, r * .56, 1, 1.1, .4)), face(-er, er, ey - .16, ey + .16, z), one ? 90 : 130, ey); }
  const my = ey - (one ? .32 : t.eyes === 'wide' ? .23 : t.eyes === 'tall' ? .22 : .19), mz = front(0, my);
  const arc = (r: number, a: number, k: number) => { const pts: P3[] = []; for (let i = 0; i <= 6; i++) { const u = -a + (2 * a * i) / 6, x = sin(u) * r, y = my + r * .55 - cos(u) * r; pts.push([x, y, front(x, y) + .004]); } return join(.02, ...pts.slice(1).map((q, i) => rod(pts[i], q, k))); };
  const mouth: Shape = t.mouth === 'grin' ? (x, y, z) => cut(ball(0, my + .05, mz, .15, 1, .95, .3)(x, y, z), my + .05 - y, .03) : t.mouth === 'tiny' ? arc(.055, 1.3, .021) : arc(.13, 1, .026);
  put('mouth', mouth, face(-.2, .2, my - .15, my + .1, mz), 110);
  if (t.mouth === 'tooth') put('tooth', ball(.045, my - .045, front(.045, my - .05) + .02, .042, 1, 1.15, .7), face(-.03, .12, my - .12, my + .03, mz), 44);
  put('talk', ball(0, my - .01, mz, .105, 1, 1, .4), face(-.15, .15, my - .15, my + .13, mz), 70);
  if (t.extra === 'cheeks' || t.extra === 'both') put('cheeks', pair(dab(w + .13, my + .06, .075, 1.15, .75, .3)), face(-w - .25, w + .25, my - .03, my + .15, front(w + .13, my + .06)), 130);
  if ((t.extra === 'belly' || t.extra === 'both') && my > .72) { const y = .42; const zone = ball(0, y, front(0, y), .27, 1.05, .95, 1.5); put('belly', (x, q, z) => -blend(.02 - body(x, q, z), -zone(x, q, z), .03), [-.36, y - .32, .1, .36, y + .3, 1.1], 72); }
  for (const part of ['bright', 'dark', 'plant', 'accent', 'pale'] as Top[]) if (top[part]) put(part, top[part]!, [-.75, b.top - .45, -.75, .75, b.top + .62, .75], 72);
  const every = [body, ...Object.entries(pieces).filter(([k]) => k !== 'talk').map(([, p]) => p.f)], all: Shape = (x, y, z) => { let d = 9; for (const f of every) d = min(d, f(x, y, z)); return d; };
  const parts: Record<string, THREE.BufferGeometry> = { body: surface(body, [-.98, -.03, -.8, .98, b.top + .62, .8], 78, all) };
  for (const [k, p] of Object.entries(pieces)) parts[k] = surface(p.f, p.box, p.n, p.f, p.eye ?? 0);
  const [main, second] = t.look, soft = new THREE.Color(main).lerp(new THREE.Color('#fff6e6'), .62), white = ['wide', 'one'].includes(t.eyes);
  const colors: Record<string, string> = { body: main, eyes: white ? '#fffaf0' : '#3b2c50', pupils: '#3b2c50', mouth: '#3b2c50', talk: '#7a2f3c', tooth: '#fffaf0', cheeks: main === '#ee9db0' || main === '#e07f62' || main === '#dc6a5c' ? '#f8b9a2' : '#ef8f8a', belly: `#${soft.getHexString()}`, bright: second, dark: '#3b2c50', plant: '#6fa66c', accent: second, pale: '#fcf4e6' };
  const tall = b.top + (t.top === 'bunny' ? .5 : t.top === 'antenna' ? .42 : .3), tris = Object.values(parts).reduce((n, g) => n + g.index!.count / 3, 0);
  const info: ObjectInfo = { name: '', component: 'ClayMascot', label: name, category: 'Mascots', tags: [], idle: 'breathe', second: 'blink', floats: false, size: [1.6, tall, 1.2], triangles: tris, parts: Object.fromEntries(Object.keys(parts).map((k) => [k, 0])) };
  return { colors, parts, info };
}

const kept = new Map<string, { look: Look; files?: string }>();
/** Make the character for a name and return the look to give to stage.set() or stage.become(). variant picks another for the same name. */
export function mascot(name: string, { variant = 0, files }: { variant?: number; files?: string } = {}): Look {
  const id = `mascot-${encodeURIComponent(name.trim().toLowerCase())}-${variant}`, key = `${files ?? ''}|${id}`, had = kept.get(key);
  if (had) { kept.delete(key); kept.set(key, had); return had.look; }
  const { colors, parts, info } = sculpt(name, variant); addObject({ ...info, name: id }, parts, files);
  const look: Look = { name: id, colors }; kept.set(key, { look, files });
  // Typing makes many of these, so only the latest stay in memory.
  if (kept.size > 16) { const [old, o] = kept.entries().next().value!; kept.delete(old); dropObject(o.look.name, o.files); }
  return look;
}
