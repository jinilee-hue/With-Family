// Concept F "Room" (round 6, 2026-12-08) — the Phonics Friends D "Character Room" design ported to With Family.
// ONE flat bright yellow ground, navy ink, chunky colour cards with a solid bottom edge and a character popping out of the top,
// mint buttons with a solid edge, Fredoka + Lilita One (display) + Pretendard (Korean). Stage = 1280 × 800 px, scaled (fit).
// Home = PF D room: learner pill · stars · Parents; LEFT the big buddy card (LV bar, BAG); RIGHT "today" = three NUMBERED stop cards
// 1 · 2 · 3 (PLAY on the current one) + two wide cards (Songs & Games · All stops). Path = every stop as a numbered card by chapter
// with a detail strip (goal for parents + Start). Bag = stickers / badges (PF D backpack). Parents = PF D parent center (white modal
// with a mint header band and tabs over the dimmed room). Way in = tilted wall of stop cards + white login card (FLOW_SKIN).
import { lessons, stats, esc, LINE, stopArt } from './shell-common.js';
import { LESSON_GOALS, STOP_GOALS, GOAL_STOPS } from './goals.js';
import { mountReports, RI } from './report.js';
import { mountBg } from './bgpick.js';   // 화면 색 (parent setting)
import { DAY_FLOW, APP_STEPS, FAQ } from './guide.js';
import { newCount, wsHref } from './ws-data.js';
import { lessonButton, todayPill, mountLessonPick, infoFromApi } from './lessonpick.js';
// Worksheets (user 2026-12-09: "홈에 워크시트도 볼수있는 메뉴가 있어야하는데"): the teacher's sheets for this learner → worksheets.html
const WS_IC = '<svg viewBox="0 0 24 24"><path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4M9.5 12h6M9.5 15.5h6"/></svg>';
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-ws]'); if (!t) return; e.preventDefault(); e.stopPropagation(); location.href = wsHref('f'); }, true);
const wsBadge = () => { const n = newCount(); return n ? `<i class="ws-n">${n}</i>` : ''; };

const root = document.getElementById('shell');
const qs = new URLSearchParams(location.search);
let api = null, page = 'home', lessonN = 3, back = 'home', pending = null, selKey = null, songTab = 'songs', ptab = 'report', bagTab = 'stickers', bagSel = 0, toGuide = false;
const PAGES = ['home', 'path', 'songs', 'bag', 'me', 'parents'];
const MAIN = { home: 1 };
// GOAL_STOPS: the shared goal → stops map (js/goals.js)
const TIPS = ['하루 15~20분, 2~3칸이면 충분해요. 매일 조금씩이 가장 좋아요.', '정답을 바로 알려 주기보다 "다시 들어 볼까?" 하고 기다려 주세요.', '끝난 칸은 언제든 다시 할 수 있어요. 별 3개를 함께 목표로 해 보세요.'];
const CH = 'assets/img/chars/';
const BUDDY = {
  tata: { name: 'Tata', big: CH + 'tata-book.webp', face: 'assets/f/tata-face.webp', jump: CH + 'tata-jump.webp' },
  bobo: { name: 'Bobo', big: CH + 'bobo-point.webp', face: 'assets/f/bobo-face.webp', jump: CH + 'bobo-jump.webp' },
  nunu: { name: 'Nunu', big: CH + 'nunu-book.webp', face: 'assets/f/nunu-face.webp', jump: CH + 'nunu-jump.webp' },
};
// a character pops out of every stop card (company art); the stop's own picture floats beside it
const POOL = { song: ['tata-jump', 'nunu-jump', 'bobo-jump'], chant: ['nunu-jump', 'tata-jump'], learn: ['bobo-point', 'tata-book', 'nunu-book', 'bobo-think', 'bobo-jump', 'nunu-plain'],
  mf: ['nunu-book', 'tata-book', 'bobo-point'], story: ['tata-book', 'nunu-book'], review: ['bobo-think', 'bobo-jump'], game: ['bobo-jump', 'tata-jump'], chest: ['classmate-group'] };
const KIND = { song: 'Song', chant: 'Chant', learn: 'Learn', mf: 'Words', story: 'Story', review: 'Check', game: 'Game', chest: 'Games' };
const CHAPTERS = {
  2: [['Warm up', ['a-song', 'a-lower']], ['Learn & Say', ['a-learn', 'a-sayit', 'a-hfw']], ['Read', ['a-ican', 'a-fluency']],
    ['Write & Build', ['a-trace', 'a-dict', 'a-build', 'a-sort', 'a-sw']], ['Review & Play', ['a-draw', 'a-check', 'a-dance', 'a-games']]],
  3: [['Warm up', ['song-abc', 'lsc']], ['Learn & Blend', ['learn-blend', 'line1', 'line2', 'line3']], ['Read', ['context', 'fluency', 'hfw', 'story']],
    ['Write & Build', ['trace', 'dictation', 'build', 'sort', 'read-write']], ['Review & Play', ['review', 'song-dance', 'g-chest']]],
  1: [['Warm up', ['song-abc', 'mf-a', 'chant']], ['Learn & Say', ['learn-say', 'mf-b', 'say-it', 'g-croco']], ['Sort', ['sort', 'g-baskets', 'mf-c']],
    ['Write', ['trace', 'g-sand', 'say-write', 'g-bridge']], ['Review & Play', ['song-dance', 'picture-game', 'review', 'g-chest']]],
};
const ICX = {
  ...LINE,
  swap: '<svg viewBox="0 0 24 24"><path d="M7 7h11l-3-3M17 17H6l3 3"/></svg>',
  bag: '<svg viewBox="0 0 24 24"><path d="M6.5 9.5A5.5 5.5 0 0 1 17.5 9.5V19a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 19z"/><path d="M9.5 9V6.5a2.5 2.5 0 0 1 5 0V9"/><path d="M9.5 14.5h5"/></svg>',
  help: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.1-2.4 3.7"/><path d="M12 17.2h.01"/></svg>',
  replay: '<svg viewBox="0 0 24 24"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  speaker: '<svg viewBox="0 0 24 24"><path d="M3.5 9.5h3.4L12 5v14l-5.1-4.5H3.5z"/><path d="M15.5 8.8a4.4 4.4 0 0 1 0 6.4"/><path d="M18.2 6.2a8 8 0 0 1 0 11.6"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  out: '<svg viewBox="0 0 24 24"><path d="M14 4h4.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14"/><path d="M10 8l-4 4 4 4M6 12h10"/></svg>',
  target: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/></svg>',
  list: '<svg viewBox="0 0 24 24"><path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.5" cy="6.5" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="17.5" r="1"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z"/></svg>',
  chat: '<svg viewBox="0 0 24 24"><path d="M12 4.5c-4.7 0-8.5 2.9-8.5 6.5 0 2.3 1.5 4.3 3.9 5.5l-.9 3.2 3.6-2.3c.6.1 1.2.1 1.9.1 4.7 0 8.5-2.9 8.5-6.5S16.7 4.5 12 4.5z"/></svg>',
  phone: '<svg viewBox="0 0 24 24"><rect x="6.5" y="2.8" width="11" height="18.4" rx="2.6"/><path d="M10.5 18h3"/></svg>',
  eye: '<svg viewBox="0 0 24 24"><path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  login: '<svg viewBox="0 0 24 24"><path d="M10 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H10"/><path d="M14 8l4 4-4 4M18 12H8"/></svg>',
  chev: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
  medal: '<svg viewBox="0 0 24 24"><circle cx="12" cy="14.5" r="5.5"/><path d="M8.5 9.8 6 3.5h4l2 4.5 2-4.5h4l-2.5 6.3"/></svg>',
  crown: '<svg viewBox="0 0 24 24"><path d="M4 18h16l-1.5-9-4.5 4-2-6-2 6-4.5-4z"/><path d="M4 21h16"/></svg>',
  sprout: '<svg viewBox="0 0 24 24"><path d="M12 21v-9"/><path d="M12 12c0-4 3-6 7-6 0 4-3 6-7 6z"/><path d="M12 14c0-3.4-2.6-5-6-5 0 3.4 2.6 5 6 5z"/></svg>',
  spark: '<svg viewBox="0 0 24 24"><path d="M12 3l1.6 5.4L19 10l-5.4 1.6L12 17l-1.6-5.4L5 10l5.4-1.6z"/></svg>',
};
const KIND_IC = { song: ICX.note, chant: ICX.mic, learn: ICX.book, mf: ICX.book, story: ICX.book, review: ICX.star, game: ICX.game, chest: ICX.game };
const BRAND = (px, kind = 'lock') => `<wf-brand kind="${kind}" size="${px}" tone="pop"></wf-brand>`;

