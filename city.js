// Haqiqiy Toshkent: bino konturlari, ko'chalar, daraxtlar va bekatlar OpenStreetMap'dan (© OpenStreetMap contributors, ODbL).
// Mashhur binolar modeli: DIY0R/tashkent-3d (MIT).
const city = new THREE.Group(); let CD, RT;
const SEC = 40, GRP = 80, hash = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

const day = { top: '#4a82bd', bot: '#cfdfec', sun: '#ffe8c8', si: 3.75, hs: '#d2dce6', hg: '#aaa094', hi: 2.5, sil: '#b3c0c9', lm: 0, ex: 1.1 };
const ZONES = [
  { id: 'city', name: 'Gulobod ko‘chasi', a: 0, start: 6, pl: [['Gulobod', 150], ['Bog‘ kirishi', 330], ['Park in Mall', 455]], env: { ...day } },
  { id: 'mall', name: 'Tashkent City Mall', a: 505, start: 604, pl: [['Summit minorasi', 640], ['City Mall atriumi', 750], ['Janubiy maydon', 925]], env: { ...day } },
  { id: 'hilton', name: 'Hilton', a: 956, start: 968, pl: [['Hilton', 1200], ['AloqaBank', 1420], ['Moliya markazi', 1600]], env: { ...day } },
  { id: 'nest', name: 'Nest One', a: 1690, start: 1704, pl: [['Kongress-xoll', 1810], ['Nest One', 1955], ['JW Marriott', 2230]], env: { ...day } },
  { id: 'bog', name: 'Tashkent City bog‘i', a: 2330, start: 2380, pl: [['Aylana bog‘', 2440], ['Qizil yo‘lak', 2560], ['Ko‘l ko‘prigi', 2700]], env: { ...day } },
  { id: 'bulvar', name: 'Boulevard', a: 2894, start: 3030, pl: [['Bulvar boshi', 3080], ['Bulvar favvorasi', 3199], ['Bulvar kafelari', 3320]], env: { ...day, sun: '#ffeacb', hs: '#cfdff0', hg: '#a89a80' } },
];
const inMall = s => { const r = RT.wrap(s); return r > RT.m0 - 1 && r < RT.m1 + 1; };
// Kechqurun: quyosh botgan payt, chiroqlar va derazalar yonadi
const KECH = { top: '#14224a', bot: '#c98f7f', sun: '#ffb98a', si: 1.25, hs: '#9aaadb', hg: '#8c7664', hi: 3.0, sil: '#5a5a78', lm: 1, ex: 1.2 }, KECHMALL = { top: '#14224a', bot: '#c98f7f', sun: '#ffe2ba', si: 1.3, hs: '#ffedd2', hg: '#d6b78c', hi: 2.3, sil: '#5a5a78', lm: .6, ex: 1.04 };
const MALLENV = { top: '#3f7cc0', bot: '#e0dccf', sun: '#fff0dc', si: 1.9, hs: '#fff7ec', hg: '#dccbb2', hi: 2.35, sil: '#d9d2c5', lm: .5, ex: 1.08 };

function route(d) {
  const P = d.route, n = P.length / 2, st = d.step, L = (n - 1) * st, lp = d.loop * st, H = new Float32Array(n), K = new Float32Array(n);
  let last = 0; for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1); let h = Math.atan2(P[b * 2] - P[a * 2], -(P[b * 2 + 1] - P[a * 2 + 1])); while (h - last > Math.PI) h -= 6.283185; while (h - last < -Math.PI) h += 6.283185; H[i] = last = h; }
  for (let i = 1; i < n - 1; i++) K[i] = Math.abs(H[i + 1] - H[i - 1]) / 4;
  const wrap = s => s < 0 ? 0 : s < L ? s : lp + (s - lp) % (L - lp);
  return { L, lp, wrap, m0: d.mall[0] * st, m1: d.mall[1] * st,
    // s - yo'l bo'ylab metr; x, z - joy; h - yo'nalish
    at(s, o = {}) { const w = wrap(s) / st, i = Math.min(n - 2, Math.floor(w)), t = w - i; const a = Math.max(0, i - 1) * 2, q = Math.min(n - 1, i + 2) * 2, y = i * 2, cr = (A, B, C, D) => (B + .5 * t * (C - A + t * (2 * A - 5 * B + 4 * C - D + t * (3 * (B - C) + D - A)))) / 10; o.x = cr(P[a], P[y], P[y + 2], P[q]); o.z = cr(P[a + 1], P[y + 1], P[y + 3], P[q + 1]); o.h = H[i] + (H[i + 1] - H[i]) * t; return o; },
    curve(a, b) { let m = 0; for (let s = a; s <= b; s += 4) m = Math.max(m, K[Math.min(n - 1, Math.round(wrap(s) / st))]); return m; },
    near(x, z) { let b = 0, m = 1e18; for (let i = 0; i < n; i++) { const e = (P[i * 2] / 10 - x) ** 2 + (P[i * 2 + 1] / 10 - z) ** 2; if (e < m) { m = e; b = i; } } return b * st; },
    // yo'lak o'qidan chap va o'ng bordyurgacha masofa
    lr(s) { const i = wrap(s) / st / 5, k = Math.min(d.LR.length / 2 - 2, Math.floor(i)), t = i - k; return [(d.LR[k * 2] + (d.LR[k * 2 + 2] - d.LR[k * 2]) * t) / 10, (d.LR[k * 2 + 1] + (d.LR[k * 2 + 3] - d.LR[k * 2 + 1]) * t) / 10]; },
    sec: s => d.sec[Math.min(d.sec.length - 1, Math.floor(wrap(s) / SEC))], cross: s => { const i = wrap(s) / st; return d.X.some(([a, b]) => i >= a && i <= b); } };
}
// Mall markazida yo'l ko'rgazma atrofida bir marta to'liq aylanadi va keyin chiqib ketadi. Marshrutga 20 nuqta (40 m) qo'shiladi.
const AYL = { R: 7.6, A: 27 };
function zalAylana(d) {
  const [a, b] = d.mall, P = d.route, st = d.step, K = 20, f = RT.at((RT.m0 + RT.m1) / 2, {}), C = { x: f.x, z: f.z, ry: Math.PI - f.h }, c = Math.cos(C.ry), n = Math.sin(C.ry), loc = i => { const x = P[i * 2] / 10 - C.x, z = P[i * 2 + 1] / 10 - C.z; return [x * c - z * n, x * n + z * c]; }, [xa, za] = loc(a), [xb, zb] = loc(b), Q = [], sm = t => t * t * t * (t * (6 * t - 15) + 10), { R, A } = AYL;
  for (let z = za; z < -A; z += .1) Q.push([xa * Math.max(0, 1 - (z - za) / 25), z]); for (let z = -A; z < 0; z += .1) Q.push([R * sm((z + A) / A), z]); for (let t = 0; t < 6.28319; t += .01) Q.push([R * Math.cos(t), R * Math.sin(t)]); for (let z = .05; z < A; z += .1) Q.push([R * sm(1 - z / A), z]); for (let z = A; z < zb; z += .1) Q.push([xb * Math.max(0, 1 - (zb - z) / 25), z]); Q.push([xb, zb]);
  const L = [0]; for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); const N = b - a + K, T = L[L.length - 1], ins = []; let j = 0; for (let i = 0; i <= N; i++) { const s = T * i / N; while (j < L.length - 2 && L[j + 1] < s) j++; const t = Math.min(1, (s - L[j]) / (L[j + 1] - L[j] || 1)), x = Q[j][0] + (Q[j + 1][0] - Q[j][0]) * t, z = Q[j][1] + (Q[j + 1][1] - Q[j][1]) * t; ins.push((C.x + x * c + z * n) * 10, (C.z - x * n + z * c) * 10); }
  P.splice(a * 2, (b - a + 1) * 2, ...ins); const mid = (a + b) / 2, sh = K * st, q = Math.floor(mid * st / SEC); d.mall = [a, b + K]; for (const e of d.X) if (e[0] > mid) { e[0] += K; e[1] += K; } d.sec.splice(q, 0, d.sec[q]); d.S.splice(q, 0, []); const k = Math.floor(mid / 5) * 2; d.LR.splice(k, 0, ...Array.from({ length: K / 5 * 2 }, (_, i) => d.LR[k + i % 2]));
  for (const z of ZONES) { if (z.a > mid * st + 20) z.a += sh; if (z.start > mid * st + 20) z.start += sh; for (const p of z.pl) if (p.s > mid * st + 20) p.s += sh; }
  RT = route(d); RT.C = C; const o = {}; RT.loc = s => { RT.at(s, o); const x = o.x - C.x, z = o.z - C.z; return [x * c - z * n, x * n + z * c]; }; RT.sz = z => { if (z < 0) { for (let s = RT.m0; s < RT.m1; s += .25) if (RT.loc(s)[1] >= z) return s; } else for (let s = RT.m1; s > RT.m0; s -= .25) if (RT.loc(s)[1] <= z) return s; return RT.m0; }; RT.joy = (x, z) => [C.x + x * c + z * n, C.z - x * n + z * c];
}
const fr = {}; const place = (o, s, lx, y = 0) => { RT.at(s, fr); o.position.set(fr.x + Math.cos(fr.h) * lx, y, fr.z + Math.sin(fr.h) * lx); o.rotation.y = -fr.h; return o; };
const zoneOf = s => { const w = RT.wrap(s); let r = ZONES[0]; for (const z of ZONES) if (z.a <= w) r = z; return r; };
// To'siqlar turi: zal ichi, piyodalar yo'li yoki katta ko'cha
const theme = s => inMall(s) ? 'mall' : RT.sec(s)[2] === 'p' ? 'piyoda' : 'kocha', tor = s => /Bulvarga|bog'i|Qizil/.test(RT.sec(s)[1]), bogYol = s => /bog'i|Qizil/.test(RT.sec(s)[1]), mallYol = s => /Mall/.test(RT.sec(s)[1]);

