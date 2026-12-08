"""Open a Lesson 3 stop straight away and screenshot its first screen(s).
uv run --with playwright python tools/learnshots.py learn-blend line1 … [--size 1280x800] [--page index]"""
import argparse, pathlib
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('stops', nargs='+'); ap.add_argument('--size', default='1280x800'); ap.add_argument('--page', default='garden'); ap.add_argument('--wait', type=int, default=2600)
a = ap.parse_args(); W, H = map(int, a.size.split('x'))
out = pathlib.Path.home() / '.cache/agent-scratch/phonics-path/learn'; out.mkdir(parents=True, exist_ok=True)
shells = sorted(pathlib.Path.home().glob('Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell'))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=str(shells[-1]), args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    pg = b.new_page(viewport={'width': W, 'height': H})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(f'http://127.0.0.1:5311/{a.page}.html?reset&lesson=3&nohint&fake=ok,ok,ok,ok'); pg.wait_for_timeout(2500)
    for sid in a.stops:
        pg.evaluate(f"(() => {{ const it = PP.items().find(x => x.kind === 'node' && x.L.n === 3 && x.n.id === '{sid}'); PP.startLesson(it); }})()")
        pg.wait_for_timeout(a.wait)
        pg.screenshot(path=str(out / f'{sid}_{W}.png'))
        pg.evaluate("document.getElementById('btnExit').click()"); pg.wait_for_timeout(900)
    print('errors:', errs or 'none')
    b.close()
