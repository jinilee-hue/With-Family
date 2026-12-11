"""Constella Lesson Plans (수업 순서) → the app's lessons + catalogs: js/plan.js + assets/thumbs/*.webp

Sources: data/constella/<tb>.flow.json (the back office's /api/v1/content/lessons/<tb>/flow, needs a login — see
tools/fetch_plan.md). Every content is looked up by its exact title in that lesson's snapshot (then the other lessons'),
so a renamed or removed content stops the build instead of silently linking the wrong thing.

A stop = one place on the lesson's garden path. Its parts play in order: 'frame' = the Constella / G-Learning content
itself (public URL, embeddable), 'quiz' = this app's simple check (course.js nodes), 'shelf' = a choice of games.
- Lesson 1 (FP.K.U1L1, m): the 2026-12-08 first build, Meaning First levels between the blocks.
- Lesson 2 (FP.K.U1L2, a): opened 2026-12-09; its Student Book packs have no public screen, so every main activity is rebuilt in the app.
- Lesson 3 (FP.K.U1L3, s): 본학습 follows its Lesson Plan section by section (user 2026-12-08 "본학습은 lesson3을 기준으로")
  — Learn and Blend → Blend It Line 1–3 → In Context → Fluency Reading → HFW → Take-Home Book → Trace → Dictation →
  Word Building → Sort → Read and Write → Build Fluency, with the songs at both ends and a game shelf last.
Catalogs (Songs / Games tabs) = every song, chant and game the two Lesson Plans hold, de-duplicated by URL.
uv run --with pillow python tools/build_plan.py
"""
import hashlib, io, json, pathlib, re, urllib.request
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / 'data/constella'
THUMBS = ROOT / 'assets/thumbs'
PLAY = 'https://devconstella.polarislabs.ai.kr'
PACK_URL = {'trace-and-write': f'{PLAY}/learn/trace-and-write/FP.K.U1L1'}
TBS = ['FP.K.U1L1', 'FP.K.U1L3', 'FP.K.U1L2']

ENT, WORDS, FLOW = {}, {}, {}
for tb in TBS:
    flow = json.loads((DATA / f'{tb}.flow.json').read_text()); FLOW[tb] = flow
    ent = ENT[tb] = {}
    def collect(item, where, ent=ent):
        for e in item.get('entries') or []:
            ent.setdefault(e['title'], {**e, 'where': where})
    for it in flow['lesson_items']:
        collect(it, f"Lesson · {it['title']}")
    collect({'entries': flow.get('lesson_other_entries')}, 'Lesson · other')
    for s in flow['sections']:
        for it in s.get('items') or []:
            collect(it, f"{s['main_abbr']} · {it['title']}")
        for a in s.get('activities') or []:
            for it in a.get('items') or []:
                collect(it, f"{s['main_abbr']} · {a['activity']['title']} · {it['title']}")
            collect({'entries': a.get('other_entries')}, f"{s['main_abbr']} · {a['activity']['title']}")
    WORDS[tb] = {it['title']: it.get('words') for it in flow['lesson_items']}


def url_of(e, tb):
    if e.get('open_url'):
        return e['open_url']
    if e.get('url'):
        return e['url']
    t = e.get('pack_template_id')
    return PACK_URL.get(t, f'{PLAY}/play/{t}/{tb}')


def thumb(e):
    u = e.get('thumbnail_url')
    if not u:
        return None
    name = hashlib.md5(u.encode()).hexdigest()[:12] + '.webp'
    dst = THUMBS / name
    if not dst.exists():
        req = urllib.request.Request(u, headers={'User-Agent': 'phonics-path-build'})
        im = Image.open(io.BytesIO(urllib.request.urlopen(req, timeout=30).read())).convert('RGB')
        im.thumbnail((480, 270)); im.save(dst, quality=82, method=6)
    return f'assets/thumbs/{name}'


def find(title, tb):
    for t in [tb] + [x for x in TBS if x != tb]:
        if title in ENT[t]:
            return ENT[t][title], t
    raise SystemExit(f'not in any Lesson Plan snapshot: {title!r}')


def frame(title, label=None, tb='FP.K.U1L1'):
    e, t = find(title, tb)
    return {'type': 'frame', 'label': label or title, 'title': title, 'url': url_of(e, t), 'thumb': thumb(e), 'src': f"{t} · {e['where']}"}


def quiz(node, label='Check'):
    return {'type': 'quiz', 'node': node, 'label': label}


