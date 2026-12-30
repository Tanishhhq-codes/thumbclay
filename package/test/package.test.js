import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as thumbclay from '../dist/index.js';
import { avatarObjects, avatarPalettes } from '../dist/avatar.js';
import { objects, palettes } from '../dist/catalog.js';

const has = (path) => fs.existsSync(new URL(`../${path}`, import.meta.url));

test('every object has a component, a model and a picture in each palette', () => {
  assert.equal(objects.length, 39);
  for (const o of objects) {
    assert.equal(typeof thumbclay[o.component], 'function', o.component);
    assert.ok(has(`objects/${o.name}.glb`), `${o.name}.glb`);
    for (const p of palettes) assert.ok(has(`img/${p.id}/${o.name}.webp`), `${p.id}/${o.name}`);
  }
});

test('the avatar pool only names real objects and palettes', () => {
  for (const n of avatarObjects) assert.ok(objects.some((o) => o.name === n), n);
  for (const p of avatarPalettes) assert.ok(palettes.some((x) => x.id === p), p);
});

test('an avatar stays the same for the same name', () => {
  assert.deepEqual(thumbclay.avatarFor('Ada Lovelace'), thumbclay.avatarFor('  ada lovelace '));
  const many = new Set(Array.from({ length: 500 }, (_, i) => JSON.stringify(thumbclay.avatarFor(`user-${i}`))));
  assert.ok(many.size > 350, `only ${many.size} different avatars in 500 names`);
});

test('ClayAvatar renders on the server without leaking the name', () => {
  const html = renderToStaticMarkup(h(thumbclay.ClayAvatar, { name: 'maria@example.com', size: 64 }));
  const a = thumbclay.avatarFor('maria@example.com');
  assert.ok(!html.includes('maria'));
  assert.match(html, /aria-hidden="true"/);
  assert.ok(html.includes(a.background));
  assert.match(html, /<img /);
});

test('a label is read by screen readers', () => {
  const html = renderToStaticMarkup(h(thumbclay.Robot, { label: 'Our robot' }));
  assert.match(html, /role="img" aria-label="Our robot"/);
});

test('every ready-made scene uses real objects and stays inside the frame', () => {
  for (const [id, s] of Object.entries(thumbclay.scenes)) for (const i of s.items) {
    assert.ok(objects.some((o) => o.name === i.name), `${id}: ${i.name}`);
    assert.ok(i.x >= 0 && i.x <= 100 && i.y >= 0 && i.y <= 100 && i.size > 0, `${id}: ${i.name}`);
  }
});

test('ClayScene renders one picture for each item', () => {
  const html = renderToStaticMarkup(h(thumbclay.ClayScene, { ...thumbclay.scenes.desk, label: 'Desk' }));
  assert.equal(html.match(/<img /g).length, thumbclay.scenes.desk.items.length);
  assert.match(html, /role="img" aria-label="Desk"/);
});

test('the live 3D files ship the mood reactions', () => {
  const js = fs.readFileSync(new URL('../dist/stage.js', import.meta.url), 'utf8');
  for (const m of ['loading', 'success', 'error', 'sleeping']) assert.ok(js.includes(`'${m}'`), m);
});

test('pictures, avatars and scenes take a mood', () => {
  const robot = renderToStaticMarkup(h(thumbclay.Robot, { mood: 'sleeping', motion: 'idle' }));
  assert.match(robot, /tc-mood-sleeping/);
  assert.match(robot, /tc-shut/);
  assert.ok(!robot.includes('tc-breathe') && !robot.includes('tc-float'));
  assert.match(renderToStaticMarkup(h(thumbclay.ClayAvatar, { name: 'ada', mood: 'success' })), /tc-mood-success/);
  assert.match(renderToStaticMarkup(h(thumbclay.ClayScene, { items: [{ name: 'robot', x: 50, y: 50, size: 30, mood: 'error' }] })), /tc-mood-error/);
});

test('ready-made states have text, a mood and a fitting role', () => {
  for (const kind of ['loading', 'empty', 'success', 'error', 'not-found', 'offline']) {
    const html = renderToStaticMarkup(h(thumbclay.ClayState, { kind }));
    assert.match(html, /tc-mood-/, kind);
    assert.match(html, kind === 'error' ? /role="alert"/ : /role="status"/, kind);
  }
  assert.match(renderToStaticMarkup(h(thumbclay.ClayState, { kind: 'empty', title: 'No invoices' })), /No invoices/);
  assert.match(renderToStaticMarkup(h(thumbclay.Robot, { stopMotion: true })), /tc-stop/);
});

