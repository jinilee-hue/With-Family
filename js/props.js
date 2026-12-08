// Clay props for the garden map and the lesson stage. Everything is soft pastel plasticine (refs: pin_clay-island-path,
// pin_clay-boardgame-path, pin_pastel-hill-path-landscape): lumpy two-tone tree crowns on orange trunks, round bushes,
// flower patches, red/blue mushrooms, pastel path tiles, thick round stops with stars, hedge arches, sign posts.
import { THREE, clay, blob, shade, rr, rnd, C, V3, M4, mergeColored, colorByY, canvasTex, discGeo, slabGeo, unlit, contactShadow } from './gfx.js';

export const PAL = {
  grass: 0xa8de8c, grassD: 0x8fcf7a, path: 0xfff4dc,
  greens: [0x8fd67a, 0x74c98a, 0x9fe08a, 0x6cc4a4],
  oranges: [0xffaa5e, 0xffbd73, 0xff9d6b],
  pinks: [0xffa8c5, 0xff93b4],
  trunk: 0xe08f56,
  tiles: [0xfff1d6, 0xffe0e8, 0xdff4ea, 0xe3efff, 0xf3e6ff, 0xfff6c9],
  stops: [0x7cc8ff, 0xff9fc0, 0x8fe0b8, 0xffc56e, 0xb9a3ff, 0x7fdcd2],
  lock: 0xd9d5e6, lockD: 0xb8b2cc,
  cur: 0xff7aa3,
};

