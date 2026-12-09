// Course = FPR K Unit 1. Lessons 1–3 are open (every lesson up to the class's current one — Lesson 3); 4–5 are shown locked
// (letters/themes from POND fprk-data.js) until their packs exist.
// Node = one Duolingo-style session of 6–8 short steps, built from the textbook activities of Lesson 1:
//   meet  ← Alphabet + Learn and Say (A-IN.LS: m…m…m…, "Pour the milk in the mug.")
//   say   ← Say It (A-IN.SI: mop man doll heart moon mitt)
//   sort  ← Sort It Out (A-SS.SO: mail mask match mice mouth | gift kite ten)
//   trace ← Trace and Write (A-HN.TW: meat mushroom lid egg mat mirror)
//   speak ← Say and Write (A-IP.SW: map mouse gate monkey milk fox)
//   chest ← review: the words missed so far first, then a mix
// Step types: meet · listen (hear → tap the picture) · letter (hear → tap the letter) · sort (O/X: starts with /m/?)
//             findall (tap every /m/ picture) · say (mic, phonics-api) · trace (finger on the letter) · chant (sentence)
export const M_WORDS = ['mat', 'meat', 'mushroom', 'mirror', 'milk', 'mug', 'mop', 'man', 'moon', 'mitt', 'map', 'mouse',
  'monkey', 'mail', 'mask', 'match', 'mice', 'mouth'];
export const OTHER = ['lid', 'egg', 'doll', 'heart', 'gate', 'fox', 'gift', 'kite', 'ten'];
export const isM = w => M_WORDS.includes(w);

// Fluency Reading lines: read along → record each line → show the parents (the parent check, js/report.js)
const FLU3 = [{ text: 'I am Sam.', key: 'iamsam' }, { text: 'I can see.', key: 'icansee' }, { text: 'I see a man.', key: 'iseeaman' }, { text: 'I can see Sam.', key: 'icanseesam' }];
const FLU2 = [{ text: 'I can run.', key: 'icanrun' }, { text: 'Can I run?', key: 'canirun' }, { text: 'I like to dance.', key: 'iliketodance' }];

