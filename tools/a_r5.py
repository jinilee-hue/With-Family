"""Concept A round 5 (portrait phone child pages + learning, usage guide on Parents, start guide in A's look) check.
  tablet  : 1280×800 (+ --sizes) — home, path, parents, parents guide part, me, rewards, songs, build, sheet, plan, quiz, result, start guide
  land    : 844×390 mobile — the same list
  portrait: 390×844 / 375×667 / 430×932 mobile — every child page, the learning states, the Parents guide part, the start guide slides
  diff    : compare --tag before vs after for tablet / land (mean pixel difference per shot)
uv run --with playwright --with pillow python tools/a_r5.py --set portrait|land|tablet|diff [--tag before|after] [--sizes 390x844,...]"""
import argparse, pathlib
from PIL import Image, ImageChops, ImageStat
ap = argparse.ArgumentParser(); ap.add_argument('--set', default='portrait'); ap.add_argument('--tag', default='after'); ap.add_argument('--sizes', default='')
a = ap.parse_args()
ROOT = pathlib.Path.home() / '.cache/agent-scratch/phonics-path/a/r5'
OUT = ROOT / a.set / a.tag; OUT.mkdir(parents=True, exist_ok=True)
SEED = """() => { localStorage.setItem('pp.auth', JSON.stringify({ id: 'parent01', via: 'account', at: 1 }));
  localStorage.setItem('pp.learners', JSON.stringify([{ id: 'demo1', name: 'Mina', buddy: 'bobo' }, { id: 'demo2', name: 'Joon', buddy: 'nunu' }])); localStorage.setItem('pp.who', JSON.stringify('demo1'));
  localStorage.setItem('pp.guided', JSON.stringify({ demo1: 1, demo2: 1 }));
  const s = JSON.parse(localStorage.getItem('phonics-path.save') || '{}'); s.weak = ['seal', 'sun']; localStorage.setItem('phonics-path.save', JSON.stringify(s)); }"""
FAKE_CHECK = """() => { const L = PP.API.COURSE.lessons.find(l => l.n === 3);
  PP.startLesson({ kind: 'node', L, key: 'L3.flowcheck', n: { id: 'flowcheck', name: 'Check', kind: 'review', sec: 'Check', parts: [{ type: 'quiz', node: 'l3-meet' }] } }); }"""
TARGETS = """() => { const out = []; const vis = el => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth; };
  const scr = document.body.dataset.screen, root = scr === 'shell' ? document.getElementById('shell') : scr === 'flow' ? document.getElementById('flow') : document.querySelector(scr === 'result' ? '#result' : '#lesson');
  if (!root) return out;
  root.querySelectorAll('button, a[href], .opt, input, summary').forEach(el => { if (!vis(el)) return; if (el.closest('.psheet') && !el.closest('.psheet.on')) return;
    const r = el.getBoundingClientRect(); if (Math.min(r.width, r.height) < 43.5) out.push(`${el.id || el.className.toString().split(' ')[0] || el.tagName}:${Math.round(r.width)}x${Math.round(r.height)}`); });
  return out.slice(0, 14); }"""
# anything wider than the viewport (horizontal overflow) or cut at the right edge
OVER = """() => { const out = []; const W = innerWidth; if (document.scrollingElement.scrollWidth > W + 1) out.push('page:' + document.scrollingElement.scrollWidth);
  const m = document.getElementById('aMain'); if (m && document.body.dataset.screen === 'shell' && m.scrollWidth > m.clientWidth + 1) out.push('aMain:' + m.scrollWidth + '>' + m.clientWidth);
  const scr = document.body.dataset.screen, root = scr === 'shell' ? document.getElementById('shell') : scr === 'flow' ? document.getElementById('flow') : document.querySelector(scr === 'result' ? '#result' : '#lesson');
  root && root.querySelectorAll('*').forEach(el => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    if (r.width && r.height && cs.visibility !== 'hidden' && cs.position !== 'fixed' && (r.right > W + 2 || r.left < -2) && !el.closest('.psheet:not(.on)') && !el.closest('.gd-slide:not(.on)') && !el.closest('.af-track') && !el.closest('.gcard')) out.push((el.id || el.className.toString().split(' ')[0] || el.tagName) + ':' + Math.round(r.left) + '..' + Math.round(r.right)); });
  return out.slice(0, 10); }"""
shells = sorted(pathlib.Path.home().glob('Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell'))


