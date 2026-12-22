"""Photographs every object in every palette. Run after a build: python3 scripts/shoot.py [test]"""
import base64, functools, http.server, io, os, re, sys, threading, time
from PIL import Image
from playwright.sync_api import sync_playwright
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); S = os.path.join(R, 'site'); P = os.path.join(R, 'package')
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
    def translate_path(s, p):
        p = p.split('?')[0]
        if p == '/shoot.html': return os.path.join(R, 'scripts/shoot.html')
        return os.path.join(P, p[5:]) if p.startswith('/pkg/') else os.path.join(S, p.lstrip('/'))
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
data = open(os.path.join(P, 'src/data.ts')).read(); objs = [(m, '"second"' in l) for l in data.splitlines() for m in re.findall(r'"name":"(\w+)"', l)]
YAW = dict(terminal=-20, pizza=-20, heart=-18, star=-18)
def fit(ims, out=320):
    """Same crop for both frames, standing on the same line."""
    b = ims[0].getbbox(); w, h = b[2] - b[0], b[3] - b[1]; k = min(.9 * out / w, .88 * out / h); r = []
    for i in ims:
        c = i.crop(b).resize((round(w * k), round(h * k)), Image.LANCZOS); o = Image.new('RGBA', (out, out)); o.paste(c, ((out - c.width) // 2, round(out * .94) - c.height)); r.append(o)
    return r
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'])
    g = b.new_page(); g.on('console', lambda m: 'GPU stall' in m.text or print('LOG', m.text[:600])); g.on('pageerror', lambda e: print('ERR', e)); g.goto(f'http://127.0.0.1:{srv.server_port}/shoot.html'); g.wait_for_function('window.ok', timeout=30000)
    get = lambda o, opt={}, sec=False: [Image.open(io.BytesIO(base64.b64decode(x))).convert('RGBA') for x in g.evaluate('([o,p,s])=>shot(o,p,s)', [o, opt, sec])]
    if sys.argv[1:] == ['test']:
        t = [*fit(get({'name': 'robot'}, {}, True)), *[get({'name': n, 'ball': v, 'zoom': 1.2}, {'shadow': True})[0].resize((320, 320)) for n, v in (('rocket', 0), ('rocket', .5), ('rocket', 1), ('donut', 1), ('cactus', .25), ('cactus', -.1))]]
        o = Image.new('RGB', (1280, 640), '#d9cdee'); [o.paste(i, (n % 4 * 320, n // 4 * 320), i) for n, i in enumerate(t)]; o.save('/tmp/t.png')
    else:
        t = time.time()
        for pal in 'press pastel toybox seaside garden porcelain'.split():
            d = os.path.join(P, 'img', pal); os.makedirs(d, exist_ok=True)
            for n, two in objs:
                for f, i in zip(('', '-2'), fit(get({'name': n, 'palette': pal, 'yaw': YAW.get(n, -28)}, {}, two))):
                    i.save(f'{d}/{n}{f}.webp', quality=84, method=5)
                    if pal == 'press': os.makedirs(P + '/img/small', exist_ok=True); i.resize((224, 224), Image.LANCZOS).save(f'{P}/img/small/{n}{f}.webp', quality=80, method=6)
            print(pal, round(time.time() - t), flush=True)
    b.close()
