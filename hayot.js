// Shahar hayoti: qo'shni qatorlarda oqib turgan mashinalar va yo'lakdagi odamlar. O'yinchiga tegmaydi.
const traffic = [], walkers = [], mallik = [];
function lifeStart(issit, holat) {
  const pool = [...VEH.sedan, ...VEH.sedan, ...VEH.van, buses[0], buses[2]];
  for (let i = 0; i < 9; i++) { const m = pool[Math.floor(hash(i * 3.3) * pool.length)](); { const b = new Builder(), N = { m: 'nurd', own: [1, 1] }; b.add(new THREE.PlaneGeometry(4.2, 11).rotateX(-Math.PI / 2), 0, .05, -7.4, '#c9bfa6', N).add(new THREE.PlaneGeometry(3.4, 3.2).rotateX(-Math.PI / 2), 0, .05, 3.2, '#5a120c', N); for (const x of [-.68, .68]) b.add(new THREE.PlaneGeometry(.9, .7), x, .86, 2.52, '#c8261a', N); m.add(b.done()()); } m.visible = false; city.add(m); traffic.push({ m, s: -999, l: 0, v: 0 }); }
  // yo'lovchilar keyinroq yuklanadi: tanasi umumiy, kiyim tusi har xil
  const who = [['yigit', 'm07'], ['qiz', 'f07', '#e9eef6'], ['yigit', 'm20', '#c9c2b4'], ['qiz', 'f05'], ['yigit', 'm10', '#c4cbd6'], ['qiz', 'f01'], ['yigit', 'm06', '#b9c4cf'], ['qiz', 'f04'], ['yigit', 's04'], ['qiz', 's02', '#e8dccb'], ['yigit', 'm07', '#a9b4c4'], ['qiz', 'f07', '#d9c2b8'],
    ['yigit', 'm20', '#8fa0b0'], ['qiz', 'f05', '#e6c9c0'], ['yigit', 'm10', '#b39a86'], ['qiz', 'f01', '#c9d6c4'], ['yigit', 'm06', '#e2d8c6'], ['qiz', 'f04', '#c6cfe2'], ['yigit', 's04', '#d8c9b9'], ['qiz', 's02', '#c0b4cc'], ['yigit', 'm07', '#d9d3c4'], ['qiz', 'f07', '#b9c9d9'], ['yigit', 'm10', '#e0d2be'], ['qiz', 'f05', '#cfd8dc'],
    ['yigit', 'm20', '#d3c3a8'], ['qiz', 'f01', '#e3d0d6'], ['yigit', 'm06', '#a8b7a6'], ['qiz', 'f04', '#e6dcc8'], ['yigit', 's04', '#b8c4d2'], ['qiz', 's02', '#dcc6b0']]; // oxirgi 18 kishi - mall ichida
  setTimeout(async () => { for (const [t, id, tus] of who) { const p = person(t); try { await p.show(id, null, 0, tus || 1); } catch (e) { continue; } p.g.visible = false; p.pose("idle", 0); p.g.updateMatrixWorld(true); p.g.traverse(o => { if (o.isSkinnedMesh) { o.skeleton.update(); o.computeBoundingSphere(); o.boundingSphere.radius *= 1.6; o.frustumCulled = true; } }); await issit(p.g, 1); city.add(p.g); if (who.indexOf(who.find(q => q[1] === id && q[2] === tus)) >= 12) { mallik.push({ p, n: mallik.length }); continue; } walkers.push({ p, on: 0, n: walkers.length, s: -999, v: 0, t: Math.random() * 6 }); await new Promise(r => setTimeout(r, holat() === 'run' ? 1800 : 120)); } }, 1200); // o'yin ketayotgan bo'lsa, sekin-sekin
}
const _sf = {}, suvda = (s, l) => { RT.at(s, _sf); const x = _sf.x + Math.cos(_sf.h) * l, z = _sf.z + Math.sin(_sf.h) * l; for (const [a, b] of [[0, 0], [1.4, 0], [-1.4, 0], [0, 1.4], [0, -1.4]]) if (ichida(KOL(), x + a, z + b)) return true; return false; };
function life(dt, s, sp) {
  for (let i = 0; i < traffic.length; i++) {
    const c = traffic[i]; if (c.s < s - 45 || c.s > s + 330 || !c.v) { // yangi joy: chap qatorlar
      const a = s + (sp > 9 ? 120 + Math.random() * 190 : -30 + Math.random() * 320), [L] = RT.lr(a), n = Math.floor((L - 4.4) / 3.6); c.v = 0; c.m.visible = false; if (n < 1 || inMall(a) || theme(a) !== 'kocha' || traffic.some(o => o !== c && o.v && Math.abs(o.s - a) < 16)) continue; const k = Math.floor(Math.random() * n); c.s = a; c.l = -(4.6 + 1.8 + k * 3.6); c.v = 8 + Math.random() * 6; c.m.visible = true; }
    let v = c.v; for (const o of traffic) if (o !== c && o.v && Math.abs(o.l - c.l) < 1.5 && o.s > c.s && o.s - c.s < 15) v = Math.min(v, o.v * .9); c.s += v * dt; const [L] = RT.lr(c.s); if (inMall(c.s) || theme(c.s) !== 'kocha' || L < -c.l + .6) { c.v = 0; c.m.visible = false; continue; } place(c.m, c.s, c.l, .02); }
  life.k = (life.k || 0) + 1;
  for (const w of walkers) {
    const m = w.n % 2 ? walkers[w.n - 1] : null, juft = m && m.juft;
    if (juft) { w.on = m.on; w.p.g.visible = m.p.g.visible; if (!m.on) continue; w.s = m.s; w.q = m.q; w.o = m.o + .74; w.v = m.v; }
    else if (!w.on || w.s < s - 9 || w.s > s + 135) {
      const a = s + (sp > 9 ? 55 + Math.random() * 78 : 9 + Math.random() * 90); w.on = 0; w.p.g.visible = false; if (RT.cross(a) || inMall(a)) continue; const [L, R] = RT.lr(a), bog = tor(a), im = false; if (Math.max(L, R) > 30) continue;
      w.q = Math.random() < .5 ? 1 : -1; w.o = im ? 7.35 + Math.random() * .5 : bog ? 1.15 + Math.random() * .5 : 2.55 + Math.random() * .25; if (walkers.some(o => o !== w && o.on && o.q === w.q && Math.abs(o.s - a) < 4)) continue;
      if (bog && suvda(a, w.q > 0 ? R + w.o : -L - w.o)) continue; w.juft = w.n % 2 === 0 && Math.random() < .6; const tik = Math.random() < (bog ? .55 : .35); w.s = a; w.on = 1; w.v = tik ? 0 : Math.random() < .55 ? -1.25 : 1.2; w.p.g.visible = true; }
    if (!juft) { if (w.v && (life.k + w.n) % 12 === 0 && tor(w.s)) { const a = w.s + w.v * 2.5, [L, R] = RT.lr(a); if (suvda(a, w.q > 0 ? R + w.o : -L - w.o)) w.v = -w.v; } w.s += w.v * dt; if (inMall(w.s)) { w.on = 0; w.p.g.visible = false; continue; } if (RT.cross(w.s) && w.v === 0) w.v = 1.2; }
    w.t += dt * (w.v ? 5.6 : 1); const uz = w.s - s; if (uz > 45 && (life.k + w.n) % 3) { if (uz > 45 && !w.v) continue; }
    const [L, R] = RT.lr(w.s), im = inMall(w.s); place(w.p.g, w.s + (w.v || !w.juft && !juft ? 0 : 0), im ? w.q * w.o : w.q > 0 ? R + w.o : -L - w.o, im ? 0 : RT.cross(w.s) || tor(w.s) ? .02 : .16);
    if (w.v < 0) w.p.g.rotation.y += Math.PI; else if (!w.v) w.p.g.rotation.y += juft ? w.q * 1.45 : m || w.juft ? -w.q * 1.45 : w.q * -1.9 * (w.n % 3 - 1 || .8); // juftlar bir-biriga qarab turadi
    if (uz < 45 || (life.k + w.n) % 3 === 0) w.p.pose(w.v ? 'walk' : 'idle', w.t * (w.v ? 1 : 2) + w.n); }
}

