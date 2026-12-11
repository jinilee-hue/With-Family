// Concept D — "Cards" (2026-12-08 round 6: the Phonics Friends A "Character Cards" design applied to With Family).
// A grey page with a white rounded canvas; tall gradient cards with a picture (or a framed video still + a friend) popping out of
// the top; the home is the PF A carousel — filter chips, the row of cards (the focused one left, the rest leaning in), "05 / 18"
// counter, today's three cards, Prev / Next; tapping a card grows it into a detail (big card left, the stop's parts + START right).
// All steps = an overview grid, Songs = a carousel of songs and chants, Me = the learner card, Parents = PF A's parent center
// (a centred white panel with tabs over the blurred home). Company art only, line icons, child text English, parent text Korean.
import { lessons, stats, badges, featured, esc, LINE, stopArt } from './shell-common.js';
import { LESSON_GOALS, STOP_GOALS, GOAL_STOPS } from './goals.js';
import { mountReports, RI } from './report.js';
import { mountBg } from './bgpick.js';   // 화면 색 (parent setting)
import { rewardsInit, mountRewards, mountPromiseParent, rewardState, RW } from './rewards.js';   // 낱말 스티커북 + 가족 약속 (user 2026-12-10)
import { DAY_FLOW, APP_STEPS, FAQ } from './guide.js';
import { newCount, wsHref } from './ws-data.js';
import { lessonButton, mountLessonPick, infoFromApi } from './lessonpick.js';
// Worksheets (user 2026-12-09: "홈에 워크시트도 볼수있는 메뉴가 있어야하는데"): the teacher's sheets for this learner → worksheets.html
const WS_IC = '<svg viewBox="0 0 24 24"><path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4M9.5 12h6M9.5 15.5h6"/></svg>';
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-ws]'); if (!t) return; e.preventDefault(); e.stopPropagation(); location.href = wsHref('d'); }, true);
const wsBadge = () => { const n = newCount(); return n ? `<i class="ws-n">${n}</i>` : ''; };

const root = document.getElementById('shell');
const wait = ms => new Promise(r => setTimeout(r, ms));
const EASE = 'cubic-bezier(.2, .8, .2, 1)';
const svg = d => `<svg viewBox="0 0 24 24">${d}</svg>`;
const IC = {
  skipd: '<svg viewBox="0 0 24 24"><path d="M5 6l7 6-7 6zM13 6l7 6-7 6z"/></svg>',
  ...LINE,
  left: svg('<path d="M14.5 5.5 8 12l6.5 6.5"/>'), right: svg('<path d="M9.5 5.5 16 12l-6.5 6.5"/>'),
  back: svg('<path d="M19 12H5.5M11 5.5 4.5 12l6.5 6.5"/>'), x: svg('<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>'),
  dots: svg('<circle cx="7" cy="7" r="1.6"/><circle cx="17" cy="7" r="1.6"/><circle cx="7" cy="17" r="1.6"/><circle cx="17" cy="17" r="1.6"/>'),
  all: svg('<rect x="4" y="4" width="6.6" height="6.6" rx="1.8"/><rect x="13.4" y="4" width="6.6" height="6.6" rx="1.8"/><rect x="4" y="13.4" width="6.6" height="6.6" rx="1.8"/><rect x="13.4" y="13.4" width="6.6" height="6.6" rx="1.8"/>'),
  grid: svg('<rect x="3.5" y="4" width="5" height="7" rx="1.4"/><rect x="9.5" y="4" width="5" height="7" rx="1.4"/><rect x="15.5" y="4" width="5" height="7" rx="1.4"/><rect x="3.5" y="13" width="5" height="7" rx="1.4"/><rect x="9.5" y="13" width="5" height="7" rx="1.4"/><rect x="15.5" y="13" width="5" height="7" rx="1.4"/>'),
  ear: svg('<path d="M6.8 9.4a5.2 5.2 0 0 1 10.4 0c0 3.2-3.2 4-3.2 7.2a3 3 0 0 1-5.6 1.4"/><path d="M9.8 9.6a2.2 2.2 0 0 1 4.4 0c0 1.4-1.2 1.8-1.6 2.8"/>'),
  clock: svg('<circle cx="12" cy="12.4" r="8.2"/><path d="M12 8v4.4l2.8 1.8"/>'),
  layers: svg('<rect x="4" y="9" width="11" height="11" rx="2.4"/><path d="M8.6 9V6.4A2.4 2.4 0 0 1 11 4h6.6A2.4 2.4 0 0 1 20 6.4V13a2.4 2.4 0 0 1-2.4 2.4H15"/>'),
  help: svg('<circle cx="12" cy="12" r="8.6"/><path d="M9.6 9.6a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.6"/><path d="M12 17.2h.01"/>'),
  chev: svg('<path d="M6 9.5l6 6 6-6"/>'),
  bulb: svg('<path d="M9.4 17.6h5.2M10.2 20.6h3.6"/><path d="M12 3.6a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2v1.2h5.2v-1.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3.6z"/>'),
  target: svg('<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="12" r="4.4"/><circle cx="12" cy="12" r=".8"/>'),
  list: svg('<path d="M9.5 6.5h10M9.5 12h10M9.5 17.5h10"/><path d="M4.8 6.5h.01M4.8 12h.01M4.8 17.5h.01"/>'),
  swap: svg('<path d="M7 7.5h12M15.5 4 19 7.5 15.5 11M17 16.5H5M8.5 13 5 16.5 8.5 20"/>'),
  out: svg('<path d="M10.5 4.5h-4A2.5 2.5 0 0 0 4 7v10a2.5 2.5 0 0 0 2.5 2.5h4"/><path d="M9.5 12h10.5M16.5 8l4 4-4 4"/>'),
  login: svg('<path d="M13.5 4.5h4A2.5 2.5 0 0 1 20 7v10a2.5 2.5 0 0 1-2.5 2.5h-4"/><path d="M4 12h11M11 8l4 4-4 4"/>'),
  eye: svg('<path d="M2.8 12s3.4-6.2 9.2-6.2 9.2 6.2 9.2 6.2-3.4 6.2-9.2 6.2S2.8 12 2.8 12z"/><circle cx="12" cy="12" r="2.8"/>'),
  key: svg('<circle cx="8" cy="12" r="3.6"/><path d="M11.6 12H21M17.5 12v3.2M20 12v2.4"/>'),
  kakao: '<svg viewBox="0 0 24 24" class="fill"><path d="M12 4C6.9 4 2.8 7.2 2.8 11.2c0 2.6 1.7 4.8 4.3 6.1l-1 3.6c-.1.4.3.7.6.5l4.3-2.9c.3 0 .7.1 1 .1 5.1 0 9.2-3.2 9.2-7.2S17.1 4 12 4z"/></svg>',
  apple: '<svg viewBox="0 0 24 24" class="fill"><path d="M16.4 12.7c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.2-2.8.8-3.5.8-.7 0-1.8-.8-3-.8-1.6 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.2.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7c1.3 0 2-1.1 2.8-2.3.9-1.3 1.2-2.5 1.3-2.6-.1 0-2.5-1-2.5-3.6zM14.1 5.9c.6-.8 1.1-1.8 1-2.9-.9 0-2.1.6-2.7 1.4-.6.7-1.1 1.7-1 2.8 1 .1 2.1-.5 2.7-1.3z"/></svg>',
  parent: svg('<circle cx="8.5" cy="7" r="3"/><circle cx="16.5" cy="10" r="2.3"/><path d="M3 19.5c.6-3.5 2.8-5.5 5.5-5.5s4.9 2 5.5 5.5M13.5 19.5c.3-2.4 1.5-3.8 3-3.8s2.7 1.4 3 3.8"/>'),
  pen: svg('<path d="M4.5 19.5l1-4.2L15.8 5a2 2 0 0 1 2.9 0l.3.3a2 2 0 0 1 0 2.9L8.7 18.5z"/><path d="M13.6 7.2l3.2 3.2"/>'),
  replay: svg('<path d="M4.6 12a7.4 7.4 0 1 0 2.2-5.3"/><path d="M4.4 4.2v4.4h4.4"/>'),
  speaker: svg('<path d="M4.5 9.5h3.2L12 6v12l-4.3-3.5H4.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.6a7.6 7.6 0 0 1 0 10.8"/>'),
};
const CH = n => `assets/img/chars/${n}.webp`;
/** each learner's card takes the complement of their friend's colour so the friend pops off it (PF A) */
const BUD = {
  bobo: { name: 'Bobo', jump: CH('bobo-jump'), c: 'var(--kid-bobo)' },
  tata: { name: 'Tata', jump: CH('tata-jump'), c: 'var(--kid-tata)' },
  nunu: { name: 'Nunu', jump: CH('nunu-jump'), c: 'var(--kid-nunu)' },
};
const bud = l => BUD[l?.buddy] || BUD.tata;
/** card colour per kind of stop (learning stops take turns through four colours so the row stays lively) */
const KCOL = { song: 'var(--k-song)', chant: 'var(--k-chant)', story: 'var(--k-story)', review: 'var(--k-review)', game: 'var(--k-game)', chest: 'var(--k-game)', mf: 'var(--k-mf)' };
const LCOL = ['var(--k-learn1)', 'var(--k-learn2)', 'var(--k-learn3)', 'var(--k-learn4)'];
/** the friend who peeks out from behind a video still / page picture */
const PEEK = { song: 'nunu-jump', chant: 'tata-jump', story: 'nunu-book', review: 'bobo-think', game: 'bobo-jump', chest: 'bobo-jump', mf: 'nunu-book' };
const LPEEK = ['bobo-point', 'tata-book', 'bobo-think', 'tata-stand'];
const OPAQUE = new Set(['see']);   // the one word picture with a background → framed like a photo
const FILTERS = [
  ['all', 'All', IC.all, () => true],
  ['learn', 'Learn', IC.book, n => ['learn', 'story', 'mf'].includes(n.kind)],
  ['chant', 'Chant', IC.note, n => ['song', 'chant'].includes(n.kind) || (n.parts || []).some(p => p.type === 'frame' && p.kind === 'chant')],
  ['check', 'Check', IC.star, n => n.kind === 'review' || (n.parts || []).some(p => p.type === 'quiz')],
  ['game', 'Game', IC.game, n => ['game', 'chest'].includes(n.kind)],
];
// GOAL_STOPS: the shared goal → stops map (js/goals.js)
const LETTER_NAME = { 1: '엠', 2: '에이', 3: '에스' };
let pLesson = 3;   // the lesson the parent center shows (chips in its header switch it)
const PICTURED = new Set(['sun', 'sock', 'seal', 'sink', 'soap', 'saw', 'see', 'sip', 'soup', 'spoon', 'seven', 'moon', 'milk', 'mop', 'map', 'mouse', 'mug', 'man']);
const pad = n => String(n).padStart(2, '0');
const starRow = (on, cls = '') => `<span class="d-stars ${cls}">${[0, 1, 2].map(k => `<i class="${k < on ? 'on' : ''}">${IC.star}</i>`).join('')}</span>`;

