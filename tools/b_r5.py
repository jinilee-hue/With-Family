"""Concept B round 5 (portrait phone child pages + learning skin, 사용 가이드 on Parents, start guide in B's look) check.
  tablet  : 1280×800 (+ --sizes) — home, letters, path, parents (+ guide part), me, songs, plan, build, psheet, quiz, frame, result, start guide
  land    : 844×390 mobile — the same list
  portrait: 390×844 / 375×667 / 430×932 mobile — every child page (+ scrolled), the learning states, the Parents guide part, the start guide
  diff    : compare --tag before vs after for tablet / land (mean pixel difference per shot)
uv run --with playwright --with pillow python tools/b_r5.py --set portrait|land|tablet|diff [--tag before|after] [--sizes 390x844,...]
→ ~/.cache/agent-scratch/phonics-path/b/r5/<set>/<tag>/…  + sheet_<W>.png"""
import argparse, pathlib
from PIL import Image, ImageChops, ImageStat
ap = argparse.ArgumentParser(); ap.add_argument('--set', default='portrait'); ap.add_argument('--tag', default='after'); ap.add_argument('--sizes', default='')
ap.add_argument('--only', default='')
a = ap.parse_args()
ROOT = pathlib.Path.home() / '.cache/agent-scratch/phonics-path/b/r5'
OUT = ROOT / a.set / a.tag; OUT.mkdir(parents=True, exist_ok=True)
SEED = """() => { localStorage.setItem('pp.auth', JSON.stringify({ id: 'parent01', via: 'account', at: 1 }));
  localStorage.setItem('pp.learners', JSON.stringify([{ id: 'demo1', name: 'Mina', buddy: 'bobo' }, { id: 'demo2', name: 'Joon', buddy: 'nunu' }])); localStorage.setItem('pp.who', JSON.stringify('demo1'));
  localStorage.setItem('pp.guided', JSON.stringify({ demo1: 1, demo2: 1 }));
  const s = JSON.parse(localStorage.getItem('phonics-path.save') || '{}'); s.weak = ['seal', 'sun']; localStorage.setItem('phonics-path.save', JSON.stringify(s)); }"""
FAKE_CHECK = """() => { const L = PP.API.COURSE.lessons.find(l => l.n === 3);
  PP.startLesson({ kind: 'node', L, key: 'L3.flowcheck', n: { id: 'flowcheck', name: 'Check', kind: 'review', sec: 'Check', parts: [{ type: 'quiz', node: 'l3-meet' }] } }); }"""
TARGETS = """() => { const out = []; const vis = el => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    if (!(r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth)) return false;
    let p = el; while (p && p !== document.body) { const c = getComputedStyle(p); if (+c.opacity === 0) return false; p = p.parentElement; } return true; };
  const scr = document.body.dataset.screen, root = scr === 'shell' ? document.getElementById('shell') : scr === 'flow' ? document.getElementById('flow') : document.querySelector(scr === 'result' ? '#result' : '#lesson');
  if (!root) return out;
  root.querySelectorAll('button, a[href], .opt, input, summary, [data-pick], [data-tile]').forEach(el => { if (!vis(el)) return; if (el.closest('.psheet') && !el.closest('.psheet.on')) return;
    if (el.closest('.cells')) return;
    const r = el.getBoundingClientRect(); if (Math.min(r.width, r.height) < 43.5) out.push(`${el.id || el.className.toString().split(' ')[0] || el.tagName}:${Math.round(r.width)}x${Math.round(r.height)}`); });
  return [...new Set(out)].slice(0, 14); }"""
