// The docs page. Examples are live: they use the same package files that npm installs.
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), box = (c) => `<div class="box"><pre class="code"><code>${esc(c)}</code></pre><button>Copy</button></div>`;
const show = (list) => `<div class="show">${list.map(([h, l]) => `<figure>${h}<figcaption>${l}</figcaption></figure>`).join('')}</div>`, table = (head, rows) => `<div class="scroll"><table><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const parts = [['docs', 'Start'], ['docs-mascots', 'Mascots'], ['docs-pictures', 'Pictures'], ['docs-avatars', 'Avatars'], ['docs-scenes', 'Scenes'], ['docs-links', 'Image links'], ['docs-motion', 'Motion'], ['docs-live', 'Live 3D'], ['docs-element', 'Any framework'], ['docs-files', 'Your own files'], ['docs-next', 'Next.js'], ['docs-objects', 'All objects']];
export const docs = (all, el) => `<aside aria-label="On this page">${parts.map(([id, l]) => `<a href="#${id}">${l}</a>`).join('')}</aside><div>
<h1>Docs</h1><p class="lead">Mascots are made from a name. Pictures are light and work anywhere. Live 3D bends, turns and takes any colour.</p>
<section id="docs-start-here"><h2>Install</h2>${box('npm i thumbclay')}<p>Then use an object by name. Bring in the stylesheet once if you want motion.</p>
${box(`import { Robot } from "thumbclay";
import "thumbclay/styles.css";

export function Welcome() {
  return <Robot size={96} motion="idle" press label="Our robot" />;
}`)}<div class="show">${el('robot', 'size="96" motion="idle" press label="Our robot"')}</div></section>
<section id="docs-mascots"><h2>Mascots</h2><p>Give <code>ClayMascot</code> your app's name and it makes a character. The same name always makes the same one. It is live 3D, so it needs three.</p>${box('npm i thumbclay three')}${box(`import { ClayMascot } from "thumbclay/3d";

<ClayMascot name="Foghorn" mood="thinking" size={320} />`)}
${table(['Prop', 'Default', 'What it does'], [['<code>name</code>', 'required', 'What the character is made from. Capitals and outer spaces do not matter.'], ['<code>variant</code>', '0', 'Another character for the same name: 1, 2, 3 and so on.'], ['<code>mood</code>', 'none', 'listening, thinking, talking, loading, success, error or sleeping.'], ['<code>audio</code>', 'none', 'An audio element or a MediaStream. The mouth follows it while the mood is talking.'], ['<code>colors</code>', 'from the name', 'Your own colours, such as { body: "#e07f62", accent: "#f0b84e" }.'], ['<code>follow</code>', 'false', 'Look towards the pointer.']])}<p>It also takes the options of <a href="#docs-live">live 3D</a>: finish, light, sound, stopMotion and stageRef.</p>
<h3>With an AI chat</h3>${box(`import { useChat } from "@ai-sdk/react";

const MOOD = {
  submitted: "thinking",
  streaming: "talking",
  error: "error",
};

const { status } = useChat();
<ClayMascot name="Foghorn" mood={MOOD[status]} size={160} />`)}
<h3>With a voice</h3>${box(`const [voice, setVoice] = useState(null);

<audio ref={setVoice} src="/hello.mp3" crossOrigin="anonymous" controls />
<ClayMascot name="Foghorn" mood="talking" audio={voice} size={320} />`)}<p>Browsers start sound only after a click or a key press, so play the audio from one.</p>
<h3>Without React</h3>${box(`import { Stage } from "thumbclay/stage";
import { mascot } from "thumbclay/mascot";

const stage = new Stage(document.querySelector("canvas"), { motion: "idle" });
await stage.set(mascot("Foghorn"));
stage.mood = "listening";
stage.wake();`)}<p>Each live mascot uses one WebGL context, and browsers allow about 16 on a page. For lists, save a PNG with <code>stage.png()</code> once and show that.</p></section>
<section id="docs-pictures"><h2>Pictures</h2><p>Each named object holds its own picture, so your bundle grows only by what you import. They render on the server and send no JavaScript of their own.</p>
${table(['Prop', 'Default', 'What it does'], [['<code>size</code>', '96', 'Width and height in pixels. The pictures stay sharp to about 160.'], ['<code>palette</code>', '"press"', 'One of six colour sets.'], ['<code>mood</code>', 'none', 'loading, success, error or sleeping.'], ['<code>stopMotion</code>', 'false', 'Move like claymation.'], ['<code>motion</code>', 'none', 'A small movement. "idle" picks the one that suits the object.'], ['<code>play</code>', '"always"', '"hover" moves only under the pointer.'], ['<code>press</code>', 'false', 'Squashes when pressed.'], ['<code>shadow</code>', 'false', 'A soft shadow on the ground.'], ['<code>label</code>', 'none', 'Text for screen readers. Leave it out for decoration.'], ['<code>files</code>', 'jsDelivr', 'Where other palettes load from.']])}
<h3>Palettes</h3>${box('<Mushroom palette="toybox" />')}${show(['press', 'garden'].map((p) => [el('mushroom', `size="92" palette="${p}"`), p]))}<p>The set is press, pastel, toybox, seaside, garden and porcelain. Try them all in the <a href="#library">library</a>. Named objects carry the press colours, and the other five load as image files.</p>
<h3>Moods</h3>${box('<Robot mood="loading" />')}${show(['loading', 'success', 'error', 'sleeping'].map((m) => [el('robot', `size="92" mood="${m}"`), m]))}
<h3>Ready-made states</h3><p><code>ClayState</code> is a whole screen state: loading, empty, success, error, not-found or offline. Put your buttons inside.</p>${box('<ClayState kind="empty" title="No invoices yet">\n  <button>Create one</button>\n</ClayState>')}
<h3>Loaders</h3>${box('<ClayLoader />\n<ClayLoader variant="orbit" />\n<ClayLoader variant="morph" />')}
<h3>Clay that follows your app</h3>${box('const { mood, track } = useClayStatus();\ntrack(save());\n\n<ClayBuddy status={mood} />\n<ClayLump name={sent ? "star" : "envelope"} />\n<ClayPeek name="cactus">...</ClayPeek>')}
<h3>By name</h3><p>When the name comes from your data, use <code>Clay</code>. It loads the picture as a file, so it adds nothing to your bundle for each object.</p>${box(`import { Clay } from "thumbclay";

