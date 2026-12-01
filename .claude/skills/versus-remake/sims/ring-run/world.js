// One panel of the ring-run film: a deterministic three.js world drawn at time t.
// Two looks share the code: style 'A' (blocky, voxel station, white two-engine fighter)
// and style 'B' (detailed station, grey four-engine box-wing fighter). All models are procedural and original.
import * as THREE from 'three';
import GRADE from './grade.json';
// fitted values (station layouts, ship poses): written by `fit.mjs model|ship --write` and by scripts/autoloop.sh
import PARAMS from './params.json';

const rand = (seed) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};
const deg = THREE.MathUtils.degToRad;

// ---------- sky + planet (drawn first, with the camera's rotation only) ----------
const SKY_VS = `varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position.z = gl_Position.w; }`;
const SKY_FS = `
varying vec3 vDir;
uniform vec3 uGlowDir; uniform vec3 uGlow; uniform vec3 uBase; uniform float uStars; uniform float uSpread;
float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719))) * 43758.5453); }
void main(){
  vec3 d = normalize(vDir);
  float g = max(dot(d, normalize(uGlowDir)), 0.0);
  vec3 c = uBase + uGlow * (pow(g, uSpread) * 0.55 + pow(g, uSpread * 4.0) * 0.6);
  vec3 q = floor(d * 420.0);
  float s = h(q);
  c += vec3(step(1.0 - uStars, s) * (0.25 + 0.5 * h(q + 1.7)));
  gl_FragColor = vec4(c, 1.0);
}`;