# anything wider than the viewport (horizontal overflow) or cut at the right edge — scrollers (.b-car, .b-dots, .b-tabs, #ldots) excluded
OVER = """() => { const out = []; const W = innerWidth; if (document.scrollingElement.scrollWidth > W + 1) out.push('page:' + document.scrollingElement.scrollWidth);
  const scr = document.body.dataset.screen, root = scr === 'shell' ? document.getElementById('shell') : scr === 'flow' ? document.getElementById('flow') : document.querySelector(scr === 'result' ? '#result' : '#lesson');
  root && root.querySelectorAll('*').forEach(el => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    if (r.width && r.height && cs.visibility !== 'hidden' && cs.position !== 'fixed' && (r.right > W + 2 || r.left < -2) && !el.closest('.psheet:not(.on)') && !el.closest('.gd-slide:not(.on)')
      && !el.closest('.b-car, .b-dots, .b-sws, .b-tabs, .b-colwrap, #ldots, .fbar:not(.on), .b-menu:not(.on)') && !(el.closest('.b-col') && getComputedStyle(el.closest('.b-col')).overflowX !== 'visible')) out.push((el.id || el.className.toString().split(' ')[0] || el.tagName) + ':' + Math.round(r.left) + '..' + Math.round(r.right)); });
  return [...new Set(out)].slice(0, 10); }"""
shells = sorted(pathlib.Path.home().glob('Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell'))


