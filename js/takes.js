// The child's own reading takes (Fluency Reading → Record), for the parent check and the report (user 2026-12-09: report, approved
// mock/report.html). Kept ONLY on this device, in IndexedDB — never uploaded — and deleted after 7 days.
// Key: `${learnerId}|${stopKey}|${lineKey}` → { id, lid, stop, line, blob, type, at, fake }.
const DB = 'with-family-takes', STORE = 'takes', KEEP_MS = 7 * 24 * 3600 * 1000;
let dbp = null;
function db() {
  if (dbp) return dbp;
  dbp = new Promise((res, rej) => {
    try {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: 'id' });
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    } catch (e) { rej(e); }
  });
  return dbp;
}
const tx = async (mode, fn) => { const d = await db(); return new Promise((res, rej) => { const t = d.transaction(STORE, mode), s = t.objectStore(STORE); const out = fn(s); t.oncomplete = () => res(out && out.result !== undefined ? out.result : out); t.onerror = () => rej(t.error); }); };
export const takeId = (lid, stop, line) => `${lid}|${stop}|${line}`;
export async function putTake(rec) { try { await tx('readwrite', s => s.put({ ...rec, at: rec.at || Date.now() })); return true; } catch (e) { return false; } }
export async function getTake(id) { try { const d = await db(); return await new Promise(res => { const r = d.transaction(STORE).objectStore(STORE).get(id); r.onsuccess = () => res(r.result || null); r.onerror = () => res(null); }); } catch (e) { return null; } }
/** drop every take older than 7 days (called when the app or the report opens) */
export async function purgeTakes() {
  try {
    const d = await db(), cut = Date.now() - KEEP_MS;
    await new Promise(res => { const t = d.transaction(STORE, 'readwrite'), s = t.objectStore(STORE), c = s.openCursor();
      c.onsuccess = () => { const cur = c.result; if (!cur) return; if ((cur.value.at || 0) < cut) cur.delete(); cur.continue(); }; t.oncomplete = res; t.onerror = res; });
  } catch (e) { /* no IndexedDB: nothing kept */ }
}

let playing = null;
/** play a take; resolves when it ends. Returns false when there is no take (expired / never recorded) */
export async function playTake(id) {
  const t = await getTake(id); if (!t || !t.blob) return false;
  stopTake();
  const url = URL.createObjectURL(t.blob), a = new Audio(url); playing = a;
  await new Promise(res => { a.onended = a.onerror = res; a.play().catch(res); });
  URL.revokeObjectURL(url); if (playing === a) playing = null;
  return true;
}
export function stopTake() { if (playing) { try { playing.pause(); } catch (e) { /* ignore */ } playing = null; } }

/** a short silent WAV (tests / no microphone): the flow and the parent check still work */
export function silentWav(sec = 0.6, sr = 16000) {
  const n = Math.round(sec * sr), b = new ArrayBuffer(44 + n * 2), v = new DataView(b), w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
  return new Blob([b], { type: 'audio/wav' });
}

/** record one take from a MediaStream: up to maxMs, stops early after ~1.2 s of quiet once the child has spoken. Returns a Blob or null */
export async function recordTake(stream, { maxMs = 6000, onLevel } = {}) {
  if (!stream || typeof MediaRecorder === 'undefined') return null;
  let rec;
  try { rec = new MediaRecorder(stream); } catch (e) { return null; }
  const chunks = []; rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
  // quiet detection (optional): an analyser on the same stream
  let stopT = null, raf = 0, ac = null;
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)(); const an = ac.createAnalyser(); an.fftSize = 512;
    ac.createMediaStreamSource(stream).connect(an);
    const buf = new Float32Array(an.fftSize); let spoke = false, quietSince = 0;
    const tick = () => {
      an.getFloatTimeDomainData(buf); let e = 0; for (const x of buf) e += x * x; const lv = Math.sqrt(e / buf.length);
      onLevel?.(Math.min(1, lv * 8));
      const now = performance.now();
      if (lv > 0.03) { spoke = true; quietSince = 0; } else if (spoke) { quietSince = quietSince || now; if (now - quietSince > 1200 && rec.state === 'recording') rec.stop(); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  } catch (e) { /* no analyser: time limit only */ }
  const done = new Promise(res => { rec.onstop = res; });
  rec.start(); stopT = setTimeout(() => { if (rec.state === 'recording') rec.stop(); }, maxMs);
  recordTake.stop = () => { if (rec.state === 'recording') rec.stop(); };
  await done;
  clearTimeout(stopT); cancelAnimationFrame(raf); try { ac?.close(); } catch (e) { /* ignore */ }
  recordTake.stop = null;
  return chunks.length ? new Blob(chunks, { type: rec.mimeType || 'audio/webm' }) : null;
}
