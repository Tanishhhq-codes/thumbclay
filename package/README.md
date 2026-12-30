# thumbclay

A clay mascot made from your app's name, and 39 clay 3D objects, for React and the web.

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

## Objects

Use them as small animated pictures, or as live clay that dents when people press it.

```bash
npm i thumbclay
```

```jsx
import { Robot } from "thumbclay";
import "thumbclay/styles.css";

<Robot size={96} motion="idle" press label="Our robot" />
```

Pictures work in server components and need no other packages. You bundle only the objects you import.

## Scenes

```jsx
import { ClayScene, scenes } from "thumbclay";

<ClayScene {...scenes.desk} label="A tidy desk" />
```

`scenes` has `desk`, `launch`, `treats` and `garden`. Make your own in the [scene builder](https://thumbclay.vercel.app/#scenes) and copy its code.

## Avatars

Give `ClayAvatar` a name, email or id and it shows the same object, palette and backdrop every time. The text is not written into the page.

```jsx
import { ClayAvatar } from "thumbclay";

<ClayAvatar name={user.email} size={48} />
<ClayAvatar name={user.id} shape="squircle" motion="idle" />
```

`shape` is `circle`, `squircle` or `square`. Set `palette` or `background` to fix a colour. Without React, `avatarFor(text)` from `thumbclay/catalog` returns the choice.

## Image links

Every picture has a public address, so no install is needed:

```html
<img src="https://cdn.jsdelivr.net/npm/thumbclay/img/press/robot.webp" alt="" width="96" height="96">
```

## Live 3D

```bash
npm i thumbclay three
```

```jsx
import { Clay3D } from "thumbclay/3d";

<Clay3D name="cactus" finish="glossy" colors={{ pot: "#e07f62" }} size={340} />
```

Press to dent, drag to turn. Change `name` and it rolls into a ball, then unfolds as the next object.

Give it a `mood` to show what your app is doing:

```jsx
<Clay3D name="robot" mood={saving ? "loading" : error ? "error" : "success"} />
```

Pictures, `ClayAvatar`, scene items and `<thumb-clay mood="success">` take the same `mood`; they need `thumbclay/styles.css` (the element carries its own).

`loading` wobbles, `success` hops, `error` shakes its head and slumps, `sleeping` dozes. Leave it out to go back to normal.

## Ready-made states

```jsx
import { ClayState } from "thumbclay";
import "thumbclay/styles.css";

<ClayState kind="empty" title="No invoices yet">
  <button>Create one</button>
</ClayState>
```

The kinds are `loading`, `empty`, `success`, `error`, `not-found` and `offline`.

## Loaders

```jsx
<ClayLoader />
<ClayLoader variant="orbit" />
<ClayLoader variant="morph" items={["coffee", "donut", "pizza"]} />
```

`ClayState kind="success"` also throws a little clay confetti; `confetti={false}` turns it off.

## Clay that follows your app

```jsx
const { mood, track } = useClayStatus();   // or useClayStatus(promise)

<button onClick={() => track(save())}>Save</button>
<ClayBuddy status={mood} />                 // dozes in the corner when the user is away
<ClayLump name={sent ? "star" : "envelope"} />
<ClayPeek name="cactus"><div className="card">...</div></ClayPeek>

const time = useClayTime();                 // light and sleep for the visitor's hour
<Clay3D name="robot" light={time.light} mood={time.mood} />
```

## Stop motion and sound

`stopMotion` makes pictures, states and live 3D move like claymation. On `<thumb-clay>` it is `stop-motion`. `<Clay3D sound />` adds a soft squish when pressed; it is off by default.

## Any framework

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/thumbclay/dist/element.js"></script>
<thumb-clay name="coffee" size="96" motion="idle"></thumb-clay>
```

## What you can set

| | |
| --- | --- |
| Motion | `idle`, `float`, `sway`, `beat`, `turn`, `wiggle`, `breathe` |
| Palette | `press`, `pastel`, `toybox`, `seaside`, `garden`, `porcelain` |
| Finish (3D) | `clay`, `matte`, `glossy`, `jelly` |
| Light (3D) | `studio`, `window`, `golden`, `moon` |

`Clay`, other palettes, the element and the 3D models load from jsDelivr. Pass `files="/clay"` to serve them from your own folder.

MIT, for the code and the objects. [Source on GitHub](https://github.com/Tanishhhq-codes/thumbclay).
