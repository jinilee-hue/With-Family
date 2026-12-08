"""Concept C round 5: every child page + learning on a PORTRAIT phone, the usage guide (Parents page + start guide).
uv run --with playwright --with pillow python tools/c_r5.py TAG [--only portrait,small,big,land,tablet]
→ ~/.cache/agent-scratch/phonics-path/c/r5/<TAG>/… + sheet_<group>_<size>.png"""
import argparse, pathlib
from PIL import Image
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('tag'); ap.add_argument('--only', default='portrait,small,big,land,tablet')
a = ap.parse_args(); groups = a.only.split(',')
OUT = pathlib.Path.home() / '.cache/agent-scratch/phonics-path/c/r5' / a.tag; OUT.mkdir(parents=True, exist_ok=True)
BASE = 'http://127.0.0.1:5311/c.html?'
SEED = """() => { localStorage.setItem('pp.auth', JSON.stringify({ id: 'parent01', via: 'account', at: 1 }));
  localStorage.setItem('pp.learners', JSON.stringify([{ id: 'demo1', name: 'Mina', buddy: 'bobo' }, { id: 'demo2', name: 'Joon', buddy: 'nunu' }]));
  localStorage.setItem('pp.who', JSON.stringify('demo1')); localStorage.setItem('pp.guided', JSON.stringify({ demo1: 1, demo2: 1 })); }"""
FAKE_CHECK = """() => { const L = PP.API.COURSE.lessons.find(l => l.n === 3);
  PP.startLesson({ kind: 'node', L, key: 'L3.flowcheck', n: { id: 'flowcheck', name: 'Check', kind: 'review', sec: 'Check', parts: [{ type: 'quiz', node: 'l3-meet' }] } }); }"""
RESULT = "() => new Promise(r => { const t = setInterval(() => { const m = document.getElementById('btnMain'); if (!m.classList.contains('off')) { clearInterval(t); m.click(); setTimeout(r, 5200); } }, 200); })"
RIGHT = "() => new Promise(r => { (" + FAKE_CHECK + ")(); setTimeout(() => { const t = [...document.querySelectorAll('.ltile')].find(e => e.dataset.c.toLowerCase() === 's'); t && t.click(); setTimeout(() => { document.getElementById('btnMain').click(); setTimeout(r, 1500); }, 300); }, 3000); })"
BUILD = "() => { for (const c of ['S','a']) { const t = [...document.querySelectorAll('#tiles .tile:not(.used)')].find(e => e.dataset.c === c); t && t.click(); } }"
TO_GUIDE = "() => { const g = document.querySelector('.p-guide'); g.scrollIntoView({ block: 'start' }); const pg = g.closest('.c-page'); pg.scrollTop -= 90; }"
TO_FAQ = "() => { const g = document.querySelector('.g-faq'); g.scrollIntoView({ block: 'start' }); g.closest('.c-page').scrollTop -= 90; }"
MAP_TOP = "() => { document.getElementById('cmap').scrollTop = 0; }"
NEXT = "() => document.getElementById('gdNext').click()"
D = 'demo=4&lesson=3&nohint'
shells = sorted(pathlib.Path.home().glob('Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell'))
sheets, errs, notes = {}, [], []
MEASURE = """() => { const r = []; const vw = innerWidth;
  document.querySelectorAll('button, .c-nav, summary').forEach(e => { const b = e.getBoundingClientRect(); if (!b.width || getComputedStyle(e).visibility === 'hidden') return;
    if (b.right > vw + 1 || b.left < -1) { const inScroll = e.closest('.c-map, .c-tabs'); if (!inScroll) r.push('offscreen-x ' + (e.id || e.className).toString().slice(0, 40) + ' ' + Math.round(b.left) + '..' + Math.round(b.right)); } });
  const sw = document.scrollingElement.scrollWidth; if (sw > vw + 1) r.push('page scroll-x ' + sw);
  return r; }"""


def run(b, W, H, mobile, steps, group):
    pg = b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=2 if mobile else 1, is_mobile=mobile, has_touch=mobile)
    pg.on('pageerror', lambda e: errs.append(f'{W}x{H}: {e}'))
    pg.on('console', lambda m: errs.append(f'{W}x{H}: {m.text}') if m.type == 'error' else None)
    pg.goto(BASE + 'reset'); pg.evaluate(SEED)
    for name, q, act, ms in steps:
        if q is not None: pg.goto(BASE + q); pg.wait_for_timeout(ms)
        if act: pg.evaluate(act); pg.wait_for_timeout(1400)
        f = OUT / f'{group}_{W}x{H}_{name}.png'; pg.screenshot(path=str(f))
        bad = pg.evaluate(MEASURE)
        if bad: notes.append(f'{W}x{H} {name}: {bad[:4]}')
        sheets.setdefault(f'{group}_{W}x{H}', []).append(f)
    pg.close()


FULL = [('guide1', 'at=guide', None, 2400), ('guide2', None, NEXT, 0), ('guide3', None, NEXT, 0), ('guide4', None, NEXT, 0),
        ('home', f'at=home&{D}', None, 2600), ('home-top', None, MAP_TOP, 0),
        ('streak', f'at=streak&{D}', None, 2000), ('songs', f'at=songs&{D}', None, 2000), ('games', f'at=games&{D}', None, 2000), ('me', f'at=me&{D}', None, 2000),
        ('parents', f'at=parents&{D}', None, 2200), ('p-guide', None, TO_GUIDE, 0), ('p-faq', None, TO_FAQ, 0),
        ('plan', f'{D}&stop=line2', None, 2600), ('build', f'{D}&stop=build', BUILD, 3200),
        ('sheet', None, "() => document.getElementById('btnParent').click()", 0),
        ('right', D, RIGHT, 1800), ('frame', f'{D}&stop=lsc', "() => document.getElementById('btnMain').click()", 2200),
        ('trace', f'{D}&stop=trace', None, 3000), ('match', f'{D}&stop=line3', None, 3000), ('result', f'{D}&stop=song-dance', RESULT, 3400)]
SHORT = [s for s in FULL if s[0] in ('guide1', 'guide2', 'home', 'streak', 'parents', 'p-guide', 'plan', 'build', 'right', 'result')]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=str(shells[-1]), args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    if 'portrait' in groups: run(b, 390, 844, True, FULL, 'portrait')
    if 'small' in groups: run(b, 375, 667, True, SHORT, 'portrait')
    if 'big' in groups: run(b, 430, 932, True, SHORT, 'portrait')
    if 'land' in groups: run(b, 844, 390, True, [s for s in FULL if s[0] in ('guide1', 'guide2', 'parents', 'p-guide', 'p-faq', 'home', 'plan', 'result')], 'land')
    if 'tablet' in groups: run(b, 1280, 800, False, [s for s in FULL if s[0] in ('guide1', 'guide2', 'guide3', 'guide4', 'home', 'parents', 'p-guide', 'p-faq', 'plan', 'build', 'result')], 'tablet')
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
print('layout notes:', notes or 'none')
print(sorted(p.name for p in OUT.glob('sheet_*.png')))
