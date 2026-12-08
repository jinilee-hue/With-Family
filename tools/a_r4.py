"""Concept A round 4 (phones) check.
  tablet  : home, path, parents, me, sheet, plan, quiz, build, result at 1280×800 / 1024×768 / 1920×1050  (--set tablet --tag before|after)
  portrait: 390×844 mobile — splash, login, who, add, parents (top + low), rotate card on home and in a lesson, rotate → For parents
  land    : 844×390, 932×430, 667×375 mobile — home, path, songs, rewards, me, parents, plan, build, quiz right, frame, trace, result, sheet
uv run --with playwright --with pillow python tools/a_r4.py --set portrait|land|tablet [--tag after]"""
import argparse, pathlib
from PIL import Image
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('--set', default='land'); ap.add_argument('--tag', default='after'); ap.add_argument('--sizes', default='')
a = ap.parse_args()
OUT = pathlib.Path.home() / '.cache/agent-scratch/phonics-path/a/r4' / a.set / a.tag; OUT.mkdir(parents=True, exist_ok=True)
SEED = """() => { localStorage.setItem('pp.auth', JSON.stringify({ id: 'parent01', via: 'account', at: 1 }));
  localStorage.setItem('pp.learners', JSON.stringify([{ id: 'demo1', name: 'Mina', buddy: 'bobo' }, { id: 'demo2', name: 'Joon', buddy: 'nunu' }])); localStorage.setItem('pp.who', JSON.stringify('demo1'));
  const s = JSON.parse(localStorage.getItem('phonics-path.save') || '{}'); s.weak = ['seal', 'sun']; localStorage.setItem('phonics-path.save', JSON.stringify(s)); }"""
FAKE_CHECK = """() => { const L = PP.API.COURSE.lessons.find(l => l.n === 3);
  PP.startLesson({ kind: 'node', L, key: 'L3.flowcheck', n: { id: 'flowcheck', name: 'Check', kind: 'review', sec: 'Check', parts: [{ type: 'quiz', node: 'l3-meet' }] } }); }"""
TARGETS = """() => { const out = []; const vis = el => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth; };
  const scr = document.body.dataset.screen, root = scr === 'shell' ? document.getElementById('shell') : scr === 'flow' ? document.getElementById('flow') : document.querySelector(scr === 'result' ? '#result' : '#lesson');
  if (!root) return out;
  root.querySelectorAll('button, a[href], .opt, input').forEach(el => { if (!vis(el)) return; if (el.closest('.psheet') && !el.closest('.psheet.on')) return;
    const r = el.getBoundingClientRect(); if (Math.min(r.width, r.height) < 43.5) out.push(`${el.id || el.className.toString().split(' ')[0] || el.tagName}:${Math.round(r.width)}x${Math.round(r.height)}`); });
  return out.slice(0, 14); }"""
shells = sorted(pathlib.Path.home().glob('Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell'))


