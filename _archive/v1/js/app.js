// Phonics Path — core shared by every concept page (a.html / b.html / c.html). A concept sets window.SKIN before this
// module loads (layout of the path, guide character, icons, decorations) and brings its own CSS; the flow, the steps,
// the save and the speech judging live here only.
//   home   = the path: Unit 1 → Lesson 1 (6 playable nodes) → Lessons 2–5 (locked)
//   lesson = 6–8 short steps, hearts on top, wrong steps come back at the end once
//   result = stars (3 to keep: a wrong tap knocks one off, at least 1 earned) + this week's days (Mon–Fri stamps)
// URL: ?reset (fresh save) · ?demo=N (first N nodes done) · ?node=say (open that node) · ?fake=ok,wrong,silence (say
//      steps without a mic) · ?debug (judge log) · ?nohint
// archived v1 (2026-12-07): opened from concepts.html; shared modules and assets come from the project root (<base href> in the page)
import * as A from '../../../js/audio.js';
import { PHON } from '../../../js/words.js';
import { COURSE, isM, reviewSteps, STROKES } from '../../../js/course.js';

const SKIN = Object.assign({
  id: 'base', layout: 'h',
  guide: { idle: 'assets/img/chars/bobo.webp', happy: 'assets/img/chars/bobo-jump.webp', think: 'assets/img/chars/bobo-think.webp', point: 'assets/img/chars/bobo-point.webp' },
  icons: {}, decorHome() {}, decorLesson() {}, nodeFace: null,
}, window.SKIN || {});
const qs = new URLSearchParams(location.search);
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const wait = ms => new Promise(r => setTimeout(r, ms));
const pick = a => a[Math.floor(Math.random() * a.length)];
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const U = () => Math.min(innerHeight / 100, innerWidth / 177.78);

// ---------------------------------------------------------------- icons (line icons; a concept may replace any)
const I = Object.assign({
  sound: '<svg viewBox="0 0 24 24"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6"/><path d="M18 6.5a7.6 7.6 0 0 1 0 11"/></svg>',
  mute: '<svg viewBox="0 0 24 24"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>',
  key: '<svg viewBox="0 0 24 24"><circle cx="8" cy="12" r="3.6"/><path d="M11.6 12H21M17.5 12v3.2M20 12v2.4"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  speaker: '<svg viewBox="0 0 24 24"><path d="M3.5 9.5h3.4L12 5v14l-5.1-4.5H3.5z"/><path d="M15.5 8.8a4.4 4.4 0 0 1 0 6.4"/><path d="M18.2 6.2a8 8 0 0 1 0 11.6"/></svg>',
  mic: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/></svg>',
  pencil: '<svg viewBox="0 0 24 24"><path d="M4 20l1.2-4.6L15.8 4.8a2 2 0 0 1 2.8 0l.6.6a2 2 0 0 1 0 2.8L8.6 18.8z"/><path d="M13.8 6.8l3.4 3.4"/></svg>',
  sort: '<svg viewBox="0 0 24 24"><circle cx="7.5" cy="12" r="4"/><path d="M14 8l7 8M21 8l-7 8"/></svg>',
  speak: '<svg viewBox="0 0 24 24"><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A2.5 2.5 0 0 1 4 13.5z"/><path d="M8.5 10h.01M12 10h.01M15.5 10h.01"/></svg>',
  chest: '<svg viewBox="0 0 24 24"><path d="M3.5 10.5h17V19a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19z"/><path d="M3.5 10.5V9a5 5 0 0 1 5-5h7a5 5 0 0 1 5 5v1.5"/><rect x="10" y="9" width="4" height="5" rx="1"/></svg>',
  blend: '<svg viewBox="0 0 24 24"><circle cx="6" cy="12" r="2.6"/><circle cx="12" cy="12" r="2.6"/><circle cx="18" cy="12" r="2.6"/><path d="M4 17.5h16"/></svg>',
  read: '<svg viewBox="0 0 24 24"><path d="M12 6.5C10 5 7 4.6 3.5 5v13c3.5-.4 6.5 0 8.5 1.5 2-1.5 5-1.9 8.5-1.5V5C17 4.6 14 5 12 6.5z"/><path d="M12 6.5v13"/></svg>',
  lock: '<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="M12 3.2l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.5l6-.8z"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/></svg>',
  flame: '<svg viewBox="0 0 24 24"><path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.4 2.4-5.4 3.6-8.3.4 1.9 1.5 3 2.5 3.4C11.4 6.6 13 4 15.5 3c-.5 2.6.6 4.6 1.8 6.1 1.1 1.4 1.7 3 1.7 5.1C19 18.2 16 21 12 21z"/></svg>',
  bolt: '<svg viewBox="0 0 24 24"><path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/></svg>',
  jump: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><g transform="translate(12 12.2) scale(1.12) translate(-12 -12)"><circle cx="15.4" cy="4.1" r="2.45" fill="currentColor" stroke="none"/><path d="M14.1 7.1 11.2 12"/><path d="M13.6 8.3 18.3 6.2"/><path d="M13.6 8.3 9.3 6.5"/><path d="M11.2 12 14.8 13.5 13 16.5"/><path d="M11.2 12 8 14.3 5 12.9"/><path d="M7.8 20.9h9.8"/></g></svg>',
  ear: '<svg viewBox="0 0 24 24"><path d="M7 9a5 5 0 0 1 10 0c0 3-2.5 3.8-3 6.2-.4 2-1.6 3.8-3.7 3.8A3.3 3.3 0 0 1 7 15.7"/><path d="M10 9.5a2 2 0 0 1 4 0c0 1.2-1 1.6-1.4 2.4"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg>',
}, SKIN.icons);
const ICON_OF = { letter: null, mic: 'mic', sort: 'sort', pencil: 'pencil', speak: 'speak', chest: 'chest', meet: null, say: 'mic', blend: 'blend', read: 'read' };
const FLAGS = {
  en: '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><clipPath id="flag-en"><circle cx="12" cy="12" r="12"/></clipPath></defs><g clip-path="url(#flag-en)"><rect width="24" height="24" fill="#fff"/><g fill="#b22234"><rect y="0" width="24" height="1.85"/><rect y="3.69" width="24" height="1.85"/><rect y="7.38" width="24" height="1.85"/><rect y="11.08" width="24" height="1.85"/><rect y="14.77" width="24" height="1.85"/><rect y="18.46" width="24" height="1.85"/><rect y="22.15" width="24" height="1.85"/></g><rect width="12" height="12.92" fill="#3c3b6e"/></g></svg>',
  ko: '<svg viewBox="-12 -12 24 24" aria-hidden="true"><defs><clipPath id="flag-ko"><circle r="12"/></clipPath></defs><g clip-path="url(#flag-ko)"><rect x="-18" y="-12" width="36" height="24" fill="#fff"/><g transform="rotate(33.69)"><path d="M-6 0a6 6 0 0 1 12 0 3 3 0 0 0-6 0 3 3 0 0 1-6 0z" fill="#cd2e3a"/><path d="M-6 0a6 6 0 0 0 12 0 3 3 0 0 0-6 0 3 3 0 0 1-6 0z" fill="#0047a0"/></g><g fill="#151515"><g transform="rotate(33.69) translate(-10.2 0)"><rect x="-1.55" y="-2.8" width=".9" height="5.6"/><rect x="-.15" y="-2.8" width=".9" height="5.6"/><rect x="1.25" y="-2.8" width=".9" height="5.6"/></g><g transform="rotate(33.69) translate(10.2 0)"><rect x="-2.2" y="-2.8" width=".9" height="2.5"/><rect x="-2.2" y=".3" width=".9" height="2.5"/><rect x="-.75" y="-2.8" width=".9" height="2.5"/><rect x="-.75" y=".3" width=".9" height="2.5"/><rect x=".7" y="-2.8" width=".9" height="2.5"/><rect x=".7" y=".3" width=".9" height="2.5"/></g><g transform="rotate(-33.69) translate(10.2 0)"><rect x="-2.2" y="-2.8" width=".9" height="2.5"/><rect x="-2.2" y=".3" width=".9" height="2.5"/><rect x="-.75" y="-2.8" width=".9" height="5.6"/><rect x=".7" y="-2.8" width=".9" height="2.5"/><rect x=".7" y=".3" width=".9" height="2.5"/></g><g transform="rotate(-33.69) translate(-10.2 0)"><rect x="-1.55" y="-2.8" width=".9" height="5.6"/><rect x="-.15" y="-2.8" width=".9" height="2.5"/><rect x="-.15" y=".3" width=".9" height="2.5"/><rect x="1.25" y="-2.8" width=".9" height="5.6"/></g></g></g></svg>',
};