def nice(t):
    t = re.sub(r'^G-Learning · (.+?) · L\d+ .*$', r'\1', t)   # 'G-Learning · Magic Block · L3 Ss' → 'Magic Block'
    t = t.replace('GL_', '').replace('In Class · Picture Game · ', '').replace('G-Learning · Lesson Review · GL ', '')
    return t.split(' 풍선')[0]


# POLY phonics games registered per lesson in Constella (2026-12-11: each opens with that lesson's words, ?lesson=N)
OURS = ['Croco Phonics', 'Eye Catch', 'Magic Block', 'Phonics Puzzle', 'Phonics Run']
OURS_TAG = {'FP.K.U1L1': 'L1 Mm', 'FP.K.U1L2': 'L2 Short a', 'FP.K.U1L3': 'L3 Ss'}
ours = lambda tb: [f'G-Learning · {g} · {OURS_TAG[tb]}' for g in OURS]


def shelf(label, titles, tb='FP.K.U1L1'):
    return {'type': 'shelf', 'label': label, 'items': [{**frame(t, tb=tb), 'label': nice(t)} for t in titles]}


# ------------------------------------------------------------------ Lesson 1 (m)
L1 = 'FP.K.U1L1'
F1 = lambda t, l=None: frame(t, l, L1)
MF = lambda lv: [F1(f'L1-m-Level{lv}_STEP1', 'Look & Listen'), F1(f'L1-m-Level{lv}_STEP2', 'Look & Say'), F1(f'L1-m-Level{lv}_STEP3', 'Listen & Find')]
GAMES_GL = ['ABC Train', 'Balloon Pop! 풍선 터뜨리기', 'Moon Adventure', 'Peepo’s Toy Workshop', 'Phonics Downhill', 'Rhythm Party', 'Sound Catcher 3D',
            'Sparkle Rocket!', 'Speaking Quiz Show', 'Star Pocket', 'Stamp&Color']
STOPS1 = [
    dict(id='song-abc', kind='song', name='Alphabet Song', sec='Song', parts=[F1('In Class · Alphabet Song · Star Blocks', 'Alphabet Song')],
         more=[F1(t, t.split(' · ')[-1]) for t in ('In Class · Alphabet Song · Rock Band', 'In Class · Alphabet Song · Train', 'In Class · Alphabet Song · Letter Friends',
                                                    'In Class · Alphabet Song · Space', 'In Class · Alphabet Song · Color Pipes')]),
    dict(id='mf-a', kind='mf', name='Words A', sec='Meaning First', words=WORDS[L1]['핵심 목표 단어'], parts=MF('A')),
    dict(id='chant', kind='chant', name='POLY Chant', sec='Introduction · p14', parts=[F1(f'In Class · Learn and Say · Stage {i} · Star Jelly Chant', f'Stage {i}') for i in range(1, 5)]),
    dict(id='learn-say', kind='learn', name='Learn and Say', sec='Introduction · p14',
         parts=[F1('L1-m-LearnAndSayMF_STEP1', 'Look & Listen'), F1('L1-m-LearnAndSayMF_STEP2', 'Look & Say'), F1('L1-m-LearnAndSayMF_STEP3', 'Listen & Find'),
                F1('FPRK_U1L1_Learn_And_Say', 'Student Book p14'), quiz('meet')]),
    dict(id='mf-b', kind='mf', name='Words B', sec='Meaning First', words=WORDS[L1]['나머지 목표 + 새 비교 단어'], parts=MF('B')),
    dict(id='say-it', kind='learn', name='Say It', sec='Introduction · p14',
         parts=[F1('L1-m-SayItMF_STEP1', 'Look & Listen'), F1('L1-m-SayItMF_STEP2', 'Look & Say'), F1('L1-m-SayItMF_STEP3', 'Listen & Find'),
                F1('L1-m-IN-SI-SB', 'Student Book p14'), quiz('say')]),
    dict(id='g-croco', kind='game', name='Croco Phonics', sec='G-Learning', parts=[F1('G-Learning · Croco Phonics · L1 Mm', 'Croco Phonics')]),
    dict(id='sort', kind='learn', name='Sort It Out', sec='Sound Sort · p15',
         parts=[F1('MF_SO_PS_Step1', 'Look & Say'), F1('MF_SO_PS_Step2', 'Sort the Cards'), F1('MF_SO_SB_Step1', 'Student Book p15'), quiz('sort')]),
    dict(id='g-baskets', kind='game', name='Sort Baskets', sec='G-Learning', parts=[F1('Sort Baskets')]),
    dict(id='mf-c', kind='mf', name='Words C', sec='Meaning First', words=WORDS[L1]['복습·보충 단어'], parts=MF('C')),
    dict(id='trace', kind='learn', name='Trace and Write', sec='Handwriting · p16',
         parts=[F1('MF_HD_PS_Step1', 'Look & Say'), F1('In Class · Trace and Write · 따라 쓰기 팩', 'Trace M m'), F1('MF_HD_SB_Step2', 'Student Book p16'), quiz('trace')]),
    dict(id='g-sand', kind='game', name='Magic Sand', sec='G-Learning', parts=[F1('Magic Sand')]),
    dict(id='say-write', kind='learn', name='Say and Write', sec='Practice · p17',
         parts=[F1('L1-m-IP-SW-MF_watiching_picture', 'Look & Say'), F1('L1-m-IP-SW-MF_step1', 'Write or Not'), F1('L1-m-IP-SW-Check_step1', 'Student Book p17'), quiz('speak')]),
    dict(id='g-bridge', kind='game', name='Puzzle Bridge', sec='G-Learning', parts=[F1('Puzzle Bridge')]),
    dict(id='song-dance', kind='song', name='Dance with ABC', sec='Song', parts=[F1('In Class · Dance with ABC · Party Stage', 'Dance with ABC')],
         more=[F1(t, t.split(' · ')[-1]) for t in ('Dance with ABC · Body Shape Song', 'Dance with ABC · Dancing Letters', 'In Class · Alphabet Song · Jump cube', 'Dance with ABC · Stretch_Time')]),
    dict(id='picture-game', kind='game', name='Picture Game', sec='Picture Game', parts=[shelf('Pick a game', [
        'In Class · Picture Game · Picture Kart', 'In Class · Picture Game · Ding Dong Parade', 'In Class · Picture Game · Picture Match',
        'In Class · Picture Game · Marble Munch', 'In Class · Picture Game · Hidden Picture', 'In Class · Picture Game · Picture Reveal', 'In Class · Picture Game · Missing Picture'], L1)]),
    dict(id='review', kind='review', name='Lesson Review', sec='Review · p18–20', parts=[quiz('chest', 'Review')]),
    dict(id='g-chest', kind='chest', name='G-Learning', sec='G-Learning', parts=[shelf('Pick a game', [
        'GL_Toy Catch'] + ours(L1) + ['G-Learning · Lesson Review · GL Phonics Match'] + GAMES_GL, L1)]),
]

