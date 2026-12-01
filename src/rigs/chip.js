// A superconducting quantum chip in 3D: a dark sapphire die on a gold carrier with bond pads and wire bonds, qubits
// (small cross-shaped capacitors) on a square grid, couplers between neighbours, readout lines.
// Modes: light(n) lights the first n qubits in a sweep (c05-cover); code(d) shows a distance-d rotated surface code on
// the grid: d×d data qubits (frost) on every other site, d²−1 measure qubits (gold) between them, with random error
// flashes that get caught (c05-qec). d = 7 needs 15 sites a side, which is why the grid is 15 wide.
export default function chip(R) {
  const { THREE, HEX } = R;
  const group = new THREE.Group();
  group.rotation.set(.78, 0, 0);
  const tilt = new THREE.Group();
  group.add(tilt);
  const NQ = 15, PITCH = 34, S = NQ * PITCH / 2 + 30;
  const carrier = new THREE.Mesh(new THREE.BoxGeometry(2 * S + 160, 20, 2 * S + 160), R.metal(HEX.gold, { rough: .46, env: .75 }));
  carrier.position.y = -16;
  const die = new THREE.Mesh(new THREE.BoxGeometry(2 * S, 10, 2 * S), R.metal('#16283a', { rough: .72, metal: .15, env: .1 }));
  tilt.add(carrier, die);
  tilt.add(R.edges(die.geometry, HEX.ice, 1.4, { opacity: .5 }));
  // Bond pads and wire bonds around the edge.
  const padG = new THREE.BoxGeometry(18, 3, 26), padM = R.metal('#dfe9f0', { rough: .25 });
  const pads = new THREE.InstancedMesh(padG, padM, 64), o = new THREE.Object3D(), wires = [];
  for (let k = 0; k < 64; k++) {
    const side = k >> 4, t = ((k & 15) + .5) / 16 * 2 - 1, a = t * (S - 30);
    const [x, z, ry] = [[a, -S + 18, 0], [S - 18, a, Math.PI / 2], [-a, S - 18, 0], [-S + 18, -a, Math.PI / 2]][side];
    o.position.set(x, 6, z); o.rotation.set(0, ry, 0); o.updateMatrix(); pads.setMatrixAt(k, o.matrix);
    const out = [[x, -S - 50], [S + 50, z], [x, S + 50], [-S - 50, z]][side];
    const pts = [];
    for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(x + (out[0] - x) * u, 6 + Math.sin(Math.PI * u) * 30 - u * 14, z + (out[1] - z) * u); }
    wires.push(pts);
  }
  tilt.add(pads);
  wires.forEach((p) => tilt.add(R.line(p, '#e8eef2', 1.3, { opacity: .7 })));
  // Qubits: plus-shaped capacitors.
  const qx = (i) => (i - (NQ - 1) / 2) * PITCH;
  const plus = new THREE.Group();
  const qGeo = (() => { const a = new THREE.BoxGeometry(22, 2, 6), b = new THREE.BoxGeometry(6, 2, 22); return [a, b]; })();
  const qM = R.glow('#ffffff', { k: 1, add: false });   // instance colours carry the hue
  const qa = new THREE.InstancedMesh(qGeo[0], qM, NQ * NQ), qb = new THREE.InstancedMesh(qGeo[1], qM, NQ * NQ);
  plus.add(qa, qb);
  tilt.add(plus);
  const coup = [];
  for (let i = 0; i < NQ; i++) for (let j = 0; j < NQ; j++) {
    if (i < NQ - 1) coup.push(qx(i) + 11, 5.5, qx(j), qx(i + 1) - 11, 5.5, qx(j));
    if (j < NQ - 1) coup.push(qx(i), 5.5, qx(j) + 11, qx(i), 5.5, qx(j + 1) - 11);
  }
  const couplers = R.segs(coup, HEX.ice, 1, { opacity: .35 });
  tilt.add(couplers);
  // Surface-code overlay: each measure qubit checks the data qubits at the corners of its tile. Two colours, like the
  // two kinds of check. The transforms are in the rotated frame (x, −z).
  const tileSet = [HEX.gold, HEX.ice].map((c) => {
    const m = R.glass(c, { core: .17, rim: 0 });
    m.side = THREE.DoubleSide;
    const t = new THREE.InstancedMesh(new THREE.PlaneGeometry(PITCH * 1.92, PITCH * 1.92), m, NQ * NQ);
    t.rotation.x = -Math.PI / 2; t.position.y = 5.8;
    tilt.add(t);
    return t;
  });
  const flashM = R.glow(HEX.ember, { k: 1.2 });
  const flash = new THREE.Mesh(new THREE.SphereGeometry(13, 16, 12), flashM);
  tilt.add(flash);
  const ring = R.line(R.circle(20, 48, (t) => [Math.cos(t) * 20, 7, Math.sin(t) * 20]), HEX.green, 3);
  tilt.add(ring);

  const col = new THREE.Color(), cOff = new THREE.Color('#2a4456'), cFrost = new THREE.Color(HEX.frost).multiplyScalar(.74), cGold = new THREE.Color(HEX.gold).multiplyScalar(.8);
  const st = { lit: NQ * NQ, litGoal: NQ * NQ, d: 0, dShow: 0, t: 0, err: null, mode: 'light' };
  // Sweep order: by distance from the centre so the chip "wakes up" from the middle.
  const order = [...Array(NQ * NQ).keys()].sort((a, b) => Math.hypot(qx(a % NQ), qx(Math.floor(a / NQ))) - Math.hypot(qx(b % NQ), qx(Math.floor(b / NQ))));
  const rank = new Array(NQ * NQ); order.forEach((q, r) => { rank[q] = r; });
  // What site (i, j) is in a distance-d code centred on the grid: 1 = data, 2 or 3 = measure (the two kinds of check),
  // 0 = not used. Data sit where u, v are even. Bulk checks sit where both are odd; the boundary keeps every other one.
  const role = (i, j, d) => {
    const u = i - (NQ - 1) / 2 + d - 1, v = j - (NQ - 1) / 2 + d - 1, m = 2 * d - 2;
    if (u < -1 || v < -1 || u > m + 1 || v > m + 1) return 0;
    if (u % 2 === 0 && v % 2 === 0) return u >= 0 && v >= 0 && u <= m && v <= m ? 1 : 0;
    if (u % 2 === 0 || v % 2 === 0) return 0;
    const a = (u - 1) / 2, b = (v - 1) / 2, kind = (a + b) % 2 === 0 ? 2 : 3;
    const edgeV = b === -1 || b === d - 1, edgeU = a === -1 || a === d - 1;
    if (edgeU && edgeV) return 0;
    if (edgeV) return kind === 2 ? 2 : 0;
    if (edgeU) return kind === 3 ? 3 : 0;
    return kind;
  };
  function paint() {
    for (let q = 0; q < NQ * NQ; q++) {
      const i = q % NQ, j = Math.floor(q / NQ);
      let c = cOff, s = .75;
      if (st.mode === 'light') { const on = rank[q] < st.lit; c = on ? cFrost : cOff; s = on ? 1 : .8; }
      const k = st.mode === 'code' ? role(i, j, st.d) : 0;
      if (k) { c = k === 1 ? cFrost : cGold; s = 1; }
      col.copy(c);
      o.position.set(qx(i), 5, qx(j)); o.rotation.set(0, 0, 0); o.scale.setScalar(s); o.updateMatrix();
      qa.setMatrixAt(q, o.matrix); qb.setMatrixAt(q, o.matrix); qa.setColorAt(q, col); qb.setColorAt(q, col);
      const D = (a, b) => role(a, b, st.d) === 1, up = D(i - 1, j - 1) && D(i + 1, j - 1), dn = D(i - 1, j + 1) && D(i + 1, j + 1);
      const lf = D(i - 1, j - 1) && D(i - 1, j + 1), rt = D(i + 1, j - 1) && D(i + 1, j + 1);
      const halfY = up !== dn, halfX = !halfY && lf !== rt, h = PITCH / 2;
      tileSet.forEach((t, n) => {
        const on = k === n + 2;
        o.position.set(qx(i) + (halfX ? (lf ? -h : h) : 0), -(qx(j) + (halfY ? (up ? -h : h) : 0)), 0);
        o.scale.set(on ? (halfX ? .5 : 1) : .0001, on ? (halfY ? .5 : 1) : .0001, 1);
        o.updateMatrix(); t.setMatrixAt(q, o.matrix);
      });
      o.scale.set(1, 1, 1);
    }
    qa.instanceMatrix.needsUpdate = qb.instanceMatrix.needsUpdate = true;
    tileSet.forEach((t) => { t.instanceMatrix.needsUpdate = true; });
    qa.instanceColor.needsUpdate = qb.instanceColor.needsUpdate = true;
  }
  const rig = {
    group,
    anchors: { right: new THREE.Vector3(S + 40, 0, 0), top: new THREE.Vector3(0, 0, -S - 40), front: new THREE.Vector3(0, 0, S + 60) },
    get lit() { return Math.round(st.lit); },
    light(n, o2 = {}) { st.mode = 'light'; st.litGoal = n; if (o2.instant) st.lit = n; else st.lit = Math.min(st.lit, 0); paint(); },
    code(d) { st.mode = 'code'; st.d = d; st.err = null; paint(); },
    tick(dt) {
      st.t += dt;
      group.rotation.y = Math.sin(st.t * .25) * .12;
      if (st.mode === 'light' && st.lit < st.litGoal) { st.lit = Math.min(st.litGoal, st.lit + dt * 70); paint(); }
      // Error flashes on random data qubits inside the patch; the neighbouring measure qubits catch them (green ring).
      if (st.mode === 'code' && st.d) {
        if (!st.err || st.t - st.err.t > 1.4) {
          const h = st.d - 1, c = (NQ - 1) / 2;
          let i, j;
          do { i = c - h + Math.floor(Math.random() * (2 * h + 1)); j = c - h + Math.floor(Math.random() * (2 * h + 1)); } while (role(i, j, st.d) !== 1);
          st.err = { i, j, t: st.t };
        }
        const u = (st.t - st.err.t) / 1.4;
        flash.position.set(qx(st.err.i), 8, qx(st.err.j));
        R.k(flash, u < .45 ? 1 - u / .45 * .3 : Math.max(0, 1 - (u - .45) * 4));
        ring.position.set(qx(st.err.i), 0, qx(st.err.j));
        ring.scale.setScalar(1 + u * .6);
        R.k(ring, u > .3 && u < .9 ? 1 : 0);
      } else { R.k(flash, 0); R.k(ring, 0); }
    },
  };
  paint();
  return rig;
}
