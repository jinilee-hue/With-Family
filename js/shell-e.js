// Concept E "Arcade" (round 6, 2026-12-08) — the Phonics Friends B "Neon Arcade" design brought to With Family (user: "파닉스패밀리꺼
// a,b,d안 써서 적용" → "concepts.html에 시안 추가해서 적용해줘봐"). Deep navy night with a perspective neon grid floor, cyan → violet → pink
// neon, glass cards, gradient pills, Outfit caps. Way in: splash / sign in on the neon floor (stop cards lying on it), SELECT PLAYER
// (round ringed avatars). HOME = the PF B arcade bento: left (player card + MY LESSON list + progress), centre hero TODAY'S STOP + PLAY,
// right (streak card + SONGS & CHANTS), bottom ALL STOPS strip. STAGE SELECT (?at=path) = the lesson's 18 stops as a level board joined
// by a neon line (lesson connection: stars pop, the line grows, the next level opens). ALL GAMES (?at=games, extra page), Songs, Me,
// Parents (dark modal with a left sidebar like PF B's parent center). Learning screens stay white (css/skin-e.css).
// Company art only (Tata / Bobo / Nunu, word pictures, POLY in context, content thumbnails); line icons on buttons, no emoji.
import { lessons, stats, badges, esc, LINE, stopArt } from './shell-common.js';
import { LESSON_GOALS, STOP_GOALS, GOAL_STOPS } from './goals.js';
import { mountReports, RI } from './report.js';
import { mountBg } from './bgpick.js';   // 화면 색 (parent setting)
import { DAY_FLOW, APP_STEPS, FAQ } from './guide.js';
import { newCount, wsHref } from './ws-data.js';
import { lessonButton, mountLessonPick, infoFromApi } from './lessonpick.js';
// Worksheets (user 2026-12-09: "홈에 워크시트도 볼수있는 메뉴가 있어야하는데"): the teacher's sheets for this learner → worksheets.html
const WS_IC = '<svg viewBox="0 0 24 24"><path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4M9.5 12h6M9.5 15.5h6"/></svg>';
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-ws]'); if (!t) return; e.preventDefault(); e.stopPropagation(); location.href = wsHref('e'); }, true);
const wsBadge = () => { const n = newCount(); return n ? `<i class="ws-n">${n}</i>` : ''; };

const root = document.getElementById('shell');
const qs = new URLSearchParams(location.search);
const PAGES = ['home', 'path', 'songs', 'games', 'me', 'parents'];
const ALIAS = { lessons: 'path', stages: 'path', map: 'path', parent: 'parents', streak: 'me', rewards: 'me', profile: 'me' };
const BUDDY = {
  tata: { name: 'Tata', img: 'assets/img/chars/tata.webp', jump: 'assets/img/chars/tata-jump.webp', c1: '#ff9a4d', c2: '#7a2d0c' },
  bobo: { name: 'Bobo', img: 'assets/img/chars/bobo.webp', jump: 'assets/img/chars/bobo-jump.webp', c1: '#3a58ff', c2: '#1b2a8f' },
  nunu: { name: 'Nunu', img: 'assets/img/chars/nunu.webp', jump: 'assets/img/chars/nunu-jump.webp', c1: '#ffc83d', c2: '#7a4a00' },
};
const KIND = { song: 'Song', chant: 'Chant', learn: 'Lesson', story: 'Reading', review: 'Review', chest: 'Games', game: 'Game', mf: 'Words' };
const KIND_IC = { song: 'note', chant: 'mic', learn: 'book', story: 'book', review: 'star', chest: 'game', game: 'game', mf: 'book' };
const PART = { learn: ['Learn', 'book'], frame: ['Watch', 'play'], quiz: ['Check', 'star'], shelf: ['Games', 'game'] };
const svg = d => `<svg viewBox="0 0 24 24">${d}</svg>`;
const IC = {
  grid: svg('<rect x="4" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8"/>'),
  gift: svg('<rect x="4" y="9" width="16" height="11" rx="2"/><path d="M3 9h18M12 9v11M12 9c-1.5-3.5-5.5-4.5-6-2s3 2 6 2zM12 9c1.5-3.5 5.5-4.5 6-2s-3 2-6 2z"/>'),
  swap: svg('<path d="M7 7h11l-3-3M17 17H6l3 3"/>'),
  parent: svg('<circle cx="8.5" cy="7" r="3"/><circle cx="16.5" cy="10" r="2.3"/><path d="M3 19.5c.6-3.5 2.8-5.5 5.5-5.5s4.9 2 5.5 5.5M13.5 19.5c.3-2.4 1.5-3.8 3-3.8s2.7 1.4 3 3.8"/>'),
  speak: svg('<path d="M3.5 9.5h3.4L12 5v14l-5.1-4.5H3.5z"/><path d="M15.5 8.8a4.4 4.4 0 0 1 0 6.4"/><path d="M18.2 6.2a8 8 0 0 1 0 11.6"/>'),
  chev: svg('<path d="M6 9l6 6 6-6"/>'),
  right: svg('<path d="M9 5l7 7-7 7"/>'),
  left: svg('<path d="M15 5l-7 7 7 7"/>'),
  close: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  replay: svg('<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/>'),
  out: svg('<path d="M14 4h4.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14"/><path d="M10 8l-4 4 4 4M6 12h10"/>'),
  medal: svg('<circle cx="12" cy="14" r="6"/><path d="M8.5 9 6 3h4l2 4 2-4h4l-2.5 6"/>'),
  target: svg('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8"/>'),
  route: svg('<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8 17.5c4 0 3-5 6-6.5s2.5-3 2.5-3"/>'),
  week: svg('<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4M8 14h2M12 14h2M16 14h.5"/>'),
  bulb: svg('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>'),
  words: svg('<path d="M4 6h10M4 11h7M4 16h5"/><path d="M15 19v-7a3 3 0 0 1 6 0v7M15 15.5h6"/>'),
  chart: LINE.chart, guide: svg('<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 1 1.5 1.5z"/><path d="M7 8h1.5M15.5 8H17"/>'),
  faq: svg('<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.6"/><circle cx="12" cy="16.8" r=".6"/>'),
  login: svg('<path d="M10 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H10"/><path d="M14 8l4 4-4 4M18 12H8"/>'),
  chat: svg('<path d="M12 4.5c4.7 0 8.5 2.9 8.5 6.5s-3.8 6.5-8.5 6.5c-.8 0-1.6-.1-2.4-.3L5.5 19.5l.9-3.6C4.6 14.7 3.5 13 3.5 11c0-3.6 3.8-6.5 8.5-6.5z"/>'),
  compass: svg('<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>'),
};
const I = n => n === 'report' ? RI.report : LINE[n] || IC[n] || '';
const STAR3 = n => `<span class="e-stars">${[0, 1, 2].map(k => `<i class="${k < n ? 'on' : ''}">${LINE.star}</i>`).join('')}</span>`;
const wait = ms => new Promise(r => setTimeout(r, ms));
const ymd = d => d.toLocaleDateString('sv');
const pad2 = n => String(n).padStart(2, '0');

