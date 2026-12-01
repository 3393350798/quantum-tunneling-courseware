// The dilution refrigerator as real geometry: gold-plated copper plates, brass rods, coax lines spiralling down, the
// chip at the bottom. focus(k) slides the whole machine so stop k sits at the target height ("the camera descends");
// focus('all') shows it whole. light(k) makes one plate glow. Used by c00-route, c04-cold and c06-end.
export const STOPS = [
  { name: '室温顶板', temp: '300 K' }, { name: '一级冷板', temp: '50 K' }, { name: '二级冷板', temp: '4 K' },
  { name: '蒸馏室', temp: '0.8 K' }, { name: '冷板', temp: '0.1 K' }, { name: '混合室', temp: '0.01 K' }, { name: '芯片', temp: '0.01 K' }];

export default function fridge3d(R) {
  const { THREE, HEX, gsap } = R;
  const group = new THREE.Group();
  // lift slides the machine up and down (labels follow it); spin turns it slowly (labels do not).
  const lift = new THREE.Group(), spin = new THREE.Group();
  group.add(lift); lift.add(spin);
  group.rotation.x = .2;
  const P = [[0, 250], [-170, 228], [-340, 206], [-490, 180], [-630, 156], [-770, 134]], CHIP = -930;
  const gold = R.metal(HEX.gold, { rough: .26, metal: 1, env: 1.5 }), brass = R.metal('#b88a4a', { rough: .38, env: 1.2 });
  const plates = P.map(([y, r], i) => {
    const g = new THREE.Group();
    const m = gold.clone();
    m.emissive = R.col(HEX.gold); m.emissiveIntensity = 0;
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 18, 96, 1), m);
    g.add(disc);
    // Bolt ring and a thin bright rim line: reads well even when the metal is dark.
    const rim = R.line(R.circle(r + 1, 128, (t) => [Math.cos(t) * (r + 1), 9.5, Math.sin(t) * (r + 1)]), HEX.gold, 1.8, { opacity: .7 });
    g.add(rim);
    const bolts = new THREE.InstancedMesh(new THREE.CylinderGeometry(5, 5, 6, 12), brass, 24);
    const o = new THREE.Object3D();
    for (let k = 0; k < 24; k++) { const t = k / 24 * Math.PI * 2; o.position.set(Math.cos(t) * r * .88, 11, Math.sin(t) * r * .88); o.updateMatrix(); bolts.setMatrixAt(k, o.matrix); }
    g.add(bolts);
    g.position.y = y;
    spin.add(g);
    return { g, m, rim, y, r };
  });
  // Support rods between plates, three per gap.
  P.forEach(([y, r], i) => {
    if (i === P.length - 1) return;
    const [y2, r2] = P[i + 1];
    for (let k = 0; k < 3; k++) {
      const t = k / 3 * Math.PI * 2 + .5, A = new THREE.Vector3(Math.cos(t) * r2 * .78, y - 9, Math.sin(t) * r2 * .78), B = new THREE.Vector3(Math.cos(t) * r2 * .78, y2 + 9, Math.sin(t) * r2 * .78);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, A.distanceTo(B), 16), brass);
      rod.position.copy(A).add(B).multiplyScalar(.5);
      spin.add(rod);
    }
  });
  // Coax lines: six helical tubes that wind down to the chip, ice blue (they carry the microwaves).
  const coaxM = R.metal('#8fc6e2', { rough: .3, metal: .8, emissive: '#0c3048', ei: 1 });
  for (let c = 0; c < 6; c++) {
    const ph = c / 6 * Math.PI * 2, pts = [];
    for (let i = 0; i <= 80; i++) { const u = i / 80, y = 20 + (CHIP + 60 - 20) * u, rr = 70 - 40 * u; pts.push(new THREE.Vector3(Math.cos(ph + u * 2.6) * rr, y, Math.sin(ph + u * 2.6) * rr)); }
    spin.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 3.2, 8), coaxM));
  }
  // Mixing chamber and cold finger down to the chip.
  const mc = new THREE.Mesh(new THREE.CylinderGeometry(46, 46, 70, 48), gold);
  mc.position.y = P[5][0] - 50; spin.add(mc);
  const finger = new THREE.Mesh(new THREE.CylinderGeometry(14, 14, 120, 24), gold);
  finger.position.y = CHIP + 70; spin.add(finger);
  // Chip: a dark die on a gold carrier; its qubits glow frost blue.
  const chip = new THREE.Group();
  chip.position.y = CHIP;
  chip.add(new THREE.Mesh(new THREE.BoxGeometry(110, 12, 110), gold));
  const die = new THREE.Mesh(new THREE.BoxGeometry(74, 6, 74), R.metal('#1b2c3c', { rough: .25, metal: .6 }));
  die.position.y = 8; chip.add(die);
  const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(2.6, 10, 8), R.glow(HEX.frost, { k: 1.6 }), 49);
  const o = new THREE.Object3D();
  for (let i = 0; i < 49; i++) { o.position.set(((i % 7) - 3) * 9.5, 12, (Math.floor(i / 7) - 3) * 9.5); o.updateMatrix(); dots.setMatrixAt(i, o.matrix); }
  chip.add(dots);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(120, 32, 24), R.glass(HEX.ice, { core: .02, rim: .5, pow: 1.6 }));
  chip.add(halo);
  spin.add(chip);

  // Stop k (0..6) = plate k or the chip; y in rig space.
  const Y = [...P.map((p) => p[0]), CHIP];
  const anchors = {};
  Y.forEach((y, k) => { anchors['p' + k] = new THREE.Vector3((k < 6 ? P[k][1] : 70) + 26, y, 0); anchors['l' + k] = new THREE.Vector3(-(k < 6 ? P[k][1] : 70) - 26, y, 0); });
  const st = { lit: -1, rot: .12, tw: null };
  const rig = {
    group, anchors, anchorSpace: lift, STOPS,
    // Bring stop k to the rig origin set in show(), or centre the whole machine there. o.dy parks it that many stage px
    // above the origin (for pages that call show() at scale 1).
    focus(k, o = {}) {
      if (st.tw) st.tw.kill();
      const all = k === 'all', ty = all ? -(Y[0] + CHIP) / 2 : -Y[k], ts = all ? (o.scale ?? .52) : (o.scale ?? 1);
      const to = { y: ty * ts + (o.dy ?? 0), s: ts };
      if (o.instant) { lift.position.y = to.y / ts; group.scale.setScalar(ts); return; }
      const cur = { y: lift.position.y * group.scale.x, s: group.scale.x };
      st.tw = gsap.to(cur, { y: to.y, s: to.s, duration: o.dur ?? 2, ease: 'power3.inOut',
        onUpdate: () => { group.scale.setScalar(cur.s); lift.position.y = cur.y / cur.s; } });
    },
    light(k, o = {}) {
      st.lit = k;
      plates.forEach((p, i) => {
        const on = i === k || k === 'all';
        gsap.to(p.m, { emissiveIntensity: on ? .55 : 0, duration: o.instant ? 0 : .8, overwrite: true });
        p.rim.material.color.set(on ? '#fff1cf' : HEX.gold);
      });
      R.k(halo, k === 6 || k === 'all' ? 1 : .35);
    },
    tick(dt) { spin.rotation.y += dt * st.rot; },
    spinRate(r) { st.rot = r; },
  };
  rig.focus(0, { instant: true });
  rig.light(-1, { instant: true });
  return rig;
}
