// The 3D stage: loads an object, shades it like clay, dents it where you press, moves it, and exports it.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { filesUrl } from './base.js';
import { objects } from './data.js';
import { by, lights, palettes } from './looks.js';
const made = new Map();
const info = (name) => (made.get(name ?? '') ?? objects.find((o) => o.name === name));
/** Something you built yourself: its parts as geometries with position, normal, color and eye. Show it with set() or become(). */
export function addObject(o, parts, files = filesUrl) { made.set(o.name, o); cache.set(`${files}/objects/${o.name}.glb`, Promise.resolve(parts)); }
const FINISH = {
    clay: { roughness: 0.62, sheen: 0.35, sheenRoughness: 0.6, specularIntensity: 0.55, bump: 1 },
    matte: { roughness: 1, sheen: 0.25, sheenRoughness: 1, specularIntensity: 0.12, bump: 0.25 },
    glossy: { roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.16, specularIntensity: 0.8, bump: 0.14 },
    jelly: { roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.18, specularIntensity: 0.7, transparent: true, bump: 0.12 },
};
const NOISE = /* glsl */ `
varying vec3 vClay; uniform float uPrints; uniform float uGel;
vec3 cHash(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.xxy+p.yxx)*p.zyx); }
float cNoise(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(cHash(i).x,cHash(i+vec3(1,0,0)).x,f.x),mix(cHash(i+vec3(0,1,0)).x,cHash(i+vec3(1,1,0)).x,f.x),f.y),
             mix(mix(cHash(i+vec3(0,0,1)).x,cHash(i+vec3(1,0,1)).x,f.x),mix(cHash(i+vec3(0,1,1)).x,cHash(i+vec3(1,1,1)).x,f.x),f.y),f.z); }
// Soft lumps, and here and there the whorl of a fingertip.
float cHeight(vec3 p, float fine){
  p+=11.; float h=cNoise(p*3.4)*.030+cNoise(p*8.)*.007;
  vec3 q=p*1.55, c=floor(q); float w=0.;
  for(int i=0;i<8;i++){ vec3 o=c+vec3(i&1,(i>>1)&1,(i>>2)&1)-step(fract(q),vec3(.5)); vec3 r=cHash(o+7.); if(r.x<.42) continue;
    vec3 d=q-o-.25-.5*cHash(o); float l=length(d*vec3(1.,.8,1.)); w+=smoothstep(.40,.16,l)*sin((l+.10*cNoise(q*3.))*140.); }
  return h+w*.00075*fine+cNoise(p*70.)*.0005*fine;
}`;
// One deformation, shared by the picture and its shadow: blink, roll into a ball, dent, bend.
const HEAD = 'attribute float eye; uniform vec3 uAt; uniform vec3 uDir; uniform float uDent; uniform float uBall; uniform vec3 uMid; uniform float uBlink; uniform float uBend;\n';
const DEFORM = /* glsl */ `
  if(eye>.001) transformed.y=mix(transformed.y,eye,uBlink*.9);
  vec3 bd=normalize(transformed-uMid+vec3(1e-4)); float bl=max(uBall,-.14);
  transformed=mix(transformed,vec3(0.,.86,0.)+bd*.82,bl);
  { vec3 cd=transformed-uAt; transformed+=uDir*uDent*exp(-dot(cd,cd)/.105); float y=max(transformed.y,0.); transformed.x+=uBend*y*y; }`;