let api = null, page = 'home', lessonN = 3, filter = 'all', songTab = 'Alphabet Song', ptab = 'report', justKey = null, car = null, openI = -1, busy = false;

// ---------------------------------------------------------------- card faces (shared by the carousel, grid, login ring, who, detail)
/** one stop as a card: colour, picture, friend, texts, state */
function stopCard(x, i, list) {
  const n = x.it.n, art = stopArt(n), word = (art.match(/words\/([^/.]+)\.webp/) || [])[1];
  const li = list ? list.slice(0, i + 1).filter(y => !KCOL[y.it.n.kind]).length - 1 : i;
  const parts = (n.parts || []).length;
  return {
    i, n, st: x.st, stars: x.stars, col: KCOL[n.kind] || LCOL[Math.max(0, li) % LCOL.length],
    art, obj: !!word && !OPAQUE.has(word), peek: PEEK[n.kind] || LPEEK[Math.max(0, li) % LPEEK.length],
    eyebrow: String(n.sec || '').split(' · ')[0], name: n.name, parts,
  };
}
const fsOf = name => Math.min(13, 84 / Math.max(5, name.length * .56)).toFixed(2) + 'cqw';
function faceHTML(c, o = {}) {
  const tag = o.tag ?? (c.st === 'cur' ? `<span class="d-tag">TODAY<i>${IC.play}</i></span>` : c.st === 'lock' ? `<span class="d-tag lock">${IC.lock}</span>` : '');
  const meta = o.meta ?? (c.st === 'done' ? starRow(c.stars) : c.st === 'lock' ? `<span>${IC.lock}<b>Locked</b></span>`
    : `<span>${IC.layers}<b>${c.parts}</b>&nbsp;${c.parts === 1 ? 'part' : 'parts'}</span>`);
  const pic = c.obj ? `<img class="d-hero" src="${c.art}" alt="" draggable="false">`
    : `<span class="d-photo"><img src="${c.art}" alt="" draggable="false"></span><img class="d-peek" src="${CH(c.peek)}" alt="" draggable="false">`;
  return `<div class="d-face${c.st === 'done' ? ' isdone' : ''}${c.st === 'lock' ? ' islock' : ''}${c.obj ? ' isobj' : ' isphoto'}" style="--c:${c.col};--fs:${fsOf(c.name)}">
    ${pic}<span class="d-shine"></span>${tag}<span class="d-done">${IC.check}</span>
    <div class="d-ctext">${c.eyebrow ? `<small>${esc(c.eyebrow)}</small>` : ''}<b>${esc(c.name)}</b><div class="d-meta">${meta}</div></div></div>`;
}
/** a song / chant from the catalog as a card */
function itemCard(x, k, i) {
  const song = k === 'songs';
  return { i, col: song ? (x.group === 'Dance with ABC' ? 'var(--k-learn3)' : 'var(--k-song)') : 'var(--k-chant)', art: x.thumb, obj: false,
    peek: song ? (i % 2 ? 'bobo-jump' : 'nunu-jump') : (i % 2 ? 'tata-book' : 'tata-jump'),
    eyebrow: song ? x.group : k === 'letterChants' ? 'Letter chant' : 'Chant', name: x.label.replace(/^Lesson \d · /, '') };
}
/** a learner as a tall card with their friend jumping out (who's learning, Me) */
const kidFace = (l, sub = '') => { const b = bud(l); return `<div class="d-face iskid" style="--c:${b.c};--fs:${fsOf(l?.name || 'Friend')}"><img class="d-hero kid" src="${b.jump}" alt="" draggable="false"><span class="d-shine"></span>
  <div class="d-ctext"><small>${esc(sub || b.name.toUpperCase() + "'S FRIEND")}</small><b>${esc(l?.name || 'Friend')}</b></div></div>`; };

// ---------------------------------------------------------------- the way in (startflow.js drives these; ids from the contract)
const FAN = [['song-abc', 'Alphabet Song', 'Song', 'var(--k-song)', 'assets/thumbs/94448989bc17.webp', 'nunu-jump'], ['learn-blend', 'Learn and Blend', 'Introduction', 'var(--k-learn1)', 'assets/words/sun.webp'],
  ['lsc', 'Letter Chant', 'Song', 'var(--k-chant)', 'assets/thumbs/2d08f339fefe.webp', 'tata-jump'], ['line1', 'Letter Sounds', 'Blend It', 'var(--k-learn2)', 'assets/words/apple.webp'],
  ['context', 'In Context', 'Blend It', 'var(--k-story)', 'assets/context/p1.webp', 'nunu-book'], ['line3', 'Target Words', 'Blend It', 'var(--k-learn3)', 'assets/words/sock.webp'],
  ['sort', 'Sort It Out', 'Sound Sort', 'var(--k-learn4)', 'assets/words/seal.webp'], ['review', 'Build Fluency', 'Review', 'var(--k-review)', 'assets/context/p2.webp', 'bobo-think'],
  ['g-chest', 'Game Time', 'G-Learning', 'var(--k-game)', 'assets/words/ball.webp']];
