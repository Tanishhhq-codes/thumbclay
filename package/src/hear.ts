import type { Stage } from './stage.js';

let ctx: AudioContext | undefined; const nodes = new WeakMap<HTMLMediaElement, MediaElementAudioSourceNode>();
/** Move a mascot's mouth with sound: an audio element or a MediaStream. It shows while mood is "talking". Returns a function that stops it. */
export function hear(stage: Stage, source: HTMLMediaElement | MediaStream): () => void {
  const a = ctx ??= new AudioContext(), ear = a.createAnalyser(); ear.fftSize = 512; const wave = new Float32Array(ear.fftSize);
  let node: AudioNode;
  if (source instanceof MediaStream) node = a.createMediaStreamSource(source);
  // An element can be tapped only once, and tapping it takes its sound away from the speakers, so give that back.
  else { let n = nodes.get(source); if (!n) { n = a.createMediaElementSource(source); n.connect(a.destination); nodes.set(source, n); } node = n; }
  node.connect(ear); void a.resume(); let on = true;
  const tick = () => { if (!on) return; ear.getFloatTimeDomainData(wave); let s = 0; for (const v of wave) s += v * v; const loud = Math.min(1, Math.sqrt(s / wave.length) * 5); stage.voice = (stage.voice ?? 0) + (loud - (stage.voice ?? 0)) * .5; requestAnimationFrame(tick); };
  tick(); return () => { on = false; node.disconnect(ear); stage.voice = undefined; };
}