// ---------------------------------------------------------------- trees: crown = clumps merged into one shaded mesh
const leafM = () => clay(0xffffff, { vc: true, rough: 0.85, sheen: 0.4 });
function crownMesh(clumps, color, s) {
  const base = C(color), dark = base.clone().multiplyScalar(0.72), light = base.clone().lerp(C(0xfffbe0), 0.35);
  let y0 = 1e9, y1 = -1e9; for (const [, cy, , r] of clumps) { y0 = Math.min(y0, cy - r); y1 = Math.max(y1, cy + r); }
  const parts = clumps.map(([x, y, z, r]) => [blob(r * s, 0.1, 18), M4(x * s, y * s, z * s), null, (c, v, n) => {
    const k = THREE.MathUtils.clamp((v.y / s - y0) / (y1 - y0), 0, 1);
    c.copy(k < 0.5 ? dark.clone().lerp(base, k / 0.5) : base.clone().lerp(light, (k - 0.5) / 0.5));
    c.lerp(light, Math.max(0, n.y) * 0.2);
  }]);
  return new THREE.Mesh(mergeColored(parts), leafM());
}
const trunkGeo = (h, r0, r1) => new THREE.LatheGeometry([[r1 * 1.6, 0], [r1 * 1.1, 0.06], [r1, 0.16], [(r0 + r1) / 2, h * 0.55], [r0, h], [0.001, h]].map(([r, y]) => new THREE.Vector2(r, y)), 12);
/** kind: round | cone | puff | blossom */
export function tree(kind = 'round', color = null, s = 1) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(trunkGeo(kind === 'cone' ? 0.5 : 0.9, 0.1, 0.15), clay(PAL.trunk));
  trunk.scale.setScalar(s); g.add(trunk);
  const ring = (n, cy, R, r, dy = 0.08) => Array.from({ length: n }, (_, i) => { const a = rr(0, 1) + i / n * Math.PI * 2; return [Math.cos(a) * R, cy + (i % 2 ? dy : -dy), Math.sin(a) * R, r * rr(0.88, 1.08)]; });
  if (kind === 'round') {
    g.add(crownMesh([[0, 1.45, 0, 0.62], ...ring(6, 1.3, 0.52, 0.44), ...ring(4, 1.8, 0.3, 0.38), [0, 2.05, 0, 0.32]], color ?? PAL.greens[(rnd() * 4) | 0], s));
  } else if (kind === 'cone') {      // a soft cone of stacked rings (the refs' layered teal trees)
    const cl = []; for (let i = 0; i < 5; i++) { const y = 0.75 + i * 0.36, w = 0.72 - i * 0.12; cl.push([0, y, 0, w * 0.75], ...ring(5, y - 0.05, w * 0.6, w * 0.5, 0.03)); }
    cl.push([0, 2.55, 0, 0.18]);
    g.add(crownMesh(cl, color ?? 0x6cc4a4, s));
  } else if (kind === 'puff') {
    g.add(crownMesh([[-0.38, 1.4, 0, 0.5], [0.4, 1.45, 0.05, 0.52], [0, 1.85, -0.05, 0.56], ...ring(5, 1.25, 0.55, 0.36)], color ?? PAL.oranges[(rnd() * 3) | 0], s));
  } else {
    g.add(crownMesh([[0, 1.45, 0, 0.6], ...ring(7, 1.35, 0.55, 0.4), ...ring(4, 1.85, 0.28, 0.34)], color ?? PAL.pinks[(rnd() * 2) | 0], s));
  }
  g.add(contactShadow(0.9 * s, 0.22));
  return shade(g);
}
export function bush(color = null, s = 1) {
  const col = color ?? PAL.greens[(rnd() * 4) | 0];
  const g = new THREE.Group();
  g.add(crownMesh([[-0.42, 0.3, 0, 0.38], [0.4, 0.28, 0.05, 0.36], [0, 0.42, -0.06, 0.46], [0.05, 0.25, 0.25, 0.3]], col, s));
  g.add(contactShadow(0.85 * s, 0.2));
  return shade(g);
}
/** a patch of small flowers (one merged mesh) */
export function flowers(n = 6, s = 1, cols = [0xffffff, 0xffd6e6, 0xfff2a8, 0xd9ccff]) {
  const parts = [], petal = new THREE.SphereGeometry(0.075, 8, 6), stem = new THREE.CylinderGeometry(0.014, 0.018, 0.22, 5);
  for (let i = 0; i < n; i++) {
    const x = rr(-0.45, 0.45) * s, z = rr(-0.3, 0.3) * s, h = rr(0.12, 0.24) * s, col = cols[(rnd() * cols.length) | 0];
    parts.push([stem, M4(x, h / 2, z, s, 0, s, h / 0.22, s), 0x6fbf5e]);
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; parts.push([petal, M4(x + Math.cos(a) * 0.07 * s, h, z + Math.sin(a) * 0.07 * s, s, 0, s, 0.55 * s, s), col]); }
    parts.push([petal, M4(x, h + 0.02 * s, z, 0.7 * s), 0xffc94a]);
  }
  return shade(new THREE.Mesh(mergeColored(parts), clay(0xffffff, { vc: true })), false, true);
}
export function mushroom(cap = 0xff6b6b, s = 1) {
  const g = new THREE.Group();
  const stem = new THREE.Mesh(new THREE.LatheGeometry([[0.2, 0], [0.18, 0.1], [0.14, 0.5], [0.16, 0.62], [0.001, 0.64]].map(([x, y]) => new THREE.Vector2(x, y)), 18), clay(0xfff3e2));
  const capG = new THREE.SphereGeometry(0.55, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2); capG.scale(1, 0.72, 1);
  const capM = new THREE.Mesh(capG, clay(cap, { coat: 0.15 })); capM.position.y = 0.55;
  const under = new THREE.Mesh(new THREE.CircleGeometry(0.55, 28), clay(0xffe8d6)); under.rotation.x = Math.PI / 2; under.position.y = 0.551;
  g.add(stem, capM, under);
  for (let i = 0; i < 6; i++) {
    const a = rr(0, 6.28), e = rr(0.35, 1.2), dot = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), clay(0xffffff));
    dot.position.set(Math.cos(a) * Math.cos(e) * 0.55, 0.55 + Math.sin(e) * 0.55 * 0.72, Math.sin(a) * Math.cos(e) * 0.55); dot.scale.y = 0.5; dot.lookAt(0, 0.4, 0); g.add(dot);
  }
  g.scale.setScalar(s);
  g.add(contactShadow(0.7, 0.25));
  return shade(g);
}
export function rock(s = 1, color = 0xd8d3e6) {
  const g = new THREE.Group();
  const a = new THREE.Mesh(blob(0.42 * s, 0.14, 16), clay(color)); a.scale.y = 0.6; a.position.y = 0.15 * s;
  const b = new THREE.Mesh(blob(0.24 * s, 0.14, 14), clay(color)); b.scale.y = 0.65; b.position.set(0.45 * s, 0.08 * s, 0.1 * s);
  g.add(a, b, contactShadow(0.6 * s, 0.2));
  return shade(g);
}
/** a hedge arch (lesson gates): clumps bent over in a half ring */
export function arch(color = 0x8fd67a, s = 1) {
  const cl = [];
  for (let i = 0; i <= 10; i++) { const a = Math.PI * i / 10; cl.push([Math.cos(a) * 1.25, 0.25 + Math.sin(a) * 1.55, 0, i % 2 ? 0.36 : 0.42]); }
  cl.push([-1.25, 0.1, 0, 0.42], [1.25, 0.1, 0, 0.42]);
  const g = new THREE.Group(); g.add(crownMesh(cl, color, s)); g.add(contactShadow(1.6 * s, 0.18));
  return shade(g);
}
/** sign post with a board: lines = [[text, px, colour, font]] */
export function signPost(lines, w = 1.9, h = 1.05, color = 0xfff7e8) {
  const g = new THREE.Group();
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.5, 10), clay(PAL.trunk)); post.position.y = 0.75; g.add(post);
  const board = new THREE.Mesh(slabGeo(w, h, 0.16, 0.22, 0.05), clay(color)); board.position.y = 1.55; g.add(board);
  const tex = canvasTex(512, Math.round(512 * h / w), (c, W, H) => {
    c.textAlign = 'center'; c.textBaseline = 'middle';
    const n = lines.length;
    lines.forEach(([t, px, col, font], i) => { c.fillStyle = col; c.font = font || `800 ${px}px "Baloo 2"`; c.fillText(t, W / 2, H * (n === 1 ? 0.56 : (0.36 + i * 0.4))); });
  });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.12, h - 0.12), unlit(tex)); face.position.set(0, 1.55, 0.085); g.add(face);
  g.add(contactShadow(0.35, 0.22));
  return shade(g);
}
// ---------------------------------------------------------------- stars, padlock, chest
const starShape = (R = 0.5, r = 0.24) => {
  // rounded tips (user 2026-12-08: "별 모양은 모서리가 다 둥글게"): every corner is cut back along both edges and joined by a curve through it
  const P = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r : R; return [Math.cos(a) * rad, -Math.sin(a) * rad]; });
  const cut = (v, w, t) => [v[0] + (w[0] - v[0]) * t, v[1] + (w[1] - v[1]) * t];
  const s = new THREE.Shape();
  P.forEach((v, i) => {
    const t = i % 2 ? 0.2 : 0.3, a = cut(v, P[(i + 9) % 10], t), b = cut(v, P[(i + 1) % 10], t);
    if (i === 0) s.moveTo(a[0], a[1]); else s.lineTo(a[0], a[1]);
    s.quadraticCurveTo(v[0], v[1], b[0], b[1]);
  });
  s.closePath(); return s;
};
let starG = null;
export function starGeo() {
  if (starG) return starG;
  starG = new THREE.ExtrudeGeometry(starShape(0.5, 0.25), { depth: 0.12, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.08, bevelSegments: 5, curveSegments: 10 });
  starG.translate(0, 0, -0.06); starG.computeVertexNormals();
  return starG;
}
export const starGold = () => clay(0xffcf3d, { coat: 0.35, rough: 0.5, sheen: 0.3 });
export const starDim = () => clay(0xe9e4f2, { rough: 0.8 });
export function star3d(on = true, s = 1) { const m = new THREE.Mesh(starGeo(), on ? starGold() : starDim()); m.scale.setScalar(s); m.castShadow = true; return m; }
export function padlock(s = 1) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(slabGeo(0.7, 0.56, 0.34, 0.14, 0.07), clay(0xfff7e8)); body.position.y = 0.32; g.add(body);
  const sh = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.065, 10, 24, Math.PI), clay(0xb8b2cc)); sh.position.y = 0.6; g.add(sh);
  const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 12), clay(0x8f88a8)); hole.rotation.x = Math.PI / 2; hole.position.set(0, 0.32, 0.17); g.add(hole);
  g.scale.setScalar(s);
  return shade(g);
}
export function chest(open = false, s = 1, locked = false) {
  const g = new THREE.Group();
  const wood = clay(locked ? PAL.lock : 0xc98a55), band = clay(locked ? PAL.lockD : 0xffcf3d, { coat: locked ? 0 : 0.3 });
  const bevelBox = new THREE.Mesh(roundedBox(1.3, 0.72, 0.92, 0.1), wood); bevelBox.position.y = 0.36; g.add(bevelBox);
  const lid = new THREE.Group(); lid.position.set(0, 0.72, -0.45);
  const lidM = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 1.3, 24, 1, false, 0, Math.PI), wood); lidM.rotation.z = Math.PI / 2; lidM.position.z = 0.45; lid.add(lidM);
  const lb = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.16, 24, 1, false, 0, Math.PI), band); lb.rotation.z = Math.PI / 2; lb.position.z = 0.45; lid.add(lb);
  if (open) lid.rotation.x = -1.1;
  g.add(lid);
  for (const x of [-0.45, 0.45]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.74, 0.94), band); b.position.set(x, 0.36, 0); g.add(b); }
  const lk = new THREE.Mesh(roundedBox(0.26, 0.3, 0.1, 0.05), band); lk.position.set(0, 0.62, 0.47); g.add(lk);
  g.userData.lid = lid;
  g.scale.setScalar(s);
  g.add(contactShadow(0.95, 0.25));
  return shade(g);
}
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export const roundedBox = (w, h, d, r, seg = 4) => new RoundedBoxGeometry(w, h, d, seg, r);

