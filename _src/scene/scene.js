/* 3D stages. A still picture of the same view is on the page from the start; this file loads afterwards
   and takes over without a loading screen. Drawing stops as soon as nothing moves or the stage is off screen. */
import { T, studio } from './parts.js';
import kinds from './kinds.js';

const FOV = 28, DIST = 14, VH = 2 * DIST * Math.tan((FOV * Math.PI) / 360);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (t) => t * t * (3 - 2 * t);

function build(kind, canvas, small) {
  const def = kinds[kind](), r = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.02; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(FOV, 1, 1, 60), root = new T.Group(); cam.position.z = DIST;
  scene.environment = studio(r, def.light); scene.environmentIntensity = def.light ? 0.85 : def.calm ? 0.45 : 0.85; scene.add(root);
  const sun = new T.DirectionalLight(def.light ? '#ffffff' : '#fffaf0', def.light ? 2.1 : 2.5); sun.position.set(def.sunX || -4, 8, 9); sun.castShadow = true;
  Object.assign(sun.shadow.camera, def.span ? { left: -def.span, right: def.span, top: def.span, bottom: -def.span } : def.calm || !def.light ? { left: -9, right: 9, top: 7, bottom: -7 } : { left: -7, right: 7, top: 6, bottom: -6 }, { near: 1, far: 30 }); sun.shadow.mapSize.setScalar(small ? 1024 : 2048); sun.shadow.radius = def.light ? 10 : 5; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
  scene.add(sun);
  root.rotation.set(def.tilt || 0, def.turn || 0, 0); root.position.y = def.up || 0; root.scale.setScalar(def.scale || 1);
  if (def.floor !== undefined) { const f = new T.Mesh(new T.PlaneGeometry(60, 30), new T.ShadowMaterial({ color: '#0b1f3a', opacity: 0.17 })); f.rotation.x = -Math.PI / 2; f.position.y = def.floor; f.receiveShadow = true; root.add(f); }
  // paper lies just above the page, so its shadow falls on the page itself
  if (def.wall !== undefined) { const f = new T.Mesh(new T.PlaneGeometry(60, 30), new T.ShadowMaterial({ color: '#0b1f3a', opacity: def.shade || 0.16 })); f.position.z = def.wall; f.receiveShadow = true; root.add(f); }
  const E = new T.Euler(), Q = (a) => new T.Quaternion().setFromEuler(E.set(...a));
  const items = def.items.map(([o, lp, lr, tp, tr, mode], i) => {
    root.add(o); o.position.set(...lp); o.quaternion.copy(Q(lr));
    return { o, lp: new T.Vector3(...lp), lq: Q(lr), tp: new T.Vector3(...tp), tq: Q(tr), v: new T.Vector3(), d: i / def.items.length, f: i * 1.7, mode: mode || 0, fixed: mode === 2 };
  });
  return { def, r, scene, cam, root, items };
}
function size(b, w, h, dpr) {
  b.r.setPixelRatio(dpr); b.r.setSize(w, h, false); b.cam.aspect = w / h; b.cam.zoom = Math.min(1, w / h / b.def.fit); b.cam.updateProjectionMatrix();
}

