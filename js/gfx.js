// Renderer, light, materials, canvas textures and small helpers shared by the home map (home3d.js) and the lesson stage
// (and the archived 3D lesson stage). One WebGL canvas; each screen brings its own scene + camera and update(). Matte pastel clay look:
// neutral tone mapping, warm key light with soft shadows, a sky/ground hemisphere fill, a faint room environment.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export { THREE };
export const host = document.getElementById('gl');
export const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: /capture/.test(location.search) });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
host.appendChild(renderer.domElement);
const pmrem = new THREE.PMREMGenerator(renderer);
export const ENV = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

// ---------------------------------------------------------------- helpers
let seed = 7;
export const setSeed = s => { seed = s; };
export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const rr = (a, b) => a + (b - a) * rnd();
export const clamp = THREE.MathUtils.clamp;
export const lerp = THREE.MathUtils.lerp;
export const damp = (k, dt) => 1 - Math.exp(-k * dt);
export const C = h => new THREE.Color(h);
export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const easeOutBack = t => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

/** matte clay: rough, a soft white sheen on the rims (what makes plasticine read as plasticine) */
const clayCache = new Map();
export function clay(color, o = {}) {
  const k = color + JSON.stringify(o);
  if (!o.fresh && clayCache.has(k)) return clayCache.get(k);
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: o.rough ?? 0.78, metalness: 0, sheen: o.sheen ?? 0.55, sheenColor: C(0xffffff), sheenRoughness: 0.7,
    clearcoat: o.coat ?? 0, clearcoatRoughness: 0.4, vertexColors: !!o.vc, transparent: !!o.transparent, opacity: o.opacity ?? 1, envMapIntensity: o.env ?? 0.6 });
  if (!o.fresh) clayCache.set(k, m);
  return m;
}
export const unlit = (map, o = {}) => new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false, ...o });
export function shade(o, cast = true, recv = true) { o.traverse(c => { if (c.isMesh) { c.castShadow = cast; c.receiveShadow = recv; } }); return o; }

export function canvasTex(w, h, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const run = () => { const g = c.getContext('2d'); g.clearRect(0, 0, w, h); draw(g, w, h); t.needsUpdate = true; };
  run();
  if (o.live !== false) fontRedraws.push(run);
  return t;
}
export const fontRedraws = [];
export const fontsReady = (document.fonts ? Promise.all([
  document.fonts.load('800 80px "Baloo 2"'), document.fonts.load('400 80px "Lilita One"'),
]).catch(() => {}) : Promise.resolve()).then(() => fontRedraws.forEach(f => f()));

/** lumpy sphere for leaf clumps, bushes, clouds */
export function blob(r, wob = 0.08, seg = 22) {
  const g = new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), p = g.getAttribute('position'), v = new THREE.Vector3();
  const a = rr(0, 6), b = rr(0, 6);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = 1 + wob * Math.sin(v.x / r * 3.1 + a) * Math.cos(v.z / r * 2.7 + b) + wob * 0.6 * Math.sin(v.y / r * 4.3 + a);
    v.multiplyScalar(n); p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}
