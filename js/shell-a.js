// Concept A "Today" (v4, 2026-12-08) — refs ① ref1_hello_arjun.jpg + ② ref2_hi_emma.jpg, turned into a landscape tablet app.
// Home = ① left + ② left (hello + one stats card, featured lesson banner with a real illustration, ② streak card, Let's Explore
// tiles, Quiz Time card, bottom tabs). Lessons = ② "Alphabet" page (header + progress, Letter of the Day, the 18 stops as rows).
// Profile = ② right (Great job, streak, stats, badges, recent). Parent dashboard = ① right. White + teal, company art, line icons.
import { lessons, stats, featured, esc, LINE, stopArt } from './shell-common.js';
import { LESSON_GOALS, STOP_GOALS, GOAL_STOPS } from './goals.js';
import { mountReports } from './report.js';
import { mountBg } from './bgpick.js';   // 화면 색 (parent setting)
import { DAY_FLOW, APP_STEPS, FAQ } from './guide.js';
import { newCount, wsHref } from './ws-data.js';
import { lessonButton, todayPill, mountLessonPick, infoFromApi } from './lessonpick.js';

// Worksheets (user 2026-12-09: "홈에 워크시트도 볼수있는 메뉴가 있어야하는데"): the teacher's sheets for this learner → worksheets.html
const WS_IC = '<svg viewBox="0 0 24 24"><path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4M9.5 12h6M9.5 15.5h6"/></svg>';
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-ws]'); if (!t) return; e.preventDefault(); e.stopPropagation(); location.href = wsHref('a'); }, true);

const root = document.getElementById('shell');
const qs = new URLSearchParams(location.search);
let api = null, page = 'home', lessonN = 3, back = 'home', song = 'Alphabet Song', banner = 0, bannerT = null, pending = null, toGuide = false;
const PAGES_TAB = { home: 'home', path: 'path', lessons: 'path', rewards: 'rewards', me: 'me', parents: 'parents' };
// round 3 (user: "학부모가 학습플로우와 학습목표를 알수 있게 … 도와주기 쉬운 ui구조"): a Parents tab and a goal line per stop
// (no goals on the child's home — user: "홈에 학습목표가 들어가면 안되지")
// GOAL_STOPS: the shared goal → stops map (js/goals.js)
const TIPS = ['하루 15~20분, 2~3칸이면 충분해요. 매일 조금씩이 가장 좋아요.', '정답을 바로 알려 주기보다 "다시 들어 볼까?" 하고 기다려 주세요.', '끝난 칸은 언제든 다시 할 수 있어요. 별 3개를 함께 목표로 해 보세요.'];
const BUDDY = { tata: { img: 'assets/img/chars/tata.webp', bg: '#ffe6d3' }, bobo: { img: 'assets/img/chars/bobo.webp', bg: '#dde9ff' }, nunu: { img: 'assets/img/chars/nunu.webp', bg: '#fff1c2' } };
const ICX = {
  ...LINE,
  medal: `<svg viewBox="0 0 24 24"><circle cx="12" cy="14.5" r="5.5"/><path d="M8.5 9.8 6 3.5h4l2 4.5 2-4.5h4l-2.5 6.3"/><path transform="translate(12 14.6) scale(.3) translate(-12 -12.9)" fill="currentColor" stroke="none" d="${(LINE.star.match(/ d="([^"]+)"/) || [])[1] || ''}"/></svg>`,
  crown: '<svg viewBox="0 0 24 24"><path d="M4 18h16l-1.5-9-4.5 4-2-6-2 6-4.5-4z"/><path d="M4 21h16"/></svg>',
  sprout: '<svg viewBox="0 0 24 24"><path d="M12 21v-9"/><path d="M12 12c0-4 3-6 7-6 0 4-3 6-7 6z"/><path d="M12 14c0-3.4-2.6-5-6-5 0 3.4 2.6 5 6 5z"/></svg>',
  gift: '<svg viewBox="0 0 24 24"><rect x="4" y="9" width="16" height="11" rx="2"/><path d="M3 9h18M12 9v11"/><path d="M12 9c-1.5-3.5-5-4-5-1.5S10 9 12 9zM12 9c1.5-3.5 5-4 5-1.5S14 9 12 9z"/></svg>',
  spark: '<svg viewBox="0 0 24 24"><path d="M12 3l1.6 5.4L19 10l-5.4 1.6L12 17l-1.6-5.4L5 10l5.4-1.6z"/><path d="M19 16l.7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7z"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  chev: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
  speaker: '<svg viewBox="0 0 24 24"><path d="M3.5 9.5h3.4L12 5v14l-5.1-4.5H3.5z"/><path d="M15.5 8.8a4.4 4.4 0 0 1 0 6.4"/><path d="M18.2 6.2a8 8 0 0 1 0 11.6"/></svg>',
  lockS: '<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  logout: '<svg viewBox="0 0 24 24"><path d="M14 4h4.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14"/><path d="M10 8l-4 4 4 4M6 12h10"/></svg>',
  swap: '<svg viewBox="0 0 24 24"><path d="M7 7h11l-3-3M17 17H6l3 3"/></svg>',
  help: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.1-2.4 3.7"/><path d="M12 17.2h.01"/></svg>',
  replay: '<svg viewBox="0 0 24 24"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/></svg>',
};
const LOGO = `<div class="logo"><span class="lm"><img src="assets/img/chars/tata.webp" alt=""></span><b>With <em>Family</em></b></div>`;

