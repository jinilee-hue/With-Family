// Sound (adapted from Phonics Run): lesson-pack word clips + the letter sound /m/, tutor lines (EN t:* / KO k:*, the one
// tutor voice of the phonics games — tools/build_voice.py → js/voice.js + assets/voice) and small synthesized effects.
// One AudioContext, made on the first touch. Every voice clip has a safety timer (clip length + 0.8 s) so nothing waits
// forever (phonics-kit rule). The language toggle switches tutor lines only.
const MUTE_KEY = 'phonics-path.muted', LANG_KEY = 'phonics-path.lang';
const A = { ctx: null, master: null, sfxBus: null, voiceBus: null, muted: false, lang: 'ko', talking: 0, listening: false };
try { A.muted = localStorage.getItem(MUTE_KEY) === '1'; } catch (e) { /* storage blocked */ }
try { A.lang = localStorage.getItem(LANG_KEY) || 'ko'; } catch (e) { /* first visit: Korean */ }
window.Sound = A;              // js/mic.js reads Sound.talking

let VOICE = null;
const voiceReady = import('./voice.js').then(m => { VOICE = m.VOICE; }).catch(() => { VOICE = null; });

export function unlock() {
  if (!A.ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    A.ctx = new AC();
    A.master = A.ctx.createGain(); A.master.gain.value = A.muted ? 0 : 1; A.master.connect(A.ctx.destination);
    A.sfxBus = A.ctx.createGain(); A.sfxBus.gain.value = 0.5; A.sfxBus.connect(A.master);
    A.voiceBus = A.ctx.createGain(); A.voiceBus.gain.value = 1.0; A.voiceBus.connect(A.master);
  }
  if (A.ctx.state === 'suspended') A.ctx.resume();
}
export const ctx = () => A.ctx;
export const isMuted = () => A.muted;
export function setMuted(m) {
  A.muted = m;
  try { localStorage.setItem(MUTE_KEY, m ? '1' : '0'); } catch (e) { /* ignore */ }
  if (A.master) A.master.gain.setTargetAtTime(m ? 0 : 1, A.ctx.currentTime, 0.03);
}
export const lang = () => A.lang;
export function setLang(l) { A.lang = l; try { localStorage.setItem(LANG_KEY, l); } catch (e) { /* ignore */ } }

const buffers = {}, loading = {};
async function clipInfo(key) {
  await voiceReady;
  const c = VOICE?.clips?.[key];
  return c ? { url: `assets/voice/${c[0]}`, start: c[1], gain: c[2], dur: c[3] } : null;
}
function loadUrl(url) {
  if (buffers[url]) return Promise.resolve(buffers[url]);
  if (!loading[url]) {
    loading[url] = fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(b => new Promise((res, rej) => {
        const go = () => A.ctx.decodeAudioData(b, res, rej);
        if (A.ctx) go(); else { const iv = setInterval(() => { if (A.ctx) { clearInterval(iv); go(); } }, 200); }
      }))
      .then(buf => (buffers[url] = buf)).catch(() => null);
  }
  return loading[url];
}
export async function preload(keys) { for (const k of keys) { const c = await clipInfo(k); if (c) loadUrl(c.url); } }

