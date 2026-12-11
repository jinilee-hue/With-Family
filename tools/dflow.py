"""D (the picked concept, user 2026-12-10: "시안은 d안으로 갈거라" → "d안만 학습 흐름 전체 볼수 있는 화면 만들어줘"):
captures every screen of D's flow in order and writes assets/dflow/<id>.webp + assets/dflow/dflow.json for d-flow.html.
Each step carries its Korean description (what the screen does) and a live link to open it.
uv run --with playwright --with pillow python tools/dflow.py [--only id,id]"""
import argparse, io, json, pathlib
from PIL import Image
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets/dflow'; OUT.mkdir(parents=True, exist_ok=True)
ap = argparse.ArgumentParser(); ap.add_argument('--only', default=''); a = ap.parse_args()
BASE = 'http://127.0.0.1:5311'
Q = 'demo=4&lesson=3&nohint'
SEED = """() => { localStorage.setItem('pp.auth', JSON.stringify({ id: 'parent01', via: 'account', at: 1 }));
  localStorage.setItem('pp.learners', JSON.stringify([{ id: 'demo1', name: 'Mina', buddy: 'bobo' }, { id: 'demo2', name: 'Joon', buddy: 'nunu' }]));
  localStorage.setItem('pp.who', JSON.stringify('demo1')); }"""
MAIN = "async () => { const b = document.getElementById('btnMain'); for (let k = 0; k < 60 && b.classList.contains('off'); k++) await new Promise(r => setTimeout(r, 100)); b.click(); }"
TILES = "() => { for (const c of ['S', 'a']) { const t = [...document.querySelectorAll('#tiles .tile:not(.used)')].find(e => e.dataset.c === c); t && t.click(); } }"
PICK = "() => { const b = [...document.querySelectorAll('[data-lpick]')].find(e => e.getClientRects().length); b && b.click(); }"
CHECK = """async () => { const L = PP.API.COURSE.lessons.find(l => l.n === 3);
  PP.startLesson({ kind: 'node', L, key: 'L3.flowcheck', n: { id: 'flowcheck', name: 'Check', kind: 'review', sec: 'Check', parts: [{ type: 'quiz', node: 'l3-meet' }] } });
  await new Promise(r => setTimeout(r, 3000));
  const t = [...document.querySelectorAll('.ltile')].find(e => e.dataset.c.toLowerCase() === 's'); t && t.click();
  await new Promise(r => setTimeout(r, 300)); document.getElementById('btnMain').click(); }"""
PCHECK = """async () => { const m = await import('./js/report.js'); const e = m.checksOf(PP.API.learner().id)[0]; if (e) m.openCheck(e, PP.API); }"""
ARRIVE = """async () => { const m = await import('./js/report.js'); const k = 'pp.check.' + PP.API.learner().id, l = JSON.parse(localStorage.getItem(k) || '[]');
  if (l[0]) { l[0].seen = false; localStorage.setItem(k, JSON.stringify(l)); } m.maybeArrival(PP.API); }"""
WS_DONE = """async () => { const w = ms => new Promise(r => setTimeout(r, ms));
  for (const b of document.querySelectorAll('.ci-it')) { if (/^s/.test(b.dataset.w)) { b.click(); await w(120); } }
  await w(300); document.getElementById('done')?.click(); }"""
