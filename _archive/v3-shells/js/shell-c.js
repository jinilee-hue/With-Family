// Concept C — "Letter Land" (ref: the Kidzoo animation, Pinterest 1141169993049760931). Cream page, white tiles with an
// English label + Korean sub-label, letter friends (flat letters with faces). The motion is the point: the tile's icon flies
// into the next page and becomes its hero; a letter picked from the right-hand column flies to the stage; a lesson is a
// row of big step cards you swipe through with numbered page dots, and finishing one slides you on to the next.
import { IC, KIND_ICON, KIND_COL, lessons, stats, badges, featured, esc, LOCK, CHECK } from '../../../js/shell-common.js';

const root = document.getElementById('shell');
const ABC = 'abcdefghijklmnopqrstuvwxyz';
const HUE = [8, 32, 48, 150, 200, 262, 330, 20, 172, 282, 52, 118, 214, 342, 28, 190, 300, 96, 12, 232, 160, 272, 42, 182, 56, 320];
const LESSON_OF = { m: 1, a: 2, s: 3, t: 4, p: 5 };
const PIC = new Set(['apple', 'ball', 'fish', 'mop', 'sun', 'moon', 'sock', 'map']);
const BACK = '<svg viewBox="0 0 24 24" class="c-ic"><path d="M15 5l-7 7 7 7"/></svg>';
const PLAY = '<svg viewBox="0 0 24 24" class="c-ic fill"><path d="M8 5.5v13l10.5-6.5z"/></svg>';
const NEXT = '<svg viewBox="0 0 24 24" class="c-ic"><path d="M5 12h13M13 6l6 6-6 6"/></svg>';
const AGAIN = '<svg viewBox="0 0 24 24" class="c-ic"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5"/></svg>';
const wait = ms => new Promise(r => setTimeout(r, ms));

let api = null, page = 'home', prev = null, lessonN = 3, pick = 's', songTab = 'Alphabet Song', justKey = null, busy = false;

/** a letter friend: the letter in a round display face with eyes and a smile */
function lf(ch, cls = '') {
  const h = HUE[ABC.indexOf(ch.toLowerCase())] ?? 200;
  return `<span class="c-lf ${cls}" style="--h:${h}" data-fly><span class="c-lt">${ch}</span><svg class="c-face" viewBox="0 0 40 22"><circle cx="11" cy="8" r="5" fill="#fff" stroke="#231d2b" stroke-width="1.2"/><circle cx="29" cy="8" r="5" fill="#fff" stroke="#231d2b" stroke-width="1.2"/><circle cx="12" cy="9" r="2.6" fill="#231d2b"/><circle cx="30" cy="9" r="2.6" fill="#231d2b"/><circle cx="13" cy="7.8" r=".9" fill="#fff"/><circle cx="31" cy="7.8" r=".9" fill="#fff"/><path d="M15 15.5q5 4.6 10 0" stroke="#231d2b" stroke-width="2" fill="none" stroke-linecap="round"/></svg></span>`;
}
const chantOf = ch => { const c = api.PLAN.catalog.letterChants; const i = c.findIndex(x => x.label.startsWith(ch + '-')); return { i, word: i >= 0 ? c[i].label.split('-')[1] : '' }; };

window.SHELL = {
  init(a) {
    api = a;
    root.innerHTML = `<div class="c-app"><main class="c-main" id="cMain"></main></div>`;
  },
  show(opts = {}) {
    if (opts.lessonN && opts.just) { page = 'lesson'; lessonN = opts.lessonN; justKey = opts.just; }
    render();
  },
  go: (p, n) => { if (n) lessonN = n; page = p; render(); },
};

