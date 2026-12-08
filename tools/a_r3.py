"""Concept A round 3 check: home (parent strip), Lessons (goal lines), Parents tab, the learning header with the For parents sheet open,
plan and result — at 1280×800, 1024×768 and 1920×1050.  uv run --with playwright --with pillow python tools/a_r3.py"""
import pathlib
from PIL import Image
from playwright.sync_api import sync_playwright
out = pathlib.Path.home() / '.cache/agent-scratch/phonics-path/a/r3'; out.mkdir(parents=True, exist_ok=True)
SEED = """() => { localStorage.setItem('pp.auth', JSON.stringify({ id: 'parent01', via: 'account', at: 1 }));
  localStorage.setItem('pp.learners', JSON.stringify([{ id: 'demo1', name: 'Mina', buddy: 'bobo' }])); localStorage.setItem('pp.who', JSON.stringify('demo1')); }"""
shells = sorted(pathlib.Path.home().glob('Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell'))
names = ['home', 'path', 'parents', 'parents_low', 'me', 'sheet', 'plan', 'quiz']
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=str(shells[-1]), args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'])
    for size in ('1280x800', '1024x768', '1920x1050'):
        W, H = map(int, size.split('x'))
        pg = b.new_page(viewport={'width': W, 'height': H})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        go = lambda q, ms=2400: (pg.goto(f'http://127.0.0.1:5311/a.html?{q}'), pg.wait_for_timeout(ms))
        shot = lambda n: pg.screenshot(path=str(out / f'{n}_{W}.png'))
        go('reset', 600); pg.evaluate(SEED)
        go('at=home&demo=4&lesson=3&nohint'); shot('home')
        go('at=path&demo=4&lesson=3&nohint'); shot('path')
        go('at=parents&demo=4&lesson=3&nohint'); shot('parents')
        pg.evaluate("document.getElementById('aMain').scrollTop = 99999"); pg.wait_for_timeout(500); shot('parents_low')
        go('at=me&demo=4&lesson=3&nohint'); shot('me')
        go('demo=4&lesson=3&nohint&stop=build', 3000); pg.click('#btnParent'); pg.wait_for_timeout(800); shot('sheet')
        go('demo=4&lesson=3&nohint&stop=line2', 2400); shot('plan')
        go('demo=4&lesson=3&nohint&stop=learn-blend', 1800); pg.evaluate("document.getElementById('btnMain').click()"); pg.wait_for_timeout(2600); shot('quiz')
        print(size, 'errors:', errs or 'none', flush=True)
        pg.close()
    b.close()
for W in (1280, 1024, 1920):
    ims = [Image.open(out / f'{n}_{W}.png') for n in names]; w, h = ims[0].size; k = 640 / w
    sh = Image.new('RGB', (1280, int(h * k) * 4), 'white')
    for i, im in enumerate(ims): sh.paste(im.resize((640, int(h * k))), ((i % 2) * 640, (i // 2) * int(h * k)))
    sh.save(out / f'sheet_{W}.png')