// ---------------------------------------------------------------- save
const SAVE_KEY = 'phonics-path.save';
const fresh = () => ({ v: 1, done: {}, days: [], weak: [] });
let S = fresh();
try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (s && s.v === 1) S = Object.assign(fresh(), s); } catch (e) { /* blocked */ }
const save = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* blocked */ } };
const day = (d = new Date()) => d.toLocaleDateString('sv');
// the week = Mon–Fri (user rule): the five days of this week as YYYY-MM-DD, and today's index (-1 on a weekend)
function weekDays() { const t = new Date(), k = (t.getDay() + 6) % 7, mon = new Date(t); mon.setDate(t.getDate() - k); return [0, 1, 2, 3, 4].map(i => { const d = new Date(mon); d.setDate(mon.getDate() + i); return day(d); }); }
const todayIdx = () => { const k = (new Date().getDay() + 6) % 7; return k < 5 ? k : -1; };
const weekHtml = (stampToday) => weekDays().map((d, i) => `<span class="wd${S.days.includes(d) ? ' on' : ''}${i === todayIdx() ? ' today' : ''}${stampToday && i === todayIdx() ? ' stamp' : ''}"><i>${I.star}</i><small>${'MTWTF'[i]}</small></span>`).join('');
if (qs.has('reset') || qs.has('demo')) {
  S = fresh();
  const n = +qs.get('demo') || 0, L1 = COURSE.lessons[0];
  L1.nodes.slice(0, n).forEach((nd, i) => { S.done[`L1.${nd.id}`] = [3, 2, 3, 3, 2, 3][i]; });
  if (n) S.days = weekDays().slice(0, Math.min(n, todayIdx() + 1)).concat(todayIdx() < 0 ? [] : []);
  save();
}

// ---------------------------------------------------------------- DOM skeleton
const app = $('#app');
app.innerHTML = `
<section class="screen home" id="home">
  <div class="home-bg" aria-hidden="true"></div>
  <div class="scroller" id="scroller"><div class="track" id="track"></div></div>
  <header class="hud">
    <div class="hud-l">
      <div class="pill stars" title="Stars"><i class="ic">${I.star}</i><b id="stStars">0</b></div>
      <div class="pill week" title="This week" id="stWeek"></div>
    </div>
    <div class="hud-c" id="lessonTag"><span class="unit">Unit 1</span><b>Lesson 1 · Mm</b></div>
    <div class="hud-r">
      <button class="lang-tog" id="btnLang" aria-label="Voice language"><span class="knob"></span><span class="flag" data-l="en">${FLAGS.en}</span><span class="flag" data-l="ko">${FLAGS.ko}</span></button>
      <button class="sys key" id="btnKey" aria-label="phonics-api key">${I.key}<i class="dot"></i></button>
      <button class="sys snd" id="btnSnd" aria-label="Sound"></button>
    </div>
  </header>
  <button class="skip" id="skipIntro" aria-label="Skip">SKIP</button>
</section>
<section class="screen lesson" id="lesson">
  <div class="lesson-bg" aria-hidden="true"></div>
  <header class="ltop">
    <button class="sys x" id="btnExit" aria-label="Exit">${I.close}</button>
    <div class="bar"><i id="barFill"></i><span class="bar-shine"></span></div>
    <div class="hearts" id="hearts"></div>
  </header>
  <div class="stage">
    <div class="guide-box"><img class="guide-img" id="lguide" alt=""></div>
    <div class="ex" id="ex"></div>
  </div>
  <div class="feedback" id="feedback"><span class="fb-ic"></span><b class="fb-t"></b></div>
</section>
<section class="screen result" id="result">
  <div class="result-bg" aria-hidden="true"></div>
  <div class="res-card">
    <img class="res-guide" id="resGuide" alt="">
    <div class="res-ribbon"><b>Lesson Complete!</b></div>
    <div class="res-stars" id="resStars"><i>${I.star}</i><i>${I.star}</i><i>${I.star}</i></div>
    <div class="res-week" id="resWeek"></div>
    <button class="btn-go" id="btnContinue">CONTINUE</button>
  </div>
</section>
<img class="hint-hand" id="hand" src="assets/img/hand.webp" alt="" aria-hidden="true">`;
const scr = name => {
  app.dataset.screen = name;
  $$('.screen', app).forEach(s => s.classList.toggle('on', s.id === name));
};

