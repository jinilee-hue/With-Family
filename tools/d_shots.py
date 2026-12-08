"""Concept D ("Cards") screenshots: every shell page, the way in and the learning states at one size.
uv run -q --with playwright python tools/d_shots.py [--size 1280x800] [--mobile] [--only home,login,...]
Writes ~/.cache/agent-scratch/phonics-path/d/<size>/<name>.png and prints page errors."""
import argparse, pathlib
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('--size', default='1280x800'); ap.add_argument('--mobile', action='store_true'); ap.add_argument('--only', default='')
a = ap.parse_args(); W, H = map(int, a.size.split('x'))
OUT = pathlib.Path.home() / f'.cache/agent-scratch/phonics-path/d/{a.size}'; OUT.mkdir(parents=True, exist_ok=True)
BASE = 'http://127.0.0.1:5311/d.html'
SEED = """() => { localStorage.setItem('pp.auth', JSON.stringify({ id: 'parent01', via: 'account', at: 1 }));
  localStorage.setItem('pp.learners', JSON.stringify([{ id: 'demo1', name: 'Mina', buddy: 'bobo' }, { id: 'demo2', name: 'Joon', buddy: 'nunu' }]));
  localStorage.setItem('pp.who', JSON.stringify('demo1')); localStorage.setItem('pp.guided', JSON.stringify({ demo1: 1, demo2: 1 })); }"""
FAKE_CHECK = """() => { const L = PP.API.COURSE.lessons.find(l => l.n === 3);
  PP.startLesson({ kind: 'node', L, key: 'L3.flowcheck', n: { id: 'flowcheck', name: 'Check', kind: 'review', sec: 'Check', parts: [{ type: 'quiz', node: 'l3-meet' }] } }); }"""
D = 'demo=4&lesson=3&nohint'
SHOTS = [
    ('splash', 'at=splash', 2800, None), ('login', 'at=login', 1800, None), ('who', 'at=who', 1800, None),
    ('add', 'at=who', 1800, "() => document.getElementById('whoAdd').click()"),
    ('guide', 'at=guide', 2200, None),
    ('home', f'at=home&{D}', 2400, None),
    ('detail', f'at=home&{D}', 2400, "() => { const c = document.querySelector('.d-card.focus'); const r = c.getBoundingClientRect(); const o = { clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, pointerId: 1, bubbles: true }; c.dispatchEvent(new PointerEvent('pointerdown', o)); c.dispatchEvent(new PointerEvent('pointerup', o)); }"),
    ('filter', f'at=home&{D}', 2200, "() => document.querySelector('[data-filter=\"chant\"]').click()"),
    ('path', f'at=path&{D}', 2400, None), ('songs', f'at=songs&{D}', 2400, None), ('me', f'at=me&{D}', 2400, None),
    ('parents', f'at=parents&{D}', 2400, None),
    ('p-flow', f'at=parents&tab=flow&{D}', 2400, None), ('p-week', f'at=parents&tab=week&{D}', 2400, None),
    ('p-help', f'at=parents&tab=help&{D}', 2400, None), ('p-guide', f'at=parents&tab=guide&{D}', 2400, None), ('p-faq', f'at=parents&tab=faq&{D}', 2400, None),
    ('plan', f'{D}&stop=line2', 2600, None),
    ('build', f'{D}&stop=build', 3600, "() => { for (const c of ['S', 'a']) { const t = [...document.querySelectorAll('#tiles .tile:not(.used)')].find(e => e.dataset.c === c); t && t.click(); } }"),
    ('right', D, 1600, FAKE_CHECK + "; ", ),
    ('chant', f'{D}&stop=lsc', 2400, "() => document.getElementById('btnMain').click()"),
    ('psheet', f'{D}&stop=build', 3400, "() => document.getElementById('btnParent').click()"),
    ('result', f'{D}&stop=song-dance', 3600, "() => document.getElementById('btnMain').click()"),
]
shells = sorted(pathlib.Path.home().glob('Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell'))
only = set(a.only.split(',')) if a.only else None
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=str(shells[-1]), args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    kw = dict(viewport={'width': W, 'height': H})
    if a.mobile: kw.update(device_scale_factor=2, is_mobile=True, has_touch=True)
    for name, q, ms, js in SHOTS:
        if only and name not in only: continue
        pg = b.new_page(**kw); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(f'{BASE}?reset'); pg.evaluate('() => localStorage.clear()')
        if name not in ('splash', 'login'): pg.evaluate(SEED)
        if name == 'guide': pg.evaluate("() => localStorage.removeItem('pp.guided')")
        pg.goto(f'{BASE}?{q}'); pg.wait_for_timeout(ms)
        if name == 'right':
            pg.evaluate(FAKE_CHECK); pg.wait_for_timeout(3000)
            pg.evaluate("() => { const t = [...document.querySelectorAll('.ltile')].find(e => e.dataset.c.toLowerCase() === 's'); t && t.click(); }"); pg.wait_for_timeout(300)
            pg.evaluate("() => document.getElementById('btnMain').click()"); pg.wait_for_timeout(1500)
        elif js:
            if name == 'result': pg.wait_for_selector('#btnMain:not(.off)', timeout=9000)
            pg.evaluate(js); pg.wait_for_timeout({'detail': 1200, 'result': 5200, 'chant': 3600, 'add': 900}.get(name, 900))
        pg.screenshot(path=str(OUT / f'{name}.png'))
        print(f'{name:9}', 'errors:', errs or 'none', flush=True)
        pg.close()
    b.close()
print(OUT)