// ---------------------------------------------------------------- way in: splash + sign in in F's look (ids kept for js/startflow.js)
const WALL = [
  ['k-song', 'tata-jump', 'Song', -6], ['k-learn', 'bobo-point', 'Learn', 5], ['k-story', 'nunu-book', 'Story', -4], ['k-chant', 'nunu-jump', 'Chant', 6],
  ['k-review', 'bobo-think', 'Check', -5], ['k-game', 'bobo-jump', 'Game', 4], ['k-learn', 'tata-book', 'Blend', -3], ['k-song', 'bobo-jump', 'Dance', 6],
  ['k-story', 'tata-book', 'Read', 4], ['k-chant', 'tata-jump', 'Sing', -6], ['k-game', 'nunu-plain', 'Play', 5], ['k-review', 'bobo-point', 'Words', -4],
  ['k-chant', 'bobo-think', 'Listen', 5], ['k-review', 'nunu-jump', 'Sort', -5], ['k-song', 'tata-book', 'Trace', 3], ['k-learn', 'nunu-book', 'Build', -6],
  ['k-story', 'bobo-jump', 'Stars', 6], ['k-game', 'tata-jump', 'Games', -3],
];
const WORDS = ['sun', 'sock', 'apple', 'seal', 'mouse', 'ball', 'see', 'sun', 'apple', 'sock', 'ball', 'seal', 'mouse', 'sun', 'ball', 'sock', 'apple', 'seal'];
const wall = () => `<div class="f-wall" aria-hidden="true">${WALL.map(([k, c, t, r], i) => `<span class="f-wc ${k}" style="--r:${r}deg;--dl:${(i % 6) * 70}ms"><img class="f-wch" src="${art(c)}" alt=""><img class="f-wwd" src="assets/words/${WORDS[i]}.webp" alt=""><b>${t}</b></span>`).join('')}</div>`;
window.FLOW_SKIN = {
  logo: BRAND(56),
  splash: ({ IC }) => `<div class="fs splash f-splash" data-s="splash">${wall()}
      <div class="f-spc"><div class="f-spb">${BRAND(118)}</div><p class="f-tag">Learn sounds. Read words. Have fun every day!</p>
        <div class="sp-load"><i id="spBar"></i></div>
        <button class="primary" id="spGo">Get started ${IC.next}</button>
        <small class="fine">POLY · From Phonics to Reading K</small></div>
    </div>`,
  login: ({ IC }) => `<div class="fs login f-login" data-s="login">${wall()}
      <div class="f-lcol"><div class="f-lbrand">${BRAND(78)}</div>
        <form class="lg-form f-lcard" id="lgForm" autocomplete="off">
          <header class="f-shead"><h2 class="kr">학부모 로그인</h2><span class="f-sh-sub">POLY 학부모 계정</span></header>
          <div class="f-lbody">
            <label class="fld"><span>ID</span><span class="inp">${IC.user}<input id="lgId" placeholder="학부모 아이디" autocomplete="username"></span></label>
            <label class="fld"><span>Password</span><span class="inp">${IC.lock}<input id="lgPw" type="password" placeholder="비밀번호" autocomplete="current-password"><button type="button" class="eye" id="lgEye" aria-label="비밀번호 보기">${IC.eye}</button></span></label>
            <p class="err" id="lgErr"></p>
            <button class="primary wide" type="submit">${ICX.login}<span>로그인</span></button>
            <div class="f-lor"><span>간편 로그인</span></div>
            <button type="button" class="f-sbtn kakao" data-demo>${ICX.chat}<span>카카오로 시작하기</span></button>
            <button type="button" class="f-sbtn apple" data-demo>${ICX.phone}<span>Apple로 계속하기</span></button>
            <div class="f-lalt"><button type="button" class="link" id="lgCode">${IC.key}<span>반 코드로 시작</span></button><button type="button" class="link" id="lgDemo">${ICX.eye}<span>둘러보기</span></button></div>
            <div class="code" id="lgCodeBox"><div class="cells">${'<input maxlength="1" inputmode="text">'.repeat(6)}</div><button type="button" class="primary sm" id="lgCodeGo">${IC.next}</button></div>
          </div>
        </form>
      </div>
    </div>`,
};
// the social buttons are part of the PF D look; in this prototype they open the app the way 둘러보기 does
document.addEventListener('click', e => { if (e.target.closest?.('[data-demo]')) document.getElementById('lgDemo')?.click(); });
// sign-in messages in Korean (the login card is for parents)
const KO_ERR = { 'Type your parent ID.': '학부모 아이디를 입력해 주세요.', 'Type your password.': '비밀번호를 입력해 주세요.' };
new MutationObserver(() => {
  const e = document.getElementById('lgErr'); if (e && KO_ERR[e.textContent]) e.textContent = KO_ERR[e.textContent];
  // learner cards + buddy picker: the outline-free character art (PF D: "no white sticker outline")
  document.querySelectorAll('.flow img[src$="chars/bobo.webp"], .flow img[src$="chars/tata.webp"], .flow img[src$="chars/nunu.webp"]').forEach(im => { im.src = im.src.replace(/img\/chars\/(\w+)\.webp$/, 'f/$1-plain.webp'); });
}).observe(document.body, { subtree: true, childList: true, characterData: true });