// ---------------------------------------------------------------- system buttons
const sndBtn = $('#btnSnd');
const drawSnd = () => { sndBtn.innerHTML = A.isMuted() ? I.mute : I.sound; sndBtn.classList.toggle('off', A.isMuted()); };
drawSnd();
sndBtn.addEventListener('click', () => { A.unlock(); A.setMuted(!A.isMuted()); drawSnd(); A.sfx.tap(); });
const langBtn = $('#btnLang');
const drawLang = () => { langBtn.dataset.l = A.lang(); $$('.flag', langBtn).forEach(f => f.classList.toggle('on', f.dataset.l === A.lang())); };
drawLang();
langBtn.addEventListener('click', () => { A.unlock(); A.setLang(A.lang() === 'ko' ? 'en' : 'ko'); drawLang(); A.sfx.tap(); A.say('t:hello'); });
const keyBtn = $('#btnKey');
const showApi = () => { keyBtn.dataset.api = window.PhonicsAPI ? PhonicsAPI.status() : 'off'; };
keyBtn.addEventListener('click', async () => { A.unlock(); A.sfx.tap(); if (window.PhonicsAPI) { await PhonicsAPI.keyDialog(); showApi(); } });
if (window.PhonicsAPI) { PhonicsAPI.init().then(showApi); addEventListener('phonicsapi:status', showApi); }
addEventListener('pointerdown', () => A.unlock(), { capture: true });