/** vertical gradient baked into vertex colours */
export function colorByY(geo, y0, y1, stops) {
  const pos = geo.getAttribute('position'), col = new Float32Array(pos.count * 3), c = new THREE.Color();
  const cs = stops.map(([t, h]) => [t, C(h)]);
  for (let i = 0; i < pos.count; i++) {
    const t = clamp((pos.getY(i) - y0) / (y1 - y0), 0, 1);
    let k = 0; while (k < cs.length - 2 && cs[k + 1][0] < t) k++;
    const [ta, ca] = cs[k], [tb, cb] = cs[k + 1];
    c.copy(ca).lerp(cb, clamp((t - ta) / (tb - ta || 1), 0, 1));
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return geo;
}
/** merge [geometry, matrix, colour] parts into one vertex-coloured mesh geometry (non-indexed) */
export function mergeColored(parts) {
  const pos = [], nor = [], col = [], c = new THREE.Color(), v = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3();
  for (const [geo0, mat, color, shadeFn] of parts) {
    const geo = geo0.index ? geo0.toNonIndexed() : geo0, p = geo.getAttribute('position'), nr = geo.getAttribute('normal'), vc = geo.getAttribute('color');
    nm.getNormalMatrix(mat);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(mat); n.fromBufferAttribute(nr, i).applyMatrix3(nm).normalize();
      if (vc) c.fromBufferAttribute(vc, i); else c.set(color);
      if (shadeFn) shadeFn(c, v, n);
      pos.push(v.x, v.y, v.z); nor.push(n.x, n.y, n.z); col.push(c.r, c.g, c.b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
export const M4 = (x = 0, y = 0, z = 0, s = 1, ry = 0, sx = s, sy = s, sz = s) => new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V3(sx, sy, sz));

/** a 2D rounded-rect shape (for extruded cards and plates) */
export function roundRect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}
/** an extruded rounded slab facing +z, centred, with soft bevels (cards, boards, signs) */
export function slabGeo(w, h, d, r, bevel = 0.08) {
  const g = new THREE.ExtrudeGeometry(roundRect(w - bevel * 2, h - bevel * 2, Math.max(0.01, r - bevel)), { depth: d - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 14 });
  g.translate(0, 0, -(d - bevel * 2) / 2);
  g.computeVertexNormals();
  return g;
}
/** a thick disc with a rounded rim (stops on the map), lying flat, top at y = h */
export function discGeo(R, h, bev = 0.16, seg = 64) {
  const pts = [[0, 0], [R - bev, 0]];
  for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + (i / 8) * Math.PI; pts.push([R - bev + Math.cos(a) * bev, bev + (h - 2 * bev) * (a > 0 ? 1 : 0) + Math.sin(a) * bev]); }
  pts.push([0, h]);
  // lathe needs y increasing along the profile: build bottom-centre → rim → top-centre
  const prof = [[0.001, 0], [R - bev, 0]];
  for (let i = 1; i <= 6; i++) { const a = -Math.PI / 2 + (i / 6) * (Math.PI / 2); prof.push([R - bev + Math.cos(a) * bev, bev + Math.sin(a) * bev]); }
  for (let i = 1; i <= 6; i++) { const a = (i / 6) * (Math.PI / 2); prof.push([R - bev + Math.cos(a) * bev, h - bev + Math.sin(a) * bev]); }
  prof.push([0.001, h]);
  void pts;
  return new THREE.LatheGeometry(prof.map(([x, y]) => new THREE.Vector2(x, y)), seg);
}

/** SVG path data (M L C, absolute) in a 100 × 100 box → a THREE.CurvePath in units (size S, centred, y up) */
export function svgCurve(d, S, ox = 50, oy = 50) {
  const P = (x, y) => new THREE.Vector3((x - ox) / 100 * S, (oy - y) / 100 * S, 0);
  const path = new THREE.CurvePath(), tok = d.match(/[MLC]|-?[\d.]+/g);
  let i = 0, cur = null, cmd = null;
  while (i < tok.length) {
    if (/[MLC]/.test(tok[i])) cmd = tok[i++];
    if (cmd === 'M') { cur = P(+tok[i], +tok[i + 1]); i += 2; cmd = 'L'; continue; }
    if (cmd === 'L') { const n = P(+tok[i], +tok[i + 1]); i += 2; path.add(new THREE.LineCurve3(cur, n)); cur = n; continue; }
    if (cmd === 'C') { const a = P(+tok[i], +tok[i + 1]), b = P(+tok[i + 2], +tok[i + 3]), n = P(+tok[i + 4], +tok[i + 5]); i += 6; path.add(new THREE.CubicBezierCurve3(cur, a, b, n)); cur = n; continue; }
    i++;
  }
  return path;
}
/** clay letter from strokes: a tube per stroke with ball ends (returns a Group; .strokes = [{curve, mesh, len}]) */
export function clayLetter(strokes, S, radius, mat, o = {}) {
  const g = new THREE.Group(); g.userData.strokes = [];
  const b = o.box || [50, 50];
  for (const d of strokes) {
    const curve = svgCurve(d, S, b[0], b[1]), len = curve.getLength(), seg = Math.max(24, Math.round(len / radius * 3));
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, seg, radius, 18, false), mat);
    const capA = new THREE.Mesh(new THREE.SphereGeometry(radius, 18, 12), mat), capB = capA.clone();
    capA.position.copy(curve.getPointAt(0)); capB.position.copy(curve.getPointAt(1));
    g.add(tube, capA, capB);
    g.userData.strokes.push({ curve, tube, capA, capB, len, seg });
  }
  return shade(g);
}
/** the strokes' bounding box centre in the 100-box (to centre a letter) */
export function strokeBox(strokes) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const d of strokes) { const c = svgCurve(d, 100, 0, 0); for (const p of c.getSpacedPoints(60)) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, -p.y); y1 = Math.max(y1, -p.y); } }
  return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
}

// ---------------------------------------------------------------- screens: one active { scene, camera, update(dt) }
let active = null;
export function setActive(s) { active = s; resize(); }
export function resize() {
  renderer.setSize(innerWidth, innerHeight);
  if (active?.resize) active.resize(innerWidth / innerHeight);
}
addEventListener('resize', resize);
const clock = new THREE.Clock();
export const tickers = new Set();
let frames = 0;
function loop() {
  const dt = Math.min(clock.getDelta(), 1 / 20);
  try {
    tickers.forEach(f => f(dt));
    if (active) { active.update?.(dt); renderer.render(active.scene, active.camera); }
  } catch (e) { console.error(e); }
  frames++;
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
export const frameCount = () => frames;

/** a ray from a pointer event into the active camera */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
export function pick(e, camera, objects) {
  ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  return ray.intersectObjects(objects, true)[0] || null;
}
export function rayFrom(e, camera) { ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); return ray.ray; }
/** world point → CSS px */
export function toScreen(v, camera) {
  const p = v.clone().project(camera);
  return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight, behind: p.z > 1 };
}

