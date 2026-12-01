// c04-qubit: the Bloch sphere. North pole = |0⟩ (lowest level), south pole = |1⟩. The state arrow can sit at a pole
// (a classical bit would only have these two), sweep to any superposition, or be "measured": it snaps to a pole.
export default function bloch(R) {
  const { THREE, HEX, gsap } = R;
  const group = new THREE.Group();
  group.rotation.set(.32, -.5, 0);
  const RA = 230;
  group.add(new THREE.Mesh(new THREE.SphereGeometry(RA, 64, 48), R.glass(HEX.ice, { core: .03, rim: .55, pow: 2 })));
  group.add(R.line(R.circle(RA, 128, (t) => [Math.cos(t) * RA, 0, Math.sin(t) * RA]), HEX.ice, 1.6, { opacity: .55 }));
  group.add(R.line(R.circle(RA, 128, (t) => [Math.cos(t) * RA, Math.sin(t) * RA, 0]), HEX.ice, 1.2, { opacity: .35 }));
  group.add(R.line(R.circle(RA, 128, (t) => [0, Math.sin(t) * RA, Math.cos(t) * RA]), HEX.ice, 1.2, { opacity: .35 }));
  group.add(R.line([0, -RA * 1.18, 0, 0, RA * 1.18, 0], HEX.frost, 1.4, { opacity: .5, dash: 8, gap: 8 }));
  const poleM = R.glow(HEX.frost, { k: 1.2 });
  [RA, -RA].forEach((y) => { const p = new THREE.Mesh(new THREE.SphereGeometry(9, 16, 12), poleM); p.position.y = y; group.add(p); });
  // State arrow: shaft + cone, gold; a fading trail of where it has been.
  const arrow = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, RA - 34, 16), R.metal(HEX.gold, { rough: .2, emissive: HEX.gold, ei: .35 }));
  shaft.position.y = (RA - 34) / 2;
  const head = new THREE.Mesh(new THREE.ConeGeometry(16, 40, 32), R.metal(HEX.gold, { rough: .2, emissive: HEX.gold, ei: .5 }));
  head.position.y = RA - 20;
  const tipGlow = new THREE.Mesh(new THREE.SphereGeometry(14, 16, 12), R.glow(HEX.gold, { k: 1.3 }));
  tipGlow.position.y = RA;
  arrow.add(shaft, head, tipGlow);
  group.add(arrow);
  const trail = R.line([0, 0, 0, 0, 0, 0], HEX.gold, 2.4, { opacity: .7 });
  group.add(trail);
  // Probability bars beside the sphere (|0⟩ and |1⟩), driven by the polar angle: P0 = cos²(θ/2).
  const bars = [0, 1].map((k) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(50, 1, 50), R.glow(k ? HEX.ice : HEX.frost, { k: .9, opacity: .85 }));
    m.position.set(RA + 110 + k * 140, -RA * .6, 0);
    group.add(m);
    return m;
  });
  group.add(R.line([RA + 60, -RA * .6, 0, RA + 300, -RA * .6, 0], HEX.frost, 1.2, { opacity: .5 }));
  const st = { th: 0, phi: 0, spin: 0, tw: null, rec: [] };
  const v = new THREE.Vector3();
  const rig = {
    group,
    anchors: { n: new THREE.Vector3(0, RA + 48, 0), s: new THREE.Vector3(0, -RA - 48, 0), b0: new THREE.Vector3(RA + 110, -RA * .6 - 16, 0), b1: new THREE.Vector3(RA + 250, -RA * .6 - 16, 0), tip: new THREE.Vector3() },
    // to: { th, phi } in radians; spin: azimuth speed while there (the superposition precesses).
    to(th, o = {}) {
      if (st.tw) st.tw.kill();
      st.spin = o.spin ?? 0;
      if (o.instant) { st.th = th; if (o.phi !== undefined) st.phi = o.phi; st.rec.length = 0; return; }
      st.tw = gsap.to(st, { th, phi: o.phi ?? st.phi, duration: o.dur ?? 1.4, ease: o.ease || 'power2.inOut' });
    },
    clearTrail() { st.rec.length = 0; },
    get p0() { return Math.cos(st.th / 2) ** 2; },
    tick(dt) {
      st.phi += st.spin * dt;
      arrow.rotation.set(0, st.phi, 0);
      arrow.rotateZ(-st.th);
      v.set(Math.sin(st.th) * Math.cos(st.phi), Math.cos(st.th), -Math.sin(st.th) * Math.sin(st.phi)).multiplyScalar(RA);
      st.rec.push(v.x, v.y, v.z);
      if (st.rec.length > 600) st.rec.splice(0, 3);
      if (st.rec.length >= 6) R.setLine(trail, st.rec);
      const p0 = Math.cos(st.th / 2) ** 2;
      [p0, 1 - p0].forEach((p, k) => { const h = Math.max(1, p * 200); bars[k].scale.y = h; bars[k].position.y = -RA * .6 + h / 2; });
      rig.anchors.tip.copy(v).multiplyScalar(1.22);
    },
  };
  return rig;
}
