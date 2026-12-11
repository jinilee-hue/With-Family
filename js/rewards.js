// Rewards (user 2026-12-10: "별을 받고 하면 쓸때가 있어야하잖아?" → 1안 낱말 스티커북 + 2안 가족 약속, D concept first).
// Stars never go down (a 5-year-old reads "spent" as "lost"): every 10 stars earned opens one sticker pack, and a family promise
// fills from the stars earned after the parent made it.
//   rewardsInit(api, opts)     turn rewards on for this concept (+ demo promise with ?demo)
//   mountRewards(root, api)    child hub into every [data-rw]: family promise card · sticker pack · sticker book (one page per open lesson)
//   mountPromiseParent(root, api)  the parent's "가족 약속" setting into every [data-rwp] (Korean)
//   rewardState(api)           { packs, promise: { text, got, goal, pct, reached } | null } for a learner chip ring / dot
//   maybeRewards(api)          after a stop: the promise-reached screen (once), else "new sticker pack" (only for packs earned this session)
// Stickers = the lesson's picture words (assets/words), tap = the word's voice. Storage on this device:
// 'pp.stk.<learner>' [{ w, n, at }] · 'pp.promise.<learner>' { text, goal, base, at, shown } | { off: 1 } · 'pp.promise.hist.<learner>'.
// Child text English, parent text Korean; no emoji — line icons, rounded stars, company word art.
import { LESSON_GOALS } from './goals.js';
import { lessons, stats, esc } from './shell-common.js';

const PER_PACK = 10;
// picture words that have art in assets/words
const ART = new Set('ant apple ax bag ball bat bed bite bone bowl cab can cap cat dance doll egg fan fish fox gate gift goat happy hat heart hop i jam kite lid like log mail man map mask mat match meat mice milk mirror mitt mitten monkey moon mop mouse mouth mug mushroom nose pan pin pot run saw seal see seven sink sip sit slide soap sock soup spoon sun swing ten van wave'.split(' '));

const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } };
const lidOf = api => (api.learner?.() || { id: 'guest' }).id;
const nameOf = api => (api.learner?.() || { name: 'friend' }).name;
const owned = api => get('pp.stk.' + lidOf(api), []);
const promiseOf = api => { const p = get('pp.promise.' + lidOf(api), null); return p && !p.off ? p : null; };
const histOf = api => get('pp.promise.hist.' + lidOf(api), []);

