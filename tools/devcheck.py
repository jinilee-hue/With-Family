"""Device sweep: every screen of one concept at PC · laptop · tablet (landscape/portrait) · phone (landscape/portrait, normal + small),
fresh load per screen. Saves a screenshot per (viewport, screen) and runs layout checks in the page:
  hscroll   page wider than the window          offscreen  a button/link cut by the window edge (not inside a scroller)
  covered   a button's centre is under another element      clip   text cut by its own box or an overflow-hidden parent
  overlap   two text boxes on top of each other              tap    touch target < 32 px (phones/tablets)
  tiny      rendered text < 9 px (phones)                   error  page error
uv run --with playwright --with pillow python tools/devcheck.py a [--vp phP,phL] [--only home,build]
Writes ~/.cache/agent-scratch/phonics-path/devcheck/<x>/<vp>-<screen>.jpg + <x>.json"""
import argparse, io, json, pathlib
from PIL import Image
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('concept'); ap.add_argument('--vp', default=''); ap.add_argument('--only', default='')
a = ap.parse_args(); x = a.concept
OUT = pathlib.Path.home() / '.cache/agent-scratch/phonics-path/devcheck' / x; OUT.mkdir(parents=True, exist_ok=True)
BASE = 'http://127.0.0.1:5311'
VPS = [('pc', 1920, 1050, 1, False), ('laptop', 1280, 800, 1, False), ('tabL', 1180, 820, 2, True), ('tabP', 820, 1180, 2, True),
       ('phL', 844, 390, 2, True), ('seL', 667, 375, 2, True), ('phP', 390, 844, 2, True), ('seP', 375, 667, 2, True)]
if a.vp: VPS = [next(v for v in VPS if v[0] == n) for n in a.vp.split(',')]   # in the given order
EXTRA = {'a': 'rewards', 'b': 'letters', 'c': 'streak', 'd': 'songs', 'e': 'games', 'f': 'bag'}[x]
Q = 'demo=4&lesson=3&nohint'
SEED = """() => { localStorage.setItem('pp.auth', JSON.stringify({ id: 'parent01', via: 'account', at: 1 }));
  localStorage.setItem('pp.learners', JSON.stringify([{ id: 'demo1', name: 'Mina', buddy: 'bobo' }, { id: 'demo2', name: 'Joon', buddy: 'nunu' }]));
  localStorage.setItem('pp.who', JSON.stringify('demo1')); }"""
MAIN = "async () => { const b = document.getElementById('btnMain'); for (let k = 0; k < 60 && b.classList.contains('off'); k++) await new Promise(r => setTimeout(r, 100)); b.click(); }"
FAKE_CHECK = """async () => { const L = PP.API.COURSE.lessons.find(l => l.n === 3);
  PP.startLesson({ kind: 'node', L, key: 'L3.flowcheck', n: { id: 'flowcheck', name: 'Check', kind: 'review', sec: 'Check', parts: [{ type: 'quiz', node: 'l3-meet' }] } });
  await new Promise(r => setTimeout(r, 3000));
  const t = [...document.querySelectorAll('.ltile')].find(e => e.dataset.c.toLowerCase() === 's'); t && t.click();
  await new Promise(r => setTimeout(r, 300)); document.getElementById('btnMain').click(); }"""