const at0 = ALIAS[qs.get('at')] || qs.get('at');
let api = null, page = PAGES.includes(at0) ? at0 : 'home', lessonN = 3, justKey = null, busy = false;
let songTab = 'Letter Chants', gameTab = 'all', ptab = new URLSearchParams(location.search).get('tab') || 'report';

// ---------------------------------------------------------------- the way in (FLOW_SKIN): splash + sign in on the neon floor
const brand = (sym, word) => `<wf-brand kind="lock" size="${sym}" tone="dark" word="${word}"></wf-brand>`;
const DECK = ['assets/words/sun.webp', 'assets/context/sam-boy.webp', 'assets/words/apple.webp', 'assets/img/chars/bobo-jump.webp', 'assets/words/sock.webp', 'assets/img/chars/nunu-jump.webp', 'assets/words/seal.webp', 'assets/img/chars/tata-jump.webp'];
const DECK_LAB = ['Sun', 'Sam', 'Apple', 'Bobo', 'Sock', 'Nunu', 'Seal', 'Tata'];
const DECK_C = ['#ff8a3d', '#8b5cff', '#ff4fa3', '#3a58ff', '#2ec5e6', '#ffb02e', '#14b8a6', '#b14bff'];
const deck = () => `<div class="e-deck" aria-hidden="true">${DECK.map((src, i) => `<span class="e-fc" style="--i:${i};--c:${DECK_C[i]};--x:${[6, 19, 33, 47, 61, 75, 88, 26][i]}%"><img src="${src}" alt=""><b>${DECK_LAB[i]}</b></span>`).join('')}</div>`;
window.FLOW_SKIN = {
  logo: `<div class="logo e-logo">${brand(48, 26)}</div>`,
  splash: ({ IC: F }) => `<div class="fs splash e-fs" data-s="splash">
      ${deck()}
      <div class="e-center">
        <div class="e-big">${brand(128, 66)}</div>
        <p class="tag">Learn sounds. Read words. Play together.</p>
        <div class="sp-load"><i id="spBar"></i></div>
        <button class="primary" id="spGo"><span>Press start</span>${F.next}</button>
        <small class="fine">POLY · From Phonics to Reading K · Lesson 3 · Ss</small>
      </div>
    </div>`,
  login: ({ IC: F }) => `<div class="fs login e-fs" data-s="login">
      ${deck()}
      <div class="e-lcenter">
        <div class="e-logo">${brand(64, 36)}</div>
        <p class="e-ltag">우리 아이와 함께하는 파닉스 · 레슨 3 · Ss</p>
        <form class="lg-form e-lcard" id="lgForm" autocomplete="off">
          <div class="e-lhead"><span class="e-lic">${F.user}</span><h2>학부모 로그인</h2><span class="e-tag">PARENTS</span></div>
          <label class="fld"><span>학부모 아이디</span><span class="inp">${F.user}<input id="lgId" placeholder="아이디 또는 이메일" autocomplete="username"></span></label>
          <label class="fld"><span>비밀번호</span><span class="inp">${F.lock}<input id="lgPw" type="password" placeholder="비밀번호" autocomplete="current-password"><button type="button" class="eye" id="lgEye" aria-label="비밀번호 보기">${F.eye}</button></span></label>
          <p class="err" id="lgErr"></p>
          <button class="primary wide" type="submit">${IC.login}<span>로그인</span></button>
          <div class="or"><span>간편 로그인</span></div>
          <div class="e-social"><button type="button" class="e-sbtn kakao" data-demo>${IC.chat}<span>카카오로 시작하기</span></button><button type="button" class="e-sbtn apple" data-demo><span>Apple로 계속하기</span></button></div>
          <div class="e-alt"><button type="button" class="e-guest" id="lgCode">${F.key}<span>반 코드로 시작</span></button><button type="button" class="e-guest" id="lgDemo">${IC.compass}<span>로그인 없이 둘러보기</span></button></div>
          <div class="code" id="lgCodeBox"><div class="cells">${'<input maxlength="1" inputmode="text">'.repeat(6)}</div><button type="button" class="primary sm" id="lgCodeGo">Go ${F.next}</button></div>
        </form>
      </div>
    </div>`,
};
// the neon floor (a perspective plane, like PF B's .floor) under the way in and the result screen
const FLOOR = '<div class="e-floor" aria-hidden="true"><div class="plane"></div></div><i class="e-horizon" aria-hidden="true"></i>';
const addFloor = el => { if (el && !el.querySelector(':scope > .e-floor')) el.insertAdjacentHTML('afterbegin', FLOOR); };
new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1 && n.classList.contains('flow')) addFloor(n); })))
  .observe(document.body, { childList: true, subtree: true });
document.querySelectorAll('.flow').forEach(addFloor);
// the easy-login buttons of the prototype open the app like "둘러보기" (nothing is sent anywhere)
document.addEventListener('click', e => { if (e.target.closest?.('[data-demo]')) document.getElementById('lgDemo')?.click(); });

