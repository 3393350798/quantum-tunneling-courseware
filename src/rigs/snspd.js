// c02-snspd: a superconducting nanowire single-photon detector. A meandering frost-glowing wire on a dark sapphire chip,
// gold contact pads at both ends. Every few seconds a photon falls from above (a bright bead with a streak); where it
// lands, a hot spot (ember) swells across the wire and the wire there stops glowing, and a voltage pulse is drawn on
// the back panel. fire() sends one now; auto(on) keeps them coming.
export default function snspd(R) {
  const { THREE, HEX } = R;
  const group = new THREE.Group();
  group.rotation.set(.62, -.38, 0);
  const S = 300, FOLDS = 11, PITCH = 2 * S * .82 / (FOLDS - 1), X0 = -S * .82, X1 = S * .82;
  const chip = new THREE.Mesh(new THREE.BoxGeometry(2 * S + 80, 16, 2 * S + 80), R.metal('#16283a', { rough: .7, metal: .15, env: .15 }));
  chip.position.y = -10;
  chip.add(R.edges(chip.geometry, HEX.ice, 1.3, { opacity: .5 }));
  group.add(chip);
  // The wire path: zig-zag along x, one fold per row in z.
  const pts = [];
  for (let i = 0; i < FOLDS; i++) {
    const z = -S * .82 + i * PITCH, a = i % 2 ? X1 : X0, b = i % 2 ? X0 : X1;
    pts.push(new THREE.Vector3(a, 2, z), new THREE.Vector3(b, 2, z));
  }
  const curve = new THREE.CurvePath();
  for (let i = 0; i < pts.length - 1; i++) curve.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
  const wireU = { uC: { value: R.col(HEX.frost) }, uHot: { value: R.col(HEX.ember) }, uHit: { value: new THREE.Vector3(0, 0, 0) },
    uR: { value: 0 }, uFade: { value: 1 }, uTime: { value: 0 } };
  const wireM = new THREE.ShaderMaterial({
    uniforms: wireU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 uC, uHot, uHit; uniform float uR, uFade, uTime; varying vec3 vP;
      void main(){ float d = distance(vP.xz, uHit.xz);
        float hot = uR > .5 ? 1. - smoothstep(uR * .6, uR, d) : 0.;
        float flow = .75 + .25 * sin(vP.x * .05 + vP.z * .05 - uTime * 3.);
        vec3 c = mix(uC * 1.25 * flow, uHot * 2.2, hot);
        gl_FragColor = vec4(c * uFade, 1.); }`,
  });
  const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, 900, 5, 8, false), wireM);
  group.add(wire);
  // Contact pads at the two ends.
  const padM = R.metal(HEX.gold, { rough: .3, env: 1.4 });
  [pts[0], pts[pts.length - 1]].forEach((p, k) => {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(70, 8, 70), padM);
    pad.position.set(p.x + (k ? (p.x > 0 ? 40 : -40) : -40), 2, p.z + (k ? 30 : -30));
    group.add(pad);
  });
  // Photon: a bead with a streak.
  const ph = new THREE.Mesh(new THREE.SphereGeometry(11, 18, 14), R.glow(HEX.gold, { k: 2 }));
  const streak = R.line([0, 0, 0, 0, 1, 0], HEX.gold, 4, { opacity: .9 });
  const halo = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), R.glass(HEX.ember, { core: .35, rim: 1.4 }));
  group.add(ph, streak, halo);
  // Pulse trace on a panel behind the chip.
  const PZ = -S - 90, PY = 120, PW = 2 * S;
  group.add(R.line([-PW / 2, PY, PZ, PW / 2, PY, PZ], HEX.ice, 1.2, { opacity: .35 }));
  const trace = R.line(new Array(3 * 160).fill(0), HEX.ember, 3.4);
  group.add(trace);
  const HITS = [[-80, -S * .82 + 4 * PITCH], [120, -S * .82 + 6 * PITCH], [-200, -S * .82 + 2 * PITCH], [60, -S * .82 + 8 * PITCH]];
  const st = { t: 0, ft: 99, auto: false, next: 1.2, n: 0, hit: HITS[0], hist: new Float32Array(160) };
  const rig = {
    group,
    anchors: { wire: new THREE.Vector3(X1, 10, -S * .82 + PITCH * 9), photon: new THREE.Vector3(), trace: new THREE.Vector3(PW / 2, PY + 40, PZ),
      hot: new THREE.Vector3() },
    fire() { st.frozen = false; st.ft = 0; st.hit = HITS[st.n++ % HITS.length]; },
    auto(on) { st.frozen = false; st.auto = on; st.next = st.t + .6; },
    // Instant end state for screenshots: a photon just landed (hot spot at its widest, a pulse on the trace).
    still() { st.frozen = true; st.auto = false; st.ft = .95; st.hit = HITS[0]; st.hist.fill(0); for (let i = 120; i < 140; i++) st.hist[i] = Math.exp(-(i - 124) / 6) * (i >= 124 ? 1 : (i - 119) / 5); },
    tick(dt) {
      st.t += dt;
      wireU.uTime.value = st.t;
      if (st.auto && st.t > st.next) { rig.fire(); st.next = st.t + 3.2; }
      if (!st.frozen) st.ft += dt;
      const fall = .7, f = st.ft, [hx, hz] = st.hit;
      // Fall from above, then the hot spot grows and heals.
      if (f < fall) {
        const u = f / fall, y = 420 * (1 - u * u);
        ph.position.set(hx, y + 6, hz); R.k(ph, 1); R.k(streak, 1);
        R.setLine(streak, [hx, y + 6, hz, hx, y + 140, hz]);
      } else { R.k(ph, 0); R.k(streak, 0); }
      const g = f - fall, rad = g > 0 && g < 1.8 ? 62 * Math.sin(Math.min(1, g / .25) * Math.PI / 2) * (1 - Math.max(0, (g - .6) / 1.2)) : 0;
      wireU.uHit.value.set(hx, 0, hz); wireU.uR.value = rad;
      halo.position.set(hx, 6, hz); halo.scale.setScalar(Math.max(.001, rad)); R.k(halo, rad > 1 ? .9 : 0);
      // The trace scrolls left; the pulse is a fast rise then an exponential tail.
      const v = g > 0 && g < 1.4 ? Math.exp(-g / .22) * Math.min(1, g / .03) : 0;
      if (!st.frozen) { st.hist.copyWithin(0, 1); st.hist[159] = v; }
      const p = [];
      for (let i = 0; i < 160; i++) p.push(-PW / 2 + i / 159 * PW, PY + st.hist[i] * 150, PZ);
      R.setLine(trace, p);
      rig.anchors.hot.set(hx + 70, 30, hz);
    },
  };
  return rig;
}
