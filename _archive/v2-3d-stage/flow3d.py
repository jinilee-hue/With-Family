"""Plays every Lesson 1 stop of the v2 app headless through the real pointer path (right answers, some wrong first),
checks each reaches the result and the save. uv run --with playwright python tools/flow3d.py"""
import pathlib
from playwright.sync_api import sync_playwright
ANSWER = """async (wrongFirst) => {
  const L = PP.L, st = L.cur, ST = PP.ST; if (!st) return 'none';
  const things = ST.things(), sleep = ms => new Promise(r => setTimeout(r, ms));
  const idx = f => things.findIndex(f);
  const isM = w => w[0] === 'm';
  if (st.t === 'meet') { for (let i = 0; i < 3; i++) { PP.tapThing(0); await sleep(900); } return 'meet'; }
  if (st.t === 'listen') { if (wrongFirst) { PP.tapThing(idx(o => o.userData.w !== st.w)); await sleep(2600); } PP.tapThing(idx(o => o.userData.w === st.w)); return 'listen'; }
  if (st.t === 'letter') { PP.tapThing(idx(o => o.userData.ch.toLowerCase() === 'm')); return 'letter'; }
  if (st.t === 'sort') { const y = isM(st.w); if (wrongFirst) { PP.tapThing(idx(o => o.userData.v === !y && o.userData.kind === 'ox')); await sleep(3200); } PP.tapThing(idx(o => o.userData.kind === 'ox' && o.userData.v === y)); return 'sort'; }
  if (st.t === 'findall') { for (let i = 0; i < things.length; i++) if (isM(things[i].userData.w)) { PP.tapThing(i); await sleep(1200); } return 'findall'; }
  if (st.t === 'chant') { await sleep(500); for (let i = 0; i < things.length; i++) { PP.tapThing(i); await sleep(1200); } return 'chant'; }
  if (st.t === 'trace') {
    const T = ST.lastTrace, el = document.getElementById('gl');
    for (const pts of T.samples) {
      const scr = p => { const v = T.face.localToWorld(p.clone()).project(ST.camera); return { clientX: (v.x + 1) / 2 * innerWidth, clientY: (1 - v.y) / 2 * innerHeight, pointerId: 1, bubbles: true }; };
      el.dispatchEvent(new PointerEvent('pointerdown', scr(pts[0])));
      for (let k = 0; k < pts.length; k += 2) { dispatchEvent(new PointerEvent('pointermove', scr(pts[k]))); }
      dispatchEvent(new PointerEvent('pointermove', scr(pts[pts.length - 1])));
      dispatchEvent(new PointerEvent('pointerup', scr(pts[pts.length - 1])));
      await sleep(300);
    }
    return 'trace';
  }
  if (st.t === 'say') return 'say(fake)';
  return st.t;
}"""
shells = sorted(pathlib.Path.home().glob('Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell'))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=str(shells[-1]), args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 1280, 'height': 720})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('http://127.0.0.1:5311/index.html?reset&nohint&fake=ok,wrong,silence,ok,ok,ok,ok,ok,ok,ok,ok,ok,ok,ok')
    pg.wait_for_timeout(3000)
    for node in ['meet', 'say', 'sort', 'trace', 'speak', 'chest']:
        # tap the current stop on the map through the real picker
        pg.evaluate("""() => { const H = PP.H, o = H.stopObjs.find(o => o.userData.state === 'cur'); const v = o.getWorldPosition(new o.position.constructor()).project(H.camera); PP.tapAt((v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight); }""")
        seen, last, n = [], None, 0
        for i in range(260):
            pg.wait_for_timeout(250)
            if pg.evaluate("() => document.body.dataset.screen") == 'result': break
            cur = pg.evaluate("() => PP.L.stepN")
            if cur and cur != last:
                last = cur; pg.wait_for_timeout(1400)
                seen.append(pg.evaluate(ANSWER, n % 3 == 1)); n += 1
        scr = pg.evaluate("() => document.body.dataset.screen")
        print(f'{node:6} -> {scr:7} steps={len(seen)} {",".join(seen)}')
        pg.wait_for_timeout(2500); pg.click('#btnContinue'); pg.wait_for_timeout(2600)
    print('save:', pg.evaluate("() => localStorage.getItem('phonics-path.save')"))
    print('errors:', errs or 'none')
    pg.screenshot(path=str(pathlib.Path.home() / '.cache/agent-scratch/phonics-path/v2/flow_end.png'))
    b.close()