export const COURSE = {
  unit: 1, unitTitle: 'Unit 1', unitTheme: 'Short a',
  lessons: [
    {
      n: 1, letter: 'm', up: 'M', sound: '/m/', title: 'Mm', open: true,
      nodes: [
        { id: 'meet', name: 'Meet Mm', icon: 'letter', steps: [
          { t: 'meet' },
          { t: 'letter', opts: ['m', 'n', 'w'] },
          { t: 'listen', w: 'milk', opts: ['egg', 'milk', 'lid'] },
          { t: 'listen', w: 'mug', opts: ['mug', 'ten', 'gift'] },
          { t: 'letter', opts: ['N', 'W', 'M'] },
          { t: 'chant', key: 'pour', text: 'Pour the milk in the mug.', pics: ['milk', 'mug'] },
        ] },
        { id: 'say', name: 'Say It', icon: 'mic', steps: [
          { t: 'listen', w: 'mop', opts: ['doll', 'mop', 'heart'] },
          { t: 'say', w: 'mop' },
          { t: 'sort', w: 'doll' },
          { t: 'listen', w: 'moon', opts: ['moon', 'heart', 'man'] },
          { t: 'say', w: 'moon' },
          { t: 'sort', w: 'mitt' },
          { t: 'sort', w: 'heart' },
          { t: 'say', w: 'man' },
        ] },
        { id: 'sort', name: 'Sort It Out', icon: 'sort', steps: [
          { t: 'sort', w: 'mail' },
          { t: 'sort', w: 'gift' },
          { t: 'sort', w: 'mask' },
          { t: 'findall', opts: ['match', 'ten', 'mice', 'kite'] },
          { t: 'sort', w: 'kite' },
          { t: 'sort', w: 'mouth' },
          { t: 'findall', opts: ['gift', 'mouth', 'ten', 'mail'] },
        ] },
        { id: 'trace', name: 'Trace Mm', icon: 'pencil', steps: [
          { t: 'trace', ch: 'M' },
          { t: 'listen', w: 'meat', opts: ['lid', 'egg', 'meat'] },
          { t: 'trace', ch: 'm' },
          { t: 'findall', opts: ['mushroom', 'lid', 'mat', 'egg'] },
          { t: 'sort', w: 'lid' },
          { t: 'say', w: 'mirror' },
        ] },
        { id: 'speak', name: 'Say and Write', icon: 'speak', steps: [
          { t: 'listen', w: 'map', opts: ['gate', 'map', 'fox'] },
          { t: 'say', w: 'map' },
          { t: 'sort', w: 'gate' },
          { t: 'say', w: 'mouse' },
          { t: 'sort', w: 'fox' },
          { t: 'say', w: 'monkey' },
          { t: 'findall', opts: ['milk', 'fox', 'monkey', 'gate'] },
        ] },
        { id: 'chest', name: 'Review', icon: 'chest', review: true, steps: [] },
      ],
    },
    // Lesson 2 (FP.K.U1L2, short a) — opened 2026-12-09 (user: "lesson3면 lesson1~2는 다 열어줘야지": every lesson up to the class's lesson is open).
    // Its Lesson Plan's Student Book packs have no public screen, so every main activity is rebuilt here from the lesson pack
    // (activity_ref in brackets); songs, the Constella trace and the G-Learning games stay frames (tools/build_plan.py STOPS2).
    // Short a is heard INSIDE most words (cat, bag): `has` = the pack words with /a/ — listen / sort / findall judge by it.
    {
      n: 2, letter: 'a', up: 'A', sound: '/a/', title: 'Aa', open: true,
      has: ['a', 'am', 'ant', 'apple', 'ax', 'can', 'cat', 'bag', 'fan', 'cap', 'van', 'hat', 'bat', 'cab', 'jam', 'pan', 'happy', 'that', 'dance'],
      nodes: [
        { id: 'l2-lower', steps: [                       // Lowercase Letters [A-AL]: A and a
          { t: 'letter', opts: ['a', 'o', 'd'] },
          { t: 'letter', opts: ['H', 'A', 'N'] },
          { t: 'sounds', items: [{ c: 'a', w: 'apple' }, { c: 'm', w: 'mop' }, { c: 's', w: 'sun' }] },
        ] },
        { id: 'l2-intro', steps: [                       // Learn and Say [A-IN.LS]: a...a...a..., Bite that apple.
          { t: 'meet', w: 'apple' },
          { t: 'chant', key: 'bite', text: 'Bite that apple.', pics: ['bite', 'apple'] },
        ] },
        { id: 'l2-sayit', steps: [                       // Say It [A-IN.SI]: ant cat bag log pin fan
          { t: 'words', list: ['ant', 'cat', 'bag', 'fan'] },
          { t: 'sort', w: 'bag' }, { t: 'sort', w: 'log' }, { t: 'sort', w: 'pin' },
          { t: 'say', w: 'cat' },
        ] },
        { id: 'l2-hfw', steps: [                         // Read-Spell-Write [A-HW.RW]: I, can · Use in Context [A-HW.UC]: I can sit. I can hop.
          { t: 'build', title: 'Read · Spell · Write', w: 'can', letters: ['c', 'a', 'n'], extra: ['m', 's'] },
          { t: 'lines', title: 'Use in Context', lines: [{ text: 'I can sit.', key: 'icansit' }, { text: 'I can hop.', key: 'icanhop' }] },
        ] },
        { id: 'l2-book', steps: [                        // Read Connected Text "I Can" [A-RT]
          { t: 'read', title: 'I Can', img: 'assets/words/run.webp', word: true, text: 'I can run.', key: 'x:icanrun', page: 0, pages: 4 },
          { t: 'read', title: 'I Can', img: 'assets/words/swing.webp', word: true, text: 'I can swing.', key: 'x:icanswing', page: 1, pages: 4 },
          { t: 'read', title: 'I Can', img: 'assets/words/slide.webp', word: true, text: 'I can slide.', key: 'x:icanslide', page: 2, pages: 4 },
          { t: 'read', title: 'I Can', img: 'assets/words/happy.webp', word: true, text: 'I am happy.', key: 'x:iamhappy', page: 3, pages: 4 },
        ] },
        { id: 'l2-trace', steps: [                       // Trace and Write [A-HN.TW]: apple cap goat van pot hat
          { t: 'trace', ch: 'A', w: 'apple' },
          { t: 'trace', ch: 'a', w: 'ant' },
          { t: 'findall', opts: ['cap', 'goat', 'van', 'pot'] },
        ] },
        { id: 'l2-dict', steps: [                        // Think and Write [A-DC.TW]: ant milk cat ax apple moon
          { t: 'first', w: 'ant', opts: ['m', 'a', 's'] },
          { t: 'first', w: 'milk', opts: ['a', 'm', 's'] },
          { t: 'first', w: 'ax', opts: ['s', 'm', 'a'] },
          { t: 'first', w: 'moon', opts: ['m', 's', 'a'] },
        ] },
        { id: 'l2-build', steps: [                       // Trace, Write, and Build [A-WB.TB]: am I can
          { t: 'build', w: 'am', noPic: true, letters: ['a', 'm'], extra: ['s'] },
          { t: 'build', w: 'can', letters: ['c', 'a', 'n'], extra: ['m', 't'] },
          { t: 'build', w: 'cat', letters: ['c', 'a', 't'], extra: ['m', 's'] },
        ] },
        { id: 'l2-sort', steps: [                        // Sort It Out [A-SS.SO]: ax bat cab jam pan | bed nose wave
          { t: 'sort', w: 'bat' }, { t: 'sort', w: 'bed' }, { t: 'sort', w: 'jam' }, { t: 'sort', w: 'nose' },
          { t: 'findall', opts: ['cab', 'wave', 'pan', 'bed'] },
        ] },
        { id: 'l2-sw', steps: [                          // Say and Write [A-IP.SW]: ax apple moon bag fan mop
          { t: 'first', w: 'apple', opts: ['a', 'm', 's'] },
          { t: 'first', w: 'mop', opts: ['s', 'a', 'm'] },
          { t: 'first', w: 'bag', opts: ['b', 'm', 'a'] },
          { t: 'first', w: 'fan', opts: ['a', 'f', 's'] },
        ] },
        { id: 'l2-fluency', steps: [                     // Build Fluency [A-CR.BF]
          { t: 'lines', flu: true, title: 'Build Fluency', lines: FLU2 },
          { t: 'record', lines: FLU2 },                  // record each line → show the parents (parent report, 2026-12-09)
          { t: 'show', lines: FLU2 },
        ] },
        { id: 'l2-fcheck', steps: [                      // Fluency Check [A-CA.FC]
          { t: 'lines', title: 'Fluency Check', lines: [{ text: 'I am happy.', key: 'iamhappy' }, { text: 'I can sit.', key: 'icansit' }, { text: 'I can hop.', key: 'icanhop' }, { text: 'I can run.', key: 'icanrun' }] },
        ] },
        // ---- checks (a wrong answer costs a star)
        { id: 'l2-meet', steps: [
          { t: 'letter', opts: ['o', 'a', 'e'] },
          { t: 'listen', w: 'apple', opts: ['moon', 'apple', 'pin'] },
          { t: 'listen', w: 'cat', opts: ['cat', 'log', 'goat'] },
        ] },
        { id: 'l2-sortq', steps: [
          { t: 'sort', w: 'cab' }, { t: 'sort', w: 'wave' },
          { t: 'findall', opts: ['jam', 'bed', 'pan', 'nose'] },
        ] },
        { id: 'l2-review', steps: [
          { t: 'listen', w: 'ant', opts: ['ant', 'moon', 'goat'] },
          { t: 'letter', opts: ['A', 'H', 'N'] },
          { t: 'findall', opts: ['fan', 'pot', 'hat', 'log'] },
          { t: 'say', w: 'cat' },
        ] },
      ],
    },
    // Lesson 3 (FP.K.U1L3, s): the stops come from its Constella Lesson Plan (plan.js); these nodes are only the app's own
    // check quizzes those stops end with (lesson pack FP.K.U1L3 words, /a/ from FP.K.U1L2 for blending)
    {
      n: 3, letter: 's', up: 'S', sound: '/s/', title: 'Ss', open: true,
      nodes: [
        // ---- the Lesson Plan activities, rebuilt from the lesson pack FP.K.U1L3 (manifest activity_ref in brackets)
        { id: 'l3-intro', steps: [                       // Learn and Blend [A-IN.LB]: s...s...s..., Sip soup with a spoon.
          { t: 'meet', w: 'sun' },
          { t: 'chant', key: 'sip', text: 'Sip soup with a spoon.', pics: ['sip', 'soup', 'spoon'] },
        ] },
        { id: 'l3-sounds', steps: [                      // Blend It · Line 1: m s a
          { t: 'sounds', items: [{ c: 'm', w: 'mop' }, { c: 's', w: 'sun' }, { c: 'a', w: 'apple' }] },
        ] },
        { id: 'l3-blendit', steps: [                     // Blend It · Line 2 [A-IN.BI]: am, Sam, I am Sam.
          { t: 'blend', letters: ['a', 'm'], sounds: ['a', 'm'], word: 'am', show: 'am', opts: ['am', 'Sam'] },
          { t: 'blend', letters: ['S', 'a', 'm'], sounds: ['s', 'a', 'm'], word: 'sam', show: 'Sam', opts: ['am', 'Sam'] },
          { t: 'read', img: 'assets/context/p1.webp', text: 'I am Sam.', key: 'x:iamsam' },
        ] },
        { id: 'l3-words', steps: [                       // Blend It · Line 3: target words
          { t: 'words', list: ['sun', 'sock', 'seal', 'sink', 'soap', 'saw'] },
          { t: 'words', list: ['see', 'sip', 'soup', 'spoon', 'seven', 'sun'] },
          { t: 'match', words: ['sun', 'sock', 'seal', 'soap'] },
        ] },
        { id: 'l3-context', steps: [                     // IN CONTEXT: the POLY in context pages
          { t: 'read', title: 'In Context', img: 'assets/context/p1.webp', text: 'I am Sam.', key: 'x:iamsam', page: 0, pages: 6 },
          { t: 'read', title: 'In Context', img: 'assets/context/p2.webp', text: 'Am I Sam?', key: 'x:amisam', page: 1, pages: 6 },
          { t: 'read', title: 'In Context', img: 'assets/context/p3.webp', text: 'Sam can run.', key: 'x:samcanrun', page: 2, pages: 6 },
          { t: 'read', title: 'In Context', img: 'assets/context/p4.webp', text: 'Can Sam run?', key: 'x:cansamrun', page: 3, pages: 6 },
          { t: 'read', title: 'In Context', img: 'assets/context/p5.webp', text: 'Sam can sit.', key: 'x:samcansit', page: 4, pages: 6 },
          { t: 'read', title: 'In Context', img: 'assets/context/p6.webp', text: 'Sam can hop.', key: 'x:samcanhop', page: 5, pages: 6 },
        ] },
        { id: 'l3-fluency', steps: [                     // FLUENCY READING [A-CR.BF]
          { t: 'lines', flu: true, title: 'Fluency Reading', lines: FLU3 },
          { t: 'record', lines: FLU3 },                  // record each line → show the parents (parent report, 2026-12-09)
          { t: 'show', lines: FLU3 },
        ] },
        { id: 'l3-hfw', steps: [                         // High-Frequency Words: Read-Spell-Write see, a [A-HW.RW] · Use in Context [A-HW.UC]
          { t: 'build', title: 'Read · Spell · Write', w: 'see', letters: ['s', 'e', 'e'], extra: ['a', 'm'] },
          { t: 'lines', title: 'Use in Context', lines: [{ text: 'I see a man.', key: 'iseeaman' }, { text: 'I see Sam.', key: 'iseesam' }] },
        ] },
        { id: 'l3-book', steps: [                        // Take-Home Book "I Can See" [A-RT]
          { t: 'read', title: 'I Can See', img: 'assets/words/ball.webp', word: true, text: 'I can see a ball.', key: 'x:icanseeaball', page: 0, pages: 4 },
          { t: 'read', title: 'I Can See', img: 'assets/words/bone.webp', word: true, text: 'I can see a bone.', key: 'x:icanseeabone', page: 1, pages: 4 },
          { t: 'read', title: 'I Can See', img: 'assets/words/bowl.webp', word: true, text: 'I can see a bowl.', key: 'x:icanseeabowl', page: 2, pages: 4 },
          { t: 'read', title: 'I Can See', img: 'assets/context/p1.webp', text: 'I can see Sam.', key: 'x:icanseesam', page: 3, pages: 4 },
        ] },
        { id: 'l3-trace', steps: [                       // Trace and Write [A-HN.TW]: sink sun fish seven moon sock
          { t: 'trace', ch: 'S', w: 'sun' },
          { t: 'trace', ch: 's', w: 'sock' },
          { t: 'findall', opts: ['sink', 'fish', 'seven', 'moon'] },
        ] },
        { id: 'l3-dict', steps: [                        // Think and Write [A-DC.TW]: mouse saw seven ant · Listen and Spell [A-DC.LS]: am
          { t: 'first', w: 'mouse', opts: ['m', 's', 'a'] },
          { t: 'first', w: 'saw', opts: ['m', 's', 'a'] },
          { t: 'first', w: 'ant', opts: ['m', 's', 'a'] },
          { t: 'build', title: 'Listen and Spell', w: 'am', noPic: true, letters: ['a', 'm'], extra: ['s'] },
        ] },
        { id: 'l3-build', steps: [                       // Word Building [A-WB.TB]: see a I am Sam
          { t: 'build', w: 'sam', show: 'Sam', img: 'assets/context/sam-boy.webp', letters: ['S', 'a', 'm'], extra: ['e', 't'] },
          { t: 'build', w: 'am', noPic: true, letters: ['a', 'm'], extra: ['s', 'e'] },
          { t: 'build', w: 'see', letters: ['s', 'e', 'e'], extra: ['a'] },
        ] },
        { id: 'l3-baskets', steps: [                     // Sort It Out [A-SS.SO]: seal sink soap sun | man milk mop mouse
          { t: 'baskets', groups: ['s', 'm'], items: ['seal', 'sink', 'soap', 'sun', 'man', 'milk', 'mop', 'mouse'] },
        ] },
        { id: 'l3-rw', steps: [                          // Read and Write [A-IP.RW]: apple seven mitten sock seal moon
          { t: 'first', w: 'apple', opts: ['a', 's', 'm'] },
          { t: 'first', w: 'seven', opts: ['m', 's', 'a'] },
          { t: 'first', w: 'mitten', opts: ['s', 'a', 'm'] },
          { t: 'first', w: 'sock', opts: ['a', 'm', 's'] },
        ] },
        { id: 'l3-mysent', steps: [                      // Cumulative Review [A-CR.BF]
          { t: 'lines', title: 'My Sentences', lines: [{ text: 'I can see Sam.', key: 'icanseesam' }, { text: 'I see a man.', key: 'iseeaman' }, { text: 'I am Sam.', key: 'iamsam' }, { text: 'I can see.', key: 'icansee' }] },
        ] },
        // ---- checks (a wrong answer costs a star)
        { id: 'l3-meet', steps: [
          { t: 'letter', opts: ['m', 's', 'a'] },
          { t: 'listen', w: 'sun', opts: ['moon', 'sun', 'apple'] },
          { t: 'listen', w: 'sock', opts: ['sock', 'mop', 'fish'] },
        ] },
        { id: 'l3-blend', steps: [
          { t: 'listen', w: 'seal', opts: ['seal', 'bone', 'ant'] },
          { t: 'sort', w: 'soap' },
          { t: 'say', w: 'sun' },
        ] },
        { id: 'l3-sort', steps: [
          { t: 'sort', w: 'seal' }, { t: 'sort', w: 'mop' },
          { t: 'findall', opts: ['soap', 'man', 'sun', 'mouse'] },
        ] },
        { id: 'l3-review', steps: [
          { t: 'listen', w: 'spoon', opts: ['spoon', 'ball', 'bowl'] },
          { t: 'letter', opts: ['n', 's', 'm'] },
          { t: 'blend', letters: ['S', 'a', 'm'], sounds: ['s', 'a', 'm'], word: 'sam', show: 'Sam', opts: ['Sam', 'am'] },
          { t: 'findall', opts: ['sun', 'bone', 'sip', 'can'] },
          { t: 'say', w: 'seal' },
        ] },
      ],
    },
    { n: 4, letter: 't', up: 'T', sound: '/t/', title: 'Tt', nodes: ['meet', 'blend', 'read', 'chest'] },
    { n: 5, letter: 'p', up: 'P', sound: '/p/', title: 'Pp', nodes: ['meet', 'blend', 'read', 'chest'] },
  ],
};