// ---------------------------------------------------------------- stage: 1280 × 800 design, scaled like the lesson stage
// phones: portrait → a 430-wide stage (pages reflow to one column), landscape → a 600-high stage. Tablets / PC keep 1280 × 800.
function fit() {
  const st = root.querySelector('.f-stage'); if (!st) return;
  const w = innerWidth, h = innerHeight, ar = w / h, pp = w <= 600 && h > w, pl = h <= 500 && w > h;
  document.body.classList.toggle('phone-portrait', pp); document.body.classList.toggle('phone-land', pl);
  let W = 1280, H = 800;
  if (pp) { W = 430; H = 430 / ar; }
  else if (pl) { H = 600; W = Math.min(1500, 600 * ar); }
  else if (ar >= 1.6) W = Math.min(1500, 800 * ar); else H = Math.min(1060, 1280 / ar);
  const k = Math.min(innerWidth / W, innerHeight / H);
  Object.assign(st.style, { width: W + 'px', height: H + 'px', transform: `translate(-50%, -50%) scale(${k})` });
}
addEventListener('resize', fit);
new MutationObserver(() => { if (document.body.dataset.screen !== 'shell' && document.body.dataset.screen !== 'flow') document.body.dataset.page = ''; else if (document.body.dataset.screen === 'shell' && api) document.body.dataset.page = page; })
  .observe(document.body, { attributes: true, attributeFilter: ['data-screen'] });

window.SHELL = {
  init(a) {
    api = a;
    const at = qs.get('at');
    if (at === 'guide') { toGuide = qs.get('from') === 'parents'; page = toGuide ? 'parents' : 'home'; if (toGuide) ptab = 'guide'; }
    else if (at && !['splash', 'login', 'who', 'add', 'load'].includes(at)) page = norm(at);
    if (qs.get('tab')) ptab = qs.get('tab');
    root.innerHTML = `<div class="f-app"><div class="f-stage"><main class="f-main" id="fMain"></main></div></div>`;
    fit();
  },
  show(opts = {}) {
    if (opts.just) { page = 'home'; lessonN = opts.lessonN || lessonN; pending = opts.just; }
    else if (opts.from) page = 'songs';
    render();
  },
  go: (p, n) => go(p, n),
};
function norm(p) {
  if (p === 'lessons' || p === 'stops') return 'path';
  if (p === 'parent') return 'parents';
  if (p === 'streak' || p === 'profile') return 'me';
  if (p === 'games') { songTab = 'games'; return 'songs'; }
  if (p === 'rewards' || p === 'stickers') return 'bag';
  return PAGES.includes(p) ? p : 'home';
}
function go(p, n) {
  api.A.unlock(); api.A.sfx.tap();
  p = norm(p);
  if (!MAIN[p]) back = MAIN[page] || page === 'path' ? page : back;
  if (p === 'home') back = 'home';
  page = p; if (n) lessonN = n;
  render();
}

// ---------------------------------------------------------------- data
const learner = () => api.learner?.() || null;
const who = () => learner()?.name || 'friend';
const bk = () => (BUDDY[learner()?.buddy] ? learner().buddy : 'tata');
const buddy = () => BUDDY[bk()];
const lessonOf = n => lessons(api).find(l => l.n === n);
const curLesson = () => { const ls = lessons(api); return ls.find(x => x.n === lessonN && x.open) || ls.find(x => x.n === 3); };
const starsRow = (n, cls = '') => `<span class="f-stars ${cls}">${[0, 1, 2].map(k => `<i class="${k < n ? 'on' : ''}" style="--k:${k}"></i>`).join('')}</span>`;
const level = s => ({ lv: 1 + Math.floor(s.stars / 6), xp: Math.round(100 * (s.stars % 6) / 6) });
const art = f => f.endsWith('-plain') ? `assets/f/${f}.webp` : `${CH}${f}.webp`;
const charOf = (n, i) => { const p = POOL[n.kind] || POOL.learn; return art(p[i % p.length]); };
function itemOf(n) {
  const art = stopArt(n);
  return art.includes('assets/words/') ? `<img class="f-it" src="${art}" alt="">` : `<span class="f-photo"><img src="${art}" alt="" loading="lazy"></span>`;
}
function myBadges() {
  const s = stats(api), ls = lessons(api), l1 = ls.find(l => l.n === 1), l3 = ls.find(l => l.n === 3), d = id => !!api.S.done['L3.' + id];
  return [
    { name: 'Starter', icon: ICX.sprout, k: 'k-story', on: s.stops > 0, how: 'Finish your first stop' },
    { name: 'Song Star', icon: ICX.note, k: 'k-song', on: s.songs >= 3 || d('song-abc'), how: 'Sing the Alphabet Song' },
    { name: 'Blender', icon: ICX.spark, k: 'k-learn', on: d('line2'), how: 'Blend a · m → am' },
    { name: 'Reader', icon: ICX.book, k: 'k-chant', on: d('context') || d('story'), how: 'Read a story' },
    { name: 'Game Pal', icon: ICX.game, k: 'k-game', on: s.games >= 3 || d('g-chest'), how: 'Play 3 games' },
    { name: 'Ss Champion', icon: ICX.crown, k: 'k-review', on: l3 && l3.done === l3.total, how: 'Finish Lesson 3' },
    { name: 'Mm Champion', icon: ICX.medal, k: 'k-learn', on: l1 && l1.done === l1.total, how: 'Finish Lesson 1' },
  ];
}
/** stickers = one per stop of the lesson: the stop's picture, earned when the stop is done */
function stickers() {
  const out = [];
  [3, 2, 1].forEach(n => { const l = lessonOf(n); if (!l || !l.open) return; l.stops.forEach((x, i) => out.push({ x, i, n, art: stopArt(x.it.n), char: charOf(x.it.n, i), on: x.st === 'done' })); });
  return out;
}

