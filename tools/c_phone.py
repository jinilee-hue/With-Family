"""Concept C on phones (round 4) + the tablet before/after check.
uv run --with playwright --with pillow python tools/c_phone.py TAG [--only portrait,land,tablet]
→ ~/.cache/agent-scratch/phonics-path/c/r4/<TAG>/… + sheet_<group>.png"""
import argparse, io, pathlib
from PIL import Image
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('tag'); ap.add_argument('--only', default='portrait,land,tablet')
a = ap.parse_args(); groups = a.only.split(',')
OUT = pathlib.Path.home() / '.cache/agent-scratch/phonics-path/c/r4' / a.tag; OUT.mkdir(parents=True, exist_ok=True)
BASE = 'http://127.0.0.1:5311/c.html?'
SEED = """() => { localStorage.setItem('pp.auth', JSON.stringify({ id: 'parent01', via: 'account', at: 1 }));
  localStorage.setItem('pp.learners', JSON.stringify([{ id: 'demo1', name: 'Mina', buddy: 'bobo' }, { id: 'demo2', name: 'Joon', buddy: 'nunu' }]));
  localStorage.setItem('pp.who', JSON.stringify('demo1')); }"""
FAKE_CHECK = """() => { const L = PP.API.COURSE.lessons.find(l => l.n === 3);
  PP.startLesson({ kind: 'node', L, key: 'L3.flowcheck', n: { id: 'flowcheck', name: 'Check', kind: 'review', sec: 'Check', parts: [{ type: 'quiz', node: 'l3-meet' }] } }); }"""
shells = sorted(pathlib.Path.home().glob('Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell'))
sheets = {}
errs = []


def run(b, W, H, mobile, steps, group):
    pg = b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=2 if mobile else 1, is_mobile=mobile, has_touch=mobile)
    pg.on('pageerror', lambda e: errs.append(f'{W}x{H}: {e}'))
    pg.on('console', lambda m: errs.append(f'{W}x{H}: {m.text}') if m.type == 'error' else None)
    pg.goto(BASE + 'reset'); pg.evaluate(SEED)
    for name, q, act, ms in steps:
        if q is not None: pg.goto(BASE + q); pg.wait_for_timeout(ms)
        if act: pg.evaluate(act); pg.wait_for_timeout(1400)
        f = OUT / f'{group}_{W}x{H}_{name}.png'; pg.screenshot(path=str(f))
        sheets.setdefault(f'{group}_{W}x{H}', []).append(f)
    pg.close()


D = 'demo=4&lesson=3&nohint'
MAIN = "() => document.getElementById('btnMain').click()"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=str(shells[-1]), args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    if 'portrait' in groups:
        run(b, 390, 844, True, [
            ('splash', 'at=splash', None, 2600), ('login', 'at=login', None, 1600), ('who', 'at=who', None, 1600),
            ('parents', f'at=parents&{D}', None, 2400), ('home', f'at=home&{D}', None, 2400),
            ('lesson', f'{D}&stop=build', None, 3200),
        ], 'portrait')
    if 'land' in groups:
        steps = [('home', f'at=home&{D}', None, 2600), ('streak', f'at=streak&{D}', None, 2000), ('me', f'at=me&{D}', None, 2000),
                 ('songs', f'at=songs&{D}', None, 2000), ('parents', f'at=parents&{D}', None, 2200),
                 ('plan', f'{D}&stop=line2', None, 2600), ('build', f'{D}&stop=build', "() => { for (const c of ['S','a']) { const t = [...document.querySelectorAll('#tiles .tile:not(.used)')].find(e => e.dataset.c === c); t && t.click(); } }", 3200),
                 ('sheet', None, "() => document.getElementById('btnParent').click()", 0),
                 ('right', D, "() => new Promise(r => { (" + FAKE_CHECK + ")(); setTimeout(() => { const t = [...document.querySelectorAll('.ltile')].find(e => e.dataset.c.toLowerCase() === 's'); t && t.click(); setTimeout(() => { document.getElementById('btnMain').click(); setTimeout(r, 1500); }, 300); }, 3000); })", 1800),
                 ('frame', f'{D}&stop=lsc', "() => document.getElementById('btnMain').click()", 2200),
                 ('trace', f'{D}&stop=trace', None, 3000),
                 ('result', f'{D}&stop=song-dance', "() => new Promise(r => { const t = setInterval(() => { const m = document.getElementById('btnMain'); if (!m.classList.contains('off')) { clearInterval(t); m.click(); setTimeout(r, 5200); } }, 200); })", 3400)]
        for W, H in ((844, 390), (932, 430), (667, 375)):
            run(b, W, H, True, steps if W == 844 else [s for s in steps if s[0] in ('home', 'parents', 'build', 'right', 'result')], 'land')
    if 'tablet' in groups:
        for W, H in ((1280, 800), (1024, 768), (1920, 1050)):
            run(b, W, H, False, [('home', f'at=home&{D}', None, 2600), ('parents', f'at=parents&{D}', None, 2200), ('build', f'{D}&stop=build', None, 3200),
                                 ('result', f'{D}&stop=song-dance', "() => new Promise(r => { const t = setInterval(() => { const m = document.getElementById('btnMain'); if (!m.classList.contains('off')) { clearInterval(t); m.click(); setTimeout(r, 5200); } }, 200); })", 3400)], 'tablet')
    b.close()
for key, files in sheets.items():
    ims = [Image.open(f).convert('RGB') for f in files]
    w0 = 520 if ims[0].size[0] > ims[0].size[1] else 260
    ims = [im.resize((w0, int(w0 * im.size[1] / im.size[0]))) for im in ims]
    cols = 3 if w0 == 520 else 7
    hmax = max(im.size[1] for im in ims)
    rows = (len(ims) + cols - 1) // cols
    sh = Image.new('RGB', (cols * (w0 + 8), rows * (hmax + 8)), '#888')
    for i, im in enumerate(ims): sh.paste(im, ((i % cols) * (w0 + 8), (i // cols) * (hmax + 8)))
    sh.save(OUT / f'sheet_{key}.png')
print('errors:', errs or 'none')
print(sorted(p.name for p in OUT.glob('sheet_*.png')))