const fanFace = ([, name, eb, col, art, peek]) => faceHTML({ st: '', col, art, obj: !peek, peek, eyebrow: eb, name }, { tag: '', meta: '' });
window.FLOW_SKIN = {
  logo: '<div class="logo d-logo"><wf-brand kind="lock" size="46" word="26"></wf-brand></div>',
  splash: ({ IC: F }) => `<div class="fs splash d-splash" data-s="splash">
      <div class="ds-row" aria-hidden="true">${FAN.slice(0, 7).map((f, i) => `<div class="ds-card" style="--i:${i}">${fanFace(f)}</div>`).join('')}</div>
      <div class="ds-txt"><wf-brand kind="lock" size="104" word="58"></wf-brand>
        <p class="tag">Learn sounds · Read words · Have fun</p>
        <div class="sp-load"><i id="spBar"></i></div>
        <button class="primary" id="spGo">Get started ${F.next}</button>
        <small class="fine">POLY · From Phonics to Reading K</small></div>
    </div>`,
  login: ({ IC: F }) => `<div class="fs login d-login" data-s="login">
      <div class="dl-fan" aria-hidden="true"><i class="dl-floor"></i><div class="dl-spin">${FAN.map((f, i) => `<div class="dl-card" style="--i:${i};--a:${(i * 360 / FAN.length).toFixed(1)}deg"><div class="dl-body">${fanFace(f)}</div></div>`).join('')}</div></div>
      <form class="lg-form d-lcard" id="lgForm" autocomplete="off" novalidate>
        <div class="dl-head"><wf-brand kind="lock" size="60" word="32"></wf-brand><p class="dl-sub">아이와 함께 파닉스를 시작해요</p></div>
        <label class="inp d-field">${F.user}<input id="lgId" placeholder="학부모 아이디" autocomplete="username" spellcheck="false"></label>
        <label class="inp d-field">${F.lock}<input id="lgPw" type="password" placeholder="비밀번호" autocomplete="current-password"><button type="button" class="eye" id="lgEye" aria-label="비밀번호 보기">${F.eye}</button></label>
        <p class="err" id="lgErr"></p>
        <button class="primary d-lbtn" type="submit">${IC.login}<span>로그인</span></button>
        <div class="dl-div"><span>간편 로그인</span></div>
        <button type="button" class="d-lbtn kakao" data-demo>${IC.kakao}<span>카카오로 시작하기</span></button>
        <button type="button" class="d-lbtn apple" data-demo>${IC.apple}<span>Apple로 계속하기</span></button>
        <div class="dl-row"><button type="button" class="d-lguest" id="lgCode">${F.key}<span>클래스 코드</span></button><button type="button" class="d-lguest" id="lgDemo">${IC.eye}<span>둘러보기</span></button></div>
        <div class="code" id="lgCodeBox"><div class="cells">${'<input maxlength="1" inputmode="text">'.repeat(6)}</div><button type="button" class="primary sm" id="lgCodeGo">Go ${F.next}</button></div>
      </form>
    </div>`,
};
// Kakao / Apple are look-only here: they go in like "둘러보기"
document.addEventListener('click', e => { if (e.target.closest?.('[data-demo]')) document.getElementById('lgDemo')?.click(); });
// who's learning: the shared cards get their friend's jumping picture + card colour (PF A "Who's playing?")
new MutationObserver(() => {
  document.querySelectorAll('#whos .wcard2:not(.d-ok)').forEach(c => {
    c.classList.add('d-ok');
    const img = c.querySelector('.av img'); if (!img) return;
    const k = Object.keys(BUD).find(b => img.src.includes(`/${b}.webp`)) || 'tata';
    img.src = BUD[k].jump; c.style.setProperty('--c', BUD[k].c);
  });
}).observe(document.getElementById('ui'), { childList: true, subtree: true });

// ---------------------------------------------------------------- shell
window.SHELL = {
  init(a) {
    api = a;
    root.innerHTML = `<div class="d-app"><div class="dstage" id="dStage"><div class="d-canvas" id="dCanvas">
      <header class="d-top" id="dTop"></header><div class="d-wash" id="dWash"></div><main class="d-main" id="dMain"></main>
      <div class="d-scrim" id="dScrim" hidden></div><aside class="d-sheet" id="dSheet" role="dialog" aria-label="부모님" hidden></aside></div></div></div>`;
    const q = new URLSearchParams(location.search), at = q.get('at');
    if (PAGES[at] || at === 'parents') page = at;
    if (q.get('tab')) ptab = q.get('tab');
    lessonN = featured(api).n;
    rewardsInit(api, { onChange: refreshKid, hero: () => bud(api.learner()).jump });
    addEventListener('resize', () => { fit(); car?.measure(); });
    fit();
    new MutationObserver(markPage).observe(document.body, { attributes: true, attributeFilter: ['data-screen'] });
    // the learning header: when the screen title says the same as the stop name, the header keeps only the counter (no doubled text)
    const les = document.getElementById('lesson'), t = document.getElementById('ltitle'), n = document.getElementById('lname');
    if (les && t && n) { const same = () => les.classList.toggle('d-same', t.textContent.trim().toLowerCase() === n.textContent.trim().toLowerCase());
      for (const el of [t, n]) new MutationObserver(same).observe(el, { childList: true, characterData: true, subtree: true }); }
  },
  show(opts = {}) {
    if (opts.just && opts.lessonN) { page = 'home'; filter = 'all'; lessonN = opts.lessonN; justKey = opts.just; }
    else if (opts.from === 'song') page = 'songs';
    else if (opts.from === 'game') page = 'home';
    fit(); render();
  },
  go(p, n) { if (n) lessonN = n; if (PAGES[p] || p === 'parents') page = p; render(); },
};
/** the shell stage: 1280 × 800 design, scaled like the learning screens; phones: portrait = 430 wide, landscape = 600 high */
function fit() {
  const st = document.getElementById('dStage'); if (!st) return;
  const w = innerWidth, h = innerHeight, ar = w / h, pp = w <= 600 && h > w, pl = h <= 500 && w > h;
  let W = 1280, H = 800;
  if (pp) { W = 430; H = 430 / ar; } else if (pl) { W = Math.min(1500, Math.max(1280, 600 * ar)); H = Math.max(600, W / ar); }   // ≥ 1280 wide (16:9 phones)
  else if (ar >= 1.6) W = Math.min(1500, 800 * ar); else H = Math.min(1060, 1280 / ar);
  const k = Math.min(w / W, h / H);
  Object.assign(st.style, { width: W + 'px', height: H + 'px', transform: `translate(-50%, -50%) scale(${k})` });
  st.classList.toggle('pp', pp); st.classList.toggle('pl', pl);
}
const stageK = () => { const st = document.getElementById('dStage'); return st ? st.getBoundingClientRect().width / st.offsetWidth : 1; };
function markPage() { const scr = document.body.dataset.screen; if (scr === 'shell') document.body.dataset.page = page; else delete document.body.dataset.page; }

function render() {
  car?.stop(); car = null; openI = -1;
  const cv = root.querySelector('#dCanvas'), main = root.querySelector('#dMain');
  const view = page === 'parents' ? 'home' : page;
  cv.className = 'd-canvas v-' + view;
  markPage();
  root.querySelector('#dTop').innerHTML = TOP(view);
  main.innerHTML = PAGES[view]();
  main.classList.remove('in'); void main.offsetWidth; main.classList.add('in');
  bind(cv);
  AFTER[view]?.(main);
  sheet(page === 'parents');
}

// ---------------------------------------------------------------- top bar (per page) — brand · chips · learner · Parents
const kidChip = () => { const l = api.learner(), b = bud(l), s = stats(api), rw = rewardState(api), pr = rw.promise, dot = rw.packs > 0 || (pr && pr.reached);
  return `<button class="d-kid" data-go="me" style="--c:${b.c}" aria-label="Me${rw.packs ? ' — a sticker pack is waiting' : ''}"><span class="d-kav${pr ? ' rw-ring' : ''}"${pr ? ` style="--p:${pr.pct}"` : ''}><img src="${b.jump}" alt=""></span><b>${esc(l?.name || 'Friend')}</b><em>${IC.star}${s.stars}</em>${dot ? '<i class="rw-dot"></i>' : ''}</button>`; };
