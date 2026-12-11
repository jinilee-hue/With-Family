// With Family (app name, user 2026-12-08; project folder Phonics-Path). Flow: home (the 3D clay garden path) → lesson (6–8 steps) → result → home.
// The lesson and result screens are plain and calm like Duolingo's (user 2026-12-07: "학습 화면은 듀오링고처럼 정말 씸플해야해"):
// white page, progress bar, Tata (2D art) with a speech bubble that replays the prompt, big answer cards. Motion only where it
// counts ("캐릭터의 모션이나 문제를 맞췄을때 다음레벨로 넘어갈때"): Tata's reactions, the right answer, the result, and the hop to the
// next stop on the map.
// Content and step plan: course.js (Lesson 1 from the lesson pack FP.K.U1L1). Speech: phonics-api first, on-device whisper
// when the server can't judge, no reward when nothing can judge (phonics-kit rules). Save: phonics-path.save.
// URL: ?reset · ?demo=N (first N stops done) · ?node=<id>&auto · ?fake=ok,wrong,silence · ?debug · ?nohint · ?capture
import * as A from './audio.js';
import { PHON } from './words.js';
import { COURSE, reviewSteps, STROKES } from './course.js';
import { THREE, setActive, fontsReady, renderer, tickers, anim } from './gfx.js';
import { buildHome } from './home3d.js';
import { star3d } from './props.js';
import { PLAN } from './plan.js';
import { VOICE } from './voice.js';
import { needsStart, startFlow, learner } from './startflow.js';
import { LESSON_GOALS, STOP_GOALS, STEP_TIPS, STEP_TIPS_BY_LESSON, MODE_TIPS } from './goals.js';
import { openCheck, addPending, maybeArrival, seedDemo } from './report.js';
import { maybeRewards } from './rewards.js';
import { CLASSES, progress as wsProgress, saveProgress as wsSave } from './ws-data.js';   // only concepts that call rewardsInit (D) show anything
import { takeId, putTake, playTake, stopTake, silentWav, recordTake, purgeTakes } from './takes.js';

const qs = new URLSearchParams(location.search);
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const wait = ms => new Promise(r => setTimeout(r, ms));
const pick = a => a[Math.floor(Math.random() * a.length)];
const ui = $('#ui');

// ---------------------------------------------------------------- 3D star icon for the HTML parts (rendered once to PNG)
const ICON = (() => {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setSize(200, 200); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.NeutralToneMapping;
  const shot = (obj) => {
    const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xffffff, 0xf0dcc0, 1.4));
    const d = new THREE.DirectionalLight(0xfff4e6, 2.4); d.position.set(-2, 3, 4); sc.add(d, obj);
    const c = new THREE.OrthographicCamera(-0.62, 0.62, 0.62, -0.62, 0.1, 20); c.position.set(0, 0, 6); c.lookAt(0, 0, 0);
    r.render(sc, c); return r.domElement.toDataURL('image/png');
  };
  const st = star3d(true); st.rotation.set(0.25, -0.35, 0);
  const sd = star3d(false); sd.rotation.set(0.25, -0.35, 0);
  return { star: shot(st), starDim: shot(sd) };
})();
document.documentElement.style.setProperty('--ic-star', `url("${ICON.star}")`);
document.documentElement.style.setProperty('--ic-star-dim', `url("${ICON.starDim}")`);

// ---------------------------------------------------------------- line icons (buttons get line icons)
const I = {
  sound: '<svg viewBox="0 0 24 24"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6"/><path d="M18 6.5a7.6 7.6 0 0 1 0 11"/></svg>',
  mute: '<svg viewBox="0 0 24 24"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>',
  key: '<svg viewBox="0 0 24 24"><circle cx="8" cy="12" r="3.6"/><path d="M11.6 12H21M17.5 12v3.2M20 12v2.4"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  speaker: '<svg viewBox="0 0 24 24"><path d="M3.5 9.5h3.4L12 5v14l-5.1-4.5H3.5z"/><path d="M15.5 8.8a4.4 4.4 0 0 1 0 6.4"/><path d="M18.2 6.2a8 8 0 0 1 0 11.6"/></svg>',
  mic: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M19 12H6M11 6l-6 6 6 6"/></svg>',
  again: '<svg viewBox="0 0 24 24"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/></svg>',
  home: '<svg viewBox="0 0 24 24"><path d="M4 11.5 12 5l8 6.5"/><path d="M6.5 10v9h11v-9"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg>',
  lock: '<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>',
  unlock: '<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 6.6-1.6"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 1 1.5 1.5z"/></svg>',
  note: '<svg viewBox="0 0 24 24"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="M12.79 4.95 L14.06 7.90 Q14.65 9.26 16.11 9.39 L19.32 9.69 Q21.32 9.87 19.81 11.20 L17.39 13.32 Q16.28 14.29 16.61 15.73 L17.32 18.87 Q17.76 20.83 16.03 19.80 L13.27 18.15 Q12.00 17.40 10.73 18.15 L7.97 19.80 Q6.24 20.83 6.68 18.87 L7.39 15.73 Q7.72 14.29 6.61 13.32 L4.19 11.20 Q2.68 9.87 4.68 9.69 L7.89 9.39 Q9.35 9.26 9.94 7.90 L11.21 4.95 Q12.00 3.10 12.79 4.95Z"/></svg>',
  game: '<svg viewBox="0 0 24 24"><path d="M7 8h10a4 4 0 0 1 3.9 4.9l-.9 3.6a2.3 2.3 0 0 1-4 .8L14.6 16H9.4L8 17.3a2.3 2.3 0 0 1-4-.8l-.9-3.6A4 4 0 0 1 7 8z"/><path d="M8 11v3M6.5 12.5h3"/><circle cx="16" cy="12" r=".6"/></svg>',
  parent: '<svg viewBox="0 0 24 24"><circle cx="8.5" cy="7" r="3"/><circle cx="16.5" cy="10" r="2.3"/><path d="M3 19.5c.6-3.5 2.8-5.5 5.5-5.5s4.9 2 5.5 5.5M13.5 19.5c.3-2.4 1.5-3.8 3-3.8s2.7 1.4 3 3.8"/></svg>',
  bulb: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/></svg>',
  o: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="12.5"/></svg>',
  x: '<svg viewBox="0 0 40 40"><path d="M10.5 10.5l19 19M29.5 10.5l-19 19"/></svg>',
  jump: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><g transform="translate(12 12.2) scale(1.12) translate(-12 -12)"><circle cx="15.4" cy="4.1" r="2.45" fill="currentColor" stroke="none"/><path d="M14.1 7.1 11.2 12"/><path d="M13.6 8.3 18.3 6.2"/><path d="M13.6 8.3 9.3 6.5"/><path d="M11.2 12 14.8 13.5 13 16.5"/><path d="M11.2 12 8 14.3 5 12.9"/><path d="M7.8 20.9h9.8"/></g></svg>',
};
const FLAGS = {
  en: '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><clipPath id="fe"><circle cx="12" cy="12" r="12"/></clipPath></defs><g clip-path="url(#fe)"><rect width="24" height="24" fill="#fff"/><g fill="#b22234"><rect y="0" width="24" height="1.85"/><rect y="3.69" width="24" height="1.85"/><rect y="7.38" width="24" height="1.85"/><rect y="11.08" width="24" height="1.85"/><rect y="14.77" width="24" height="1.85"/><rect y="18.46" width="24" height="1.85"/><rect y="22.15" width="24" height="1.85"/></g><rect width="12" height="12.92" fill="#3c3b6e"/></g></svg>',
  ko: '<svg viewBox="-12 -12 24 24" aria-hidden="true"><defs><clipPath id="fk"><circle r="12"/></clipPath></defs><g clip-path="url(#fk)"><rect x="-18" y="-12" width="36" height="24" fill="#fff"/><g transform="rotate(33.69)"><path d="M-6 0a6 6 0 0 1 12 0 3 3 0 0 0-6 0 3 3 0 0 1-6 0z" fill="#cd2e3a"/><path d="M-6 0a6 6 0 0 0 12 0 3 3 0 0 0-6 0 3 3 0 0 1-6 0z" fill="#0047a0"/></g><g fill="#151515"><g transform="rotate(33.69) translate(-10.2 0)"><rect x="-1.55" y="-2.8" width=".9" height="5.6"/><rect x="-.15" y="-2.8" width=".9" height="5.6"/><rect x="1.25" y="-2.8" width=".9" height="5.6"/></g><g transform="rotate(33.69) translate(10.2 0)"><rect x="-2.2" y="-2.8" width=".9" height="2.5"/><rect x="-2.2" y=".3" width=".9" height="2.5"/><rect x="-.75" y="-2.8" width=".9" height="2.5"/><rect x="-.75" y=".3" width=".9" height="2.5"/><rect x=".7" y="-2.8" width=".9" height="2.5"/><rect x=".7" y=".3" width=".9" height="2.5"/></g><g transform="rotate(-33.69) translate(10.2 0)"><rect x="-2.2" y="-2.8" width=".9" height="2.5"/><rect x="-2.2" y=".3" width=".9" height="2.5"/><rect x="-.75" y="-2.8" width=".9" height="5.6"/><rect x=".7" y="-2.8" width=".9" height="2.5"/><rect x=".7" y=".3" width=".9" height="2.5"/></g><g transform="rotate(-33.69) translate(-10.2 0)"><rect x="-1.55" y="-2.8" width=".9" height="5.6"/><rect x="-.15" y="-2.8" width=".9" height="2.5"/><rect x="-.15" y=".3" width=".9" height="2.5"/><rect x="1.25" y="-2.8" width=".9" height="5.6"/></g></g></g></svg>',
};
const TATA = `<span class="tata-in"><img class="p-stand" src="assets/img/chars/tata-stand.webp" alt=""><img class="p-jump" src="assets/img/chars/tata-jump.webp" alt=""><img class="p-book" src="assets/img/chars/tata-book.webp" alt=""></span>`;

// ---------------------------------------------------------------- save
const SAVE_KEY = 'phonics-path.save';
const fresh = () => ({ v: 1, done: {}, days: [], weak: [] });
let S = fresh();
try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (s && s.v === 1) S = Object.assign(fresh(), s); } catch (e) { /* blocked */ }
const save = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* blocked */ } };
const day = (d = new Date()) => d.toLocaleDateString('sv');
// the week = Mon–Fri (user rule)
function weekDays() { const t = new Date(), k = (t.getDay() + 6) % 7, mon = new Date(t); mon.setDate(t.getDate() - k); return [0, 1, 2, 3, 4].map(i => { const d = new Date(mon); d.setDate(mon.getDate() + i); return day(d); }); }
const todayIdx = () => { const k = (new Date().getDay() + 6) % 7; return k < 5 ? k : -1; };
const weekHtml = (stamp) => weekDays().map((d, i) => `<span class="wd${S.days.includes(d) && !(stamp && i === todayIdx()) ? ' on' : ''}${i === todayIdx() ? ' today' : ''}${stamp && i === todayIdx() ? ' stamp' : ''}"><small>${'MTWTF'[i]}</small></span>`).join('');
// a demo link opened on a fresh device: a signed-in guest with the demo learners (Mina · Joon), so the screens show a child's name
if (qs.has('demo') && !learner()) { try { localStorage.setItem('pp.auth', localStorage.getItem('pp.auth') || JSON.stringify({ id: 'Guest', via: 'demo', at: Date.now() }));
  localStorage.setItem('pp.learners', JSON.stringify([{ id: 'demo1', name: 'Mina', buddy: 'bobo' }, { id: 'demo2', name: 'Joon', buddy: 'nunu' }]));
  localStorage.setItem('pp.who', JSON.stringify('demo1')); localStorage.setItem('pp.guided', JSON.stringify({ demo1: 1, demo2: 1 })); } catch (e) { /* private mode */ } }
if (qs.has('reset') || qs.has('demo')) {
  S = fresh();
  const n = +qs.get('demo') || 0;
  const dl = +(qs.get('lesson') || 3);
  PLAN.lessons[`FP.K.U1L${dl}`].stops.slice(0, n).forEach((st, i) => { S.done[`L${dl}.${st.id}`] = [3, 2, 3, 3, 2, 3][i % 6]; });
  if (qs.get('lesson') === '1' || qs.has('demo1')) PLAN.lessons['FP.K.U1L1'].stops.forEach((st, i) => { S.done[`L1.${st.id}`] = [3, 2, 3][i % 3]; });
  // ?demo: the lessons before the class lesson are finished — every stop, and their worksheets done and sent (user 2026-12-11:
  // "lesson3 빼고 일단 lesson2까지는 다 진행한걸로")
  if (qs.has('demo')) {
    for (let k = 1; k < dl; k++) PLAN.lessons[`FP.K.U1L${k}`]?.stops.forEach((st, i) => { S.done[`L${k}.${st.id}`] = [3, 3, 2, 3, 3, 3, 2][i % 7]; });
    const wl = (learner() || { id: 'guest' }).id, wp = wsProgress(wl);
    CLASSES.filter(c => c.n < dl).forEach(c => c.sheets.forEach(k => { const id = `L${c.n}-${k}`;
      if (!wp[id] || wp[id].demo) wp[id] = { st: 'done', stars: 3, at: Date.now() - (dl - c.n) * 6 * 864e5, sent: true, demo: true }; }));
    wsSave(wl, wp);
  }
  if (n) S.days = weekDays().slice(0, Math.max(0, Math.min(n, todayIdx() + 1)));
  save();
  if (qs.has('demo')) { if (n) { S.good = (LESSON_GOALS[dl]?.words || []).slice(0, Math.min(5, n)); save(); } seedDemo((learner() || { id: 'guest' }).id, weekDays(), S.days); }
}
purgeTakes();

