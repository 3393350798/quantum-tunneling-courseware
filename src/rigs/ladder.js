// c04-ladder: two wells side by side. Left: an LC circuit, a parabola with equally spaced levels. Right: a Josephson
// circuit, a cosine well whose levels get closer going up. drive(on) shines microwaves tuned to the 0→1 gap on both.
// The level populations come from the real multi-level drive equation (rotating frame, rotating-wave approximation):
//   i dc_n/dt = Δ_n c_n + (Ω/2)(√n c_{n−1} + √(n+1) c_{n+1}),  Δ_n = 0 (LC),  Δ_n = α n(n−1)/2 (Josephson).
// α / Ω = −12 (transmon-like: α ≈ −0.25 GHz, Ω ≈ 0.02 GHz), slowed down so one 0→1 transfer takes about 3 s.
const NL = 9, OM = 2.1, AL = -12 * OM;
function evolve(c, delta, dt) {         // RK4 on complex amplitudes [re, im] × NL
  const f = (y) => {
    const d = new Float64Array(2 * NL);
    for (let n = 0; n < NL; n++) {
      let re = delta[n] * y[2 * n], im = delta[n] * y[2 * n + 1];
      if (n > 0) { const k = OM / 2 * Math.sqrt(n); re += k * y[2 * n - 2]; im += k * y[2 * n - 1]; }
      if (n < NL - 1) { const k = OM / 2 * Math.sqrt(n + 1); re += k * y[2 * n + 2]; im += k * y[2 * n + 3]; }
      d[2 * n] = im; d[2 * n + 1] = -re;    // dc/dt = −i H c
    }
    return d;
  };
  const add = (a, b, h) => a.map((v, i) => v + b[i] * h);
  const k1 = f(c), k2 = f(add(c, k1, dt / 2)), k3 = f(add(c, k2, dt / 2)), k4 = f(add(c, k3, dt));
  for (let i = 0; i < c.length; i++) c[i] += dt / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
}