// ---------------------------------------------------------------- home: the path
const track = $('#track'), scroller = $('#scroller');
const NODE_NAMES = { meet: 'Meet', say: 'Say It', read: 'Read', blend: 'Blend It', chest: 'Review' };
function items() {
  const out = [];
  COURSE.lessons.forEach(L => {
    out.push({ kind: 'sign', L });
    const nodes = L.open ? L.nodes : L.nodes.map(id => ({ id, name: NODE_NAMES[id] || id, icon: id === 'meet' ? 'letter' : id, stub: true }));
    nodes.forEach(n => out.push({ kind: 'node', L, n, key: `L${L.n}.${n.id}` }));
  });
  return out;
}
function nodeState(it, all) {
  if (!it.L.open || it.n.stub) return 'lock';
  if (S.done[it.key]) return 'done';
  const open = all.filter(x => x.kind === 'node' && x.L.open && !x.n.stub);
  const cur = open.find(x => !S.done[x.key]);
  return cur === it ? 'cur' : 'lock';
}
/** node/sign centres in u units for the concept's layout. W/H = the screen in u. */
const LAYOUTS = {
  // horizontal wave (landscape map, scrolls sideways)
  h(list, W, H) {
    let x = 30; const mid = H * 0.6, amp = Math.min(14, H * 0.14);
    return list.map((it, i) => {
      x += i === 0 ? 0 : (it.kind === 'sign' ? 30 : list[i - 1].kind === 'sign' ? 26 : 25);
      return { x, y: mid + Math.sin(i * 0.95 + 0.4) * amp };
    });
  },
  // vertical zigzag column on the left half, scrolls down
  v(list, W, H) {
    let y = 30; const cx = W * 0.36;
    return list.map((it, i) => {
      y += i === 0 ? 0 : (it.kind === 'sign' || list[i - 1].kind === 'sign' ? 27 : 22);
      return { x: it.kind === 'sign' ? cx : cx + Math.sin(i * 1.05) * 20, y };
    });
  },
  // board game: rows of 5, snaking, scrolls down
  board(list, W, H) {
    const cols = 5, x0 = (W - 4 * 31) / 2, dy = 37;
    return list.map((_, i) => {
      const r = Math.floor(i / cols), c = i % cols, cc = r % 2 ? cols - 1 - c : c;
      return { x: x0 + cc * 31, y: 44 + r * dy };
    });
  },
};
function smooth(pts) {
  if (!pts.length) return '';
  let d = `M${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const t = 0.18;
    d += ` C${p1.x + (p2.x - p0.x) * t} ${p1.y + (p2.y - p0.y) * t} ${p2.x - (p3.x - p1.x) * t} ${p2.y - (p3.y - p1.y) * t} ${p2.x} ${p2.y}`;
  }
  return d;
}
let HOME = { list: [], pts: [], cur: -1 };
function drawHome(opts = {}) {
  const u = U(), W = innerWidth / u, H = innerHeight / u;
  const list = items(), lay = (typeof SKIN.layout === 'function' ? SKIN.layout : LAYOUTS[SKIN.layout] || LAYOUTS.h);
  const pts = lay(list, W, H);
  const curI = list.findIndex(it => it.kind === 'node' && nodeState(it, list) === 'cur');
  const lastDone = list.reduce((a, it, i) => (it.kind === 'node' && S.done[it.key] ? i : a), -1);
  const reach = curI >= 0 ? curI : lastDone;
  HOME = { list, pts, cur: curI };
  const horiz = SKIN.layout === 'h' || (SKIN.scroll === 'x');
  const maxX = Math.max(...pts.map(p => p.x)) + 34, maxY = Math.max(...pts.map(p => p.y)) + 30;
  track.style.width = (horiz ? maxX : W) * u + 'px';
  track.style.height = (horiz ? H : maxY) * u + 'px';
  scroller.classList.toggle('x', horiz);
  const P = pts.map(p => ({ x: p.x * u, y: p.y * u }));
  track.innerHTML = `<svg class="road" width="${track.style.width}" height="${track.style.height}" aria-hidden="true">
      <path class="road-base" d="${smooth(P)}"/><path class="road-top" d="${smooth(P)}"/>
      <path class="road-done" d="${smooth(P.slice(0, Math.max(1, reach + 1)))}"/><path class="road-dash" d="${smooth(P)}"/></svg>`;
  const states = list.map(it => (it.kind === 'node' ? nodeState(it, list) : (it.L.open ? 'open' : 'soon')));
  SKIN.decorHome(track, { list, states, pts: P, u, W, H, horiz, d: smooth(P), smooth, reach, lessons: COURSE.lessons });
  list.forEach((it, i) => {
    const p = P[i];
    if (it.kind === 'sign') {
      const s = el('div', 'sign' + (it.L.open ? ' open' : ' soon'), `<span class="sg-l">${it.L.up}${it.L.letter}</span><span class="sg-t"><small>Lesson ${it.L.n}</small><b>${it.L.sound}</b></span>${it.L.open ? '' : '<em>Soon</em>'}`);
      s.style.left = p.x + 'px'; s.style.top = p.y + 'px';
      track.appendChild(s);
      return;
    }
    const st = nodeState(it, list);
    const stars = S.done[it.key] || 0;
    const face = SKIN.nodeFace ? SKIN.nodeFace(it, st) : (it.n.icon === 'letter' ? `<span class="nf-l">${it.L.up}${it.L.letter}</span>` : (I[ICON_OF[it.n.icon] || it.n.icon] || ''));
    const b = el('button', `node st-${st} k-${it.n.icon}${opts.just === it.key ? ' just' : ''}`,
      `<span class="nd-ring"></span><span class="nd-face">${st === 'lock' && !it.n.stub ? I.lock : face}</span>
       ${st === 'done' || opts.just === it.key ? `<span class="nd-stars">${[0, 1, 2].map(k => `<i class="${k < stars ? 'on' : ''}">${I.star}</i>`).join('')}</span>` : ''}
       <span class="nd-name">${it.n.name}</span>${st === 'cur' ? '<span class="nd-start">START</span>' : ''}`);
    b.style.left = p.x + 'px'; b.style.top = p.y + 'px';
    b.setAttribute('aria-label', `${it.n.name} ${st}`);
    b.addEventListener('click', () => tapNode(it, st, b));
    track.appendChild(b);
  });
  // the guide stands next to the current node (or the last done one)
  const g = el('img', 'guide'); g.src = SKIN.guide.idle; g.alt = '';
  const gi = reach >= 0 ? reach : 1;
  const gp = P[gi] || P[0];
  g.style.left = gp.x + 'px'; g.style.top = gp.y + 'px';
  track.appendChild(g);
  HOME.guide = g;
  // stats
  $('#stStars').textContent = Object.values(S.done).reduce((a, b) => a + b, 0);
  $('#stWeek').innerHTML = weekHtml(false);
  if (opts.scroll !== false) {
    const tp = P[Math.max(0, reach)];
    if (horiz) scroller.scrollTo({ left: SKIN.scrollPage ? Math.floor(tp.x / innerWidth) * innerWidth : Math.max(0, tp.x - innerWidth * 0.42), behavior: opts.smooth ? 'smooth' : 'instant' });
    else scroller.scrollTo({ top: Math.max(0, tp.y - innerHeight * 0.5), behavior: opts.smooth ? 'smooth' : 'instant' });
  }
}
let homeIdle = 0, introOn = false;
function tapNode(it, st, b) {
  A.unlock(); clearHint();
  if (introOn) endIntro();
  if (st === 'lock') {
    A.sfx.locked(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
    A.say('t:locked');
    return;
  }
  A.sfx.tap();
  startLesson(it);
}
addEventListener('resize', () => { if (app.dataset.screen === 'home') drawHome({ scroll: false }); });

// hint hand + intro (first visit of the session: hello → tap here; SKIP stops the talk)
const hand = $('#hand');
function showHint(target) {
  const r = target.getBoundingClientRect();
  hand.style.left = (r.left + r.width * 0.5) + 'px'; hand.style.top = (r.top + r.height * 0.55) + 'px';
  hand.classList.add('on');
}
function clearHint() { hand.classList.remove('on'); homeIdle = 0; }
setInterval(() => {
  if (app.dataset.screen !== 'home' || qs.has('nohint') || A.voiceBusy() || introOn) return;
  homeIdle++;
  const cur = $('.node.st-cur', track);
  if (homeIdle === 7 && cur) { showHint(cur); A.say('t:tapstart'); }
  if (homeIdle > 12) clearHint();
}, 1000);
scroller.addEventListener('scroll', () => clearHint(), { passive: true });
const skipBtn = $('#skipIntro');
async function intro() {
  if (sessionStorage.getItem('pp.intro')) return;
  sessionStorage.setItem('pp.intro', '1');
  introOn = true; skipBtn.classList.add('on');
  const ok = await A.seq(['t:hello', 0.2, 't:tapstart']);
  if (ok) { const cur = $('.node.st-cur', track); if (cur) showHint(cur); }
  endIntro();
}
function endIntro() { introOn = false; skipBtn.classList.remove('on'); }
skipBtn.addEventListener('click', () => { A.stopVoice(); endIntro(); clearHint(); });
// the first touch anywhere on the home starts the intro voice (audio needs a gesture)
let introAsked = false;
$('#home').addEventListener('pointerup', e => {
  if (introAsked || e.target.closest('button')) return;
  introAsked = true; A.unlock(); intro();
});

// ---------------------------------------------------------------- lesson
const ex = $('#ex'), lguide = $('#lguide'), fb = $('#feedback');
const L = { tok: 0 };
const alive = tok => tok === L.tok && app.dataset.screen === 'lesson';
const fakes = (qs.get('fake') || '').split(',').filter(Boolean);
function guidePose(p) { lguide.src = SKIN.guide[p] || SKIN.guide.idle; lguide.dataset.pose = p; }
function drawHearts(lostNow) {
  $('#hearts').innerHTML = [0, 1, 2].map(i => `<i class="${i < L.hearts ? 'on' : 'off'}${lostNow && i === L.hearts ? ' lost' : ''}">${SKIN.lifeIcon ? I[SKIN.lifeIcon] : I.star}</i>`).join('');
}
function drawBar() { $('#barFill').style.width = (100 * L.done / Math.max(1, L.total)) + '%'; }
function loseHeart() {
  if (L.hearts <= 0) return;
  L.hearts--; L.lost++; A.sfx.heart(); drawHearts(true);
}
function feedback(kind, text) {
  fb.className = 'feedback on ' + kind;
  $('.fb-ic', fb).innerHTML = kind === 'good' ? I.check : kind === 'bad' ? I.close : I.jump;
  $('.fb-t', fb).textContent = text;
  clearTimeout(feedback.t);
  feedback.t = setTimeout(() => fb.classList.remove('on'), 1300);
}
/** praise voice only at moments that matter (phonics games' rule 2026-12-02): first success, then every 3 in a row */
function praiseNow(ok) {
  if (!ok) { L.praiseRun = 0; return false; }
  L.praiseRun++;
  if (!L.praiseAny) { L.praiseAny = true; return true; }
  if (L.praiseRun >= 3) { L.praiseRun = 0; return true; }
  return false;
}
async function good(cardEl, word) {
  A.sfx.good(); guidePose('happy');
  feedback('good', pick(['Great!', 'Nice!', 'Super!', 'You got it!']));
  if (cardEl) { cardEl.classList.add('right'); burst(cardEl); }
  if (word) { await wait(150); await A.say('w:' + word); }
  if (praiseNow(true)) await A.say('t:' + pick(['good1', 'good2', 'good3']));
  await wait(450);
  guidePose('idle');
}
function bad(cardEl) {
  A.sfx.bad(); guidePose('think'); praiseNow(false);
  feedback('bad', 'Try again!');
  if (cardEl) { cardEl.classList.remove('shake'); void cardEl.offsetWidth; cardEl.classList.add('shake', 'wrong'); }
}
function burst(target) {
  const r = target.getBoundingClientRect();
  for (let i = 0; i < 12; i++) {
    const p = el('i', 'spark');
    const a = (i / 12) * Math.PI * 2, d = 40 + Math.random() * 50;
    p.style.left = (r.left + r.width / 2) + 'px'; p.style.top = (r.top + r.height / 2) + 'px';
    p.style.setProperty('--dx', Math.cos(a) * d + 'px'); p.style.setProperty('--dy', Math.sin(a) * d + 'px');
    p.style.setProperty('--h', (i % 3));
    document.body.appendChild(p); setTimeout(() => p.remove(), 800);
  }
}
const pic = (w, cls = '') => `<button class="card ${cls}" data-w="${w}" aria-label="${w}"><span class="card-in"><img src="assets/words/${w}.webp" alt="" draggable="false"></span></button>`;
const mWord = w => `<b>${w[0]}</b>${w.slice(1)}`;
const spk = (cls = '') => `<button class="spk ${cls}" aria-label="Listen again">${I.speaker}</button>`;
/** a step's spoken prompt; the speaker button replays it; idle 9 s → replay (twice at most) */
function promptLoop(tok, keys, btn) {
  let n = 0, last = Date.now();
  const play = () => { last = Date.now(); btn?.classList.add('talk'); return A.seq(keys).then(() => btn?.classList.remove('talk')); };
  btn?.addEventListener('click', () => { A.sfx.tap(); play(); });
  const touch = () => { last = Date.now(); };
  ex.addEventListener('pointerdown', touch);
  const iv = setInterval(() => {
    if (!alive(tok) || L.stepTok !== tok + ':' + L.stepN) { clearInterval(iv); return; }
    if (!A.voiceBusy() && Date.now() - last > 9000 && n < 2) { n++; play(); }
  }, 500);
  return { play, stop: () => { clearInterval(iv); ex.removeEventListener('pointerdown', touch); } };
}
const firstOf = (t) => { if (L.seen.has(t)) return false; L.seen.add(t); return true; };

const STEPS = {
  /** big letter card: tap it 3 times, each tap = /m/ */
  meet(st, tok) {
    return new Promise(res => {
      const Lc = L.lesson;
      ex.innerHTML = `<div class="ex-meet"><button class="letter-card" id="lc"><span class="lc-up">${Lc.up}</span><span class="lc-lo">${Lc.letter}</span></button>
        <div class="dots" id="mdots"><i></i><i></i><i></i></div></div>`;
      const lc = $('#lc'), P = promptLoop(tok, ['t:meet']);
      P.play();
      let n = 0;
      lc.addEventListener('click', async () => {
        if (n >= 3) return;
        A.stopVoice(); n++;
        lc.classList.remove('boing'); void lc.offsetWidth; lc.classList.add('boing');
        $$('#mdots i')[n - 1].classList.add('on'); A.sfx.pop();
        await A.say('s:' + Lc.letter);
        if (n === 3) { P.stop(); await good(lc); res({ ok: true }); }
      });
    });
  },
  /** hear a word → tap its picture of 3 */
  listen(st, tok) {
    return new Promise(res => {
      ex.innerHTML = `<div class="ex-listen">${spk('big')}<div class="cards c${st.opts.length}">${st.opts.map(w => pic(w)).join('')}</div></div>`;
      const P = promptLoop(tok, (firstOf('listen') ? ['t:listen', 0.15] : []).concat(['w:' + st.w]), $('.spk', ex));
      P.play();
      let miss = 0, done = false;
      $$('.card', ex).forEach(c => c.addEventListener('click', async () => {
        if (done || c.classList.contains('wrong')) return;
        A.stopVoice();
        if (c.dataset.w === st.w) { done = true; P.stop(); await good(c, st.w); res({ ok: !miss, miss: !!miss, w: st.w }); return; }
        miss++; loseHeart(); bad(c);
        await A.seq(['t:oops', 0.1, 'w:' + st.w]);
        if (miss >= 2) $(`.card[data-w="${st.w}"]`, ex).classList.add('hint');
      }));
    });
  },
  /** hear /m/ → tap the letter */
  letter(st, tok) {
    return new Promise(res => {
      const target = st.opts.find(x => x.toLowerCase() === L.lesson.letter);
      ex.innerHTML = `<div class="ex-letter">${spk('big')}<div class="tiles">${st.opts.map(ch => `<button class="tile" data-c="${ch}"><span>${ch}</span></button>`).join('')}</div></div>`;
      const P = promptLoop(tok, (firstOf('letter') ? ['t:letter', 0.15] : []).concat(['s:' + L.lesson.letter, 0.12, 's:' + L.lesson.letter]), $('.spk', ex));
      P.play();
      let miss = 0, done = false;
      $$('.tile', ex).forEach(t => t.addEventListener('click', async () => {
        if (done || t.classList.contains('wrong')) return;
        A.stopVoice();
        if (t.dataset.c === target) { done = true; P.stop(); await good(t); await A.say('s:' + L.lesson.letter); res({ ok: !miss, miss: !!miss }); return; }
        miss++; loseHeart(); bad(t);
        await A.seq([0.2, 's:' + L.lesson.letter]);
        if (miss >= 2) $(`.tile[data-c="${target}"]`, ex).classList.add('hint');
      }));
    });
  },
  /** one picture: does it start with /m/? O / X */
  sort(st, tok) {
    return new Promise(res => {
      const yes = isM(st.w);
      ex.innerHTML = `<div class="ex-sort">
        <div class="sort-q">${pic(st.w, 'big')}<span class="sort-tag"><b>${L.lesson.letter}</b>?</span></div>
        <div class="ox"><button class="ox-b o" data-v="1" aria-label="Yes"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="13"/></svg></button>
        <button class="ox-b x" data-v="0" aria-label="No"><svg viewBox="0 0 40 40"><path d="M10 10l20 20M30 10 10 30"/></svg></button></div></div>`;
      const P = promptLoop(tok, ['w:' + st.w, 0.25].concat(firstOf('sort') ? ['t:sort', 0.1] : []).concat(['s:' + L.lesson.letter]), $('.card', ex));
      P.play();
      let miss = 0, done = false;
      $$('.ox-b', ex).forEach(b => b.addEventListener('click', async () => {
        if (done || b.classList.contains('wrong')) return;
        A.stopVoice();
        if ((b.dataset.v === '1') === yes) {
          done = true; P.stop();
          $('.sort-q', ex).classList.add(yes ? 'is-yes' : 'is-no');
          await good(b); if (yes) await A.chant(st.w);
          res({ ok: !miss, miss: !!miss, w: st.w }); return;
        }
        miss++; loseHeart(); bad(b);
        if (yes) await A.chant(st.w); else await A.seq(['t:notthis', 0.1, 'w:' + st.w]);
        $$('.ox-b', ex).find(x => x !== b)?.classList.add('hint');
      }));
    });
  },
  /** tap every /m/ picture of 4 */
  findall(st, tok) {
    return new Promise(res => {
      const targets = st.opts.filter(isM);
      ex.innerHTML = `<div class="ex-find">${spk('big')}<div class="cards c4">${st.opts.map(w => pic(w)).join('')}</div>
        <div class="find-count">${targets.map(() => '<i></i>').join('')}</div></div>`;
      const P = promptLoop(tok, (firstOf('findall') ? ['t:findall', 0.15] : []).concat(['s:' + L.lesson.letter, 0.1, 's:' + L.lesson.letter]), $('.spk', ex));
      P.play();
      let got = 0, miss = 0, done = false;
      $$('.card', ex).forEach(c => c.addEventListener('click', async () => {
        if (done || c.classList.contains('right') || c.classList.contains('wrong')) return;
        A.stopVoice();
        const w = c.dataset.w;
        if (isM(w)) {
          got++; $$('.find-count i', ex)[got - 1].classList.add('on');
          c.classList.add('right'); burst(c); A.sfx.good();
          await A.say('w:' + w);
          if (got === targets.length) { done = true; P.stop(); await good(null); res({ ok: !miss, miss: !!miss, w: targets[0] }); }
          return;
        }
        miss++; loseHeart(); bad(c);
        await A.seq(['w:' + w, 0.1, 't:notthis']);
      }));
    });
  },
  /** chant sentence: listen, then tap its /m/ pictures */
  chant(st, tok) {
    return new Promise(res => {
      const words = st.text.replace(/\.$/, '').split(' ');
      ex.innerHTML = `<div class="ex-chant">${spk('big')}<div class="sentence">${words.map((w, i) => {
        const lw = w.toLowerCase();
        return st.pics.includes(lw) ? `<button class="chip pic" data-w="${lw}" data-i="${i}"><img src="assets/words/${lw}.webp" alt=""><span>${mWord(lw)}</span></button>`
          : `<span class="chip" data-i="${i}">${w}</span>`;
      }).join('')}<span class="chip dot">.</span></div></div>`;
      const chips = $$('.chip[data-i]', ex);
      let hl = null;
      const read = async () => {
        clearInterval(hl);
        const keyDur = 2.4, step = keyDur * 1000 / chips.length; let k = 0;
        const p = A.say('x:' + st.key);
        chips.forEach(c => c.classList.remove('lit'));
        hl = setInterval(() => { chips.forEach(c => c.classList.remove('lit')); if (k < chips.length) chips[k++].classList.add('lit'); else clearInterval(hl); }, step);
        await p; clearInterval(hl); chips.forEach(c => c.classList.remove('lit'));
      };
      const sp = $('.spk', ex);
      sp.addEventListener('click', () => { A.sfx.tap(); read(); });
      let got = 0, done = false, ready = false;
      (async () => {
        await A.say('t:chant'); if (!alive(tok)) return;
        await read(); if (!alive(tok)) return;
        await wait(200); await A.say('t:chanttap'); ready = true;
        $$('.chip.pic', ex).forEach(c => c.classList.add('ask'));
      })();
      $$('.chip.pic', ex).forEach(c => c.addEventListener('click', async () => {
        if (done || c.classList.contains('right')) return;
        A.stopVoice(); ready = true;
        c.classList.remove('ask'); c.classList.add('right'); burst(c); A.sfx.good();
        got++;
        await A.say('w:' + c.dataset.w);
        if (got === st.pics.length) { done = true; await good(null); await read(); res({ ok: true }); }
      }));
      $$('span.chip[data-i]', ex).forEach(c => c.addEventListener('click', () => { c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); A.sfx.tap(); }));
    });
  },
  /** finger on the letter, stroke by stroke */
  trace(st, tok) {
    return new Promise(res => {
      const strokes = STROKES[st.ch];
      ex.innerHTML = `<div class="ex-trace"><div class="trace-box"><svg viewBox="0 0 100 100" class="trace-svg" id="tsvg">
          <g class="t-guide">${strokes.map(d => `<path d="${d}"/>`).join('')}</g>
          <g class="t-line">${strokes.map(d => `<path d="${d}"/>`).join('')}</g>
          <g class="t-ink">${strokes.map(d => `<path d="${d}"/>`).join('')}</g>
          <circle class="t-start" r="5.2"/><text class="t-num" text-anchor="middle" dominant-baseline="central"></text>
          <circle class="t-ghost" r="3.2"/>
        </svg></div><div class="trace-side"><span class="trace-ch">${st.ch}</span><div class="dots">${strokes.map(() => '<i></i>').join('')}</div></div></div>`;
      const svg = $('#tsvg'), ink = $$('.t-ink path', svg), guide = $$('.t-line path', svg);
      const startC = $('.t-start', svg), num = $('.t-num', svg), ghost = $('.t-ghost', svg);
      const samples = ink.map(p => { const L0 = p.getTotalLength(), n = Math.ceil(L0 / 1.2); return { L0, pts: Array.from({ length: n + 1 }, (_, i) => p.getPointAtLength(L0 * i / n)) }; });
      ink.forEach((p, i) => { p.style.strokeDasharray = samples[i].L0; p.style.strokeDashoffset = samples[i].L0; });
      let s = 0, k = 0, down = false, done = false;
      const P = promptLoop(tok, ['t:trace']);
      P.play();
      const setStart = () => {
        const q = samples[s].pts[0];
        startC.setAttribute('cx', q.x); startC.setAttribute('cy', q.y);
        num.setAttribute('x', q.x); num.setAttribute('y', q.y); num.textContent = s + 1;
        guide.forEach((g, i) => g.classList.toggle('now', i === s));
      };
      setStart();
      let gt = 0;
      const ghostIv = setInterval(() => {   // a dot runs along the stroke to show the way
        if (!alive(tok) || done) { clearInterval(ghostIv); return; }
        if (down) { ghost.style.opacity = 0; return; }
        const pts = samples[s].pts; gt = (gt + 1) % (pts.length + 25);
        const q = pts[Math.min(gt, pts.length - 1)];
        ghost.setAttribute('cx', q.x); ghost.setAttribute('cy', q.y); ghost.style.opacity = gt < pts.length ? 1 : 0;
      }, 28);
      const toLocal = e => { const r = svg.getBoundingClientRect(); return { x: (e.clientX - r.left) * 100 / r.width, y: (e.clientY - r.top) * 100 / r.height }; };
      const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
      const R = 11;
      svg.addEventListener('pointerdown', e => {
        if (done) return;
        const q = toLocal(e), pts = samples[s].pts;
        if (near(q, pts[Math.min(k, pts.length - 1)]) < R * 1.3) { down = true; svg.setPointerCapture(e.pointerId); A.stopVoice(); }
      });
      svg.addEventListener('pointermove', e => {
        if (!down || done) return;
        const q = toLocal(e), pts = samples[s].pts;
        let best = k;
        for (let j = k; j < Math.min(pts.length, k + 14); j++) if (near(q, pts[j]) < R) best = j;
        if (best > k) { k = best; ink[s].style.strokeDashoffset = samples[s].L0 * (1 - k / (pts.length - 1)); }
        if (k >= pts.length - 2) {
          ink[s].style.strokeDashoffset = 0; A.sfx.stroke();
          $$('.trace-side .dots i', ex)[s].classList.add('on');
          s++; k = 0; down = false;
          if (s >= strokes.length) {
            done = true; P.stop(); clearInterval(ghostIv);
            startC.style.display = num.style.display = ghost.style.display = 'none';
            svg.classList.add('done'); guidePose('happy');
            good($('.trace-box', ex)).then(() => A.say('s:' + L.lesson.letter)).then(() => res({ ok: true }));
          } else setStart();
        }
      });
      const up = () => { down = false; };
      svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
    });
  },
  /** say the word (phonics-kit rules: JUMP, 2 tries, silence → jump guide, can't judge → skip, no reward) */
  async say(st, tok) {
    if (!canSpeak()) return { ok: false, skipped: true };
    const w = st.w;
    ex.innerHTML = `<div class="ex-say">${pic(w, 'big say-card')}
      <div class="say-side"><div class="say-word">${mWord(w)}</div>
        <div class="say-ctl"><button class="spk" aria-label="Listen again">${I.speaker}</button>
        <span class="smic" id="smic">${I.mic}<i class="lv"></i></span>
        <button class="jump" id="sjump" aria-label="Jump">${I.jump}</button></div></div></div>`;
    const mic = $('#smic'), jumpB = $('#sjump');
    let jumped = false;
    jumpB.addEventListener('click', () => { if (jumped) return; A.sfx.tap(); jumped = true; A.stopVoice(); });
    $('.spk', ex).addEventListener('click', () => { if (!A.voiceBusy() && !mic.classList.contains('listen')) { A.sfx.tap(); A.chant(w); } });
    jumpB.classList.add('in');
    await A.chant(w); if (!alive(tok)) return {};
    if (L.sayFirst) { L.sayFirst = false; await A.say('t:sayit'); if (!alive(tok)) return {}; }
    let v = null;
    for (let t = 0; t < 2 && !jumped; t++) {
      v = await listenOnce(w, t, mic, () => jumped || !alive(tok));
      if (!alive(tok)) return {};
      if (jumped || v === 'ok' || v === null) break;
      if (v === 'silence' && !L.jumpTold) { L.jumpTold = true; jumpB.classList.add('pulse'); await A.say('t:jump'); if (!alive(tok) || jumped) break; }
      if (t === 0) { await A.say(v === 'silence' ? 't:sayit' : 't:again'); if (!alive(tok) || jumped) break; await A.chant(w); if (!alive(tok)) return {}; }
    }
    jumpB.classList.remove('pulse');
    if (jumped) { praiseNow(false); feedback('skip', 'Skipped'); await wait(500); return { ok: false, skipped: true }; }
    if (v === null) return { ok: false, skipped: true };
    if (v === 'ok') { mic.classList.add('ok'); await good($('.say-card', ex), w); return { ok: true, w }; }
    praiseNow(false); guidePose('think'); feedback('skip', 'Good try!');
    await A.say('t:goodtry'); guidePose('idle');
    return { ok: false, w, tried: true };
  },
};
const canSpeak = () => fakes.length || qs.has('fake') || (window.Mic && Mic.state === 'on' && ((window.PhonicsAPI && PhonicsAPI.usable()) || (window.STT && STT.state !== 'error')));
async function listenOnce(w, t, mic, stop) {
  mic.className = 'smic listen'; A.sfx.listen(); A.setListening(true);
  try {
    if (qs.has('fake')) { await wait(900); mic.className = 'smic think'; await wait(400); return fakes.length ? fakes.shift() : 'ok'; }
    await wait(250);
    const r = await Mic.listen({ waitMs: t ? 5000 : 4500, onLevel: v => mic.style.setProperty('--lv', v.toFixed(2)), aborted: stop });
    if (r.kind === 'aborted') return 'unclear';
    if (r.kind === 'nomic') return null;
    if (r.kind === 'silence') return 'silence';
    mic.className = 'smic think';
    const pcm = await Mic.prepare(r.pcm, r.sr);
    return await judgeSpeech(pcm, w);
  } finally { A.setListening(false); if (!mic.classList.contains('ok')) mic.className = 'smic'; }
}
/** phonics-api first — its verdict stands; the on-device whisper only when it can't judge */
async function judgeSpeech(pcm16k, target) {
  const rv = ['mop', 'map', 'man', 'moon', 'milk', 'mouse', 'egg', 'lid', 'ten'].filter(x => x !== target);
  if (window.PhonicsAPI && PhonicsAPI.usable()) {
    const r = await PhonicsAPI.analyze(PhonicsAPI.encodeWav(pcm16k, 16000), target);
    if (r.ok) {
      const j = PhonicsAPI.judge(r.data, target, rv, PHON);
      if (qs.has('debug')) console.log('phonics-api', target, j);
      return j.verdict === 'ok' ? 'ok' : j.verdict === 'wrong' ? 'wrong' : 'unclear';
    }
  }
  return window.STT ? STT.judge(pcm16k, target, rv) : null;
}
async function ensureMic() {
  if (qs.has('fake') || !window.Mic) return;
  if (window.STT) STT.preload();
  if (Mic.state === 'on') return;
  const ask = setTimeout(() => { if (Mic.state === 'asking') A.say('t:micask'); }, 1500);
  await Promise.race([Mic.open(A.ctx()), wait(15000)]);
  clearTimeout(ask);
}

async function startLesson(it) {
  const tok = ++L.tok;
  Object.assign(L, { it, lesson: it.L, node: it.n, hearts: 3, lost: 0, done: 0, firstOk: 0, asked: 0, missed: [], seen: new Set(),
    sayFirst: true, jumpTold: false, praiseRun: 0, praiseAny: false, review: false, stepN: 0 });
  const steps = (it.n.review ? reviewSteps(S.weak) : it.n.steps).map(s => ({ ...s }));
  L.queue = steps; L.total = steps.length;
  scr('lesson'); guidePose('idle'); drawHearts(); drawBar(); ex.innerHTML = '';
  SKIN.decorLesson($('#lesson'), it);
  if (steps.some(s => s.t === 'say')) await ensureMic();
  if (!alive(tok)) return;
  if (it.n.review) { A.sfx.chest(); await A.say('t:chest'); }
  while (L.queue.length) {
    if (!alive(tok)) return;
    const st = L.queue.shift(); L.cur = st;
    if (st.again && !L.review) { L.review = true; ex.innerHTML = ''; await A.say('t:review'); if (!alive(tok)) return; }
    L.stepN++; L.stepTok = tok + ':' + L.stepN;
    ex.className = 'ex t-' + st.t; ex.classList.remove('in'); void ex.offsetWidth; ex.classList.add('in');
    const r = await STEPS[st.t](st, tok);
    if (!alive(tok)) return;
    if (!st.again && !r.skipped) { L.asked++; if (r.ok) L.firstOk++; }
    if (r.miss && !st.again) { L.queue.push({ ...st, again: true }); L.total++; if (r.w) L.missed.push(r.w); }
    if (st.again && r.ok && r.w) L.missed = L.missed.filter(x => x !== r.w);
    if (r.tried && r.w) L.missed.push(r.w);
    L.done++; drawBar();
    ex.classList.add('out'); await wait(320); ex.classList.remove('out');
  }
  finishLesson(tok);
}
$('#btnExit').addEventListener('click', () => { A.sfx.tap(); A.stopVoice(); L.tok++; goHome(); });

// ---------------------------------------------------------------- result
async function finishLesson(tok) {
  const stars = Math.max(1, 3 - L.lost), key = L.it.key;
  const prev = S.done[key] || 0;
  S.done[key] = Math.max(prev, stars);
  const firstToday = !S.days.includes(day());
  if (firstToday) S.days = [...S.days, day()].slice(-30);
  const weak = new Set(S.weak.filter(w => !(L.it.n.review && !L.missed.includes(w))));
  L.missed.forEach(w => weak.add(w));
  S.weak = [...weak].slice(-8);
  save();
  window.PhonicsProgress?.played('phonics-path', { stars, score: L.firstOk, level: COURSE.lessons[0].nodes.findIndex(n => n.id === L.it.n.id) + 1 });
  scr('result');
  $('#resGuide').src = SKIN.guide.happy;
  $('#resWeek').innerHTML = weekHtml(firstToday);
  const ss = $$('#resStars i'); ss.forEach(s => s.className = '');
  A.sfx.clear();
  for (let i = 0; i < 3; i++) { await wait(380); if (!alive2(tok)) return; if (i < stars) { ss[i].className = 'on'; A.sfx.star(i); } else ss[i].className = 'off'; }
  A.say('t:done');
  L.justKey = key;
}
const alive2 = tok => tok === L.tok && app.dataset.screen === 'result';
$('#btnContinue').addEventListener('click', () => { A.sfx.tap(); A.stopVoice(); goHome(L.justKey); });
function goHome(just) {
  scr('home'); clearHint();
  drawHome({ just, smooth: false });
}

// ---------------------------------------------------------------- start
scr('home');
drawHome();
if (qs.get('node')) {
  const it = HOME.list.find(x => x.kind === 'node' && x.n.id === qs.get('node') && x.L.open);
  if (it) { const go = () => { removeEventListener('pointerdown', go); A.unlock(); startLesson(it); }; if (qs.has('auto')) startLesson(it); else addEventListener('pointerdown', go); }
}
window.PP = { S, L, HOME, startLesson, drawHome, STEPS };