const P = d => `<svg class="rw-ic" viewBox="0 0 24 24">${d}</svg>`;
export const RW = {
  gift: P('<rect x="3.5" y="8" width="17" height="4" rx="1.2"/><path d="M5 12v7.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V12M12 8v12.5"/><path d="M12 8C10.6 5 7 4.4 7 6.5 7 8 9.4 8 12 8zm0 0c1.4-3 5-3.6 5-1.5C17 8 14.6 8 12 8z"/>'),
  sticker: P('<path d="M5.5 3.5h9l5 5v10a2 2 0 0 1-2 2h-12a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2z"/><path d="M14.5 3.5v3a2 2 0 0 0 2 2h3"/><circle cx="9" cy="11" r="1"/><circle cx="14" cy="11" r="1"/><path d="M8.5 14.5c1.7 1.6 4.3 1.6 6 0"/>'),
  heart: P('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'),
  check: P('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  pen: P('<path d="M4 20l4-1 10.5-10.5a2.1 2.1 0 0 0-3-3L5 16z"/>'),
  x: P('<path d="M6 6l12 12M18 6L6 18"/>'),
  book: P('<path d="M4 5.5A2 2 0 0 1 6 3.5h5v16H6a2 2 0 0 0-2 2z"/><path d="M20 5.5a2 2 0 0 0-2-2h-5v16h5a2 2 0 0 1 2 2z"/>'),
  arrow: P('<path d="M5 12h14M13 6l6 6-6 6"/>'),
};
const STAR = (cls = '') => `<svg class="rw-star ${cls}" viewBox="0 0 24 24"><path d="M12 3.2c.4 0 .8.2 1 .6l2.2 4.5 4.9.7c.9.1 1.3 1.2.6 1.9l-3.6 3.5.9 4.9c.2.9-.8 1.6-1.6 1.2L12 18.2l-4.4 2.3c-.8.4-1.8-.3-1.6-1.2l.9-4.9-3.6-3.5c-.7-.7-.3-1.8.6-1.9l4.9-.7L11 3.8c.2-.4.6-.6 1-.6z"/></svg>`;
const PACK = (big = false) => `<span class="rw-pack${big ? ' big' : ''}"><i class="rw-pk-top"></i><span class="rw-pk-face">${STAR()}<b>STICKERS</b></span><i class="rw-pk-shine"></i></span>`;

let ON = false, OPTS = {}, sessionEarned = null;
const tap = api => { api.A?.unlock?.(); api.A?.sfx?.tap?.(); };

// ---------------------------------------------------------------- data
/** every open lesson's sticker page: its picture words */
function pages(api) {
  return lessons(api).filter(l => l.open).map(l => ({ n: l.n, glyph: l.up + l.letter, words: (LESSON_GOALS[l.n]?.words || []).filter(w => ART.has(w)) }))
    .filter(p => p.words.length);
}
function earned(api) { return Math.floor(stats(api).stars / PER_PACK); }
function packsLeft(api) {
  const all = pages(api).reduce((a, p) => a + p.words.length, 0), have = owned(api).length;
  return Math.max(0, Math.min(earned(api) - have, all - have));
}
function promiseNow(api) {
  const p = promiseOf(api); if (!p) return null;
  const got = Math.max(0, Math.min(p.goal, stats(api).stars - p.base));
  return { ...p, got, pct: Math.round(100 * got / p.goal), reached: got >= p.goal };
}
export function rewardState(api) { return ON ? { packs: packsLeft(api), promise: promiseNow(api) } : { packs: 0, promise: null }; }

/** a sticker the child doesn't have yet: the focus lesson's page first, then the other open lessons */
function nextSticker(api) {
  const have = new Set(owned(api).map(s => s.n + ':' + s.w)), ps = pages(api), focus = api.focusN || 3;
  const order = [...ps.filter(p => p.n === focus), ...ps.filter(p => p.n !== focus)];
  for (const p of order) { const miss = p.words.filter(w => !have.has(p.n + ':' + w)); if (miss.length) return { n: p.n, w: miss[Math.floor(Math.random() * miss.length)] }; }
  return null;
}

// ---------------------------------------------------------------- turn on
export function rewardsInit(api, opts = {}) {
  ON = true; OPTS = opts;
  if (!document.querySelector('link[href^="css/rewards.css"]')) {   // only concepts that turn rewards on load the styles
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'css/rewards.css'; document.head.appendChild(l);
  }
  if (sessionEarned === null) sessionEarned = earned(api);
  // ?demo: a promise already under way, so the hub, the learner chip ring and the parent setting show something
  if (new URLSearchParams(location.search).has('demo') && localStorage.getItem('pp.promise.' + lidOf(api)) === null) {
    put('pp.promise.' + lidOf(api), { text: '놀이터 가기', goal: 20, base: stats(api).stars - 12, at: Date.now() - 3 * 864e5, shown: false, demo: true });
  }
  if (new URLSearchParams(location.search).has('demo') && localStorage.getItem('pp.stk.' + lidOf(api)) === null) {
    const focus = api.focusN || 3, words = pages(api).filter(p => p.n < focus).flatMap(p => p.words.map(w => ({ w, n: p.n })));
    put('pp.stk.' + lidOf(api), words.slice(0, Math.max(0, earned(api) - 1)).map((s, i) => ({ ...s, at: Date.now() - (words.length - i) * 864e5 })));
  }
}
const changed = api => { document.querySelectorAll('[data-rw]').forEach(el => drawHub(el, api)); OPTS.onChange?.(); };

// ---------------------------------------------------------------- the child's hub
export function mountRewards(root, api) { root.querySelectorAll('[data-rw]').forEach(el => drawHub(el, api)); }
let pageSel = null;
function drawHub(el, api) {
  const ps = pages(api), have = owned(api), hs = new Set(have.map(s => s.n + ':' + s.w)), left = packsLeft(api), pr = promiseNow(api);
  const total = ps.reduce((a, p) => a + p.words.length, 0), stars = stats(api).stars;
  if (!ps.some(p => p.n === pageSel)) pageSel = (ps.find(p => p.n === (api.focusN || 3)) || ps[ps.length - 1] || {}).n;
  const pg = ps.find(p => p.n === pageSel), lastW = have[have.length - 1];
  const toNext = PER_PACK - (stars % PER_PACK);
  const promise = pr
    ? `<article class="rw-card rw-prom${pr.reached ? ' done' : ''}"><header>${RW.heart}<h3>Our promise</h3>${pr.reached ? `<span class="rw-done">${RW.check}Done!</span>` : ''}</header>
        <p class="rw-ptext">${esc(pr.text)}</p>
        <div class="rw-gauge" role="img" aria-label="${pr.got} of ${pr.goal} stars"><i style="width:${Math.max(4, pr.pct)}%"></i></div>
        <div class="rw-pfoot"><span>${STAR()}<b>${pr.got}</b> / ${pr.goal}</span>${pr.reached ? `<button class="rw-btn" data-rw-show>${RW.heart}Show Mom and Dad!</button>` : `<small>${pr.goal - pr.got} more stars!</small>`}</div></article>`
    : `<article class="rw-card rw-prom none"><header>${RW.heart}<h3>Family promise</h3></header>
        <p class="rw-none">Ask Mom or Dad to make a promise with you!</p><small class="rw-ko">부모님: 부모 › 가족 약속에서 정해요</small></article>`;
  const pack = left
    ? `<button class="rw-card rw-packcard ready" data-rw-open>${PACK()}<span><b>Open a sticker pack!</b><small>${left > 1 ? `${left} packs waiting` : '1 pack waiting'}</small></span><em>${left}</em></button>`
    : `<article class="rw-card rw-packcard">${PACK()}<span><b>Next sticker pack</b><small>${have.length >= total ? 'You have every sticker!' : `${toNext} more ${toNext === 1 ? 'star' : 'stars'}`}</small>
        ${have.length >= total ? '' : `<span class="rw-mini"><i style="width:${Math.round(100 * (PER_PACK - toNext) / PER_PACK)}%"></i></span>`}</span></article>`;
  el.innerHTML = `<div class="rw-root">
    <div class="rw-two">${promise}${pack}</div>
    <article class="rw-card rw-book"><header>${RW.book}<h3>Sticker Book</h3><span class="rw-cnt">${have.length} / ${total}</span></header>
      <nav class="rw-pages">${ps.map(p => { const c = p.words.filter(w => hs.has(p.n + ':' + w)).length, full = c === p.words.length;
        return `<button class="rw-pg${p.n === pageSel ? ' on' : ''}${full ? ' full' : ''}" data-rw-page="${p.n}"><b>${esc(p.glyph)}</b><small>Lesson ${p.n}</small><em>${full ? RW.check : `${c}/${p.words.length}`}</em></button>`; }).join('')}</nav>
      ${pg ? `<div class="rw-grid${pg.words.every(w => hs.has(pg.n + ':' + w)) ? ' full' : ''}">${pg.words.map((w, i) => hs.has(pg.n + ':' + w)
        ? `<button class="rw-stk${lastW && lastW.n === pg.n && lastW.w === w && el.dataset.fresh === w ? ' fresh' : ''}" data-rw-say="${w}" style="--r:${[-4, 3, -2, 5, -3, 2, -5, 4][i % 8]}deg"><img src="assets/words/${w}.webp" alt=""><b>${w}</b></button>`
        : `<span class="rw-slot"><i>?</i></span>`).join('')}</div>` : ''}
    </article></div>`;
  delete el.dataset.fresh;
  const nav = el.querySelector('.rw-pages'), on = nav?.querySelector('.rw-pg.on');   // keep the open page's tab in view on narrow screens
  if (nav && on && on.offsetLeft + on.offsetWidth > nav.clientWidth) nav.scrollLeft = on.offsetLeft - 8;
  el.querySelectorAll('[data-rw-page]').forEach(b => b.onclick = () => { tap(api); pageSel = +b.dataset.rwPage; drawHub(el, api); });
  el.querySelectorAll('[data-rw-say]').forEach(b => b.onclick = () => { api.A?.unlock?.(); api.A?.stopVoice?.(); b.classList.remove('wig'); void b.offsetWidth; b.classList.add('wig'); api.A?.say?.('w:' + b.dataset.rwSay); });
  el.querySelector('[data-rw-open]')?.addEventListener('click', () => { tap(api); openPack(api); });
  el.querySelector('[data-rw-show]')?.addEventListener('click', () => { tap(api); promiseDone(api, true); });
}

// ---------------------------------------------------------------- overlays
function overlay(cls, html) {
  const ov = document.createElement('div'); ov.className = 'rw-ov ' + cls; ov.innerHTML = html;
  document.body.appendChild(ov); requestAnimationFrame(() => ov.classList.add('in'));
  return ov;
}
const closeOv = (ov, then) => { ov.classList.remove('in'); setTimeout(() => { ov.remove(); then?.(); }, 220); };

/** the pack: tap → it tears open → a new sticker pops out and says its word */
function openPack(api, ov0) {
  const s = nextSticker(api); if (!s || !packsLeft(api)) return;
  const ov = ov0 || overlay('rw-open', '');
  ov.innerHTML = `<div class="rw-stage"><button class="rw-tear" data-tear aria-label="Open the pack">${PACK(true)}</button><p class="rw-hint">Tap to open!</p></div>`;
  ov.querySelector('[data-tear]').onclick = () => {
    api.A?.unlock?.(); api.A?.sfx?.pop?.();
    const list = owned(api); list.push({ w: s.w, n: s.n, at: Date.now() }); put('pp.stk.' + lidOf(api), list);   // saved before the show
    const stage = ov.querySelector('.rw-stage'); stage.classList.add('torn');
    setTimeout(() => {
      const more = packsLeft(api);
      stage.innerHTML = `<div class="rw-burst">${Array.from({ length: 12 }, (_, i) => `<i style="--a:${i * 30}deg;--d:${i % 3}"></i>`).join('')}</div>
        <div class="rw-new"><span class="rw-tag">${RW.sticker}New sticker!</span><button class="rw-bigstk" data-again><img src="assets/words/${s.w}.webp" alt=""></button><b>${s.w}</b><small>Lesson ${s.n}</small></div>
        <div class="rw-acts">${more ? `<button class="rw-btn ghost" data-more>${PACK()}Open another (${more})</button>` : ''}<button class="rw-btn" data-put>${RW.book}Put it in my book</button></div>`;
      api.A?.sfx?.good?.(); setTimeout(() => api.A?.say?.('w:' + s.w), 350);
      stage.querySelector('[data-again]').onclick = () => { api.A?.stopVoice?.(); api.A?.say?.('w:' + s.w); };
      stage.querySelector('[data-put]').onclick = () => { tap(api); pageSel = s.n; document.querySelectorAll('[data-rw]').forEach(e => { e.dataset.fresh = s.w; }); closeOv(ov, () => changed(api)); };
      stage.querySelector('[data-more]')?.addEventListener('click', () => { tap(api); openPack(api, ov); });
    }, 520);
  };
  ov.onclick = e => { if (e.target === ov) closeOv(ov, () => changed(api)); };
}

/** the promise is reached: one screen for the child to show the parents */
function promiseDone(api, again = false) {
  const pr = promiseNow(api); if (!pr) return;
  const img = OPTS.hero?.() || 'assets/img/chars/tata-jump.webp';
  const ov = overlay('rw-prom-ov', `<div class="rw-celebrate"><img class="rw-hero" src="${img}" alt="">
    <span class="rw-tag">${RW.heart}Family promise</span><h2>You did it, ${esc(nameOf(api))}!</h2>
    <div class="rw-ribbon">${STAR()}<b>${esc(pr.text)}</b>${STAR()}</div>
    <p>${pr.goal} stars · Show Mom and Dad!</p>
    <button class="rw-btn big" data-ok>${RW.check}OK!</button></div>`);
  api.A?.sfx?.star?.(0); setTimeout(() => api.A?.say?.('t:promise'), 300);
  ov.querySelector('[data-ok]').onclick = () => { tap(api); if (!again) put('pp.promise.' + lidOf(api), { ...promiseOf(api), shown: true }); closeOv(ov, () => changed(api)); };
}

/** "You have a new sticker pack!" — only for packs earned since the app opened (not on every load) */
function newPack(api) {
  const ov = overlay('rw-open', `<div class="rw-stage"><div class="rw-notice">${PACK(true)}<h2>You have a new sticker pack!</h2>
    <div class="rw-acts"><button class="rw-btn ghost" data-later>Later</button><button class="rw-btn" data-go>${RW.gift}Open it!</button></div></div></div>`);
  setTimeout(() => api.A?.say?.('t:pack'), 300);
  ov.querySelector('[data-later]').onclick = () => { tap(api); closeOv(ov, () => changed(api)); };
  ov.querySelector('[data-go]').onclick = () => { tap(api); openPack(api, ov); };
}
let showing = false;
export function maybeRewards(api) {
  if (!ON || showing || document.body.dataset.screen !== 'shell' || document.querySelector('.rp-arrive-ov, .rw-ov')) return;
  const pr = promiseNow(api), e = earned(api);
  if (pr && pr.reached && !pr.shown) { showing = true; promiseDone(api); setTimeout(() => { showing = false; }, 600); return; }
  if (e > sessionEarned && packsLeft(api)) { sessionEarned = e; showing = true; newPack(api); setTimeout(() => { showing = false; }, 600); }
}

// ---------------------------------------------------------------- the parent's setting (Korean)
const IDEAS = ['놀이터 가기', '좋아하는 간식', '그림책 같이 읽기', '공원 산책', '주말에 영화 보기'];
const GOALS = [10, 20, 30, 50];
const dayK = t => { const d = new Date(t); return `${d.getMonth() + 1}월 ${d.getDate()}일`; };
export function mountPromiseParent(root, api, opts = {}) {
  root.querySelectorAll('[data-rwp]').forEach(el => {
    let edit = false, draft = null;
    const draw = () => {
      const pr = promiseNow(api), hist = histOf(api), lid = lidOf(api), who = nameOf(api);
      if (!draft) draft = { text: pr?.text || '', goal: pr?.goal || 20 };
      const form = `<div class="rwp-form">
          <h5>무엇을 약속할까요?</h5>
          <div class="rwp-chips">${IDEAS.map(t => `<button class="rwp-chip${draft.text === t ? ' on' : ''}" data-idea="${esc(t)}">${esc(t)}</button>`).join('')}</div>
          <input class="rwp-in" maxlength="20" placeholder="직접 쓰기 (20자까지)" value="${esc(IDEAS.includes(draft.text) ? '' : draft.text)}">
          <h5>별을 몇 개 모으면 지킬까요?</h5>
          <div class="rwp-chips">${GOALS.map(g => `<button class="rwp-chip goal${draft.goal === g ? ' on' : ''}" data-goal="${g}">${STAR()}${g}개</button>`).join('')}</div>
          <p class="rwp-hint">하루 3~4칸을 하면 별을 보통 9~12개 모아요. 처음엔 20개를 권해요.</p>
          <div class="rwp-acts">${pr ? '<button class="rwp-btn ghost" data-cancel>취소</button>' : ''}<button class="rwp-btn" data-save${draft.text.trim() ? '' : ' disabled'}>${RW.check}약속 정하기</button></div></div>`;
      const cur = pr && !edit ? `<div class="rwp-cur${pr.reached ? ' done' : ''}">
          <div class="rwp-ct"><small>${dayK(pr.at)}에 정한 약속</small><b>${esc(pr.text)}</b></div>
          <div class="rwp-gauge"><i style="width:${Math.max(3, pr.pct)}%"></i></div>
          <p class="rwp-st">${STAR()}<b>${pr.got}</b> / ${pr.goal}개 · ${pr.reached ? `<em>다 모았어요! ${esc(who)}와 약속을 지켜 주세요.</em>` : `앞으로 ${pr.goal - pr.got}개`}</p>
          <div class="rwp-acts">${pr.reached ? `<button class="rwp-btn" data-kept>${RW.heart}약속 지켰어요</button>` : ''}<button class="rwp-btn ghost" data-edit>${RW.pen}바꾸기</button><button class="rwp-btn ghost" data-del>${RW.x}지우기</button></div></div>` : '';
      el.innerHTML = `<section class="rwp${opts.dark ? ' dark' : ''}"><div class="rwp-box">
        <h4>${RW.heart}가족 약속</h4>
        <p class="rwp-sub">아이와 별 목표와 보상을 정해요. 약속을 정한 뒤 모은 별로 게이지가 차고, 다 차면 아이 화면에 "엄마 아빠한테 보여 줘" 화면이 떠요.</p>
        ${cur || form}
        ${hist.length ? `<h5 class="rwp-hh">지킨 약속</h5><ul class="rwp-hist">${hist.slice(0, 5).map(h => `<li><span>${dayK(h.at)}</span><b>${esc(h.text)}</b><em>${STAR()}${h.goal}</em></li>`).join('')}</ul>` : ''}
        <p class="rwp-note">스티커는 별 ${PER_PACK}개마다 한 팩씩 열려요(레슨에서 배운 낱말 그림). 별은 써도 줄지 않아요. 이 기기에만 저장돼요.</p></div></section>`;
      const $ = s => el.querySelector(s);
      el.querySelectorAll('[data-idea]').forEach(b => b.onclick = () => { opts.tap?.(); draft.text = b.dataset.idea; draw(); });
      el.querySelectorAll('[data-goal]').forEach(b => b.onclick = () => { opts.tap?.(); draft.goal = +b.dataset.goal; draw(); });
      const inp = $('.rwp-in'); if (inp) inp.oninput = () => { draft.text = inp.value; el.querySelectorAll('[data-idea]').forEach(b => b.classList.remove('on')); $('[data-save]').disabled = !inp.value.trim(); };
      $('[data-save]')?.addEventListener('click', () => {
        opts.tap?.(); const text = draft.text.trim().slice(0, 20); if (!text) return;
        const old = promiseOf(api);
        put('pp.promise.' + lid, edit && old ? { ...old, text, goal: draft.goal, shown: false } : { text, goal: draft.goal, base: stats(api).stars, at: Date.now(), shown: false });
        edit = false; draft = null; draw(); changed(api);
      });
      $('[data-cancel]')?.addEventListener('click', () => { opts.tap?.(); edit = false; draft = null; draw(); });
      $('[data-edit]')?.addEventListener('click', () => { opts.tap?.(); edit = true; draft = null; draw(); });
      $('[data-del]')?.addEventListener('click', () => { opts.tap?.(); put('pp.promise.' + lid, { off: 1 }); draft = null; draw(); changed(api); });
      $('[data-kept]')?.addEventListener('click', () => {
        opts.tap?.(); const p = promiseNow(api);
        put('pp.promise.hist.' + lid, [{ text: p.text, goal: p.goal, at: Date.now() }, ...histOf(api)].slice(0, 20));
        put('pp.promise.' + lid, { off: 1 }); draft = null; draw(); changed(api);
      });
    };
    draw();
  });
}
