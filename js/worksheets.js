// Worksheets (user 2026-12-09: "수업시간에 배운거 기준으로 워크시트가 개인별로 주어지면 그걸 온라인으로 할수 있어야해" + a Worksheets
// menu on the home). The teacher's sheets for the CURRENT learner (js/ws-data.js), done ON SCREEN with a finger or a mouse:
// trace (draw along the dots), circle (tap pictures), match (picture → word, a line is drawn), first letter (letter tile → box),
// read (tap words to hear them, tap the matching picture), letter hunt. "Done" checks, marks right (green check) / look again
// (soft amber ring — no red X) and saves per learner. Print is secondary: one sheet or the whole class, ALWAYS A4 landscape.
// One sheet = a fixed 1122 × 793 px page (≈ A4 landscape) scaled to the screen; narrow screens (phones) switch the same markup
// to a one-column "flow" layout so every target stays finger-sized.
import * as A from './audio.js';
import { STROKES } from './course.js';
import { CLASSES, classOf, KINDS, TEACHER, currentLearner, progress, saveProgress, pickWords, shuffle, sheetsFor, statusOf } from './ws-data.js';
import { lessonButton, bindLessonPick, CLASS } from './lessonpick.js';

const SW = 1122, SH = 793;
const qs = new URLSearchParams(location.search);
const FROM = ['a', 'b', 'c', 'd', 'e', 'f'].includes(qs.get('from')) ? qs.get('from') : '';
const learner = currentLearner();
/** for the lesson picker: a lesson has content here when the teacher sent sheets for it; done / total = sheets */
const wsInfo = p => n => { const cl = CLASSES.find(x => x.n === n); if (!cl) return { content: false, done: 0, total: 0, stars: 0 };
  const L = classSheets(cl); return { content: true, done: L.filter(s => statusOf(p, s.id) === 'done').length, total: L.length, stars: L.reduce((a, s) => a + ((p[s.id] || {}).stars || 0), 0) }; };
let lessonN = +qs.get('lesson'); if (!CLASSES.some(c => c.n === lessonN)) lessonN = CLASSES[0].n;
const app = document.getElementById('app'), printEl = document.getElementById('print');
if (FROM) document.body.dataset.from = FROM;
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const sv = (d, extra = '') => `<svg viewBox="0 0 24 24"${extra}>${d}</svg>`;
const IC = {
  back: sv('<path d="M15 5l-7 7 7 7"/>'), next: sv('<path d="M5 12h13M13 6l6 6-6 6"/>'),
  send: sv('<path d="M4 12l16-7-6 16-3-6.5z"/><path d="M11 14.5l9-9.5"/>'),
  print: sv('<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 14h10v6H7z"/>'),
  spk: sv('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'),
  check: sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>'), again: sv('<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/>'),
  play: sv('<path d="M8 5.5v13l10.5-6.5z"/>', ' class="fill"'), clock: sv('<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>'),
  user: sv('<circle cx="12" cy="8.5" r="3.6"/><path d="M5 19.5c1.1-3.4 3.8-5.1 7-5.1s5.9 1.7 7 5.1"/>'),
  parent: sv('<circle cx="8.5" cy="7.5" r="3"/><circle cx="16.5" cy="10" r="2.3"/><path d="M3 19.5c.6-3.5 2.8-5.5 5.5-5.5s4.9 2 5.5 5.5M13.5 19.5c.3-2.4 1.5-3.8 3-3.8s2.7 1.4 3 3.8"/>'),
  sheet: sv('<path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4M9.5 12h6M9.5 15.5h6"/>'),
  eye: sv('<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>'),
  star: '<svg viewBox="0 0 24 24" class="st"><path d="M12.79 4.95 L14.06 7.90 Q14.65 9.26 16.11 9.39 L19.32 9.69 Q21.32 9.87 19.81 11.20 L17.39 13.32 Q16.28 14.29 16.61 15.73 L17.32 18.87 Q17.76 20.83 16.03 19.80 L13.27 18.15 Q12.00 17.40 10.73 18.15 L7.97 19.80 Q6.24 20.83 6.68 18.87 L7.39 15.73 Q7.72 14.29 6.61 13.32 L4.19 11.20 Q2.68 9.87 4.68 9.69 L7.89 9.39 Q9.35 9.26 9.94 7.90 L11.21 4.95 Q12.00 3.10 12.79 4.95Z"/></svg>',
  pencil: sv('<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>'),
};
const CHAR = { trace: 'tata-jump', circle: 'bobo-point', match: 'nunu-book', first: 'tata-book', read: 'bobo-think', hunt: 'nunu-jump' };
const WORD_IMG = w => `assets/words/${w}.webp`;
const stars = n => [0, 1, 2].map(i => `<i class="${i < n ? 'on' : ''}">${IC.star}</i>`).join('');

