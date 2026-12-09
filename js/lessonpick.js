// Lesson picker (user 2026-12-09: "앞으로 lesson도 많아지고 unit 단위로도 계속 생길텐데" → mock/lessons.html option A, "레슨선택은 A로 할께").
// One lesson button (glyph + Unit · Lesson + label · progress) replaces every lesson chip row; it opens a picker that follows the
// Constella 교재 목차 (level → Unit 1–6 → L1–L5 + Review). Open / locked follows the class position (js/toc.js CLASS, the 학사일정 stand-in):
// every lesson up to the class lesson is open, later ones are locked; open lessons this app has no content for yet say "준비 중".
// Child text English; Korean only on 오늘 수업 / 이번 주 수업 / 준비 중 / 잠김. Concept look = CSS vars on body (css/lessonpick.css).
import { TOC, CLASS } from './toc.js';

if (!document.querySelector('link[href^="css/lessonpick.css"]')) {
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'css/lessonpick.css'; document.head.appendChild(l);
}

const IC = {
  down: '<svg class="lp-ic" viewBox="0 0 24 24"><path d="M6 9.5l6 6 6-6"/></svg>',
  x: '<svg class="lp-ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  cal: '<svg class="lp-ic" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  lock: '<svg class="lp-ic" viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="3"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>',
  next: '<svg class="lp-ic" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  rev: '<svg class="lp-ic" viewBox="0 0 24 24"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/></svg>',
  soon: '<svg class="lp-ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/></svg>',
};
const STAR = on => `<svg class="lp-star${on ? '' : ' off'}" viewBox="0 0 24 24"><path d="M12 3.2c.4 0 .8.2 1 .6l2.2 4.5 4.9.7c.9.1 1.3 1.2.6 1.9l-3.6 3.5.9 4.9c.2.9-.8 1.6-1.6 1.2L12 18.2l-4.4 2.3c-.8.4-1.8-.3-1.6-1.2l.9-4.9-3.6-3.5c-.7-.7-.3-1.8.6-1.9l4.9-.7L11 3.8c.2-.4.6-.6 1-.6z"/></svg>`;
const DAYS = ['일', '월', '화', '수', '목', '금', '토'];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export const ALL = TOC.units.flatMap(u => u.lessons);
export const meta = n => ALL.find(l => l.n === n) || ALL[0];
export { CLASS };
const unitOf = n => meta(n).unit;

/** what the app knows about a lesson, from the engine API: content (stops), done / total stops, star average */
export function infoFromApi(api) {
  const list = api.items(), states = api.statesOf(list);
  const by = {};
  list.forEach((it, i) => {
    if (it.kind !== 'node' || it.n.stub) return;
    const n = it.L.n, s = by[n] || (by[n] = { content: true, done: 0, total: 0, stars: 0, cur: null });
    s.total++; if (states[i] === 'done') { s.done++; s.stars += api.S.done[it.key] || 0; }
    if (states[i] === 'cur' && !s.cur) s.cur = it;
  });
  return n => by[n] || { content: false, done: 0, total: 0, stars: 0, cur: null };
}

/** the state of a lesson card: lock (after the class lesson) · soon (open, no content here yet) · done · cur (this week's class) · open */
export function stateOf(n, info) {
  if (n > CLASS.lesson) return 'lock';
  const i = info(n);
  if (!i.content) return 'soon';
  if (i.total && i.done >= i.total) return 'done';
  return n === CLASS.lesson ? 'cur' : 'open';
}
const starAvg = i => (i.done ? Math.round(i.stars / i.done) : 0);

/** today's class line: "오늘 수업 12/9(수) · L3 · SB p.35–48" (weekend → 이번 주 수업) */
export function classLine() {
  const d = new Date(), wk = d.getDay() > 0 && d.getDay() < 6, m = meta(CLASS.lesson);
  return { wk, head: wk ? '오늘 수업' : '이번 주 수업', date: `${d.getMonth() + 1}/${d.getDate()}(${DAYS[d.getDay()]})`,
    code: `L${CLASS.lesson}${CLASS.cls ? ' ' + CLASS.cls : ''}`, pages: `SB p.${m.pages[0]}–${m.pages[1]}` };
}

