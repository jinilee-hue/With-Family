"""Concept C round 2 screens: who's learning (podium path), plan (mini path), the transition plan, result over the map, back home.
uv run --with playwright --with pillow python tools/c_round2.py [--sizes 1280x800,1024x768,1920x1050]"""
import argparse, io, pathlib
from PIL import Image
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('--sizes', default='1280x800,1024x768,1920x1050'); a = ap.parse_args()
OUT = pathlib.Path.home() / '.cache/agent-scratch/phonics-path/c/r2'; OUT.mkdir(parents=True, exist_ok=True)
B = 'http://127.0.0.1:5311/c.html'
SEED = """() => { localStorage.setItem('pp.auth', JSON.stringify({ id: 'parent01', via: 'account', at: 1 }));
  localStorage.setItem('pp.learners', JSON.stringify([{ id: 'demo1', name: 'Mina', buddy: 'bobo' }, { id: 'demo2', name: 'Joon', buddy: 'nunu' }]));
  localStorage.setItem('pp.who', JSON.stringify('demo1')); }"""
shells = sorted(pathlib.Path.home().glob('Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell'))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=str(shells[-1]), args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    for size in a.sizes.split(','):
        W, H = map(int, size.split('x'))
        pg = b.new_page(viewport={'width': W, 'height': H})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        shots = []
        def shot(n): f = OUT / f'{n}_{W}.png'; pg.screenshot(path=str(f)); shots.append(f)
        go = lambda q, ms: (pg.goto(f'{B}?{q}'), pg.wait_for_timeout(ms))
        main = lambda: pg.evaluate("() => document.getElementById('btnMain').click()")
        go('reset', 600); pg.evaluate(SEED)
        go('at=who', 1600); shot('1-who')
        go('demo=4&lesson=3&nohint&stop=line2', 2600); shot('2-plan')
        # the transition: finish the learn part quickly by jumping the runner to its next part
        go('demo=4&lesson=3&nohint&stop=lsc', 2200); main(); pg.wait_for_timeout(3200)
        pg.wait_for_selector('#btnMain:not(.off)', timeout=8000); main(); pg.wait_for_timeout(900); shot('3-plan-mid')
        go('demo=4&lesson=3&nohint&stop=song-dance', 3600)
        pg.wait_for_selector('#btnMain:not(.off)', timeout=8000); main(); pg.wait_for_timeout(1200); shot('4-result-in'); pg.wait_for_timeout(3600); shot('5-result')
        pg.evaluate("() => document.getElementById('btnHome').click()"); pg.wait_for_timeout(1500); shot('6-home-pop'); pg.wait_for_timeout(2600); shot('7-home-after')
        print(size, 'errors:', errs or 'none', flush=True)
        ims = [Image.open(f).convert('RGB') for f in shots]; w, h = 640, int(640 * H / W)
        sheet = Image.new('RGB', (w * 2, h * ((len(ims) + 1) // 2)), 'white')
        for i, im in enumerate(ims): sheet.paste(im.resize((w, h)), ((i % 2) * w, (i // 2) * h))
        sheet.save(OUT / f'sheet_{W}.png')
        pg.close()
    b.close()
