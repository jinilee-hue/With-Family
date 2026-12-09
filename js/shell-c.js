// Concept C "Studio" (v4, 2026-12-08) — refs ④ (Trace / Word Builder / Match It / My Streak) and ⑤ (landscape learning screen:
// "Word 5 of 10", character card left, activity right). MAP-FIRST (user picked it when A and C looked alike: "a와 c 시안이 너무
// 비슷한거 아냐?"): the flat 2D lesson path IS the home, on a deep purple night with yellow accents; a left rail (Map · Streak ·
// Songs · Games · Me); a My Streak page with a month calendar. Learning screens stay white with a purple Tata block.
// Company art only (Tata / Bobo / Nunu, POLY in context pages, word pictures, content thumbnails); line icons on buttons.
import { lessons, stats, badges, esc, LINE, stopArt } from './shell-common.js';
import { LESSON_GOALS, STOP_GOALS, GOAL_STOPS } from './goals.js';
import { mountReports } from './report.js';
import { mountBg } from './bgpick.js';   // 화면 색 (parent setting)
import { DAY_FLOW, APP_STEPS, FAQ } from './guide.js';
import { newCount, wsHref } from './ws-data.js';
import { lessonButton, todayPill, mountLessonPick, infoFromApi } from './lessonpick.js';
// Worksheets (user 2026-12-09: "홈에 워크시트도 볼수있는 메뉴가 있어야하는데"): the teacher's sheets for this learner → worksheets.html
const WS_IC = '<svg viewBox="0 0 24 24"><path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4M9.5 12h6M9.5 15.5h6"/></svg>';
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-ws]'); if (!t) return; e.preventDefault(); e.stopPropagation(); location.href = wsHref('c'); }, true);
const wsBadge = () => { const n = newCount(); return n ? `<i class="ws-n">${n}</i>` : ''; };

const root = document.getElementById('shell');
const qs = new URLSearchParams(location.search);
const PAGES = ['home', 'streak', 'songs', 'games', 'parents', 'me'];
const ALIAS = { path: 'home', lessons: 'home', parent: 'parents' };
const BUDDY = { tata: { img: 'assets/img/chars/tata.webp', bg: '#ffe6d3' }, bobo: { img: 'assets/img/chars/bobo.webp', bg: '#dde9ff' }, nunu: { img: 'assets/img/chars/nunu.webp', bg: '#fff1c2' } };
const KIND = { song: 'Song', chant: 'Chant', learn: 'Lesson', story: 'Reading', review: 'Review', chest: 'Games', game: 'Game', mf: 'Words' };
const PENCIL = '<svg viewBox="0 0 24 24"><path d="M4 20l1.2-4.4L15.6 5.2a2 2 0 0 1 2.8 0l.4.4a2 2 0 0 1 0 2.8L8.4 18.8z"/><path d="M13.8 7l3.2 3.2"/></svg>';
const MEDAL = '<svg viewBox="0 0 24 24"><circle cx="12" cy="14" r="6"/><path d="M8.5 9 6 3h4l2 4 2-4h4l-2.5 6"/></svg>';
const TROPHY = '<svg viewBox="0 0 24 24"><path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4"/></svg>';
const SWAP = '<svg viewBox="0 0 24 24"><path d="M7 7h11l-3-3M17 17H6l3 3"/></svg>';
const PARENT = '<svg viewBox="0 0 24 24"><circle cx="8.5" cy="7" r="3"/><circle cx="16.5" cy="10" r="2.3"/><path d="M3 19.5c.6-3.5 2.8-5.5 5.5-5.5s4.9 2 5.5 5.5M13.5 19.5c.3-2.4 1.5-3.8 3-3.8s2.7 1.4 3 3.8"/></svg>';
const SPEAK = '<svg viewBox="0 0 24 24"><path d="M3.5 9.5h3.4L12 5v14l-5.1-4.5H3.5z"/><path d="M15.5 8.8a4.4 4.4 0 0 1 0 6.4"/><path d="M18.2 6.2a8 8 0 0 1 0 11.6"/></svg>';
const CHEV = '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>';
const REPLAY = '<svg viewBox="0 0 24 24"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/></svg>';
const OUT = '<svg viewBox="0 0 24 24"><path d="M14 4h4.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14"/><path d="M10 8l-4 4 4 4M6 12h10"/></svg>';
const wait = ms => new Promise(r => setTimeout(r, ms));
const ymd = d => d.toLocaleDateString('sv');

let api = null, page = PAGES.includes(ALIAS[qs.get('at')] || qs.get('at')) ? (ALIAS[qs.get('at')] || qs.get('at')) : 'home', lessonN = 3, justKey = null, songTab = 'Alphabet Song', busy = false;
let previewing = false;   // the result card sits over the map: show the map at the stop just finished, the next one still closed