let voice = null, voiceSeq = 0;
export const voiceBusy = () => !!voice && A.ctx && A.ctx.currentTime < voice.end;
/** tutor line 't:key' (→ 'k:key' in Korean), word 'w:moon', letter sound 's:m', sentence 'x:pour'. Cuts the clip before. */
export async function say(key) {
  if (!A.ctx) return;
  if (key.startsWith('t:') && A.lang === 'ko') key = 'k:' + key.slice(2);
  const my = ++voiceSeq;
  const c = await clipInfo(key);
  if (!c || my !== voiceSeq) return;
  const buf = await loadUrl(c.url);
  if (!buf || my !== voiceSeq) return;
  stopVoice(true);
  const src = A.ctx.createBufferSource(); src.buffer = buf;
  const g = A.ctx.createGain(); g.gain.value = c.gain;
  src.connect(g); g.connect(A.voiceBus);
  const dur = c.dur || buf.duration - c.start;
  src.start(0, c.start, dur);
  voice = { src, end: A.ctx.currentTime + dur };
  A.talking++;
  document.documentElement.classList.add('talking');
  return new Promise(res => {
    let done = false;
    const fin = () => {
      if (done) return; done = true; A.talking = Math.max(0, A.talking - 1);
      if (!A.talking) document.documentElement.classList.remove('talking');
      res();
    };
    const t = setTimeout(fin, (dur + 0.8) * 1000);
    src.onended = () => { clearTimeout(t); fin(); };
    src._fin = () => { clearTimeout(t); fin(); };
  });
}
/** clips in a row; numbers are pauses in seconds. A new seq / stopVoice() cancels the rest. */
let seqTok = 0;
export async function seq(list, gap = 0.06) {
  const tok = ++seqTok;
  for (const k of list) {
    if (tok !== seqTok) return false;
    if (typeof k === 'number') { await wait(k * 1000); continue; }
    await say(k);
    if (tok !== seqTok) return false;
    await wait(gap * 1000);
  }
  return true;
}
/** "/m/ /m/ moon" */
export const chant = w => seq(['s:m', 0.1, 's:m', 0.18, 'w:' + w], 0.04);
export function stopVoice(keepSeq) {
  if (!keepSeq) { voiceSeq++; seqTok++; }
  if (voice) { const v = voice; voice = null; try { v.src.onended = null; v.src.stop(); } catch (e) { /* ignore */ } v.src._fin?.(); }
}
export function setListening(v) { A.listening = v; }
const wait = ms => new Promise(r => setTimeout(r, ms));

// ---------------------------------------------------------------- effects
function env(g, t0, a, peak, dur) {
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(peak, t0 + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
}
function tone(type, f0, f1, dur, peak = 0.3, delay = 0, a = 0.005) {
  if (!A.ctx) return;
  const t0 = A.ctx.currentTime + delay;
  const o = A.ctx.createOscillator(), g = A.ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t0);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t0 + dur * 0.9);
  env(g, t0, a, peak, dur);
  o.connect(g); g.connect(A.sfxBus); o.start(t0); o.stop(t0 + dur + 0.02);
}
function noise(dur, peak, f0, f1, delay = 0, q = 0.8) {
  if (!A.ctx) return;
  const t0 = A.ctx.currentTime + delay, n = Math.floor(A.ctx.sampleRate * dur);
  const b = A.ctx.createBuffer(1, n, A.ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = A.ctx.createBufferSource(); s.buffer = b;
  const f = A.ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
  const g = A.ctx.createGain(); env(g, t0, 0.01, peak, dur);
  s.connect(f); f.connect(g); g.connect(A.sfxBus); s.start(t0); s.stop(t0 + dur + 0.02);
}
export const sfx = {
  tap() { tone('triangle', 660, 880, 0.08, 0.12); },
  pop() { tone('sine', 420, 980, 0.1, 0.22); },
  good() { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, 0.2, 0.2, i * 0.055)); noise(0.3, 0.04, 6000, 9000, 0.05, 2); },
  bad() { tone('triangle', 330, 196, 0.26, 0.2); tone('sine', 247, 147, 0.3, 0.1, 0.04); },
  heart() { tone('triangle', 620, 200, 0.42, 0.22); },
  listen() { tone('sine', 880, 1175, 0.12, 0.14); },
  locked() { tone('triangle', 392, 392, 0.12, 0.18); tone('triangle', 330, 330, 0.18, 0.18, 0.12); },
  star(i = 0) { const f = [988, 1175, 1397][i] || 1397; tone('triangle', f, f * 1.5, 0.22, 0.2); noise(0.25, 0.04, 7000, 9500, 0.02, 2); },
  stroke() { tone('sine', 700, 1050, 0.12, 0.12); },
  clear() {
    const n = [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.36], [784, 0.54], [1047, 0.66]];
    n.forEach(([f, d]) => { tone('square', f, f, 0.2, 0.04, d); tone('triangle', f, f, 0.24, 0.18, d); });
    tone('triangle', 1319, 1319, 0.7, 0.2, 0.8);
  },
  hop() { tone('sine', 300, 720, 0.18, 0.2); tone('triangle', 600, 1200, 0.12, 0.06, 0.02); },
  chest() { noise(0.5, 0.08, 300, 3000, 0, 1.2); [784, 988, 1175, 1568].forEach((f, i) => tone('sine', f, f, 0.5, 0.12, 0.2 + i * 0.08)); },
};