// ---------------------------------------------------------------- way in: splash + sign in in A's look (ids kept for js/startflow.js)
window.FLOW_SKIN = {
  logo: LOGO,
  splash: ({ LOGO: lg, IC }) => `<div class="fs splash a-splash" data-s="splash">
      <div class="as-art"><span class="ring r1"></span><span class="ring r2"></span><img src="assets/img/chars/classmate-group.webp" alt=""></div>
      <div class="as-txt">${lg}<p class="tag">Learn sounds. Read words. Have fun every day!</p>
        <div class="sp-load"><i id="spBar"></i></div>
        <button class="primary" id="spGo">Get started ${IC.next}</button>
        <small class="fine">POLY · From Phonics to Reading K</small></div>
    </div>`,
  // round 2: ONE centred column like a phone app (ref ②) — a wide art banner on top, the form under it (B and C keep their own layouts)
  login: ({ LOGO: lg, IC }) => `<div class="fs login a-login" data-s="login">
      <div class="al-col">
        <div class="al-banner"><span class="ring r1"></span><span class="ring r2"></span><img src="assets/img/chars/classmate-group.webp" alt=""><div class="al-chip">${lg}</div></div>
        <form class="lg-form" id="lgForm" autocomplete="off">
          <h1>Welcome back!</h1>
          <p class="lsub">Sign in with your POLY parent account.</p>
          <label class="fld"><span>ID</span><span class="inp">${IC.user}<input id="lgId" placeholder="Parent ID" autocomplete="username"></span></label>
          <label class="fld"><span>Password</span><span class="inp">${IC.lock}<input id="lgPw" type="password" placeholder="Password" autocomplete="current-password"><button type="button" class="eye" id="lgEye" aria-label="Show password">${IC.eye}</button></span></label>
          <p class="err" id="lgErr"></p>
          <button class="primary wide" type="submit">Sign in</button>
          <div class="al-alt"><button type="button" class="ghostbtn" id="lgCode">${IC.key}<span>Class code</span></button><button type="button" class="link" id="lgDemo">Just looking? Try it</button></div>
          <div class="code" id="lgCodeBox"><div class="cells">${'<input maxlength="1" inputmode="text">'.repeat(6)}</div><button type="button" class="primary sm" id="lgCodeGo">Go ${IC.next}</button></div>
        </form>
      </div>
    </div>`,
};

// ---------------------------------------------------------------- stage: 1280 × 800 design, scaled like the lesson stage
// phones: portrait → a 430-wide stage (round 5: every page reflows to one column — css/shell-a.css "round 5"), landscape → a 600-high
// stage. Same rule as the lesson stage; tablets / PC keep 1280 × 800.
function fit() {
  const st = root.querySelector('.a-stage'); if (!st) return;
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
    // ?at=guide (start guide, js/startflow.js) → the app opens at home, or back on the Parents guide part after "가이드 다시 보기"
    if (at === 'guide') { toGuide = qs.get('from') === 'parents'; page = toGuide ? 'parents' : 'home'; }
    else if (at && !['splash', 'login', 'who', 'add', 'load'].includes(at)) page = at === 'lessons' ? 'path' : at === 'streak' ? 'me' : at === 'parent' ? 'parents' : at;
    root.innerHTML = `<div class="a-app"><div class="a-stage"><main class="a-main" id="aMain"></main>
      <nav class="a-tabs" id="aTabs">${[['home', 'Home', ICX.home], ['path', 'Lessons', ICX.book], ['rewards', 'Rewards', ICX.gift], ['me', 'Profile', ICX.user], ['parents', 'Parents', a.I.parent]]
        .map(([id, l, ic]) => `<button class="a-tab" data-t="${id}">${ic}<span>${l}</span></button>`).join('')}</nav></div></div>`;
    root.querySelectorAll('.a-tab').forEach(b => b.onclick = () => go(b.dataset.t));
    fit();
  },
  show(opts = {}) {
    if (opts.just) { page = 'path'; lessonN = opts.lessonN || lessonN; pending = opts.just; }
    render();
  },
  go: (p, n) => go(p, n),
};
function go(p, n) {
  api.A.unlock(); api.A.sfx.tap();
  if (p === 'lessons') p = 'path';
  if (p === 'parent') p = 'parents';
  if (!PAGES_TAB[p]) back = page in PAGES_TAB ? page : back;
  page = p; if (n) lessonN = n;
  render();
}

// ---------------------------------------------------------------- data
const learner = () => api.learner?.() || null;
const who = () => learner()?.name || 'friend';
const buddy = () => BUDDY[learner()?.buddy] || BUDDY.tata;
const lessonOf = n => lessons(api).find(l => l.n === n);
const starImg = () => api.ICON?.star || '';
function myBadges() {
  const s = stats(api), ls = lessons(api), l1 = ls.find(l => l.n === 1), l3 = ls.find(l => l.n === 3), d = id => !!api.S.done['L3.' + id];
  return [
    { name: 'Starter', icon: ICX.sprout, tone: 'mint', on: s.stops > 0, how: 'Finish your first step' },
    { name: 'Song Star', icon: ICX.note, tone: 'lav', on: s.songs >= 3 || d('song-abc'), how: 'Sing the Alphabet Song' },
    { name: 'Blender', icon: ICX.spark, tone: 'yel', on: d('line2'), how: 'Blend a · m → am' },
    { name: 'Reader', icon: ICX.book, tone: 'blue', on: d('context') || d('story'), how: 'Read a story' },
    { name: 'Game Pal', icon: ICX.game, tone: 'pink', on: s.games >= 3 || d('g-chest'), how: 'Play 3 games' },
    { name: 'Ss Champion', icon: ICX.crown, tone: 'orange', on: l3 && l3.done === l3.total, how: 'Finish Lesson 3' },
    { name: 'Mm Champion', icon: ICX.medal, tone: 'teal', on: l1 && l1.done === l1.total, how: 'Finish Lesson 1' },
  ];
}
const weekRow = (s, big) => `<div class="a-week${big ? ' big' : ''}">${s.week.map((d, i) => {
  const on = api.S.days.includes(d), today = i === api.todayIdx();
  return `<span class="${on ? 'on' : ''}${today ? ' today' : ''}"><small>${['Mon', 'Tue', 'Wed', 'Thu', 'Fri'][i]}</small><i>${on ? ICX.check : ''}</i></span>`;
}).join('')}</div>`;
const avatar = (cls = '') => `<span class="a-ava ${cls}" style="--bg:${buddy().bg}"><img src="${buddy().img}" alt=""></span>`;