function mount(el) {
  const canvas = document.createElement('canvas'), small = innerWidth < 800; canvas.setAttribute('aria-hidden', 'true');
  let b; try { b = build(el.dataset.stage, canvas, small); } catch (e) { return; }
  const { def, items, root } = b, mode = el.dataset.order, hero = mode === 'hero', form = mode === 'form' && document.getElementById('form'), btn = el.parentElement.querySelector('[data-tidy]'), pause = el.parentElement.querySelector('[data-stage-pause]');
  let dpr = b.def.sharp ? Math.max(1.5, Math.min(2, devicePixelRatio || 1)) : Math.min(small ? 1.5 : 1.75, devicePixelRatio || 1), seen = false, raf = 0, last = 0, time = 0, order = 0, tidy = false, halted = false, slow = 0, frames = 0, first = true, arrived = false;
  const mouse = { x: 0, y: 0, on: 0, want: 0, tx: 0, ty: 0 }, tgt = new T.Vector3(), q = new T.Quaternion(), q2 = new T.Quaternion(), eu = new T.Euler();
  const fit = () => { const w = el.clientWidth, h = el.clientHeight; if (w && h) { size(b, w, h, dpr); wake(); } };
  function goal() {
    if (tidy) return 1;
    if (hero) return clamp((scrollY - innerHeight * 0.06) / (innerHeight * 0.5));
    if (!arrived && el.getBoundingClientRect().top < innerHeight * 0.8) arrived = true;
    return arrived ? 1 : 0;
  }
  /* Contact: which parts of the form are ready, and whether it has been sent */
  const done = [0, 0, 0], on = [0, 0, 0], AT = { fullname: 0, email: 1, volume: 2, erp: 2, billing: 2, message: 2 }, val = (n) => form.elements.namedItem(n).value.trim();
  function formStep(dt) {
    const sent = form.parentElement.classList.contains('sent');
    const want = [val('fullname'), /^\S+@\S+\.\S+$/.test(val('email')), val('volume') || val('erp') || val('billing') || val('message')].map((v) => (v || sent ? 1 : 0));
    const g = sent ? 1 : (want[0] + want[1] + want[2]) * 0.2, d = g - order, v = order > 0.6 || g > 0.6 ? 0.3 : 0.5;
    order += Math.sign(d) * Math.min(Math.abs(d), v * dt); let busy = Math.abs(d);
    want.forEach((w, i) => { const e = w - done[i]; done[i] = Math.abs(e) < 0.004 ? w : done[i] + e * (1 - Math.exp(-dt * 12)); busy += Math.abs(w - done[i]); });
    const at = !sent && form.contains(document.activeElement) ? AT[document.activeElement.name] : undefined;
    on.forEach((v, i) => { const e = (i === at && !want[i] ? 1 : 0) - v; on[i] = Math.abs(e) < 0.004 ? v + e : v + e * (1 - Math.exp(-dt * 11)); busy += Math.abs(e); });
    def.pose(order, done, on); return busy;
  }
  function step(dt) {
    let busy = 0; const g = form ? order : goal(); if (form) busy += formStep(dt);
    order += (g - order) * (1 - Math.exp(-dt * (hero ? 5 : 2.4))); busy += Math.abs(g - order);
    mouse.on += (mouse.want - mouse.on) * (1 - Math.exp(-dt * 6)); mouse.tx += (mouse.x * mouse.want - mouse.tx) * (1 - Math.exp(-dt * 4)); mouse.ty += (mouse.y * mouse.want - mouse.ty) * (1 - Math.exp(-dt * 4));
    busy += Math.abs(mouse.want - mouse.on) + Math.abs(mouse.x * mouse.want - mouse.tx) + Math.abs(mouse.y * mouse.want - mouse.ty);
    const calm = def.calm ? 0.35 : 1; root.rotation.y = (def.turn || 0) + mouse.tx * 0.14 * calm; root.rotation.x = (def.tilt || 0) - mouse.ty * 0.09 * calm;
    if (def.drift && !halted) time += dt * (1 - ease(clamp(order)));
    const halfH = VH / 2 / b.cam.zoom / (def.scale || 1), mx = mouse.x * halfH * b.cam.aspect, my = mouse.y * halfH;
    for (const it of items) {
      if (it.fixed) continue; // tidy items hold their place: only loose paper moves away from the pointer
      const k = ease(clamp(order * 1.55 - it.d * 0.55));
      tgt.lerpVectors(it.lp, it.tp, k); q.slerpQuaternions(it.lq, it.tq, k);
      if (it.mode === 1) tgt.y += Math.sin(k * Math.PI) * 1.5;
      if (def.drift) {
        const a = 1 - k; tgt.y += (Math.sin(time * 0.55 + it.f) - Math.sin(it.f)) * 0.13 * a; tgt.x += (Math.cos(time * 0.4 + it.f * 2) - Math.cos(it.f * 2)) * 0.09 * a;
        q.multiply(q2.setFromEuler(eu.set((Math.sin(time * 0.45 + it.f) - Math.sin(it.f)) * 0.1 * a, (Math.sin(time * 0.36 + it.f * 3) - Math.sin(it.f * 3)) * 0.16 * a, 0)));
      }
      if (mouse.on > 0.01 && !def.still && !def.calm) {
        const s = (DIST - tgt.z) / DIST, dx = tgt.x - mx * s, dy = tgt.y - my * s, dd = Math.hypot(dx, dy) + 0.001, f = Math.exp(-dd * dd * 0.35) * mouse.on * (1 - k);
        tgt.x += (dx / dd) * f * 0.75; tgt.y += (dy / dd) * f * 0.75; tgt.z += f * 0.35;
        q.premultiply(q2.setFromEuler(eu.set((-dy / dd) * f * 0.38, (dx / dd) * f * 0.45, 0)));
      }
      it.v.addScaledVector(tgt.sub(it.o.position), 70 * dt).multiplyScalar(Math.exp(-dt * 11)); it.o.position.addScaledVector(it.v, dt);
      const turn = 1 - Math.exp(-dt * 6); busy += tgt.lengthSq() * 40 + it.v.lengthSq() + it.o.quaternion.angleTo(q); it.o.quaternion.slerp(q, turn);
    }
    return busy > 0.004 || (def.drift && !halted && order < 0.98);
  }
  function loop(now) {
    raf = 0; if (!seen || document.hidden || !el.clientWidth) { last = 0; return; }
    const gap = last ? now - last : 16; last = now;
    let more = false; const dt = Math.min(gap, 50) / 1000; more = step(dt / 2); more = step(dt / 2) || more;
    b.r.render(b.scene, b.cam);
    if (first) { first = false; el.classList.add('live'); if (btn) btn.hidden = false; if (pause) pause.hidden = false; }
    // step the detail down on machines that struggle
    if (gap < 400 && ++frames > 8) { slow += gap > 34 ? 1 : -0.5; if (slow < 0) slow = 0; if (slow > 24) { slow = 0; if (dpr > 1) { dpr = 1; size(b, el.clientWidth, el.clientHeight, dpr); } else if (!b.def.pose && b.r.shadowMap.autoUpdate) { b.r.shadowMap.autoUpdate = false; } } }
    if (more) raf = requestAnimationFrame(loop); else last = 0;
  }
  function wake() { if (!raf && seen) raf = requestAnimationFrame(loop); }
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); el.classList.remove('live'); seen = false; io.disconnect(); });
  el.appendChild(canvas);
  const io = new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; wake(); }, { rootMargin: '80px' }); io.observe(el);
  new ResizeObserver(fit).observe(el);
  addEventListener('scroll', wake, { passive: true }); document.addEventListener('visibilitychange', wake);
  const area = hero ? el.parentElement : el;
  area.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch' && !e.isPrimary) return; const r = el.getBoundingClientRect(); mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1; mouse.y = 1 - ((e.clientY - r.top) / r.height) * 2; mouse.want = mouse.x > -1.3 ? 1 : 0; wake(); }, { passive: true });
  ['pointerleave', 'pointercancel'].forEach((n) => area.addEventListener(n, () => { mouse.want = 0; wake(); }));
  if (btn) btn.addEventListener('click', () => { tidy = !tidy; btn.setAttribute('aria-pressed', String(tidy)); btn.querySelector('span').textContent = tidy ? 'Spread it out' : 'Tidy the pile'; wake(); });
  if (pause) pause.addEventListener('click', () => { halted = pause.getAttribute('aria-pressed') === 'true'; wake(); });
  if (form) { ['input', 'change', 'focusin', 'focusout'].forEach((n) => form.addEventListener(n, wake)); new MutationObserver(wake).observe(form.parentElement, { attributes: true }); }
  fit();
}

/* used by posters.mjs to save the still pictures */
function still(kind, w, h, tidy) {
  const c = document.createElement('canvas'), b = build(kind, c, false); size(b, w, h, 1); b.cam.zoom = 1; b.cam.updateProjectionMatrix();
  if (b.def.pose) b.def.pose(0, [0, 0, 0]); else if (tidy) b.items.forEach((i) => { i.o.position.copy(i.tp); i.o.quaternion.copy(i.tq); });
  b.r.render(b.scene, b.cam); return c.toDataURL('image/png');
}
const ready = document.fonts ? Promise.all([500, 600, 700].map((w) => document.fonts.load(`${w} 40px Montserrat`))) : Promise.resolve();
window.ARStage = { mount: (el) => ready.then(() => mount(el), () => mount(el)), still: (...a) => ready.then(() => still(...a)) };