function clayMaterial(color, finish, touch) {
    const { bump, ...p } = FINISH[finish];
    const m = new THREE.MeshPhysicalMaterial({ ...p, color, vertexColors: true, shadowSide: THREE.DoubleSide });
    m.sheenColor = new THREE.Color(color).lerp(new THREE.Color('#fff'), 0.5);
    const u = { uPrints: { value: 0.62 * bump }, uGel: { value: finish === 'jelly' ? 1 : 0 }, ...touch };
    m.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, u);
        s.vertexShader = s.vertexShader
            .replace('#include <common>', '#include <common>\nvarying vec3 vClay;\n' + HEAD)
            // The normals follow the slope of the dent, and turn outward as the object becomes a ball.
            .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        objectNormal=normalize(mix(objectNormal,normalize(position-uMid+vec3(1e-4)),clamp(uBall,0.,1.)));
        { vec3 q=mix(position,vec3(0.,.86,0.)+normalize(position-uMid+vec3(1e-4))*.82,max(uBall,0.)), cd=q-uAt; float cg=uDent*exp(-dot(cd,cd)/.105);
          objectNormal=normalize(objectNormal+cd*(2./.105)*cg*dot(uDir,objectNormal)); }`)
            .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + DEFORM + '\nvClay=mix(position,transformed,step(.01,uBall));');
        s.fragmentShader = s.fragmentShader
            .replace('#include <common>', '#include <common>\nuniform mat3 normalMatrix; uniform float uBall; uniform vec3 uLump;\n' + NOISE)
            // Creases deepen in colour instead of going grey.
            .replace('#include <color_fragment>', 'float crease=vColor.r; diffuseColor.rgb=pow(diffuseColor.rgb,vec3(1.+(1.-crease)*.7))*mix(1.,crease,.55); diffuseColor.rgb=mix(diffuseColor.rgb,uLump,smoothstep(.3,.85,uBall));')
            .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { float px=length(fwidth(vClay)), fine=smoothstep(.02,.005,px); vec2 e=vec2(.0025,0.); float h0=cHeight(vClay,fine);
          vec3 g=(vec3(cHeight(vClay+e.xyy,fine),cHeight(vClay+e.yxy,fine),cHeight(vClay+e.yyx,fine))-h0)/e.x;
          vec3 gv=normalMatrix*g; gv-=normal*dot(gv,normal); vec3 nn=normal-gv*uPrints*1.7; normal=dot(nn,nn)>1e-6?normalize(nn):vec3(0.,0.,1.); }`)
            .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float facing=saturate(dot(normal,normalize(vViewPosition)));
        totalEmissiveRadiance+=pow(diffuseColor.rgb,vec3(1.25))*mix(.05,.16+.42*pow(1.-facing,1.6),uGel);`)
            .replace('#include <opaque_fragment>', 'if(uGel>.5) diffuseColor.a=mix(.6,.97,pow(1.-facing,1.3));\n#include <opaque_fragment>');
    };
    m.customProgramCacheKey = () => 'thumbclay';
    return m;
}
function shadowMaterial(touch) {
    const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, touch); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + HEAD).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + DEFORM); };
    m.customProgramCacheKey = () => 'thumbclay-shadow';
    return m;
}
// The eyes are the upper loose pieces of a face; each remembers its own middle so that it can close.
function eyes(geo, blinks) {
    const P = geo.attributes.position, n = P.count, out = new Float32Array(n);
    if (blinks) {
        const I = geo.index.array, f = Array.from({ length: n }, (_, i) => i), root = (a) => { while (f[a] !== a)
            a = f[a] = f[f[a]]; return a; };
        for (let i = 0; i < I.length; i += 3) {
            f[root(I[i])] = root(I[i + 1]);
            f[root(I[i + 1])] = root(I[i + 2]);
        }
        const sum = new Map();
        for (let i = 0; i < n; i++) {
            const r = root(i), g = sum.get(r) ?? [0, 0];
            g[0] += P.getY(i);
            g[1]++;
            sum.set(r, g);
        }
        const low = Math.min(...[...sum.values()].map(([y, c]) => y / c));
        for (let i = 0; i < n; i++) {
            const [y, c] = sum.get(root(i));
            if (y / c > low + 0.05)
                out[i] = y / c;
        }
    }
    geo.setAttribute('eye', new THREE.BufferAttribute(out, 1));
}
const loader = new GLTFLoader(), cache = new Map();
/** Parts of an object as { name: BufferGeometry }, in one shared space. */
export function loadParts(name, files = filesUrl) {
    const id = `${files}/objects/${name}.glb`;
    if (!cache.has(id)) {
        const job = loader.loadAsync(id).then((g) => {
            const parts = {};
            g.scene.updateMatrixWorld(true);
            g.scene.traverse((o) => {
                if (!o.isMesh)
                    return;
                const s = o.geometry, n = s.attributes.position.count, geo = new THREE.BufferGeometry(), v = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(o.matrixWorld), P = new Float32Array(n * 3), N = new Float32Array(n * 3);
                for (let i = 0; i < n; i++) {
                    v.fromBufferAttribute(s.attributes.position, i).applyMatrix4(o.matrixWorld).toArray(P, i * 3);
                    v.fromBufferAttribute(s.attributes.normal, i).applyMatrix3(nm).normalize().toArray(N, i * 3);
                }
                geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
                geo.setAttribute('normal', new THREE.BufferAttribute(N, 3));
                geo.setAttribute('color', s.attributes.color);
                geo.setIndex(s.index);
                const part = o.material.name || o.name;
                eyes(geo, info(name)?.second === 'blink' && (part === 'eyes' || part === 'face') && !(name === 'robot' && part === 'face'));
                parts[part] = geo;
            });
            return parts;
        });
        job.catch(() => cache.delete(id));
        cache.set(id, job);
    }
    return cache.get(id);
}
export const partColor = (look, part, n) => look.colors?.[part] ?? by(palettes, look.palette).colors[n];
/** Forget something added with addObject and free its memory. */
export function dropObject(name, files = filesUrl) { const id = `${files}/objects/${name}.glb`; void cache.get(id)?.then((p) => Object.values(p).forEach((g) => g.dispose())); cache.delete(id); made.delete(name); }
const rad = THREE.MathUtils.degToRad;
// Claymation runs at about twelve pictures a second.
const stepped = (t, on) => (on ? Math.floor(t * 12) / 12 : t);
// A short wet squish made on the spot, so there is no audio file to download.
let audio;
function squish() {
    const Ctx = globalThis.AudioContext;
    if (!Ctx)
        return;
    const a = audio ??= new Ctx();
    void a.resume();
    const t = a.currentTime, o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(190 + Math.random() * 60, t);
    o.frequency.exponentialRampToValueAtTime(55, t + 0.16);
    f.type = 'lowpass';
    f.Q.value = 9;
    f.frequency.setValueAtTime(900, t);
    f.frequency.exponentialRampToValueAtTime(140, t + 0.16);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.18, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    o.connect(f).connect(g).connect(a.destination);
    o.start(t);
    o.stop(t + 0.2);
}
export class Stage {
    yaw;
    pitch;
    toYaw;
    toPitch;
    zoom;
    still;
    motion;
    files;
    name;
    onpress;
    mood;
    stopMotion;
    sound;
    voice; /** Moves the view right and up, in object sizes. */
    pan = { x: 0, y: 0 };
    gaze = { x: 0, y: 0, tx: 0, ty: 0 };
    canvas;
    constructor(canvas, o = {}) {
        this.canvas = canvas;
        this.yaw = this.toYaw = this.baseYaw = o.yaw ?? -28;
        this.pitch = this.toPitch = this.basePitch = o.pitch ?? 14;
        this.zoom = o.zoom ?? 1;
        this.files = o.files ?? filesUrl;
        this.motion = o.motion ?? 'none';
        this.still = o.still ?? false;
        this.mood = o.mood;
        this.stopMotion = o.stopMotion;
        this.sound = o.sound;
        this.off = new AbortController();
        const r = this.r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' });
        r.shadowMap.enabled = true;
        r.shadowMap.type = THREE.PCFShadowMap;
        r.setClearColor(0, 0);
        r.autoClear = false;
        this.scene = new THREE.Scene();
        this.cam = new THREE.PerspectiveCamera(24, 1, 1, 40);
        this.sun = new THREE.DirectionalLight('#fff', 3);
        this.sun.castShadow = true;
        this.sun.shadow.mapSize.set(1024, 1024);
        this.sun.shadow.normalBias = 0.022;
        this.sun.shadow.bias = -0.0012;
        Object.assign(this.sun.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: 1, far: 18 });
        this.sky = new THREE.HemisphereLight('#fff', '#ddd', 1);
        this.ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ color: '#2d1b46', opacity: 0.34 }));
        this.ground.rotation.x = -Math.PI / 2;
        this.ground.position.y = 0.012;
        this.ground.receiveShadow = true;
        this.body = new THREE.Group();
        this.scene.add(this.sun, this.sun.target, this.sky, this.ground, this.body);
        this.touch = { uAt: { value: new THREE.Vector3(9, 9, 9) }, uDir: { value: new THREE.Vector3(0, 0, -1) }, uDent: { value: 0 }, uBall: { value: 0 }, uMid: { value: new THREE.Vector3(0, 0.8, 0) }, uBlink: { value: 0 }, uBend: { value: 0 }, uLump: { value: new THREE.Color('#b9a3dc') } };
        this.depth = shadowMaterial(this.touch);
        this.lump = this.makeLump();
        this.body.add(this.lump);
        this.time = 0; // Capped pixels and samples: past this the eye gains little and the GPU pays for all of it.
        this.small = globalThis.matchMedia?.('(pointer: coarse)').matches ?? false;
        this.scale = Math.min(globalThis.devicePixelRatio || 1, 1.5);
        this.slow = 0;
        this.dent = { x: 0, v: 0, to: 0 };
        this.pop = { x: 1, v: 0, to: 1 };
        this.ball = { x: 0, v: 0, to: 0 };
        // Light is added up over many slightly different frames, which is what makes the shadows soft.
        this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
        this.flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
        const vs = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
        this.add = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, k: { value: 1 } }, vertexShader: vs, fragmentShader: 'uniform sampler2D t; uniform float k; varying vec2 v; void main(){ vec4 c=texture2D(t,v); c=mix(c,vec4(0.),vec4(isnan(c))); gl_FragColor=min(c,vec4(6.))*k; }', blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, depthTest: false, depthWrite: false, toneMapped: false });
        this.show = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, n: { value: 1 } }, vertexShader: vs, blending: THREE.NoBlending, depthTest: false, depthWrite: false, toneMapped: false, fragmentShader: `uniform sampler2D t; uniform float n; varying vec2 v;
      vec3 roll(vec3 c){ vec3 h=max(c-.72,0.); return min(c,.72)+.28*(1.-exp(-h/.28)); }
      void main(){ vec4 c=texture2D(t,v)/n; float a=clamp(c.a,0.,1.); vec3 rgb=a>.0001?roll(c.rgb/a):vec3(0.);
        rgb=mix(rgb*12.92,1.055*pow(max(rgb,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,rgb)); gl_FragColor=vec4(rgb*a,a); }` });
        this.n = 0;
        this.max = this.small ? 24 : 64;
        this.last = 0;
        this.tick = this.tick.bind(this);
        this.light = { ...lights[0] };
        this.setLight('studio');
        this.ro = new ResizeObserver(() => this.resize());
        this.ro.observe(canvas.parentElement);
        this.resize();
        this.seen = true;
        this.io = new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; if (this.seen)
            this.wake(); });
        this.io.observe(canvas);
        if (o.follow)
            this.follow();
    }
    makeLump() {
        const g = new THREE.SphereGeometry(0.815, 96, 64).translate(0, 0.86, 0), n = g.attributes.position.count;
        g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
        g.setAttribute('eye', new THREE.BufferAttribute(new Float32Array(n), 1));
        const one = { ...this.touch, uBall: { value: 1 }, uMid: { value: new THREE.Vector3(0, 0.86, 0) } }, m = new THREE.Mesh(g, clayMaterial('#fff', 'clay', one));
        m.customDepthMaterial = shadowMaterial(one);
        m.castShadow = m.receiveShadow = true;
        m.visible = false;
        m.name = 'lump';
        return m;
    }
    get parts() { return this.body.children.filter((m) => m !== this.lump); }
    follow() {
        addEventListener('pointermove', (e) => { if (this.still || e.pointerType !== 'mouse' || !this.seen || this.held)
            return; const b = this.canvas.getBoundingClientRect(); this.gaze.tx = THREE.MathUtils.clamp((e.clientX - b.left - b.width / 2) / innerWidth * 2, -1, 1); this.gaze.ty = THREE.MathUtils.clamp((b.top + b.height / 2 - e.clientY) / innerHeight * 2, -1, 1); this.toYaw = this.baseYaw + THREE.MathUtils.clamp((e.clientX - b.left - b.width / 2) / innerWidth, -1, 1) * 46; this.toPitch = this.basePitch + THREE.MathUtils.clamp((e.clientY - b.top - b.height / 2) / innerHeight, -1, 1) * 16; this.wake(); }, { passive: true, signal: this.off.signal });
    }
    resize() {
        const p = this.canvas.parentElement, w = p.clientWidth, h = p.clientHeight, d = Math.min(this.scale, Math.sqrt(1.3e6 / (w * h)));
        if (!w || !h)
            return;
        this.w = Math.round(w * d);
        this.h = Math.round(h * d);
        this.r.setSize(this.w, this.h, false);
        this.targets(this.w, this.h);
        this.wake();
    }
    targets(w, h) {
        this.one?.dispose();
        this.sum?.dispose();
        const o = { type: THREE.HalfFloatType, colorSpace: THREE.LinearSRGBColorSpace };
        this.one = new THREE.WebGLRenderTarget(w, h, { ...o, samples: 4 });
        this.sum = new THREE.WebGLRenderTarget(w, h, { ...o, depthBuffer: false });
        this.n = 0;
    }
    // A small lit room for reflections: white above, warm below, one big soft window.
    env() {
        const l = this.light, s = new THREE.Scene(), box = (c, k) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.BackSide });
        s.add(new THREE.Mesh(new THREE.BoxGeometry(20, 20, 20), [box(l.sky, .7), box(l.sky, .7), box(l.sky, .95), box(l.ground, .7), box(l.sky, .75), box(l.sky, .75)]));
        const win = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshBasicMaterial({ color: new THREE.Color(l.key).multiplyScalar(5), side: THREE.DoubleSide }));
        win.position.copy(this.sunAt(8));
        win.lookAt(0, 0, 0);
        s.add(win);
        const pm = new THREE.PMREMGenerator(this.r), t = pm.fromScene(s, 0.03);
        pm.dispose();
        this.envT?.dispose();
        this.envT = t;
        this.scene.environment = t.texture;
        this.scene.environmentIntensity = 0.42;
    }
    sunAt(d) { const a = rad(this.light.angle), h = rad(this.light.height); return new THREE.Vector3(Math.sin(a) * Math.cos(h), Math.sin(h), Math.cos(a) * Math.cos(h)).multiplyScalar(d); }
    setLight(id, angle) { this.light = { ...by(lights, id) }; if (angle != null)
        this.light.angle = angle; this.sun.color.set(this.light.key); this.sun.intensity = this.light.power; this.sky.color.set(this.light.sky); this.sky.groundColor.set(this.light.ground); this.sky.intensity = this.light.fill; this.env(); this.wake(); }
    /** Put an object on the stage, or change its colours and finish. */
    async set(look, shadow = true) {
        const turn = this.turn = (this.turn ?? 0) + 1, parts = await loadParts(look.name, this.files);
        if (turn !== this.turn || this.gone)
            return;
        const o = info(look.name), fresh = this.name !== look.name, map = o?.parts ?? {}, finish = look.finish ?? 'clay';
        if (fresh || this.finish !== finish) {
            for (const m of this.parts) {
                m.material.dispose();
                this.body.remove(m);
            }
            for (const [name, geo] of Object.entries(parts)) {
                const m = new THREE.Mesh(geo, clayMaterial('#fff', finish, this.touch));
                m.customDepthMaterial = this.depth;
                m.name = name;
                m.castShadow = true;
                m.receiveShadow = finish !== 'jelly';
                this.body.add(m);
            }
        }
        for (const m of this.parts) {
            const c = partColor(look, m.name, map[m.name] ?? 6);
            m.material.color.set(c);
            m.material.sheenColor.set(c).lerp(new THREE.Color('#fff'), 0.5);
        }
        this.ground.visible = shadow;
        this.lift = o?.floats ? 0.2 : 0;
        this.tall = o?.size[1] ?? 1.5;
        this.touch.uMid.value.set(0, this.tall / 2, 0);
        if (this.ball.x < 0.5) {
            if (fresh && this.name && !this.still) {
                this.pop.x = 0.72;
                this.pop.v = 0;
            }
            else if (this.finish !== finish && this.finish && !this.still)
                this.pop.v = -3;
        }
        this.name = look.name;
        this.finish = finish;
        this.wake();
    }
    /** Squash what is there into a ball of clay, and let the next object unfold from it. */
    async become(look) {
        const turn = this.turning = (this.turning ?? 0) + 1;
        await loadParts(look.name, this.files);
        if (turn !== this.turning || this.gone)
            return;
        if (this.still || !this.name) {
            await this.set(look);
            return;
        }
        const o = info(look.name), main = Object.entries(o?.parts ?? {})[0];
        if (main)
            this.touch.uLump.value.set(partColor(look, main[0], main[1]));
        this.ball.to = 1;
        this.pop.v = -2.4;
        this.wake();
        await new Promise((ok) => { this.balled = ok; });
        if (turn !== this.turning)
            return;
        await this.set(look);
        this.ball.to = 0;
        this.pop.v = 2.2;
        this.wake();
    }
    // A mood's pose: hop, turn, lean, height, bend and shut eyes, eased so that changes never jump.
    feel(dt) {
        if (this.mood !== this.felt) {
            this.felt = this.mood;
            this.since = 0;
        }
        this.speech = this.mood !== 'talking' || this.still ? 0 : this.voice ?? Math.max(0, Math.sin(this.time * 17) * .55 + Math.sin(this.time * 7.3) * .45);
        const m = this.mood, t = stepped(this.since = (this.since ?? 0) + dt, this.stopMotion), s = Math.sin, live = !this.still;
        const to = { y: 0, ry: 0, rz: 0, sy: 1, bend: 0, eyes: 0 };
        if (m === 'loading' && live) {
            to.rz = s(t * 5) * .1;
            to.sy = 1 + s(t * 10) * .035;
        }
        else if (m === 'success' && live && t < 1.2) {
            const h = Math.abs(s(t / 1.2 * Math.PI * 2));
            to.y = h * (t < .6 ? .4 : .18);
            to.sy = .9 + h * .18;
        }
        else if (m === 'error') {
            if (live && t < .7)
                to.ry = s(t * 26) * .35 * (1 - t / .7);
            else {
                to.sy = .9;
                to.bend = .06;
                to.eyes = .5;
            }
        }
        else if (m === 'listening') {
            to.rz = -.1;
            to.bend = -.03;
            to.sy = 1.02 + (live ? s(t * 3) * .012 : 0);
        }
        else if (m === 'thinking') {
            to.ry = .3 + (live ? s(t * 1.3) * .12 : 0);
            to.rz = .05;
            to.sy = .98 + (live ? s(t * 2.6) * .015 : 0);
        }
        else if (m === 'talking') {
            to.sy = 1 + this.speech * .05;
            to.rz = live ? s(t * 2.4) * .04 : 0;
        }
        else if (m === 'sleeping') {
            to.rz = .09;
            to.sy = .94 + (live ? s(t * 1.6) * .025 : 0);
            to.eyes = 1;
        }
        const now = this.pose3 ??= { y: 0, ry: 0, rz: 0, sy: 1, bend: 0, eyes: 0 }, k = this.still || this.stopMotion ? 1 : Math.min(1, dt * 18);
        let left = 0;
        for (const key of Object.keys(to)) {
            now[key] += (to[key] - now[key]) * k;
            left += Math.abs(to[key] - now[key]);
        }
        const busy = live && (m === 'loading' || m === 'sleeping' || m === 'listening' || m === 'thinking' || m === 'talking' || (m === 'success' && t < 1.2) || (m === 'error' && t < .7));
        return { ...now, moving: busy || left > .002 };
    }
    // Small movements. Whole-body ones suit any object; a few objects also move a part of their own.
    act(dt) {
        const o = info(this.name), f = this.feel(dt), kind = this.mood ? undefined : this.motion === 'idle' ? o?.idle : this.motion, on = kind && kind !== 'none' && !this.still, t = stepped(this.time += on || this.mood ? dt : 0, this.stopMotion), a = this.amount = (this.amount ?? 0) + ((on ? 1 : 0) - (this.amount ?? 0)) * Math.min(1, dt * 5), b = this.body, s = Math.sin;
        b.rotation.set(0, 0, 0);
        let y = 0, sy = 1, bend = 0;
        if (kind === 'float')
            y = (s(t * 1.7) * .5 + .5) * .16;
        else if (kind === 'sway')
            bend = s(t * 1.5) * .045;
        else if (kind === 'beat') {
            const p = (t * .9) % 1;
            sy = 1 + (Math.exp(-((p - .12) ** 2) / .003) + .6 * Math.exp(-((p - .34) ** 2) / .004)) * .075;
        }
        else if (kind === 'turn')
            b.rotation.y = s(t * .8) * .6;
        else if (kind === 'wiggle') {
            const p = t % 3.4;
            b.rotation.z = p < .9 ? s(p * 21) * .07 * (1 - p / .9) : 0;
        }
        else if (kind === 'breathe')
            sy = 1 + s(t * 1.9) * .022;
        b.rotation.y += f.ry;
        b.rotation.z += f.rz;
        this.hover = y * a + f.y;
        this.touch.uBend.value = bend * a + f.bend;
        this.breath = kind === 'beat' ? [1 + (sy - 1) * a, 1 + (sy - 1) * a] : [1 - (sy - 1) * a * .5, 1 + (sy - 1) * a];
        this.breath = [this.breath[0] * (1 - (f.sy - 1) * .5), this.breath[1] * f.sy];
        const p = t % 3.6;
        this.touch.uBlink.value = Math.max(f.eyes, on && o?.second === 'blink' ? Math.max(0, 1 - Math.abs(p - 3.3) / .09) : 0);
        const part = (n) => this.parts.find((m) => m.name === n), about = (m, x, yy, z, k) => { m.scale.setScalar(k); m.position.set(x * (1 - k), yy * (1 - k), z * (1 - k)); };
        // Characters: a talking mouth opens with the voice, and thinking eyes look up.
        const talk = part('talk'), mouth = part('mouth'), eyes = part('eyes'), pupils = part('pupils');
        if (talk && mouth) {
            const open = this.mood === 'talking' && this.speech > .06;
            talk.visible = open;
            mouth.visible = !open;
            if (open) {
                const g = talk.geometry;
                g.boundingBox ?? g.computeBoundingBox();
                const q = g.boundingBox, cy = (q.min.y + q.max.y) / 2, k = .25 + this.speech * .95;
                talk.scale.set(1.1 - k * .15, k, 1);
                talk.position.y = cy * (1 - k);
            }
            const sad = this.mood === 'error', mg = mouth.geometry;
            mg.boundingBox ?? mg.computeBoundingBox();
            const mc = mg.boundingBox.min.y + mg.boundingBox.max.y;
            mouth.rotation.z = sad ? Math.PI : 0;
            mouth.position.y = sad ? mc : 0;
            const tooth = part('tooth');
            if (tooth)
                tooth.visible = !sad && !open;
            if (pupils)
                pupils.visible = this.touch.uBlink.value < .75;
            const up = this.mood === 'thinking' ? 1 : 0;
            this.look = (this.look ?? 0) + (up - (this.look ?? 0)) * Math.min(1, dt * 8);
            for (const e of [eyes, pupils])
                if (e)
                    e.position.set(.03 * this.look, .045 * this.look, 0);
            // Pupils run ahead of the head when it follows the pointer.
            const z = this.gaze, k = Math.min(1, dt * 14);
            z.x += (z.tx - z.x) * k;
            z.y += (z.ty - z.y) * k;
            if (pupils) {
                pupils.position.x += z.x * .034;
                pupils.position.y += z.y * .03;
            }
        }
        if (this.name === 'terminal') {
            const c = part('caret');
            if (c)
                c.visible = !on || t % 1.1 < .65;
        }
        if (this.name === 'rocket') {
            const f = part('flame');
            if (f) {
                const g = f.geometry;
                g.boundingBox ?? g.computeBoundingBox();
                const q = g.boundingBox;
                about(f, (q.min.x + q.max.x) / 2, q.max.y, (q.min.z + q.max.z) / 2, 1 + (on ? s(t * 23) * .09 + s(t * 37) * .06 : 0));
            }
        }
        if (this.name === 'bulb') {
            const r = part('rays');
            if (r)
                about(r, 0, 1.2, 0, 1 + (on ? s(t * 2.6) * .05 : 0));
        }
        return !!on || a > .01 || f.moving;
    }
    /** The other frame an object has for pictures: eyes shut, caret off, a short flame. */
    second(on) { this.touch.uBlink.value = on && info(this.name)?.second === 'blink' ? 1 : 0; this.other = on; for (const m of this.parts) {
        if (m.name === 'caret' || (this.name === 'bulb' && m.name === 'rays'))
            m.visible = !on;
        if (m.name === 'flame') {
            m.geometry.computeBoundingBox();
            const q = m.geometry.boundingBox, k = on ? .72 : 1;
            m.scale.setScalar(k);
            m.position.set((q.min.x + q.max.x) / 2 * (1 - k), q.max.y * (1 - k), (q.min.z + q.max.z) / 2 * (1 - k));
        }
    } }
    pose() {
        const s = this.pop.x, u = this.ball.x, k = Math.min(1, Math.max(0, u)), [bx, by2] = this.breath ?? [1, 1];
        this.body.scale.set((1 + (1 - s) * .55) * bx, s * by2, (1 + (1 - s) * .55) * bx);
        this.body.position.y = (this.lift ?? 0) * (1 - k) + (this.hover ?? 0);
        this.touch.uDent.value = this.dent.x;
        this.touch.uBall.value = u;
        const l = Math.max(0, (k - .82) / .18), q = l * l * (3 - 2 * l);
        this.lump.visible = q > .02;
        this.lump.scale.setScalar(q);
        this.lump.position.y = .86 * (1 - q);
        this.eyeY = this.eyeY === undefined ? (this.tall ?? 1.5) / 2 + (this.lift ?? 0) - .05 : this.eyeY + (((this.tall ?? 1.5) / 2 + (this.lift ?? 0) - .05) - this.eyeY) * (this.exact ? 1 : .12);
        const a = this.w / this.h, fit = Math.max(1, 1.02 / a), d = 8.1 * fit / this.zoom, y = this.eyeY;
        this.cam.aspect = a;
        const p = rad(this.pitch), t = rad(this.yaw);
        this.cam.position.set(Math.sin(-t) * Math.cos(p) * d, y + Math.sin(p) * d, Math.cos(t) * Math.cos(p) * d);
        this.cam.lookAt(0, y, 0);
        if (this.pan.x || this.pan.y) {
            this.cam.translateX(this.pan.x);
            this.cam.translateY(this.pan.y);
        }
        this.cam.updateProjectionMatrix();
    }
    sample(i, w = this.w, h = this.h) {
        this.sun.shadow.radius = this.moving ? 4.5 : 2;
        this.sun.shadow.normalBias = this.moving ? 0.07 : 0.045;
        const f = (n, b) => { let r = 0, k = 1; for (let x = n + 1; x > 0; x = Math.floor(x / b)) {
            k /= b;
            r += k * (x % b);
        } return r; };
        // The light keeps its place relative to the camera, so it always rakes across what you see.
        const u = Math.sqrt(f(i, 2)) * this.light.soft * 3.4, q = f(i, 3) * Math.PI * 2, at = this.sunAt(8).applyAxisAngle(new THREE.Vector3(0, 1, 0), -rad(this.yaw)), side = new THREE.Vector3().crossVectors(at, new THREE.Vector3(0, 1, 0)).normalize(), up = new THREE.Vector3().crossVectors(side, at).normalize();
        this.sun.position.copy(at).addScaledVector(side, Math.cos(q) * u).addScaledVector(up, Math.sin(q) * u);
        if (this.sun.position.y < 1.2)
            this.sun.position.y = 1.2;
        this.cam.setViewOffset(w, h, f(i, 5) - .5, f(i, 7) - .5, w, h);
        const r = this.r;
        r.setRenderTarget(this.one);
        r.clear();
        r.render(this.scene, this.cam);
        this.quad.material = this.add;
        this.add.uniforms.t.value = this.one.texture;
        r.setRenderTarget(this.sum);
        if (i === 0)
            r.clear();
        r.render(this.quad, this.flat);
    }
    present() { this.quad.material = this.show; this.show.uniforms.t.value = this.sum.texture; this.show.uniforms.n.value = this.n; this.r.setRenderTarget(null); this.r.clear(); this.r.render(this.quad, this.flat); }
    wake() { this.n = 0; if (!this.on) {
        this.on = true;
        this.last = performance.now();
        requestAnimationFrame(this.tick);
    } }
    tick(t) {
        if (!this.seen || !this.name || !this.sum || this.busy || this.gone) {
            this.on = false;
            return;
        }
        // Never above 60 frames a second, and 30 while only the gentle idle motion runs.
        const touched = this.held || this.ball.to || this.ball.x > .01 || this.dent.v || this.pop.v || Math.abs(this.toYaw - this.yaw) > .03;
        const gap = this.moving && !touched ? 33 : 16.7;
        if (t - this.last < gap - 5) {
            requestAnimationFrame(this.tick);
            return;
        }
        const dt = Math.min((t - this.last) / 1000, 0.034) || 0.016;
        this.last = t;
        let moving = false;
        for (const [s, k, c] of [[this.dent, this.dent.to ? 420 : 46, this.dent.to ? 30 : 9.5], [this.pop, 330, 15], [this.ball, this.ball.to ? 420 : 170, this.ball.to ? 34 : 14]]) {
            for (let j = 0; j < 2; j++) {
                s.v += ((s.to - s.x) * k - s.v * c) * dt / 2;
                s.x += s.v * dt / 2;
            }
            if (Math.abs(s.to - s.x) > 6e-4 || Math.abs(s.v) > 6e-3)
                moving = true;
            else {
                s.x = s.to;
                s.v = 0;
            }
        }
        const e = 1 - Math.exp(-dt * 11), dy = this.toYaw - this.yaw, dp = this.toPitch - this.pitch;
        if (Math.abs(dy) + Math.abs(dp) > .03) {
            this.yaw += dy * e;
            this.pitch += dp * e;
            moving = true;
        }
        if (this.balled && this.ball.x > .97) {
            const ok = this.balled;
            this.balled = null;
            ok();
        }
        if (this.act(dt))
            moving = true;
        if (moving || this.moving)
            this.n = 0;
        this.moving = moving;
        // On a slow machine, draw fewer pixels rather than fewer frames.
        if (moving && t - (this.prev ?? 0) < 200) {
            this.slow += (t - this.prev > gap + 10 ? 1 : -1);
            this.slow = Math.max(0, this.slow);
            if (this.slow > 40 && this.scale > .8) {
                this.scale = Math.max(.8, this.scale * .75);
                this.slow = 0;
                this.resize();
            }
        }
        this.prev = t;
        this.pose();
        const each = moving ? (touched && !this.small ? 2 : 1) : (this.small ? 2 : 4);
        for (let i = 0; i < each && this.n < this.max; i++) {
            this.sample(this.n);
            this.n++;
        }
        this.present();
        if (moving || this.n < this.max)
            requestAnimationFrame(this.tick);
        else {
            this.on = false;
            this.canvas.dataset.settled = '1';
        }
    }
    /** Drag turns the object, a press dents it. */
    controls() {
        const c = this.canvas, sig = { signal: this.off.signal }, ray = new THREE.Raycaster();
        let from = null;
        const hit = (e) => { const b = c.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), this.cam); return ray.intersectObjects(this.parts, false)[0]; };
        c.addEventListener('pointerdown', (e) => {
            if (e.button)
                return;
            this.held = true;
            from = { x: e.clientX, y: e.clientY, yaw: this.toYaw, pitch: this.toPitch, turned: false };
            this.cam.clearViewOffset();
            const h = hit(e);
            c.setPointerCapture(e.pointerId);
            if (h) {
                this.press(h.point, ray.ray.direction);
                this.dent.to = 0.3;
                this.pop.to = 0.9;
                if (this.sound)
                    squish();
                from.hit = true;
            }
        }, sig);
        c.addEventListener('pointermove', (e) => {
            if (!from) {
                if (e.pointerType === 'mouse') {
                    this.cam.clearViewOffset();
                    c.style.cursor = hit(e) ? 'pointer' : 'grab';
                }
                return;
            }
            const dx = e.clientX - from.x, dy = e.clientY - from.y;
            if (!from.turned && Math.hypot(dx, dy) < 6)
                return;
            from.turned = true;
            c.style.cursor = 'grabbing';
            this.let();
            this.toYaw = from.yaw + dx * .45;
            if (e.pointerType === 'mouse')
                this.toPitch = Math.max(-4, Math.min(70, from.pitch + dy * .3));
            this.wake();
        }, sig);
        const end = (e) => { if (!from)
            return; const tap = from.hit && !from.turned && e.type === 'pointerup'; from = null; this.held = false; c.style.cursor = ''; this.let(); if (tap)
            this.onpress?.(); };
        c.addEventListener('pointerup', end, sig);
        c.addEventListener('pointercancel', end, sig);
        c.addEventListener('keydown', (e) => { const k = { ArrowLeft: [-15, 0], ArrowRight: [15, 0], ArrowUp: [0, 8], ArrowDown: [0, -8] }[e.key]; if (k) {
            e.preventDefault();
            this.toYaw += k[0];
            this.toPitch = Math.max(-4, Math.min(70, this.toPitch + k[1]));
            this.wake();
        }
        else if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            this.squeeze();
            this.onpress?.();
        } }, sig);
    }
    press(point, dir) { this.touch.uAt.value.copy(this.body.worldToLocal(point.clone())); this.touch.uDir.value.copy(dir).normalize(); this.wake(); }
    let() { this.dent.to = 0; this.pop.to = 1; this.wake(); }
    squeeze() { if (this.sound)
        squish(); this.pop.v = -4; this.wake(); }
    /** A PNG of what is on the stage. crop trims empty space round it. */
    async png({ size = 2048, background = '', samples = 48, shadow = true, square = false, crop = false } = {}) {
        const keep = [this.w, this.h];
        this.busy = true;
        try {
            const a = square ? 1 : keep[0] / keep[1], max = Math.min(size, this.r.capabilities.maxTextureSize);
            let w = Math.round(a >= 1 ? max : max * a), h = Math.round(a >= 1 ? max / a : max);
            this.w = w;
            this.h = h;
            this.r.setSize(w, h, false);
            this.targets(w, h);
            const g = this.ground.visible;
            this.ground.visible = g && shadow;
            this.moving = false;
            this.exact = true;
            if (!this.other) {
                const m = this.motion;
                this.motion = 'none';
                this.amount = 0;
                this.act(0);
                this.motion = m;
            }
            this.pose();
            this.exact = false;
            this.n = 0;
            for (let i = 0; i < samples; i++) {
                this.sample(i);
                this.n++;
                if (i % 6 === 5)
                    await new Promise((r) => setTimeout(r, 0));
            }
            this.present();
            this.ground.visible = g;
            let c = document.createElement('canvas'), x = c.getContext('2d');
            c.width = w;
            c.height = h;
            if (background) {
                x.fillStyle = background;
                x.fillRect(0, 0, w, h);
            }
            x.drawImage(this.canvas, 0, 0);
            if (crop)
                c = trim(c);
            return await new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('empty image'))), 'image/png'));
        }
        finally {
            [this.w, this.h] = keep;
            this.r.setSize(this.w, this.h, false);
            this.targets(this.w, this.h);
            this.busy = false;
            this.on = false;
            this.wake();
        }
    }
    /** The object as a .glb with its colours and finish. */
    async glb() {
        const { GLTFExporter } = await import('three/addons/exporters/GLTFExporter.js'), root = new THREE.Group();
        root.name = this.name ?? 'clay';
        for (const m of this.parts) {
            const f = FINISH[this.finish], g = m.geometry.clone();
            g.deleteAttribute('eye');
            const mat = new THREE.MeshPhysicalMaterial({ name: m.name, color: m.material.color, roughness: f.roughness, clearcoat: f.clearcoat ?? 0, clearcoatRoughness: f.clearcoatRoughness ?? 0, vertexColors: true, transparent: this.finish === 'jelly', opacity: this.finish === 'jelly' ? 0.78 : 1 });
            const x = new THREE.Mesh(g, mat);
            x.name = m.name;
            root.add(x);
        }
        return new Blob([(await new GLTFExporter().parseAsync(root, { binary: true }))], { type: 'model/gltf-binary' });
    }
    /** Stop drawing and free the graphics memory. */
    dispose() { this.gone = true; this.off.abort(); this.ro.disconnect(); this.io.disconnect(); for (const m of [...this.parts, this.lump])
        m.material.dispose(); this.lump.geometry.dispose(); this.one?.dispose(); this.sum?.dispose(); this.envT?.dispose(); this.r.dispose(); }
}
function trim(c) {
    const { width: w, height: h } = c, d = c.getContext('2d').getImageData(0, 0, w, h).data;
    let l = w, r = 0, t = h, b = 0;
    for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++)
            if (d[(y * w + x) * 4 + 3] > 6) {
                if (x < l)
                    l = x;
                if (x > r)
                    r = x;
                if (y < t)
                    t = y;
                if (y > b)
                    b = y;
            }
    if (r <= l)
        return c;
    const o = document.createElement('canvas'), p = Math.round(w * .01);
    o.width = r - l + 1 + p * 2;
    o.height = b - t + 1 + p * 2;
    o.getContext('2d').drawImage(c, p - l, p - t);
    return o;
}
