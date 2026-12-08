"""Screenshots of the motion moments: right answer, wrong answer, the hop to the next stop, the new stop popping up.
uv run --with playwright python tools/moments.py [--size 1280x720]"""
import argparse, pathlib
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('--size', default='1280x720'); a = ap.parse_args(); W, H = map(int, a.size.split('x'))
out = pathlib.Path.home() / '.cache/agent-scratch/phonics-path/v2'
shells = sorted(pathlib.Path.home().glob('Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell'))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=str(shells[-1]), args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': W, 'height': H}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    tag = f'{W}x{H}'
    def lesson(steps):
        pg.goto('http://127.0.0.1:5311/index.html?demo=2&nohint&fake=ok'); pg.wait_for_timeout(2500)
        pg.evaluate("""st => { const it = PP.items().find(x => x.kind === 'node' && x.L.open && x.n.id === 'sort'); PP.startLesson({ ...it, n: { ...it.n, steps: st } }); }""", steps)
        pg.wait_for_timeout(1800)
    lesson([{'t': 'listen', 'w': 'milk', 'opts': ['egg', 'milk', 'lid']}])
    pg.click('.opt[data-w="milk"]'); pg.wait_for_timeout(380); pg.screenshot(path=str(out / f'{tag}_m-right.png'))
    lesson([{'t': 'listen', 'w': 'milk', 'opts': ['egg', 'milk', 'lid']}])
    pg.click('.opt[data-w="egg"]'); pg.wait_for_timeout(220); pg.screenshot(path=str(out / f'{tag}_m-wrong.png'))
    # the hop: tap the real current stop (its steps shortened to one 'meet'), finish, CONTINUE, then shoot as it plays out
    pg.goto('http://127.0.0.1:5311/index.html?demo=2&nohint&fake=ok'); pg.wait_for_timeout(2800)
    pg.evaluate("""() => { const H = PP.H, o = H.stopObjs.find(o => o.userData.state === 'cur'); o.userData.item.n.steps = [{ t: 'meet' }];
      const v = o.getWorldPosition(new o.position.constructor()).project(H.camera); PP.tapAt((v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight); }""")
    pg.wait_for_timeout(1800)
    for i in range(3): pg.click('#lc'); pg.wait_for_timeout(1300)
    pg.wait_for_timeout(4200); pg.click('#btnContinue')
    for t, name in ((1100, 'stars'), (900, 'stars2'), (900, 'hop'), (700, 'hop2'), (900, 'unlock'), (1200, 'after')):
        pg.wait_for_timeout(t); pg.screenshot(path=str(out / f'{tag}_m-{name}.png'))
    print('errors:', errs or 'none'); b.close()