def sheet(files, cols, name, w=640):
    ims = [Image.open(f) for f in files]
    th = [im.resize((w, int(w * im.size[1] / im.size[0]))) for im in ims]
    rows = (len(th) + cols - 1) // cols; hh = max(t.size[1] for t in th)
    sh = Image.new('RGB', (cols * w + (cols - 1) * 8, rows * (hh + 8)), (200, 196, 190))
    for i, t in enumerate(th): sh.paste(t, ((i % cols) * (w + 8), (i // cols) * (hh + 8)))
    sh.save(OUT / name); print('sheet', OUT / name); return OUT / name


if a.set == 'diff':
    for s in ('tablet', 'land'):
        bd, ad = ROOT / s / 'before', ROOT / s / 'after'
        for f in sorted(bd.glob('*.png')):
            if f.name.startswith('sheet') or not (ad / f.name).exists(): continue
            x, y = Image.open(f).convert('RGB'), Image.open(ad / f.name).convert('RGB')
            if x.size != y.size: print(s, f.name, 'SIZE', x.size, y.size); continue
            d = ImageChops.difference(x, y); m = sum(ImageStat.Stat(d).mean) / 3; box = d.getbbox()
            print(f'{s:7} {f.name:26} mean {m:6.2f}  box {box}')
    raise SystemExit

from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=str(shells[-1]), args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    sizes = a.sizes or {'tablet': '1280x800', 'land': '844x390', 'portrait': '390x844,375x667,430x932'}[a.set]
    only = set(a.only.split(',')) if a.only else None
    for size in sizes.split(','):
        W, H = map(int, size.split('x'))
        mob = a.set != 'tablet'
        pg = b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=2 if mob else 1, is_mobile=mob, has_touch=mob)
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'favicon' not in m.text else None)
        go = lambda q, ms=2400: (pg.goto(f'http://127.0.0.1:5311/b.html?{q}'), pg.wait_for_timeout(ms))
        files = []; small = {}; over = {}
        want = lambda n: only is None or n in only
        def shot(n):
            f = OUT / f'{n}_{W}.png'; pg.screenshot(path=str(f)); files.append(f); small[n] = pg.evaluate(TARGETS); over[n] = pg.evaluate(OVER)
        def scroll(y):
            pg.evaluate(f"() => {{ const m = document.querySelector('#bMain .b-list, #bMain .b-page'); if (m) m.scrollTop = {y}; }}"); pg.wait_for_timeout(500)
        go('reset', 600); pg.evaluate(SEED)
        Q = '&demo=4&lesson=3&nohint'
        P = a.set == 'portrait'
        if want('home'):
            go('at=home' + Q, 2800); shot('home')
            if P: scroll(99999); shot('home_low')
            pg.evaluate("document.querySelector('[data-menu]').click()"); pg.wait_for_timeout(600); shot('menu')
        if want('letters'):
            go('at=letters' + Q, 2600); shot('letters')
            pg.evaluate("document.querySelector('[data-pick=\"m\"]').click()"); pg.wait_for_timeout(1500); shot('letters_m')
        if want('path'):
            go('at=path' + Q, 2800); shot('path')
            pg.evaluate("() => { const d = document.querySelectorAll('.b-dot')[12]; d && d.click(); }"); pg.wait_for_timeout(1200); shot('path_13')
        for n in ('songs', 'games', 'stories', 'me'):
            if not want(n): continue
            go(f'at={n}' + Q, 2400); shot(n)
            if P: scroll(99999); shot(n + '_low')
        if want('parents'):
            go('at=parents' + Q, 2600); shot('parents')
            pg.evaluate("() => { const g = document.querySelector('.b-guide'); g && g.scrollIntoView({ block: 'start' }); }"); pg.wait_for_timeout(600); shot('parents_guide')
            pg.evaluate("() => { const d = document.querySelector('.b-faq details'); if (d) { d.open = true; d.scrollIntoView({ block: 'center' }); } }"); pg.wait_for_timeout(600); shot('parents_faq')
        if want('learn'):
            go('demo=4&lesson=3&nohint&stop=line2', 2600); shot('plan')
            go('demo=4&lesson=3&nohint&stop=build', 3200)
            pg.evaluate("() => { for (const c of ['S', 'a']) { const t = [...document.querySelectorAll('#tiles .tile:not(.used)')].find(e => e.dataset.c === c); t && t.click(); } }"); pg.wait_for_timeout(700); shot('build')
            pg.evaluate("document.getElementById('btnParent').click()"); pg.wait_for_timeout(900); shot('psheet')
            go('demo=4&lesson=3&nohint', 1800); pg.evaluate(FAKE_CHECK); pg.wait_for_timeout(3000)
            pg.evaluate("() => { const t = [...document.querySelectorAll('.ltile')].find(e => e.dataset.c.toLowerCase() === 's'); t && t.click(); document.getElementById('btnMain').click(); }"); pg.wait_for_timeout(1500); shot('quiz')
            pg.wait_for_timeout(2600)
            pg.evaluate("() => { const t = [...document.querySelectorAll('.ltile, .opt')].find(e => (e.dataset.c || '').toLowerCase() === 'm'); t && t.click(); document.getElementById('btnMain').click(); }"); pg.wait_for_timeout(1300); shot('quiz_wrong')
            if P:
                for st, ms in (('lsc', 3000), ('trace', 3200), ('context', 3200), ('sort', 3200), ('line3', 3200), ('learn-blend', 3200)):
                    go(f'demo=4&lesson=3&nohint&stop={st}', ms); shot('st_' + st)
            go('demo=4&lesson=3&nohint&stop=lsc', 2200); pg.evaluate("document.getElementById('btnMain').click()"); pg.wait_for_timeout(3600); shot('frame')
            go('demo=4&lesson=3&nohint&stop=g-chest', 2200); pg.evaluate("document.getElementById('btnMain').click()"); pg.wait_for_timeout(2600); shot('shelf')
            go('demo=4&lesson=3&nohint&stop=song-dance', 3600)
            try: pg.wait_for_selector('#btnMain:not(.off)', timeout=9000)
            except Exception: pass
            pg.evaluate("document.getElementById('btnMain').click()"); pg.wait_for_timeout(5200); shot('result')
            if P: pg.evaluate("() => { const r = document.getElementById('rstage'); r && (r.scrollTop = 9999); }"); pg.wait_for_timeout(400); shot('result_low')
        if want('guide'):
            go('at=guide', 2400); shot('guide1')
            for i in (2, 3, 4):
                pg.evaluate("document.getElementById('gdNext').click()"); pg.wait_for_timeout(900); shot(f'guide{i}')
        if want('way'):
            for n in ('splash', 'login', 'who'):
                go(f'at={n}', 2600); shot(n)
        sheet(files, 6 if P else 4, f'sheet_{W}.png', 260 if P else 480)
        print(size, 'errors:', errs[:6] or 'none')
        print('  small targets:', {k: v for k, v in small.items() if v})
        print('  overflow:', {k: v for k, v in over.items() if v}, flush=True)
        pg.close()
    b.close()
