// Tata as her official 2D art (Phonics Land Classmate Friends, the promo page's cut-outs) standing in the 3D garden like a
// cardboard stand-up: a camera-facing picture pivoting at her feet, unlit (the art keeps its own colours), a soft contact
// shadow on the grass. User 2026-12-07: "여기에 쓰인 캐릭터는 3d 안써도 돼" — the 3D Tata model was replaced by this.
// Poses: stand (idle / walk / hurt), jump (cheer), book (teach). Heights matched by the head width in each picture.
import { THREE, contactShadow, damp, clamp } from './gfx.js';

const POSES = {
  stand: { src: 'assets/img/chars/tata-stand.webp', w: 338, h: 580, k: 1.0 },
  jump: { src: 'assets/img/chars/tata-jump.webp', w: 768, h: 954, k: 1.022, foot: 17 / 954 },
  book: { src: 'assets/img/chars/tata-book.webp', w: 662, h: 1108, k: 0.992, foot: 16 / 1108 },
};
const loader = new THREE.TextureLoader();
const texCache = {};
function tex(src) {
  if (texCache[src]) return texCache[src];
  const t = loader.load(src); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return (texCache[src] = t);
}

export class Guide2D {
  constructor(height = 2.5) {
    this.H = height;
    this.root = new THREE.Group();            // at the feet, on the ground
    this.pivot = new THREE.Group(); this.root.add(this.pivot);
    this.mats = {}; this.meshes = {};
    for (const [k, p] of Object.entries(POSES)) {
      const h = height * p.k, w = h * p.w / p.h;
      const g = new THREE.PlaneGeometry(w, h); g.translate(0, h / 2 - h * (p.foot || 0), 0);
      const m = new THREE.MeshBasicMaterial({ map: tex(p.src), transparent: true, alphaTest: 0.05, toneMapped: false, depthWrite: true });
      const mesh = new THREE.Mesh(g, m); mesh.visible = k === 'stand'; mesh.renderOrder = 2;
      this.pivot.add(mesh); this.meshes[k] = mesh;
    }
    this.shadow = contactShadow(height * 0.3, 0.32);
    this.mode = 'idle'; this.t = 0; this.mt = 0; this.pose = 'stand';
  }
  setPose(k) { if (this.pose === k) return; this.pose = k; for (const [n, m] of Object.entries(this.meshes)) m.visible = n === k; }
  /** mode: idle | walk | cheer | hurt | teach */
  update(dt, mode, camera) {
    this.t += dt;
    if (mode !== this.mode) { this.mode = mode; this.mt = 0; }
    this.mt += dt;
    const p = this.pivot, t = this.t, mt = this.mt;
    let y = 0, sx = 1, sy = 1, rz = 0;
    if (mode === 'cheer') {
      this.setPose('jump');
      const hop = Math.abs(Math.sin(mt * 6.2));
      y = hop * this.H * 0.16; const sq = 1 + (1 - hop) * 0.06; sy = 1 / sq; sx = sq; rz = Math.sin(mt * 6.2) * 0.04;
    } else if (mode === 'hurt') {
      this.setPose('stand');
      rz = Math.sin(mt * 28) * 0.07 * Math.max(0, 1 - mt * 1.4); sy = 1 - 0.05 * Math.max(0, 1 - mt * 2);
    } else if (mode === 'walk') {
      this.setPose('stand');
      const hop = Math.abs(Math.sin(t * 9)); y = hop * this.H * 0.08; rz = Math.sin(t * 9) * 0.06;
    } else if (mode === 'teach') {
      this.setPose('book');
      sy = 1 + Math.sin(t * 2.2) * 0.012; rz = Math.sin(t * 1.3) * 0.015;
    } else {
      this.setPose('stand');
      sy = 1 + Math.sin(t * 2.4) * 0.015; sx = 1 - Math.sin(t * 2.4) * 0.008;
    }
    p.position.y = y; p.scale.set(sx, sy, 1); p.rotation.z = rz;
    // face the camera (full billboard about the feet), so she stands upright on screen from any view
    if (camera) this.root.quaternion.copy(camera.quaternion);
    this.shadow.position.set(this.root.position.x, 0.016, this.root.position.z);
    this.shadow.scale.setScalar(1 - clamp(y / this.H, 0, 0.3));
    void damp;
  }
}
