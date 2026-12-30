// llms.txt: a short, exact guide for AI coding tools, written from the package data.
import fs from 'node:fs'; import path from 'node:path';

export function llms(site, { objects, palettes, finishes }) {
  const groups = [...new Set(objects.map((o) => o.category))];
  const ids = (list) => list.map((x) => x.id).join(', ');
  fs.writeFileSync(path.join(site, 'llms.txt'), `# Thumbclay

> Clay mascots made from a name, and ${objects.length} clay-style 3D objects, for React and the web. MIT.

Install: \`npm install thumbclay\` (React 18 or newer for the components; add \`three\` only for live 3D).

## Mascots (client only, needs three)

\`\`\`jsx
import { ClayMascot } from "thumbclay/3d";

<ClayMascot name="Foghorn" mood="thinking" size={320} />
\`\`\`

The same name always gives the same character; variant={1} gives another. Moods: listening, thinking, talking, loading, success, error, sleeping. audio takes an audio element or MediaStream and moves the mouth. Without React: \`stage.set(mascot("Foghorn"))\` with Stage from "thumbclay/stage" and mascot from "thumbclay/mascot".

## Pictures (works in server components)

\`\`\`jsx
import { Robot } from "thumbclay";
import "thumbclay/styles.css";

<Robot size={96} motion="idle" press label="Our robot" />
\`\`\`

When the name comes from data: \`<Clay name="coffee" size={64} />\`.

Props: size (pixels, default 96), palette, motion, play ("always" | "hover"), press, shadow, label (text for screen readers), files (where other palettes load from).

## Scenes and avatars

\`\`\`jsx
import { ClayScene, scenes, ClayAvatar } from "thumbclay";

<ClayScene {...scenes.desk} label="A tidy desk" />
<ClayAvatar name={user.id} size={48} shape="circle" />
\`\`\`

Scenes: desk, launch, treats, garden. Avatar shapes: circle, squircle, square.

## Live 3D (client only)

\`\`\`jsx
import { Clay3D } from "thumbclay/3d";

<Clay3D name="cactus" finish="glossy" size={340} />
\`\`\`

## Without React

\`\`\`html
<script type="module" src="https://cdn.jsdelivr.net/npm/thumbclay/dist/element.js"></script>
<thumb-clay name="coffee" size="96" motion="idle" press></thumb-clay>
\`\`\`

Image link: https://cdn.jsdelivr.net/npm/thumbclay/img/press/robot.webp

## Values

- Motion: idle, float, sway, beat, turn, wiggle, breathe
- Palette: ${ids(palettes)}
- Finish (3D): ${ids(finishes)}
- Light (3D): studio, window, golden, moon

## Object names (use only these)

${groups.map((g) => `- ${g}: ${objects.filter((o) => o.category === g).map((o) => `${o.name} (<${o.component} />)`).join(', ')}`).join('\n')}

## More

- [Documentation](https://thumbclay.vercel.app/#docs)
- [Source](https://github.com/Tanishhhq-codes/thumbclay)
- [npm](https://www.npmjs.com/package/thumbclay)
`);
}
