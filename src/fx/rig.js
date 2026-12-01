// 3D rigs: real meshes (lit metal, glass shells, glowing lines) that sit in the same stage-px space as the particles.
// A rig module exports `(R) => ({ group, tick, anchors, ... })`; pages call ctx.fx.rig(key) to get the live rig, then
// rig.show({ at, scale }) / rig.hide() and the rig's own methods. Labels in the page html with data-anchor="name"
// follow rig.anchors[name] (a Vector3 in the rig's local space) every frame; a .rig-hit element turns drag into rotation.
import * as THREE from 'three';
import gsap from 'gsap';
import { Line2 } from 'three/examples/jsm/lines/Line2.js';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

export const HEX = { gold: '#f3c77e', brass: '#a77a3e', frost: '#d2f3ff', ice: '#78c6ea', ember: '#ff8a5c', green: '#74e8b8', ink: '#eef4f8' };

// Shared building blocks handed to every rig factory.
function kit(world) {
  const lineMats = new Set();
  const R = {
    THREE, gsap, world, HEX,
    col: (h) => new THREE.Color(h),
    // Fresnel shell: faint core, bright rim, additive (never hides what is behind it). o.scan adds moving scan lines.
    glass(color, o = {}) {
      return new THREE.ShaderMaterial({
        uniforms: { uC: { value: new THREE.Color(color) }, uFade: { value: 1 }, uCore: { value: o.core ?? .05 }, uRim: { value: o.rim ?? .9 },
          uPow: { value: o.pow ?? 2.4 }, uTime: { value: 0 }, uScan: { value: o.scan ?? 0 } },
        vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vP;
          void main(){ vec4 lp = vec4(position, 1.);
            #ifdef USE_INSTANCING
              lp = instanceMatrix * lp;
            #endif
            vec4 mv = modelViewMatrix * lp; vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vP = position;
            gl_Position = projectionMatrix * mv; }`,
        fragmentShader: `uniform vec3 uC; uniform float uFade, uCore, uRim, uPow, uTime, uScan; varying vec3 vN; varying vec3 vV; varying vec3 vP;
          void main(){ float f = pow(1. - abs(dot(normalize(vN), normalize(vV))), uPow);
            float a = uCore + uRim * f;
            if (uScan > 0.) a += uScan * .5 * smoothstep(.75, 1., sin(vP.y * .3 - uTime * 4.)) * (.3 + f);
            gl_FragColor = vec4(uC * a * uFade, 1.); }`,
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: o.side ?? THREE.FrontSide,
      });
    },
    // Physically based metal; reflections come from the room environment map.
    metal(color, o = {}) {
      return new THREE.MeshStandardMaterial({ color: new THREE.Color(color), metalness: o.metal ?? 1, roughness: o.rough ?? .3,
        emissive: new THREE.Color(o.emissive || '#000'), emissiveIntensity: (o.ei ?? 1) * .5, envMapIntensity: o.env ?? 1 });
    },
    // Unlit glow (blooms): for beams, electrons, the state arrow tip.
    glow(color, o = {}) {
      return new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(o.k ?? 1), transparent: true, opacity: o.opacity ?? 1,
        blending: o.add === false ? THREE.NormalBlending : THREE.AdditiveBlending, depthWrite: false });
    },
    // Screen-space thick line (width in stage px, so it scales with the window). pts: flat [x,y,z,...] or Vector3[].
    lineMat(color, w = 3, o = {}) {
      const m = new LineMaterial({ color: new THREE.Color(color).getHex(), linewidth: w, transparent: true, opacity: o.opacity ?? 1,
        dashed: !!o.dash, dashSize: o.dash || 1, gapSize: o.gap || o.dash || 1, depthWrite: false,
        blending: o.add === false ? THREE.NormalBlending : THREE.AdditiveBlending, worldUnits: false });
      m.userData.w = w;
      lineMats.add(m);
      fit(m);
      return m;
    },
    line(pts, color, w = 3, o = {}) {
      const g = new LineGeometry();
      g.setPositions(flat(pts));
      const l = new Line2(g, o.mat || R.lineMat(color, w, o));
      if (o.dash) l.computeLineDistances();
      return l;
    },
    segs(pts, color, w = 2, o = {}) {
      const g = new LineSegmentsGeometry();
      g.setPositions(flat(pts));
      return new LineSegments2(g, o.mat || R.lineMat(color, w, o));
    },
    edges(geo, color, w = 2, o = {}) {
      const g = new LineSegmentsGeometry().fromEdgesGeometry(new THREE.EdgesGeometry(geo, o.angle ?? 20));
      return new LineSegments2(g, R.lineMat(color, w, o));
    },
    // Part factor: fades every material under obj (shared materials too) by k, on top of the rig's own fade.
    k(obj, k) { obj.traverse((o) => { if (o.material) [].concat(o.material).forEach((m) => { m.userData.k = k; }); }); obj.visible = k > .002; },
    setLine(l, pts) { l.geometry.setPositions(flat(pts)); },
    circle(r, n = 96, f = (t) => [Math.cos(t) * r, Math.sin(t) * r, 0]) {
      const p = [];
      for (let i = 0; i <= n; i++) p.push(...f(i / n * Math.PI * 2));
      return p;
    },
  };
  function fit(m) { m.resolution.set(innerWidth, innerHeight); m.linewidth = m.userData.w * world.scale; }
  R.resize = () => lineMats.forEach(fit);
  return R;
}
// Reflection environment: dark floor, cool horizon, soft neutral ceiling, a warm key panel (upper left, in front), an
// ice-blue rim panel (right, behind) and a dim fill behind the camera. Deliberately dim: gold reads as gold, not white,
// and only the key-panel highlights cross the bloom threshold.
function studio() {
  const scene = new THREE.Scene();
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(20, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { uTop: { value: new THREE.Color('#c9d3da').multiplyScalar(.9) }, uMid: { value: new THREE.Color('#22394c').multiplyScalar(1.4) }, uBot: { value: new THREE.Color('#03080d') } },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 uTop, uMid, uBot; varying vec3 vD;
      void main(){ float y = normalize(vD).y;
        vec3 c = mix(uMid, uTop, smoothstep(.05, .85, y));
        gl_FragColor = vec4(mix(c, uBot, smoothstep(-.02, -.45, y)), 1.); }`,
  })));
  const panel = (w, h, hex, k, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); scene.add(m);
  };
  panel(9, 5, '#fff2dc', 2.6, -7, 9, 8);
  panel(4, 10, '#a9dcff', 1.6, 12, 2, -6);
  panel(14, 4, '#9fb4c4', .55, 0, 1, 14);
  return scene;
}
const flat = (pts) => (pts.length && typeof pts[0] === 'object' ? pts.flatMap((v) => [v.x, v.y, v.z]) : pts);