// ---------------------------------------------------------------- pieces
const kavatar = (cls = '') => `<span class="f-kav ch-${bk()} ${cls}"><img src="${buddy().face}" alt=""></span>`;
const starPill = s => `<div class="f-pill f-spill"><i class="f-sti"></i><b>${s.stars}</b></div>`;
const parentPill = () => `<button class="f-pill f-ppill" data-go="parents">${api.I.parent}<span>Parents</span></button>`;
const topbar = (title, extra = '', backTo = back) => `<header class="f-top" data-i><div class="f-ttl"><button class="f-chev" data-go="${backTo}" aria-label="Back">${ICX.back}</button><h1>${title}</h1></div><div class="f-right">${extra}</div></header>`;
/** one stop as a colour card: number, the character popping out, the stop's picture, name, chips, PLAY / round play */
function stopCard(x, i, num, extra = '') {
  const n = x.it.n, parts = (n.parts || []).length, cur = x.st === 'cur';
  const nb = x.st === 'done' ? ICX.check : num;
  const end = cur ? `<span class="f-go">${ICX.play}<span>PLAY</span></span>` : `<span class="f-pb">${x.st === 'lock' ? ICX.lock : x.st === 'done' ? ICX.replay : ICX.play}</span>`;
  return `<button class="f-cd f-tc k-${n.kind} is-${x.st}${cur ? ' next' : ''}${extra}" data-key="${x.it.key}" data-i>
    <span class="f-num">${nb}</span><img class="f-gh" src="${charOf(n, i)}" alt="">${itemOf(n)}
    <b class="f-t2">${esc(n.name)}</b>
    <span class="f-chips"><span>${KIND_IC[n.kind] || ICX.book}</span>${x.st === 'done' ? `<span class="f-cst">${starsRow(x.stars)}</span>` : `<span>${KIND[n.kind] || 'Learn'}</span>`}${parts > 1 && x.st !== 'done' ? `<span>${parts} parts</span>` : ''}</span>
    ${end}</button>`;
}
function todayStops(l) {
  const st = l.stops; let t0 = pending ? st.findIndex(x => x.it.key === pending) : -1;
  if (t0 < 0) t0 = l.cur ? st.indexOf(l.cur) : Math.max(0, st.length - 3);
  t0 = Math.max(0, Math.min(t0, st.length - 3));
  return st.slice(t0, t0 + 3).map((x, k) => ({ x, i: t0 + k, num: k + 1 }));
}

// ---------------------------------------------------------------- render
function render() {
  const main = root.querySelector('#fMain');
  root.querySelector('.f-app').dataset.page = page; document.body.dataset.page = page;
  main.innerHTML = (VIEWS[page] || VIEWS.home)();
  main.scrollTop = 0;
  main.querySelectorAll('[data-i]').forEach((el, i) => el.style.setProperty('--i', i));
  main.classList.remove('in'); void main.offsetWidth; main.classList.add('in');
  bind(main);
  AFTER[page]?.(main);
  fit();
}

