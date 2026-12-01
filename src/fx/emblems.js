// Chapter emblems and scene shapes built from canvas drawings or simple geometry.
// Canvas channel code: red = bright white line, green = dim holo fill, blue = amber accent.
import { Vector3, CatmullRomCurve3 } from 'three';
import { C, makeShape, sample, rng } from './shapes.js';

// Shared pixel picker for canvas-drawn emblems; chapter modules import it as pickHolo.
export const pick = (r, g, b, a, x) => {
  if (a < 100) return null;
  const d = Math.min(1, Math.max(0, x / 1920)) * .7 + Math.random() * .3;
  if (b > 160) return { c: C.amber, a: 1, d };
  if (r > 160) return { c: C.white, a: 1, d };
  if (g > 160) return Math.random() < .45 ? { c: C.holo, a: .45, d } : null;
  return null;
};

// 01 MCP: one host in the middle, tools around it, one of them "yours" (amber).
export function hub(N, sx = 330, sy = 20, R = 300) {
  const pts = sample((g) => {
    const X = 960 + sx, Y = 540 - sy;
    g.lineCap = 'round';
    for (let k = 0; k < 6; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 3, x = X + Math.cos(a) * R, y = Y + Math.sin(a) * R;
      g.strokeStyle = '#0f0'; g.lineWidth = 5; g.setLineDash([2, 14]);
      g.beginPath(); g.moveTo(X + Math.cos(a) * 92, Y + Math.sin(a) * 92); g.lineTo(x - Math.cos(a) * 58, y - Math.sin(a) * 58); g.stroke();
      g.setLineDash([]);
      g.strokeStyle = k === 1 ? '#00f' : '#f00'; g.lineWidth = 5;
      g.beginPath(); g.arc(x, y, 52, 0, Math.PI * 2); g.stroke();
      g.fillStyle = '#0f0'; g.beginPath(); g.arc(x, y, 44, 0, Math.PI * 2); g.fill();
    }
    g.strokeStyle = '#f00'; g.lineWidth = 7; g.beginPath(); g.arc(X, Y, 86, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 3; g.beginPath(); g.arc(X, Y, 118, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#0f0'; g.beginPath(); g.arc(X, Y, 76, 0, Math.PI * 2); g.fill();
  }, 2, pick);
  return makeShape(N, pts, { share: .8, size: 2.2, drift: 1.6, spread: .5, jitter: 1.5 });
}

// 02 SolidWorks: a spur gear in projection.
export function gear(N, sx = 360, sy = 10, R = 270, teeth = 14) {
  const pts = sample((g) => {
    const X = 960 + sx, Y = 540 - sy, Rr = R * .84, step = Math.PI * 2 / teeth;
    g.beginPath();
    for (let k = 0; k < teeth; k++) {
      const a = k * step;
      const P = (rad, ang) => [X + Math.cos(ang) * rad, Y + Math.sin(ang) * rad];
      const pts4 = [P(Rr, a), P(R, a + step * .18), P(R, a + step * .42), P(Rr, a + step * .6)];
      pts4.forEach(([x, y], j) => (k === 0 && j === 0 ? g.moveTo(x, y) : g.lineTo(x, y)));
    }
    g.closePath();
    g.fillStyle = '#0f0'; g.fill();
    g.strokeStyle = '#f00'; g.lineWidth = 6; g.stroke();
    g.globalCompositeOperation = 'destination-out';
    g.beginPath(); g.arc(X, Y, R * .3, 0, Math.PI * 2); g.fill();
    g.globalCompositeOperation = 'source-over';
    g.strokeStyle = '#f00'; g.lineWidth = 6;
    g.beginPath(); g.arc(X, Y, R * .3, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 3; g.beginPath(); g.arc(X, Y, R * .62, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = '#00f'; g.lineWidth = 6; g.strokeRect(X - 14, Y - R * .3 - 18, 28, 26);
  }, 2, pick);
  return makeShape(N, pts, { share: .8, size: 2.2, drift: 1.6, spread: .5, jitter: 1.5 });
}

// A perspective floor of dotted grid lines with a few lit traces (KiCad, exam slides).
export function floor(N, o = {}) {
  const r = rng(o.seed ?? 5), pts = [], Y = o.y ?? -430, lit = o.traces ?? true;
  for (let x = -1800; x <= 1800; x += 90) for (let z = 120; z > -1500; z -= 5) pts.push({ x, y: Y, z, c: C.navy, a: .5, d: r() });
  for (let z = 120; z > -1500; z -= 90) for (let x = -1800; x <= 1800; x += 5) pts.push({ x, y: Y, z, c: C.navy, a: .5, d: r() });
  if (lit) for (let t = 0; t < 26; t++) {
    let x = Math.round((r() - .5) * 36) * 90, z = -Math.round(r() * 15) * 90;
    const n = 4 + Math.floor(r() * 10);
    for (let s = 0; s < n; s++) {
      const dir = r() < .5 ? [1, 0] : [0, -1], len = 90 * (1 + Math.floor(r() * 3));
      for (let u = 0; u < len; u += 3) pts.push({ x: x + dir[0] * u, y: Y + 1, z: z + dir[1] * u, c: r() < .2 ? C.amber : C.holo, a: 1, d: (s / n) * .8 + .1 });
      x += dir[0] * len; z += dir[1] * len;
    }
  }
  return makeShape(N, pts, { share: .9, size: 2.4, drift: .8, spread: .55, zj: 2 });
}

// Concentric rings on the "holo table" under the 3D model, plus rising motes.
export function holoTable(N, sx, sy, R) {
  const r = rng(9), pts = [];
  for (let k = 0; k < 5; k++) {
    const rad = R * (.45 + k * .16);
    for (let a = 0; a < Math.PI * 2; a += .004) pts.push({ x: sx + Math.cos(a) * rad, y: sy, z: Math.sin(a) * rad, c: k === 2 ? C.white : C.holo, a: k === 2 ? .9 : .45, d: a / (Math.PI * 2) });
  }
  for (let i = 0; i < 9000; i++) {
    const a = r() * Math.PI * 2, rad = R * (.3 + r() * .7);
    pts.push({ x: sx + Math.cos(a) * rad, y: sy + Math.pow(r(), 2) * 700, z: Math.sin(a) * rad, c: C.holo, a: .25, d: r() });
  }
  return makeShape(N, pts, { share: .75, size: 2.1, drift: 6, spread: .5, zj: 2 });
}

// An SSH tunnel: a tube of rings between two stage points; it builds from your laptop outward.
export function tunnel(N, a, b, R = 92) {
  const curve = new CatmullRomCurve3([new Vector3(a[0], a[1], 0), new Vector3((a[0] + b[0]) / 2, a[1] + 150, -260), new Vector3(b[0], b[1], 0)]);
  const pts = [], rr = rng(3);
  const T = 220;
  for (let i = 0; i <= T; i++) {
    const t = i / T, p = curve.getPointAt(t), tan = curve.getTangentAt(t);
    const n = new Vector3(0, 0, 1).cross(tan).normalize(), bn = tan.clone().cross(n).normalize();
    for (let k = 0; k < 90; k++) {
      const ang = (k / 90) * Math.PI * 2, rad = R * (.92 + rr() * .12);
      pts.push({ x: p.x + (n.x * Math.cos(ang) + bn.x * Math.sin(ang)) * rad, y: p.y + (n.y * Math.cos(ang) + bn.y * Math.sin(ang)) * rad,
        z: p.z + (n.z * Math.cos(ang) + bn.z * Math.sin(ang)) * rad, c: i % 22 === 0 ? C.white : C.holo, a: i % 22 === 0 ? .95 : .38, d: t * .9 });
    }
  }
  return { shape: makeShape(N, pts, { share: .72, size: 2.2, drift: 1.2, spread: .6 }), curve };
}
