"""QA screenshots of every screen and step type, per concept page.
uv run --with playwright python tools/shots.py [page.html ...] [--size 1280x720] [--out DIR]
(server: python3 -m http.server 5311 --bind 127.0.0.1)
"""
import argparse, json, pathlib, sys
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('pages', nargs='*', default=['dev.html'])
ap.add_argument('--size', default='1280x720')
ap.add_argument('--out', default=str(pathlib.Path.home() / '.cache/agent-scratch/phonics-path/shots'))
ap.add_argument('--only', default='')
a = ap.parse_args()
W, H = map(int, a.size.split('x'))
out = pathlib.Path(a.out); out.mkdir(parents=True, exist_ok=True)
BASE = 'http://127.0.0.1:5311/'
STEPS = {
    'meet': {'t': 'meet'}, 'listen': {'t': 'listen', 'w': 'milk', 'opts': ['egg', 'milk', 'lid']},
    'letter': {'t': 'letter', 'opts': ['m', 'n', 'w']}, 'sort': {'t': 'sort', 'w': 'moon'},
    'findall': {'t': 'findall', 'opts': ['match', 'ten', 'mice', 'kite']},
    'chant': {'t': 'chant', 'key': 'pour', 'text': 'Pour the milk in the mug.', 'pics': ['milk', 'mug']},
    'trace': {'t': 'trace', 'ch': 'm'}, 'say': {'t': 'say', 'w': 'mushroom'},
}
errs = []
with sync_playwright() as p:
    # the newest installed headless shell (the pip playwright's own build may not be downloaded)
    shells = sorted(pathlib.Path.home().glob('Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell'))
    kw = {'executable_path': str(shells[-1])} if shells else {}
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'], **kw)
    for page_name in a.pages:
        tag = page_name.replace('.html', '')
        pg = b.new_page(viewport={'width': W, 'height': H})
        pg.on('pageerror', lambda e, t=tag: errs.append(f'{t}: {e}'))
        pg.on('console', lambda m, t=tag: errs.append(f'{t} console {m.type}: {m.text}') if m.type == 'error' else None)
        for state in ('fresh', 'mid'):
            if a.only and a.only not in ('home', state):
                continue
            q = '?reset&nohint' if state == 'fresh' else '?demo=3&nohint'
            pg.goto(BASE + page_name + q); pg.wait_for_timeout(900)
            pg.screenshot(path=str(out / f'{tag}_{W}x{H}_home-{state}.png'))
        for name, st in STEPS.items():
            if a.only and a.only != name:
                continue
            pg.goto(BASE + page_name + '?demo=3&nohint&fake=ok'); pg.wait_for_timeout(500)
            pg.evaluate("""st => { const it = PP.HOME.list.find(x => x.kind === 'node' && x.L.open);
                PP.startLesson({ ...it, n: { ...it.n, review: false, steps: [st, st] } }); }""", st)
            pg.wait_for_timeout(1200 if name != 'say' else 1800)
            if name == 'trace':   # draw half the first stroke
                pg.evaluate("""() => { const svg = document.querySelector('#tsvg'), r = svg.getBoundingClientRect();
                  const pt = (x, y) => ({ clientX: r.left + x * r.width / 100, clientY: r.top + y * r.height / 100, pointerId: 1, bubbles: true });
                  svg.dispatchEvent(new PointerEvent('pointerdown', pt(20, 88)));
                  for (let y = 88; y >= 44; y -= 2) svg.dispatchEvent(new PointerEvent('pointermove', pt(20, y)));
                  svg.dispatchEvent(new PointerEvent('pointerup', pt(20, 44))); }""")
                pg.wait_for_timeout(300)
            pg.screenshot(path=str(out / f'{tag}_{W}x{H}_step-{name}.png'))
        if not a.only or a.only == 'result':
            pg.goto(BASE + page_name + '?demo=2&nohint&fake=ok'); pg.wait_for_timeout(500)
            pg.evaluate("""() => { const it = PP.HOME.list.find(x => x.kind === 'node' && x.L.open && x.n.id === 'sort');
                PP.startLesson({ ...it, n: { ...it.n, steps: [{ t: 'meet' }] } });
                setTimeout(() => { for (let i = 0; i < 3; i++) document.querySelector('#lc').click(); }, 600); }""")
            pg.wait_for_timeout(6500)
            pg.screenshot(path=str(out / f'{tag}_{W}x{H}_result.png'))
            pg.click('#btnContinue'); pg.wait_for_timeout(1200)
            pg.screenshot(path=str(out / f'{tag}_{W}x{H}_home-after.png'))
        pg.close()
    b.close()
print('\n'.join(errs) if errs else 'no errors')