// ---------------------------------------------------------------- render
function render() {
  clearInterval(bannerT);
  const main = root.querySelector('#aMain');
  root.querySelector('.a-app').dataset.page = page; document.body.dataset.page = page;
  root.querySelectorAll('.a-tab').forEach(b => b.classList.toggle('on', b.dataset.t === (PAGES_TAB[page] || '')));
  root.querySelector('#aTabs').classList.toggle('gone', !PAGES_TAB[page]);
  main.innerHTML = (VIEWS[page] || VIEWS.home)();
  main.scrollTop = 0;
  main.querySelectorAll('[data-i]').forEach((el, i) => el.style.setProperty('--i', i));
  main.classList.remove('in'); void main.offsetWidth; main.classList.add('in');
  bind(main);
  AFTER[page]?.(main);
  fit();
}
const head = (title, sub, extra = '') => `<header class="a-head" data-i><button class="a-back" data-go="${back}" aria-label="Back">${ICX.back}</button><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${extra}</header>`;

const VIEWS = {
  home() {
    const s = stats(api), f = featured(api), b = myBadges().filter(x => x.on).length;
    const l3 = lessonOf(3), l2 = lessonOf(2), l1 = lessonOf(1);
    const slides = [
      { n: 3, chip: 'Featured lesson', title: 'Lesson 3 · Ss', sub: 'Meet s, blend s · a · m and read “I am Sam.”', art: 'assets/context/p1.webp', done: l3.done, total: l3.total, tint: '#e8f4ff' },
      { n: 2, chip: 'Keep going', title: 'Lesson 2 · Aa', sub: 'Short a — apple, cat, bag and "I can run."', art: 'assets/img/chars/nunu-book.webp', pic: 'assets/words/apple.webp', done: l2.done, total: l2.total, tint: '#eef7e6' },
      { n: 1, chip: 'Keep going', title: 'Lesson 1 · Mm', sub: 'The /m/ sound — moon, milk, map and mop.', art: 'assets/img/chars/bobo-point.webp', pic: 'assets/words/milk.webp', done: l1.done, total: l1.total, tint: '#fff3e0' },
    ];
    const sl = slides[banner % slides.length];
    const tiles = [
      ['path', 'Lessons', 'Sounds & words', 'mint', `<img class="t1" src="assets/words/sun.webp" alt=""><img class="t2" src="assets/words/sock.webp" alt="">`],
      ['songs', 'Songs', 'Sing along', 'lav', `<img class="th" src="${api.PLAN.catalog.songs[0].thumb}" alt="">`],
      ['games', 'Games', 'Play & practise', 'yel', `<img class="th" src="${api.PLAN.catalog.games[0].thumb}" alt="">`],
      ['stories', 'Stories', 'Read with Sam', 'pink', `<img class="th" src="assets/context/p3.webp" alt="">`],
      ['ws', 'Worksheets', 'From Ms. Kim', 'sky', `<img class="tw" src="assets/img/chars/tata-book.webp" alt=""><span class="tws">${WS_IC}</span>`],
    ];
    const wsN = newCount();
    return `<section class="a-home">
      <header class="a-hello" data-i>${avatar()}<div><h1>Hello, ${esc(who())}!</h1><p>Ready to learn something new?</p></div>
        <div class="a-stats" data-i>
          <span><i class="ic or">${ICX.flame}</i><b>${s.streak}</b><small>Day streak</small></span>
          <span><i class="ic st"><img src="${starImg()}" alt=""></i><b>${s.stars}</b><small>Stars</small></span>
          <span><i class="ic pu">${ICX.medal}</i><b>${b}</b><small>Badges</small></span>
        </div></header>
      <div class="a-grid">
        <article class="a-feat" data-i style="--tint:${sl.tint}" data-n="${sl.n}">
          <div class="af-art">${sl.pic ? `<img class="af-char" src="${sl.art}" alt=""><img class="af-pic" src="${sl.pic}" alt="">` : `<img class="af-scene" src="${sl.art}" alt="">`}</div>
          <div class="af-txt"><span class="a-chip">${sl.chip}</span><h2>${sl.title}</h2><p>${sl.sub}</p>
            <div class="af-prog"><span class="a-bar"><i style="width:${Math.round(100 * sl.done / sl.total)}%"></i></span><small>${sl.done} / ${sl.total}</small></div>
            <button class="a-cta" data-lesson="${sl.n}">${sl.done ? 'Continue Learning' : 'Start Learning'} ${ICX.next}</button></div>
          <div class="af-dots">${slides.map((x, i) => `<i class="${i === banner % slides.length ? 'on' : ''}" data-slide="${i}"></i>`).join('')}</div>
        </article>
        <article class="a-streak" data-i>
          <div class="ak-top"><i class="ic or big">${ICX.flame}</i><b>${s.streak}</b><span>day streak<small>this week</small></span></div>
          ${weekRow(s)}
          <button class="ak-foot" data-go="me">${s.streak ? "You're on fire! Keep going" : 'Start a streak today'} ${ICX.chev}</button>
        </article>
        <section class="a-explore" data-i>
          <h3>Let's Explore</h3>
          <div class="a-tiles">${tiles.map(([id, a, b2, tone, art]) => `<button class="a-tile t-${tone}" ${id === 'ws' ? 'data-ws' : `data-go="${id}"`}><span class="tart">${art}</span>${id === 'ws' && wsN ? `<i class="a-wsn">${wsN} new</i>` : ''}<b>${a}</b><small>${b2}</small><i class="go">${ICX.chev}</i></button>`).join('')}</div>
        </section>
        <article class="a-quiz" data-i data-stop="review">
          <div><span class="qi">${ICX.star}</span><b>Quiz Time</b><p>Play the review and win stars!</p><span class="a-mini-cta">Let's go ${ICX.next}</span></div>
          <img src="assets/img/chars/nunu-jump.webp" alt="">
        </article>
      </div>
    </section>`;
  },
  path() {
    const ls = lessons(api), l = ls.find(x => x.n === lessonN && x.open) || ls.find(x => x.n === 3);
    const pct = Math.round(100 * l.done / l.total), word = { 1: 'mop', 2: 'apple', 3: 'sun' }[l.n] || 'sun';
    const rows = l.stops.map((x, i) => {
      const n = x.it.n, h = '';
      const parts = (n.parts || []).length, sub = `${esc(n.sec || '')} · ${parts} ${parts === 1 ? 'part' : 'parts'}`;
      const end = x.st === 'done' ? `<span class="rs">${[0, 1, 2].map(k => `<i class="${k < x.stars ? 'on' : ''}" style="--k:${k}"></i>`).join('')}</span><span class="re ok">${ICX.check}</span>`
        : x.st === 'cur' ? `<span class="re go">${ICX.play}</span>` : `<span class="re lk">${ICX.lockS}</span>`;
      const g = l.n !== 1 && STOP_GOALS[n.id] ? `<em class="rg">${STOP_GOALS[n.id].goal}</em>` : '';
      return `${h}<button class="a-row is-${x.st}" data-row="${i}" data-key="${x.it.key}"><img class="rt" src="${stopArt(n)}" alt=""><span class="rn"><b>${esc(n.name)}</b><small>${sub}</small>${g}</span>${end}</button>`;
    }).join('');
    return `<section class="a-path">
      <aside class="ap-left">
        <header class="ap-head" data-i><span class="ap-icon"><b>${l.up}${l.letter}</b></span><div><h1>Lesson ${l.n} · ${l.up}${l.letter}</h1><p>${{ 3: 'Sounds, words and reading with S', 2: 'Short a, words and reading with A' }[l.n] || 'Sounds and words with M'}</p></div></header>
        <div class="ap-prog" data-i><span class="a-bar"><i style="width:${pct}%"></i></span><b>${l.done} / ${l.total}</b></div>
        <article class="a-lotd" data-i><small>Letter of the Day</small>
          <div class="lo-art"><span class="lo-l"><b>${l.up}</b><b class="lo">${l.letter}</b></span><img src="assets/words/${word}.webp" alt=""></div>
          <div class="lo-foot"><span><em>${l.letter}</em> is for ${word}</span><button class="a-play" data-say="${l.letter}|${word}" aria-label="Play">${ICX.play}</button></div>
        </article>
        <div class="ap-chips ap-lp" data-i>${lessonButton(l.n, { info: infoFromApi(api) })}${todayPill()}</div>
        ${l.cur ? `<button class="ap-next" data-i data-row="${l.stops.indexOf(l.cur)}"><img src="${stopArt(l.cur.it.n)}" alt=""><span><small>Up next</small><b>${esc(l.cur.it.n.name)}</b></span><span class="a-cta">Start ${ICX.play}</span></button>` : ''}
      </aside>
      <div class="ap-list" id="apList">${rows}</div>
    </section>`;
  },
  songs() {
    const c = api.PLAN.catalog, groups = ['Alphabet Song', 'Dance with ABC', 'Letter Chants', 'Lesson Chants'];
    let list;
    if (song === 'Letter Chants') list = c.letterChants.map((x, i) => ({ x, key: 'letterChants', i, label: x.label.replace('-', ' · ') }));
    else if (song === 'Lesson Chants') list = c.chants.map((x, i) => ({ x, key: 'chants', i, label: x.label.replace(/^Lesson \d · /, '') }));
    else list = c.songs.map((x, i) => ({ x, key: 'songs', i, label: x.label })).filter(o => o.x.group === song);
    return `<section class="a-sub">${head('Songs & Chants', 'Sing along with the videos.', `<div class="a-fchips">${groups.map(g => `<button class="${g === song ? 'on' : ''}" data-song="${g}">${g}</button>`).join('')}</div>`)}
      <div class="a-cards">${list.map(o => `<button class="a-card" data-i data-play="${o.key}:${o.i}"><span class="th"><img src="${o.x.thumb}" alt="" loading="lazy"><i>${ICX.play}</i></span><b>${esc(o.label)}</b></button>`).join('')}</div></section>`;
  },
  games() {
    const c = api.PLAN.catalog;
    const sec = (t, key) => `<h3 class="a-h3" data-i>${t}</h3><div class="a-cards">${c[key].map((x, i) => `<button class="a-card" data-i data-play="${key}:${i}"><span class="th"><img src="${x.thumb}" alt="" loading="lazy"><i>${ICX.play}</i></span><b>${esc(x.label)}</b></button>`).join('')}</div>`;
    return `<section class="a-sub">${head('Phonics Games', 'Play with the sounds you learned.')}${sec('Our games', 'games')}${sec('Picture games', 'pictureGames')}${sec('G-Learning', 'glearning')}</section>`;
  },
  stories() {
    const l = lessonOf(3), l2 = lessonOf(2), pick = ['context', 'story', 'fluency'];
    const cards = pick.map(id => l.stops.find(x => x.it.n.id === id)).concat((l2?.open ? ['a-ican'] : []).map(id => l2.stops.find(x => x.it.n.id === id))).filter(Boolean);
    const blurb = { context: 'I am Sam. Sam can run. Can Sam run?', story: 'I can see a ball, a bone, a bowl … and Sam!', fluency: 'Read four sentences with the words lighting up.',
      'a-ican': 'Lesson 2 · I can run. I can swing. I am happy.' };
    return `<section class="a-sub">${head('Stories', 'Read along with Sam.')}
      <div class="a-stories">${cards.map(x => `<button class="a-story is-${x.st}" data-i data-row-key="${x.it.key}"><span class="sa"><img src="${stopArt(x.it.n)}" alt=""></span><span class="sb"><b>${esc(x.it.n.name)}</b><small>${blurb[x.it.n.id]}</small>
        <span class="a-mini-cta">${x.st === 'lock' ? ICX.lockS + ' Locked' : x.st === 'done' ? 'Read again' : 'Read now'} ${x.st === 'lock' ? '' : ICX.next}</span></span></button>`).join('')}</div></section>`;
  },
  rewards() {
    const s = stats(api), bs = myBadges(), on = bs.filter(b => b.on).length;
    return `<section class="a-rewards">
      <header class="a-ttl" data-i><h1>Rewards</h1><p>Finish steps to collect stars and badges.</p></header>
      <div class="ar-top">
        <article class="ar-stars" data-i><img src="${starImg()}" alt=""><div><b>${s.stars}</b><small>stars collected</small></div><span class="a-bar"><i style="width:${Math.min(100, Math.round(100 * (s.stars % 15) / 15))}%"></i></span><p>${15 - (s.stars % 15)} more stars to the next surprise</p></article>
        <article class="ar-count" data-i><i class="ic pu big">${ICX.medal}</i><div><b>${on} / ${bs.length}</b><small>badges</small></div></article>
      </div>
      <div class="ar-badges">${bs.map(b => `<div class="a-badge t-${b.tone}${b.on ? ' on' : ''}" data-i><span class="bc">${b.on ? b.icon : ICX.lockS}</span><span class="bt"><b>${b.name}</b><small>${b.on ? 'Earned' : b.how}</small></span></div>`).join('')}</div>
    </section>`;
  },
  me() {
    const s = stats(api), bs = myBadges(), l3 = lessonOf(3);
    const recent = l3.stops.filter(x => x.st === 'done').slice(-3).reverse();
    return `<section class="a-me">
      <header class="am-hello" data-i><div><h1>Great job, ${esc(who())}! <i class="sp">${ICX.spark}</i></h1><p>Keep learning and earn amazing rewards.</p>
        <div class="am-acts"><button class="a-ghost" data-act="switch">${ICX.swap}Switch learner</button><button class="a-ghost" data-go="parents">${api.I.parent}For parents</button></div></div>${avatar('big')}</header>
      <div class="am-grid">
        <article class="a-streak" data-i><div class="ak-top"><i class="ic or big">${ICX.flame}</i><b>${s.streak}</b><span>day streak<small>this week</small></span></div>${weekRow(s, true)}</article>
        <div class="am-stats" data-i>
          <span><img src="${starImg()}" alt=""><small>Stars</small><b>${s.stars}</b></span>
          <span><i class="ic mint">${ICX.book}</i><small>Lessons</small><b>${s.stops}</b></span>
          <span><i class="ic lav">${ICX.game}</i><small>Games</small><b>${s.games}</b></span>
        </div>
        <section class="am-badges" data-i><h3>Badges <button class="a-link" data-go="rewards">View all ${ICX.chev}</button></h3>
          <div>${bs.slice(0, 5).map(b => `<span class="a-medal t-${b.tone}${b.on ? ' on' : ''}"><i>${b.on ? b.icon : ICX.lockS}</i><small>${b.name}</small></span>`).join('')}</div></section>
        <section class="am-recent" data-i><h3>Recent achievements</h3>
          ${recent.length ? recent.map(x => `<div class="am-rec"><img src="${stopArt(x.it.n)}" alt=""><span><b>${esc(x.it.n.name)}</b><small>Lesson 3 · ${x.stars} ${x.stars === 1 ? 'star' : 'stars'}</small></span><span class="rs">${[0, 1, 2].map(k => `<i class="${k < x.stars ? 'on' : ''}"></i>`).join('')}</span></div>`).join('') : '<p class="am-none">Finish a step and it shows up here.</p>'}
        </section>
      </div>
    </section>`;
  },
  parents() {
    const ls = lessons(api), l = ls.find(x => x.n === lessonN && x.open) || lessonOf(3), G = LESSON_GOALS[l.n] || LESSON_GOALS[3];
    const s = stats(api), bs = myBadges(), pct = Math.round(100 * l.done / l.total), C = 2 * Math.PI * 46;
    const doneId = id => !!api.S.done[`L${l.n}.${id}`];
    const map = GOAL_STOPS[l.n] || [];
    const goals = G.goals.map((g, i) => {
      const ids = map[i] || [], d = ids.filter(doneId).length, all = ids.length && d === ids.length;
      return `<li class="${all ? 'ok' : d ? 'half' : ''}"><span class="gk">${all ? ICX.check : ids.length ? `${d}/${ids.length}` : ''}</span><span><b>${g.t}</b><small>${g.d}</small></span></li>`;
    }).join('');
    // the flow: every stop by Lesson Plan section, its state and its goal; tap = start
    let sec = null;
    const flow = l.stops.map(x => {
      const n = x.it.n, head = n.sec !== sec ? (sec = n.sec, `<h5>${esc(n.sec)}</h5>`) : '';
      const g = l.n !== 1 ? STOP_GOALS[n.id]?.goal || '' : '';
      return `${head}<button class="pf-row is-${x.st}" data-row-key="${x.it.key}"><span class="pf-st">${x.st === 'done' ? ICX.check : x.st === 'cur' ? ICX.play : ICX.lockS}</span><span class="pf-tx"><b>${esc(n.name)}</b>${g ? `<small>${g}</small>` : ''}</span>${x.st === 'done' ? `<span class="rs">${[0, 1, 2].map(k => `<i class="${k < x.stars ? 'on' : ''}"></i>`).join('')}</span>` : ''}</button>`;
    }).join('');
    const cur = l.cur || l.stops[l.stops.length - 1], cg = l.n !== 1 ? STOP_GOALS[cur.it.n.id] : null;
    const today = api.todayIdx(), week = (G.week || []).map((w, i) => `<li class="${i === today ? 'today' : ''}"><b>${w.split(' · ')[0]}</b><span>${w.split(' · ').slice(1).join(' · ')}</span></li>`).join('');
    const weak = (api.S.weak || []).filter(w => /^[a-z]+$/.test(w));
    const per = s.week.map((d, i) => api.S.days.includes(d) ? 8 + ((i * 7 + s.stops * 3) % 14) : 0), tot = per.reduce((a, b) => a + b, 0) || s.stops * 6, max = Math.max(20, ...per);
    const recent = l.stops.filter(x => x.st === 'done').slice(-3).reverse();
    return `<section class="a-sub a-parents">
      <header class="a-head pp-head" data-i><button class="a-back pp-close" data-go="home" aria-label="Close">${api.I.close}</button><span class="pp-ic">${api.I.parent}</span><div><h1>For parents</h1><p>${esc(who())} · 이번 레슨의 목표와 순서, 집에서 도와주는 방법</p></div>
        <button class="a-ghost pp-gbtn" data-guide-jump>${ICX.help}<span>사용 가이드</span></button>
        <div class="a-fchips a-lp">${lessonButton(l.n, { info: infoFromApi(api) })}</div></header>
      <div class="pp-report" data-i data-rp></div>
      <div class="pp-bg" data-i data-bgp-ui></div>
      <div class="pp-row1">
        <article class="pp-goal" data-i><small class="pp-k">이번 레슨의 목표</small><h2>${G.title}</h2><p>${G.summary}</p><ol class="pp-goals">${goals}</ol></article>
        <article class="pp-prog" data-i><small class="pp-k">진도</small>
          <div class="pd-ring"><svg viewBox="0 0 104 104"><circle cx="52" cy="52" r="46" class="bg"/><circle cx="52" cy="52" r="46" class="fg" style="stroke-dasharray:${C};stroke-dashoffset:${C * (1 - pct / 100)}"/></svg><b>${pct}%</b></div>
          <p><b>${l.done} / ${l.total}</b> 칸 · 별 <b>${s.stars}</b>개 · 이번 주 <b>${s.streak}</b>일</p>
          <p class="pp-time">${ICX.clock} 이번 주 약 ${Math.floor(tot / 60) ? Math.floor(tot / 60) + '시간 ' : ''}${tot % 60}분 <small>(끝낸 칸으로 어림)</small></p></article>
        <article class="pp-help" data-i><small class="pp-k">지금 도와주기 · ${esc(cur.it.n.name)}</small>
          ${cg ? `<p class="pp-now"><b>목표</b> ${cg.goal}</p><p class="pp-how">${cg.how}</p>` : ''}
          <ul>${TIPS.map(t => `<li>${t}</li>`).join('')}</ul>
          <button class="a-cta sm" data-row-key="${cur.it.key}">${cur.st === 'done' ? '다시 하기' : '이 칸 시작'} ${ICX.play}</button></article>
      </div>
      <div class="pp-row2">
        <article class="pp-flow" data-i><small class="pp-k">학습 순서 <em>Lesson Plan 순서대로 · 누르면 시작</em></small><div class="pf-list">${flow}</div></article>
        <div class="pp-side">
          ${week ? `<article class="pp-week" data-i><small class="pp-k">이번 주 계획</small><ol>${week}</ol></article>` : ''}
          <article class="pp-words" data-i><small class="pp-k">낱말 · 문장 <em>누르면 소리</em></small>
            <div class="pw">${G.words.map(w => `<button data-say-w="${w}">${w === 'sam' ? 'Sam' : w}</button>`).join('')}</div>
            <div class="ps">${G.sentences.map(x => `<button data-say-x="${x.key}">${ICX.speaker}${x.text}</button>`).join('')}</div>
            ${weak.length ? `<p class="pp-weak"><b>다시 볼 낱말</b> ${weak.map(w => `<button data-say-w="${w}">${w}</button>`).join('')}</p>` : ''}</article>
        </div>
      </div>
      <div class="pd-grid pp-dash">
        <article class="pd-week" data-i><h3>Weekly overview</h3><div class="pd-bars">${per.map((m, i) => `<span><em>${m ? m + 'm' : ''}</em><i style="height:${Math.round(100 * m / max)}%" class="${i === today ? 'today' : ''}"></i><small>${['Mon', 'Tue', 'Wed', 'Thu', 'Fri'][i]}</small></span>`).join('')}</div></article>
        <article class="pd-recent" data-i><h3>Recent activity</h3>${recent.length ? recent.map(x => `<div class="am-rec"><img src="${stopArt(x.it.n)}" alt=""><span><b>${esc(x.it.n.name)}</b><small>Lesson ${x.it.L.n}</small></span><span class="rs">${[0, 1, 2].map(k => `<i class="${k < x.stars ? 'on' : ''}"></i>`).join('')}</span></div>`).join('') : '<p class="am-none">Nothing yet this week.</p>'}</article>
        <article class="pd-ach" data-i><h3>Achievements</h3><div>${bs.map(b => `<span class="a-medal t-${b.tone}${b.on ? ' on' : ''}"><i>${b.on ? b.icon : ICX.lockS}</i><small>${b.name}</small></span>`).join('')}</div></article>
      </div>
      ${guidePart()}</section>`;
  },
};

