// Concept B — "Kidzoo" (ref ③: Kidzoo app animation, Pinterest 1141169993049760931; ref3.jpg / ref3_sheet.jpg / ref3.mp4).
// Warm cream page around white rounded tiles, near-black geometric type, one orange (the GO button), teal links, a colourful
// letter wordmark. The point is the motion, and only at the moments that matter: a tile's picture flies into the next page's
// header (and back), a picked letter flies out of the right-hand column to the middle while the old one slides down and fades,
// the step cards slide along under their numbered page dots, and a finished step pops its stars then slides on to the next.
// Company art only (word pictures, POLY in context pages, content thumbnails, Tata / Bobo / Nunu); line icons on buttons.
import { lessons, stats, badges, featured, esc, LINE, stopArt } from './shell-common.js';
import { LESSON_GOALS, STOP_GOALS, GOAL_STOPS } from './goals.js';
import { mountReports } from './report.js';
import { mountBg } from './bgpick.js';   // 화면 색 (parent setting)
import { GUIDE_SLIDES, DAY_FLOW, APP_STEPS, FAQ } from './guide.js';
import { newCount, wsHref } from './ws-data.js';
import { lessonButton, todayPill, mountLessonPick, infoFromApi } from './lessonpick.js';

// Worksheets (user 2026-12-09: "홈에 워크시트도 볼수있는 메뉴가 있어야하는데"): the teacher's sheets for this learner → worksheets.html
const WS_IC = '<svg viewBox="0 0 24 24"><path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4M9.5 12h6M9.5 15.5h6"/></svg>';
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-ws]'); if (!t) return; e.preventDefault(); e.stopPropagation(); location.href = wsHref('b'); }, true);

const root = document.getElementById('shell');
const COLS = ['#ff5c8a', '#3fbf7f', '#4a8cf0', '#f39a2b', '#f2bd00', '#a66cf0', '#22b0a0', '#ff6b5c'];
const ROT = [-4, 3, -2, 4, -3, 2, -4, 3];
const ABC = 'abcdefghijklmnopqrstuvwxyz';
const LESSON_OF = { m: 1, a: 2, s: 3, t: 4, p: 5 };
const PICS = new Set(['apple', 'ball', 'fish', 'mop', 'sun', 'moon', 'sock', 'map', 'ten', 'kite', 'egg', 'man']);
const VOICED = new Set(['m', 's', 'a']);
const BUDDY = { tata: { img: 'assets/img/chars/tata.webp', bg: '#ffe6d3' }, bobo: { img: 'assets/img/chars/bobo.webp', bg: '#dde9ff' }, nunu: { img: 'assets/img/chars/nunu.webp', bg: '#fff1c2' } };
const wait = ms => new Promise(r => setTimeout(r, ms));
const PARENT = '<svg viewBox="0 0 24 24"><circle cx="8.5" cy="7" r="3"/><circle cx="16.5" cy="10" r="2.3"/><path d="M3 19.5c.6-3.5 2.8-5.5 5.5-5.5s4.9 2 5.5 5.5M13.5 19.5c.3-2.4 1.5-3.8 3-3.8s2.7 1.4 3 3.8"/></svg>';
// which Lesson 3 stops make up each lesson goal (goals.js order): sound · blending · sentences · HFW · writing
// GOAL_STOPS: the shared goal → stops map (js/goals.js)
const LETTER_NAME = { 1: '엠', 2: '에이', 3: '에스' };
const PICTURED = new Set(['sun', 'sock', 'seal', 'sink', 'soap', 'saw', 'see', 'sip', 'soup', 'spoon', 'seven', 'moon', 'milk', 'mop', 'map', 'mouse', 'mug', 'man',
  'apple', 'ant', 'ax', 'cat', 'bag', 'fan', 'can', 'cap', 'hat', 'van', 'jam', 'pan', 'bat']);
const EASE = 'cubic-bezier(.45, 0, .2, 1)';

/** the wordmark: every letter its own colour and tilt (typeset, no pictures of letters) */
export const WM = (txt, cls = '') => `<span class="wm ${cls}" aria-label="${txt}">${[...txt].map((c, i) => c === ' ' ? '<i class="sp"></i>'
  : `<b style="--c:${COLS[i % COLS.length]};--r:${ROT[i % ROT.length]}deg;--i:${i}">${c}</b>`).join('')}</span>`;
const letterCol = ch => COLS[ABC.indexOf(ch.toLowerCase()) % COLS.length];

let pLesson = 3;   // the lesson the Parents page shows (chips switch it)
let api = null, page = 'home', lessonN = 3, pick = 's', songTab = 'Alphabet Song', justKey = null, busy = false, menuOpen = false;

// ---------------------------------------------------------------- the way in (startflow.js drives these; ids from the contract)
window.FLOW_SKIN = {
  splash: ({ IC }) => `<div class="fs splash b-splash" data-s="splash">
      <div class="bsp-in">
        ${WM('With Family', 'xl')}
        <p class="bsp-tag">Learn sounds · Read words · Have fun</p>
        <div class="sp-load"><i id="spBar"></i></div>
        <button class="primary b-go" id="spGo">GO</button>
      </div>
      <img class="bsp-art" src="assets/img/chars/classmate-group.webp" alt="">
    </div>`,
  login: ({ IC }) => `<div class="fs login b-login" data-s="login">
      <form class="lg-form b-form" id="lgForm" autocomplete="off">
        ${WM('With Family', 'lg')}
        <label class="b-pill inp">${IC.user}<input id="lgId" placeholder="Username" autocomplete="username"></label>
        <label class="b-pill inp">${IC.lock}<input id="lgPw" type="password" placeholder="Password" autocomplete="current-password"><button type="button" class="eye" id="lgEye" aria-label="Show password">${IC.eye}</button></label>
        <div class="b-row"><span class="err" id="lgErr"></span><button type="button" class="b-forgot">Forgot Password?</button></div>
        <button class="primary b-go wide" type="submit">GO</button>
        <p class="b-sign">Don't have account yet? <button type="button" class="b-link" id="lgDemo">Try it free</button></p>
        <button type="button" class="b-link b-code" id="lgCode">${IC.key}<span>I have a class code</span></button>
        <div class="code" id="lgCodeBox"><div class="cells">${'<input maxlength="1" inputmode="text">'.repeat(6)}</div><button type="button" class="primary sm b-go" id="lgCodeGo">GO</button></div>
      </form>
      <img class="b-login-art" src="assets/img/chars/classmate-group.webp" alt="">
    </div>`,
};