// ---------------------------------------------------------------- render + the flying hero
function render() {
  const main = root.querySelector('#cMain');
  main.className = 'c-main';
  main.innerHTML = PAGES[page]();
  main.querySelectorAll('[data-i]').forEach((el, i) => el.style.setProperty('--i', i));
  void main.offsetWidth; main.classList.add('in');
  bind(main);
  AFTER[page]?.(main);
}
/** go to a page; the element `src` (a tile icon / the page hero) flies to its spot on the new page */
async function nav(to, src, set = () => {}) {
  if (busy) return; busy = true;
  api.A.unlock(); api.A.sfx.tap();
  const main = root.querySelector('#cMain');
  const ghost = src ? lift(src) : null;
  main.classList.add('out'); await wait(200);
  prev = page; set(); page = to; render();
  const tgt = to === 'home' ? main.querySelector(`[data-tile="${prev === 'lesson' ? 'lesson' : prev}"] [data-fly]`) : main.querySelector('[data-hero] [data-fly], [data-hero]');
  if (ghost && tgt) await land(ghost, tgt);
  else ghost?.remove();
  busy = false;
}
function lift(el) {
  const r = el.getBoundingClientRect(), g = el.cloneNode(true);
  Object.assign(g.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: 0, zIndex: 90, pointerEvents: 'none', fontSize: getComputedStyle(el).fontSize });
  g.classList.add('c-ghost'); document.body.appendChild(g); el.style.visibility = 'hidden';
  return g;
}
async function land(g, tgt, ms = 560) {
  tgt.style.visibility = 'hidden';
  const a = g.getBoundingClientRect(), b = tgt.getBoundingClientRect();
  const s = Math.min(b.width / a.width, b.height / a.height);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const mid = `translate(${dx * 0.5}px, ${dy * 0.5 - 40}px) scale(${(1 + s) / 2}) rotate(-8deg)`;
  await g.animate([{ transform: 'none' }, { transform: mid, offset: 0.55 }, { transform: `translate(${dx}px, ${dy}px) scale(${s})` }],
    { duration: ms, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' }).finished;
  tgt.style.visibility = ''; g.remove();
  tgt.classList.remove('landed'); void tgt.offsetWidth; tgt.classList.add('landed');
}

// ---------------------------------------------------------------- pages
const head = (title, desc, hero, extra = '') => `<header class="c-head" data-i>
  <button class="c-back" data-back aria-label="Back">${BACK}</button>
  <span class="c-hic" data-hero>${hero}</span>
  <div class="c-htxt"><h1>${title}</h1><p>${desc}</p></div>${extra}</header>`;

const PAGES = {
  home() {
    const f = featured(api), s = stats(api);
    const T = [
      ['lesson', `Lesson ${f.n} · ${f.up}${f.letter}`, '오늘의 레슨', lf(f.up), `<span class="c-tprog"><i style="width:${Math.round(100 * f.done / f.total)}%"></i></span>`],
      ['letters', 'Letters', '글자 친구', `<img src="${IC('input_latin_uppercase.png')}" alt="" data-fly>`],
      ['songs', 'Songs', '노래', `<img src="${IC('musical_notes.webp')}" alt="" data-fly>`],
      ['chants', 'Chants', '찬트', `<img src="${IC('microphone.png')}" alt="" data-fly>`],
      ['games', 'Games', '게임', `<img src="${IC('video_game.webp')}" alt="" data-fly>`],
      ['stars', 'My Stars', '내 별', `<img src="${IC('glowing_star.png')}" alt="" data-fly>`],
    ];
    return `<section class="c-page c-home">
      <header class="c-hello" data-i>
        <span class="c-ava"><img src="assets/img/chars/tata-stand.webp" alt=""></span>
        <div><small>Hello</small><b>Friend</b></div>
        <div class="c-pills"><span><img src="${IC('fire.png')}" alt="">${s.streak}</span><span><img src="${IC('glowing_star.png')}" alt="">${s.stars}</span></div>
      </header>
      <div class="c-tiles">${T.map(([id, a, b, ic, x = '']) => `<button class="c-tile${id === 'lesson' ? ' today' : ''}" data-i data-tile="${id}"><span class="c-tic">${ic}</span><b>${a}</b><small>(${b})</small>${x}</button>`).join('')}</div>
    </section>`;
  },
  letters() {
    const { i, word } = chantOf(pick), up = pick.toUpperCase(), ln = LESSON_OF[pick], L = ln && api.COURSE.lessons.find(x => x.n === ln);
    const lbtn = !L ? '' : L.open ? `<button class="c-btn or" data-lesson="${ln}">Lesson ${ln} ${NEXT}</button>` : `<span class="c-btn off">${LOCK} Lesson ${ln}</span>`;
    return `<section class="c-page c-letters">
      <div class="c-left">
        ${head('Letters', 'Tap a letter friend and sing its chant!', `<img src="${IC('input_latin_uppercase.png')}" alt="" data-fly>`)}
        <div class="c-stage" id="cStage">
          <div class="c-big" data-big>${lf(up)}${lf(pick, 'lo')}${PIC.has(word) ? `<img class="c-pic" src="assets/words/${word}.webp" alt="">` : ''}</div>
          <p class="c-eq">(${up} = <em>${word.toUpperCase()}</em>)</p>
          <div class="c-acts">${i >= 0 ? `<button class="c-btn" data-chant="${i}">${PLAY} Chant</button>` : ''}${lbtn}</div>
        </div>
      </div>
      <aside class="c-col">${[...ABC].map(ch => `<button class="c-cell${ch === pick ? ' on' : ''}${LESSON_OF[ch] ? ' has' : ''}" data-pick="${ch}">${lf(ch.toUpperCase())}</button>`).join('')}</aside>
    </section>`;
  },
  lesson() {
    const ls = lessons(api), l = ls.find(x => x.n === lessonN);
    const curI = l.stops.findIndex(x => x.st === 'cur');
    const cards = l.stops.map((x, i) => {
      const n = x.it.n, parts = (n.parts || []).length;
      const foot = x.st === 'cur' ? `<button class="c-go" data-stop="${i}">START ${NEXT}</button>`
        : x.st === 'done' ? `<span class="c-stars">${[0, 1, 2].map(k => `<i class="${k < x.stars ? 'on' : ''}"></i>`).join('')}</span><button class="c-again" data-stop="${i}" aria-label="Play again">${AGAIN}</button>`
        : `<span class="c-lock">${LOCK}</span>`;
      return `<article class="c-scard is-${x.st}" data-ci="${i}" style="--bg:${KIND_COL[n.kind] || '#f1ede6'}">
        <span class="c-snum">${i + 1}</span><span class="c-ssec">${esc(n.sec || '')}</span>
        <span class="c-sic"><img src="${KIND_ICON[n.kind] || IC('books.webp')}" alt=""></span>
        <b>${esc(n.name)}</b><small>${parts} ${parts === 1 ? 'part' : 'parts'}${(n.parts || []).some(p => p.type === 'quiz') ? ' · check' : ''}</small>
        <div class="c-sfoot">${foot}</div></article>`;
    }).join('');
    const sw = ls.filter(x => x.open).map(x => `<button class="c-sw${x.n === l.n ? ' on' : ''}" data-switch="${x.n}">${x.up}${x.letter}</button>`).join('');
    return `<section class="c-page c-lesson">
      ${head(`Lesson ${l.n} · ${l.up}${l.letter}`, `${l.done} of ${l.total} steps done`, lf(l.up), `<div class="c-sws">${sw}</div>`)}
      <div class="c-car" id="cCar" data-i data-cur="${curI}">${cards}</div>
      <nav class="c-dots" data-i>${l.stops.map((x, i) => `<button class="c-dot is-${x.st}" data-dot="${i}">${x.st === 'done' ? CHECK : i + 1}</button>`).join('')}</nav>
    </section>`;
  },
  songs() {
    const c = api.PLAN.catalog, tabs = ['Alphabet Song', 'Dance with ABC'];
    const list = c.songs.filter(x => x.group === songTab);
    return `<section class="c-page">
      ${head('Songs', 'Sing and dance along!', `<img src="${IC('musical_notes.webp')}" alt="" data-fly>`, `<div class="c-tabs">${tabs.map(t => `<button class="c-tab${t === songTab ? ' on' : ''}" data-tab="${t}">${t}</button>`).join('')}</div>`)}
      <div class="c-grid">${list.map(x => `<button class="c-card" data-i data-play="songs:${c.songs.indexOf(x)}"><span class="c-thumb"><img src="${x.thumb}" alt="" loading="lazy"><i>${PLAY}</i></span><b>${esc(x.label)}</b></button>`).join('')}</div>
    </section>`;
  },
  chants() {
    const c = api.PLAN.catalog;
    const g = [['Lesson 1 · Mm', c.chants.filter(x => x.label.startsWith('Lesson 1'))], ['Lesson 3 · Ss', c.chants.filter(x => x.label.startsWith('Lesson 3'))]];
    return `<section class="c-page">
      ${head('Chants', 'Say the sounds with the beat!', `<img src="${IC('microphone.png')}" alt="" data-fly>`)}
      ${g.map(([t, list]) => `<h3 class="c-sec" data-i>${t}</h3><div class="c-grid">${list.map(x => `<button class="c-card" data-i data-play="chants:${c.chants.indexOf(x)}"><span class="c-thumb"><img src="${x.thumb}" alt="" loading="lazy"><i>${PLAY}</i></span><b>${esc(x.label.replace(/^Lesson \d · /, ''))}</b></button>`).join('')}</div>`).join('')}
    </section>`;
  },
  games() {
    const c = api.PLAN.catalog;
    const sec = (t, key) => `<h3 class="c-sec" data-i>${t}</h3><div class="c-grid">${c[key].map((x, i) => `<button class="c-card" data-i data-play="${key}:${i}"><span class="c-thumb"><img src="${x.thumb}" alt="" loading="lazy"></span><b>${esc(x.label)}</b></button>`).join('')}</div>`;
    return `<section class="c-page">${head('Games', 'Play with the sounds you learned.', `<img src="${IC('video_game.webp')}" alt="" data-fly>`)}
      ${sec('Phonics Games', 'games')}${sec('Picture Games', 'pictureGames')}${sec('G-Learning', 'glearning')}</section>`;
  },
  stars() {
    const s = stats(api), b = badges(api);
    return `<section class="c-page c-stars-page">
      ${head('My Stars', 'Every step you finish gives you stars.', `<img src="${IC('glowing_star.png')}" alt="" data-fly>`)}
      <div class="c-me">
        <div class="c-bigstat" data-i><b>${s.stars}</b><small>stars</small></div>
        <div class="c-weekc" data-i><h3>This week</h3><div class="c-week">${s.week.map((d, i) => `<span class="${api.S.days.includes(d) ? 'on' : ''}${i === api.todayIdx() ? ' today' : ''}"><i>${api.S.days.includes(d) ? CHECK : ''}</i><small>${['Mon', 'Tue', 'Wed', 'Thu', 'Fri'][i]}</small></span>`).join('')}</div>
          <p>${s.stops} steps · ${s.songs} songs · ${s.games} games</p></div>
      </div>
      <h3 class="c-sec" data-i>Badges</h3>
      <div class="c-badges">${b.map(x => `<div class="c-badge${x.on ? ' on' : ''}" data-i><span><img src="${x.icon}" alt=""></span><small>${x.name}</small></div>`).join('')}</div>
    </section>`;
  },
};

// ---------------------------------------------------------------- after-render: the lesson carousel
const AFTER = {
  lesson(main) {
    const car = main.querySelector('#cCar'), cards = [...car.querySelectorAll('.c-scard')], dots = [...main.querySelectorAll('.c-dot')];
    const center = (i, smooth) => { const c = cards[i]; if (c) car.scrollTo({ left: c.offsetLeft - (car.clientWidth - c.offsetWidth) / 2, behavior: smooth ? 'smooth' : 'instant' }); };
    const mark = () => {
      const mid = car.scrollLeft + car.clientWidth / 2;
      let best = 0, bd = 1e9;
      cards.forEach((c, i) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = i; } });
      cards.forEach((c, i) => c.classList.toggle('mid', i === best));
      dots.forEach((d, i) => d.classList.toggle('on', i === best));
    };
    car.addEventListener('scroll', () => requestAnimationFrame(mark), { passive: true });
    dots.forEach((d, i) => d.onclick = () => { api.A.sfx.tap(); center(i, true); });
    cards.forEach((c, i) => c.addEventListener('click', e => { if (!c.classList.contains('mid') && !e.target.closest('[data-stop]')) center(i, true); }));
    const cur = +car.dataset.cur, ji = justKey ? cards.findIndex((c, i) => lessons(api).find(x => x.n === lessonN).stops[i].it.key === justKey) : -1;
    justKey = null;
    if (ji >= 0) {
      // came back from a finished step: its stars pop in, then the row slides on to the next step, which bounces open
      center(ji); mark(); cards[ji].classList.add('just');
      setTimeout(() => {
        if (cur < 0 || cur === ji) return;
        center(cur, true); api.A.sfx.pop?.();
        setTimeout(() => { cards[cur].classList.add('unlock'); dots[cur]?.classList.add('unlock'); }, 450);
      }, 1300);
    } else { center(Math.max(0, cur)); mark(); }
  },
};