// round 5 (user: "학부모들이 어떻게 가이드해서 아이들 학습과 chant와 게임 이어지게 앱 이용가이드가 있어야하지 않아? 파닉스 프렌즈 처럼"):
// the "사용 가이드" part of the Parents tab — one stop's flow drawn as A's pastel tiles (learn → chant → check → game), how to use the
// app, FAQ (accordion), and "가이드 다시 보기" (replays the start guide: ?at=guide&from=parents, back here afterwards). Text: js/guide.js.
const FLOW_TONE = { learn: 'mint', chant: 'pink', check: 'yel', game: 'lav' };
function guidePart() {
  const flow = DAY_FLOW.map((f, i) => `${i ? `<li class="pg-ar" aria-hidden="true">${ICX.chev}</li>` : ''}<li class="pg-node t-${FLOW_TONE[f.k] || 'mint'}"><span class="pg-n">${i + 1}</span><b class="pg-fi">${ICX[f.icon] || ICX.star}</b><span class="pg-tx"><b>${f.t}</b><small>${f.d}</small></span></li>`).join('');
  return `<section class="pp-guide" id="ppGuide">
        <header class="pg-head" data-i><span class="pg-ic">${ICX.help}</span><div><h2>사용 가이드</h2><p>본학습에서 챈트, 확인, 게임까지 — 앱이 이렇게 이어지고, 옆에서 이렇게 도와주면 돼요.</p></div>
          <button class="a-cta sm pg-replay" data-guide-replay>${ICX.replay}<span>가이드 다시 보기</span></button></header>
        <article class="pg-day" data-i><small class="pp-k">한 칸의 흐름 <em>화면이 알아서 다음 단계로 데려가요</em></small>
          <ol class="pg-flow">${flow}</ol>
          <p class="pg-note">${ICX.clock}<span>하루 3~4칸, 15분 안팎 · 노래와 게임은 칸을 마친 뒤 Home의 Songs · Games에서 자유롭게</span></p></article>
        <div class="pg-cols">
          <article class="pg-steps" data-i><small class="pp-k">처음 쓰는 법</small><ol>${APP_STEPS.map((x, i) => `<li><span class="pg-sn">${i + 1}</span><span><b>${x.t}</b><small>${x.d}</small></span></li>`).join('')}</ol></article>
          <article class="pg-faq" data-i><small class="pp-k">자주 묻는 질문</small>${FAQ.map((x, i) => `<details class="pg-q" name="a-faq"${i ? '' : ' open'}><summary><span>${x.q}</span><i>${ICX.chev}</i></summary><p>${x.a}</p></details>`).join('')}</article>
        </div>
      </section>`;
}

