// c01-wall: a glass wall on a floor grid. Step 0 a gold ball rolls in and bounces back; step 1 a wave sheet runs in,
// decays inside the wall and leaves a smaller wave behind it; step 2 lights the region behind the wall.
export default function barrier(R) {
  const { THREE, HEX } = R;
  const group = new THREE.Group();
  const W = 860, D = 300, WALL = 70, H = 230, Y0 = 115, X0 = -WALL / 2, X1 = WALL / 2, KAP = Math.log(4) / WALL;
  group.rotation.set(.36, -.46, 0);

  const fl = [];
  for (let x = -W / 2; x <= W / 2 + 1; x += 43) fl.push(x, 0, -D / 2, x, 0, D / 2);
  for (let z = -D / 2; z <= D / 2 + 1; z += 50) fl.push(-W / 2, 0, z, W / 2, 0, z);
  group.add(R.segs(fl, HEX.ice, 1.2, { opacity: .22 }));

  const wg = new THREE.BoxGeometry(WALL, H, D);
  const wall = new THREE.Mesh(wg, R.glass(HEX.gold, { core: .07, rim: .55, scan: .25 }));
  wall.position.y = H / 2;
  wall.add(R.edges(wg, HEX.gold, 2.6));
  group.add(wall);

  // Energy level of the incoming particle: a dashed line along the floor at the wave's mean height.
  group.add(R.line([-W / 2, Y0, D / 2, W / 2, Y0, D / 2], HEX.frost, 1.6, { opacity: .45, dash: 10, gap: 10 }));

  const ball = new THREE.Mesh(new THREE.SphereGeometry(26, 48, 32), R.metal(HEX.gold, { rough: .22 }));
  ball.position.set(-360, 26, 0);
  group.add(ball);

  // Wave sheet: a plane in x-z displaced in the vertex shader. Before the wall: a running wave; inside: decays as
  // e^(-kappa x) without oscillating in x; behind: the same wave, smaller. uFront = how far the wave has arrived.
  const sg = new THREE.PlaneGeometry(W, D * .8, 300, 24);
  sg.rotateX(-Math.PI / 2);
  const U = { uTime: { value: 0 }, uFade: { value: 1 }, uFront: { value: W }, uGlow: { value: 0 }, uC: { value: R.col(HEX.frost) } };
  const sheet = new THREE.Mesh(sg, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `uniform float uTime, uFront; varying float vA; varying vec2 vP; varying float vY;
      void main(){
        vec3 p = position; float x = p.x, ph = 3.2 * uTime, a, y;
        if (x < ${X0.toFixed(1)}) { a = 1.; y = cos(.05 * (x - ${X0.toFixed(1)}) - ph); }
        else if (x < ${X1.toFixed(1)}) { a = exp(-${KAP.toFixed(5)} * (x - ${X0.toFixed(1)})); y = a * cos(-ph); }
        else { a = .25; y = .25 * cos(.05 * (x - ${X1.toFixed(1)}) - ph); }
        float env = exp(-pow(p.z / ${(D * .27).toFixed(1)}, 2.)), on = smoothstep(uFront, uFront - 120., x);
        p.y = ${Y0.toFixed(1)} + y * 46. * env * on;
        vA = a * env * on; vP = p.xz; vY = y;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
      }`,
    fragmentShader: `uniform vec3 uC; uniform float uFade, uGlow; varying float vA; varying vec2 vP; varying float vY;
      void main(){
        float l = 1. - smoothstep(0., .14, abs(fract(vP.y / 22.) - .5) * 2. - .86);
        float c = .16 + .7 * l + .25 * max(vY, 0.);
        float behind = smoothstep(${X1.toFixed(1)}, ${(X1 + 30).toFixed(1)}, vP.x) * uGlow;
        gl_FragColor = vec4(uC * vA * c * uFade * (1. + behind * 2.2), 1.);
      }`,
  }));
  group.add(sheet);

  // Glow on the floor behind the wall (step 2): where the particle can be found.
  const halo = new THREE.Mesh(new THREE.CircleGeometry(150, 64), R.glass(HEX.ice, { core: .18, rim: 0 }));
  halo.rotation.x = -Math.PI / 2; halo.position.set(250, 1, 0);
  halo.material.side = THREE.DoubleSide;
  group.add(halo);

  const st = { s: 0, front: W, ph: 0 };
  const rig = {
    group,
    anchors: { wall: new THREE.Vector3(0, H + 34, -D / 2), behind: new THREE.Vector3(250, Y0 + 70, D / 2), ball: new THREE.Vector3(-360, 70, D / 2),
      front: new THREE.Vector3(-330, Y0 + 70, D / 2) },
    set(s, o = {}) {
      st.s = s;
      R.k(ball, s === 0 ? 1 : 0);
      R.k(sheet, s >= 1 ? 1 : 0);
      R.k(halo, s >= 2 ? 1 : 0);
      if (s >= 1 && !(o.instant || o.dir < 0) && st.front >= W / 2 + 120 && o.replay !== false) st.front = -W / 2;
      if (s >= 1 && (o.instant || o.dir < 0)) st.front = W / 2 + 200;
      U.uGlow.value = s >= 2 ? 1 : 0;
    },
    tick(dt, t) {
      U.uTime.value = t;
      if (st.front < W / 2 + 200) st.front += dt * 520;
      U.uFront.value = st.front - W / 2 + W / 2;
      if (st.s === 0) {
        // Rolls in, bounces off the wall face, rolls back: a smoothed triangle wave, period 3.4 s.
        st.ph = (st.ph + dt / 3.4) % 1;
        const u = st.ph < .5 ? st.ph * 2 : 2 - st.ph * 2, e = u * u * (3 - 2 * u), x = -380 + (X0 - 26 - -380) * e;
        ball.rotation.z = -(x + 380) / 26;
        ball.position.x = x;
      }
    },
  };
  rig.set(0);
  return rig;
}