// Fade every material in a group: opacity (standard, basic, line) or uFade (shader) times the value each had at build,
// times the material's part factor userData.k (set with R.k(object, k) to fade one part of a rig on its own).
function fader(group) {
  const mats = new Set();
  group.traverse((o) => { if (o.material) [].concat(o.material).forEach((m) => mats.add(m)); });
  const list = [...mats].map((m) => ({ m, op: m.opacity ?? 1, tr: m.transparent, u: m.uniforms && m.uniforms.uFade }));
  return (f) => {
    group.visible = f > .002;
    list.forEach((e) => {
      const v = f * (e.m.userData.k ?? 1);
      if (e.u) e.u.value = v;
      else { e.m.opacity = e.op * v; const t = e.tr || v < .999; if (t !== e.m.transparent) { e.m.transparent = t; e.m.needsUpdate = true; } }
    });
  };
}

export function createRigs(world, defs) {
  const R = kit(world);
  let env = null, rt = null;
  const built = {}, shown = new Set(), v = new THREE.Vector3();
  const ensureEnv = () => {
    if (env) return;
    const pm = new THREE.PMREMGenerator(world.renderer);
    env = pm.fromScene(studio(), .02).texture;
    world.scene.environment = env;
    pm.dispose();
    const sun = new THREE.DirectionalLight('#fff4e0', .55);
    sun.position.set(-.4, 1, .8);
    const fill = new THREE.HemisphereLight('#bfe6ff', '#0a1a28', .25);
    world.scene.add(sun, fill);
  };

  function make(key) {
    if (built[key]) return built[key];
    if (!defs[key]) { console.warn('unknown rig ' + key); return null; }
    ensureEnv();
    const def = defs[key](R);
    const root = new THREE.Group(), user = new THREE.Group();
    root.add(user); user.add(def.group);
    root.visible = false; root.renderOrder = 8;
    world.stage.add(root);
    const setFade = fader(root);
    setFade(0);
    const st = { f: 0, tw: null, labels: [], hit: null, drag: null, base: { x: 0, y: 0 } };
    const rig = Object.assign(def, {
      key, root, user,
      // at: stage px of the rig origin (DOM coordinates, y down). scale: uniform. instant: no fade.
      show(o = {}) {
        const fresh = st.f < .05, P = o.at ? [o.at[0] - 960, 540 - o.at[1], o.z || 0] : null, S = o.scale ?? 1;
        if (st.tw) st.tw.kill();
        shown.add(rig);
        const dur = o.instant ? 0 : o.dur ?? 1.1;
        if (!dur || fresh) {
          if (P) root.position.set(...P);
          root.scale.setScalar(S);
        }
        if (!dur) { st.f = 1; setFade(1); user.position.set(0, 0, 0); user.rotation.set(0, 0, 0); } else {
          if (fresh && !o.still) { user.position.set(0, -30, -80); user.rotation.set(0, -.25, 0); }
          st.tw = gsap.timeline({ delay: o.delay || 0 })
            .to(st, { f: 1, duration: dur, ease: 'power2.out', onUpdate: () => setFade(st.f) }, 0)
            .to(user.position, { x: 0, y: 0, z: 0, duration: dur * 1.3, ease: 'power3.out' }, 0)
            .to(user.rotation, { x: 0, y: 0, duration: dur * 1.5, ease: 'power3.out' }, 0);
          if (!fresh) {
            if (P) st.tw.to(root.position, { x: P[0], y: P[1], z: P[2], duration: dur * 1.2, ease: 'power3.inOut' }, 0);
            st.tw.to(root.scale, { x: S, y: S, z: S, duration: dur * 1.2, ease: 'power3.inOut' }, 0);
          }
        }
        def.enter && def.enter(o);
        return rig;
      },
      hide(o = {}) {
        if (st.tw) st.tw.kill();
        unbind();
        rig.watcher = null;
        if (o.instant || st.f < .01) { st.f = 0; setFade(0); shown.delete(rig); return; }
        st.tw = gsap.to(st, { f: 0, duration: o.dur ?? .5, ease: 'power2.in', onUpdate: () => setFade(st.f), onComplete: () => shown.delete(rig) });
      },
      // Attach the page's anchored labels and drag area. Call from enter() after show().
      bind(el) {
        unbind();
        st.labels = [...el.querySelectorAll('[data-anchor]')].map((n) => ({ n, a: n.dataset.anchor }));
        const hit = el.querySelector('.rig-hit');
        if (hit && !hit.dataset.bound) {
          hit.dataset.bound = 1;
          hit.addEventListener('pointerdown', (e) => { gsap.killTweensOf(user.rotation); st.drag = { x: e.clientX, y: e.clientY, ry: user.rotation.y, rx: user.rotation.x, rig }; hit.setPointerCapture(e.pointerId); });
          hit.addEventListener('pointermove', (e) => {
            const d = st.drag; if (!d) return;
            if (Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) > 6) hit.dataset.dragged = 1;
            user.rotation.y = d.ry + (e.clientX - d.x) / world.scale * .006;
            user.rotation.x = Math.max(-.9, Math.min(.9, d.rx + (e.clientY - d.y) / world.scale * .004));
          });
          const up = () => { st.drag = null; };
          hit.addEventListener('pointerup', up); hit.addEventListener('pointercancel', up);
        }
        place();
      },
      fade: () => st.f,
      setFade,
      // fn(rig) runs every frame while the rig is shown (page readouts); cleared by hide().
      watch(fn) { rig.watcher = fn; },
    });
    function unbind() { st.labels = []; }
    function place() {
      if (!st.labels.length || !def.anchors) return;
      root.updateMatrixWorld();
      for (const l of st.labels) {
        const p = def.anchors[l.a];
        if (!p) continue;
        v.copy(p).applyMatrix4((def.anchorSpace || def.group).matrixWorld).project(world.camera);
        const s = world.toStage((v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight);
        l.n.style.left = s.x.toFixed(1) + 'px'; l.n.style.top = s.y.toFixed(1) + 'px';
      }
    }
    rig.place = place;
    Object.defineProperty(rig, 'visible', { get: () => st.f > .002 });
    built[key] = rig;
    return rig;
  }

  // The shared renderer has no tone mapping, so lit metal blows straight to white. While a rig is on screen the bloom
  // only takes real highlights, and a shoulder on the brightest channel (linear, before OutputPass) keeps the hue:
  // unchanged below .55, white is reached near 2 instead of 1.
  const B0 = { th: world.bloom.threshold, k: world.bloom.strength };
  const curve = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uF: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uF; varying vec2 vUv;
      void main(){
        vec4 c = texture2D(tDiffuse, vUv);
        float m = max(max(c.r, c.g), max(c.b, 1e-4)), e = max(m - .55, 0.);
        float n = .55 + e / (1. + e / .7);
        gl_FragColor = vec4(mix(c.rgb, c.rgb * (n / m), uF * step(.55, m)), c.a);
      }`,
  });
  world.composer.insertPass(curve, world.composer.passes.length - 1);
  world.tickers.add({
    tick(dt, t) {
      let f = 0;
      shown.forEach((r) => { f = Math.max(f, r.fade()); });
      world.bloom.threshold = B0.th + (.8 - B0.th) * f;
      world.bloom.strength = B0.k + (.55 - B0.k) * f;
      curve.uniforms.uF.value = f;
      curve.enabled = f > .002;
      shown.forEach((r) => {
        if (!r.visible) return;
        r.root.traverse((o) => { const u = o.material && o.material.uniforms; if (u && u.uTime) u.uTime.value = t; });
        r.tick && r.tick(dt, t);
        r.setFade(r.fade());
        r.watcher && r.watcher(r);
        r.place();
      });
    },
    resize: R.resize,
    quality: (q) => Object.values(built).forEach((r) => r.quality && r.quality(q)),
  });

  return {
    get: make,
    keys: () => Object.keys(defs),
    // Called by the deck whenever the page changes: the new page shows its own rig again if it wants it.
    leave() { [...shown].forEach((r) => r.hide()); },
    // Draw a rig once, unseen, with every part on. renderer.compile() is not enough: ANGLE finishes a program only at
    // its first real draw, which would otherwise freeze the page that first shows this rig for a second or two.
    warm(key) {
      const r = make(key);
      if (!r) return;
      const { renderer, scene, camera } = world, off = [];
      rt = rt || new THREE.WebGLRenderTarget(64, 36, { type: THREE.HalfFloatType });
      r.setFade(1);
      r.root.traverse((o) => { if (!o.visible) { off.push(o); o.visible = true; } });
      const was = renderer.getRenderTarget();
      renderer.setRenderTarget(rt);
      // Twice: a material fading in is a different program from the same material at full opacity.
      for (const f of [.5, 1]) { r.setFade(f); renderer.render(scene, camera); }
      renderer.setRenderTarget(was);
      off.forEach((o) => { o.visible = false; });
      r.setFade(r.fade());
    },
  };
}

// Stand-in for safe mode: every method exists and does nothing.
export const NO_RIG = new Proxy({}, { get: (t, k) => (k === 'visible' ? false : k === 'anchors' ? {} : () => NO_RIG) });
