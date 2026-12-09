// Worksheets handed out after class, per learner (user 2026-12-09: "수업시간에 배운거 기준으로 워크시트가 개인별로 주어지면 그걸
// 온라인으로 할수 있어야해"). A prototype: the "teacher" is simulated — each class lesson sends a set of sheets made from that lesson's
// pack words; the picture choice is personalised per learner (weak words from the save first, then a shuffle seeded by the learner id).
// Progress per learner in localStorage 'pp.ws.<learnerId>' = { [sheetId]: { st: 'doing' | 'done', score, total, stars, at, ans } }.
// Shared by worksheets.html (js/worksheets.js) and the six homes (the "N new" badge on the Worksheets entry).

export const TEACHER = 'Ms. Kim';
/** the classes that sent sheets, newest first (Mon–Fri weeks; due = that week's Friday) */
export const CLASSES = [
  { n: 3, letter: 's', up: 'S', title: 'Ss', sound: '/s/', date: '12/9', day: '수', due: '12/11', dueDay: '금',
    words: ['sun', 'sock', 'seal', 'sink', 'soap', 'saw', 'sip', 'soup', 'spoon', 'seven'],
    others: ['moon', 'mop', 'mug', 'apple', 'ant', 'fish', 'ball', 'fox', 'egg', 'kite', 'can', 'ten'],
    bank: ['s', 'm', 'a'], firstMix: ['mop', 'map', 'mug', 'ant', 'apple'],
    read: [   // In Context book (POLY in context, Lesson 3): two pictures differ only by the action, so the child has to read
      { text: 'I am Sam.', key: 'x:iamsam', words: ['I', 'am', 'Sam.'], right: 'assets/context/sam-boy.webp', wrong: 'assets/words/man.webp' },
      { text: 'Sam can run.', key: 'x:samcanrun', words: ['Sam', 'can', 'run.'], right: 'assets/context/p3.webp', wrong: 'assets/context/p5.webp' },
      { text: 'Sam can sit.', key: 'x:samcansit', words: ['Sam', 'can', 'sit.'], right: 'assets/context/p5.webp', wrong: 'assets/context/p6.webp' },
    ],
    sheets: ['trace', 'circle', 'match', 'first', 'read'] },
  // Lesson 2 (short a), opened 2026-12-09: /a/ is heard inside the word (cat, bag), so `inWord` — the circle sheet asks "with /a/",
  // and the first-letter sheet uses the words that START with a (firstWords) next to m / s words
  { n: 2, letter: 'a', up: 'A', title: 'Aa', sound: '/a/', date: '12/3', day: '목', due: '12/5', dueDay: '금', inWord: true,
    words: ['cat', 'bag', 'fan', 'ant', 'apple', 'ax', 'cap', 'hat', 'van', 'jam', 'pan', 'bat'],
    others: ['log', 'pin', 'goat', 'pot', 'bed', 'nose', 'wave', 'moon', 'mop', 'milk', 'sun', 'sock'],
    bank: ['a', 'm', 's'], firstWords: ['ant', 'apple', 'ax'], firstMix: ['moon', 'mop', 'milk', 'sun', 'sock'],
    read: [   // the "I Can" book (Lesson 2): two pictures differ only by the action, so the child has to read
      { text: 'I can run.', key: 'x:icanrun', words: ['I', 'can', 'run.'], right: 'assets/words/run.webp', wrong: 'assets/words/sit.webp' },
      { text: 'I can swing.', key: 'x:icanswing', words: ['I', 'can', 'swing.'], right: 'assets/words/swing.webp', wrong: 'assets/words/slide.webp' },
      { text: 'I can hop.', key: 'x:icanhop', words: ['I', 'can', 'hop.'], right: 'assets/words/hop.webp', wrong: 'assets/words/run.webp' },
    ],
    sheets: ['trace', 'circle', 'match', 'first', 'read'] },
  { n: 1, letter: 'm', up: 'M', title: 'Mm', sound: '/m/', date: '12/2', day: '수', due: '12/4', dueDay: '금',
    words: ['moon', 'milk', 'mop', 'map', 'mouse', 'mug', 'man', 'mask', 'mitten', 'monkey', 'mushroom', 'mat'],
    others: ['sun', 'apple', 'ball', 'fish', 'fox', 'egg', 'kite', 'doll', 'heart', 'gift', 'ten', 'lid'],
    bank: ['m'], firstMix: [],
    sheets: ['trace', 'circle', 'match', 'first', 'hunt'] },
];
export const classOf = n => CLASSES.find(c => c.n === +n) || CLASSES[0];