/* ------------------------------------------------------------------ items of one sheet (deterministic per learner) */
/** the answers that make every item right — for finished sheets seeded by ?demo (they carry no saved answers) */
function keyAns(s) {
  const it = items(s);
  if (s.kind === 'trace') return { cells: Array.from({ length: it.rows.reduce((t, r) => t + r.n, 0) }, () => true) };
  if (s.kind === 'circle' || s.kind === 'hunt') return { on: it.list.map((x, i) => (x.yes ? i : -1)).filter(i => i >= 0) };
  if (s.kind === 'match') return { pairs: Object.fromEntries(it.pics.map((w, i) => [i, it.words.indexOf(w)])) };
  if (s.kind === 'first') return { fill: Object.fromEntries(it.list.map((x, i) => [i, x.a])) };
  if (s.kind === 'read') return { pick: Object.fromEntries(it.rows.map((r, i) => [i, r.opts.indexOf(r.right)])) };
  return {};
}
const ansOf = (s, r) => r.ans || (r.st === 'done' && r.demo ? keyAns(s) : undefined);
function items(s) {
  const c = s.c, lid = s.lid;
  if (s.kind === 'trace') return { rows: [{ ch: c.up, n: 4 }, { ch: c.letter, n: 4 }] };
  if (s.kind === 'circle') {
    const t = pickWords(c, lid, 4), o = shuffle(c.others, lid + 'o' + c.n).slice(0, 4);
    return { list: shuffle([...t, ...o], lid + 'c' + c.n).map(w => ({ w, yes: c.words.includes(w) })) };
  }
  if (s.kind === 'match') {
    const ws = shuffle(c.words, lid + 'm' + c.n).slice(0, 4);
    return { pics: ws, words: shuffle(ws, lid + 'mw' + c.n) };
  }
  if (s.kind === 'first') {
    const t = pickWords(c.firstWords ? { ...c, words: c.firstWords } : c, lid, c.firstMix.length ? 4 : 6), mix = shuffle(c.firstMix, lid + 'f' + c.n).slice(0, c.firstWords ? 6 - Math.min(4, c.firstWords.length) : 2);
    return { list: shuffle([...t, ...mix], lid + 'fo' + c.n).map(w => ({ w, a: w[0] })), bank: c.bank };
  }
  if (s.kind === 'read') return { rows: c.read.map((r, i) => ({ ...r, opts: shuffle([r.right, r.wrong], lid + 'r' + i) })) };
  if (s.kind === 'hunt') {
    const others = 'nwaushrvkce'.split('');
    const list = [...Array(7).fill(c.letter), ...shuffle(others, lid + 'h').concat(shuffle(others, lid + 'h2')).slice(0, 13)];
    return { list: shuffle(list, lid + 'hl').map(ch => ({ ch, yes: ch === c.letter })) };
  }
  return {};
}

/* ------------------------------------------------------------------ the letter cells of the trace sheet (STROKES = 0–100 box) */
const startOf = d => { const m = d.match(/M\s*([\d.]+)[ ,]+([\d.]+)/); return m ? [+m[1], +m[2]] : [50, 50]; };
const guides = '<path class="gl" d="M2 12H98"/><path class="gl mid" d="M2 40H98"/><path class="gl base" d="M2 88H98"/>';
function cellSVG(ch, mode, done) {
  const st = STROKES[ch] || [];
  const nums = st.map((d, i) => { const [x, y] = startOf(d); return `<g class="num"><circle cx="${x}" cy="${y}" r="6.2"/><text x="${x}" y="${y + 2.4}">${i + 1}</text></g>`; }).join('');
  if (mode === 'model') return `<svg viewBox="0 0 100 100" class="tc model">${guides}${st.map(d => `<path class="solid" d="${d}"/>`).join('')}${nums}</svg>`;
  if (mode === 'blank') return `<svg viewBox="0 0 100 100" class="tc blank">${guides}</svg>`;
  return `<svg viewBox="0 0 100 100" class="tc trace${done ? ' ok' : ''}" data-ch="${ch}">${guides}${st.map(d => `<path class="g" d="${d}"/>`).join('')}${nums}<g class="ink"></g></svg>`;
}

