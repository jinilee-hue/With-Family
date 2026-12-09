// For parents (user 2026-12-08: "학부모가 학습플로우와 학습목표를 알수 있게 또는 학부모가 학습을 도와주기 쉬운 ui구조여야해").
// Korean, because parents read it (the child-facing screen text stays English). Built from the Constella Lesson Plan sections
// (Introduction → Blend It → HFW → Read Connected Text → Handwriting → Dictation → Word Building → Sound Sort → Practice → Review)
// and the lesson pack content of each activity.
export const LESSON_GOALS = {
  3: {
    title: 'Ss — 소리 /s/와 첫 소리 잇기',
    summary: '새 글자 s의 소리를 익히고, 배운 소리 s · a · m을 이어 낱말과 짧은 문장을 처음으로 읽어요.',
    goals: [
      { t: '글자와 소리', d: 'S·s를 보고 /s/ 소리를 내요 (sun, sock, seal).' },
      { t: '소리 잇기', d: 's · a · m 소리를 이어 am, Sam을 읽어요.' },
      { t: '문장 읽기', d: '"I am Sam." "I can see Sam."을 손가락으로 짚으며 읽어요.' },
      { t: '자주 쓰는 낱말', d: 'see, a를 읽고 철자를 말해요.' },
      { t: '쓰기', d: '대문자 S, 소문자 s를 쓰는 순서대로 써요.' },
    ],
    words: ['sun', 'sock', 'seal', 'sink', 'soap', 'saw', 'see', 'sip', 'soup', 'spoon', 'seven', 'am', 'sam'],
    sentences: [{ text: 'I am Sam.', key: 'x:iamsam' }, { text: 'I can see Sam.', key: 'x:icanseesam' }, { text: 'I see a man.', key: 'x:iseeaman' }],
    week: ['월 · 노래 · 글자 소리 챈트 · Learn and Blend', '화 · 소리 카드 · 소리 잇기 · 목표 낱말', '수 · 문장 읽기 · 유창성 · 자주 쓰는 낱말', '목 · 이야기 책 · 따라 쓰기 · 받아쓰기', '금 · 낱말 만들기 · 분류 · 복습 · 게임'],
  },
  2: {
    title: 'Aa — 짧은 a 소리 /a/',
    summary: '글자 a의 짧은 소리 /a/를 익히고, 낱말 처음(ant, apple)과 가운데(cat, bag)에서 /a/를 찾아요. I, can을 넣은 짧은 문장을 읽어요.',
    goals: [
      { t: '글자와 소리', d: 'A·a를 보고 /a/ 소리를 내요 (apple, ant). 대문자와 소문자를 짝지어요.' },
      { t: '소리 찾기', d: '낱말 안에서 /a/를 들어요: cat, bag, fan에는 있고 log, pin에는 없어요.' },
      { t: '자주 쓰는 낱말', d: 'I, can을 읽고 can의 철자를 말해요.' },
      { t: '문장 읽기', d: '"I can run." "I am happy."를 손가락으로 짚으며 읽어요.' },
      { t: '쓰기', d: '대문자 A, 소문자 a를 쓰는 순서대로 써요.' },
    ],
    words: ['apple', 'ant', 'ax', 'cat', 'bag', 'fan', 'can', 'am', 'cap', 'hat', 'van', 'jam', 'pan', 'bat'],
    sentences: [{ text: 'I can run.', key: 'x:icanrun' }, { text: 'I am happy.', key: 'x:iamhappy' }, { text: 'Bite that apple.', key: 'x:bite' }],
    week: ['월 · 노래 · 소문자 · Learn and Say · Say It', '화 · 자주 쓰는 낱말 · 이야기 "I Can"', '수 · 따라 쓰기 · 받아쓰기', '목 · 낱말 만들기 · 소리 분류', '금 · 유창성 · 그리기 · 확인 · 게임'],
  },
  1: {
    title: 'Mm — 소리 /m/',
    summary: '글자 m의 소리 /m/을 익히고, m으로 시작하는 낱말을 듣고 찾고 말해요.',
    goals: [
      { t: '글자와 소리', d: 'M·m을 보고 /m/ 소리를 내요 (moon, milk, mop).' },
      { t: '첫소리 듣기', d: 'm으로 시작하는 낱말을 골라내요.' },
      { t: '쓰기', d: 'M, m을 쓰는 순서대로 써요.' },
    ],
    words: ['moon', 'milk', 'mop', 'map', 'mouse', 'mug', 'man'],
    sentences: [{ text: 'Pour the milk in the mug.', key: 'x:pour' }],
    week: [],
  },
};