// ---------------------------------------------------------------- shell
window.SHELL = {
  init(a) {
    api = a;
    root.innerHTML = `<div class="b-app"><div class="bstage" id="bStage"><main class="b-main" id="bMain"></main><div class="b-menu" id="bMenu"></div></div></div>`;
    const at = new URLSearchParams(location.search).get('at');
    if (PAGES[at]) page = at;
    addEventListener('resize', fit); fit();
    new MutationObserver(markPage).observe(document.body, { attributes: true, attributeFilter: ['data-screen'] });
    // the learning header: when the stop name (overline) says the same as the title, hide the overline
    const les = document.getElementById('lesson'), t = document.getElementById('ltitle'), n = document.getElementById('lname');
    if (les && t && n) { const same = () => les.classList.toggle('b-same', t.textContent.trim().toLowerCase() === n.textContent.trim().toLowerCase());
      new MutationObserver(same).observe(t, { childList: true, characterData: true, subtree: true }); new MutationObserver(same).observe(n, { childList: true, characterData: true, subtree: true }); }
  },
  show(opts = {}) {
    if (opts.just && opts.lessonN) { page = 'path'; lessonN = opts.lessonN; justKey = opts.just; }
    else if (opts.from === 'song') page = page === 'letters' ? 'letters' : 'songs';
    else if (opts.from === 'game') page = 'games';
    fit(); render();
  },
  go: (p, n) => { if (n) lessonN = n; if (PAGES[p]) page = p; render(); },
};
/** the shell stage: designed at 1280 × 800, scaled like the learning screens (wide → wider, tall → taller). Phones (round 4, same rule as
 *  main.js fitStages): portrait = a 430-wide stage (round 5: every page has its own one-column layout, body.phone-portrait in
 *  shell-b.css), landscape = a 600-high stage so type and buttons stay big. */
function fit() {
  const st = document.getElementById('bStage'); if (!st) return;
  const w = innerWidth, h = innerHeight, ar = w / h, pp = w <= 600 && h > w, pl = h <= 500 && w > h;
  let W = 1280, H = 800;
  if (pp) { W = 430; H = 430 / ar; }
  else if (pl) { H = 600; W = Math.min(1500, 600 * ar); }
  else if (ar >= 1.6) W = Math.min(1500, 800 * ar); else H = Math.min(1060, 1280 / ar);
  const k = Math.min(w / W, h / H);
  Object.assign(st.style, { width: W + 'px', height: H + 'px', transform: `translate(-50%, -50%) scale(${k})` });
}
/** body[data-page] = the shell page while the shell shows; cleared on lessons */
function markPage() { const scr = document.body.dataset.screen; if (scr === 'shell') document.body.dataset.page = page; else delete document.body.dataset.page; }
function render(quiet = false, extra = '') {
  const main = root.querySelector('#bMain');
  main.className = 'b-main p-' + page + (extra ? ' ' + extra : '');
  markPage();
  main.innerHTML = PAGES[page]();
  main.querySelectorAll('[data-i]').forEach((el, i) => el.style.setProperty('--i', i));
  if (!quiet) { void main.offsetWidth; main.classList.add('in'); }
  bind(main);
  AFTER[page]?.(main);
}

