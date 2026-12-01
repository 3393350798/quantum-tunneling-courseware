// c01-life: scanning tunnelling microscope. A gold tip scans over a lattice of atoms; the tunnelling current (a bright
// thread between tip and surface) jumps up over each atom, and the scan line is drawn as a height trace above.
export default function stm(R) {
  const { THREE, HEX } = R;
  const group = new THREE.Group();
  group.rotation.set(.5, -.5, 0);
  const A = 46, NX = 9, NZ = 7;
  const atoms = new THREE.InstancedMesh(new THREE.SphereGeometry(20, 32, 20), R.metal('#9fc4dc', { rough: .28, metal: .7, emissive: '#0d2a3e' }), NX * NZ);
  const o = new THREE.Object3D();
  for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
    o.position.set((i - (NX - 1) / 2) * A + (j % 2) * A / 2, 0, (j - (NZ - 1) / 2) * A * .87);
    o.updateMatrix(); atoms.setMatrixAt(i * NZ + j, o.matrix);
  }
  group.add(atoms);
  // Tip: a cone on a shaft, gold.
  const tip = new THREE.Group();
  const cone = new THREE.Mesh(new THREE.ConeGeometry(30, 120, 48), R.metal(HEX.gold, { rough: .2 }));
  cone.rotation.x = Math.PI; cone.position.y = 60;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(30, 30, 160, 48), R.metal(HEX.gold, { rough: .3 }));
  shaft.position.y = 200;
  tip.add(cone, shaft);
  group.add(tip);
  // Tunnelling current: a glowing thread, brightness ∝ current.
  const beamM = R.glow(HEX.frost, { k: 2 });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 1, 12), beamM);
  group.add(beam);
  const spark = new THREE.Mesh(new THREE.SphereGeometry(10, 16, 12), R.glow(HEX.frost, { k: 1.5 }));
  group.add(spark);
  // Height trace on a back panel: the record of the scan.
  const trace = R.line([0, 0, 0, 1, 0, 0], HEX.gold, 3);
  group.add(trace);
  const panelZ = -(NZ - 1) / 2 * A * .87 - 60;
  group.add(R.line([-(NX / 2) * A, 150, panelZ, (NX / 2) * A, 150, panelZ], HEX.ice, 1.2, { opacity: .35 }));
  const zRow = 0, rec = [];
  const surf = (x) => {   // height of the atom surface under x along the scanned row (row j = 3, offset A/2 on odd rows)
    const j = 3, off = (j % 2) * A / 2;
    let h = 0;
    for (let i = 0; i < NX; i++) { const cx = (i - (NX - 1) / 2) * A + off, d = x - cx; h = Math.max(h, d * d < 400 ? Math.sqrt(400 - d * d) : 0); }
    return h;
  };
  const st = { t: 0 };
  return {
    group,
    anchors: { tip: new THREE.Vector3(0, 300, 0), trace: new THREE.Vector3(NX / 2 * A, 190, panelZ), cur: new THREE.Vector3() },
    current: 0,
    tick(dt) {
      st.t += dt;
      const L = (NX - 1) / 2 * A, x = -L + ((st.t * 70) % (2 * L)), h = surf(x), gap = 26 - h * .2;
      if (x < -L + 3) rec.length = 0;
      tip.position.set(x, 20 + h * .25 + gap, zRow);
      // Constant-height mode: the gap changes by ~0.1 nm per few px here; current ∝ e^(-2κ·gap), shown as brightness.
      const I = Math.exp(-(gap - 22) / 3.2);
      this.current = I;
      beam.scale.set(1, gap, 1); beam.position.set(x, h + gap / 2, zRow);
      beamM.opacity = Math.min(1, .2 + I * .5);
      spark.position.set(x, h + 2, zRow); spark.scale.setScalar(.4 + Math.min(1.4, I * .5));
      rec.push(x, 150 + Math.min(110, I * 28), panelZ);
      if (rec.length > 6) R.setLine(trace, rec);
      this.anchors.tip.set(x + 50, 300, zRow);
    },
  };
}