const VIEWS = {
  home() {
    const s = stats(api), l = curLesson(), lv = level(s), b = buddy(), st = stickers().filter(x => x.on).length;
    const today = todayStops(l);
    const songs = api.PLAN.catalog.songs, games = api.PLAN.catalog.games;
    return `<section class="f-home">
      <header class="f-top" data-i>
        <div class="f-left"><button class="f-kchip" data-act="switch" aria-label="Switch learner">${kavatar()}<b>${esc(who())}</b><span class="f-ksw">${ICX.swap}</span></button>
          ${lessonButton(l.n, { info: infoFromApi(api), cls: 'f-lpb' })}${todayPill({ cls: 'f-lpt' })}</div>
        <div class="f-right"><button class="f-pill f-ppill f-wsp" data-ws aria-label="Worksheets">${WS_IC}<span>Worksheets</span>${wsBadge()}</button>${starPill(s)}${parentPill()}</div>
      </header>
      <div class="f-hgrid">
        <article class="f-cd f-me ch-${bk()}" data-i data-go="me">
          <span class="f-light"></span>
          <img class="f-fl f1" src="assets/words/sun.webp" alt=""><img class="f-fl f2" src="assets/words/sock.webp" alt="">
          <span class="f-ltile big f3">${l.up}${l.letter}</span>
          <div class="f-body"><div class="f-bounce"><img class="f-char" src="${b.big}" alt=""></div><span class="f-floor"></span></div>
          <div class="f-mefoot"><span class="f-lv">LV ${lv.lv}</span><span class="f-xp"><i style="width:${Math.max(6, lv.xp)}%"></i></span>
            <button class="f-bagbtn" data-go="bag" aria-label="Bag"><span class="f-bagin">${ICX.bag}<img src="assets/words/sun.webp" alt=""></span><b>BAG</b>${st ? `<i class="f-bdg">${st}</i>` : ''}</button></div>
        </article>
        <div class="f-hright">
          <div class="f-trow">${today.map(o => stopCard(o.x, o.i, o.num)).join('')}</div>
          <div class="f-more">
            <button class="f-cd f-mc k-mint" data-go="songs" data-i><span class="f-crowd"><span class="f-photo"><img src="${songs[0].thumb}" alt=""></span><span class="f-photo"><img src="${games[0].thumb}" alt=""></span><img src="${CH}nunu-jump.webp" alt=""></span>
              <b class="f-t2">Songs &amp; Games</b><span class="f-chips"><span>${ICX.note}</span><span>${ICX.game}</span><span>${songs.length + games.length}</span></span><span class="f-pb">${ICX.play}</span></button>
            <button class="f-cd f-mc k-orange" data-go="path" data-i><span class="f-crowd tiles">${l.stops.slice(0, 8).map(x => `<i class="is-${x.st}">${x.st === 'done' ? ICX.check : x.st === 'lock' ? '' : ICX.play}</i>`).join('')}</span>
              <b class="f-t2">All stops</b><span class="f-chips"><span>${ICX.list}</span><span>${l.done} / ${l.total}</span></span><span class="f-pb">${ICX.plus}</span></button>
          </div>
        </div>
      </div>
    </section>`;
  },
  path() {
    const ls = lessons(api), l = curLesson(), pct = Math.round(100 * l.done / l.total);
    const byId = Object.fromEntries(l.stops.map((x, i) => [x.it.n.id, { x, i }]));
    let groups = (CHAPTERS[l.n] || []).map(([t, ids]) => [t, ids.map(id => byId[id]).filter(Boolean)]);
    const used = new Set(groups.flatMap(g => g[1].map(o => o.i)));
    if (!groups.length || used.size !== l.stops.length) groups = [0, 6, 12].map(k => [`Stops ${k + 1}–${Math.min(k + 6, l.stops.length)}`, l.stops.slice(k, k + 6).map((x, j) => ({ x, i: k + j }))]).filter(g => g[1].length);
    const sel = l.stops.find(x => x.it.key === selKey) || l.cur || l.stops[l.stops.length - 1];
    return `<section class="f-path">
      ${topbar(`Lesson ${l.n} · <span class="f-nt">${l.up}${l.letter}</span>`, `<div class="f-lchips f-lp">${lessonButton(l.n, { info: infoFromApi(api), cls: 'f-lpb' })}</div><div class="f-pill f-ppct"><span class="f-xp dark"><i style="width:${pct}%"></i></span><b>${l.done} / ${l.total}</b></div>`)}
      <div class="f-chaps" id="fChaps">${groups.map(([t, list], g) => `<section class="f-chap" data-i><h3><span>${g + 1}</span>${t}</h3>
        <div class="f-crow">${list.map(o => stopCard(o.x, o.i, o.i + 1, o.x === sel ? ' sel' : '')).join('')}</div></section>`).join('')}</div>
      <div class="f-detail" id="fDet">${detail(l, sel)}</div>
    </section>`;
  },
  songs() {
    const c = api.PLAN.catalog;
    const card = (x, key, i, label) => `<button class="f-slot" data-i data-play="${key}:${i}"><span class="f-th"><img src="${x.thumb}" alt="" loading="lazy"><i>${ICX.play}</i></span><b>${esc(label)}</b></button>`;
    const sec = (t, key, lab = x => x.label) => `<h3 class="f-h3" data-i>${t}</h3><div class="f-slots">${c[key].map((x, i) => card(x, key, i, lab(x))).join('')}</div>`;
    const grp = g => `<h3 class="f-h3" data-i>${g}</h3><div class="f-slots">${c.songs.map((x, i) => [x, i]).filter(([x]) => x.group === g).map(([x, i]) => card(x, 'songs', i, x.label)).join('')}</div>`;
    const body = songTab === 'songs' ? [...new Set(c.songs.map(x => x.group))].map(grp).join('')
      : songTab === 'chants' ? sec('Lesson Chants', 'chants', x => x.label.replace(/^Lesson (\d) · /, 'L$1 · ')) + sec('Letter Chants', 'letterChants', x => x.label.replace('-', ' · '))
      : sec('Our games', 'games') + sec('Picture games', 'pictureGames') + sec('G-Learning', 'glearning');
    const tabs = [['songs', 'Songs', ICX.note], ['chants', 'Chants', ICX.mic], ['games', 'Games', ICX.game]];
    return `<section class="f-songs">${topbar('Songs &amp; Games', `<div class="f-vts">${tabs.map(([k, t, ic]) => `<button class="f-vt${k === songTab ? ' on' : ''}" data-tab="${k}">${ic}<span>${t}</span></button>`).join('')}</div>`, 'home')}
      <div class="f-scroll">${body}</div></section>`;
  },
  bag() {
    const list = stickers(), on = list.filter(x => x.on).length, bs = myBadges(), bon = bs.filter(x => x.on).length, b = buddy();
    const isS = bagTab === 'stickers', items = isS ? list : bs;
    const pick = items[Math.min(bagSel, items.length - 1)] || items[0];
    const slot = (x, i) => isS
      ? `<button class="f-bslot${x.on ? '' : ' locked'}${i === bagSel ? ' sel' : ''}" data-bsel="${i}">${x.art.includes('assets/words/') ? `<img src="${x.art}" alt="">` : `<img class="ph" src="${x.art}" alt="">`}${x.on ? '' : `<i class="f-blk">${ICX.lock}</i>`}</button>`
      : `<button class="f-bslot badge ${x.k}${x.on ? '' : ' locked'}${i === bagSel ? ' sel' : ''}" data-bsel="${i}"><span>${x.on ? x.icon : ICX.lock}</span></button>`;
    const det = isS
      ? `<span class="f-dbig ${pick.on ? 'k-' + pick.x.it.n.kind : 'k-off'}"><img src="${pick.on ? pick.char : CH + 'bobo-think.webp'}" alt=""></span><span class="f-dt"><b>${esc(pick.x.it.n.name)}</b><span class="f-tags"><span>Lesson ${pick.n}</span><span>${pick.on ? starsRow(pick.x.stars) : `${ICX.lock} Finish this stop`}</span></span></span>
         ${pick.on ? `<button class="f-gbtn" data-key="${pick.x.it.key}">${ICX.replay}<span>Again</span></button>` : pick.x.st === 'cur' ? `<button class="f-gbtn" data-key="${pick.x.it.key}">${ICX.play}<span>Play</span></button>` : ''}`
      : `<span class="f-dbig ${pick.on ? pick.k : 'k-off'}"><i>${pick.on ? pick.icon : ICX.lock}</i></span><span class="f-dt"><b>${pick.name}</b><span class="f-tags"><span>${pick.on ? 'Earned' : pick.how}</span></span></span>`;
    return `<section class="f-bag">${topbar('My Bag', starPill(stats(api)), 'home')}
      <div class="f-bgrid">
        <article class="f-cd f-stage2 ch-${bk()}" data-i><span class="f-light"></span>
          ${list.filter(x => x.on).slice(-4).map((x, k) => `<img class="f-fl s${k}" src="${x.art.includes('assets/words/') ? x.art : `assets/words/${['sock', 'seal', 'apple', 'sun'][k]}.webp`}" alt="">`).join('')}
          <div class="f-body"><div class="f-bounce"><img class="f-char" src="${b.big}" alt=""></div><span class="f-floor"></span></div>
          <div class="f-mefoot"><span class="f-lv">${esc(who())}</span><span class="f-lv soft">${on} stickers</span></div></article>
        <article class="f-pack" data-i>
          <header class="f-shead"><span class="f-shic">${ICX.bag}</span><h2>${isS ? 'Stickers' : 'Badges'}</h2><span class="f-pcount">${isS ? `${on} / ${list.length}` : `${bon} / ${bs.length}`}</span></header>
          <div class="f-ptabs"><button class="f-vt${isS ? ' on' : ''}" data-bag="stickers">${ICX.spark}<span>Stickers</span></button><button class="f-vt${isS ? '' : ' on'}" data-bag="badges">${ICX.medal}<span>Badges</span></button></div>
          <div class="f-bslots${isS ? '' : ' badges'}">${items.map(slot).join('')}</div>
          <div class="f-bdet">${det}</div>
        </article>
      </div></section>`;
  },
  me() {
    const s = stats(api), lv = level(s), b = buddy(), l3 = lessonOf(3);
    const recent = l3.stops.filter(x => x.st === 'done').slice(-4).reverse();
    const week = s.week.map((d, i) => { const on = api.S.days.includes(d); return `<span class="${on ? 'on' : ''}${i === api.todayIdx() ? ' today' : ''}"><i>${on ? ICX.check : ''}</i><small>${['Mon', 'Tue', 'Wed', 'Thu', 'Fri'][i]}</small></span>`; }).join('');
    return `<section class="f-mep">${topbar('My Page', `<button class="f-pill f-ghost" data-act="switch">${ICX.swap}<span>Switch</span></button><button class="f-pill f-ghost" data-act="out">${ICX.out}<span>Sign out</span></button>${parentPill()}`, 'home')}
      <div class="f-mgrid">
        <article class="f-cd f-me small ch-${bk()}" data-i><span class="f-light"></span>
          <div class="f-body"><div class="f-bounce"><img class="f-char" src="${b.big}" alt=""></div><span class="f-floor"></span></div>
          <div class="f-mename"><b class="f-t2">${esc(who())}</b><span class="f-chips"><span>${ICX.heart}${b.name}</span></span></div>
          <div class="f-mefoot"><span class="f-lv">LV ${lv.lv}</span><span class="f-xp"><i style="width:${Math.max(6, lv.xp)}%"></i></span></div></article>
        <div class="f-mcol">
          <div class="f-stat" data-i>
            <span class="k-review"><i class="f-sti"></i><b>${s.stars}</b><small>Stars</small></span>
            <span class="k-song"><i>${ICX.flame}</i><b>${s.streak}</b><small>Days this week</small></span>
            <span class="k-learn"><i>${ICX.book}</i><b>${s.stops}</b><small>Stops</small></span>
            <span class="k-chant"><i>${ICX.note}</i><b>${s.songs}</b><small>Songs</small></span>
            <span class="k-game"><i>${ICX.game}</i><b>${s.games}</b><small>Games</small></span>
          </div>
          <article class="f-wcard" data-i><h3>${ICX.flame}This week</h3><div class="f-week">${week}</div></article>
          <article class="f-wcard grow" data-i><h3>${ICX.star}Recent stops <button class="f-link" data-go="bag">My Bag ${ICX.chev}</button></h3>
            <div class="f-recent">${recent.length ? recent.map(x => `<button class="f-rec k-${x.it.n.kind}" data-key="${x.it.key}"><img src="${charOf(x.it.n, l3.stops.indexOf(x))}" alt=""><b>${esc(x.it.n.name)}</b>${starsRow(x.stars)}</button>`).join('') : '<p class="f-none">Finish a stop and it shows up here.</p>'}</div></article>
          <div class="f-macts" data-i><button class="f-gbtn white" data-act="out">${ICX.out}<span>Sign out</span></button></div>
        </div>
      </div></section>`;
  },
  parents() {
    const ls = lessons(api), l = curLesson(), G = LESSON_GOALS[l.n] || LESSON_GOALS[3];
    const TABS = [['report', '리포트', RI.report], ['goals', '학습 목표', ICX.target], ['flow', '학습 흐름', ICX.list], ['week', '이번 주', ICX.calendar], ['help', '도와주는 법', ICX.heart], ['guide', '사용 가이드', ICX.book], ['faq', '자주 묻는 질문', ICX.help], ['settings', '설정', LINE.gear]];
    if (!TABS.some(t => t[0] === ptab)) ptab = 'report';
    return `<section class="f-parents">
      <div class="f-behind" inert aria-hidden="true">${VIEWS.home()}</div><div class="f-dim"></div>
      <div class="f-sheet" data-i>
        <header class="f-shead"><span class="f-shb">${BRAND(40, 'sym')}</span><h2 class="kr">부모님 센터</h2><span class="f-sh-sub">${esc(who())} · Lesson ${l.n} · ${l.up}${l.letter}</span>
          <div class="f-plchips f-lp">${lessonButton(l.n, { info: infoFromApi(api), cls: 'f-lpb' })}</div>
          <button class="f-close" data-go="home" aria-label="닫기">${ICX.close}</button></header>
        <nav class="f-stabs">${TABS.map(([k, t, ic]) => `<button class="f-stab${k === ptab ? ' on' : ''}" data-ptab="${k}">${ic}<span>${t}</span></button>`).join('')}</nav>
        <div class="f-sbody" id="fSbody">${PTAB[ptab](l, G)}</div>
      </div>
    </section>`;
  },
};

