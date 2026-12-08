// Home = a clay garden seen from above (¾ view), a tiled path winding left → right through it. Lesson 1's stops are
// thick round clay stops with stars; Lessons 2–5 wait behind hedge arches, greyed and half hidden in clouds.
// Tata (2D art, guide2d.js) stands next to the current stop and hops to the next one after a lesson. Drag / wheel pans along the path.
import { THREE, clay, shade, rr, rnd, setSeed, C, V3, M4, mergeColored, slabGeo, canvasTex, unlit, contactShadow, skyDome, sparkles,
  pick, toScreen, damp, clamp, lerp, tickers, blob, ENV, anim, burst } from './gfx.js';
import { PAL, tree, bush, flowers, mushroom, rock, arch, signPost, stop, cloudPuff, star3d, roundedBox } from './props.js';
import { Guide2D } from './guide2d.js';

const STEP = 3.25, GATE = 4.4;
const TILE = [0xffd9e6, 0xd2f2e2, 0xd9e8ff, 0xfff0bf, 0xe9ddff, 0xffe2cc];
export const KINDS = {
  song: { icon: 'note', color: 0x7cc8ff }, mf: { icon: 'cards', color: 0x8fe0b8 }, chant: { icon: 'wave', color: 0xff9fc0 },
  learn: { icon: 'book', color: 0xffc56e }, game: { icon: 'game', color: 0xb9a3ff }, review: { icon: 'star', color: 0x7fdcd2 }, chest: {},
};
export function buildHome({ items, states, stars, onTap, onIdle }) {
  setSeed(17);
  const scene = new THREE.Scene();
  scene.environment = ENV; scene.environmentIntensity = 0.45;
  scene.background = C(0xbfe6f5);
  scene.fog = new THREE.Fog(0xcfeaf3, 34, 70);
  const camera = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.1, 500);
  const hemi = new THREE.HemisphereLight(0xe0f3ff, 0xf6e3c2, 1.15);
  const sun = new THREE.DirectionalLight(0xfff0dc, 2.3);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 12, bottom: -12, near: 1, far: 70 });
  sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4;
  scene.add(hemi, sun, sun.target);

  // ---- layout: x along the path, z wiggles; a gate (hedge arch) opens every lesson after the first
  const P = []; let x = 0;
  items.forEach((it, i) => {
    if (i) x += it.kind === 'sign' ? GATE : items[i - 1].kind === 'sign' ? GATE * 0.85 : STEP;
    const z = it.kind === 'sign' ? 0.4 : Math.sin(i * 0.95 + 0.3) * 1.9;
    P.push(V3(x, 0, z));
  });
  const x0 = P[0].x, x1 = P[P.length - 1].x;
  const L1end = P[items.findLastIndex(it => it.L.open)].x + 2;
  const curve = new THREE.CatmullRomCurve3(P.map(p => p.clone()), false, 'centripetal', 0.5);
  const distToPath = (() => { const pts = curve.getSpacedPoints(400); return (px, pz) => { let d = 1e9; for (const q of pts) d = Math.min(d, (q.x - px) ** 2 + (q.z - pz) ** 2); return Math.sqrt(d); }; })();

  // ---- ground: soft grass, lighter blotches, fading to a pale lilac grey past Lesson 1 (locked land)
  const GW = x1 - x0 + 40, GD = 44;
  const gg = new THREE.PlaneGeometry(GW, GD, Math.round(GW * 1.5), 66); gg.rotateX(-Math.PI / 2); gg.translate((x0 + x1) / 2, 0, -6);
  { const p = gg.getAttribute('position'), col = new Float32Array(p.count * 3), c = new THREE.Color(), g0 = C(PAL.grass), g1 = C(0xc4eba0), g2 = C(PAL.grassD), lock = C(0xe6e2f3);
    for (let i = 0; i < p.count; i++) {
      const px = p.getX(i), pz = p.getZ(i);
      // gentle hills far from the path (behind and in front), flat where we walk
      const d = distToPath(px, pz), hill = Math.max(0, d - 3.5);
      const h = 0.04 * Math.sin(px * 0.7) * Math.cos(pz * 0.6) + Math.min(2.6, hill * hill * 0.035) * (pz < 0 ? 1 : 0.35) * (0.7 + 0.3 * Math.sin(px * 0.31 + pz * 0.2));
      p.setY(i, h);
      const n = 0.5 + 0.5 * Math.sin(px * 0.42 + Math.cos(pz * 0.5) * 2) * Math.cos(pz * 0.33 - px * 0.11);
      c.copy(g0).lerp(g1, n * 0.55).lerp(g2, Math.min(1, h / 2.4) * 0.6);
      const lk = THREE.MathUtils.smoothstep(px, L1end - 1, L1end + 4);
      c.lerp(lock, lk * 0.38);
      col.set([c.r, c.g, c.b], i * 3);
    }
    gg.setAttribute('color', new THREE.BufferAttribute(col, 3)); gg.computeVertexNormals(); }
  const ground = new THREE.Mesh(gg, clay(0xffffff, { vc: true, rough: 0.95, sheen: 0.25 })); ground.receiveShadow = true; scene.add(ground);
  scene.add(skyDome(0xa8dcf5, 0xcdebf6, 0xf4f1e2));

  // ---- the path: a pale band + pastel clay tiles along it
  { const n = Math.round(curve.getLength() / 0.36), band = [], tiles = [];
    const tileG = slabGeo(0.74, 0.74, 0.15, 0.18, 0.05); tileG.rotateX(-Math.PI / 2);
    for (let i = 0; i <= n; i++) {
      const t = i / n, p = curve.getPointAt(t), tg = curve.getTangentAt(t), ang = Math.atan2(tg.x, tg.z);
      band.push([new THREE.CircleGeometry(1.05, 18).rotateX(-Math.PI / 2), M4(p.x, 0.035, p.z), p.x > L1end ? 0xf6f3fb : 0xfff3cf]);
      if (i % 2 === 0) {
        const near = P.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 1.55);
        if (!near) tiles.push([tileG, M4(p.x, 0.08, p.z, 1, ang + rr(-0.1, 0.1)), p.x > L1end ? 0xe4e2ec : TILE[(i / 2) % TILE.length]]);
      }
    }
    const bm = new THREE.Mesh(mergeColored(band), new THREE.MeshLambertMaterial({ vertexColors: true })); bm.receiveShadow = true; scene.add(bm);
    const tm = new THREE.Mesh(mergeColored(tiles), clay(0xffffff, { vc: true, rough: 0.7 })); tm.castShadow = tm.receiveShadow = true; scene.add(tm);
  }

  // ---- stops, lesson signs and gates
  const stopObjs = [];
  let colorI = 0;
  items.forEach((it, i) => {
    const p = P[i];
    if (it.kind === 'sign') {
      if (it.L.n === 1) {
        const s = signPost([['LESSON 1', 54, '#9a6a3c'], [it.L.up + it.L.letter, 150, '#ff6f9c']], 1.9, 1.35); s.position.set(p.x - 0.6, 0, p.z - 1.6); s.rotation.y = 0.15; scene.add(s);
      } else {
        const a = arch(0x86cf86, 1); a.position.set(p.x, 0, p.z); a.rotation.y = 0.1; scene.add(a);
        const s = signPost([[`LESSON ${it.L.n}`, 54, '#9a8fb3'], [it.L.up + it.L.letter, 150, '#a99fc4']], 1.7, 1.25, 0xf4f2f8); s.position.set(p.x + 1.9, 0, p.z + 0.8); s.rotation.y = -0.25; scene.add(s);
      }
      return;
    }
    const st = states[i];
    // Lesson Plan stops carry a kind (song · mf · chant · learn · game · review · chest): icon + colour by kind
    const K = KINDS[it.n.kind];
    const o = stop({ state: st, icon: K ? K.icon : it.n.icon === 'letter' ? null : ({ say: 'mic', mic: 'mic', sort: 'sort', pencil: 'pencil', speak: 'speak', blend: 'blend', read: 'read' }[it.n.icon] || it.n.icon),
      text: !K && it.n.icon === 'letter' ? it.L.up + it.L.letter : null, color: K ? K.color : PAL.stops[colorI++ % PAL.stops.length], stars: stars[i] || 0,
      chestNode: it.n.id === 'chest' || it.n.kind === 'chest' });
    o.position.copy(p); o.userData.item = it; o.userData.state = st; o.userData.i = i;
    scene.add(o); stopObjs.push(o);
  });

  // ---- Lesson 1 landmark: a mushroom cottage, + the m-things round it
  { const h = mushroomHouse(); h.position.set(P[1].x + 2.6, 0, -4.4); h.rotation.y = 0.2; scene.add(h);
    const m2 = mushroom(0x7fb8ff, 0.9); m2.position.set(P[1].x + 5.2, 0, -3.8); scene.add(m2);
    const m3 = mushroom(0xff6b6b, 0.6); m3.position.set(P[1].x - 0.3, 0, -3.9); scene.add(m3);
  }
  // ---- garden props away from the path; tall trees behind, low things in front
  const place = (obj, px, pz, minD) => { if (distToPath(px, pz) < minD) return false; obj.position.set(px, 0, pz); obj.rotation.y = rr(0, 6.28); scene.add(obj); return true; };
  const lockedTint = (o, px) => { if (px > L1end + 1) o.traverse(c => { if (c.isMesh && c.material && !c.material.map) { c.material = c.material.clone(); c.material.color?.lerp(C(0xe3e1ec), 0.65); } }); };
  for (let px = x0 - 9; px < x1 + 10; px += rr(1.4, 2.4)) {
    // back rows
    for (const pz of [rr(-5.5, -4.2), rr(-8.5, -6.8), rr(-11, -9.5)]) {
      const k = rnd(), t = k < 0.45 ? tree('round', null, rr(0.95, 1.35)) : k < 0.7 ? tree('cone', null, rr(1, 1.3)) : k < 0.88 ? tree('puff', null, rr(0.9, 1.2)) : tree('blossom', null, rr(0.9, 1.2));
      if (place(t, px + rr(-0.6, 0.6), pz, 3.0)) lockedTint(t, px);
    }
    // front: bushes, flowers, small mushrooms, rocks
    const pz = rr(3.4, 5.6), k = rnd();
    if (k > 0.75) continue;
    const o = k < 0.35 ? bush(null, rr(0.8, 1.1)) : k < 0.7 ? flowers(7, rr(1, 1.4)) : k < 0.85 ? mushroom(rnd() < 0.5 ? 0xff6b6b : 0x7fb8ff, rr(0.45, 0.7)) : rock(rr(0.7, 1));
    if (place(o, px + rr(-0.5, 0.5), pz, 2.6)) lockedTint(o, px);
    if (rnd() < 0.7) { const f = flowers(4, 0.9); if (place(f, px + rr(-0.8, 0.8), rr(2.4, 3.4), 2.0)) lockedTint(f, px); }
    if (rnd() < 0.6) { const f = flowers(5, 1); if (place(f, px + rr(-0.8, 0.8), rr(-3.6, -2.6), 2.4)) lockedTint(f, px); }
  }
  // locked land: clouds drifting low over Lessons 2–5
  const clouds = [];
  for (let px = L1end + 3; px < x1 + 8; px += rr(2.6, 3.6)) {
    for (const pz of [rr(-6, -3.5), rr(3, 5)]) { const c = cloudPuff(rr(0.9, 1.4)); c.position.set(px, rr(0.6, 1.4), pz); c.userData.ph = rr(0, 6); scene.add(c); clouds.push(c); }
  }
  const dust = sparkles(70, [x0 - 4, L1end, 0.3, 3.2, -6, 5]); scene.add(dust);

  // ---- Tata
  const tata = new Guide2D(2.5); scene.add(tata.root, tata.shadow);
  const curI = states.findIndex(s => s === 'cur');
  const spotOf = i => P[i].clone().add(V3(-1.6, 0, 0.75));
  const T = { pos: spotOf(curI >= 0 ? curI : Math.max(1, states.lastIndexOf('done'))), target: null, mode: 'idle' };
  tata.root.position.copy(T.pos);

  // ---- camera: looks down the slope at the path, pans along x
  const cam = { x: (curI >= 0 ? P[curI].x : x0) + 2.5, vx: 0, want: null };
  const minX = x0 + 4, maxX = x1 - 3;
  function resize(aspect) {
    camera.aspect = aspect; camera.fov = aspect < 1.5 ? 34 : 30; camera.updateProjectionMatrix();
  }
  resize(innerWidth / innerHeight);
  let time = 0;
  function update(dt) {
    time += dt;
    if (cam.want != null) { cam.x = lerp(cam.x, cam.want, damp(4, dt)); if (Math.abs(cam.x - cam.want) < 0.01) cam.want = null; }
    else if (!drag.on && Math.abs(cam.vx) > 0.01) { cam.x += cam.vx * dt; cam.vx *= Math.pow(0.04, dt); }
    cam.x = clamp(cam.x, minX, maxX);
    const zoom = camera.aspect < 1.5 ? 1.12 : 1;
    camera.position.set(cam.x, 17.5 * zoom, 15.5 * zoom); camera.lookAt(cam.x, 0, -1.4);
    sun.position.set(cam.x - 9, 20, 13); sun.target.position.set(cam.x, 0, -1);
    // stops: current one bobs and its ring pulses
    for (const o of stopObjs) {
      if (o.userData.ring && !o.userData.waiting) { const k = (time * 0.8) % 1; o.userData.ring.scale.setScalar(1 + k * 0.35); o.userData.ring.material.opacity = 0.85 * (1 - k); o.userData.body.position.y = 0.06 + Math.abs(Math.sin(time * 2.6)) * 0.14; }
      if (o.userData.stars) o.userData.stars.children.forEach((s, k) => { s.rotation.y = Math.sin(time * 1.6 + k) * 0.35; });
    }
    for (const c of clouds) c.position.x += Math.sin(time * 0.3 + c.userData.ph) * dt * 0.15;
    dust.userData.tick(dt, time);
    // Tata: hop to a new spot, else stand
    if (T.target) {
      const d = T.target.clone().sub(T.pos); d.y = 0; const L = d.length();
      if (L < 0.05) { T.target = null; T.mode = 'idle'; T.done?.(); }
      else { const sp = Math.min(3.2, L * 3 + 1.2); T.pos.addScaledVector(d.normalize(), Math.min(L, sp * dt)); }
    }
    tata.root.position.copy(T.pos);
    tata.update(dt, T.target ? 'walk' : T.mode, camera);
    // HTML labels that follow the 3D world
    labels.forEach(l => { const s = toScreen(l.at(), camera); l.el.style.transform = `translate(${s.x}px, ${s.y}px)`; });
    idleT += dt; if (idleT > 7 && onIdle) { idleT = -6; onIdle(); }
  }
  // ---- input: drag to pan, tap to pick a stop
  const drag = { on: false, x: 0, sx: 0, moved: 0, t: 0 };
  let idleT = 0;
  const el = document.getElementById('gl');
  const down = e => { if (!active) return; drag.on = true; drag.x = drag.sx = e.clientX; drag.moved = 0; drag.t = performance.now(); cam.want = null; cam.vx = 0; idleT = 0; };
  const move = e => {
    if (!active || !drag.on) return;
    const dx = e.clientX - drag.x; drag.x = e.clientX; drag.moved += Math.abs(dx);
    const k = 18 / innerWidth; cam.x -= dx * k; cam.vx = -dx * k / Math.max(1 / 120, 1 / 60) * 0.6;
  };
  const up = e => {
    if (!active || !drag.on) return; drag.on = false;
    if (drag.moved < 8) {
      cam.vx = 0;
      const hit = pick(e, camera, stopObjs);
      if (hit) { let o = hit.object; while (o && !o.userData.item) o = o.parent; if (o) onTap(o.userData.item, o.userData.state, o); }
    }
  };
  const wheel = e => { if (!active) return; cam.want = null; cam.x += (e.deltaX || e.deltaY) * 0.02; idleT = 0; };
  el.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); el.addEventListener('wheel', wheel, { passive: true });
  let active = true;
  // labels (HTML), e.g. START over the current stop
  const labels = [];
  function label(elm, at) { labels.push({ el: elm, at }); }

  return {
    scene, camera, update, resize, P, stopObjs, tata, label,
    get active() { return active; }, set active(v) { active = v; },
    focus(i, smooth = true) { const tx = clamp(P[i].x + 2.5, minX, maxX); if (smooth) cam.want = tx; else cam.x = tx; },
    walkTo(i) { return new Promise(res => { T.target = spotOf(i); T.done = res; }); },
    /** after a lesson: the finished stop's stars pop in one by one */
    async popStars(i) {
      const o = stopObjs.find(s => s.userData.i === i), g = o?.userData.stars;
      if (!g || !g.parent) return;
      const list = [...g.children]; list.forEach(s => { s.userData.baseScale = s.scale.clone(); s.scale.setScalar(0.001); });
      await new Promise(r => setTimeout(r, 350));
      for (const s of list) { anim(s, 'pop', { dur: 0.45 }); burst(scene, s.getWorldPosition(V3()), undefined, 10, 0.55); await new Promise(r => setTimeout(r, 240)); }
      await new Promise(r => setTimeout(r, 300));
    },
    /** hide the next stop until Tata arrives (unlockPop shows it) */
    hideStop(i) { const o = stopObjs.find(s => s.userData.i === i); if (!o) return; const b = o.userData.body; b.userData.baseScale = b.scale.clone(); b.scale.setScalar(0.35); if (o.userData.ring) o.userData.ring.visible = false; o.userData.waiting = true; },
    async unlockPop(i) {
      const o = stopObjs.find(s => s.userData.i === i); if (!o) return;
      const b = o.userData.body; o.userData.waiting = false; if (o.userData.ring) o.userData.ring.visible = true;
      burst(scene, o.getWorldPosition(V3()).add(V3(0, 0.8, 0)), undefined, 26, 0.8);
      T.mode = 'cheer'; setTimeout(() => { T.mode = 'idle'; }, 1100);
      await anim(b, 'pop', { dur: 0.6 });
    },
    placeTata(i) { T.pos.copy(spotOf(i)); T.target = null; },
    tataCheer(on) { T.mode = on ? 'cheer' : 'idle'; },
    stopAt: i => stopObjs.find(o => o.userData.i === i),
    dispose() {
      active = false;
      el.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); el.removeEventListener('wheel', wheel);
      scene.traverse(o => { if (o.isMesh) { o.geometry?.dispose(); } });
    },
  };
}