// ---------------------------------------------------------------- actions
function bind(main) {
  main.querySelectorAll('[data-tile]').forEach(el => el.onclick = () => nav(el.dataset.tile, el.querySelector('[data-fly]'), () => { if (el.dataset.tile === 'lesson') lessonN = featured(api).n; }));
  main.querySelectorAll('[data-back]').forEach(el => el.onclick = () => {
    const hero = main.querySelector('[data-hero] [data-fly], [data-hero]');
    if (page === 'lesson' && prev === 'letters') nav('letters', null); else nav('home', hero);
  });
  main.querySelectorAll('[data-pick]').forEach(el => el.onclick = () => pickLetter(el.dataset.pick, el));
  main.querySelectorAll('[data-lesson]').forEach(el => el.onclick = () => { const big = main.querySelector('[data-big] [data-fly]'); nav('lesson', big, () => { lessonN = +el.dataset.lesson; }); });
  main.querySelectorAll('[data-switch]').forEach(el => el.onclick = () => { if (+el.dataset.switch === lessonN) return; api.A.sfx.tap(); lessonN = +el.dataset.switch; render(); });
  main.querySelectorAll('[data-tab]').forEach(el => el.onclick = () => { api.A.sfx.tap(); songTab = el.dataset.tab; render(); });
  main.querySelectorAll('[data-chant]').forEach(el => el.onclick = () => play('letterChants', +el.dataset.chant));
  main.querySelectorAll('[data-play]').forEach(el => el.onclick = () => { const [k, i] = el.dataset.play.split(':'); play(k, +i); });
  main.querySelectorAll('[data-stop]').forEach(el => el.onclick = e => {
    e.stopPropagation();
    const x = lessons(api).find(l => l.n === lessonN).stops[+el.dataset.stop];
    api.A.unlock(); api.A.sfx.tap(); el.closest('.c-scard')?.classList.add('press'); api.startLesson(x.it);
  });
}
function play(key, i) {
  const item = api.PLAN.catalog[key][i];
  api.A.unlock(); api.A.sfx.tap();
  api.playItem({ ...item, type: 'frame', group: key === 'songs' ? item.group : key === 'chants' ? 'Lesson Chant' : key === 'letterChants' ? 'Letter Sound Chant' : 'Game' }, /song|chant/i.test(key) ? 'song' : 'game');
}
/** pick a letter: the old one drops away, the new one flies out of the column onto the stage and says its sound */
async function pickLetter(ch, cell) {
  if (busy || ch === pick) return; busy = true;
  api.A.unlock(); api.A.sfx.pop?.();
  const main = root.querySelector('#cMain'), stage = main.querySelector('#cStage');
  const g = lift(cell.querySelector('[data-fly]')); cell.querySelector('[data-fly]').style.visibility = '';
  stage.classList.add('leave'); await wait(220);
  pick = ch;
  const col = main.querySelector('.c-col'), st = col.scrollTop;
  main.innerHTML = PAGES.letters(); main.classList.add('in', 'quiet'); bind(main);
  main.querySelector('.c-col').scrollTop = st;
  const big = main.querySelector('[data-big] [data-fly]');
  await land(g, big, 520);
  main.classList.remove('quiet');
  busy = false;
  const { word } = chantOf(ch);
  api.A.seq(['s:' + ch, 0.15, 's:' + ch, 0.2, 'w:' + word]);
}