TILES = "() => { for (const c of ['S', 'a']) { const t = [...document.querySelectorAll('#tiles .tile:not(.used)')].find(e => e.dataset.c === c); t && t.click(); } }"
PICK = "() => { const b = [...document.querySelectorAll('[data-lpick]')].find(e => e.getClientRects().length); b && b.click(); }"
# (name, page, query, wait ms, js after load, wait after js)
SCREENS = [
  ('splash', x, 'at=splash', 2400, None, 0), ('login', x, 'at=login', 1500, None, 0), ('who', x, 'at=who', 1500, None, 0),
  ('guide', x, 'at=guide', 2400, None, 0), ('home', x, f'at=home&{Q}', 2600, None, 0), ('picker', x, f'at=home&{Q}', 2600, PICK, 900),
  ('path', x, f'at=path&{Q}', 2600, None, 0), ('me', x, f'at=me&{Q}', 2400, None, 0), ('extra', x, f'at={EXTRA}&{Q}', 2400, None, 0),
  ('parents', x, f'at=parents&{Q}', 2600, None, 0),
  ('start', x, f'{Q}&stop=line2', 2800, None, 0), ('build', x, f'{Q}&stop=build', 3400, TILES, 700), ('right', x, Q, 1800, FAKE_CHECK, 1500),
  ('chant', x, f'{Q}&stop=lsc', 2400, MAIN, 3600), ('fluency', x, f'{Q}&stop=fluency', 2600, MAIN, 2400), ('trace', x, f'{Q}&stop=trace', 2600, MAIN, 2400),
  ('shelf', x, f'{Q}&stop=g-chest', 2600, MAIN, 2400), ('complete', x, f'{Q}&stop=song-dance', 3600, MAIN, 5200),
  ('ppanel', x, f'{Q}&stop=build', 3200, "() => document.getElementById('btnParent').click()", 900),
  ('ws-list', 'worksheets', f'from={x}&lesson=3', 1800, None, 0), ('ws-sheet', 'worksheets', f'from={x}&lesson=3&sheet=L3-circle', 1800, None, 0),
]
if a.only: SCREENS = [s for s in SCREENS if s[0] in a.only.split(',')]
CHECK = r"""(touch) => {
  const W = innerWidth, H = innerHeight, out = [], phone = Math.min(W, H) < 500;
  const de = document.documentElement;
  if (de.scrollWidth > W + 2) out.push({ k: 'hscroll', v: de.scrollWidth - W });
  const hidden = el => { for (let e = el; e && e !== document.documentElement; e = e.parentElement) { const c = getComputedStyle(e);
    if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity < 0.05) return true; } return false; };
  const vis = el => { const r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2 && !hidden(el); };
  const D = el => { if (!el || !el.tagName) return '?'; const t = (el.innerText || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 22);
    return el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.classList.length ? '.' + [...el.classList].slice(0, 3).join('.') : '') + (t ? ` "${t}"` : ''); };
  const scroller = el => { for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) { const c = getComputedStyle(e);
    if ((/(auto|scroll)/.test(c.overflowX) && e.scrollWidth > e.clientWidth + 2) || (/(auto|scroll)/.test(c.overflowY) && e.scrollHeight > e.clientHeight + 2)) return e; } return null; };
  const clipper = el => { for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) { const c = getComputedStyle(e);
    if (/(hidden|clip)/.test(c.overflowX + c.overflowY)) return e; } return null; };
  const seen = new Set();
  const ints = [...document.querySelectorAll('button, a[href], [role=button], input:not([type=hidden]), select, textarea, [data-go]')].filter(vis);
  for (const el of ints) {
    if (ints.some(o => o !== el && o.contains(el))) continue;            // count the outer control once
    const r = el.getBoundingClientRect(), sc = scroller(el);
    const part = r.right > 0 && r.left < W && r.bottom > 0 && r.top < H, docY = de.scrollHeight > H + 2;   // fully outside = parked panel
    if (!sc && part && (r.left < -2 || r.right > W + 2 || (!docY && (r.top < -2 || r.bottom > H + 2)))) out.push({ k: 'offscreen', el: D(el), r: [r.left | 0, r.top | 0, r.width | 0, r.height | 0] });
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let inView = cx > 0 && cx < W && cy > 0 && cy < H;
    if (sc) { const s = sc.getBoundingClientRect(); inView = inView && cx > s.left && cx < s.right && cy > s.top && cy < s.bottom; }
    if (inView) { const top = document.elementFromPoint(cx, cy);
      if (top && top !== el && !el.contains(top) && !top.contains(el)) { const key = D(el) + D(top); if (!seen.has(key)) { seen.add(key); out.push({ k: 'covered', el: D(el), by: D(top) }); } } }
    if (touch && inView && (r.width < 32 || r.height < 32)) out.push({ k: 'tap', el: D(el), s: [r.width | 0, r.height | 0] });
  }
  // text boxes: elements with their own text
  const texts = [];
  for (const el of document.body.querySelectorAll('*')) {
    if (['SCRIPT', 'STYLE', 'svg', 'SVG', 'NOSCRIPT', 'TEMPLATE'].includes(el.tagName)) continue;
    if (![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
    if (!vis(el)) continue;
    const r = el.getBoundingClientRect(), c = getComputedStyle(el);
    if (r.right < 0 || r.left > W || r.bottom < 0 || r.top > H) continue;
    texts.push([el, r]);
    if (/(hidden|clip)/.test(c.overflowX) && c.textOverflow !== 'ellipsis' && el.scrollWidth > el.clientWidth + 2) out.push({ k: 'clip', el: D(el), why: 'own box', v: el.scrollWidth - el.clientWidth });
    const cl = clipper(el);
    if (cl && !scroller(el)) { const q = cl.getBoundingClientRect();
      const cutX = Math.max(q.left - r.left, r.right - q.right), cutY = Math.max(q.top - r.top, r.bottom - q.bottom);
      if ((cutX > 3 && cutX < r.width) || (cutY > 3 && cutY < r.height)) out.push({ k: 'clip', el: D(el), why: 'by ' + D(cl), v: Math.round(Math.max(cutX, cutY)) }); }
    if (phone) { const sx = el.offsetWidth ? r.width / el.offsetWidth : 1, fs = parseFloat(c.fontSize) * sx;
      if (fs > 0 && fs < 9) out.push({ k: 'tiny', el: D(el), fs: +fs.toFixed(1) }); }
  }
  // overlapping text (neither inside the other)
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
    const [e1, a1] = texts[i], [e2, a2] = texts[j]; if (e1.contains(e2) || e2.contains(e1)) continue;
    const ix = Math.min(a1.right, a2.right) - Math.max(a1.left, a2.left), iy = Math.min(a1.bottom, a2.bottom) - Math.max(a1.top, a2.top);
    if (ix <= 2 || iy <= 2) continue;
    const small = Math.min(a1.width * a1.height, a2.width * a2.height);
    if (ix * iy > 0.25 * small) { // only when both are painted where they meet
      const px = Math.max(a1.left, a2.left) + ix / 2, py = Math.max(a1.top, a2.top) + iy / 2, top = document.elementFromPoint(px, py);
      out.push({ k: 'overlap', el: D(e1), with: D(e2), top: D(top) }); }
  }
  return out;
}"""
shells = sorted(pathlib.Path.home().glob('Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell'))
res = json.loads((OUT.parent / f'{x}.json').read_text()) if (OUT.parent / f'{x}.json').exists() and (a.vp or a.only) else {}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=str(shells[-1]), args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    for vp, W, H, dsf, touch in VPS:
        ctx = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=dsf, is_mobile=touch and min(W, H) < 500, has_touch=touch)
        pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
        pg.goto(f'{BASE}/{x}.html?reset'); pg.wait_for_timeout(500); pg.evaluate('() => localStorage.clear()'); pg.evaluate(SEED)
        for name, page, q, ms, js, ms2 in SCREENS:
            errs.clear()
            try:
                if name in ('splash', 'login'): pg.evaluate('() => localStorage.clear()')
                pg.goto(f'{BASE}/{page}.html?{q}'); pg.wait_for_timeout(ms)
                if js: pg.evaluate(js); pg.wait_for_timeout(ms2)
                issues = pg.evaluate(CHECK, touch)
            except Exception as e:
                issues = [{'k': 'error', 'v': str(e)[:200]}]
            issues += [{'k': 'error', 'v': e} for e in errs]
            im = Image.open(io.BytesIO(pg.screenshot())).convert('RGB')
            im = im.resize((W, H), Image.LANCZOS) if dsf != 1 else im
            im.save(OUT / f'{vp}-{name}.jpg', quality=82)
            res.setdefault(vp, {})[name] = issues
            if name in ('splash', 'login'): pg.evaluate(SEED)
            print(x, vp, name, len(issues), flush=True)
        ctx.close()
        (OUT.parent / f'{x}.json').write_text(json.dumps(res, ensure_ascii=False, indent=1))   # after every viewport
    b.close()
