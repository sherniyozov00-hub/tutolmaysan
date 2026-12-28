// Nest One: suratlardan o'lchab, qavatma-qavat haqiqiy hajmda yasalgan. Oynalar chuqurda, ustun, to'sin va balkonlar bo'rtib turadi.
MAT.nestO = fas('nestO'); TILE.nestO = [24, 15.6];
const NF = 3.9; // bir qavat balandligi
// Oyna yuzasi: tur - atlasdagi oraliq, q - pastki qavat raqami, n - qavatlar soni. Tepa va yon chetlari soyada to'qroq.
function nOyna(b, x0, x1, y0, y1, z, tur, q, kun = 1, chet = .5) {
  const U = [0, Math.min(.42, (x1 - x0) * .22), x1 - x0 - Math.min(.3, (x1 - x0) * .16), x1 - x0], H = y1 - y0, V = [0, Math.max(H * .5, H - 1.5), H - .55, H], W = x1 - x0, P = [], T = [], C = [];
  const s = (i, j) => (i === 0 ? chet : i === 3 ? .78 : 1) * (j === 3 ? .42 : j === 2 ? .74 : 1) * kun, p = (i, j) => { P.push(x0 + U[i], y0 + V[j], z); T.push((tur + .004 + U[i] / W * .992) / 8, (q * NF + V[j]) / 15.6); C.push(s(i, j)); };
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { p(i, j); p(i + 1, j); p(i + 1, j + 1); p(i, j); p(i + 1, j + 1); p(i, j + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => i % 3 === 2 ? 1 : 0), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2));
  b.add(g, 0, 0, 0, '#ffffff', { m: 'nestO', own: [1, 1] }); const c = b.b.nestO[2], k = c.length - C.length * 3; C.forEach((v, i) => { for (let e = 0; e < 3; e++) c[k + i * 3 + e] *= v; });
}
// Bir devor. O: eni, pasti, qavatlar soni, to'sinlar qaysi qavatlarda, oraliqlar [boshi, oxiri, tur], ustun va to'sin rangi, chuqurlik
function nDevor(b, O) {
  const { w, y0, fl, tos, oral, us, to, d = .75, qal = .55, uz = 0, tz = .1, kun = 1, bal = to, uzl = 0 } = O, y1 = y0 + fl * NF, h = w / 2, M = { m: 'plita' };
  // ustunlar: oraliqlar orasidagi hamma joy
  let p = -h; for (const [a, e] of [...oral.map(o => [o[0] - h, o[1] - h]), [h, h]]) { if (a - p > .02) b.box(a - p, y1 - y0, d + uz, (a + p) / 2, y0, (uz - d) / 2, us, M); p = e; }
  const L = [0, ...tos.filter(t => t > 0 && t < fl), fl];
  for (const t of L) { const y = y0 + t * NF - qal / 2; if (uzl) for (const [a, e] of oral) b.box(e - a, qal, d + tz, (a + e) / 2 - h, y, (tz - d) / 2, to, M).box(e - a, .05, .1, (a + e) / 2 - h, y + qal, tz - .02, '#d8c3ac', M); else b.box(w + .1, qal, d + tz, 0, y, (tz - d) / 2, to, M).box(w + .1, .07, .1, 0, y + qal - .03, tz, '#ffffff', M); }
  oral.forEach(([a, e, T], k) => { const x0 = a - h, x1 = e - h, m = (x0 + x1) / 2, W = e - a;
    for (let i = 0; i < L.length - 1; i++) { const q0 = L[i], q1 = L[i + 1], ya = y0 + q0 * NF + qal / 2, yb = y0 + q1 * NF - qal / 2, t = typeof T === 'function' ? T(q0, q1) : T;
      if (t !== 'b') { nOyna(b, x0, x1, ya, yb, -d, t, q0 + qal / 2 / NF + ((k * 5 + 3) % 4), kun); continue; }
      const D = 1.75; nOyna(b, x0, x1, ya, yb, -D, 5, q0 + qal / 2 / NF + (k * 3 % 4), .8 * kun, .6);
      for (const s of [-1, 1]) b.add(new THREE.PlaneGeometry(D - d + .05, yb - ya), s < 0 ? x0 + .01 : x1 - .01, (ya + yb) / 2, -(D + d) / 2, s < 0 ? '#8f8a84' : '#b9b5af', { m: 'lit', ry: -s * Math.PI / 2 });
      for (let q = q0; q < q1; q++) { const y = y0 + q * NF; if (q > q0) b.box(W, .3, D - .1, m, y - .3, -(D + .1) / 2 + .05, bal, {}).box(W, .52, .14, m, y - .3, -.16, bal, M); b.box(W, .62, .05, m, y + (q > q0 ? .22 : .27), -.16, '#a9b3b1', { m: 'oyna' }).box(W, .06, .1, m, y + (q > q0 ? .84 : .89), -.16, '#d5d8d8', { m: 'metal' }); }
    } });
}
function nestMinora(b, cx, cz, r0) {
  const c0 = Math.cos(r0), s0 = Math.sin(r0), D = (x, z, ry) => b.at(cx + x * c0 + z * s0, cz - x * s0 + z * c0, r0 + ry), M = { m: 'metal' }, PL = { m: 'plita' };
  const JAN = 0, SHQ = Math.PI / 2, SHM = Math.PI, GARB = -Math.PI / 2, OR = '#d8641f', OQ = '#cccecf', JG = '#937d6b', JT = '#a8927f', U = 15;
  const q = (x0, x1, z0, z1, y0, y1, k, col, o) => { b.at(cx, cz, r0); slab(b, rectR(x0, x1, z0, z1), y0, y1, k, col, o); };
  const juft = (a, e) => { const o = []; for (let i = a; i < e; i += 2) o.push(i); return o; }, kow = (l, w) => l.map(([a, e, t]) => [w - e, w - a, t]).reverse();
  const B1 = U + 38 * NF; // 163.2
  // ---- 1. Janubi-g'arbdagi oq shaft: pasti 13 qavat, to'q sariq tirqish, keyin 28 qavat ----
  const T1 = U + 13 * NF, T2 = T1 + 6, T3 = T2 + 28 * NF; // 65.7, 71.7, 180.9
  q(-22.2, -6, 0, 19.7, U, T1, 'lit', '#23272b'); q(-22.2, -6, 0, 19.7, T2, T3 - .2, 'lit', '#23272b');
  // suratdagi oraliqlar (18 m): aralash oynalar, ikki balkon ustuni, o'ngda keng oq hoshiya
  const pr = [[.35, 3.5, 2], [3.75, 4.9, 3], [5.1, 7.2, 4], [7.45, 9.5, 'b'], [9.8, 12.1, 3], [12.4, 14.3, 'b'], [14.6, 16.7, 4]];
  const yu = pr.map(o => o[0] === 5.1 ? [5.1, 7.2, (a, e) => a >= 12 && a < 22 ? 'b' : 4] : o[0] === 9.8 ? [9.8, 12.1, a => a === 6 ? 6 : 3] : o[0] === 14.6 ? [14.6, 16.7, a => a >= 24 && a < 27 ? 'b' : a === 6 ? 6 : 4] : o[0] === 7.45 ? [7.45, 9.5, a => a >= 24 && a < 26 ? 4 : 'b'] : o);
  const oqD = (w, y0, fl, oral, tos) => nDevor(b, { w, y0, fl, tos, oral, us: '#b4b8bb', to: '#cdcfd0', d: .5, qal: .46, tz: .16, bal: '#c3c6c6' });
  const tY = [...juft(2, 6), 6, 8, 10, 12, 14, 16, 18, 20, 23.5, 26];
  D(-15, 21.5, JAN); oqD(18, U, 13, pr, juft(1, 13)); D(-15, 21.5, JAN); oqD(18, T2, 28, yu, tY);
  D(-24, 9.75, GARB); oqD(23.5, U, 13, [...kow(pr, 18), [18.4, 22.6, 2]], juft(1, 13)); D(-24, 9.75, GARB); oqD(23.5, T2, 28, [...kow(yu, 18), [18.4, 22.6, 2]], tY);
  q(-6.05, -5.75, -2, 21.5, U, T1, 'plita', '#bfc2c4'); q(-6.05, -5.75, -2, 21.5, T2, T3, 'plita', '#bfc2c4'); // o'ngdagi yaxlit oq yon devor
  q(-24.15, -5.75, -2.15, 21.65, T1 - 1.5, T1, 'plita', OQ); q(-24.15, -5.75, -2.15, 21.65, T2, T2 + 1.6, 'plita', OQ); q(-24.15, -5.75, -2.15, 21.65, T3 - .4, T3 + 1.5, 'plita', OQ);
  const tirqish = (x0, x1, z0, z1, y0, y1, yuz) => { q(x0, x1, z0, z1, y0, y1, 'plita', '#7a3a16'); b.at(cx, cz, r0); for (const [ax, d] of yuz) { const g = ax === 'x', a = g ? x0 : z0, e = g ? x1 : z1, n = Math.max(2, Math.round((e - a) / 3.4)); for (let i = 0; i <= n; i++) { const p = a + (e - a) * i / n; g ? b.box(1.1, y1 - y0, .8, p, y0, d, OR, PL) : b.box(.8, y1 - y0, 1.1, d, y0, p, OR, PL); if (i < n) { const m = p + (e - a) / n / 2; g ? b.box((e - a) / n - 1.3, y1 - y0 - 1.6, .1, m, y0 + .8, d - .1 * Math.sign(d), '#39434c', { m: 'oyna' }) : b.box(.1, y1 - y0 - 1.6, (e - a) / n - 1.3, d - .1 * Math.sign(d), y0 + .8, m, '#39434c', { m: 'oyna' }); } } } };
  tirqish(-22.4, -6, -1, 19.9, T1, T2, [['x', 19.8], ['z', -22.3]]); q(-6, -4, -2, 19.6, U - 1, B1 + 6, 'plita', '#b4501a');
  // ---- 2. Jigarrang shaft: janubda 4 oraliq, sharqda 5 oraliq va pog'ona ----
  const BT = [2, 4, 6, 8, 11, 14, 18, 20, 22.5, 26.5, 30.5], bsh = (a, e) => a === 20 ? 6 : a > 20 ? 7 : 0;
  q(-2.4, 16.3, 4.5, 21, U, B1 - .2, 'lit', '#211c18');
  const jD = (w, y0, fl, oral, tos, o = {}) => nDevor(b, { w, y0, fl, tos, oral, us: JG, to: JT, d: .85, qal: .55, tz: -.06, bal: JT, uzl: 1, ...o });
  D(7, 23, JAN); jD(22, U, 38, [[.7, 4.4, bsh], [5.8, 8.7, 'b'], [10.1, 14.8, (a, e) => a === 22.5 || a === 26.5 ? 'b' : a === 20 ? 6 : a > 20 ? 7 : 0], [16.2, 21.2, bsh]], BT);
  D(18, 13, SHQ); jD(20, U, 38, [[4.6, 6.2, 1], [7.7, 9.3, 1], [10.8, 12.4, 1], [13.9, 15.5, 1], [17, 19.2, 0]], [2, 4, 6, 8, 11, 14, 17, 20, 24, 27, 30, 33.5]);
  // pog'ona: sharqqa bo'rtgan past qismi, 27 qavat
  const B2 = U + 27 * NF; q(18, 19.6, 4.4, 20.4, U, B2 - .2, 'lit', '#211c18'); D(20.5, 13, SHQ); jD(17.4, U, 27, [[1.2, 2.8, 1], [4.2, 5.8, 1], [7.2, 8.8, 1], [10.2, 11.8, 1], [13.4, 16.4, 0]], [2, 4, 6, 8, 11, 14, 17, 19, 21, 24]);
  q(18, 20.5, 21, 21.75, U, B2, 'plita', '#8d745e'); q(18, 20.5, 4.25, 5, U, B2, 'plita', '#8d745e'); q(17.8, 20.7, 4.1, 21.9, B2 - .3, B2 + 1.5, 'plita', JT);
  q(-4.2, 18.2, 2.8, 23.2, B1 - .3, B1 + 1.9, 'plita', JT); q(-4, -3.2, 3, 23, U, B1, 'plita', '#94785f'); q(-4, 18, 3, 3.7, U, B1, 'plita', '#94785f');
  // ---- 3. Shimoli-sharq: pasti oqish-kulrang korpus, to'q sariq qavat, tepasi to'q shisha ----
  const S1 = U + 20.5 * NF, S2 = S1 + 7, S3 = S2 + 22 * NF; // 95, 102, 187.8
  q(3.6, 19, -18, 3, U, S1 - .2, 'lit', '#23272b'); const ksh = [[.5, 3.6, 2], [3.9, 6, 'b'], [6.3, 9.6, 3], [9.9, 12, 'b'], [12.3, 15.4, 4], [15.7, 18.6, 2], [18.9, 22.9, 3]];
  D(21, -8.25, SHQ); oqD(23.5, U, 20.5, ksh, juft(2, 20)); D(11.5, -20, SHM); oqD(19, U, 20.5, ksh.slice(0, 5).concat([[15.7, 18.5, 2]]), juft(2, 20));
  q(1.9, 21.15, -20.15, 3.6, S1 - .3, S1 + 1.3, 'plita', OQ); tirqish(3.4, 19.6, -18.6, 3.2, S1 + 1.3, S2, [['z', 19.5], ['x', -18.5]]);
  q(1.6, 21.4, -20.4, 3.6, S2, S3, 'nestG'); { b.at(cx, cz, r0); const G = '#5d6a76'; for (let i = 0; i <= 10; i++) b.box(.12, S3 - S2, .16, 1.8 + i * 1.94, S2, -20.44, G, M); for (let i = 0; i <= 12; i++) b.box(.16, S3 - S2, .12, 21.44, S2, -20.2 + i * 1.97, G, M); for (let f = 0; f <= 22; f++) b.box(20, .1, .14, 11.5, S2 + f * NF, -20.44, G, M).box(.14, .1, 24.2, 21.44, S2 + f * NF, -8.4, G, M); b.box(20.2, .5, .5, 11.5, S2 - .3, -20.4, '#2b3238', M).box(.5, .5, 24.4, 21.4, S2 - .3, -8.4, '#2b3238', M).box(20.2, .35, .4, 11.5, S3, -20.3, '#39424a', M).box(.4, .35, 24.2, 21.3, S3, -8.4, '#39424a', M); }
  // ---- 4. Shimoli-g'arbdagi eng baland oq shaft ----
  const N1 = U + 16 * NF, N2 = N1 + 5.6, N3 = N2 + 29 * NF; // 77.4, 83, 196.1
  const ng = [[.4, 3.4, 3], [3.7, 5.8, 'b'], [6.1, 9.4, 2], [9.7, 11.8, 'b'], [12.1, 15.2, 4], [15.5, 17.4, 3]], nw = [...ng.slice(0, 5), [15.5, 18.4, 3], [18.8, 20.9, 2]], nT = [2, 4, 6, 8, 10, 12, 14, 17, 19, 21, 23, 25, 27];
  q(-18, 1, -19, -2.5, U, N1 - .2, 'lit', '#23272b'); q(-18, 1, -19, -2.5, N2, N3 - .2, 'lit', '#23272b');
  for (const [y, f, t] of [[U, 16, juft(2, 16)], [N2, 29, nT]]) { D(-9.2, -21, SHM); oqD(21.6, y, f, nw, t); D(-20, -12, GARB); oqD(18, y, f, ng, t); }
  q(1, 1.6, -21, -3, U, N1, 'plita', '#bfc2c4'); q(1, 1.6, -21, -3, N2, N3, 'plita', '#bfc2c4'); q(-20, 1.6, -3.4, -2.9, U, N3, 'plita', '#bfc2c4'); q(-20.15, 1.75, -21.15, -3, N1 - 1.4, N1, 'plita', OQ); q(-20.15, 1.75, -21.15, -3, N2, N2 + 1.5, 'plita', OQ); q(-20.15, 1.75, -21.15, -3, N3 - .4, N3 + 1.3, 'plita', OQ);
  tirqish(-18.6, .6, -19.6, -3, N1, N2, [['x', -19.5], ['z', -18.5]]);
  b.at(cx, cz, r0); for (let i = 0; i <= 10; i++) b.box(.22, 3, .22, -19.6 + i * 2.05, N3 + 1.3, -20.6, OQ, PL).box(.16, .3, 6, -19.6 + i * 2.05, N3 + 4.2, -17.7, OQ, PL); b.box(21, .3, .24, -9.3, N3 + 4.3, -20.6, OQ, PL).box(21, .3, .24, -9.3, N3 + 4.3, -14.8, OQ, PL);
  // ---- To'q sariq tik choklar ----
  b.box(1.6, B1 - U - 3, 1.5, -4.95, U, 21.3, OR, PL).box(1.5, S3 - U - 6, 1.5, 18.4, U, 3.3, OR, PL).box(1.3, 170, 1.3, -20.2, U, -2.55, OR, PL).box(1.3, 172, 1.3, 1.75, U, -20.5, OR, PL);
  for (let f = 0; f < 37; f++) b.box(1.66, .62, .1, -4.95, U + 1.2 + f * NF, 22.06, '#6a3213', PL).box(.1, .62, 1.56, 19.13, U + 1.2 + f * NF, 3.3, '#6a3213', PL);
  // ---- 5. Toj: kulrang panel, tartibsiz oq bo'laklar, tik qovurg'alar, to'q tirqish va to'q sariq qanot ----
  const K0 = 150, K1 = 206; q(-9.5, 11, -9, 9.5, K0, K1, 'plita', '#83898d'); b.at(cx, cz, r0);
  const oqB = (yuz, n, w, col) => { for (let i = 0; i < n; i++) { const p = (hash(i * 7.3 + w) - .5) * (w - 1.4), y = K0 + 14 + hash(i * 3.1 + w * 2) * 36, h = 2.6 + hash(i * 5.7) * 5; if (yuz === 0) { if (p > -3.4 && p < 1.4) continue; b.box(.95, Math.min(h, K1 - y - .4), .06, .75 + p, y, 9.52, col, PL); } else if (yuz === 1) { if (p > -6.4 && p < -1.6) continue; b.box(.06, Math.min(h, K1 - y - .4), .85, 11.02, y, .25 + p, col, PL); } else if (yuz === 2) b.box(.95, Math.min(h, K1 - y - .4), .06, .75 + p, y, -9.02, col, PL); else b.box(.06, Math.min(h, K1 - y - .4), .95, -9.52, y, .25 + p, col, PL); } };
  oqB(0, 30, 20.5, '#f1f2f2'); oqB(1, 24, 18.5, '#b9bfc3'); oqB(2, 26, 20.4, '#eceeee'); oqB(3, 26, 18.4, '#e4e6e7');
  for (let i = 0; i < 5; i++) b.box(.42, K1 - K0 + .5, .55, -2.4 + i * .78, K0, 9.65, '#33383d', M).box(.12, K1 - K0 + .5, .6, -2.05 + i * .78, K0, 9.7, '#e4e6e8', PL); // tik qovurg'alar
  for (let i = 0; i < 14; i++) b.box(.17, 9, .55, -9.2 + i * .5, K1 - 8.6, 9.72, '#d5d7d8', PL); b.box(6.9, 9, .06, -5.95, K1 - 8.6, 9.52, '#2b3035', {});
  for (let y = K0 + 12; y < K1 - 3; y += 3.9) b.box(1.3, 3.2, .1, 2.35, y, 9.53, '#8fa0ae', { m: 'oyna' }).box(1.4, .5, .16, 2.35, y + 3.2, 9.53, '#4d555c', PL);
  b.box(.1, K1 - K0 + .2, 2.6, 11.03, K0, -2.6, '#15181b', {}).box(1.5, K1 - K0 + 1.6, .8, 11.6, K0, -4.4, OR, PL).box(1.5, 40, .8, 11.6, K0, -9.1, '#8d9398', PL);
  slab(b, rectR(-9.7, 11.2, -9.2, 9.7), K1 - .4, K1 + .5, 'plita', '#aeb4b8');
  // ---- Tom qurilmalari va panjarali machta (suratdagidek torayib boradi) ----
  for (const [x, z, y, w, h, d] of [[-17, 8, T3 + 1.5, 7, 2.6, 5], [-10, 14, T3 + 1.5, 3, 1.8, 3], [2, 13, B1 + 1.9, 5, 2.2, 4], [12, 17, B1 + 1.9, 3.4, 1.6, 3], [14, -14, S3 + .3, 5, 2.4, 6], [-14, -9, N3 + 1.3, 5, 2.4, 6], [-4, -5, K1 + .5, 4, 2, 4]]) b.box(w, h, d, x, y, z, '#b4b9bc', M).box(w + .2, .14, d + .2, x, y + h, z, '#7f868b', M);
  const mx = 1.2, mz = 2, S = '#5d636a'; for (let k = 0; k < 9; k++) { const w = 1.25 - k * .1, w2 = w - .1, y = K1 + .5 + k * 2.9; for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) b.box(.13, 2.95, .13, mx + sx * w, y, mz + sz * w, S, M); for (const s of [-1, 1]) { b.box(w * 2, .08, .08, mx, y, mz + s * w, S, M).box(.08, .08, w * 2, mx + s * w, y, mz, S, M); const L = Math.hypot(w * 2, 2.9), a = Math.atan2(2.9, w * 2); b.box(L, .06, .06, mx, y + 1.45, mz + s * w2, S, { ...M, rz: a * (k % 2 ? 1 : -1) }).box(.06, .06, L, mx + s * w2, y + 1.45, mz, S, { ...M, rx: a * (k % 2 ? 1 : -1) }); } } b.cyl(.06, .2, 11, mx, K1 + 26.5, mz, '#7b828a', 8, M).box(4, .16, .16, 10.5, K1 - 9, -8, S, M);
  // ---- Kechki yoritish (suratdan): shisha shaftda zich tik chiziqlar, burchaklarda binafsha-oq nur ----
  const A = { m: 'arx' }, W = '#dfe6ff', V = '#b79cff'; for (let k = 0; k <= 12; k++) b.box(.34, S3 - S2 - 1, .3, 21.62, S2 + .5, -20 + k * 1.95, W, A).box(.3, S3 - S2 - 1, .34, 2 + k * 1.6, S2 + .5, -20.62, W, A);
  for (const [x, z, y0, y1] of [[-24.3, 21.8, T2, T3], [-5.6, 21.8, U, T1], [18.3, 23.2, U, B1], [-20.2, -21.3, N2, N3], [1.8, -21.2, U, N1], [21.3, 3.7, U, S1]]) b.box(.45, y1 - y0, .45, x, y0, z, V, A);
  for (const [x0, x1, z0, z1, y] of [[-24.4, -5.6, -2.3, 21.9, T1 - .2], [-24.4, -5.6, -2.3, 21.9, T2 + .1], [-24.4, -5.6, -2.3, 21.9, T3 + 1.3], [-20.4, 1.9, -21.4, -3, N1 - .2], [-20.4, 1.9, -21.4, -3, N2 + .1], [-4.3, 18.4, 2.7, 23.4, B1 + 1.7]]) { for (const z of [z0, z1]) b.box(x1 - x0, .5, .25, (x0 + x1) / 2, y, z, W, A); for (const x of [x0, x1]) b.box(.25, .5, z1 - z0, x, y, (z0 + z1) / 2, W, A); }
  b.at(cx, cz, r0);
}
// Yonidagi ofis minorasining asosi: chuqur vitrajlar orasida oq tosh ustunlar, tepasida ochiq qavat
function nestOfis(b, cx, cz, r0) {
  const c0 = Math.cos(r0), s0 = Math.sin(r0), PL = { m: 'plita' }, T = '#c9c8c3', D = (x, z, ry) => b.at(cx + x * c0 + z * s0, cz - x * s0 + z * c0, r0 + ry), H = x => { b.at(cx, cz, r0); x(); };
  H(() => { slab(b, rectR(59, 89, -25.4, 22.4), 0, 21, 'lit', '#20252a'); slab(b, rectR(60, 88, -24, 21), 21, 27, 'lit', '#20252a'); slab(b, rectR(58, 90, -26, 23), 28.6, 79, 'nestS'); slab(b, rectR(57.6, 90.4, -26.4, 23.4), 27, 28.7, 'plita', T); slab(b, rectR(56.6, 91.4, -27.4, 24.4), 20.6, 22.6, 'plita', T); slab(b, rectR(56.9, 91.1, -27.1, 24.1), 5.2, 6.7, 'plita', T); slab(b, rectR(57.4, 70, -20, 23.6), 79, 81, 'plita', T); slab(b, rectR(72, 88, -22, 14), 79, 82.6, 'plita', '#a4a9ab'); b.box(.5, 48, 12, 90.3, 29, -19, '#c9ccce', PL); });
  for (const [x, z, ry, w] of [[74, 24, 0, 34], [91, -1.5, Math.PI / 2, 51], [74, -27, Math.PI, 34], [57, -1.5, -Math.PI / 2, 51]]) { D(x, z, ry); const n = Math.round(w / 2.9), g = w / n;
    for (let i = 0; i < n; i++) { const a = -w / 2 + i * g; nOyna(b, a + .4, a + g - .4, 10.7, 20.7, -.95, i % 3 === 1 ? 1 : 0, i % 4, .34); nOyna(b, a + .4, a + g - .4, 6.7, 9.9, -.95, 0, i % 4 + .1, .34); nOyna(b, a + .5, a + g - .5, .2, 5.2, -1.2, i % 2 ? 0 : 7, i % 4, .30); b.box(.16, 14, .3, a + g / 2, 6.7, -.8, '#4a5057', { m: 'metal' }); }
    for (let i = 0; i <= n; i++) { const a = -w / 2 + i * g; b.box(.86, 14, 1, a, 6.6, -.5, T, PL).box(1.1, 5.3, 1.1, a, 0, -.6, '#c9b999', PL); if (i % 2 === 0) b.box(.9, 4.4, .9, a * .93, 22.6, -1.4, T, PL); } b.box(w, .85, .9, 0, 9.85, -.5, T, PL).box(w * .93, .75, .6, 0, 24.3, -1.5, '#a88c62', PL).box(w - .8, .5, .4, 0, 12.2, -.75, '#3a4046', { m: 'metal' }).box(w - .8, .35, .3, 0, 16.2, -.75, '#3a4046', { m: 'metal' }); }
  H(() => { const g = '#46515c', M = { m: 'metal' }; for (let i = 0; i <= 16; i++) b.box(.1, 50.4, .14, 58 + i * 2, 28.6, 23.06, g, M).box(.1, 50.4, .14, 58 + i * 2, 28.6, -26.06, g, M); for (let i = 0; i <= 24; i++) b.box(.14, 50.4, .1, 90.06, 28.6, -26 + i * 2.04, g, M).box(.14, 50.4, .1, 57.94, 28.6, -26 + i * 2.04, g, M);
    const A = { m: 'arx' }; for (let k = 0; k < 7; k++) b.box(.32, 50, .32, 57.8, 28.8, 12 + k * 1.75, '#dfe6ff', A).box(.32, 50, .32, 58.3 + k * 1.6, 28.8, 23.25, '#dfe6ff', A); for (let y = 50; y < 72; y += 3.6) b.box(9, .4, .3, 80, y, 23.25, '#cfd8ff', A).box(.3, .4, 9, 57.8, y, -8, '#cfd8ff', A); });
}
