// The way in (user 2026-12-08: "로그인화면과 이런것도 아예 싹 다시 만들어"): splash → sign in (POLY parent account or a class
// code) → who's learning (learner cards, add a learner) → loading → the app. Same look as the learning screens (css/learn.css).
// A prototype: nothing is checked against a server and nothing leaves the device — the password is never stored; the parent
// ID and the learners' names live in this browser's localStorage only.
import { GUIDE_SLIDES, DAY_FLOW } from './guide.js';
const AUTH = 'pp.auth', LEARNERS = 'pp.learners', WHO = 'pp.who', GUIDED = 'pp.guided';
const BUDDY = { tata: { name: 'Tata', img: 'assets/img/chars/tata.webp', bg: '#ffe6d3' }, bobo: { name: 'Bobo', img: 'assets/img/chars/bobo.webp', bg: '#dde9ff' }, nunu: { name: 'Nunu', img: 'assets/img/chars/nunu.webp', bg: '#fff1c2' } };
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } };
const wait = ms => new Promise(r => setTimeout(r, ms));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** show the way in on a first visit (no learner picked yet), or always with ?login; test / demo links skip it */
export const FLOW_SCREENS = ['splash', 'login', 'who', 'add', 'guide', 'load'];
export function needsStart(qs) {
  const at = qs.get('at');
  if (at) return FLOW_SCREENS.includes(at);
  if (qs.has('login')) return true;
  if (['demo', 'reset', 'node', 'nohint', 'fake', 'lesson', 'stop'].some(k => qs.has(k))) return false;
  return !get(WHO, null);
}
export const learner = () => { const id = get(WHO, null); return get(LEARNERS, []).find(l => l.id === id) || null; };

const IC = {
  user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.2-3.6 4-5.4 7.5-5.4s6.3 1.8 7.5 5.4"/></svg>',
  lock: '<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>',
  eye: '<svg viewBox="0 0 24 24"><path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  key: '<svg viewBox="0 0 24 24"><circle cx="8" cy="12" r="3.6"/><path d="M11.6 12H21M17.5 12v3.2M20 12v2.4"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M19 12H6M11 6l-6 6 6 6"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  out: '<svg viewBox="0 0 24 24"><path d="M14 4h4.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14"/><path d="M10 8l-4 4 4 4M6 12h10"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 1 1.5 1.5z"/></svg>',
  mic: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="M12.79 4.95 L14.06 7.90 Q14.65 9.26 16.11 9.39 L19.32 9.69 Q21.32 9.87 19.81 11.20 L17.39 13.32 Q16.28 14.29 16.61 15.73 L17.32 18.87 Q17.76 20.83 16.03 19.80 L13.27 18.15 Q12.00 17.40 10.73 18.15 L7.97 19.80 Q6.24 20.83 6.68 18.87 L7.39 15.73 Q7.72 14.29 6.61 13.32 L4.19 11.20 Q2.68 9.87 4.68 9.69 L7.89 9.39 Q9.35 9.26 9.94 7.90 L11.21 4.95 Q12.00 3.10 12.79 4.95Z"/></svg>',
  game: '<svg viewBox="0 0 24 24"><path d="M7 8h10a4 4 0 0 1 3.9 4.9l-.9 3.6a2.3 2.3 0 0 1-4 .8L14.6 16H9.4L8 17.3a2.3 2.3 0 0 1-4-.8l-.9-3.6A4 4 0 0 1 7 8z"/><path d="M8 11v3M6.5 12.5h3"/></svg>',
  parent: '<svg viewBox="0 0 24 24"><circle cx="8.5" cy="7" r="3"/><circle cx="16.5" cy="10" r="2.3"/><path d="M3 19.5c.6-3.5 2.8-5.5 5.5-5.5s4.9 2 5.5 5.5M13.5 19.5c.3-2.4 1.5-3.8 3-3.8s2.7 1.4 3 3.8"/></svg>',
};
const LOGO = '<div class="logo"><span class="lm"><img src="assets/img/chars/tata.webp" alt=""></span><b>With <em>Family</em></b></div>';