/** the lesson button that replaces the chip rows. opts.compact → glyph + "L3" only; opts.info → progress line */
export function lessonButton(n, opts = {}) {
  const m = meta(n), i = opts.info ? opts.info(n) : null;
  const sub = i && i.total ? `${esc(m.label)} · ${i.done} / ${i.total}` : esc(m.label);
  return `<button class="lp-btn${opts.compact ? ' compact' : ''}${opts.cls ? ' ' + opts.cls : ''}" data-lpick aria-label="Choose a lesson — Unit ${m.unit} Lesson ${m.no}">
    <span class="lp-gl">${esc(m.glyph)}</span>${opts.compact ? `<b class="lp-cn">L${m.no}</b>` : `<span class="lp-tx"><b>Unit ${m.unit} · Lesson ${m.no}</b><small>${sub}</small></span>`}${IC.down}</button>`;
}
/** the 오늘 수업 pill — starts today's class lesson where it left off */
export function todayPill(opts = {}) {
  const c = classLine();
  return `<button class="lp-today${opts.compact ? ' compact' : ''}${opts.cls ? ' ' + opts.cls : ''}" data-lptoday aria-label="${c.head}">${IC.cal}<span>${c.head}</span><b>${c.code}</b></button>`;
}

/** wire every [data-lpick] / [data-lptoday] inside root. opts: { current, info, onPick(n), onToday() } */
export function bindLessonPick(root, opts) {
  root.querySelectorAll('[data-lpick]').forEach(b => b.onclick = e => { e.stopPropagation(); opts.tap?.(); openPicker(opts); });
  root.querySelectorAll('[data-lptoday]').forEach(b => b.onclick = e => { e.stopPropagation(); opts.tap?.(); (opts.onToday || (() => openPicker(opts)))(); });
}
/** the usual wiring for a shell page: info from the engine, 오늘 = start the class lesson's current stop */
export function mountLessonPick(root, api, { current, onPick }) {
  const info = infoFromApi(api);
  const onToday = () => { const c = info(CLASS.lesson).cur; if (c) { api.A.unlock(); api.startLesson(c); } else onPick(CLASS.lesson); };
  bindLessonPick(root, { current, info, onPick, onToday, tap: () => { api.A.unlock(); api.A.sfx?.tap?.(); } });
}

