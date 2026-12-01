import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

// Radial chromatic split + zoom blur + vignette; driven by uAmt (0 = pass-through).
const WarpShader = {
  uniforms: { tDiffuse: { value: null }, uAmt: { value: 0 }, uFlash: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uAmt; uniform float uFlash; varying vec2 vUv;
    void main(){
      vec2 d = vUv - .5; float r = length(d);
      vec3 acc = vec3(0.);
      for (int i = 0; i < 8; i++) {
        float k = 1. - float(i) * .018 * uAmt;
        acc.r += texture2D(tDiffuse, .5 + d * (k - .010 * uAmt * r)).r;
        acc.g += texture2D(tDiffuse, .5 + d * k).g;
        acc.b += texture2D(tDiffuse, .5 + d * (k + .010 * uAmt * r)).b;
      }
      vec3 c = acc / 8.;
      c *= 1. - .35 * uAmt * smoothstep(.2, .8, r);
      c += vec3(.75, .88, 1.) * uFlash;
      gl_FragColor = vec4(c, 1.);
    }`,
};

const BG_FRAG = `uniform vec3 uA; uniform vec3 uB; uniform vec2 uRes; uniform float uT; varying vec2 vUv;
  float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main(){
    vec2 p = (vUv - vec2(.5, .56)) * vec2(uRes.x / uRes.y, 1.);
    float g = smoothstep(1.05, 0., length(p));
    vec3 c = mix(uB, uA, g * g);
    c += (h(gl_FragCoord.xy + uT) - .5) / 255.;   // dither against projector banding
    gl_FragColor = vec4(c, 1.);
  }`;

export function createWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 200);
  const CAM_Z = 16;
  camera.position.set(0, 0, CAM_Z);

  // Full-screen background quad (drawn first, ignores the camera).
  const bgMat = new THREE.ShaderMaterial({
    uniforms: { uA: { value: new THREE.Color('#12324a') }, uB: { value: new THREE.Color('#030a12') }, uRes: { value: new THREE.Vector2(1, 1) }, uT: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 1., 1.); }',
    fragmentShader: BG_FRAG, depthWrite: false, depthTest: false,
  });
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bgMat);
  bg.frustumCulled = false; bg.renderOrder = -10;
  scene.add(bg);

  // Everything placed in "stage pixels": x right, y up, origin at stage centre.
  const stage = new THREE.Group();
  scene.add(stage);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.95, 0.55, 0.28);
  composer.addPass(bloom);
  const warp = new ShaderPass(WarpShader);
  warp.enabled = false;
  composer.addPass(warp);
  composer.addPass(new OutputPass());

  const world = {
    THREE, renderer, scene, camera, stage, composer, bloom, warp, CAM_Z,
    k: 1, scale: 1, quality: 'high', autoQuality: true, tickers: new Set(), time: 0,
    setWarp(a, flash = 0) { warp.uniforms.uAmt.value = a; warp.uniforms.uFlash.value = flash; warp.enabled = a > 0.001 || flash > 0.001; },
    // Stage px (DOM, y down) -> screen px of the window, for a point in the stage group.
    project(v3) {
      const v = v3.clone().applyMatrix4(stage.matrixWorld).project(camera);
      return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight };
    },
    // Window px -> stage px (accounts for the CSS scale of #stage).
    toStage(x, y) { return { x: (x - innerWidth / 2) / world.scale + 960, y: (y - innerHeight / 2) / world.scale + 540 }; },
    resize,
  };

  function resize() {
    const w = innerWidth, h = innerHeight;
    const cap = { high: 1.5, mid: 1, low: .75 }[world.quality] ?? 1;
    const pr = Math.min(devicePixelRatio || 1, cap, 2400 / w);
    renderer.setPixelRatio(pr);
    renderer.setSize(w, h, false);
    composer.setPixelRatio(pr);
    composer.setSize(w, h);
    bloom.resolution.set(w * pr / 2, h * pr / 2);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    bgMat.uniforms.uRes.value.set(w, h);
    world.scale = Math.min(w / 1920, h / 1080);
    const unitsPerPx = 2 * CAM_Z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / h;
    world.k = unitsPerPx * world.scale;      // stage px -> world units at z = 0
    stage.scale.setScalar(world.k);
    world.pixelRatio = pr;
    world.tickers.forEach((t) => t.resize && t.resize());
  }
  addEventListener('resize', resize);
  resize();

  // Quality tiers: high (bloom, pixel ratio up to 1.5, all particles), mid (bloom, 1.0, 70 %), low (no bloom, 0.75, 45 %).
  // Auto mode steps down one tier after about 3 s of frames slower than 32 fps.
  let last = performance.now(), slow = 0;
  world.fps = 60;
  renderer.setAnimationLoop((now) => {
    const raw = (now - last) / 1000, dt = Math.min(0.05, raw);
    last = now;
    if (raw > 0) world.fps += (Math.min(240, 1 / raw) - world.fps) * .05;
    world.time += dt;
    bgLerp(dt);
    bgMat.uniforms.uT.value = world.time;
    world.tickers.forEach((t) => t.tick && t.tick(dt, world.time));
    composer.render(dt);
    if (world.autoQuality && world.quality !== 'low') {
      slow = dt > 1 / 32 ? slow + dt : Math.max(0, slow - dt);
      if (slow > 3) { slow = 0; const q = world.quality === 'high' ? 'mid' : 'low'; world.setQuality(q); world.onAutoLow && world.onAutoLow(q); }
    }
  });

  world.setQuality = (q) => {
    world.quality = q;
    bloom.enabled = q !== 'low';
    resize();
    world.tickers.forEach((t) => t.quality && t.quality(q));
  };
  // Background tint: each station of the descent sets its own centre/edge colours and the field eases toward them.
  // Lit-room mode darkens whatever tint is current (factors are linear-light), so text keeps its contrast.
  const tint = { a: new THREE.Color('#12324a'), b: new THREE.Color('#030a12') }, goal = { a: tint.a.clone(), b: tint.b.clone() };
  let bright = false;
  const applyBg = () => {
    bgMat.uniforms.uA.value.copy(tint.a).multiplyScalar(bright ? .3 : 1);
    bgMat.uniforms.uB.value.copy(tint.b).multiplyScalar(bright ? .22 : 1);
  };
  function bgLerp(dt) {
    const gap = Math.abs(tint.a.r - goal.a.r) + Math.abs(tint.a.g - goal.a.g) + Math.abs(tint.a.b - goal.a.b)
      + Math.abs(tint.b.r - goal.b.r) + Math.abs(tint.b.g - goal.b.g) + Math.abs(tint.b.b - goal.b.b);
    if (!gap) return;
    if (gap < 1e-4) { tint.a.copy(goal.a); tint.b.copy(goal.b); } else { const k = 1 - Math.exp(-dt * 1.6); tint.a.lerp(goal.a, k); tint.b.lerp(goal.b, k); }
    applyBg();
  }
  world.setTint = (a, b, instant) => {
    goal.a.set(a); goal.b.set(b);
    if (instant) { tint.a.copy(goal.a); tint.b.copy(goal.b); applyBg(); }
  };
  world.setBright = (on) => { bright = on; applyBg(); };
  return world;
}