DETAIL = 'CLICK_CENTER_CARD'   # the carousel opens a card on a real pointer tap (pointerdown/up), not on .click()
FILTER = "() => document.querySelector('[data-filter=\"learn\"]')?.click()"
HINT = "() => document.getElementById('btnHint')?.click()"
W = 'const w = ms => new Promise(r => setTimeout(r, ms));'
RW_OPEN = "() => document.querySelector('[data-rw-open]')?.click()"
RW_NEW = "async () => { " + W + " document.querySelector('[data-rw-open]')?.click(); await w(700); document.querySelector('[data-tear]')?.click(); }"
RW_BOOK = RW_NEW[:-1] + " await w(1500); document.querySelector('[data-put]')?.click(); await w(500); document.querySelector('.rw-stk.fresh')?.scrollIntoView({ block: 'center' }); }"
SKIP1 = "() => { const it = PP.items().find(x => x.kind === 'node' && x.L.n === 3 && !PP.S.done[x.key]); PP.API.skipStop(it); }"
RW_NOTICE = "async () => { " + W + " const sk = " + SKIP1 + "; for (let k = 0; k < 4 && !document.querySelector('.rw-ov'); k++) { sk(); await w(2600); } }"   # until a pack is earned
RW_DONE = ("async () => { " + W + " const k = 'pp.promise.' + PP.API.learner().id, p = JSON.parse(localStorage.getItem(k)); p.goal = 10; p.base = PP.API.S ? 0 : 0;"
  " p.base = Object.values(PP.S.done).reduce((a, b) => a + b, 0) - 8; p.shown = false; localStorage.setItem(k, JSON.stringify(p)); (" + SKIP1 + ")(); }")
