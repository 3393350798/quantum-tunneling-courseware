// c02-pairs: a slab of metal seen in 3D. Ions sit on a lattice and jiggle; electrons (ember) fly in random directions
// and bounce off ions: that is resistance. setCold(k) blends to the superconducting state: electrons pair up (a frost
// thread links each pair) and the whole crowd drifts in step along +x, threading the lattice without scattering.
export default function pairs(R) {
  const { THREE, HEX } = R;
  const group = new THREE.Group();
  group.rotation.set(.42, -.55, 0);
  const LX = 760, LY = 220, LZ = 300, G = 76;
  const box = new THREE.BoxGeometry(LX, LY, LZ);
  group.add(R.edges(box, HEX.gold, 1.6, { opacity: .55 }));
  const ionPos = [];
  for (let x = -LX / 2 + G / 2; x < LX / 2; x += G) for (let y = -LY / 2 + G / 2; y < LY / 2; y += G) for (let z = -LZ / 2 + G / 2; z < LZ / 2; z += G) ionPos.push(new THREE.Vector3(x, y, z));
  const ions = new THREE.InstancedMesh(new THREE.SphereGeometry(13, 20, 14), R.metal('#c9a46a', { rough: .35, metal: .9 }), ionPos.length);
  group.add(ions);
  const N = 64, E = [];
  const eGeo = new THREE.SphereGeometry(7, 14, 10);
  const hot = new THREE.InstancedMesh(eGeo, R.glow(HEX.ember, { k: 1.4 }), N);
  const cold = new THREE.InstancedMesh(eGeo, R.glow(HEX.frost, { k: 1.6 }), N);
  group.add(hot, cold);
  const links = R.segs(new Array(N / 2 * 6).fill(0), HEX.ice, 2.2, { opacity: .85 });
  group.add(links);
  let seed = 3;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < N; i++) {
    const p = new THREE.Vector3((rnd() - .5) * LX, (rnd() - .5) * LY * .8, (rnd() - .5) * LZ * .8);
    const v = new THREE.Vector3(rnd() - .5, rnd() - .5, rnd() - .5).normalize().multiplyScalar(260);
    E.push({ p, v, k: i });
  }
  // Paired positions: pair m sits on a lane (y, z) between lattice rows, partners 34 px apart along x.
  const lanes = [];
  for (let m = 0; m < N / 2; m++) lanes.push({ x: ((m * 97) % 16) / 16 * LX - LX / 2, y: ((m % 3) - 1) * G * .95 + G * .02, z: ((Math.floor(m / 3) % 4) - 1.5) * G * .98 });
  const o = new THREE.Object3D(), tmp = new THREE.Vector3();
  const st = { k: 0, goal: 0, t: 0 };
  const wrap = (p) => { const hx = LX / 2; if (p.x > hx) p.x -= LX; if (p.x < -hx) p.x += LX; };
  const rig = {
    group,
    anchors: { top: new THREE.Vector3(0, LY / 2 + 40, LZ / 2), right: new THREE.Vector3(LX / 2 + 30, 0, LZ / 2) },
    setCold(on, o2 = {}) { st.goal = on ? 1 : 0; if (o2.instant) st.k = st.goal; },
    tick(dt) {
      st.t += dt;
      st.k += (st.goal - st.k) * Math.min(1, dt * 1.3);
      const k = st.k, s = k * k * (3 - 2 * k);
      // Ions: thermal jiggle shrinks as it cools.
      ionPos.forEach((p, i) => {
        const a = 5 * (1 - .8 * s);
        o.position.set(p.x + Math.sin(st.t * 13 + i * 1.7) * a, p.y + Math.sin(st.t * 11 + i * 2.3) * a, p.z + Math.sin(st.t * 12 + i * 3.1) * a);
        o.scale.setScalar(1); o.updateMatrix(); ions.setMatrixAt(i, o.matrix);
      });
      ions.instanceMatrix.needsUpdate = true;
      const drift = st.t * 120;
      const seg = [];
      E.forEach((e, i) => {
        // Hot motion: straight flights, a kick to a random direction near an ion (scattering).
        e.p.addScaledVector(e.v, dt * (1 - s));
        if (Math.abs(e.p.y) > LY * .45) e.v.y *= -1;
        if (Math.abs(e.p.z) > LZ * .45) e.v.z *= -1;
        wrap(e.p);
        if (rnd() < dt * 2.2 * (1 - s)) e.v.set(rnd() - .5, rnd() - .5, rnd() - .5).normalize().multiplyScalar(220 + rnd() * 120);
        const L = lanes[i >> 1], gx = ((L.x + drift + (i & 1) * 34 + LX * 10) % LX) - LX / 2;
        tmp.set(gx, L.y + Math.sin(st.t * 3 + i) * 3, L.z);
        if (Math.abs(tmp.x - e.p.x) > LX / 2) e.p.x += Math.sign(tmp.x - e.p.x) * LX;
        e.p.lerp(tmp, s > .99 ? 1 : Math.min(1, dt * 3 * s));
        o.position.copy(e.p); o.scale.setScalar(1); o.updateMatrix();
        hot.setMatrixAt(i, o.matrix);
        cold.setMatrixAt(i, o.matrix);
        if (i & 1) { const q = E[i - 1].p; seg.push(q.x, q.y, q.z, Math.abs(q.x - e.p.x) < 60 ? e.p.x : q.x, e.p.y, e.p.z); }
      });
      hot.instanceMatrix.needsUpdate = true; cold.instanceMatrix.needsUpdate = true;
      R.k(hot, 1 - s); R.k(cold, s); R.k(links, s > .3 ? (s - .3) / .7 : 0);
      R.setLine(links, seg);
    },
  };
  return rig;
}