// ---------------------------------------------------------------- sign in (FLOW_SKIN): ref ⑤ split — a character card left, the form right
const LOGO = '<div class="logo c-logo"><span class="lm"><img src="assets/img/chars/tata.webp" alt=""></span><b>With <em>Family</em></b></div>';
window.FLOW_SKIN = {
  logo: LOGO,
  splash: ({ LOGO, IC }) => `<div class="fs splash c-fs" data-s="splash">
      <div class="c-art"><span class="c-ring r1"></span><span class="c-ring r2"></span><img src="assets/img/chars/classmate-group.webp" alt="">
        <ul class="c-feats"><li>${LINE.mic}<span>Hear and say sounds</span></li><li>${LINE.book}<span>Read real words</span></li><li>${LINE.game}<span>Play phonics games</span></li></ul></div>
      <div class="sp-txt">${LOGO}
        <p class="tag">Learn sounds. Read words. Have fun!</p>
        <div class="sp-load"><i id="spBar"></i></div>
        <button class="primary" id="spGo">Get started ${IC.next}</button>
        <small class="fine">POLY · From Phonics to Reading K · Lesson 3 · Ss</small>
      </div>
    </div>`,
  login: ({ LOGO, IC }) => `<div class="fs login c-fs" data-s="login">
      <div class="lg-art c-art"><span class="c-ring r1"></span><span class="c-ring r2"></span><img src="assets/img/chars/classmate-group.webp" alt="">
        <p>Learn with <b>Tata</b>, <b>Bobo</b> and <b>Nunu</b></p></div>
      <form class="lg-form" id="lgForm" autocomplete="off">
        ${LOGO}
        <h1>Welcome back!</h1>
        <p class="lsub">Sign in with your POLY parent account.</p>
        <label class="fld"><span>Parent ID</span><span class="inp">${IC.user}<input id="lgId" placeholder="Parent ID" autocomplete="username"></span></label>
        <label class="fld"><span>Password</span><span class="inp">${IC.lock}<input id="lgPw" type="password" placeholder="Password" autocomplete="current-password"><button type="button" class="eye" id="lgEye" aria-label="Show password">${IC.eye}</button></span></label>
        <p class="err" id="lgErr"></p>
        <button class="primary wide" type="submit">Sign in ${IC.next}</button>
        <div class="or"><span>or</span></div>
        <button type="button" class="ghostbtn wide" id="lgCode">${IC.key}<span>Enter a class code</span></button>
        <div class="code" id="lgCodeBox"><div class="cells">${'<input maxlength="1" inputmode="text">'.repeat(6)}</div><button type="button" class="primary sm" id="lgCodeGo">Go ${IC.next}</button></div>
        <button type="button" class="link" id="lgDemo">Just looking? Try it without signing in</button>
      </form>
    </div>`,
};

// ---------------------------------------------------------------- stage (1280 × 800 design, scaled like the learning screens)
// phones (round 4, user: "학부모들이 모바일로 접속하는 경우가 많잖아"): the same rule as main.js fitStages — a portrait phone gets a
// 430-wide stage, a landscape phone a 600-high stage. Tablets / PC keep 1280 × 800. Round 5 (user: "모바일 세로에서도 홈이나 본학습
// 대응되어야해"): every page works in portrait — the rail becomes a bottom bar and the map's path runs DOWN the screen. A change of
// phone mode re-lays the map.
let PH = '';
function fit() {
  const st = root.querySelector('.cstage'); if (!st) return;
  const w = innerWidth, h = innerHeight, ar = w / h, pp = w <= 600 && h > w, pl = h <= 500 && w > h;
  document.body.classList.toggle('phone-portrait', pp); document.body.classList.toggle('phone-land', pl);
  let W = 1280, H = 800;
  if (pp) { W = 430; H = 430 / ar; }
  else if (pl) { H = 600; W = Math.min(1500, 600 * ar); }
  else if (ar >= 1.6) W = Math.min(1500, 800 * ar); else H = Math.min(1060, 1280 / ar);
  const k = Math.min(w / W, h / H);
  Object.assign(st.style, { width: W + 'px', height: H + 'px', transform: `translate(-50%, -50%) scale(${k})` });
  const mode = pp ? 'pp' : pl ? 'pl' : '';
  if (mode !== PH) { PH = mode; if (api && !busy && root.querySelector('#cmain')?.innerHTML) render(); }
}
addEventListener('resize', fit);

// round 2: the result is a card OVER THE MAP (skin-c shows #shell behind .result) — so when the result opens, the shell
// redraws its map centred on the stop just finished, with the next stop still closed (it opens when the child goes Home)
new MutationObserver(() => {
  const scr = document.body.dataset.screen;
  document.body.dataset.page = scr === 'shell' ? page : scr === 'flow' ? 'flow' : 'learn';
  if (scr !== 'result' || !api) return;
  if (page !== 'home') page = 'home';
  justKey = null; previewing = true; render(); previewing = false;
}).observe(document.body, { attributes: true, attributeFilter: ['data-screen'] });