# ------------------------------------------------------------------ Lesson 3 (s) — 본학습 by its Lesson Plan
L3 = 'FP.K.U1L3'
F3 = lambda t, l=None: frame(t, l, L3)
def learn(node, label):
    """a Lesson Plan activity rebuilt in the app from the lesson pack (no star cost)"""
    return {'type': 'learn', 'node': node, 'label': label}


def C3(title, label):
    """a chant / song content inside a lesson stop (the frame says "Let's chant!")"""
    return {**F3(title, label), 'kind': 'chant'}


# Lesson 3 (user 2026-12-08: "본학습은 … 내용만 가져오고 내가 래퍼런스 준 디자인 스타일로 다시 만들어야하는거 아냐? 물론 챈트나 파닉스 게임은
# 개별 콘텐츠라 별개지만"): the Lesson Plan's main activities are rebuilt here ('learn' parts, js/course.js l3-*), the chants,
# songs and games stay Constella / G-Learning contents ('frame' parts). Checks ('quiz') after some stops cost stars.
STOPS3 = [
    dict(id='song-abc', kind='song', name='Alphabet Song', sec='Song', parts=[F3('In Class · Alphabet Song · Pipe Song', 'Alphabet Song · Pipe Song')],
         more=[F3(t, t.split(' · ')[-1].replace('_v6', '').replace('_', ' ')) for t in ('In Class · Alphabet Song · Popcorn_Party_v6', 'In Class · Alphabet Song · Freeze',
                                                                                         'In Class · Alphabet Song · Rock Band', 'In Class · Alphabet Song · Train', 'In Class · Alphabet Song · Space')]),
    dict(id='lsc', kind='chant', name='Letter Sound Chant', sec='Song', parts=[F3('Phonics Letter Sound Chant_A type_s-sun', 's · sun'), F3('Phonics Letter Sound Chant_B type_s-sun,sock,spoon', 's · sun, sock, spoon')]),
    dict(id='learn-blend', kind='learn', name='Learn and Blend', sec='Introduction · p37',
         parts=[learn('l3-intro', 'Meet Ss'), C3('Learn and Blend_Card chant_L3_Act 1', 'Card Chant'), quiz('l3-meet')]),
    dict(id='line1', kind='learn', name='Letter Sounds', sec='Blend It · m s a',
         parts=[learn('l3-sounds', 'Letter Sounds'), C3('Blend It INTRODUCE_L3_Line1_Chant_Star Jelly_Stage1', 'Star Jelly Chant')]),
    dict(id='line2', kind='learn', name='Blend It', sec='Blend It · am Sam',
         parts=[learn('l3-blendit', 'Blend It'), C3('Blend It INTRODUCE_L3_Line2_Chant_Word Family (am)_Type1', 'Word Family Chant · am'), quiz('l3-blend')]),
    dict(id='line3', kind='learn', name='Target Words', sec='Blend It · s words',
         parts=[learn('l3-words', 'Target Words'), C3('Blend It INTRODUCE_L3_Line3_Chant_Puzzle_Stage1', 'Puzzle Chant')]),
    dict(id='context', kind='story', name='In Context', sec='Blend It · I am Sam.',
         parts=[learn('l3-context', 'In Context'), C3('InContext · chant · SS_Slow', 'In Context Chant')]),
    dict(id='fluency', kind='story', name='Fluency Reading', sec='Blend It', parts=[learn('l3-fluency', 'Fluency Reading')]),
    dict(id='hfw', kind='learn', name='Words to Know', sec='HFW · p38 · see · a',
         parts=[learn('l3-hfw', 'Read · Spell · Write'), C3('HFW_U1_L3_Read-Spell-Write_Chant_Stage1_Type1', 'HFW Chant · see')]),
    dict(id='story', kind='story', name='I Can See', sec='Read Connected Text · p39–40', parts=[learn('l3-book', 'Take-Home Book')]),
    dict(id='trace', kind='learn', name='Trace and Write', sec='Handwriting · p41', parts=[learn('l3-trace', 'Trace and Write')]),
    dict(id='dictation', kind='learn', name='Think and Write', sec='Dictation · p42', parts=[learn('l3-dict', 'Think and Write')]),
    dict(id='build', kind='learn', name='Word Building', sec='Word Building · p43', parts=[learn('l3-build', 'Build the Word')]),
    dict(id='sort', kind='learn', name='Sort It Out', sec='Sound Sort · p44', parts=[learn('l3-baskets', 'Sort It Out'), quiz('l3-sort')]),
    dict(id='read-write', kind='learn', name='Read and Write', sec='Practice · p45', parts=[learn('l3-rw', 'Read and Write')]),
    dict(id='review', kind='review', name='Build Fluency', sec='Review · p46', parts=[learn('l3-mysent', 'My Sentences'), quiz('l3-review', 'Review')]),
    dict(id='song-dance', kind='song', name='Dance with ABC', sec='Song', parts=[F3('Dance with ABC · Disco Dance', 'Dance with ABC · Disco Dance')],
         more=[F3(t, t.split(' · ')[-1].replace('_', ' ')) for t in ('Dance with ABC · Action Song', 'Dance with ABC · Shape Song', 'Dance with ABC · Dance_Live', 'Dance with ABC · Body Shape Song')]),
    dict(id='g-chest', kind='chest', name='G-Learning', sec='G-Learning', parts=[shelf('Pick a game', ['In Class · Picture Game · Picture Kart', 'GL_Toy Catch'] + ours(L3) + ['Balloon Pop! 풍선 터뜨리기',
                                                                                                     'ABC Train', 'Rhythm Party', 'Sound Catcher 3D', 'Sparkle Rocket!', 'Speaking Quiz Show', 'Phonics Downhill'], L3)]),
]
# Picture Kart for Lesson 3: the L3 route (its own course); the L1 entry's URL names FP.K.U1L1
for st in STOPS3:
    for p in st['parts']:
        for it in p.get('items', []):
            if it['title'] == 'In Class · Picture Game · Picture Kart':
                it['url'] = f'{PLAY}/play/picture-kart/{L3}'

