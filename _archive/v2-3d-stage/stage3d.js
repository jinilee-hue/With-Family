// Lesson stage = a small clay garden seen at eye level: Tata on the left, the question's things standing on the grass
// (picture cards, clay letter blocks, O / X, a tracing board, the big letters). Taps are raycast; feedback is physical
// (a right card hops and throws confetti, a wrong one wobbles and fades, Tata jumps for joy or wobbles).
import { THREE, clay, shade, rr, setSeed, C, V3, slabGeo, canvasTex, unlit, contactShadow, skyDome, sparkles, pick, rayFrom, toScreen,
  damp, clamp, lerp, tickers, anim, burst, clayLetter, strokeBox, discGeo, ENV } from './gfx.js';
import { PAL, tree, bush, flowers, mushroom, rock, star3d, roundedBox } from './props.js';
import { Guide2D } from './guide2d.js';
import { STROKES } from './course.js';

const imgCache = {};
function pictureTex(w) {
  if (imgCache[w]) return imgCache[w];
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const img = new Image(); img.src = `assets/words/${w}.webp`;
  img.onload = () => {
    const g = c.getContext('2d'), r = 60;
    g.save(); g.beginPath(); g.roundRect(0, 0, S, S, r); g.clip();
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, S, S);
    g.drawImage(img, 0, 0, S, S); g.restore();
    t.needsUpdate = true;
  };
  return (imgCache[w] = t);
}
const letterCol = { M: 0x5b8def, m: 0xff7f9f, N: 0x8f7ff0, n: 0x8f7ff0, W: 0x3fc6a0, w: 0x3fc6a0, u: 0xffa64d, U: 0xffa64d };

