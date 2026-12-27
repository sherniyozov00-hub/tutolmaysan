// Shahar hayoti: qo'shni qatorlarda oqib turgan mashinalar va yo'lakdagi odamlar. O'yinchiga tegmaydi.
const traffic = [], walkers = [];
function lifeStart() {
  const pool = [...VEH.sedan, ...VEH.sedan, ...VEH.van, buses[0], buses[2]];
  for (let i = 0; i < 9; i++) { const m = pool[Math.floor(hash(i * 3.3) * pool.length)](); m.visible = false; city.add(m); traffic.push({ m, s: -999, l: 0, v: 0 }); }
  const who = [['yigit', 'm07'], ['qiz', 'f07'], ['yigit', 'm20'], ['qiz', 'f05']]; // yo'lovchilar keyinroq yuklanadi
  setTimeout(async () => { for (const [t, id] of who) { const p = person(t); try { await p.show(id, null, 0, 1); } catch (e) { continue; } p.g.visible = false; city.add(p.g); walkers.push({ p, s: -999, l: 0, v: 0, t: Math.random() * 6 }); } }, 2500);
}
function life(dt, s, sp) {
  for (let i = 0; i < traffic.length; i++) {
    const c = traffic[i]; if (c.s < s - 45 || c.s > s + 330 || !c.v) { // yangi joy: chap qatorlar
      const a = s + (sp > 9 ? 120 + Math.random() * 190 : -30 + Math.random() * 320), [L] = RT.lr(a), n = Math.floor((L - 4.4) / 3.6); c.v = 0; c.m.visible = false; if (n < 1 || inMall(a) || theme(a) !== 'kocha' || traffic.some(o => o !== c && o.v && Math.abs(o.s - a) < 16)) continue; const k = Math.floor(Math.random() * n); c.s = a; c.l = -(4.6 + 1.8 + k * 3.6); c.v = 8 + Math.random() * 6; c.m.visible = true; }
    let v = c.v; for (const o of traffic) if (o !== c && o.v && Math.abs(o.l - c.l) < 1.5 && o.s > c.s && o.s - c.s < 15) v = Math.min(v, o.v * .9); c.s += v * dt; const [L] = RT.lr(c.s); if (inMall(c.s) || theme(c.s) !== 'kocha' || L < -c.l + .6) { c.v = 0; c.m.visible = false; continue; } place(c.m, c.s, c.l, .02); }
  for (const w of walkers) {
    if (w.s < s - 12 || w.s > s + 110 || !w.v) { const a = s + (sp > 9 ? 60 + Math.random() * 45 : 8 + Math.random() * 60); w.v = 0; w.p.g.visible = false; if (RT.cross(a) || tor(a)) continue; const q = Math.random() < .6 ? 1 : -1, [L, R] = RT.lr(a); w.s = a; w.q = q; w.o = 3 + Math.random() * 1.6; w.v = Math.random() < .5 ? 1.25 : -1.25; w.p.g.visible = Math.max(L, R) < 30; }
    if (tor(w.s)) { w.v = 0; w.p.g.visible = false; continue; } w.s += w.v * dt; w.t += dt * 5.6; const [L, R] = RT.lr(w.s); place(w.p.g, w.s, inMall(w.s) ? w.q * 7.45 : w.q > 0 ? R + w.o : -L - w.o, inMall(w.s) ? 0 : RT.cross(w.s) ? .02 : .16); if (w.v < 0) w.p.g.rotation.y += Math.PI; w.p.pose('walk', w.t); }
}