// ---------- Yer, yo'llar, maydonlar ----------
const area2 = p => { let a = 0; for (let i = 0, n = p.length; i < n; i += 2) { const j = (i + 2) % n; a += p[i] * p[j + 1] - p[j] * p[i + 1]; } return a; };
function flat(P, N, U, C, ring, holes, y, t, col) {
  const v = r => { const o = []; for (let i = 0; i < r.length; i += 2) o.push(new THREE.Vector2(r[i] / 10, r[i + 1] / 10)); return o; }, a = v(ring), h = (holes || []).map(v), all = [...a, ...h.flat()]; let f; try { f = THREE.ShapeUtils.triangulateShape(a, h); } catch (e) { return; }
  _c.set(col); for (const q of f) { const [A, B, D] = q.map(i => all[i]), up = (B.x - A.x) * (D.y - A.y) - (B.y - A.y) * (D.x - A.x) < 0; for (const k of up ? [A, B, D] : [A, D, B]) { P.push(k.x, y, k.y); N.push(0, 1, 0); U.push(k.x / t, k.y / t); C.push(_c.r, _c.g, _c.b); } }
}
function ribbon(P, N, U, C, pts, w, y, t, col) {
  _c.set(col); const n = pts.length / 2, L = []; for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1); let dx = pts[b * 2] - pts[a * 2], dz = pts[b * 2 + 1] - pts[a * 2 + 1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; const x = pts[i * 2] / 10, z = pts[i * 2 + 1] / 10; L.push([x - dz * -w / 2, z + dx * -w / 2, x + dz * -w / 2, z - dx * -w / 2]); }
  for (let i = 0; i < n - 1; i++) { const [a, b, c, d] = L[i], [e, f, g, h] = L[i + 1], T = [[a, b], [e, f], [c, d], [c, d], [e, f], [g, h]], s = (e - a) * (d - b) - (f - b) * (c - a); for (const k of s < 0 ? T : [T[0], T[2], T[1], T[3], T[5], T[4]]) { P.push(k[0], y, k[1]); N.push(0, 1, 0); U.push(k[0] / t, k[1] / t); C.push(_c.r, _c.g, _c.b); } }
}
function mesh(f, m) { const P = [], N = [], U = [], C = []; f(P, N, U, C); if (!P.length) return; const g = new THREE.BufferGeometry(), A = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); A('position', P, 3); A('normal', N, 3); A('uv', U, 2); A('color', C, 3); let e; for (const q of bolak(g)) { e = new THREE.Mesh(q, m); e.receiveShadow = true; city.add(e); } return e; }
function groundAll(d) {
  const lift = m => m;
  { const m = RT.C, c = Math.cos(m.ry), n = Math.sin(m.ry), q = [[-19, -127], [19, -127], [19, 127], [-19, 127]].flatMap(([x, z]) => [(m.x + x * c + z * n) * 10, (m.z - x * n + z * c) * 10]); const G0 = 60, X0 = Math.floor(Math.min(q[0], q[2], q[4], q[6]) / 10 / G0) * G0, X1 = Math.ceil(Math.max(q[0], q[2], q[4], q[6]) / 10 / G0) * G0, Z0 = Math.floor(Math.min(q[1], q[3]) / 10 / G0) * G0, Z1 = Math.ceil(Math.max(q[5], q[7]) / 10 / G0) * G0, sq = (x, z, X, Z) => [x * 10, z * 10, X * 10, z * 10, X * 10, Z * 10, x * 10, Z * 10];
    mesh((...a) => { for (let x = -2400; x < 300; x += G0) for (let z = -360; z < 2340; z += G0) if (!(x >= X0 && x < X1 && z >= Z0 && z < Z1)) flat(...a, sq(x, z, x + G0, z + G0), 0, -.42, 2.5, '#cfcac0'); flat(...a, sq(X0, Z0, X1, Z1), [q], -.42, 2.5, '#cfcac0');
      for (let x = -4800; x < 2700; x += 300) for (let z = -2760; z < 4740; z += 300) if (!(x >= -2400 && x < 300 && z >= -360 && z < 2340)) flat(...a, sq(x, z, x + 300, z + 300), 0, -.42, 2.5, '#a7ab98'); }, MAT.gran); }
  mesh((...a) => { for (const g of d.G) if (g[0] === 2) flat(...a, g[1], g[2], -.34, 2, '#d9d3c8'); }, lift(MAT.brus, 1));
  mesh((...a) => { for (const g of d.G) if (g[0] === 0) flat(...a, g[1], g[2], -.27, 3, '#e2ddc6'); }, lift(MAT.mays, 2));
  mesh((...a) => { for (const g of d.G) if (g[0] === 1) flat(...a, g[1], g[2], -.22, 6, '#10b2e2'); for (const w of d.W) ribbon(...a, w[1], w[0] / 10, -.22, 6, '#2b9fc0'); }, lift(MAT.suv, 3));
  mesh((...a) => { for (const r of d.R) if (r[0] === 4) ribbon(...a, r[2], r[1] / 10, -.16, 2, '#d8d2c6'); }, lift(MAT.brus, 4));
  mesh((...a) => { for (const r of d.R) if (r[0] < 4) ribbon(...a, r[2], r[1] / 10, -.1 + (3 - r[0]) * .02, 3.75, '#e4e9f0'); }, lift(MAT.asph, 5));
}

