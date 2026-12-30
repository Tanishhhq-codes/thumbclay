<h1><img src=".github/logo.svg" alt="" width="40" height="40" valign="middle"> Thumbclay</h1>

[![npm version](https://img.shields.io/npm/v/thumbclay)](https://www.npmjs.com/package/thumbclay) [![npm downloads](https://img.shields.io/npm/dw/thumbclay)](https://www.npmjs.com/package/thumbclay) [![MIT License](https://img.shields.io/badge/license-MIT-green.svg)](./LICENSE) [![Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](./package/package.json)

Type your app's name and get its own clay mascot. It listens, thinks, talks and sleeps along with your app. Plus 39 clay 3D objects, as small moving pictures or live clay that dents when people press it.

<p align="center">
  <a href="https://thumbclay.vercel.app"><img src="site/img/og.png" alt="Three clay mascots: type your app's name, get its clay mascot" width="800"></a>
</p>

<p align="center">
  <a href="https://thumbclay.vercel.app"><img src=".github/demo.webp" alt="A thumb presses clay and it turns into one object after another" width="800"></a>
</p>

<p align="center">
  <img src="https://cdn.jsdelivr.net/npm/thumbclay@0.1.0/img/press/robot.webp" alt="Robot" width="72" height="72" />
  <img src="https://cdn.jsdelivr.net/npm/thumbclay@0.1.0/img/press/rocket.webp" alt="Rocket" width="72" height="72" />
  <img src="https://cdn.jsdelivr.net/npm/thumbclay@0.1.0/img/press/cactus.webp" alt="Cactus" width="72" height="72" />
  <img src="https://cdn.jsdelivr.net/npm/thumbclay@0.1.0/img/press/donut.webp" alt="Donut" width="72" height="72" />
  <img src="https://cdn.jsdelivr.net/npm/thumbclay@0.1.0/img/press/computer.webp" alt="Computer" width="72" height="72" />
  <img src="https://cdn.jsdelivr.net/npm/thumbclay@0.1.0/img/press/mushroom.webp" alt="Mushroom" width="72" height="72" />
  <img src="https://cdn.jsdelivr.net/npm/thumbclay@0.1.0/img/press/headphones.webp" alt="Headphones" width="72" height="72" />
  <img src="https://cdn.jsdelivr.net/npm/thumbclay@0.1.0/img/press/heart.webp" alt="Heart" width="72" height="72" />
</p>

<p align="center">
  <a href="https://thumbclay.vercel.app">Live demo</a> ·
  <a href="https://thumbclay.vercel.app/#docs">Documentation</a> ·
  <a href="https://thumbclay.vercel.app/#library">Library</a> ·
  <a href="https://thumbclay.vercel.app/#playground">Playground</a> ·
  <a href="https://www.npmjs.com/package/thumbclay">npm</a>
</p>

[![The Thumbclay home page with a clay robot](.github/hero.png)](https://thumbclay.vercel.app)

---

## Mascots

Give it your app's name and it makes a clay character. The same name always makes the same one. Try yours at [thumbclay.vercel.app](https://thumbclay.vercel.app).

```bash
npm i thumbclay three
```

```jsx
import { ClayMascot } from "thumbclay/3d";

<ClayMascot name="Foghorn" mood="thinking" size={320} />
```

`mood` is `listening`, `thinking`, `talking`, `loading`, `success`, `error` or `sleeping`. `variant={1}` gives another character for the same name. Pass an audio element or a `MediaStream` as `audio` and the mouth moves with it.

## Why Thumbclay

- **39 objects** in one clay style, across devices, developer tools, desk things, nature, food and shapes.
- **Two ways to use each one**: a light animated picture, or live 3D that people can turn and press.
- **Six palettes** and six small motions, which stop for people who ask for reduced motion.
- **Works in server components**: pictures need no other packages, and you bundle only the objects you import.
- **Not only React**: one custom element covers Vue, Svelte, Astro and plain HTML.
- **Yours to export**: save any object as a PNG or a GLB model.

---

## Installation

```bash
npm install thumbclay
```

`react` 18 or newer is needed for the React components. Live 3D also needs `three`.

## Quick start

```jsx
import { Robot } from "thumbclay";
import "thumbclay/styles.css";

export function Welcome() {
  return <Robot size={96} motion="idle" press label="Our robot" />;
}
```

When the name comes from your data, use `Clay`:

```jsx
import { Clay } from "thumbclay";

<Clay name={project.icon} size={64} />
```

### Scenes

```jsx
import { ClayScene, scenes } from "thumbclay";

<ClayScene {...scenes.desk} label="A tidy desk" />
```

`scenes` has `desk`, `launch`, `treats` and `garden`. Make your own in the [scene builder](https://thumbclay.vercel.app/#scenes) and copy its code.

### Avatars

Give `ClayAvatar` a name, email or id and it shows the same object, palette and backdrop every time. The text is not written into the page.

```jsx
import { ClayAvatar } from "thumbclay";

<ClayAvatar name={user.email} size={48} />
<ClayAvatar name={user.id} shape="squircle" motion="idle" />
```

`shape` is `circle`, `squircle` or `square`. Set `palette` or `background` to fix a colour. Without React, `avatarFor(text)` from `thumbclay/catalog` returns the choice.

### Image links

Every picture has a public address, so no install is needed:

```html
<img src="https://cdn.jsdelivr.net/npm/thumbclay/img/press/robot.webp" alt="" width="96" height="96">
```

### Live 3D

```bash
npm install thumbclay three
```

```jsx
import { Clay3D } from "thumbclay/3d";

<Clay3D name="cactus" finish="glossy" colors={{ pot: "#e07f62" }} size={340} />
```

Press to dent, drag to turn. Change `name` and it rolls into a ball, then unfolds as the next object.

### Any framework

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/thumbclay/dist/element.js"></script>

<thumb-clay name="coffee" size="96" motion="idle" press></thumb-clay>
```

---

## The objects

| Category | Count | Names |
| --- | ---: | --- |
| **Devices** | 6 | `camera` `computer` `gamepad` `headphones` `laptop` `phone` |
| **Developer** | 8 | `branch` `bug` `cursor` `database` `gear` `robot` `rocket` `terminal` |
| **Desk** | 8 | `bulb` `chat` `envelope` `folder` `lock` `magnifier` `notebook` `pencil` |
| **Nature** | 6 | `cactus` `cloud` `flower` `moon` `mushroom` `plant` |
| **Food** | 5 | `coffee` `cupcake` `donut` `icecream` `pizza` |
| **Shapes** | 6 | `bolt` `heart` `knot` `rainbow` `squiggle` `star` |

[![The library, with palette swatches, categories and search](.github/library.png)](https://thumbclay.vercel.app/#library)

---

## Options

### Pictures

| Prop | Default | What it does |
| --- | --- | --- |
| `size` | `96` | Width and height in pixels. |
| `palette` | `"press"` | One of six colour sets. |
| `motion` | none | A small movement. `"idle"` picks the one that suits the object. |
| `play` | `"always"` | `"hover"` moves only under the pointer. |
| `press` | `false` | Squashes when pressed. |
| `shadow` | `false` | A soft shadow on the ground. |
| `label` | none | Text for screen readers. |
| `files` | jsDelivr | Where other palettes load from. |

### Values

| Option | Choices |
| --- | --- |
| Motion | `idle` `float` `sway` `beat` `turn` `wiggle` `breathe` |
| Palette | `press` `pastel` `toybox` `seaside` `garden` `porcelain` |
| Finish (3D) | `clay` `matte` `glossy` `jelly` |
| Light (3D) | `studio` `window` `golden` `moon` |

The full list, including the `Clay3D` props and Next.js setup, is in the [documentation](https://thumbclay.vercel.app/#docs).

---

## Repository and local development

```text
├── package/   # the thumbclay npm package
├── site/      # the website: static files
└── scripts/   # package build and object photography
```

```bash
cd package && npm install && npm test
npx serve ../site
```

`scripts/build.mjs` also writes a page for each object into `site/o`. `node scripts/og.mjs` draws their link previews.

`scripts/shoot.py` photographs every object in every palette and needs Chrome, Playwright and Pillow.

---

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) and the [roadmap](./ROADMAP.md).

---

## Licence

The code and objects are [MIT](./LICENSE). The website also ships three.js (MIT) and the Fredoka and Onest fonts (SIL Open Font License), with their notices in [site/vendor/licenses](./site/vendor/licenses).
