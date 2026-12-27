// Haqiqiy Toshkent: bino konturlari, ko'chalar, daraxtlar va bekatlar OpenStreetMap'dan (© OpenStreetMap contributors, ODbL).
// Mashhur binolar modeli: DIY0R/tashkent-3d (MIT).
const city = new THREE.Group(); let CD, RT;
const SEC = 40, GRP = 80, hash = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

const day = { top: '#3d74b0', bot: '#c6d3dc', sun: '#fff0da', si: 3.3, hs: '#c6dbf0', hg: '#8f8672', hi: 1.35, sil: '#b3c0c9', lm: 0, ex: 1.28 };
const ZONES = [
  { id: 'city', name: 'Tashkent City', a: 0, start: 40, pl: [['Tashkent City bog‘i', 'tashkent-city-park'], ['Savdo markazi', 700], ['Baland minora', 'nest-one']], env: { ...day } },
  { id: 'teatr', name: 'Navoiy teatri', a: 1500, start: 2350, pl: [['Anhor ko‘prigi', 2060], ['Navoiy teatri', 'navoi-theatre'], ['Tarix muzeyi', 'history-museum']], env: { ...day, top: '#4b7fb4', bot: '#d3d6cf', sun: '#ffe9c8', hs: '#cbdcea', hg: '#94866a', sil: '#b9beb9' } },
  { id: 'xiyobon', name: 'Amir Temur xiyoboni', a: 3700, start: 3760, pl: [['Toshkent kurantlari', 'tashkent-chimes'], ['O‘zbekiston mehmonxonasi', 'hotel-uzbekistan'], ['Temuriylar muzeyi', 'amir-temur-museum']], env: { top: '#34507a', bot: '#bcaea2', sun: '#ffd8b4', si: 1.8, hs: '#aebccf', hg: '#7d7c79', hi: 1.5, sil: '#8c7a82', lm: 1, ex: 1.45 } },
  { id: 'mustaqillik', name: 'Mustaqillik maydoni', a: 5300, start: 5340, pl: [['Navoiy ko‘chasi boshi', 5420], ['Mustaqillik maydoni', 5960], ['Anhor bo‘yi', 6330]], env: { ...day, top: '#4577b0', bot: '#ccd8e0' } },
  { id: 'navoiy', name: 'Navoiy ko‘chasi', a: 6480, start: 6500, pl: [['O‘rda', 6620], ['Navoiy xiyoboni', 7760], ['Xadra', 8330]], env: { ...day, top: '#4b7fb4', bot: '#d6d4c8', sun: '#ffe6c0', hg: '#94866a' } },
  { id: 'chorsu', name: 'Eski shahar', a: 8420, start: 8640, pl: [['Ko‘kaldosh madrasasi', 'kukeldash-madrasah'], ['Chorsu bozori', 'chorsu-bazaar'], ['Eski Juva', 9900]], env: { ...day, top: '#3f79b3', bot: '#d9d6c8', sun: '#ffedcd', hs: '#c9dcee', hg: '#a08c6a', sil: '#bfc1b8' } },
  { id: 'furqat', name: 'Furqat ko‘chasi', a: 10300, start: 10480, pl: [['Toshkent sirki', 'tashkent-circus'], ['Furqat ko‘chasi', 11500], ['Xalqlar do‘stligi', 12080]], env: { top: '#41608c', bot: '#cbbdac', sun: '#ffe0bc', si: 2.5, hs: '#b8c5d8', hg: '#86827b', hi: 1.4, sil: '#a3958f', lm: .55, ex: 1.42 } },
];
const inMall = s => { const r = RT.wrap(s); return r > RT.m0 - 1 && r < RT.m1 + 1; };
const MALLENV = { top: '#e8e2d6', bot: '#d9d2c5', sun: '#fff6e8', si: 1, hs: '#fff8ee', hg: '#a79a86', hi: 2.5, sil: '#d9d2c5', lm: .5, ex: 1.12 };

