"""Concept B on phones (round 4): portrait 390×844 (way in, parents page, rotate card) and landscape phones (every page + every
learning state), plus a tablet set to compare before/after. Phone shots use mobile emulation (is_mobile, has_touch, dpr 2).
uv run --with playwright --with pillow python tools/b_phone.py [--tag before|after] [--only portrait,land,tablet] [--sizes 844x390,932x430,667x375]
→ ~/.cache/agent-scratch/phonics-path/b/phone/<tag>/…  + sheets"""
import argparse, io, pathlib
from PIL import Image
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('--tag', default='after'); ap.add_argument('--only', default='portrait,land,tablet'); ap.add_argument('--sizes', default='844x390,932x430,667x375')
a = ap.parse_args()
OUT = pathlib.Path.home() / '.cache/agent-scratch/phonics-path/b/phone' / a.tag; OUT.mkdir(parents=True, exist_ok=True)
B = 'http://127.0.0.1:5311/b.html'
SEED = """() => { localStorage.setItem('pp.auth', JSON.stringify({ id: 'parent01', via: 'account', at: 1 }));
  localStorage.setItem('pp.learners', JSON.stringify([{ id: 'demo1', name: 'Mina', buddy: 'bobo' }, { id: 'demo2', name: 'Joon', buddy: 'nunu' }]));
  localStorage.setItem('pp.who', JSON.stringify('demo1')); }"""
FAKE_CHECK = """() => { const L = PP.API.COURSE.lessons.find(l => l.n === 3);
  PP.startLesson({ kind: 'node', L, key: 'L3.flowcheck', n: { id: 'flowcheck', name: 'Check', kind: 'review', sec: 'Check', parts: [{ type: 'quiz', node: 'l3-meet' }] } }); }"""
shells = sorted(pathlib.Path.home().glob('Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell'))
errs = []
CHECK = """() => { // smallest tap target on screen (CSS px after the stage scale), ignoring hidden ones
  const out = []; document.querySelectorAll('button, [data-stop], [data-pick], [data-tile], [data-play], [data-say], input').forEach(el => {
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    if (r.width < 2 || r.height < 2 || cs.visibility === 'hidden' || cs.display === 'none' || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return;
    let p = el, hid = false; while (p && p !== document.body) { const c = getComputedStyle(p); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) { hid = true; break; } p = p.parentElement; }
    if (hid) return;
    if (Math.min(r.width, r.height) < 44) out.push((el.id || el.className || el.tagName).toString().slice(0, 40) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
  }); return out.slice(0, 12); }"""
def run(b, W, H, mobile, shots, tag):
    pg = b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=2 if mobile else 1, is_mobile=mobile, has_touch=mobile)
    pg.on('pageerror', lambda e: errs.append(f'{tag}: {e}'))
    pg.on('console', lambda m: errs.append(f'{tag}: {m.text}') if m.type == 'error' else None)
    pg.goto(B + '?reset', wait_until='domcontentloaded'); pg.wait_for_timeout(500); pg.evaluate('() => localStorage.clear()'); pg.evaluate(SEED)
    files = []
    for name, q, act, ms in shots:
        pg.goto(f'{B}?{q}', wait_until='domcontentloaded'); pg.wait_for_timeout(ms)
        if act: pg.evaluate(act); pg.wait_for_timeout(1600)
        f = OUT / f'{tag}-{name}.png'; pg.screenshot(path=str(f)); files.append(f)
        small = pg.evaluate(CHECK) if mobile else []
        if small: print(f'  {tag}-{name} small targets:', small)
    pg.close(); return files
