// Concept A — "Today": a calm learning app (refs: the user's Pinterest pins 250372060531421092 + 271271577552730184).
// Bottom tab bar Home · Lessons · Songs · Games · Me. Home = greeting, streak, today's lesson card, explore tiles.
// Lessons = unit list + "Letter of the Day" → a lesson = its Lesson Plan stops as a list grouped by section.
// White cards on warm off-white, pastel tiles, Fluent 3D icons, one teal accent. Motion: page enter + stagger only.
import { letterChar } from '../../../js/letterchar.js';
import { IC, KIND_ICON, KIND_COL, LESSON_THEME, lessons, stats, badges, featured, esc, LOCK, CHECK } from '../../../js/shell-common.js';

const root = document.getElementById('shell');
let api = null, tab = 'home', lessonN = null, songFilter = 'Alphabet Song', lastJust = null;
const TABS = [['home', 'Home', IC('house.png')], ['learn', 'Lessons', IC('books.webp')], ['songs', 'Songs', IC('musical_notes.webp')], ['games', 'Games', IC('video_game.webp')], ['me', 'Me', IC('trophy.png')]];
const go = (t, n) => { api.A.unlock(); api.A.sfx.tap(); tab = t; lessonN = n ?? null; render(); };

window.SHELL = {
  init(a) {
    api = a;
    root.innerHTML = `<div class="a-app"><main class="a-main" id="aMain"></main>
      <nav class="a-tabs">${TABS.map(([id, lab, ic]) => `<button class="a-tab" data-t="${id}"><img src="${ic}" alt=""><span>${lab}</span></button>`).join('')}</nav></div>`;
    root.querySelectorAll('.a-tab').forEach(b => b.onclick = () => go(b.dataset.t));
  },
  show(opts = {}) {
    if (opts.lessonN) { tab = 'lesson'; lessonN = opts.lessonN; lastJust = opts.just || null; }
    render();
  },
  go: (t, n) => go(t, n),
};

function render() {
  const main = root.querySelector('#aMain');
  root.querySelectorAll('.a-tab').forEach(b => b.classList.toggle('on', b.dataset.t === (tab === 'lesson' ? 'learn' : tab)));
  main.innerHTML = ({ home, learn, lesson, songs, games, me })[tab]();
  main.scrollTop = 0;
  main.querySelectorAll('[data-i]').forEach((el, i) => el.style.setProperty('--i', i));
  main.classList.remove('in'); void main.offsetWidth; main.classList.add('in');
  bind(main);
}