# ------------------------------------------------------------------ Lesson 2 (a) — opened 2026-12-09 (user: "lesson3면 lesson1~2는 다 열어줘야지")
# Its Lesson Plan = Student Book packs (sb-*) that have no public screen (/play/sb-*/FP.K.U1L2 → 404), so the main activities are rebuilt
# in the app (js/course.js l2-*, lesson pack FP.K.U1L2), in the Lesson Plan's order; the songs, the Constella trace (A a) and the
# G-Learning games of each section stay frames. Stop ids start with "a-" so the parents' goals (js/goals.js) never collide with Lesson 3's.
L2 = 'FP.K.U1L2'
F2 = lambda t, l=None: frame(t, l, L2)


def G2(title, label):
    """a G-Learning game inside a lesson stop (its chip says Game)"""
    return {**F2(title, label), 'kind': 'game'}


_t2 = ENT[L2]['In Class · Trace and Write · SB p27 Trace and Write']
TRACE2 = {'type': 'frame', 'label': 'Trace A a', 'title': 'Trace and Write · A a', 'url': f'{PLAY}/learn/trace-and-write/{L2}', 'thumb': thumb(_t2),
          'src': f'{L2} · Handwriting · Trace and Write'}
ABC_MORE = ('In Class · Alphabet Song · Pipe Song', 'In Class · Alphabet Song · Popcorn_Party_v6', 'In Class · Alphabet Song · Freeze', 'In Class · Alphabet Song · Rock Band', 'In Class · Alphabet Song · Train')
DANCE_MORE = ('Dance with ABC · Disco Dance', 'Dance with ABC · Action Song', 'Dance with ABC · Shape Song', 'Dance with ABC · Body Shape Song')
STORY_HUT = 'Story Hut · 이야기 오두막 — FPR K Lesson 2 ④'
STOPS2 = [
    dict(id='a-song', kind='song', name='Alphabet Song', sec='Song', parts=[F2('In Class · Alphabet Song · Stretch_Time_DinoABC', 'Alphabet Song · Stretch Time')],
         more=[F2(t, t.split(' · ')[-1].replace('_v6', '').replace('_', ' ')) for t in ABC_MORE]),
    dict(id='a-lower', kind='learn', name='Lowercase Letters', sec='Alphabet · p21–22', parts=[learn('l2-lower', 'Lowercase Letters')]),
    dict(id='a-learn', kind='learn', name='Learn and Say', sec='Introduction · p23', parts=[learn('l2-intro', 'Meet Aa'), quiz('l2-meet')]),
    dict(id='a-sayit', kind='learn', name='Say It', sec='Introduction · p23 · short a', parts=[learn('l2-sayit', 'Say It')]),
    dict(id='a-hfw', kind='learn', name='Words to Know', sec='HFW · p24 · I · can', parts=[learn('l2-hfw', 'Read · Spell · Write'), G2('Heart Words', 'Heart Words')]),
    dict(id='a-ican', kind='story', name='I Can', sec='Read Connected Text · p25', parts=[learn('l2-book', 'I Can'), G2(STORY_HUT, 'Story Hut')]),
    dict(id='a-trace', kind='learn', name='Trace and Write', sec='Handwriting · p27', parts=[learn('l2-trace', 'Trace and Write'), TRACE2]),
    dict(id='a-dict', kind='learn', name='Think and Write', sec='Dictation · p28', parts=[learn('l2-dict', 'Think and Write'), G2('Listen Post 3D', 'Listen Post 3D')]),
    dict(id='a-build', kind='learn', name='Word Building', sec='Word Building · p29', parts=[learn('l2-build', 'Build the Word'), G2('Word Blocks', 'Word Blocks')]),
    dict(id='a-sort', kind='learn', name='Sort It Out', sec='Sound Sort · p30', parts=[learn('l2-sort', 'Sort It Out'), quiz('l2-sortq')]),
    dict(id='a-sw', kind='learn', name='Say and Write', sec='Practice · p31', parts=[learn('l2-sw', 'Say and Write')]),
    dict(id='a-fluency', kind='story', name='Build Fluency', sec='Review · p32', parts=[learn('l2-fluency', 'Build Fluency'), G2('Dancing Robot', 'Dancing Robot')]),
    dict(id='a-draw', kind='game', name='Draw About It', sec='Writing Extension · p33', parts=[G2('Art Exhibition', 'Art Exhibition')]),
    dict(id='a-check', kind='review', name='Fluency Check', sec='Assessment · p34', parts=[learn('l2-fcheck', 'Fluency Check'), quiz('l2-review', 'Review')]),
    dict(id='a-dance', kind='song', name='Dance with ABC', sec='Song', parts=[F2('Dance with ABC · Stretch_Time', 'Dance with ABC · Stretch Time')],
         more=[F2(t, t.split(' · ')[-1].replace('_', ' ')) for t in DANCE_MORE]),
    dict(id='a-games', kind='chest', name='G-Learning', sec='G-Learning', parts=[shelf('Pick a game', ['GL_Toy Catch'] + ours(L2) + ['Heart Words', 'Word Blocks', 'Listen Post 3D', 'Dancing Robot',
                                                                                                     'Art Exhibition', STORY_HUT, 'Balloon Pop! 풍선 터뜨리기', 'ABC Train', 'Rhythm Party'], L2)]),
]

