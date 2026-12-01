import * as THREE from 'three';
import gsap from 'gsap';

// One persistent particle field. Every slide asks it to morph into a shape.
// Shapes are in stage px (x right, y up, z toward the camera).
const VERT = `
attribute vec3 aFrom; attribute vec4 aCFrom; attribute vec4 aCTo; attribute vec3 aSeed; attribute float aDelay;
uniform float uMix, uSpread, uSwirl, uTime, uDrift, uScale, uPR, uCamZ, uAlpha, uSize, uGain;
varying vec4 vCol;
float ease(float t){ return t < .5 ? 4.*t*t*t : 1. - pow(-2.*t + 2., 3.) / 2.; }
void main(){
  float t = clamp((uMix - aDelay * uSpread) / (1. - uSpread), 0., 1.);
  float e = ease(t);
  vec3 p = mix(aFrom, position, e);
  float s = sin(3.14159265 * e) * uSwirl;
  float ang = s * (.6 + aSeed.x * 1.2);
  float ca = cos(ang), sa = sin(ang);
  p.xy = mat2(ca, sa, -sa, ca) * p.xy * (1. + s * .25 * aSeed.y);
  p.z += s * (aSeed.z - .3) * 900.;
  p += vec3(sin(uTime * .5 + aSeed.x * 31.), cos(uTime * .43 + aSeed.y * 37.), sin(uTime * .31 + aSeed.z * 41.)) * uDrift * (.5 + aSeed.y);
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * mv;
  vCol = mix(aCFrom, aCTo, e);
  vCol.a *= uAlpha * uGain * (.78 + .22 * sin(uTime * 2.1 + aSeed.x * 53.));
  gl_PointSize = max(1., (.55 + aSeed.y * .9) * uSize * uScale * uPR * uCamZ / max(.5, -mv.z));
}`;

const FRAG = `
varying vec4 vCol;
void main(){
  float r = length(gl_PointCoord - .5);
  if (r > .5) discard;
  float a = smoothstep(.5, 0., r); a = a * a * .85 + smoothstep(.16, 0., r) * .55;
  gl_FragColor = vec4(vCol.rgb * a * vCol.a, 1.);
}`;

export function createParticles(world, N = 42000) {
  const F = (k) => new Float32Array(N * k);
  const from = F(3), to = F(3), cf = F(4), ct = F(4), seed = F(3), delay = F(1);
  for (let i = 0; i < N * 3; i++) seed[i] = Math.random();
  const geo = new THREE.BufferGeometry();
  const attr = (name, arr, k) => { const a = new THREE.BufferAttribute(arr, k); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(name, a); return a; };
  const A = { to: attr('position', to, 3), from: attr('aFrom', from, 3), cf: attr('aCFrom', cf, 4), ct: attr('aCTo', ct, 4), delay: attr('aDelay', delay, 1) };
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 3));

  const U = {
    uMix: { value: 1 }, uSpread: { value: .45 }, uSwirl: { value: 0 }, uTime: { value: 0 }, uDrift: { value: 6 },
    uScale: { value: 1 }, uPR: { value: 1 }, uCamZ: { value: world.CAM_Z }, uAlpha: { value: 1 }, uSize: { value: 2.4 }, uGain: { value: 1 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: U, vertexShader: VERT, fragmentShader: FRAG,
    transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  points.renderOrder = 5;
  world.stage.add(points);

  const st = { mix: 1, tween: null, shape: null };

  // Freeze the current (possibly mid-flight) state into aFrom so a new morph starts without a jump.
  function snapshot() {
    const m = st.mix, sp = U.uSpread.value, sw = U.uSwirl.value;
    for (let i = 0; i < N; i++) {
      let t = (m - delay[i] * sp) / (1 - sp); t = t < 0 ? 0 : t > 1 ? 1 : t;
      const e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const i3 = i * 3, i4 = i * 4;
      let x = from[i3] + (to[i3] - from[i3]) * e;
      let y = from[i3 + 1] + (to[i3 + 1] - from[i3 + 1]) * e;
      let z = from[i3 + 2] + (to[i3 + 2] - from[i3 + 2]) * e;
      if (sw) {
        const s = Math.sin(Math.PI * e) * sw, ang = s * (.6 + seed[i3] * 1.2);
        const ca = Math.cos(ang), sa = Math.sin(ang), sc = 1 + s * .25 * seed[i3 + 1];
        const nx = (ca * x - sa * y) * sc; y = (sa * x + ca * y) * sc; x = nx;
        z += s * (seed[i3 + 2] - .3) * 900;
      }
      from[i3] = x; from[i3 + 1] = y; from[i3 + 2] = z;
      for (let c = 0; c < 4; c++) cf[i4 + c] += (ct[i4 + c] - cf[i4 + c]) * e;
    }
  }

  function morph(shape, o = {}) {
    if (!shape) return null;
    // Same shape again: only bring the brightness back (a page may have dimmed it with o.alpha).
    if (shape === st.shape && !o.force) { gsap.to(U.uAlpha, { value: o.alpha ?? 1, duration: o.instant ? 0 : .9, overwrite: true }); return null; }
    if (st.tween) st.tween.kill();
    snapshot();
    to.set(shape.pos); ct.set(shape.col); delay.set(shape.delay);
    Object.values(A).forEach((a) => { a.needsUpdate = true; });
    st.shape = shape;
    U.uSpread.value = o.spread ?? shape.spread ?? .45;
    U.uSwirl.value = o.swirl ?? .5;
    const dur = o.dur ?? 2.4;
    gsap.to(U.uDrift, { value: shape.drift ?? 4, duration: dur, overwrite: true });
    gsap.to(U.uSize, { value: shape.size ?? 2.4, duration: dur, overwrite: true });
    gsap.to(U.uAlpha, { value: o.alpha ?? 1, duration: dur * .6, overwrite: true });
    if (o.instant) { st.mix = 1; U.uMix.value = 1; return null; }
    st.mix = 0; U.uMix.value = 0;
    st.tween = gsap.to(st, { mix: 1, duration: dur, ease: 'none', onUpdate: () => { U.uMix.value = st.mix; } });
    return st.tween;
  }

  const ps = {
    N, points, U, morph,
    get shape() { return st.shape; },
    fade: (alpha, dur = 1) => gsap.to(U.uAlpha, { value: alpha, duration: dur, overwrite: true }),
    tick: (dt, t) => { U.uTime.value = t; },
    resize: () => { U.uScale.value = world.scale; U.uPR.value = world.pixelRatio; },
    quality: (q) => geo.setDrawRange(0, q === 'high' ? N : q === 'mid' ? Math.floor(N * .7) : Math.floor(N * .45)),
    setGain: (g) => { U.uGain.value = g; },
  };
  world.tickers.add(ps);
  ps.resize();
  return ps;
}