def sheet(files, name, cols):
    ims = [Image.open(f) for f in files]; w, h = ims[0].size; s = min(1.0, 640 / w)
    tw, th = int(w * s), int(h * s); rows = (len(ims) + cols - 1) // cols
    sh = Image.new('RGB', (tw * cols + 8 * (cols - 1), th * rows + 8 * (rows - 1)), (200, 200, 200))
    for i, im in enumerate(ims): sh.paste(im.convert('RGB').resize((tw, th)), ((i % cols) * (tw + 8), (i // cols) * (th + 8)))
    sh.save(OUT / name); print('sheet', OUT / name)
D = 'demo=4&lesson=3&nohint'
MAIN = "() => document.getElementById('btnMain').click()"
LAND = [('splash', 'at=splash', '', 2600), ('login', 'at=login', '', 1800), ('home', f'at=home&{D}', '', 2600), ('letters', f'at=letters&{D}', '', 2200), ('path', f'at=path&{D}', '', 2600), ('songs', f'at=songs&{D}', '', 2200),
        ('games', f'at=games&{D}', '', 2200), ('stories', f'at=stories&{D}', '', 2200), ('me', f'at=me&{D}', '', 2200), ('parents', f'at=parents&{D}', '', 2200),
        ('menu', f'at=home&{D}', "() => document.querySelector('[data-menu]').click()", 1800),
        ('plan', f'{D}&stop=line2', '', 2600), ('build', f'{D}&stop=build', "() => { for (const c of ['S', 'a']) { const t = [...document.querySelectorAll('#tiles .tile:not(.used)')].find(e => e.dataset.c === c); t && t.click(); } }", 3200),
        ('right', D, FAKE_CHECK + ";", 1800), ('frame', f'{D}&stop=lsc', MAIN, 2200), ('trace', f'{D}&stop=trace', '', 3000),
        ('result', f'{D}&stop=song-dance', None, 3600), ('psheet', f'{D}&stop=build', "() => document.getElementById('btnParent').click()", 3200)]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=str(shells[-1]), args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    only = a.only.split(',')
    if 'portrait' in only:
        P = [('splash', 'at=splash', '', 2600), ('login', 'at=login', '', 1800), ('who', 'at=who', '', 1800), ('add', 'at=add', '', 1800),
             ('parents', f'at=parents&{D}', '', 2400), ('parents-mid', f'at=parents&{D}', "() => { const s = document.querySelector('.b-list'); s && (s.scrollTop = 900); }", 2400),
             ('home-rotate', f'at=home&{D}', '', 2400), ('lesson-rotate', f'{D}&stop=build', '', 3000)]
        files = run(b, 390, 844, True, P, 'p390'); sheet(files, 'sheet_portrait.png', 4)
    if 'land' in only:
        for sz in a.sizes.split(','):
            W, H = map(int, sz.split('x'))
            shots = []
            for s in LAND:
                if s[0] == 'result':   # finish a one-part stop: wait for Done, press it
                    shots.append(('result', s[1], "async () => { for (let k = 0; k < 60 && document.getElementById('btnMain').classList.contains('off'); k++) await new Promise(r => setTimeout(r, 150)); document.getElementById('btnMain').click(); await new Promise(r => setTimeout(r, 4200)); }", 3600))
                elif s[0] == 'right':
                    shots.append(('right', s[1], "async () => { (" + FAKE_CHECK + ")(); await new Promise(r => setTimeout(r, 3000)); const t = [...document.querySelectorAll('.ltile')].find(e => e.dataset.c.toLowerCase() === 's'); t && t.click(); await new Promise(r => setTimeout(r, 300)); document.getElementById('btnMain').click(); await new Promise(r => setTimeout(r, 1400)); }", 1800))
                else: shots.append(s)
            files = run(b, W, H, True, shots, f'l{W}'); sheet(files, f'sheet_{W}x{H}.png', 4)
    if 'tablet' in only:
        T = [s for s in LAND if s[0] in ('home', 'path', 'parents', 'plan', 'build', 'frame', 'result', 'letters')]
        T = [('result', s[1], "async () => { for (let k = 0; k < 60 && document.getElementById('btnMain').classList.contains('off'); k++) await new Promise(r => setTimeout(r, 150)); document.getElementById('btnMain').click(); await new Promise(r => setTimeout(r, 4200)); }", 3600) if s[0] == 'result' else s for s in T]
        files = run(b, 1280, 800, False, T, 't1280'); sheet(files, 'sheet_tablet.png', 4)
    b.close()
print('errors:', errs[:10] or 'none')
