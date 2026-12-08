// Letter characters (ref: the Kidzoo animation the user sent 2026-12-08 — letters with faces): the clay letter built
// from the tracing strokes (course.js STROKES → gfx.clayLetter) with eyes, a smile and cheeks, rendered once to a PNG
// data URL. Used by the shells for "Letter of the Day" and the letter pickers.
import { THREE, clay, clayLetter, strokeBox } from './gfx.js';
import { STROKES } from './course.js';

const COL = { M: 0x5b8def, m: 0x5b8def, S: 0xff7a5c, s: 0xff7a5c, A: 0xffb02e, a: 0xffb02e };
// where the face sits (in the strokes' 100-box) and how big, per letter
const FACE = { M: [50, 36, 1.3], m: [50, 54, 1.2], S: [47, 27, 1.2], s: [50, 60, 1.1] };
let R = null;
const cache = {};
export function letterChar(ch, size = 420) {
  const key = ch + size;
  if (cache[key]) return cache[key];
  if (!STROKES[ch]) return null;
  R ||= (() => { const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.NeutralToneMapping; return r; })();
  R.setSize(size, size);
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0xf0dcc0, 1.25));
  const key1 = new THREE.DirectionalLight(0xfff4e6, 2.2); key1.position.set(-2, 3, 5); scene.add(key1);
  const S = 3, bb = strokeBox(STROKES[ch]), r = 0.3;
  const g = clayLetter(STROKES[ch], S, r, clay(COL[ch] ?? 0x5b8def, { coat: 0.25, rough: 0.55, fresh: true }), { box: [bb.cx, bb.cy] });
  scene.add(g);
  // face
  const [fx, fy, k] = FACE[ch] || [bb.cx, bb.cy - bb.h * 0.2, 1];
  const fp = new THREE.Vector3((fx - bb.cx) / 100 * S, (bb.cy - fy) / 100 * S, r * 0.92);
  const white = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.3, clearcoat: 0.6 }), dark = new THREE.MeshPhysicalMaterial({ color: 0x241c2e, roughness: 0.25, clearcoat: 0.8 });
  for (const sx of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.15 * k, 24, 16), white); e.scale.z = 0.6; e.position.copy(fp).add(new THREE.Vector3(sx * 0.2 * k, 0.04 * k, 0.02)); scene.add(e);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.085 * k, 20, 14), dark); p.scale.z = 0.5; p.position.copy(e.position).add(new THREE.Vector3(0.015 * k, -0.01 * k, 0.07 * k)); scene.add(p);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.03 * k, 10, 8), white); hl.position.copy(p.position).add(new THREE.Vector3(0.03 * k, 0.035 * k, 0.04 * k)); scene.add(hl);
    const ck = new THREE.Mesh(new THREE.SphereGeometry(0.075 * k, 16, 10), new THREE.MeshBasicMaterial({ color: 0xff8fb0, transparent: true, opacity: 0.55 }));
    ck.scale.set(1.3, 0.75, 0.3); ck.position.copy(fp).add(new THREE.Vector3(sx * 0.34 * k, -0.15 * k, 0.04)); scene.add(ck);
  }
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.1 * k, 0.026 * k, 10, 24, Math.PI), dark);
  smile.rotation.z = Math.PI; smile.position.copy(fp).add(new THREE.Vector3(0, -0.13 * k, 0.05)); scene.add(smile);
  // frame the letter
  const box = new THREE.Box3().setFromObject(g), c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
  const half = Math.max(sz.x, sz.y) * 0.62;
  const cam = new THREE.OrthographicCamera(-half, half, half, -half, 0.1, 50); cam.position.set(c.x, c.y, 10); cam.lookAt(c.x, c.y, 0);
  R.render(scene, cam);
  return (cache[key] = R.domElement.toDataURL('image/png'));
}
