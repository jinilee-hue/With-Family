// The parent report (user 2026-12-09: "학부모들한테 아이들이 활동 잘했는지에 대한 report 제공하는건 어떄?" → mock/report.html → "넣어줘").
// Reference: fluency-reading-dev.pages.dev — the child records, calls the parents ("엄마 아빠 불러요"), a parent listens line by line,
// rates, leaves a word for the child. Here:
//   openCheck(entry, api)  ② parent check overlay (child's take ▶ / native ▶ / 3 drawn faces per line, overall, a word, save, copy)
//   maybeArrival(api)      ③ the parent's word reaches the child once, on the next home
//   renderReport(el, api)  ④ the weekly report (this week, goal gauges 0–100 each, speaking, words, worksheets, how to help, copy · PDF · send)
//   mountReports(root, api, lessonN)  fills every [data-rp] placeholder a concept's parents page puts down
// Storage (this device only): checks 'pp.check.<learnerId>' (newest first) · study minutes 'pp.time.<learnerId>' = { 'YYYY-MM-DD': min }
// · takes in IndexedDB (js/takes.js, 7 days). Parent text Korean, child text English; no emoji — drawn faces, rounded stars, line icons.
import { LESSON_GOALS, STOP_GOALS, GOAL_STOPS } from './goals.js';
import { lessonButton, mountLessonPick, infoFromApi } from './lessonpick.js';
import { lessons, esc } from './shell-common.js';
import { CLASSES, sheetsFor, progress, KINDS, TEACHER } from './ws-data.js';
import { takeId, getTake, playTake, stopTake, purgeTakes } from './takes.js';

if (!document.querySelector('link[href^="css/report.css"]')) {
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'css/report.css'; document.head.appendChild(l);
}

const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } };
const lidOf = api => (api.learner?.() || { id: 'guest' }).id;
const nameOf = api => (api.learner?.() || { name: 'friend' }).name;
export const checksOf = lid => get('pp.check.' + lid, []);
const saveChecks = (lid, list) => put('pp.check.' + lid, list.slice(0, 30));
export const minutesOf = lid => get('pp.time.' + lid, {});