// the stop picked on the path: a big card + name + tags + its goal (for parents) + Start
function detail(l, x) {
  if (!x) return '';
  const n = x.it.n, i = l.stops.indexOf(x), g = l.n !== 1 ? STOP_GOALS[n.id] : null, parts = (n.parts || []).length;
  const btn = x.st === 'lock' ? `<span class="f-gbtn off">${ICX.lock}<span>Locked</span></span>` : `<button class="f-gbtn" data-key="${x.it.key}">${x.st === 'done' ? ICX.replay : ICX.play}<span>${x.st === 'done' ? 'Again' : 'Start'}</span></button>`;
  return `<span class="f-dbig k-${n.kind}"><img src="${charOf(n, i)}" alt=""></span>
    <span class="f-dt"><b>${i + 1}. ${esc(n.name)}</b><span class="f-tags"><span>${KIND_IC[n.kind] || ICX.book}${KIND[n.kind] || 'Learn'}</span><span>${esc(n.sec || '')}</span>${parts > 1 ? `<span>${parts} parts</span>` : ''}${x.st === 'done' ? `<span>${starsRow(x.stars)}</span>` : ''}</span>
      ${g ? `<p class="f-goal"><em>${api.I.parent}For parents</em>${g.goal}</p>` : ''}</span>${btn}`;
}

