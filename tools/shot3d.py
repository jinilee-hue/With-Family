"""Screenshot a 3D page after it has rendered for a while.
uv run --with playwright python tools/shot3d.py URL OUT.png [--size 1280x720] [--wait 2500] [--js "code run before the shot"]"""
import argparse, pathlib
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('url'); ap.add_argument('out'); ap.add_argument('--size', default='1280x720'); ap.add_argument('--wait', type=int, default=2500); ap.add_argument('--js', default='')
a = ap.parse_args(); W, H = map(int, a.size.split('x'))
shells = sorted(pathlib.Path.home().glob('Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell'))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=str(shells[-1]), args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    pg = b.new_page(viewport={'width': W, 'height': H})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(a.url); pg.wait_for_timeout(a.wait)
    if a.js: pg.evaluate(a.js); pg.wait_for_timeout(900)
    pg.screenshot(path=a.out)
    print('errors:', errs or 'none')
    b.close()