// ---------------------------------------------------------------- HTML
ui.innerHTML = `
<header class="hud on-home">
  <div class="hud-l"><div class="plate stars"><i class="ic-star"></i><b id="stStars">0</b></div><div class="plate week" id="stWeek"></div></div>
  <div class="title-plate"><small>UNIT 1</small><b id="hTitle">Lesson 3 · Ss</b></div>
  <div class="hud-r">
    <button class="lang-tog" id="btnLang" aria-label="Voice language"><span class="knob"></span><span class="flag" data-l="en">${FLAGS.en}</span><span class="flag" data-l="ko">${FLAGS.ko}</span></button>
    <button class="jbtn key" id="btnKey" aria-label="phonics-api key">${I.key}<i class="dot"></i></button>
    <button class="jbtn snd" id="btnSnd" aria-label="Sound"></button>
  </div>
</header>
<div class="tag-start on-home" id="tagStart">START</div>
<nav class="lsw on-home" id="lsw"></nav>
<nav class="bdock on-home" id="bdock">
  <button class="dk" data-dock="songs"><span class="jbtn"><img src="assets/icons3d/musical_notes.webp" alt=""></span><small>Songs</small></button>
  <button class="dk" data-dock="games"><span class="jbtn"><img src="assets/icons3d/video_game.webp" alt=""></span><small>Games</small></button>
</nav>
<div class="bscrim on-home" id="bscrim"></div>
<section class="bsheet on-home" id="bsheet">
  <header class="bs-head"><div class="bs-tabs" id="bsTabs"></div><button class="jbtn bs-x" id="bsX" aria-label="Close">${I.close}</button></header>
  <div class="bs-row" id="bsRow"></div>
</section>
<section class="lesson on-lesson" id="lesson"><div class="lstage" id="lstage">
  <div class="ltbg" aria-hidden="true"></div>
  <header class="ltop">
    <button class="rb" id="btnExit" aria-label="Exit">${I.close}</button>
    <div class="prog"><div class="pbar"><i id="barFill"></i></div></div>
    <div class="ldots" id="ldots"></div>
    <button class="pbtn" id="btnParent" aria-label="For parents">${I.parent}<span>For parents</span></button>
    <div class="lives" id="lives"></div>
  </header>
  <aside class="psheet" id="psheet" aria-label="For parents"><header class="ps-head"><span class="ps-ic">${I.parent}</span><b>For parents</b><button class="rb" id="psClose" aria-label="Close">${I.close}</button></header><div class="ps-body" id="psBody"></div></aside>
  <aside class="guide task" id="task">
    <div class="gcard"><span class="gtag" id="gtag"></span><i class="spark s1"></i><i class="spark s2"></i><div class="tata" id="tata">${TATA}</div></div>
    <div class="tk"><div class="tk-eb"><span class="tk-kind" id="tkKind"></span><b id="lname"></b><i class="tk-dot"></i><span id="lcount"></span></div>
      <h1 class="ltitle" id="ltitle"></h1><p class="lsub" id="lsub"></p></div>
    <button class="listen" id="bubble">${I.speaker}<span id="bubbleT">Listen again</span></button>
  </aside>
  <main class="act">
    <div class="area" id="area"></div>
    <div class="fz" id="fz"><div class="fz-box" id="fzBox"><div class="fz-in"><div class="fz-load"><i></i><i></i><i></i></div><iframe id="fzFrame" title="Lesson content" allow="autoplay; microphone; fullscreen; clipboard-write" allowfullscreen></iframe></div></div><div class="vers" id="fzMore"></div></div>
    <div class="shelf" id="shelf"><div class="shelf-grid" id="shelfGrid"></div></div>
    <div class="fbar" id="fbar"><span class="bi" id="fbIc"></span><div class="bt"><b id="fbT"></b><span id="fbS"></span></div><span class="fb-cheer" aria-hidden="true"><i class="fb-st s1"></i><i class="fb-st s2"></i><i class="fb-st s3"></i><i class="fb-st s4"></i><i class="fb-st s5"></i><img class="fb-friend" id="fbFriend" src="assets/img/chars/nunu-jump.webp" alt=""></span></div>
    <p class="help" id="lhelp"></p>
    <footer class="bot">
      <button class="rb" id="btnLeft" aria-label="Start over">${I.again}</button>
      <button class="primary off" id="btnMain"></button>
      <button class="rb hint" id="btnHint" aria-label="Hint">${I.bulb}</button>
    </footer>
  </main>
</div><button class="jumpdemo" id="btnJump" aria-label="Skip to the next activity">${I.next}<span>Skip</span></button></section>
<section class="result on-result" id="result"><div class="rstage" id="rstage">
  <div class="res-card">
    <div class="res-char"><div class="tata big" id="rtata">${TATA}</div></div>
    <h1 class="res-title">Lesson Complete!</h1>
    <p class="res-sub" id="resSub"></p>
    <div class="res-stars" id="resStars"><i></i><i></i><i></i></div>
    <div class="res-week"><small>This week</small><div class="week-big" id="resWeek"></div></div>
    <div class="res-next" id="resNext"></div>
    <div class="res-parent" id="resParent"></div>
  </div>
  <div class="res-btns"><button class="ghostbtn" id="btnHome">${I.home}<span>Home</span></button><button class="primary" id="btnContinue"><span>Next step</span>${I.next}</button></div>
</div></section>
<button class="skip" id="skip">SKIP</button>
<img class="hand" id="hand" src="assets/img/hand.webp" alt="" aria-hidden="true">
<div class="rotate" id="rotate"><div class="rt-in"><div class="rt-phone"><span></span></div><img src="assets/img/chars/tata-jump.webp" alt="">
  <b>Turn your phone sideways</b><p>가로로 돌리면 학습 화면이 크게 보여요.</p><button class="primary" id="rtParents">${I.parent}<span>For parents · 학부모 화면</span></button></div></div>
<div class="fade" id="fade"></div>`;
const scr = (name) => { document.body.dataset.screen = name; };

// system buttons
const sndBtn = $('#btnSnd');
const drawSnd = () => { sndBtn.innerHTML = A.isMuted() ? I.mute : I.sound; sndBtn.classList.toggle('off', A.isMuted()); };
drawSnd();
sndBtn.addEventListener('click', () => { A.unlock(); A.setMuted(!A.isMuted()); drawSnd(); A.sfx.tap(); });
const langBtn = $('#btnLang');
const drawLang = () => { langBtn.dataset.l = A.lang(); $$('#btnLang .flag').forEach(f => f.classList.toggle('on', f.dataset.l === A.lang())); };
drawLang();
langBtn.addEventListener('click', () => { A.unlock(); A.setLang(A.lang() === 'ko' ? 'en' : 'ko'); drawLang(); A.sfx.tap(); A.say('t:hello'); });
const keyBtn = $('#btnKey');
const showApi = () => { keyBtn.dataset.api = window.PhonicsAPI ? PhonicsAPI.status() : 'off'; };
keyBtn.addEventListener('click', async () => { A.unlock(); A.sfx.tap(); if (window.PhonicsAPI) { await PhonicsAPI.keyDialog(); showApi(); } });
if (window.PhonicsAPI) { PhonicsAPI.init().then(showApi); addEventListener('phonicsapi:status', showApi); }
addEventListener('pointerdown', () => A.unlock(), { capture: true });
async function fadeTo(fn) { const f = $('#fade'); f.classList.add('on'); await wait(240); await fn(); await wait(60); f.classList.remove('on'); }

// ---------------------------------------------------------------- course items + states
const NODE_NAMES = { meet: 'Meet', say: 'Say It', read: 'Read', blend: 'Blend It', chest: 'Review' };
function items() {
  const out = [];
  COURSE.lessons.forEach(L => {
    out.push({ kind: 'sign', L });
    // open lessons = their Constella Lesson Plan's stops (js/plan.js: Lesson 1 and Lesson 3); the others stay locked stubs
    const lp = PLAN.lessons[`FP.K.U1L${L.n}`];
    const nodes = L.open && lp ? lp.stops.map(st => ({ ...st, icon: st.kind })) : (Array.isArray(L.nodes) && typeof L.nodes[0] === 'string' ? L.nodes : ['meet', 'blend', 'read', 'chest']).map(id => ({ id, name: NODE_NAMES[id] || id, icon: id === 'meet' ? 'letter' : id, stub: true }));
    nodes.forEach(n => out.push({ kind: 'node', L, n, key: `L${L.n}.${n.id}` }));
  });
  return out;
}
/** every open lesson has its own current stop (the first one not done) */
function statesOf(list) {
  const cur = new Set();
  COURSE.lessons.filter(l => l.open).forEach(l => { const c = list.find(x => x.kind === 'node' && x.L === l && !x.n.stub && !S.done[x.key]); if (c) cur.add(c); });
  return list.map(it => it.kind === 'sign' ? 'sign' : (!it.L.open || it.n.stub) ? 'lock' : S.done[it.key] ? 'done' : cur.has(it) ? 'cur' : 'lock');
}
const lessonByN = n => COURSE.lessons.find(l => l.n === n);
let focusN = +(qs.get('lesson') || 3);      // the lesson the home looks at first (본학습 기준 = Lesson 3)

// ---------------------------------------------------------------- home (3D garden)
let H = null;
const hand = $('#hand');
function showHand(x, y) { hand.style.left = x + 'px'; hand.style.top = y + 'px'; hand.classList.add('on'); }
const hideHand = () => hand.classList.remove('on');
function openHome(opts = {}) {
  H?.dispose();
  document.getElementById('gl').style.visibility = '';
  const list = items(), states = statesOf(list);
  const stars = list.map(it => S.done[it.key] || 0);
  H = buildHome({ items: list, states, stars, onTap: tapStop, onIdle: () => { if (qs.has('nohint') || introOn || A.voiceBusy() || H.busy) return; const c = curStop(); if (c) { const s = H.stopScreen(c); showHand(s.x, s.y); A.say('t:tapstart'); setTimeout(hideHand, 4000); } } });
  H.stopScreen = (o) => { const v = o.getWorldPosition(new THREE.Vector3()); const p = v.project(H.camera); return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight }; };
  const focusL = opts.lessonN ? lessonByN(opts.lessonN) : lessonByN(focusN);
  const curI = list.findIndex((it, i) => states[i] === 'cur' && it.L === focusL);
  const tag = $('#tagStart');
  tag.classList.add('gone');
  homeTagI = curI;
  H.label(tag, () => H.P[Math.max(0, homeTagI)].clone().add(new THREE.Vector3(0, 2.3, 0)));
  drawLsw(focusL.n);
  $('#stStars').textContent = Object.values(S.done).reduce((a, b) => a + b, 0);
  $('#stWeek').innerHTML = weekHtml(false);
  H.active = true; setActive(H); scr('home');
  if (typeof opts.from === 'number') moveOn(opts.from, curI);     // the hop to the next stop
  else if (opts.from === 'song' || opts.from === 'game') { H.focus(curI >= 0 ? curI : 0, false); if (curI >= 0) tag.classList.remove('gone'); openSheet(sheetTab, false); }
  else { H.focus(curI >= 0 ? curI : Math.max(1, states.lastIndexOf('done')), false); if (curI >= 0) tag.classList.remove('gone'); }
}
// lesson switcher (Mm · Ss chips under the title): the camera glides along the path to that lesson's current stop
let homeTagI = -1;
function drawLsw(n) {
  const L = lessonByN(n); $('#hTitle').textContent = `Lesson ${L.n} · ${L.up}${L.letter}`;
  $('#lsw').innerHTML = COURSE.lessons.filter(l => l.open).map(l => `<button class="lchip${l.n === n ? ' on' : ''}" data-n="${l.n}">${l.up}${l.letter}</button>`).join('');
  $('#lsw').querySelectorAll('.lchip').forEach(b => b.onclick = () => switchLesson(+b.dataset.n));
}
function switchLesson(n) {
  if (!H || H.busy || n === focusN) return;
  A.unlock(); A.sfx.tap(); focusN = n; drawLsw(n);
  const list = items(), states = statesOf(list), L = lessonByN(n);
  let i = list.findIndex((it, k) => states[k] === 'cur' && it.L === L);
  const tag = $('#tagStart'); tag.classList.add('gone');
  homeTagI = i;
  if (i < 0) i = list.findIndex(it => it.kind === 'node' && it.L === L);
  H.focus(i);
  if (homeTagI >= 0) setTimeout(() => { tag.classList.remove('gone', 'in'); void tag.offsetWidth; tag.classList.add('in'); }, 700);
}
// Songs / Games: a sheet slides up over the garden; a pick plays in the frame and BACK returns here with the sheet open
let sheetTab = 'songs';
const SHEET = {
  songs: () => PLAN.catalog.songs.map((x, i) => ({ x, key: 'songs', i })),
  chants: () => [...PLAN.catalog.chants.map((x, i) => ({ x, key: 'chants', i })), ...PLAN.catalog.letterChants.map((x, i) => ({ x, key: 'letterChants', i }))],
  games: () => [...PLAN.catalog.games, ...PLAN.catalog.pictureGames, ...PLAN.catalog.glearning].map((x, i) => ({ x, key: 'games', i, all: true })),
};
function openSheet(tab = sheetTab, anim = true) {
  sheetTab = tab;
  $('#bsTabs').innerHTML = [['songs', 'Songs'], ['chants', 'Chants'], ['games', 'Games']].map(([k, l]) => `<button class="bs-tab${k === tab ? ' on' : ''}" data-t="${k}">${l}</button>`).join('');
  $('#bsTabs').querySelectorAll('.bs-tab').forEach(b => b.onclick = () => { A.sfx.tap(); openSheet(b.dataset.t); });
  const list = SHEET[tab](), games = [...PLAN.catalog.games, ...PLAN.catalog.pictureGames, ...PLAN.catalog.glearning];
  $('#bsRow').innerHTML = list.map((o, k) => `<button class="bs-card" data-k="${k}" style="--i:${Math.min(k, 10)}"><span class="bs-th"><img src="${o.x.thumb}" alt="" loading="lazy" draggable="false"></span><b>${o.key === 'letterChants' ? o.x.label.split('-')[0].toUpperCase() + o.x.label.split('-')[0] + ' · ' + o.x.label.split('-')[1] : o.x.label.replace(/^Lesson \d · /, '')}</b></button>`).join('');
  $('#bsRow').querySelectorAll('.bs-card').forEach(c => c.onclick = () => {
    const o = list[+c.dataset.k], item = o.all ? games[o.i] : o.x;
    A.unlock(); A.sfx.tap(); closeSheet();
    playItem({ ...item, type: 'frame', group: o.key === 'songs' ? item.group : o.key === 'chants' ? 'Lesson Chant' : o.key === 'letterChants' ? 'Letter Sound Chant' : 'Game' }, tab === 'games' ? 'game' : 'song');
  });
  if (anim) { $('#bsRow').classList.remove('in'); void $('#bsRow').offsetWidth; $('#bsRow').classList.add('in'); $('#bsRow').scrollLeft = 0; }
  $('#bsheet').classList.add('open'); $('#bscrim').classList.add('open'); hideHand();
}
function closeSheet() { $('#bsheet').classList.remove('open'); $('#bscrim').classList.remove('open'); }
$$('#bdock .dk').forEach(b => b.addEventListener('click', () => { A.unlock(); A.sfx.tap(); openSheet(b.dataset.dock); }));
$('#bsX').addEventListener('click', () => { A.sfx.tap(); closeSheet(); });
$('#bscrim').addEventListener('click', closeSheet);

/** after a lesson: the stop just finished shows its stars one by one, Tata hops along the path to the next stop, the
 *  new stop springs up (a little confetti), then START appears */
