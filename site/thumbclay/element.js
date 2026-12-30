// <thumb-clay name="robot" motion="idle"></thumb-clay>, for Vue, Svelte, Astro and plain HTML.
import { filesUrl } from './base.js';
import { css } from './css.js';
import { objects } from './data.js';
const inFolder = (url) => (palette, file) => `${url.replace(/\/$/, '')}/img/${palette}/${file}`;
let find = inFolder(filesUrl);
/** Serve pictures from your own folder, or give a function that returns each picture's address. Call it before the elements appear. */
export function setFiles(from) { find = typeof from === 'string' ? inFolder(from) : from; }
const Base = (typeof HTMLElement === 'undefined' ? class {
} : HTMLElement);
export class ThumbClay extends Base {
    static observedAttributes = ['name', 'size', 'palette', 'motion', 'mood', 'play', 'press', 'stop-motion', 'shadow', 'label', 'files'];
    connectedCallback() { this.draw(); }
    attributeChangedCallback() { if (this.isConnected)
        this.draw(); }
    draw() {
        const at = (k) => this.getAttribute(k), name = at('name') ?? '', o = objects.find((x) => x.name === name), root = this.shadowRoot ?? this.attachShadow({ mode: 'open' }), m = at('motion'), mood = at('mood'), kind = mood ? undefined : m === 'idle' ? o?.idle : m, shut = mood === 'sleeping' && o?.second === 'blink';
        if (!o) {
            root.replaceChildren();
            return;
        }
        let h = 7;
        for (const c of name)
            h = (h * 31 + c.charCodeAt(0)) % 997;
        const style = document.createElement('style'), box = document.createElement('span'), body = document.createElement('span');
        style.textContent = `:host{display:inline-block;width:var(--size,96px);aspect-ratio:1;line-height:0}.tc{position:relative;display:block;width:100%;height:100%}.tc-body{position:absolute;inset:0}.tc-body img{position:absolute;inset:0;width:100%;height:100%}.tc-second{opacity:0}${css}`;
        const size = Number(at('size'));
        if (size > 0)
            this.style.setProperty('--size', `${size}px`);
        if (at('label')) {
            this.setAttribute('role', 'img');
            this.setAttribute('aria-label', at('label'));
        }
        else if (!this.hasAttribute('role'))
            this.setAttribute('aria-hidden', 'true');
        box.className = ['tc', kind && `tc-${kind}`, mood && `tc-mood-${mood}`, at('play') === 'hover' && 'tc-on-hover', this.hasAttribute('press') && 'tc-press', this.hasAttribute('stop-motion') && 'tc-stop'].filter(Boolean).join(' ');
        box.style.setProperty('--tc-at', `${(-h / 200).toFixed(2)}s`);
        if (this.hasAttribute('shadow')) {
            const i = document.createElement('i');
            i.className = 'tc-shadow';
            box.append(i);
        }
        const add = (f, c = '') => { const i = new Image(); i.alt = ''; i.draggable = false; i.decoding = 'async'; i.className = c; if (this.getAttribute('loading') === 'lazy')
            i.loading = 'lazy'; i.src = (at('files') ? inFolder(at('files')) : find)(at('palette') ?? 'press', `${name}${f}.webp`); body.append(i); };
        body.className = 'tc-body';
        add('');
        if ((kind && o.second) || shut)
            add('-2', `tc-second tc-${shut ? 'shut' : o.second}`);
        box.append(body);
        root.replaceChildren(style, box);
    }
}
if (typeof customElements !== 'undefined' && !customElements.get('thumb-clay'))
    customElements.define('thumb-clay', ThumbClay);