// ---------------------------------------------------------------- the flying picture (shared element)
const stageK = () => { const st = document.getElementById('bStage'); return st ? st.getBoundingClientRect().width / st.offsetWidth : 1; };
function lift(el) {
  const r = el.getBoundingClientRect(), g = el.cloneNode(true), k = stageK();
  const cs = getComputedStyle(el);
  Object.assign(g.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: 0, zIndex: 90,
    pointerEvents: 'none', fontSize: parseFloat(cs.fontSize) * k + 'px', borderRadius: parseFloat(cs.borderTopLeftRadius) * k + 'px', transformOrigin: '50% 50%' });
  g.classList.add('b-ghost'); document.body.appendChild(g); el.style.visibility = 'hidden';
  return g;
}
/** fly a crisp copy of the TARGET in from a rect (it starts small at the rect and grows into place) */
async function flyInto(tgt, from, ms = 560, arc = 80) {
  const k = stageK(), r = tgt.getBoundingClientRect(), cs = getComputedStyle(tgt), g = tgt.cloneNode(true);
  Object.assign(g.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: 0, zIndex: 90,
    pointerEvents: 'none', fontSize: parseFloat(cs.fontSize) * k + 'px', transformOrigin: '50% 50%', visibility: 'visible', webkitTextStroke: (3 * k) + 'px rgba(255,255,255,.6)' });
  g.classList.add('b-ghost'); document.body.appendChild(g); tgt.style.visibility = 'hidden';
  const s = from.height / r.height, dx = from.left + from.width / 2 - (r.left + r.width / 2), dy = from.top + from.height / 2 - (r.top + r.height / 2);
  await g.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${s})`, opacity: .9 }, { transform: `translate(${dx * .45}px, ${dy * .45 - arc}px) scale(${(1 + s) / 2}) rotate(-6deg)`, offset: .5, opacity: 1 }, { transform: 'none', opacity: 1 }],
    { duration: ms, easing: EASE, fill: 'forwards' }).finished;
  tgt.style.visibility = ''; g.remove();
  tgt.animate([{ transform: 'scale(1.08, .92)' }, { transform: 'scale(.97, 1.04)', offset: .45 }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,1.6,.5,1)' });
}
async function land(g, tgt, ms = 540, arc = 46) {
  tgt.style.visibility = 'hidden';
  const a = g.getBoundingClientRect(), b = tgt.getBoundingClientRect();
  const s = Math.min(b.width / a.width, b.height / a.height);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  await g.animate([{ transform: 'none' }, { transform: `translate(${dx * .55}px, ${dy * .55 - arc}px) scale(${(1 + s) / 2})`, offset: .55 }, { transform: `translate(${dx}px, ${dy}px) scale(${s})` }],
    { duration: ms, easing: EASE, fill: 'forwards' }).finished;
  tgt.style.visibility = ''; g.remove();
  tgt.animate([{ transform: 'scale(1.1, .9)' }, { transform: 'scale(.96, 1.05)', offset: .45 }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,1.6,.5,1)' });
}
/** go to a page; `src` (a tile's picture / the page header picture) flies to its spot on the new page */
async function nav(to, src, set = () => {}) {
  if (busy) return; busy = true; menu(false);
  api.A.unlock(); api.A.sfx.tap();
  const main = root.querySelector('#bMain'), from = page;
  const ghost = src ? lift(src) : null;
  main.classList.add('out'); await wait(ghost ? 220 : 180);
  set(); page = to; render(false, ghost && to !== 'home' ? 'arriving' : '');
  const tgt = to === 'home' ? main.querySelector(`[data-tile="${from}"] [data-fly]`) : main.querySelector('[data-hero]');
  if (ghost && tgt) { await land(ghost, tgt); main.classList.remove('arriving'); } else { ghost?.remove(); main.classList.remove('arriving'); }
  busy = false;
}

// ---------------------------------------------------------------- pages
const head = (title, desc, hero, extra = '') => `<header class="b-head" data-i>
  <button class="b-back" data-back aria-label="Back">${LINE.back}</button>
  <span class="b-hic" data-hero>${hero}</span>
  <div class="b-htxt"><h1>${title}</h1><p>${desc}</p></div>${extra}</header>`;
const blocks = (cls = '') => `<span class="b-blocks ${cls}" data-fly><b style="--c:${COLS[0]}">A</b><b style="--c:${COLS[2]}">b</b><b style="--c:${COLS[1]}">C</b></span>`;
const artCls = src => (/context\/|thumbs\//.test(src) ? 'thumb' : 'obj');
const shot = (src, cls = '') => `<span class="b-shot ${cls}" data-fly><img src="${src}" alt="" draggable="false"></span>`;

/** 사용 가이드 (round 5, user: "학부모들이 어떻게 가이드해서 아이들 학습과 chant와 게임 이어지게 앱 이용가이드가 있어야하지 않아? 파닉스 프렌즈 처럼"):
 *  the four parts of a step drawn as tilted picture-book pages (they pop in one by one when scrolled to), how to use the app, FAQ, and
 *  a button that opens the start guide again (?at=guide). Text from guide.js (shared by A · B · C). */
const DF_COL = { learn: COLS[2], chant: COLS[0], check: COLS[4], game: COLS[1] };
const CHEV = '<svg class="b-chev" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>';
const guidePart = () => `<section class="b-guide" id="bGuide">
      <div class="b-ghead" data-i><div><small class="b-pover">사용 가이드</small><h2>${esc(GUIDE_SLIDES[1].t)}</h2><p>${esc(GUIDE_SLIDES[1].d)}</p></div>
        <button class="b-btn or" data-guide>${LINE.play}가이드 다시 보기</button></div>
      <ol class="b-dayflow" data-i>${DAY_FLOW.map((f, i) => `<li style="--c:${DF_COL[f.k]};--r:${[-3, 2, -2, 3][i % 4]}deg;--d:${i * 110}ms">${i ? `<span class="b-dfar">${LINE.next}</span>` : ''}
        <i class="b-dfn">${i + 1}</i><span class="b-dfic">${LINE[f.icon]}</span><b>${esc(f.t)}</b><small>${esc(f.d)}</small></li>`).join('')}</ol>
      <div class="b-gcols">
        <article class="b-pcard b-steps" data-i><small class="b-pover">앱은 이렇게 써요</small>
          <ol>${APP_STEPS.map((x, i) => `<li><i>${i + 1}</i><div><b>${esc(x.t)}</b><span>${esc(x.d)}</span></div></li>`).join('')}</ol></article>
        <article class="b-pcard b-faq" data-i><small class="b-pover">자주 묻는 질문</small>
          ${FAQ.map(x => `<details><summary><span>${esc(x.q)}</span>${CHEV}</summary><p>${esc(x.a)}</p></details>`).join('')}</article>
      </div>
    </section>`;

const PAGES = {
  home() {
    const f = featured(api), s = stats(api), l = api.learner(), b = BUDDY[l?.buddy] || BUDDY.tata;
    const cur = f.cur || f.stops[0], c = api.PLAN.catalog, LG = LESSON_GOALS[f.n];
    const today = `<button class="b-tile today" data-i data-tile="path">
        <span class="b-tart">${shot(stopArt(cur.it.n), artCls(stopArt(cur.it.n)))}</span><b>Lesson ${f.n} · ${f.up}${f.letter}</b><small>(${f.done} of ${f.total} steps)</small>
        <span class="b-tprog"><i style="width:${Math.round(100 * f.done / f.total)}%"></i></span></button>`;
    const T = [
      ['letters', 'Letters', '(sounds from A to Z)', blocks()],
      ['songs', 'Songs', '(sing and dance)', shot(c.songs.find(x => /Pipe/.test(x.label))?.thumb || c.songs[0].thumb, 'thumb')],
      ['games', 'Games', '(play and practise)', shot(c.games[0].thumb, 'thumb')],
      ['stories', 'Stories', '(read with Sam)', shot('assets/context/p1.webp', 'thumb')],
      ['me', 'My Stars', `(${s.stars} stars)`, `<span class="b-av" data-fly style="--bg:${b.bg}"><img src="${b.img}" alt=""></span>`],
    ];
    return `<section class="b-page b-home">
      <header class="b-hello" data-i>
        <span class="b-av lg" style="--bg:${b.bg}"><img src="${b.img}" alt=""></span>
        <div><small>Hello</small><b>${esc(l?.name || 'friend')}</b></div>
        <div class="b-tools"><button class="b-pill-s b-wsp" data-ws aria-label="Worksheets">${WS_IC}<b>Worksheets</b>${newCount() ? `<i class="b-wsn">${newCount()}</i>` : ''}</button><span class="b-pill-s">${LINE.star}<b>${s.stars}</b></span><span class="b-pill-s">${LINE.flame}<b>${s.streak}</b></span>
          <button class="b-icon b-par" data-parents aria-label="For parents" title="For parents">${PARENT}</button>
          <button class="b-icon" data-menu aria-label="Menu">${LINE.menu}</button></div>
      </header>
      <div class="b-tiles">${today}${T.map(([id, a, sub, art]) => `<button class="b-tile" data-i data-tile="${id}"><span class="b-tart">${art}</span><b>${a}</b><small>${sub}</small></button>`).join('')}
        <button class="b-tile b-wst" data-i data-ws><span class="b-tart"><span class="b-wsart">${WS_IC}</span></span><b>Worksheets</b><small>(${newCount() ? `${newCount()} new` : 'from Ms. Kim'})</small>${newCount() ? `<i class="b-wsn">${newCount()}</i>` : ''}</button></div>
    </section>`;
  },
  letters() {
    const c = api.PLAN.catalog.letterChants, i = c.findIndex(x => x.label.startsWith(pick + '-')), word = i >= 0 ? c[i].label.split('-')[1] : '';
    const up = pick.toUpperCase(), ln = LESSON_OF[pick], L = ln && api.COURSE.lessons.find(x => x.n === ln);
    const art = PICS.has(word) ? `<img class="b-wpic" src="assets/words/${word}.webp" alt="">` : (i >= 0 ? `<img class="b-wthumb" src="${c[i].thumb}" alt="">` : '');
    const lb = !L ? '' : L.open ? `<button class="b-btn or" data-lesson="${ln}">Lesson ${ln} ${LINE.next}</button>` : `<span class="b-btn off">${LINE.lock || ''}Lesson ${ln} · soon</span>`;
    return `<section class="b-page b-letters">
      <div class="b-left">
        ${head('Letters', 'Tap a letter <span class="b-wide">on the right</span><span class="b-tall">below</span>. Listen to its sound and sing its chant.', blocks('sm'))}
        <div class="b-stage" id="bLStage">
          <div class="b-big"><span class="b-bigl" data-big style="--c:${letterCol(pick)}">${up}<small>${pick}</small></span>${art}</div>
          <p class="b-eq">(${up} = <em>${word.toUpperCase()}</em>)</p>
          <div class="b-acts">${VOICED.has(pick) ? `<button class="b-round or" data-sound aria-label="Sound">${LINE.play}</button>` : ''}${i >= 0 ? `<button class="b-btn" data-chant="${i}">${LINE.note}Chant</button>` : ''}${lb}</div>
        </div>
      </div>
      <aside class="b-col" id="bCol">${[...ABC].map(ch => `<button class="b-cell${ch === pick ? ' on' : ''}" data-pick="${ch}"><span style="--c:${letterCol(ch)}">${ch.toUpperCase()}</span>${LESSON_OF[ch] ? '<i></i>' : ''}</button>`).join('')}</aside>
    </section>`;
  },
  path() {
    const ls = lessons(api), l = ls.find(x => x.n === lessonN), curI = l.stops.findIndex(x => x.st === 'cur');
    const cards = l.stops.map((x, i) => {
      const n = x.it.n, parts = (n.parts || []).length;
      const foot = x.st === 'cur' ? `<button class="b-go2" data-stop="${i}">START ${LINE.next}</button>`
        : x.st === 'done' ? `<span class="b-stars">${[0, 1, 2].map(k => `<i class="${k < x.stars ? 'on' : ''}">${LINE.star}</i>`).join('')}</span><button class="b-again" data-stop="${i}" aria-label="Play again">${LINE.play}</button>`
        : `<span class="b-lock">${LINE.lock || LOCKI}</span>`;
      return `<article class="b-card is-${x.st}" data-ci="${i}">
        <span class="b-cpic${/thumbs|context\//.test(stopArt(n)) ? ' cover' : ''}"><img src="${stopArt(n)}" alt="" draggable="false"></span>
        <span class="b-csec">${esc(n.sec || '')}</span><b>${esc(n.name)}</b>${STOP_GOALS[n.id] && l.n === 3 ? `<p class="b-cgoal">${esc(STOP_GOALS[n.id].goal)}</p>` : `<small>${parts} ${parts === 1 ? 'part' : 'parts'}</small>`}
        <div class="b-cfoot">${foot}</div></article>`;
    }).join('');
    const sw = `${lessonButton(l.n, { info: infoFromApi(api) })}${todayPill()}`;
    const cur = l.stops[Math.max(0, curI)];
    return `<section class="b-page b-path">
      ${head(`Lesson ${l.n} · ${l.up}${l.letter}`, `${l.done} of ${l.total} steps done. Swipe and pick a step.`, shot(stopArt(cur.it.n), artCls(stopArt(cur.it.n))), `<div class="b-sws b-lp">${sw}</div>`)}
      <div class="b-car" id="bCar" data-cur="${curI}">${cards}</div>
      <nav class="b-dots" id="bDots">${l.stops.map((x, i) => `<button class="b-dot is-${x.st}" data-dot="${i}">${i + 1}</button>`).join('')}<i class="b-dotmark" id="bMark"></i></nav>
    </section>`;
  },
  songs() {
    const c = api.PLAN.catalog, tabs = ['Alphabet Song', 'Dance with ABC', 'Chants'];
    const list = songTab === 'Chants' ? c.chants.map((x, i) => ({ x, k: 'chants', i })) : c.songs.map((x, i) => ({ x, k: 'songs', i })).filter(o => o.x.group === songTab);
    return `<section class="b-page b-list">
      ${head('Songs', 'Sing and dance along. Tap a song to play it.', shot(c.songs.find(x => /Pipe/.test(x.label))?.thumb || c.songs[0].thumb, 'thumb'),
        `<div class="b-tabs">${tabs.map(t => `<button class="b-tab${t === songTab ? ' on' : ''}" data-tab="${t}">${t}</button>`).join('')}</div>`)}
      <div class="b-grid">${list.map(o => `<button class="b-mtile" data-i data-play="${o.k}:${o.i}"><span class="b-mthumb"><img src="${o.x.thumb}" alt="" loading="lazy"><i>${LINE.play}</i></span><b>${esc(o.x.label.replace(/^Lesson \d · /, ''))}</b></button>`).join('')}</div>
    </section>`;
  },
  games() {
    const c = api.PLAN.catalog;
    const sec = (t, key) => `<h3 class="b-sec" data-i>${t}</h3><div class="b-grid">${c[key].map((x, i) => `<button class="b-mtile" data-i data-play="${key}:${i}"><span class="b-mthumb"><img src="${x.thumb}" alt="" loading="lazy"></span><b>${esc(x.label)}</b></button>`).join('')}</div>`;
    return `<section class="b-page b-list">${head('Games', 'Play with the sounds you learned.', shot(c.games[0].thumb, 'thumb'))}
      ${sec('Phonics Games', 'games')}${sec('Picture Games', 'pictureGames')}${sec('G-Learning', 'glearning')}</section>`;
  },
  stories() {
    const l = lessons(api).find(x => x.n === 3), ids = ['context', 'story', 'fluency'], l2 = lessons(api).find(x => x.n === 2 && x.open);
    const ss = ids.map(id => l.stops.findIndex(x => x.it.n.id === id)).filter(i => i >= 0);
    const ss2 = l2 ? [l2.stops.findIndex(x => x.it.n.id === 'a-ican')].filter(i => i >= 0) : [];
    return `<section class="b-page b-list">${head('Stories', 'Read with Sam. Tap a story to open it.', shot('assets/context/p1.webp', 'thumb'))}
      <div class="b-books">${ss.map(i => { const x = l.stops[i], n = x.it.n; return `<article class="b-book is-${x.st}" data-i>
        <span class="b-bpic"><img src="${stopArt(n)}" alt=""></span><div><small>${esc(n.sec || '')}</small><b>${esc(n.name)}</b>
        ${x.st === 'lock' ? `<span class="b-lock sm">${LINE.lock || LOCKI}<em>Finish the steps before it</em></span>` : `<button class="b-btn or" data-stop3="${i}">${x.st === 'done' ? 'Read again' : 'Read'} ${LINE.next}</button>`}</div></article>`; }).join('')}${ss2.map(i => { const x = l2.stops[i], n = x.it.n; return `<article class="b-book is-${x.st}" data-i>
        <span class="b-bpic"><img src="${stopArt(n)}" alt=""></span><div><small>Lesson 2 · ${esc(n.sec || '')}</small><b>${esc(n.name)}</b>
        ${x.st === 'lock' ? `<span class="b-lock sm">${LINE.lock || LOCKI}<em>Finish the steps before it</em></span>` : `<button class="b-btn or" data-stop3="${i}" data-ln="2">${x.st === 'done' ? 'Read again' : 'Read'} ${LINE.next}</button>`}</div></article>`; }).join('')}</div></section>`;
  },
  parents() {
    const L3 = lessons(api).find(x => x.n === pLesson && x.open) || lessons(api).find(x => x.n === 3), LG = LESSON_GOALS[L3.n] || LESSON_GOALS[3], s = stats(api), byId = Object.fromEntries(L3.stops.map(x => [x.it.n.id, x]));
    const GS = GOAL_STOPS[L3.n] || [], chipsL = lessonButton(L3.n, { info: infoFromApi(api) });
    const cur = L3.cur || L3.stops.find(x => x.st !== 'done') || L3.stops[L3.stops.length - 1], cg = L3.n !== 1 ? STOP_GOALS[cur.it.n.id] : null;
    const goals = LG.goals.map((g, i) => {
      const ids = GS[i] || [], dn = ids.filter(id => byId[id]?.st === 'done').length, st = ids.length && dn === ids.length ? 'done' : dn ? 'part' : '';
      return `<li class="${st}"><i>${st === 'done' ? LINE.check : i + 1}</i><div><b>${esc(g.t)}</b><span>${esc(g.d)}</span>${ids.length ? `<em>${dn} / ${ids.length} 칸</em>` : ''}</div></li>`;
    }).join('');
    const ti = api.todayIdx(), week = (LG.week || []).map((w, i) => { const [d, ...r] = w.split(' · '); return `<li class="${i === ti ? 'today' : ''}${api.S.days.includes(api.weekDays()[i]) ? ' on' : ''}"><b>${d}</b><span>${esc(r.join(' · '))}</span></li>`; }).join('');
    const weak = [...new Set(api.S.weak || [])].slice(0, 8);
    const groups = [];
    L3.stops.forEach((x, i) => {
      const n = x.it.n, top = String(n.sec || '').split(' · ')[0], g = L3.n !== 1 ? STOP_GOALS[n.id] : null;
      if (!groups.length || groups[groups.length - 1].top !== top) groups.push({ top, rows: [] });
      const right = x.st === 'done' ? `<span class="b-stars sm">${[0, 1, 2].map(k => `<i class="${k < x.stars ? 'on' : ''}">${LINE.star}</i>`).join('')}</span>`
        : x.st === 'cur' ? `<span class="b-now">${LINE.play}Now</span>` : `<span class="b-lock xs">${LINE.lock || LOCKI}</span>`;
      groups[groups.length - 1].rows.push(`<button class="b-frow is-${x.st}" ${x.st !== 'lock' ? `data-stop3="${i}" data-ln="${L3.n}"` : 'disabled'}><span class="b-fpic${/thumbs|context\//.test(stopArt(n)) ? ' cover' : ''}"><img src="${stopArt(n)}" alt="" loading="lazy"></span>
        <span class="b-ftx"><b>${i + 1}. ${esc(n.name)}</b><small>${esc(g?.goal || n.sec || '')}</small></span>${right}</button>`);
    });
    const flow = groups.map(g => `<div class="b-fgroup"><h4 class="b-fsec">${esc(g.top)}</h4>${g.rows.join('')}</div>`).join('');
    return `<section class="b-page b-list b-parents">
      ${head('For parents', '레슨 목표와 진행 순서, 옆에서 도와주는 방법을 한곳에 모았어요.', `<span class="b-picon sm" data-fly>${PARENT}</span>`,
        `<button class="b-gjump" data-gjump>${LINE.book}<span>사용 가이드</span></button>`)}
      <button class="b-gjump b-gjump-p" data-gjump data-i>${LINE.book}<span>사용 가이드 · 앱은 이렇게 써요</span>${LINE.next}</button>
      <div class="b-plchips" data-i>${chipsL}</div>
      <div class="b-rp" data-i data-rp></div>
      <div class="b-bgp" data-i data-bgp-ui></div>
      <div class="b-pgrid">
        <article class="b-pcard b-pgoal" data-i>
          <small class="b-pover">Lesson ${L3.n} · ${L3.up}${L3.letter} · 이번 레슨 목표</small><h2>${esc(LG.title)}</h2><p>${esc(LG.summary)}</p>
          <ol class="b-goals">${goals}</ol>
        </article>
        <div class="b-pside">
          <article class="b-pcard b-pprog" data-i><small class="b-pover">진행</small>
            <div class="b-pnums"><div><b>${L3.done}</b><span>/ ${L3.total} 칸</span></div><div><b>${s.stars}</b><span>stars</span></div><div><b>${s.streak}</b><span>이번 주 학습일</span></div></div>
            <div class="b-pbar"><i style="width:${Math.round(100 * L3.done / L3.total)}%"></i></div>
            <p class="b-pweak">${weak.length ? `다시 볼 낱말 ${weak.map(w => `<button data-say="w:${w}">${w}</button>`).join('')}` : '어려워한 낱말이 아직 없어요.'}</p>
          </article>
          <article class="b-pcard b-phelp" data-i><small class="b-pover">지금 이 칸 · ${esc(cur.it.n.name)}</small>
            ${cg ? `<p class="b-pgoal-l">${esc(cg.goal)}</p><div class="b-tip"><b>이렇게 도와주세요</b><p>${esc(cg.how)}</p></div>` : ''}
            ${cur.st !== 'lock' ? `<button class="b-btn or" data-stop3="${L3.stops.indexOf(cur)}" data-ln="${L3.n}">${LINE.play}${cur.st === 'done' ? 'Play again' : 'Start this step'}</button>` : ''}
          </article>
        </div>
      </div>
      <div class="b-pgrid3">
        <article class="b-pcard" data-i><small class="b-pover">이번 주 순서 (월–금)</small><ol class="b-weekplan">${week}</ol></article>
        <article class="b-pcard" data-i><small class="b-pover">함께 연습할 낱말 · 누르면 소리</small>
          <div class="b-pwords">${LG.words.map(w => `<button data-say="w:${w}">${PICTURED.has(w) ? `<img src="assets/words/${w}.webp" alt="">` : ''}<span>${w === 'sam' ? 'Sam' : w}</span></button>`).join('')}</div>
          <div class="b-psents">${LG.sentences.map(x => `<button data-say="${x.key}">${LINE.play}<span>${esc(x.text)}</span></button>`).join('')}</div></article>
        <article class="b-pcard b-ptips" data-i><small class="b-pover">늘 기억하면 좋은 것</small>
          <ul><li>하루 10~15분, 한두 칸이면 충분해요.</li><li>정답을 말해 주기보다 <b>Listen again</b>을 눌러 다시 듣게 해 주세요.</li>
          <li>글자 이름(${LETTER_NAME[L3.n] || '에스'})보다 소리(/${L3.letter}/)로 말해 주세요.</li><li>학습 화면의 <b>For parents</b> 버튼에서 지금 활동의 도움말을 볼 수 있어요.</li></ul></article>
      </div>
      <h3 class="b-sec" data-i>레슨 ${L3.n} 학습 순서 · ${L3.total}칸</h3>
      <div class="b-flow">${flow}</div>
      ${guidePart()}
    </section>`;
  },
  me() {
    const s = stats(api), bs = badges(api), l = api.learner(), b = BUDDY[l?.buddy] || BUDDY.tata;
    const BI = { starter: LINE.flame, song: LINE.note, blend: LINE.book, games: LINE.game, l1: LINE.star, l3: LINE.star };
    return `<section class="b-page b-me">
      ${head('My Stars', 'Every step you finish gives you stars.', `<span class="b-av" style="--bg:${b.bg}"><img src="${b.img}" alt=""></span>`)}
      <div class="b-me-row">
        <div class="b-mecard" data-i><span class="b-av xl" style="--bg:${b.bg}"><img src="${b.img}" alt=""></span><small>Hello</small><b>${esc(l?.name || 'friend')}</b>
          <div class="b-me-btns"><button class="b-btn" data-switch-learner>${LINE.user}Switch</button><button class="b-btn" data-signout>Sign out</button></div></div>
        <div class="b-mecol">
          <div class="b-starbig" data-i><b>${s.stars}</b><span>stars</span><div class="b-stars big">${[0, 1, 2].map(() => `<i class="on">${LINE.star}</i>`).join('')}</div></div>
          <div class="b-weekc" data-i><h3>This week</h3><div class="b-week">${s.week.map((d, i) => `<span class="${api.S.days.includes(d) ? 'on' : ''}${i === api.todayIdx() ? ' today' : ''}"><i>${api.S.days.includes(d) ? LINE.star : ''}</i><small>${['Mon', 'Tue', 'Wed', 'Thu', 'Fri'][i]}</small></span>`).join('')}</div>
            <p>${s.stops} steps · ${s.songs} songs · ${s.games} games</p></div>
        </div>
      </div>
      <h3 class="b-sec" data-i>Badges</h3>
      <div class="b-badges">${bs.map(x => `<div class="b-badge${x.on ? ' on' : ''}" data-i><span>${BI[x.id] || LINE.star}</span><small>${x.name}</small></div>`).join('')}</div>
    </section>`;
  },
};
const LOCKI = '<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>';
LINE.lock = LINE.lock || LOCKI;

// ---------------------------------------------------------------- after render: the step carousel
const AFTER = {
  parents(main) {
    mountReports(main, api, (lessons(api).find(x => x.n === pLesson && x.open) || { n: 3 }).n, { switch: false });
    mountBg(main, 'b', { tap: () => api.A.sfx.tap() });
    // the four parts pop in, one by one, the first time they scroll into view
    const df = main.querySelector('.b-dayflow'), box = main.querySelector('.b-list');
    if (!df || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { df.classList.add('seen'); io.disconnect(); } }, { root: box, threshold: .35 });
    io.observe(df);
  },
  path(main) {
    const car = main.querySelector('#bCar'), cards = [...car.querySelectorAll('.b-card')], dots = [...main.querySelectorAll('.b-dot')], mark = main.querySelector('#bMark');
    const center = (i, smooth) => { const c = cards[i]; if (c) car.scrollTo({ left: c.offsetLeft - (car.clientWidth - c.offsetWidth) / 2, behavior: smooth ? 'smooth' : 'instant' }); };
    let mid = -1;
    const markIt = () => {
      const m = car.scrollLeft + car.clientWidth / 2;
      let best = 0, bd = 1e9;
      cards.forEach((c, i) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - m); if (d < bd) { bd = d; best = i; } });
      if (best === mid) return; mid = best;
      cards.forEach((c, i) => c.classList.toggle('mid', i === best));
      dots.forEach((d, i) => d.classList.toggle('on', i === best));
      const d = dots[best]; if (d) mark.style.transform = `translateX(${d.offsetLeft}px)`;   // the orange current dot slides along
      const strip = main.querySelector('#bDots'); if (d && strip.scrollWidth > strip.clientWidth + 2) strip.scrollTo({ left: d.offsetLeft - (strip.clientWidth - d.offsetWidth) / 2, behavior: 'smooth' });
    };
    car.addEventListener('scroll', () => requestAnimationFrame(markIt), { passive: true });
    dots.forEach((d, i) => d.onclick = () => { api.A.sfx.tap(); center(i, true); });
    cards.forEach((c, i) => c.addEventListener('click', e => { if (!c.classList.contains('mid') && !e.target.closest('[data-stop]')) { api.A.sfx.tap(); center(i, true); } }));
    const cur = +car.dataset.cur, l = lessons(api).find(x => x.n === lessonN);
    const ji = justKey ? l.stops.findIndex(x => x.it.key === justKey) : -1;
    justKey = null;
    if (ji >= 0) {
      // back from a finished step: its stars pop, then the row slides on to the next step, which pops open
      center(ji); markIt(); cards[ji].classList.add('just');
      setTimeout(() => {
        if (cur < 0 || cur === ji || page !== 'path') return;
        center(cur, true); api.A.sfx.pop?.();
        setTimeout(() => { cards[cur]?.classList.add('unlock'); dots[cur]?.classList.add('unlock'); }, 520);
      }, 1500);
    } else { center(Math.max(0, cur)); markIt(); }
  },
};

// ---------------------------------------------------------------- actions
function menu(on) {
  menuOpen = on; const m = root.querySelector('#bMenu'); if (!m) return;
  m.classList.toggle('on', on);
  if (on) {
    const l = api.learner();
    m.innerHTML = `<button data-go-par>${PARENT}For parents</button><button data-go-me>${LINE.star}My Stars</button><button data-sw>${LINE.user}Switch learner</button><button data-so>${LINE.back}Sign out</button><small>${esc(l?.name || 'Guest')}</small>`;
    m.querySelector('[data-go-me]').onclick = () => nav('me', null);
    m.querySelector('[data-go-par]').onclick = () => nav('parents', null);
    m.querySelector('[data-sw]').onclick = () => { menu(false); api.switchLearner(); };
    m.querySelector('[data-so]').onclick = () => { menu(false); api.signOut(); };
  }
}
function bind(main) {
  main.querySelectorAll('[data-tile]').forEach(el => el.onclick = () => nav(el.dataset.tile, el.querySelector('[data-fly]'), () => { if (el.dataset.tile === 'path') lessonN = featured(api).n; }));
  main.querySelectorAll('[data-back]').forEach(el => el.onclick = () => nav('home', main.querySelector('[data-hero] [data-fly], [data-hero] > *')));
  main.querySelectorAll('[data-menu]').forEach(el => el.onclick = e => { e.stopPropagation(); api.A.sfx.tap(); menu(!menuOpen); });
  main.querySelectorAll('[data-parents]').forEach(el => el.onclick = e => { e.stopPropagation(); nav('parents', null); });
  main.onclick = e => { if (menuOpen && !e.target.closest('#bMenu, [data-menu]')) menu(false); };
  main.querySelectorAll('[data-pick]').forEach(el => el.onclick = () => pickLetter(el.dataset.pick, el));
  main.querySelectorAll('[data-sound]').forEach(el => el.onclick = () => { api.A.unlock(); api.A.stopVoice?.(); sayLetter(pick); });
  main.querySelectorAll('[data-chant]').forEach(el => el.onclick = () => play('letterChants', +el.dataset.chant));
  main.querySelectorAll('[data-lesson]').forEach(el => el.onclick = () => nav('path', main.querySelector('[data-big]'), () => { lessonN = +el.dataset.lesson; }));
  main.querySelectorAll('[data-switch]').forEach(el => el.onclick = () => { if (+el.dataset.switch === lessonN) return; api.A.sfx.tap(); lessonN = +el.dataset.switch; render(); });
  main.querySelectorAll('[data-tab]').forEach(el => el.onclick = () => { api.A.sfx.tap(); songTab = el.dataset.tab; render(); });
  main.querySelectorAll('[data-play]').forEach(el => el.onclick = () => { const [k, i] = el.dataset.play.split(':'); play(k, +i); });
  main.querySelectorAll('[data-stop]').forEach(el => el.onclick = e => {
    e.stopPropagation();
    const x = lessons(api).find(l => l.n === lessonN).stops[+el.dataset.stop];
    api.A.unlock(); api.A.sfx.tap(); el.closest('.b-card')?.classList.add('press'); api.startLesson(x.it);
  });
  main.querySelectorAll('[data-plesson]').forEach(el => el.onclick = () => { api.A.sfx.tap(); pLesson = +el.dataset.plesson; render(true); });
  mountLessonPick(main, api, page === 'parents' ? { current: pLesson, onPick: n => { pLesson = n; render(true); } } : { current: lessonN, onPick: n => { if (n === lessonN) return; lessonN = n; render(); } });
  main.querySelectorAll('[data-stop3]').forEach(el => el.onclick = () => { const ln = +(el.dataset.ln || 3), x = lessons(api).find(l => l.n === ln).stops[+el.dataset.stop3]; lessonN = ln; api.A.unlock(); api.A.sfx.tap(); api.startLesson(x.it); });
  main.querySelectorAll('[data-say]').forEach(el => el.onclick = () => { api.A.unlock(); api.A.stopVoice?.(); api.A.sfx.tap(); api.A.say(el.dataset.say); });
  main.querySelectorAll('[data-gjump]').forEach(el => el.onclick = () => { api.A.sfx.tap(); main.querySelector('#bGuide')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  main.querySelectorAll('[data-guide]').forEach(el => el.onclick = () => {   // the start guide again (startflow.js ?at=guide), then back into the app
    api.A.sfx.tap(); const q = new URLSearchParams(location.search); q.delete('stop'); q.set('at', 'guide'); location.href = location.pathname + '?' + q;
  });
  main.querySelectorAll('[data-switch-learner]').forEach(el => el.onclick = () => { api.A.sfx.tap(); api.switchLearner(); });
  main.querySelectorAll('[data-signout]').forEach(el => el.onclick = () => { api.A.sfx.tap(); api.signOut(); });
}
function play(key, i) {
  const item = api.PLAN.catalog[key][i];
  api.A.unlock(); api.A.sfx.tap();
  api.playItem({ ...item, type: 'frame', group: key === 'songs' ? item.group : key === 'chants' ? 'Lesson Chant' : key === 'letterChants' ? 'Letter Sound Chant' : 'Game' }, /song|chant/i.test(key) ? 'song' : 'game');
}
function sayLetter(ch) {
  const c = api.PLAN.catalog.letterChants, i = c.findIndex(x => x.label.startsWith(ch + '-')), word = i >= 0 ? c[i].label.split('-')[1] : '';
  if (VOICED.has(ch)) api.A.seq(['s:' + ch, 0.15, 's:' + ch, 0.2, 'w:' + word]); else api.A.sfx.pop?.();
}
/** pick a letter: the old one slides down and fades, the new one flies out of the column to the middle and says its sound */
async function pickLetter(ch, cell) {
  if (busy || ch === pick) return; busy = true;
  api.A.unlock(); api.A.sfx.pop?.();
  const main = root.querySelector('#bMain'), stage = main.querySelector('#bLStage'), col = main.querySelector('#bCol'), st = col.scrollTop, sl = col.scrollLeft;
  const from = cell.querySelector('span').getBoundingClientRect();
  cell.animate([{ transform: 'scale(.85)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.3,1.6,.5,1)' });
  stage.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(90px) scale(.86)', opacity: 0 }], { duration: 260, easing: 'ease-in', fill: 'forwards' });
  await wait(240);
  pick = ch; render(true);
  Object.assign(main.querySelector('#bCol'), { scrollTop: st, scrollLeft: sl });
  const big = main.querySelector('[data-big]'), rest = [...main.querySelectorAll('#bLStage > *:not(.b-big), .b-big > img')];
  rest.forEach(el => el.style.opacity = 0);
  await flyInto(big, from, 540);
  rest.forEach((el, k) => el.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: k * 60, easing: 'ease-out', fill: 'forwards' }));
  busy = false;
  sayLetter(ch);
}