/* ------------------------------------------------------------------ one sheet as HTML (screen · thumb · paper) */
function sheetHTML(s, { paper = false, ans = null, flow = false, idx = 0, total = 0 } = {}) {
  const c = s.c, K = KINDS[s.kind], it = items(s), a = ans || {};
  let body = '';
  if (s.kind === 'trace') {
    const cells = a.cells || [];
    let k = 0;
    body = `<div class="tr"><div class="tr-model">${cellSVG(c.up, 'model')}${cellSVG(c.letter, 'model')}<p>${c.up} ${c.letter} · <span class="snd">${c.sound}</span></p></div>
      <div class="tr-rows">${it.rows.map(r => `<div class="tr-row">${Array.from({ length: r.n }, () => { const i = k++; return `<div class="tr-cell" data-i="${i}">${cellSVG(r.ch, 'trace', cells[i])}</div>`; }).join('')}</div>`).join('')}
      ${paper ? `<div class="tr-row free">${Array.from({ length: 4 }, () => `<div class="tr-cell">${cellSVG(c.letter, 'blank')}</div>`).join('')}</div>` : ''}</div></div>`;
  } else if (s.kind === 'circle' || s.kind === 'hunt') {
    const on = new Set(a.on || []);
    body = s.kind === 'circle'
      ? `<div class="ci">${it.list.map((x, i) => `<button class="ci-it it${on.has(i) ? ' on' : ''}" data-i="${i}" data-w="${x.w}" aria-label="${x.w}"><img src="${WORD_IMG(x.w)}" alt="" draggable="false"><i class="ring"></i>${paper ? `<small>${x.w}</small>` : ''}</button>`).join('')}</div>`
      : `<div class="hu">${it.list.map((x, i) => `<button class="hu-it it${on.has(i) ? ' on' : ''}" data-i="${i}"><span>${x.ch}</span><i class="ring"></i></button>`).join('')}</div>`;
  } else if (s.kind === 'match') {
    body = `<div class="ma"><div class="ma-col pics">${it.pics.map((w, i) => `<button class="ma-pic it" data-i="${i}" data-w="${w}" aria-label="${w}"><img src="${WORD_IMG(w)}" alt="" draggable="false"><i class="dot"></i></button>`).join('')}</div>
      <svg class="ma-lines"></svg>
      <div class="ma-col words">${it.words.map((w, j) => `<button class="ma-word it" data-j="${j}" data-w="${w}"><i class="dot"></i><span>${hl(w, c.letter)}</span></button>`).join('')}</div></div>`;
  } else if (s.kind === 'first') {
    const fill = a.fill || {};
    body = `<div class="fi"><div class="fi-grid">${it.list.map((x, i) => `<div class="fi-it it" data-i="${i}"><button class="fi-pic" data-w="${x.w}" aria-label="${x.w}"><img src="${WORD_IMG(x.w)}" alt="" draggable="false"></button>
      <div class="fi-word"><button class="fi-box${fill[i] ? ' full' : ''}" data-i="${i}">${fill[i] || ''}</button><span>${x.w.slice(1)}</span></div></div>`).join('')}</div>
      <div class="fi-bank">${paper ? '<small>Use:</small>' : ''}${it.bank.map((l, j) => `<button class="fi-tile${!paper && j === 0 ? ' sel' : ''}" data-l="${l}">${l}</button>`).join('')}</div></div>`;
  } else if (s.kind === 'read') {
    const pick = a.pick || {};
    body = `<div class="rd">${it.rows.map((r, i) => `<div class="rd-row it" data-i="${i}"><div class="rd-sent"><button class="rd-say" data-key="${r.key}" aria-label="Read it to me">${IC.spk}</button>
      ${r.words.map(w => `<button class="rd-w" data-w="${w.replace(/[.?]/g, '').toLowerCase()}">${hl(w, c.letter)}</button>`).join('')}</div>
      <div class="rd-opts">${r.opts.map((src, j) => `<button class="rd-pic${pick[i] === j ? ' on' : ''}" data-j="${j}"><img src="${src}" alt="" draggable="false"><i class="ring"></i></button>`).join('')}</div></div>`).join('')}</div>`;
  }
  return `<article class="sheet k-${s.kind}${paper ? ' paper' : ''}${flow ? ' flow' : ''}" data-id="${s.id}">
    <header class="sh-h"><div class="sh-tt"><span class="sh-chip">Lesson ${c.n} · ${c.title}</span><h2>${K.t(c)}</h2><p>${paper ? K.p(c) : K.i(c)}</p></div>
      ${paper ? '<div class="sh-name"><span>Name</span><i></i><span>Date</span><i class="d"></i></div>' : ''}
      <img class="sh-char" src="assets/img/chars/${CHAR[s.kind]}.webp" alt=""></header>
    <div class="sh-b">${body}</div>
    <footer class="sh-f"><span><b>With Family</b> · From ${TEACHER} · ${c.date}(${c.day}) 수업</span>${total ? `<span>${idx} / ${total}</span>` : ''}</footer>
  </article>`;
}
function hl(w, l) { return w[0].toLowerCase() === l ? `<em>${w[0]}</em>${w.slice(1)}` : w; }

