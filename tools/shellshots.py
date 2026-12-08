"""Screenshot every tab of a shell concept page at 16:9 and 4:3.
uv run --with playwright python tools/shellshots.py a [--tabs home,learn,lesson,songs,games,me] [--q demo=4]"""
import argparse, pathlib
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('concept'); ap.add_argument('--tabs', default='home,learn,lesson,songs,games,me'); ap.add_argument('--q', default='demo=4&nohint')
ap.add_argument('--out', default=str(pathlib.Path.home() / '.cache/agent-scratch/phonics-path/shell')); ap.add_argument('--sizes', default='1280x720,1024x768')
a = ap.parse_args(); out = pathlib.Path(a.out); out.mkdir(parents=True, exist_ok=True)
shells = sorted(pathlib.Path.home().glob('Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell'))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=str(shells[-1]), args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'])
    for size in a.sizes.split(','):
        W, H = map(int, size.split('x'))
        pg = b.new_page(viewport={'width': W, 'height': H})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.goto(f'http://127.0.0.1:5311/{a.concept}.html?{a.q}'); pg.wait_for_timeout(2500)
        for t in a.tabs.split(','):
            if t != 'home': pg.evaluate(f"window.SHELL.go && window.SHELL.go('{t}', {3 if t == 'lesson' else 'null'})"); pg.wait_for_timeout(1300)
            pg.screenshot(path=str(out / f'{a.concept}_{t}_{W}.png'))
        print(size, 'errors:', errs or 'none')
        pg.close()
    b.close()
