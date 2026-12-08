"""Opens concepts.html, follows every link, and checks each page: no script errors, no failed requests (404 etc.), the
screen actually drawn; for each page also starts one lesson to load pictures and voice.
uv run --with playwright python tools/linkcheck.py"""
import pathlib
from playwright.sync_api import sync_playwright
BASE = 'http://127.0.0.1:5311/'
shells = sorted(pathlib.Path.home().glob('Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell'))
out = pathlib.Path.home() / '.cache/agent-scratch/phonics-path/links'; out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=str(shells[-1]), args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 1280, 'height': 720})
    bad = []; pg.on('response', lambda r: bad.append(f'{r.status} {r.url}') if r.status >= 400 else None)
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + 'concepts.html'); pg.wait_for_timeout(800)
    imgs = pg.evaluate("() => [...document.images].filter(i => !i.naturalWidth).map(i => i.src)")
    links = pg.evaluate("() => [...document.querySelectorAll('a[href]')].map(a => a.href)")
    print('concepts.html  broken images:', imgs or 'none', ' links:', len(links))
    for i, url in enumerate(links):
        bad.clear(); errs.clear()
        pg.goto(url); pg.wait_for_timeout(3500)
        name = url.replace(BASE, '')
        v1 = '_archive' in url
        # start the first lesson to pull pictures + voice
        if v1:
            pg.evaluate("() => { const it = PP.HOME.list.find(x => x.kind === 'node' && x.L.open); PP.startLesson({ ...it, n: { ...it.n, steps: [{ t: 'listen', w: 'milk', opts: ['egg', 'milk', 'lid'] }] } }); }")
            ok = pg.evaluate("() => !!document.querySelector('.node') ")
        else:
            pg.evaluate("() => { const it = PP.items().find(x => x.kind === 'node' && x.L.open); PP.startLesson({ ...it, n: { ...it.n, steps: [{ t: 'listen', w: 'milk', opts: ['egg', 'milk', 'lid'] }] } }); }")
            ok = pg.evaluate("() => !!PP.H")
        pg.mouse.click(5, 5); pg.wait_for_timeout(2200)
        broken = pg.evaluate("() => [...document.images].filter(i => i.complete && !i.naturalWidth && getComputedStyle(i).display !== 'none').map(i => i.src)")
        pg.screenshot(path=str(out / f'{i:02d}.png'))
        print(f'{name:28} drawn={ok}  errors={errs or "none"}  failed={bad or "none"}  broken-img={broken or "none"}')
    b.close()
