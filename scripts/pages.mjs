// One static page for each object, so every object has its own address and link preview.
// Plain HTML on purpose: link previews and search engines do not run scripts.
import fs from 'node:fs'; import path from 'node:path';

export const SITE = 'https://thumbclay.vercel.app';
export const ANALYTICS = `<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)}</script>\n<script defer src="/_vercel/insights/script.js"></script>`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function pages(site, objects, palettes) {
  const root = path.join(site, 'o'); fs.rmSync(root, { recursive: true, force: true });
  objects.forEach((o, i) => {
    const prev = objects[(i + objects.length - 1) % objects.length], next = objects[(i + 1) % objects.length];
    const url = `${SITE}/o/${o.name}/`, title = `${o.label}, a clay 3D object | Thumbclay`, text = `Free clay-style ${o.label.toLowerCase()} for React and the web. Copy the code, or download the picture or the 3D model.`;
    const related = objects.filter((x) => x.category === o.category && x.name !== o.name);
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<meta name="description" content="${esc(text)}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(o.label)} in clay">
<meta property="og:description" content="${esc(text)}">
<meta property="og:image" content="${SITE}/img/og/${o.name}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="/css/site.css">
<script>try{const t=localStorage.getItem('thumbclay.theme');if(t)document.documentElement.dataset.theme=t}catch{}</script>
<script type="importmap">{"imports":{"three":"/vendor/three.module.min.js","three/addons/":"/vendor/addons/"}}</script>
${ANALYTICS}
</head>
<body class="one" data-name="${o.name}" data-component="${o.component}">
<header class="one-top"><a class="mark" href="/">Thumbclay</a><nav aria-label="Main"><a href="/#library">All objects</a><a href="/#docs">Docs</a><a href="https://github.com/Tanishhhq-codes/thumbclay">GitHub</a></nav></header>
<main>
  <div class="one-stage" id="stage"><img id="still" src="https://cdn.jsdelivr.net/npm/thumbclay/img/press/${o.name}.webp" alt="${esc(o.label)} made of clay" width="320" height="320"><canvas id="clay" tabindex="0" role="img" aria-label="${esc(o.label)}. Drag to turn it, press to dent it." hidden></canvas></div>
  <div class="one-say">
    <p class="one-cat">${esc(o.category)}</p>
    <h1>${esc(o.label)}</h1>
    <div class="chips" id="palettes" role="group" aria-label="Palette">${palettes.map((p, n) => `<button data-id="${p.id}" aria-label="${p.label}" title="${p.label}" aria-pressed="${n === 0}">${[0, 1, 3, 4].map((c) => `<i style="background:${p.colors[c]}"></i>`).join('')}</button>`).join('')}</div>
    <h2>React</h2>
    <div class="box"><pre class="code"><code id="react">npm i thumbclay

import { ${o.component} } from "thumbclay";
import "thumbclay/styles.css";

&lt;${o.component} size={96} motion="idle" /&gt;</code></pre><button>Copy</button></div>
    <h2>Live 3D</h2>
    <div class="box"><pre class="code"><code id="live">npm i thumbclay three

import { Clay3D } from "thumbclay/3d";

&lt;Clay3D name="${o.name}" size={320} /&gt;</code></pre><button>Copy</button></div>
    <h2>Just an image</h2>
    <div class="box"><pre class="code"><code id="html">&lt;img src="https://cdn.jsdelivr.net/npm/thumbclay/img/press/${o.name}.webp" alt="" width="96" height="96"&gt;</code></pre><button>Copy</button></div>
    <div class="row"><a class="btn" id="picture" href="https://cdn.jsdelivr.net/npm/thumbclay/img/press/${o.name}.webp" download="${o.name}.webp">Picture</a><a class="btn soft" href="/objects/${o.name}.glb" download="${o.name}.glb">3D model</a><button class="btn soft" id="share">Share</button></div>
  </div>
</main>
<nav class="one-more" aria-label="More objects">
  <a href="/o/${prev.name}/">Previous: ${esc(prev.label)}</a>
  <span>${related.map((x) => `<a href="/o/${x.name}/" title="${esc(x.label)}"><img src="https://cdn.jsdelivr.net/npm/thumbclay/img/press/${x.name}.webp" alt="${esc(x.label)}" width="72" height="72" loading="lazy"></a>`).join('')}</span>
  <a href="/o/${next.name}/">Next: ${esc(next.label)}</a>
</nav>
<div class="note" id="note" role="status"></div>
<script type="module" src="/js/object.js"></script>
</body>
</html>
`;
    fs.mkdirSync(path.join(root, o.name), { recursive: true }); fs.writeFileSync(path.join(root, o.name, 'index.html'), html);
  });
  fs.writeFileSync(path.join(site, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['/', ...objects.map((o) => `/o/${o.name}/`)].map((p) => `  <url><loc>${SITE}${p}</loc></url>`).join('\n')}\n</urlset>\n`);
}