export function buildStage() {
  setSeed(5);
  const scene = new THREE.Scene();
  scene.environment = ENV; scene.environmentIntensity = 0.45;
  scene.fog = new THREE.Fog(0xd6eef6, 22, 60);
  scene.background = C(0xcdebf6);
  const camera = new THREE.PerspectiveCamera(32, innerWidth / innerHeight, 0.1, 1200);
  const hemi = new THREE.HemisphereLight(0xe2f3ff, 0xf3e0c0, 1.15);
  const sun = new THREE.DirectionalLight(0xfff0dc, 2.2);
  sun.position.set(-6, 12, 9); sun.target.position.set(0.5, 0, 0);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 8, bottom: -6, near: 1, far: 40 });
  sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4;
  const fill = new THREE.DirectionalLight(0xffffff, 0.45); fill.position.set(6, 4, 10);
  scene.add(hemi, sun, sun.target, fill);
  scene.add(skyDome(0x9fd6f2, 0xcdebf6, 0xf6f2e0));

  // ---- the garden around the stage
  const gg = new THREE.PlaneGeometry(90, 60, 90, 60); gg.rotateX(-Math.PI / 2); gg.translate(0, 0, -18);
  { const p = gg.getAttribute('position'), col = new Float32Array(p.count * 3), c = new THREE.Color(), a = C(0xa9de8d), b = C(0xc6eca2), d = C(0x8ccd7c);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), back = Math.max(0, -z - 6);
      const h = Math.min(4, back * back * 0.02) * (0.6 + 0.4 * Math.sin(x * 0.25 + z * 0.1));
      p.setY(i, h);
      const n = 0.5 + 0.5 * Math.sin(x * 0.5 + Math.cos(z * 0.4) * 2);
      const spot = Math.max(0, 1 - Math.hypot((x - 0.8) / 8, (z - 0.4) / 3.4));     // a sunlit patch where the things stand
      c.copy(a).lerp(b, n * 0.5).lerp(d, Math.min(1, h / 3) * 0.6).lerp(C(0xd4f2b0), spot * 0.6); col.set([c.r, c.g, c.b], i * 3);
    }
    gg.setAttribute('color', new THREE.BufferAttribute(col, 3)); gg.computeVertexNormals(); }
  const ground = new THREE.Mesh(gg, clay(0xffffff, { vc: true, rough: 0.95, sheen: 0.25 })); ground.receiveShadow = true; scene.add(ground);
  // a soft round "stage" patch where things stand
  const add = (o, x, z, ry = rr(0, 6.28)) => { o.position.set(x, 0, z); o.rotation.y = ry; scene.add(o); return o; };
  for (let x = -16; x <= 17; x += rr(1.6, 2.6)) {
    const k = Math.random();
    add(k < 0.45 ? tree('round', null, rr(1.1, 1.5)) : k < 0.7 ? tree('cone', null, rr(1.1, 1.5)) : k < 0.86 ? tree('puff', null, rr(1, 1.3)) : tree('blossom', null, rr(1, 1.3)), x, rr(-9, -6.5));
    if (Math.random() < 0.7) add(tree(Math.random() < 0.5 ? 'round' : 'cone', null, rr(1.2, 1.7)), x + rr(-0.8, 0.8), rr(-14, -11));
  }
  [[-8.4, -2.6], [9.6, -2.2], [-7.6, 2.2], [9.2, 2.6]].forEach(([x, z], i) => add(i % 2 ? bush(null, 1.2) : mushroom(i ? 0x7fb8ff : 0xff6b6b, 0.9), x, z));
  [[-6.2, -3.6], [7.4, -3.8], [-2.5, -4.6], [3.8, -4.8], [-9.6, 0.4], [10.4, 0.2]].forEach(([x, z]) => add(flowers(7, 1.3), x, z));
  add(rock(1.1), 8.4, -4.4); add(rock(0.8), -9.2, -4.2);
  // the near grass (seen on 4:3 screens): flower patches, a bush and little mushrooms at the front corners
  [[-6.6, 4.2], [-2.6, 5.0], [2.2, 5.2], [6.4, 4.4], [9.8, 3.4], [-10, 3.6]].forEach(([x, z]) => add(flowers(8, 1.4), x, z));
  add(bush(null, 1.3), -8.8, 5.2); add(bush(null, 1.1), 10.4, 5.6); add(mushroom(0xff6b6b, 0.7), 7.8, 5.8); add(mushroom(0x7fb8ff, 0.55), -5.2, 6.2);
  const dust = sparkles(40, [-9, 10, 0.4, 4.5, -6, 3]); scene.add(dust);

  // ---- Tata
  const tata = new Guide2D(2.75); scene.add(tata.root, tata.shadow);
  const tPos = V3(-4.6, 0, 0.9); tata.root.position.copy(tPos);
  const TS = { mode: 'idle', until: 0, base: null };   // base: the step's resting pose (teach = holding her letter book)

  // ---- framing: fit a world width of ~12.4 (Tata + the question) into any aspect
  function resize(aspect) {
    camera.aspect = aspect;
    const W = 12.6, H = 6.6, fovH = (w, d) => 2 * Math.atan(w / 2 / d);
    let d = 13; for (let k = 0; k < 40; k++) { const vfov = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)); if (fovH(W, d) <= 2 * Math.atan(Math.tan(vfov / 2) * aspect) && 2 * Math.atan(H / 2 / d) <= vfov) break; d += 0.4; }
    camera.position.set(0.3, 3.6, d); camera.lookAt(0.3, 1.75, 0);
    camera.updateProjectionMatrix();
  }
  resize(innerWidth / innerHeight);

  // ---- step objects
  let things = [];                                        // pickable groups of the current step
  const root = new THREE.Group(); scene.add(root);
  function clear() { things = []; while (root.children.length) { const o = root.children.pop(); o.traverse(c => { if (c.isMesh && c.material?.map && !c.material.map.userData?.keep) { /* textures are cached */ } }); } }
  function card(w, size = 2.0) {
    const g = new THREE.Group(); g.userData.w = w; g.userData.kind = 'card';
    const inner = new THREE.Group(); inner.position.y = size / 2 + 0.38; inner.rotation.x = -0.06; g.add(inner);
    const slab = new THREE.Mesh(slabGeo(size, size, 0.26, size * 0.16, 0.07), clay(0xfffaf1, { fresh: true })); inner.add(slab);
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(size * 0.84, size * 0.84), new THREE.MeshBasicMaterial({ map: pictureTex(w), toneMapped: false, transparent: true }));
    pic.position.z = 0.135; inner.add(pic);
    const foot = new THREE.Mesh(roundedBox(size * 0.5, 0.36, 0.5, 0.12), clay(0xffe7c6)); foot.position.y = 0.18; g.add(foot);
    g.add(contactShadow(size * 0.62, 0.28));
    g.userData.inner = inner; g.userData.slab = slab; g.userData.pic = pic; g.userData.size = size;
    return shade(g);
  }
  function letterBlock(ch, size = 1.75) {
    const g = new THREE.Group(); g.userData.ch = ch; g.userData.kind = 'letter';
    const inner = new THREE.Group(); inner.position.y = size / 2 + 0.06; g.add(inner);
    const box = new THREE.Mesh(roundedBox(size, size, size * 0.62, size * 0.16, 5), clay(0xfffaf1, { fresh: true })); inner.add(box);
    const strokes = STROKES[ch], bb = strokeBox(strokes), S = size * 0.66 / Math.max(bb.w, bb.h) * 100;
    const L = clayLetter(strokes, S, size * 0.075, clay(letterCol[ch] ?? 0x5b8def), { box: [bb.cx, bb.cy] }); L.position.z = size * 0.31 + size * 0.06; inner.add(L);
    g.add(contactShadow(size * 0.7, 0.28));
    g.userData.inner = inner; g.userData.slab = box; g.userData.size = size;
    return shade(g);
  }
  function ox(kind) {
    const g = new THREE.Group(); g.userData.v = kind === 'o'; g.userData.kind = 'ox';
    const base = new THREE.Mesh(discGeo(0.95, 0.3, 0.1), clay(0xfffaf1)); g.add(base);
    const inner = new THREE.Group(); inner.position.y = 1.3; g.add(inner);
    const col = kind === 'o' ? 0x56cf8e : 0x9a8fc4;
    if (kind === 'o') inner.add(new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.21, 20, 48), clay(col, { coat: 0.2 })));
    else for (const a of [1, -1]) { const b = new THREE.Mesh(roundedBox(1.7, 0.42, 0.42, 0.2, 5), clay(col, { coat: 0.2 })); b.rotation.z = a * Math.PI / 4; inner.add(b); }
    const hit = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.2, 0.8), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 1.1; g.add(hit);
    g.add(contactShadow(1.1, 0.26));
    g.userData.inner = inner; g.userData.mat = inner.children[0].material;
    return shade(g);
  }
  /** a row of things centred on cx (x positions returned in .xs) */
  function row(objs, cx = 1.35, gap = 0.42) {
    const ws = objs.map(o => o.userData.size || 1.9), total = ws.reduce((a, b) => a + b, 0) + gap * (objs.length - 1);
    let x = cx - total / 2;
    objs.forEach((o, i) => { o.position.set(x + ws[i] / 2, 0, 0); x += ws[i] + gap; root.add(o); things.push(o); popIn(o, i * 0.09); });
  }
  function popIn(o, delay = 0) { o.scale.setScalar(0.001); setTimeout(() => { o.scale.setScalar(1); o.userData.baseScale = null; anim(o, 'pop'); }, delay * 1000); }

  // ---- reactions
  function right(o) {
    const at = o.getWorldPosition(V3()).add(V3(0, (o.userData.size || 1.8) * 0.9 + 0.5, 0.4));
    burst(scene, at); anim(o, 'bounce', { h: 0.55 });
    if (o.userData.slab) { o.userData.slab.material.color.set(0xe2f8e8); }
    const badge = checkBadge(); badge.position.set((o.userData.size || 1.8) * 0.45, (o.userData.size || 1.8) + 0.45, 0.3); o.add(badge); anim(badge, 'pop');
    react('cheer', 1.3);
  }
  function wrong(o) {
    anim(o.userData.inner || o, 'wobble');
    setTimeout(() => fade(o, 0.4), 420);
    react('hurt', 0.9);
  }
  function fade(o, to) { o.traverse(c => { if (c.isMesh && c.material && c.material.opacity !== undefined && c.material.visible !== false) { c.material = c.material.clone(); c.material.transparent = true; c.material.opacity = to; } }); o.userData.faded = true; }
  function hint(o) { o.userData.hint = true; }
  function react(mode, sec) { TS.mode = mode; TS.until = time + sec; }
  let checkTex = null;
  function checkBadge() {
    checkTex ||= canvasTex(128, 128, (g) => { g.strokeStyle = '#fff'; g.lineWidth = 18; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(32, 68); g.lineTo(56, 92); g.lineTo(98, 40); g.stroke(); }, { live: false });
    const b = new THREE.Group();
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.14, 32), clay(0x3fc47a, { coat: 0.2 })); d.rotation.x = Math.PI / 2; b.add(d);
    const f = new THREE.Mesh(new THREE.CircleGeometry(0.3, 32), unlit(checkTex)); f.position.z = 0.075; b.add(f);
    return b;
  }

  let time = 0;
  function update(dt) {
    time += dt;
    if (TS.until && time > TS.until) { TS.mode = 'idle'; TS.until = 0; }
    tata.update(dt, TS.mode === 'idle' && TS.base ? TS.base : TS.mode, camera);
    dust.userData.tick(dt, time);
    for (const o of things) {
      const inner = o.userData.inner;
      if (!inner) continue;
      if (o.userData.hint && !o.userData.faded) inner.position.y = (inner.userData.y0 ??= inner.position.y) + Math.abs(Math.sin(time * 4)) * 0.18;
      else if (!o.userData.hovering && inner.userData.y0 == null) inner.rotation.y = Math.sin(time * 0.9 + o.position.x) * 0.06;
    }
    labels.forEach(l => { const s = toScreen(l.at(), camera); l.el.style.transform = `translate(${s.x}px, ${s.y}px)`; });
  }
  const labels = [];

  // ---- picking
  let onPick = null;
  const el = document.getElementById('gl');
  let downAt = null;
  el.addEventListener('pointerdown', e => { if (!active) return; downAt = [e.clientX, e.clientY]; if (traceH) traceH.down(e); });
  addEventListener('pointermove', e => { if (active && traceH) traceH.move(e); });
  addEventListener('pointerup', e => {
    if (!active) return;
    if (traceH) traceH.up(e);
    if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 12) return;
    downAt = null;
    if (!onPick || !things.length) return;
    const hit = pick(e, camera, things);
    if (!hit) return;
    let o = hit.object; while (o && !things.includes(o)) o = o.parent;
    if (o && !o.userData.faded) onPick(o);
  });
  let active = false;

  // ---- tracing board: the letter as a pale clay groove, the child's stroke fills it with coloured clay
  let traceH = null, lastTrace = null;
  function traceBoard(ch, onStroke, onDone) {
    const g = new THREE.Group(); g.position.set(1.4, 0, -0.2); root.add(g);
    const B = 4.3, boardY = 2.35;
    const board = new THREE.Mesh(slabGeo(B, B, 0.34, 0.5, 0.09), clay(0xfffaf1)); board.position.y = boardY; g.add(board);
    for (const sx of [-1, 1]) { const leg = new THREE.Mesh(roundedBox(0.3, 0.5, 0.3, 0.1), clay(0xffe7c6)); leg.position.set(sx * 1.3, 0.25, 0); g.add(leg); }
    g.add(contactShadow(2.4, 0.25));
    // handwriting lines
    const lineM = new THREE.MeshBasicMaterial({ color: 0xcfe1f5, toneMapped: false });
    [[0.33, 0.035], [-0.37, 0.035]].forEach(([y, h]) => { const l = new THREE.Mesh(new THREE.PlaneGeometry(B - 0.6, h), lineM); l.position.set(0, boardY + y * B * 0.5 + (y > 0 ? 0.25 : 0), 0.172); g.add(l); });
    const strokes = STROKES[ch], S = B * 0.74;
    const face = new THREE.Group(); face.position.set(0, boardY, 0.19); g.add(face);
    const guide = clayLetter(strokes, S, 0.27, clay(0xf1e7d4)); face.add(guide);
    const ink = clayLetter(strokes, S, 0.205, clay(0x5b8def, { coat: 0.15 })); ink.position.z = 0.06; face.add(ink);
    ink.userData.strokes.forEach(s => { s.tube.geometry.setDrawRange(0, 0); s.capA.visible = s.capB.visible = false; });
    // start ball with the stroke number, and a ghost dot running along the stroke
    const numTex = n => canvasTex(128, 128, (c) => { c.fillStyle = '#5a3a00'; c.font = '800 92px "Baloo 2"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), 64, 74); }, { live: false });
    const startB = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 16), clay(0xffd23f, { coat: 0.3 })); face.add(startB); startB.position.z = 0.18;
    const numP = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), unlit(numTex(1))); numP.position.z = 0.36; startB.add(numP);
    const ghost = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, toneMapped: false })); ghost.position.z = 0.32; face.add(ghost);
    const hitPlane = new THREE.Mesh(new THREE.PlaneGeometry(B, B), new THREE.MeshBasicMaterial({ visible: false })); hitPlane.position.set(0, boardY, 0.2); g.add(hitPlane);
    shade(g);
    const samples = guide.userData.strokes.map(s => s.curve.getSpacedPoints(Math.max(30, Math.round(s.len / 0.06))));
    let si = 0, k = 0, down = false, done = false, gt = 0;
    const setStart = () => { const p = samples[si][0]; startB.position.set(p.x, p.y, 0.18); numP.material.map = numTex(si + 1); numP.material.needsUpdate = true; };
    setStart();
    const local = (e) => {
      const r = rayFrom(e, camera), hits = new THREE.Raycaster(r.origin, r.direction).intersectObject(hitPlane);
      if (!hits.length) return null;
      return face.worldToLocal(hits[0].point.clone());
    };
    const R = 0.62;
    const showInk = () => {
      const s = ink.userData.strokes[si], f = k / (samples[si].length - 1);
      s.tube.geometry.setDrawRange(0, Math.floor(f * s.seg) * 18 * 6);
      s.capA.visible = true; s.capB.visible = f > 0.98;
    };
    traceH = {
      down(e) { if (done) return; const q = local(e); if (!q) return; const p = samples[si][Math.min(k, samples[si].length - 1)]; if (q.distanceTo(p) < R * 1.5) { down = true; onStroke?.('start'); } },
      move(e) {
        if (!down || done) return; const q = local(e); if (!q) return;
        const pts = samples[si]; let best = k;
        for (let j = k; j < Math.min(pts.length, k + 16); j++) if (q.distanceTo(pts[j]) < R) best = j;
        if (best > k) { k = best; showInk(); }
        if (k >= pts.length - 2) {
          k = pts.length - 1; showInk(); onStroke?.('done', si);
          si++; k = 0; down = false;
          if (si >= samples.length) { done = true; startB.visible = ghost.visible = false; traceH = null; anim(face, 'bounce', { h: 0.25 }); burst(scene, face.getWorldPosition(V3()).add(V3(0, 1.6, 0.5))); onDone?.(); }
          else setStart();
        }
      },
      up() { down = false; },
    };
    tickers.add(function gf(dt) {
      if (done || !g.parent) { tickers.delete(gf); return; }
      if (down) { ghost.visible = false; return; }
      ghost.visible = true; gt = (gt + dt * 0.55) % 1.35;
      const pts = samples[si], u = Math.min(1, gt);
      ghost.position.set(pts[Math.floor(u * (pts.length - 1))].x, pts[Math.floor(u * (pts.length - 1))].y, 0.32);
      ghost.material.opacity = gt < 1 ? 0.9 : 0;
      startB.scale.setScalar(1 + Math.sin(time * 5) * 0.08);
    });
    lastTrace = { face, samples };
    return { g, face };
  }

  /** the big letters for 'meet': upper + lower case in clay on a low plinth */
  function meetLetters(up, lo) {
    const g = new THREE.Group(); g.position.set(1.4, 0, -0.2); root.add(g);
    const plinth = new THREE.Mesh(discGeo(3.4, 0.36, 0.14, 64), clay(0xfffaf1)); plinth.scale.z = 0.5; g.add(plinth);
    const mk = (ch, x, S, r) => {
      const strokes = STROKES[ch], bb = strokeBox(strokes), s = S / Math.max(bb.w, bb.h) * 100;
      const L = clayLetter(strokes, s, r, clay(letterCol[ch], { coat: 0.12 }), { box: [bb.cx, bb.cy] });
      const holder = new THREE.Group(); holder.position.set(x, 0.36 + bb.h / 100 * s / 2 + r, 0); holder.add(L); g.add(holder);
      holder.userData.kind = 'letterBig'; holder.userData.inner = holder; holder.userData.size = 2;
      return holder;
    };
    const A = mk(up, -1.25, 2.6, 0.26), B2 = mk(lo, 1.35, 1.9, 0.24);
    g.add(contactShadow(3.3, 0.2));
    shade(g);
    things.push(A, B2);
    return [A, B2];
  }

  return {
    scene, camera, update, resize, tata, root,
    get active() { return active; }, set active(v) { active = v; if (!v) traceH = null; },
    clear() { clear(); traceH = null; onPick = null; TS.base = null; },
    pose(p) { TS.base = p; },
    onPick(f) { onPick = f; },
    card, letterBlock, ox, row, right, wrong, fade, hint, react, popIn, traceBoard, meetLetters,
    things: () => things,
    get lastTrace() { return lastTrace; },
    add(o) { root.add(o); things.push(o); return o; },
    label(el, at) { labels.push({ el, at }); return () => labels.splice(labels.findIndex(l => l.el === el), 1); },
    screen(o, dy = 0) { return toScreen(o.getWorldPosition(V3()).add(V3(0, dy, 0)), camera); },
    stars3d(n) {                              // the result: three big stars pop in above the stage
      const g = new THREE.Group(); g.position.set(1.4, 0.25, -1.1); root.add(g);
      const list = [-1, 0, 1].map((k, i) => { const s = star3d(i < n, 1.75 + (k === 0 ? 0.4 : 0)); s.position.set(k * 2.15, 1.35 + (k === 0 ? 0.35 : 0), 0); s.rotation.z = -k * 0.15; s.visible = false; g.add(s); return s; });
      const plinth = new THREE.Mesh(discGeo(3.6, 0.32, 0.12, 64), clay(0xfffaf1)); plinth.scale.z = 0.45; g.add(plinth); g.add(contactShadow(3.4, 0.2));
      shade(g);
      return list;
    },
    showStar(s, on) { s.visible = true; s.userData.baseScale = s.scale.clone(); s.scale.setScalar(0.001); anim(s, 'pop', { dur: 0.6 }); if (on) burst(scene, s.getWorldPosition(V3()), undefined, 22, 0.9); tickers.add(function spin(dt) { if (!s.parent) { tickers.delete(spin); return; } s.rotation.y = Math.sin(time * 1.4 + s.position.x) * 0.4; }); },
  };
}
