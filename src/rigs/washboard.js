// The tilted washboard U(δ) = −E_J(cos δ + s·δ), s = I/I_c, as a brass surface; the ball is the phase difference δ.
// Modes: 'drive' (c02-washboard: s from a slider, real damped dynamics with thermal kicks; once the ball escapes it
// keeps running, which is the voltage state), 'hop' and 'tunnel' (c03-escape: the two ways out, looped),
// 'levels' (c03-levels: quantised levels in the well, microwave lifts the ball one level, then it tunnels out).
const XS = 66, YS = 70, SPAN = 2.1 * Math.PI, NX = 220, NZ = 10, DEPTH = 210, BR = 21;
const U = (d, s) => -(Math.cos(d) + s * d);
export const barrierHeight = (s) => 2 * (Math.sqrt(1 - s * s) - s * Math.acos(s));

function root(f, a, b) { let fa = f(a); for (let i = 0; i < 50; i++) { const m = (a + b) / 2, fm = f(m); if ((fm > 0) === (fa > 0)) { a = m; fa = fm; } else b = m; } return (a + b) / 2; }

export default function washboard(R) {
  const { THREE, HEX } = R;
  const group = new THREE.Group();
  group.rotation.set(.42, -.32, 0);
  const world = new THREE.Group();
  group.add(world);

  // Surface over [c − SPAN, c + SPAN], rebuilt when s or the view centre c changes. Vertex x = δ·XS, y = U·YS.
  const geo = new THREE.PlaneGeometry(1, 1, NX, NZ);
  const pos = geo.attributes.position;
  const board = new THREE.Mesh(geo, R.metal(HEX.brass, { rough: .36, metal: .9, env: 1.4, emissive: '#1b1206' }));
  board.material.side = THREE.DoubleSide;
  const grid = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    uniforms: { uFade: { value: 1 }, uC: { value: R.col(HEX.gold) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vW; void main(){ vW = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 uC; uniform float uFade; varying vec2 vW;
      float ln(float v, float p, float w){ float d = abs(fract(v / p + .5) - .5) * p; return 1. - smoothstep(w * .5, w, d); }
      void main(){ float a = ln(vW.x, ${(XS * Math.PI / 4).toFixed(2)}, 2.2) * .35 + ln(vW.y, ${(DEPTH / 4).toFixed(2)}, 2.) * .2;
        float edge = smoothstep(${(DEPTH / 2 - 6).toFixed(1)}, ${(DEPTH / 2 - 1).toFixed(1)}, abs(vW.y));
        gl_FragColor = vec4(uC * (a + edge * .9) * uFade, 1.); }`,
  }));
  world.add(board, grid);

  const ball = new THREE.Mesh(new THREE.SphereGeometry(BR, 48, 32), R.metal(HEX.frost, { rough: .12, emissive: '#2a5f78', ei: .6 }));
  const ghost = new THREE.Mesh(new THREE.SphereGeometry(BR * 1.25, 32, 24), R.glass(HEX.frost, { core: .15, rim: 1.2 }));
  const trail = R.line([0, 0, 0, 1, 0, 0], HEX.ember, 3, { opacity: .9 });
  world.add(ball, ghost, trail);

  // Quantised levels: a glowing bar across the well (front and back line plus a faint sheet), three of them.
  const levels = [0, 1, 2].map((n) => {
    const g = new THREE.Group();
    g.add(R.line([0, 0, DEPTH / 2, 1, 0, DEPTH / 2], HEX.ice, n ? 2.4 : 3.2), R.line([0, 0, -DEPTH / 2, 1, 0, -DEPTH / 2], HEX.ice, 1.6, { opacity: .6 }));
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(1, DEPTH), R.glass(HEX.ice, { core: .16, rim: 0 }));
    sh.rotation.x = -Math.PI / 2; sh.material.side = THREE.DoubleSide;
    g.add(sh);
    world.add(g);
    return g;
  });
  // Microwave: a travelling ripple on a ribbon that comes in from the upper left toward the well.
  const mwU = { uTime: { value: 0 }, uFade: { value: 1 }, uK: { value: .06 }, uC: { value: R.col(HEX.ice) } };
  const mw = new THREE.Mesh(new THREE.PlaneGeometry(420, 1, 260, 1), new THREE.ShaderMaterial({
    uniforms: mwU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `uniform float uTime, uK; varying float vX;
      void main(){ vec3 p = position; vX = p.x; p.y += sin(uK * p.x - uTime * 7.) * 22. + (p.y > 0. ? 2.5 : -2.5);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
    fragmentShader: `uniform vec3 uC; uniform float uFade; varying float vX;
      void main(){ float a = smoothstep(-210., -120., vX) * smoothstep(210., 150., vX); gl_FragColor = vec4(uC * a * 1.4 * uFade, 1.); }`,
  }));
  group.add(mw);

  const st = { mode: 'drive', s: .3, c: 0, d: 0, v: 0, run: false, t: 0, kT: .03, built: null, lv: [], lift: 0, phase: 0, mwOn: 0, mwOk: false };
  const dmin = (s) => Math.asin(Math.min(1, s)), dmax = (s) => Math.PI - Math.asin(Math.min(1, s));
  const y = (d) => U(d, st.s) * YS;

  function build() {
    const key = st.s.toFixed(4) + '|' + st.c.toFixed(3);
    if (st.built === key) return;
    st.built = key;
    // The steeper the board, the less of it is drawn, so its ends stay off the text and the page number.
    const sp = SPAN * (1 - .3 * Math.min(st.s, 1));
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
      const k = j * (NX + 1) + i, d = st.c - sp + 2 * sp * i / NX;
      pos.setXYZ(k, d * XS, y(d), (j / NZ - .5) * DEPTH);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
  }
  // Level energies: fractions of the barrier height above the bottom of the well (spacing shrinks upward).
  function placeLevels() {
    const s = st.s, a = dmin(s), b = dmax(s), lo = U(a, s), dU = barrierHeight(s);
    st.lv = [.2, .52, .78].map((f) => lo + f * dU);
    st.lv.forEach((E, n) => {
      const L = root((d) => U(d, s) - E, b - 2 * Math.PI, a), Rr = root((d) => U(d, s) - E, a, b);
      const g = levels[n], x0 = L * XS, x1 = Rr * XS, yy = E * YS;
      R.setLine(g.children[0], [x0, yy, DEPTH / 2, x1, yy, DEPTH / 2]);
      R.setLine(g.children[1], [x0, yy, -DEPTH / 2, x1, yy, -DEPTH / 2]);
      g.children[2].scale.x = x1 - x0; g.children[2].position.set((x0 + x1) / 2, yy, 0);
    });
  }
  const putBall = (d, E) => { ball.position.set(d * XS, (E ?? U(d, st.s)) * YS + BR, 0); };

  const rig = {
    group,
    anchors: { ball: new THREE.Vector3(), top: new THREE.Vector3(), out: new THREE.Vector3(), lv0: new THREE.Vector3(), lv1: new THREE.Vector3(), mw: new THREE.Vector3(-300, 150, 0) },
    get running() { return st.run; },
    get s() { return st.s; },
    // Mean voltage readout for the page: the ball's speed while it runs (arbitrary units, 0 when trapped).
    get v() { return st.run ? Math.abs(st.v) : 0; },
    setS(s) { st.s = Math.max(0, Math.min(1.08, s)); if (st.mode === 'levels') placeLevels(); },
    reset() { st.run = false; st.d = dmin(Math.min(st.s, .99)); st.v = 0; st.c = Math.PI / 2; },
    mode(m, o = {}) {
      st.mode = m; st.t = 0; st.lift = 0; st.mwOn = o.mw ? 1 : 0; st.mwOk = !!o.ok;
      if (o.s !== undefined) st.s = o.s;
      rig.reset();
      R.k(ghost, 0); R.k(trail, 0);
      levels.forEach((g) => R.k(g, m === 'levels' ? 1 : 0));
      R.k(mw, m === 'levels' && o.mw ? 1 : 0);
      mwU.uK.value = o.ok ? .06 : .028;
      if (m === 'levels') placeLevels();
      ball.material.color.set(HEX.frost);
    },
    tick(dt) {
      st.t += dt;
      const s = st.s;
      if (st.mode === 'drive') {
        // δ'' = s − sin δ − γ δ' (+ thermal kicks while trapped). γ = 0.25: the running state lasts down to s ≈ 0.32.
        if (!st.run) {
          const dU = s < 1 ? barrierHeight(s) : 0;
          if (s >= 1 || Math.random() < dt * 1.2 * Math.exp(-dU / st.kT)) { st.run = true; st.v = Math.max(st.v, .6); }
        }
        // Time runs slower while the ball runs: about two wells a second instead of six, which would strobe.
        const h = dt / 8 * (st.run ? 3.5 : 9);
        for (let k = 0; k < 8; k++) {
          const a = s - Math.sin(st.d) - (st.run ? .25 : 2.2) * st.v;
          st.v += a * h; st.d += st.v * h;
        }
        if (!st.run) st.d += (dmin(Math.min(s, .999)) - st.d) * Math.min(1, dt * 3);
        if (st.run && s < .3 && st.v < .3) { st.run = false; }
        const tc = st.run ? st.d + .4 : Math.PI / 2;
        st.c += (tc - st.c) * Math.min(1, dt * (st.run ? 8 : 2));
        putBall(st.d + (st.run ? 0 : Math.sin(st.t * 9) * .035));
      } else if (st.mode === 'hop' || st.mode === 'tunnel') {
        // A 4 s loop: wait in the well, get out (over the top, or through at a fixed height), roll into the next well.
        const P = 4.2, u = (st.t % P) / P, a = dmin(s), b = dmax(s), lo = U(a, s), dU = barrierHeight(s);
        st.c = a + Math.PI * .9;
        if (st.mode === 'hop') {
          R.k(trail, 0); R.k(ghost, 0);
          const shake = u < .35 ? Math.sin(st.t * 22) * .09 * (u / .35) : 0;
          if (u < .35) putBall(a + shake);
          else if (u < .7) {
            const w = (u - .35) / .35, e = w * w * (3 - 2 * w), d = a + 2 * Math.PI * e;
            putBall(d, U(d, s) + .12 * dU * Math.sin(Math.PI * e));
            ball.material.color.set(HEX.ember);
          } else { putBall(a + 2 * Math.PI); }
          if (u < .35 || u >= .7) ball.material.color.lerp(R.col(HEX.frost), .08);
        } else {
          const E = lo + .32 * dU, L = root((d) => U(d, s) - E, a, b), Rr = root((d) => U(d, s) - E, b, b + Math.PI);
          if (u < .3) { R.k(ghost, 0); putBall(a + (L - a) * Math.sin(u / .3 * Math.PI / 2), U(a, s) + (E - U(a, s)) * Math.sin(u / .3 * Math.PI / 2)); R.k(ball, 1); }
          else if (u < .62) {
            const w = (u - .3) / .32, d = L + (Rr - L) * w;
            ball.position.set(d * XS, E * YS + BR, 0); ghost.position.copy(ball.position);
            R.k(ball, .25); R.k(ghost, 1);
            R.k(trail, .8); R.setLine(trail, [L * XS, E * YS + BR, 0, d * XS, E * YS + BR, 0]);
            trail.material.color.set(HEX.ice);
          } else {
            const w = (u - .62) / .38, d = Rr + (a + 2 * Math.PI - Rr) * (1 - (1 - w) * (1 - w));
            R.k(ball, 1); R.k(ghost, 0); R.k(trail, Math.max(0, .8 - w * 2)); putBall(d);
          }
        }
      } else if (st.mode === 'levels') {
        const a = dmin(s), b = dmax(s);
        st.c = a + Math.PI * .7;
        mwU.uTime.value = st.t;
        // With the right frequency the ball is lifted to level 1 (1 s), waits, then tunnels out and rolls on; loop 5 s.
        const P = 5.2, u = st.mwOk ? (st.t % P) / P : 0, E0 = st.lv[0], E1 = st.lv[1];
        const lift = st.mwOk ? Math.min(1, Math.max(0, (u - .12) / .18)) : 0, E = E0 + (E1 - E0) * (lift * lift * (3 - 2 * lift));
        const L = root((d) => U(d, s) - E, b - 2 * Math.PI, a), Rr = root((d) => U(d, s) - E, a, b), mid = (L + Rr) / 2;
        levels.forEach((g, n) => R.k(g, n === 0 ? 1 : n === 1 ? (st.mwOk ? .55 + .45 * lift : .55) : .4));
        if (!st.mwOk || u < .55) { R.k(ball, 1); R.k(ghost, 0); R.k(trail, 0); putBall(mid + Math.sin(st.t * 5) * (Rr - L) * .32, E); }
        else {
          const EE = E1, Lb = root((d) => U(d, s) - EE, a, b), Ro = root((d) => U(d, s) - EE, b, b + Math.PI);
          if (u < .72) { const w = (u - .55) / .17, d = Lb + (Ro - Lb) * w; ball.position.set(d * XS, EE * YS + BR, 0); ghost.position.copy(ball.position); R.k(ball, .25); R.k(ghost, 1); R.k(trail, .8); trail.material.color.set(HEX.ice); R.setLine(trail, [Lb * XS, EE * YS + BR, 0, d * XS, EE * YS + BR, 0]); }
          else { const w = (u - .72) / .28, d = Ro + (a + 2 * Math.PI - Ro) * (1 - (1 - w) * (1 - w)); R.k(ball, 1 - Math.max(0, w - .8) * 5); R.k(ghost, 0); R.k(trail, Math.max(0, .8 - w * 2)); putBall(d); }
        }
        // Labels at opposite ends of the two levels: the gap between them is far smaller than a label.
        rig.anchors.lv0.set(root((d) => U(d, s) - E0, a, b) * XS + 16, E0 * YS, DEPTH / 2);
        rig.anchors.lv1.set(root((d) => U(d, s) - E1, b - 2 * Math.PI, a) * XS - 16, E1 * YS, DEPTH / 2);
      }
      build();
      world.position.set(-st.c * XS, -U(st.c, s) * YS, 0);
      const a = dmin(Math.min(s, .999)), b = dmax(Math.min(s, .999));
      rig.anchors.ball.copy(ball.position).add(new THREE.Vector3(0, BR + 18, 0)).add(world.position);
      rig.anchors.top.set(b * XS, U(b, s) * YS + 40, DEPTH / 2).add(world.position);
      rig.anchors.out.set((a + 2 * Math.PI) * XS, U(a + 2 * Math.PI, s) * YS + 60, DEPTH / 2).add(world.position);
      if (st.mode === 'levels') { rig.anchors.lv0.add(world.position); rig.anchors.lv1.add(world.position); }
    },
  };
  mw.position.set(-330, 190, 0); mw.rotation.z = -.32;
  rig.mode('drive');
  return rig;
}
