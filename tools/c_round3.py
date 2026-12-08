"""Concept C round 3 screens: map (+ parent goal card, node goal tip), Parents page, learning header on every state (frame, plan,
quiz answered, build, trace, the For-parents sheet), result over the map.
uv run --with playwright --with pillow python tools/c_round3.py [--sizes 1280x800,1024x768,1920x1050] [--tag r3]"""
import argparse, pathlib
from PIL import Image
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('--sizes', default='1280x800,1024x768,1920x1050'); ap.add_argument('--tag', default='r3'); a = ap.parse_args()
OUT = pathlib.Path.home() / f'.cache/agent-scratch/phonics-path/c/{a.tag}'; OUT.mkdir(parents=True, exist_ok=True)
B = 'http://127.0.0.1:5311/c.html'
SEED = """() => { localStorage.setItem('pp.auth', JSON.stringify({ id: 'parent01', via: 'account', at: 1 }));
  localStorage.setItem('pp.learners', JSON.stringify([{ id: 'demo1', name: 'Mina', buddy: 'bobo' }, { id: 'demo2', name: 'Joon', buddy: 'nunu' }]));
  localStorage.setItem('pp.who', JSON.stringify('demo1')); }"""
CHECK = """() => { const L = PP.API.COURSE.lessons.find(l => l.n === 3);
  PP.startLesson({ kind: 'node', L, key: 'L3.flowcheck', n: { id: 'learn-blend', name: 'Learn and Blend', kind: 'learn', sec: 'Introduction · p37', parts: [{ type: 'quiz', node: 'l3-meet', label: 'Check' }] } }); }"""
START = lambda sid: "(() => { const it = PP.items().find(x => x.kind === 'node' && x.L.n === 3 && x.n.id === '%s'); PP.startLesson(it); })()" % sid
shells = sorted(pathlib.Path.home().glob('Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell'))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=str(shells[-1]), args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    for size in a.sizes.split(','):
        W, H = map(int, size.split('x'))
        pg = b.new_page(viewport={'width': W, 'height': H})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        shots = []
        def shot(n): f = OUT / f'{n}_{W}.png'; pg.screenshot(path=str(f)); shots.append(f)
        go = lambda q, ms: (pg.goto(f'{B}?{q}'), pg.wait_for_timeout(ms))
        ev = lambda js: pg.evaluate(js)
        main = lambda: ev("() => document.getElementById('btnMain').click()")
        exit_ = lambda: (ev("() => document.getElementById('btnExit').click()"), pg.wait_for_timeout(900))
        go('reset', 600); ev(SEED)
        go('at=home&demo=4&lesson=3&nohint', 2600); shot('01-map')
        ev("() => { const n = document.querySelector('.c-node.is-lock'); n && n.click(); }"); pg.wait_for_timeout(500); shot('02-map-tip')
        go('at=parents&demo=4&lesson=3&nohint', 2400); shot('03-parents')
        ev("() => { const s = document.querySelector('.c-page'); if (s) s.scrollTop = 9999; }"); pg.wait_for_timeout(500); shot('04-parents-end')
        go('demo=4&lesson=3&nohint', 1800)
        ev(START('lsc')); pg.wait_for_timeout(2200); shot('05-plan'); main(); pg.wait_for_timeout(3600); shot('06-frame'); exit_()
        ev(CHECK); pg.wait_for_timeout(2800)
        ev("() => { const t = [...document.querySelectorAll('.ltile')].find(e => e.dataset.c.toLowerCase() === 's'); t && t.click(); }"); pg.wait_for_timeout(250); main(); pg.wait_for_timeout(1500); shot('07-quiz-right')
        ev("() => document.getElementById('btnParent').click()"); pg.wait_for_timeout(700); shot('08-parent-sheet'); exit_()
        ev(START('build')); pg.wait_for_timeout(3000)
        ev("() => { for (const c of ['S', 'a']) { const t = [...document.querySelectorAll('#tiles .tile:not(.used)')].find(e => e.dataset.c === c); t && t.click(); } }"); pg.wait_for_timeout(500); shot('09-build'); exit_()
        ev(START('trace')); pg.wait_for_timeout(3000); shot('10-trace'); exit_()
        go('demo=4&lesson=3&nohint&stop=song-dance', 3600)
        pg.wait_for_selector('#btnMain:not(.off)', timeout=8000); main(); pg.wait_for_timeout(5200); shot('11-result')
        print(size, 'errors:', errs or 'none', flush=True)
        ims = [Image.open(f).convert('RGB') for f in shots]; w, h = 640, int(640 * H / W)
        sheet = Image.new('RGB', (w * 2, h * ((len(ims) + 1) // 2)), 'white')
        for i, im in enumerate(ims): sheet.paste(im.resize((w, h)), ((i % 2) * w, (i // 2) * h))
        sheet.save(OUT / f'sheet_{W}.png')
        pg.close()
    b.close()
