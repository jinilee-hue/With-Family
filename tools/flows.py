"""Capture every concept's flow (like Phonics Friends flows.html): splash → login → who's learning → home → lesson path → stop start →
activity → right answer → chant → complete → profile → extra page. Writes assets/flows/<x>-<nn>.webp (960 px) + assets/flows/flows.json.
uv run --with playwright --with pillow python tools/flows.py [a b c d e f] [--size 1280x800]"""
import argparse, io, json, pathlib
from PIL import Image
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets/flows'; OUT.mkdir(parents=True, exist_ok=True)
ap = argparse.ArgumentParser(); ap.add_argument('concepts', nargs='*', default=['a', 'b', 'c']); ap.add_argument('--size', default='1280x800')
a = ap.parse_args(); W, H = map(int, a.size.split('x'))
BASE = 'http://127.0.0.1:5311'
EXTRA = {'a': ('rewards', 'Rewards'), 'b': ('letters', 'Letters'), 'c': ('streak', 'My Streak'), 'd': ('songs', 'Songs'), 'e': ('games', 'All games'), 'f': ('bag', 'My Bag')}
SEED = """() => { localStorage.setItem('pp.auth', JSON.stringify({ id: 'parent01', via: 'account', at: 1 }));
  localStorage.setItem('pp.learners', JSON.stringify([{ id: 'demo1', name: 'Mina', buddy: 'bobo' }, { id: 'demo2', name: 'Joon', buddy: 'nunu' }]));
  localStorage.setItem('pp.who', JSON.stringify('demo1')); }"""
FAKE_CHECK = """() => { const L = PP.API.COURSE.lessons.find(l => l.n === 3);
  PP.startLesson({ kind: 'node', L, key: 'L3.flowcheck', n: { id: 'flowcheck', name: 'Check', kind: 'review', sec: 'Check', parts: [{ type: 'quiz', node: 'l3-meet' }] } }); }"""