/* ------------------------------------------------------------------ checking */
function check(s, ans) {
  const it = items(s), marks = {}; let ok = 0, total = 0;
  if (s.kind === 'trace') { const cells = ans.cells || []; const n = it.rows.reduce((t, r) => t + r.n, 0); for (let i = 0; i < n; i++) { total++; if (cells[i]) { ok++; marks[i] = 'ok'; } else marks[i] = 'again'; } }
  if (s.kind === 'circle' || s.kind === 'hunt') {
    const on = new Set(ans.on || []);
    it.list.forEach((x, i) => { total++; const good = x.yes === on.has(i); if (good) ok++; marks[i] = good ? (x.yes ? 'ok' : '') : 'again'; });
  }
  if (s.kind === 'match') { const p = ans.pairs || {}; it.pics.forEach((w, i) => { total++; const g = it.words[p[i]] === w; if (g) ok++; marks[i] = g ? 'ok' : 'again'; }); }
  if (s.kind === 'first') { const f = ans.fill || {}; it.list.forEach((x, i) => { total++; const g = f[i] === x.a; if (g) ok++; marks[i] = g ? 'ok' : 'again'; }); }
  if (s.kind === 'read') { const p = ans.pick || {}; it.rows.forEach((r, i) => { total++; const g = p[i] !== undefined && r.opts[p[i]] === r.right; if (g) ok++; marks[i] = g ? 'ok' : 'again'; }); }
  const ratio = total ? ok / total : 0;
  return { marks, ok, total, stars: ratio === 1 ? 3 : ratio >= 0.7 ? 2 : 1 };
}
function showMarks(el, s, res) {
  el.classList.add('checked');
  const sel = s.kind === 'trace' ? '.tr-cell[data-i]' : s.kind === 'match' ? '.ma-pic' : '.it';
  el.querySelectorAll(sel).forEach(x => { const m = res.marks[x.dataset.i]; x.classList.remove('m-ok', 'm-again'); if (m) x.classList.add('m-' + m); });
}