/** what each sheet is: child-facing title / instruction (English), parent name + tip (Korean), the tutor line for the speaker */
export const KINDS = {
  trace: { t: c => `Trace the letter ${c.up}${c.letter}`, i: () => 'Start at the number 1 and follow the dots with your finger.', p: () => 'Start at the number 1. Trace the dots, then write on your own.', ko: '따라 쓰기',
    tip: c => `부모님과 함께: 숫자 1에서 시작해 화살표 방향으로 쓰는지 봐 주세요. 쓰면서 "${c.sound}" 소리를 같이 내요.`, say: c => ['t:trace', 0.2, 's:' + c.letter] },
  circle: { t: c => `Circle the ${c.sound} pictures`, i: c => `Tap every picture ${c.inWord ? 'with' : 'that starts with'} ${c.sound}. Tap again to undo.`,
    p: c => `Circle every picture ${c.inWord ? 'with' : 'that starts with'} ${c.sound}.`, ko: c => (c.inWord ? '소리 찾기' : '첫소리 찾기'),
    tip: c => c.inWord ? `부모님과 함께: 그림 이름을 천천히 늘여 말해 주고("c-aaa-t"), ${c.sound} 소리가 들리는지 아이가 고르게 해 주세요.`
      : `부모님과 함께: 그림 이름을 천천히 말해 주고, 첫소리 "${c.sound}"가 들리는지 아이가 고르게 해 주세요.`,
    say: c => [c.inWord ? 't:findall_in' : 't:findall', 0.2, 's:' + c.letter] },
  match: { t: () => 'Match the word and the picture', i: () => 'Tap a picture, then tap its word.', p: () => 'Draw a line from each picture to its word.', ko: '낱말 · 그림 잇기',
    tip: () => '부모님과 함께: 낱말을 손가락으로 짚으며 읽고, 소리 버튼으로 확인해 보세요.', say: () => ['t:words'] },
  first: { t: () => 'Write the first letter', i: () => 'Tap a letter, then tap the box to fill it in.', p: () => 'Say the word. Write the first letter in the box.', ko: '첫 글자 쓰기',
    tip: () => '부모님과 함께: 그림을 눌러 낱말을 듣고, 첫소리에 맞는 글자를 고르게 해 주세요.', say: () => ['t:first'] },
  read: { t: () => 'Read and circle', i: () => 'Read the sentence. Tap the picture that matches.', p: () => 'Read the sentence. Circle the picture that matches.', ko: '읽고 고르기',
    tip: () => '부모님과 함께: 낱말을 하나씩 눌러 들은 뒤, 문장 전체를 손가락으로 짚으며 같이 읽어요.', say: () => ['t:readpage'] },
  hunt: { t: c => `Find the letter ${c.letter}`, i: c => `Tap every ${c.letter}. Tap again to undo.`, p: c => `Circle every ${c.letter}.`, ko: '글자 찾기',
    tip: c => `부모님과 함께: ${c.letter}를 찾을 때마다 "${c.sound}" 소리를 같이 내 보세요.`, say: c => ['t:letter', 0.2, 's:' + c.letter] },
};

const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } };
export function currentLearner() {
  const id = get('pp.who', null), list = get('pp.learners', []);
  return list.find(l => l.id === id) || { id: 'guest', name: 'friend', buddy: 'tata' };
}
export const progress = (lid) => get('pp.ws.' + lid, {});
export const saveProgress = (lid, p) => put('pp.ws.' + lid, p);
export const weakWords = () => { const s = get('phonics-path.save', null); return Array.isArray(s?.weak) ? s.weak : []; };

/** small seeded shuffle: the same learner always gets the same sheet, two learners get different pictures */
function seeded(str) { let h = 2166136261; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; }; }
export function shuffle(list, seed) { const r = seeded(seed), a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/** this lesson's words for this learner: their weak words of this lesson first, then the rest in the learner's own order */
export function pickWords(c, lid, n) {
  const weak = weakWords().filter(w => c.words.includes(w));
  const rest = shuffle(c.words.filter(w => !weak.includes(w)), lid + c.n);
  return [...weak, ...rest].slice(0, n);
}

/** the sheet list of one class for one learner */
export function sheetsFor(c, learner) {
  const lid = learner.id;
  return c.sheets.map(k => ({ id: `L${c.n}-${k}`, kind: k, c, lid, personal: (k === 'circle' || k === 'first') && weakWords().some(w => c.words.includes(w)) }));
}
export function statusOf(p, id) { const r = p[id]; return r ? r.st : 'new'; }
/** new sheets of the latest class for the badge on the homes */
export function newCount(learner = currentLearner()) {
  const p = progress(learner.id), c = CLASSES[0];
  return sheetsFor(c, learner).filter(s => statusOf(p, s.id) === 'new').length;
}
/** the link from a concept home: keeps demo / lesson / nohint */
export function wsHref(from) {
  const q = new URLSearchParams(location.search), out = new URLSearchParams();
  out.set('from', from);
  out.set('lesson', q.get('lesson') || String(CLASSES[0].n));
  for (const k of ['demo', 'nohint']) if (q.has(k)) out.set(k, q.get(k));
  return 'worksheets.html?' + out.toString();
}