async function moveOn(from, curI) {
  H.busy = true;
  H.placeTata(from); H.focus(from, false);
  if (curI >= 0) H.hideStop(curI);
  await H.popStars(from);
  if (curI < 0) { H.busy = false; return; }
  await wait(250);
  H.focus(curI);
  A.sfx.hop?.();
  await H.walkTo(curI);
  await H.unlockPop(curI); A.sfx.good();
  const tag = $('#tagStart'); tag.classList.remove('gone', 'in'); void tag.offsetWidth; tag.classList.add('in');
  H.busy = false;
}
const curStop = () => H?.stopObjs.find(o => o.userData.state === 'cur');
function tapStop(it, st, o) {
  A.unlock(); hideHand();
  if (H.busy) return;
  if (introOn) endIntro();
  if (st === 'lock') { A.sfx.locked(); A.say('t:locked'); const b = o.userData.body; if (b) anim(b, 'wobble'); return; }
  A.sfx.tap();
  anim(o.userData.body || o, 'squash', { dur: 0.25 }).then(() => startLesson(it));
}
// first visit of the session: hello → tap here, with SKIP
let introOn = false;
const skipBtn = $('#skip');
async function intro() {
  if (sessionStorage.getItem('pp2.intro')) return;
  sessionStorage.setItem('pp2.intro', '1');
  introOn = true; skipBtn.classList.add('on');
  const ok = await A.seq(['t:hello', 0.2, 't:tapstart']);
  if (ok && !qs.has('nohint')) { const c = curStop(); if (c) { const s = H.stopScreen(c); showHand(s.x, s.y); setTimeout(hideHand, 4000); } }
  endIntro();
}
function endIntro() { introOn = false; skipBtn.classList.remove('on'); }
skipBtn.addEventListener('click', () => { A.stopVoice(); endIntro(); hideHand(); });
let introAsked = false;
document.getElementById('gl').addEventListener('pointerup', () => { if (introAsked || document.body.dataset.screen !== 'home') return; introAsked = true; A.unlock(); intro(); });

// ---------------------------------------------------------------- lesson: stage, Tata, feedback, the main button, helpers
// Learning screens = the user-approved mock (mock/learn.html, 2026-12-08: "이대로 앱 적용해봐"): white page, Tata card on the
// left, the activity on the right; pick → Check → banner → Next. Motion only where it counts (Tata, the right answer, stars).
const L = { tok: 0 };
const alive = tok => tok === L.tok && document.body.dataset.screen === 'lesson';
const fakes = (qs.get('fake') || '').split(',').filter(Boolean);
const lessonEl = $('#lesson'), area = $('#area'), tataEl = $('#tata'), fbar = $('#fbar'), gcard = $('#lesson .gcard');
const btnMain = $('#btnMain'), btnLeft = $('#btnLeft'), btnHint = $('#btnHint');
const setMode = m => { const was = lessonEl.dataset.mode; lessonEl.dataset.mode = m; if ((was === 'frame') !== (m === 'frame')) fitStages(); };
/** the stages are designed at 1280 × 800 px and scaled to the window; a wide window gets a wider stage, a tall one a taller one */
function fitStages() {
  // phones (user 2026-12-08: parents mostly come on a phone): portrait = parent screens reflow to a 430-wide column, child screens ask to turn
  // the phone; landscape = a lower stage (600) so buttons and type stay big. Tablets / PC keep the 1280 × 800 stage.
  const w = innerWidth, h = innerHeight, ar = w / h, pp = w <= 600 && h > w, pl = h <= 500 && w > h;
  document.body.classList.toggle('phone-portrait', pp); document.body.classList.toggle('phone-land', pl);
  let W = 1280, H = 800;
  if (pp) { W = 430; H = 430 / ar; }
  else if (pl) { W = Math.min(1500, Math.max(document.body.classList.contains('skin-e') ? 1280 : 0, 600 * ar)); H = Math.max(600, W / ar); }   // E's task bar needs 1280 (16:9 phones)
  else if (ar >= 1.6) W = Math.min(1500, 800 * ar); else H = Math.min(1060, 1280 / ar);
  const k = Math.min(w / W, h / H);
  // songs / chants / videos / games fill the whole window (user 2026-12-09: "chant 영상이나 게임은 풀화면으로"): the lesson stage grows to it
  const full = lessonEl.dataset.mode === 'frame';
  $$('.lstage, .rstage, .fstage').forEach(el => { const f = full && el.id === 'lstage';
    el.style.width = (f ? w / k : W) + 'px'; el.style.height = (f ? h / k : H) + 'px'; el.style.transform = `translate(-50%, -50%) scale(${k})`; });
}
addEventListener('resize', fitStages); fitStages();
/** Tata's pose/motion: stand | teach (book) | cheer (jump, hops, sparkles) | oops (wobble) */
function tata(mode, el = tataEl) {
  el.dataset.pose = mode === 'cheer' ? 'jump' : mode === 'teach' ? 'book' : 'stand';
  el.classList.remove('m-cheer', 'm-oops'); void el.offsetWidth;
  if (mode === 'cheer') el.classList.add('m-cheer');
  if (mode === 'oops') el.classList.add('m-oops');
  if (el === tataEl) gcard.classList.toggle('cheer', mode === 'cheer');
}
let restPose = 'stand';
function drawLives(lost) { $('#lives').innerHTML = [0, 1, 2].map(i => `<i class="${i < L.hearts ? '' : 'off'}${lost && i === L.hearts ? ' lost' : ''}"></i>`).join(''); }
/** the bar and "3 of 12" count over the whole stop (contents, games and every check step) */
function drawBar(grow) {
  const t = Math.max(1, L.allTotal || 1), d = Math.min(t, L.allDone || 0), f = $('#barFill');
  f.style.width = Math.max(3, 100 * d / t) + '%';
  if (grow) { f.classList.remove('grow'); void f.offsetWidth; f.classList.add('grow'); }
  $('#lcount').textContent = t > 1 ? `${Math.min(d + 1, t)} / ${t}` : '';
  // numbered step dots / segments (hidden by default; a concept skin may show them instead of the bar)
  $('#ldots').innerHTML = t > 1 ? Array.from({ length: t }, (_, i) => `<i class="${i < d ? 'done' : i === d ? 'now' : ''}">${i + 1}</i>`).join('') : '';
}
function stepDone() { L.allDone = (L.allDone || 0) + 1; drawBar(true); }
/** a wrong answer in a check costs a star; the rebuilt lesson activities never do */
function loseLife() {
  if (L.learn || L.hearts <= 0) return;
  L.hearts--; L.lost++; A.sfx.heart(); drawLives(true);
}
/** praise (a praise word on the banner + Tata's voice) only once per stop, on its first right answer (user 2026-12-09:
    "너무 칭찬을 자주하는 것도 빼는게 좋겠어"); later right answers show what was right ("s says /s/.") with the check */
function praiseNow(ok) {
  if (!ok || L.praiseAny) return false;
  L.praiseAny = true; return true;
}
const GOOD = ['Awesome!', 'Great job!', 'You got it!', 'Nice work!', 'Super!'];
const FRIENDS = ['nunu', 'bobo'];
function feedback(kind, sub = '', praise = true) {
  fbar.className = 'fbar on ' + kind; lessonEl.classList.add('fb');
  $('#fbIc').innerHTML = kind === 'good' ? I.check : kind === 'bad' ? I.again : I.jump;
  const fact = kind === 'good' && !praise && sub;   // no praise word: the fact becomes the banner title
  $('#fbT').textContent = fact ? sub : kind === 'good' ? pick(GOOD) : kind === 'bad' ? 'Not quite!' : 'Good try!';
  $('#fbS').textContent = fact ? '' : sub || (kind === 'bad' ? 'Try again.' : kind === 'skip' ? "Let's keep going." : '');
  // a right answer: a Phonics Friend springs up behind the banner and cheers (user 2026-12-09: "문제 맞추고 나서 나오는 거 좀더
  // 캐릭터와 함께 모션이 들어간 버전") — Nunu and Bobo by turns (Tata is already the tutor on screen); the check draws itself
  if (kind === 'good') {
    $('#fbFriend').src = `assets/img/chars/${FRIENDS[feedback.n = ((feedback.n | 0) + 1) % FRIENDS.length]}-jump.webp`;
    $('#fbIc').querySelectorAll('path').forEach(p => p.setAttribute('pathLength', '1'));
    fbar.classList.remove('cheer'); void fbar.offsetWidth; fbar.classList.add('cheer');
  }
  // a short pop in the middle of the activity, then gone (user 2026-12-09: "콘텐츠 학습 화면 가운데 잠깐 나왔다 없어져야")
  clearTimeout(feedback.t);
  feedback.t = setTimeout(hideFb, kind === 'good' ? 1700 : 1500);
}
function hideFb() { clearTimeout(feedback.t); fbar.classList.remove('on'); lessonEl.classList.remove('fb'); }
/** the green main button: Check (judge the pick) · Next / Next page / Done (move on) · Back (leave a game) */
function mainBtn(label, icon, ready = false) { btnMain.innerHTML = `<span>${label}</span>${icon || ''}`; btnMain.classList.toggle('off', !ready); btnMain.classList.remove('pop'); btnMain.onclick = null; }
function mainReady(on) {
  if (on && btnMain.classList.contains('off')) { btnMain.classList.remove('off', 'pop'); void btnMain.offsetWidth; btnMain.classList.add('pop'); }
  else if (!on) btnMain.classList.add('off');
}
function onMain(fn) { btnMain.onclick = () => { if (btnMain.classList.contains('off')) return; A.unlock(); A.sfx.tap(); fn(); }; }
/** DEMO skip (user 2026-12-09: "시연해야하니까 일단은 다음 활동으로 넘어갈수 있게 점프 버튼"): ends the current activity / video / game shelf /
    plan screen and moves on, without answering. A step being answered is cut short; anything waiting on the main button gets it pressed. */
function jumpNext() {
  A.unlock(); A.stopVoice(); hideFb(); A.sfx.tap();
  if (L.jumpTo) { const f = L.jumpTo; L.jumpTo = null; f(); return; }
  if (btnMain.onclick) { btnMain.classList.remove('off'); btnMain.onclick(); }
}
$('#btnJump').addEventListener('click', jumpNext);
function waitMain(label, icon) {
  return new Promise(res => { mainBtn(label, icon, false); mainReady(true); onMain(() => { btnMain.onclick = null; mainReady(false); res(); }); });
}
/** the round buttons beside it: left = start over / erase, right = hint; hidden when a step has none */
function sideBtns(left, hint, leftIcon = I.again) {
  btnLeft.innerHTML = leftIcon;
  btnLeft.classList.toggle('gone', !left); btnLeft.onclick = left ? () => { A.sfx.tap(); left(); } : null;
  btnHint.classList.toggle('gone', !hint); btnHint.onclick = hint ? () => { A.sfx.tap(); A.stopVoice(); hint(); } : null;
}
/** confetti from an element (DOM pieces with their own trajectory) */
function confetti(el, n = 22) {
  const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * 0.4;
  const cols = ['#ffd23f', '#ff6f9c', '#43b97f', '#5b8def', '#8c7bff'];
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i'); p.className = 'conf' + (i % 3 === 0 ? ' r' : '');
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, v = 120 + Math.random() * 200;
    p.style.left = cx + 'px'; p.style.top = cy + 'px'; p.style.background = cols[i % cols.length];
    p.style.setProperty('--dx', Math.cos(a) * v + 'px'); p.style.setProperty('--dy', Math.sin(a) * v + 'px');
    p.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg'); p.style.animationDelay = (Math.random() * 0.05) + 's';
    document.body.appendChild(p); setTimeout(() => p.remove(), 1200);
  }
}
async function good(el, word, sub) {
  A.sfx.good();
  if (el) { el.classList.remove('shake', 'sel', 'hint'); el.classList.add('right'); confetti(el); }
  const praise = praiseNow(true);
  sideBtns(null, null);   // answered: no hint / start-over left on screen (user 2026-12-09: the bulb stayed after the right answer)
  tata('cheer'); feedback('good', sub, praise);
  if (word) { await wait(120); await A.say('w:' + word); }
  if (praise) await A.say('t:' + pick(['good1', 'good2']));
  await wait(300);
  tata(restPose);
}
function bad(el, sub) {
  A.sfx.bad(); praiseNow(false);
  if (el) { el.classList.remove('shake', 'sel', 'hint'); void el.offsetWidth; el.classList.add('shake', 'wrong'); }
  tata('oops'); feedback('bad', sub);
  setTimeout(() => tata(restPose), 900);
}
const firstOf = t => { if (L.seen.has(t)) return false; L.seen.add(t); return true; };
/** the word has the lesson's sound: at the start (Lesson 1: m, Lesson 3: s) or, for the short-vowel lesson, anywhere in it
    (Lesson 2: a — cat, bag; course.js `has` lists the words) */
