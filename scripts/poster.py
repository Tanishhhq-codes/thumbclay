"""Photographs the home page's 3D object, at rest, for the still shown while it loads.
Serve site/ first:  npx serve site -l 4173   then:  python3 scripts/poster.py
"""
import base64, io, pathlib
from PIL import Image
from playwright.sync_api import sync_playwright

out = pathlib.Path(__file__).parent.parent / "site/img/hero.webp"
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    page = b.new_page(viewport={"width": 900, "height": 900}, reduced_motion="reduce")
    page.goto("http://localhost:4173/", wait_until="load")
    page.wait_for_function("window.hero && window.hero.n > 0", timeout=120000)
    # A square stage, so object-fit: contain lines up with the live view at any shape.
    page.add_style_tag(content="html,body,.hero{background:transparent!important}body *{visibility:hidden!important;transition:none!important}"
                       "#lump{visibility:visible!important;position:fixed!important;inset:0 auto auto 0!important;width:900px!important;height:900px!important;min-height:0!important;margin:0!important}"
                       "#heroclay{visibility:visible!important;outline:none}")
    page.wait_for_timeout(1500)
    page.wait_for_function("window.hero.n >= window.hero.max", timeout=180000)
    png = page.locator("#heroclay").screenshot(omit_background=True)
    Image.open(io.BytesIO(png)).save(out, "WEBP", quality=88, method=6)
    b.close()
print(out, out.stat().st_size)