// ---------------------------------------------------------------- stage (1280 × 800 design, scaled; phones like main.js fitStages)
let PH = '';
function fit() {
  const st = root.querySelector('.estage'); if (!st) return;
  const w = innerWidth, h = innerHeight, ar = w / h, pp = w <= 600 && h > w, pl = h <= 500 && w > h;
  document.body.classList.toggle('phone-portrait', pp); document.body.classList.toggle('phone-land', pl);
  let W = 1280, H = 800;
  if (pp) { W = 430; H = 430 / ar; }
  else if (pl) { W = Math.min(1500, Math.max(1320, 600 * ar)); H = Math.max(600, W / ar); }   // ≥ 1320 wide: 16:9 phones cut E off at 1067 (its phone-land buttons need a little over 1280)
  else if (ar >= 1.6) W = Math.min(1500, 800 * ar); else H = Math.min(1060, 1280 / ar);
  const k = Math.min(w / W, h / H);
  Object.assign(st.style, { width: W + 'px', height: H + 'px', transform: `translate(-50%, -50%) scale(${k})` });
  const mode = pp ? 'pp' : pl ? 'pl' : '';
  if (mode !== PH) { PH = mode; if (api && !busy && root.querySelector('#emain')?.innerHTML) render(); }
}
addEventListener('resize', () => { fit(); if (page === 'path' && !busy) drawLine(); });

new MutationObserver(() => {
  const scr = document.body.dataset.screen;
  document.body.dataset.page = scr === 'shell' ? page : scr === 'flow' ? 'flow' : 'learn';
}).observe(document.body, { attributes: true, attributeFilter: ['data-screen'] });