/** which stops serve each goal of LESSON_GOALS[n].goals (same order) — the parents pages' goal checks and the report's 0–100 goal
    gauges (each goal on its own, not shares of 100) read this one map (2026-12-09, parent report) */
export const GOAL_STOPS = {
  3: [['lsc', 'learn-blend', 'line1', 'line3', 'sort'], ['line2', 'build'], ['context', 'fluency', 'story', 'review'], ['hfw', 'read-write'], ['trace', 'dictation']],
  2: [['a-lower', 'a-learn'], ['a-sayit', 'a-sort', 'a-sw'], ['a-hfw', 'a-build'], ['a-ican', 'a-fluency', 'a-check'], ['a-trace', 'a-dict']],
  1: [['chant', 'learn-say', 'mf-a'], ['say-it', 'sort', 'mf-b', 'mf-c', 'review'], ['trace', 'say-write']],
};

/** each stop of Lesson 3: what it is for (goal) and how a parent can help (how) */
export const STOP_GOALS = {
  'song-abc': { goal: '알파벳 노래로 글자 이름과 순서를 익혀요.', how: '같이 노래하며 화면의 글자를 손가락으로 짚어 주세요.' },
  lsc: { goal: 'S와 /s/ 소리, s로 시작하는 낱말(sun, sock, spoon)을 이어요.', how: '"s, s, sun"처럼 소리를 먼저 말하고 낱말을 말해요. 글자 이름(에스)보다 소리(/s/)를 강조해 주세요.' },
  'learn-blend': { goal: '/s/ 소리를 듣고 말하고, 문장 속 s 낱말을 찾아요.', how: '"Sip soup with a spoon."을 함께 읽고, s 그림은 아이가 직접 누르게 해 주세요.' },
  line1: { goal: '배운 m, a와 새 글자 s의 소리를 구별해요.', how: '카드를 누를 때마다 소리를 따라 말하게 해 주세요.' },
  line2: { goal: '소리 잇기(블렌딩): a+m → am, S+a+m → Sam.', how: '/s/…/a/…/m/ 천천히 말한 뒤 점점 빨리 이어 "Sam!" 해 보세요.' },
  line3: { goal: 's로 시작하는 낱말을 익혀요 (sun, sock, seal, sink, soap, saw…).', how: '그림 이름을 말하고 첫소리 /s/를 길게 늘여 주세요: "sssun".' },
  context: { goal: '배운 낱말이 든 문장을 읽어요: I am Sam. / Sam can run.', how: '낱말을 손가락으로 짚으며 읽게 해 주세요. 그림 이야기를 나눠도 좋아요.' },
  fluency: { goal: '짧은 문장을 끊지 않고 자연스럽게 읽어요.', how: '한 문장을 2~3번 반복하면 점점 매끄러워져요. 빠르기보다 정확하게.' },
  hfw: { goal: '자주 쓰는 낱말 see, a를 읽고 철자를 익혀요.', how: '"s-e-e, see!"처럼 철자를 말하며 함께 써 보세요.' },
  story: { goal: '짧은 책 "I Can See"를 읽어요.', how: '쪽마다 그림을 먼저 보고 "무엇이 보여?" 물은 뒤 읽어 주세요.' },
  trace: { goal: 'S, s를 쓰는 순서대로 써요.', how: '초록 점에서 시작하는지 봐 주세요. 종이에 한 번 더 써 봐도 좋아요.' },
  dictation: { goal: '듣고 첫 글자를 고르고, am을 받아써요.', how: '낱말을 천천히 말해 주고 "첫소리가 뭐였지?" 물어봐 주세요.' },
  build: { goal: '글자를 순서대로 놓아 Sam, am, see를 만들어요.', how: '틀리면 소리를 하나씩 다시 들려주세요. 전구 버튼은 다음 글자 힌트예요.' },
  sort: { goal: 's와 m 첫소리로 그림을 나눠요.', how: '두 소리를 번갈아 말하며 비교해 보게 해 주세요.' },
  'read-write': { goal: '그림 낱말의 첫 글자를 골라요.', how: '정답보다 "첫소리가 뭐였지?" 질문이 더 도움이 돼요.' },
  review: { goal: '이번 레슨의 문장과 낱말을 복습해요.', how: '어려워한 낱말은 끝난 뒤 "다시 볼 낱말"에서 확인하세요.' },
  'song-dance': { goal: '노래와 율동으로 마무리해요.', how: '함께 몸을 움직이며 즐겁게 끝내요.' },
  'g-chest': { goal: '게임으로 배운 소리를 연습해요.', how: '하루 한두 판이면 충분해요.' },
  // Lesson 2 (short a) — ids start with "a-" (tools/build_plan.py STOPS2)
  'a-song': { goal: '알파벳 노래로 글자 이름과 순서를 익혀요.', how: '같이 노래하며 화면의 글자를 손가락으로 짚어 주세요.' },
  'a-lower': { goal: '대문자 A와 소문자 a를 짝짓고, 배운 글자 a · m · s의 소리를 구별해요.', how: '"큰 A, 작은 a"처럼 짝을 말해 주세요. 글자 이름보다 소리 /a/를 강조해 주세요.' },
  'a-learn': { goal: '/a/ 소리를 듣고 말하고, "Bite that apple."에서 a 낱말을 찾아요.', how: '사과를 깨무는 흉내를 내며 /a/ 소리를 함께 내 보세요.' },
  'a-sayit': { goal: '낱말 안에서 /a/를 들어요 (cat, bag, fan / log, pin).', how: '낱말을 천천히 늘여 말해 주세요: "c-aaa-t". 가운데 소리에 귀 기울이게 해 주세요.' },
  'a-hfw': { goal: '자주 쓰는 낱말 I, can을 읽고 can의 철자를 익혀요.', how: '"c-a-n, can!"처럼 철자를 말하며 함께 써 보세요. 끝나면 Heart Words 게임이 이어져요.' },
  'a-ican': { goal: '짧은 이야기 "I Can"을 읽어요 (I can run. I am happy.).', how: '쪽마다 그림을 보고 "무엇을 할 수 있어?" 물은 뒤 읽어 주세요. Story Hut 게임이 이어져요.' },
  'a-trace': { goal: 'A, a를 쓰는 순서대로 쓰고, /a/가 들어간 그림을 찾아요.', how: '초록 점에서 시작하는지 봐 주세요. 소문자 a는 동그라미 다음에 막대예요.' },
  'a-dict': { goal: '낱말을 듣고 첫 글자를 골라요 (ant, milk, ax, moon).', how: '낱말을 천천히 말해 주고 "첫소리가 뭐였지?" 물어봐 주세요.' },
  'a-build': { goal: '글자를 순서대로 놓아 am, can, cat을 만들어요.', how: '소리를 하나씩 말해 주면 순서를 찾기 쉬워요. 전구 버튼은 다음 글자 힌트예요.' },
  'a-sort': { goal: '/a/ 소리가 들리는 그림과 아닌 그림을 나눠요 (bat, jam / bed, nose).', how: '두 낱말을 번갈아 말하며 가운데 소리를 비교해 보게 해 주세요.' },
  'a-sw': { goal: '그림 낱말의 첫 글자를 골라요 (apple, mop, bag, fan).', how: '정답보다 "첫소리가 뭐였지?" 질문이 더 도움이 돼요.' },
  'a-fluency': { goal: '짧은 문장을 끊지 않고 읽어요: I can run. / Can I run?', how: '한 문장을 2~3번 반복하면 점점 매끄러워져요. 물음표 문장은 끝을 올려 읽어요.' },
  'a-draw': { goal: '그리기 게임으로 배운 낱말을 떠올려요.', how: '그린 그림의 이름을 영어로 말해 보게 해 주세요.' },
  'a-check': { goal: '이번 레슨의 문장과 낱말을 확인해요.', how: '어려워한 낱말은 끝난 뒤 "다시 볼 낱말"에서 확인하세요.' },
  'a-dance': { goal: '노래와 율동으로 마무리해요.', how: '함께 몸을 움직이며 즐겁게 끝내요.' },
  'a-games': { goal: '게임으로 배운 소리를 연습해요.', how: '하루 한두 판이면 충분해요.' },
};

