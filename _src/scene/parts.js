/* Shared materials and shapes for the 3D stages */
import * as T from 'three';

const NAVY = '#0b1f3a', INK = '#1b2c46', GOLD = '#c9a24a', LINE = '#d5d9df', SOFT = '#eef0f3';
export const mats = {
  paper: new T.MeshPhysicalMaterial({ color: '#fbf9f4', roughness: 0.62, clearcoat: 0.15, clearcoatRoughness: 0.6 }),
  gold: new T.MeshPhysicalMaterial({ color: '#eebb4d', emissive: '#6b4708', emissiveIntensity: 0.45, metalness: 0.92, roughness: 0.24, clearcoat: 0.4, clearcoatRoughness: 0.2 }),
  goldFlat: new T.MeshPhysicalMaterial({ color: '#f4c65c', emissive: '#b07a1c', emissiveIntensity: 0.55, metalness: 0.9, roughness: 0.3, flatShading: true }),
  navy: new T.MeshPhysicalMaterial({ color: '#143059', roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.18 }),
  stone: new T.MeshPhysicalMaterial({ color: '#efe9da', roughness: 0.7 }),
};

/* soft studio lighting, drawn once and used for reflections */
export function studio(renderer, light) {
  const s = new T.Scene(); s.background = new T.Color(light ? '#d3d6dc' : '#33456a');
  const box = (w, h, x, y, z, color, power) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power), side: T.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  box(9, 5, -4, 8, 5, '#ffffff', light ? 5 : 6);
  box(3, 9, 9, 2, 4, light ? '#fff1d6' : '#ffe2a8', light ? 3 : 5);
  box(3, 8, -9, 0, 3, '#cfe0ff', 3);
  box(8, 2, 0, -8, 4, '#f3d9a0', 1.2);
  box(6, 6, 3, 3, -9, '#ffffff', 1.5);
  box(7, 4, 3, 3.5, 11, light ? '#ffffff' : '#fff3d6', light ? 2.8 : 3.4);
  box(5, 3, -5, -2.5, 11, light ? '#fffaf0' : '#ffe9bd', light ? 1.8 : 2);
  const g = new T.PMREMGenerator(renderer), t = g.fromScene(s, 0.04).texture; g.dispose();
  return t;
}

export function rounded(w, h, r) {
  const s = new T.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
export function slab(w, h, d, r = 0.1, bevel = 0.02) {
  const g = new T.ExtrudeGeometry(rounded(w - bevel * 2, h - bevel * 2, r), { depth: d - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 8 });
  g.translate(0, 0, -(d - bevel * 2) / 2);
  return g;
}

/* ---------- printed faces ---------- */
const font = (w, s) => `${w} ${s}px Montserrat, "Montserrat Fallback", Arial, sans-serif`;
function face(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); x.textBaseline = 'alphabetic'; draw(x, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  return new T.MeshPhysicalMaterial({ map: t, roughness: 0.62, clearcoat: 0.12, clearcoatRoughness: 0.6, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 });
}
const bar = (x, a, b, w, h, c) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, w, h, h / 2); x.fill(); };
const word = (x, t, a, b, f, c, al = 'left') => { x.font = f; x.fillStyle = c; x.textAlign = al; x.fillText(t, a, b); };

