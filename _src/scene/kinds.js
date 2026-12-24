/* What each stage shows. Every item has a loose place and a tidy place; the engine moves between them.
   [object, loose position, loose rotation, tidy position, tidy rotation] */
import { T, mats, doc, star, seal, cross, slab, coinGeo, label } from './parts.js';

const kinds = {
  /* Home: a loose pile of paperwork that settles into one clean stack */
  pile() {
    const list = [
      ['inv', [-1.55, 0.95, 0.5], [0.12, 0.34, 0.2], 1.95], ['po', [1.62, 1.25, -0.5], [-0.12, -0.42, -0.17], 1.8], ['grn', [1.5, -1.25, 0.9], [-0.22, -0.3, 0.16], 1.85],
      ['stmt', [-1.75, -1.6, -0.3], [0.3, 0.4, -0.24], 1.7], ['note', [-0.1, 2.3, -1.6], [0.35, 0.12, 0.1], 1.7], ['inv', [0.05, -2.35, -1.3], [-0.45, -0.1, -0.12], 1.75],
      ['po', [-2.6, 0.1, -2.2], [0.1, 0.7, 0.12], 1.7], ['grn', [2.8, 0.1, -2], [0.05, -0.7, 0.1], 1.7],
    ];
    const items = list.map(([k, p, r, w], i) => [doc(k, w), p, r, [-0.3 + i * 0.13, 0.1 - i * 0.07, 2.7 - i * 0.3], [-0.1, -0.34, 0.03]]);
    items.push([star(1.35), [0.1, 0.12, 1.1], [0.1, 0.35, 0.06], [-1.15, 1.45, 3.4], [0, -0.2, 0]]);
    items.push([seal(0.46), [-0.15, -1.55, 1.7], [0.3, -0.35, 0.1], [0.65, -1.05, 3.3], [-0.05, -0.3, 0]]);
    items.push([seal(0.34, 'gold'), [2.75, 2.5, -0.6], [0.2, 0.7, 0], [2.05, 0.35, 1.9], [0, -0.4, 0]]);
    items.push([seal(0.3, 'gold'), [-2.75, 2.35, -0.8], [-0.3, -0.6, 0], [2.05, 1.2, 1.9], [0, -0.4, 0]]);
    items.push([seal(0.36), [2.9, -2.45, -0.9], [0.4, -0.7, 0], [2.05, -0.5, 1.9], [0, -0.4, 0]]);
    return { items, fit: 0.98, drift: 1 };
  },
  /* How it works: order, receipt and invoice line up, and the matching row becomes one line */
  match() {
    const y = -0.05;
    return { fit: 2, scale: 1.24, items: [
      [doc('po', 2.7), [-4.1, 0.5, -1.4], [0.16, 0.6, 0.13], [-2.95, y, 0], [0, 0, 0]],
      [doc('grn', 2.7), [0.2, -0.35, 0.5], [-0.16, -0.24, -0.1], [0, y, 0], [0, 0, 0]],
      [doc('inv', 2.7), [4.15, 0.3, -1], [0.1, -0.62, -0.15], [2.95, y, 0], [0, 0, 0]],
      [seal(0.62), [6.6, -1.6, -0.6], [0.3, -0.9, 0.3], [4.1, -1.45, 0.55], [0, -0.15, 0]],
      [star(0.62), [-6.6, 1.5, -0.8], [0.2, 0.7, 0], [-4.35, 1.65, 0.6], [0, 0.2, 0]],
    ] };
  },
  /* Pricing: twelve uneven stacks become twelve equal ones */
  level() {
    const geo = coinGeo(0.47, 0.17), start = [5, 11, 4, 9, 13, 6, 3, 12, 8, 5, 14, 6], N = 8, items = [], spare = [], need = [];
    const X = (c) => (c - 5.5) * 1.1, Y = (i) => -1.35 + i * 0.176;
    start.forEach((n, c) => { for (let i = 0; i < n; i++) (i < N ? items : spare).push(i < N ? [c, i, c, i] : [c, i]); for (let i = n; i < N; i++) need.push([c, i]); });
    spare.forEach((s, i) => items.push([...s, ...need[i]]));
    const out = items.map(([c, i, d, j]) => { const m = new T.Mesh(geo, mats.gold); m.castShadow = m.receiveShadow = true; const w = Math.sin(c * 7 + i * 3) * 0.035; return [m, [X(c) + w, Y(i), w], [0, c + i, 0], [X(d), Y(j), 0], [0, d, 0], c !== d ? 1 : 0]; });
    for (let c = 0; c < 12; c++) { const b = new T.Mesh(slab(1, 1, 0.34, 0.12, 0.03), mats.navy); b.castShadow = b.receiveShadow = true; out.push([b, [X(c), -1.61, 0], [-Math.PI / 2, 0, 0], [X(c), -1.61, 0], [-Math.PI / 2, 0, 0], 2]); }
    return { fit: 2.35, scale: 1.22, items: out, tilt: 0.3, floor: -1.79, still: true, light: true };
  },
  /* Healthcare: claims that have slipped out of the file are put back in order */
  claims() {
    const items = [], N = 15;
    for (let i = 0; i < N; i++) {
      const x = -5.3 + i * 0.74, z = -i * 0.16, off = [2, 5, 9, 12].indexOf(i), g = doc('claim', 2.35);
      const tab = new T.Mesh(slab(0.62, 0.3, 0.07, 0.07), off > -1 ? mats.gold : mats.navy); tab.position.set(-0.72 + (i % 3) * 0.7, 1.72, 0); tab.castShadow = true; g.add(tab);
      const lift = off > -1 ? [0.95, 0.6, 1.15, 0.75][off] : 0;
      items.push([g, [x + (off > -1 ? 0.15 : 0), -0.55 + lift, z + 0.4], [off > -1 ? -0.1 : 0, 0.98 + Math.sin(i * 4) * 0.07, off > -1 ? [-0.2, 0.16, 0.22, -0.18][off] : Math.sin(i * 9) * 0.02], [x, -0.55, z + 0.4], [0, 0.98, 0]]);
    }
    items.push([cross(0.78), [6.5, 1.1, 0.6], [0.25, -0.6, 0.2], [6.5, 0.1, 0.6], [0.08, -0.35, 0]]);
    return { fit: 2.12, scale: 1.12, items, sunX: 7 };
  },
  /* About: the ridges rise into place under the star */
  ridge() {
    const shades = ['#2b4d80', '#21406d', '#18335a', '#102747', '#0a1c36'], items = [];
    shades.forEach((color, i) => {
      const s = new T.Shape(), W = 24, pts = [];
      for (let x = -W / 2; x <= W / 2; x += 0.2) { const c = (i - 2) * 1.1, near = Math.exp(-Math.abs(x - c) / 2.1); pts.push([x, Math.sin(x * 0.55 + i * 2.1) * 0.4 + Math.sin(x * 1.25 + i * 4) * 0.17 + near * (1.9 - i * 0.36)]); }
      s.moveTo(-W / 2, -6); pts.forEach(([x, y]) => s.lineTo(x, y)); s.lineTo(W / 2, -6); s.closePath();
      const g = new T.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 });
      const m = new T.Mesh(g, new T.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.3 })); m.castShadow = m.receiveShadow = true;
      const y = -0.15 - i * 0.62, z = -2.6 + i * 0.95;
      items.push([m, [(i % 2 ? 1 : -1) * 0.5, y - 0.35 - i * 0.12, z], [0, 0, 0], [0, y, z], [0, 0, 0]]);
    });
    items.push([star(1.15), [-2.3, 1.75, -3.3], [0, 0.6, 0], [-2.3, 2.35, -3.3], [0, 0, 0]]);
    return { fit: 1.5, items, calm: true };
  },
  /* Learning: four modules, one tidy stack */
  books() {
    const T4 = [['Purchasing', 'navy', 6], ['Vendor master', 'stone', 5.6], ['Invoices', 'gold', 5.8], ['Payments and close', 'navy', 5.4]];
    const yaw = [0.16, -0.24, 0.2, -0.32], items = T4.map(([name, m, w], n) => {
      const i = 3 - n, g = new T.Group(), h = 0.86, d = 3.6;
      const cover = (y) => { const c = new T.Mesh(slab(w, d, 0.1, 0.08, 0.03), mats[m]); c.rotation.x = -Math.PI / 2; c.position.y = y; c.castShadow = c.receiveShadow = true; g.add(c); };
      cover(h / 2 - 0.05); cover(-h / 2 + 0.05);
      const pages = new T.Mesh(new T.BoxGeometry(w - 0.24, h - 0.18, d - 0.24), mats.paper); pages.position.z = -0.08; pages.receiveShadow = true;
      const spine = new T.Mesh(slab(w, h, 0.12, 0.08, 0.03), mats[m]); spine.position.z = d / 2 - 0.05; spine.castShadow = true;
      const l = label(name, String(n + 1), w - 0.8, 0.52, m === 'navy' ? '#ffffff' : '#0b1f3a'); l.position.z = d / 2 + 0.014; g.add(pages, spine, l);
      const y = -1.62 + i * 0.88;
      return [g, [[-0.5, 0.55, -0.35, 0.5][n], y + i * 0.13, 0], [0, yaw[n], 0], [0, y, 0], [0, 0.07 - n * 0.04, 0]];
    });
    items.push([star(0.72), [3.1, 2.55, 1], [0.2, -0.6, 0.1], [1.7, 2.35, 0.9], [0, -0.2, 0]]);
    return { fit: 1.32, items, tilt: 0.2, floor: -2.08, light: true };
  },
  /* Contact: a request slips into its envelope */
  mail() {
    const W = 4.6, H = 2.9, back = new T.Mesh(slab(W, H, 0.08, 0.12), mats.navy), front = new T.Group(), tri = new T.Shape();
    tri.moveTo(-W / 2 + 0.04, H / 2 - 0.35); tri.lineTo(0, -0.25); tri.lineTo(W / 2 - 0.04, H / 2 - 0.35); tri.lineTo(W / 2 - 0.04, -H / 2 + 0.04); tri.lineTo(-W / 2 + 0.04, -H / 2 + 0.04); tri.closePath();
    const f = new T.Mesh(new T.ExtrudeGeometry(tri, { depth: 0.05, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 }), mats.navy); f.castShadow = f.receiveShadow = back.receiveShadow = back.castShadow = true;
    front.add(f); const r = [-0.12, -0.32, 0.05];
    return { fit: 1.25, light: true, items: [[back, [0, -0.75, 0], r, [0, -0.45, 0], [-0.05, -0.16, 0]], [doc('inv', 3.1), [0.12, 0.95, 0.2], r, [0, 0.4, 0.2], [-0.05, -0.16, 0]], [front, [0.1, -0.75, 0.42], r, [0.05, -0.45, 0.4], [-0.05, -0.16, 0]], [star(0.62), [2.75, 1.7, 0.6], [0.1, -0.7, 0.1], [0.1, -0.7, 0.85], [0, -0.16, 0]]] };
  },
};
export default kinds;