// ---------------------------------------------------------------- pages
function home() {
  const s = stats(api), f = featured(api), th = LESSON_THEME[f.n];
  const pct = Math.round(100 * f.done / Math.max(1, f.total));
  return `<section class="a-page">
    <header class="a-hello" data-i>
      <span class="a-ava"><img src="assets/img/chars/tata-stand.webp" alt=""></span>
      <div><h1>Hi, friend! <span class="wave">👋</span></h1><p>Ready to learn something new today?</p></div>
      <div class="a-pills"><span class="a-pill"><img src="${IC('fire.png')}" alt="">${s.streak}</span><span class="a-pill"><img src="${IC('glowing_star.png')}" alt="">${s.stars}</span></div>
    </header>
    <div class="a-row">
      <article class="a-hero" data-i data-go="lesson" data-n="${f.n}" style="--soft:${th.soft};--col:${th.col}">
        <div class="a-hero-txt">
          <span class="a-chip">TODAY'S LESSON</span>
          <h2>Lesson ${f.n} · ${f.up}${f.letter}</h2>
          <p>${f.n === 3 ? 'Blend s · a · m and read “I am Sam.”' : 'Meet the sound /m/ — moon, milk, map.'}</p>
          <div class="a-progrow"><div class="a-prog"><i style="width:${pct}%"></i></div><small>${f.done} / ${f.total}</small></div>
          <button class="a-btn">${f.done ? 'Continue Learning' : 'Start Learning'} <b>→</b></button>
        </div>
        <img class="a-hero-letter" src="${letterChar(f.up)}" alt=""><img class="a-hero-pic" src="assets/words/${th.word}.webp" alt="">
      </article>
      <article class="a-streak" data-i>
        <div class="a-streak-top"><img src="${IC('fire.png')}" alt=""><b>${s.streak}</b><span>day streak<br><small>this week</small></span></div>
        <div class="a-week">${s.week.map((d, i) => `<span class="${api.S.days.includes(d) ? 'on' : ''}${i === api.todayIdx() ? ' today' : ''}"><small>${'MTWTF'[i]}</small><i></i></span>`).join('')}</div>
        <p>${s.streak ? "You're on fire! Keep going." : 'Start today’s first step!'}</p>
      </article>
    </div>
    <h3 class="a-sec" data-i>Let's Explore</h3>
    <div class="a-cats">
      ${[['learn', 'Lessons', 'Sounds & reading', IC('books.webp'), '#e3f6ee'], ['songs', 'Songs', 'Sing along', IC('musical_notes.webp'), '#e5f0ff'],
         ['games', 'Games', 'Play & practice', IC('video_game.webp'), '#efe8ff'], ['me', 'My Stars', `${s.stars} stars`, IC('glowing_star.png'), '#fff3d6']]
         .map(([t, a, b, ic, bg]) => `<button class="a-cat" data-i data-go="${t}" style="--bg:${bg}"><img src="${ic}" alt=""><span><b>${a}</b><small>${b}</small></span><i>›</i></button>`).join('')}
    </div>
  </section>`;
}
function learn() {
  const ls = lessons(api), f = featured(api), th = LESSON_THEME[f.n];
  return `<section class="a-page a-learn">
    <h1 class="a-title" data-i>Unit 1 · Lessons</h1>
    <div class="a-split">
      <article class="a-lotd" data-i style="--soft:${th.soft};--col:${th.col}">
        <span class="a-chip">LETTER OF THE DAY</span>
        <div class="a-lotd-art"><img class="big" src="${letterChar(f.up)}" alt=""><img class="pic" src="assets/words/${th.word}.webp" alt=""></div>
        <div class="a-lotd-foot"><b><span style="color:${th.col}">${f.letter}</span> is for ${th.word}</b><button class="a-play" data-say="${f.letter}|${th.word}" aria-label="Play">▶</button></div>
      </article>
      <div class="a-list">
        ${ls.map(l => {
          const t = LESSON_THEME[l.n], st = !l.open ? 'lock' : l.done === l.total ? 'done' : 'open';
          return `<button class="a-lrow is-${st}" data-i ${l.open ? `data-go="lesson" data-n="${l.n}"` : ''}>
            <span class="a-lletter" style="--col:${t.col};--soft:${t.soft}">${l.up}${l.letter}</span>
            <span class="a-lname"><b>Lesson ${l.n}</b><small>${l.open ? `${l.done} / ${l.total} steps` : 'Coming soon'}</small></span>
            ${l.open ? `<span class="a-lbar"><i style="width:${Math.round(100 * l.done / l.total)}%"></i></span>` : ''}
            <span class="a-lend">${st === 'lock' ? LOCK : st === 'done' ? CHECK : '›'}</span>
          </button>`;
        }).join('')}
      </div>
    </div>
  </section>`;
}
function lesson() {
  const l = lessons(api).find(x => x.n === lessonN), th = LESSON_THEME[l.n];
  let sec = null;
  const rows = l.stops.map((x, i) => {
    const n = x.it.n, head = n.sec !== sec ? (sec = n.sec, `<h4 class="a-stophead" data-i>${esc(n.sec)}</h4>`) : '';
    const right = x.st === 'cur' ? '<span class="a-start">START</span>' : x.st === 'done' ? `<span class="a-stars">${[0, 1, 2].map(k => `<i class="${k < x.stars ? 'on' : ''}"></i>`).join('')}</span>` : `<span class="a-lock">${LOCK}</span>`;
    const parts = (n.parts || []).length;
    return `${head}<button class="a-stop ${x.st}${lastJust === x.it.key ? ' just' : ''}" data-i ${x.st !== 'lock' ? `data-stop="${i}"` : ''}>
      <span class="a-sic" style="--bg:${KIND_COL[n.kind] || '#eee'}"><img src="${KIND_ICON[n.kind] || IC('books.webp')}" alt=""></span>
      <span class="a-sname"><b>${esc(n.name)}</b><small>${parts} ${parts === 1 ? 'part' : 'parts'}${(n.parts || []).some(p => p.type === 'quiz') ? ' · check' : ''}</small></span>${right}</button>`;
  }).join('');
  lastJust = null;
  return `<section class="a-page a-lesson">
    <header class="a-lhead" data-i style="--col:${th.col};--soft:${th.soft}">
      <button class="a-back" data-go="learn" aria-label="Back">←</button>
      <img src="${letterChar(l.up) || ''}" alt="" class="a-lhead-letter">
      <div><h1>Lesson ${l.n} · ${l.up}${l.letter}</h1><p>${l.done} of ${l.total} steps · from the Constella Lesson Plan</p><div class="a-prog"><i style="width:${Math.round(100 * l.done / l.total)}%"></i></div></div>
    </header>
    <div class="a-stops">${rows}</div>
  </section>`;
}
function songs() {
  const c = api.PLAN.catalog;
  const groups = ['Alphabet Song', 'Dance with ABC', 'Letter Chants', 'Lesson Chants'];
  let items;
  if (songFilter === 'Letter Chants') items = c.letterChants.map(x => ({ ...x, letter: x.label.split('-')[0], word: x.label.split('-')[1] }));
  else if (songFilter === 'Lesson Chants') items = c.chants;
  else items = c.songs.filter(x => x.group === songFilter);
  return `<section class="a-page">
    <h1 class="a-title" data-i>Songs & Chants</h1>
    <div class="a-chips" data-i>${groups.map(g => `<button class="a-fchip${g === songFilter ? ' on' : ''}" data-filter="${g}">${g}</button>`).join('')}</div>
    <div class="a-grid ${songFilter === 'Letter Chants' ? 'letters' : ''}">
      ${items.map((x, i) => songFilter === 'Letter Chants'
        ? `<button class="a-abc" data-i data-play="letterChants:${c.letterChants.indexOf(c.letterChants.find(y => y.label === x.label))}" style="--h:${(i * 37) % 360}"><b>${x.letter.toUpperCase()}${x.letter}</b><small>${x.word}</small></button>`
        : `<button class="a-card" data-i data-play="${songFilter === 'Lesson Chants' ? 'chants' : 'songs'}:${(songFilter === 'Lesson Chants' ? c.chants : c.songs).indexOf(x)}"><span class="a-thumb"><img src="${x.thumb}" alt="" loading="lazy"></span><b>${esc(x.label)}</b></button>`).join('')}
    </div>
  </section>`;
}
function games() {
  const c = api.PLAN.catalog;
  const sec = (title, key, list) => `<h3 class="a-sec" data-i>${title}</h3><div class="a-grid">${list.map((x, i) => `<button class="a-card" data-i data-play="${key}:${i}"><span class="a-thumb"><img src="${x.thumb}" alt="" loading="lazy"></span><b>${esc(x.label)}</b></button>`).join('')}</div>`;
  return `<section class="a-page"><h1 class="a-title" data-i>Phonics Games</h1>
    ${sec('Our Phonics Games', 'games', c.games)}${sec('Picture Games', 'pictureGames', c.pictureGames)}${sec('G-Learning', 'glearning', c.glearning)}</section>`;
}
function me() {
  const s = stats(api), b = badges(api);
  return `<section class="a-page a-me">
    <header class="a-hello" data-i><span class="a-ava big"><img src="assets/img/chars/tata-jump.webp" alt=""></span><div><h1>Great job, friend! ✨</h1><p>Keep learning and earn amazing rewards.</p></div></header>
    <div class="a-row">
      <article class="a-streak wide" data-i>
        <div class="a-streak-top"><img src="${IC('fire.png')}" alt=""><b>${s.streak}</b><span>day streak<br><small>this week</small></span></div>
        <div class="a-week">${s.week.map((d, i) => `<span class="${api.S.days.includes(d) ? 'on' : ''}${i === api.todayIdx() ? ' today' : ''}"><small>${'MTWTF'[i]}</small><i></i></span>`).join('')}</div>
      </article>
      <div class="a-stats">${[[IC('glowing_star.png'), 'Stars', s.stars], [IC('books.webp'), 'Steps', s.stops], [IC('musical_notes.webp'), 'Songs', s.songs], [IC('video_game.webp'), 'Games', s.games]]
        .map(([ic, l, v]) => `<div class="a-stat" data-i><img src="${ic}" alt=""><b>${v}</b><small>${l}</small></div>`).join('')}</div>
    </div>
    <h3 class="a-sec" data-i>Badges</h3>
    <div class="a-badges">${b.map(x => `<div class="a-badge${x.on ? ' on' : ''}" data-i><span><img src="${x.icon}" alt=""></span><small>${x.name}</small></div>`).join('')}</div>
  </section>`;
}

