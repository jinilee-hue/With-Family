"""Film the C concept's motion moments as frame strips: tile -> page flight, letter pick, finish -> next step.
uv run --with playwright python tools/shellmotion.py c"""
import sys, pathlib
from playwright.sync_api import sync_playwright
c = sys.argv[1] if len(sys.argv) > 1 else 'c'; out = pathlib.Path.home() / '.cache/agent-scratch/phonics-path/shell'
shells = sorted(pathlib.Path.home().glob('Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell'))
def strip(pg, name, times):
    t0 = 0
    for k, t in enumerate(times):
        pg.wait_for_timeout(t - t0); t0 = t
        pg.screenshot(path=str(out / f'{c}_m_{name}_{k}.png'))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=str(shells[-1]), args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 1280, 'height': 720})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(f'http://127.0.0.1:5311/{c}.html?demo=4&nohint'); pg.wait_for_timeout(2500)
    pg.click('[data-tile="letters"]'); strip(pg, 'tile', [120, 380, 560, 1100])
    pg.click('[data-pick="m"]'); strip(pg, 'pick', [150, 420, 650, 1100])
    pg.click('[data-lesson="1"]'); strip(pg, 'tolesson', [200, 500, 1200])
    pg.evaluate("SHELL.go('lesson', 3)"); pg.wait_for_timeout(800)
    key = pg.evaluate("(() => { const l = PP.API.items(), st = PP.API.statesOf(l); const it = l.find((x, i) => x.kind === 'node' && x.L.n === 3 && st[i] === 'cur'); PP.S.done[it.key] = 2; return it.key; })()")
    pg.evaluate(f"SHELL.show({{ lessonN: 3, just: '{key}' }})"); strip(pg, 'next', [300, 900, 1700, 2300])
    print('just', key, 'errors:', errs or 'none')
    b.close()