// ---------------------------------------------------------------- parent center tabs (Korean)
const PTAB = {
  report() { return '<div class="f-rp" data-rp></div>'; },
  settings() { return '<div class="f-set" data-bgp-ui></div>'; },
  goals(l, G) {
    const s = stats(api), pct = Math.round(100 * l.done / l.total), C = 2 * Math.PI * 46, doneId = id => !!api.S.done[`L${l.n}.${id}`], map = GOAL_STOPS[l.n] || [];
    const goals = G.goals.map((g, i) => {
      const ids = map[i] || [], d = ids.filter(doneId).length, all = ids.length && d === ids.length;
      return `<li class="${all ? 'ok' : d ? 'half' : ''}"><span class="f-gk">${all ? ICX.check : ids.length ? `${d}/${ids.length}` : i + 1}</span><span><b>${g.t}</b><small>${g.d}</small></span></li>`;
    }).join('');
    const cur = l.cur || l.stops[l.stops.length - 1], cg = l.n !== 1 ? STOP_GOALS[cur.it.n.id] : null;
    return `<div class="f-pset">
      <div class="f-pcol"><section class="f-sec"><h4>${ICX.target}이번 레슨의 목표</h4><p class="f-big">${G.title}</p><p class="f-p">${G.summary}</p><ol class="f-goals">${goals}</ol></section></div>
      <div class="f-pcol">
        <section class="f-sec f-prog"><h4>${ICX.chart}진도</h4><div class="f-ring"><svg viewBox="0 0 104 104"><circle cx="52" cy="52" r="46" class="bg"/><circle cx="52" cy="52" r="46" class="fg" style="stroke-dasharray:${C};stroke-dashoffset:${C * (1 - pct / 100)}"/></svg><b>${pct}%</b></div>
          <ul class="f-kv"><li><span>끝낸 칸</span><b>${l.done} / ${l.total}</b></li><li><span>모은 별</span><b>${s.stars}</b></li><li><span>이번 주 학습일</span><b>${s.streak}일</b></li></ul></section>
        <section class="f-sec f-now"><h4>${ICX.heart}지금 도와주기 <em>${esc(cur.it.n.name)}</em></h4>${cg ? `<p class="f-p"><b>목표</b> ${cg.goal}</p><p class="f-p">${cg.how}</p>` : `<p class="f-p">${TIPS[0]}</p>`}
          <button class="f-gbtn" data-key="${cur.it.key}">${ICX.play}<span>${cur.st === 'done' ? '다시 하기' : '이 칸 시작'}</span></button></section>
      </div></div>`;
  },
  flow(l) {
    let sec = null;
    const rows = l.stops.map((x, i) => {
      const n = x.it.n, head = n.sec !== sec ? (sec = n.sec, `<h5>${esc(n.sec)}</h5>`) : '';
      const g = l.n !== 1 ? STOP_GOALS[n.id]?.goal || '' : '';
      return `${head}<button class="f-frow is-${x.st}" data-key="${x.it.key}"><span class="f-fn k-${n.kind}">${x.st === 'done' ? ICX.check : x.st === 'lock' ? ICX.lock : i + 1}</span><span class="f-ft"><b>${esc(n.name)}</b>${g ? `<small>${g}</small>` : ''}</span>${x.st === 'done' ? starsRow(x.stars) : x.st === 'cur' ? `<span class="f-now-tag">${ICX.play}지금</span>` : ''}</button>`;
    }).join('');
    return `<section class="f-sec"><h4>${ICX.list}학습 순서 <em>Lesson Plan 순서대로 · 누르면 시작</em></h4><div class="f-flow">${rows}</div></section>`;
  },
  week(l, G) {
    const s = stats(api), today = api.todayIdx();
    const plan = (G.week || []).map((w, i) => `<li class="${i === today ? 'today' : ''}${api.S.days.includes(s.week[i]) ? ' done' : ''}"><span class="f-dn">${['월', '화', '수', '목', '금'][i]}</span><span><b>${w.split(' · ')[0]}</b><small>${w.split(' · ').slice(1).join(' · ')}</small></span>${api.S.days.includes(s.week[i]) ? `<i>${ICX.check}</i>` : ''}</li>`).join('');
    const per = s.week.map((d, i) => api.S.days.includes(d) ? 8 + ((i * 7 + s.stops * 3) % 14) : 0), max = Math.max(20, ...per), tot = per.reduce((a, b) => a + b, 0) || s.stops * 6;
    return `<div class="f-pset">
      <div class="f-pcol"><section class="f-sec"><h4>${ICX.calendar}이번 주 계획 <em>월~금 · 하루 15분 안팎</em></h4><ol class="f-wplan">${plan}</ol></section></div>
      <div class="f-pcol"><section class="f-sec"><h4>${ICX.chart}이번 주 학습 <em>끝낸 칸으로 어림</em></h4>
        <div class="f-bars">${per.map((m, i) => `<span><em>${m ? m + '분' : ''}</em><i style="height:${Math.round(100 * m / max)}%" class="${i === today ? 'today' : ''}"></i><small>${['월', '화', '수', '목', '금'][i]}</small></span>`).join('')}</div>
        <p class="f-p">${ICX.clock} 이번 주 약 <b>${tot}분</b> · 학습한 날 <b>${s.streak}일</b></p></section>
        <section class="f-sec"><h4>${ICX.star}모은 별 · 배지</h4><div class="f-badges">${myBadges().map(b => `<span class="f-badge ${b.k}${b.on ? ' on' : ''}"><i>${b.on ? b.icon : ICX.lock}</i><small>${b.name}</small></span>`).join('')}</div></section></div></div>`;
  },
  help(l, G) {
    const cur = l.cur || l.stops[l.stops.length - 1], cg = l.n !== 1 ? STOP_GOALS[cur.it.n.id] : null;
    const weak = (api.S.weak || []).filter(w => /^[a-z]+$/.test(w));
    return `<div class="f-pset">
      <div class="f-pcol"><section class="f-sec f-now"><h4>${ICX.heart}지금 하는 칸 <em>${esc(cur.it.n.name)}</em></h4>${cg ? `<p class="f-p"><b>목표</b> ${cg.goal}</p><p class="f-p"><b>이렇게</b> ${cg.how}</p>` : ''}
          <button class="f-gbtn" data-key="${cur.it.key}">${ICX.play}<span>${cur.st === 'done' ? '다시 하기' : '이 칸 시작'}</span></button></section>
        <section class="f-sec"><h4>${ICX.spark}집에서 도와주는 팁</h4><ol class="f-tips">${TIPS.map((t, i) => `<li><span>${i + 1}</span>${t}</li>`).join('')}</ol></section></div>
      <div class="f-pcol"><section class="f-sec"><h4>${ICX.speaker}낱말 · 문장 <em>누르면 소리</em></h4>
          <div class="f-words">${G.words.map(w => `<button data-say-w="${w}">${w === 'sam' ? 'Sam' : w}</button>`).join('')}</div>
          <div class="f-sents">${G.sentences.map(x => `<button data-say-x="${x.key}">${ICX.speaker}<span>${x.text}</span></button>`).join('')}</div>
          ${weak.length ? `<p class="f-weak"><b>다시 볼 낱말</b>${weak.map(w => `<button data-say-w="${w}">${w}</button>`).join('')}</p>` : ''}</section></div></div>`;
  },
  guide() {
    const tone = { learn: 'k-learn', chant: 'k-chant', check: 'k-review', game: 'k-game' }, pose = { learn: 'bobo-point', chant: 'nunu-jump', check: 'bobo-think', game: 'tata-jump' };
    return `<section class="f-sec f-gday"><h4>${ICX.book}한 칸의 흐름 <em>화면이 알아서 다음 단계로 데려가요</em>
        <button class="f-gbtn sm" data-guide-replay>${ICX.replay}<span>가이드 다시 보기</span></button></h4>
        <div class="f-gflow">${DAY_FLOW.map((f, i) => `<div class="f-cd f-gc ${tone[f.k] || 'k-learn'}"><span class="f-num">${i + 1}</span><img class="f-gh" src="${CH}${pose[f.k] || 'tata-jump'}.webp" alt=""><b class="f-t2">${f.t}</b><small>${f.d}</small></div>`).join('')}</div>
        <p class="f-p f-note">${ICX.clock}<span>하루 3칸, 15분 안팎 · 홈의 1 · 2 · 3 카드 순서대로 하면 돼요. 노래와 게임은 칸을 마친 뒤 Songs &amp; Games에서 자유롭게.</span></p></section>
      <section class="f-sec"><h4>${ICX.list}처음 쓰는 법</h4><ol class="f-steps">${APP_STEPS.map((x, i) => `<li><span>${i + 1}</span><span><b>${x.t}</b><small>${x.d}</small></span></li>`).join('')}</ol></section>`;
  },
  faq() {
    return `<section class="f-sec"><h4>${ICX.help}자주 묻는 질문</h4>${FAQ.map((x, i) => `<details class="f-q" name="f-faq"${i ? '' : ' open'}><summary><span>${x.q}</span><i>${ICX.chev}</i></summary><p>${x.a}</p></details>`).join('')}</section>`;
  },
};

