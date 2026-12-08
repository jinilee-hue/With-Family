"""Every step type + home + result of the v2 (3D) app, one PNG each.
uv run --with playwright python tools/shots3d.py [--size 1280x720] [--only name] [--out DIR]"""
import argparse, json, pathlib
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('--size', default='1280x720'); ap.add_argument('--only', default=''); ap.add_argument('--out', default=str(pathlib.Path.home() / '.cache/agent-scratch/phonics-path/v2'))
a = ap.parse_args(); W, H = map(int, a.size.split('x')); out = pathlib.Path(a.out); out.mkdir(parents=True, exist_ok=True)
URL = 'http://127.0.0.1:5311/index.html'
STEPS = {
    'meet': {'t': 'meet'}, 'listen': {'t': 'listen', 'w': 'milk', 'opts': ['egg', 'milk', 'lid']},
    'letter': {'t': 'letter', 'opts': ['m', 'n', 'w']}, 'letterUp': {'t': 'letter', 'opts': ['N', 'W', 'M']}, 'sort': {'t': 'sort', 'w': 'moon'},
    'findall': {'t': 'findall', 'opts': ['match', 'ten', 'mice', 'kite']},
    'chant': {'t': 'chant', 'key': 'pour', 'text': 'Pour the milk in the mug.', 'pics': ['milk', 'mug']},
    'trace': {'t': 'trace', 'ch': 'm'}, 'say': {'t': 'say', 'w': 'mushroom'},
}
shells = sorted(pathlib.Path.home().glob('Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell'))
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=str(shells[-1]), args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': W, 'height': H})
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    tag = f'{W}x{H}'
    for state, q in (('fresh', '?reset&nohint'), ('mid', '?demo=3&nohint')):
        if a.only and a.only != 'home': continue
        pg.goto(URL + q); pg.wait_for_timeout(4500); pg.screenshot(path=str(out / f'{tag}_home-{state}.png'))
    for name, st in STEPS.items():
        if a.only and a.only != name: continue
        pg.goto(URL + '?demo=3&nohint&fake=ok'); pg.wait_for_timeout(2500)
        pg.evaluate("""st => { const it = PP.items().find(x => x.kind === 'node' && x.L.open); PP.startLesson({ ...it, n: { ...it.n, review: false, steps: [st, st] } }); }""", st)
        pg.wait_for_timeout(1900 if name != 'say' else 3000)
        pg.screenshot(path=str(out / f'{tag}_step-{name}.png'))
    if not a.only or a.only == 'result':
        pg.goto(URL + '?demo=2&nohint&fake=ok'); pg.wait_for_timeout(2500)
        pg.evaluate("""() => { const it = PP.items().find(x => x.kind === 'node' && x.L.open && x.n.id === 'sort');
            PP.startLesson({ ...it, n: { ...it.n, steps: [{ t: 'meet' }] } }); }""")
        pg.wait_for_timeout(2000)
        for i in range(3):
            pg.click('#lc'); pg.wait_for_timeout(1300)
        pg.wait_for_timeout(4200); pg.screenshot(path=str(out / f'{tag}_result.png'))
        pg.click('#btnContinue'); pg.wait_for_timeout(3500); pg.screenshot(path=str(out / f'{tag}_home-after.png'))
    b.close()
print('\n'.join(errs) if errs else 'no errors')