// ---------------------------------------------------------------- after render
const AFTER = {
  parents(main) {
    mountReports(main, api, (lessons(api).find(x => x.n === lessonN && x.open) || { n: 3 }).n, { switch: false });
    mountBg(main, 'a', { tap: () => api.A.sfx.tap() });
    if (!toGuide) return; toGuide = false;
    requestAnimationFrame(() => main.querySelector('#ppGuide')?.scrollIntoView({ block: 'start' }));
  },
  home(main) {
    bannerT = setInterval(() => { if (page !== 'home' || document.body.dataset.screen !== 'shell') return; banner++; swapBanner(main); }, 6000);
  },
  path(main) {
    const list = main.querySelector('#apList');
    const cur = list.querySelector('.a-row.is-cur');
    if (pending) {
      const row = list.querySelector(`.a-row[data-key="${pending}"]`); pending = null;
      if (row) {
        row.scrollIntoView({ block: 'center' });
        row.classList.add('just');
        api.A.sfx.star?.(0);
        if (cur && cur !== row) setTimeout(() => { cur.classList.add('opening'); api.A.sfx.pop(); setTimeout(() => cur.scrollIntoView({ block: 'center', behavior: 'smooth' }), 500); }, 1300);
      }
    } else if (cur && !document.body.classList.contains('phone-portrait')) cur.scrollIntoView({ block: 'center' });
  },
};
function swapBanner(main) {
  const old = main.querySelector('.a-feat'); if (!old) return;
  const tmp = document.createElement('div'); tmp.innerHTML = VIEWS.home();
  const nu = tmp.querySelector('.a-feat'); nu.classList.add('swap');
  old.replaceWith(nu); bind(nu.parentElement);
}