def sheet(files, cols, name, w=640):
    ims = [Image.open(f) for f in files]
    th = [im.resize((w, int(w * im.size[1] / im.size[0]))) for im in ims]
    rows = (len(th) + cols - 1) // cols; hh = max(t.size[1] for t in th)
    sh = Image.new('RGB', (cols * w + (cols - 1) * 8, rows * (hh + 8)), (230, 232, 238))
    for i, t in enumerate(th): sh.paste(t, ((i % cols) * (w + 8), (i // cols) * (hh + 8)))
    sh.save(OUT / name); return OUT / name


if a.set == 'diff':
    for s in ('tablet', 'land'):
        bd, ad = ROOT / s / 'before', ROOT / s / 'after'
        for f in sorted(bd.glob('*.png')):
            if f.name.startswith('sheet') or not (ad / f.name).exists(): continue
            x, y = Image.open(f).convert('RGB'), Image.open(ad / f.name).convert('RGB')
            if x.size != y.size: print(s, f.name, 'SIZE', x.size, y.size); continue
            d = ImageChops.difference(x, y); m = sum(ImageStat.Stat(d).mean) / 3; box = d.getbbox()
            print(f'{s:7} {f.name:24} mean {m:6.2f}  box {box}')
    raise SystemExit

from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=str(shells[-1]), args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    sizes = a.sizes or {'tablet': '1280x800', 'land': '844x390', 'portrait': '390x844,375x667,430x932'}[a.set]
    for size in sizes.split(','):
        W, H = map(int, size.split('x'))
        mob = a.set != 'tablet'
        pg = b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=2 if mob else 1, is_mobile=mob, has_touch=mob)
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        go = lambda q, ms=2400: (pg.goto(f'http://127.0.0.1:5311/a.html?{q}'), pg.wait_for_timeout(ms))
        files = []; small = {}; over = {}
        def shot(n):
            f = OUT / f'{n}_{W}.png'; pg.screenshot(path=str(f)); files.append(f); small[n] = pg.evaluate(TARGETS); over[n] = pg.evaluate(OVER)
        def scroll(y): pg.evaluate(f"document.getElementById('aMain').scrollTop = {y}"); pg.wait_for_timeout(450)
        go('reset', 600); pg.evaluate(SEED)
        Q = '&demo=4&lesson=3&nohint'
        go('at=home' + Q); shot('home')
        if a.set == 'portrait': scroll(99999); shot('home_low')
        go('at=path' + Q); shot('path')
        if a.set == 'portrait': scroll(700); shot('path_mid'); scroll(99999); shot('path_low')
        for n in ('songs', 'games', 'stories', 'rewards', 'me'):
            go(f'at={n}' + Q); shot(n)
            if a.set == 'portrait': scroll(99999); shot(n + '_low')
        go('at=parents' + Q, 2600); shot('parents')
        pg.evaluate("() => { const g = document.querySelector('.pp-guide'); g && g.scrollIntoView({ block: 'start' }); }"); pg.wait_for_timeout(500); shot('parents_guide')
        pg.evaluate("() => { const d = document.querySelector('.pp-guide details'); if (d) { d.open = true; d.scrollIntoView({ block: 'center' }); } }"); pg.wait_for_timeout(500); shot('parents_faq')
        go('demo=4&lesson=3&nohint&stop=line2', 2400); shot('plan')
        go('demo=4&lesson=3&nohint&stop=build', 3000)
        pg.evaluate("() => { for (const c of ['S', 'a']) { const t = [...document.querySelectorAll('#tiles .tile:not(.used)')].find(e => e.dataset.c === c); t && t.click(); } }"); pg.wait_for_timeout(600); shot('build')
        pg.evaluate("document.getElementById('btnParent').click()"); pg.wait_for_timeout(800); shot('psheet')
        go('demo=4&lesson=3&nohint', 1800); pg.evaluate(FAKE_CHECK); pg.wait_for_timeout(3000)
        pg.evaluate("() => { const t = [...document.querySelectorAll('.ltile')].find(e => e.dataset.c.toLowerCase() === 's'); t && t.click(); document.getElementById('btnMain').click(); }"); pg.wait_for_timeout(1700); shot('quiz')
        if a.set == 'portrait':
            for st, ms in (('lsc', 3000), ('trace', 3200), ('context', 3200), ('sort', 3200), ('line3', 3200)):
                go(f'demo=4&lesson=3&nohint&stop={st}', ms); shot('st_' + st)
        go('demo=4&lesson=3&nohint&stop=lsc', 2200); pg.evaluate("document.getElementById('btnMain').click()"); pg.wait_for_timeout(3600); shot('frame')
        go('demo=4&lesson=3&nohint&stop=g-chest', 2200); pg.evaluate("document.getElementById('btnMain').click()"); pg.wait_for_timeout(2600); shot('shelf')
        go('demo=4&lesson=3&nohint&stop=song-dance', 3600); pg.wait_for_selector('#btnMain:not(.off)', timeout=8000); pg.evaluate("document.getElementById('btnMain').click()"); pg.wait_for_timeout(5200); shot('result')
        go('at=guide', 2200); shot('guide1')
        for i in (2, 3, 4):
            pg.evaluate("document.getElementById('gdNext').click()"); pg.wait_for_timeout(900); shot(f'guide{i}')
        sheet(files, 4 if mob and a.set == 'portrait' else 3, f'sheet_{W}.png', 300 if a.set == 'portrait' else 560)
        print(size, 'errors:', errs or 'none')
        print('  small targets:', {k: v for k, v in small.items() if v})
        print('  overflow:', {k: v for k, v in over.items() if v}, flush=True)
        pg.close()
    b.close()