const PLANET_VS = `varying vec3 vN; varying vec3 vP; varying vec3 vW;
void main(){ vP = position; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const PLANET_FS = `
varying vec3 vN; varying vec3 vP; varying vec3 vW;
uniform vec3 uSun; uniform vec3 uDeep; uniform vec3 uShallow; uniform vec3 uCloud; uniform vec3 uRim;
uniform float uBlock; uniform float uCloudAmt; uniform float uCloudScale; uniform vec3 uCam; uniform vec3 uLand; uniform float uLandAmt; uniform float uHazePow;
float hash(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7))) * 43758.5453); }
float noise(vec3 p){ vec3 i = floor(p); vec3 f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x), mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x), mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y), f.z); }
float fbm(vec3 p){ float a = 0.5, s = 0.0; for(int i=0;i<5;i++){ s += a*noise(p); p *= 2.03; a *= 0.5; } return s; }
void main(){
  vec3 n = normalize(vN);
  vec3 v = normalize(uCam - vW);
  float vd = max(dot(n, v), 0.0);
  float haze = pow(1.0 - vd, uHazePow);
  float lam = clamp(dot(n, normalize(uSun)) * 0.5 + 0.5, 0.0, 1.0);
  vec3 p = normalize(vP) * uCloudScale;
  if (uBlock > 0.0) p = floor(p * uBlock) / uBlock;
  float land = smoothstep(0.55, 0.62, fbm(normalize(vP) * 3.0 + 7.0)) * uLandAmt;
  vec3 ocean = mix(uDeep, uShallow, haze) * mix(0.8, 1.1, lam);
  ocean = mix(ocean, uLand * mix(0.5, 1.0, haze), land);
  float c = fbm(p);
  float cl = smoothstep(0.62 - uCloudAmt, 0.70 - uCloudAmt, c);
  vec3 col = mix(ocean, uCloud * mix(0.35, 1.0, haze), cl * 0.8);
  col += uRim * pow(1.0 - vd, 7.0);
  gl_FragColor = vec4(col, 1.0);
}`;
const HALO_FS = `varying vec3 vN; varying vec3 vW; uniform vec3 uCam; uniform vec3 uRim;
void main(){ vec3 n = normalize(vN); vec3 v = normalize(uCam - vW); float d = max(dot(n, v), 0.0);
  float a = pow(1.0 - d, 1.0) * smoothstep(0.0, 0.25, d) ; gl_FragColor = vec4(uRim * a * 0.9, 1.0); }`;

function buildBackdrop(S) {
  const scene = new THREE.Scene();
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(50, 32, 16),
    new THREE.ShaderMaterial({
      vertexShader: SKY_VS,
      fragmentShader: SKY_FS,
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {uGlowDir: {value: new THREE.Vector3(...S.glowDir)}, uGlow: {value: new THREE.Color(...S.glow)}, uBase: {value: new THREE.Color(...S.skyBase)}, uStars: {value: S.stars}, uSpread: {value: S.spread ?? 3}},
    }),
  );
  scene.add(sky);
  const dir = new THREE.Vector3(...S.planetDir).normalize();
  const R = Math.sin(deg(S.planetAng));
  const uni = {
    uSun: {value: new THREE.Vector3(...S.sun)},
    uDeep: {value: new THREE.Color(...S.deep)},
    uShallow: {value: new THREE.Color(...S.shallow)},
    uCloud: {value: new THREE.Color(...S.cloud)},
    uRim: {value: new THREE.Color(...S.rim)},
    uLand: {value: new THREE.Color(...S.land)},
    uLandAmt: {value: S.landAmt},
    uHazePow: {value: S.hazePow},
    uBlock: {value: S.cloudBlock},
    uCloudAmt: {value: S.cloudAmt},
    uCloudScale: {value: S.cloudScale},
    uCam: {value: new THREE.Vector3()},
  };
  const planet = new THREE.Mesh(new THREE.SphereGeometry(R, 160, 120), new THREE.ShaderMaterial({vertexShader: PLANET_VS, fragmentShader: PLANET_FS, uniforms: uni}));
  planet.position.copy(dir);
  planet.rotation.set(...S.planetSpin);
  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(R * 1.018, 128, 96),
    new THREE.ShaderMaterial({vertexShader: PLANET_VS, fragmentShader: HALO_FS, uniforms: {uCam: uni.uCam, uRim: uni.uRim}, side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false}),
  );
  halo.position.copy(dir);
  scene.add(halo, planet);
  return scene;
}

// ---------- materials ----------
const std = (color, o = {}) => new THREE.MeshStandardMaterial({color, roughness: 0.75, metalness: 0.15, ...o});

// ---------- station A: blocky voxel ring ----------
// fit.mjs model A suggested {outer: 599, middle: 423, discIn: 46}: -0.003 on A, so the measured layout stays
// discZ moves the core toward the camera. 100 m (from the disc growth between 5 s and 7 s) scored lower, so 0.
// (190 px -> 410 px while the readout goes 934 -> 474 m) it is about 100 m nearer the camera, radius about 209 m.
export const STATION_A = PARAMS.STATION_A;
function stationA(L = STATION_A) {
  const g = new THREE.Group();
  const r = rand(7);
  const box = new THREE.BoxGeometry(1, 1, 1);
  const mats = [std(0x3c424a), std(0x4a5058), std(0x30353c)];
  const parts = [];
  const add = (x, y, z, sx, sy, sz, rz, m) => parts.push({x, y, z, sx, sy, sz, rz, m});
  const discR = L.discIn + L.discStep * 5 + 14;
  // outer ring (hand-built from 1.5x crops): a thick continuous wall of packed blocks, with greebles on its faces
  const N = 144;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const R = L.outer + (r() - 0.5) * 6;
    const len = ((2 * Math.PI * R) / N) * 1.08; // slight overlap: no gaps
    add(Math.cos(a) * R, Math.sin(a) * R, 30 + (r() - 0.5) * 8, 58 + r() * 10, len, 84 + r() * 14, a, i % 5 === 0 ? 2 : i % 2);
    // greebles: inner face, front face and rim
    if (r() < 0.8) add(Math.cos(a) * (R - 34), Math.sin(a) * (R - 34), 30 + (r() - 0.5) * 60, 8 + r() * 8, len * (0.4 + r() * 0.6), 10 + r() * 24, a, 2);
    if (r() < 0.7) add(Math.cos(a) * (R + (r() - 0.5) * 30), Math.sin(a) * (R + (r() - 0.5) * 30), 78 + r() * 6, 10 + r() * 18, len * (0.3 + r() * 0.5), 6 + r() * 6, a, r() < 0.5 ? 0 : 1);
    if (r() < 0.5) add(Math.cos(a) * (R + 36), Math.sin(a) * (R + 36), 30 + (r() - 0.5) * 50, 10 + r() * 10, len * 0.7, 14 + r() * 20, a, 2);
  }
  // middle ring: plates in arcs
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    if ((i % 24) > 18) continue;
    add(Math.cos(a) * L.middle, Math.sin(a) * L.middle, 0, 28, 14, 34, a, 1);
  }
  // spokes
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
    for (let s = discR + 30; s < L.outer - 5; s += 26) add(Math.cos(a) * s, Math.sin(a) * s, 0, 24, 6, 6, a, 2);
  }
  // teeth: spaced blocks just outside the core disc
  for (let i = 0; i < (L.teeth ?? 36); i++) {
    const a = (i / 36) * Math.PI * 2 + 0.04;
    add(Math.cos(a) * (discR + 26), Math.sin(a) * (discR + 26), 8 + (L.discZ || 0), 20, 18, 26, a, i % 2);
  }
  // a little debris, near the teeth
  for (let i = 0; i < 24; i++) {
    const a = r() * Math.PI * 2;
    const R = discR + 40 + r() * 120;
    const sz = 8 + r() * 12;
    add(Math.cos(a) * R, Math.sin(a) * R, (r() - 0.5) * 80 + 20 + (L.discZ || 0), sz, sz * (0.5 + r()), sz, r() * 3, i % 3);
  }
  // block disc (concentric rings of panels): on ring-run it matched the reference's layered core better than a flat
  // textured disc (7 s: 0.731 vs 0.68)
  if (L.blockDisc) {
    for (let ring = 0; ring < 6; ring++) {
      const R = L.discIn + ring * L.discStep;
      const n = Math.round((2 * Math.PI * R) / 21);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        add(Math.cos(a) * R, Math.sin(a) * R, -ring * 2 + (r() - 0.5) * 3, 28, 20.5, 10 + r() * 6, a, ring % 2 ? 0 : 2);
      }
    }
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      add(Math.cos(a) * (L.discIn - 11), Math.sin(a) * (L.discIn - 11), -10, 6, 11.5, 21, a, 0);
    }
  }
  for (let m = 0; m < 3; m++) {
    const list = parts.filter((p) => p.m === m);
    const im = new THREE.InstancedMesh(box, mats[m], list.length);
    const o = new THREE.Object3D();
    list.forEach((p, i) => {
      o.position.set(p.x, p.y, p.z);
      o.rotation.set(0, 0, p.rz);
      o.scale.set(p.sx, p.sy, p.sz);
      o.updateMatrix();
      im.setMatrixAt(i, o.matrix);
    });
    g.add(im);
  }
  // core disc: flat, low contrast, a dartboard of panels (concentric rings, radial seams, a few lit panels)
  const dc = document.createElement('canvas');
  dc.width = dc.height = 1024;
  const dx = dc.getContext('2d');
  const C = 512;
  const k = 512 / discR;
  dx.fillStyle = '#3c434c';
  dx.fillRect(0, 0, 1024, 1024);
  const dr = rand(21);
  for (let ring = 0; ring < 7; ring++) {
    const r0 = (L.discIn + ring * (discR - L.discIn) / 7) * k;
    const r1 = (L.discIn + (ring + 1) * (discR - L.discIn) / 7) * k;
    const n = 12 + ring * 4;
    for (let j = 0; j < n; j++) {
      const a0 = (j / n) * Math.PI * 2;
      const a1 = ((j + 1) / n) * Math.PI * 2;
      const v = 52 + Math.floor(dr() * 9);
      dx.fillStyle = `rgb(${v},${v + 6},${v + 14})`;
      dx.beginPath();
      dx.arc(C, C, r1, a0, a1);
      dx.arc(C, C, r0, a1, a0, true);
      dx.closePath();
      dx.fill();
      dx.strokeStyle = 'rgba(30,34,40,0.45)';
      dx.lineWidth = 2;
      dx.stroke();
      if (dr() < 0.05) {
        const am = (a0 + a1) / 2;
        const rm = (r0 + r1) / 2;
        dx.fillStyle = 'rgba(210,225,235,0.9)';
        dx.fillRect(C + Math.cos(am) * rm - 3, C + Math.sin(am) * rm - 3, 6, 6);
      }
    }
  }
  const dtex = new THREE.CanvasTexture(dc);
  dtex.colorSpace = THREE.SRGBColorSpace;
  const discG = new THREE.RingGeometry(L.discIn - 8, discR, 128, 4);
  const uvd = discG.attributes.uv;
  const pd = discG.attributes.position;
  for (let i = 0; i < uvd.count; i++) uvd.setXY(i, 0.5 + pd.getX(i) / (2 * discR), 0.5 + pd.getY(i) / (2 * discR));
  const disc = new THREE.Mesh(discG, std(0xffffff, {map: dtex, roughness: 0.85, metalness: 0.1, side: THREE.DoubleSide}));
  disc.userData.noEnv = true;
  disc.position.z = L.discZ || 0;
  if (!L.blockDisc) g.add(disc);
  // the core's body: a short drum from the disc back toward the ring plane
  if (L.discZ) {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(discR, discR * 1.04, L.discZ, 64, 1, true), mats[2]);
    drum.rotation.x = Math.PI / 2;
    drum.position.z = L.discZ / 2;
    g.add(drum);
  }
  for (const [rr, w] of L.blockDisc ? [] : [[discR, 10], [L.discIn - 6, 8]]) {
    const lip = new THREE.Mesh(new THREE.TorusGeometry(rr, w / 2, 8, 96), mats[0]);
    lip.position.z = L.discZ || 0;
    g.add(lip);
  }
  // cargo hauler (top left at the start): long light-grey hull with banding and a lit end cap
  const cargo = new THREE.Group();
  const cargoM = std(0x7a7f86, {metalness: 0.4, roughness: 0.5});
  const hull = new THREE.Mesh(new THREE.CylinderGeometry(46, 46, 420, 24), cargoM);
  hull.rotation.x = Math.PI / 2;
  hull.position.z = -210;
  cargo.add(hull);
  for (let i = 0; i < 6; i++) {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(48.5, 48.5, 10, 24), mats[2]);
    band.rotation.x = Math.PI / 2;
    band.position.z = -40 - i * 65;
    cargo.add(band);
  }
  const lamp = new THREE.MeshBasicMaterial({color: 0xffb060, toneMapped: false});
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const l = new THREE.Mesh(new THREE.SphereGeometry(7, 10, 8), lamp);
    l.position.set(Math.cos(a) * 27, Math.sin(a) * 27, 1);
    cargo.add(l);
  }
  const cap = new THREE.Mesh(new THREE.CircleGeometry(46, 24), std(0x1c1f24));
  cap.position.z = 0.5;
  cargo.add(cap);
  g.add(cargo);
  return {group: g, cargo, holeR: 41};
}

// ---------- station B: concentric banded rings ----------
// Radii measured from the reference at t = 5 s (distance 1,050 m): bands of segmented arcs round a dark core.
// FUNNEL > 0 pulls outer bands toward the camera; tried 0.45 on the reference and it scored lower than flat
const FUNNEL = 0;
// Station B's layout, fitted to the reference with `fit.mjs model` (core radius, ring centre radii and widths).
// SUBRINGS splits wide bands into thin rings: closer to the eye but scored −0.017 on ring-run, so off
const SUBRINGS = false;
// measured at 1 s and 6 s: a 166 m dark core (46 m hole), three bands and a heavy lit outer ring at 572 m
// (an earlier fitted layout, {core: 176, rings: [233, 419, 708], widths: [74, 80, 10]}, put a thin ring far out instead)
// a 4 s remeasure as six thin rings round a 100 m core ({core: 100, hole: 45, rings: [130, 172, 215, 262, 350, 425, 572],
// widths: [22, 22, 22, 22, 26, 26, 56]}) looked closest but scored -0.021 even after a camera refit, so the 1 s / 6 s layout stays
export const STATION_B = PARAMS.STATION_B;
function stationB(L = STATION_B) {
  const g = new THREE.Group();
  const r = rand(11);
  const band = std(0x34373d, {metalness: 0.45, roughness: 0.55});
  const band2 = std(0x26292e, {metalness: 0.4, roughness: 0.6});
  const edge = std(0x8a8e95, {metalness: 0.5, roughness: 0.45});
  const dark = std(0x15181c, {metalness: 0.3, roughness: 0.8});
  const lamp = new THREE.MeshBasicMaterial({color: 0xdfe8ee, toneMapped: false});
  const box = new THREE.BoxGeometry(1, 1, 1);
  const parts = [];
  const add = (x, y, z, sx, sy, sz, rz, m) => parts.push({x, y, z, sx, sy, sz, rz, m});
  // core disc with the hole
  const core = new THREE.Mesh(new THREE.RingGeometry(L.hole ?? 40, L.core, 96, 2), new THREE.MeshStandardMaterial({color: 0x0f1317, roughness: 0.9, side: THREE.DoubleSide}));
  g.add(core);
  const lip = new THREE.Mesh(new THREE.TorusGeometry((L.hole ?? 40) + 1, 2.5, 8, 64), dark); // a lit lip read as a bright white ring at 8.5 s
  g.add(lip);
  // dark structure behind the rings: in the reference the gaps between rings read dark, not as planet
  if (L.rings.length > 4) {
    const back = new THREE.Mesh(new THREE.RingGeometry((L.hole ?? 40) + 4, L.rings[L.rings.length - 2] + 20, 96, 1),
      new THREE.MeshStandardMaterial({color: 0x0e1114, roughness: 0.95, side: THREE.DoubleSide}));
    back.position.z = -140;
    g.add(back);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry((L.hole ?? 40) + 2, (L.hole ?? 40) + 2, 140, 48, 1, true),
      new THREE.MeshStandardMaterial({color: 0x16191d, roughness: 0.9, side: THREE.DoubleSide}));
    tube.rotation.x = Math.PI / 2;
    tube.position.z = -70;
    g.add(tube);
  }
  for (let i = 0; i < 90; i++) {
    const a = r() * Math.PI * 2;
    const R = (L.hole ?? 40) + 10 + r() * (L.core - (L.hole ?? 40) - 15);
    add(Math.cos(a) * R, Math.sin(a) * R, 3, 5 + r() * 14, 3 + r() * 6, 3, a, 1);
  }
  // segmented bands [inner, outer, z, segments]
  // open structure (measured at 0.5 s): thin rings that are deep tubes, so close up they read as wide bands
  // [inner, outer, z, segments, depth]
  const nR = L.rings.length;
  const SEGS = nR > 4 ? L.rings.map((_, k) => (k === nR - 1 ? 1 : 10 + k * 2)) : nR > 3 ? [12, 16, 18, 1] : [12, 16, 1];
  const Z = nR > 4 ? L.rings.map((_, k) => 6 + k * 6) : nR > 3 ? [10, 20, 30, 40] : [20, 50, 30];
  const DEEP = nR > 4 ? L.rings.map((_, k) => (k === nR - 1 ? 90 : 50 + k * 6)) : nR > 3 ? [60, 70, 70, 90] : [120, 170, 100];
  // a wide band is a stack of thin rings (about 12 m each with 10 m gaps), as in the reference
  const BANDS = [];
  L.rings.forEach((rc, k) => {
    const w = L.widths[k];
    const n = SUBRINGS ? Math.max(1, Math.round((w + 10) / 22)) : 1;
    const tw = n > 1 ? (w - (n - 1) * 10) / n : w;
    for (let j = 0; j < n; j++) {
      const ri = rc - w / 2 + j * (tw + 10);
      BANDS.push([ri, ri + tw, Z[k] + j * 6, n > 1 ? 18 + j * 4 : SEGS[k], n > 1 ? 70 : DEEP[k]]);
    }
  });
  BANDS.forEach(([ri, ro, z, n, deep], k) => {
    const gap = n > 1 ? (SUBRINGS ? 0.025 : 0.035) : 0;
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2 + gap + r() * 0.2;
      const len = (Math.PI * 2) / n - gap * 2;
      const depth = deep;
      const shape = new THREE.Shape();
      shape.absarc(0, 0, ro, a0, a0 + len, false);
      shape.absarc(0, 0, ri, a0 + len, a0, true);
      const geo = new THREE.ExtrudeGeometry(shape, {depth, bevelEnabled: false, curveSegments: Math.max(6, Math.round(len * 20))});
      const m = new THREE.Mesh(geo, k === BANDS.length - 1 ? band2 : band);
      const zf = (ro - 152) * FUNNEL;
      m.position.z = zf + z - depth;
      g.add(m);
      // a lit edge strip and a few lamps on each arc
      const steps = Math.max(3, Math.round(len * 10));
      for (let j = 0; j < steps; j++) {
        const a = a0 + (j + 0.5) * (len / steps);
        add(Math.cos(a) * (ro - 2), Math.sin(a) * (ro - 2), (ro - 152) * FUNNEL + z + 1, 3, (len / steps) * ro * 0.8, 2, a, 0);
        if (r() < 0.5) {
          const L = new THREE.Mesh(new THREE.SphereGeometry(1.8, 6, 4), lamp);
          const rr = ri + r() * (ro - ri);
          L.position.set(Math.cos(a) * rr, Math.sin(a) * rr, (ro - 152) * FUNNEL + z + 2);
          g.add(L);
        }
      }
    }
  });
  // spokes tie the bands together
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + 0.3;
    add(Math.cos(a) * 396, Math.sin(a) * 396, 10, 420, 12, 12, a, 2);
  }
  const mats = [edge, band2, dark];
  for (let m = 0; m < 3; m++) {
    const list = parts.filter((p) => p.m === m);
    const im = new THREE.InstancedMesh(box, mats[m], list.length);
    const o = new THREE.Object3D();
    list.forEach((p, i) => {
      o.position.set(p.x, p.y, p.z);
      o.rotation.set(0, 0, p.rz);
      o.scale.set(p.sx, p.sy, p.sz);
      o.updateMatrix();
      im.setMatrixAt(i, o.matrix);
    });
    g.add(im);
  }
  // cargo hauler crossing the left of the frame early on (original design)
  const cargo = new THREE.Group();
  const hullM = std(0x9a9ea5, {metalness: 0.5, roughness: 0.45});
  const darkM = std(0x2a2e34, {metalness: 0.4, roughness: 0.6});
  const body = new THREE.Mesh(new THREE.CylinderGeometry(11, 11, 96, 20), hullM);
  body.rotation.z = Math.PI / 2;
  cargo.add(body);
  for (let i = -3; i <= 3; i++) {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(11.8, 11.8, 3, 20), darkM);
    band.rotation.z = Math.PI / 2;
    band.position.x = i * 13;
    cargo.add(band);
  }
  const nose = new THREE.Mesh(new THREE.CylinderGeometry(7, 11, 16, 20), hullM);
  nose.rotation.z = -Math.PI / 2;
  nose.position.x = 56;
  cargo.add(nose);
  const eng = new THREE.Mesh(new THREE.CylinderGeometry(9, 7, 10, 20), darkM);
  eng.rotation.z = -Math.PI / 2;
  eng.position.x = -53;
  cargo.add(eng);
  for (let k = 0; k < 4; k++) {
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 40, 12), hullM);
    const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
    pod.rotation.z = Math.PI / 2;
    pod.position.set(-10, Math.cos(a) * 13, Math.sin(a) * 13);
    cargo.add(pod);
  }
  g.add(cargo);
  return {group: g, cargo, holeR: 40};
}

// ---------- ships (camera-attached) ----------
function glowSprite(color, size) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(150,240,230,0.55)');
  gr.addColorStop(0.12, 'rgba(90,220,210,0.5)');
  gr.addColorStop(0.3, color);
  gr.addColorStop(0.5, color.replace(/[\d.]+\)$/, '0.35)'));
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = gr;
  x.fillRect(0, 0, 128, 128);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false}));
  s.scale.set(size, size, 1);
  return s;
}

function shipA() {
  // hand-built from 1.5x crops of the reference (t = 9.6 s): rounded fuselage with a stepped spine and a rear
  // recess holding two exhaust ports, charcoal nacelles, very wide cream wings with a panel grid and blue-grey
  // tips, wingtip cannons with red / green navigation lights, tall raked fins on the nacelles
  const g = new THREE.Group();
  const hull = std(0xd2cec4, {roughness: 0.55, metalness: 0.1});
  const trim = std(0xa9a7a2, {roughness: 0.6});
  const charcoal = std(0x34373c, {roughness: 0.5, metalness: 0.45});
  const dark = std(0x16181b, {roughness: 0.7});
  const rrect = (w, h, r) => {
    const sh = new THREE.Shape();
    sh.moveTo(-w / 2 + r, -h / 2);
    sh.lineTo(w / 2 - r, -h / 2);
    sh.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    sh.lineTo(w / 2, h / 2 - r);
    sh.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    sh.lineTo(-w / 2 + r, h / 2);
    sh.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    sh.lineTo(-w / 2, -h / 2 + r);
    sh.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    return sh;
  };
  // fuselage: rounded box extruded along z (rear face at z = +6)
  const fusG = new THREE.ExtrudeGeometry(rrect(3.2, 2.7, 0.95), {depth: 14, bevelEnabled: true, bevelThickness: 0.35, bevelSize: 0.3, bevelSegments: 3, curveSegments: 6});
  fusG.translate(0, 0, -8);
  g.add(new THREE.Mesh(fusG, hull));
  // rear recess and ports
  const recess = new THREE.Mesh(new THREE.ShapeGeometry(rrect(2.5, 2.0, 0.6), 6), trim);
  recess.position.set(0, -0.2, 6.37);
  g.add(recess);
  for (const sx of [-0.55, 0.55]) {
    const port = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 1.3), dark);
    port.position.set(sx, -0.35, 6.39);
    g.add(port);
  }
  const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.13, 10), new THREE.MeshBasicMaterial({color: 0xffffff, toneMapped: false}));
  lamp.position.set(0, 0.62, 6.4);
  g.add(lamp);
  // stepped spine on top
  [[2.1, 0.45, 9, 1.55], [1.5, 0.4, 7.5, 1.95], [0.9, 0.35, 6, 2.3]].forEach(([w, h, l, y], k) => {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(w, h, l), k % 2 ? trim : hull);
    sp.position.set(0, y, 0.5 - k * 0.6);
    g.add(sp);
  });
  for (const sx of [-0.85, 0.85]) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.3, 4), dark);
    rib.position.set(sx, 1.75, 2.5);
    g.add(rib);
  }
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(1.05, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({color: 0x0c1014, metalness: 0.8, roughness: 0.15}));
  canopy.scale.set(1, 0.7, 1.9);
  canopy.position.set(0, 1.3, -5.4);
  g.add(canopy);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(1.55, 4.5, 12), hull);
  nose.rotation.x = -Math.PI / 2;
  nose.scale.set(1, 0.85, 1);
  nose.position.z = -10.4;
  g.add(nose);
  // wings: texture with a panel grid and blue-grey tips
  const wc = document.createElement('canvas');
  wc.width = 512;
  wc.height = 128;
  const wx = wc.getContext('2d');
  wx.fillStyle = '#ffffff';
  wx.fillRect(0, 0, 512, 128);
  wx.fillStyle = '#6f7c8a';
  wx.fillRect(400, 0, 112, 128);
  wx.strokeStyle = 'rgba(80,76,70,0.5)';
  wx.lineWidth = 2;
  for (let i = 1; i < 8; i++) { wx.beginPath(); wx.moveTo(i * 56, 0); wx.lineTo(i * 56, 128); wx.stroke(); }
  wx.beginPath(); wx.moveTo(0, 64); wx.lineTo(512, 64); wx.stroke();
  const wt = new THREE.CanvasTexture(wc);
  wt.colorSpace = THREE.SRGBColorSpace;
  const wingM = std(0xd8d0c0, {roughness: 0.6, map: wt});
  const wing = new THREE.Shape();
  // shape x = span (from the fuselage side), y = chord along z (negative = forward)
  wing.moveTo(1.5, -3.6);
  wing.lineTo(19, 2.4);
  wing.lineTo(19, 3.5);
  wing.lineTo(1.5, 4.6);
  const wg = new THREE.ExtrudeGeometry(wing, {depth: 0.22, bevelEnabled: false});
  const uv = wg.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) - 1.5) / 17.5, (uv.getY(i) + 3.6) / 8.2);
  for (const s of [-1, 1]) {
    const w = new THREE.Mesh(wg, wingM);
    w.rotation.x = Math.PI / 2; // shape y -> +z (back)
    w.scale.x = s;
    const wg2 = new THREE.Group();
    wg2.add(w);
    wg2.rotation.z = s * deg(3); // slight dihedral
    wg2.position.set(0, 0.55, 0); // wings sit high on the nacelles
    g.add(wg2);
    // wingtip cannon with a navigation light
    const gun = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 9, 10), charcoal);
    gun.rotation.x = Math.PI / 2;
    gun.position.set(s * 19.1, 0.55 + 19.1 * Math.tan(deg(3)), 0.6);
    g.add(gun);
    const nav = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), new THREE.MeshBasicMaterial({color: s < 0 ? 0xff3040 : 0x30ff70, toneMapped: false}));
    nav.position.set(s * 19.1, gun.position.y, 5.2);
    g.add(nav);
    // nacelle
    // nacelle: light grey forward body, charcoal rear section at the nozzle
    const nacF = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.38, 5.5, 24), trim);
    nacF.rotation.x = Math.PI / 2;
    nacF.position.set(s * 4.1, -0.2, -0.4);
    g.add(nacF);
    const nac = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 4.0, 24), charcoal);
    nac.rotation.x = Math.PI / 2;
    nac.position.set(s * 4.1, -0.2, 4.35);
    g.add(nac);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(1.38, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), trim);
    cap.rotation.x = -Math.PI / 2;
    cap.position.set(s * 4.1, -0.2, -3.15);
    g.add(cap);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.2, 10, 28), dark);
    ring.position.set(s * 4.1, -0.2, 6.35);
    g.add(ring);
    const glow = new THREE.Mesh(new THREE.CircleGeometry(1.1, 28), new THREE.MeshBasicMaterial({color: 0x70ddd2, toneMapped: false}));
    glow.position.set(s * 4.1, -0.2, 6.37);
    g.add(glow);
    const sp = glowSprite('rgba(60,230,220,0.9)', 3.2);
    sp.position.set(s * 4.1, -0.2, 6.7);
    g.add(sp);
    // tall raked fin on the nacelle, canted outward
    const fin = new THREE.Shape();
    fin.moveTo(-2.6, 0);
    fin.lineTo(2.6, 0);
    fin.lineTo(3.6, 6.2);
    fin.lineTo(2.3, 6.2);
    const fm = new THREE.Mesh(new THREE.ExtrudeGeometry(fin, {depth: 0.3, bevelEnabled: false}), hull);
    fm.rotation.y = -Math.PI / 2;
    const fg = new THREE.Group();
    fg.add(fm);
    fg.position.set(s * 3.6, 1.0, 2.2);
    fg.rotation.z = s * deg(-12);
    g.add(fg);
  }
  return g;
}

function shipB() {
  // original twin-deck interceptor (not the reference's starfighter): a tapered panelled hull, upper and lower swept
  // wings in parallel, four banded engine pods at the wing roots, long wingtip barrels with heat-sink blocks
  const g = new THREE.Group();
  const panelTex = (base, line, accent) => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    const x = c.getContext('2d');
    x.fillStyle = base;
    x.fillRect(0, 0, 512, 128);
    const rr = rand(5);
    for (let i = 0; i < 40; i++) {
      x.fillStyle = `rgba(255,255,255,${(rr() * 0.06).toFixed(3)})`;
      x.fillRect(rr() * 512, rr() * 128, 20 + rr() * 60, 8 + rr() * 30);
    }
    x.strokeStyle = line;
    x.lineWidth = 2;
    for (let i = 1; i < 9; i++) { x.beginPath(); x.moveTo(i * 57, 0); x.lineTo(i * 57, 128); x.stroke(); }
    x.beginPath(); x.moveTo(0, 64); x.lineTo(512, 64); x.stroke();
    if (accent) { x.fillStyle = accent; x.fillRect(300, 0, 46, 128); }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const hullM = std(0xffffff, {metalness: 0.5, roughness: 0.5, map: panelTex('#22252a', 'rgba(8,10,12,0.6)')});
  const wingM = std(0xffffff, {metalness: 0.4, roughness: 0.55, map: panelTex('#3c3f44', 'rgba(18,20,22,0.55)', '#2c3440')});
  const podM = std(0x26292d, {metalness: 0.35, roughness: 0.6});
  podM.userData.lowEnv = true;
  const dark = std(0x16181b, {metalness: 0.4, roughness: 0.6});
  const glass = new THREE.MeshStandardMaterial({color: 0x0b0f13, metalness: 0.85, roughness: 0.15});
  // hull: tapered octagonal body
  const hull = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.9, 16, 8), hullM);
  hull.rotation.x = Math.PI / 2;
  hull.position.z = -1.5;
  g.add(hull);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(1.4, 5, 8), hullM);
  nose.rotation.x = -Math.PI / 2;
  nose.position.z = -12;
  g.add(nose);
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(1.05, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), glass);
  canopy.scale.set(1, 0.7, 2.2);
  canopy.position.set(0, 1.25, -6);
  g.add(canopy);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 1.2), dark);
  tail.position.z = 6.8;
  g.add(tail);
  // wings: swept trapezoids, upper and lower decks in parallel
  const wing = new THREE.Shape();
  wing.moveTo(1.5, -2.2);
  wing.lineTo(14.5, 1.0);
  wing.lineTo(14.5, 3.2);
  wing.lineTo(1.5, 3.4);
  const wg = new THREE.ExtrudeGeometry(wing, {depth: 0.28, bevelEnabled: false});
  const uv = wg.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) - 1.5) / 13, (uv.getY(i) + 2.2) / 5.6);
  for (const sy of [1, -1]) {
    for (const sx of [-1, 1]) {
      const w = new THREE.Mesh(wg, wingM);
      w.rotation.x = Math.PI / 2;
      w.scale.x = sx;
      w.position.set(0, sy * 2.6, 0.5);
      g.add(w);
      // banded engine pod at the wing root
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 6, 22), podM);
      pod.rotation.x = Math.PI / 2;
      pod.position.set(sx * 3.9, sy * 2.6, 3.0);
      g.add(pod);
      for (const bz of [1.0, 2.4, 3.8]) {
        const band = new THREE.Mesh(new THREE.TorusGeometry(1.24, 0.12, 6, 22), dark);
        band.position.set(sx * 3.9, sy * 2.6, bz);
        g.add(band);
      }
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.2, 8, 24), dark);
      ring.position.set(sx * 3.9, sy * 2.6, 6.02);
      g.add(ring);
      const glow = new THREE.Mesh(new THREE.CircleGeometry(0.72, 24), new THREE.MeshBasicMaterial({color: 0x70ddd2, toneMapped: false}));
      glow.position.set(sx * 3.9, sy * 2.6, 6.04);
      g.add(glow);
      const sp = glowSprite('rgba(60,230,220,0.9)', 1.6);
      sp.position.set(sx * 3.9, sy * 2.6, 6.4);
      g.add(sp);
      // wingtip barrel with a heat-sink block
      const gun = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 11, 8), podM);
      gun.rotation.x = Math.PI / 2;
      gun.position.set(sx * 14.6, sy * 2.6, -1.5);
      g.add(gun);
      const sink = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 2.4), dark);
      sink.position.set(sx * 14.6, sy * 2.6, 2.6);
      g.add(sink);
    }
  }
  // struts between the decks beside the hull
  for (const sx of [-1, 1]) {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.5, 5.2, 3.6), hullM);
    strut.position.set(sx * 2.0, 0, 1.2);
    g.add(strut);
  }
  return g;
}

// ---------- panel ----------
export const STYLES = {
  A: {
    sky: {glowDir: [-0.75, 0.45, -0.5], glow: [0.22, 0.16, 0.11], skyBase: [0.085, 0.078, 0.07], stars: 0.002},
    planet: {planetDir: [-0.141, -0.530, -0.836], planetAng: 54.1, sun: [-0.6, 0.6, 0.5], deep: [0.035, 0.14, 0.19], shallow: [0.4, 0.6, 0.72], hazePow: 2.2, cloud: [0.82, 0.86, 0.9], rim: [0.5, 0.7, 0.85], cloudBlock: 90, cloudAmt: 0.02, cloudScale: 34, planetSpin: [0.3, 0.2, 0], land: [0.2, 0.3, 0.3], landAmt: 0},
    light: {sun: [-0.5, 0.8, 0.6], sunI: 2.6, amb: 0.55, hemiSky: 0x9ec6de, hemiGround: 0x1a2a38},
    ship: {pos: PARAMS.ship.A.pos, rot: PARAMS.ship.A.rotDeg.map(deg), scale: 1},
    envI: 0.6,
    look: {soft: 0.9, vig: 0.35, grain: 0.02},
    fov: 60,
  },
  B: {
    sky: {glowDir: [0.8, 0.45, -0.4], glow: [0.95, 0.72, 0.58], skyBase: [0.07, 0.065, 0.06], stars: 0.002, spread: 1.6},
    planet: {planetDir: [-0.156, -0.545, -0.824], planetAng: 54.55, sun: [0.6, 0.6, 0.5], deep: [0.03, 0.1, 0.14], shallow: [0.42, 0.58, 0.64], hazePow: 2.2, cloud: [0.8, 0.84, 0.86], rim: [0.5, 0.68, 0.8], cloudBlock: 0, cloudAmt: 0.0, cloudScale: 75, planetSpin: [0.1, 0.4, 0], land: [0.25, 0.32, 0.3], landAmt: 0.25},
    light: {sun: [0.6, 0.7, 0.5], sunI: 3.0, amb: 0.35, hemiSky: 0xb0c8d8, hemiGround: 0x20262e},
    ship: {pos: PARAMS.ship.B.pos, rot: PARAMS.ship.B.rotDeg.map(deg), glow: 3.2},
    exposure: 1.3,
    envI: 0.6,
    look: {soft: 0.9, vig: 0.35, grain: 0.02},
    fov: 60,
  },
};

export function createPanel(side, canvas, size) {
  const S = STYLES[side];
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true});
  renderer.setPixelRatio(1);
  renderer.setSize(size, size, false);
  renderer.autoClear = false;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = S.exposure ?? 1.0;

  const back = buildBackdrop({...S.sky, ...S.planet});
  const backCam = new THREE.PerspectiveCamera(S.fov, 1, 0.01, 100);

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(S.fov, 1, 0.5, 20000);
  scene.add(cam);
  const sun = new THREE.DirectionalLight(0xffffff, S.light.sunI);
  sun.position.set(...S.light.sun);
  scene.add(sun);
  scene.add(new THREE.HemisphereLight(S.light.hemiSky, S.light.hemiGround, S.light.amb * 2));
  const st = side === 'A' ? stationA() : stationB();
  scene.add(st.group);
  const ship = side === 'A' ? shipA() : shipB();
  ship.position.set(...S.ship.pos);
  ship.scale.setScalar(S.ship.scale ?? 1);
  ship.rotation.set(...S.ship.rot);
  cam.add(ship);
  // ship-local light so it reads like the reference (key from above-front)
  const shipKey = new THREE.DirectionalLight(0xffffff, 0.5);
  shipKey.position.set(0, 1, 0.3);
  cam.add(shipKey);
  shipKey.target = ship;

  const P = {renderer, back, backCam, scene, cam, ship, station: st, S, side};
  if (GRADE[side] || S.look) P.grade = makeGrade(GRADE[side], S.look);
  // reflections: the sky and planet as an environment map, so metal picks up the planet's blue and the warm sky
  if (S.envI) {
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(back, 0, 0.01, 100).texture;
    scene.traverse((o) => { if (o.material?.isMeshStandardMaterial) o.material.envMapIntensity = o.userData.noEnv ? 0.15 : S.envI; });
    cam.traverse((o) => { if (o.material?.isMeshStandardMaterial) o.material.envMapIntensity = o.material.userData.lowEnv ? 0.15 : S.envI; });
  }
  return P;
}

// Colour grade fitted to the reference (scripts/fit_grade.py): a tone curve per channel and a smooth brightness
// map, applied to the WebGL layer only. The rendered frame is copied to a texture and drawn back through it.
const GRADE_FS = `
uniform sampler2D tSrc; uniform sampler2D tLut; uniform sampler2D tGain; varying vec2 vUv;
uniform vec2 uPx; uniform float uSoft; uniform float uVig; uniform float uGrain; uniform float uTime;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + uTime * 17.0) * 43758.5453); }
void main(){
  vec3 c = texture2D(tSrc, vUv).rgb;
  vec3 b = 0.25 * (texture2D(tSrc, vUv + vec2(uPx.x, 0.0)).rgb + texture2D(tSrc, vUv - vec2(uPx.x, 0.0)).rgb
                 + texture2D(tSrc, vUv + vec2(0.0, uPx.y)).rgb + texture2D(tSrc, vUv - vec2(0.0, uPx.y)).rgb);
  c = mix(c, b, uSoft);
  vec3 o = vec3(texture2D(tLut, vec2((c.r * 255.0 + 0.5) / 256.0, 0.5)).r,
                texture2D(tLut, vec2((c.g * 255.0 + 0.5) / 256.0, 0.5)).g,
                texture2D(tLut, vec2((c.b * 255.0 + 0.5) / 256.0, 0.5)).b);
  float g = texture2D(tGain, vUv).r * 2.0;
  o *= g;
  vec2 d = vUv - 0.5;
  o *= 1.0 - uVig * dot(d, d) * 2.0;
  o += (hash(floor(vUv / uPx)) - 0.5) * uGrain;
  gl_FragColor = vec4(clamp(o, 0.0, 1.0), 1.0);
}`;
function makeGrade(G, look = {}) {
  G = G || {lut: [0, 1, 2].map(() => Array.from({length: 256}, (_, i) => i)), gain: [[1]]};
  const lut = new Uint8Array(256 * 4);
  for (let i = 0; i < 256; i++) {
    for (let c = 0; c < 3; c++) lut[i * 4 + c] = Math.max(0, Math.min(255, Math.round(G.lut[c][i])));
    lut[i * 4 + 3] = 255;
  }
  const lutTex = new THREE.DataTexture(lut, 256, 1, THREE.RGBAFormat);
  lutTex.magFilter = lutTex.minFilter = THREE.LinearFilter;
  lutTex.needsUpdate = true;
  const n = G.gain.length;
  const gd = new Uint8Array(n * n * 4);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const v = Math.round(Math.min(2, G.gain[n - 1 - i][j]) / 2 * 255); // row 0 of the grid is the top of the frame
      gd.set([v, v, v, 255], (i * n + j) * 4);
    }
  const gainTex = new THREE.DataTexture(gd, n, n, THREE.RGBAFormat);
  gainTex.magFilter = gainTex.minFilter = THREE.LinearFilter;
  gainTex.needsUpdate = true;
  const mat = new THREE.ShaderMaterial({
    uniforms: {tSrc: {value: null}, tLut: {value: lutTex}, tGain: {value: gainTex}, uPx: {value: new THREE.Vector2()},
      uSoft: {value: look.soft ?? 0}, uVig: {value: look.vig ?? 0}, uGrain: {value: look.grain ?? 0}, uTime: {value: 0}},
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: GRADE_FS,
    depthTest: false,
    depthWrite: false,
  });
  const scene = new THREE.Scene();
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
  return {scene, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), mat, tex: null, size: new THREE.Vector2()};
}
function applyGrade(P, t = 0) {
  const g = P.grade;
  g.mat.uniforms.uTime.value = t;
  const r = P.renderer;
  const sz = r.getDrawingBufferSize(new THREE.Vector2());
  if (!g.tex || !sz.equals(g.size)) {
    g.tex?.dispose();
    g.tex = new THREE.FramebufferTexture(sz.x, sz.y);
    g.size.copy(sz);
    g.mat.uniforms.tSrc.value = g.tex;
    g.mat.uniforms.uPx.value.set(1 / sz.x, 1 / sz.y);
  }
  r.copyFramebufferToTexture(g.tex, new THREE.Vector2(0, 0));
  r.render(g.scene, g.cam);
}

// Camera pose: d = distance along the station axis (negative = past the core), az/el = approach angles (deg),
// yaw/pitch = where the camera looks relative to straight down the axis (deg), roll (deg).
export function poseCamera(P, c) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(deg(c.el), deg(c.az), 0, 'YXZ'));
  const pos = new THREE.Vector3(c.ox || 0, c.oy || 0, c.d).applyQuaternion(q);
  P.cam.position.copy(pos);
  const look = new THREE.Quaternion().setFromEuler(new THREE.Euler(deg(c.el + c.pitch), deg(c.az + c.yaw), deg(c.roll), 'YXZ'));
  P.cam.quaternion.copy(look);
  P.cam.updateMatrixWorld(true);
}

export function drawPanel(P, t, c, shade = 1) {
  poseCamera(P, c);
  P.backCam.quaternion.copy(P.cam.quaternion);
  P.backCam.updateMatrixWorld(true);
  P.back.traverse((o) => o.material?.uniforms?.uCam && o.material.uniforms.uCam.value.set(0, 0, 0));
  // moving traffic
  const cg = P.station.cargo;
  if (P.side === 'A') {
    // solved from the fitted camera (lit end at 175,130 px and about 900 m away at 0.5 s): it hangs near the flight
    // path, so the camera passes it and sees its side by 2 s
    cg.position.set(-160 + t * 4, 60 - t * 8, 1160);
    cg.rotation.set(deg(3), deg(10), 0);
  } else {
    // measured: about 650 m ahead, left of the station at 0.5 s; the camera passes it about 280 m off at 2 s
    cg.position.set(-114.5 + t * -54.5, -194.2 + t * 52.9, 1495.3 + t * -16.7); // solved from the fitted camera at 0.5 s and 2 s
    cg.rotation.set(0, deg(-12), deg(4));
  }
  // inside the core the ship falls into shade
  P.ship.traverse((o) => {
    if (o.isMesh && o.material.isMeshStandardMaterial) {
      o.material.userData.base ??= o.material.color.clone();
      o.material.color.copy(o.material.userData.base).multiplyScalar(shade);
    }
  });
  const r = P.renderer;
  r.clear();
  r.render(P.back, P.backCam);
  r.clearDepth();
  r.render(P.scene, P.cam);
  if (P.grade && !P.noGrade) applyGrade(P, t);
}

// Swap panel B's station for one with another layout (used by fit.mjs model); keeps the cargo motion working.
export function rebuildStationA(P, L) {
  P.scene.remove(P.station.group);
  P.station.group.traverse((o) => o.geometry?.dispose());
  P.station = stationA(L);
  P.scene.add(P.station.group);
  if (P.scene.environment) P.station.group.traverse((o) => { if (o.material?.isMeshStandardMaterial) o.material.envMapIntensity = P.S.envI; });
}
export function rebuildStationB(P, L) {
  P.scene.remove(P.station.group);
  P.station.group.traverse((o) => o.geometry?.dispose());
  P.station = stationB(L);
  P.scene.add(P.station.group);
  if (P.scene.environment) P.station.group.traverse((o) => { if (o.material?.isMeshStandardMaterial) o.material.envMapIntensity = P.S.envI; });
}