let open = null;
export function closePicker() {
  if (!open) return;
  const { scrim, onKey } = open; open = null;
  removeEventListener('keydown', onKey);
  scrim.classList.remove('on'); setTimeout(() => scrim.remove(), 240);
}
/** the picker: level tabs · 오늘 수업 bar · units (rings) · the unit's lessons + Review. Tablet = centred sheet, phone portrait = bottom sheet */
export function openPicker(opts) {
  closePicker();
  const info = opts.info || (() => ({ content: false, done: 0, total: 0, stars: 0 }));
  let unit = unitOf(opts.current || CLASS.lesson), level = 'K';
  const scrim = document.createElement('div'); scrim.className = 'lp-scrim';
  scrim.innerHTML = '<section class="lp-sheet" role="dialog" aria-modal="true" aria-label="Lessons"></section>';
  document.body.appendChild(scrim);
  const sheet = scrim.firstElementChild;
  const ring = u => { const ls = u.lessons.map(l => info(l.n)).filter(i => i.content && i.total); const t = ls.reduce((a, i) => a + i.total, 0), d = ls.reduce((a, i) => a + i.done, 0); return t ? Math.round(100 * d / t) : 0; };
  const unitState = u => (u.lessons[0].n > CLASS.lesson ? 'lock' : '');
  const card = l => {
    const st = stateOf(l.n, info), i = info(l.n), sel = l.n === opts.current;
    const badge = st === 'done' ? `<span class="lp-stars">${[1, 2, 3].map(k => STAR(k <= starAvg(i))).join('')}</span>`
      : st === 'cur' ? '<span class="lp-badge">이번 주 수업</span>' : st === 'lock' ? `<span class="lp-lock">${IC.lock}<em>잠김</em></span>` : st === 'soon' ? `<span class="lp-soon">${IC.soon}<em>준비 중</em></span>` : '';
    const bar = (st === 'cur' || st === 'open') && i.total ? `<span class="lp-bar"><i style="width:${Math.round(100 * i.done / i.total)}%"></i></span>` : '';
    const tap = st === 'done' || st === 'cur' || st === 'open';
    return `<${tap ? 'button' : 'div'} class="lp-card ${st}${sel ? ' sel' : ''}" ${tap ? `data-pick="${l.n}"` : ''}><span class="lp-no">L${l.no} · ${l.n}</span>
      <span class="lp-cgl">${esc(l.glyph)}</span><span class="lp-lb">${esc(l.label)}${i.total && tap ? ` <small>${i.done} / ${i.total}</small>` : ''}</span>${badge}${bar}</${tap ? 'button' : 'div'}>`;
  };
  const review = u => { const all = u.lessons.every(l => stateOf(l.n, info) === 'done'), lk = u.lessons[u.lessons.length - 1].n > CLASS.lesson;
    return `<div class="lp-card rev ${lk ? 'lock' : all ? 'soon' : 'lock'}"><span class="lp-no">Unit ${u.unit}</span><span class="lp-cgl">${IC.rev}</span><span class="lp-lb">Review</span>
      ${lk || !all ? `<span class="lp-lock">${IC.lock}<em>잠김</em></span>` : `<span class="lp-soon">${IC.soon}<em>준비 중</em></span>`}</div>`; };
  const draw = () => {
    const c = classLine(), U = TOC.units.find(u => u.unit === unit);
    const body = level !== 'K' ? `<div class="lp-empty">${IC.soon}<b>Level ${level}</b><span>준비 중</span></div>`
      : `<nav class="lp-units">${TOC.units.map(u => `<button class="lp-u${u.unit === unit ? ' on' : ''} ${unitState(u)}" data-unit="${u.unit}">
          <span><b>Unit ${u.unit}</b><small>${u.lessons.map(l => esc(l.glyph)).join(' · ')}</small></span><i class="lp-ring" style="--p:${ring(u)}"></i></button>`).join('')}</nav>
        <div class="lp-grid">${U.lessons.map(card).join('')}${review(U)}</div>`;
    sheet.innerHTML = `<header class="lp-top"><h3>Lessons</h3><div class="lp-lvl">${TOC.levels.map(v => `<button class="${v === level ? 'on' : ''}" data-level="${v}">${v}</button>`).join('')}</div>
        <button class="lp-x" data-close aria-label="Close">${IC.x}</button></header>
      <div class="lp-class">${IC.cal}<span>${c.head} <b>${c.date} · ${c.code}</b> · ${c.pages}</span><button class="lp-go" data-today>${c.wk ? '오늘 배운 것 하기' : '이번 주 수업 하기'}${IC.next}</button></div>
      <div class="lp-body${level !== 'K' ? ' empty' : ''}">${body}</div>`;
    sheet.querySelector('[data-close]').onclick = closePicker;
    sheet.querySelectorAll('[data-level]').forEach(b => b.onclick = () => { opts.tap?.(); level = b.dataset.level; draw(); });
    sheet.querySelectorAll('[data-unit]').forEach(b => b.onclick = () => { opts.tap?.(); unit = +b.dataset.unit; draw(); });
    sheet.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => { opts.tap?.(); const n = +b.dataset.pick; closePicker(); opts.onPick?.(n); });
    sheet.querySelector('[data-today]').onclick = () => { opts.tap?.(); closePicker(); (opts.onToday || (() => opts.onPick?.(CLASS.lesson)))(); };
    sheet.querySelector('.lp-u.on')?.scrollIntoView?.({ block: 'nearest', inline: 'center' });
  };
  draw();
  scrim.addEventListener('click', e => { if (e.target === scrim) closePicker(); });
  const onKey = e => { if (e.key === 'Escape') closePicker(); };
  addEventListener('keydown', onKey);
  open = { scrim, onKey };
  requestAnimationFrame(() => scrim.classList.add('on'));
}