/** after a pack is opened or the promise changes: redraw just the learner chip (rebinding the whole canvas would add a second back button) */
function refreshKid() {
  root.querySelectorAll('.d-kid').forEach(el => { const t = document.createElement('div'); t.innerHTML = kidChip(); const n = t.firstElementChild; el.replaceWith(n);
    n.onclick = () => { api.A.unlock(); api.A.sfx.tap(); page = 'me'; render(); }; });
}
const parBtn = '<button class="d-par" data-parents><span>Parents</span>' + IC.dots + '</button>';
const backBtn = '<button class="d-back" data-go="home" aria-label="Back">' + IC.back + '</button>';
function TOP(v) {
  if (v === 'home') return `<div class="d-brand"><wf-brand kind="lock" size="40" word="23"></wf-brand></div>
    <nav class="d-chips" aria-label="Filter">${FILTERS.map(([k, t, ic]) => `<button class="d-chip${k === filter ? ' on' : ''}" data-filter="${k}">${ic}<span>${t}</span></button>`).join('')}</nav>
    <div class="d-tr"><button class="d-pill d-wst" data-ws aria-label="Worksheets">${WS_IC}<span>Worksheets</span>${wsBadge()}</button>${kidChip()}${parBtn}</div>`;   // Songs merged into the Chant chip (user 2026-12-09: "하나로 합쳐")
  if (v === 'songs') { const tabs = ['Alphabet Song', 'Dance with ABC', 'Chants', 'Letter Chants'];
    return `${backBtn}<h1 class="d-ttl">Songs</h1><nav class="d-chips" aria-label="Songs">${tabs.map(t => `<button class="d-chip${t === songTab ? ' on' : ''}" data-tab="${t}">${t === 'Chants' || t === 'Letter Chants' ? IC.mic : IC.note}<span>${t}</span></button>`).join('')}</nav>
    <div class="d-tr">${kidChip()}${parBtn}</div>`; }
  if (v === 'path') { const ls = lessons(api).filter(l => l.open);
    return `${backBtn}<h1 class="d-ttl">All steps</h1>${lessonButton(lessonN, { info: infoFromApi(api), cls: 'd-lpb' })}
    <div class="d-tr">${kidChip()}${parBtn}</div>`; }
  return `${backBtn}<h1 class="d-ttl">My cards</h1><div class="d-tr">${parBtn}</div>`;
}

// ---------------------------------------------------------------- pages
const L = () => lessons(api).find(x => x.n === lessonN) || featured(api);
const homeList = () => { const l = L(), f = FILTERS.find(x => x[0] === filter) || FILTERS[0];
  return l.stops.map((x, i) => ({ x, i })).filter(o => f[3](o.x.it.n)); };
const todayOf = l => { const c = l.stops.findIndex(x => x.st === 'cur'); const s = c < 0 ? Math.max(0, l.stops.length - 3) : c; return l.stops.slice(s, s + 3).map((x, k) => ({ x, i: s + k })); };
const songList = () => { const c = api.PLAN.catalog;
  if (songTab === 'Chants') return c.chants.map((x, i) => ({ x, k: 'chants', i }));
  if (songTab === 'Letter Chants') return c.letterChants.map((x, i) => ({ x, k: 'letterChants', i }));
  return c.songs.map((x, i) => ({ x, k: 'songs', i })).filter(o => o.x.group === songTab); };

const PAGES = {
  home() {
    const l = L(), list = homeList(), all = l.stops, ls = lessons(api).filter(x => x.open);
    const cards = list.map(({ x, i }) => `<div class="d-card" data-ci="${i}" style="--stag:${[0, 18, 6, 22, 9, 20, 3, 21, 12][i % 9]}">${faceHTML(stopCard(x, i, all))}</div>`).join('');
    const today = todayOf(l).map(({ x, i }, k) => { const c = stopCard(x, i, all);
      return `${k ? `<i class="d-join${x.st === 'done' || x.st === 'cur' ? ' on' : ''}"></i>` : ''}<button class="d-tface ${x.st}" data-today="${i}" style="--c:${c.col}" aria-label="${esc(c.name)}"><span class="${c.obj ? 'obj' : 'ph'}"><img src="${c.art}" alt=""></span>${x.st === 'done' ? `<i class="ok">${IC.check}</i>` : ''}</button>`; }).join('');
    return `<section class="d-home">
      <div class="d-row" id="dRow">${cards || '<p class="d-empty">No steps here yet.</p>'}</div>
      <footer class="d-bottom">
        <div class="d-count">${lessonButton(l.n, { compact: !!root.querySelector('.dstage.pp'), info: infoFromApi(api), cls: 'd-lpb' })}
          <b id="dNow">01</b><span id="dAll">/ ${pad(list.length)}</span><i class="d-track"><i id="dThumb"></i></i></div>
        <div class="d-today"><small>TODAY</small>${today}</div>
        <div class="d-nav"><button class="d-nbtn sq d-wsb" data-ws aria-label="Worksheets" title="Worksheets">${WS_IC}${wsBadge()}</button><button class="d-nbtn sq" data-go="path" aria-label="All steps" title="All steps">${IC.grid}</button>
          <button class="d-nbtn" id="dPrev" aria-label="Previous">${IC.left}<span>Prev</span></button><button class="d-nbtn" id="dNext" aria-label="Next"><span>Next</span>${IC.right}</button></div>
      </footer>
      <section class="d-detail" id="dDetail" hidden><div class="d-big" id="dBig"></div><div class="d-dright" id="dRight"></div></section>
    </section>`;
  },
  path() {
    const l = L(), groups = [];
    l.stops.forEach((x, i) => { const c = stopCard(x, i, l.stops), top = c.eyebrow || 'Step';
      if (!groups.length || groups[groups.length - 1].top !== top) groups.push({ top, cards: [] });
      groups[groups.length - 1].cards.push(`<button class="d-mini" data-open="${i}" aria-label="${esc(c.name)}"><em class="d-num">${pad(i + 1)}</em>${faceHTML(c, { meta: x.st === 'done' ? starRow(x.stars) : x.st === 'lock' ? IC.lock : `<span class="d-now">${IC.play}<b>Today</b></span>` })}</button>`); });
    return `<section class="d-path"><p class="d-psub"><b>Lesson ${l.n} · ${l.up}${l.letter}</b><span>${l.done} of ${l.total} steps done</span><i class="d-track wide"><i style="width:${Math.round(100 * l.done / l.total)}%"></i></i></p>
      <div class="d-groups">${groups.map((g, k) => `<div class="d-grp" style="--i:${k}"><small>${esc(g.top)}</small><div class="d-gcards">${g.cards.join('')}</div></div>`).join('')}</div></section>`;
  },
  songs() {
    const list = songList();
    return `<section class="d-home d-songs">
      <div class="d-row" id="dRow">${list.map(({ x, k, i }, n) => `<div class="d-card" data-si="${n}" style="--stag:${[0, 18, 6, 22, 9, 20, 3, 21, 12][n % 9]}">${faceHTML(itemCard(x, k, i), { tag: `<span class="d-tag">${IC.play}</span>`, meta: `<span>${k === 'songs' ? IC.note : IC.mic}<b>${k === 'songs' ? 'Song' : 'Chant'}</b></span>` })}</div>`).join('')}</div>
      <footer class="d-bottom"><div class="d-count"><b id="dNow">01</b><span id="dAll">/ ${pad(list.length)}</span><i class="d-track"><i id="dThumb"></i></i></div>
        <div class="d-today"><small>Tap the card to play</small></div>
        <div class="d-nav"><button class="d-nbtn" id="dPrev" aria-label="Previous">${IC.left}<span>Prev</span></button><button class="d-nbtn" id="dNext" aria-label="Next"><span>Next</span>${IC.right}</button></div></footer>
    </section>`;
  },
  me() {
    const l = api.learner(), s = stats(api), bs = badges(api), f = featured(api), ti = api.todayIdx();
    const BI = { starter: IC.flame, song: IC.note, blend: IC.book, games: IC.game, l1: IC.star, l3: IC.star };
    return `<section class="d-me">
      <div class="d-mecard"><div class="d-mcwrap">${kidFace(l, `LESSON ${f.n} · ${f.done} / ${f.total}`)}</div>
        <div class="d-mebtns"><button class="d-mbtn" data-switch-learner>${IC.swap}<span>Switch</span></button><button class="d-mbtn" data-signout>${IC.out}<span>Sign out</span></button></div></div>
      <div class="d-mecol">
        <div class="d-stats">${[[IC.star, s.stars, 'Stars'], [IC.flame, s.streak, 'Days this week'], [IC.layers, s.stops, 'Steps'], [IC.note, s.songs, 'Songs'], [IC.game, s.games, 'Games']]
          .map(([ic, v, t], i) => `<div class="d-stat" style="--i:${i}"><i>${ic}</i><b>${v}</b><small>${t}</small></div>`).join('')}</div>
        <div class="d-rwhub" data-rw></div>
        <h3 class="d-h3">${IC.calendar}This week</h3>
        <div class="d-week">${s.week.map((d, i) => { const on = api.S.days.includes(d); return `<div class="d-wd${on ? ' on' : ''}${i === ti ? ' today' : ''}"><b>${['Mon', 'Tue', 'Wed', 'Thu', 'Fri'][i]}</b><span>${on ? IC.star : ''}</span></div>`; }).join('')}</div>
        <h3 class="d-h3">${IC.target}Badges</h3>
        <div class="d-badges">${bs.map((x, i) => `<div class="d-badge${x.on ? ' on' : ''}" style="--c:${[KCOL.song, KCOL.chant, LCOL[0], KCOL.game, KCOL.review, KCOL.story][i % 6]}"><span>${BI[x.id] || IC.star}</span><small>${x.name}</small></div>`).join('')}</div>
      </div></section>`;
  },
};