// ---------------------------------------------------------------- art
const P = d => `<svg class="rp-ic" viewBox="0 0 24 24">${d}</svg>`;
export const RI = {
  x: P('<path d="M6 6l12 12M18 6L6 18"/>'),
  head: P('<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>'),
  spk: P('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'),
  heart: P('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'),
  spark: P('<path d="M12 3.5c.5 2.8 1.7 4 4.5 4.5-2.8.5-4 1.7-4.5 4.5-.5-2.8-1.7-4-4.5-4.5 2.8-.5 4-1.7 4.5-4.5zM18 13c.3 1.5.9 2.1 2.5 2.5-1.6.4-2.2 1-2.5 2.5-.3-1.5-.9-2.1-2.5-2.5 1.6-.4 2.2-1 2.5-2.5z"/>'),
  muscle: P('<path d="M8 13c0-4 2-7 5-7 1.5 0 2 1 2 2s-1 1.5-2 1.5M6 19c-1-2 0-5 2-6 2.5-1 5 0 6 2 1.5-1.5 4-1 4.5 1s-1 4-4 4H8.5"/>'),
  pen: P('<path d="M4 20l4-1 10.5-10.5a2.1 2.1 0 0 0-3-3L5 16z"/>'),
  send: P('<path d="M4 12l16-7-6 16-3-6.5z"/><path d="M11 14.5l9-9.5"/>'),
  copy: P('<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
  pdf: P('<path d="M6 3.5h8l4 4V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1z"/><path d="M14 3.5V8h4M9 13h6M9 17h4"/>'),
  save: P('<path d="M5 4h11l3 3v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>'),
  mic: P('<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>'),
  cal: P('<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
  target: P('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8"/>'),
  book: P('<path d="M4 5.5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4z"/><path d="M20 5.5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z"/>'),
  sheet: P('<path d="M7 3.5h7l4 4V20a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1z"/><path d="M9 12h6M9 16h6"/>'),
  bulb: P('<path d="M9 17.5h6M10 20.5h4"/><path d="M12 3.5a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3.5z"/>'),
  lock: P('<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>'),
  report: P('<path d="M5 20V10M10 20V4M15 20v-7M20 20V8"/>'),
};
const TRI = '<i class="rp-tri"></i>';
export const STAR = (on = true) => `<svg class="rp-star${on ? '' : ' off'}" viewBox="0 0 24 24"><path d="M12 3.2c.4 0 .8.2 1 .6l2.2 4.5 4.9.7c.9.1 1.3 1.2.6 1.9l-3.6 3.5.9 4.9c.2.9-.8 1.6-1.6 1.2L12 18.2l-4.4 2.3c-.8.4-1.8-.3-1.6-1.2l.9-4.9-3.6-3.5c-.7-.7-.3-1.8.6-1.9l4.9-.7L11 3.8c.2-.4.6-.6 1-.6z"/></svg>`;
/** drawn faces, no emoji: 3 = 최고예요 (star eyes, big smile) · 2 = 잘했어요 (smile) · 1 = 좋아요 (soft smile) — praise steps only */
export const FACE = {
  3: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="#ffd34d"/><path d="M13.5 13.2l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3zM26.5 13.2l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z" fill="#e08a00"/><path d="M11.5 23c1.6 5 4.7 7.5 8.5 7.5s6.9-2.5 8.5-7.5z" fill="#7a3d00"/><path d="M15 27.4c1.4 1.1 3.1 1.6 5 1.6s3.6-.5 5-1.6" fill="#ff8a7a"/></svg>',
  2: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="#7fe0cf"/><circle cx="14.5" cy="16.5" r="2.3" fill="#11594f"/><circle cx="25.5" cy="16.5" r="2.3" fill="#11594f"/><path d="M12.5 23c1.8 4 4.3 6 7.5 6s5.7-2 7.5-6" fill="none" stroke="#11594f" stroke-width="2.6" stroke-linecap="round"/></svg>',
  1: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="#c9b8ff"/><path d="M12 17c1-1.4 2.2-2 3.4-2s2.4.6 3.4 2M21.2 17c1-1.4 2.2-2 3.4-2s2.4.6 3.4 2" fill="none" stroke="#3d2c8a" stroke-width="2.3" stroke-linecap="round"/><path d="M14.5 24.5c1.5 1.8 3.3 2.7 5.5 2.7s4-.9 5.5-2.7" fill="none" stroke="#3d2c8a" stroke-width="2.4" stroke-linecap="round"/></svg>',
};
const RATE = { 3: '최고예요', 2: '잘했어요', 1: '좋아요' };
const MSGS = [['spark', '정말 잘 읽었어!'], ['spk', '목소리가 또랑또랑했어!'], ['muscle', '끝까지 열심히 했구나!'], ['heart', '네가 자랑스러워!']];
const RARROW = '<svg class="rp-arr" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const KEEP_NOTE = '아이 녹음은 이 기기에만 저장되고, 서버로 보내지 않아요. 7일이 지나면 자동으로 지워져요.';
const when = t => { const d = new Date(t); return `${d.getMonth() + 1}월 ${d.getDate()}일(${'일월화수목금토'[d.getDay()]}) ${d.getHours() < 12 ? '오전' : '오후'} ${(d.getHours() % 12) || 12}:${String(d.getMinutes()).padStart(2, '0')}`; };
const dayK = t => { const d = new Date(t); return `${d.getMonth() + 1}월 ${d.getDate()}일(${'일월화수목금토'[d.getDay()]})`; };
/** the lesson's letter coloured at the start of a word (I am Sam.) */
const hl = (text, letter) => esc(text).replace(/\b([A-Za-z])/g, (m, c) => c.toLowerCase() === letter ? `<span class="rp-s">${c}</span>` : c);
const letterOf = n => ({ 1: 'm', 2: 'a', 3: 's' })[n] || '';

let toastT = 0;
export function toast(msg) {
  let t = document.getElementById('rpToast');
  if (!t) { t = document.createElement('div'); t.id = 'rpToast'; t.className = 'rp-toast'; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200);
}
const copyText = async txt => { try { await navigator.clipboard.writeText(txt); return true; } catch (e) { const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (er) { /* ignore */ } ta.remove(); return true; } };

// ---------------------------------------------------------------- checks
/** a finished recording waits for the parents (the child tapped "Later", or closed the check without saving) */
export function addPending(api, e) {
  const lid = lidOf(api), list = checksOf(lid).filter(c => !(c.status === 'pending' && c.key === e.key));
  const entry = { id: `${e.key}|${e.recAt}`, status: 'pending', seen: true, ...e };
  saveChecks(lid, [entry, ...list]); return entry;
}
function saveCheck(lid, entry) { const list = checksOf(lid).filter(c => c.id !== entry.id && !(c.status === 'pending' && c.key === entry.key)); saveChecks(lid, [entry, ...list]); }
const checkText = (e, who) => [`[With Family] ${who} · ${e.name} (Lesson ${e.lesson})`, `녹음 ${when(e.recAt)} · 확인 ${e.savedAt ? dayK(e.savedAt) : '-'}`,
  ...e.lines.map(l => `- ${l.text}  ${RATE[e.rates?.[l.key]] || '-'}`), `전체 평가: ${RATE[e.overall] || '-'}`, e.msg ? `아이에게 한마디: ${e.msg}` : ''].filter(Boolean).join('\n');

/** ② the parent check. Resolves true when saved, false when closed. */
export function openCheck(entry, api) {
  return new Promise(async res => {
    const lid = lidOf(api), who = nameOf(api), L = letterOf(entry.lesson), learner = api.learner?.() || { buddy: 'bobo' };
    const e = { rates: {}, overall: 0, msg: '', ...entry, rates: { ...(entry.rates || {}) } };
    const has = {}; for (const l of e.lines) has[l.key] = !!(await getTake(takeId(lid, e.key, l.key)));
    const ov = document.createElement('div'); ov.className = 'rp-ov rp-check-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', '부모님 확인');
    const faces = k => `<div class="rp-faces" data-line="${k}">${[3, 2, 1].map(r => `<button class="rp-face f${r}${e.rates[k] === r ? ' on' : ''}" data-rate="${r}" aria-label="${RATE[r]}">${FACE[r]}</button>`).join('')}</div>`;
    ov.innerHTML = `<div class="rp-check">
      <header class="rp-ch-top"><div class="rp-ch-tt"><h2>부모님 확인</h2><span>Lesson ${e.lesson} · ${esc(e.name)}</span></div>
        <div class="rp-ch-meta"><span class="rp-when">녹음 ${when(e.recAt)}</span><span class="rp-who"><img src="assets/img/chars/${learner.buddy || 'bobo'}-jump.webp" alt="">${esc(who)}</span>
        <button class="rp-x" data-close aria-label="닫기">${RI.x}</button></div></header>
      <p class="rp-hint">${RI.head}아이의 녹음을 들어 보고, 줄마다 표정을 골라 주세요.</p>
      <div class="rp-ch-grid"><div class="rp-lines">${e.lines.map(l => `<div class="rp-ln"><b>${hl(l.text, L)}</b>
          <button class="rp-play kid" data-take="${l.key}" ${has[l.key] ? '' : 'disabled'}>${TRI}${has[l.key] ? '아이 소리' : '녹음 없음'}</button>
          <button class="rp-play nat" data-nat="${l.key}">${RI.spk}원어민</button>${faces(l.key)}</div>`).join('')}</div>
        <aside class="rp-side"><div class="rp-box"><h4>전체 평가 <small>줄을 다 듣고 한 번</small></h4>
            <div class="rp-overall">${[3, 2, 1].map(r => `<button class="f${r}${e.overall === r ? ' on' : ''}" data-overall="${r}">${FACE[r]}<span>${RATE[r]}</span></button>`).join('')}</div></div>
          <div class="rp-box"><h4>아이에게 한마디</h4><div class="rp-msgs">${MSGS.map(([ic, t]) => `<button class="${e.msg === t ? 'on' : ''}" data-msg="${t}">${RI[ic]}${t}</button>`).join('')}</div>
            <label class="rp-mine">${RI.pen}<input type="text" maxlength="40" placeholder="직접 써도 돼요" value="${MSGS.some(m => m[1] === e.msg) ? '' : esc(e.msg || '')}"></label></div>
          <div class="rp-foot"><span>확인 ${dayK(Date.now())}</span><span class="rp-cnt"></span></div>
          <div class="rp-acts"><button class="rp-btn dark" data-save>${RI.save}기록 저장하기</button><button class="rp-btn ghost" data-copy>${RI.copy}결과 복사</button></div>
          <p class="rp-note rp-need"></p><p class="rp-note">${KEEP_NOTE}</p></aside></div></div>`;
    document.body.appendChild(ov);
    requestAnimationFrame(() => ov.classList.add('in'));
    const $ = s => ov.querySelector(s), $$ = s => [...ov.querySelectorAll(s)];
    const sync = () => {
      const n = e.lines.filter(l => e.rates[l.key]).length, ok = n === e.lines.length && e.overall;
      $('.rp-cnt').textContent = `확인한 줄 ${n} / ${e.lines.length}`;
      $('[data-save]').classList.toggle('off', !ok);
      $('.rp-need').textContent = ok ? '' : `${e.lines.length}줄과 전체 평가를 고르면 저장할 수 있어요`;
    };
    const close = saved => { stopTake(); api.A?.stopVoice?.(); ov.classList.remove('in'); setTimeout(() => ov.remove(), 220); res(saved); };
    $$('[data-rate]').forEach(b => b.onclick = () => { const k = b.parentElement.dataset.line; e.rates[k] = +b.dataset.rate; b.parentElement.querySelectorAll('.rp-face').forEach(x => x.classList.toggle('on', x === b)); api.A?.sfx?.tap?.(); sync(); });
    $$('[data-overall]').forEach(b => b.onclick = () => { e.overall = +b.dataset.overall; $$('[data-overall]').forEach(x => x.classList.toggle('on', x === b)); api.A?.sfx?.tap?.(); sync(); });
    $$('[data-msg]').forEach(b => b.onclick = () => { e.msg = b.dataset.msg; $$('[data-msg]').forEach(x => x.classList.toggle('on', x === b)); $('.rp-mine input').value = ''; });
    $('.rp-mine input').oninput = ev => { const v = ev.target.value.trim(); if (v) { e.msg = v; $$('[data-msg]').forEach(x => x.classList.remove('on')); } };
    $$('[data-take]').forEach(b => b.onclick = async () => { api.A?.stopVoice?.(); b.classList.add('playing'); const ok = await playTake(takeId(lid, e.key, b.dataset.take)); b.classList.remove('playing'); if (!ok) toast('녹음이 없어요 (7일이 지나 지워졌을 수 있어요)'); });
    $$('[data-nat]').forEach(b => b.onclick = () => { stopTake(); api.A?.unlock?.(); api.A?.stopVoice?.(); api.A?.say?.('x:' + b.dataset.nat); });
    $('[data-copy]').onclick = async () => { await copyText(checkText(e, who)); toast('결과를 복사했어요'); };
    $('[data-save]').onclick = () => {
      if ($('[data-save]').classList.contains('off')) { sync(); $('.rp-need').classList.remove('shake'); void $('.rp-need').offsetWidth; $('.rp-need').classList.add('shake'); return; }
      Object.assign(e, { status: 'saved', savedAt: Date.now(), seen: !e.msg });
      saveCheck(lid, e); toast('기록을 저장했어요'); api.A?.sfx?.good?.(); close(true);
    };
    $('[data-close]').onclick = () => { if (e.status !== 'saved') addPending(api, entry); close(false); };
    ov.onclick = ev => { if (ev.target === ov) $('[data-close]').click(); };
    sync();
  });
}

// ---------------------------------------------------------------- ③ the parent's word arrives (once)
let arriving = false;
export function maybeArrival(api) {
  if (arriving || document.body.dataset.screen !== 'shell') return;
  const lid = lidOf(api), list = checksOf(lid), e = list.find(c => c.status === 'saved' && c.msg && !c.seen);
  if (!e) return;
  arriving = true;
  const who = nameOf(api);
  const ov = document.createElement('div'); ov.className = 'rp-ov rp-arrive-ov';
  ov.innerHTML = `<div class="rp-arrive"><img class="rp-ar-tata" src="assets/img/chars/tata-jump.webp" alt="">
    <span class="rp-tag">${RI.heart}엄마가 한마디 남겼어요</span><h2>Great reading, ${esc(who)}!</h2><p>${esc(e.name)} · Lesson ${e.lesson}</p>
    <div class="rp-ar-stars">${[1, 2, 3].map(k => STAR(k <= (e.overall || 3))).join('')}</div>
    <div class="rp-ar-msg">${RI.spark}<span>${esc(e.msg)}</span></div>
    <button class="rp-btn dark big" data-thanks>${RI.heart}Thank you!</button></div>`;
  document.body.appendChild(ov); requestAnimationFrame(() => ov.classList.add('in'));
  api.A?.sfx?.star?.(0);
  ov.querySelector('[data-thanks]').onclick = () => {
    api.A?.unlock?.(); api.A?.sfx?.good?.();
    saveChecks(lid, checksOf(lid).map(c => c.id === e.id ? { ...c, seen: true } : c));
    ov.classList.remove('in'); setTimeout(() => { ov.remove(); arriving = false; }, 220);
  };
}

// ---------------------------------------------------------------- demo (?demo=N): study minutes + one saved check, so the report isn't empty
export function seedDemo(lid, weekDays, days) {
  const t = minutesOf(lid); let changed = false;
  weekDays.forEach((d, i) => { if (days.includes(d) && !t[d]) { t[d] = [14, 22, 18, 25, 12][i]; changed = true; } });
  if (changed) put('pp.time.' + lid, t);
  if (!checksOf(lid).some(c => c.key === 'L3.fluency')) {
    const at = Date.now() - 26 * 3600 * 1000;
    const lines = [{ key: 'iamsam', text: 'I am Sam.' }, { key: 'icansee', text: 'I can see.' }, { key: 'iseeaman', text: 'I see a man.' }, { key: 'icanseesam', text: 'I can see Sam.' }];
    saveChecks(lid, [{ id: `L3.fluency|${at}`, key: 'L3.fluency', lesson: 3, stop: 'fluency', name: 'Fluency Reading', lines, recAt: at, status: 'saved', savedAt: at + 600000,
      rates: { iamsam: 3, icansee: 3, iseeaman: 2, icanseesam: 2 }, overall: 3, msg: '정말 잘 읽었어!', seen: true, demo: true }, ...checksOf(lid)]);
  }
}

// ---------------------------------------------------------------- ④ the weekly report
export function renderReport(el, api, opts = {}) {
  purgeTakes();
  const lid = lidOf(api), who = nameOf(api), learner = api.learner?.() || { buddy: 'bobo' };
  const ls = lessons(api), open = ls.filter(x => x.open);
  let n = opts.lessonN || el.dataset.lesson || api.focusN || 3; n = +n;
  const l = open.find(x => x.n === n) || open[open.length - 1]; n = l.n;
  const G = LESSON_GOALS[n] || { goals: [], words: [] }, L = letterOf(n);
  const week = api.weekDays(), ti = api.todayIdx(), mins = minutesOf(lid);
  const daysOn = week.map(d => api.S.days.includes(d));
  const stars = l.stops.reduce((a, x) => a + (x.stars || 0), 0);
  const weekMin = Math.round(week.reduce((a, d) => a + (mins[d] || 0), 0));
  const byId = Object.fromEntries(l.stops.map(x => [x.it.n.id, x]));
  const gauges = G.goals.map((g, i) => { const ids = (GOAL_STOPS[n] || [])[i] || [], have = ids.filter(id => byId[id]);
    const v = have.length ? Math.round(100 * have.reduce((a, id) => a + (byId[id].stars || 0), 0) / (3 * have.length)) : 0; return { ...g, v, ids: have.length }; });
  const checks = checksOf(lid).filter(c => c.lesson === n), saved = checks.filter(c => c.status === 'saved'), pending = checks.filter(c => c.status === 'pending');
  const last = saved[0];
  const weak = [...new Set(api.S.weak || [])].filter(w => /^[a-z]+$/.test(w)).slice(0, 8);
  const good = [...new Set(api.S.good || [])].filter(w => /^[a-z]+$/.test(w) && !weak.includes(w)).slice(-8).reverse();
  const c = CLASSES.find(x => x.n === n), sheets = c ? sheetsFor(c, learner) : [], wp = progress(lid);
  const nexts = l.stops.filter(x => x.st !== 'done').slice(0, 2).map(x => ({ x, g: STOP_GOALS[x.it.n.id] })).filter(o => o.g);
  const range = `${+week[0].slice(5, 7)}월 ${+week[0].slice(8)}일(월) ~ ${+week[4].slice(8)}일(금)`;
  const word = (w, cls) => `<button class="rp-wd ${cls}" data-w="${w}"><img src="assets/words/${w}.webp" alt="" onerror="this.remove()">${w === 'sam' ? 'Sam' : w}${RI.spk}</button>`;
  const tone = v => v >= 80 ? 'hi' : v >= 50 ? 'mid' : v > 0 ? 'lo' : 'zero';
  el.classList.add('rp-root'); el.dataset.lesson = n;
  el.innerHTML = `<div class="rp">
    <header class="rp-hd"><img class="rp-av" src="assets/img/chars/${learner.buddy || 'bobo'}-jump.webp" alt=""><div><h3>${esc(who)}의 이번 주</h3><p>Lesson ${n} · ${l.up}${l.letter} · ${range}</p></div>
      ${opts.switch === false ? '' : `<div class="rp-ls rp-lp">${lessonButton(n, { info: infoFromApi(api) })}</div>`}</header>
    <div class="rp-g">
      <section class="rp-bx rp-c12"><h4>${RI.cal}이번 주 요약 <small>${dayK(Date.now())} 기준</small></h4><div class="rp-sum">
        <div class="rp-days-w"><small>학습한 날</small><div class="rp-days">${['월', '화', '수', '목', '금'].map((d, i) => `<span class="${daysOn[i] ? 'on' : ''}${i === ti ? ' today' : ''}">${d}</span>`).join('')}</div></div>
        <div><small>끝낸 칸</small><b>${l.done}<em>/ ${l.total}</em></b></div><div><small>모은 별</small><b>${stars}<em>개</em></b></div><div><small>공부 시간</small><b>${weekMin}<em>분</em></b></div></div></section>
      <section class="rp-bx rp-c7"><h4>${RI.target}레슨 목표별 진행 <small>목표마다 0~100 · 각각 따로</small></h4><div class="rp-gauges">
        ${gauges.map(g => `<div class="rp-ga ${tone(g.v)}"><b>${esc(g.t)}<small>${esc(g.d)}</small></b><div class="rp-bar"><i style="width:${Math.max(g.v, 2)}%"></i></div><span>${g.v}</span></div>`).join('')}</div></section>
      <section class="rp-bx rp-c5"><h4>${RI.mic}말하기 · 부모님 확인 <small>${last ? dayK(last.savedAt || last.recAt) : ''}</small></h4>
        ${pending.map(p => `<button class="rp-pend" data-pend="${esc(p.id)}">${RI.head}<span><b>${esc(p.name)}</b> 녹음을 기다려요 · ${when(p.recAt)}</span><em>확인하기</em></button>`).join('')}
        ${last ? `<div class="rp-spk">${last.lines.map(x => `<div class="rp-sl"><b>${hl(x.text, L)}</b><button class="rp-p" data-take="${esc(last.key)}|${x.key}" aria-label="아이 소리">${TRI}</button><span class="rp-mini">${FACE[last.rates?.[x.key] || 1]}</span></div>`).join('')}</div>
          ${last.msg ? `<div class="rp-said">${RI.heart}<span>남긴 한마디 · “${esc(last.msg)}” · 전체 평가 ${RATE[last.overall] || '-'}</span></div>` : ''}`
          : pending.length ? '' : (() => {   // where to record (user 2026-12-09: "어디로 가야 할수 있어?") — the stop's place + a button that opens it
            if (n === 1) return '<p class="rp-empty">Lesson 1에는 녹음 칸이 없어요. Lesson 2 · 3의 Fluency 칸에서 녹음해요.</p>';
            const fs = l.stops.find(x => /fluency/.test(x.it.n.id)) || l.stops[0], at = l.stops.indexOf(fs) + 1;
            return `<p class="rp-empty">아이가 <b>Lesson ${n} · ${at}번째 칸 “${esc(fs.it.n.name)}”</b>에서 문장을 녹음하고 “엄마 아빠 불러요”를 누르면 여기서 들을 수 있어요.</p>
              <button class="rp-go" data-gofluency="${n}">${RI.mic}<span>${esc(fs.it.n.name)} 하러 가기</span>${RARROW}</button>`; })()}
        <p class="rp-note">${KEEP_NOTE}</p></section>
      <section class="rp-bx rp-c7"><h4>${RI.book}낱말 <small>누르면 소리</small></h4>
        <p class="rp-lbl">잘한 낱말 · 첫 시도에 맞혔어요</p><div class="rp-wds">${good.length ? good.map(w => word(w, 'ok')).join('') : '<span class="rp-empty">아직 기록이 없어요</span>'}</div>
        <p class="rp-lbl">다시 볼 낱말 · 다음 워크시트에 들어가요</p><div class="rp-wds">${weak.length ? weak.map(w => word(w, 're')).join('') : '<span class="rp-empty">없어요 — 잘하고 있어요</span>'}</div></section>
      <section class="rp-bx rp-c5"><h4>${RI.sheet}워크시트 <small>${c ? `${TEACHER} · ${c.date} 수업` : ''}</small></h4><div class="rp-ws">
        ${sheets.length ? sheets.map(s => { const r = wp[s.id], k = KINDS[s.kind], t = typeof k.t === 'function' ? k.t(s.c) : k.t;
          return `<div class="rp-wsr"><span>${esc(t)}</span>${r && r.st === 'done' ? `<span class="rp-st2">${[1, 2, 3].map(q => STAR(q <= (r.stars || 0))).join('')}</span>` : `<em class="${r ? 'doing' : 'new'}">${r ? '하는 중' : '새로'}</em>`}</div>`; }).join('') : '<p class="rp-empty">이 레슨 워크시트가 아직 없어요</p>'}</div></section>
      <section class="rp-bx rp-c12"><h4>${RI.bulb}다음에 이렇게 도와주세요</h4>
        ${nexts.length ? nexts.map(o => `<div class="rp-tip">${RI.bulb}<span><b>${esc(o.x.it.n.name)}</b> — ${esc(o.g.how)}</span></div>`).join('') : `<div class="rp-tip">${RI.bulb}<span>이 레슨의 칸을 모두 끝냈어요. 별이 2개 이하인 칸을 한 번 더 해 보세요.</span></div>`}
        ${gauges.filter(g => g.ids && g.v < 50).slice(0, 1).map(g => `<div class="rp-tip">${RI.target}<span><b>${esc(g.t)}</b> — 게이지가 아직 낮아요. ${esc(g.d)}</span></div>`).join('')}
        <div class="rp-share"><button class="rp-btn ghost" data-rcopy>${RI.copy}결과 복사</button><button class="rp-btn ghost" data-rpdf>${RI.pdf}PDF 저장 (A4 가로)</button><button class="rp-btn dark" data-rsend>${RI.send}선생님께 보내기</button></div></section>
    </div></div>`;
  const $$ = s => [...el.querySelectorAll(s)];
  $$('[data-rpl]').forEach(b => b.onclick = () => { api.A?.sfx?.tap?.(); renderReport(el, api, { ...opts, lessonN: +b.dataset.rpl }); });
  if (opts.switch !== false) mountLessonPick(el, api, { current: n, onPick: m => renderReport(el, api, { ...opts, lessonN: m }) });
  $$('[data-w]').forEach(b => b.onclick = () => { api.A?.unlock?.(); api.A?.stopVoice?.(); api.A?.say?.('w:' + b.dataset.w); });
  $$('[data-take]').forEach(b => b.onclick = async () => { const [k, line] = b.dataset.take.split('|'); b.classList.add('playing'); const ok = await playTake(takeId(lid, k, line));
    b.classList.remove('playing'); if (!ok) toast(last?.demo ? '데모 기록이라 녹음이 없어요' : '녹음이 없어요 (7일이 지나 지워졌을 수 있어요)'); });
  $$('[data-gofluency]').forEach(b => b.onclick = () => { const n = +b.dataset.gofluency; const l = lessons(api).find(x => x.n === n);
    const fs = l && (l.stops.find(x => /fluency/.test(x.it.n.id)) || l.stops[0]); if (!fs) return; api.A?.unlock?.(); api.startLesson(fs.it); });
  $$('[data-pend]').forEach(b => b.onclick = async () => { const p = checks.find(x => x.id === b.dataset.pend); if (!p) return; await openCheck(p, api); renderReport(el, api, opts); });
  el.querySelector('[data-rcopy]').onclick = async () => {
    const txt = [`[With Family] ${who} · Lesson ${n} · ${range}`, `학습한 날 ${daysOn.filter(Boolean).length}일 · 끝낸 칸 ${l.done}/${l.total} · 별 ${stars}개 · 공부 ${weekMin}분`,
      ...gauges.map(g => `- ${g.t}: ${g.v}`), last ? `말하기(${last.name}): 전체 ${RATE[last.overall] || '-'}${last.msg ? ` · "${last.msg}"` : ''}` : '',
      weak.length ? `다시 볼 낱말: ${weak.join(', ')}` : ''].filter(Boolean).join('\n');
    await copyText(txt); toast('결과를 복사했어요');
  };
  el.querySelector('[data-rpdf]').onclick = () => printReport(el);
  el.querySelector('[data-rsend]').onclick = () => { api.A?.sfx?.good?.(); toast(`${TEACHER} 선생님께 보냈어요`); };
}

/** print only the report, A4 landscape (user rule: PDF는 무조건 A4 가로) */
export function printReport(el) {
  const box = document.createElement('div'); box.id = 'rpPrint'; box.className = 'rp-root'; box.innerHTML = el.innerHTML;
  box.querySelectorAll('.rp-share, .rp-ls').forEach(x => x.remove());
  document.body.appendChild(box); document.documentElement.classList.add('rp-print');
  const done = () => { document.documentElement.classList.remove('rp-print'); box.remove(); removeEventListener('afterprint', done); };
  addEventListener('afterprint', done);
  setTimeout(() => { try { window.print(); } catch (e) { done(); } }, 60);
}

/** a concept's parents page puts <div data-rp></div> where the report goes; call after each render */
export function mountReports(root, api, lessonN, opts = {}) {
  root.querySelectorAll('[data-rp]').forEach(el => renderReport(el, api, { lessonN, ...opts }));
}
