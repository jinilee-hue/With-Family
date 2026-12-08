"""Screens of the Lesson Plan stops: a content frame (song with its other versions), the chant, a learn stop's quiz part,
the game shelf (+ after one game). uv run --with playwright python tools/stops.py [--size 1280x720]"""
import argparse, pathlib
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('--size', default='1280x720'); a = ap.parse_args(); W, H = map(int, a.size.split('x'))
out = pathlib.Path.home() / '.cache/agent-scratch/phonics-path/v3'; out.mkdir(parents=True, exist_ok=True)
shells = sorted(pathlib.Path.home().glob('Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell'))
OPEN = """id => { const it = PP.items().find(x => x.kind === 'node' && x.n.id === id); PP.startLesson(it); }"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=str(shells[-1]), args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    pg = b.new_page(viewport={'width': W, 'height': H}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    tag = f'{W}x{H}'
    def stop(id, wait=6000):
        pg.goto('http://127.0.0.1:5311/index.html?demo=3&nohint&fake=ok'); pg.wait_for_timeout(2500)
        pg.evaluate(OPEN, id); pg.wait_for_timeout(wait)
    stop('song-abc'); pg.screenshot(path=str(out / f'{tag}_song.png'))
    stop('chant'); pg.screenshot(path=str(out / f'{tag}_chant.png'))
    stop('mf-a'); pg.screenshot(path=str(out / f'{tag}_mf.png'))
    # learn-say: skip its 4 frames with NEXT, land on the quiz part
    stop('learn-say', 3500)
    for i in range(4):
        pg.wait_for_timeout(2700); pg.click('#fzNext')
    pg.wait_for_timeout(2500); pg.screenshot(path=str(out / f'{tag}_learn-quiz.png'))
    stop('g-chest', 2500); pg.screenshot(path=str(out / f'{tag}_shelf.png'))
    pg.click('.gcard[data-i="0"]'); pg.wait_for_timeout(6000); pg.screenshot(path=str(out / f'{tag}_shelf-game.png'))
    pg.wait_for_timeout(500); pg.click('#fzNext'); pg.wait_for_timeout(700); pg.screenshot(path=str(out / f'{tag}_shelf-after.png'))
    print('errors:', errs or 'none'); b.close()