/** the review node's steps: missed words first (from the save), then a mix — 6 steps */
export function reviewSteps(weak) {
  const pool = [...new Set([...weak, 'moon', 'map', 'mop', 'milk', 'mouse', 'mat'])].filter(w => isM(w) || OTHER.includes(w));
  const ms = pool.filter(isM), shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
  const others = shuffle(OTHER.slice());
  const [a, b, c] = ms;
  return [
    { t: 'listen', w: a, opts: shuffle([a, others[0], others[1]]) },
    { t: 'sort', w: others[2] },
    { t: 'say', w: b },
    { t: 'letter', opts: shuffle(['m', 'n', 'u']) },
    { t: 'findall', opts: shuffle([c, ms[3] || 'moon', others[3], others[4]]) },
    { t: 'sort', w: ms[4] || 'mug' },
  ];
}

// letter strokes for the trace step, in a 100 × 100 box (SVG path data; one entry = one stroke, in writing order)
export const STROKES = {
  M: ['M22 88 L22 14', 'M22 14 L50 62 L78 14', 'M78 14 L78 88'],
  A: ['M20 88 L50 12', 'M50 12 L80 88', 'M31 60 L69 60'],   // up, down, across (like M here) so the start dots don't sit on each other
  a: ['M66 53 C64 43 58 38 50 38 C38 38 31 49 31 63 C31 78 39 88 50 88 C60 88 67 81 68 70', 'M68 38 L68 88'],   // ball, then stick (start dots apart)
  S: ['M72 24 C66 14 54 12 46 13 C34 14 26 22 28 32 C30 42 42 46 52 49 C64 52 74 58 73 70 C72 82 60 89 48 88 C38 87 30 83 26 76'],
  s: ['M68 47 C63 41 56 40 50 40 C41 40 35 45 36 52 C37 58 45 61 52 63 C61 65 68 69 67 77 C66 85 58 89 50 88 C42 88 35 85 32 80'],
  m: ['M20 88 L20 42', 'M20 58 C20 44 30 38 37 38 C45 38 50 44 50 54 L50 88', 'M50 58 C50 44 60 38 67 38 C75 38 80 44 80 54 L80 88'],
  // the look-alikes the letter steps offer next to m / M
  n: ['M26 88 L26 42', 'M26 58 C26 44 36 38 47 38 C60 38 68 46 68 58 L68 88'],
  u: ['M28 42 L28 70 C28 82 36 90 48 90 C59 90 68 82 68 70', 'M68 42 L68 88'],
  w: ['M14 42 L30 88 L48 50 L66 88 L84 42'],
  N: ['M24 88 L24 14', 'M24 14 L74 88', 'M74 88 L74 14'],
  W: ['M8 14 L28 88 L48 34 L68 88 L88 14'],
};