/* ------------------------------------------------------------------ interaction on screen */
function bind(el, s, ans, onChange) {
  const c = s.c, it = items(s);
  const touched = () => { el.classList.remove('checked'); el.querySelectorAll('.m-ok, .m-again').forEach(x => x.classList.remove('m-ok', 'm-again')); onChange(); };
  const tap = () => { A.unlock(); A.sfx.tap(); };
  if (s.kind === 'trace') {
    ans.cells = ans.cells || [];
    el.querySelectorAll('svg.tc.trace').forEach(svg => {
      const i = +svg.closest('.tr-cell').dataset.i, ink = svg.querySelector('.ink');
      let samples = null, pts = [], cur = null, down = false;
      const sample = () => { samples = []; svg.querySelectorAll('path.g').forEach(p => { const L = p.getTotalLength(); for (let d = 0; d <= L; d += 3) { const q = p.getPointAtLength(d); samples.push([q.x, q.y]); } }); };
      const toBox = e => { const m = svg.getScreenCTM(); if (!m) return null; const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); return [p.x, p.y]; };
      svg.addEventListener('pointerdown', e => { if (el.classList.contains('paper')) return; A.unlock(); down = true; svg.setPointerCapture(e.pointerId); const p = toBox(e); if (!p) return;
        cur = document.createElementNS('http://www.w3.org/2000/svg', 'path'); cur.setAttribute('class', 'stroke'); ink.appendChild(cur); cur._d = `M${p[0].toFixed(1)} ${p[1].toFixed(1)}`; cur.setAttribute('d', cur._d); pts.push(p); });
      svg.addEventListener('pointermove', e => { if (!down || !cur) return; const p = toBox(e); if (!p) return; cur._d += ` L${p[0].toFixed(1)} ${p[1].toFixed(1)}`; cur.setAttribute('d', cur._d); pts.push(p); });
      const up = () => {
        if (!down) return; down = false; cur = null;
        if (!samples) sample();
        const hit = samples.filter(([x, y]) => pts.some(([a, b]) => (a - x) ** 2 + (b - y) ** 2 < 100)).length;
        const okNow = samples.length && hit / samples.length >= 0.78;
        if (okNow && !ans.cells[i]) { ans.cells[i] = true; svg.classList.add('ok'); A.sfx.pop(); }
        touched();
      };
      svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
      svg._clear = () => { ink.innerHTML = ''; pts = []; svg.classList.remove('ok'); };
    });
  }
  if (s.kind === 'circle' || s.kind === 'hunt') {
    const on = new Set(ans.on || []);
    el.querySelectorAll('.it').forEach(b => b.onclick = () => {
      tap(); const i = +b.dataset.i; on.has(i) ? on.delete(i) : on.add(i); b.classList.toggle('on', on.has(i)); ans.on = [...on];
      if (s.kind === 'circle') A.say('w:' + b.dataset.w); else if (on.has(i) && it.list[i].ch === c.letter) A.say('s:' + c.letter);
      touched();
    });
  }
  if (s.kind === 'match') {
    ans.pairs = ans.pairs || {};
    let selPic = null, selWord = null;
    const pics = [...el.querySelectorAll('.ma-pic')], words = [...el.querySelectorAll('.ma-word')];
    const mark = () => { pics.forEach(p => p.classList.toggle('sel', p === selPic)); words.forEach(w => w.classList.toggle('sel', w === selWord)); };
    const join = () => {
      if (!selPic || !selWord) return;
      const i = +selPic.dataset.i, j = +selWord.dataset.j;
      for (const k in ans.pairs) if (ans.pairs[k] === j) delete ans.pairs[k];
      ans.pairs[i] = j; selPic = selWord = null; A.sfx.pop(); mark(); drawLines(el, ans); touched();
    };
    pics.forEach(p => p.onclick = () => { tap(); const i = +p.dataset.i; if (ans.pairs[i] !== undefined && selPic !== p && !selWord) { delete ans.pairs[i]; drawLines(el, ans); touched(); } selPic = selPic === p ? null : p; mark(); A.say('w:' + p.dataset.w); join(); });
    words.forEach(w => w.onclick = () => { tap(); selWord = selWord === w ? null : w; mark(); A.say('w:' + w.dataset.w); join(); });
  }
  if (s.kind === 'first') {
    ans.fill = ans.fill || {};
    let letter = it.bank[0];
    el.querySelectorAll('.fi-tile').forEach(t => t.onclick = () => { tap(); letter = t.dataset.l; el.querySelectorAll('.fi-tile').forEach(x => x.classList.toggle('sel', x === t)); A.say('s:' + letter); });
    el.querySelectorAll('.fi-box').forEach(b => b.onclick = () => {
      tap(); const i = +b.dataset.i;
      if (ans.fill[i] && ans.fill[i] === letter) delete ans.fill[i]; else ans.fill[i] = letter;
      b.textContent = ans.fill[i] || ''; b.classList.toggle('full', !!ans.fill[i]); if (ans.fill[i]) A.sfx.pop(); touched();
    });
    el.querySelectorAll('.fi-pic').forEach(p => p.onclick = () => { tap(); A.say('w:' + p.dataset.w); });
  }
  if (s.kind === 'read') {
    ans.pick = ans.pick || {};
    el.querySelectorAll('.rd-w').forEach(w => w.onclick = () => { tap(); w.classList.add('lit'); setTimeout(() => w.classList.remove('lit'), 700); A.say('w:' + w.dataset.w); });
    el.querySelectorAll('.rd-say').forEach(b => b.onclick = () => { tap(); A.say(b.dataset.key); });
    el.querySelectorAll('.rd-pic').forEach(p => p.onclick = () => {
      tap(); const row = p.closest('.rd-row'), i = +row.dataset.i, j = +p.dataset.j;
      ans.pick[i] = j; row.querySelectorAll('.rd-pic').forEach(x => x.classList.toggle('on', x === p)); touched();
    });
  }
}
/** match lines between the dots, in the sheet's own (unscaled) pixels */
function drawLines(el, ans) {
  const box = el.querySelector('.ma'), svg = el.querySelector('.ma-lines'); if (!box || !svg) return;
  const r0 = box.getBoundingClientRect(), k = r0.width / box.offsetWidth || 1;
  const at = dot => { const r = dot.getBoundingClientRect(); return [(r.left + r.width / 2 - r0.left) / k, (r.top + r.height / 2 - r0.top) / k]; };
  svg.setAttribute('viewBox', `0 0 ${box.offsetWidth} ${box.offsetHeight}`);
  svg.innerHTML = Object.entries(ans.pairs || {}).map(([i, j]) => {
    const p = el.querySelector(`.ma-pic[data-i="${i}"] .dot`), w = el.querySelector(`.ma-word[data-j="${j}"] .dot`); if (!p || !w) return '';
    const [x1, y1] = at(p), [x2, y2] = at(w);
    return `<path d="M${x1} ${y1} C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}"/>`;
  }).join('');
  const pairs = ans.pairs || {};
  el.querySelectorAll('.ma-pic').forEach(p => p.classList.toggle('joined', pairs[p.dataset.i] !== undefined));
  el.querySelectorAll('.ma-word').forEach(w => w.classList.toggle('joined', Object.values(pairs).includes(+w.dataset.j)));
}

