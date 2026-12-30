# Draws the small mascot pictures on the home page and the link preview: python3 scripts/mascots.py (needs playwright and Pillow).
import base64, functools, http.server, io, pathlib, threading
from PIL import Image
from playwright.sync_api import sync_playwright
site = pathlib.Path(__file__).resolve().parent.parent / 'site'; out = site / 'img/mascots'; out.mkdir(exist_ok=True)
NAMES = ['Biscuit', 'Moss', 'Juniper', 'Otto', 'Waffle', 'Comet', 'Nimbus', 'Pickle', 'Tofu', 'Domino', 'Marble', 'Clover']
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(site))); threading.Thread(target=srv.serve_forever, daemon=True).start()
base = f'http://localhost:{srv.server_port}'
page = '''<script type="importmap">{"imports":{"three":"/vendor/three.module.min.js","three/addons/":"/vendor/addons/"}}</script><style>@font-face{font-family:F;src:url(/vendor/fredoka-latin-wght-normal.woff2);font-weight:300 700}</style><div style="width:460px;height:460px"><canvas id=c></canvas></div><script type="module">
import {Stage} from '/thumbclay/stage.js'; import {mascot} from '/thumbclay/mascot.js'; const s = new Stage(document.getElementById('c'), {files:'.', still:true, yaw:-14, pitch:8, zoom:1.15}); await document.fonts.load('600 80px F');
const b64 = async (b) => { const u = new Uint8Array(await b.arrayBuffer()); let t = ''; for (const x of u) t += String.fromCharCode(x); return btoa(t); };
window.shot = async (name, size, shadow) => { await s.set(mascot(name, {files:'.'})); return b64(await s.png({size, samples:32, square:true, shadow, crop:!shadow})); };
window.og = async (names) => { const c = document.createElement('canvas'); c.width = 1200; c.height = 630; const x = c.getContext('2d'); x.fillStyle = '#c4e2de'; x.fillRect(0,0,1200,630); x.fillStyle = '#3b2c50'; x.textAlign = 'center'; x.font = '600 82px F'; x.letterSpacing = '-3px'; x.fillText("Type your app's name.", 600, 118); x.fillText('Get its clay mascot.', 600, 204);
  for (const [i, n] of names.entries()) { await s.set(mascot(n, {files:'.'})); const a = await createImageBitmap(await s.png({size:900, samples:32, square:true})); const k = i === 1 ? 500 : 400; x.drawImage(a, 600 + (i-1)*340 - k/2, 660 - k, k, k); } return c.toDataURL('image/png').split(',')[1]; };
window.ready = 1;</script>'''
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); t = b.new_page()
    t.route('**/draw', lambda r: r.fulfill(body='<!doctype html>' + page, content_type='text/html')); t.goto(base + '/draw'); t.wait_for_function('window.ready', timeout=90000)
    for n in NAMES:
        im = Image.open(io.BytesIO(base64.b64decode(t.evaluate('n => window.shot(n, 720, false)', n)))).convert('RGBA'); k = 340 / max(im.size); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        c = Image.new('RGBA', (360, 360)); c.alpha_composite(im, ((360 - im.width) // 2, 352 - im.height)); c.save(out / f'{n.lower()}.webp', quality=86)
    (site / 'img/og.png').write_bytes(base64.b64decode(t.evaluate("n => window.og(n)", ['Waffle', 'Otto', 'Tofu'])))
    (site / 'img/hero.webp').write_bytes(b''); im = Image.open(io.BytesIO(base64.b64decode(t.evaluate("n => window.shot(n, 900, true)", 'Pebble')))); im.save(site / 'img/hero.webp', quality=86); b.close()