PPANEL = "() => document.getElementById('btnParent').click()"
TAB = 1280, 800
PH, PL = (390, 844), (844, 390)
# (section, id, title, description, page, query, wait ms, js, wait after js, viewport)
S = [
 ('start', 'splash', '첫 화면', '앱을 열면 나오는 첫 화면이에요. Get started로 시작해요.', 'd', 'at=splash', 2600, None, 0, TAB),
 ('start', 'login', '로그인', '학부모 계정으로 로그인해요. 프로토타입은 아이디·비밀번호 아무 값이나 들어가지고, 클래스 코드·둘러보기도 있어요. 카카오·애플은 모양만 있어요.', 'd', 'at=login', 1800, None, 0, TAB),
 ('start', 'who', '아이 선택', '한 계정에 아이 여러 명을 등록해요. 아이마다 진행 기록이 따로 쌓여요.', 'd', 'at=who', 1800, None, 0, TAB),
 ('start', 'add', '아이 등록', '아이 이름을 쓰고 함께할 캐릭터(Classmate Friends)를 골라요.', 'd', 'at=add', 1800, None, 0, TAB),
 ('start', 'guide', '사용 가이드', '처음 한 번, 부모님께 이용 방법을 4장으로 안내해요(레슨은 18칸, 하루 3~4칸 등). Skip으로 넘길 수 있어요.', 'd', 'at=guide', 2600, None, 0, TAB),
 ('home', 'home', '홈 · 오늘의 학습 카드', '레슨의 칸이 큰 카드로 보여요. 좌우로 넘기거나 Prev/Next로 이동해요. 아래 TODAY는 오늘 할 3칸이에요.', 'd', f'at=home&{Q}', 2800, None, 0, TAB),
 ('home', 'filter', '종류별로 보기', '위쪽 필터로 Learn(본학습) · Chant · Check(확인) · Game만 골라 볼 수 있어요.', 'd', f'at=home&{Q}', 2800, FILTER, 900, TAB),
 ('home', 'picker', '레슨 선택', '왼쪽 아래 레슨 버튼을 누르면 유닛·레슨을 고르는 시트가 열려요. 수업한 레슨까지만 열리고, "오늘 배운 것 하기"로 이번 주 수업 레슨에 바로 가요.', 'd', f'at=home&{Q}', 2800, PICK, 900, TAB),
 ('home', 'detail', '칸 상세', '카드를 누르면 이 칸의 활동 구성(예: 배우기 3개 · 챈트 · 확인)과 START가 보여요.', 'd', f'at=home&{Q}', 2800, DETAIL, 1500, TAB),
 ('home', 'path', '전체 단계', '레슨 18칸을 한눈에 봐요. 끝낸 칸은 받은 별, 잠긴 칸은 자물쇠로 표시해요.', 'd', f'at=path&{Q}', 2800, None, 0, TAB),
 ('learn', 'start', '칸 시작 화면', '이 칸에서 할 순서를 먼저 보여 줘요. 아래 For parents 줄에 이 칸의 목표가 한국어로 나와요.', 'd', f'{Q}&stop=line2', 3000, None, 0, TAB),
 ('learn', 'blend', '배우기 · 소리 잇기', '왼쪽 과제 카드에 활동 이름 · 단계 · 지시문 · 다시 듣기가 모여 있어요. 튜터 음성이 지시문을 읽어 줘요.', 'd', f'{Q}&stop=line2', 2800, MAIN, 2600, TAB),
 ('learn', 'build', '배우기 · 낱말 만들기', '소리를 듣고 글자를 순서대로 놓아 낱말을 만들어요. 글자를 누르면 자리에 들어가고 다시 누르면 빠져요.', 'd', f'{Q}&stop=build', 3400, TILES, 800, TAB),
 ('learn', 'hint', '힌트', '전구 버튼을 누르면 다음에 누를 곳에 테두리가 생겨요.', 'd', f'{Q}&stop=build', 3400, HINT, 900, TAB),
 ('learn', 'trace', '배우기 · 따라 쓰기', '점을 따라 손가락으로 글자를 써요. 초록 점에서 시작해요.', 'd', f'{Q}&stop=trace', 2800, MAIN, 2600, TAB),
 ('learn', 'fluency', '배우기 · 문장 읽기', '문장을 듣고 손가락으로 짚으며 읽어요. 듣기 → 녹음 → 들려주기 순서로 이어져요.', 'd', f'{Q}&stop=fluency', 2800, MAIN, 2600, TAB),
 ('learn', 'right', '확인 문제 · 정답', '확인 문제는 별 3개로 시작해 틀리면 하나씩 줄어요. 정답·오답은 가운데에 짧게 떴다 사라지고, 칭찬은 칸마다 한 번만 해요.', 'd', Q, 1800, CHECK, 1500, TAB),
 ('learn', 'ppanel', 'For parents 패널', '학습 중 오른쪽 위 For parents를 누르면 이 칸의 목표 · 지금 하는 활동 · 이렇게 도와주세요 · 낱말(누르면 소리)이 열려요.', 'd', f'{Q}&stop=build', 3200, PPANEL, 900, TAB),
 ('learn', 'chant', '챈트 · 노래 (전체 화면)', '챈트와 노래 영상은 화면 전체로 재생해요. 다 보면 Next로 넘어가요.', 'd', f'{Q}&stop=lsc', 2400, MAIN, 3800, TAB),
 ('learn', 'shelf', '게임 고르기', '게임 칸에서는 POLY 파닉스 게임과 G-Learning 중 하나를 골라 전체 화면으로 해요. POLY 게임 5종(Croco Phonics · Eye Catch · Magic Block · Phonics Puzzle · Phonics Run)은 콘스텔라에 레슨별로 등록돼 그 레슨 낱말로 열려요.', 'd', f'{Q}&stop=g-chest', 2800, MAIN, 2600, TAB),
 ('learn', 'complete', '칸 완료', '받은 별과 이번 주 기록, 다음 칸을 보여 줘요. 부모님께는 오늘 배운 것을 한 줄로 알려 줘요.', 'd', f'{Q}&stop=song-dance', 3600, MAIN, 5200, TAB),
 ('reward', 'rwme', 'My cards · 보상', '아이 칩(이름 · 별)을 누르면 나와요. 가족 약속 게이지, 스티커 팩, 낱말 스티커북이 있어요. 별은 써도 줄지 않아요.', 'd', f'at=me&{Q}', 2800, None, 0, TAB),
 ('reward', 'rwpack', '스티커 팩 열기', '별 10개마다 스티커 팩이 하나씩 생겨요. 팩을 누르면 흔들리며 열 준비를 해요.', 'd', f'at=me&{Q}', 2800, RW_OPEN, 900, TAB),
 ('reward', 'rwnew', '새 스티커', '팩이 열리면 이번 레슨에서 배운 낱말 그림 스티커가 나오고, 낱말 소리를 들려줘요. 스티커를 누르면 다시 들려줘요.', 'd', f'at=me&{Q}', 2800, RW_NEW, 1700, TAB),
 ('reward', 'rwbook', '낱말 스티커북', '레슨마다 한 페이지예요. 모은 스티커를 누르면 낱말 소리가 나요. 페이지를 다 채우면 완성 표시가 붙어요.', 'd', f'at=me&{Q}', 2800, RW_BOOK, 1200, TAB),
 ('reward', 'rwnotice', '학습 후 새 팩 알림', '칸을 마치고 홈으로 돌아왔을 때 새 팩이 생겼으면 알려 줘요(Later로 미룰 수 있어요). 아이 칩에도 빨간 점이 떠요.', 'd', 'demo=6&lesson=3&nohint', 2800, RW_NOTICE, 3200, TAB),
 ('reward', 'rwdone', '가족 약속 달성', '부모님이 정한 별 목표를 채우면 "엄마 아빠한테 보여 줘" 화면이 한 번 떠요. 부모님은 부모 화면에서 "약속 지켰어요"로 마무리해요.', 'd', f'at=home&{Q}', 2800, RW_DONE, 3000, TAB),
 ('reward', 'rwparent', '가족 약속 정하기 (부모)', '부모님 센터 › 가족 약속에서 보상(예시 칩 또는 직접 쓰기)과 별 목표(10 · 20 · 30 · 50개)를 정해요. 진행 상황과 지킨 약속 기록도 여기 있어요.', 'd', f'at=parents&tab=promise&{Q}', 2800, None, 0, TAB),
 ('parents', 'report', '부모님 센터 · 리포트', '이번 주 요약(학습한 날 · 끝낸 칸 · 별 · 공부 시간), 목표별 진행, 말하기 확인, 낱말, 워크시트, 도와주는 법. 복사 · PDF(A4 가로) · 선생님께 보내기.', 'd', f'at=parents&{Q}', 2800, None, 0, TAB),
 ('parents', 'goals', '학습 목표', '이 레슨에서 무엇을 배우는지 목표별로 설명하고, 목표마다 끝낸 칸 수를 보여 줘요.', 'd', f'at=parents&tab=goals&{Q}', 2800, None, 0, TAB),
 ('parents', 'flow', '학습 흐름', '18칸이 어떤 순서로 이어지는지(노래 → 배우기 → 챈트 → 확인 → 게임) 보여 주고, 칸을 누르면 바로 시작해요.', 'd', f'at=parents&tab=flow&{Q}', 2800, None, 0, TAB),
 ('parents', 'help', '도와주는 법', '활동별로 집에서 이렇게 도와주면 된다는 방법을 모았어요.', 'd', f'at=parents&tab=help&{Q}', 2800, None, 0, TAB),
 ('parents', 'pcheck', '부모님 확인 (말하기)', '아이가 녹음한 뒤 "엄마 아빠 불러요"를 누르면 열려요. 문장마다 아이 녹음과 원어민 음성을 듣고 얼굴 3단계로 평가하고 한마디를 남겨요.', 'd', f'at=home&{Q}', 2800, PCHECK, 1200, TAB),
 ('parents', 'arrive', '한마디 도착', '부모님이 남긴 한마디는 아이가 다음에 앱을 열 때 홈에 한 번 나타나요.', 'd', f'at=home&{Q}', 2800, ARRIVE, 1200, TAB),
 ('parents', 'settings', '설정 · 화면 색', '홈과 레슨 길의 바탕색을 바꿔요. 학습 화면은 흰색 그대로예요.', 'd', f'at=parents&tab=settings&{Q}', 2800, None, 0, TAB),
 ('ws', 'wslist', '워크시트 목록', '선생님이 수업 레슨에 맞춰 보낸 아이별 워크시트예요(레슨마다 5장). 새 장 · 하는 중 · 끝낸 장이 표시돼요.', 'worksheets', f'from=d&lesson=3', 2000, None, 0, TAB),
 ('ws', 'wssheet', '워크시트 풀기', '화면에서 손가락으로 바로 풀어요. 듣기 버튼으로 지시문을 들을 수 있고, 인쇄(A4 가로)도 돼요.', 'worksheets', f'from=d&lesson=3&sheet=L3-circle', 2000, None, 0, TAB),
 ('ws', 'wsdone', '채점 · 선생님께 보내기', 'Done을 누르면 채점돼 별을 받고, 틀린 곳은 "다시 보기"로 표시돼요. 선생님께 보내기로 제출해요.', 'worksheets', f'from=d&lesson=3&sheet=L3-circle', 2000, WS_DONE, 1600, TAB),
 ('phone', 'p-home', '폰 세로 · 홈', '폰 세로에서도 같은 홈을 한 손에 맞게 보여 줘요.', 'd', f'at=home&{Q}', 2800, None, 0, PH),
 ('phone', 'p-report', '폰 세로 · 리포트', '학부모는 주로 폰으로 리포트를 봐요.', 'd', f'at=parents&{Q}', 2800, None, 0, PH),
 ('phone', 'p-ws', '폰 세로 · 워크시트', '워크시트도 폰 세로에서 한 열로 풀 수 있어요.', 'worksheets', 'from=d&lesson=3&sheet=L3-circle', 2000, None, 0, PH),
 ('phone', 'p-learn', '폰 가로 · 학습', '아이 학습은 폰 가로에서도 돼요.', 'd', f'{Q}&stop=build', 3600, TILES, 800, PL),
]
SECS = {'start': '시작하기', 'home': '홈', 'learn': '학습', 'reward': '보상', 'parents': '부모님', 'ws': '워크시트', 'phone': '폰'}
if a.only: S = [s for s in S if s[1] in a.only.split(',')]
shells = sorted(pathlib.Path.home().glob('Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-arm64/chrome-headless-shell'))
meta = json.loads((OUT / 'dflow.json').read_text()) if (OUT / 'dflow.json').exists() and a.only else {'secs': SECS, 'steps': []}
old = {x['id']: x for x in meta['steps']}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=str(shells[-1]), args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    for sec, sid, title, desc, page, q, ms, js, ms2, vp in S:
        phone = vp[0] < 900
        ctx = b.new_context(viewport={'width': vp[0], 'height': vp[1]}, device_scale_factor=2 if phone else 1, is_mobile=phone, has_touch=phone)
        pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:120]))
        pg.goto(f'{BASE}/d.html?reset'); pg.wait_for_timeout(400); pg.evaluate('() => localStorage.clear()')
        if sid not in ('splash', 'login'): pg.evaluate(SEED)
        if page == 'worksheets': pg.goto(f'{BASE}/d.html?{Q}'); pg.wait_for_timeout(2200)   # the demo link seeds the finished lessons' worksheets first
        pg.goto(f'{BASE}/{page}.html?{q}'); pg.wait_for_timeout(ms)
        if js == DETAIL:
            xy = pg.evaluate("() => { const n = +(document.getElementById('dNow')?.textContent || 1) - 1, c = document.querySelectorAll('.d-card')[n].getBoundingClientRect();"
                             " return [c.left + c.width / 2, c.top + c.height / 2]; }")   # the current card (D keeps it at the left)
            pg.mouse.click(*xy); pg.wait_for_timeout(ms2)
        elif js: pg.evaluate(js); pg.wait_for_timeout(ms2)
        im = Image.open(io.BytesIO(pg.screenshot())).convert('RGB')
        w = 1280 if not phone else (vp[0] * 2 if vp[0] < vp[1] else 1280)
        im = im.resize((w, round(w * im.height / im.width)), Image.LANCZOS) if im.width != w else im
        im.save(OUT / f'{sid}.webp', quality=82)
        link = f'{page}.html?{q.replace("&nohint", "")}'
        old[sid] = {'sec': sec, 'id': sid, 'title': title, 'desc': desc, 'img': f'assets/dflow/{sid}.webp', 'link': link, 'phone': 'p' if phone and vp[0] < vp[1] else 'l' if phone else ''}
        print(sid, 'errors:', errs or 'none', flush=True)
        ctx.close()
    b.close()
order = [s[1] for s in (S if not a.only else [])] or [x['id'] for x in meta['steps']]
meta['steps'] = [old[i] for i in order if i in old] if not a.only else [old[x['id']] for x in meta['steps']]
(OUT / 'dflow.json').write_text(json.dumps(meta, ensure_ascii=False, indent=1))
print('steps', len(meta['steps']))
