"""Plays every stop of one lesson headless on the learning screens (2026-12-08 design: pick → Check → Next):
contents → wait for Next/Done, game shelf → open one game → Back → Done, every step type answered (some wrong first),
result → Continue. Starts each stop through PP.startLesson (the map hop is checked by moments.py / bflow).
uv run --with playwright python tools/flow.py [START] [LESSON] [--page index|a|b|c] [--only stop-id] [--shots]"""
import argparse, pathlib
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('start', nargs='?', type=int, default=0); ap.add_argument('lesson', nargs='?', type=int, default=3)
ap.add_argument('--page', default='garden'); ap.add_argument('--only', default=''); ap.add_argument('--shots', action='store_true'); ap.add_argument('--size', default='1280x800')
a = ap.parse_args(); W, H = map(int, a.size.split('x'))
OUT = pathlib.Path.home() / '.cache/agent-scratch/phonics-path/flow'; OUT.mkdir(parents=True, exist_ok=True)
ANSWER = """async (wrongFirst) => {
  const st = PP.L.cur; if (!st) return 'none';
  const q = s => document.querySelector(s), qa = s => [...document.querySelectorAll(s)], sleep = ms => new Promise(r => setTimeout(r, ms));
  const LT = PP.L.lesson.letter, isT = w => PP.L.lesson.has ? PP.L.lesson.has.includes(w.toLowerCase()) : w[0].toLowerCase() === LT;
  const main = async () => { for (let k = 0; k < 80 && q('#btnMain').classList.contains('off'); k++) await sleep(100); q('#btnMain').click(); await sleep(350); };
  const pickCheck = async el => { el.click(); await sleep(200); await main(); };
  const until = async (f, n = 80) => { for (let k = 0; k < n && !f(); k++) await sleep(150); };
  if (st.t === 'meet') { for (let i = 0; i < 3; i++) { q('#lc').click(); await sleep(1000); } return 'meet'; }
  if (st.t === 'listen') { if (wrongFirst) { await pickCheck(qa('.area .pc').find(c => c.dataset.w !== st.w)); await sleep(2600); } await pickCheck(q(`.area .pc[data-w="${st.w}"]`)); return 'listen'; }
  if (st.t === 'letter') { if (wrongFirst) { await pickCheck(qa('.ltile').find(t => t.dataset.c.toLowerCase() !== LT)); await sleep(2000); } await pickCheck(qa('.ltile').find(t => t.dataset.c.toLowerCase() === LT)); return 'letter'; }
  if (st.t === 'sort') { const y = isT(st.w); if (wrongFirst) { await pickCheck(q(y ? '.oxb.x' : '.oxb.o')); await sleep(3000); } await pickCheck(q(y ? '.oxb.o' : '.oxb.x')); return 'sort'; }
  if (st.t === 'findall') {
    if (wrongFirst) { qa('.area .pc').find(c => !isT(c.dataset.w)).click(); await sleep(400); await main(); await sleep(1800); }
    for (const c of qa('.area .pc').filter(c => isT(c.dataset.w) && !c.classList.contains('right'))) { c.click(); await sleep(600); }
    await main(); return 'findall'; }
  if (st.t === 'chant') { await sleep(400); for (const c of qa('.chip')) { c.click(); await sleep(1200); } return 'chant'; }
  if (st.t === 'trace') {
    const svg = q('#tsvg');
    for (const p of qa('.t-ink path')) { const L0 = p.getTotalLength(), r = svg.getBoundingClientRect();
      const ev = (t, pt) => svg.dispatchEvent(new PointerEvent(t, { clientX: r.left + pt.x * r.width / 100, clientY: r.top + pt.y * r.height / 100, pointerId: 1, bubbles: true }));
      ev('pointerdown', p.getPointAtLength(0)); for (let k = 0; k <= 60; k++) ev('pointermove', p.getPointAtLength(L0 * k / 60)); ev('pointerup', p.getPointAtLength(L0));
      await sleep(250); }
    return 'trace'; }
  if (st.t === 'blend') {
    for (const t of qa('.btile')) { await until(() => t.classList.contains('next'), 40); t.click(); await sleep(300); }
    await until(() => q('.wcard'));
    if (wrongFirst) { await pickCheck(qa('.wcard').find(c => c.dataset.o !== st.show)); await sleep(2200); }
    await pickCheck(q(`.wcard[data-o="${st.show}"]`)); return 'blend'; }
  if (st.t === 'say') return 'say(fake)';
  if (st.t === 'sounds') { for (const c of qa('.scard')) { c.click(); await sleep(2800); } return 'sounds'; }
  if (st.t === 'words') { for (const c of qa('.wc')) { c.click(); await sleep(2300); } return 'words'; }
  if (st.t === 'match') {
    if (wrongFirst) { const p = q('.mpic'); p.click(); await sleep(150); qa('.mword').find(w => w.dataset.w !== p.dataset.w).click(); await sleep(900); }
    for (const p of qa('.mpic')) { p.click(); await sleep(150); q(`.mword[data-w="${p.dataset.w}"]`).click(); await sleep(700); }
    return 'match'; }
  if (st.t === 'read') return 'read';
  if (st.t === 'record') { for (const r of qa('.rec')) { r.querySelector('.rmic').click(); await until(() => r.classList.contains('has-take'), 60); await sleep(150); } return 'record'; }
  if (st.t === 'show') { await sleep(300); q('#showLater').click(); return 'show(later)'; }
  if (st.t === 'lines') { for (const r of qa('.lrow')) { r.click(); await sleep(2800); } return 'lines'; }
  if (st.t === 'build') {
    const fill = async order => { for (const c of order) { const t = qa('#tiles .tile:not(.used)').find(x => x.dataset.c === c); if (t) { t.click(); await sleep(220); } } };
    if (wrongFirst && st.letters.length > 1) { await fill(st.letters.slice().reverse()); await main(); await sleep(1400); }
    const need = []; qa('#slots .slot').forEach((s, i) => { if (!s.querySelector('.tile')) need.push(st.letters[i]); });
    await fill(need); await main(); return 'build'; }
  if (st.t === 'first') { if (wrongFirst) { await pickCheck(qa('.ltile').find(t => t.dataset.c !== st.w[0])); await sleep(2200); } await pickCheck(q(`.ltile[data-c="${st.w[0]}"]`)); return 'first'; }
  if (st.t === 'baskets') {
    for (let i = 0; i < st.items.length; i++) {
      await sleep(700); const w = q('#sortpic img').src.split('/').pop().replace('.webp', '');
      if (wrongFirst && i === 0) { qa('.bask').find(b => b.dataset.g !== w[0]).click(); await sleep(1500); }
      q(`.bask[data-g="${w[0]}"]`).click(); await sleep(1300);
    }
    return 'baskets'; }
  return st.t;
}"""
shells = sorted(pathlib.Path.home().glob('Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell'))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=str(shells[-1]), args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    pg = b.new_page(viewport={'width': W, 'height': H})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(f'http://127.0.0.1:5311/{a.page}.html?{"demo=" + str(a.start) if a.start else "reset"}&lesson={a.lesson}&nohint&fake=ok,wrong,silence,ok,ok,ok,ok,ok,ok,ok,ok,ok,ok,ok')
    pg.wait_for_timeout(3000)
    ev = lambda js, arg=None: pg.evaluate(js, arg)
    stops = ev(f"() => PP.items().filter(x => x.kind === 'node' && x.L.n === {a.lesson}).map(x => x.n.id)")[a.start:]
    if a.only: stops = [s for s in stops if s in a.only.split(',')]
    for node in stops:
        ev("(id) => { const it = PP.items().find(x => x.kind === 'node' && x.L.n === %d && x.n.id === id); PP.startLesson(it); }" % a.lesson, node)
        pg.wait_for_timeout(900)
        seen, last, n, shot = [], None, 0, 0
        for i in range(600):
            pg.wait_for_timeout(250)
            scr = ev("() => document.body.dataset.screen")
            if scr == 'result': break
            if scr != 'lesson': continue
            mode = ev("() => document.getElementById('lesson').dataset.mode")
            ready = ev("() => !document.getElementById('btnMain').classList.contains('off')")
            if mode == 'frame' and ready:
                seen.append('frame:' + ev("() => document.getElementById('btnMain').textContent.trim().toLowerCase()"))
                ev("() => document.getElementById('btnMain').click()"); pg.wait_for_timeout(500); continue
            if mode == 'shelf':
                if ready: seen.append('shelf-done'); ev("() => document.getElementById('btnMain').click()"); pg.wait_for_timeout(500); continue
                if not ev("() => !!document.querySelector('.gcard2')"): continue
                seen.append('game'); ev("() => document.querySelector('.gcard2[data-i=\"0\"]').click()"); pg.wait_for_timeout(500); continue
            if mode == 'quiz':
                cur = ev("() => PP.L.stepN")
                if cur and cur != last:
                    last = cur; pg.wait_for_timeout(1200)
                    if a.shots and shot < 2: pg.screenshot(path=str(OUT / f'{node}_{cur}.png')); shot += 1
                    seen.append(ev(ANSWER, n % 3 == 1)); n += 1
                    continue
                label = ev("() => document.getElementById('btnMain').textContent.trim()")
                if ready and (label.startswith('Next') or label.startswith("Let's")):
                    ev("() => document.getElementById('btnMain').click()"); pg.wait_for_timeout(400)
        scr = ev("() => document.body.dataset.screen")
        print(f'{node:12} -> {scr:7} {",".join(seen)}', flush=True)
        if scr == 'result':
            if a.shots: pg.wait_for_timeout(1800); pg.screenshot(path=str(OUT / f'{node}_result.png'))
            pg.wait_for_timeout(1500); ev("() => document.getElementById('btnHome').click()"); pg.wait_for_timeout(1500)
        else:
            ev("() => document.getElementById('btnExit').click()"); pg.wait_for_timeout(1200)
    print('save:', ev("() => localStorage.getItem('phonics-path.save')")[:400])
    print('errors:', errs or 'none')
    b.close()
