"""Concept B (Kidzoo) — screenshot every screen + film the transitions.
uv run --with playwright --with pillow python tools/b_shots.py [--size 1280x800] [--motion]
→ ~/.cache/agent-scratch/phonics-path/b/<size>/*.png, sheet_<size>.png (and motion_*.png strips)"""
import argparse, json, pathlib
from playwright.sync_api import sync_playwright
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--size', default='1280x800'); ap.add_argument('--motion', action='store_true'); ap.add_argument('--only', default='')
a = ap.parse_args(); W, H = map(int, a.size.split('x'))
OUT = pathlib.Path.home() / f'.cache/agent-scratch/phonics-path/b/{a.size}'; OUT.mkdir(parents=True, exist_ok=True)
BASE = 'http://127.0.0.1:5311/b.html'
SEED = "localStorage.setItem('pp.auth', JSON.stringify({id:'parent01',via:'account',at:1})); localStorage.setItem('pp.learners', JSON.stringify([{id:'l1',name:'Mina',buddy:'bobo'},{id:'l2',name:'Joon',buddy:'nunu'}])); localStorage.setItem('pp.who', JSON.stringify('l1'));"
shells = sorted(pathlib.Path.home().glob('Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell'))
shots = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=str(shells[-1]), args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    pg = b.new_page(viewport={'width': W, 'height': H})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    def go(q, w=2600): pg.goto(f'{BASE}?{q}'); pg.wait_for_timeout(w)
    def shot(n):
        f = OUT / f'{n}.png'; pg.screenshot(path=str(f)); shots.append((n, f))
    ev = pg.evaluate
    pg.goto(BASE + '?at=splash'); ev('localStorage.clear()')
    want = lambda k: not a.only or k in a.only.split(',')
    if want('flow'):
        go('at=splash', 3200); shot('01-splash')
        go('at=login', 1500); shot('02-login')
        ev("document.getElementById('lgCode').click()"); pg.wait_for_timeout(400); ev("document.querySelector('#lgForm button[type=submit]').click()"); pg.wait_for_timeout(400); shot('02b-login-err')
        go('at=who', 1500); shot('03-who')
        go('at=add', 1500); pg.fill('#adName', 'Mina'); pg.click('.buddy[data-b="bobo"]'); pg.wait_for_timeout(300); shot('03b-add')
    ev(SEED)
    if want('pages'):
        for pgname in ['home', 'letters', 'path', 'songs', 'games', 'stories', 'me', 'parents']:
            go(f'demo=4&lesson=3&at={pgname}', 2400); shot(f'1-{pgname}')
        go('demo=4&lesson=3&at=home', 2200); ev("document.querySelector('[data-menu]').click()"); pg.wait_for_timeout(400); shot('1-home-menu')
        go('demo=4&lesson=3&at=parents', 2400); ev("document.querySelector('.b-parents').scrollTop = 99999"); pg.wait_for_timeout(500); shot('1-parents-flow')
    if want('learn'):
        go('demo=4&lesson=3&stop=line2', 2600); shot('2-plan')
        ev("document.getElementById('btnMain').click()"); pg.wait_for_timeout(2400); ev("document.getElementById('btnParent').click()"); pg.wait_for_timeout(700); shot('2-parent-sheet')
        go('demo=4&lesson=3&stop=build', 3200); shot('2-build')
        pg.wait_for_timeout(500)
        ev("""(async () => { const q = s => document.querySelector(s), sleep = ms => new Promise(r => setTimeout(r, ms));
          for (const c of ['S','a','m']) { [...document.querySelectorAll('#tiles .tile:not(.used)')].find(t => t.dataset.c === c).click(); await sleep(200); } })()""")
        pg.wait_for_timeout(900); shot('2-build-filled')
        go('demo=4&lesson=3', 2000)
        ev("(() => { const it = PP.items().find(x => x.kind === 'node' && x.L.n === 3 && x.n.id === 'learn-blend'); PP.startLesson({ ...it, n: { ...it.n, parts: [{ type: 'quiz', node: 'l3-meet', label: 'Check' }] } }); })()")
        pg.wait_for_timeout(2600); shot('2-check')
        ev("[...document.querySelectorAll('.ltile')].find(t => t.dataset.c === 'm').click()"); pg.wait_for_timeout(200)
        ev("document.getElementById('btnMain').click()"); pg.wait_for_timeout(450); shot('2-check-wrong'); pg.wait_for_timeout(1700)
        ev("[...document.querySelectorAll('.ltile')].find(t => t.dataset.c === 's').click()"); pg.wait_for_timeout(300); shot('2-check-picked')
        ev("document.getElementById('btnMain').click()"); pg.wait_for_timeout(1500); shot('2-check-right')
        go('demo=4&lesson=3&stop=lsc', 2200); ev("document.getElementById('btnMain').click()"); pg.wait_for_timeout(3400); shot('2-frame')
        go('demo=4&lesson=3&stop=song-abc', 3600); ev("document.getElementById('btnMain').click()"); pg.wait_for_timeout(4200); shot('2-result')
        go('demo=4&lesson=3&stop=g-chest', 2800); shot('2-shelf')
    if a.motion:
        # home tile → letters (the tile picture flies into the header)
        go('demo=4&lesson=3&at=home', 2400)
        ev("document.querySelector('[data-tile=\"letters\"]').click()")
        for k, t in enumerate([90, 200, 320, 470, 800]):
            pg.wait_for_timeout(t - ([0, 90, 200, 320, 470][k])); shot(f'm1-tile-{k}')
        pg.wait_for_timeout(600)
        ev("document.querySelector('[data-pick=\"m\"]').click()")
        for k, t in enumerate([80, 220, 380, 560, 900]):
            pg.wait_for_timeout(t - ([0, 80, 220, 380, 560][k])); shot(f'm2-pick-{k}')
        # path: a finished step pops its stars, then the row slides to the next step
        go('demo=4&lesson=3&at=path', 2400)
        key = ev("(() => { const l = PP.API.items(), st = PP.API.statesOf(l); const it = l.find((x, i) => x.kind === 'node' && x.L.n === 3 && st[i] === 'cur'); PP.S.done[it.key] = 2; return it.key; })()")
        ev(f"SHELL.show({{ lessonN: 3, just: '{key}' }})")
        for k, t in enumerate([250, 800, 1600, 2100, 2700]):
            pg.wait_for_timeout(t - ([0, 250, 800, 1600, 2100][k])); shot(f'm3-next-{k}')
        # back home: the header picture flies back into its tile
        ev("document.querySelector('[data-back]').click()")
        for k, t in enumerate([120, 300, 520, 800]):
            pg.wait_for_timeout(t - ([0, 120, 300, 520][k])); shot(f'm4-back-{k}')
    print('errors:', errs or 'none')
    b.close()
# contact sheets
def sheet(items, name, cols=3):
    if not items: return
    w = 560; h = int(w * H / W); rows = (len(items) + cols - 1) // cols
    sh = Image.new('RGB', (w * cols, (h + 26) * rows), 'white')
    from PIL import ImageDraw
    d = ImageDraw.Draw(sh)
    for i, (n, f) in enumerate(items):
        x, y = (i % cols) * w, (i // cols) * (h + 26)
        sh.paste(Image.open(f).convert('RGB').resize((w, h)), (x, y + 26)); d.text((x + 8, y + 6), n, fill='black')
    sh.save(OUT / name); print(OUT / name)
sheet([s for s in shots if not s[0].startswith('m')], f'sheet_{a.size}.png')
for m in ['m1', 'm2', 'm3', 'm4']:
    sheet([s for s in shots if s[0].startswith(m)], f'motion_{m}.png', cols=5)