// ---------------------------------------------------------------- actions
function startStop(id, n = 3) {
  const it = api.items().find(x => x.kind === 'node' && x.L.n === n && x.n.id === id);
  if (!it) return;
  const st = api.statesOf(api.items())[api.items().indexOf(it)];
  api.A.unlock();
  if (st === 'lock') { go('path', n); return; }
  api.A.sfx.tap(); api.startLesson(it);
}
function bind(main) {
  main.querySelectorAll('[data-go]').forEach(el => el.onclick = e => { e.stopPropagation(); go(el.dataset.go); });
  main.querySelectorAll('[data-lesson]').forEach(el => el.onclick = e => { e.stopPropagation(); lessonN = +el.dataset.lesson; go('path', lessonN); });
  main.querySelectorAll('.a-feat').forEach(el => el.onclick = () => { lessonN = +el.dataset.n; go('path', lessonN); });
  main.querySelectorAll('[data-slide]').forEach(el => el.onclick = e => { e.stopPropagation(); banner = +el.dataset.slide; swapBanner(main); });
  main.querySelectorAll('[data-lesson-switch]').forEach(el => el.onclick = () => { lessonN = +el.dataset.lessonSwitch; api.A.sfx.tap(); render(); });
  main.querySelectorAll('[data-song]').forEach(el => el.onclick = () => { song = el.dataset.song; api.A.sfx.tap(); render(); });
  main.querySelectorAll('[data-stop]').forEach(el => el.onclick = () => startStop(el.dataset.stop, 3));
  main.querySelectorAll('[data-say]').forEach(el => el.onclick = e => { e.stopPropagation(); const [c, w] = el.dataset.say.split('|'); api.A.unlock(); el.classList.add('playing'); api.A.seq(['s:' + c, 0.15, 's:' + c, 0.2, 'w:' + w]).then(() => el.classList.remove('playing')); });
  main.querySelectorAll('[data-act="switch"]').forEach(el => el.onclick = () => { api.A.unlock(); api.A.sfx.tap(); api.switchLearner?.(); });
  main.querySelectorAll('.a-row, .ap-next').forEach(el => el.onclick = () => {
    const l = lessons(api).find(x => x.n === lessonN) || lessonOf(3), x = l.stops[+el.dataset.row];
    if (x.st === 'lock') { api.A.unlock(); api.A.sfx.locked?.(); el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope'); return; }
    api.A.unlock(); api.A.sfx.tap(); el.classList.add('press'); api.startLesson(x.it);
  });
  main.querySelectorAll('[data-say-w]').forEach(el => el.onclick = e => { e.stopPropagation(); api.A.unlock(); api.A.stopVoice?.(); api.A.say('w:' + el.dataset.sayW); });
  main.querySelectorAll('[data-say-x]').forEach(el => el.onclick = e => { e.stopPropagation(); api.A.unlock(); api.A.stopVoice?.(); el.classList.add('playing'); api.A.say(el.dataset.sayX).then(() => el.classList.remove('playing')); });
  main.querySelectorAll('[data-plesson]').forEach(el => el.onclick = () => { lessonN = +el.dataset.plesson; api.A.sfx.tap(); render(); });
  mountLessonPick(main, api, { current: lessonN, onPick: n => { lessonN = n; render(); } });
  main.querySelectorAll('[data-guide-jump]').forEach(el => el.onclick = () => { api.A.unlock(); api.A.sfx.tap(); main.querySelector('#ppGuide')?.scrollIntoView({ block: 'start', behavior: 'smooth' }); });
  main.querySelectorAll('[data-guide-replay]').forEach(el => el.onclick = () => {
    api.A.unlock(); api.A.sfx.tap();
    const q = new URLSearchParams(location.search); ['reset', 'stop', 'at', 'from'].forEach(k => q.delete(k)); q.set('at', 'guide'); q.set('from', 'parents');
    location.href = `${location.pathname}?${q}`;
  });
  main.querySelectorAll('[data-row-key]').forEach(el => el.onclick = () => {
    const x = lessons(api).flatMap(l => l.stops).find(y => y.it.key === el.dataset.rowKey); if (!x) return;
    if (x.st === 'lock') { api.A.unlock(); api.A.sfx.locked?.(); return; }
    api.A.unlock(); api.A.sfx.tap(); api.startLesson(x.it);
  });
  main.querySelectorAll('[data-play]').forEach(el => el.onclick = () => {
    const [key, i] = el.dataset.play.split(':'), item = api.PLAN.catalog[key][+i];
    api.A.unlock(); api.A.sfx.tap();
    api.playItem({ ...item, type: 'frame', group: key === 'songs' ? item.group : key === 'chants' ? 'Lesson Chant' : key === 'letterChants' ? 'Letter Sound Chant' : 'Game' }, /song|chant/i.test(key) ? 'song' : 'game');
  });
}
