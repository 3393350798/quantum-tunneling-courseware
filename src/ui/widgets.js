import gsap from 'gsap';
import * as THREE from 'three';

// Text resolves from noise glyphs, left to right. Busy-aware (→ completes it).
const LATIN = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&*+=<>/';
const CJK = '程工未来设计模型数据代码命令分支提交终端远程连接粒子压缩机零件装配';
export function decode(ctx, el, dur = 1.2) {
  const final = el.dataset.text || (el.dataset.text = el.textContent);
  const st = { p: 0 };
  const glyph = (c) => (/[一-鿿]/.test(c) ? CJK : LATIN);
  const tw = gsap.to(st, {
    p: 1, duration: dur, ease: 'power2.out',
    onUpdate() {
      const n = Math.floor(st.p * final.length);
      el.textContent = [...final].map((c, i) => (i < n || c === ' ' ? c : (g => g[Math.floor(Math.random() * g.length)])(glyph(c)))).join('');
    },
    onComplete() { el.textContent = final; ctx.busy.delete(h); },
  });
  const h = { finish() { tw.progress(1); } };
  ctx.busy.add(h);
  return h;
}

export function countUp(el, to, o = {}) {
  const st = { v: o.from ?? 0 };
  const fmt = o.fmt || ((v) => Math.round(v).toLocaleString('zh-CN'));
  if (o.instant) { el.textContent = fmt(to); return; }
  gsap.to(st, { v: to, duration: o.dur ?? 1.6, ease: 'power3.out', onUpdate: () => { el.textContent = fmt(st.v); } });
}

// A one-off spark burst at a stage DOM position (quiz answers, milestones).
export function burst(world, sx, sy, color = '#74e8b8', n = 900) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(n * 3), vel = new Float32Array(n * 3), sd = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, b = Math.acos(2 * Math.random() - 1), sp = 250 + Math.random() * 650;
    vel[i * 3] = Math.sin(b) * Math.cos(a) * sp; vel[i * 3 + 1] = Math.sin(b) * Math.sin(a) * sp + 160; vel[i * 3 + 2] = Math.cos(b) * sp * .6;
    sd[i] = Math.random();
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aVel', new THREE.BufferAttribute(vel, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(sd, 1));
  const c = new THREE.Color(color);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uC: { value: c }, uS: { value: world.scale * world.pixelRatio } },
    vertexShader: `attribute vec3 aVel; attribute float aSeed; uniform float uT; uniform float uS; varying float vA;
      void main(){ float t = uT * (.75 + aSeed * .5); vec3 p = position + aVel * (1. - exp(-t * 2.6)) / 2.6 - vec3(0., 260. * t * t, 0.);
        vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
        vA = (1. - smoothstep(.2, 1.6, t)); gl_PointSize = (2. + aSeed * 3.5) * uS * 16. / -mv.z; }`,
    fragmentShader: `uniform vec3 uC; varying float vA; void main(){ float r = length(gl_PointCoord - .5); if (r > .5) discard;
      gl_FragColor = vec4(uC * smoothstep(.5, 0., r) * vA * 1.6, 1.); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.position.set(sx - 960, 540 - sy, 40);
  world.stage.add(pts);
  gsap.to(mat.uniforms.uT, { value: 1.8, duration: 1.8, ease: 'none', onComplete: () => { world.stage.remove(pts); geo.dispose(); mat.dispose(); } });
}