// ---------------------------------------------------------------- the carousel (PF A: focused card on the left, the rest lean in)
function carousel(main, { count, start, onOpen, onPick, onFocus }) {
  const row = main.querySelector('#dRow'), cards = [...row.querySelectorAll('.d-card')];
  if (!cards.length) return { stop() {}, measure() {}, goTo() {}, get idx() { return 0; }, cards };
  let pos = start, target = start, dirty = true, alive = true, CW = 300, CHt = 316, STEP = 336, X0 = 56, BOT = 0, hide = -1;
  let drag = null;
  const measure = () => {
    const W = row.clientWidth, H = row.clientHeight, pp = W < 520;
    CHt = Math.max(150, Math.min(470, (H - 12) / 1.34)); CW = CHt * 36 / 38;
    if (pp) { CW = Math.min(CW, W - 120); CHt = CW * 38 / 36; }
    // the cards (with the art popping ~7% over their top) sit in the vertical middle of the row, not on its floor
    // (user 2026-12-09: "너무 카드들이 밑으로 내려온거 아냐? 화면의 중앙으로 옮겨")
    STEP = CW + (pp ? 22 : 36); X0 = pp ? 26 : 56; BOT = Math.min(H - 6, (H + CHt) / 2 + CHt * .06);
    row.style.setProperty('--cw', CW + 'px'); row.style.setProperty('--ch', CHt + 'px'); dirty = true;
  };
  const clamp = i => Math.max(0, Math.min(count - 1, i));
  const layout = () => {
    cards.forEach((c, k) => {
      const d = k - pos, ad = Math.abs(d), f = Math.max(0, 1 - ad);
      const x = X0 + d * STEP * (d < 0 ? 1.08 : 1);
      const y = BOT - CHt - (+c.style.getPropertyValue('--stag') || 0) * (CHt / 330) * (1 - f * .7) - f * 6;
      let op = d < -.4 ? Math.max(0, 1 + (d + .4) * 1.7) : 1;
      if (k === hide) op = 0;
      c.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${(.9 + .1 * f).toFixed(4)})`;
      c.style.opacity = op.toFixed(3); c.style.zIndex = 100 - Math.round(ad * 10);
      c.style.setProperty('--f', f.toFixed(3)); c.classList.toggle('focus', ad < .5);
      c.style.pointerEvents = op < .2 ? 'none' : '';
    });
    onFocus?.(clamp(Math.round(pos)), pos);
  };
  const tick = () => {
    if (!alive) return;
    if (!drag) { const dx = target - pos; if (Math.abs(dx) > .0008) { pos += dx * .15; dirty = true; } else if (pos !== target) { pos = target; dirty = true; } }
    if (dirty) { layout(); dirty = false; }
    requestAnimationFrame(tick);
  };
  row.addEventListener('pointerdown', e => { if (e.button > 0) return; drag = { x: e.clientX, p: pos, moved: 0, t: performance.now(), v: 0, lx: e.clientX, card: e.target.closest?.('.d-card') }; row.setPointerCapture?.(e.pointerId); });
  row.addEventListener('pointermove', e => { if (!drag) return; const k = stageK(), dx = (e.clientX - drag.x) / k;
    drag.moved = Math.max(drag.moved, Math.abs(dx)); const now = performance.now(); drag.v = (e.clientX - drag.lx) / k / Math.max(1, now - drag.t); drag.t = now; drag.lx = e.clientX;
    if (drag.moved > 6) { pos = Math.max(-.4, Math.min(count - .6, drag.p - dx / STEP)); dirty = true; row.classList.add('drag'); } });
  const up = e => { if (!drag) return; const d = drag; drag = null; row.classList.remove('drag');
    if (d.moved > 6) { const fl = Math.max(-2.5, Math.min(2.5, -d.v * 140 / STEP)); target = clamp(Math.round(pos + fl)); return; }
    const c = d.card; if (!c) { target = clamp(Math.round(pos)); return; }
    const k = cards.indexOf(c); api.A.unlock(); api.A.sfx.tap();
    if (k === clamp(Math.round(pos))) onOpen?.(k, c); else if (onPick) onPick(k); else target = k; };
  row.addEventListener('pointerup', up); row.addEventListener('pointercancel', () => { drag = null; target = clamp(Math.round(pos)); });
  row.addEventListener('wheel', e => { const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (Math.abs(d) < 8) return; e.preventDefault();
    clearTimeout(row._w); row._w = setTimeout(() => {}, 0); if (!row._lock) { row._lock = 1; target = clamp(target + Math.sign(d)); setTimeout(() => row._lock = 0, 260); } }, { passive: false });
  measure(); layout(); requestAnimationFrame(tick);
  return { cards, measure, goTo: i => { target = clamp(i); dirty = true; }, get idx() { return clamp(Math.round(target)); }, hide: k => { hide = k; dirty = true; }, stop: () => { alive = false; } };
}

const AFTER = {
  home(main) {
    const l = L(), list = homeList(), cards = [...main.querySelectorAll('.d-card')];
    const curK = Math.max(0, list.findIndex(o => o.x.st === 'cur'));
    const jk = justKey ? list.findIndex(o => o.x.it.key === justKey) : -1; justKey = null;
    const now = main.querySelector('#dNow'), th = main.querySelector('#dThumb'), prev = main.querySelector('#dPrev'), next = main.querySelector('#dNext'), wash = root.querySelector('#dWash');
    // one tap on ANY card opens it: a card off to the side slides to the front and grows into the detail in one go
    // (user 2026-12-11: "G-Learning 선택했는데 우측에 내용은 한번 더 눌러야 나오는데? 바로 나오게")
    car = carousel(main, { count: list.length, start: jk >= 0 ? jk : curK,
      onOpen: k => openDetail(main, k), onPick: k => openSoon(main, k),
      onFocus: (k, pos) => { now.textContent = pad(k + 1); const w = 100 / Math.max(1, list.length), mx = list.length - 1;
        th.style.width = w + '%'; th.style.left = (mx > 0 ? Math.max(0, Math.min(1, pos / mx)) * (100 - w) : 0) + '%';
        prev.disabled = k <= 0; next.disabled = k >= mx; const f = cards[k]?.querySelector('.d-face'); if (f) wash.style.setProperty('--wc', f.style.getPropertyValue('--c')); } });
    prev.onclick = () => { api.A.sfx.tap(); car.goTo(car.idx - 1); }; next.onclick = () => { api.A.sfx.tap(); car.goTo(car.idx + 1); };
    // a today face opens its step's detail too (same one-tap rule as the cards)
    main.querySelectorAll('[data-today]').forEach(b => b.onclick = () => { api.A.unlock(); api.A.sfx.tap(); const i = +b.dataset.today, k = list.findIndex(o => o.i === i);
      if (k < 0) { filter = 'all'; openAfter = i; render(); } else openSoon(main, k); });
    if (jk >= 0) {
      // back from a finished step: its stars pop on its card, then the row slides on to the step it opened, which unlocks
      cards[jk]?.querySelector('.d-face')?.classList.add('just');
      setTimeout(() => { if (page !== 'home' || !car || curK === jk || list[curK]?.x.st !== 'cur') return;
        car.goTo(curK); api.A.sfx.pop?.();
        setTimeout(() => cards[curK]?.querySelector('.d-face')?.classList.add('unlock'), 520); }, 1500);
    }
    if (openAfter >= 0) { const k = list.findIndex(o => o.i === openAfter); openAfter = -1; if (k >= 0) openSoon(main, k); }
  },
  songs(main) {
    const list = songList(), cards = [...main.querySelectorAll('.d-card')];
    const now = main.querySelector('#dNow'), th = main.querySelector('#dThumb'), prev = main.querySelector('#dPrev'), next = main.querySelector('#dNext'), wash = root.querySelector('#dWash');
    car = carousel(main, { count: list.length, start: 0,
      onOpen: k => { const o = list[k]; cards[k].querySelector('.d-face').classList.add('press'); setTimeout(() => play(o.k, o.i), 160); },
      onFocus: (k, pos) => { now.textContent = pad(k + 1); const w = 100 / Math.max(1, list.length), mx = list.length - 1;
        th.style.width = w + '%'; th.style.left = (mx > 0 ? Math.max(0, Math.min(1, pos / mx)) * (100 - w) : 0) + '%';
        prev.disabled = k <= 0; next.disabled = k >= mx; const f = cards[k]?.querySelector('.d-face'); if (f) wash.style.setProperty('--wc', f.style.getPropertyValue('--c')); } });
    prev.onclick = () => { api.A.sfx.tap(); car.goTo(car.idx - 1); }; next.onclick = () => { api.A.sfx.tap(); car.goTo(car.idx + 1); };
  },
  me(main) { mountRewards(main, api); },
  path(main) { main.querySelectorAll('[data-open]').forEach(b => b.onclick = () => { api.A.unlock(); api.A.sfx.tap(); filter = 'all'; openAfter = +b.dataset.open; page = 'home'; render(); }); },
};
let openAfter = -1;
/** slide card k to the front, then open its detail (at once when it is already in front) */
function openSoon(main, k) {
  const c0 = car; if (!c0) return; const there = k === c0.idx; c0.goTo(k);
  setTimeout(() => { if (car === c0 && page === 'home') openDetail(main, k); }, there ? 60 : 380);
}

// ---------------------------------------------------------------- detail: the focused card grows into the big card on the left
function rel(el) { const a = el.getBoundingClientRect(), c = root.querySelector('#dCanvas').getBoundingClientRect(), k = stageK();
  return { left: (a.left - c.left) / k, top: (a.top - c.top) / k, width: a.width / k, height: a.height / k }; }
const setRect = (el, r) => { for (const p of ['left', 'top', 'width', 'height']) el.style[p] = r[p] + 'px'; };
const DCOL = 600;
function bigRect(c) {
  const cv = root.querySelector('#dCanvas'), W = cv.clientWidth, H = cv.clientHeight, pp = W < 520;
  if (pp) { const w = Math.min(W - 150, 250); return { left: (W - w) / 2, top: 150, width: w, height: w * 38 / 36, gap: 0 }; }
  // a photo card's friend leans ~15% of the card past its right edge (fist and all) — the info column starts after it, so the
  // title is never under the friend (user 2026-12-11: G-Learning's "G" was hidden behind Bobo's fist — "글씨 안짤리게");
  // on a narrow canvas the card gets a little smaller instead, so the column keeps its 64 px from the right edge
  const lean = c && !c.obj ? .17 : 0;
  const h = Math.min(H - 250, 470, (W - 128 - 56 - DCOL) / (1 + lean) * 38 / 36), w = h * 36 / 38;
  const gap = 56 + Math.round(w * lean);
  // the big card + the 600-wide info column sit centred as one group (user 2026-12-09: "콘텐츠가 왼쪽으로 쏠려 보이는데?")
  return { left: Math.max(64, (W - (w + gap + DCOL)) / 2), top: (H - h) / 2 + 40, width: w, height: h, gap };
}
function openDetail(main, k) {
  if (openI >= 0 || busy) return;
  const list = homeList(), o = list[k]; if (!o) return;
  const l = L(), c = stopCard(o.x, o.i, l.stops), card = car.cards[k], src = rel(card.querySelector('.d-face'));
  openI = k; busy = true;
  const det = main.querySelector('#dDetail'), big = main.querySelector('#dBig'), right = main.querySelector('#dRight');
  big.innerHTML = faceHTML(c); const bf = big.firstElementChild;
  big.style.transition = 'none'; setRect(big, src); car.hide(k);
  right.innerHTML = detailRight(o, c, l);
  det.hidden = false; det.classList.remove('open', 'closing');
  root.querySelector('#dCanvas').classList.add('is-detail');
  const to = bigRect(c); right.style.left = (root.querySelector('#dCanvas').clientWidth < 520 ? 24 : to.left + to.width + to.gap) + 'px';
  if (root.querySelector('#dCanvas').clientWidth < 520) right.style.top = (to.top + to.height + 22) + 'px'; else right.style.top = '';
  void big.offsetWidth; big.style.transition = '';
  requestAnimationFrame(() => { setRect(big, to); bf.classList.add('settled'); det.classList.add('open'); });
  setTimeout(() => { busy = false; }, 650);
  right.querySelector('[data-start]')?.addEventListener('click', () => { api.A.unlock(); api.A.sfx.tap(); bf.classList.add('press'); api.startLesson(o.x.it); });
  right.querySelectorAll('[data-say]').forEach(b => b.onclick = () => { api.A.unlock(); api.A.stopVoice?.(); api.A.say(b.dataset.say); });
  right.querySelector('[data-skip]')?.addEventListener('click', () => { api.A.sfx.tap(); openI = -1; api.skipStop(o.x.it); });   // demo: the whole step counts as done
}
function detailRight(o, c, l) {
  const n = o.x.it.n, st = o.x.st, today = todayOf(l).findIndex(t => t.i === o.i);
  const P = { frame: [IC.play, 'Video'], learn: [IC.book, 'Learn'], quiz: [IC.star, 'Check'], shelf: [IC.game, 'Game'] };
  const parts = (n.parts || []).map((p, k) => { const [ic, t] = p.type === 'frame' && (p.kind === 'chant' || n.kind === 'chant') ? [IC.mic, 'Chant'] : n.kind === 'song' && p.type === 'frame' ? [IC.note, 'Song'] : P[p.type] || [IC.book, 'Step'];
    return `<li style="--i:${k}"><i>${k + 1}</i><span class="d-pic">${ic}</span><b>${esc(p.label || t)}</b><small>${t}</small></li>`; }).join('');
  const tag = today >= 0 ? `<span class="d-dtag">${st === 'done' ? IC.check : ''}TODAY ${today + 1} / 3</span>` : `<span class="d-dtag">STEP ${pad(o.i + 1)} / ${pad(l.total)}</span>`;
  const btn = st === 'lock' ? `<span class="d-locked">${IC.lock}<b>Finish the steps before it</b></span>`
    : `<button class="d-play" data-start><i>${IC.play}</i>${st === 'done' ? 'PLAY AGAIN' : 'START'}</button>`;
  // every fact about the stop in ONE row on top (user 2026-12-09: "start버튼 옆에 정보들이 위에 정보영역이랑 합칠수는 없는거야? 너무 산재해"); START alone under the parts
  const np = (n.parts || []).length;
  return `<div class="d-dhead">${tag}<span class="d-dchip">Lesson ${l.n} · ${l.up}${l.letter}</span><span class="d-dchip">${IC.layers}${np} ${np === 1 ? 'part' : 'parts'}</span>${st === 'done' ? `<span class="d-dchip">${starRow(o.x.stars, 'sm')}</span>` : ''}</div>
    <h2 class="d-dname">${esc(n.name)}</h2>${n.sec ? `<p class="d-dsec">${esc(n.sec)}</p>` : ''}
    <ol class="d-parts">${parts}</ol>
    <div class="d-drow">${btn}${st === 'lock' ? '' : `<button class="d-skip" data-skip aria-label="Skip this step (demo)">${IC.skipd}<span>Skip</span></button>`}</div>`;
}
function closeDetail() {
  if (openI < 0 || busy) return;
  const main = root.querySelector('#dMain'), det = main.querySelector('#dDetail'), big = main.querySelector('#dBig'), k = openI, card = car?.cards[k];
  busy = true; det.classList.add('closing'); root.querySelector('#dCanvas').classList.remove('is-detail');
  big.firstElementChild?.classList.remove('settled');
  if (card) { card.style.opacity = 0; setRect(big, rel(card.querySelector('.d-face'))); }
  setTimeout(() => { det.hidden = true; det.classList.remove('open', 'closing'); car?.hide(-1); openI = -1; busy = false; }, 560);
}

// ---------------------------------------------------------------- parent center (PF A: a centred white panel with tabs)
const PTABS = [['report', RI.report, '리포트'], ['goals', IC.target, '학습 목표'], ['flow', IC.list, '학습 흐름'], ['week', IC.calendar, '이번 주'], ['help', IC.bulb, '도와주는 법'], ['guide', IC.book, '사용 가이드'], ['faq', IC.help, '자주 묻는 질문'], ['promise', RW.heart, '가족 약속'], ['settings', LINE.gear, '설정']];
function sheet(on) {
  const sc = root.querySelector('#dScrim'), sh = root.querySelector('#dSheet');
  sc.hidden = !on; sh.hidden = !on; root.querySelector('#dCanvas').classList.toggle('is-sheet', on);
  if (!on) return;
  sh.innerHTML = `<header class="d-ph"><h2><small>PARENTS</small>부모님</h2>
      <div class="d-plch" id="dPlch">${lessonButton(L3().n, { info: infoFromApi(api), compact: root.querySelector('.dstage')?.classList.contains('pp'), cls: 'd-lpb' })}</div>
      <nav class="d-ptabs" id="dPtabs">${PTABS.map(([k, ic, t]) => `<button class="d-ptab${k === ptab ? ' on' : ''}" data-ptab="${k}">${ic}<span>${t}</span></button>`).join('')}</nav>
      <button class="d-x" data-close aria-label="닫기">${IC.x}</button></header>
    <div class="d-pb" id="dPb"></div>`;
  sh.querySelectorAll('[data-ptab]').forEach(b => b.onclick = () => { api.A.sfx.tap(); setTab(b.dataset.ptab); });
  mountLessonPick(sh, api, { current: L3().n, onPick: n => { pLesson = n; sheet(true); } });
  sh.querySelector('[data-close]').onclick = () => { api.A.sfx.tap(); page = 'home'; sheet(false); markPage(); };
  sc.onclick = () => { page = 'home'; sheet(false); markPage(); };
  setTab(ptab, true);
}
function setTab(t, first) {
  ptab = PT[t] ? t : 'report';
  const sh = root.querySelector('#dSheet'), pb = sh.querySelector('#dPb');
  sh.querySelectorAll('[data-ptab]').forEach(b => b.classList.toggle('on', b.dataset.ptab === ptab));
  sh.querySelector(`[data-ptab="${ptab}"]`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  pb.innerHTML = PT[ptab](); pb.scrollTop = 0;
  if (ptab === 'report') mountReports(pb, api, L3().n, { switch: false });
  if (ptab === 'settings') mountBg(pb, 'd', { tap: () => api.A.sfx.tap() });
  if (ptab === 'promise') mountPromiseParent(pb, api, { tap: () => api.A.sfx.tap() });
  if (!first) { pb.classList.remove('swap'); void pb.offsetWidth; pb.classList.add('swap'); }
  pb.querySelectorAll('[data-say]').forEach(b => b.onclick = () => { api.A.unlock(); api.A.stopVoice?.(); api.A.sfx.tap(); api.A.say(b.dataset.say); });
  pb.querySelectorAll('[data-stop3]').forEach(b => b.onclick = () => { const x = L3().stops[+b.dataset.stop3]; lessonN = L3().n; api.A.unlock(); api.A.sfx.tap(); page = 'home'; sheet(false); api.startLesson(x.it); });
  pb.querySelectorAll('[data-goto]').forEach(b => b.onclick = () => { api.A.sfx.tap(); setTab(b.dataset.goto); });
  pb.querySelectorAll('[data-guide]').forEach(b => b.onclick = () => { api.A.sfx.tap(); const q = new URLSearchParams(location.search); q.delete('stop'); q.delete('tab'); q.set('at', 'guide'); location.href = location.pathname + '?' + q; });
}
const L3 = () => lessons(api).find(x => x.n === pLesson && x.open) || lessons(api).find(x => x.n === 3);
const LGo = () => LESSON_GOALS[L3().n] || LESSON_GOALS[3];
const curOf = l => l.cur || l.stops.find(x => x.st !== 'done') || l.stops[l.stops.length - 1];
const miniFace = (x, i, l) => { const c = stopCard(x, i, l.stops); return `<span class="d-mface" style="--c:${c.col}"><img class="${c.obj ? 'obj' : 'ph'}" src="${c.art}" alt="" loading="lazy"></span>`; };
const PT = {
  report() { return '<div class="d-rp" data-rp></div>'; },
  settings() { return '<div class="d-set" data-bgp-ui></div>'; },
  promise() { return '<div class="d-set" data-rwp></div>'; },
  goals() {
    const l = L3(), LG = LGo(), s = stats(api), byId = Object.fromEntries(l.stops.map(x => [x.it.n.id, x])), weak = [...new Set(api.S.weak || [])].slice(0, 8);
    const goals = LG.goals.map((g, i) => { const ids = (GOAL_STOPS[l.n] || [])[i] || [], dn = ids.filter(id => byId[id]?.st === 'done').length, st = ids.length && dn === ids.length ? 'done' : dn ? 'part' : '';
      return `<li class="${st}"><i>${st === 'done' ? IC.check : i + 1}</i><div><b>${esc(g.t)}</b><p>${esc(g.d)}</p></div>${ids.length ? `<em>${dn} / ${ids.length}칸</em>` : ''}</li>`; }).join('');
    return `<div class="d-pgrid"><div class="d-pcol">
        <div class="d-lesc"><small>LESSON ${l.n} · ${l.up}${l.letter} · 이번 레슨 목표</small><h3>${esc(LG.title)}</h3><p>${esc(LG.summary)}</p></div>
        <ol class="d-goals">${goals}</ol></div>
      <div class="d-pcol">
        <section class="d-ss"><h4>${IC.chart}진행</h4><div class="d-nums"><div><b>${l.done}<small>/${l.total}</small></b><span>마친 칸</span></div><div><b>${s.stars}</b><span>별</span></div><div><b>${s.streak}</b><span>이번 주 학습일</span></div></div>
          <i class="d-track wide"><i style="width:${Math.round(100 * l.done / l.total)}%"></i></i></section>
        <section class="d-ss"><h4>${IC.replay}다시 볼 낱말</h4>${weak.length ? `<div class="d-words">${weak.map(w => `<button data-say="w:${w}">${IC.speaker}<b>${w}</b></button>`).join('')}</div>` : '<p class="d-note">어려워한 낱말이 아직 없어요. 확인 문제에서 틀린 낱말이 여기에 모여요.</p>'}</section>
        <button class="d-link" data-goto="help">${IC.bulb}<span>지금 칸을 옆에서 도와주는 법</span>${IC.right}</button>
      </div></div>`;
  },
  flow() {
    const l = L3(), groups = [];
    l.stops.forEach((x, i) => { const n = x.it.n, top = String(n.sec || '').split(' · ')[0], g = l.n !== 1 ? STOP_GOALS[n.id] : null;
      if (!groups.length || groups[groups.length - 1].top !== top) groups.push({ top, rows: [] });
      const right = x.st === 'done' ? starRow(x.stars, 'sm') : x.st === 'cur' ? `<span class="d-nowc">${IC.play}지금</span>` : `<span class="d-lk">${IC.lock}</span>`;
      groups[groups.length - 1].rows.push(`<button class="d-frow is-${x.st}" ${x.st !== 'lock' ? `data-stop3="${i}"` : 'disabled'}>${miniFace(x, i, l)}<span class="d-ftx"><b>${pad(i + 1)} · ${esc(n.name)}</b><small>${esc(g?.goal || n.sec || '')}</small></span>${right}</button>`); });
    return `<p class="d-lead">레슨 ${l.n}은 ${l.total}칸이에요. 칸은 순서대로 열리고, 끝낸 칸은 별과 함께 언제든 다시 할 수 있어요. 열린 칸을 누르면 바로 시작해요.</p>
      <div class="d-flow">${groups.map(g => `<div class="d-fg"><h4>${esc(g.top)}</h4>${g.rows.join('')}</div>`).join('')}</div>`;
  },
  week() {
    const LG = LGo(), ti = api.todayIdx(), days = api.weekDays();
    return `<p class="d-lead">하루 3~4칸, 15분 안팎이면 충분해요. 요일은 권장 순서예요 — 놓친 날은 다음 날 이어서 하면 돼요.</p>
      <div class="d-wplan">${(LG.week || []).map((w, i) => { const [d, ...r] = w.split(' · '), on = api.S.days.includes(days[i]);
        return `<div class="d-wday${i === ti ? ' today' : ''}${on ? ' on' : ''}"><div class="d-wtop"><b>${esc(d)}</b>${on ? `<i>${IC.check}</i>` : i === ti ? '<em>오늘</em>' : ''}</div><p>${esc(r.join(' · '))}</p></div>`; }).join('')}</div>`;
  },
  help() {
    const l = L3(), LG = LGo(), cur = curOf(l), g = l.n !== 1 ? STOP_GOALS[cur.it.n.id] : null, ci = l.stops.indexOf(cur);
    return `<div class="d-pgrid"><div class="d-pcol">
        <div class="d-nowcard">${miniFace(cur, ci, l)}<div><small>지금 이 칸 · ${pad(ci + 1)}</small><b>${esc(cur.it.n.name)}</b></div>${cur.st !== 'lock' ? `<button class="d-mbtn dark" data-stop3="${ci}">${IC.play}<span>${cur.st === 'done' ? '다시 하기' : '시작하기'}</span></button>` : ''}</div>
        ${g ? `<section class="d-ss"><h4>${IC.target}이 칸의 목표</h4><p>${esc(g.goal)}</p></section><section class="d-tip"><h4>${IC.bulb}이렇게 도와주세요</h4><p>${esc(g.how)}</p></section>` : ''}
        <section class="d-ss"><h4>${IC.list}늘 기억하면 좋은 것</h4><ul class="d-tips"><li>정답을 말해 주기보다 <b>Listen again</b>을 눌러 다시 듣게 해 주세요.</li><li>글자 이름(${LETTER_NAME[l.n] || '에스'})보다 소리(/${l.letter}/)로 말해 주세요.</li><li>학습 화면 위의 <b>For parents</b>에서 지금 활동의 도움말을 볼 수 있어요.</li></ul></section></div>
      <div class="d-pcol">
        <section class="d-ss"><h4>${IC.speaker}함께 연습할 낱말 · 누르면 소리</h4><div class="d-pwords">${LG.words.map(w => `<button data-say="w:${w}">${PICTURED.has(w) ? `<img src="assets/words/${w}.webp" alt="">` : `<i>${IC.speaker}</i>`}<b>${w === 'sam' ? 'Sam' : w}</b></button>`).join('')}</div></section>
        <section class="d-ss"><h4>${IC.book}문장 · 누르면 소리</h4><div class="d-sents">${LG.sentences.map(x => `<button data-say="${x.key}"><i>${IC.play}</i><b>${esc(x.text)}</b></button>`).join('')}</div></section></div></div>`;
  },
  guide() {
    const DCOL = { learn: 'var(--k-learn1)', chant: 'var(--k-chant)', check: 'var(--k-review)', game: 'var(--k-game)' };
    const DCH = { learn: 'bobo-point', chant: 'tata-jump', check: 'bobo-think', game: 'nunu-jump' };
    return `<div class="d-gban"><span class="d-faces"><img src="${CH('bobo-jump')}" alt=""><img src="${CH('tata-jump')}" alt=""><img src="${CH('nunu-jump')}" alt=""></span>
        <div><b>한 칸 안에서는 이렇게 이어져요</b><p>본학습으로 배우고, 챈트로 소리 내고, 확인으로 별을 지키고, 게임으로 연습해요. 화면이 알아서 다음 단계로 데려가요.</p></div>
        <button class="d-mbtn dark" data-guide>${IC.replay}<span>가이드 다시 보기</span></button></div>
      <ol class="d-dflow">${DAY_FLOW.map((f, i) => `<li style="--c:${DCOL[f.k]};--i:${i}">${i ? `<span class="d-ar">${IC.right}</span>` : ''}<div class="d-face isobj d-dfc" style="--c:${DCOL[f.k]}"><img class="d-hero" src="${CH(DCH[f.k])}" alt=""><span class="d-tag">${pad(i + 1)}</span>
        <div class="d-ctext"><small>${esc(f.d)}</small><b>${esc(f.t)}</b><div class="d-meta"><span>${IC[f.icon] || IC.book}</span></div></div></div></li>`).join('')}</ol>
      <h3 class="d-h3">${IC.list}앱은 이렇게 써요</h3>
      <ol class="d-gsteps">${APP_STEPS.map((x, i) => `<li><i>${i + 1}</i><div><b>${esc(x.t)}</b><p>${esc(x.d)}</p></div></li>`).join('')}</ol>`;
  },
  faq() {
    return `<div class="d-faq">${FAQ.map((x, i) => `<details${i ? '' : ' open'}><summary><i>Q</i><span>${esc(x.q)}</span>${IC.chev}</summary><p>${esc(x.a)}</p></details>`).join('')}</div>
      <button class="d-link" data-goto="guide">${IC.book}<span>사용 가이드 보기</span>${IC.right}</button>`;
  },
};

// ---------------------------------------------------------------- actions
function bind(cv) {
  cv.querySelectorAll('[data-go]').forEach(el => el.onclick = () => { api.A.unlock(); api.A.sfx.tap(); if (openI >= 0 && el.classList.contains('d-back')) { closeDetail(); return; } page = el.dataset.go; render(); });
  cv.querySelectorAll('[data-parents]').forEach(el => el.onclick = () => { api.A.unlock(); api.A.sfx.tap(); page = 'parents'; sheet(true); markPage(); });
  cv.querySelectorAll('[data-filter]').forEach(el => el.onclick = () => { if (el.dataset.filter === filter) return; api.A.sfx.tap(); filter = el.dataset.filter; render(); });
  cv.querySelectorAll('[data-tab]').forEach(el => el.onclick = () => { if (el.dataset.tab === songTab) return; api.A.sfx.tap(); songTab = el.dataset.tab; render(); });
  mountLessonPick(cv, api, { current: lessonN, onPick: n => { if (n === lessonN) return; lessonN = n; api.focusN = n; filter = 'all'; render(); } });
  cv.querySelectorAll('[data-lesson]').forEach(el => el.onclick = () => { if (+el.dataset.lesson === lessonN) return; api.A.sfx.tap(); lessonN = +el.dataset.lesson; api.focusN = lessonN; render(); });
  cv.querySelectorAll('[data-switch-learner]').forEach(el => el.onclick = () => { api.A.sfx.tap(); api.switchLearner(); });
  cv.querySelectorAll('[data-signout]').forEach(el => el.onclick = () => { api.A.sfx.tap(); api.signOut(); });
  const det = cv.querySelector('#dDetail'); if (det) det.onclick = e => { if (e.target === det) closeDetail(); };
  const top = cv.querySelector('#dTop'); if (page === 'home' || page === 'parents') { const b = document.createElement('button'); b.className = 'd-back d-dback'; b.setAttribute('aria-label', 'Back'); b.innerHTML = IC.back; b.onclick = () => { api.A.sfx.tap(); closeDetail(); }; top.prepend(b); }
}
function play(key, i) {
  const item = api.PLAN.catalog[key][i];
  api.A.unlock(); api.A.sfx.tap();
  api.playItem({ ...item, type: 'frame', group: key === 'songs' ? item.group : key === 'chants' ? 'Lesson Chant' : key === 'letterChants' ? 'Letter Sound Chant' : 'Game' }, /song|chant/i.test(key) ? 'song' : 'game');
}
addEventListener('keydown', e => {
  if (document.body.dataset.screen !== 'shell' || !car) return;
  if (e.key === 'Escape') { if (page === 'parents') { page = 'home'; sheet(false); markPage(); } else closeDetail(); }
  if (openI >= 0 || page === 'parents') return;
  if (e.key === 'ArrowRight') car.goTo(car.idx + 1); if (e.key === 'ArrowLeft') car.goTo(car.idx - 1);
});
