"""Shell smoke test: open a concept, enter a stop (frame NEXT … DONE / quiz skipped by exit), play a song, come back.
uv run --with playwright python tools/shellflow.py a"""
import sys, pathlib
from playwright.sync_api import sync_playwright
c = sys.argv[1]; out = pathlib.Path.home() / '.cache/agent-scratch/phonics-path/shell'
shells = sorted(pathlib.Path.home().glob('Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell'))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=str(shells[-1]), args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    pg = b.new_page(viewport={'width': 1280, 'height': 720})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(f'http://127.0.0.1:5311/{c}.html?demo=4&lesson=3&nohint'); pg.wait_for_timeout(2500)
    scr = lambda: pg.evaluate('document.body.dataset.screen')
    pg.evaluate("SHELL.go('lesson', 3)"); pg.wait_for_timeout(900)
    cur = pg.locator('.a-stop.cur, .c-go').first
    cur.click(); pg.wait_for_timeout(1500)
    print('after stop:', scr(), pg.evaluate("document.querySelector('#lesson').dataset.mode"))
    # walk frame parts with NEXT
    for i in range(8):
        mode = pg.evaluate("document.querySelector('#lesson').dataset.mode")
        lab = pg.evaluate("document.getElementById('btnMain').textContent.trim()")
        if scr() != 'lesson' or (mode != 'frame' and not lab.startswith("Let's")): break
        pg.wait_for_selector('#btnMain:not(.off)', timeout=6000); pg.click('#btnMain'); pg.wait_for_timeout(900)
    print('after frames:', scr(), pg.evaluate("document.querySelector('#lesson').dataset.mode"))
    pg.screenshot(path=str(out / f'{c}_flow_lesson.png'))
    if scr() == 'lesson': pg.click('#btnExit'); pg.wait_for_timeout(1200)
    print('after exit:', scr(), 'shell visible:', pg.is_visible('#shell'))
    pg.evaluate("SHELL.go('songs')"); pg.wait_for_timeout(900)
    pg.locator('[data-play]').first.click(); pg.wait_for_timeout(1200)
    print('song:', scr(), pg.evaluate("document.querySelector('#lesson').className"))
    pg.wait_for_selector('#btnMain:not(.off)', timeout=6000); pg.screenshot(path=str(out / f'{c}_flow_song.png')); pg.click('#btnMain'); pg.wait_for_timeout(1300)
    print('after song:', scr(), 'plays:', pg.evaluate('JSON.stringify(PP.S.plays)'))
    pg.screenshot(path=str(out / f'{c}_flow_back.png'))
    print('errors:', [e for e in errs if 'favicon' not in e] or 'none')
    b.close()