function route(d) {
  const P = d.route, n = P.length / 2, st = d.step, L = (n - 1) * st, lp = d.loop * st, H = new Float32Array(n), K = new Float32Array(n);
  let last = 0; for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1); let h = Math.atan2(P[b * 2] - P[a * 2], -(P[b * 2 + 1] - P[a * 2 + 1])); while (h - last > Math.PI) h -= 6.283185; while (h - last < -Math.PI) h += 6.283185; H[i] = last = h; }
  for (let i = 1; i < n - 1; i++) K[i] = Math.abs(H[i + 1] - H[i - 1]) / 4;
  const wrap = s => s < 0 ? 0 : s < L ? s : lp + (s - lp) % (L - lp);
  return { L, lp, wrap, m0: d.mall[0] * st, m1: d.mall[1] * st,
    // s - yo'l bo'ylab metr; x, z - joy; h - yo'nalish
    at(s, o = {}) { const w = wrap(s) / st, i = Math.min(n - 2, Math.floor(w)), t = w - i; o.x = (P[i * 2] + (P[i * 2 + 2] - P[i * 2]) * t) / 10; o.z = (P[i * 2 + 1] + (P[i * 2 + 3] - P[i * 2 + 1]) * t) / 10; o.h = H[i] + (H[i + 1] - H[i]) * t; return o; },
    curve(a, b) { let m = 0; for (let s = a; s <= b; s += 4) m = Math.max(m, K[Math.min(n - 1, Math.round(wrap(s) / st))]); return m; },
    near(x, z) { let b = 0, m = 1e18; for (let i = 0; i < n; i++) { const e = (P[i * 2] / 10 - x) ** 2 + (P[i * 2 + 1] / 10 - z) ** 2; if (e < m) { m = e; b = i; } } return b * st; },
    // yo'lak o'qidan chap va o'ng bordyurgacha masofa
    lr(s) { const i = wrap(s) / st / 5, k = Math.min(d.LR.length / 2 - 2, Math.floor(i)), t = i - k; return [(d.LR[k * 2] + (d.LR[k * 2 + 2] - d.LR[k * 2]) * t) / 10, (d.LR[k * 2 + 1] + (d.LR[k * 2 + 3] - d.LR[k * 2 + 1]) * t) / 10]; },
    sec: s => d.sec[Math.min(d.sec.length - 1, Math.floor(wrap(s) / SEC))], cross: s => { const i = wrap(s) / st; return d.X.some(([a, b]) => i >= a && i <= b); } };
}
const fr = {}; const place = (o, s, lx, y = 0) => { RT.at(s, fr); o.position.set(fr.x + Math.cos(fr.h) * lx, y, fr.z + Math.sin(fr.h) * lx); o.rotation.y = -fr.h; return o; };
const zoneOf = s => { const w = RT.wrap(s); let r = ZONES[0]; for (const z of ZONES) if (z.a <= w) r = z; return r; };
// To'siqlar turi: zal ichi, piyodalar yo'li yoki katta ko'cha
const theme = s => inMall(s) ? 'mall' : /Zargar|Srkver|Sakichmon|Zarqaynar/.test(RT.sec(s)[1]) && RT.sec(s)[0] < 95 ? 'piyoda' : 'kocha';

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
function mesh(f, m) { const P = [], N = [], U = [], C = []; f(P, N, U, C); if (!P.length) return; const g = new THREE.BufferGeometry(), A = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); A('position', P, 3); A('normal', N, 3); A('uv', U, 2); A('color', C, 3); const e = new THREE.Mesh(g, m); e.receiveShadow = true; e.frustumCulled = false; city.add(e); return e; }
function groundAll(d) {
  const lift = m => m;
  mesh((...a) => { for (let x = -3000; x < 3000; x += 500) for (let z = -1500; z < 3000; z += 500) flat(...a, [x * 10, z * 10, x * 10 + 5000, z * 10, x * 10 + 5000, z * 10 + 5000, x * 10, z * 10 + 5000], 0, -.42, 3.75, '#dfe3ea'); }, MAT.asph);
  mesh((...a) => { for (const g of d.G) if (g[0] === 2) flat(...a, g[1], g[2], -.34, 2, '#bdb4a4'); }, lift(MAT.brus, 1));
  mesh((...a) => { for (const g of d.G) if (g[0] === 0) flat(...a, g[1], g[2], -.27, 3, '#e2ddc6'); }, lift(MAT.mays, 2));
  mesh((...a) => { for (const g of d.G) if (g[0] === 1) flat(...a, g[1], g[2], -.22, 6, '#3f5f60'); for (const w of d.W) ribbon(...a, w[1], w[0] / 10, -.22, 6, '#3f5f60'); }, lift(MAT.suv, 3));
  mesh((...a) => { for (const r of d.R) if (r[0] === 4) ribbon(...a, r[2], r[1] / 10, -.16, 2, '#d8d2c6'); }, lift(MAT.brus, 4));
  mesh((...a) => { for (const r of d.R) if (r[0] < 4) ribbon(...a, r[2], r[1] / 10, -.1 + (3 - r[0]) * .02, 3.75, '#e9eefa'); }, lift(MAT.asph, 5));
}