<Clay name={project.icon} size={64} />`)}</section>
<section id="docs-avatars"><h2>Avatars</h2><p>Give <code>ClayAvatar</code> a name, email or id and it returns the same object, palette and backdrop every time. The text is not written into the page.</p>${box(`import { ClayAvatar } from "thumbclay";

<ClayAvatar name={user.email} size={48} />
<ClayAvatar name={user.id} shape="squircle" motion="idle" />`)}<label class="try" for="who">Try a name<input id="who" type="text" value="Ada Lovelace" autocomplete="off"></label><div class="show"><figure><span class="face" id="face"><thumb-clay id="facepic" name="robot" size="96"></thumb-clay></span><figcaption id="facename"></figcaption></figure></div>
${table(['Prop', 'Default', 'What it does'], [['<code>name</code>', 'required', 'What the avatar is chosen from. Capitals and outer spaces do not matter.'], ['<code>size</code>', '48', 'Width and height in pixels.'], ['<code>shape</code>', '"circle"', 'circle, squircle or square.'], ['<code>palette</code>', 'from the name', 'Fix the colour set.'], ['<code>background</code>', 'from the name', 'Any colour, or "transparent".']])}<p>The other picture props work too. Without React, <code>avatarFor(text)</code> from <code>thumbclay/catalog</code> returns the object, palette and backdrop.</p></section>
<section id="docs-scenes"><h2>Scenes</h2><p><code>ClayScene</code> arranges several objects and fills the width it is given. Build one in the <a href="#scenes">scene builder</a> and copy its code.</p>${box(`import { ClayScene, scenes } from "thumbclay";

<ClayScene {...scenes.desk} label="A tidy desk" />`)}
${table(['Prop', 'Default', 'What it does'], [['<code>items</code>', 'required', 'Each has name, x, y and size in percent, and may have palette and motion. Later items sit in front.'], ['<code>ratio</code>', '1.6', 'Width divided by height.'], ['<code>background</code>', '"#d9cdee"', 'Any colour, or "transparent".'], ['<code>palette</code>', '"press"', 'For items that do not set their own.'], ['<code>shadow</code>', 'true', 'A soft shadow under each object.'], ['<code>label</code>', 'none', 'Text for screen readers.']])}<p>The ready-made scenes are desk, launch, treats and garden. The pictures are 320 pixels wide, so keep a large object under that, or save a PNG from the builder.</p></section>
<section id="docs-links"><h2>Image links</h2><p>Every picture has a public address, so you can use one without installing anything.</p>${box('<img src="https://cdn.jsdelivr.net/npm/thumbclay/img/press/robot.webp" alt="" width="96" height="96">')}${box('![Robot](https://cdn.jsdelivr.net/npm/thumbclay/img/garden/robot.webp)')}<p>Change <code>press</code> to another palette and <code>robot</code> to another object. These are still WebP pictures.</p></section>
<section id="docs-motion"><h2>Motion</h2><p>Motion is plain CSS. It starts at a different moment for each object, so a row never moves in step, and it stops for people who ask for reduced motion.</p>${box('<Heart motion="beat" />\n<Rocket motion="float" shadow />\n<Bug motion="wiggle" play="hover" />')}
${show([['float', 'rocket'], ['sway', 'cactus'], ['beat', 'heart'], ['turn', 'star'], ['wiggle', 'bug'], ['breathe', 'computer']].map(([m, n]) => [el(n, `size="84" motion="${m}" shadow`), m]))}<p>The robot, mushroom, flower and computer also blink. The terminal's cursor ticks, the bulb's rays pulse and the rocket's flame flickers.</p></section>
<section id="docs-live"><h2>Live 3D</h2><p>For the one place on the page that deserves it. This entry needs three as well.</p>${box('npm i thumbclay three')}${box(`import { Clay3D } from "thumbclay/3d";