/** skin (a concept page's window.FLOW_SKIN) may bring its own logo / splash / login markup (same element ids); at = first screen */
/** a small picture for each start-guide page, made of the app's own pieces */
function guideVis(k) {
  if (k === 'lesson') return `<div class="gv-path">${Array.from({ length: 18 }, (_, i) => `<i class="${i < 4 ? 'done' : i === 4 ? 'now' : ''}">${i < 4 ? IC.check : i + 1}</i>`).join('')}</div><img class="gv-pic" src="assets/context/p1.webp" alt="">`;
  if (k === 'flow') return `<div class="gv-flow">${DAY_FLOW.map((f, i) => `${i ? '<span class="ar">' + IC.next + '</span>' : ''}<span class="nd n-${f.k}"><b>${IC[f.icon]}</b><em>${f.t}</em><small>${f.d}</small></span>`).join('')}</div>`;
  if (k === 'help') return `<div class="gv-help"><span class="pill">${IC.parent}For parents</span><div class="sheet"><small>이 칸의 목표</small><b>소리 잇기: S+a+m → Sam</b><small>이렇게 도와주세요</small><p>/s/…/a/…/m/ 천천히, 점점 빨리 "Sam!"</p><div class="w"><span>sun</span><span>sock</span><span>Sam</span></div></div><img src="assets/img/chars/tata-book.webp" alt=""></div>`;
  return `<div class="gv-more"><img src="assets/thumbs/94448989bc17.webp" alt=""><img src="assets/img/chars/tata-jump.webp" alt="" class="t"><span class="pill">${IC.parent}학부모 화면 · 진행 확인</span></div>`;
}
function splashHtml(LOGO) {
  return `    <div class="fs splash" data-s="splash">
      <div class="sp-art"><span class="blob"></span><img src="assets/img/chars/classmate-group.webp" alt=""></div>
      <div class="sp-txt">${LOGO}
        <p class="tag">Learn sounds. Read words. Have fun!</p>
        <div class="sp-load"><i id="spBar"></i></div>
        <button class="primary" id="spGo">Get started ${IC.next}</button>
        <small class="fine">POLY · From Phonics to Reading K</small>
      </div>
    </div>
`;
}
function loginHtml(LOGO) {
  return `    <div class="fs login" data-s="login">
      <div class="lg-art"><span class="blob"></span><img src="assets/img/chars/classmate-group.webp" alt=""><p>Learn with <b>Tata</b>, <b>Bobo</b> and <b>Nunu</b></p></div>
      <form class="lg-form" id="lgForm" autocomplete="off">
        ${LOGO}
        <h1>Welcome!</h1>
        <p class="lsub">Sign in with your POLY parent account.</p>
        <label class="fld"><span>ID</span><span class="inp">${IC.user}<input id="lgId" placeholder="Parent ID" autocomplete="username"></span></label>
        <label class="fld"><span>Password</span><span class="inp">${IC.lock}<input id="lgPw" type="password" placeholder="Password" autocomplete="current-password"><button type="button" class="eye" id="lgEye" aria-label="Show password">${IC.eye}</button></span></label>
        <p class="err" id="lgErr"></p>
        <button class="primary wide" type="submit">Sign in</button>
        <div class="or"><span>or</span></div>
        <button type="button" class="ghostbtn wide" id="lgCode">${IC.key}<span>Enter a class code</span></button>
        <div class="code" id="lgCodeBox"><div class="cells">${'<input maxlength="1" inputmode="text">'.repeat(6)}</div><button type="button" class="primary sm" id="lgCodeGo">Go ${IC.next}</button></div>
        <button type="button" class="link" id="lgDemo">Just looking? Try it without signing in</button>
      </form>
    </div>
`;
}
export function startFlow({ A, fit, progress, skin = null, at = null }) {
  const logo = skin?.logo || LOGO, defSplash = splashHtml(logo), defLogin = loginHtml(logo);
  const root = document.getElementById('ui');
  const el = document.createElement('section');
  el.className = 'flow'; el.id = 'flow';
  el.innerHTML = `<div class="fstage" id="fstage">
    ${skin?.splash ? skin.splash({ LOGO: logo, IC }) : defSplash}
    ${skin?.login ? skin.login({ LOGO: logo, IC }) : defLogin}
    <div class="fs who" data-s="who">
      <div class="fs-top"><span class="hi" id="whoHi"></span><button class="link" id="whoOut">${IC.out}<span>Sign out</span></button></div>
      <h1>Who's learning today?</h1>
      <p class="lsub">Pick a learner to start.</p>
      <div class="whos" id="whos"></div>
    </div>
    <div class="fs add" data-s="add">
      <h1>Add a learner</h1>
      <p class="lsub">Type a name and pick a buddy.</p>
      <label class="bigin"><input id="adName" maxlength="14" placeholder="Name" autocomplete="off"></label>
      <div class="buddies" id="buddies">${Object.entries(BUDDY).map(([k, b], i) => `<button class="buddy${i ? '' : ' on'}" data-b="${k}" style="--bg:${b.bg}"><span class="bimg"><img src="${b.img}" alt=""></span><b>${b.name}</b></button>`).join('')}</div>
      <div class="fs-btns"><button class="ghostbtn" id="adBack">${IC.back}<span>Back</span></button><button class="primary off" id="adDone">Done ${IC.check}</button></div>
    </div>
    <div class="fs pguide" data-s="guide">
      <div class="gd-top"><span class="gd-tag">${IC.parent}For parents · 사용 가이드</span><button class="link" id="gdSkip">Skip</button></div>
      <div class="gd-slides" id="gdSlides">${GUIDE_SLIDES.map((g, i) => `<section class="gd-slide${i ? '' : ' on'}" data-i="${i}"><div class="gd-vis">${guideVis(g.k)}</div><h1>${g.t}</h1><p>${g.d}</p></section>`).join('')}</div>
      <div class="gd-bot"><div class="gd-dots" id="gdDots">${GUIDE_SLIDES.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div><button class="primary" id="gdNext">Next ${IC.next}</button></div>
    </div>
    <div class="fs load" data-s="load">
      <div class="ld-char"><span class="blob"></span><img id="ldImg" src="assets/img/chars/tata-jump.webp" alt=""></div>
      <b id="ldTxt">Getting your lesson ready…</b>
      <div class="ld-dots"><i></i><i></i><i></i></div>
    </div>
  </div>`;
  root.appendChild(el);
  document.body.dataset.screen = 'flow';
  fit();
  const $ = s => el.querySelector(s), $$ = s => [...el.querySelectorAll(s)];
  const show = s => { el.dataset.s = s; $$('.fs').forEach(f => f.classList.toggle('on', f.dataset.s === s)); };
  const tap = () => { A.unlock(); A.sfx.tap(); };

  return new Promise(done => {
    // splash: the bar fills while the app warms up, then Get started
    show('splash');
    if (at && at !== 'splash') setTimeout(() => {
      if (at === 'login') show('login');
      else if (at === 'who') { if (!get(LEARNERS, []).length) put(LEARNERS, [{ id: 'demo1', name: 'Mina', buddy: 'bobo' }, { id: 'demo2', name: 'Joon', buddy: 'nunu' }]); if (!get(AUTH, null)) put(AUTH, { id: 'parent01', via: 'account', at: Date.now() }); drawWho(); show('who'); }
      else if (at === 'add') openAdd();
      else if (at === 'guide') { if (!get(LEARNERS, []).length) put(LEARNERS, [{ id: 'demo1', name: 'Mina', buddy: 'bobo' }]); if (!get(WHO, null)) put(WHO, get(LEARNERS, [])[0].id); openGuide().then(() => finish(null, true)); }
      else if (at === 'load') { if (!get(LEARNERS, []).length) put(LEARNERS, [{ id: 'demo1', name: 'Mina', buddy: 'bobo' }]); put(WHO, get(LEARNERS, [])[0].id); finish(null); }
    }, 0);
    let p = 0; const bar = $('#spBar');
    const iv = setInterval(() => { p = Math.min(1, p + 0.06 + Math.random() * 0.05); bar.style.width = (p * 100) + '%'; if (p >= 1) { clearInterval(iv); $('#spGo').classList.add('in'); } }, 90);
    $('#spGo').onclick = () => { tap(); show(get(AUTH, null) ? 'who' : 'login'); if (get(AUTH, null)) drawWho(); };

    // sign in
    $('#lgEye').onclick = () => { const i = $('#lgPw'); i.type = i.type === 'password' ? 'text' : 'password'; $('#lgEye').classList.toggle('on', i.type === 'text'); };
    const shake = n => { n.classList.remove('shake'); void n.offsetWidth; n.classList.add('shake'); };
    $('#lgForm').onsubmit = e => {
      e.preventDefault(); tap();
      const id = $('#lgId').value.trim(), pw = $('#lgPw').value;
      if (!id) { $('#lgErr').textContent = 'Type your parent ID.'; shake($('#lgId').closest('.inp')); return; }
      if (!pw) { $('#lgErr').textContent = 'Type your password.'; shake($('#lgPw').closest('.inp')); return; }
      $('#lgErr').textContent = ''; $('#lgPw').value = '';
      put(AUTH, { id, via: 'account', at: Date.now() }); afterAuth();
    };
    $('#lgCode').onclick = () => { tap(); $('#lgCodeBox').classList.toggle('open'); $('#lgCodeBox input')?.focus(); };
    const cells = $$('#lgCodeBox input');
    cells.forEach((c, i) => c.oninput = () => { c.value = c.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.value && cells[i + 1]) cells[i + 1].focus(); });
    $('#lgCodeGo').onclick = () => {
      tap(); const code = cells.map(c => c.value).join('');
      if (code.length < 6) { shake($('#lgCodeBox .cells')); return; }
      put(AUTH, { id: 'class ' + code, via: 'code', at: Date.now() }); afterAuth();
    };
    $('#lgDemo').onclick = () => { tap(); put(AUTH, { id: 'Guest', via: 'demo', at: Date.now() }); afterAuth(); };
    function afterAuth() { if (get(LEARNERS, []).length) { drawWho(); show('who'); } else openAdd(); }

    // who's learning
    function drawWho() {
      const auth = get(AUTH, {}), list = get(LEARNERS, []), prog = progress();
      $('#whoHi').innerHTML = `Signed in as <b>${esc(auth.id || 'Guest')}</b>`;
      $('#whos').innerHTML = list.map((l, i) => {
        const b = BUDDY[l.buddy] || BUDDY.tata;
        return `<button class="wcard2" data-id="${l.id}" style="--bg:${b.bg};--i:${i}"><span class="av"><img src="${b.img}" alt=""></span><b>${esc(l.name)}</b><small>${prog.label}</small><span class="mini"><i style="width:${prog.pct}%"></i></span></button>`;
      }).join('') + `<button class="wcard2 add" id="whoAdd" style="--i:${list.length}"><span class="av">${IC.plus}</span><b>Add a learner</b><small>Up to 4</small></button>`;
      $$('#whos .wcard2[data-id]').forEach(c => c.onclick = () => { tap(); put(WHO, c.dataset.id); finish(c); });
      $('#whoAdd').onclick = () => { tap(); openAdd(); };
      $('#whoAdd').classList.toggle('gone', list.length >= 4);
    }
    $('#whoOut').onclick = () => { tap(); localStorage.removeItem(AUTH); localStorage.removeItem(WHO); show('login'); };

    // add a learner
    let buddy = 'tata';
    function openAdd() { $('#adName').value = ''; $('#adDone').classList.add('off'); show('add'); setTimeout(() => $('#adName').focus(), 300); }
    $('#adName').oninput = () => $('#adDone').classList.toggle('off', !$('#adName').value.trim());
    $$('#buddies .buddy').forEach(b => b.onclick = () => { tap(); buddy = b.dataset.b; $$('#buddies .buddy').forEach(x => x.classList.toggle('on', x === b)); });
    $('#adBack').onclick = () => { tap(); if (get(LEARNERS, []).length) { drawWho(); show('who'); } else show('login'); };
    $('#adDone').onclick = () => {
      const name = $('#adName').value.trim(); if (!name) return; tap();
      const list = get(LEARNERS, []), id = 'l' + Date.now().toString(36);
      list.push({ id, name, buddy }); put(LEARNERS, list); put(WHO, id);
      drawWho(); show('who');
      setTimeout(() => { const c = $(`#whos .wcard2[data-id="${id}"]`); c?.classList.add('just'); }, 50);
    };

    // start guide: once per learner, before the app (Skip / Next / Start learning)
    let gi = 0, guideDone = null;
    function openGuide() {
      gi = 0; drawGuide(); show('guide');
      return new Promise(r => { guideDone = r; });
    }
    function drawGuide() {
      $$('#gdSlides .gd-slide').forEach((x, i) => x.classList.toggle('on', i === gi));
      $$('#gdDots i').forEach((x, i) => x.classList.toggle('on', i === gi));
      $('#gdNext').innerHTML = gi < GUIDE_SLIDES.length - 1 ? `Next ${IC.next}` : `Start learning ${IC.next}`;
    }
    const endGuide = () => { const g = get(GUIDED, {}); const id = get(WHO, null); if (id) { g[id] = 1; put(GUIDED, g); } guideDone ? guideDone() : finish(null, true); guideDone = null; };
    $('#gdNext').onclick = () => { tap(); if (gi < GUIDE_SLIDES.length - 1) { gi++; drawGuide(); } else endGuide(); };
    $('#gdSkip').onclick = () => { tap(); endGuide(); };
    // loading, then the app
    async function finish(card, guided) {
      const lid = get(WHO, null);
      if (!guided && lid && !get(GUIDED, {})[lid]) { card?.classList.add('picked'); await wait(300); await openGuide(); }
      const l = learner(), b = BUDDY[l?.buddy] || BUDDY.tata;
      card?.classList.add('picked');
      await wait(380);
      $('#ldImg').src = l?.buddy === 'bobo' ? 'assets/img/chars/bobo-jump.webp' : l?.buddy === 'nunu' ? 'assets/img/chars/nunu-jump.webp' : 'assets/img/chars/tata-jump.webp';
      $('#ldTxt').textContent = `Hi, ${l ? l.name : 'friend'}! Getting your lesson ready…`;
      el.style.setProperty('--ld', b.bg);
      show('load'); A.sfx.pop?.();
      await wait(1500);
      el.classList.add('bye'); await wait(320);
      el.remove(); done(l);
    }
  });
}