test('the loader is announced and confetti only follows success', () => {
  for (const variant of ['hop', 'orbit', 'morph']) {
    const html = renderToStaticMarkup(h(thumbclay.ClayLoader, { variant, items: ['star'] }));
    assert.match(html, new RegExp(`tcl-${variant}`));
    assert.match(html, /role="status" aria-label="Loading"/);
    assert.equal(html.match(/<img /g).length, 3);
  }
  assert.match(renderToStaticMarkup(h(thumbclay.ClayState, { kind: 'success' })), /tc-confetti/);
  assert.ok(!renderToStaticMarkup(h(thumbclay.ClayState, { kind: 'error' })).includes('tc-confetti'));
});

test('peek, buddy and lump render on the server, and the hour picks the light', () => {
  assert.match(renderToStaticMarkup(h(thumbclay.ClayPeek, { name: 'cactus' }, 'Card')), /tc-peeker/);
  assert.match(renderToStaticMarkup(h(thumbclay.ClayBuddy, { status: 'loading' })), /tc-mood-loading/);
  assert.match(renderToStaticMarkup(h(thumbclay.ClayLump, { name: 'envelope' })), /tc-lump/);
  const at = (hour) => thumbclay.clayTime(new Date(2026, 0, 1, hour));
  assert.deepEqual([at(8).light, at(13).light, at(18).light, at(21).light], ['window', 'studio', 'golden', 'moon']);
  assert.equal(at(2).mood, 'sleeping');
  assert.equal(at(13).mood, undefined);
});

test('every object has its own page and link preview on the website', () => {
  for (const o of objects) {
    const page = fs.readFileSync(new URL(`../../site/o/${o.name}/index.html`, import.meta.url), 'utf8');
    assert.ok(page.includes(`/img/og/${o.name}.jpg`), o.name);
    assert.ok(has(`../site/img/og/${o.name}.jpg`), `${o.name}.jpg`);
  }
});

test('a mascot stays the same for the same name', async () => {
  const { mascot, mascotCount, mascotTraits } = await import('../dist/mascot.js');
  assert.deepEqual(mascotTraits('Foghorn'), mascotTraits('  foghorn '));
  assert.notDeepEqual(mascotTraits('Foghorn'), mascotTraits('Foghorn', 1));
  assert.ok(mascotCount > 50000);
  const many = new Set(Array.from({ length: 1000 }, (_, i) => JSON.stringify(mascotTraits(`app-${i}`))));
  assert.ok(many.size > 970, `only ${many.size} different mascots in 1000 names`);
  const look = mascot('Foghorn'); assert.equal(look, mascot('foghorn')); assert.match(look.colors.body, /^#[0-9a-f]{6}$/);
});

test('every body and every top can be built, with a closed eye height for blinking', async () => {
  const { mascot, mascotTraits } = await import('../dist/mascot.js'), { loadParts } = await import('../dist/stage.js'), left = new Set();
  for (let i = 0; left.size < 17 && i < 400; i++) {
    const t = mascotTraits(`n${i}`); if (left.has(`b-${t.body}`) && left.has(`t-${t.top}`)) continue; left.add(`b-${t.body}`); left.add(`t-${t.top}`);
    const parts = await loadParts(mascot(`n${i}`).name);
    for (const part of ['body', 'eyes', 'mouth', 'talk']) assert.ok(parts[part].index.count > 100, `${t.body} ${t.top} ${part}`);
    assert.ok(parts.eyes.attributes.eye.getX(0) > .5); for (const g of Object.values(parts)) assert.ok(!g.attributes.position.array.some(Number.isNaN));
  }
  assert.equal(left.size, 17);
});

test('ClayMascot renders on the server without building anything', async () => {
  const { ClayMascot } = await import('../dist/three.js');
  const html = renderToStaticMarkup(h(ClayMascot, { name: 'Foghorn', size: 200, mood: 'thinking' })); assert.match(html, /aria-label="Foghorn mascot"/); assert.doesNotMatch(html, /variant|audio/);
});