# ------------------------------------------------------------------ catalogs for the Songs / Games tabs (both lessons, de-duplicated)
def catalog(pred, label_fn):
    out, seen = [], set()
    for tb in TBS:
        for title, e in ENT[tb].items():
            if not pred(title, e):
                continue
            u = url_of(e, tb)
            if u in seen:
                continue
            seen.add(u)
            out.append({'label': label_fn(title), 'title': title, 'url': u, 'thumb': thumb(e), 'tb': tb})
    return out

songs = catalog(lambda t, e: re.match(r'(In Class · )?(Alphabet Song|Dance with ABC) · ', t) is not None, lambda t: t.split(' · ')[-1].replace('_v6', '').replace('_', ' '))
for s in songs:
    s['group'] = 'Dance with ABC' if 'Dance with ABC' in s['title'] else 'Alphabet Song'
letter = catalog(lambda t, e: t.startswith('Phonics Letter Sound Chant_A type_') and not t.endswith('a-apple') or t == 'Phonics Letter Sound Chant_A type_a-apple',
                 lambda t: t.split('_')[-1])
letter = sorted({c['label']: c for c in letter}.values(), key=lambda c: c['label'])
chants = catalog(lambda t, e: 'Star Jelly' in t or t.startswith('InContext · chant') or 'Word Family' in t or 'Chant_Puzzle' in t,
                 lambda t: (t.replace('In Class · Learn and Say · ', 'Lesson 1 · ').replace(' · Star Jelly Chant', '').replace('Blend It INTRODUCE_L3_', 'Lesson 3 · ')
                            .replace('InContext · chant · SS_', 'Lesson 3 · In Context · ').replace('_Chant_', ' · ').replace('_', ' ')))