/** a soft round contact shadow under things (a blurred dark disc texture on the ground) */
let shadowTex = null;
export function contactShadow(r, opacity = 0.28) {
  shadowTex ||= canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(40,60,40,1)'); gr.addColorStop(0.55, 'rgba(40,60,40,.45)'); gr.addColorStop(1, 'rgba(40,60,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }, { live: false });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.012; m.renderOrder = 1;
  return m;
}

/** sky dome: vertical gradient (horizon → zenith) */
export function skyDome(top = 0x9fd8ff, mid = 0xcdeefc, bottom = 0xfdf3dc, R = 400) {
  const g = new THREE.SphereGeometry(R, 32, 16);
  colorByY(g, -R * 0.1, R * 0.6, [[0, bottom], [0.35, mid], [1, top]]);
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
}

/** sparkles: little glowing points drifting up (the refs' fairy dust) */
export function sparkles(n, box, color = 0xfff6c8) {
  const tex = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,250,220,.85)'); gr.addColorStop(1, 'rgba(255,250,220,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }, { live: false });
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), ph = new Float32Array(n);
  for (let i = 0; i < n; i++) { pos[i * 3] = rr(box[0], box[1]); pos[i * 3 + 1] = rr(box[2], box[3]); pos[i * 3 + 2] = rr(box[4], box[5]); ph[i] = rr(0, 6.28); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.32, map: tex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  pts.userData.tick = (dt, T) => {
    const p = geo.getAttribute('position');
    for (let i = 0; i < n; i++) { let y = p.getY(i) + dt * 0.25; if (y > box[3]) y = box[2]; p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(T + ph[i]) * dt * 0.08); }
    p.needsUpdate = true;
    pts.material.opacity = 0.75 + 0.25 * Math.sin(T * 2);
  };
  return pts;
}

/** burst of confetti/sparks at a world point (lesson feedback) */
export function burst(scene, at, colors = [0xffd23f, 0xff7fa8, 0x6fd3a0, 0x7fb8ff], n = 26, power = 1) {
  const geo = new THREE.BoxGeometry(0.09, 0.09, 0.02), parts = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: colors[i % colors.length], transparent: true, toneMapped: false }));
    m.position.copy(at);
    const a = rr(0, Math.PI * 2), up = rr(2.5, 5.2) * power;
    m.userData.v = V3(Math.cos(a) * rr(1.2, 3) * power, up, Math.sin(a) * rr(0.4, 1.5));
    m.userData.r = V3(rr(-9, 9), rr(-9, 9), rr(-9, 9));
    m.userData.life = 0;
    scene.add(m); parts.push(m);
  }
  const f = (dt) => {
    let alive = 0;
    for (const m of parts) {
      if (!m.parent) continue;
      m.userData.life += dt; m.userData.v.y -= 9 * dt;
      m.position.addScaledVector(m.userData.v, dt);
      m.rotation.x += m.userData.r.x * dt; m.rotation.y += m.userData.r.y * dt;
      m.material.opacity = clamp(1.4 - m.userData.life, 0, 1);
      if (m.userData.life > 1.4) { scene.remove(m); m.material.dispose(); } else alive++;
    }
    if (!alive) tickers.delete(f);
  };
  tickers.add(f);
}

/** spring animations on objects: pop in, bounce, wobble, sink */
export function anim(obj, kind, o = {}) {
  const base = obj.userData.baseScale ||= obj.scale.clone();
  const p0 = obj.userData.basePos ||= obj.position.clone();
  const r0 = obj.userData.baseRot ||= obj.rotation.clone();
  let t = 0; const dur = o.dur ?? (kind === 'wobble' ? 0.6 : kind === 'pop' ? 0.55 : 0.7);
  const tok = (obj.userData.animTok || 0) + 1; obj.userData.animTok = tok;
  return new Promise(res => {
    const f = (dt) => {
      if (obj.userData.animTok !== tok) { tickers.delete(f); res(); return; }
      t += dt; const u = clamp(t / dur, 0, 1);
      if (kind === 'pop') { const k = u < 1 ? easeOutBack(u) : 1; obj.scale.copy(base).multiplyScalar(Math.max(0.001, k)); }
      if (kind === 'bounce') { obj.position.y = p0.y + Math.sin(u * Math.PI) * (o.h ?? 0.6); const sq = 1 + 0.12 * Math.sin(u * Math.PI * 2); obj.scale.set(base.x / Math.sqrt(sq), base.y * sq, base.z / Math.sqrt(sq)); }
      if (kind === 'wobble') { obj.rotation.z = r0.z + Math.sin(u * Math.PI * 6) * 0.16 * (1 - u); }
      if (kind === 'squash') { const s = 1 - 0.14 * Math.sin(u * Math.PI); obj.scale.set(base.x / Math.sqrt(s), base.y * s, base.z / Math.sqrt(s)); }
      if (kind === 'out') { obj.scale.copy(base).multiplyScalar(Math.max(0.001, 1 - u)); }
      if (u >= 1) {
        tickers.delete(f);
        if (kind !== 'out') { obj.scale.copy(base); obj.position.y = p0.y; obj.rotation.z = r0.z; }
        res();
      }
    };
    tickers.add(f);
  });
}