window.SHELL = {
  init(a) {
    api = a;
    root.innerHTML = `<div class="e-app">
      <div class="e-bg" aria-hidden="true"><i class="o1"></i><i class="o2"></i><i class="o3"></i><span class="grid"></span></div>
      <div class="estage" id="estage">
        <header class="e-top">
          <button class="e-brand" data-go="home" aria-label="With Family">${brand(42, 22)}</button>
          <nav class="e-tabs" id="etabs">${[['home', 'Home', 'home'], ['path', 'Stages', 'grid'], ['songs', 'Songs', 'note'], ['games', 'Games', 'game']]
            .map(([id, lab, ic]) => `<button class="e-tab" data-go="${id}">${I(ic)}<span>${lab}</span></button>`).join('')}<button class="e-tab e-ws" data-ws>${WS_IC}<span>Worksheets</span><b class="ewsn"></b></button></nav>
          <div class="e-tr">
            <span class="e-pill star" id="estars"></span>
            <button class="e-ibtn" id="esnd" aria-label="Sound"></button>
            <button class="e-pill lock" data-go="parents">${LINE.lock}<span>Parents</span></button>
            <button class="e-me" id="eme" data-go="me" aria-label="Me"></button>
          </div>
        </header>
        <main class="e-main" id="emain"></main>
        <nav class="e-bnav" id="ebnav">${[['home', 'Home', 'home'], ['path', 'Stages', 'grid'], ['songs', 'Songs', 'note'], ['games', 'Games', 'game'], ['me', 'Me', 'user']]
          .map(([id, lab, ic]) => `<button class="e-bt" data-go="${id}">${I(ic)}<span>${lab}</span></button>`).join('')}<button class="e-bt e-ws" data-ws aria-label="Worksheets">${WS_IC}<span>Sheets</span><b class="ewsn"></b></button></nav>
      </div>
    </div>`;
    root.querySelectorAll('.e-top [data-go], #ebnav [data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
    const snd = root.querySelector('#esnd');
    const drawSnd = () => { const m = api.A.isMuted?.(); snd.innerHTML = m ? api.I.mute : api.I.sound; snd.classList.toggle('off', !!m); };
    snd.onclick = () => { api.A.unlock(); api.A.setMuted?.(!api.A.isMuted?.()); drawSnd(); api.A.sfx.tap(); };
    drawSnd(); fit(); addFloor(document.getElementById('result'));
  },
  show(opts = {}) {
    if (opts.just) { page = 'path'; justKey = opts.just; lessonN = opts.lessonN || lessonN; }   // a finished stop → the level board
    render();
  },
  go: (p, n) => { if (n) lessonN = n; go(ALIAS[p] || p); },
};
function go(p) { if (busy) return; api.A.unlock(); api.A.sfx.tap(); page = ALIAS[p] || p; if (!PAGES.includes(page)) page = 'home'; justKey = null; render(); }

// ---------------------------------------------------------------- data
const me = () => api.learner() || { name: 'friend', buddy: 'tata' };
const buddyOf = m => BUDDY[m.buddy] || BUDDY.tata;
function streak() {
  const set = new Set(api.S.days), wk = d => { const w = d.getDay(); return w > 0 && w < 6; };
  const prev = d => { const x = new Date(d); do { x.setDate(x.getDate() - 1); } while (!wk(x)); return x; };
  let d = new Date(); if (!wk(d)) d = prev(d);
  if (!set.has(ymd(d))) d = prev(d);
  let cur = 0; while (set.has(ymd(d))) { cur++; d = prev(d); }
  return cur;
}
const focusLesson = () => lessons(api).find(l => l.n === lessonN && l.open) || lessons(api).find(l => l.open);
const level = () => { const s = stats(api).stars; return { lv: 1 + Math.floor(s / 12), xp: Math.round(100 * (s % 12) / 12) }; };
const ava = (m, cls = '') => { const b = buddyOf(m); return `<span class="e-ava ${cls}" style="--c1:${b.c1};--c2:${b.c2}"><i class="ring"></i><span class="face"><img src="${b.img}" alt=""></span></span>`; };
const kindChip = n => `<span class="e-kind">${I(KIND_IC[n.kind] || 'book')}<span>${KIND[n.kind] || 'Lesson'}</span></span>`;
const art = (src, lazy) => `<img class="${/assets\/(words|img)\//.test(src) ? 'obj' : ''}" src="${src}" alt=""${lazy ? ' loading="lazy"' : ''}>`;
const secOf = n => (n.sec || '').split(' · ')[0];
const weekDots = () => api.weekDays().map((d, i) => `<span class="ewd${api.S.days.includes(d) ? ' on' : ''}${i === api.todayIdx() ? ' today' : ''}"><i></i><small>${['M', 'T', 'W', 'T', 'F'][i]}</small></span>`).join('');
function songPicks(l) {
  const c = api.PLAN.catalog, out = [];
  c.letterChants.forEach((x, i) => { if (x.label.startsWith(l.letter + '-')) out.push({ x, k: 'letterChants', i, t: 'Letter Chant' }); });
  c.chants.forEach((x, i) => { if (x.label.startsWith(`Lesson ${l.n}`)) out.push({ x, k: 'chants', i, t: 'Lesson Chant' }); });
  ['Alphabet Song', 'Dance with ABC'].forEach(g => { const i = c.songs.findIndex(s => s.group === g); if (i >= 0) out.push({ x: c.songs[i], k: 'songs', i, t: g }); });
  return out.slice(0, 6);
}
const songLabel = o => o.k === 'letterChants' ? o.x.label.replace('-', ' · ') : o.x.label.replace(/^Lesson \d · /, '');

// ---------------------------------------------------------------- render
function render() {
  const main = root.querySelector('#emain'); if (!main) return;
  root.querySelectorAll('.e-tab, .e-bt').forEach(b => b.classList.toggle('on', b.dataset.go === page));
  root.querySelectorAll('.ewsn').forEach(x => { x.innerHTML = wsBadge(); });
  const m = me();
  root.querySelector('#eme').innerHTML = ava(m, 'sm');
  root.querySelector('#estars').innerHTML = `${LINE.star}<b>${stats(api).stars}</b>`;
  root.querySelector('.e-app').dataset.page = page;
  if (document.body.dataset.screen === 'shell' || !document.body.dataset.screen) document.body.dataset.page = page;
  main.dataset.page = page;
  main.innerHTML = VIEW[page]();
  main.scrollTop = 0;
  main.querySelectorAll('[data-i]').forEach((el, i) => el.style.setProperty('--i', i));
  main.classList.remove('in'); void main.offsetWidth; main.classList.add('in');
  bind(main);
  AFTER[page]?.(main);
}

const VIEW = {
  // ---- HOME: the arcade bento
  home() {
    const m = me(), l = focusLesson(), { lv, xp } = level(), k = streak();
    const curI = l.stops.findIndex(x => x.st === 'cur'), c = l.stops[curI];
    const from = Math.max(0, Math.min((curI < 0 ? l.total : curI) - 1, l.total - 3)), rows = l.stops.slice(from, from + 3);
    const row = x => { const n = x.it.n, st = x.st;
      return `<li class="e-mrow is-${st}" ${st !== 'lock' ? `data-stop="${n.id}"` : 'data-locked'}><span class="th">${art(stopArt(n))}</span>
        <span class="tx"><b>${esc(n.name)}</b>${st === 'done' ? STAR3(x.stars) : st === 'cur' ? '<em class="now">NOW</em>' : `<em>${KIND[n.kind] || 'Lesson'}</em>`}</span>
        <span class="st">${st === 'done' ? LINE.check : st === 'cur' ? LINE.play : LINE.lock}</span></li>`; };
    const hero = c ? (() => { const n = c.it.n, parts = (n.parts || []).map(p => PART[p.type] || PART.learn);
      return `<article class="e-today" data-i data-stop="${n.id}"><i class="glow"></i>
        <div class="ringwrap"><i class="ring"></i><i class="ring2"></i><span class="core">${art(stopArt(n))}</span></div>
        <img class="hero" src="${buddyOf(m).jump}" alt="">
        <div class="tinfo">
          <span class="tchip">${LINE.flame}<span>Today's stop</span></span>
          <h2 class="ttitle">${esc(n.name)}</h2>
          <div class="tmeta">${kindChip(n)}<span>${IC.grid}<span>Stop ${curI + 1} of ${l.total}</span></span></div>
          ${parts.length > 1 ? `<div class="troute">${parts.map(([t, ic], i) => `${i ? `<i class="ar">${IC.right}</i>` : ''}<span>${I(ic)}<span>${t}</span></span>`).join('')}</div>` : ''}
        </div>
        <button class="playpill" data-stop="${n.id}" aria-label="Play ${esc(n.name)}"><span class="pc">${LINE.play}</span><b>PLAY</b></button>
      </article>`; })()
      : `<article class="e-today clear" data-i><i class="glow"></i>
        <div class="ringwrap"><i class="ring"></i><i class="ring2"></i><span class="core"><img src="assets/img/chars/classmate-group.webp" alt=""></span></div>
        <div class="tinfo"><span class="tchip">${LINE.star}<span>Lesson ${l.n} · ${l.up}${l.letter}</span></span><h2 class="ttitle">All clear!</h2><div class="tmeta"><span>${LINE.star}<span>${l.total} stops cleared</span></span></div></div>
        <button class="playpill" data-go="path"><span class="pc">${IC.grid}</span><b>STAGES</b></button></article>`;
    const songs = songPicks(l);
    return `<section class="e-page e-home">
      <aside class="e-col e-left">
        <button class="e-card e-prof" data-i data-go="me">${ava(m)}<span class="pinfo"><b class="pname">${esc(m.name)}</b><span class="plv">LV <em>${lv}</em> · Lesson ${l.n} · ${l.up}${l.letter}</span><span class="xpbar"><i style="width:${Math.max(6, xp)}%"></i></span></span><span class="pswap">${IC.swap}</span></button>
        <article class="e-card e-mine" data-i>
          <header class="chead"><div><h2>My lesson</h2><span class="online"><i class="c"></i>${l.done} done<i class="p"></i>${l.total - l.done} to go</span></div><button class="e-see" data-go="path" aria-label="All stops">${IC.right}</button></header>
          <ol class="e-mlist">${rows.map(row).join('')}</ol>
          <div class="e-mreward"><span class="gi">${IC.gift}</span><span class="mbar"><i style="width:${Math.max(4, Math.round(100 * l.done / l.total))}%"></i><span>${l.done} / ${l.total}</span></span></div>
        </article>
      </aside>
      ${hero}
      <aside class="e-col e-right">
        <button class="e-card e-note" data-i data-go="me"><span class="nimg">${LINE.flame}</span><span class="ntext"><b>${k}-day streak</b><span class="e-week">${weekDots()}</span></span></button>
        <article class="e-card e-pop" data-i>
          <header class="chead"><h2>Songs &amp; chants</h2><button class="e-see" data-go="songs" aria-label="All songs">${IC.right}</button></header>
          <ul class="e-plist">${songs.map(o => `<li class="e-prow" data-play="${o.k}:${o.i}"><span class="pth"><img src="${o.x.thumb}" alt="" loading="lazy"></span><span class="tx"><b>${esc(songLabel(o))}</b><small>${I(o.k === 'songs' ? 'note' : 'mic')}${o.t}</small></span><span class="ppill">${LINE.play}</span></li>`).join('')}</ul>
        </article>
      </aside>
      <section class="e-railbox" data-i>
        <header class="rhead"><h2>${IC.grid}<span>All stops</span></h2>${lswitch(l, true)}<div class="rnav"><button class="e-see" data-rail="-1" aria-label="Back">${IC.left}</button><button class="e-see" data-rail="1" aria-label="More">${IC.right}</button></div></header>
        <div class="e-rail" id="erail">${l.stops.map((x, i) => { const n = x.it.n;
          return `<button class="e-rc is-${x.st}" ${x.st !== 'lock' ? `data-stop="${n.id}"` : 'data-locked'}><span class="cv">${art(stopArt(n), 1)}</span>
            <span class="no">${pad2(i + 1)}</span>${x.st === 'cur' ? '<span class="tg">NOW</span>' : x.st === 'lock' ? `<span class="lk">${LINE.lock}</span>` : ''}
            <span class="nm"><b>${esc(n.name)}</b>${x.st === 'done' ? STAR3(x.stars) : ''}</span></button>`; }).join('')}</div>
      </section>
    </section>`;
  },
  // ---- STAGE SELECT: the lesson's stops as a level board joined by a neon line
  path() {
    const l = focusLesson();
    const ji = justKey ? l.stops.findIndex(x => x.it.key === justKey) : -1, curI = l.stops.findIndex(x => x.st === 'cur');
    let sec = null;
    const tiles = l.stops.map((x, i) => {
      const n = x.it.n, st = ji >= 0 && curI > ji && i === curI ? 'wait' : x.st, s = secOf(n), first = s !== sec; sec = s;
      return `<button class="e-lv is-${st}${i === ji ? ' just' : ''}" data-ni="${i}" ${x.st !== 'lock' ? `data-stop="${n.id}"` : 'data-locked'}>
        <span class="th">${art(stopArt(n), 1)}</span>
        <span class="no">${pad2(i + 1)}</span>${first ? `<span class="sec">${esc(s)}</span>` : ''}
        <b>${esc(n.name)}</b>
        <span class="ft">${x.st === 'done' ? STAR3(x.stars) : st === 'cur' ? `<span class="play">${LINE.play}<span>Play</span></span>` : `<span class="lk">${LINE.lock}</span>`}</span>
      </button>`;
    }).join('');
    return `<section class="e-page e-path">
      <header class="e-phead" data-i>
        <h1 class="e-ktitle"><i class="a1">${LINE.play}</i><span>Stage select</span><i class="a2">${LINE.play}</i></h1>
        <p>Lesson ${l.n} · ${l.up}${l.letter} · <b>${l.done}</b> of ${l.total} cleared</p>
        ${lswitch(l)}
      </header>
      <div class="e-board" id="eboard"><svg class="e-line" id="eline"></svg>${tiles}</div>
    </section>`;
  },
  songs() {
    const c = api.PLAN.catalog, tabs = ['Letter Chants', 'Lesson Chants', 'Alphabet Song', 'Dance with ABC'];
    const list = songTab === 'Letter Chants' ? c.letterChants.map((x, i) => ({ x, k: 'letterChants', i })) : songTab === 'Lesson Chants' ? c.chants.map((x, i) => ({ x, k: 'chants', i })) : c.songs.map((x, i) => ({ x, k: 'songs', i })).filter(o => o.x.group === songTab);
    return `<section class="e-page e-list">
      <header class="e-phead row" data-i><h1 class="e-ktitle sm"><span>Songs &amp; chants</span></h1>
        <div class="e-chips">${tabs.map(t => `<button class="${t === songTab ? 'on' : ''}" data-tab="${t}">${t}</button>`).join('')}</div></header>
      <div class="e-cards">${list.map(o => `<button class="e-gc" data-i data-play="${o.k}:${o.i}"><span class="cv"><img src="${o.x.thumb}" alt="" loading="lazy"></span><span class="pp">${LINE.play}</span><b>${esc(songLabel(o))}</b></button>`).join('')}</div>
    </section>`;
  },
  // ---- ALL GAMES (the extra page)
  games() {
    const c = api.PLAN.catalog, T = [['all', 'All'], ['games', 'Our games'], ['pictureGames', 'Picture games'], ['glearning', 'G-Learning']];
    const ks = gameTab === 'all' ? ['games', 'pictureGames', 'glearning'] : [gameTab];
    const tag = { games: 'POLY', pictureGames: 'Picture', glearning: 'G-Learning' };
    const list = ks.flatMap(k => c[k].map((x, i) => ({ x, k, i })));
    return `<section class="e-page e-list">
      <header class="e-phead row" data-i><h1 class="e-ktitle sm">${IC.grid}<span>All games</span></h1>
        <div class="e-chips">${T.map(([k, t]) => `<button class="${k === gameTab ? 'on' : ''}" data-gtab="${k}">${t}<small>${k === 'all' ? c.games.length + c.pictureGames.length + c.glearning.length : c[k].length}</small></button>`).join('')}</div></header>
      <div class="e-cards games">${list.map(o => `<button class="e-gc" data-i data-play="${o.k}:${o.i}"><span class="cv"><img src="${o.x.thumb}" alt="" loading="lazy"></span><span class="gt">${tag[o.k]}</span><span class="pp">${LINE.play}</span><b>${esc(o.x.label)}</b></button>`).join('')}</div>
    </section>`;
  },
  me() {
    const s = stats(api), b = badges(api), m = me(), l = focusLesson(), { lv, xp } = level(), k = streak();
    const bic = { starter: LINE.star, song: LINE.note, blend: LINE.book, games: LINE.game, l1: '<em>Mm</em>', l3: '<em>Ss</em>' };
    const rec = l.stops.filter(x => x.st === 'done').slice(-4).reverse();
    return `<section class="e-page e-mepage">
      <article class="e-card e-mecard" data-i>${ava(m, 'xl')}<b class="nm">${esc(m.name)}</b><span class="e-lvchip">LV ${lv}</span>
        <span class="xpbar"><i style="width:${Math.max(6, xp)}%"></i></span><small>Lesson ${l.n} · ${l.up}${l.letter} · ${l.done} of ${l.total} stops</small>
        <div class="btns"><button class="e-ghost" id="eSwitch">${IC.swap}<span>Switch player</span></button><button class="e-ghost" id="eOut">${IC.out}<span>Sign out</span></button></div></article>
      <div class="e-meright">
        <div class="e-stats">${[['star', 'Stars', s.stars], ['book', 'Stops', s.stops], ['note', 'Songs', s.songs], ['game', 'Games', s.games]]
          .map(([ic, t, v], i) => `<div class="e-card e-stat s${i}" data-i><span class="ic">${I(ic)}</span><b>${v}</b><small>${t}</small></div>`).join('')}</div>
        <article class="e-card e-streak" data-i><span class="fl">${LINE.flame}</span><div><b>${k}-day streak</b><small>Learn a little every weekday.</small></div><span class="e-week big">${weekDots()}</span></article>
        <h3 class="e-sec" data-i>Badges</h3>
        <div class="e-badges">${b.map(x => `<div class="e-badge${x.on ? ' on' : ''}" data-i><span class="md">${IC.medal}<i>${bic[x.id] || LINE.star}</i></span><small>${x.name}</small></div>`).join('')}</div>
        <h3 class="e-sec" data-i>Recent stops</h3>
        <div class="e-recent">${rec.length ? rec.map(x => `<div class="e-rec" data-i><span class="th">${art(stopArt(x.it.n))}</span><b>${esc(x.it.n.name)}</b>${STAR3(x.stars)}</div>`).join('') : '<p class="e-empty">Clear a stop and it shows up here.</p>'}</div>
      </div>
    </section>`;
  },
  // ---- PARENTS: PF B parent center — a dark modal with a left sidebar over the dimmed arcade
  parents() {
    const m = me(), l = focusLesson();
    const MENU = [['report', '리포트', 'report'], ['goals', '학습 목표', 'target'], ['flow', '학습 흐름', 'route'], ['week', '이번 주', 'week'], ['help', '도와주는 법', 'bulb'], ['words', '낱말 · 문장', 'words'], ['prog', '진행', 'chart'], ['guide', '사용 가이드', 'guide'], ['faq', '자주 묻는 질문', 'faq'], ['settings', '설정', 'gear']];
    return `<section class="e-page e-parents">
      <div class="e-under" aria-hidden="true">${VIEW.home()}</div>
      <div class="e-modal" data-i>
        <aside class="e-side">
          <div class="e-sh"><b>부모님</b><span class="e-tag">PARENTS</span></div>
          <button class="e-kid" data-go="me">${ava(m, 'sm')}<span><b>${esc(m.name)}</b><small>Lesson ${l.n} · ${l.up}${l.letter} · ${l.done}/${l.total}칸</small></span>${IC.swap}</button>
          <nav class="e-menu">${MENU.map(([k, t, ic]) => `<button class="${k === ptab ? 'on' : ''}" data-ptab="${k}">${I(ic)}<span>${t}</span></button>`).join('')}</nav>
        </aside>
        <div class="e-pbody">
          <header class="e-ph"><div><small>${esc((LESSON_GOALS[l.n] || {}).title || `Lesson ${l.n}`)}</small><h2>${(MENU.find(x => x[0] === ptab) || MENU[0])[1]}</h2></div>${lswitch(l)}<button class="e-x" data-go="home" aria-label="닫기">${IC.close}</button></header>
          <div class="e-pcont" id="epcont">${(PANEL[ptab] || PANEL.report)(l)}</div>
        </div>
      </div>
    </section>`;
  },
};
// the lesson button (js/lessonpick.js) where the lesson chips were (user 2026-12-09: "레슨선택은 A로 할께")
const lswitch = (l, compact = false) => `<div class="e-sw e-lpw">${lessonButton(l.n, { info: infoFromApi(api), compact })}</div>`;

// the parent panels (Korean)
const PANEL = {
  report() { return '<div class="e-rp" data-rp></div>'; },
  settings() { return '<div class="e-set" data-bgp-ui></div>'; },
  goals(l) {
    const LG = LESSON_GOALS[l.n] || { summary: '', goals: [] }, done = new Set(l.stops.filter(x => x.st === 'done').map(x => x.it.n.id));
    const MAP = GOAL_STOPS[l.n] || [];   // the shared goal → stops map (js/goals.js)
    const ok = i => l.n !== 1 ? (MAP[i] || []).every(id => done.has(id)) : l.done === l.total;
    return `<p class="e-lead">${LG.summary}</p>
      <ol class="e-goals">${LG.goals.map((g, i) => `<li class="${ok(i) ? 'done' : ''}"><span class="no">${ok(i) ? LINE.check : i + 1}</span><div><b>${g.t}</b><p>${g.d}</p></div>${ok(i) ? '<em>완료</em>' : ''}</li>`).join('')}</ol>`;
  },
  flow(l) {
    let grp = null;
    return `<p class="e-lead">한 레슨은 ${l.total}칸이에요. 노래 · 본학습 · 확인 · 게임이 순서대로 이어져요. 열린 칸을 누르면 바로 시작해요.</p>
      <div class="e-flow">${l.stops.map((x, i) => { const n = x.it.n, g = secOf(n), h = g !== grp ? (grp = g, `<h5>${esc(g)}</h5>`) : '';
        return `${h}<button class="e-frow is-${x.st}" ${x.st !== 'lock' ? `data-stop="${n.id}"` : 'data-locked'}><span class="no">${x.st === 'done' ? LINE.check : pad2(i + 1)}</span><span class="tx"><b>${esc(n.name)}</b>${STOP_GOALS[n.id] ? `<em>${STOP_GOALS[n.id].goal}</em>` : ''}</span>${x.st === 'done' ? STAR3(x.stars) : x.st === 'cur' ? `<span class="go">${LINE.play}</span>` : `<span class="lk">${LINE.lock}</span>`}</button>`; }).join('')}</div>`;
  },
  week(l) {
    const LG = LESSON_GOALS[l.n] || { week: [] }, DAYS = ['월', '화', '수', '목', '금'], t = api.todayIdx();
    return `<p class="e-lead">하루 10~15분, 두세 칸이면 충분해요. 오늘 할 일은 분홍색이에요.</p>
      ${LG.week.length ? `<ol class="e-wk">${LG.week.map((w, i) => `<li class="${i === t ? 'today' : ''}${api.S.days.includes(api.weekDays()[i]) ? ' on' : ''}"><span>${DAYS[i]}</span><p>${esc(w.replace(/^. · /, ''))}</p>${api.S.days.includes(api.weekDays()[i]) ? `<em>${LINE.check}</em>` : ''}</li>`).join('')}</ol>` : '<p class="e-empty">이 레슨은 주간 계획이 아직 없어요.</p>'}`;
  },
  help(l) {
    const c = l.stops.find(x => x.st === 'cur'), g = c && STOP_GOALS[c.it.n.id];
    return `${c && g ? `<article class="e-box hot"><small>지금 할 칸 · ${esc(c.it.n.name)}</small><b>${g.goal}</b><p>${g.how}</p><button class="e-gpill" data-stop="${c.it.n.id}">${LINE.play}<span>이 칸 바로 시작</span></button></article>` : ''}
      <ul class="e-tips"><li>${IC.bulb}<span>정답을 알려 주기보다 소리를 함께 말해 보세요.</span></li><li>${IC.speak}<span>글자 이름(${{ 1: '엠', 2: '에이', 3: '에스' }[l.n] || '에스'})보다 소리(/${l.letter}/)를 강조해 주세요.</span></li><li>${IC.parent}<span>끝나면 "오늘 무슨 소리 배웠어?" 하고 물어봐 주세요.</span></li><li>${LINE.star}<span>확인 문제에서 틀리면 별이 하나 줄어요. 다시 하면 별을 다시 받을 수 있어요.</span></li></ul>`;
  },
  words(l) {
    const LG = LESSON_GOALS[l.n] || { words: [], sentences: [] };
    return `<p class="e-lead">누르면 소리가 나요. 아이와 번갈아 따라 말해 보세요.</p>
      <h5 class="e-h5">낱말</h5><div class="e-wchips">${LG.words.map(w => `<button data-say="w:${w}">${IC.speak}<span>${w === 'sam' ? 'Sam' : w}</span></button>`).join('')}</div>
      <h5 class="e-h5">문장</h5><div class="e-sents">${LG.sentences.map(x => `<button data-say="${x.key}">${IC.speak}<span>${esc(x.text)}</span></button>`).join('')}</div>`;
  },
  prog(l) {
    const s = stats(api), k = streak(), weak = (api.S.weak || []).filter(w => /^[a-z]+$/.test(w)).slice(0, 10);
    return `<div class="e-nums"><div><b>${l.done}<small>/${l.total}</small></b><span>끝낸 칸</span></div><div><b>${s.stars}</b><span>모은 별</span></div><div><b>${k}</b><span>연속 학습일</span></div><div><b>${s.songs + s.games}</b><span>노래 · 게임</span></div></div>
      <h5 class="e-h5">이번 주</h5><div class="e-week big">${weekDots()}</div>
      <h5 class="e-h5">다시 볼 낱말</h5>${weak.length ? `<div class="e-wchips">${weak.map(w => `<button data-say="w:${w}">${IC.speak}<span>${w}</span></button>`).join('')}</div>` : '<p class="e-empty">다시 볼 낱말이 아직 없어요. 확인 문제에서 틀린 낱말이 여기에 모여요.</p>'}`;
  },
  guide() {
    return `<p class="e-lead">한 칸 안에서 본학습 → 챈트 → 확인 → 게임이 이어져요. 아이 옆에서 이 순서만 따라가 주세요.</p>
      <div class="e-dflow">${DAY_FLOW.map((f, i) => `${i ? `<i class="ar">${IC.right}</i>` : ''}<div class="nd n-${f.k}"><span class="hx">${LINE[f.icon]}</span><b>${f.t}</b><small>${f.d}</small></div>`).join('')}</div>
      <ol class="e-steps">${APP_STEPS.map((x, i) => `<li><span class="no">${i + 1}</span><div><b>${x.t}</b><p>${x.d}</p></div></li>`).join('')}</ol>
      <button class="e-gpill" data-guide>${IC.replay}<span>가이드 다시 보기</span></button>`;
  },
  faq() {
    return `<div class="e-faq">${FAQ.map((f, i) => `<details${i ? '' : ' open'}><summary><span>${f.q}</span>${IC.chev}</summary><p>${f.a}</p></details>`).join('')}</div>`;
  },
};

// ---------------------------------------------------------------- after render
const AFTER = {
  home(main) {
    const rail = main.querySelector('#erail'); if (!rail) return;
    const cur = rail.querySelector('.is-cur');
    if (cur) requestAnimationFrame(() => { rail.scrollLeft = Math.max(0, cur.offsetLeft - rail.clientWidth / 2 + cur.offsetWidth / 2); });
    main.querySelectorAll('[data-rail]').forEach(b => b.onclick = () => { api.A.sfx.tap(); rail.scrollBy({ left: +b.dataset.rail * rail.clientWidth * .8, behavior: 'smooth' }); });
    rail.onwheel = e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { rail.scrollLeft += e.deltaY; e.preventDefault(); } };
  },
  path(main) {
    const board = main.querySelector('#eboard'), tiles = [...board.querySelectorAll('.e-lv')];
    const cols = PH === 'pp' ? 2 : 6;
    tiles.forEach((t, i) => { const r = Math.floor(i / cols), c = r % 2 ? cols - 1 - (i % cols) : i % cols; t.style.gridRow = r + 1; t.style.gridColumn = c + 1; t.classList.toggle('rev', r % 2 === 1); });
    drawLine();
    const l = focusLesson(), ji = justKey ? l.stops.findIndex(x => x.it.key === justKey) : -1, curI = l.stops.findIndex(x => x.st === 'cur');
    const focusT = tiles[ji >= 0 ? ji : curI >= 0 ? curI : 0];
    const toTile = (t, smooth) => { if (PH !== 'pp' || !t) return; main.scrollTo({ top: Math.max(0, board.offsetTop + t.offsetTop - main.clientHeight / 2 + t.offsetHeight / 2), behavior: smooth ? 'smooth' : 'instant' }); };
    requestAnimationFrame(() => toTile(focusT));
    if (ji < 0) return;
    // back from a finished stop: its stars pop one by one, the neon line runs on, the next level opens
    busy = true; justKey = null;
    const jt = tiles[ji], stars = [...jt.querySelectorAll('.e-stars i')];
    (async () => {
      await wait(450);
      for (let q = 0; q < stars.length; q++) { stars[q].classList.add('pop'); if (stars[q].classList.contains('on')) api.A.sfx.star?.(q); await wait(220); }
      await wait(300);
      if (curI > ji) {
        drawLine(curI); api.A.sfx.hop?.();
        await wait(820);
        const ct = tiles[curI];
        ct.classList.remove('is-wait'); ct.classList.add('is-cur', 'open');
        ct.querySelector('.ft').innerHTML = `<span class="play">${LINE.play}<span>Play</span></span>`;
        toTile(ct, true);
        api.A.sfx.good?.();
      }
      busy = false;
    })();
  },
  parents(main) {
    mountReports(main, api, focusLesson().n, { switch: false }); mountBg(main, 'e', { dark: true, tap: () => api.A.sfx.tap() });
    main.querySelectorAll('[data-ptab]').forEach(b => b.onclick = () => {
      api.A.sfx.tap(); ptab = b.dataset.ptab;
      main.querySelectorAll('[data-ptab]').forEach(x => x.classList.toggle('on', x === b));
      const l = focusLesson(), pc = main.querySelector('#epcont');
      pc.innerHTML = PANEL[ptab](l); pc.scrollTop = 0; pc.classList.remove('in'); void pc.offsetWidth; pc.classList.add('in');
      main.querySelector('.e-ph h2').textContent = b.querySelector('span').textContent;
      bind(pc); mountReports(pc, api, l.n, { switch: false }); mountBg(pc, 'e', { dark: true, tap: () => api.A.sfx.tap() });
    });
  },
};
/** the neon line through the level tiles (centres), lit up to `upTo` (default: the current level) */
function drawLine(upTo) {
  const board = root.querySelector('#eboard'), line = board?.querySelector('#eline'); if (!line) return;
  const tiles = [...board.querySelectorAll('.e-lv')]; if (!tiles.length) return;
  const W = board.scrollWidth, H = board.scrollHeight;
  const pts = tiles.map(t => { const th = t.querySelector('.th'); return { x: t.offsetLeft + t.offsetWidth / 2, y: t.offsetTop + th.offsetTop + th.offsetHeight / 2 }; });
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x} ${p.y}`).join(' ');
  const l = focusLesson(), cur = upTo ?? Math.max(l.stops.map(x => x.st).lastIndexOf('done'), l.stops.findIndex(x => x.st === 'cur'));
  const lit = cur > 0 ? pts.slice(0, cur + 1).map((p, i) => `${i ? 'L' : 'M'}${p.x} ${p.y}`).join(' ') : '';
  const prevLit = line.querySelector('.lit')?.getAttribute('d');
  line.setAttribute('width', W); line.setAttribute('height', H); line.setAttribute('viewBox', `0 0 ${W} ${H}`);
  line.innerHTML = `<defs><linearGradient id="eneon" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2ee6ff"/><stop offset=".5" stop-color="#8b5cff"/><stop offset="1" stop-color="#ff4fa3"/></linearGradient></defs>
    <path class="trk" d="${d}"/>${lit ? `<path class="lit${upTo != null && prevLit ? ' grow' : ''}" d="${lit}"/>` : ''}`;
  const g = line.querySelector('.lit.grow');
  if (g) { const L = g.getTotalLength(), p0 = prevLit ? (() => { const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'path'); tmp.setAttribute('d', prevLit); line.appendChild(tmp); const v = tmp.getTotalLength(); tmp.remove(); return v; })() : 0;
    g.style.strokeDasharray = `${L} ${L}`; g.style.strokeDashoffset = L - p0; requestAnimationFrame(() => requestAnimationFrame(() => { g.style.transition = 'stroke-dashoffset .8s cubic-bezier(.4,0,.2,1)'; g.style.strokeDashoffset = 0; })); }
}

// ---------------------------------------------------------------- actions
function startStop(id, el) {
  const x = lessons(api).flatMap(l => l.stops).find(s => s.it.n.id === id && s.it.L.n === focusLesson().n);
  if (!x || x.st === 'lock') return;
  api.A.unlock(); api.A.sfx.tap(); el?.classList.add('press'); api.startLesson(x.it);
}
function bind(main) {
  main.querySelectorAll('[data-go]').forEach(el => el.onclick = e => { e.stopPropagation(); go(el.dataset.go); });
  main.querySelectorAll('[data-stop]').forEach(el => el.onclick = e => { e.stopPropagation(); if (!busy) startStop(el.dataset.stop, el); });
  main.querySelectorAll('[data-locked]').forEach(el => el.onclick = e => { e.stopPropagation(); api.A.sfx.locked?.(); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); });
  main.querySelectorAll('[data-tab]').forEach(el => el.onclick = () => { api.A.sfx.tap(); songTab = el.dataset.tab; render(); });
  main.querySelectorAll('[data-gtab]').forEach(el => el.onclick = () => { api.A.sfx.tap(); gameTab = el.dataset.gtab; render(); });
  main.querySelectorAll('[data-lesson]').forEach(b => b.onclick = e => { e.stopPropagation(); api.A.sfx.tap(); lessonN = +b.dataset.lesson; justKey = null; render(); });
  mountLessonPick(main, api, { current: focusLesson().n, onPick: n => { lessonN = n; justKey = null; render(); } });
  main.querySelectorAll('[data-say]').forEach(el => el.onclick = () => { api.A.unlock(); api.A.stopVoice?.(); api.A.say(el.dataset.say); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); });
  main.querySelectorAll('[data-play]').forEach(el => el.onclick = () => {
    const [k, i] = el.dataset.play.split(':'), item = api.PLAN.catalog[k][+i];
    api.A.unlock(); api.A.sfx.tap();
    api.playItem({ ...item, type: 'frame', group: k === 'songs' ? item.group : k === 'chants' ? 'Lesson Chant' : k === 'letterChants' ? 'Letter Sound Chant' : 'Game' }, /song|chant/i.test(k) ? 'song' : 'game');
  });
  main.querySelectorAll('[data-guide]').forEach(el => el.onclick = () => { api.A.sfx.tap(); location.href = 'e.html?at=guide'; });
  const sw = main.querySelector('#eSwitch'), so = main.querySelector('#eOut');
  if (sw) sw.onclick = () => { api.A.sfx.tap(); api.switchLearner(); };
  if (so) so.onclick = () => { api.A.sfx.tap(); api.signOut(); };
}