/** cloud puff for locked areas */
export function cloudPuff(s = 1) {
  const cl = [[0, 0.5, 0, 0.8], [0.9, 0.35, 0.1, 0.6], [-0.9, 0.35, -0.1, 0.62], [0.4, 0.95, 0, 0.55], [-0.45, 0.9, 0.1, 0.5]];
  const parts = cl.map(([x, y, z, r]) => [blob(r * s, 0.06, 18), M4(x * s, y * s, z * s), 0xffffff, (c, v, n) => c.lerp(C(0xe4ecff), Math.max(0, -n.y) * 0.6)]);
  const m = new THREE.Mesh(mergeColored(parts), clay(0xffffff, { vc: true, rough: 0.9, sheen: 0.8 }));
  return m;
}

// ---------------------------------------------------------------- stop (node) on the map
const ICONS = {
  mic: 'M9 3h6v11H9z M5.5 11a6.5 6.5 0 0 0 13 0 M12 17.5V21 M8.5 21h7',
  sort: 'M3.5 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0 M14 8l7 8 M21 8l-7 8',
  pencil: 'M4 20l1.2-4.6L15.8 4.8a2 2 0 0 1 2.8 0l.6.6a2 2 0 0 1 0 2.8L8.6 18.8z M13.8 6.8l3.4 3.4',
  speak: 'M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5z M8.5 10h.01 M12 10h.01 M15.5 10h.01',
  blend: 'M3.4 12a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0 M9.4 12a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0 M15.4 12a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0 M4 17.5h16',
  read: 'M12 6.5C10 5 7 4.6 3.5 5v13c3.5-.4 6.5 0 8.5 1.5 2-1.5 5-1.9 8.5-1.5V5C17 4.6 14 5 12 6.5z M12 6.5v13',
  play: 'M8.5 5.5v13l10-6.5z',
  // the Lesson Plan stop kinds (2026-12-08)
  note: 'M9 17.5V6.5l10-2.2v11 M9 17.5a2.8 2.8 0 1 1-5.6 0a2.8 2.8 0 1 1 5.6 0 M19 15.3a2.8 2.8 0 1 1-5.6 0a2.8 2.8 0 1 1 5.6 0',
  cards: 'M3.5 7.5h11v12.5h-11z M7.5 4h13v12.5 M6.5 15l2.4-3 2 2.4 1.3-1.4 1.8 2',
  wave: 'M3.5 12v0 M7 9v6 M10.5 5.5v13 M14 8v8 M17.5 10v4 M21 12v0',
  book: 'M12 6.5C10 5 7 4.6 3.5 5v13c3.5-.4 6.5 0 8.5 1.5 2-1.5 5-1.9 8.5-1.5V5C17 4.6 14 5 12 6.5z M12 6.5v13',
  game: 'M7 8.5h10a4.5 4.5 0 0 1 4.4 5.4l-.4 1.8a2.6 2.6 0 0 1-4.5 1.1L15 15h-6l-1.5 1.8a2.6 2.6 0 0 1-4.5-1.1l-.4-1.8A4.5 4.5 0 0 1 7 8.5z M8 11v3 M6.5 12.5h3 M15.5 11.5h.01 M17.5 13.5h.01',
  star: 'M12.79 4.95 L14.06 7.90 Q14.65 9.26 16.11 9.39 L19.32 9.69 Q21.32 9.87 19.81 11.20 L17.39 13.32 Q16.28 14.29 16.61 15.73 L17.32 18.87 Q17.76 20.83 16.03 19.80 L13.27 18.15 Q12.00 17.40 10.73 18.15 L7.97 19.80 Q6.24 20.83 6.68 18.87 L7.39 15.73 Q7.72 14.29 6.61 13.32 L4.19 11.20 Q2.68 9.87 4.68 9.69 L7.89 9.39 Q9.35 9.26 9.94 7.90 L11.21 4.95 Q12.00 3.10 12.79 4.95Z',
};
function iconTex(kind, text, color = '#ffffff') {
  return canvasTex(256, 256, (g) => {
    g.translate(128, 128);
    if (text) {
      g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = `800 ${text.length > 2 ? 92 : 120}px "Baloo 2"`; g.fillText(text, 0, 14);
      return;
    }
    g.scale(6.4, 6.4); g.translate(-12, -12);
    g.strokeStyle = color; g.fillStyle = color; g.lineWidth = 2.5; g.lineCap = 'round'; g.lineJoin = 'round';
    const p = new Path2D(ICONS[kind] || ICONS.play);
    if (kind === 'play') g.fill(p); else g.stroke(p);
  });
}
/** a map stop: state done | cur | lock; icon key or letter text; stars 0..3 */
export function stop({ state, icon, text, color, stars = 0, chestNode = false }) {
  const g = new THREE.Group();
  const R = state === 'cur' ? 1.18 : 1.0, H = state === 'cur' ? 0.55 : 0.46;
  const col = state === 'lock' ? PAL.lock : state === 'cur' ? PAL.cur : color;
  if (chestNode) {
    const c = chest(state === 'done', state === 'cur' ? 1.05 : 0.9, state === 'lock');
    g.add(c); g.userData.body = c;
  } else {
    // a pale ring base (the refs' stops sit in a light ring on the grass), then the thick disc
    const baseRing = new THREE.Mesh(discGeo(R + 0.28, 0.12, 0.06), clay(state === 'lock' ? 0xe9e6f0 : 0xfffaf0)); g.add(baseRing);
    const top = new THREE.Group(); top.position.y = 0.06; g.add(top);          // body + lip + face move together (the current one bobs)
    const body = new THREE.Mesh(discGeo(R, H, 0.18), clay(col, { coat: state === 'cur' ? 0.2 : 0.05 })); top.add(body);
    const darker = C(col).multiplyScalar(0.84).getHex();
    const lip = new THREE.Mesh(new THREE.TorusGeometry(R * 0.78, 0.05, 8, 48), clay(darker)); lip.rotation.x = Math.PI / 2; lip.position.y = H; top.add(lip);
    if (state !== 'lock') {
      const face = new THREE.Mesh(new THREE.CircleGeometry(R * 0.72, 48), unlit(iconTex(icon, text, '#ffffff'))); face.rotation.x = -Math.PI / 2; face.position.y = H + 0.006; top.add(face);
    } else {
      const l = padlock(0.62); l.position.y = H - 0.01; l.rotation.x = -0.25; top.add(l);
    }
    g.userData.body = top;
  }
  if (state === 'done' || state === 'cur') {      // three stars standing on the far rim (gold = earned)
    const sg = new THREE.Group(); sg.position.y = (chestNode ? 1.3 : H + 0.35);
    [-1, 0, 1].forEach((k, i) => { const st = star3d(i < stars && state === 'done', 0.42 + (k === 0 ? 0.08 : 0)); st.position.set(k * 0.5, k === 0 ? 0.12 : 0, -R * 0.62); st.rotation.y = -k * 0.25; sg.add(st); });
    if (state === 'done') g.add(sg);
    g.userData.stars = sg;
  }
  if (state === 'cur') {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(R + 0.45, 0.07, 10, 64), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, toneMapped: false }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.1; g.add(ring); g.userData.ring = ring;
  }
  g.add(contactShadow(R + 0.5, 0.25));
  return shade(g);
}
export { colorByY, V3 };
