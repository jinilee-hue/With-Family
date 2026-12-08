"""Concept C screenshots: every screen of the flow (+ extra pages) at one or more sizes → ~/.cache/agent-scratch/phonics-path/c/
uv run --with playwright --with pillow python tools/c_shots.py [--sizes 1280x800,1024x768,1920x1050] [--only home,path]"""
import argparse, pathlib
from playwright.sync_api import sync_playwright
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--sizes', default='1280x800'); ap.add_argument('--only', default='')
a = ap.parse_args()
OUT = pathlib.Path.home() / '.cache/agent-scratch/phonics-path/c'; OUT.mkdir(parents=True, exist_ok=True)
BASE = 'http://127.0.0.1:5311/c.html'
shells = sorted(pathlib.Path.home().glob('Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell'))
START = "(id) => { const it = PP.items().find(x => x.kind === 'node' && x.L.n === 3 && x.n.id === id); PP.startLesson(it); }"
MAIN = "() => document.getElementById('btnMain').click()"
READY = "() => !document.getElementById('btnMain').classList.contains('off')"

def until(pg, js, ms=15000):
    for _ in range(ms // 150):
        if pg.evaluate(js): return True
        pg.wait_for_timeout(150)
    return False

def shots(pg, W):
    def go(q, wait=2600): pg.goto(f'{BASE}?{q}'); pg.wait_for_timeout(wait)
    def shot(n): pg.screenshot(path=str(OUT / f'{n}_{W}.png'))
    want = lambda n: not a.only or n in a.only.split(',')
    pg.goto(BASE); pg.evaluate('localStorage.clear()')
    if want('splash'): go('at=splash', 2800); shot('01-splash')
    if want('login'): go('at=login', 1500); shot('02-login')
    if want('who'): go('at=who', 1500); shot('03-who')
    if want('home'): go('demo=4&lesson=3&at=home'); shot('04-home')
    if want('path'): go('demo=4&lesson=3&at=path', 3000); shot('05-path')
    if want('plan'): go('demo=4&lesson=3&stop=line2', 3000); shot('06-plan')
    if want('build'):
        go('demo=4&lesson=3&stop=build', 3400)
        pg.evaluate("() => { const t = [...document.querySelectorAll('#tiles .tile')]; ['S', 'a'].forEach(c => t.find(x => x.dataset.c === c && !x.classList.contains('used'))?.click()); }")
        pg.wait_for_timeout(600); shot('07-build')
    if want('check'):
        go('demo=4&lesson=3', 2200); pg.evaluate(START, 'review'); pg.wait_for_timeout(1500)
        pg.evaluate(MAIN); pg.wait_for_timeout(1200)                       # Let's start
        for _ in range(4):
            pg.evaluate("() => { const r = [...document.querySelectorAll('.lrow:not(.heard)')][0]; r && r.click(); }"); pg.wait_for_timeout(2900)
        until(pg, READY); pg.evaluate(MAIN); pg.wait_for_timeout(3600)        # Next → plan (auto) → listen
        until(pg, "() => !!document.querySelector('.area .pc[data-w=\"spoon\"]')")
        pg.wait_for_timeout(800); pg.evaluate("() => document.querySelector('.area .pc[data-w=\"spoon\"]').click()"); pg.wait_for_timeout(300)
        shot('08a-picked'); pg.evaluate(MAIN); pg.wait_for_timeout(1300); shot('08-check')
    if want('chant'): go('demo=4&lesson=3&stop=song-abc', 4200); shot('09-chant')
    if want('result'):
        go('demo=4&lesson=3', 2200); pg.evaluate(START, 'fluency'); pg.wait_for_timeout(1500)
        for _ in range(4):
            pg.evaluate("() => { const r = [...document.querySelectorAll('.lrow:not(.heard)')][0]; r && r.click(); }"); pg.wait_for_timeout(2900)
        until(pg, READY); pg.evaluate(MAIN); pg.wait_for_timeout(4200); shot('10-result')
    if want('streak'): go('demo=4&lesson=3&at=streak'); shot('11-streak')
    if want('me'): go('demo=4&lesson=3&at=me'); shot('12-me')
    if want('songs'): go('demo=4&lesson=3&at=songs'); shot('13-songs')
    if want('games'): go('demo=4&lesson=3&at=games'); shot('14-games')
    if want('hop'):
        go('demo=4&lesson=3&at=path', 2600)
        key = pg.evaluate("(() => { const l = PP.API.items(), st = PP.API.statesOf(l); const it = l.find((x, i) => x.kind === 'node' && x.L.n === 3 && st[i] === 'cur'); PP.S.done[it.key] = 2; return it.key; })()")
        pg.evaluate(f"SHELL.show({{ lessonN: 3, just: '{key}' }})")
        for k, t in enumerate([700, 1500, 2100, 3200]):
            pg.wait_for_timeout(t - ([0, 700, 1500, 2100][k])); shot(f'15-hop{k}')
    if want('trace'):
        go('demo=4&lesson=3&stop=trace', 3400); shot('16-trace')
    if want('match'):
        go('demo=4&lesson=3', 2200); pg.evaluate(START, 'line3'); pg.wait_for_timeout(1500); pg.evaluate(MAIN); pg.wait_for_timeout(1500)
        for _ in range(80):
            if pg.evaluate("() => !!document.querySelector('.mpic')"): break
            if pg.evaluate(READY): pg.evaluate(MAIN); pg.wait_for_timeout(1200); continue
            pg.evaluate("() => { const c = [...document.querySelectorAll('.wc:not(.heard):not(.playing)')][0]; c && c.click(); }"); pg.wait_for_timeout(2600)
        pg.wait_for_timeout(800)
        pg.evaluate("() => { const p = document.querySelector('.mpic'); p.click(); document.querySelector(`.mword[data-w=\"${p.dataset.w}\"]`).click(); document.querySelectorAll('.mpic')[1].click(); }")
        pg.wait_for_timeout(900); shot('17-match')

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=str(shells[-1]), args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    for size in a.sizes.split(','):
        W, H = map(int, size.split('x'))
        pg = b.new_page(viewport={'width': W, 'height': H})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        shots(pg, W)
        print(size, 'errors:', errs or 'none', flush=True)
        pg.close()
    b.close()
# contact sheets per size
for size in a.sizes.split(','):
    W = size.split('x')[0]
    fs = sorted(OUT.glob(f'*_{W}.png'))
    if not fs: continue
    ims = [Image.open(f) for f in fs]; w, h = 640, int(640 * ims[0].size[1] / ims[0].size[0])
    sheet = Image.new('RGB', (w * 3, h * ((len(ims) + 2) // 3)), 'white')
    for i, im in enumerate(ims): sheet.paste(im.resize((w, h)), ((i % 3) * w, (i // 3) * h))
    sheet.save(OUT / f'sheet_{W}.png')
