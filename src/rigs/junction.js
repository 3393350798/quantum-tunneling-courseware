// c02-junction: two superconductor blocks with a thin insulating sheet between them. explode(k) pulls them apart to
// show the layers; flow(on) sends Cooper pairs (linked frost spheres) through the sheet; phase(on) shows the two
// phase wheels whose difference δ is the single "ball" of the whole junction.
export default function junction(R) {
  const { THREE, HEX, gsap } = R;
  const group = new THREE.Group();
  group.rotation.set(.42, -.55, 0);   // same view as the pairs slab it grows out of
  const W = 300, H = 170, D = 220, GAP = 18;
  const blockM = R.metal('#9db7c9', { rough: .22, metal: 1, env: 1.6, emissive: '#0b2233', ei: 1 });
  const left = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), blockM), right = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), blockM);
  left.add(R.edges(left.geometry, HEX.ice, 1.8, { opacity: .7 })); right.add(R.edges(right.geometry, HEX.ice, 1.8, { opacity: .7 }));
  const sheetG = new THREE.BoxGeometry(GAP, H * 1.02, D * 1.02);
  const sheet = new THREE.Mesh(sheetG, R.glass(HEX.gold, { core: .2, rim: .8, scan: .6 }));
  sheet.add(R.edges(sheetG, HEX.gold, 2.4));
  group.add(left, right, sheet);
  // Glass twins of the two blocks (c01-mtj): the blocks turn see-through so the electrons crossing them show.
  const glassM = R.glass(HEX.ice, { core: .1, rim: .8 });
  const gl = new THREE.Mesh(left.geometry, glassM), gr = new THREE.Mesh(right.geometry, glassM);
  group.add(gl, gr);
  // Cooper pairs crossing: 10 pairs on lanes, each two spheres plus a link.
  const NP = 10, pg = new THREE.SphereGeometry(8, 16, 12);
  const pairs = new THREE.InstancedMesh(pg, R.glow(HEX.frost, { k: 1.7 }), NP * 2);
  const links = R.segs(new Array(NP * 6).fill(0), HEX.ice, 2, { opacity: .8 });
  group.add(pairs, links);
  // Phase wheels: a ring with a pointer on each block's outer face.
  const wheel = (x) => {
    const g = new THREE.Group();
    g.add(R.line(R.circle(62), HEX.frost, 2.4));
    const arm = R.line([0, 0, 0, 56, 0, 0], HEX.gold, 4);
    const tipm = new THREE.Mesh(new THREE.SphereGeometry(8, 16, 12), R.glow(HEX.gold, { k: 1.4 }));
    tipm.position.x = 56;
    const arrow = new THREE.Group(); arrow.add(arm, tipm);
    g.add(arrow);
    g.position.set(x, 0, D / 2 + 2);
    group.add(g);
    return { g, arrow };
  };
  const wl = wheel(0), wr = wheel(0);
  // Magnetisation arrows above the two blocks (c01-mtj: fixed layer left, free layer right).
  const magArrow = (hex) => {
    const g = new THREE.Group(), m = R.metal(hex, { rough: .25, env: 1.4, emissive: hex, ei: .5 });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 150, 24), m);
    shaft.rotation.z = Math.PI / 2;
    const head = new THREE.Mesh(new THREE.ConeGeometry(24, 56, 32), m);
    head.rotation.z = -Math.PI / 2; head.position.x = 100;
    g.add(shaft, head);
    group.add(g);
    return g;
  };
  const arL = magArrow(HEX.gold), arR = magArrow(HEX.ember);
  // A photon arriving from the upper left into the sheet (c02-sis): a travelling wave line.
  const gam = R.line(new Array(3 * 80).fill(0), HEX.gold, 3.4);
  group.add(gam);
  const st = { ex: 0, flow: 0, flowGoal: 0, ph: 0, phGoal: 0, t: 0, tw: null,
    mag: 0, magGoal: 0, glass: 0, glassGoal: 0, flip: 0, flipGoal: 0, single: 0, singleGoal: 0, rate: 1, rateGoal: 1, gam: 0, gamGoal: 0 };
  const o = new THREE.Object3D();
  const rig = {
    group,
    anchors: { left: new THREE.Vector3(), right: new THREE.Vector3(), sheet: new THREE.Vector3(0, H / 2 + 40, D / 2), wl: new THREE.Vector3(), wr: new THREE.Vector3(),
      fixB: new THREE.Vector3(), freeB: new THREE.Vector3(), gapB: new THREE.Vector3() },
    explode(k, o2 = {}) { if (st.tw) st.tw.kill(); if (o2.instant) st.ex = k; else st.tw = gsap.to(st, { ex: k, duration: 1.2, ease: 'power3.inOut' }); },
    flow(on) { st.flowGoal = on ? 1 : 0; },
    phase(on) { st.phGoal = on ? 1 : 0; },
    // mag: show the magnetisation arrows; flip: the free layer points the other way (fewer electrons get through).
    mag(on, flip = false) { st.magGoal = on ? 1 : 0; st.flipGoal = flip ? 1 : 0; st.rateGoal = flip ? .25 : 1; },
    // single: single electrons instead of Cooper pairs; photon: a wave arrives and helps them across.
    single(on) { st.singleGoal = on ? 1 : 0; },
    glassy(on) { st.glassGoal = on ? 1 : 0; },
    photon(on) { st.gamGoal = on ? 1 : 0; },
    snap() { for (const k of ['flow', 'ph', 'mag', 'flip', 'single', 'rate', 'gam', 'glass']) st[k] = st[k + 'Goal']; },
    reset() { rig.flow(false); rig.phase(false); rig.mag(false); rig.single(false); rig.photon(false); rig.glassy(false); rig.snap(); },
    tick(dt) {
      st.t += dt;
      const ease = Math.min(1, dt * 3);
      for (const k of ['flow', 'ph', 'mag', 'single', 'rate', 'gam', 'glass']) st[k] += (st[k + 'Goal'] - st[k]) * ease;
      st.flip += (st.flipGoal - st.flip) * Math.min(1, dt * 4);
      const sep = GAP / 2 + W / 2 + st.ex * 120;
      left.position.x = -sep; right.position.x = sep;
      wl.g.position.x = -sep; wr.g.position.x = sep;
      R.k(wl.g, st.ph); R.k(wr.g, st.ph);
      const base = st.t * 1.4;
      wl.arrow.rotation.z = base; wr.arrow.rotation.z = base - 1.1;   // both turn together; the gap between them is δ
      const seg = [], sg = st.single, half = 14 * (1 - sg);
      for (let m = 0; m < NP; m++) {
        const lane = (m * 0.6180339) % 1, y = (lane - .5) * H * .8, z = (((m * 0.414) % 1) - .5) * D * .8;
        const u = ((st.t * .32 + m / NP) % 1), x = -sep - W / 2 + u * (2 * sep + W);
        // With the free layer flipped only every fourth electron gets through: the others fade out.
        const on = st.flow * (m % 4 === 0 ? 1 : st.rate);
        for (let k = 0; k < 2; k++) {
          o.position.set(x + (k ? half : -half), y + Math.sin(st.t * 6 + m) * 4 * (k ? 1 : -1) * (1 - sg), z);
          o.scale.setScalar(on < .01 || (k && sg > .98) ? .001 : on * (k ? 1 - sg : 1)); o.updateMatrix(); pairs.setMatrixAt(m * 2 + k, o.matrix);
        }
        seg.push(x - 14, y, z, x + 14, y, z);
      }
      pairs.instanceMatrix.needsUpdate = true;
      R.setLine(links, seg); R.k(links, st.flow * .9 * (1 - sg));
      R.k(arL, st.mag); R.k(arR, st.mag);
      blockM.userData.k = 1 - st.glass; glassM.userData.k = st.glass;
      left.visible = right.visible = true; gl.visible = gr.visible = st.glass > .01;
      gl.position.copy(left.position); gr.position.copy(right.position);
      rig.anchors.fixB.set(-sep, -H / 2 + 30, D / 2); rig.anchors.freeB.set(sep, -H / 2 + 30, D / 2); rig.anchors.gapB.set(0, -H / 2 - 70, D / 2);
      arL.position.set(-sep - 50, H / 2 + 70, 0); arR.position.set(sep - 50, H / 2 + 70, 0);
      arR.rotation.y = Math.PI * st.flip; arR.position.x = sep - 50 + 100 * st.flip;
      R.k(gam, st.gam);
      if (st.gam > .01) {
        const p = [];
        for (let i = 0; i < 80; i++) {
          const s = i / 79, x = -260 + s * 260, yy = 300 - s * 300 + Math.sin(s * 26 - st.t * 9) * 16;
          p.push(x, yy, D / 2 + 10);
        }
        R.setLine(gam, p);
      }
      rig.anchors.left.set(-sep, H / 2 + 36, D / 2);
      rig.anchors.right.set(sep, H / 2 + 36, D / 2);
      rig.anchors.wl.set(-sep, -96, D / 2);
      rig.anchors.wr.set(sep, -96, D / 2);
    },
  };
  return rig;
}
