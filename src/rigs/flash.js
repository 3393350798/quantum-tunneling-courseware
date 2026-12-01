// c01-flash: a row of four NAND flash cells, cut open. Each cell is a stack on a shared silicon substrate: the thin
// tunnelling oxide (the wall, glowing gold), the floating gate (ice glass, where the electrons are kept), the blocking
// oxide and the gold control gate. Electrons are glowing beads.
// set(mode): 'write' (the control gate lights up, electrons climb through the wall into the floating gates of the
// written cells, leaving short trails), 'hold' (they stay; the gate goes dark), 'erase' (the substrate lights up, they
// go back down), 'wear' (written again, plus damage spots in the wall and two electrons slowly leaking away).
export default function flash(R) {
  const { THREE, HEX, gsap } = R;
  const group = new THREE.Group();
  group.rotation.set(.34, -.42, 0);
  const N = 4, W = 150, GAP = 34, D = 170, M = 6, X = (i) => (i - (N - 1) / 2) * (W + GAP);
  const T0 = 0, T1 = 12, F1 = 84, B1 = 102, C1 = 166, SUB = 120;   // layer tops (y); the substrate is below 0
  const WRITTEN = [1, 0, 1, 1];

  const subW = N * (W + GAP) + 70;
  const subM = R.metal('#4a3a26', { rough: .55, metal: .6, env: .8, emissive: '#1a1206' });
  const sub = new THREE.Mesh(new THREE.BoxGeometry(subW, SUB, D + 50), subM);
  sub.position.y = -SUB / 2;
  sub.add(R.edges(sub.geometry, HEX.brass, 1.4, { opacity: .7 }));
  group.add(sub);
  // A faint glow sheet on the substrate surface: lights up while erasing.
  const subGlowM = R.glow(HEX.ember, { k: 1, opacity: .5 });
  const subGlow = new THREE.Mesh(new THREE.PlaneGeometry(subW - 10, D + 40), subGlowM);
  subGlow.rotation.x = -Math.PI / 2; subGlow.position.y = .6;
  group.add(subGlow);

  const toxM = R.glass(HEX.gold, { core: .24, rim: .9, scan: .8 }), fgM = R.glass(HEX.ice, { core: .12, rim: 1.1 });
  const boxM = R.glass(HEX.frost, { core: .04, rim: .45 });
  const cgM = R.metal(HEX.gold, { rough: .22, env: 1.7, emissive: HEX.gold, ei: 0 });
  const layer = (y0, y1, mat, edge, i, w = 1) => {
    const g = new THREE.BoxGeometry(W, y1 - y0, D);
    const m = new THREE.Mesh(g, mat);
    m.position.set(X(i), (y0 + y1) / 2, 0);
    if (edge) m.add(R.edges(g, edge, w, { opacity: .85 }));
    group.add(m);
    return m;
  };
  for (let i = 0; i < N; i++) {
    layer(T0, T1, toxM, HEX.gold, i, 2);
    layer(T1, F1, fgM, HEX.ice, i, 1.8);
    layer(F1, B1, boxM, null, i);
    layer(B1, C1, cgM, HEX.gold, i, 1.4);
  }
  // Damage spots (traps) in the walls, shown in 'wear'.
  const traps = new THREE.InstancedMesh(new THREE.SphereGeometry(4.5, 10, 8), R.glow(HEX.ember, { k: 1.6 }), 24);
  const o = new THREE.Object3D();
  for (let k = 0; k < 24; k++) {
    const i = k % N, u = ((k * .618) % 1) - .5, v = ((k * .377) % 1) - .5;
    o.position.set(X(i) + u * W * .8, (T0 + T1) / 2, v * D * .8); o.updateMatrix(); traps.setMatrixAt(k, o.matrix);
  }
  group.add(traps);

  // Electrons: M per cell. Instance colour carries the hue (ice when in the substrate, frost when trapped).
  const elM = R.glow('#ffffff', { k: 1.7 });
  const els = new THREE.InstancedMesh(new THREE.SphereGeometry(8, 16, 12), elM, N * M);
  const trails = R.segs(new Array(N * M * 6).fill(0), HEX.frost, 2.6, { opacity: .85 });
  group.add(els, trails);
  const cIce = new THREE.Color(HEX.ice).multiplyScalar(.55), cFrost = new THREE.Color(HEX.frost), col = new THREE.Color();
  const home = [];
  for (let i = 0; i < N; i++) for (let m = 0; m < M; m++) {
    const u = (m + .5) / M - .5, v = ((m * .618 + i * .3) % 1) - .5;
    home.push({ i, m, x: X(i) + u * W * .78, z: v * D * .7, ph: m * 1.7 + i });
  }
  const YS = -24, YF = (T1 + F1) / 2;
  const sm = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

  const st = { k: [0, 0, 0, 0], cg: 0, sub: 0, wear: 0, leak: 0, t: 0, tw: null };
  const rig = {
    group,
    anchors: { cg: new THREE.Vector3(X(N - 1) + W / 2, C1, D / 2), fg: new THREE.Vector3(X(N - 1) + W / 2, (T1 + F1) / 2, D / 2),
      tox: new THREE.Vector3(X(1), T0 + 2, D / 2), sub: new THREE.Vector3(X(2), -SUB + 24, D / 2 + 25) },
    // Idempotent: the end state of each mode depends only on the mode. instant jumps there.
    set(mode, o2 = {}) {
      if (st.tw) st.tw.kill();
      const fill = mode === 'erase' ? [0, 0, 0, 0] : WRITTEN.slice();
      const goal = { cg: 0, sub: 0, wear: mode === 'wear' ? 1 : 0, leak: mode === 'wear' ? 1 : 0 };
      if (o2.instant) {
        st.k = fill; Object.assign(st, goal);
        if (mode === 'write') st.cg = 0;
        return;
      }
      const tl = gsap.timeline();
      if (mode === 'write') {
        st.k = [0, 0, 0, 0]; st.leak = 0; st.wear = 0;
        tl.to(st, { cg: 1, duration: .5, ease: 'power2.out' }, .2);
        WRITTEN.forEach((w, i) => { if (w) tl.to(st.k, { [i]: 1, duration: 1.5, ease: 'power1.inOut' }, .45 + i * .12); });
        tl.to(st, { cg: 0, duration: .6 }, 2.3);
      } else if (mode === 'erase') {
        tl.to(st, { sub: 1, duration: .4 }, 0);
        [0, 1, 2, 3].forEach((i) => tl.to(st.k, { [i]: 0, duration: 1.3, ease: 'power1.inOut' }, .25 + i * .1));
        tl.to(st, { sub: 0, duration: .6 }, 1.9);
      } else {
        tl.to(st.k, { 0: fill[0], 1: fill[1], 2: fill[2], 3: fill[3], duration: .8 }, 0);
        tl.to(st, { cg: 0, sub: 0, duration: .4 }, 0);
        tl.to(st, { wear: goal.wear, duration: .8 }, .2);
        if (mode === 'wear') { st.leak = 0; tl.to(st, { leak: 1, duration: 3.2, ease: 'power1.inOut' }, .6); } else st.leak = 0;
      }
      st.tw = tl;
      return tl;
    },
    finish() { if (st.tw) st.tw.progress(1); },
    tick(dt) {
      st.t += dt;
      cgM.emissiveIntensity = st.cg * .9;
      R.k(subGlow, st.sub * .7);
      R.k(traps, st.wear);
      const seg = [];
      home.forEach((h, n) => {
        // Staggered within a cell, so the electrons cross one by one.
        let e = sm(st.k[h.i] * 1.6 - h.m / M * .6);
        // In 'wear', two electrons of the written cells drift back out through the damaged wall.
        if (st.leak > 0 && WRITTEN[h.i] && h.m === (h.i * 2) % M) e *= 1 - sm(st.leak * 1.3 - h.i * .1);
        const wob = Math.sin(st.t * 2.2 + h.ph) * 6 * e;
        const y = YS + (YF - YS) * e + wob;
        o.position.set(h.x + Math.sin(st.t * 1.3 + h.ph) * 4, y, h.z); o.scale.setScalar(.75 + .35 * e); o.updateMatrix();
        els.setMatrixAt(n, o.matrix);
        col.copy(cIce).lerp(cFrost, e); els.setColorAt(n, col);
        const moving = e > .02 && e < .98;
        if (moving) seg.push(h.x, y - 46, h.z, h.x, y - 8, h.z); else seg.push(0, 0, 0, 0, 0, 0);
      });
      els.instanceMatrix.needsUpdate = true; els.instanceColor.needsUpdate = true;
      R.setLine(trails, seg);
    },
  };
  rig.set('hold', { instant: true });
  return rig;
}