// ---------------------------------------------------------------- actions
function bind(main) {
  main.querySelectorAll('[data-go]').forEach(el => el.onclick = () => go(el.dataset.go, el.dataset.n ? +el.dataset.n : null));
  main.querySelectorAll('[data-filter]').forEach(el => el.onclick = () => { api.A.sfx.tap(); songFilter = el.dataset.filter; render(); });
  main.querySelectorAll('[data-play]').forEach(el => el.onclick = () => {
    const [key, i] = el.dataset.play.split(':'), item = api.PLAN.catalog[key][+i];
    api.A.unlock(); api.A.sfx.tap(); api.playItem({ ...item, type: 'frame', group: key === 'songs' ? item.group : key === 'chants' ? 'Lesson Chant' : key === 'letterChants' ? 'Letter Sound Chant' : 'Game' }, /song|chant/i.test(key) ? 'song' : 'game');
  });
  main.querySelectorAll('[data-stop]').forEach(el => el.onclick = () => {
    const l = lessons(api).find(x => x.n === lessonN), x = l.stops[+el.dataset.stop];
    api.A.unlock(); api.A.sfx.tap(); el.classList.add('press'); api.startLesson(x.it);
  });
  main.querySelectorAll('[data-say]').forEach(el => el.onclick = () => { const [ch, w] = el.dataset.say.split('|'); api.A.unlock(); api.A.seq(['s:' + ch, 0.15, 's:' + ch, 0.2, 'w:' + w]); });
  const hero = main.querySelector('.a-hero .a-btn'); if (hero) hero.onclick = (e) => { e.stopPropagation(); go('lesson', +main.querySelector('.a-hero').dataset.n); };
}