/* ------------------------------------------------------------------ pages */
const classSheets = c => sheetsFor(c, learner);
const backHref = () => {
  const out = new URLSearchParams({ at: 'home' });
  for (const k of ['demo', 'lesson', 'nohint']) if (qs.has(k)) out.set(k, qs.get(k));
  return `${FROM}.html?${out}`;
};
function setURL(sheet) {
  const q = new URLSearchParams(location.search); q.set('lesson', String(lessonN));
  if (sheet) q.set('sheet', sheet); else q.delete('sheet');
  history.replaceState(null, '', '?' + q.toString());
}
const ST_LABEL = { new: '새로', doing: '하는 중', done: '완료' };
function renderList() {
  setURL(null); A.stopVoice();
  const c = classOf(lessonN), p = progress(learner.id), list = classSheets(c);
  const done = list.filter(s => statusOf(p, s.id) === 'done').length;
  document.body.dataset.view = 'list';
  app.innerHTML = `
  <header class="top">${FROM ? `<a class="back" href="${backHref()}">${IC.back}<span>홈</span></a>` : ''}
    <wf-brand kind="lock" size="38" tone="light" class="brand"></wf-brand>
    <span class="who"><img src="assets/img/chars/${esc(learner.buddy || 'tata')}.webp" alt=""><b>${esc(learner.name)}</b></span></header>
  <main class="list">
    <div class="intro"><h1>${IC.sheet}선생님이 보낸 워크시트</h1>
      <p>수업에서 배운 내용으로 <b>${esc(learner.name)}</b>에게 맞춰 보낸 워크시트예요. 화면에서 손가락으로 바로 하고, 종이로 뽑아서도 할 수 있어요.</p></div>
    <nav class="lchips" aria-label="수업">${CLASSES.filter(cl => classSheets(cl).length).map(cl => {   // one consistent tab per class (user 2026-12-09: "위에 탭이 이상해")
      const nn = classSheets(cl).filter(s => statusOf(p, s.id) === 'new').length;
      return `<button class="lchip${cl.n === c.n ? ' on' : ''}" data-n="${cl.n}"><b>${esc(cl.title)}</b><span>Lesson ${cl.n}<small>${cl.date}(${cl.day}) 수업</small></span>${nn ? `<i>${nn} new</i>` : ''}</button>`; }).join('')}</nav>
    <section class="cls">
      <div class="cls-h">
        <div class="cls-t"><span class="from">${IC.user}From ${TEACHER} · ${c.date}(${c.day}) 수업</span><h2>Lesson ${c.n} · ${c.title}</h2></div>
        <span class="due">${IC.clock}${c.due}(${c.dueDay})까지</span>
        <span class="prog"><span><b>${done}</b> / ${list.length} 완료</span><i><em style="width:${Math.round(100 * done / list.length)}%"></em></i></span>
        ${(() => { const ready = list.filter(x => statusOf(p, x.id) === 'done' && !(p[x.id] || {}).sent).length, sentN = list.filter(x => (p[x.id] || {}).sent).length;
          return ready ? `<button class="send" id="sendAll">${IC.send}<span>선생님께 보내기 (${ready})</span></button>` : sentN ? `<span class="sentchip">${IC.check}${sentN}장 보냄</span>` : ''; })()}
        <button class="ghost" id="printAll">${IC.print}<span>전체 인쇄</span></button>
      </div>
      <div class="cards">${list.map((s, k) => {
        const st = statusOf(p, s.id), r = p[s.id] || {}, K = KINDS[s.kind];
        return `<article class="card st-${st}" data-id="${s.id}">
          <div class="pv" data-open role="button" tabindex="0" aria-label="${esc(K.t(s.c))}"><div class="pv-in" inert>${sheetHTML(s, { ans: ansOf(s, r), idx: k + 1, total: list.length })}</div>
            <span class="stc">${st === 'done' ? `<span class="mini">${stars(r.stars || 0)}</span>` : ''}${st === 'done' && r.sent ? '보냄' : ST_LABEL[st]}</span></div>
          <div class="cb"><div class="cb-k"><span class="kind">${typeof K.ko === 'function' ? K.ko(c) : K.ko}</span>${s.personal ? `<span class="me">${esc(learner.name)} 맞춤</span>` : ''}</div>
            <h3>${esc(K.t(s.c))}</h3><p class="tip">${esc(K.tip(s.c))}</p>
            <div class="ca"><button class="primary" data-open>${st === 'done' ? IC.eye : IC.play}<span>${st === 'new' ? '시작하기' : st === 'doing' ? '이어서 하기' : '다시 보기'}</span></button>
              <button class="icon" data-print aria-label="인쇄">${IC.print}</button></div></div></article>`;
      }).join('')}</div>
    </section>
    <p class="note">${IC.print}인쇄는 A4 가로로 나와요. 종이로 할 때는 이름 칸이 생기고, 따라 쓰기에는 혼자 써 보는 줄이 더 있어요.</p>
  </main>`;
  app.querySelectorAll('.lchip, .lother').forEach(b => b.onclick = () => { lessonN = +b.dataset.n; renderList(); window.scrollTo(0, 0); });
  bindLessonPick(app, { current: c.n, info: wsInfo(p), tap: () => A.unlock(), onPick: n => { lessonN = n; renderList(); window.scrollTo(0, 0); },
    onToday: () => { lessonN = CLASSES.some(x => x.n === CLASS.lesson) ? CLASS.lesson : lessonN; renderList(); window.scrollTo(0, 0); } });
  app.querySelectorAll('.card').forEach(card => {
    const s = list.find(x => x.id === card.dataset.id);
    card.querySelectorAll('[data-open]').forEach(b => b.onclick = () => { A.unlock(); openSheet(s); });
    card.querySelector('[data-print]').onclick = () => printSheets([s]);
  });
  app.querySelector('#printAll').onclick = () => printSheets(list);
  const sa = app.querySelector('#sendAll');
  if (sa) sa.onclick = () => { A.sfx.tap(); const pp = progress(learner.id); const ids = list.filter(x => statusOf(pp, x.id) === 'done' && !(pp[x.id] || {}).sent).map(x => x.id); markSent(ids); toast(`${ids.length}장을 ${TEACHER}께 보냈어요`); renderList(); };
  fitThumbs();
  requestAnimationFrame(() => app.querySelectorAll('.pv-in .sheet').forEach(sh => { const s = list.find(x => x.id === sh.dataset.id); drawLines(sh, (p[s.id] || {}).ans || {}); }));
}
function fitThumbs() { app.querySelectorAll('.pv').forEach(pv => pv.style.setProperty('--pk', pv.clientWidth / SW)); }