// ---------- Binolar ----------
const SHOPS = [['KIYIMLAR', '#26364a', '#f0ece2'], ['NONVOYXONA', '#7a4a24', '#f4e6c8'], ['CHOYXONA', '#1f4a42', '#ecdfc0'], ['KITOBLAR', '#5e2028', '#efe6d6'], ['DORIXONA', '#1e5a3c', '#ffffff'], ['OSH MARKAZI', '#6b2a1c', '#f2dfba'], ['OPTIKA', '#2b2e33', '#dfe3e6'], ['GULLAR', '#3d5a36', '#f3efe2'], ['SARTAROSHXONA', '#30343a', '#e8e4da'], ['OZIQ-OVQAT', '#23503a', '#f5f2e6']];
function wall(b, A, B, y0, y1, key, col, uo) { // tashqi devor, tekstura bino bo'ylab uzluksiz
  const g = new THREE.BufferGeometry(), t = TILE[key], L = Math.hypot(B[0] - A[0], B[1] - A[1]), u0 = uo / t[0], u1 = (uo + Math.max(3, Math.round(L / 3) * 3)) / t[0], v1 = (y1 - y0) / t[1];
  g.setAttribute('position', new THREE.Float32BufferAttribute([A[0], y0, A[1], B[0], y0, B[1], B[0], y1, B[1], A[0], y0, A[1], B[0], y1, B[1], A[0], y1, A[1]], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([u0, 0, u1, 0, u1, v1, u0, 0, u1, v1, u0, v1], 2)); g.computeVertexNormals(); b.add(g, 0, 0, 0, col, { m: key, own: [1, 1] });
}
function building(b, d, i, near, only) {
  const [p, hd, s, c0, rc, dm] = d.B[i], ccw = area2(p) > 0, n = p.length / 2, pt = k => [p[k * 2] / 10, p[k * 2 + 1] / 10], h = hd / 10, q = hash(i), big = Math.abs(area2(p)) / 200;
  const X0 = pt(0)[0], Z0 = pt(0)[1]; if (Math.hypot(X0 + 1186, Z0 - 956) < 24) return; const uzun = h > 55 && Math.hypot(X0 + 835, Z0 - 565) < 130, uy8 = Z0 < 660 && X0 > -1520 && X0 < -960 && h > 15 && h < 30;
  const pav = (X0 > -1352 && X0 < -905 && Z0 > 668 && Z0 < 1086 && h < 14) || (X0 > -1340 && X0 < -740 && Z0 > 640 && Z0 < 1440 && h < 8);
  const house = !pav && (h < 6.2 || (s === 1 && h < 8)), key = pav ? 'foye' : s === 5 ? 'blvd' : uzun ? 'slab19' : uy8 ? 'park8' : house ? (q < .45 ? 'gisht' : 'suvoq') : h > 38 || s === 3 ? (q < .5 ? 'jw' : 'sqb') : s === 4 ? (q < .5 ? 'tosh' : 'uy') : s === 0 ? 'suvoq' : h > 11 && q < .72 ? 'panel' : q < .86 ? 'uy' : 'tosh';
  const col = new THREE.Color(c0).lerp(_c.set('#ffffff'), s === 5 || uzun || uy8 ? 1 : h > 38 || s === 3 ? .85 : .62).multiply(_c.set(s === 5 ? ['#f3e8d6', '#f1e3cd', '#efe8da', '#f4e8d0', '#efe0ca', '#f3e8d6'][Math.floor(hash(Math.round(pt(0)[0] / 95) * 3 + Math.round(pt(0)[1] / 95) * 7) * 6)] : '#ffffff')).getStyle(), fh = s === 5 ? 3.3 : uzun || uy8 ? 3.2 : TILE[key][1] === 14.4 ? 3.6 : 3, fl = Math.max(1, Math.floor((h - (s === 5 ? 4.2 : .5)) / fh)), base = house || pav ? 0 : Math.max(0, h - fl * fh - .1); let uo = Math.floor(q * 40) * 3;
  let P2 = []; for (let k = 0; k < n; k++) P2.push(ccw ? pt(k) : pt(n - 1 - k)); // devor tashqariga qaragan tartib
  for (let k = 0; k < n; k++) {
    const B = P2[k], A = P2[(k + 1) % n], L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < .3) continue;
    if (!only && base > .15) wall(b, A, B, -.1, base, s === 5 ? 'ark' : uy8 || uzun ? 'plita' : 'gran', s === 5 ? '#ece4d5' : uy8 || uzun ? '#cfccc4' : '#a9a49a', 0); if (!only) wall(b, A, B, base, h, key, col, house ? uo : L < 2.2 ? 1000 : s === 5 ? k * 6 : uo); uo += L;
    if (pav && !only) { const nx = -(B[1] - A[1]) / L, nz = (B[0] - A[0]) / L; b.at((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, Math.atan2(nx, nz)); b.box(L + 2, .4, 1.4, 0, h - .1, .4, '#6d4a38', { m: 'yog' }); for (let x = -L / 2; x <= L / 2 + .1; x += Math.max(2, L / Math.max(1, Math.round(L / 3)))) b.box(.22, h, .22, x, 0, .9, '#4a3b33', { m: 'yog' }); b.at(); }
    if (!near || pav || dm > 60 || L < 4) continue;
    const mx = (A[0] + B[0]) / 2, mz = (A[1] + B[1]) / 2, rs = RT.near(mx, mz), f = RT.at(rs), nx = -(B[1] - A[1]) / L, nz = (B[0] - A[0]) / L, D = Math.hypot(f.x - mx, f.z - mz), out = ((f.x - mx) * nx + (f.z - mz) * nz) / D; if (out < (s === 5 ? -.45 : .3) || D > 62) continue;
    b.at(mx, mz, Math.atan2(nx, nz)); // endi: x - devor bo'ylab, +z - ko'chaga
    if (s === 5) { // Boulevard (surat bo'yicha): pastda ustunlar orasida to'rtburchak vitrina, har qavatda tosh balyustradali balkon, chiqib turgan ustunli ravoqlar va chuqur karniz
      const PL = { m: 'plita' }, KR = '#e3d6be', OQ = '#ece1cc', near2 = D < 36, n2 = Math.max(1, Math.round(L / 4.6)), w = L / n2, top = base - .55;
      const karniz = (x, W, y, d) => { b.box(W, .34, d * .45, x, y - .72, d * .22, KR, PL).box(W + .24, .2, d * .7, x, y - .38, d * .35, OQ, PL).box(W + .5, .2, d, x, y - .18, d * .5, OQ, PL).box(W + .3, .14, d * .8, x, y + .02, d * .4, KR, PL); if (D < 30) for (let k = -W / 2 + .3; k < W / 2; k += .62) b.box(.2, .2, d * .3, x + k, y - .56, d * .5, OQ, PL); };
      const balus = (x, W, y, d) => { b.box(W, .2, d, x, y - .02, d / 2, OQ, PL).box(W - .3, .16, d * .72, x, y - .18, d * .36, KR, PL).box(W, .13, .2, x, y + .98, d - .1, OQ, PL).box(W, .1, .22, x, y + .18, d - .1, OQ, PL); for (const q of [-1, 1]) b.box(.24, .82, .24, x + q * (W / 2 - .12), y + .2, d - .12, OQ, PL).box(.18, .12, d - .1, x + q * (W / 2 - .09), y + .98, d / 2, OQ, PL); const g = new THREE.PlaneGeometry(W - .4, .74), u = g.attributes.uv, k = Math.max(1, Math.round((W - .4) / 1.6)); for (let i = 0; i < 4; i++) u.setX(i, u.getX(i) * k); b.add(g, x, y + .62, d - .1, '#ffffff', { m: 'balus', own: [1, 1] }); if (D < 28) for (const q of [-1, 1]) b.add(new THREE.PlaneGeometry(d - .3, .74), x + q * (W / 2 - .1), y + .62, d / 2, '#ffffff', { m: 'balus', own: [1, 1], ry: Math.PI / 2 }); };
      const ustun = (x, y0, y1, z, W) => b.box(W, y1 - y0, W * .8, x, y0, z, KR, PL).box(W + .22, .5, W * .8 + .2, x, y0, z, OQ, PL).box(W + .3, .22, W * .8 + .28, x, y1 - .24, z, OQ, PL).box(W + .16, .22, W * .8 + .14, x, y1 - .52, z, OQ, PL).box(W * .16, y1 - y0 - 1.4, .03, x - W * .2, y0 + .7, z + W * .4 + .005, '#c4b698', PL).box(W * .16, y1 - y0 - 1.4, .03, x + W * .2, y0 + .7, z + W * .4 + .005, '#c4b698', PL);
      karniz(0, L + .4, h, 1.15); b.box(L + .3, .5, .5, 0, base - .5, .25, KR, PL).box(L + .5, .18, .75, 0, base - .06, .36, OQ, PL);
      if (near2 && L > 5) for (let j = 0; j < n2; j++) { const x = -L / 2 + (j + .5) * w, W = w - .95, nm = Math.floor(hash(i + j * 11 + k) * NOM.length), u = XONA[nm] * 4, [t, bg, fg] = NOM[nm], e = hash(i * 3 + j * 7 + k), hh = Math.min(4, top - .75);
        b.box(W, hh, .06, x, .05, .06, '#ffffff', { m: 'vitrina', uo: u + 2 - W / 2, vo: .05 }).box(W, .1, .16, x, hh + .02, .1, '#23211f', { m: 'metal' }).box(W, top - hh - .1, .12, x, hh + .1, .08, bg, { m: 'shine' }).harf(t, Math.min(W * .72, .24 * t.length), x, hh + .1 + (top - hh - .1) / 2, .16, 0, fg, DOKF, 6, .03); for (const q of [-1, 1]) b.box(.09, hh, .14, x + q * (W / 2 - .05), .05, .1, '#23211f', { m: 'metal' });
        if (e < .3) { const cc = ['#7c2f2c', '#2f5748', '#2c4766', '#ddd3c0'][Math.floor(e * 13)]; b.add(new THREE.BoxGeometry(W, .05, 1.35), x, hh - .1, .82, cc, { m: 'suvoq', rx: .3 }).box(W, .22, .03, x, hh - .52, 1.46, cc, { m: 'suvoq' }); } }
      if (near2) for (let j = 0; j <= n2; j++) ustun(Math.max(-L / 2 + .4, Math.min(L / 2 - .4, -L / 2 + j * w)), 0, base - .45, .3, .74);
      { const nw = Math.max(1, Math.round(L / 3)), w3 = L / nw, per = 4; for (let v = 0; v < nw; v++) { const x = -L / 2 + (v + .5) * w3, ph = (v + 1) % per, W = 2.7; // har 4 oraliqda bitta chiqib turgan ustunli ravoq
          if (ph === 0 && nw > 1) { const X = W / 2 + .15, dp = 1.35; if (D < 48) for (const q of [-1, 1]) ustun(x + q * X, base, h + .5, dp - .2, .52); for (let f2 = 1; f2 < fl; f2++) balus(x, W + .3, base + f2 * 3.3, dp - .05); b.box(W + 1.1, .5, dp + .1, x, h + .3, dp / 2, KR, PL); karniz(x, W + 1.3, h + 1.6, dp + .75); }
          else for (let f2 = 1; f2 < fl; f2++) { if ((f2 + v) % 3 === 0 && D < 40) { const y = base + f2 * 3.3; b.box(1.9, .12, .5, x, y + .02, .26, OQ, PL).add(new THREE.PlaneGeometry(1.86, .92), x, y + .6, .5, '#ffffff', { m: 'panjara' }); } else if (ph !== 2 || f2 % 2) balus(x, 2.35, base + f2 * 3.3, .92); } } }
    } else if (house) {
      for (let w = -L / 2 + 1.6; w < L / 2 - 1; w += 3.2) b.box(1.25, 1.45, .08, w, 1.15, .03, '#1e262a', { m: 'oyna' }).box(1.45, .1, .16, w, 2.62, .05, '#e6e0d4', { m: 'suvoq' }).box(1.45, .08, .2, w, 1.06, .07, '#cfc8ba', { m: 'suvoq' }).box(.07, 1.45, .1, w, 1.15, .06, '#e6e0d4').box(.07, 1.5, .1, w - .64, 1.12, .06, '#e6e0d4').box(.07, 1.5, .1, w + .64, 1.12, .06, '#e6e0d4');
      b.box(L + .5, .16, .5, 0, h - .12, .18, '#8d6a4a', { m: 'yog' });
    } else {
      if (L > 9 && D < 48 && key !== 'suvoq' && hash(i * 7 + k) < .72) {
        const W = Math.floor(L / 3) * 3 - .4, Q = Math.max(1, Math.floor(W / 6)); b.box(W, 3.1, .12, 0, .1, .05, '#ffffff', { m: 'vitrina', uo: Math.floor(q * 8) * 4, vo: .1 }).box(W + .4, .16, .75, 0, 3.28, .36, '#7d7a73', { m: 'suvoq' });
        for (let j = 0; j <= Q; j++) b.box(.3, 3.3, .3, -W / 2 + j * W / Q, 0, .12, '#b7b0a2', { m: 'gran' }); for (let j = 0; j < Q; j++) if (hash(i * 3 + j + k) < .8) { const [t, bg, fg] = NOM[Math.floor(hash(i * 5 + j * 3 + k) * NOM.length)], x = -W / 2 + (j + .5) * W / Q; b.box(4.5, .72, .16, x, 2.52, .2, bg, { m: 'shine' }).harf(t, Math.min(3.6, .34 * t.length), x, 2.88, .3, 0, fg, DOKF, 6, .03); }
      }
      if (key === 'panel') for (let y = Math.max(3.4, base + 3); y + 2.6 < h; y += 3) for (let x = -L / 2 + 4.5; x < L / 2 - 2; x += 6) { const e = hash(i + x * 3 + y), cc = ['#cfc8ba', '#b7bdb9', '#c9b79c', '#d8d3c7'][Math.floor(e * 4)]; b.box(2.7, .14, 1.15, x, y + .05, .57, '#b5ae9f', { m: 'suvoq' }).box(2.7, .95, .07, x, y + .15, 1.12, cc, { m: 'suvoq' }).box(.07, .95, 1.1, x - 1.32, y + .15, .57, cc, { m: 'suvoq' }).box(.07, .95, 1.1, x + 1.32, y + .15, .57, cc, { m: 'suvoq' }); if (e < .6) b.box(2.66, 1.5, .04, x, y + 1.1, 1.1, '#5e6d74', { m: 'oyna' }).box(2.75, .1, 1.2, x, y + 2.6, .57, '#aaa598', { m: 'suvoq' }).box(.06, 1.5, .07, x - .6, y + 1.1, 1.13, '#e4e1da').box(.06, 1.5, .07, x + .6, y + 1.1, 1.13, '#e4e1da'); }
      b.box(L + .3, .5, .35, 0, h - .1, .1, '#c4bdaf', { m: 'suvoq' });
    }
    b.at();
  }
  if (only) return;
  if (uy8 && big > 260) for (let k = 0; k < n; k++) { const V = P2[k], A = P2[(k + n - 1) % n], C = P2[(k + 1) % n], la = Math.hypot(A[0] - V[0], A[1] - V[1]), lc = Math.hypot(C[0] - V[0], C[1] - V[1]); if (la < 12 || lc < 12 || hash(i * 3 + k) > .62) continue; const a = [(A[0] - V[0]) / la, (A[1] - V[1]) / la], e = [(C[0] - V[0]) / lc, (C[1] - V[1]) / lc]; if (Math.abs(a[0] * e[0] + a[1] * e[1]) > .2 || a[0] * e[1] - a[1] * e[0] > 0 === area2(P2.flat()) > 0) continue; // tepa qavatda oq penthauslar
    b.at(V[0] + (a[0] + e[0]) * 5.6, V[1] + (a[1] + e[1]) * 5.6, Math.atan2(-e[1], e[0])); b.box(10, 3, 10, 0, h, 0, '#ffffff', { m: 'park8' }).box(11.4, .35, 11.4, 0, h + 3, 0, '#f4f5f3', { m: 'plita' }).box(5, 1.8, 4, 1, h + 3.3, 1, '#6d4334', { m: 'suvoq' }); b.at(); }
  if (s === 5 && big > 260) for (let k = 0; k < n; k++) { // burchaklarda bir qavat baland pavilonlar, qora tomli (213-surat)
    const V = P2[k], A = P2[(k + n - 1) % n], C = P2[(k + 1) % n], la = Math.hypot(A[0] - V[0], A[1] - V[1]), lc = Math.hypot(C[0] - V[0], C[1] - V[1]); if (la < 17 || lc < 17) continue; const a = [(A[0] - V[0]) / la, (A[1] - V[1]) / la], e = [(C[0] - V[0]) / lc, (C[1] - V[1]) / lc]; if (Math.abs(a[0] * e[0] + a[1] * e[1]) > .2 || a[0] * e[1] - a[1] * e[0] > 0 === area2(P2.flat()) > 0) continue;
    const X = V[0] + (a[0] + e[0]) * 7.2, Z = V[1] + (a[1] + e[1]) * 7.2; b.at(X, Z, Math.atan2(-e[1], e[0])); b.box(13.6, 3.3, 13.6, 0, h - .1, 0, '#f3e8d6', { m: 'blvd' }).box(15.2, .45, 15.2, 0, h + 3.2, 0, '#ece1cc', { m: 'plita' }).box(14.6, .3, 14.6, 0, h + 2.9, 0, '#e3d6be', { m: 'plita' }).box(13.8, .5, 13.8, 0, h + 3.6, 0, '#44454e', { m: 'suvoq' }).box(7, .5, 7, 0, h + 4, 0, '#4b4c55', { m: 'suvoq' }); for (let i = 0; i < 5; i++) b.box(.8, 1.1, .8, -5 + i * 2.4, h + 4, (i % 2 ? 4 : -4), '#cfc6b4', { m: 'plita' }); b.at(); }
  // Tom
  const rcol = s === 5 ? '#4b4c55' : '#' + new THREE.Color(rc).lerp(_c.set('#8b8379'), .55).getHexString(); if (house && n <= 6 && big < 420) { let cx = 0, cz = 0; for (const v of P2) { cx += v[0] / n; cz += v[1] / n; } for (let k = 0; k < n; k++) { const B = P2[k], A = P2[(k + 1) % n], e = v => [v[0] + (v[0] - cx) * .06, h, v[1] + (v[1] - cz) * .06]; b.poly([e(A), e(B), [cx, h + 1.6, cz]], rcol, { m: 'suvoq' }); } }
  else { const v = P2.map(q => new THREE.Vector2(q[0], q[1])), y = h + (house ? 0 : .02); let t = []; try { t = THREE.ShapeUtils.triangulateShape(v.slice(), []); } catch (e) {} for (const f of t) { const T = f.map(i => [v[i].x, y, v[i].y]), up = (T[1][0] - T[0][0]) * (T[2][2] - T[0][2]) - (T[1][2] - T[0][2]) * (T[2][0] - T[0][0]) < 0; b.poly(up ? T : [T[0], T[2], T[1]], rcol, { m: 'suvoq' }); } }
}
function streetPart(b, s0, s1) { // yugurish yo'li: qoplama, bordyur, yo'lak, chiziqlar, chiroqlar
  const ev = (l, s) => typeof l === 'function' ? l(s) : l, Lf = k => s => -RT.lr(s)[0] + k, Rf = k => s => RT.lr(s)[1] + k;
  const strip = (l0, l1, y, key, col, a, z, hole) => { const t = TILE[key][0], g = new THREE.BufferGeometry(), P = [], U = []; for (let s = a, e; s < z - .001; s = e) { e = Math.min(z, s + (RT.curve(s - 2, s + 6) > 1 / 160 ? 1 : 4)); if (hole && inMall(s + 2)) continue; const A = RT.at(s, {}), B = RT.at(e, {}), v = (f, l) => [f.x + Math.cos(f.h) * l, y, f.z + Math.sin(f.h) * l], q = [ev(l0, s), ev(l1, s), ev(l1, e), ev(l0, e)], p = [v(A, q[0]), v(A, q[1]), v(B, q[2]), v(B, q[3])], u = [[q[0], s], [q[1], s], [q[2], e], [q[3], e]]; for (const i of [0, 1, 2, 0, 2, 3]) { P.push(...p[i]); U.push(u[i][0] / t, u[i][1] / t); } } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals(); b.add(g, 0, 0, 0, col, { m: key, own: [1, 1] }); };
  const side = (l, y0, y1, col, a, z) => { const A = RT.at(a, {}), B = RT.at(z, {}), v = (f, y, s) => [f.x + Math.cos(f.h) * l(s), y, f.z + Math.sin(f.h) * l(s)], q = [v(A, y0, a), v(B, y0, z), v(B, y1, z), v(A, y1, a)]; b.poly(l(a) > 0 ? q.reverse() : q, col); };
  for (let s = s0; s < s1; s += SEC) {
    const e = Math.min(s1, s + SEC); if (inMall(s) && inMall(e)) continue;
    const [, nm] = RT.sec(s), th = theme(s) !== 'kocha' || mallYol(s), [L, Rr] = RT.lr(s + 20), qz = /Qizil/.test(nm), rk = qz ? 'rezina' : th ? (mallYol(s) ? 'gran' : 'brus') : 'asph'; strip(Lf(0), Rf(0), .02, rk, qz ? '#9a665f' : rk === 'gran' ? '#f1ede6' : rk === 'asph' ? '#e4e9f0' : '#f4eee4', s, e, 1);
    for (let a = s; a < e; a += 4) { if (RT.cross(a + 2) || inMall(a + 2)) continue; if (bogYol(s)) { const z = Math.min(e, a + 4); strip(Lf(-.3), Lf(0), .06, 'gran', '#e6e2da', a, z); strip(Rf(0), Rf(.3), .06, 'gran', '#e6e2da', a, z); side(Lf(-.3), -.3, .06, '#cfcbc2', a, z); side(Rf(.3), -.3, .06, '#cfcbc2', a, z); continue; } const z = Math.min(e, a + 4); if (!th) { strip(Lf(-5.1), Lf(-3.9), .168, 'rezina', '#a83c33', a, z); strip(Rf(3.9), Rf(5.1), .168, 'rezina', '#a83c33', a, z); } strip(Lf(-5.2), Lf(-.2), .16, 'brus', '#f0eadf', a, z); strip(Rf(.2), Rf(5.2), .16, 'brus', '#f0eadf', a, z); strip(Lf(-.2), Lf(0), .17, 'gran', '#e2ded6', a, z); strip(Rf(0), Rf(.2), .17, 'gran', '#e2ded6', a, z); side(Lf(0), .02, .17, '#b5b1a9', a, z); side(Rf(0), .02, .17, '#b5b1a9', a, z); }
    if (!th) {
      const W = L + Rr, xs = [-LANE / 2, LANE / 2]; for (let x = -4.6; x > -L + 2; x -= 3.6) xs.push(x); for (let a = s; a < e; a += 6) if (!RT.cross(a) && !RT.cross(a + 3)) for (const x of xs) strip(x - .065, x + .065, .035, 'suvoq', '#e4e2da', a, a + 3);
      if (W > 10) for (let a = s; a < e; a += 4) if (!RT.cross(a)) { strip(Lf(.3), Lf(.42), .035, 'suvoq', '#e4e2da', a, a + 4); strip(Rf(-.42), Rf(-.3), .035, 'suvoq', '#e4e2da', a, a + 4); }
      // yo'lning hayoti: yangi asfalt yamoqlari, bitum quyilgan yoriqlar, chorraha oldida o'q belgilar
      const YER = (d, l, f) => { const v = RT.at(s + d, {}); if (RT.cross(s + d) || inMall(s + d)) return; b.at(v.x + Math.cos(v.h) * l, v.z + Math.sin(v.h) * l, -v.h, .026); f(); b.at(); };
      for (let i = 0; i < 2; i++) if (hash(s * 3.3 + i * 17) < .55) { const w = 1 + hash(s + i * 5) * 1.5, d = 1.6 + hash(s * 2 + i) * 3.4, l = -L + 2 + hash(s * 9 + i * 3) * (W - 4); YER(6 + i * 17 + hash(s + i) * 8, l, () => { b.add(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), 0, 0, 0, ['#cdd2d9', '#d8dce2', '#f4f6f8'][Math.floor(hash(s + i * 7) * 3)], { m: 'asph' }); for (const [x, z, W2, D2] of [[0, d / 2, w + .08, .06], [0, -d / 2, w + .08, .06], [w / 2, 0, .06, d], [-w / 2, 0, .06, d]]) b.add(new THREE.PlaneGeometry(W2, D2).rotateX(-Math.PI / 2), x, .002, z, '#b4b9c1', { m: 'asph' }); }); }
      if (hash(s * 1.9) < .7) { const uz = hash(s * 4.1) < .5; let x = 0, z = 0, h = uz ? hash(s) * .5 - .25 : 1.35; const l0 = uz ? -1.15 + hash(s * 6) * 2.3 : -L + .8, n = uz ? 34 : Math.floor((W - 2) / .3); YER(12 + hash(s * 8) * 14, l0, () => { for (let i = 0; i < n; i++) { h += (hash(s + i * 3.7) - .5) * 1.7; h += ((uz ? 0 : 1.5) - h) * .3; const nx = x + Math.sin(h) * .3, nz = z - Math.cos(h) * .3, w = .009 + hash(i + s) * .013, px = Math.cos(h) * w, pz = Math.sin(h) * w; b.poly([[x - px, 0, z - pz], [x + px, 0, z + pz], [nx + px, 0, nz + pz], [nx - px, 0, nz - pz]], '#9a9fa7', { m: 'asph' }); x = nx; z = nz; } }); }
      for (let d = 0; d < SEC; d += 4) if (!RT.cross(s + d) && RT.cross(s + d + 22) && !RT.cross(s + d + 18) && RT.curve(s + d - 4, s + d + 8) < 1 / 80) for (const x of [0, LANE]) YER(d + 4, x, () => { const O = { m: 'suvoq' }, A = '#e4e2da', y = .01; b.poly([[-.075, y, 1.6], [.075, y, 1.6], [.075, y, -.7], [-.075, y, -.7]], A, O).poly([[-.3, y, -.7], [.3, y, -.7], [0, y, -1.9]], A, O); if (x) b.poly([[.62, y, .22], [.55, y, .05], [.075, y, .5], [.075, y, .75]], A, O).poly([[1.05, y, -.18], [.46, y, -.22], [.42, y, .42]], A, O); });
      // eski ta'mir yamoqlari va lyuklar
      if (hash(s * 7) < .6) { const f = RT.at(s + 13, {}), x = -L + 1.5 + hash(s * 5) * (W - 3); b.at(f.x + Math.cos(f.h) * x, f.z + Math.sin(f.h) * x, -f.h, .02); b.cyl(.36, .36, .02, 0, 0, 0, '#5a5a58', 28, { m: 'gran' }); b.at(); }
    } else for (const x of [-LANE / 2, LANE / 2]) strip(x - (qz ? .035 : .1), x + (qz ? .035 : .1), .032, qz ? 'suvoq' : 'gran', qz ? '#d8bdb4' : '#cfcac0', s, e, 1);
    if (bogYol(s)) for (const q of [-1, 1]) for (const d of [8, 28]) { const f = RT.at(s + d, {}), l = q * 6.1, x = f.x + Math.cos(f.h) * l, z = f.z + Math.sin(f.h) * l; if (ichida(KOL(), x, z) || ichida(KOL(), x + 2, z + 2) || ichida(KOL(), x - 2, z - 2) || yolda(x, z, 5.6)) continue; b.at(x, z, -f.h, -.05); if (hash(s + d * q) < .5) flowers(b, 0, 0, 1.3, 5); else { bench(b, 0, 0, q); urn(b, 0, 1.5); } b.at(); }
    const ps = (a, l, f) => { if (RT.cross(a) || inMall(a) || inMall(a - 8) || inMall(a + 22) || tor(a)) return; const v = RT.at(a, {}); b.at(v.x + Math.cos(v.h) * l, v.z + Math.sin(v.h) * l, -v.h, .16); f(); b.at(); };
    for (const q of [-1, 1]) { const l = d => q < 0 ? -RT.lr(s + d)[0] : RT.lr(s + d)[1]; ps(s + (q > 0 ? 8 : 26), l(q > 0 ? 8 : 26) + q * .7, () => (/Boulevard|Bulvar/.test(nm) && !bogYol(s) ? fonus : lamp)(b, 0, 0, -q)); if (hash(s * q + 3) < .5) ps(s + 18, l(18) + q * 4.4, () => { bench(b, 0, 0, q); urn(b, 0, 1.5); }); for (let d = 4; d < 40; d += 9) if (hash(s + d * q) < .85 && !mallYol(s + d)) ps(s + d, l(d) + q * 1.9, () => b.box(1.3, .02, 1.3, 0, -.005, 0, '#5a4a38').box(1.4, .05, .08, 0, 0, .7, '#a9a59d').box(1.4, .05, .08, 0, 0, -.7, '#a9a59d').box(.08, .05, 1.4, .7, 0, 0, '#a9a59d').box(.08, .05, 1.4, -.7, 0, 0, '#a9a59d')); }
  }
  // Yo'lak ortidagi maysa, buta va past panjara: faqat bino va ko'cha yo'q joyda
  const near = new Set(); for (let k = s0 / SEC - 1; k <= s1 / SEC; k++) for (const i of CD.S[k] || []) near.add(i); const boxes = [...near].map(i => { const p = CD.B[i][0]; let a = 1e9, b = 1e9, d = -1e9, e = -1e9; for (let k = 0; k < p.length; k += 2) { a = Math.min(a, p[k]); d = Math.max(d, p[k]); b = Math.min(b, p[k + 1]); e = Math.max(e, p[k + 1]); } return [a / 10 - 1.5, b / 10 - 1.5, d / 10 + 1.5, e / 10 + 1.5]; });
  const clear = (s, l) => { const f = RT.at(s, {}), x = f.x + Math.cos(f.h) * l, z = f.z + Math.sin(f.h) * l; return !boxes.some(b => x > b[0] && x < b[2] && z > b[1] && z < b[3]); };
  for (let a = s0; a < s1; a += 4) { if (mallYol(a) || mallYol(a + 8) || theme(a) !== 'kocha' || RT.cross(a - 3) || RT.cross(a + 2) || RT.cross(a + 7) || RT.curve(a - 4, a + 8) > 1 / 60) continue; for (const q of [-1, 1]) { const l = s => (q < 0 ? -RT.lr(s)[0] : RT.lr(s)[1]) + q * 5.3; if (!clear(a + 2, l(a + 2) + q * 2) || !clear(a + 2, l(a + 2) + q * 6)) continue; strip(q < 0 ? s => l(s) - 6.4 : l, q < 0 ? l : s => l(s) + 6.4, .13, 'mays', '#efeedd', a, a + 4);
    const f = RT.at(a + 2, {}); b.at(f.x + Math.cos(f.h) * l(a + 2), f.z + Math.sin(f.h) * l(a + 2), -f.h, .1); b.box(.12, .12, 4, 0, 0, 0, '#c9c5bb'); if (hash(Math.floor(a / 20) * q + 5) < .6) { devor(b, .7, .66, 4.02, q * .8, 0, 0, a * q, 4); } b.at(); } }
  // Piyodalar o'tish joylari
  for (const [i0, i1] of CD.X) { const a = i0 * CD.step, z = i1 * CD.step; if (a < s0 || a >= s1 || z - a < 14 || inMall(a)) continue; const [L, W] = RT.lr(a); for (const m of [a + 1, z - 4]) { if (RT.curve(m, m + 3) > .02) continue; for (let x = -L + .5; x < W - .4; x += 1) strip(x, x + .5, .037, 'suvoq', '#e6e4dc', m, m + 3); } }
}
function light3(b, x, z, ry, arm) { const M = { m: 'metal' }; b.at(x, z, ry, .1); b.cyl(.07, .1, 5.6, 0, 0, 0, '#5b6167', 12, M).box(Math.abs(arm), .1, .1, arm / 2, 5.45, 0, '#5b6167', M); for (const [u, y] of [[arm, 4.55], [0, 2.7]]) { b.rbox(.34, .98, .2, u, y, .06, '#1d2022', .05); ['#5a1512', '#5a4212', '#2fa566'].forEach((c, i) => b.cyl(.1, .1, .03, u, y + .74 - i * .29, .17, c, 14, i === 2 ? { glow: 1, rx: Math.PI / 2 } : { rx: Math.PI / 2 })); } b.at(); }
const signsPart = (b, s0, s1) => {
  for (const [i0, i1] of CD.X) { const a = i0 * CD.step - 1, z = i1 * CD.step + 3; if (a < s0 || a >= s1 || z - a < 16 || inMall(a) || inMall(z) || RT.curve(a - 6, a) > .02) continue; const f = RT.at(a, {}), [L, W] = RT.lr(a), c = Math.cos(f.h), n = Math.sin(f.h); light3(b, f.x + c * (W + .9), f.z + n * (W + .9), -f.h, -3.4); if (L < 20) light3(b, f.x - c * (L + .9), f.z - n * (L + .9), -f.h, 3.4);
    const nm = RT.sec(z + 12)[1]; if (!nm || nm === 'Srkver') continue; const g = RT.at(z + 5, {}), w = RT.lr(z + 5)[1] + 1.3; b.at(g.x + Math.cos(g.h) * w, g.z + Math.sin(g.h) * w, -g.h, .15); b.cyl(.04, .05, 3.5, 0, 0, 0, '#5b6167', 12, { m: 'metal' }).rbox(2.5, .62, .06, 0, 2.95, .03, '#1f4a7c', .03).sign(nm.replace(/'/g, '‘'), 2.42, .56, 0, 3.26, .075, 0, '#1f4a7c', '#ffffff'); b.at(); }
};
const stops = (b, s0, s1) => { // haqiqiy bekat va metro joylari
  for (let i = 0; i < CD.bus.length; i += 2) { const x = CD.bus[i] / 10, z = CD.bus[i + 1] / 10, s = RT.near(x, z), f = RT.at(s, {}), lr = RT.lr(s), sd = (x - f.x) * Math.cos(f.h) + (z - f.z) * Math.sin(f.h) > 0 ? 1 : -1; if (s < s0 || s >= s1 || inMall(s) || RT.cross(s)) continue;
    b.at(f.x + Math.cos(f.h) * (sd > 0 ? lr[1] + 4 : -lr[0] - 4), f.z + Math.sin(f.h) * (sd > 0 ? lr[1] + 4 : -lr[0] - 4), -f.h + (sd > 0 ? -Math.PI / 2 : Math.PI / 2), .16); const M = { m: 'metal' }; for (const e of [-2, 2]) b.box(.08, 2.5, .08, e, 0, -.6, '#4d5358', M).box(.08, 2.5, .08, e, 0, .6, '#4d5358', M); b.rbox(4.6, .12, 1.9, 0, 2.5, 0, '#5b6167', .04, M).box(4, 1.7, .03, 0, .5, -.64, '#7d9196', { m: 'oyna' }).box(3.2, .07, .45, 0, .48, -.3, '#c9a37c', { m: 'yog' }).box(1.6, .34, .05, 0, 2.13, .62, '#26486a').sign('BEKAT', 1.5, .3, 0, 2.3, .66, 0, '#26486a', '#ffffff'); b.at(); }
  for (const [n, x, z] of CD.metro) { const X = x / 10, Z = z / 10, s = RT.near(X, Z), f = RT.at(s, {}), lr = RT.lr(s), sd = (X - f.x) * Math.cos(f.h) + (Z - f.z) * Math.sin(f.h) > 0 ? 1 : -1, l = Math.max((sd > 0 ? lr[1] : lr[0]) + 6.4, Math.min(26, Math.hypot(X - f.x, Z - f.z))); if (s < s0 || s >= s1) continue; b.at(f.x + Math.cos(f.h) * sd * l, f.z + Math.sin(f.h) * sd * l, -f.h, .1);
    b.box(5, 1, .25, 0, 0, -3.4, '#c9c4ba', { m: 'gran' }).box(.25, 1, 7, -2.5, 0, 0, '#c9c4ba', { m: 'gran' }).box(.25, 1, 7, 2.5, 0, 0, '#c9c4ba', { m: 'gran' }).box(4.6, .1, 6.6, 0, .05, 0, '#1d2022').cyl(.07, .07, 4.4, 3, 0, 3.4, '#50555a', 12, { m: 'metal' }).rbox(1.1, 1.1, .2, 3, 4.3, 3.4, '#a3262c', .08).sign('M', .8, .8, 3, 4.85, 3.51, 0, '#a3262c', '#ffffff').box(3.6, .5, .1, 0, 1.15, 3.55, '#26486a').sign(n.toUpperCase().replace(/'/g, '‘'), 3.5, .44, 0, 1.4, 3.61, 0, '#26486a', '#ffffff'); b.at(); }
};

// ---------- Bo'laklab qurish: faqat oldindagi kvartallar xotirada turadi ----------
const parts = new Map();
// partG - bo'lib-bo'lib quriladi: har kadrda bir necha millisekund, shunda o'yin tutilmaydi
function part(g) { let r; const G = partG(g); do r = G.next(); while (!r.done); return r.value; }
function* partG(g) {
  const b = new Builder(), s0 = g * GRP, s1 = Math.min(RT.L, s0 + GRP); if (s0 >= RT.L) return null; seed = 1000 + g * 37; const seen = new Set();
  for (let k = s0 / SEC; k < s1 / SEC; k++) for (const i of CD.S[k] || []) if (!seen.has(i)) { seen.add(i); const e = seed; building(b, CD, i, true, true); yield; }
  streetPart(b, s0, s1); yield; signsPart(b, s0, s1); yield;
  // Bulvar o'rtasi: gulzor, kafe va favvoralar yon tomonda
  for (let s = s0; s < s1; s += 20) if (/Boule/.test(RT.sec(s)[1]) && RT.curve(s - 14, s + 14) < .01) for (const q of [-1, 1]) { const at = (d, l) => { const f = RT.at(s + d, {}); b.at(f.x + Math.cos(f.h) * q * l, f.z + Math.sin(f.h) * q * l, -f.h, .16); }, h = hash(s * q + 3); at(6, 5.6 + 3.4); if (h < .7) cafe(b, 0, 0, h < .35 ? '#efe8d8' : '#c8562f'); at(12, 5.6 + 1.1); flowers(b, 0, 0, 1.1, 4.4); yield; }
  // Bulvar ustidagi chiroqli iplar
  for (let s = s0 + 4; s < s1; s += 16) if (/Boule/.test(RT.sec(s)[1]) && RT.curve(s - 8, s + 8) < .01) { const f = RT.at(s, {}), W = 7.4, Y = 7.1; b.at(f.x, f.z, -f.h, .16); for (const q of [-1, 1]) b.cyl(.045, .07, Y + .15, q * W, 0, 0, '#1d2022', 10, { m: 'metal' }).cyl(.13, .16, .4, q * W, 0, 0, '#1d2022', 12, { m: 'metal' }).ball(.09, q * W, Y + .2, 0, '#1d2022', { m: 'metal' }); const y = t => Y - 1.25 * (1 - (2 * t - 1) ** 2), n = 34; for (let i = 0; i < n; i++) { const a = i / n, c = (i + 1) / n, x0 = -W + a * 2 * W, x1 = -W + c * 2 * W, d = Math.hypot(x1 - x0, y(c) - y(a)); b.box(d, .018, .018, (x0 + x1) / 2, (y(a) + y(c)) / 2, 0, '#26282a', { rz: Math.atan2(y(c) - y(a), x1 - x0) }); if (i) b.add(new THREE.OctahedronGeometry(.065, 1), x0, y(a) - .09, 0, '#ffe9bd', { m: 'lampa' }); } b.at(); yield; }
  const o = (yield* b.doneG())(); o.traverse(e => { if (e.isMesh) { e.castShadow = [MAT.metal, MAT.yog, MAT.shine].includes(e.material); } }); o.g = g; city.add(o); return o;
}
let ALLT = null;
function treesAll() { if (ALLT) return ALLT; const o = []; for (let i = 0; i < CD.T.length; i += 2) { const x = CD.T[i] / 10, z = CD.T[i + 1] / 10, h = hash(x * 3.7 + z * 1.1), f = hash(z * 7 + x), t = h < .42 ? 'chinor' : h < .58 ? 'terak' : h < .76 ? 'archa' : h < .9 ? 'orik' : 'tol'; o.push({ t, x, y: 0, z, r: f * 6.28, s: ({ chinor: .62, terak: .62, archa: .5, orik: .85, tol: .62 })[t] * (.78 + f * .4), v: Math.floor(f * 9), c: .84 + h * .28 }); }
  for (let a = 4; a < RT.L - 4; a += 9) for (const q of [-1, 1]) { const s0 = Math.floor(a / 40) * 40; if ((a > 1540 && /Yangi/.test(RT.sec(a)[1])) || hash(s0 + (a - s0) * q) >= .9 || RT.cross(a) || mallYol(a) || tor(a) || RT.curve(a - 5, a + 5) > .03) continue; const B = theme(a) === 'piyoda', l = q < 0 ? -RT.lr(a)[0] - 1.9 : RT.lr(a)[1] + 1.9, f = RT.at(a, {}), h = hash(a * q + 9); o.push({ t: B ? 'orik' : h < .8 ? 'chinor' : 'terak', x: f.x + Math.cos(f.h) * l, y: .12, z: f.z + Math.sin(f.h) * l, r: h * 40, s: (B ? .74 : h < .8 ? .6 : .6) * (.88 + hash(a) * .26), v: Math.floor(h * 90), c: .88 + h * .25 }); }
  o.push(...PLUS); for (const t of o) if (t.t === 'tol' && !t.q) t.q = 1; const X = (t, cx, cz, r, w, d) => { const k = Math.cos(r), s = Math.sin(r), u = (t.x - cx) * k - (t.z - cz) * s, v = (t.x - cx) * s + (t.z - cz) * k; return Math.abs(u) < w && Math.abs(v) < d; }; return ALLT = o.filter(t => !yolda(t.x, t.z, 5.7) && !X(t, -1086, 1298, -.085, 68, 49) && !X(t, -841, 1379, -.076, 95, 34)); }
// Bog' ichidagi yo'l ustiga hech narsa tushmasin
let BOGN = null; const yolda = (x, z, d) => { if (!BOGN) { BOGN = []; for (let s = 0; s < RT.L; s += 3) if (tor(s)) { const f = RT.at(s, {}); BOGN.push([f.x, f.z]); } } return BOGN.some(q => (q[0] - x) ** 2 + (q[1] - z) ** 2 < d * d); };
let curSec = -1, qurG = null;
/** Yo'lning s nuqtasi atrofini tayyorlaydi. all - hammasini birdaniga */
function stream(s, all) {
  const w = RT.wrap(s), want = []; for (let d = -40; d < 330; d += GRP / 2) { const g = Math.floor(RT.wrap(s + d < 0 ? s + d + RT.L : s + d) / GRP); if (!want.includes(g)) want.push(g); }
  for (const [g, o] of parts) if (!want.includes(g)) { city.remove(o); o.traverse(e => { if (e.isMesh) e.geometry.dispose(); }); parts.delete(g); }
  if (all) { for (const g of want) if (!parts.has(g)) { const o = part(g); if (o) parts.set(g, o); } qurG = null; }
  else { if (qurG && !want.includes(qurG.g)) qurG = null; if (!qurG) for (const g of want) if (!parts.has(g)) { qurG = { g, G: partG(g) }; break; } if (qurG) { const t0 = performance.now(); let r; do r = qurG.G.next(); while (!r.done && performance.now() - t0 < 3); if (r.done) { if (r.value) parts.set(qurG.g, r.value); qurG = null; } } }
  const k = Math.floor(w / 20); if (k !== curSec || all) { curSec = k; const f = RT.at(s + 22, {}); forest.fill(treesAll(), f.x, f.z, f.h); }
  const im = w > RT.m0 - 230 && w < RT.m1 + 30; const zc = im ? RT.loc(w)[1] : 0, ayl = im && Math.abs(zc) < AYL.R + 1 && w > RT.m0 && w < RT.m1; if (KON.length) konYur(w, zc, im, WIND.value); if (im) zina.yur(WIND.value, zc); zina.g.visible = im; for (const g of zallar) g.visible = im && (ayl ? Math.abs(g.z - zc) < (g.uz ? 90 : 300) : g.z > zc - (g.ort || (g.uz ? 46 : 26)) && g.z < zc + (g.uz || 300));
}
async function buildCity(data) {
  CD = data; RT = route(CD); for (const z of ZONES) z.pl = z.pl.map(([n, s]) => ({ n, s })); zalAylana(CD); groundAll(CD);
  { const b = new Builder(); CD.B.forEach((_, i) => building(b, CD, i, false)); const m = b.done()(); m.traverse(e => { e.castShadow = false; }); city.add(m); }
  markaz(); city.add(forest.g);
}
