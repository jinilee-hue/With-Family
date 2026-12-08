"""Walk the way in (splash → sign in → add a learner → who's learning → loading → home) and screenshot each screen.
uv run --with playwright python tools/startshots.py [--size 1280x800]"""
import argparse, pathlib
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('--size', default='1280x800'); ap.add_argument('--page', default='index')
a = ap.parse_args(); W, H = map(int, a.size.split('x'))
out = pathlib.Path.home() / '.cache/agent-scratch/phonics-path/start'; out.mkdir(parents=True, exist_ok=True)
shells = sorted(pathlib.Path.home().glob('Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell'))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=str(shells[-1]), args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': W, 'height': H})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(f'http://127.0.0.1:5311/{a.page}.html'); pg.evaluate('localStorage.clear()')
    pg.goto(f'http://127.0.0.1:5311/{a.page}.html?login'); pg.wait_for_timeout(2600)
    shot = lambda n: pg.screenshot(path=str(out / f'{n}_{W}.png'))
    shot('1-splash')
    pg.click('#spGo'); pg.wait_for_timeout(700); shot('2-login')
    pg.click('#lgForm button[type=submit]'); pg.wait_for_timeout(500); shot('2b-login-err')
    pg.fill('#lgId', 'parent01'); pg.fill('#lgPw', 'x'); pg.click('#lgCode'); pg.wait_for_timeout(300); shot('2c-login-code')
    pg.click('#lgForm button[type=submit]'); pg.wait_for_timeout(700); shot('3-add')
    pg.fill('#adName', 'Mina'); pg.click('.buddy[data-b="bobo"]'); pg.wait_for_timeout(300); shot('3b-add-filled')
    pg.click('#adDone'); pg.wait_for_timeout(700)
    pg.click('#whoAdd'); pg.fill('#adName', 'Joon'); pg.click('.buddy[data-b="nunu"]'); pg.click('#adDone'); pg.wait_for_timeout(800); shot('4-who')
    pg.click('#whos .wcard2[data-id]'); pg.wait_for_timeout(700); shot('5-load')
    pg.wait_for_timeout(3500); shot('6-home')
    print('stored:', pg.evaluate("JSON.stringify({auth: localStorage.getItem('pp.auth'), learners: localStorage.getItem('pp.learners')})"))
    print('errors:', errs or 'none')
    b.close()