// Mall ichidagi odamlar: galereyada sayr, mashina tomosha qilish, eskalatorda chiqish va tushish. Joylashuv zal koordinatasida (x, z).
// mallda jihozlar orasidan o'tadigan bo'sh yo'l: z = -120 dan har 2 metrda (tools/yolak.py hisoblaydi)
const SAYR = {"1":[10.0,10.0,10.0,10.0,10.0,10.0,10.0,8.8,8.5,8.5,8.5,8.5,8.5,8.5,9.1,9.1,9.1,9.1,9.1,7.9,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,8.8,8.8,8.8,8.8,9.1,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.6,11.2,11.2,11.2,10.6,9.4,8.8,8.8,8.8,8.8,8.8,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,8.8,10.0,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2],"-1":[11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,11.2,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.6,11.2,11.2,11.2,10.6,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.3,10.3,9.1,8.8,8.8,8.8,8.8,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.9,9.1,9.1,9.1,9.1,9.1,8.5,8.5,8.5,8.5,8.5,8.5,8.8,10.0,10.0,10.0,10.0,10.0,10.0,10.0]};
const _lu = {}; function mallHayot(dt, s) {
  const w = RT.wrap(s), im = w > RT.m0 - 90 && w < RT.m1 + 4; if (!im) { if (mallHayot.on) for (const m of mallik) m.p.g.visible = false; mallHayot.on = 0; return; } mallHayot.on = 1; mallHayot.t = (mallHayot.t || 0) + dt; mallHayot.k = (mallHayot.k || 0) + 1; const t = mallHayot.t, zc = RT.loc(Math.max(RT.m0, w))[1], qoy = (m, x, y, z, ry, clip, tt) => { const [X, Z] = RT.joy(x, z), g = m.p.g, d = Math.hypot(z - zc, x); g.position.set(X, y, Z); g.rotation.y = RT.C.ry + ry; g.visible = z > zc - 16 && z < zc + 95; if (g.visible && (d < 40 || (mallHayot.k + m.n) % 3 === 0)) m.p.pose(clip, tt); };
  const lin = CHIZ.filter(c => { const z = c.a + c.dir * EL / 2; return z > zc - 12 && z < zc + 95 && !HESK.some(b => Math.abs(b.x - c.x) < .1); });
  for (const m of mallik) { const i = m.n, h = hash(i * 7.3 + 1);
    if (i < 5 && lin.length) { // eskalatorda
      const c = lin[(i * 3 + 1) % lin.length], T = EL / ETEZ + 2.4, u = ((t + h * T + i * 3.1) % T) * ETEZ - 1.1, f = c.yur > 0 ? u : EL - u, y = Math.max(0, Math.min(EH, f / EL * EH)); qoy(m, c.x + (i % 2 ? .24 : -.24), c.Y0 + y + .06, c.a + c.dir * f, c.dir * c.yur > 0 ? Math.PI : 0, 'idle', t * 2 + i);
    } else if (i < 8) { // mashina oldida turibdi
      const L = SALON.filter(e => e.x && e.z > zc - 8 && e.z < zc + 95), e = L[(i - 5) % Math.max(1, L.length)]; if (!e) { m.p.g.visible = false; continue; } const q = Math.sign(e.x); qoy(m, e.x - q * 2.15, 0, e.z + (i % 2 ? 1.2 : -.9), -q * Math.PI / 2 + (i % 2 ? .3 : -.3) + Math.PI * 0, 'idle', t * 2 + i);
    } else if (i > 11) { // yo'l chetida, do'konlar oldida juft-juft bo'lib sayr qilish
      const j = i - 12 >> 1, e = i % 2, q = j % 2 ? 1 : -1, W = 84, v = [.95, 1.1, 1][j], d = j === 1 ? -1 : 1; let z = (j * 27 + d * t * v) % W; if (z < 0) z += W; z += Math.floor((zc - 10 - z) / W + 1) * W; if (Math.abs(z) > 120) { m.p.g.visible = false; continue; } const S = SAYR[q], u = (z + 120) / 2, a = Math.floor(u), f = u - a, k = (S[a + 1] ?? S[a]) - S[a], x = q * (S[a] + k * f + e * .75); qoy(m, x, 0, z + e * .12, d > 0 ? Math.PI - Math.atan2(q * k, 2) : Math.atan2(q * k, 2), 'walk', t * 4.9 * v + e * 2.2 + j);
    } else { // galereyada yurish: 1- va 2-qavat
      const q = i % 2 ? 1 : -1, d = i % 3 ? 1 : -1, W = 100, y = i > 9 ? LV4[1] : 0; let z = (h * W + d * t * 1.2) % W; if (z < 0) z += W; z += Math.floor((zc - 12 - z) / W + 1) * W; if (Math.abs(z) > 122) { m.p.g.visible = false; continue; } const x = q * (edgeM(z) + (y ? 1.5 : 1.9)); qoy(m, x, y, z, d > 0 ? Math.PI : 0, 'walk', t * 5.6 + i); } }
}
