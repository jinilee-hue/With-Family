"""Concept F (Room) screenshots: shell pages (?at=…), the way in and learning states, at one size.
uv run -q --with playwright python tools/f_shots.py [--size 1280x800] [--only home,path] [--mobile]
Writes ~/.cache/agent-scratch/phonics-path/f/<name>_<W>x<H>.png"""
import argparse, pathlib
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('--size', default='1280x800'); ap.add_argument('--only', default=''); ap.add_argument('--mobile', action='store_true')
a = ap.parse_args(); W, H = map(int, a.size.split('x'))
out = pathlib.Path.home() / '.cache/agent-scratch/phonics-path/f'; out.mkdir(parents=True, exist_ok=True)
shells = sorted(pathlib.Path.home().glob('Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell'))
BASE = 'http://127.0.0.1:5311/f.html'
SEED = "localStorage.setItem('pp.auth', JSON.stringify({id:'parent01',via:'account'})); localStorage.setItem('pp.learners', JSON.stringify([{id:'demo1',name:'Mina',buddy:'bobo'},{id:'demo2',name:'Joon',buddy:'nunu'}])); localStorage.setItem('pp.who', JSON.stringify('demo1')); localStorage.setItem('pp.guided', JSON.stringify({demo1:1,demo2:1}));"
CHECK = """() => { const L = PP.API.COURSE.lessons.find(l => l.n === 3);
  PP.startLesson({ kind: 'node', L, key: 'L3.flowcheck', n: { id: 'flowcheck', name: 'Check', kind: 'review', sec: 'Check', parts: [{ type: 'quiz', node: 'l3-meet' }] } }); }"""
PAGES = ['splash', 'login', 'who', 'add', 'guide', 'home', 'path', 'songs', 'games', 'bag', 'me', 'parents', 'parents:flow', 'parents:week', 'parents:help', 'parents:guide', 'parents:faq',
         'stop:line2', 'stop:build', 'check', 'stop:lsc', 'stop:sort', 'result', 'psheet', 'just']
if a.only: PAGES = [x for x in PAGES if x in a.only.split(',')] + [x for x in a.only.split(',') if x not in PAGES]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=str(shells[-1]), args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    kw = dict(viewport={'width': W, 'height': H})
    if a.mobile: kw.update(device_scale_factor=2, is_mobile=True, has_touch=True)
    pg = b.new_page(**kw)
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
    pg.goto(BASE + '?at=home'); pg.evaluate(SEED)
    for at in PAGES:
        name = at.replace(':', '_')
        if at.startswith('stop:'):
            pg.goto(f'{BASE}?demo=4&lesson=3&nohint&fake=ok&stop={at[5:]}'); pg.wait_for_timeout(3400)
            if at == 'stop:build':
                pg.evaluate("() => { for (const c of ['S', 'a']) { const t = [...document.querySelectorAll('#tiles .tile:not(.used)')].find(e => e.dataset.c === c); t && t.click(); } }"); pg.wait_for_timeout(700)
            if at == 'stop:lsc':
                pg.evaluate("() => document.getElementById('btnMain').click()"); pg.wait_for_timeout(3200)
        elif at == 'check':
            pg.goto(f'{BASE}?demo=4&lesson=3&nohint&fake=ok'); pg.wait_for_timeout(1800); pg.evaluate(CHECK); pg.wait_for_timeout(3000)
            pg.evaluate("() => { const t = [...document.querySelectorAll('.ltile')].find(e => e.dataset.c.toLowerCase() === 's'); t && t.click(); }"); pg.wait_for_timeout(300)
            pg.evaluate("() => document.getElementById('btnMain').click()"); pg.wait_for_timeout(1500)
        elif at == 'result':
            pg.goto(f'{BASE}?demo=4&lesson=3&nohint&stop=song-dance'); pg.wait_for_timeout(3600)
            pg.wait_for_selector('#btnMain:not(.off)', timeout=8000); pg.evaluate("() => document.getElementById('btnMain').click()"); pg.wait_for_timeout(5200)
        elif at == 'psheet':
            pg.goto(f'{BASE}?demo=4&lesson=3&nohint&stop=build'); pg.wait_for_timeout(3200); pg.evaluate("() => document.getElementById('btnParent').click()"); pg.wait_for_timeout(900)
        elif at == 'just':
            pg.goto(f'{BASE}?demo=4&lesson=3&nohint&stop=song-dance'); pg.wait_for_timeout(3600)
            pg.wait_for_selector('#btnMain:not(.off)', timeout=8000); pg.evaluate("() => document.getElementById('btnMain').click()"); pg.wait_for_timeout(5000)
            pg.evaluate("() => document.getElementById('btnHome').click()"); pg.wait_for_timeout(1200)
        elif at.startswith('parents:'):
            pg.goto(f'{BASE}?at=parents&tab={at[8:]}&demo=4&lesson=3'); pg.wait_for_timeout(2200)
        elif at in ('splash', 'login', 'who', 'add', 'guide'):
            pg.goto(f'{BASE}?at={at}'); pg.wait_for_timeout(3000 if at == 'splash' else 1800)
        else:
            pg.goto(f'{BASE}?at={at}&demo=4&lesson=3&nohint'); pg.wait_for_timeout(2400)
        pg.screenshot(path=str(out / f'{name}_{W}x{H}.png'))
    print('errors:', errs or 'none')
    b.close()