<Clay3D
  name="cactus"
  finish="glossy"
  light="window"
  colors={{ pot: "#e07f62" }}
  motion="idle"
  size={340}
/>`)}<div class="show live"><canvas id="docclay" tabindex="0" role="img" aria-label="A live clay object. Press it to change it."></canvas></div><p>Change <code>name</code> and the object rolls into a ball, then unfolds as the next one. Press the one above to see it.</p><div class="seg moods" role="group" aria-label="Mood">${['none', 'loading', 'success', 'error', 'sleeping'].map((m) => `<button type="button" data-mood="${m}" aria-pressed="${m === 'none'}">${m}</button>`).join('')}</div>
${table(['Prop', 'Default', 'What it does'], [['<code>name</code>', 'required', 'Which object.'], ['<code>palette</code>', '"press"', 'One of the six colour sets.'], ['<code>finish</code>', '"clay"', 'clay, matte, glossy or jelly.'], ['<code>colors</code>', 'none', 'Any colour for any part.'], ['<code>light</code>', '"studio"', 'studio, window, golden or moon.'], ['<code>motion</code>', 'none', 'The same names as for pictures.'], ['<code>mood</code>', 'none', 'loading, success, error or sleeping.'], ['<code>stopMotion</code>, <code>sound</code>', 'false', 'Claymation movement, and a squish when pressed.'], ['<code>size</code>', 'fills parent', 'Width and height in pixels.'], ['<code>yaw</code>, <code>pitch</code>, <code>zoom</code>', '-28, 14, 1', 'Where the camera stands. yaw and pitch are read once.'], ['<code>interactive</code>', 'true', 'Press to dent, drag to turn, arrow keys and space.'], ['<code>follow</code>', 'false', 'Turns towards the pointer.'], ['<code>morph</code>', 'true', 'Rolls into a ball when the name changes.'], ['<code>shadow</code>', 'true', 'Shadow on the ground.'], ['<code>onPress</code>', 'none', 'Called after a press.'], ['<code>stageRef</code>', 'none', 'The stage, for saving images.']])}
<h3>Save an image or model</h3>${box(`const stage = useRef(null);

<Clay3D name="rocket" stageRef={stage} />

const png = await stage.current.png({ size: 2048, crop: true });
const glb = await stage.current.glb();   // each is a Blob`)}
<h3>Without React</h3>${box(`import { Stage } from "thumbclay/stage";

const stage = new Stage(document.querySelector("canvas"));
stage.controls();
stage.onpress = () => stage.become({ name: "donut" });
await stage.set({ name: "robot" });`)}<p>The canvas fills its parent, so give the parent a size. Call <code>stage.dispose()</code> when you remove it.</p></section>
<section id="docs-element"><h2>Any framework</h2><p>One custom element for Vue, Svelte, Astro or plain HTML. It carries its own styles.</p>${box(`<script type="module"
  src="https://cdn.jsdelivr.net/npm/thumbclay/dist/element.js"></script>

<thumb-clay name="coffee" size="96" motion="idle" press></thumb-clay>`)}<div class="show">${el('coffee', 'size="96" motion="idle" press')}</div><p>It takes the same options as the pictures, written as attributes. In a bundled project, use <code>import "thumbclay/element"</code>.</p></section>
<section id="docs-files"><h2>Your own files</h2><p><code>Clay</code>, the element, other palettes and all 3D models load from jsDelivr. To serve them yourself, copy two folders out of the package and point to them.</p>${box(`cp -r node_modules/thumbclay/img node_modules/thumbclay/objects public/clay/`)}${box(`<Clay name="robot" files="/clay" />
<Clay3D name="robot" files="/clay" />`)}<p>For the element, call <code>setFiles("/clay")</code> from <code>thumbclay/element</code> once.</p></section>
<section id="docs-next"><h2>Next.js</h2><p>Pictures work in server components with no setup. Add the stylesheet to your root layout.</p>${box(`// app/layout.tsx
import "thumbclay/styles.css";`)}<p><code>Clay3D</code> is a client component already. Load it on its own so three stays out of your first page load.</p>${box(`"use client";
import dynamic from "next/dynamic";

const Clay3D = dynamic(
  () => import("thumbclay/3d").then((m) => m.Clay3D),
  { ssr: false }
);`)}</section>
<section id="docs-objects"><h2>All objects</h2><p>The parts are the names that <code>colors</code> takes. The same list is in <code>thumbclay/catalog</code>.</p>${table(['Import', 'Name', 'Parts'], all.map((o) => [`<code>${o.component}</code>`, `<code>${o.name}</code>`, Object.keys(o.parts).join(', ')]))}<h3>Licence</h3><p>MIT, for the code and the objects. Use them in personal and commercial work.</p><p>The source is on <a href="https://github.com/Tanishhhq-codes/thumbclay">GitHub</a>.</p></section></div>`;
