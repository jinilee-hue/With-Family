// Shared data helpers for the DOM shells (concept A "Today" and concept C "Letter Land"). The engine (main.js) hands them
// its API through window.SHELL.init(api): save, course, Lesson Plan stops, catalogs, startLesson / playItem.
export const IC = (n) => `assets/icons3d/${n}`;
export const KIND_ICON = {
  song: IC('musical_notes.webp'), chant: IC('microphone.png'), mf: IC('open_book.webp'), learn: IC('books.webp'), story: IC('open_book.webp'),
  game: IC('video_game.webp'), review: IC('glowing_star.png'), chest: IC('trophy.png'),
};
export const KIND_COL = { song: '#e5f0ff', chant: '#ffe8f0', mf: '#e3f6ee', learn: '#fff3d6', story: '#efe8ff', game: '#efe8ff', review: '#e0f6f4', chest: '#fff0dc' };
export const LESSON_THEME = { 1: { word: 'moon', col: '#5b8def', soft: '#e5efff' }, 2: { word: 'apple', col: '#ffb02e', soft: '#fff3d6' },
  3: { word: 'sun', col: '#ff7a5c', soft: '#ffeae3' }, 4: { word: 'ten', col: '#3fc47a', soft: '#e3f6ee' }, 5: { word: 'map', col: '#a98bff', soft: '#efe8ff' } };

/** every lesson with its stops, their states and stars, progress and the current stop */
export function lessons(api) {
  const list = api.items(), states = api.statesOf(list);
  return api.COURSE.lessons.map(L => {
    const stops = list.map((it, i) => ({ it, st: states[i], stars: api.S.done[it.key] || 0 })).filter(x => x.it.kind === 'node' && x.it.L === L);
    const done = stops.filter(x => x.st === 'done').length;
    return { L, n: L.n, up: L.up, letter: L.letter, title: L.title, open: !!L.open, stops, done, total: stops.length, cur: stops.find(x => x.st === 'cur') };
  });
}
export function stats(api) {
  const S = api.S, week = api.weekDays();
  const stars = Object.values(S.done).reduce((a, b) => a + b, 0);
  const streak = week.filter(d => S.days.includes(d)).length;
  return { stars, streak, stops: Object.keys(S.done).length, songs: S.plays?.song || 0, games: S.plays?.game || 0, week };
}
export function badges(api) {
  const s = stats(api), ls = lessons(api), l1 = ls.find(l => l.n === 1), l3 = ls.find(l => l.n === 3);
  const doneId = (n, id) => !!api.S.done[`L${n}.${id}`];
  return [
    { id: 'starter', name: 'Starter', icon: IC('seedling.png'), on: s.stops > 0 },
    { id: 'song', name: 'Song Star', icon: IC('microphone.png'), on: s.songs >= 3 || ls.some(l => l.stops.some(x => x.st === 'done' && x.it.n.kind === 'song')) },
    { id: 'blend', name: 'Blender', icon: IC('gem_stone.png'), on: doneId(3, 'line2') },
    { id: 'games', name: 'Game Pal', icon: IC('joystick.png'), on: s.games >= 3 || ls.some(l => l.stops.some(x => x.st === 'done' && x.it.n.kind === 'game')) },
    { id: 'l1', name: 'Mm Clear', icon: IC('1st_place_medal.png'), on: l1 && l1.done === l1.total },
    { id: 'l3', name: 'Ss Clear', icon: IC('crown.png'), on: l3 && l3.done === l3.total },
  ];
}
/** the lesson to continue: the one the engine looks at first (Lesson 3), else the first open lesson with a current stop */
export function featured(api) {
  const ls = lessons(api);
  return ls.find(l => l.n === api.focusN && l.open) || ls.find(l => l.open && l.cur) || ls.find(l => l.open);
}
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/** FLIP: fly a copy of an element from its spot to a target rect (the Kidzoo-style shared element) */
export function flyTo(fromEl, toRect, ms = 520) {
  const r = fromEl.getBoundingClientRect(), ghost = fromEl.cloneNode(true);
  Object.assign(ghost.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: 0, zIndex: 80, pointerEvents: 'none', transition: `transform ${ms}ms cubic-bezier(.5,0,.2,1)`, transformOrigin: '0 0' });
  document.body.appendChild(ghost);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    ghost.style.transform = `translate(${toRect.left - r.left}px, ${toRect.top - r.top}px) scale(${toRect.width / r.width}, ${toRect.height / r.height})`;
  }));
  return new Promise(res => setTimeout(() => { ghost.remove(); res(); }, ms + 30));
}

