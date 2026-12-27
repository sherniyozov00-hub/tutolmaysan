// Shahar hayoti: qo'shni qatorlarda oqib turgan mashinalar va yo'lakdagi odamlar. O'yinchiga tegmaydi.
const traffic = [], walkers = [];
function lifeStart(issit, holat) {
  const pool = [...VEH.sedan, ...VEH.sedan, ...VEH.van, buses[0], buses[2]];
  for (let i = 0; i < 9; i++) { const m = pool[Math.floor(hash(i * 3.3) * pool.length)](); m.visible = false; city.add(m); traffic.push({ m, s: -999, l: 0, v: 0 }); }
  // yo'lovchilar keyinroq yuklanadi: tanasi umumiy, kiyim tusi har xil
  const who = [['yigit', 'm07'], ['qiz', 'f07', '#e9eef6'], ['yigit', 'm20', '#c9c2b4'], ['qiz', 'f05'], ['yigit', 'm10', '#c4cbd6'], ['qiz', 'f01'], ['yigit', 'm06', '#b9c4cf'], ['qiz', 'f04'], ['yigit', 's04'], ['qiz', 's02', '#e8dccb'], ['yigit', 'm07', '#a9b4c4'], ['qiz', 'f07', '#d9c2b8']];
  setTimeout(async () => { for (const [t, id, tus] of who) { const p = person(t); try { await p.show(id, null, 0, tus || 1); } catch (e) { continue; } p.g.visible = false; p.pose("idle", 0); p.g.updateMatrixWorld(true); p.g.traverse(o => { if (o.isSkinnedMesh) { o.skeleton.update(); o.computeBoundingSphere(); o.boundingSphere.radius *= 1.6; o.frustumCulled = true; } }); await issit(p.g, 1); city.add(p.g); walkers.push({ p, on: 0, n: walkers.length, s: -999, v: 0, t: Math.random() * 6 }); await new Promise(r => setTimeout(r, holat() === 'run' ? 1800 : 120)); } }, 1200); // o'yin ketayotgan bo'lsa, sekin-sekin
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
      const a = s + (sp > 9 ? 55 + Math.random() * 78 : 9 + Math.random() * 90); w.on = 0; w.p.g.visible = false; if (RT.cross(a)) continue; const [L, R] = RT.lr(a), bog = tor(a), im = inMall(a); if (Math.max(L, R) > 30) continue;
      w.q = Math.random() < .5 ? 1 : -1; w.o = im ? 7.35 + Math.random() * .5 : bog ? 1.15 + Math.random() * .5 : 2.55 + Math.random() * .25; if (walkers.some(o => o !== w && o.on && o.q === w.q && Math.abs(o.s - a) < 4)) continue;
      if (bog && suvda(a, w.q > 0 ? R + w.o : -L - w.o)) continue; w.juft = w.n % 2 === 0 && Math.random() < .6; const tik = Math.random() < (bog ? .55 : .35); w.s = a; w.on = 1; w.v = tik ? 0 : Math.random() < .55 ? -1.25 : 1.2; w.p.g.visible = true; }
    if (!juft) { if (w.v && (life.k + w.n) % 12 === 0 && tor(w.s)) { const a = w.s + w.v * 2.5, [L, R] = RT.lr(a); if (suvda(a, w.q > 0 ? R + w.o : -L - w.o)) w.v = -w.v; } w.s += w.v * dt; if (RT.cross(w.s) && w.v === 0) w.v = 1.2; }
    w.t += dt * (w.v ? 5.6 : 1); const uz = w.s - s; if (uz > 45 && (life.k + w.n) % 3) { if (uz > 45 && !w.v) continue; }
    const [L, R] = RT.lr(w.s), im = inMall(w.s); place(w.p.g, w.s + (w.v || !w.juft && !juft ? 0 : 0), im ? w.q * w.o : w.q > 0 ? R + w.o : -L - w.o, im ? 0 : RT.cross(w.s) || tor(w.s) ? .02 : .16);
    if (w.v < 0) w.p.g.rotation.y += Math.PI; else if (!w.v) w.p.g.rotation.y += juft ? w.q * 1.45 : m || w.juft ? -w.q * 1.45 : w.q * -1.9 * (w.n % 3 - 1 || .8); // juftlar bir-biriga qarab turadi
    if (uz < 45 || (life.k + w.n) % 3 === 0) w.p.pose(w.v ? 'walk' : 'idle', w.t * (w.v ? 1 : 2) + w.n); }
}
