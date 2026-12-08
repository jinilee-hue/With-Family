"""Concept D interaction check: carousel Prev/Next/drag/today faces, filter, lesson switch, detail open/close + START,
finishing a stop → back home (stars pop, row slides on, next card unlocks), Songs play → back to Songs, parents tabs.
uv run -q --with playwright python tools/d_check.py [--size 1280x800] [--mobile]"""
import argparse, pathlib
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('--size', default='1280x800'); ap.add_argument('--mobile', action='store_true')
a = ap.parse_args(); W, H = map(int, a.size.split('x'))
OUT = pathlib.Path.home() / '.cache/agent-scratch/phonics-path/d/check'; OUT.mkdir(parents=True, exist_ok=True)
shells = sorted(pathlib.Path.home().glob('Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell'))
SEED = """() => { localStorage.setItem('pp.auth', JSON.stringify({ id: 'parent01', via: 'account', at: 1 }));
  localStorage.setItem('pp.learners', JSON.stringify([{ id: 'demo1', name: 'Mina', buddy: 'bobo' }])); localStorage.setItem('pp.who', JSON.stringify('demo1')); localStorage.setItem('pp.guided', JSON.stringify({ demo1: 1 })); }"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=str(shells[-1]), args=['--autoplay-policy=no-user-gesture-required'])
    kw = dict(viewport={'width': W, 'height': H})
    if a.mobile: kw.update(device_scale_factor=2, is_mobile=True, has_touch=True)
    pg = b.new_page(**kw); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    ev = pg.evaluate; wt = pg.wait_for_timeout
    pg.goto('http://127.0.0.1:5311/d.html?reset'); ev('() => localStorage.clear()'); ev(SEED)
    pg.goto('http://127.0.0.1:5311/d.html?at=home&demo=4&lesson=3&nohint'); wt(2500)
    now = lambda: ev("() => document.getElementById('dNow')?.textContent")
    print('start', now(), 'page', ev("() => document.body.dataset.page"))
    pg.click('#dNext'); wt(700); print('next', now()); pg.click('#dPrev'); wt(700); pg.click('#dPrev'); wt(700); print('prev x2', now())
    box = pg.locator('#dRow').bounding_box(); y = box['y'] + box['height'] * .6
    pg.mouse.move(box['x'] + box['width'] * .7, y); pg.mouse.down(); pg.mouse.move(box['x'] + box['width'] * .2, y, steps=8); pg.mouse.up(); wt(900); print('drag left', now())
    pg.click('[data-today]:nth-of-type(1)'); wt(800); print('today face', now())
    pg.click('[data-filter="game"]'); wt(800); print('filter game ->', ev("() => document.querySelectorAll('.d-card').length"), 'cards')
    pg.click('[data-filter="all"]'); wt(800)
    pg.click('.d-seg [data-lesson="1"]'); wt(800); print('lesson 1 ->', ev("() => document.querySelectorAll('.d-card').length"), 'cards', now())
    pg.click('.d-seg [data-lesson="3"]'); wt(800)
    # open the focused card, close, open again, START
    c = pg.locator('.d-card.focus'); bb = c.bounding_box(); pg.mouse.click(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] * .7); wt(900)
    print('detail open', ev("() => document.getElementById('dCanvas').classList.contains('is-detail')"))
    pg.screenshot(path=str(OUT / 'detail.png'))
    pg.click('.d-dback'); wt(800); print('detail closed', not ev("() => document.getElementById('dCanvas').classList.contains('is-detail')"))
    bb = pg.locator('.d-card.focus').bounding_box(); pg.mouse.click(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] * .7); wt(900)
    pg.click('[data-start]'); wt(2500); print('started ->', ev("() => document.body.dataset.screen"), ev("() => document.getElementById('lname').textContent"))
    # finish it quickly through the engine: mark done and go home with just
    ev("""() => { const L = PP.L; const key = L.it.key; PP.S.done[key] = 3; PP.API.save(); PP.L.tok++; PP.API.goHome({ just: key, lessonN: 3 }); }""")
    wt(600); pg.screenshot(path=str(OUT / 'back-0.png')); wt(1800); pg.screenshot(path=str(OUT / 'back-1.png')); wt(900)
    print('after finish', now(), 'unlock', ev("() => !!document.querySelector('.d-face.unlock')"), 'just', ev("() => !!document.querySelector('.d-face.just')"))
    # songs → play → back to songs
    pg.click('[data-go="songs"]'); wt(900); print('songs page', ev("() => document.body.dataset.page"), now())
    bb = pg.locator('.d-card.focus').bounding_box(); pg.mouse.click(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] * .7); wt(2500)
    print('song ->', ev("() => document.body.dataset.screen"), ev("() => document.getElementById('lesson').dataset.mode"))
    ev("() => document.getElementById('btnExit').click()"); wt(1500); print('back ->', ev("() => document.body.dataset.screen"), ev("() => document.body.dataset.page"))
    # parents
    pg.click('[data-parents]'); wt(700); print('parents', ev("() => document.body.dataset.page"))
    for t in ['flow', 'week', 'help', 'guide', 'faq', 'goals']:
        pg.click(f'[data-ptab="{t}"]'); wt(400)
    pg.click('[data-ptab="flow"]'); wt(400)
    pg.click('.d-frow.is-cur'); wt(2500); print('flow row start ->', ev("() => document.body.dataset.screen"), ev("() => document.getElementById('lname').textContent"))
    ev("() => document.getElementById('btnExit').click()"); wt(1500)
    pg.click('[data-go="me"]'); wt(700); print('me', ev("() => document.body.dataset.page"))
    print('errors:', errs or 'none')
    b.close()