export const LOCK = '<svg viewBox="0 0 24 24" class="ic-lock"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>';
export const CHECK = '<svg viewBox="0 0 24 24" class="ic-check"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

// ---- 2026-12-08 v4 concepts (a/b/c.html): company art only — every stop gets a picture from the lesson pack / POLY in context
// pages / the content's own thumbnail; buttons use line icons (no emoji art).
export const STOP_ART = {
  'learn-blend': 'assets/words/sun.webp', line1: 'assets/words/apple.webp', line2: 'assets/context/sam-boy.webp', line3: 'assets/words/sock.webp',
  context: 'assets/context/p1.webp', fluency: 'assets/context/p3.webp', hfw: 'assets/words/see.webp', story: 'assets/words/ball.webp',
  trace: 'assets/words/sun.webp', dictation: 'assets/words/mouse.webp', build: 'assets/context/sam-boy.webp', sort: 'assets/words/seal.webp',
  'read-write': 'assets/words/apple.webp', review: 'assets/context/p2.webp',
  // Lesson 2 (short a)
  'a-lower': 'assets/words/ant.webp', 'a-learn': 'assets/words/apple.webp', 'a-sayit': 'assets/words/cat.webp', 'a-hfw': 'assets/words/can.webp',
  'a-ican': 'assets/words/run.webp', 'a-trace': 'assets/words/hat.webp', 'a-dict': 'assets/words/ax.webp', 'a-build': 'assets/words/fan.webp',
  'a-sort': 'assets/words/bat.webp', 'a-sw': 'assets/words/bag.webp', 'a-fluency': 'assets/words/swing.webp', 'a-check': 'assets/words/happy.webp',
};
/** a picture for a stop: the map above, else its first content's thumbnail (songs, chants, games) */
export function stopArt(n) {
  if (STOP_ART[n.id]) return STOP_ART[n.id];
  const f = (n.parts || []).find(p => p.thumb) || ((n.parts || []).find(p => p.items) || {}).items?.[0];
  return f?.thumb || 'assets/words/sun.webp';
}
export const LINE = {
  home: '<svg viewBox="0 0 24 24"><path d="M4 11.5 12 5l8 6.5"/><path d="M6.5 10v9h11v-9"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 1 1.5 1.5z"/></svg>',
  note: '<svg viewBox="0 0 24 24"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>',
  mic: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/></svg>',
  game: '<svg viewBox="0 0 24 24"><path d="M7 8h10a4 4 0 0 1 3.9 4.9l-.9 3.6a2.3 2.3 0 0 1-4 .8L14.6 16H9.4L8 17.3a2.3 2.3 0 0 1-4-.8l-.9-3.6A4 4 0 0 1 7 8z"/><path d="M8 11v3M6.5 12.5h3"/><circle cx="16" cy="12" r=".6"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="M12.79 4.95 L14.06 7.90 Q14.65 9.26 16.11 9.39 L19.32 9.69 Q21.32 9.87 19.81 11.20 L17.39 13.32 Q16.28 14.29 16.61 15.73 L17.32 18.87 Q17.76 20.83 16.03 19.80 L13.27 18.15 Q12.00 17.40 10.73 18.15 L7.97 19.80 Q6.24 20.83 6.68 18.87 L7.39 15.73 Q7.72 14.29 6.61 13.32 L4.19 11.20 Q2.68 9.87 4.68 9.69 L7.89 9.39 Q9.35 9.26 9.94 7.90 L11.21 4.95 Q12.00 3.10 12.79 4.95Z"/></svg>',
  user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.2-3.6 4-5.4 7.5-5.4s6.3 1.8 7.5 5.4"/></svg>',
  chart: '<svg viewBox="0 0 24 24"><path d="M4 20h16"/><path d="M7 16v-5M12 16V7M17 16v-8"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg>',
  flame: '<svg viewBox="0 0 24 24"><path d="M12 21c-3.9 0-6.5-2.6-6.5-6.1 0-3.4 2.6-5.3 3.8-8.4.4 1.9 1.5 3.1 2.7 3.6.1-2.6 1.4-4.8 3.2-6.1-.3 2.6.6 4.4 2 6.1 1.2 1.5 1.3 2.9 1.3 4.8 0 3.5-2.6 6.1-6.5 6.1z"/></svg>',
  calendar: '<svg viewBox="0 0 24 24"><rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/></svg>',
  menu: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  lock: '<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
};