// ---------------------------------------------------------------- after render (motion only at these moments)
const AFTER = {
  parents(main) { mountReports(main, api, curLesson().n, { switch: false }); mountBg(main, 'f', { tap: () => api.A.sfx.tap() }); },
  home(main) {
    if (!pending) return;
    const key = pending; pending = null;
    const done = main.querySelector(`.f-tc[data-key="${key}"]`), nx = main.querySelector('.f-tc.next');
    if (done) { done.classList.add('just'); api.A.sfx.star?.(0); }
    if (nx && nx !== done) { nx.classList.add('wait'); setTimeout(() => { nx.classList.remove('wait'); nx.classList.add('opening'); api.A.sfx.pop(); }, 1300); }
  },
  path(main) {
    const s = main.querySelector('.f-tc.sel') || main.querySelector('.f-tc.next');
    if (s && !document.body.classList.contains('phone-portrait')) s.scrollIntoView({ block: 'center', inline: 'center' });
  },
};

// ---------------------------------------------------------------- actions
function startKey(key, el) {
  const x = lessons(api).flatMap(l => l.stops).find(y => y.it.key === key); if (!x) return;
  api.A.unlock();
  if (x.st === 'lock') { api.A.sfx.locked?.(); if (el) { el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope'); } return; }
  api.A.sfx.tap(); el?.classList.add('press'); api.startLesson(x.it);
}
function bind(main) {
  main.querySelectorAll('[data-go]').forEach(el => el.onclick = e => { e.stopPropagation(); go(el.dataset.go); });
  main.querySelectorAll('[data-act="switch"]').forEach(el => el.onclick = e => { e.stopPropagation(); api.A.unlock(); api.A.sfx.tap(); api.switchLearner?.(); });
  main.querySelectorAll('[data-act="out"]').forEach(el => el.onclick = () => { api.A.unlock(); api.A.sfx.tap(); api.signOut?.(); });
  // home + today cards: tap = start (locked shakes); path cards: tap = pick (detail strip), tap again / Start = start
  main.querySelectorAll('.f-home .f-tc, .f-detail [data-key], .f-bdet [data-key], .f-rec[data-key], .f-sbody [data-key]').forEach(el => el.onclick = e => { e.stopPropagation(); startKey(el.dataset.key, el); });
  main.querySelectorAll('.f-path .f-tc').forEach(el => el.onclick = () => {
    if (selKey === el.dataset.key || (!selKey && el.classList.contains('sel'))) { startKey(el.dataset.key, el); return; }
    api.A.unlock(); api.A.sfx.tap(); selKey = el.dataset.key;
    main.querySelectorAll('.f-path .f-tc').forEach(c => c.classList.toggle('sel', c === el));
    const l = curLesson(), x = l.stops.find(y => y.it.key === selKey);
    const det = main.querySelector('#fDet'); det.innerHTML = detail(l, x); det.classList.remove('swap'); void det.offsetWidth; det.classList.add('swap');
    det.querySelectorAll('[data-key]').forEach(b => b.onclick = e => { e.stopPropagation(); startKey(b.dataset.key, b); });
  });
  main.querySelectorAll('[data-lesson-switch]').forEach(el => el.onclick = () => { lessonN = +el.dataset.lessonSwitch; selKey = null; api.A.sfx.tap(); render(); });
  main.querySelectorAll('[data-tab]').forEach(el => el.onclick = () => { songTab = el.dataset.tab; api.A.sfx.tap(); render(); });
  main.querySelectorAll('[data-bag]').forEach(el => el.onclick = () => { bagTab = el.dataset.bag; bagSel = 0; api.A.sfx.tap(); render(); });
  main.querySelectorAll('[data-bsel]').forEach(el => el.onclick = () => { bagSel = +el.dataset.bsel; api.A.sfx.tap(); render(); });
  main.querySelectorAll('[data-ptab]').forEach(el => el.onclick = () => { ptab = el.dataset.ptab; api.A.sfx.tap(); render(); });
  main.querySelectorAll('[data-plesson]').forEach(el => el.onclick = () => { lessonN = +el.dataset.plesson; api.A.sfx.tap(); render(); });
  mountLessonPick(main, api, { current: curLesson().n, onPick: n => { lessonN = n; selKey = null; render(); } });
  main.querySelectorAll('[data-say-w]').forEach(el => el.onclick = e => { e.stopPropagation(); api.A.unlock(); api.A.stopVoice?.(); api.A.say('w:' + el.dataset.sayW); });
  main.querySelectorAll('[data-say-x]').forEach(el => el.onclick = e => { e.stopPropagation(); api.A.unlock(); api.A.stopVoice?.(); el.classList.add('playing'); api.A.say(el.dataset.sayX).then(() => el.classList.remove('playing')); });
  main.querySelectorAll('[data-guide-replay]').forEach(el => el.onclick = () => {
    api.A.unlock(); api.A.sfx.tap();
    const q = new URLSearchParams(location.search); ['reset', 'stop', 'at', 'from', 'tab'].forEach(k => q.delete(k)); q.set('at', 'guide'); q.set('from', 'parents');
    location.href = `${location.pathname}?${q}`;
  });
  main.querySelectorAll('[data-play]').forEach(el => el.onclick = () => {
    const [key, i] = el.dataset.play.split(':'), item = api.PLAN.catalog[key][+i];
    api.A.unlock(); api.A.sfx.tap();
    api.playItem({ ...item, type: 'frame', group: key === 'songs' ? item.group : key === 'chants' ? 'Lesson Chant' : key === 'letterChants' ? 'Letter Sound Chant' : 'Game' }, /song|chant/i.test(key) ? 'song' : 'game');
  });
}