export default function ladder(R) {
  const { THREE, HEX } = R;
  const group = new THREE.Group();
  group.rotation.set(.3, 0, 0);
  const WX = 270, WY = 400, D = 170, GAPX = 340;
  const wells = [
    { x: -GAPX, U: (x) => x * x, E: (n) => .09 + n * .118 },
    { x: GAPX, U: (x) => (1 - Math.cos(2.2 * x)) / (1 - Math.cos(2.2)), E: (n) => .09 + n * .118 - n * (n - 1) / 2 * .0135 },
  ];
  const surfM = R.metal(HEX.brass, { rough: .38, metal: .9, env: 1.3, emissive: '#1b1206' });
  surfM.side = THREE.DoubleSide;
  wells.forEach((w, k) => {
    const g = new THREE.Group();
    g.position.x = w.x;
    const n = 120, geo = new THREE.PlaneGeometry(1, 1, n, 6), p = geo.attributes.position;
    for (let j = 0; j <= 6; j++) for (let i = 0; i <= n; i++) { const x = -1.08 + 2.16 * i / n; p.setXYZ(j * (n + 1) + i, x * WX, w.U(x) * WY, (j / 6 - .5) * D); }
    geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo, surfM));
    const prof = [];
    for (let i = 0; i <= n; i++) { const x = -1.08 + 2.16 * i / n; prof.push(x * WX, w.U(x) * WY + 1, D / 2); }
    g.add(R.line(prof, HEX.gold, 2.6));
    // Levels: n-th bar spans the well at height E_n. Each bar has its own material so it can glow by population.
    w.bars = [];
    for (let m = 0; m < 7; m++) {
      const E = w.E(m);
      if (E > 1) break;
      let x1 = 0;
      for (let i = 0; i < 400; i++) { const x = i / 400 * 1.08; if (w.U(x) >= E) { x1 = x; break; } }
      const bar = R.line([-x1 * WX, E * WY, D / 2 + 1, x1 * WX, E * WY, D / 2 + 1], HEX.ice, 3);
      const sheet = new THREE.Mesh(new THREE.PlaneGeometry(2 * x1 * WX, D), R.glass(HEX.ice, { core: .5, rim: 0 }));
      sheet.rotation.x = -Math.PI / 2; sheet.position.y = E * WY; sheet.material.side = THREE.DoubleSide;
      g.add(bar, sheet);
      w.bars.push({ bar, sheet, E, x1 });
    }
    const ball = new THREE.Mesh(new THREE.SphereGeometry(17, 40, 28), R.metal(HEX.frost, { rough: .12, emissive: '#2a5f78', ei: .7 }));
    g.add(ball);
    w.ball = ball;
    // Microwave ribbon from above.
    const U = { uTime: { value: 0 }, uFade: { value: 1 }, uC: { value: R.col(HEX.ice) } };
    const mw = new THREE.Mesh(new THREE.PlaneGeometry(1, 260, 1, 160), new THREE.ShaderMaterial({
      uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: 'uniform float uTime; varying float vY; void main(){ vec3 p = position; vY = p.y; p.x += sin(p.y * .07 + uTime * 7.) * 16. + (p.x > 0. ? 2. : -2.); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }',
      fragmentShader: 'uniform vec3 uC; uniform float uFade; varying float vY; void main(){ float a = smoothstep(-130., -60., vY) * smoothstep(130., 80., vY); gl_FragColor = vec4(uC * a * 1.3 * uFade, 1.); }',
    }));
    mw.position.set(0, WY * 1.05 + 56, 0); w.mw = mw; w.mwU = U;
    g.add(mw);
    group.add(g);
    w.g = g;
    w.c = new Float64Array(2 * NL);
    w.delta = new Float64Array(NL).map((_, n) => (k ? AL * n * (n - 1) / 2 : 0));
  });
  const st = { on: false, t: 0, slow: 1 };
  const reset = () => wells.forEach((w) => { w.c.fill(0); w.c[0] = 1; });
  reset();
  const rig = {
    group,
    anchors: { lc: new THREE.Vector3(-GAPX, -60, D / 2), jj: new THREE.Vector3(GAPX, -60, D / 2), lcTop: new THREE.Vector3(-GAPX, WY + 50, 0), jjTop: new THREE.Vector3(GAPX, WY + 50, 0),
      j0: new THREE.Vector3(), j1: new THREE.Vector3(), j2: new THREE.Vector3() },
    drive(on) { st.on = on; st.t = 0; reset(); },
    // Populations for the page readout.
    pop: (k) => { const w = wells[k], p = []; for (let n = 0; n < NL; n++) p.push(w.c[2 * n] ** 2 + w.c[2 * n + 1] ** 2); return p; },
    tick(dt, t) {
      st.t += dt;
      wells.forEach((w, k) => {
        if (st.on) { const h = Math.min(dt, .05) * .5 / 6; for (let i = 0; i < 6; i++) evolve(w.c, w.delta, h); }
        // The LC wave packet climbs without limit; restart it before it reaches the top of the drawing.
        const p = rig.pop(k);
        const mean = p.reduce((a, v, n) => a + v * n, 0);
        if (k === 0 && mean > 4.6) reset();
        w.bars.forEach((b, n) => { const q = p[n] || 0; R.k(b.bar, .25 + .75 * Math.min(1, q * 1.6)); R.k(b.sheet, Math.min(1, q * 1.4) * .7); });
        const E = w.bars.reduce((a, b, n) => a + (p[n] || 0) * b.E, 0);
        w.ball.position.set(Math.sin(t * 4 + k) * 22, E * WY + 17, 0);
        R.k(w.mw, st.on ? 1 : 0); w.mwU.uTime.value = t;
      });
      const J = wells[1].bars;
      [0, 1, 2].forEach((n) => rig.anchors['j' + n].set(GAPX + J[n].x1 * WX + 30, J[n].E * WY, D / 2));
    },
  };
  return rig;
}