const isT = w => L.lesson.has ? L.lesson.has.includes(String(w).toLowerCase()) : String(w)[0].toLowerCase() === L.lesson.letter;
const inWord = () => !!L.lesson.has;
const hasLine = (w, l = L.lesson.letter) => inWord() ? `${w} has /${l}/.` : `${w} starts with /${l}/.`;
const noLine = w => inWord() ? `${w} has a different sound.` : `${w} starts with a different sound.`;
/** /s/ /s/ sun — the lesson's sound twice, then the word */
const chant = w => A.seq(['s:' + L.lesson.letter, 0.1, 's:' + L.lesson.letter, 0.18, 'w:' + w], 0.04);
/** the spoken prompt; "Listen again" replays it; idle 9 s → replay (twice at most) */
function prompt(tok, keys) {
  const b = $('#bubble');
  let n = 0, last = Date.now();
  const play = () => { last = Date.now(); b.classList.add('talk'); return A.seq(keys).then(() => b.classList.remove('talk')); };
  b.onclick = () => { A.sfx.tap(); A.stopVoice(); play(); };
  const touch = () => { last = Date.now(); };
  addEventListener('pointerdown', touch);
  const my = L.stepN;
  const iv = setInterval(() => {
    if (!alive(tok) || L.stepN !== my) { stop(); return; }
    if (!A.voiceBusy() && Date.now() - last > 9000 && n < 2) { n++; play(); }
  }, 500);
  const stop = () => { clearInterval(iv); removeEventListener('pointerdown', touch); b.classList.remove('talk'); };
  return { play, stop };
}
/** pick → Check: tap an option to pick it (tap again to drop it); Check hands the pick to judge() */
function choose(opts, judge) {
  let sel = null, busy = false;
  opts.forEach(el => el.onclick = () => {
    if (busy || el.classList.contains('wrong') || el.classList.contains('right')) return;
    A.sfx.tap(); if (sel) sel.classList.remove('sel');
    sel = sel === el ? null : el; if (sel) sel.classList.add('sel');
    mainReady(!!sel);
    el.dispatchEvent(new CustomEvent('picked'));
  });
  onMain(async () => {
    if (!sel || busy) return;
    busy = true; const el = sel; sel = null; el.classList.remove('sel'); mainReady(false); A.stopVoice();
    await judge(el);
    busy = false;
  });
}
const dimOthers = el => [...el.parentElement.children].forEach(o => { if (o !== el && o.classList.contains('opt')) o.classList.add('dim'); });
const hintEl = sel => () => area.querySelector(sel)?.classList.add('hint');
const pic = (w, cls = '') => `<button class="opt pc ${cls}" data-w="${w}" aria-label="${w}"><img src="assets/words/${w}.webp" alt="" draggable="false"></button>`;
/** a word with the lesson's letter in its colour */
const hl = w => {
  const l = L.lesson.letter;
  if (L.lesson.has) { const i = String(w).toLowerCase().indexOf(l); return isT(w) && i >= 0 ? `${w.slice(0, i)}<em class="s">${w[i]}</em>${w.slice(i + 1)}` : w; }
  return w[0].toLowerCase() === l ? `<em class="s">${w[0]}</em>${w.slice(1)}` : w;
};
const LETTER_WORD = { m: 'mop', s: 'sun', a: 'apple' };
const forCard = (ch, w) => `<div class="forcard card"><small>${ch} is for</small><b>${hl(w)}</b><img src="assets/words/${w}.webp" alt="" draggable="false"><button class="say" data-say="${w}" aria-label="Listen">${I.speaker}</button></div>`;
/** sentence → word chips (buttons, or spans inside a row button); punctuation stays plain */
const sentHtml = (text, tag = 'button') => text.match(/[A-Za-z']+|[.?!,]/g).map(t => /[A-Za-z]/.test(t) ? `<${tag} class="rw" data-w="${t.toLowerCase()}">${hl(t)}</${tag}>` : `<span class="rw p">${t}</span>`).join('');
const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
/** read a sentence clip with its words lighting up one by one (timed from the clip's length) */
async function readAlong(key, words) {
  const c = VOICE.clips[key], dur = c ? c[3] : 0.45 * words.length, per = Math.max(180, dur * 1000 / Math.max(1, words.length));
  words.forEach(w => w.classList.remove('now'));
  let k = 0;
  const step = () => { words.forEach(w => w.classList.remove('now')); if (k < words.length) words[k++].classList.add('now'); };
  step(); const iv = setInterval(step, per);
  await A.say(key);
  clearInterval(iv); words.forEach(w => w.classList.remove('now'));
}
function setStep(title, html, cls, o = {}) {
  hideFb();
  $('#ltitle').textContent = title; $('#lsub').textContent = [o.sub, o.help].filter(Boolean).join(' '); $('#lhelp').textContent = '';
  syncTask();
  $('#bubbleT').textContent = o.listen || 'Listen again'; $('#bubble').classList.toggle('gone', !!o.noListen);
  area.className = 'area ' + (cls || '');
  area.innerHTML = html;
  [...area.querySelectorAll('.opt, .card')].forEach((x, i) => x.style.setProperty('--i', i));
  area.classList.remove('in'); void area.offsetWidth; area.classList.add('in');
  const m = o.main || 'Check';
  mainBtn(m, m === 'Check' || m === 'Check my word' ? I.check : I.next, false);
  sideBtns(o.left || null, o.hint || null, o.leftIcon);
  area.querySelectorAll('[data-say]').forEach(b => b.onclick = e => { e.stopPropagation(); A.stopVoice(); A.sfx.tap(); A.say('w:' + b.dataset.say); });
}
/** the learning-process chip of the common task area: Song · Chant · Learn · Story · Check · Game (colour + line icon) */
const KINDS = { song: ['Song', I.note], chant: ['Chant', I.mic], learn: ['Learn', I.book], story: ['Story', I.book], check: ['Check', I.star], game: ['Game', I.game] };
const STOP_KIND = { song: 'song', chant: 'chant', learn: 'learn', mf: 'learn', story: 'story', review: 'check', game: 'game', chest: 'game' };
function setKind(k) { const [t, ic] = KINDS[k] || KINDS.learn; const el = $('#tkKind'); el.dataset.k = KINDS[k] ? k : 'learn'; el.innerHTML = `${ic}<span>${t}</span>`; }
function kindOf(p) {
  if (!p) return STOP_KIND[L.node?.kind] || 'learn';
  if (p.type === 'quiz') return 'check';
  if (p.type === 'shelf') return 'game';
  if (p.type === 'frame') return STOP_KIND[p.kind] || STOP_KIND[L.node?.kind] || 'learn';
  return L.node?.kind === 'story' ? 'story' : 'learn';
}
/** the stop name is left out of the chip line when the title already says it */
function syncTask() { $('#task').classList.toggle('same', $('#lname').textContent.trim() === $('#ltitle').textContent.trim()); }
/** Fluency Reading's three steps on top of its screens (the reference's 연습 · 녹음 · 들려주기) */
const WAVE = '<svg viewBox="0 0 24 24"><path d="M7 11V6.5a1.5 1.5 0 0 1 3 0V11M10 10V5a1.5 1.5 0 0 1 3 0v5M13 10V6a1.5 1.5 0 0 1 3 0v6M16 11V8.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-2.7L3.5 14a1.6 1.6 0 0 1 2.6-1.9L7 13.5"/></svg>';
const STAR_W = '<svg viewBox="0 0 24 24"><path d="M12 3.2c.4 0 .8.2 1 .6l2.2 4.5 4.9.7c.9.1 1.3 1.2.6 1.9l-3.6 3.5.9 4.9c.2.9-.8 1.6-1.6 1.2L12 18.2l-4.4 2.3c-.8.4-1.8-.3-1.6-1.2l.9-4.9-3.6-3.5c-.7-.7-.3-1.8.6-1.9l4.9-.7L11 3.8c.2-.4.6-.6 1-.6z"/></svg>';
const fluSteps = i => `<div class="flu-steps">${[[I.speaker, 'Listen'], [I.mic, 'Record'], [WAVE, 'Show']].map(([ic, t], k) => `<span class="${k < i ? 'done' : k === i ? 'now' : ''}">${ic}${t}</span>`).join('')}</div>`;
/** one line of plain text with the lesson's letter coloured at the start of a word (record / show cards) */
const plainSent = t => String(t).split(' ').map(w => { const m = w.match(/^([A-Za-z]+)(.*)$/); return m && L.lesson ? hl(m[1]) + m[2] : w; }).join(' ');
let recS = null;
/** the microphone for recording: the app's open mic stream if any, else ask once (null = no mic / denied → silent take) */
async function recStream() {
  if (window.Mic && Mic.state === 'on' && Mic.stream) return Mic.stream;
  if (recS) return recS;
  try { recS = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { recS = null; }
  return recS;
}
function stopRecStream() { if (recS) { recS.getTracks().forEach(t => t.stop()); recS = null; } }
const dots = n => `<div class="dots">${Array.from({ length: n }, () => '<i></i>').join('')}</div>`;
const markDot = i => area.querySelectorAll('.dots i')[i]?.classList.add('on');

// ---------------------------------------------------------------- step types
// checks: listen · letter · sort (O/X) · findall · blend · say · first · build   (pick → Check)
// lesson activities: meet · sounds · words · chant · read · lines · trace · match · baskets   (do it → Next)
const STEPS = {
  meet(st, tok) {
    return new Promise(res => {
      const Lc = L.lesson, w = st.w || LETTER_WORD[Lc.letter] || 'sun';
      restPose = 'teach'; tata('teach');
      setStep(`Meet ${Lc.up}${Lc.letter}`, `<div class="trace-row"><button class="opt card lcard" id="lc"><span class="lt"><span class="up">${Lc.up}</span><span class="lo">${Lc.letter}</span></span>${dots(3)}</button>${forCard(Lc.letter, w)}</div>`, 'col',
        { sub: `Tap the letter three times and say /${Lc.letter}/.`, main: 'Next' });
      const lc = $('#lc'), P = prompt(tok, [Lc.letter === 'm' ? 't:meet' : 't:meet_' + Lc.letter]); P.play();
      let n = 0;
      lc.onclick = async () => {
        if (n >= 3) return;
        A.stopVoice(); n++; markDot(n - 1); A.sfx.pop();
        lc.classList.remove('boing'); void lc.offsetWidth; lc.classList.add('boing');
        await A.say('s:' + Lc.letter);
        if (n === 3) { P.stop(); await good(null, null, `${Lc.up}${Lc.letter} says /${Lc.letter}/.`); res({ ok: true }); }
      };
    });
  },
  listen(st, tok) {
    return new Promise(res => {
      setStep('What do you hear?', `<div class="row ${st.opts.length > 3 ? 'four' : ''}">${st.opts.map(w => pic(w)).join('')}</div>`, '',
        { sub: 'Listen and pick the picture.', hint: hintEl(`.opt[data-w="${st.w}"]`) });
      const P = prompt(tok, (firstOf('listen') ? ['t:listen', 0.15] : []).concat(['w:' + st.w])); P.play();
      let miss = 0;
      choose([...area.querySelectorAll('.opt')], async c => {
        if (c.dataset.w === st.w) { P.stop(); dimOthers(c); await good(c, st.w, isT(st.w) ? hasLine(st.w) : `That's ${st.w}!`); res({ ok: !miss, miss: !!miss, w: st.w }); return; }
        miss++; loseLife(); bad(c); A.seq(['t:oops', 0.1, 'w:' + st.w]);
        if (miss >= 2) area.querySelector(`.opt[data-w="${st.w}"]`)?.classList.add('hint');
      });
    });
  },
  letter(st, tok) {
    return new Promise(res => {
      const l = L.lesson.letter, target = st.opts.find(x => x.toLowerCase() === l);
      restPose = 'teach'; tata('teach');
      setStep('Which letter is it?', `<div class="row">${st.opts.map(ch => `<button class="opt ltile" data-c="${ch}"><span>${ch}</span></button>`).join('')}</div>`, '',
        { sub: 'Listen to the sound, then pick the letter.', hint: hintEl(`.opt[data-c="${target}"]`) });
      const P = prompt(tok, (firstOf('letter') ? ['t:letter', 0.15] : []).concat(['s:' + l, 0.12, 's:' + l])); P.play();
      let miss = 0;
      choose([...area.querySelectorAll('.opt')], async t => {
        if (t.dataset.c === target) { P.stop(); dimOthers(t); await good(t, null, `${target} says /${l}/.`); await A.say('s:' + l); res({ ok: !miss, miss: !!miss }); return; }
        miss++; loseLife(); bad(t); A.seq([0.2, 's:' + l]);
        if (miss >= 2) area.querySelector(`.opt[data-c="${target}"]`)?.classList.add('hint');
      });
    });
  },
  sort(st, tok) {
    return new Promise(res => {
      const yes = isT(st.w), l = L.lesson.letter;
      setStep(inWord() ? `Do you hear /${l}/?` : `Does it start with /${l}/?`, `<div class="oxrow">${pic(st.w, 'big')}<div class="ox"><button class="opt oxb o" data-v="1" aria-label="Yes">${I.o}</button><button class="opt oxb x" data-v="0" aria-label="No">${I.x}</button></div></div>`, '',
        { sub: 'Tap the picture to hear it again.', hint: hintEl(`.oxb.${yes ? 'o' : 'x'}`) });
      const P = prompt(tok, ['w:' + st.w, 0.25].concat(firstOf('sort') ? [inWord() ? 't:hear' : 't:sort', 0.1] : []).concat(['s:' + l])); P.play();
      area.querySelector('.pc').onclick = () => { A.stopVoice(); A.say('w:' + st.w); };
      let miss = 0;
      choose([...area.querySelectorAll('.oxb')], async b => {
        if ((b.dataset.v === '1') === yes) {
          P.stop(); await good(b, null, yes ? hasLine(st.w, l) : noLine(st.w)); if (yes) await chant(st.w);
          res({ ok: !miss, miss: !!miss, w: st.w }); return;
        }
        miss++; loseLife(); bad(b);
        if (yes) chant(st.w); else A.seq([inWord() ? 't:notthis_in' : 't:notthis', 0.1, 'w:' + st.w]);
      });
    });
  },
  findall(st, tok) {
    return new Promise(res => {
      const targets = st.opts.filter(isT), l = L.lesson.letter;
      setStep(`Find the /${l}/ pictures`, `<div class="row four">${st.opts.map(w => pic(w)).join('')}</div>`, '',
        { sub: `Pick every picture ${inWord() ? 'with' : 'that starts with'} /${l}/, then tap Check.`, help: 'Tap a picture to hear it.',
          hint: () => [...area.querySelectorAll('.opt')].find(c => isT(c.dataset.w) && !c.classList.contains('sel') && !c.classList.contains('right'))?.classList.add('hint') });
      const P = prompt(tok, (firstOf('findall') ? [inWord() ? 't:findall_in' : 't:findall', 0.15] : []).concat(['s:' + l, 0.1, 's:' + l])); P.play();
      const cards = [...area.querySelectorAll('.opt')];
      let miss = 0, busy = false;
      cards.forEach(c => c.onclick = () => {
        if (busy || c.classList.contains('right')) return;
        A.stopVoice(); A.sfx.tap(); c.classList.remove('wrong', 'shake', 'hint'); c.classList.toggle('sel'); A.say('w:' + c.dataset.w);
        mainReady(cards.some(x => x.classList.contains('sel')));
      });
      onMain(async () => {
        if (busy) return; busy = true; A.stopVoice(); mainReady(false);
        const sel = cards.filter(c => c.classList.contains('sel')), wrong = sel.filter(c => !isT(c.dataset.w));
        sel.filter(c => isT(c.dataset.w)).forEach(c => { c.classList.remove('sel'); c.classList.add('right'); });
        const left = targets.length - cards.filter(c => c.classList.contains('right')).length;
        if (!wrong.length && !left) {
          P.stop(); cards.filter(c => !c.classList.contains('right')).forEach(c => c.classList.add('dim'));
          await good(null, null, `They all start with /${l}/.`); res({ ok: !miss, miss: !!miss, w: targets[0] }); return;
        }
        miss++; loseLife();
        if (wrong.length) wrong.forEach(c => bad(c, noLine(wrong[0].dataset.w)));
        else { A.sfx.bad(); feedback('bad', left === 1 ? 'Find one more!' : `Find ${left} more!`); tata('oops'); setTimeout(() => tata(restPose), 900); }
        busy = false;
      });
    });
  },
  chant(st, tok) {
    return new Promise(res => {
      const words = st.text.replace(/\.$/, '').split(' ');
      setStep('Read the sentence', `<div class="sentence">${words.map((w, i) => {
        const lw = w.toLowerCase();
        return st.pics.includes(lw) ? `<button class="opt chip" data-w="${lw}" data-i="${i}"><img src="assets/words/${lw}.webp" alt=""><span>${hl(lw)}</span></button>` : `<span class="word" data-i="${i}">${w}</span>`;
      }).join('')}<span class="word">.</span></div>`, '', { sub: 'Listen, then tap each picture.', main: 'Next', listen: 'Read it to me' });
      const parts = [...area.querySelectorAll('[data-i]')];
      let hl2 = null;
      const read = async () => {
        clearInterval(hl2); let k = 0;
        const p = A.say('x:' + st.key);
        hl2 = setInterval(() => { parts.forEach(s => s.classList.remove('lit')); if (k < parts.length) parts[k++].classList.add('lit'); else clearInterval(hl2); }, 2400 / parts.length);
        await p; clearInterval(hl2); parts.forEach(s => s.classList.remove('lit'));
      };
      $('#bubble').onclick = () => { A.sfx.tap(); A.stopVoice(); read(); };
      let got = 0, done = false;
      (async () => { await A.say('t:chant'); if (!alive(tok)) return; await read(); if (!alive(tok)) return; await wait(200); await A.say('t:chanttap'); area.querySelectorAll('.chip:not(.right)').forEach(c => c.classList.add('hint')); })();
      area.querySelectorAll('.chip').forEach(c => c.onclick = async () => {
        if (done || c.classList.contains('right')) return;
        A.stopVoice(); c.classList.remove('hint'); c.classList.add('right'); confetti(c, 12); A.sfx.good(); got++;
        tata('cheer'); setTimeout(() => tata(restPose), 700);
        await A.say('w:' + c.dataset.w);
        if (got === st.pics.length) { done = true; await good(null, null, 'You read the sentence!'); await read(); res({ ok: true }); }
      });
    });
  },
  trace(st, tok) {
    return new Promise(res => {
      const strokes = STROKES[st.ch];
      restPose = 'teach'; tata('teach');
      let restart = () => {}, showMe = () => {};
      setStep(`Trace the letter ${st.ch}`, `<div class="trace-row"><div class="tpad card" id="tpad"><svg viewBox="0 0 100 100" class="tsvg" id="tsvg">
          <line x1="2" y1="12" x2="98" y2="12" class="rule"/><line x1="2" y1="50" x2="98" y2="50" class="rule mid"/><line x1="2" y1="90" x2="98" y2="90" class="rule"/>
          <g class="t-guide">${strokes.map(d => `<path d="${d}"/>`).join('')}</g>
          <g class="t-line">${strokes.map(d => `<path d="${d}"/>`).join('')}</g>
          <g class="t-ink">${strokes.map(d => `<path d="${d}"/>`).join('')}</g>
          <circle class="t-start" r="5.2"/><text class="t-num" text-anchor="middle" dominant-baseline="central"></text>
          <circle class="t-ghost" r="3.2"/></svg></div>${st.w ? forCard(st.ch.toLowerCase(), st.w) : ''}</div>${strokes.length > 1 ? dots(strokes.length) : ''}`, 'col',
        { sub: 'Follow the dots with your finger.', help: 'Start at the green dot.', main: 'Next', left: () => restart(), hint: () => showMe() });
      const svg = $('#tsvg'), ink = [...svg.querySelectorAll('.t-ink path')], line = [...svg.querySelectorAll('.t-line path')];
      const startC = svg.querySelector('.t-start'), num = svg.querySelector('.t-num'), ghost = svg.querySelector('.t-ghost');
      const samples = ink.map(p => { const L0 = p.getTotalLength(), n = Math.ceil(L0 / 1.2); return { L0, pts: Array.from({ length: n + 1 }, (_, i) => p.getPointAtLength(L0 * i / n)) }; });
      ink.forEach((p, i) => { p.style.strokeDasharray = samples[i].L0; p.style.strokeDashoffset = samples[i].L0; });
      let s = 0, k = 0, down = false, done = false, gt = 0;
      const P = prompt(tok, ['t:trace']); P.play();
      const setStart = () => { const q = samples[s].pts[0]; startC.setAttribute('cx', q.x); startC.setAttribute('cy', q.y); num.setAttribute('x', q.x); num.setAttribute('y', q.y); num.textContent = s + 1; line.forEach((g, i) => g.classList.toggle('now', i === s)); };
      setStart();
      restart = () => { if (done) return; k = 0; ink[s].style.strokeDashoffset = samples[s].L0; gt = 0; };
      showMe = () => { gt = 0; };
      const gIv = setInterval(() => {
        if (!alive(tok) || done) { clearInterval(gIv); return; }
        if (down) { ghost.style.opacity = 0; return; }
        const pts = samples[s].pts; gt = (gt + 1) % (pts.length + 25);
        const q = pts[Math.min(gt, pts.length - 1)]; ghost.setAttribute('cx', q.x); ghost.setAttribute('cy', q.y); ghost.style.opacity = gt < pts.length ? 1 : 0;
      }, 28);
      const loc = e => { const r = svg.getBoundingClientRect(); return { x: (e.clientX - r.left) * 100 / r.width, y: (e.clientY - r.top) * 100 / r.height }; };
      const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), R = 11;
      svg.onpointerdown = e => { if (done) return; const q = loc(e), pts = samples[s].pts; if (near(q, pts[Math.min(k, pts.length - 1)]) < R * 1.3) { down = true; try { svg.setPointerCapture(e.pointerId); } catch (x) { /* synthetic */ } A.stopVoice(); } };
      svg.onpointermove = e => {
        if (!down || done) return;
        const q = loc(e), pts = samples[s].pts; let best = k;
        for (let j = k; j < Math.min(pts.length, k + 14); j++) if (near(q, pts[j]) < R) best = j;
        if (best > k) { k = best; ink[s].style.strokeDashoffset = samples[s].L0 * (1 - k / (pts.length - 1)); }
        if (k >= pts.length - 2) {
          ink[s].style.strokeDashoffset = 0; A.sfx.stroke(); markDot(s);
          s++; k = 0; down = false;
          if (s >= strokes.length) {
            done = true; P.stop(); clearInterval(gIv); startC.style.display = num.style.display = ghost.style.display = 'none';
            svg.classList.add('done'); btnLeft.classList.add('gone');
            good($('#tpad'), null, `You wrote ${st.ch}!`).then(() => A.say('s:' + L.lesson.letter)).then(() => res({ ok: true }));
          } else setStart();
        }
      };
      svg.onpointerup = svg.onpointercancel = () => { down = false; };
    });
  },
  /** blending: tap each sound in order → the tiles slide together → the word → pick the written word → Check */
  blend(st, tok) {
    return new Promise(res => {
      setStep('Blend the sounds', `<div class="blend"><div class="btiles" id="btiles">${st.letters.map((c, i) => `<button class="opt btile${i ? '' : ' next'}" data-i="${i}" style="--i:${i}"><span>${c}</span></button>`).join('')}</div>
        <div class="bopts" id="bopts"></div></div>`, 'col', { sub: 'Tap each sound in order. Then pick the word.' });
      const P = prompt(tok, firstOf('blend') ? ['t:blend'] : []); P.play();
      const tiles = [...area.querySelectorAll('.btile')];
      let k = 0, miss = 0, opened = false;
      tiles.forEach(t => t.onclick = async () => {
        const i = +t.dataset.i;
        if (opened || i !== k) { if (!opened) { tiles[k].classList.remove('hint'); void tiles[k].offsetWidth; tiles[k].classList.add('hint'); } return; }
        A.stopVoice(); t.classList.remove('next', 'hint'); t.classList.add('lit'); A.sfx.pop();
        await A.say('s:' + st.sounds[i]); k++;
        if (k < tiles.length) { tiles[k].classList.add('next'); return; }
        opened = true; await wait(200);
        $('#btiles').classList.add('merge'); A.sfx.good?.();
        await wait(520);
        $('#btiles').innerHTML = `<div class="bword">${hl(st.show)}</div>`;
        tata('cheer'); setTimeout(() => tata(restPose), 800);
        await A.say('w:' + st.word); await wait(150);
        const ops = $('#bopts');
        ops.innerHTML = st.opts.map((o, j) => `<button class="opt wcard" data-o="${o}" style="--i:${j}"><span>${hl(o)}</span></button>`).join('');
        sideBtns(null, hintEl(`.wcard[data-o="${st.show}"]`));
        A.say('t:read');
        choose([...ops.querySelectorAll('.wcard')], async b => {
          if (b.dataset.o === st.show) { P.stop(); ops.classList.add('solved'); await good($('#btiles .bword'), st.word, `${st.letters.join(' · ')} → ${st.show}`); res({ ok: !miss, miss: !!miss }); return; }
          miss++; loseLife(); bad(b); A.seq([0.2, 'w:' + st.word]);
        });
      });
    });
  },
  async say(st, tok) {
    if (!canSpeak()) return { ok: false, skipped: true, hidden: true };
    const w = st.w;
    setStep('Say the word', `<div class="sayrow">${pic(w, 'big')}<div class="say-side"><div class="say-word">${hl(w)}</div>
      <div class="say-ctl"><button class="sbtn" id="sayListen" aria-label="Listen">${I.speaker}</button><span class="smic" id="smic">${I.mic}<i class="lv"></i></span><button class="sbtn jump" id="sayJump" aria-label="Jump">${I.jump}</button></div></div></div>`, '',
      { sub: 'Listen, then say it into the microphone.', main: 'Next' });
    const mic = $('#smic'), jumpB = $('#sayJump'), card = area.querySelector('.pc');
    let jumped = false;
    jumpB.onclick = () => { if (jumped) return; A.sfx.tap(); jumped = true; A.stopVoice(); };
    $('#sayListen').onclick = () => { if (!A.voiceBusy() && !mic.classList.contains('hearing')) { A.sfx.tap(); chant(w); } };
    $('#bubble').onclick = $('#sayListen').onclick;
    jumpB.classList.add('in');
    await chant(w); if (!alive(tok)) return {};
    if (L.sayFirst) { L.sayFirst = false; await A.say('t:sayit'); if (!alive(tok)) return {}; }
    let v = null;
    for (let t = 0; t < 2 && !jumped; t++) {
      v = await listenOnce(w, t, mic, () => jumped || !alive(tok));
      if (!alive(tok)) return {};
      if (jumped || v === 'ok' || v === null) break;
      if (v === 'silence' && !L.jumpTold) { L.jumpTold = true; jumpB.classList.add('pulse'); await A.say('t:jump'); if (!alive(tok) || jumped) break; }
      if (t === 0) { await A.say(v === 'silence' ? 't:sayit' : 't:again'); if (!alive(tok) || jumped) break; await chant(w); if (!alive(tok)) return {}; }
    }
    jumpB.classList.remove('pulse');
    if (jumped) { praiseNow(false); feedback('skip'); await wait(400); return { ok: false, skipped: true }; }
    if (v === null) { feedback('skip', "We couldn't hear that."); return { ok: false, skipped: true }; }
    if (v === 'ok') { mic.classList.add('ok'); await good(card, w, `You said ${w}!`); return { ok: true, w }; }
    praiseNow(false); tata('oops'); feedback('skip');
    await A.say('t:goodtry'); tata(restPose);
    return { ok: false, w, tried: true };
  },

  // ---- the Lesson Plan activities, rebuilt from the lesson pack (user 2026-12-08: "내용만 가져오고 … 디자인 스타일로 다시")
  /** letter sound cards (Blend It · Line 1: m s a): tap each → /s/ /s/ sun */
  sounds(st, tok) {
    return new Promise(res => {
      setStep(st.title || 'Letter sounds', `<div class="scards">${st.items.map((x, i) => `<button class="opt card scard c${i % 4}" data-c="${x.c}" data-w="${x.w}"><b>${x.c}</b><img src="assets/words/${x.w}.webp" alt=""><small>${x.c} · ${x.w}</small></button>`).join('')}</div>`, '',
        { sub: 'Tap each card and say the sound.', main: 'Next' });
      const P = prompt(tok, ['t:sounds']); P.play();
      const cards = [...area.querySelectorAll('.scard')];
      let done = false;
      cards.forEach(c => c.onclick = async () => {
        if (done) return;
        A.stopVoice(); A.sfx.pop(); cards.forEach(x => x.classList.remove('playing')); c.classList.add('playing');
        c.classList.remove('boing'); void c.offsetWidth; c.classList.add('boing');
        await A.seq(['s:' + c.dataset.c, 0.15, 's:' + c.dataset.c, 0.2, 'w:' + c.dataset.w]);
        c.classList.remove('playing'); c.classList.add('heard');
        if (!done && cards.every(x => x.classList.contains('heard'))) { done = true; P.stop(); await good(null, null, `${st.items.map(x => x.c).join(', ')} — you know their sounds!`); res({ ok: true }); }
      });
    });
  },
  /** word gallery (Target Words): tap each picture → /s/ /s/ sun */
  words(st, tok) {
    return new Promise(res => {
      const l = L.lesson.letter;
      setStep(st.title || `Words with /${l}/`, `<div class="wgrid${st.list.length > 6 ? ' four' : ''}">${st.list.map(w => `<button class="opt card wc" data-w="${w}"><img src="assets/words/${w}.webp" alt="" draggable="false"><b>${hl(w)}</b></button>`).join('')}</div>`, '',
        { sub: 'Tap each picture and listen.', main: 'Next' });
      const P = prompt(tok, ['t:words']); P.play();
      const cards = [...area.querySelectorAll('.wc')];
      let done = false;
      cards.forEach(c => c.onclick = async () => {
        if (done) return;
        A.stopVoice(); A.sfx.tap(); cards.forEach(x => x.classList.remove('playing')); c.classList.add('playing');
        c.classList.remove('boing'); void c.offsetWidth; c.classList.add('boing');
        await (isT(c.dataset.w) ? chant(c.dataset.w) : A.say('w:' + c.dataset.w));
        c.classList.remove('playing'); c.classList.add('heard');
        if (!done && cards.every(x => x.classList.contains('heard'))) { done = true; P.stop(); await good(null, null, 'Great listening!'); res({ ok: true }); }
      });
    });
  },
  /** match words to pictures: tap a picture, then its word; a line joins them */
  match(st, tok) {
    return new Promise(res => {
      const ws = st.words, right = shuffle(ws.slice());
      while (ws.length > 1 && right.every((w, i) => w === ws[i])) right.push(right.shift());
      let hintFn = () => {};
      setStep('Match the word to the picture', `<div class="match" id="match"><svg class="lines" id="mlines"></svg>${ws.map((w, i) => `<button class="opt card mpic" data-w="${w}" style="grid-row:${i + 1}"><img src="assets/words/${w}.webp" alt="" draggable="false"><i class="dotp"></i></button>`).join('')}${right.map((w, i) => `<button class="opt card mword" data-w="${w}" style="grid-row:${i + 1}"><i class="dotp"></i>${hl(w)}</button>`).join('')}</div>`, '',
        { sub: 'Tap a picture, then tap its word.', help: 'Tap a word to hear it.', main: 'Next', hint: () => hintFn() });
      const P = prompt(tok, ['t:match']); P.play();
      const box = $('#match'), svg = $('#mlines'), pics = [...box.querySelectorAll('.mpic')], words = [...box.querySelectorAll('.mword')];
      svg.setAttribute('width', box.offsetWidth); svg.setAttribute('height', box.offsetHeight);
      let sel = null, got = 0, miss = 0, done = false;
      const pt = (el, left) => ({ x: left ? el.offsetLeft : el.offsetLeft + el.offsetWidth, y: el.offsetTop + el.offsetHeight / 2 });
      const join = (a, b, cls) => {
        const p = pt(a, false), q = pt(b, true), mx = (p.x + q.x) / 2;
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', `M${p.x} ${p.y} C ${mx} ${p.y}, ${mx} ${q.y}, ${q.x} ${q.y}`);
        path.setAttribute('fill', 'none'); path.setAttribute('stroke-width', 5); path.setAttribute('stroke-linecap', 'round');
        path.setAttribute('stroke', cls === 'bad' ? '#ff8a5c' : '#43b97f'); svg.appendChild(path);
        const len = path.getTotalLength(); path.style.strokeDasharray = len; path.style.strokeDashoffset = len;
        path.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 320, easing: 'ease-out', fill: 'forwards' });
        if (cls === 'bad') setTimeout(() => path.remove(), 650);
      };
      hintFn = () => { const p = sel || pics.find(x => !x.classList.contains('matched')); if (!p) return; if (!sel) { sel = p; p.classList.add('sel'); } words.find(w => w.dataset.w === p.dataset.w)?.classList.add('hint'); };
      pics.forEach(p => p.onclick = () => {
        if (done || p.classList.contains('matched')) return;
        A.sfx.tap(); if (sel) sel.classList.remove('sel'); sel = sel === p ? null : p; if (sel) sel.classList.add('sel');
      });
      words.forEach(w => w.onclick = async () => {
        if (done || w.classList.contains('matched')) return;
        A.stopVoice(); A.say('w:' + w.dataset.w);
        if (!sel) { A.sfx.tap(); return; }
        const p = sel; sel = null; p.classList.remove('sel');
        if (p.dataset.w === w.dataset.w) {
          A.sfx.good(); p.classList.add('matched'); w.classList.add('matched'); w.classList.remove('hint'); join(p, w); got++;
          if (got === ws.length) { done = true; P.stop(); await wait(500); await good(null, null, 'All matched!'); res({ ok: !miss, miss: !!miss }); }
        } else { miss++; loseLife(); join(p, w, 'bad'); bad(w, `That word is ${w.dataset.w}.`); setTimeout(() => w.classList.remove('wrong', 'shake'), 500); }
      });
    });
  },
  /** a page to read (In Context / take-home book): the picture, the sentence lighting up word by word, tap a word to hear it */
  read(st, tok) {
    return new Promise(res => {
      const pg = st.pages > 1 ? `<div class="pdots">${Array.from({ length: st.pages }, (_, i) => `<i class="${i < st.page ? 'done' : i === st.page ? 'on' : ''}"></i>`).join('')}</div>` : '';
      setStep(st.title || "Let's read!", `<div class="page card${st.word ? ' word' : ''}"><img src="${st.img}" alt="" draggable="false"></div><div class="sent">${sentHtml(st.text)}</div>${pg}`, 'col',
        { sub: 'Read along. Tap a word to hear it.', main: 'Next', listen: 'Read it to me' });
      const words = [...area.querySelectorAll('.rw:not(.p)')], b = $('#bubble');
      const readIt = async () => { b.classList.add('talk'); await readAlong(st.key, words); b.classList.remove('talk'); };
      b.onclick = () => { A.sfx.tap(); A.stopVoice(); readIt(); };
      words.forEach(w => w.onclick = () => { A.stopVoice(); A.sfx.tap(); words.forEach(x => x.classList.remove('now')); w.classList.add('now'); A.say('w:' + w.dataset.w).then(() => w.classList.remove('now')); });
      (async () => {
        if (firstOf('readpage')) { await A.say('t:readpage'); if (!alive(tok)) return; }
        await readIt(); if (!alive(tok)) return;
        res({ ok: true, next: st.pages > 1 && st.page < st.pages - 1 ? 'Next page' : 'Next' });
      })();
    });
  },
  /** sentences to read (Fluency / HFW in context): tap each row → it is read with the words lighting up */
  lines(st, tok) {
    return new Promise(res => {
      setStep(st.title || 'Read the sentences', `${st.flu ? fluSteps(0) : ''}<div class="lines">${st.lines.map(x => `<button class="opt card lrow" data-k="${x.key}"><span class="say">${I.speaker}</span><span class="sent">${sentHtml(x.text, 'span')}</span></button>`).join('')}</div>`, '',
        { sub: 'Tap each sentence and read along.', main: 'Next' });
      const P = prompt(tok, ['t:lines']); P.play();
      const rows = [...area.querySelectorAll('.lrow')];
      let done = false;
      rows.forEach(r => r.onclick = async () => {
        if (done) return;
        A.stopVoice(); A.sfx.tap(); rows.forEach(x => x.classList.remove('playing')); r.classList.add('playing');
        await readAlong('x:' + r.dataset.k, [...r.querySelectorAll('.rw:not(.p)')]);
        r.classList.remove('playing'); r.classList.add('heard');
        if (!done && rows.every(x => x.classList.contains('heard'))) { done = true; P.stop(); await good(null, null, 'Great reading!'); res({ ok: true }); }
      });
    });
  },
  /** RECORD (Fluency Reading, parent report 2026-12-09): tap the mic on each line, read it out loud; ▶ hears yourself. The takes stay on this
      device (IndexedDB, js/takes.js, 7 days). Tests (?fake) or no microphone: a short silent take, so the flow goes on. Re-record any time. */
  record(st, tok) {
    return new Promise(res => {
      const lid = (learner() || { id: 'guest' }).id, key = L.it?.key || 'free';
      setStep('Record your reading', `${fluSteps(1)}<div class="recs">${st.lines.map(x => `<div class="rec" data-k="${x.key}"><button class="sent" data-nat="${x.key}"><span>${plainSent(x.text)}</span></button>
        <button class="rme" aria-label="My voice"><i></i></button><button class="rmic" aria-label="Record">${I.mic}</button></div>`).join('')}</div>`, 'col',
        { sub: 'Tap the mic and read each sentence out loud.', main: 'Next' });
      const P = prompt(tok, ['t:lines']); P.play();
      const rows = [...area.querySelectorAll('.rec')];
      let busyRec = false, resolved = false;
      rows.forEach(r => {
        const id = takeId(lid, key, r.dataset.k);
        r.querySelector('[data-nat]').onclick = () => { if (busyRec) return; stopTake(); A.stopVoice(); A.say('x:' + r.dataset.k); };
        r.querySelector('.rme').onclick = async () => { if (busyRec) return; A.stopVoice(); r.classList.add('playing'); await playTake(id); r.classList.remove('playing'); };
        r.querySelector('.rmic').onclick = async () => {
          if (r.classList.contains('recording')) { recordTake.stop?.(); return; }
          if (busyRec) return;
          busyRec = true; P.stop(); A.stopVoice(); stopTake(); A.sfx.tap();
          r.classList.add('recording');
          const stream = qs.has('fake') ? null : await recStream();
          const blob = stream ? await recordTake(stream, { onLevel: v => r.style.setProperty('--lv', v.toFixed(2)) }) : (await wait(700), silentWav());
          r.classList.remove('recording'); r.style.removeProperty('--lv'); busyRec = false;
          if (!blob) return;
          L.recAt = L.recAt || Date.now();
          await putTake({ id, lid, stop: key, line: r.dataset.k, blob, type: blob.type, fake: !stream });
          r.classList.add('has-take'); A.sfx.pop();
          if (!resolved && rows.every(x => x.classList.contains('has-take'))) { resolved = true; res({ ok: true }); }
        };
      });
    });
  },
  /** SHOW: "You read it all!" — the cards replay the child's takes; "엄마 아빠 불러요" opens the parent check (js/report.js), "Later" leaves it
      waiting in the report. No Next button: the stop goes on when the parents saved / closed, or Later. */
  show(st, tok) {
    return new Promise(res => {
      stopRecStream();
      const lid = (learner() || { id: 'guest' }).id, key = L.it?.key || 'free';
      const entry = { key, lesson: L.lesson?.n, stop: L.node?.id, name: L.node?.name, lines: st.lines.map(({ key: k, text }) => ({ key: k, text })), recAt: L.recAt || Date.now() };
      setStep('You read it all!', `${fluSteps(2)}<div class="shows">${st.lines.map(x => `<button class="show-c" data-k="${x.key}"><span class="ok">${STAR_W}</span><span>${plainSent(x.text)}</span><span class="pl"><i></i></span></button>`).join('')}</div>
        <button class="callp" id="callP">${WAVE}엄마 아빠 불러요</button><button class="later" id="showLater">Later</button>`, 'col',
        { sub: 'Show Mom and Dad what you read.', main: 'Next', noListen: true });
      lessonEl.classList.add('show-step'); mainReady(false);
      area.querySelectorAll('.show-c').forEach(c => c.onclick = async () => { A.stopVoice(); c.classList.add('playing'); const ok = await playTake(takeId(lid, key, c.dataset.k)); c.classList.remove('playing'); if (!ok) A.say('x:' + c.dataset.k); });
      let over = false;
      const done = () => { if (over) return; over = true; stopTake(); lessonEl.classList.remove('show-step'); res({ ok: true, hidden: true }); };
      $('#callP').onclick = async () => { A.unlock(); A.sfx.tap(); stopTake(); A.stopVoice(); await openCheck(entry, API); if (alive(tok)) done(); };
      $('#showLater').onclick = () => { A.sfx.tap(); addPending(API, entry); done(); };
    });
  },
  /** build a word (Word Building / Read-Spell-Write / Listen and Spell): tap letters into the slots → Check my word */
  build(st, tok) {
    return new Promise(res => {
      const target = st.letters, pool = shuffle([...target, ...(st.extra || [])]);
      const say = `<button class="say" data-say="${st.w}" aria-label="Listen">${I.speaker}</button>`;
      const pc = st.img ? `<div class="bpic card"><img src="${st.img}" alt="" draggable="false">${say}</div>`
        : st.noPic ? `<div class="bpic card word"><b>?</b>${say}</div>` : `<div class="bpic card obj"><img src="assets/words/${st.w}.webp" alt="" draggable="false">${say}</div>`;
      let clearAll = () => {}, hintNext = () => {};
      setStep(st.title || 'Build the word', `${pc}<div class="slots" id="slots">${target.map((_, i) => `<span class="slot" data-i="${i}"></span>`).join('')}</div><div class="tiles" id="tiles">${pool.map((c, i) => `<button class="tile c${i % 5}" data-c="${c}" data-t="${i}">${c}</button>`).join('')}</div>`, 'col',
        { sub: 'Listen, then put the letters in order.', help: 'Tap a letter to place it. Tap it again to take it back.', main: 'Check my word', left: () => clearAll(), hint: () => hintNext() });
      const P = prompt(tok, (firstOf('build') ? ['t:spell', 0.15] : []).concat(['w:' + st.w])); P.play();
      const slotsEl = $('#slots'), slots = [...slotsEl.children], tiles = [...area.querySelectorAll('#tiles .tile')];
      const placed = Array(target.length).fill(null);
      let miss = 0, done = false;
      const tileOf = t => ({ c: t.dataset.c, t: t.dataset.t, cls: [...t.classList].find(x => /^c\d$/.test(x)) });
      const draw = () => {
        slots.forEach((s, i) => {
          s.innerHTML = placed[i] ? `<button class="tile ${placed[i].cls}" data-back="${i}">${placed[i].c}</button>` : '';
          s.classList.toggle('next', !done && i === placed.indexOf(null));
          const b = s.querySelector('[data-back]'); if (b) b.onclick = () => { if (done) return; A.sfx.tap(); placed[i] = null; draw(); };
        });
        tiles.forEach(t => t.classList.toggle('used', placed.some(p => p && p.t === t.dataset.t)));
        if (!done) mainReady(placed.every(Boolean));
      };
      tiles.forEach(t => t.onclick = () => { if (done) return; const i = placed.indexOf(null); if (i < 0) return; A.sfx.pop(); placed[i] = tileOf(t); draw(); });
      clearAll = () => { if (done) return; placed.fill(null); draw(); };
      hintNext = () => {
        if (done) return;
        const i = placed.findIndex((p, k) => !p || p.c !== target[k]); if (i < 0) return;
        for (let k = i; k < placed.length; k++) placed[k] = null;
        const t = tiles.find(x => x.dataset.c === target[i] && !placed.some(p => p && p.t === x.dataset.t)); if (t) placed[i] = tileOf(t);
        draw();
      };
      draw();
      onMain(async () => {
        if (done || !placed.every(Boolean)) return;
        if (placed.every((p, k) => p.c === target[k])) {
          done = true; P.stop(); slotsEl.classList.add('right'); mainReady(false); sideBtns(null, null);
          await good(null, st.w, `You built "${st.show || target.join('')}"!`); res({ ok: !miss, miss: !!miss, w: st.w }); return;
        }
        miss++; loseLife(); slotsEl.classList.remove('shake'); void slotsEl.offsetWidth; slotsEl.classList.add('shake'); bad(null, 'Listen and try again.');
        setTimeout(() => { placed.forEach((p, k) => { if (p && p.c !== target[k]) placed[k] = null; }); draw(); }, 450);
        A.say('w:' + st.w);
      });
    });
  },
  /** the first letter (Think and Write / Read and Write): the picture and "_un" → pick the letter → Check */
  first(st, tok) {
    return new Promise(res => {
      const l0 = st.w[0];
      setStep('What does it start with?', `<div class="sayrow"><div class="bpic card obj"><img src="assets/words/${st.w}.webp" alt="" draggable="false"><button class="say" data-say="${st.w}" aria-label="Listen">${I.speaker}</button></div><div class="fword"><span class="blank" id="blank">&nbsp;</span>${st.w.slice(1)}</div></div><div class="row">${st.opts.map(c => `<button class="opt ltile sm" data-c="${c}"><span>${c}</span></button>`).join('')}</div>`, 'col',
        { sub: 'Look, listen, and pick the first letter.', hint: hintEl(`.ltile[data-c="${l0}"]`) });
      const P = prompt(tok, (firstOf('first') ? ['t:first', 0.15] : []).concat(['w:' + st.w])); P.play();
      const blank = $('#blank'), opts = [...area.querySelectorAll('.ltile')];
      let miss = 0;
      choose(opts, async o => {
        if (o.dataset.c === l0) { P.stop(); blank.textContent = l0; blank.className = 'blank right'; dimOthers(o); await good(o, st.w, `${st.w} starts with ${l0}.`); res({ ok: !miss, miss: !!miss, w: st.w }); return; }
        miss++; loseLife(); bad(o); blank.innerHTML = '&nbsp;'; blank.className = 'blank'; A.seq([0.2, 'w:' + st.w]);
      });
      opts.forEach(o => o.addEventListener('picked', () => { const s = area.querySelector('.ltile.sel'); blank.textContent = s ? s.dataset.c : ' '; blank.className = 'blank' + (s ? ' fill' : ''); }));
    });
  },
  /** sort into two sound baskets (Sort It Out): one picture at a time, tap its basket */
  baskets(st, tok) {
    return new Promise(res => {
      const items = shuffle(st.items.slice()), g = st.groups;
      setStep('Sort the pictures', `<div class="sortrow"><button class="opt card bask c0" data-g="${g[0]}"><b>${g[0]}</b><span class="in"></span></button><div class="pc sortpic card" id="sortpic"></div><button class="opt card bask c1" data-g="${g[1]}"><b>${g[1]}</b><span class="in"></span></button></div>${dots(items.length)}`, 'col',
        { sub: 'Which sound does it start with? Tap a basket.', help: 'Tap the picture to hear it.', main: 'Next' });
      const P = prompt(tok, ['t:baskets']); P.play();
      const sp = $('#sortpic');
      let k = 0, miss = 0, busy = false;
      const show = () => { const w = items[k]; sp.className = 'pc sortpic card'; sp.innerHTML = `<img src="assets/words/${w}.webp" alt="" draggable="false">`; sp.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.3,1.6,.5,1)' }); };
      sp.onclick = () => { A.stopVoice(); A.say('w:' + items[k]); };
      area.querySelectorAll('.bask').forEach(b => b.onclick = async () => {
        if (busy || k >= items.length) return;
        busy = true; A.stopVoice();
        const w = items[k];
        if (w[0] === b.dataset.g) {
          A.sfx.good(); sp.classList.add('fly'); markDot(k); confetti(b, 8);
          b.querySelector('.in').insertAdjacentHTML('beforeend', `<img src="assets/words/${w}.webp" alt="">`);
          await A.say('w:' + w); k++;
          if (k >= items.length) { P.stop(); sp.style.visibility = 'hidden'; await good(null, null, 'All sorted!'); res({ ok: !miss, miss: !!miss }); return; }
          show(); A.say('w:' + items[k]);
        } else { miss++; loseLife(); bad(b, `${w} starts with /${w[0]}/.`); setTimeout(() => b.classList.remove('wrong', 'shake'), 500); A.say('w:' + w); }
        busy = false;
      });
      show(); setTimeout(() => { if (alive(tok) && k === 0) A.say('w:' + items[0]); }, 1800);
    });
  },
};
const canSpeak = () => fakes.length || qs.has('fake') || (window.Mic && Mic.state === 'on' && ((window.PhonicsAPI && PhonicsAPI.usable()) || (window.STT && STT.state !== 'error')));
async function listenOnce(w, t, mic, stop) {
  mic.className = 'smic hearing'; A.sfx.listen(); A.setListening(true);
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

// a stop = its parts in order (plan.js): 'frame' = a Constella / G-Learning content, 'learn' = a Lesson Plan activity rebuilt
// here from the lesson pack (no star cost), 'quiz' = this app's check (a wrong answer costs a star), 'shelf' = pick games.
function quizSteps(p) {
  if (p.node === 'chest') return reviewSteps(S.weak);
  const lesson = L.lesson && L.lesson.open ? L.lesson : COURSE.lessons[0];
  return ((lesson.nodes.find(n => n.id === p.node) || COURSE.lessons[0].nodes.find(n => n.id === p.node))?.steps || []).map(s => ({ ...s }));
}
const partSize = p => (p.type === 'frame' || p.type === 'shelf' ? 1 : Math.max(1, quizSteps(p).length));
async function startLesson(it) {
  const tok = ++L.tok;
  const parts = it.n.parts || [{ type: 'quiz', node: it.n.id }];
  Object.assign(L, { it, lesson: it.L, node: it.n, parts, partI: 0, hearts: 3, lost: 0, done: 0, total: 1, firstOk: 0, asked: 0, missed: [], seen: new Set(),
    sayFirst: true, jumpTold: false, praiseAny: false, review: false, stepN: 0, free: false, learn: false, allDone: 0,
    fromI: H ? H.stopObjs.find(o => o.userData.item === it)?.userData.i : null });
  L.allTotal = parts.reduce((n, p) => n + partSize(p), 0);
  await fadeTo(async () => {
    if (H) H.active = false;
    setActive(null); document.getElementById('gl').style.visibility = 'hidden';
    scr('lesson'); lessonEl.classList.remove('free'); psheet.classList.remove('on'); area.innerHTML = ''; hideFb(); restPose = 'stand'; tata('stand');
    $('#lname').textContent = it.n.name; $('#gtag').textContent = `Lesson ${it.L.n} · ${it.L.up}${it.L.letter}`; setKind(kindOf(null));
    $('#ltitle').textContent = $('#lsub').textContent = $('#lhelp').textContent = '';
    lessonEl.classList.toggle('no-lives', !parts.some(p => p.type === 'quiz'));
    setMode(parts[0].type === 'learn' ? 'quiz' : parts[0].type); drawLives(); drawBar(); mainBtn('Next', I.next, false); sideBtns(null, null);
    fitStages();
  });
  if (parts.some(p => (p.type === 'quiz' || p.type === 'learn') && quizSteps(p).some(s => s.t === 'say'))) await ensureMic();
  if (parts.length > 1) { await showPlan(tok, -1); if (!alive(tok)) return; }
  for (let i = 0; i < parts.length; i++) {
    if (!alive(tok)) return;
    if (i > 0) { await showPlan(tok, i); if (!alive(tok)) return; }
    L.partI = i;
    const p = parts[i];
    setKind(kindOf(p));
    if (p.type === 'frame') { await runFrame(p, tok, i === parts.length - 1); if (alive(tok)) stepDone(); }
    else if (p.type === 'shelf') { await runShelf(p, tok); if (alive(tok)) stepDone(); }
    else await runQuiz(p, tok);
    if (!alive(tok)) return;
    A.sfx.pop();
    await wait(200);
  }
  finishLesson(tok);
}
async function runQuiz(p, tok) {
  setMode('quiz'); L.learn = p.type === 'learn';
  L.queue = quizSteps(p); L.total = L.queue.length; L.done = 0; L.review = false;
  if (p.node === 'chest') { A.sfx.chest(); await A.say('t:chest'); }
  while (L.queue.length) {
    if (!alive(tok)) return;
    const st = L.queue.shift(); L.cur = st;
    if (st.again && !L.review) { L.review = true; await A.say('t:review'); if (!alive(tok)) return; }
    L.stepN++; restPose = 'stand'; tata('stand');
    const r = await Promise.race([STEPS[st.t](st, tok), new Promise(ok => { L.jumpTo = () => ok({ ok: true, skipped: true, jumped: true }); })]);
    L.jumpTo = null;
    if (!alive(tok)) return;
    if (!st.again && !r.skipped) { L.asked++; if (r.ok) L.firstOk++; }
    if (!st.again && r.ok && !r.miss && !r.skipped && !L.learn) { const w = r.w || st.w || st.word; if (w && /^[a-z]+$/i.test(w)) S.good = [...(S.good || []).filter(x => x !== w), w.toLowerCase()].slice(-20); }
    if (r.miss && !st.again && !L.learn) { L.queue.push({ ...st, again: true }); L.total++; L.allTotal++; if (r.w) L.missed.push(r.w); }
    if (st.again && r.ok && r.w) L.missed = L.missed.filter(x => x !== r.w);
    if (r.tried && r.w) L.missed.push(r.w);
    if (!r.hidden && !r.jumped) {
      if (firstOf('tapnext')) A.say('t:next');
      await waitMain(r.next || 'Next', I.next);
      if (!alive(tok)) return;
    }
    A.stopVoice(); hideFb(); L.done++; stepDone();
    area.classList.add('out'); await wait(260); area.classList.remove('out');
  }
}
/** what a part is, for the plan list: icon, name, a short line */
function partInfo(p) {
  if (p.type === 'frame') return p.kind === 'chant' ? { icon: I.mic, tone: 'pink', name: p.label, sub: 'Chant video' } : L.node.kind === 'song' ? { icon: I.note, tone: 'blue', name: p.label, sub: 'Song video' } : { icon: I.play, tone: 'blue', name: p.label, sub: 'Video' };
  if (p.type === 'shelf') return { icon: I.game, tone: 'lav', name: 'Game time', sub: 'Pick a game' };
  const n = quizSteps(p).length;
  if (p.type === 'quiz') return { icon: I.star, tone: 'yel', name: 'Check', sub: `${n} questions · keep your stars` };
  return { icon: I.book, tone: 'mint', name: p.label, sub: `${n} ${n === 1 ? 'activity' : 'activities'}` };
}
/** the plan list: before a stop (i = -1: "Let's start") and between its parts (the last one ticked, the next one lit; goes on by itself) */
function showPlan(tok, i) {
  return new Promise(res => {
    const intro = i < 0, now = Math.max(0, i);
    setMode('quiz'); L.cur = null; setKind(kindOf(null));
    const rows = L.parts.map((p, k) => {
      const f = partInfo(p), st = k < now ? 'done' : k === now ? 'now' : 'later';
      return `<div class="prow ${st} t-${f.tone}" style="--i:${k}"><span class="pi">${f.icon}</span><span class="pt"><b>${f.name}</b><small>${f.sub}</small></span><span class="ps">${st === 'done' ? I.check : st === 'now' ? I.play : k + 1}</span></div>`;
    }).join('');
    const g = STOP_GOALS[L.node.id];
    setStep(intro ? L.node.name : 'Nice work!', `<div class="plan card${intro ? '' : ' mid'}">${rows}</div>${intro && g ? `<p class="plan-goal"><span>${I.parent}For parents</span>${g.goal}</p>` : ''}`, 'col',
      { sub: intro ? `Lesson ${L.lesson.n} · ${L.node.sec || ''}` : `Up next: ${partInfo(L.parts[i]).name}`, main: intro ? "Let's start" : 'Next', noListen: true });
    // demo: on a step's start screen the right-edge Skip tab skips the WHOLE step (user 2026-12-09: the separate purple Skip went away —
    // "우측에 있으니까 보라색 skip은 빼"); inside the step it skips one activity at a time
    if (intro && !L.free) L.jumpTo = () => { L.tok++; hideFb(); skipStop(L.it); };
    tata(intro ? 'stand' : 'cheer');
    if (!intro) { A.sfx.pop(); setTimeout(() => { if (alive(tok)) tata('stand'); }, 1000); }
    let t = null;
    const go = () => { clearTimeout(t); L.jumpTo = null; btnMain.onclick = null; mainReady(false); res(); };
    mainReady(true); onMain(go);
    if (!intro) t = setTimeout(() => { if (alive(tok)) go(); }, 2800);
  });
}
/** For parents: the stop's goal, what the child is doing now and how to help, this activity's words (tap to hear), the stop's parts */
const psheet = $('#psheet');
function stepWords(st) {
  if (!st) return [];
  const w = new Set();
  const add = x => { if (x && /^[a-z]+$/i.test(x)) w.add(x.toLowerCase()); };
  add(st.w); add(st.word); (st.list || []).forEach(add); (st.words || []).forEach(add); (st.items || []).forEach(x => add(typeof x === 'string' ? x : x.w));
  if (st.t === 'listen' || st.t === 'findall') (st.opts || []).forEach(add);
  return [...w].slice(0, 10);
}
function openParent() {
  const Lg = LESSON_GOALS[L.lesson?.n] || {}, g = STOP_GOALS[L.node?.id], mode = lessonEl.dataset.mode;
  const st = mode === 'quiz' ? L.cur : null, tip = st ? ((STEP_TIPS_BY_LESSON[L.lesson?.n] || {})[st.t] || STEP_TIPS[st.t]) : MODE_TIPS[mode === 'quiz' ? 'plan' : mode];
  const words = stepWords(st), sent = st && (st.text || (st.lines || []).map(x => x.text).join('  '));
  const parts = (L.parts || []).map((p, k) => `<li class="${k < L.partI ? 'done' : k === L.partI ? 'now' : ''}">${partInfo(p).name}</li>`).join('');
  $('#psBody').innerHTML = `
    <p class="ps-lesson">Lesson ${L.lesson?.n ?? ''} · ${Lg.title || ''}</p>
    ${g ? `<section><h4>이 칸의 목표</h4><p>${g.goal}</p></section>` : ''}
    ${tip ? `<section><h4>지금 하는 활동</h4><p><b>${tip.what}</b></p></section>` : ''}
    <section class="ps-help"><h4>이렇게 도와주세요</h4>${tip ? `<p>${tip.how}</p>` : ''}${g ? `<p>${g.how}</p>` : ''}</section>
    ${words.length ? `<section><h4>이 활동의 낱말 <small>누르면 소리</small></h4><div class="ps-words">${words.map(w => `<button data-w="${w}">${w === 'sam' ? 'Sam' : w}</button>`).join('')}</div></section>` : ''}
    ${sent ? `<section><h4>문장</h4><p class="ps-sent">${sent}</p></section>` : ''}
    ${L.parts && L.parts.length > 1 ? `<section><h4>이 칸의 순서</h4><ol class="ps-parts">${parts}</ol></section>` : ''}`;
  $('#psBody').querySelectorAll('[data-w]').forEach(b => b.onclick = () => { A.stopVoice(); A.say('w:' + b.dataset.w); });
  psheet.classList.add('on');
}
$('#rtParents').addEventListener('click', () => { A.unlock(); A.sfx.tap(); if (document.body.dataset.screen !== 'shell') { L.tok++; closeFrame(); goHome(); } window.SHELL?.go?.('parents'); });
$('#btnParent').addEventListener('click', () => { A.unlock(); A.sfx.tap(); psheet.classList.contains('on') ? psheet.classList.remove('on') : openParent(); });
$('#psClose').addEventListener('click', () => { A.sfx.tap(); psheet.classList.remove('on'); });
/** a Constella / G-Learning content in the frame; Next (Done on the last part, Back from a game) wakes up after a moment */
const fzFrame = $('#fzFrame'), fzBox = $('#fzBox');
function openFrame(url) {
  fzBox.classList.add('loading');
  fzFrame.onload = () => { if (fzFrame.src !== 'about:blank') fzBox.classList.remove('loading'); };
  fzFrame.src = url;
}
function closeFrame() { fzFrame.src = 'about:blank'; }
const FRAME_TXT = {
  song: ['Sing along!', 'Watch and sing. Then tap Next.'], chant: ["Let's chant!", 'Say the sounds with the video. Then tap Next.'],
  mf: ['Watch and learn', 'Watch the video. Then tap Next.'], learn: ['Watch and learn', 'Watch and say it with the teacher. Then tap Next.'],
  story: ['Story time', 'Listen to the story. Then tap Next.'], review: ['Watch and review', 'Watch it again. Then tap Next.'],
  game: ["Let's play!", 'Play the game. Then tap Back.'],
};
function runFrame(p, tok, last, nextLabel) {
  return new Promise(res => {
    setMode('frame'); hideFb(); sideBtns(null, null);
    const kind = nextLabel === 'Back' && !L.free ? 'game' : (p.kind || L.node?.kind || 'learn');
    const [, how] = FRAME_TXT[kind] || FRAME_TXT.learn;
    const short = t => String(t || '').split(' · ').pop();
    // one title, one line under it: the song's name for songs (its versions are the chips), the part's own name otherwise
    // a song / chant stop keeps its own name as the title (its parts or versions are named under it); a chant inside a lesson uses the part's name
    const own = !L.free && !nextLabel && (L.node.kind === 'song' || L.node.kind === 'chant');
    $('#ltitle').textContent = own ? L.node.name : (L.free ? short(p.label) : (p.label || L.node.name));
    const lab0 = nextLabel || (last ? 'Done' : 'Next'), line = how.replace(/tap (Next|Back)\./, `tap ${lab0}.`);
    $('#lsub').textContent = own && L.node.kind === 'chant' && p.label ? `${short(p.label)} · ${line}` : line; $('#lhelp').textContent = '';
    $('#bubble').classList.add('gone');
    const stopName = $('#lname').textContent; $('#lname').textContent = $('#ltitle').textContent; syncTask();
    if (kind === 'game') setKind('game');
    openFrame(p.url);
    const more = (L.node?.more && L.partI === 0 && !nextLabel) ? [p, ...L.node.more] : null;
    const mEl = $('#fzMore');
    mEl.innerHTML = more ? more.map((m, i) => `<button class="ver${i ? '' : ' on'}" data-i="${i}" style="--i:${i}"><img src="${m.thumb}" alt=""><span>${short(m.label)}</span></button>`).join('') : '';
    mEl.querySelectorAll('.ver').forEach(c => c.onclick = () => {
      A.sfx.tap(); mEl.querySelectorAll('.ver').forEach(x => x.classList.toggle('on', x === c));
      const m = more[+c.dataset.i]; openFrame(m.url);
    });
    const lab = nextLabel || (last ? 'Done' : 'Next');
    mainBtn(lab, lab === 'Back' ? I.back : lab === 'Done' ? I.check : I.next, false);
    clearTimeout(runFrame.t);
    runFrame.t = setTimeout(() => { if (alive(tok)) mainReady(true); }, 2500);
    onMain(() => { btnMain.onclick = null; mainReady(false); closeFrame(); $('#lname').textContent = stopName; res(); });
  });
}
/** pick games: each opens in the frame; back on the shelf it gets a check; Done once one has been played */
function runShelf(p, tok) {
  return new Promise(res => {
    const played = new Set();
    const draw = (justI) => {
      setMode('shelf'); hideFb(); sideBtns(null, null); $('#bubble').classList.add('gone');
      setKind('game'); $('#ltitle').textContent = 'Pick a game!'; $('#lsub').textContent = played.size ? 'Play another one, or tap Done.' : 'Play one game. Then tap Done.'; syncTask();
      $('#lhelp').textContent = '';
      $('#shelfGrid').innerHTML = p.items.map((g, i) => `<button class="gcard2${played.has(i) ? ' played' : ''}${justI === i ? ' just' : ''}" data-i="${i}" style="--i:${i}"><span class="gimg"><img src="${g.thumb}" alt="" draggable="false"></span><b>${g.label}</b></button>`).join('');
      $('#shelfGrid').querySelectorAll('.gcard2').forEach(c => c.onclick = async () => {
        A.sfx.tap(); const i = +c.dataset.i, g = p.items[i];
        await runFrame(g, tok, false, 'Back');
        if (!alive(tok)) return;
        played.add(i); draw(i); A.sfx.good();
        const just = $('#shelfGrid').querySelector('.gcard2.just'); if (just) confetti(just, 16);
      });
      mainBtn('Done', I.check, played.size > 0);
      onMain(() => { btnMain.onclick = null; mainReady(false); res(); });
    };
    draw();
  });
}
$('#btnExit').addEventListener('click', () => { A.sfx.tap(); A.stopVoice(); closeFrame(); L.tok++; hideFb(); fadeTo(async () => goHome()); });
const SHELL = window.SHELL || null;
function goHome(opts = {}) {
  if (SHELL) { if (H) H.active = false; setActive(null); document.getElementById('gl').style.visibility = 'hidden'; scr('shell'); SHELL.show(opts); setTimeout(() => { maybeArrival(API); setTimeout(() => maybeRewards(API), 300); }, 700); return; }
  openHome(opts);
}
/** free play (Songs / Games): one content in the frame, Back to where it came from; counted for the Me tab */
async function playItem(item, kind = 'song') {
  const tok = ++L.tok;
  Object.assign(L, { it: null, node: { name: item.group || (kind === 'game' ? 'Game' : 'Song'), kind: kind === 'game' ? 'game' : 'song', more: null }, parts: [item], partI: 0, free: true });
  await fadeTo(async () => {
    if (H) H.active = false; setActive(null); document.getElementById('gl').style.visibility = 'hidden';
    scr('lesson'); lessonEl.classList.add('free'); hideFb(); tata('cheer');
    $('#lname').textContent = L.node.name; $('#gtag').textContent = kind === 'game' ? 'Game time' : 'Song time';
    $('#lcount').textContent = ''; setKind(kind === 'game' ? 'game' : 'song');
    setMode('frame'); fitStages();
  });
  await runFrame(item, tok, false, 'Back');
  if (!alive(tok)) return;
  S.plays = S.plays || {}; S.plays[kind] = (S.plays[kind] || 0) + 1; save();
  lessonEl.classList.remove('free');
  fadeTo(async () => goHome({ from: kind }));
}

// ---------------------------------------------------------------- result
async function finishLesson(tok) {
  const stars = Math.max(1, 3 - L.lost), key = L.it.key;
  S.done[key] = Math.max(S.done[key] || 0, stars);
  const firstToday = !S.days.includes(day());
  if (firstToday) S.days = [...S.days, day()].slice(-30);
  const weak = new Set(S.weak.filter(w => !(L.it.n.review && !L.missed.includes(w))));
  L.missed.forEach(w => weak.add(w));
  S.weak = [...weak].slice(-8);
  save();
  window.PhonicsProgress?.played('phonics-path', { stars, score: L.firstOk, level: (PLAN.lessons[`FP.K.U1L${L.lesson.n}`]?.stops || []).findIndex(n => n.id === L.it.n.id) + 1 });
  scr('result'); fitStages();
  $('#resSub').textContent = `You finished ${L.it.n.name}.`;
  { const g = STOP_GOALS[L.it.n.id], miss = [...new Set(L.missed)].slice(0, 6);
    $('#resParent').innerHTML = g ? `<span class="rp-ic">${I.parent}</span><div><b>For parents · 오늘 배운 것</b><p>${g.goal}</p>${miss.length ? `<p class="rp-miss">다시 볼 낱말: ${miss.map(w => `<button data-w="${w}">${w}</button>`).join('')}</p>` : ''}</div>` : '';
    $('#resParent').querySelectorAll('[data-w]').forEach(b => b.onclick = () => { A.stopVoice(); A.say('w:' + b.dataset.w); }); }
  $('#resWeek').innerHTML = weekHtml(firstToday);
  const ss = $$('#resStars i'); ss.forEach(s => s.className = '');
  const rt = $('#rtata'); tata('cheer', rt);
  A.sfx.clear();
  for (let i = 0; i < 3; i++) {
    await wait(450); if (tok !== L.tok) return;
    ss[i].className = i < stars ? 'on' : 'off';
    if (i < stars) { A.sfx.star(i); confetti(ss[i], 14); }
  }
  if (firstToday) setTimeout(() => { const t = $('#resWeek .stamp'); if (t) { t.classList.add('on'); A.sfx.pop(); } }, 400);
  A.say('t:' + pick(['done', 'done2', 'done3']));   // "잘했어! 우리 다음 학습 해 볼까?" and two more takes (user 2026-12-09)
  L.justKey = key;
  // up next: the stop this one opened — its lock pops open
  const list = items(), states = statesOf(list);
  const nextI = list.findIndex((x, i) => x.kind === 'node' && x.L === L.lesson && states[i] === 'cur');
  L.nextItem = nextI >= 0 ? list[nextI] : null;
  const rn = $('#resNext');
  if (L.nextItem) {
    const n = L.nextItem.n, ic = { song: I.note, chant: I.mic, story: I.book, review: I.star, chest: I.game, game: I.game }[n.kind] || I.book;
    rn.innerHTML = `<span class="pi">${ic}</span><span class="pt"><small>Up next</small><b>${n.name}</b></span><span class="lk">${I.lock}</span>`;
    rn.className = 'res-next'; $('#btnContinue').innerHTML = `<span>Next step</span>${I.next}`;
    setTimeout(() => { if (tok !== L.tok) return; rn.classList.add('open'); rn.querySelector('.lk').innerHTML = I.unlock; A.sfx.good(); confetti(rn, 12); }, 2300);
  } else { rn.className = 'res-next gone'; $('#btnContinue').innerHTML = `<span>All done!</span>${I.check}`; }
}
$('#btnHome').addEventListener('click', () => { A.sfx.tap(); A.stopVoice(); L.tok++; const from = L.fromI; fadeTo(async () => goHome({ just: L.justKey, from, lessonN: L.lesson?.n })); });
$('#btnContinue').addEventListener('click', () => { A.sfx.tap(); A.stopVoice(); if (L.nextItem) { const it = L.nextItem; L.nextItem = null; startLesson(it); } else $('#btnHome').click(); });

// ---------------------------------------------------------------- start
await fontsReady;
/** DEMO: skip a whole stop from its start card (user 2026-12-09: "활동 통으로 skip 할수 있게") — it counts as done (3 stars) and the
    home plays its usual "done → next opens" moment */
const SKIP2 = '<svg viewBox="0 0 24 24"><path d="M5 6l7 6-7 6zM13 6l7 6-7 6z"/></svg>';
function skipStop(it) {
  if (!it || !it.key) return;
  A.unlock(); A.stopVoice(); A.sfx.pop();
  S.done[it.key] = Math.max(S.done[it.key] || 0, 3);
  if (!S.days.includes(day())) S.days = [...S.days, day()].slice(-30);
  save();
  fadeTo(async () => goHome({ just: it.key, lessonN: it.L?.n }));
}
const API = { S, save, items, statesOf, COURSE, PLAN, lessonByN, startLesson, playItem, weekHtml, weekDays, todayIdx, day, I, ICON, A, TATA, skipStop,
  learner, switchLearner: async () => { await runFlow('who'); goHome(); }, signOut: async () => { localStorage.removeItem('pp.auth'); localStorage.removeItem('pp.who'); await runFlow('login'); goHome(); },
  get focusN() { return focusN; }, set focusN(v) { focusN = v; }, openMap: (n) => { focusN = n; fadeTo(async () => openHome({ lessonN: n })); }, goHome };
document.body.classList.add('ready');
// the way in (splash · sign in · who's learning) on a first visit or with ?login
const flowProgress = () => { const l3 = PLAN.lessons['FP.K.U1L3'].stops, d = l3.filter(st => S.done['L3.' + st.id]).length; return { label: `Lesson 3 · ${d} of ${l3.length}`, pct: Math.round(100 * d / l3.length) }; };
const runFlow = (at) => startFlow({ A, fit: fitStages, progress: flowProgress, skin: window.FLOW_SKIN, at });
if (needsStart(qs)) await runFlow(qs.get('at'));
if (SHELL) { document.body.classList.add('has-shell'); SHELL.init(API); goHome(); } else openHome();
if (qs.get('stop')) {
  const it = items().find(x => x.kind === 'node' && x.L.n === focusN && x.n.id === qs.get('stop'));
  if (it) setTimeout(() => startLesson(it), 300);
}
if (qs.get('node')) {
  const it = items().find(x => x.kind === 'node' && x.n.id === qs.get('node') && x.L.open);
  if (it) { if (qs.has('auto')) startLesson(it); else addEventListener('pointerdown', function go() { removeEventListener('pointerdown', go); A.unlock(); startLesson(it); }); }
}
// test hook: tap a stop on the map through the real pointer path
function tapAt(x, y) { const el = document.getElementById('gl'); const o = { clientX: x, clientY: y, bubbles: true, pointerId: 1 }; el.dispatchEvent(new PointerEvent('pointerdown', o)); dispatchEvent(new PointerEvent('pointerup', o)); }
window.PP = { S, L, get H() { return H; }, startLesson, openHome, items, tickers, renderer, tapAt, API, feedback };
// study minutes for the parent report (this device): time on the learning screens, per learner per day, in quarter minutes
setInterval(() => {
  if (document.visibilityState !== 'visible' || document.body.dataset.screen !== 'lesson') return;
  const k = 'pp.time.' + (learner() || { id: 'guest' }).id;
  try { const t = JSON.parse(localStorage.getItem(k) || '{}'), d = day(); t[d] = Math.round(((t[d] || 0) + 0.25) * 100) / 100; localStorage.setItem(k, JSON.stringify(t)); } catch (e) { /* blocked */ }
}, 15000);