// ---------- Binolar ----------
const SHOPS = [['KIYIMLAR', '#26364a', '#f0ece2'], ['NONVOYXONA', '#7a4a24', '#f4e6c8'], ['CHOYXONA', '#1f4a42', '#ecdfc0'], ['KITOBLAR', '#5e2028', '#efe6d6'], ['DORIXONA', '#1e5a3c', '#ffffff'], ['OSH MARKAZI', '#6b2a1c', '#f2dfba'], ['OPTIKA', '#2b2e33', '#dfe3e6'], ['GULLAR', '#3d5a36', '#f3efe2'], ['SARTAROSHXONA', '#30343a', '#e8e4da'], ['OZIQ-OVQAT', '#23503a', '#f5f2e6']];
function wall(b, A, B, y0, y1, key, col, uo) { // tashqi devor, tekstura bino bo'ylab uzluksiz
  const g = new THREE.BufferGeometry(), t = TILE[key], L = Math.hypot(B[0] - A[0], B[1] - A[1]), u0 = uo / t[0], u1 = (uo + Math.max(3, Math.round(L / 3) * 3)) / t[0], v1 = (y1 - y0) / t[1];
  g.setAttribute('position', new THREE.Float32BufferAttribute([A[0], y0, A[1], B[0], y0, B[1], B[0], y1, B[1], A[0], y0, A[1], B[0], y1, B[1], A[0], y1, A[1]], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([u0, 0, u1, 0, u1, v1, u0, 0, u1, v1, u0, v1], 2)); g.computeVertexNormals(); b.add(g, 0, 0, 0, col, { m: key, own: [1, 1] });
}
function building(b, d, i, near) {
  const [p, hd, s, c0, rc, dm] = d.B[i], ccw = area2(p) > 0, n = p.length / 2, pt = k => [p[k * 2] / 10, p[k * 2 + 1] / 10], h = hd / 10, q = hash(i), big = Math.abs(area2(p)) / 200;
  const house = h < 6.2 || (s === 1 && h < 8), key = house ? (q < .45 ? 'gisht' : 'suvoq') : h > 38 || s === 3 ? 'shisha' : s === 4 ? (q < .5 ? 'tosh' : 'uy') : s === 0 ? 'suvoq' : h > 11 && q < .72 ? 'panel' : q < .86 ? 'uy' : 'tosh';
  const col = new THREE.Color(c0).lerp(_c.set('#ffffff'), key === 'shisha' ? .75 : .62).getStyle(), fl = Math.max(1, Math.round((h - .6) / 3)), base = house ? 0 : Math.max(0, h - fl * 3 - .1); let uo = Math.floor(q * 40) * 3;
  let P2 = []; for (let k = 0; k < n; k++) P2.push(ccw ? pt(k) : pt(n - 1 - k)); // devor tashqariga qaragan tartib
  for (let k = 0; k < n; k++) {
    const B = P2[k], A = P2[(k + 1) % n], L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < .3) continue;
    if (base > .15) wall(b, A, B, -.1, base, 'gran', '#a9a49a', 0); wall(b, A, B, base, h, key, col, house ? uo : L < 2.2 ? 1000 : uo); uo += L;
    if (!near || dm > 60 || L < 4) continue;
    const mx = (A[0] + B[0]) / 2, mz = (A[1] + B[1]) / 2, rs = RT.near(mx, mz), f = RT.at(rs), nx = -(B[1] - A[1]) / L, nz = (B[0] - A[0]) / L, D = Math.hypot(f.x - mx, f.z - mz), out = ((f.x - mx) * nx + (f.z - mz) * nz) / D; if (out < .3 || D > 62) continue;
    b.at(mx, mz, Math.atan2(nx, nz)); // endi: x - devor bo'ylab, +z - ko'chaga
    if (house) {
      for (let w = -L / 2 + 1.6; w < L / 2 - 1; w += 3.2) b.box(1.25, 1.45, .08, w, 1.15, .03, '#1e262a', { m: 'oyna' }).box(1.45, .1, .16, w, 2.62, .05, '#e6e0d4', { m: 'suvoq' }).box(1.45, .08, .2, w, 1.06, .07, '#cfc8ba', { m: 'suvoq' }).box(.07, 1.45, .1, w, 1.15, .06, '#e6e0d4').box(.07, 1.5, .1, w - .64, 1.12, .06, '#e6e0d4').box(.07, 1.5, .1, w + .64, 1.12, .06, '#e6e0d4');
      b.box(L + .5, .16, .5, 0, h - .12, .18, '#8d6a4a', { m: 'yog' });
    } else {
      if (L > 9 && D < 48 && key !== 'suvoq' && hash(i * 7 + k) < .72) {
        const W = Math.floor(L / 3) * 3 - .4, Q = Math.max(1, Math.floor(W / 6)); b.box(W, 3.1, .12, 0, .1, .05, '#ffffff', { m: 'vitrina', uo: Math.floor(q * 4) * 3, vo: .1 }).box(W + .4, .16, .75, 0, 3.28, .36, '#7d7a73', { m: 'suvoq' });
        for (let j = 0; j <= Q; j++) b.box(.3, 3.3, .3, -W / 2 + j * W / Q, 0, .12, '#b7b0a2', { m: 'gran' }); for (let j = 0; j < Q; j++) if (hash(i * 3 + j + k) < .8) { const [t, bg, fg] = SHOPS[Math.floor(hash(i * 5 + j * 3 + k) * SHOPS.length)], x = -W / 2 + (j + .5) * W / Q; b.box(4.5, .72, .16, x, 2.52, .2, '#34373a').sign(t, 4.3, .64, x, 2.88, .29, 0, bg, fg); }
      }
      if (key === 'panel') for (let y = Math.max(3.4, base + 3); y + 2.6 < h; y += 3) for (let x = -L / 2 + 4.5; x < L / 2 - 2; x += 6) { const e = hash(i + x * 3 + y), cc = ['#cfc8ba', '#b7bdb9', '#c9b79c', '#d8d3c7'][Math.floor(e * 4)]; b.box(2.7, .14, 1.15, x, y + .05, .57, '#b5ae9f', { m: 'suvoq' }).box(2.7, .95, .07, x, y + .15, 1.12, cc, { m: 'suvoq' }).box(.07, .95, 1.1, x - 1.32, y + .15, .57, cc, { m: 'suvoq' }).box(.07, .95, 1.1, x + 1.32, y + .15, .57, cc, { m: 'suvoq' }); if (e < .6) b.box(2.66, 1.5, .04, x, y + 1.1, 1.1, '#5e6d74', { m: 'oyna' }).box(2.75, .1, 1.2, x, y + 2.6, .57, '#aaa598', { m: 'suvoq' }).box(.06, 1.5, .07, x - .6, y + 1.1, 1.13, '#e4e1da').box(.06, 1.5, .07, x + .6, y + 1.1, 1.13, '#e4e1da'); }
      b.box(L + .3, .5, .35, 0, h - .1, .1, '#c4bdaf', { m: 'suvoq' });
    }
    b.at();
  }
  // Tom
  const rcol = '#' + new THREE.Color(rc).lerp(_c.set('#8b8379'), .55).getHexString(); if (house && n <= 6 && big < 420) { let cx = 0, cz = 0; for (const v of P2) { cx += v[0] / n; cz += v[1] / n; } for (let k = 0; k < n; k++) { const B = P2[k], A = P2[(k + 1) % n], e = v => [v[0] + (v[0] - cx) * .06, h, v[1] + (v[1] - cz) * .06]; b.poly([e(A), e(B), [cx, h + 1.6, cz]], rcol, { m: 'suvoq' }); } }
  else { const v = P2.map(q => new THREE.Vector2(q[0], q[1])), y = h + (house ? 0 : .02); let t = []; try { t = THREE.ShapeUtils.triangulateShape(v.slice(), []); } catch (e) {} for (const f of t) { const T = f.map(i => [v[i].x, y, v[i].y]), up = (T[1][0] - T[0][0]) * (T[2][2] - T[0][2]) - (T[1][2] - T[0][2]) * (T[2][0] - T[0][0]) < 0; b.poly(up ? T : [T[0], T[2], T[1]], rcol, { m: 'suvoq' }); } }
}
// Bino ham, yo'l ham, devor ham yo'q bo'sh joy: orqa hovli maysasi va daraxtlari shu yerga tushadi
let ROADS = null;
function boshYer(a, q) {
  if (!ROADS) { ROADS = new Set(); for (const r of CD.R) { const p = r[2], w = Math.ceil((r[1] / 20 + 2) / 5); for (let i = 0; i + 3 < p.length; i += 2) { const x = p[i] / 10, z = p[i + 1] / 10, X = p[i + 2] / 10, Z = p[i + 3] / 10, n = Math.max(1, Math.ceil(Math.hypot(X - x, Z - z) / 4)); for (let k = 0; k <= n; k++) { const u = Math.floor((x + (X - x) * k / n) / 5), v = Math.floor((z + (Z - z) * k / n) / 5); for (let d = -w; d <= w; d++) for (let e = -w; e <= w; e++) ROADS.add((u + d) * 1e4 + v + e); } } } }
  if (inMall(a - 12) || inMall(a + 12) || RT.cross(a - 3) || RT.cross(a + 2) || RT.cross(a + 7) || RT.curve(a - 4, a + 8) > 1 / 90) return false;
  const k0 = Math.floor(RT.wrap(a) / SEC), l0 = (q < 0 ? -RT.lr(a + 2)[0] : RT.lr(a + 2)[1]) + q * 5.3, f = RT.at(a + 2, {});
  for (const d of [8, 13, 18, 22]) { const x = f.x + Math.cos(f.h) * (l0 + q * d), z = f.z + Math.sin(f.h) * (l0 + q * d); if (ROADS.has(Math.floor(x / 5) * 1e4 + Math.floor(z / 5))) return false; for (let k = k0 - 1; k <= k0 + 1; k++) for (const i of CD.S[k] || []) { const p = CD.B[i][0]; let A = 1e9, B = 1e9, D = -1e9, E = -1e9; for (let j = 0; j < p.length; j += 2) { A = Math.min(A, p[j]); D = Math.max(D, p[j]); B = Math.min(B, p[j + 1]); E = Math.max(E, p[j + 1]); } const m = CD.B[i][1] < 62 ? 14 : 2; if (x > A / 10 - m && x < D / 10 + m && z > B / 10 - m && z < E / 10 + m) return false; } }
  return true;
}
function streetPart(b, s0, s1) { // yugurish yo'li: qoplama, bordyur, yo'lak, chiziqlar, chiroqlar
  const ev = (l, s) => typeof l === 'function' ? l(s) : l, Lf = k => s => -RT.lr(s)[0] + k, Rf = k => s => RT.lr(s)[1] + k;
  const strip = (l0, l1, y, key, col, a, z) => { const t = TILE[key][0], g = new THREE.BufferGeometry(), P = [], U = []; for (let s = a; s < z; s += 4) { const e = Math.min(z, s + 4), A = RT.at(s, {}), B = RT.at(e, {}), v = (f, l) => [f.x + Math.cos(f.h) * l, y, f.z + Math.sin(f.h) * l], q = [ev(l0, s), ev(l1, s), ev(l1, e), ev(l0, e)], p = [v(A, q[0]), v(A, q[1]), v(B, q[2]), v(B, q[3])], u = [[q[0], s], [q[1], s], [q[2], e], [q[3], e]]; for (const i of [0, 1, 2, 0, 2, 3]) { P.push(...p[i]); U.push(u[i][0] / t, u[i][1] / t); } } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals(); b.add(g, 0, 0, 0, col, { m: key, own: [1, 1] }); };
  const side = (l, y0, y1, col, a, z) => { const A = RT.at(a, {}), B = RT.at(z, {}), v = (f, y, s) => [f.x + Math.cos(f.h) * l(s), y, f.z + Math.sin(f.h) * l(s)], q = [v(A, y0, a), v(B, y0, z), v(B, y1, z), v(A, y1, a)]; b.poly(l(a) > 0 ? q.reverse() : q, col); };
  for (let s = s0; s < s1; s += SEC) {
    const e = Math.min(s1, s + SEC); if (inMall(s) && inMall(e)) continue;
    const [, nm] = RT.sec(s), th = theme(s) === 'piyoda' || RT.wrap(s) < RT.m0, [L, Rr] = RT.lr(s + 20), rk = th ? (/Sakich|Zarq/.test(nm) ? 'brus' : 'brusq') : 'asph'; strip(Lf(0), Rf(0), .02, rk, rk === 'brusq' ? '#f2e4dc' : rk === 'asph' ? '#e9eefa' : '#ffffff', s, e);
    for (let a = s; a < e; a += 4) { if (RT.cross(a + 2)) continue; const z = Math.min(e, a + 4); strip(Lf(-5.2), Lf(-.2), .16, 'brus', '#f0eadf', a, z); strip(Rf(.2), Rf(5.2), .16, 'brus', '#f0eadf', a, z); strip(Lf(-.2), Lf(0), .17, 'gran', '#e2ded6', a, z); strip(Rf(0), Rf(.2), .17, 'gran', '#e2ded6', a, z); side(Lf(0), .02, .17, '#b5b1a9', a, z); side(Rf(0), .02, .17, '#b5b1a9', a, z); }
    if (!th) {
      const W = L + Rr, xs = [-LANE / 2, LANE / 2]; for (let x = -4.6; x > -L + 2; x -= 3.6) xs.push(x); for (let a = s; a < e; a += 6) if (!RT.cross(a) && !RT.cross(a + 3)) for (const x of xs) strip(x - .065, x + .065, .035, 'suvoq', '#e4e2da', a, a + 3);
      if (W > 10) for (let a = s; a < e; a += 4) if (!RT.cross(a)) { strip(Lf(.3), Lf(.42), .035, 'suvoq', '#e4e2da', a, a + 4); strip(Rf(-.42), Rf(-.3), .035, 'suvoq', '#e4e2da', a, a + 4); }
      // eski ta'mir yamoqlari va lyuklar
      for (let k = 0; k < 2; k++) { const q = hash(s + k * 17), x = -L + 1 + q * (W - 3), a = s + hash(s * 3 + k) * 30; if (q < .7) strip(x, x + .7 + q, .03, 'asph', q < .35 ? '#dde2ec' : '#c8cdd8', a, a + 1.4 + q * 4); } if (hash(s * 7) < .6) { const f = RT.at(s + 13, {}), x = -L + 1.5 + hash(s * 5) * (W - 3); b.at(f.x + Math.cos(f.h) * x, f.z + Math.sin(f.h) * x, -f.h, .02); b.cyl(.36, .36, .02, 0, 0, 0, '#4a4b4c', 22, { m: 'metal' }); b.at(); }
    } else for (const x of [-LANE / 2, LANE / 2]) strip(x - .1, x + .1, .032, 'gran', '#cfcac0', s, e);
    const ps = (a, l, f) => { if (RT.cross(a) || inMall(a) || inMall(a - 8) || inMall(a + 8)) return; const v = RT.at(a, {}); b.at(v.x + Math.cos(v.h) * l, v.z + Math.sin(v.h) * l, -v.h, .16); f(); b.at(); };
    for (const q of [-1, 1]) { const l = d => q < 0 ? -RT.lr(s + d)[0] : RT.lr(s + d)[1]; ps(s + (q > 0 ? 8 : 26), l(q > 0 ? 8 : 26) + q * .7, () => lamp(b, 0, 0, -q)); if (hash(s * q + 3) < .5) ps(s + 18, l(18) + q * 4.4, () => { bench(b, 0, 0, q); urn(b, 0, 1.5); }); for (let d = 4; d < 40; d += 9) if (hash(s + d * q) < .85) ps(s + d, l(d) + q * 1.9, () => b.box(1.3, .02, 1.3, 0, -.005, 0, '#5a4a38').box(1.4, .05, .08, 0, 0, .7, '#a9a59d').box(1.4, .05, .08, 0, 0, -.7, '#a9a59d').box(.08, .05, 1.4, .7, 0, 0, '#a9a59d').box(.08, .05, 1.4, -.7, 0, 0, '#a9a59d')); }
  }
  // Yo'lak ortidagi maysa, buta va past panjara: faqat bino va ko'cha yo'q joyda
  const near = new Set(); for (let k = s0 / SEC - 1; k <= s1 / SEC; k++) for (const i of CD.S[k] || []) near.add(i); const boxes = [...near].map(i => { const p = CD.B[i][0]; let a = 1e9, b = 1e9, d = -1e9, e = -1e9; for (let k = 0; k < p.length; k += 2) { a = Math.min(a, p[k]); d = Math.max(d, p[k]); b = Math.min(b, p[k + 1]); e = Math.max(e, p[k + 1]); } return [a / 10 - 1.5, b / 10 - 1.5, d / 10 + 1.5, e / 10 + 1.5]; });
  const clear = (s, l) => { const f = RT.at(s, {}), x = f.x + Math.cos(f.h) * l, z = f.z + Math.sin(f.h) * l; return !boxes.some(b => x > b[0] && x < b[2] && z > b[1] && z < b[3]); };
  for (let a = s0; a < s1; a += 4) { if (inMall(a - 12) || inMall(a + 12) || RT.cross(a - 3) || RT.cross(a + 2) || RT.cross(a + 7) || RT.curve(a - 4, a + 8) > 1 / 60) continue; for (const q of [-1, 1]) { const l = s => (q < 0 ? -RT.lr(s)[0] : RT.lr(s)[1]) + q * 5.3; if (!clear(a + 2, l(a + 2) + q * 2) || !clear(a + 2, l(a + 2) + q * 6)) continue; strip(q < 0 ? s => l(s) - 6.4 : l, q < 0 ? l : s => l(s) + 6.4, .13, 'mays', '#efeedd', a, a + 4);
    const f = RT.at(a + 2, {}); b.at(f.x + Math.cos(f.h) * l(a + 2), f.z + Math.sin(f.h) * l(a + 2), -f.h, .1); b.box(.12, .12, 4, 0, 0, 0, '#c9c5bb'); if (hash(Math.floor(a / 20) * q + 5) < .6) { b.box(.6, .6, 4.02, q * .75, 0, 0, '#3f5a2c'); for (let k = 0; k < 9; k++) b.add(new THREE.PlaneGeometry(.75, .42), q * .75 + (hash(a + k) - .5) * .5, .58, -1.8 + k * .45, '#cfd8b0', { m: 'ot', ry: hash(a * k) * 3 }); } b.at(); } }
  for (let a = s0; a < s1; a += 4) for (const q of [-1, 1]) if (boshYer(a, q)) { const l = s => (q < 0 ? -RT.lr(s)[0] : RT.lr(s)[1]) + q * 11.7; strip(q < 0 ? s => l(s) - 18 : l, q < 0 ? l : s => l(s) + 18, .1, 'mays', '#e9e6d0', a, a + 4); }
  // Mahalla devori va darvozalar: pastak hovlilar oldida, maysaning orqa chetida
  const houses = boxes.filter((_, k) => CD.B[[...near][k]][1] < 62), hov = (s, l) => { const f = RT.at(s, {}), x = f.x + Math.cos(f.h) * l, z = f.z + Math.sin(f.h) * l; return houses.some(h => x > h[0] - 16 && x < h[2] + 16 && z > h[1] - 16 && z < h[3] + 16); };
  for (let a = s0; a < s1; a += 4) { if (inMall(a - 12) || inMall(a + 12) || RT.cross(a - 7) || RT.cross(a + 2) || RT.cross(a + 11) || RT.curve(a - 4, a + 8) > 1 / 60) continue; for (const q of [-1, 1]) { const l = s => (q < 0 ? -RT.lr(s)[0] : RT.lr(s)[1]) + q * 11.9; if (![-1.4, 1, 3, 6].every(k => clear(a + 2, l(a + 2) + q * k)) || !hov(a + 2, l(a + 2) + q * 8)) continue;
    const f = RT.at(a + 2, {}), g = Math.floor(a / 24), t = hash(g * 3 + q), k = Math.round(a / 4), br = t < .45, wc = br ? '#cdb9a4' : ['#e3dccd', '#d9cdb6', '#e8e4dc', '#cfd3cb'][Math.floor(t * 40) % 4], ry = -f.h; b.at(f.x + Math.cos(f.h) * l(a + 2), f.z + Math.sin(f.h) * l(a + 2), ry, .08);
    if (((k % 5) + 5) % 5 === (q > 0 ? 1 : 3)) { const dc = ['#2f5a48', '#2c4a63', '#6a4a30', '#5b2f2a', '#4a5157'][Math.floor(hash(k * q + 9) * 5)], F = -q; // ikki tavaqali temir darvoza
      for (const s of [-1, 1]) { b.box(.42, 2.9, .42, 0, 0, s * 1.8, wc, { m: br ? 'gisht' : 'suvoq' }).box(.54, .1, .54, 0, 2.9, s * 1.8, '#b9b2a5', { m: 'suvoq' }).box(.07, 2.45, 1.54, 0, .08, s * .79, dc, { m: 'metal' }); for (const y of [.2, 1.28]) b.box(.03, .95, 1.24, F * .05, y, s * .79, dc, { m: 'metal' }).add(new THREE.BoxGeometry(.03, .5, .5), F * .075, y + .475, s * .79, '#b39a62', { m: 'metal', rx: Math.PI / 4 }); b.cyl(.018, .018, .3, F * .11, 1.05, s * .1, '#c4b07a', 8, { m: 'metal' }); }
      b.box(.3, .32, 4.02, 0, 2.55, 0, wc, { m: 'suvoq' }).box(.9, .07, 3.6, F * .4, 2.95, 0, '#8d5b41', { m: 'metal' }).box(6.2, .03, 3.1, F * 3.2, .07, 0, '#e6e0d4', { m: 'gran' }).box(.02, .2, .3, F * .24, 1.9, 1.8, '#28507c'); }
    else { b.box(.26, 2.3, 4.04, 0, 0, 0, wc, { m: br ? 'gisht' : 'suvoq' }).box(.3, .4, 4.04, 0, 0, 0, '#9d978b', { m: 'gran' }).box(.42, .1, 4.04, 0, 2.3, 0, '#b9b2a5', { m: 'suvoq' }); if (k % 2) b.box(.38, 2.4, .34, 0, 0, 2, wc, { m: br ? 'gisht' : 'suvoq' }); }
    b.at(); } }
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
const extra = {}, parts = new Map(), mallMk = {}; let spots = {};
function part(g) {
  const b = new Builder(), s0 = g * GRP, s1 = Math.min(RT.L, s0 + GRP); if (s0 >= RT.L) return null; seed = 1000 + g * 37; const seen = new Set();
  for (let k = s0 / SEC; k < s1 / SEC; k++) for (const i of CD.S[k] || []) if (!seen.has(i)) { seen.add(i); building(b, CD, i, true); }
  streetPart(b, s0, s1); stops(b, s0, s1); signsPart(b, s0, s1); const o = b.done()(); o.traverse(e => { if (e.isMesh) { e.castShadow = e.material === MAT.metal || e.material === MAT.yog; } });
  // Savdo markazi ichi: yo'nalish bo'ylab zal bo'laklari
  if (s1 > RT.m0 && s0 < RT.m1) for (let s = RT.m0, i = 0; s < RT.m1 - 8; s += CHUNK, i++) if (s >= s0 && s < s1) { const m = (mallMk[i % 3] = mallMk[i % 3] || mall(i % 3))(); place(m, s + 15, 0); const f = RT.at(s + 15, {}); m.position.set(f.x - Math.sin(f.h) * 15, 0, f.z + Math.cos(f.h) * 15); m.rotation.y = -f.h; o.add(m); }
  o.g = g; city.add(o); return o;
}
function trees(k) { if (spots[k]) return spots[k]; const o = [], T = CD.T[k] || []; for (let i = 0; i < T.length; i += 2) { const h = hash(T[i] * .37 + T[i + 1] * .11), f = hash(T[i + 1] * .7 + T[i]), t = h < .52 ? 'chinor' : h < .72 ? 'terak' : h < .84 ? 'archa' : h < .93 ? 'orik' : 'tol'; o.push({ t, x: T[i] / 10, y: 0, z: T[i + 1] / 10, r: f * 6.28, s: ({ chinor: .74, terak: .72, archa: .58, orik: .9, tol: .7 })[t] * (.82 + f * .34), v: Math.floor(f * 9), c: .8 + h * .3 }); } // yo'lak bo'ylab chinorlar qatori
  const s0 = k * SEC; for (const q of [-1, 1]) for (let d = 4; d < 40; d += 9) { const a = s0 + d; if (a > RT.L - 2 || hash(s0 + d * q) >= .85 || RT.cross(a) || inMall(a - 12) || inMall(a + 12)) continue; const l = q < 0 ? -RT.lr(a)[0] - 1.9 : RT.lr(a)[1] + 1.9, f = RT.at(a, {}), h = hash(a * q + 9); o.push({ t: h < .8 ? 'chinor' : 'terak', x: f.x + Math.cos(f.h) * l, y: .12, z: f.z + Math.sin(f.h) * l, r: h * 40, s: (h < .8 ? .66 : .62) * (.88 + hash(a) * .26), v: Math.floor(h * 90), c: .82 + h * .25 }); }
  for (const q of [-1, 1]) for (let d = 0; d < 40; d += 8) { const a = s0 + d, h = hash(a * q + 31); if (h > .62 || a > RT.L - 8 || !boshYer(a, q)) continue; const l = (q < 0 ? -RT.lr(a + 2)[0] : RT.lr(a + 2)[1]) + q * (14 + h * 20), f = RT.at(a + 2, {}); o.push({ t: h < .22 ? 'orik' : h < .42 ? 'chinor' : h < .54 ? 'archa' : 'terak', x: f.x + Math.cos(f.h) * l, y: .08, z: f.z + Math.sin(f.h) * l, r: h * 50, s: (h < .22 ? .95 : h < .54 && h >= .42 ? .62 : .72) * (.85 + hash(a) * .3), v: Math.floor(h * 90), c: .8 + h * .3 }); }
  for (const t of extra[k] || []) o.push(t); return spots[k] = o; }
let curSec = -1;
/** Yo'lning s nuqtasi atrofini tayyorlaydi. all - hammasini birdaniga */
function stream(s, all) {
  const w = RT.wrap(s), a = Math.max(0, Math.floor((w - 60) / GRP)), want = []; for (let d = -60; d < 330; d += GRP / 2) { const g = Math.floor(RT.wrap(Math.max(0, s + d)) / GRP); if (!want.includes(g)) want.push(g); }
  for (const [g, o] of parts) if (!want.includes(g)) { city.remove(o); o.traverse(e => { if (e.isMesh && !e.parent.spots?.keep && e.geometry && !Object.values(mallGeo).includes(e.geometry)) { if (o.children.includes(e)) e.geometry.dispose(); } }); parts.delete(g); }
  for (const g of want) if (!parts.has(g)) { const o = part(g); if (o) parts.set(g, o); if (!all) break; }
  const k = Math.floor(w / (SEC / 2)); if (k !== curSec || all) { curSec = k; const l = [], u = new Set(); for (let d = -40; d < 260; d += SEC) { const q = Math.floor(RT.wrap(Math.max(0, s + d)) / SEC); if (!u.has(q)) { u.add(q); l.push(...trees(q)); } } const f = RT.at(s + 22, {}); forest.fill(l, f.x, f.z); }
}
const mallGeo = {};

async function buildCity(data) {
  CD = data; RT = route(CD); groundAll(CD);
  // Savdo markazining tashqi devori: yo'l kirgan joylari ochiq qoladi
  { const b = new Builder(), p = CD.mallP, n = p.length / 2, cw = area2(p) > 0, V = []; for (let k = 0; k < n; k++) { const i = cw ? k : n - 1 - k; V.push([p[i * 2] / 10, p[i * 2 + 1] / 10]); } const I = RT.at(RT.m0, {}), O = RT.at(RT.m1, {});
    for (let k = 0; k < n; k++) { const B = V[k], A = V[(k + 1) % n], L = Math.hypot(B[0] - A[0], B[1] - A[1]), N = Math.max(1, Math.round(L / 3)); for (let j = 0; j < N; j++) { const f = t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t], a = f(j / N), c = f((j + 1) / N), m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], hole = Math.min(Math.hypot(m[0] - I.x, m[1] - I.z), Math.hypot(m[0] - O.x, m[1] - O.z)) < 9.5; wall(b, a, c, hole ? 8.8 : 0, 13, hole ? 'tosh' : 'shisha', '#ffffff', j * 3); } }
    for (const [f, d] of [[I, -1], [O, 1]]) { b.at(f.x - Math.sin(f.h) * d * -1.2, f.z + Math.cos(f.h) * d * -1.2, -f.h + (d > 0 ? Math.PI : 0)); for (const q of [-1, 1]) b.box(1.4, 9.4, 3, q * 9, 0, 0, '#d9d3c6', { m: 'gran' }); b.box(20, 1.2, 3.4, 0, 8.8, 0, '#d9d3c6', { m: 'gran' }).sign('SAVDO MARKAZI', 10, 1.9, 0, 11, 1.9, 0, '#2b2e33', '#e8e2d4').box(10.3, 2.1, .2, 0, 9.95, 1.76, '#1d2022'); b.at(); } city.add(b.done()()); }
  { const b = new Builder(); for (const i of CD.tall) building(b, CD, i, false); const m = b.done()(); m.traverse(e => { e.castShadow = false; }); city.add(m); }
  for (const z of ZONES) z.pl = z.pl.map(([n, w]) => ({ n, s: typeof w === 'number' ? w : RT.near(...CD.lm.find(l => l[0] === w).slice(1, 3)) })).sort((a, b) => a.s - b.s);
  for (const [id, x, z, r] of CD.lm) if (MASHHUR[id]) { try { const g = MASHHUR[id].build(); g.position.set(x, -.2, z); g.rotation.y = -r * Math.PI / 180; g.updateMatrixWorld(true); g.name = id; const del = []; g.traverse(e => { if (e.isInstancedMesh && e.geometry.userData.tree) { del.push(e); for (let i = 0; i < e.count; i++) { e.getMatrixAt(i, _m); _m.premultiply(e.matrixWorld); const p = V3(0, 0, 0).setFromMatrixPosition(_m), s = RT.near(p.x, p.z), f = RT.at(s, {}), D = Math.hypot(p.x - f.x, p.z - f.z), lr = RT.lr(s); if (D > 75 || D < Math.max(...lr) + 1.5) continue; const h = hash(p.x + p.z); (extra[Math.floor(s / SEC)] ||= []).push({ t: e.geometry.userData.tree === 'conifer' ? 'archa' : 'chinor', x: p.x, y: 0, z: p.z, r: h * 6, s: .62 + h * .3, v: Math.floor(h * 9), c: .85 + h * .2 }); } } if (e.isMesh) { e.receiveShadow = true; e.castShadow = false; } }); for (const e of del) e.parent.remove(e); city.add(g); } catch (e) { console.warn(id, e.message); } }
  city.add(forest.g);
}
