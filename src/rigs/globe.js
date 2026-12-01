// c02-sis: a glass Earth that turns slowly, with the eight telescope sites of the 2017 Event Horizon Telescope as
// glowing beads. lightSites(n) lights the first n sites one by one; links(on) draws arcs between them (the "Earth-sized
// telescope"). Coordinates are real (lat, lon) of the sites, rounded.
const SITES = [
  ['ALMA', -23, -68], ['APEX', -23, -67.8], ['LMT', 19, -97], ['SMA', 19.8, -155.5], ['JCMT', 19.8, -155.3],
  ['IRAM 30 m', 37, -3.4], ['SMT', 32.7, -109.9], ['SPT', -89.9, 0]];

export default function globe(R) {
  const { THREE, HEX } = R;
  const group = new THREE.Group();
  group.rotation.set(.32, 0, 0);
  const spin = new THREE.Group();
  group.add(spin);
  const RAD = 230;
  const shell = new THREE.Mesh(new THREE.SphereGeometry(RAD, 96, 64), R.glass(HEX.ice, { core: .06, rim: 1.1, pow: 2.2 }));
  spin.add(shell);
  // Latitude and longitude lines, faint; the equator brighter.
  for (let la = -60; la <= 60; la += 30) {
    const r = RAD * Math.cos(la * Math.PI / 180), y = RAD * Math.sin(la * Math.PI / 180);
    spin.add(R.line(R.circle(r, 128, (t) => [Math.cos(t) * r, y, Math.sin(t) * r]), HEX.ice, la ? 1 : 1.8, { opacity: la ? .3 : .6 }));
  }
  for (let lo = 0; lo < 180; lo += 30) {
    const p = [];
    for (let i = 0; i <= 128; i++) { const t = i / 128 * Math.PI * 2; p.push(Math.cos(t) * RAD * Math.cos(lo * Math.PI / 180), Math.sin(t) * RAD, Math.cos(t) * RAD * Math.sin(lo * Math.PI / 180)); }
    spin.add(R.line(p, HEX.ice, 1, { opacity: .25 }));
  }
  const at = (la, lo, r = RAD) => {
    const a = la * Math.PI / 180, b = -lo * Math.PI / 180;
    return new THREE.Vector3(r * Math.cos(a) * Math.cos(b), r * Math.sin(a), r * Math.cos(a) * Math.sin(b));
  };
  // Sites: a bright bead and a halo ring each.
  const pins = SITES.map(([, la, lo]) => {
    const g = new THREE.Group();
    const bead = new THREE.Mesh(new THREE.SphereGeometry(9, 16, 12), R.glow(HEX.gold, { k: 1.8 }));
    const halo = new THREE.Mesh(new THREE.SphereGeometry(20, 16, 12), R.glass(HEX.gold, { core: .2, rim: 1.4 }));
    g.add(bead, halo);
    g.position.copy(at(la, lo, RAD + 2));
    spin.add(g);
    return { g, halo };
  });
  // Arcs between every pair of sites, lifted above the surface: the baselines of one Earth-sized dish.
  const arcs = [];
  for (let i = 0; i < SITES.length; i++) for (let j = i + 1; j < SITES.length; j++) {
    const A = at(SITES[i][1], SITES[i][2]), B = at(SITES[j][1], SITES[j][2]);
    if (A.distanceTo(B) < 40) continue;
    const p = [];
    for (let k = 0; k <= 48; k++) {
      const u = k / 48, v = new THREE.Vector3().lerpVectors(A, B, u).normalize().multiplyScalar(RAD + 12 + Math.sin(Math.PI * u) * A.distanceTo(B) * .28);
      p.push(v.x, v.y, v.z);
    }
    const l = R.line(p, HEX.gold, 1.6, { opacity: .6 });
    spin.add(l);
    arcs.push({ l, i, j });
  }
  const st = { n: 0, nGoal: 0, link: 0, linkGoal: 0, t: 0 };
  return {
    group,
    anchors: { title: new THREE.Vector3(0, RAD + 40, 0) },
    lightSites(n, o = {}) { st.nGoal = n; if (o.instant) st.n = n; },
    links(on, o = {}) { st.linkGoal = on ? 1 : 0; if (o.instant) st.link = st.linkGoal; },
    tick(dt) {
      st.t += dt;
      spin.rotation.y = 1.9 + st.t * .12;
      st.n += Math.sign(st.nGoal - st.n) * Math.min(Math.abs(st.nGoal - st.n), dt * 6);
      st.link += (st.linkGoal - st.link) * Math.min(1, dt * 2);
      pins.forEach((p, i) => {
        const on = Math.max(0, Math.min(1, st.n - i));
        R.k(p.g, on);
        p.halo.scale.setScalar(1 + .35 * Math.sin(st.t * 3 + i));
      });
      arcs.forEach((a) => R.k(a.l, st.link * Math.min(1, st.n - a.j)));
    },
  };
}