/** what each activity type asks of the child, and one line of help */
export const STEP_TIPS = {
  meet: { what: '새 글자와 소리 만나기', how: '함께 /s/ 소리를 세 번 내 보세요. 뱀 소리처럼!' },
  listen: { what: '소리를 듣고 맞는 그림 고르기', how: '정답을 알려 주기보다 "Listen again"을 눌러 다시 듣게 해 주세요.' },
  letter: { what: '소리를 듣고 글자 고르기', how: '글자 이름 대신 소리로 물어봐 주세요: "/s/ 소리 나는 글자는?"' },
  sort: { what: '첫소리가 같은지 판단하기', how: '낱말을 천천히, 첫소리만 길게 말해 주세요: "sssun".' },
  findall: { what: '같은 첫소리 그림 모두 찾기', how: '그림을 하나씩 눌러 들어 본 뒤 고르게 해 주세요.' },
  chant: { what: '문장을 듣고 그림 낱말 누르기', how: '문장을 따라 읽고 그림 낱말을 함께 짚어 주세요.' },
  trace: { what: '글자 따라 쓰기', how: '시작점과 방향을 손가락으로 먼저 보여 주세요.' },
  say: { what: '낱말 말하기 (마이크)', how: '아이가 직접 말하도록 기다려 주세요. 어려우면 점프 버튼으로 넘어가도 돼요.' },
  blend: { what: '소리를 하나씩 눌러 이어 읽기', how: '타일을 누를 때마다 소리를 같이 말하고, 마지막에 이어서 말해 보세요.' },
  sounds: { what: '글자 소리 카드 듣기', how: '카드마다 소리를 따라 말하게 해 주세요.' },
  words: { what: '낱말 그림 카드 듣기', how: '그림 이름을 말하고 첫소리를 강조해 주세요.' },
  match: { what: '낱말과 그림 짝 맞추기', how: '낱말을 누르면 소리가 나요. 들어 보고 짝을 찾게 해 주세요.' },
  read: { what: '그림 보며 문장 읽기', how: '불이 켜지는 낱말을 손가락으로 따라 짚게 해 주세요.' },
  lines: { what: '문장 소리 내어 읽기', how: '한 줄씩 눌러 듣고 따라 읽게 해 주세요.' },
  build: { what: '글자를 순서대로 놓아 낱말 만들기', how: '소리를 하나씩 말해 주면 순서를 찾기 쉬워요.' },
  first: { what: '첫 글자 고르기', how: '"첫소리가 뭐였지?"라고 물어봐 주세요.' },
  baskets: { what: '첫소리로 그림 나누기', how: '그림 이름을 말하고 어느 바구니인지 물어봐 주세요.' },
  record: { what: '문장을 읽고 녹음하기', how: '마이크를 누르고 한 줄씩 소리 내어 읽게 해 주세요. 녹음은 이 기기에만 저장되고 7일 뒤 지워져요.' },
  show: { what: '녹음을 부모님께 들려주기', how: '"엄마 아빠 불러요"를 누르면 줄마다 아이 소리를 듣고 표정을 고를 수 있어요. 아이에게 한마디도 남겨 주세요.' },
};
/** a lesson whose sound needs other words for the same activity (Lesson 2: short a is heard inside the word) */
export const STEP_TIPS_BY_LESSON = {
  1: {
    meet: { what: '새 글자와 소리 만나기', how: '함께 /m/ 소리를 세 번 내 보세요. 맛있는 음식을 볼 때처럼 "mmm"!' },
    letter: { what: '소리를 듣고 글자 고르기', how: '글자 이름 대신 소리로 물어봐 주세요: "/m/ 소리 나는 글자는?"' },
    sort: { what: '첫소리가 같은지 판단하기', how: '낱말을 천천히, 첫소리만 길게 말해 주세요: "mmmoon".' },
  },
  2: {
    meet: { what: '새 글자와 소리 만나기', how: '함께 /a/ 소리를 세 번 내 보세요. 사과를 깨물 때처럼 입을 크게!' },
    letter: { what: '소리를 듣고 글자 고르기', how: '글자 이름(에이) 대신 소리로 물어봐 주세요: "/a/ 소리 나는 글자는?"' },
    sort: { what: '/a/ 소리가 들리는지 판단하기', how: '낱말을 천천히 늘여 말해 주세요: "c-aaa-t". 처음뿐 아니라 가운데 소리도 들어요.' },
    findall: { what: '/a/ 소리가 들리는 그림 모두 찾기', how: '그림을 하나씩 눌러 들어 보고, 가운데 소리까지 들어 보게 해 주세요.' },
    words: { what: '낱말 그림 카드 듣기', how: '그림 이름을 말하고 /a/ 소리를 길게 늘여 주세요: "f-aaa-n".' },
  },
};
export const MODE_TIPS = {
  frame: { what: '영상 보며 따라 하기', how: '아이와 함께 보며 소리와 동작을 따라 해 주세요. 끝나면 Next를 눌러요.' },
  shelf: { what: '게임 고르기', how: '한 판 해 보고 Done을 누르면 이 칸이 끝나요.' },
  plan: { what: '이 칸에서 할 일', how: '순서대로 진행돼요. 각 단계가 끝나면 자동으로 다음으로 넘어가요.' },
};
