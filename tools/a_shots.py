"""Concept A screenshots: shell pages (?at=…), the way in, and learning screens.
uv run --with playwright python tools/a_shots.py [--size 1280x800] [--only home,path]"""
import argparse, pathlib
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('--size', default='1280x800'); ap.add_argument('--only', default=''); ap.add_argument('--learn', action='store_true')
a = ap.parse_args(); W, H = map(int, a.size.split('x'))
out = pathlib.Path.home() / '.cache/agent-scratch/phonics-path/a'; out.mkdir(parents=True, exist_ok=True)
shells = sorted(pathlib.Path.home().glob('Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell'))
BASE = 'http://127.0.0.1:5311/a.html'
SEED = "localStorage.setItem('pp.auth', JSON.stringify({id:'parent01',via:'account'})); localStorage.setItem('pp.learners', JSON.stringify([{id:'demo1',name:'Mina',buddy:'bobo'},{id:'demo2',name:'Joon',buddy:'nunu'}])); localStorage.setItem('pp.who', JSON.stringify('demo1'));"
pages = ['home', 'path', 'songs', 'games', 'stories', 'rewards', 'me', 'parent', 'splash', 'login', 'who']
if a.only: pages = [x for x in pages if x in a.only.split(',')] + [x for x in a.only.split(',') if x not in pages]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=str(shells[-1]), args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    pg = b.new_page(viewport={'width': W, 'height': H})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(BASE + '?at=home'); pg.evaluate(SEED)
    for at in pages:
        if at.startswith('stop:'):
            pg.goto(f'{BASE}?demo=6&lesson=3&nohint&fake=ok&stop={at[5:]}'); pg.wait_for_timeout(3600)
        else:
            pg.goto(f'{BASE}?at={at}&demo=6&lesson=3' if at not in ('splash', 'login', 'who') else f'{BASE}?at={at}'); pg.wait_for_timeout(2600 if at != 'splash' else 3200)
        pg.screenshot(path=str(out / f'{at.replace(":", "_")}_{W}.png'))
    print('errors:', errs or 'none')
    b.close()
