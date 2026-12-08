"""Concept E (Arcade) screenshots: every page + learning state at one size. Writes ~/.cache/agent-scratch/phonics-path/e/<size>/<name>.png
uv run --with playwright python tools/e_shots.py [--size 1280x800] [--mobile] [--only name,name]"""
import argparse, pathlib
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('--size', default='1280x800'); ap.add_argument('--mobile', action='store_true'); ap.add_argument('--only', default='')
a = ap.parse_args(); W, H = map(int, a.size.split('x'))
OUT = pathlib.Path.home() / f'.cache/agent-scratch/phonics-path/e/{a.size}'; OUT.mkdir(parents=True, exist_ok=True)
B = 'http://127.0.0.1:5311/e.html'
SEED = """() => { localStorage.setItem('pp.auth', JSON.stringify({ id: 'parent01', via: 'account', at: 1 }));
  localStorage.setItem('pp.learners', JSON.stringify([{ id: 'demo1', name: 'Mina', buddy: 'bobo' }, { id: 'demo2', name: 'Joon', buddy: 'nunu' }]));
  localStorage.setItem('pp.who', JSON.stringify('demo1')); localStorage.setItem('pp.guided', JSON.stringify({ demo1: 1, demo2: 1 })); }"""
FAKE_CHECK = """() => { const L = PP.API.COURSE.lessons.find(l => l.n === 3);
  PP.startLesson({ kind: 'node', L, key: 'L3.flowcheck', n: { id: 'flowcheck', name: 'Check', kind: 'review', sec: 'Check', parts: [{ type: 'quiz', node: 'l3-meet' }] } }); }"""
shells = sorted(pathlib.Path.home().glob('Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell'))
only = set(filter(None, a.only.split(',')))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=str(shells[-1]), args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    kw = dict(viewport={'width': W, 'height': H})
    if a.mobile: kw.update(device_scale_factor=2, is_mobile=True, has_touch=True)
    pg = b.new_page(**kw); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(B + '?reset'); pg.wait_for_timeout(600); pg.evaluate('() => localStorage.clear()')
    def shot(name, q, ms=2400, js=None, after=900, seed=True):
        if only and name not in only: return
        if seed: pg.goto(B + '?reset'); pg.wait_for_timeout(300); pg.evaluate(SEED)
        pg.goto(f'{B}?{q}'); pg.wait_for_timeout(ms)
        if js: pg.evaluate(js); pg.wait_for_timeout(after)
        pg.screenshot(path=str(OUT / f'{name}.png'))
    shot('01-splash', 'at=splash', 2800, seed=False)
    shot('02-login', 'at=login', 1600, seed=False)
    shot('03-who', 'at=who', 1600)
    shot('03b-add', 'at=add', 1600)
    shot('04-home', 'at=home&demo=4&lesson=3&nohint')
    shot('05-path', 'at=path&demo=4&lesson=3&nohint')
    shot('05b-songs', 'at=songs&demo=4&lesson=3&nohint')
    shot('05c-games', 'at=games&demo=4&lesson=3&nohint')
    shot('05d-me', 'at=me&demo=4&lesson=3&nohint')
    shot('05e-parents', 'at=parents&demo=4&lesson=3&nohint')
    shot('05f-parents-guide', 'at=parents&demo=4&lesson=3&nohint', js="() => document.querySelector('[data-ptab=guide]').click()")
    shot('05g-parents-flow', 'at=parents&demo=4&lesson=3&nohint', js="() => document.querySelector('[data-ptab=flow]').click()")
    shot('06-plan', 'demo=4&lesson=3&nohint&stop=line2', 2600)
    shot('07-build', 'demo=4&lesson=3&nohint&stop=build', 3400, js="() => { for (const c of ['S', 'a']) { const t = [...document.querySelectorAll('#tiles .tile:not(.used)')].find(e => e.dataset.c === c); t && t.click(); } }", after=700)
    shot('08-right', 'demo=4&lesson=3&nohint', 1800, js=FAKE_CHECK + ";", after=3000)
    if not only or '08-right' in only:
        pg.evaluate("() => { const t = [...document.querySelectorAll('.ltile')].find(e => e.dataset.c.toLowerCase() === 's'); t && t.click(); }"); pg.wait_for_timeout(300)
        pg.evaluate("() => document.getElementById('btnMain').click()"); pg.wait_for_timeout(1500); pg.screenshot(path=str(OUT / '08-right.png'))
    shot('09-chant', 'demo=4&lesson=3&nohint&stop=lsc', 2200, js="() => document.getElementById('btnMain').click()", after=3800)
    if not only or '10-result' in only:
        shot('10-result', 'demo=4&lesson=3&nohint&stop=song-dance', 3600)
        pg.wait_for_selector('#btnMain:not(.off)', timeout=9000); pg.evaluate("() => document.getElementById('btnMain').click()"); pg.wait_for_timeout(5200)
        pg.screenshot(path=str(OUT / '10-result.png'))
        pg.evaluate("() => document.getElementById('btnHome').click()"); pg.wait_for_timeout(3200); pg.screenshot(path=str(OUT / '11-back-path.png'))
    shot('12-psheet', 'demo=4&lesson=3&nohint&stop=build', 3200, js="() => document.getElementById('btnParent').click()")
    shot('13-guide', 'at=guide', 2400)
    shot('14-trace', 'demo=4&lesson=3&nohint&stop=trace', 3400)
    shot('15-shelf', 'demo=4&lesson=3&nohint&stop=g-chest', 3600)
    print('errors:', errs or 'none')
    b.close()