games_ours = catalog(lambda t, e: 'jinilee-hue.github.io' in (e.get('url') or ''), lambda t: nice(t).replace('In Class · Learn and Say · GL ', ''))
_by = {}
for g in games_ours:   # a game registered for several lessons → keep Lesson 3's (the class lesson), else the first one seen
    k = g['label']
    if k not in _by or (g['tb'] == L3 and '?lesson=' in g['url']):
        _by[k] = g
games_ours = list(_by.values())
games_gl = catalog(lambda t, e: (e.get('usage') == 'glearning' and 'koreapolyschool' in (e.get('url') or '')), nice)
pics = catalog(lambda t, e: t.startswith('In Class · Picture Game · '), nice)
pics.append({'label': 'Picture Kart · Lesson 3', 'title': 'Picture Kart L3', 'url': f'{PLAY}/play/picture-kart/{L3}', 'thumb': pics[0]['thumb'], 'tb': L3})
CATALOG = {'songs': songs, 'letterChants': letter, 'chants': chants, 'games': games_ours, 'glearning': games_gl, 'pictureGames': pics}

THUMBS.mkdir(parents=True, exist_ok=True)
plan = {'source': 'Constella Lesson Plan (devconstella) — snapshots in data/constella',
        'lessons': {L1: {'tb': L1, 'title': 'Lesson 1 · Mm', 'stops': STOPS1}, L2: {'tb': L2, 'title': 'Lesson 2 · Aa', 'stops': STOPS2},
                    L3: {'tb': L3, 'title': 'Lesson 3 · Ss', 'stops': STOPS3}},
        'catalog': CATALOG}
jd = json.dumps(plan, ensure_ascii=False, indent=1)
(ROOT / 'js/plan.js').write_text('/* generated by tools/build_plan.py from the Constella Lesson Plan snapshots — do not edit */\nexport const PLAN = ' + jd + ';\n', encoding='utf-8')
for tb, st in ((L1, STOPS1), (L2, STOPS2), (L3, STOPS3)):
    print(tb, len(st), 'stops,', sum(len(s['parts']) for s in st), 'parts')
print({k: len(v) for k, v in CATALOG.items()}, len(list(THUMBS.glob('*.webp'))), 'thumbs')