/** send to the teacher (user 2026-12-09: "워크시트 하고나서 선생님한테 전송하는 버튼") — prototype: marks the sheet sent on this device + a toast */
function toast(msg) { const t = document.createElement('div'); t.className = 'ws-toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.classList.add('on'), 10); setTimeout(() => { t.classList.remove('on'); setTimeout(() => t.remove(), 300); }, 2200); }
function markSent(ids) { const pp = progress(learner.id), now = Date.now(); ids.forEach(id => { if (pp[id]) pp[id].sent = now; }); saveProgress(learner.id, pp); }
let cur = null;   // { s, ans, el }
function openSheet(s) {
  setURL(s.id); A.stopVoice();
  const c = s.c, K = KINDS[s.kind], list = classSheets(c), idx = list.findIndex(x => x.id === s.id);
  const p = progress(learner.id), rec = p[s.id] || {}, ans = JSON.parse(JSON.stringify(ansOf(s, rec) || {}));
  document.body.dataset.view = 'sheet';
  app.innerHTML = `
  <header class="vtop"><button class="back" id="toList">${IC.back}<span>목록</span></button>
    <div class="vt"><small>Lesson ${c.n} · ${c.title} · ${typeof K.ko === 'function' ? K.ko(c) : K.ko} · ${idx + 1} / ${list.length}</small><b>${esc(K.t(c))}</b></div>
    <button class="ghost say" id="say">${IC.spk}<span>듣기</span></button>
    <button class="ghost" id="print1">${IC.print}<span>인쇄</span></button></header>
  <p class="vtip">${IC.parent}<span>${esc(K.tip(c))}</span></p>
  <div class="stage" id="stage"><div class="fit" id="fit">${sheetHTML(s, { ans, idx: idx + 1, total: list.length })}</div></div>
  <footer class="vbot" id="vbot"></footer>`;
  const el = app.querySelector('.sheet');
  cur = { s, ans, el };
  const bar = app.querySelector('#vbot');
  const save = (patch) => { const pp = progress(learner.id); pp[s.id] = { ...(pp[s.id] || {}), ...patch, ans: cur.ans, at: Date.now() }; saveProgress(learner.id, pp); };
  const work = () => {
    bar.innerHTML = `<button class="rb" id="clear">${IC.again}<span>Clear</span></button><button class="primary done" id="done"><span>Done</span>${IC.check}</button><span class="sp"></span>`;
    bar.querySelector('#clear').onclick = () => { A.sfx.tap(); cur.ans = {}; const fresh = sheetHTML(s, { idx: idx + 1, total: list.length }); el.outerHTML = fresh; reopen(); };
    bar.querySelector('#done').onclick = finish;
  };
  const reopen = () => { const st = (progress(learner.id)[s.id] || {}).st; if (st === 'done') { const pp = progress(learner.id); pp[s.id].st = 'doing'; saveProgress(learner.id, pp); } openSheetEl(); };
  const openSheetEl = () => { cur.el = app.querySelector('.sheet'); bind(cur.el, s, cur.ans, () => { if ((progress(learner.id)[s.id] || {}).st !== 'done') save({ st: 'doing' }); }); fitSheet(); };
  const finish = () => {
    A.unlock();
    const res = check(s, cur.ans);
    showMarks(cur.el, s, res);
    save({ st: 'done', score: res.ok, total: res.total, stars: res.stars });
    const all = res.ok === res.total;
    (all ? A.sfx.good() : A.sfx.pop());
    A.say(all ? 't:good1' : 't:goodtry');
    const nx = list[idx + 1];
    bar.innerHTML = `<div class="res${all ? ' all' : ''}"><span class="rs">${stars(res.stars)}</span><b>${all ? 'All done!' : 'Almost there!'}</b><small>${res.ok} / ${res.total}</small></div>
      <button class="rb" id="again">${IC.again}<span>Try again</span></button>
      <button class="send" id="send">${IC.send}<span>선생님께 보내기</span></button>
      ${nx ? `<button class="primary" id="nx"><span>Next sheet</span>${IC.next}</button>` : `<button class="primary" id="nx"><span>All sheets</span>${IC.next}</button>`}`;
    bar.querySelector('#again').onclick = () => { A.sfx.tap(); cur.el.classList.remove('checked'); cur.el.querySelectorAll('.m-ok, .m-again').forEach(x => x.classList.remove('m-ok', 'm-again')); work(); };
    bar.querySelector('#nx').onclick = () => { A.sfx.tap(); nx ? openSheet(nx) : renderList(); };
    const sendB = bar.querySelector('#send');
    const sentUI = () => { sendB.classList.add('sent'); sendB.disabled = true; sendB.innerHTML = `${IC.check}<span>보냈어요</span>`; };
    if ((progress(learner.id)[s.id] || {}).sent) sentUI();
    sendB.onclick = () => { A.sfx.tap(); markSent([s.id]); sentUI(); toast(`${TEACHER}께 보냈어요`); };
  };
  work();
  openSheetEl();
  if (rec.st === 'done') { const res = check(s, cur.ans); showMarks(cur.el, s, res); }
  app.querySelector('#toList').onclick = () => { A.sfx.tap(); renderList(); };
  app.querySelector('#say').onclick = () => { A.unlock(); A.seq(K.say(c)); };
  app.querySelector('#print1').onclick = () => printSheets([s]);
}
/** the fixed page scaled to fit the screen; when it would get too small: scaled to the WIDTH with the page scrolling (landscape
    phones), or the one-column flow layout (portrait phones) so every target stays finger-sized */
function fitSheet() {
  if (!cur) return;
  const stage = app.querySelector('#stage'), fit = app.querySelector('#fit'), el = cur.el; if (!stage || !el) return;
  document.body.classList.remove('ws-flow', 'ws-scroll');
  const W = stage.clientWidth - 8, H = stage.clientHeight - 8, kW = W / SW, kH = H / SH;
  const flow = kW < 0.6, scroll = !flow && kH < 0.6, k = scroll ? kW : Math.min(kW, kH);
  el.classList.toggle('flow', flow); document.body.classList.toggle('ws-flow', flow); document.body.classList.toggle('ws-scroll', scroll);
  if (flow) { fit.style.width = ''; fit.style.height = ''; el.style.transform = ''; }
  else { fit.style.width = SW * k + 'px'; fit.style.height = SH * k + 'px'; el.style.transform = `scale(${k})`; }
  requestAnimationFrame(() => drawLines(el, cur.ans));
}
addEventListener('resize', () => { if (document.body.dataset.view === 'sheet') fitSheet(); else fitThumbs(); });

/* ------------------------------------------------------------------ print: A4 landscape, one sheet per page, blank paper version */
async function printSheets(list, { dry = false } = {}) {
  const all = classSheets(list[0].c);
  printEl.innerHTML = list.map(s => sheetHTML(s, { paper: true, idx: all.findIndex(x => x.id === s.id) + 1, total: all.length })).join('');
  await Promise.all([...printEl.querySelectorAll('img')].map(im => im.decode ? im.decode().catch(() => {}) : null));
  if (dry) return printEl.children.length;
  window.print();
}
addEventListener('afterprint', () => { printEl.innerHTML = ''; });
window.WS = { printSheets: (ids, dry) => printSheets(ids === 'all' ? classSheets(classOf(lessonN)) : classSheets(classOf(lessonN)).filter(s => ids.includes(s.id)), { dry }), items, check, learner, get cur() { return cur; } };

/* ------------------------------------------------------------------ start */
const deep = qs.get('sheet') && classSheets(classOf(lessonN)).find(s => s.id === qs.get('sheet'));
if (deep) openSheet(deep); else renderList();