def sheet(files, cols, name, w=640):
    ims = [Image.open(f) for f in files]
    th = [im.resize((w, int(w * im.size[1] / im.size[0]))) for im in ims]
    rows = (len(th) + cols - 1) // cols; hh = max(t.size[1] for t in th)
    sh = Image.new('RGB', (cols * w + (cols - 1) * 8, rows * (hh + 8)), (230, 232, 238))
    for i, t in enumerate(th): sh.paste(t, ((i % cols) * (w + 8), (i // cols) * (hh + 8)))
    sh.save(OUT / name); return OUT / name


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=str(shells[-1]), args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    if a.set == 'tablet':
        for size in (a.sizes or '1280x800,1024x768,1920x1050').split(','):
            W, H = map(int, size.split('x'))
            pg = b.new_page(viewport={'width': W, 'height': H})
            errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            go = lambda q, ms=2400: (pg.goto(f'http://127.0.0.1:5311/a.html?{q}'), pg.wait_for_timeout(ms))
            files = []
            def shot(n): f = OUT / f'{n}_{W}.png'; pg.screenshot(path=str(f)); files.append(f)
            go('reset', 600); pg.evaluate(SEED)
            for n, q in [('home', 'at=home'), ('path', 'at=path'), ('parents', 'at=parents'), ('me', 'at=me'), ('rewards', 'at=rewards')]:
                go(q + '&demo=4&lesson=3&nohint'); shot(n)
            go('demo=4&lesson=3&nohint&stop=build', 3000); shot('build'); pg.evaluate("document.getElementById('btnParent').click()"); pg.wait_for_timeout(800); shot('psheet')
            go('demo=4&lesson=3&nohint&stop=line2', 2400); shot('plan')
            go('demo=4&lesson=3&nohint', 1800); pg.evaluate(FAKE_CHECK); pg.wait_for_timeout(3000)
            pg.evaluate("() => { const t = [...document.querySelectorAll('.ltile')].find(e => e.dataset.c.toLowerCase() === 's'); t && t.click(); document.getElementById('btnMain').click(); }"); pg.wait_for_timeout(1700); shot('quiz')
            go('demo=4&lesson=3&nohint&stop=song-dance', 3600); pg.wait_for_selector('#btnMain:not(.off)', timeout=8000); pg.evaluate("document.getElementById('btnMain').click()"); pg.wait_for_timeout(5200); shot('result')
            sheet(files, 3, f'sheet_{W}.png', 560)
            print(size, 'errors:', errs or 'none', flush=True); pg.close()
    elif a.set == 'portrait':
        W, H = 390, 844
        pg = b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=2, is_mobile=True, has_touch=True)
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        go = lambda q, ms=2400: (pg.goto(f'http://127.0.0.1:5311/a.html?{q}'), pg.wait_for_timeout(ms))
        files = []; small = {}
        def shot(n): f = OUT / f'{n}.png'; pg.screenshot(path=str(f)); files.append(f); small[n] = pg.evaluate(TARGETS)
        go('reset', 600); pg.evaluate('localStorage.clear()')
        go('at=splash', 2600); shot('splash')
        go('at=login', 1600); shot('login')
        go('at=add', 1600); shot('add')
        go('at=who', 1600); shot('who')
        pg.evaluate(SEED)
        go('at=parents&demo=4&lesson=3&nohint', 2600); shot('parents')
        pg.evaluate("document.getElementById('aMain').scrollTop = 900"); pg.wait_for_timeout(500); shot('parents_mid')
        pg.evaluate("document.getElementById('aMain').scrollTop = 99999"); pg.wait_for_timeout(500); shot('parents_low')
        go('at=home&demo=4&lesson=3&nohint', 2400); shot('home_rotate')
        pg.evaluate("document.getElementById('rtParents').click()"); pg.wait_for_timeout(1400); shot('rotate_to_parents')
        go('demo=4&lesson=3&nohint&stop=build', 3000); shot('lesson_rotate')
        sheet(files, 5, 'sheet_portrait.png', 300)
        print('portrait errors:', errs or 'none'); print('small targets:', {k: v for k, v in small.items() if v})
        pg.close()
    else:
        for size in (a.sizes or '844x390,932x430,667x375').split(','):
            W, H = map(int, size.split('x'))
            pg = b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=2, is_mobile=True, has_touch=True)
            errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            go = lambda q, ms=2400: (pg.goto(f'http://127.0.0.1:5311/a.html?{q}'), pg.wait_for_timeout(ms))
            files = []; small = {}
            def shot(n): f = OUT / f'{n}_{W}.png'; pg.screenshot(path=str(f)); files.append(f); small[n] = pg.evaluate(TARGETS)
            go('reset', 600); pg.evaluate(SEED)
            for n, q in [('home', 'at=home'), ('path', 'at=path'), ('songs', 'at=songs'), ('rewards', 'at=rewards'), ('me', 'at=me'), ('parents', 'at=parents')]:
                go(q + '&demo=4&lesson=3&nohint'); shot(n)
            go('demo=4&lesson=3&nohint&stop=line2', 2400); shot('plan')
            go('demo=4&lesson=3&nohint&stop=build', 3000)
            pg.evaluate("() => { for (const c of ['S', 'a']) { const t = [...document.querySelectorAll('#tiles .tile:not(.used)')].find(e => e.dataset.c === c); t && t.click(); } }"); pg.wait_for_timeout(600); shot('build')
            pg.evaluate("document.getElementById('btnParent').click()"); pg.wait_for_timeout(800); shot('psheet')
            go('demo=4&lesson=3&nohint', 1800); pg.evaluate(FAKE_CHECK); pg.wait_for_timeout(3000)
            pg.evaluate("() => { const t = [...document.querySelectorAll('.ltile')].find(e => e.dataset.c.toLowerCase() === 's'); t && t.click(); document.getElementById('btnMain').click(); }"); pg.wait_for_timeout(1700); shot('quiz')
            go('demo=4&lesson=3&nohint&stop=lsc', 2200); pg.evaluate("document.getElementById('btnMain').click()"); pg.wait_for_timeout(3600); shot('frame')
            go('demo=4&lesson=3&nohint&stop=trace', 3200); shot('trace')
            go('demo=4&lesson=3&nohint&stop=song-dance', 3600); pg.wait_for_selector('#btnMain:not(.off)', timeout=8000); pg.evaluate("document.getElementById('btnMain').click()"); pg.wait_for_timeout(5200); shot('result')
            sheet(files, 3, f'sheet_{W}.png', 560)
            print(size, 'errors:', errs or 'none'); print('  small targets:', {k: v for k, v in small.items() if v}, flush=True)
            pg.close()
    b.close()