/** Lesson 1's landmark: a cottage in a big red mushroom (m!), round door, two windows, a little M flag */
function mushroomHouse() {
  const g = new THREE.Group();
  const stem = new THREE.Mesh(new THREE.LatheGeometry([[1.05, 0], [1.0, 0.2], [0.92, 1.3], [0.98, 1.65], [0.001, 1.7]].map(([x, y]) => new THREE.Vector2(x, y)), 36), clay(0xfff1df));
  g.add(stem);
  const capG = new THREE.SphereGeometry(1.75, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2); capG.scale(1, 0.78, 1);
  const cap = new THREE.Mesh(capG, clay(0xff6f6f, { coat: 0.15 })); cap.position.y = 1.55; g.add(cap);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.14, 12, 48), clay(0xf25d63)); rim.rotation.x = Math.PI / 2; rim.position.y = 1.56; g.add(rim);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, e = 0.3 + (i % 3) * 0.32, d = new THREE.Mesh(new THREE.SphereGeometry(0.2 + (i % 2) * 0.08, 14, 10), clay(0xffffff));
    d.position.set(Math.cos(a) * Math.cos(e) * 1.75, 1.55 + Math.sin(e) * 1.75 * 0.78, Math.sin(a) * Math.cos(e) * 1.75); d.scale.y = 0.45; d.lookAt(0, 1.2, 0); g.add(d);
  }
  const door = new THREE.Mesh(slabGeo(0.62, 0.95, 0.14, 0.3, 0.05), clay(0xc98455)); door.position.set(0, 0.5, 0.98); g.add(door);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), clay(0xffd36b, { coat: 0.4 })); knob.position.set(0.17, 0.5, 1.06); g.add(knob);
  for (const sx of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 24), clay(0xbfe8ff, { coat: 0.4 })); w.rotation.x = Math.PI / 2; w.position.set(sx * 0.6, 1.05, 0.83); w.rotation.z = 0; w.lookAt(sx * 1.4, 1.05, 2.4); w.rotateX(Math.PI / 2); g.add(w);
    const f = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.045, 8, 24), clay(0xffffff)); f.position.copy(w.position); f.lookAt(sx * 1.4, 1.05, 2.4); g.add(f);
  }
  // M flag on top
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.9, 8), clay(0xe08f56)); pole.position.set(0, 3.15, 0); g.add(pole);
  const flagT = canvasTex(128, 96, (c, W, H) => { c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, H / 2); c.lineTo(0, H); c.fill(); c.fillStyle = '#ff6f9c'; c.font = '800 64px "Baloo 2"'; c.textBaseline = 'middle'; c.fillText('M', 12, H / 2 + 4); });
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.46), unlit(flagT, { side: THREE.DoubleSide })); flag.position.set(0.32, 3.42, 0); g.add(flag);
  g.add(contactShadow(2.1, 0.3));
  return shade(g);
}