window.SHELL = {
  init(a) {
    api = a;
    root.innerHTML = `<div class="c-app"><div class="cstage" id="cstage">
      <nav class="crail" id="crail">
        <button class="c-mark" data-go="home" aria-label="With Family"><img src="assets/img/chars/tata.webp" alt=""></button>
        ${[['home', 'Map', pathIcon()], ['streak', 'Streak', LINE.flame], ['songs', 'Songs', LINE.note], ['games', 'Games', LINE.game], ['parents', 'Parents', PARENT], ['me', 'Me', LINE.user]]
          .map(([id, lab, ic]) => `<button class="c-nav" data-go="${id}">${ic}<span>${lab}</span></button>`).join('')}
        <button class="c-nav c-ws" data-ws aria-label="Worksheets">${WS_IC}<span data-s="Sheets">Worksheets</span><b id="cWsN"></b></button>
        <button class="c-ava" id="cAva" data-go="me" aria-label="Me"></button>
      </nav>
      <main class="cmain" id="cmain"></main>
    </div></div>`;
    root.querySelectorAll('#crail [data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
    fit();
  },
  show(opts = {}) {
    if (opts.just) { page = 'home'; justKey = opts.just; lessonN = opts.lessonN || lessonN; }
    render();
  },
  go: (p, n) => { if (n) lessonN = n; go(ALIAS[p] || p); },
};
function pathIcon() { return '<svg viewBox="0 0 24 24"><circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8 17.5c4 0 3-5 6-6.5s2.5-3 2.5-3"/></svg>'; }
function go(p) { if (busy) return; api.A.unlock(); api.A.sfx.tap(); page = ALIAS[p] || p; justKey = null; render(); }

// ---------------------------------------------------------------- data
const me = () => api.learner() || { name: 'friend', buddy: 'tata' };
function streak() {
  const set = new Set(api.S.days), wk = d => { const w = d.getDay(); return w > 0 && w < 6; };
  const prev = d => { const x = new Date(d); do { x.setDate(x.getDate() - 1); } while (!wk(x)); return x; };
  let d = new Date(); if (!wk(d)) d = prev(d);
  if (!set.has(ymd(d))) d = prev(d);                       // today not done yet — the streak is still alive
  let cur = 0; while (set.has(ymd(d))) { cur++; d = prev(d); }
  const sorted = [...set].sort(); let best = 0, run = 0, last = null;
  for (const s of sorted) { const x = new Date(s + 'T12:00:00'); if (!wk(x)) continue; run = last && ymd(prev(x)) === last ? run + 1 : 1; best = Math.max(best, run); last = s; }
  return { cur, best: Math.max(best, cur) };
}
const focusLesson = () => lessons(api).find(l => l.n === lessonN) || lessons(api).find(l => l.open);
const pct = l => Math.round(100 * l.done / Math.max(1, l.total));

// ---------------------------------------------------------------- render
function render() {
  const main = root.querySelector('#cmain'); if (!main) return;
  root.querySelectorAll('.c-nav').forEach(b => b.classList.toggle('on', b.dataset.go === page));
  const wsn = root.querySelector('#cWsN'); if (wsn) wsn.innerHTML = wsBadge();
  const m = me(), b = BUDDY[m.buddy] || BUDDY.tata;
  const ava = root.querySelector('#cAva'); ava.style.setProperty('--bg', b.bg); ava.innerHTML = `<img src="${b.img}" alt="">`;
  main.dataset.page = page;
  if (document.body.dataset.screen === 'shell' || !document.body.dataset.screen) document.body.dataset.page = page;
  main.innerHTML = VIEW[page]();
  main.querySelectorAll('[data-i]').forEach((el, i) => el.style.setProperty('--i', i));
  main.classList.remove('in'); void main.offsetWidth; main.classList.add('in');
  bind(main);
  AFTER[page]?.(main);
}
const pills = () => { const s = stats(api), k = streak(); return `<div class="c-pills"><span class="c-pill star">${LINE.star}<b>${s.stars}</b></span><span class="c-pill fire">${LINE.flame}<b>${k.cur}</b></span></div>`; };
const head = (title, sub, extra = '') => `<header class="c-head" data-i><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${extra}${pills()}</header>`;
const weekStrip = () => api.weekDays().map((d, i) => `<span class="wk${api.S.days.includes(d) ? ' on' : ''}${i === api.todayIdx() ? ' today' : ''}"><small>${['Mon', 'Tue', 'Wed', 'Thu', 'Fri'][i]}</small><i>${api.S.days.includes(d) ? LINE.flame : ''}</i></span>`).join('');

const VIEW = {
  home() {
    const ls = lessons(api).filter(x => x.open), l = focusLesson(), curI = l.stops.findIndex(x => x.st === 'cur'), c = l.stops[curI];
    const nextCard = c ? `<article class="c-next" data-i data-stop="${c.it.n.id}"><span class="pic"><img src="${stopArt(c.it.n)}" alt=""></span>
        <span class="tx"><small>Up next · ${KIND[c.it.n.kind] || 'Lesson'}</small><b>${esc(c.it.n.name)}</b><em>${esc(c.it.n.sec || '')}</em></span><span class="go">${LINE.play}<span>Play</span></span></article>`
      : `<article class="c-next done" data-i><span class="tx"><small>Lesson ${l.n} · ${l.up}${l.letter}</small><b>All done!</b><em>Pick any step to play again.</em></span></article>`;
    return `<section class="c-page c-mappage">
      <div class="c-map" id="cmap"><div class="c-track" id="ctrack"></div></div>
      ${head(`Hi, ${esc(me().name)}!`, `Lesson ${l.n} · ${l.up}${l.letter} · ${l.done} of ${l.total} steps`, `<div class="c-lp">${lessonButton(l.n, { info: infoFromApi(api) })}${todayPill()}</div>`)}
      <div class="c-mapbar" data-i><div class="c-bar"><i style="width:${pct(l)}%"></i></div></div>
      ${nextCard}
    </section>`;
  },
  parents() {
    const l = focusLesson(), LG = LESSON_GOALS[l.n] || { title: '', summary: '', goals: [], words: [], sentences: [], week: [] }, s = stats(api), k = streak();
    const doneIds = new Set(l.stops.filter(x => x.st === 'done').map(x => x.it.n.id));
    const MAP = GOAL_STOPS[l.n] || [];   // the shared goal → stops map (js/goals.js)
    const goalDone = i => l.n !== 1 ? (MAP[i] || []).every(id => doneIds.has(id)) : l.done === l.total;
    const c = l.stops.find(x => x.st === 'cur'), cg = c && STOP_GOALS[c.it.n.id];
    // the flow, grouped by the Lesson Plan section (the part of the section name before " · ")
    let grp = null, num = 0;
    const flow = l.stops.map(x => {
      const n = x.it.n, g = (n.sec || '').split(' · ')[0], head = g !== grp ? (grp = g, `<h5>${esc(g)}</h5>`) : ''; num++;
      const goal = STOP_GOALS[n.id]?.goal || '';
      const right = x.st === 'done' ? `<span class="stars">${[0, 1, 2].map(q => `<i class="${q < x.stars ? 'on' : ''}">${LINE.star}</i>`).join('')}</span>` : x.st === 'cur' ? `<span class="go">${LINE.play}</span>` : `<span class="lk">${api.I.lock}</span>`;
      return `${head}<button class="p-row is-${x.st}" ${x.st !== 'lock' ? `data-stop="${n.id}"` : 'data-locked'}><span class="no">${x.st === 'done' ? LINE.check || '✓' : num}</span><span class="tx"><b>${esc(n.name)}</b>${goal ? `<em>${goal}</em>` : ''}</span>${right}</button>`;
    }).join('');
    const today = api.todayIdx(), DAYS = ['월', '화', '수', '목', '금'];
    const weak = (api.S.weak || []).filter(w => /^[a-z]+$/.test(w)).slice(0, 8);
    return `<section class="c-page c-parents">
      ${head('For parents', `Lesson ${l.n} · ${LG.title || l.up + l.letter}`, `<button class="p-back" data-go="home" aria-label="Back to the map">${LINE.back}<span>Map</span></button><div class="c-lp">${lessonButton(l.n, { info: infoFromApi(api) })}</div>`)}
      <div class="p-rp" data-i data-rp></div>
      <div class="p-bgp" data-i data-bgp-ui></div>
      <div class="p-grid">
        <div class="p-col">
          <article class="p-card p-goals" data-i><h4>이번 레슨 목표</h4><p class="sum">${LG.summary}</p>
            <ul>${LG.goals.map((g, i) => `<li class="${goalDone(i) ? 'done' : ''}"><span class="ck">${LINE.check || ''}</span><span><b>${g.t}</b>${g.d}</span></li>`).join('')}</ul></article>
          <article class="p-card p-flow" data-i><h4>학습 흐름 <small>${l.done} / ${l.total} 칸 · 누르면 바로 시작</small></h4><div class="rows">${flow}</div></article>
        </div>
        <div class="p-col">
          <article class="p-card p-help" data-i><h4>이렇게 도와주세요</h4>
            ${c && cg ? `<p class="now"><span>지금 할 칸 · ${esc(c.it.n.name)}</span>${cg.how}</p>` : ''}
            <ul><li>하루 10~15분, 한두 칸이면 충분해요.</li><li>정답을 알려 주기보다 소리를 함께 말해 보세요.</li><li>끝나면 "오늘 무슨 소리 배웠어?" 하고 물어봐 주세요.</li></ul></article>
          ${LG.week.length ? `<article class="p-card p-week" data-i><h4>이번 주 계획</h4><ol>${LG.week.map((w, i) => `<li class="${i === today ? 'today' : ''}${api.S.days.includes(api.weekDays()[i]) ? ' on' : ''}"><span>${DAYS[i]}</span>${esc(w.replace(/^. · /, ''))}</li>`).join('')}</ol></article>` : ''}
          <article class="p-card p-words" data-i><h4>낱말과 문장 <small>누르면 소리</small></h4>
            <div class="chips">${LG.words.map(w => `<button data-say="w:${w}">${w === 'sam' ? 'Sam' : w}</button>`).join('')}</div>
            <div class="sents">${LG.sentences.map(x => `<button data-say="${x.key}">${SPEAK}<span>${esc(x.text)}</span></button>`).join('')}</div></article>
          <article class="p-card p-prog" data-i><h4>진행</h4>
            <div class="nums"><span><b>${l.done}<small>/${l.total}</small></b>칸</span><span><b>${s.stars}</b>별</span><span><b>${k.cur}</b>이번 주 연속</span></div>
            ${weak.length ? `<p class="weak"><span>다시 볼 낱말</span>${weak.map(w => `<button data-say="w:${w}">${w}</button>`).join('')}</p>` : '<p class="weak none">다시 볼 낱말이 아직 없어요.</p>'}</article>
        </div>
      </div>
      <article class="p-card p-guide" data-i>
        <h4>사용 가이드 <small>한 칸 안에서 본학습 → 챈트 → 확인 → 게임이 이어져요</small><button class="p-replay" data-guide>${REPLAY}<span>가이드 다시 보기</span></button></h4>
        <div class="g-flow">${DAY_FLOW.map((f, i) => `${i ? '<span class="g-dots"></span>' : ''}<div class="gf n-${f.k}"><span class="nd">${LINE[f.icon]}</span><b>${f.t}</b><small>${f.d}</small></div>`).join('')}</div>
        <div class="g-cols">
          <ol class="g-steps">${APP_STEPS.map((x, i) => `<li><span class="no">${i + 1}</span><div><b>${x.t}</b><p>${x.d}</p></div></li>`).join('')}</ol>
          <div class="g-faq"><h5>자주 묻는 질문</h5>${FAQ.map((f, i) => `<details${i ? '' : ' open'}><summary><span>${f.q}</span>${CHEV}</summary><p>${f.a}</p></details>`).join('')}</div>
        </div>
      </article>
    </section>`;
  },
  streak() {
    const k = streak(), now = new Date(), y = now.getFullYear(), mo = now.getMonth(), first = new Date(y, mo, 1), days = new Date(y, mo + 1, 0).getDate();
    const lead = (first.getDay() + 6) % 7, set = new Set(api.S.days), today = ymd(now);
    const cells = Array.from({ length: lead }, () => '<i class="e"></i>').concat(Array.from({ length: days }, (_, i) => {
      const d = ymd(new Date(y, mo, i + 1)), w = new Date(y, mo, i + 1).getDay();
      return `<i class="${set.has(d) ? 'on' : ''}${d === today ? ' today' : ''}${w === 0 || w === 6 ? ' we' : ''}">${i + 1}</i>`;
    })).join('');
    return `<section class="c-page c-streakpage">
      ${head('My Streak', 'Learn a little every weekday to keep the fire going.')}
      <div class="c-st-grid">
        <div class="c-st-left">
          <article class="c-st-big" data-i><span class="fl">${LINE.flame}</span><b>${k.cur}</b><p>Day${k.cur === 1 ? '' : 's'} in a row!</p><div class="c-week big">${weekStrip()}</div></article>
          <article class="c-st-ach" data-i><img src="assets/img/chars/tata-jump.webp" alt=""><div><b>Amazing!</b><p>Your learning is on fire. Come back tomorrow for another flame.</p></div></article>
          <article class="c-st-best" data-i><span class="ic">${TROPHY}</span><div><small>Longest streak</small><b>${k.best} day${k.best === 1 ? '' : 's'}</b></div></article>
        </div>
        <article class="c-cal" data-i>
          <header><b>${now.toLocaleDateString('en', { month: 'long', year: 'numeric' })}</b><span><i class="on"></i>Learned <i class="today"></i>Today</span></header>
          <div class="dow">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<span>${d}</span>`).join('')}</div>
          <div class="days">${cells}</div>
        </article>
      </div>
    </section>`;
  },
  me() {
    const s = stats(api), b = badges(api), m = me(), bd = BUDDY[m.buddy] || BUDDY.tata, l = focusLesson();
    const bic = { starter: LINE.star, song: LINE.note, blend: LINE.book, games: LINE.game, l1: '<em>Mm</em>', l3: '<em>Ss</em>' };
    return `<section class="c-page c-mepage">
      ${head('Me', '')}
      <div class="c-me-grid">
        <article class="c-me-card" data-i>
          <span class="av" style="--bg:${bd.bg}"><img src="${bd.img}" alt=""></span>
          <h2>${esc(m.name)}</h2><p>Lesson ${l.n} · ${l.up}${l.letter} · ${l.done} of ${l.total} steps</p>
          <div class="c-bar"><i style="width:${pct(l)}%"></i></div>
          <div class="c-me-btns"><button class="ghostbtn" id="cSwitch">${SWAP}<span>Switch learner</span></button><button class="ghostbtn" id="cOut">${OUT}<span>Sign out</span></button></div>
        </article>
        <div class="c-me-right">
          <div class="c-stats">${[[LINE.star, 'Stars', s.stars, 'yel'], [LINE.book, 'Steps done', s.stops, 'lav'], [LINE.note, 'Songs', s.songs, 'blue'], [LINE.game, 'Games', s.games, 'mint']]
            .map(([ic, t, v, c]) => `<div class="c-stat t-${c}" data-i><span class="ic">${ic}</span><b>${v}</b><small>${t}</small></div>`).join('')}</div>
          <h3 class="c-sec" data-i>Badges</h3>
          <div class="c-badges">${b.map(x => `<div class="c-badge${x.on ? ' on' : ''}" data-i><span class="md">${MEDAL}<i>${bic[x.id] || LINE.star}</i></span><small>${x.name}</small></div>`).join('')}</div>
          <h3 class="c-sec" data-i>Recent steps</h3>
          <div class="c-recent">${(() => { const r = l.stops.filter(x => x.st === 'done').slice(-3).reverse(); return r.length ? r.map(x => `<div class="c-rec" data-i><span class="pic"><img src="${stopArt(x.it.n)}" alt=""></span><span class="tx"><b>${esc(x.it.n.name)}</b><small>${esc(x.it.n.sec || '')}</small></span><span class="stars">${[0, 1, 2].map(k => `<i class="${k < x.stars ? 'on' : ''}">${LINE.star}</i>`).join('')}</span></div>`).join('') : '<p class="c-empty">Finish a step and it shows up here.</p>'; })()}</div>
        </div>
      </div>
    </section>`;
  },
  songs() {
    const c = api.PLAN.catalog, tabs = ['Alphabet Song', 'Dance with ABC', 'Letter Chants', 'Lesson Chants'];
    const list = songTab === 'Letter Chants' ? c.letterChants.map((x, i) => ({ x, k: 'letterChants', i })) : songTab === 'Lesson Chants' ? c.chants.map((x, i) => ({ x, k: 'chants', i })) : c.songs.map((x, i) => ({ x, k: 'songs', i })).filter(o => o.x.group === songTab);
    return `<section class="c-page">
      ${head('Songs & Chants', 'Watch, sing and say the sounds.', `<div class="c-tabs">${tabs.map(t => `<button class="${t === songTab ? 'on' : ''}" data-tab="${t}">${t}</button>`).join('')}</div>`)}
      <div class="c-grid">${list.map(o => `<button class="c-card" data-i data-play="${o.k}:${o.i}"><span class="th"><img src="${o.x.thumb}" alt="" loading="lazy"><i>${LINE.play}</i></span><b>${esc(o.k === 'letterChants' ? o.x.label.replace('-', ' · ') : o.x.label.replace(/^Lesson \d · /, ''))}</b></button>`).join('')}</div>
    </section>`;
  },
  games() {
    const c = api.PLAN.catalog;
    const sec = (t, k) => `<h3 class="c-sec" data-i>${t}</h3><div class="c-grid">${c[k].map((x, i) => `<button class="c-card" data-i data-play="${k}:${i}"><span class="th"><img src="${x.thumb}" alt="" loading="lazy"><i>${LINE.play}</i></span><b>${esc(x.label)}</b></button>`).join('')}</div>`;
    return `<section class="c-page">${head('Phonics Games', 'Play with the sounds you learned.')}${sec('Our games', 'games')}${sec('Picture games', 'pictureGames')}${sec('G-Learning', 'glearning')}</section>`;
  },
};
function stepCard(x) {
  const n = x.it.n, st = x.st;
  return `<button class="c-step is-${st}" data-i ${st !== 'lock' ? `data-stop="${n.id}"` : 'data-locked'}>
    <span class="pic"><img src="${stopArt(n)}" alt=""></span>
    <span class="tx"><small>${KIND[n.kind] || 'Lesson'}</small><b>${esc(n.name)}</b><em>${esc(n.sec || '')}</em></span>
    <span class="st">${st === 'done' ? `<span class="stars">${[0, 1, 2].map(k => `<i class="${k < x.stars ? 'on' : ''}">${LINE.star}</i>`).join('')}</span>` : st === 'cur' ? `<span class="go">${LINE.play}</span>` : `<span class="lk">${api.I.lock}</span>`}</span>
  </button>`;
}

// ---------------------------------------------------------------- the flat 2D path
let GAP = 200, X0 = 300, Y0 = 350, AMP = 140;
const VERT = () => PH === 'pp';   // portrait phone: the path runs down the screen (X0 = the centre line, Y0 = the first stop)
const geo = () => { ({ GAP, X0, Y0, AMP } = PH === 'pl' ? { GAP: 200, X0: 280, Y0: 262, AMP: 56 } : PH === 'pp' ? { GAP: 250, X0: 215, Y0: 470, AMP: 92 } : { GAP: 200, X0: 300, Y0: 350, AMP: 140 }); };
const nodeXY = i => (VERT() ? { x: X0 + AMP * Math.sin(i * 0.9 + 0.35), y: Y0 + i * GAP } : { x: X0 + i * GAP, y: Y0 + AMP * Math.sin(i * 0.86 + 0.5) });
function curve(pts) {   // Catmull-Rom through the nodes → one cubic per gap
  let d = `M${pts[0].x} ${pts[0].y}`;
  const segs = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 }, c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    const s = `C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${p2.x} ${p2.y}`;
    d += ' ' + s; segs.push(`M${p1.x} ${p1.y} ${s}`);
  }
  return { d, segs };
}
let drag = null, dragged = false;
addEventListener('pointermove', e => {
  if (!drag) return;
  const k = drag.map.getBoundingClientRect().width / drag.map.clientWidth;
  if (drag.v) { const dy = e.clientY - drag.y; if (Math.abs(dy) > 6) drag.moved = true; drag.map.scrollTop = drag.t - dy / k; return; }
  const dx = e.clientX - drag.x; if (Math.abs(dx) > 6) drag.moved = true;
  drag.map.scrollLeft = drag.l - dx / k;
});
addEventListener('pointerup', () => { dragged = !!drag?.moved; drag = null; setTimeout(() => { dragged = false; }, 0); });
const AFTER = {
  home(main) {
    geo();
    const V = VERT(), l = focusLesson(), stops = l.stops, pts = stops.map((_, i) => nodeXY(i));
    const W = V ? 430 : X0 + (stops.length - 1) * GAP + 360, HT = V ? Y0 + (stops.length - 1) * GAP + 420 : 700, { d, segs } = curve(pts);
    const curI = stops.findIndex(x => x.st === 'cur'), lastDone = stops.map(x => x.st).lastIndexOf('done');
    const ji = justKey ? stops.findIndex(x => x.it.key === justKey) : -1;
    const doneTo = Math.max(lastDone, curI);
    const doneD = doneTo > 0 ? curve(pts.slice(0, doneTo + 1)).d : '';
    let sec = null;
    const nodes = stops.map((x, i) => {
      const p = pts[i], n = x.it.n, st = ((ji >= 0 || previewing) && i === curI) ? 'waiting' : x.st;
      const label = n.sec !== sec ? (sec = n.sec, `<span class="sc">${esc(n.sec)}</span>`) : '';
      return `<button class="c-node is-${st}${i === ji ? ' just' : ''}" data-ni="${i}" style="left:${p.x}px;top:${p.y}px">
        <span class="ring"><img src="${stopArt(n)}" alt="" draggable="false"></span>
        ${x.st === 'lock' || st === 'waiting' ? `<span class="lk">${api.I.lock}</span>` : ''}
        <span class="nm"><b>${esc(n.name)}</b>${label}</span>
        ${x.st === 'done' ? `<span class="stars">${[0, 1, 2].map(k => `<i class="${k < x.stars ? 'on' : ''}">${LINE.star}</i>`).join('')}</span>` : ''}
        ${st === 'cur' ? '<span class="startpill">START</span>' : ''}
      </button>`;
    }).join('');
    const next = lessons(api).find(x => x.n > l.n);
    main.querySelector('#ctrack').innerHTML = `
      <svg class="c-route" style="width:${W}px;height:${HT}px" viewBox="0 0 ${W} ${HT}"><path class="band" d="${d}"/><path class="dots" d="${d}"/>${doneD ? `<path class="done" d="${doneD}"/>` : ''}</svg>
      <div class="c-post first" style="${V ? `left:${pts[0].x}px;top:${Y0 - 200}px` : `left:96px;top:${Y0 - 20}px`}"><small>Lesson ${l.n}</small><b>${l.up}${l.letter}</b><span>${l.total} steps</span></div>
      ${nodes}
      ${next ? `<div class="c-post last" style="${V ? `left:${X0}px;top:${Y0 + stops.length * GAP - 26}px` : `left:${X0 + (stops.length - 1) * GAP + 170}px;top:${nodeXY(stops.length).y - 20}px`}"><small>Lesson ${next.n}</small><b>${next.up}${next.letter}</b><span>${api.I.lock} Coming soon</span></div>` : ''}
      <img class="c-tata" id="ctata" src="assets/img/chars/tata-stand.webp" alt="">`;
    const track = main.querySelector('#ctrack'), map = main.querySelector('#cmap'), tata = main.querySelector('#ctata');
    track.style.width = W + 'px'; track.style.height = V ? HT + 'px' : '';
    // Tata stands beside the stop — on a portrait phone on the side with room (the path swings left and right)
    let side = null;
    const placeTata = (p, hop = 0) => {
      if (V) { const r = side ?? (p.x < X0); tata.style.left = (r ? p.x + 62 : p.x - 178) + 'px'; tata.style.top = (p.y - 88 - hop) + 'px'; return; }
      tata.style.left = (p.x - 168) + 'px'; tata.style.top = (p.y - 112 - hop) + 'px';
    };
    const center = (p, smooth) => (V ? map.scrollTo({ top: p.y - map.clientHeight * 0.46, behavior: smooth ? 'smooth' : 'instant' }) : map.scrollTo({ left: p.x - map.clientWidth / 2, behavior: smooth ? 'smooth' : 'instant' }));
    // drag / wheel to scroll along the path (a portrait phone scrolls down; touch uses the browser's own scrolling)
    map.onpointerdown = e => { if (e.pointerType !== 'mouse' && V) return; drag = { map, x: e.clientX, y: e.clientY, l: map.scrollLeft, t: map.scrollTop, v: V, moved: false }; };
    map.onwheel = e => { if (!V && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { map.scrollLeft += e.deltaY; e.preventDefault(); } };
    track.insertAdjacentHTML('beforeend', '<div class="c-tip" id="ctip"></div>');
    const tip = track.querySelector('#ctip');
    const showTip = (b, lockedMsg) => {   // the step's name (and, when locked, when it opens) — no goal text on the child's map
      const x = stops[+b.dataset.ni];
      tip.innerHTML = `<b>${esc(x.it.n.name)}</b>${lockedMsg ? `<em>${api.I.lock}${lockedMsg}</em>` : ''}`;
      const y = parseFloat(b.style.top), below = V ? y - map.scrollTop < 330 : y < 260;   // near the top of the map the tip opens under the node (clear of the greeting)
      tip.classList.toggle('below', below); tip.style.left = b.style.left; tip.style.top = (below ? y + 112 : y - 92) + 'px'; tip.classList.add('on');
      clearTimeout(showTip.t); if (lockedMsg) showTip.t = setTimeout(() => tip.classList.remove('on'), 2600);
    };
    main.querySelectorAll('.c-node').forEach(b => { b.onpointerenter = e => { if (e.pointerType === 'mouse' && !drag) showTip(b); }; b.onpointerleave = () => { if (!showTip.t) tip.classList.remove('on'); }; });
    map.addEventListener('scroll', () => { if (!showTip.t) tip.classList.remove('on'); }, { passive: true });
    main.querySelectorAll('.c-node').forEach(b => b.onclick = () => {
      if (dragged || busy) return;
      const x = stops[+b.dataset.ni];
      if (x.st === 'lock' || b.classList.contains('is-waiting')) { api.A.sfx.locked?.(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); showTip.t = 0; showTip(b, 'Opens after the step before'); return; }
      api.A.unlock(); api.A.sfx.tap(); b.classList.add('press'); api.startLesson(x.it);
    });
    main.querySelectorAll('[data-lesson]').forEach(b => b.onclick = () => { api.A.sfx.tap(); lessonN = +b.dataset.lesson; justKey = null; render(); });
    if (previewing) { const ti = Math.max(0, lastDone); placeTata(pts[ti]); requestAnimationFrame(() => center(pts[ti])); return; }
    if (ji < 0) { const ti = curI >= 0 ? curI : Math.max(0, lastDone); placeTata(pts[ti]); requestAnimationFrame(() => center(pts[ti])); return; }
    // back from a finished stop: its stars pop in one by one, Tata hops along the path, the next stop springs open
    busy = true; justKey = null;
    placeTata(pts[ji]); requestAnimationFrame(() => center(pts[ji]));
    const jn = main.querySelector(`.c-node[data-ni="${ji}"]`), stars = [...jn.querySelectorAll('.stars i')];
    (async () => {
      await wait(450);
      for (let k = 0; k < stars.length; k++) { stars[k].classList.add('pop'); if (stars[k].classList.contains('on')) api.A.sfx.star?.(k); await wait(230); }
      await wait(350);
      if (curI > ji) {
        const seg = document.createElementNS('http://www.w3.org/2000/svg', 'path'); seg.setAttribute('d', segs.slice(ji, curI).join(' '));
        main.querySelector('.c-route').appendChild(seg); seg.style.visibility = 'hidden';
        const len = seg.getTotalLength(), T = 900 + (curI - ji - 1) * 500, t0 = performance.now();
        api.A.sfx.hop?.(); center(pts[curI], true); side = V ? pts[curI].x < X0 : null;   // hop on the side Tata will stand at
        await new Promise(res => {
          const step = now => {
            const t = Math.min(1, (now - t0) / T), q = seg.getPointAtLength(len * t);
            placeTata(q, Math.abs(Math.sin(t * Math.PI * 2)) * 42); tata.classList.toggle('air', t < 1);
            if (t < 1) requestAnimationFrame(step); else res();
          };
          requestAnimationFrame(step);
        });
        seg.remove(); side = null; placeTata(pts[curI]);
        const cn = main.querySelector(`.c-node[data-ni="${curI}"]`);
        cn.classList.remove('is-waiting'); cn.classList.add('is-cur', 'open'); cn.querySelector('.lk')?.remove();
        cn.insertAdjacentHTML('beforeend', '<span class="startpill">START</span>'); api.A.sfx.good?.();
        main.querySelector('.c-route').insertAdjacentHTML('beforeend', `<path class="done grow" d="${curve(pts.slice(0, curI + 1)).d}"/>`);
      }
      busy = false;
    })();
  },
};

// ---------------------------------------------------------------- actions
function bind(main) {
  main.querySelectorAll('[data-go]').forEach(el => el.onclick = e => { e.stopPropagation(); go(el.dataset.go); });
  main.querySelectorAll('[data-stop]').forEach(el => el.onclick = () => {
    const x = lessons(api).flatMap(l => l.stops).find(s => s.it.n.id === el.dataset.stop && s.it.L.n === lessonN);
    if (!x || x.st === 'lock') return;
    api.A.unlock(); api.A.sfx.tap(); el.classList.add('press'); api.startLesson(x.it);
  });
  main.querySelectorAll('[data-locked]').forEach(el => el.onclick = () => { api.A.sfx.locked?.(); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); });
  main.querySelectorAll('[data-tab]').forEach(el => el.onclick = () => { api.A.sfx.tap(); songTab = el.dataset.tab; render(); });
  main.querySelectorAll('[data-say]').forEach(el => el.onclick = () => { api.A.unlock(); api.A.stopVoice?.(); api.A.say(el.dataset.say); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); });
  if (page === 'parents') main.querySelectorAll('[data-lesson]').forEach(b => b.onclick = () => { api.A.sfx.tap(); lessonN = +b.dataset.lesson; render(); });
  mountLessonPick(main, api, { current: focusLesson().n, onPick: n => { lessonN = n; justKey = null; render(); } });
  if (page === 'parents') { mountReports(main, api, focusLesson().n, { switch: false }); mountBg(main, 'c', { tap: () => api.A.sfx.tap() }); }
  main.querySelectorAll('[data-play]').forEach(el => el.onclick = () => {
    const [k, i] = el.dataset.play.split(':'), item = api.PLAN.catalog[k][+i];
    api.A.unlock(); api.A.sfx.tap();
    api.playItem({ ...item, type: 'frame', group: k === 'songs' ? item.group : k === 'chants' ? 'Lesson Chant' : k === 'letterChants' ? 'Letter Sound Chant' : 'Game' }, /song|chant/i.test(k) ? 'song' : 'game');
  });
  main.querySelectorAll('[data-guide]').forEach(el => el.onclick = () => { api.A.sfx.tap(); location.href = 'c.html?at=guide'; });
  const sw = main.querySelector('#cSwitch'), so = main.querySelector('#cOut');
  if (sw) sw.onclick = () => { api.A.sfx.tap(); api.switchLearner(); };
  if (so) so.onclick = () => { api.A.sfx.tap(); api.signOut(); };
}