shells = sorted(pathlib.Path.home().glob('Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell'))
meta = json.loads((OUT / 'flows.json').read_text()) if (OUT / 'flows.json').exists() else {}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=str(shells[-1]), args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    for x in a.concepts:
        pg = b.new_page(viewport={'width': W, 'height': H})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        steps = []
        def shot(n, title, link):
            png = pg.screenshot(); im = Image.open(io.BytesIO(png)).convert('RGB')
            im.resize((960, int(960 * im.size[1] / im.size[0])), Image.LANCZOS).save(OUT / f'{x}-{n:02d}.webp', quality=84)
            steps.append({'n': n, 'title': title, 'img': f'assets/flows/{x}-{n:02d}.webp', 'link': link})
        go = lambda q, ms=2600: (pg.goto(f'{BASE}/{x}.html?{q}'), pg.wait_for_timeout(ms))
        ev = lambda js: pg.evaluate(js)
        main = lambda: ev("() => document.getElementById('btnMain').click()")
        go('reset', 800); ev('() => localStorage.clear()')
        go('at=splash', 2600); shot(1, 'Splash', f'{x}.html?at=splash')
        go('at=login', 1600); shot(2, 'Sign in', f'{x}.html?at=login')
        go('at=who', 1600); shot(3, "Who's learning", f'{x}.html?at=who')
        ev(SEED)
        go('at=home&demo=4&lesson=3&nohint', 2600); shot(4, 'Home', f'{x}.html?at=home&demo=4&lesson=3')
        go('at=path&demo=4&lesson=3&nohint', 2600); shot(5, 'Lesson path', f'{x}.html?at=path&demo=4&lesson=3')
        go('demo=4&lesson=3&nohint&stop=line2', 2600); shot(6, 'Stop start', f'{x}.html?demo=4&lesson=3&stop=line2')
        go('demo=4&lesson=3&nohint&stop=build', 3400)
        ev("() => { const need = ['S', 'a']; for (const c of need) { const t = [...document.querySelectorAll('#tiles .tile:not(.used)')].find(e => e.dataset.c === c); t && t.click(); } }")
        pg.wait_for_timeout(700); shot(7, 'Activity · build', f'{x}.html?demo=4&lesson=3&stop=build')
        go('demo=4&lesson=3&nohint', 1800); ev(FAKE_CHECK); pg.wait_for_timeout(3000)
        ev("() => { const t = [...document.querySelectorAll('.ltile')].find(e => e.dataset.c.toLowerCase() === 's'); t && t.click(); }"); pg.wait_for_timeout(300); main()
        pg.wait_for_timeout(1600); shot(8, 'Right answer', f'{x}.html?demo=4&lesson=3&stop=learn-blend')
        go('demo=4&lesson=3&nohint&stop=lsc', 2200); main(); pg.wait_for_timeout(3800); shot(9, 'Chant', f'{x}.html?demo=4&lesson=3&stop=lsc')
        go('demo=4&lesson=3&nohint&stop=song-dance', 3600)
        pg.wait_for_selector('#btnMain:not(.off)', timeout=8000); main(); pg.wait_for_timeout(5200); shot(10, 'Complete', f'{x}.html?demo=4&lesson=3&stop=song-dance')
        go('at=me&demo=4&lesson=3&nohint', 2400); shot(11, 'Profile', f'{x}.html?at=me&demo=4&lesson=3')
        page, title = EXTRA.get(x, ('songs', 'Songs'))
        go(f'at={page}&demo=4&lesson=3&nohint', 2400); shot(12, title, f'{x}.html?at={page}&demo=4&lesson=3')
        go('at=parents&demo=4&lesson=3&nohint', 2400); shot(13, 'For parents', f'{x}.html?at=parents&demo=4&lesson=3')
        go('demo=4&lesson=3&nohint&stop=build', 3200); ev("() => document.getElementById('btnParent').click()"); pg.wait_for_timeout(900)
        shot(14, 'Parent panel', f'{x}.html?demo=4&lesson=3&stop=build')
        go('at=guide', 2400); shot(15, 'Start guide', f'{x}.html?at=guide')
        meta[x] = steps
        print(x, len(steps), 'errors:', errs or 'none', flush=True)
        pg.close()
        # phones: portrait (parents) + landscape (child), mobile emulation
        phone = []
        def pshot(name, title, vp, q, ms=2800, js=None):
            pp = b.new_page(viewport={'width': vp[0], 'height': vp[1]}, device_scale_factor=2, is_mobile=True, has_touch=True)
            pp.goto(f'{BASE}/{x}.html?{q}'); pp.evaluate(SEED); pp.goto(f'{BASE}/{x}.html?{q}'); pp.wait_for_timeout(ms)
            if js: pp.evaluate(js); pp.wait_for_timeout(900)
            im = Image.open(io.BytesIO(pp.screenshot())).convert('RGB'); w = 360 if vp[0] < vp[1] else 720
            im.resize((w, int(w * im.size[1] / im.size[0])), Image.LANCZOS).save(OUT / f'{x}-p-{name}.webp', quality=84)
            phone.append({'title': title, 'img': f'assets/flows/{x}-p-{name}.webp', 'link': f'{x}.html?{q}', 'portrait': vp[0] < vp[1]}); pp.close()
        pshot('login', '폰 세로 · 로그인', (390, 844), 'at=login')
        pshot('parents', '폰 세로 · 학부모', (390, 844), 'at=parents&demo=4&lesson=3&nohint')
        pshot('home', '폰 세로 · 홈', (390, 844), 'at=home&demo=4&lesson=3&nohint')
        pshot('build', '폰 세로 · 학습', (390, 844), 'demo=4&lesson=3&nohint&stop=build', 4200)
        pshot('guide', '폰 세로 · 시작 가이드', (390, 844), 'at=guide', 2600)
        pshot('lhome', '폰 가로 · 홈', (844, 390), 'at=home&demo=4&lesson=3&nohint')
        pshot('lbuild', '폰 가로 · 학습', (844, 390), 'demo=4&lesson=3&nohint&stop=build', 4200)
        meta[x + '_phone'] = phone
    b.close()
(OUT / 'flows.json').write_text(json.dumps(meta, ensure_ascii=False, indent=1))