const DOCS = {
  po: ['Purchase order', 'PO-1182', 'navy'], grn: ['Goods receipt', 'GR-0907', 'gold'], inv: ['Invoice', 'INV-20418', 'navy'],
  stmt: ['Statement', 'June', 'gold'], note: ['Credit note', 'CN-311', 'navy'], claim: ['Claim', 'CLM-5520', 'navy'],
};
const cache = {};
function docFace(kind) {
  if (cache[kind]) return cache[kind];
  const [title, no, tone] = DOCS[kind], head = tone === 'navy' ? NAVY : GOLD;
  return (cache[kind] = face(720, 1000, (x) => {
    x.fillStyle = head; x.fillRect(56, 64, 64, 64);
    x.fillStyle = '#fff'; x.beginPath(); x.moveTo(88, 74); x.lineTo(95, 89); x.lineTo(110, 96); x.lineTo(95, 103); x.lineTo(88, 118); x.lineTo(81, 103); x.lineTo(66, 96); x.lineTo(81, 89); x.fill();
    word(x, title, 56, 218, font(700, title.length > 12 ? 62 : 74), NAVY);
    word(x, no, 664, 108, font(600, 30), '#5a6270', 'right');
    bar(x, 56, 268, 260, 16, LINE); bar(x, 56, 304, 190, 16, LINE); bar(x, 460, 268, 204, 16, LINE); bar(x, 520, 304, 144, 16, LINE);
    x.fillStyle = SOFT; x.fillRect(56, 372, 608, 60);
    word(x, 'Item', 80, 412, font(600, 26), INK); word(x, 'Qty', 640, 412, font(600, 26), INK, 'right');
    x.fillStyle = 'rgba(201,162,74,.28)'; x.fillRect(56, 448, 608, 92); x.fillStyle = GOLD; x.fillRect(56, 448, 10, 92);
    bar(x, 88, 484, 250, 20, INK); word(x, kind === 'claim' ? '1' : '500', 640, 510, font(700, 46), NAVY, 'right');
    for (let i = 0; i < 2; i++) { const y = 590 + i * 74; bar(x, 80, y, 300 - i * 70, 16, LINE); bar(x, 560, y, 80, 16, LINE); x.fillStyle = '#e8ebee'; x.fillRect(56, y + 46, 608, 3); }
    word(x, kind === 'claim' ? 'Billed' : kind === 'grn' ? 'Received' : 'Total', 56, 858, font(500, 28), '#5a6270');
    if (kind === 'grn') bar(x, 440, 836, 224, 22, INK); else word(x, kind === 'claim' ? '$1,840' : '₹60,000', 664, 862, font(700, 52), NAVY, 'right');
    bar(x, 56, 922, 340, 14, LINE);
  }));
}
export function doc(kind, w = 1.7) {
  const h = w * 1.39, g = new T.Group();
  const body = new T.Mesh(slab(w, h, 0.07, 0.09), mats.paper);
  const f = new T.Mesh(new T.PlaneGeometry(w - 0.06, h - 0.06), docFace(kind)); f.position.z = 0.0365;
  body.castShadow = body.receiveShadow = f.receiveShadow = true; g.add(body, f);
  return g;
}
/* ---------- stationery for the Contact page ---------- */
/* a flat shape with rounded corners: each point is [x, y, radius] */
export function softShape(pts) {
  const s = new T.Shape(), n = pts.length;
  pts.forEach((p, i) => {
    const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], r = p[2] || 0.001, to = (q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + ((q[0] - p[0]) / l) * r, p[1] + ((q[1] - p[1]) / l) * r]; };
    s[i ? 'lineTo' : 'moveTo'](...to(a)); s.quadraticCurveTo(p[0], p[1], ...to(b));
  });
  s.closePath(); return s;
}
function plain(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.anisotropy = 8; if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(repeat, repeat); } return t;
}
/* a wide, soft shadow painted once, so the envelope rests on the page */
export function softShadow(w, h) {
  const t = plain(512, 384, (x) => { x.filter = 'blur(34px)'; x.fillStyle = 'rgba(11,31,58,.5)'; x.beginPath(); x.roundRect(92, 84, 328, 216, 20); x.fill(); });
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); m.renderOrder = -1; return m;
}
export function stationery() {
  // fine paper grain, and a lining printed with the four-point star
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const grain = plain(256, 256, (x) => { const d = x.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = 118 + rnd() * 40; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); }, 0.9);
  const print = plain(256, 256, (x) => {
    x.fillStyle = '#b9954a'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#dcc083';
    [[64, 64], [192, 192]].forEach(([a, b]) => { x.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? 8 : k % 4 ? 24 : 38, g = (k * Math.PI) / 4 - Math.PI / 2; x[k ? 'lineTo' : 'moveTo'](a + Math.cos(g) * r, b + Math.sin(g) * r); } x.fill(); });
    [[192, 64], [64, 192]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 5, 0, 7); x.fill(); });
  }, 2.6); print.colorSpace = T.SRGBColorSpace;
  const card = (color) => new T.MeshPhysicalMaterial({ color, roughness: 0.78, bumpMap: grain, bumpScale: 0.35, sheen: 0.25, sheenRoughness: 0.6, sheenColor: '#7d9ccb', polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const lining = new T.MeshPhysicalMaterial({ map: print, roughness: 0.5, metalness: 0.15 }), lid = lining.clone(); lid.side = T.BackSide;
  return { navy: card('#10294c'), side: card('#0c213f'), flap: card('#153259'), under: new T.MeshPhysicalMaterial({ color: '#efe8d8', roughness: 0.8, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }), lining, lid, ink: new T.MeshBasicMaterial({ color: NAVY }), ring: new T.MeshPhysicalMaterial({ color: GOLD, metalness: 0.5, roughness: 0.35 }) };
}

/* the request letter on the Contact page */
export function letterCard(w, h) {
  const g = new T.Group(), body = new T.Mesh(slab(w, h, 0.06, 0.09), mats.paper.clone());
  // keeps the thin edge of the sheet from showing through the pocket
  Object.assign(body.material, { polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const f = new T.Mesh(new T.PlaneGeometry(w - 0.06, h - 0.06), face(1032, 807, (x) => {
    x.fillStyle = NAVY; x.fillRect(90, 78, 60, 60);
    x.fillStyle = '#fff'; x.beginPath(); [[120, 87], [126.5, 101.5], [141, 108], [126.5, 114.5], [120, 129], [113.5, 114.5], [99, 108], [113.5, 101.5]].forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.fill();
    word(x, 'Audit request', 178, 130, font(700, 62), NAVY);
    x.fillStyle = '#e3e6ea'; x.fillRect(90, 184, 852, 3); x.fillStyle = GOLD; x.fillRect(90, 182, 150, 7);
    // rows sit where the ticks land: 300 px to one unit
    ['Name', 'Work email', 'Your work'].forEach((t, i) => {
      const y = 403.5 - (0.46 - i * 0.35) * 300; x.strokeStyle = '#aab4c2'; x.lineWidth = 5; x.beginPath(); x.arc(207, y, 35, 0, Math.PI * 2); x.stroke();
      word(x, t, 274, y + 15, font(600, 44), INK); bar(x, 580, y - 8, [310, 362, 260][i], 16, LINE);
    });
  }));
  f.material.polygonOffset = false; f.position.z = 0.0325; body.castShadow = body.receiveShadow = f.receiveShadow = true; g.add(body, f); return g;
}
export function tick(r) {
  const g = new T.Group(), c = new T.Mesh(new T.CylinderGeometry(r, r, 0.03, 40), mats.gold), t = new T.Shape(); c.rotation.x = Math.PI / 2;
  [[-0.5, 0.02], [-0.34, 0.18], [-0.12, -0.04], [0.34, 0.42], [0.5, 0.26], [-0.12, -0.36]].forEach(([x, y], i) => t[i ? 'lineTo' : 'moveTo'](x * r, y * r));
  const m = new T.Mesh(new T.ShapeGeometry(t), mats.navy); m.position.z = 0.018; g.add(c, m); return g;
}
export function label(text, sub, w, h, color) {
  const m = new T.Mesh(new T.PlaneGeometry(w, h), face(Math.round(w * 300), Math.round(h * 300), (x, W, H) => {
    word(x, sub, 0, H * 0.72, font(700, H * 0.62), color === '#ffffff' ? GOLD : '#5d4610');
    word(x, text, H * 0.9, H * 0.72, font(600, H * 0.62), color);
  }));
  m.material.metalness = 0; return m;
}

/* ---------- shapes ---------- */
export function star(r = 1) {
  const pts = [], v = [];
  for (let k = 0; k < 16; k++) {
    const a = (k * Math.PI) / 8, len = k % 2 ? 0.17 : k % 8 === 4 ? 1 : k % 8 === 0 ? 0.78 : 0.44;
    pts.push([Math.cos(a) * len * r, Math.sin(a) * len * r]);
  }
  const z = 0.24 * r;
  pts.forEach((p, k) => {
    const q = pts[(k + 1) % 16];
    v.push(p[0], p[1], 0, q[0], q[1], 0, 0, 0, z, q[0], q[1], 0, p[0], p[1], 0, 0, 0, -z);
  });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals();
  const m = new T.Mesh(g, mats.goldFlat); m.castShadow = true; return m;
}
export function coinGeo(r, h) {
  const b = Math.min(0.035, h * 0.3), p = [[0, -h / 2], [r - b, -h / 2], [r - b * 0.3, -h / 2 + b * 0.3], [r, -h / 2 + b], [r, h / 2 - b], [r - b * 0.3, h / 2 - b * 0.3], [r - b, h / 2], [r * 0.82, h / 2], [r * 0.8, h / 2 - 0.018], [0, h / 2 - 0.018]];
  return new T.LatheGeometry(p.map(([x, y]) => new T.Vector2(x, y)), 48);
}
export function seal(r = 0.5, base = 'navy') {
  const g = new T.Group(), c = new T.Mesh(coinGeo(r, 0.2), mats[base]); c.rotation.x = Math.PI / 2; c.castShadow = c.receiveShadow = true;
  const t = new T.Shape(); const k = r;
  [[-0.46, 0.0], [-0.32, 0.14], [-0.1, -0.08], [0.34, 0.36], [0.48, 0.22], [-0.1, -0.36]].forEach(([x, y], i) => t[i ? 'lineTo' : 'moveTo'](x * k, y * k));
  const m = new T.Mesh(new T.ExtrudeGeometry(t, { depth: 0.04, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }), mats[base === 'navy' ? 'gold' : 'navy']);
  m.position.z = 0.085; g.add(c, m); return g;
}
export function cross(r = 0.7) {
  const s = new T.Shape(), a = r, b = r * 0.34, q = r * 0.1;
  const P = [[-b, -a], [b, -a], [b, -b], [a, -b], [a, b], [b, b], [b, a], [-b, a], [-b, b], [-a, b], [-a, -b], [-b, -b]];
  P.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelSize: q, bevelThickness: q, bevelSegments: 6 }); g.translate(0, 0, -0.11);
  const m = new T.Mesh(g, mats.gold); m.castShadow = true; return m;
}
export { T };
