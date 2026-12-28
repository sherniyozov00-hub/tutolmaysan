// O'yin mantig'i: yugurish, to'siqlar, qo'riqchi, tangalar, pasport, kunlik vazifalar, do'kon
(async () => {
const $ = id => document.getElementById(id), KEY = 'tutolmaysan1';
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const dayNo = () => { const d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const fmt = n => String(Math.floor(n)).replace(/\B(?=(\d{3})+$)/g, ' ');
let S = { coins: 0, best: 0, own: ['jaket'], fit: 'jaket', who: 'yigit', stamps: {}, streak: 0, last: 0, day: '', prog: [0, 0, 0], paid: [0, 0, 0], mute: false, runs: 0, up: {}, soft: false, from: 0 };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
if (S.map !== 3) { S.map = 3; S.from = 1; S.stamps = {}; } // yangi xarita: Tashkent City markazi
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

// ---------- Kunlik vazifalar ----------
const KINDS = [
  ['coins', n => `${n} ta tanga yig‘ing`, [120, 200, 300]], ['dist', n => `Bir yugurishda ${n} metr yuguring`, [600, 900, 1300]],
  ['jumps', n => `${n} marta sakrang`, [30, 45, 60]], ['slides', n => `${n} marta tagidan sirpaning`, [12, 18, 25]],
  ['roof', n => `Avtobus yoki peshtaxta ustida ${n} metr yuguring`, [60, 100, 160]], ['power', n => `${n} ta kuch oling`, [3, 5, 7]],
];
let tasks = [];
function daily() {
  if (S.day !== today()) { S.day = today(); S.prog = [0, 0, 0]; S.paid = [0, 0, 0]; if (S.last && dayNo() - S.last > 1) S.streak = 0; save(); }
  const d = dayNo(); tasks = [0, 1, 2].map(i => { const k = KINDS[(d + i * 2 + (i === 2 ? d % 2 : 0)) % 6], n = k[2][(d + i) % 3]; return { k: k[0], n, text: k[1](n), pay: 60 + i * 30 }; });
  if (tasks[2].k === tasks[0].k) { const k = KINDS[(d + 1) % 6]; tasks[2] = { k: k[0], n: k[2][0], text: k[1](k[2][0]), pay: 120 }; }
}
function track(k, v, max) {
  tasks.forEach((t, i) => {
    if (t.k !== k || S.paid[i]) return;
    S.prog[i] = max ? Math.max(S.prog[i], v) : S.prog[i] + v;
    if (S.prog[i] >= t.n) {
      S.prog[i] = t.n; S.paid[i] = 1; S.coins += t.pay; toast(`Vazifa bajarildi: +${t.pay}`); sfx('win');
      if (S.paid.every(Boolean) && S.last !== dayNo()) { S.streak++; S.last = dayNo(); const p = 100 + Math.min(S.streak, 7) * 50; S.coins += p; setTimeout(() => toast(`${S.streak}-kun ketma-ket! +${p}`), 1700); }
      save();
    }
  });
}
const cnt = z => z.pl.filter((p, i) => S.stamps[z.id + i]).length, pages = () => ZONES.filter(z => cnt(z) >= 3).length;
daily();

// ---------- Ovoz ----------
let AC, out, nextBeat = 0, beat = 0;
function audio() { if (AC || S.mute) return; try { AC = new (window.AudioContext || window.webkitAudioContext)(); out = AC.createGain(); out.gain.value = .5; out.connect(AC.destination); nextBeat = AC.currentTime + .1; } catch (e) { AC = null; } }
function tone(f, t, d, v, type = 'sine', f2) { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d); }
let coinN = 0, coinT = 0;
function sfx(k) {
  if (!AC || S.mute) return; const t = AC.currentTime;
  if (k === 'coin') { coinN = t - coinT < .5 ? Math.min(coinN + 1, 10) : 0; coinT = t; tone(720 * Math.pow(1.06, coinN), t, .13, .16, 'triangle'); tone(1440 * Math.pow(1.06, coinN), t + .03, .12, .08); }
  if (k === 'jump') tone(260, t, .2, .2, 'triangle', 620); if (k === 'land') { tone(120, t, .09, .13, 'sine', 55); } if (k === 'slide') tone(420, t, .22, .16, 'sawtooth', 120);
  if (k === 'hit') { tone(150, t, .3, .5, 'square', 50); } if (k === 'whistle') { for (const q of [0, .16]) { tone(2300, t + q, .14, .14, 'square', 2500); } }
  if (k === 'win') [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * .08, .22, .2, 'triangle'));
}
// Doira usuli va torli kuy
const MEL = [293, 0, 349, 392, 440, 0, 392, 349, 330, 0, 293, 330, 349, 330, 293, 0, 440, 0, 466, 440, 392, 0, 440, 392, 349, 392, 349, 330, 293, 0, 0, 0];
function music() {
  if (!AC || S.mute || (mode !== 'run' && mode !== 'menu')) { if (AC) nextBeat = AC.currentTime + .1; return; }
  const dt = mode === 'run' ? .15 - Math.min(.03, (speed - 11) * .002) : .19;
  while (nextBeat < AC.currentTime + .15) {
    const i = beat % 16, t = nextBeat;
    if ([0, 6, 8].includes(i)) tone(105, t, .22, .42, 'sine', 62); if ([3, 4, 11, 12, 14].includes(i)) tone(430, t, .05, .1, 'square', 210);
    if (i % 8 === 0) tone([73, 73, 87, 98][(beat >> 4) % 4], t, .4, .22, 'triangle');
    const m = MEL[beat % 32]; if (m) { tone(m * 2, t, .24, .055, 'sawtooth'); tone(m, t, .28, .07, 'triangle'); }
    beat++; nextBeat += dt;
  }
}

// ---------- Sahna ----------
const canvas = $('c'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
const DPR = devicePixelRatio || 1, top = () => S.soft ? Math.min(DPR, 1.6) : Math.min(DPR, YENGIL ? 2 : 3); let ratio = top(); renderer.setPixelRatio(ratio);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, .25, 2600); scene.fog = new THREE.Fog('#c3dbee', 380, 2600);
const hemi = new THREE.HemisphereLight('#fff', '#ccc', 1.6), sun = new THREE.DirectionalLight('#fff', 2.4); scene.add(hemi, sun, sun.target);
sun.position.set(-13, 21, 6); sun.target.position.set(0, 0, -9); sun.castShadow = true; sun.shadow.mapSize.set(YENGIL ? 2048 : 3072, YENGIL ? 2048 : 3072); sun.shadow.bias = -.0005; sun.shadow.normalBias = .035; sun.shadow.radius = 2.5;
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 46, bottom: -11, near: 1, far: 90 });
// Keng soya: shahar bilan birga qotgan, 12 metrda bir marta qayta chiziladi
const sunF = new THREE.DirectionalLight('#000', 1); scene.add(sunF, sunF.target); sunF.castShadow = true; sunF.shadow.autoUpdate = false; sunF.shadow.mapSize.set(YENGIL ? 2048 : 3072, YENGIL ? 2048 : 3072); sunF.shadow.bias = -.0006; sunF.shadow.normalBias = .12; sunF.shadow.radius = 1.6;
Object.assign(sunF.shadow.camera, { left: -95, right: 95, top: 95, bottom: -95, near: 1, far: 620 });
const FM = new THREE.Matrix4(), FC = new THREE.Matrix4(), _fi = new THREE.Matrix4(); let fs = -1e9, fn = 0, fk = 0;
const YOQ = () => YOQ.s ||= new Set([MAT.oynaT, MAT.suvJ, MAT.glow, MAT.nurd, MAT.arx, MAT.sign, MAT.gran, MAT.brus, MAT.asph, MAT.chiziq, MAT.rezina, MAT.suv, MAT.led, MAT.pol, MAT.polH, MAT.polM, MAT.ot, MAT.vitrina]);
function kengSoya(s) {
  city.updateMatrixWorld(true); const n = city.children.length; fk++;
  if (Math.abs(s - fs) > 12 || (n !== fn && fk > 20)) { fs = s; fn = n; fk = 0; const on = []; city.traverse(e => { if (e.isMesh && !e.castShadow && e.visible && !YOQ().has(e.material) && !e.userData.soyasiz) { e.castShadow = true; on.push(e); } });
    const d = _v3.copy(sun.position).sub(sun.target.position).normalize(); sunF.target.position.set(0, 0, -62); sunF.position.copy(sunF.target.position).addScaledVector(d, 330); sunF.updateMatrixWorld(); sunF.target.updateMatrixWorld(); sunF.shadow.needsUpdate = true; FC.copy(city.matrixWorld); sunF.shadow.updateMatrices(sunF); FM.copy(sunF.shadow.matrix); return on; }
  sunF.shadow.matrix.copy(FM).multiply(FC).multiply(_fi.copy(city.matrixWorld).invert()); return 0;
}
const _v3 = new THREE.Vector3();
// Bulutlar bir marta teksturaga chiziladi (har kadrda hisoblanmaydi): r - to'p bulut, g - soyasi, b - patsimon bulut
const bulut = (() => { const rt = new THREE.WebGLRenderTarget(3072, 768, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }); rt.texture.wrapS = THREE.RepeatWrapping; const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 u;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){float v=0.,w=.5;for(int i=0;i<7;i++){v+=w*n2(p);p=p*2.03+vec2(1.7,9.2);w*=.5;}return v;}
  void main(){float a=u.x*6.2831853,e=u.y*1.5707963;vec3 n=vec3(cos(e)*cos(a),sin(e),cos(e)*sin(a));vec2 p=n.xz/(n.y+.18)*1.15;float f=fb(p+fb(p*.8)*.6),k=smoothstep(.60,.92,f)*smoothstep(.03,.3,n.y),sh=smoothstep(.45,.9,fb(p+vec2(.12,-.08)));vec2 r=vec2(p.x*.55+p.y*.35,p.y*2.6-p.x*1.1)*1.3;float c=smoothstep(.50,.86,fb(r+fb(p*2.1)*1.4))*smoothstep(.08,.5,n.y);gl_FragColor=vec4(k,sh,c,1.);}` });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), s = new THREE.Scene(); q.frustumCulled = false; s.add(q); renderer.setRenderTarget(rt); renderer.render(s, new THREE.Camera()); renderer.setRenderTarget(null); m.dispose(); return rt.texture; })();
const sky = new THREE.Mesh(new THREE.SphereGeometry(2300, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, t: { value: bulut }, k: { value: 0 } },
  vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 d;uniform vec3 a;uniform vec3 b;uniform sampler2D t;uniform float k;
  void main(){vec3 n=normalize(d);vec3 c=mix(b,a,pow(smoothstep(-.02,.52,n.y),.62));float g=0.;if(k>.5){g=max(0.,dot(normalize(vec3(n.x,0.,n.z)),vec3(-.62,0.,-.78)));c=mix(b,vec3(.30,.27,.46),smoothstep(-.02,.20,n.y));c=mix(c,a,smoothstep(.12,.62,n.y));c+=vec3(1.,.42,.14)*pow(g,3.)*.62*(1.-smoothstep(0.,.30,n.y));vec2 q=vec2(atan(n.z,n.x)*70.,n.y*90.),i=floor(q),f=fract(q)-.5;float h=fract(sin(dot(i,vec2(12.98,78.23)))*43758.5);c+=smoothstep(.985,1.,h)*smoothstep(.16,.02,length(f))*smoothstep(.25,.6,n.y)*.8;}
  if(n.y>.02){vec3 q=texture2D(t,vec2(atan(n.z,n.x)/6.2831853,asin(n.y)/1.5707963)).rgb;vec3 w=k>.5?mix(vec3(.34,.30,.44),vec3(1.05,.55,.38),(1.-smoothstep(.02,.42,n.y))*(.35+.65*g)):vec3(1.02);c=mix(c,mix(w,k>.5?w*.55:b*.82,q.g*.75),q.r*.8);c=mix(c,w,q.b*.42);}
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }` })); sky.renderOrder = -2; scene.add(sky);
const skyline = (() => {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#fff'; let p = 0, i = 3;
  while (p < 1024) { i = (i * 73 + 41) % 211; const w = 16 + i % 34, h = 28 + (i * 7) % 90; x.fillRect(p, 256 - h, w, h); if (i % 5 === 0) { x.beginPath(); x.arc(p + w / 2, 256 - h, w / 2, Math.PI, 0); x.fill(); } p += w + i % 7; }
  x.beginPath(); x.moveTo(660, 256); x.lineTo(676, 60); x.lineTo(679, 4); x.lineTo(682, 60); x.lineTo(698, 256); x.fill(); x.fillRect(666, 86, 26, 12);
  const t = new THREE.CanvasTexture(c), m = new THREE.Mesh(new THREE.PlaneGeometry(460, 46), new THREE.MeshBasicMaterial({ map: t, transparent: true, fog: false, depthWrite: false })); m.position.set(0, 40, -215); m.renderOrder = -1; m.frustumCulled = false; scene.add(m); return m;
})();
let fov0 = 60; function size() { const w = innerWidth || 1, h = innerHeight || 1; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = fov0 = w < h ? 68 : 52; cam.updateProjectionMatrix(); }
addEventListener('resize', size); size();
renderer.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); save(); XOT.y('tutol-yengil', '1'); location.reload(); }); // telefon videoxotirani olib qo'ysa, o'yin qayta ochiladi

const env = {}, C = v => new THREE.Color(v);
for (const z of [...ZONES, { env: MALLENV }, { env: KECH }, { env: KECHMALL }]) for (const k of ['top', 'bot', 'sun', 'hs', 'hg', 'sil']) z.env[k] = C(z.env[k]);
for (const k in ZONES[0].env) env[k] = ZONES[0].env[k].clone ? ZONES[0].env[k].clone() : ZONES[0].env[k];
// Kunduz va kech: menyudagi tugma almashtiradi
function vaqt(k) { S.kech = k; NUR.value = k ? 1 : 0; MAT.nurd.visible = MAT.arx.visible = k; sky.material.uniforms.k.value = k ? 1 : 0; if (forest.uzoqM) forest.uzoqM.color.set(k ? '#a9b0c8' : '#ffffff'); }
function light(z, f) {
  HNUR.value = S.kech && z.env !== MALLENV ? 1 : 0; if (S.kech) z = { env: z.env === MALLENV ? KECHMALL : KECH };
  for (const k in env) if (env[k].isColor) env[k].lerp(z.env[k], f); else env[k] += (z.env[k] - env[k]) * f;
  sky.material.uniforms.a.value.copy(env.top); sky.material.uniforms.b.value.copy(env.bot); scene.fog.color.copy(env.bot);
  sun.color.copy(env.sun); sun.intensity = env.si; hemi.color.copy(env.hs); hemi.groundColor.copy(env.hg); hemi.intensity = env.hi; skyline.material.color.copy(env.sil); skyline.visible = false; for (const [m, k] of NIGHT) m.emissiveIntensity = (m.userData.e0 ??= m.emissiveIntensity) + env.lm * k; renderer.toneMappingExposure = env.ex; scene.environment = ENVS[z.env === MALLENV || z.env === KECHMALL ? 1 : z.env === KECH ? 2 : 0];
}

// Qahramonlar
const heroes = { yigit: person('yigit'), qiz: person('qiz') }, guard = person('guard'); let hero;
for (const k in heroes) scene.add(heroes[k].g); scene.add(guard.g);
function dress(id = S.fit) { for (const k in heroes) heroes[k].g.visible = k === S.who; hero = heroes[S.who]; return hero.wear(OUTFITS.find(o => o.id === id) || OUTFITS[0]); }
await Promise.all([dress(), ...waits]);
const shield = new THREE.Mesh(new THREE.SphereGeometry(1.05, 20, 14), new THREE.MeshBasicMaterial({ color: '#5fe0b0', transparent: true, opacity: .28, depthWrite: false })); shield.visible = false; scene.add(shield);

// Shisha va lak uchun haqiqiy osmon va zal akslari
const ENVS = []; { const pm = new THREE.PMREMGenerator(renderer); await Promise.all(['kun', 'zal_env'].map((n, i) => picture(`t/${n}.webp`, 't').then(im => { const t = new THREE.Texture(im); t.needsUpdate = true; t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; ENVS[i] = pm.fromEquirectangular(t).texture; }))); { const q = new THREE.Scene(), k = sky.material.clone(); k.uniforms.k.value = 0; k.uniforms.a.value.set('#5a8dc0'); k.uniforms.b.value.set('#cfe3f2'); const B = c => new THREE.MeshBasicMaterial({ color: c }); q.add(new THREE.Mesh(new THREE.SphereGeometry(90, 32, 20), k)); const f = new THREE.Mesh(new THREE.CircleGeometry(90, 32), B('#77766f')); f.rotation.x = -Math.PI / 2; f.position.y = -2; q.add(f); for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283, h = 5 + hash(i) * (i % 5 ? 9 : 30), m = new THREE.Mesh(new THREE.BoxGeometry(7 + hash(i * 3) * 6, h, 6), B(['#8d9aa3', '#b9b3a6', '#5f7d96', '#a39a8a', '#6d8258'][i % 5])); m.position.set(Math.cos(a) * 62, h / 2 - 2, Math.sin(a) * 62); m.lookAt(0, h / 2 - 2, 0); q.add(m); } const s = new THREE.Mesh(new THREE.SphereGeometry(2.6, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(60, 52, 40) })); s.position.set(-40, 48, 38); q.add(s); ENVS[0] = pm.fromScene(q, 0, .1, 200).texture; k.uniforms.k.value = 1; k.uniforms.a.value.copy(KECH.top); k.uniforms.b.value.copy(KECH.bot); f.material.color.set('#2b2a30'); s.visible = false; q.traverse(e => { if (e.geometry && e.geometry.type === 'BoxGeometry') e.material.color.multiplyScalar(.18); }); ENVS[2] = pm.fromScene(q, 0, .1, 200).texture; } }
forest.bake(renderer); scene.add(city); await buildCity(await fetch('city.json').then(r => r.json()));
{ // Shisha minoralar shaharning o'zini aks ettiradi: chorrahadan 26 m balandda olingan 6 tomonlama surat
  const px = -1000, pz = 1106, kat = city.children.filter(e => e.userData.minora), rt = new THREE.WebGLCubeRenderTarget(512, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), cc = new THREE.CubeCamera(1, 2600, rt); city.rotation.y = 0; city.position.set(-px, 0, -pz); sky.rotation.y = 0; forest.fill(treesAll(), px, pz); const kk = S.kech; S.kech = false; light(ZONES[0], 1); scene.environment = ENVS[0]; sun.castShadow = sunF.castShadow = false;
  const q = new THREE.Mesh(new THREE.SphereGeometry(22, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(70, 62, 50), fog: false })); q.position.set(-14.1, 18.5, 7.5).normalize().multiplyScalar(900); q.position.y += 26; scene.add(q); cc.position.y = 26; scene.add(cc); const hid = [hemi]; for (const k in heroes) heroes[k].g.visible = false; guard.g.visible = false; for (const e of kat) e.visible = false; cc.update(renderer, scene); if (window.__cube) window.__cube(rt, renderer); for (const e of kat) e.visible = true; const pm = new THREE.PMREMGenerator(renderer); ENVS[0] = pm.fromCubemap(rt.texture).texture; pm.dispose(); rt.dispose(); scene.remove(q, cc); q.geometry.dispose(); sun.castShadow = sunF.castShadow = true; heroes[S.who].g.visible = guard.g.visible = true; S.kech = kk; }
// Tangalar
const NC = 260, coinMesh = (() => { const P = [[.001, .046], [.14, .043], [.262, .034], [.275, .036], [.288, .055], [.322, .055], [.338, .042]], b = new THREE.LatheGeometry([...P.map(p => new THREE.Vector2(p[0], -p[1])), ...P.slice().reverse().map(p => new THREE.Vector2(p[0], p[1]))], 40); b.rotateX(Math.PI / 2); return new THREE.InstancedMesh(b, new THREE.MeshStandardMaterial({ color: '#e2aa3c', emissive: '#8a560c', emissiveIntensity: .42, metalness: .72, roughness: .34 }), NC); })();
const coinIn = new THREE.InstancedMesh((() => { const s = new THREE.Shape(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 6.28319, r = i % 2 ? .125 : .175; return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r); })); const b = new THREE.ExtrudeGeometry(s, { depth: .1, bevelThickness: .012, bevelSize: .014, bevelSegments: 2 }); b.translate(0, 0, -.05); return b; })(), new THREE.MeshStandardMaterial({ color: '#f7dc93', emissive: '#8a5a12', emissiveIntensity: .42, metalness: .6, roughness: .28 }), NC);
NIGHT.push([coinMesh.material, .5], [coinIn.material, .5]); coinMesh.frustumCulled = coinIn.frustumCulled = false; city.add(coinMesh, coinIn);
// Uchqunlar
const NP = 160, sparks = []; let dust = 0; const spark = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.028, 1), new THREE.MeshBasicMaterial(), NP); spark.frustumCulled = false; spark.count = 0; spark.setColorAt(0, new THREE.Color('#fff')); scene.add(spark);
function burst(x, y, c, n, sl = 1) { for (let i = 0; i < n && sparks.length < NP; i++) sparks.push({ x: x + (Math.random() - .5) * .4, y, s: dist, vx: (Math.random() - .5) * 5 * sl, vy: (1 + Math.random() * 4) * sl, vz: Math.random() * 3 * sl, t: .45, c: new THREE.Color(c) }); }
function sparkStep(dt) { for (let i = sparks.length; i--;) { const p = sparks[i]; if ((p.t -= dt) <= 0) { sparks.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= 9 * dt; p.s += p.vz * dt + (mode === 'run' ? speed * .8 * dt : 0); } }
// Uchar gilam
const rug = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.3, 10, 16), new THREE.MeshStandardMaterial({ map: rugTex(), side: THREE.DoubleSide, roughness: .8 })); rug.geometry.rotateX(-Math.PI / 2); rug.castShadow = true; rug.visible = false; scene.add(rug);
const rugBase = rug.geometry.attributes.position.array.slice();
// Buyumlar: muhr va kuchlar
const itemMk = {
  muhr: (() => { const b = new Builder(); b.cyl(.62, .62, .12, 0, -.06, 0, '#d8344a', 24, { rx: Math.PI / 2 }).add(new THREE.TorusGeometry(.62, .07, 8, 24), 0, 0, 0, '#ffe08a', { glow: 1 }); for (const s of [-1, 1]) b.sign('MUHR', .95, .3, 0, 0, s * .08, s > 0 ? 0 : Math.PI, '#d8344a', '#fff6e3'); return b.done(1); })(),
  magnit: (() => { const b = new Builder(); b.add(new THREE.TorusGeometry(.32, .13, 8, 14, Math.PI), 0, .08, 0, '#e23d4a').box(.26, .32, .26, -.32, -.25, 0, '#e23d4a').box(.26, .32, .26, .32, -.25, 0, '#e23d4a').box(.27, .16, .27, -.32, -.4, 0, '#fff').box(.27, .16, .27, .32, -.4, 0, '#fff'); return b.done(1); })(),
  choy: (() => { const b = new Builder(); b.ball(.38, 0, -.05, 0, '#1f6fb5', { sy: .85 }).cyl(.13, .2, .12, 0, .22, 0, '#fff', 10).ball(.08, 0, .4, 0, '#ffd23a').cyl(.05, .09, .4, .42, -.1, 0, '#1f6fb5', 6, { rz: -.8 }).add(new THREE.TorusGeometry(.18, .045, 6, 12), -.42, 0, 0, '#fff'); for (let i = 0; i < 5; i++) b.ball(.07, Math.sin(i * 1.26) * .36, 0, Math.cos(i * 1.26) * .36, '#fff'); return b.done(1); })(),
  zumrad: (() => { const b = new Builder(); b.add(new THREE.OctahedronGeometry(.46), 0, 0, 0, '#19c37d', { sy: 1.25, m: 'shine' }).add(new THREE.OctahedronGeometry(.3), 0, 0, 0, '#9dffd2', { sy: 1.3, glow: 1, sx: .6 }); return b.done(1); })(),
  ikki: (() => { const b = new Builder(); b.add(new THREE.OctahedronGeometry(.6), 0, 0, 0, '#7a3fd0', { sz: .5 }); for (const s of [-1, 1]) b.sign('X2', .62, .3, 0, 0, s * .32, s > 0 ? 0 : Math.PI, '#7a3fd0', '#ffe08a'); return b.done(1); })(),
};
const PW = { magnit: ['Magnit', 9, 2, 'Tangalarni o‘ziga tortadi'], choy: ['Ko‘k choy', 12, 2.5, 'Bitta to‘qnashuvdan asraydi'], ikki: ['Ikki barobar', 12, 2.5, 'Tanga va ochko ikki karra'], gilam: ['Uchar gilam', 5, 1, 'Tanga to‘lsa, to‘siqlar ustidan uchasiz'] };
const LV = [200, 450, 900, 1600, 2600], lvl = k => Math.min(5, S.up[k] || 0), dur = k => PW[k][1] + PW[k][2] * lvl(k), FULL = 50, FLY = 3.9;

// ---------- Holat ----------
// Fizika holati: vx - yon tezlik, sq - qo'nishdagi siqilish, kut - oldindan bosilgan harakat, coy - chetdan tushgach sakrash uchun qolgan vaqt, kb - urilgandagi orqaga tepki, iz - qahramon izi (qo'riqchi shu izdan yuradi)
let vx = 0, sq = 0, kut = null, kutT = 0, coy = 0, kb = 0, iz = [], yer = 0; const GR = 31, GT = 41, WY = 21; // ko'tarilish va tushish og'irligi, yo'lakka tortish kuchi
const izda = d => { let i = iz.length - 1; while (i > 0 && iz[i - 1][0] > d) i--; return iz[i] || [0, px, py]; };
let mode = 'menu', dist = 0, speed = 0, lane = 1, px = 0, py = 0, vy = 0, slide = 0, from = 1, time = 0, phase = 0, grounded = true;
let danger = 0, gz = 9, safe = 0, trip = 0, got = 0, bonus = 0, revived = false, power = {}, newStamps = [], beaten = false, dieT = 0, roofM = 0, meter = 0;
let esX = 0, burS = 0, eskU = 0, S0 = 0, done = {}, obs = [], coins = [], items = [], nextRow = 0, busy = [0, 0, 0], sinceItem = 0, zoneNow = ZONES[0], startT = 0;
const LX = l => (l - 1) * LANE;

function clearWorld() { for (const a of [obs, items]) for (const o of a) city.remove(o.m); obs = []; items = []; coins = []; done = {}; nextRow = 48; busy = [0, 0, 0]; sinceItem = 0; }
function put(mk, s, x = 0) { const m = mk(); place(m, S0 + s, x); city.add(m); return m; }
function addOb(kind, l, s, z, extra) { const d = OB[kind](z, extra && extra.mv), o = { ...d, l, x: LX(l), s, m: put(d.mk, s, LX(l)), ...extra }; obs.push(o); return o; }
function line(l, s, n, y = .75, arc) { for (let i = 0; i < n; i++) coins.push({ x: LX(l), y: arc ? .75 + Math.sin((i + .5) / n * Math.PI) * 1.7 : y, s: s + i * 1.5 }); }

// Qator yaratish: har doim o'tadigan yo'l qoladi
function spawnRow() {
  const s = nextRow, z = theme(S0 + s), hard = Math.min(1, s / 2600), sp = 11 + Math.min(15, s / 190);
  // Keskin burilish va zal eshigida to'siq qo'yilmaydi
  if (RT.curve(S0 + s - 14, S0 + s + 16) > 1 / 42 || Math.min(Math.abs(RT.wrap(S0 + s) - RT.m0), Math.abs(RT.wrap(S0 + s) - RT.m1)) < 14) { if (Math.random() < .6) line(1, s - 3, 5); nextRow = s + 12; return; }
  const zl = z === 'mall' || theme(S0 + s + 40) === 'mall' ? RT.loc(S0 + s)[1] : 999, eb = HESK.find(b => zl > b.za - 38 && zl < b.zb + 5);
  if (eb && zl > eb.za - 12) { busy[eb.l] = Math.max(busy[eb.l], s + (eb.zb + 6 - zl) * 1.04); const id = 'esk' + eb.za + '_' + Math.floor((S0 + s) / RT.L); if (!done[id]) { done[id] = 1; const x = -eb.x; for (let q = eb.za + 1; q < eb.zb - 1; q += 1.5) { const ds = s + (q - zl) * 1.032; if (ds > dist + 4) coins.push({ x, y: eskH(q, x)[0] + .8, s: ds }); } } }
  const straight = RT.curve(S0 + s, S0 + s + 34) < 1 / 160 && theme(S0 + s + 30) === z && !(eb && zl <= eb.za - 12);
  const isB = busy.map(b => b > s - 1), t = [null, null, null], rnd = Math.random;
  const free = [0, 1, 2].filter(l => !isB[l]), anyB = free.length < 3;
  const pass = l => l >= 0 && l < 3 && !isB[l] && t[l] !== 'S', near = l => pass(l - 1) || pass(l + 1);
  for (const l of [...free].sort(() => rnd() - .5)) { const r = rnd(); t[l] = r < .3 + hard * .12 ? 'S' : r < .5 + hard * .08 ? 'low' : r < .66 + hard * .1 ? 'high' : null; if (t[l] === 'S' && (anyB ? !near(l) || free.some(q => t[q] === 'S' && q !== l) : !free.some(q => q !== l && t[q] !== 'S'))) t[l] = rnd() < .5 ? 'low' : null; }
  if (s < 110) for (const l of free) if (t[l] && rnd() < .5) t[l] = null;
  if (!free.some(l => t[l])) t[free[Math.floor(rnd() * free.length)]] = 'low';
  let end = s, coinLane = -1;
  for (const l of free) {
    if (!t[l]) continue;
    if (t[l] !== 'S') { addOb(t[l], l, s, z); continue; }
    const r = rnd();
    if (r < .5 && near(l) && !anyB && straight) {
      const n = rnd() < .35 + hard * .3 ? 2 : 1, rp = rnd() < .62; let p = s;
      if (rp) { addOb('ramp', l, p + 2.5, z); p += 5; } for (let i = 0; i < n; i++) { addOb('long', l, p + 5.5, z, { rp, mv: rp }); p += 11; }
      busy[l] = p + 1; if (rp) { line(l, s + 5.5, n * 7, 3.7); coinLane = l; }
    } else if (r < .72 && z === 'kocha' && !anyB && s > 150 && straight) { const off = 13, v = 6.5; addOb('solid', l, s + off, z, { v, mv: 1, trig: sp * off / v }); busy[l] = s + off + 3; }
    else addOb('solid', l, s, z);
  }
  const gap = sp * (1.32 - hard * .3) + rnd() * 4;
  // Tanga yo'li
  const ok = free.filter(l => t[l] !== 'S' && busy[l] < s);
  if (ok.length && rnd() < .8) { const l = ok[Math.floor(rnd() * ok.length)]; if (t[l] === 'low') line(l, s - 3.75, 6, 0, 1); else if (t[l] === 'high') line(l, s - 2.2, 4, .5); else line(l, s - 4, 6);
    if (coinLane < 0 && rnd() < .5) line(l, s + 6, Math.max(2, Math.floor((gap - 11) / 1.5))); }
  // Muhr va kuchlar qatorlar orasida turadi
  const mid = s + gap * .5, fl = [0, 1, 2].filter(l => busy[l] < mid - 2);
  if (fl.length) {
    const l = fl[Math.floor(rnd() * fl.length)], add = k => items.push({ k, x: LX(l), y: 1.15, s: mid, z: zoneOf(S0 + mid), m: put(itemMk[k], mid, LX(l)) });
    const zz = zoneOf(S0 + mid), pi = zz.pl.findIndex((p, i) => !S.stamps[zz.id + i] && !done[zz.id + i] && Math.abs(RT.wrap(S0 + mid) - p.s) < 45);
    if (pi >= 0) { done[zz.id + pi] = 1; add('muhr'); items[items.length - 1].pi = pi; }
    else if ((sinceItem += gap) > 210 && rnd() < .5) { sinceItem = 0; add(['magnit', 'choy', 'ikki'][Math.floor(rnd() * 3)]); } else if (rnd() < .16) { add('zumrad'); }
  }
  nextRow = s + gap;
}

function reset() {
  clearWorld(); dist = 0; lane = from = 1; px = py = vy = vx = sq = kb = coy = yer = slide = 0; kut = null; iz = []; danger = 3.2; gz = 2.6; safe = 0; trip = 0; got = bonus = roofM = 0; revived = beaten = false; power = {}; newStamps = []; speed = 11; meter = 0; startT = 0;
  S0 = ZONES[S.from = S.from < ZONES.length ? S.from : 0].start; stream(S0, 1);
}
function toMenu() { mode = 'menu'; reset(); speed = 0; dress(); ui(); }
function start() { audio(); if (AC) AC.resume(); daily(); reset(); mode = 'run'; S.runs++; save(); ui(); sfx('whistle'); if (S.runs < 4) hint(matchMedia('(pointer:coarse)').matches ? 'Yo‘nalishni barmoq bilan suring: chap, o‘ng, tepa, past' : 'Strelkalar: chap, o‘ng, tepaga sakrash, pastga sirpanish'); }
let hintT; function hint(t) { $('hint').firstChild.textContent = t; $('hint').hidden = false; clearTimeout(hintT); hintT = setTimeout(() => $('hint').hidden = true, 4500); }
let toastT; function toast(t, w) { const e = $('toast'); e.firstChild.textContent = t; e.className = w ? 'on warn' : 'on'; clearTimeout(toastT); toastT = setTimeout(() => e.className = '', 1500); }

function sakra() { vy = 11.6; grounded = false; coy = 0; slide = 0; kut = null; sq = -.35; track('jumps', 1); sfx('jump'); }
function act(a) {
  if (mode !== 'run') return;
  if ((a === 'left' && lane === 0) || (a === 'right' && lane === 2)) { vx += a === 'left' ? -4.5 : 4.5; return; }
  if (a === 'left' && lane > 0) { from = lane; lane--; } if (a === 'right' && lane < 2) { from = lane; lane++; }
  if (power.gilam && (a === 'up' || a === 'down')) return;
  if (a === 'up') { if (grounded || coy > 0) sakra(); else { kut = 'up'; kutT = .17; } }
  if (a === 'down') { if (!grounded) { vy = Math.min(vy, -20); kut = 'down'; kutT = .5; } slide = .72; track('slides', 1); sfx('slide'); }
}
function stumble(back) {
  if (safe > 0) return; if (power.choy) { delete power.choy; safe = 1.2; toast('Ko‘k choy asradi!'); return; }
  if (back) { lane = from; vx = Math.sign(LX(from) - px || 1) * 7; } if (danger > 0 && startT > 3.2) return die(); danger = 6; trip = .45; safe = .6; sfx('hit'); sfx('whistle'); toast('Qo‘riqchi yetib keldi!', 1); if (navigator.vibrate) try { navigator.vibrate(60); } catch (e) {}
}
function die() {
  if (safe > 0) return; if (power.choy) { delete power.choy; safe = 1.6; clearAhead(16); toast('Ko‘k choy asradi!'); sfx('win'); return; }
  mode = 'dying'; dieT = 0; kb = Math.min(9, 2.5 + speed * .3); vy = 3.2; vx = 0; sfx('hit'); setTimeout(() => sfx('whistle'), 300); if (navigator.vibrate) try { navigator.vibrate(150); } catch (e) {}
}
function clearAhead(n) { obs = obs.filter(o => { if (o.s - o.len / 2 < dist + n && o.s + o.len / 2 > dist - 3) { city.remove(o.m); return false; } return true; }); }
const score = () => Math.floor(dist * (1 + pages()) + got * 5 + bonus);

function step(dt) {
  time += dt;
  if (mode === 'run') {
    startT += dt; const d0 = dist; speed = 11 + Math.min(15, dist / 190); const air = power.gilam > 0, bur = RT.curve(S0 + dist - 1, S0 + dist + 4) > 1 / 13; burS += ((bur ? 1 : 0) - burS) * Math.min(1, dt * 5); const v0 = air ? speed * 1.35 : trip > 0 ? speed * .8 : speed, v = v0 + (Math.min(v0, 12.5) - v0) * burS + (eskU ? 1.6 : 0); dist += v * dt; phase += dt * (8 + speed * .42);
    if (power.ikki) bonus += (dist - d0) * (1 + pages());
    for (const k of ['danger', 'safe', 'trip', 'slide']) { if (k === 'danger') danger = Math.max(0, danger - dt); else if (k === 'safe') safe = Math.max(0, safe - dt); else if (k === 'trip') trip = Math.max(0, trip - dt); else slide = Math.max(0, slide - dt); }
    for (const k in power) if ((power[k] -= dt) <= 0) { delete power[k]; if (k === 'gilam') { safe = 1.5; vy = 0; grounded = false; clearAhead(speed * 1.9 + 6); } }
    const tx = LX(lane), wy = WY + speed * .16; vx += ((tx - px) * wy * wy - vx * wy * 1.76) * dt; px += vx * dt; kutT -= dt; coy -= dt;
    while (nextRow < dist + 150) spawnRow();
    // To'qnashuv va yer balandligi
    let floor = 0; const ez = inMall(S0 + dist) ? eskH(RT.loc(S0 + dist)[1], px) : 0; eskU = 0;
    if (ez) { const [h, b, yo] = ez; if (py > h - .8) { floor = h; if (yo && grounded) eskU = 1; if (yo > 0 && !b.t) { b.t = 1; toast('Eskalator!'); } } else if (h < 2 && !air) { from = 1; if (lane === b.l) { lane = 1; stumble(); } } } else for (const b of HESK) b.t = 0;
    for (const o of obs) {
      if (o.v && o.s - dist < o.trig + (o.s0 === undefined ? 13 : 1e9)) { if (o.s0 === undefined) o.s0 = o.s; o.s -= o.v * dt; }
      const f = o.s - o.len / 2, bk = o.s + o.len / 2; if (dist < f - .3 || dist > bk + .25 || air || Math.abs(px - o.x) > o.w / 2 + .22) continue;
      if (o.kind === 'ramp') { const h = Math.max(0, Math.min(1, (dist - f) / o.len)) * o.h; if (py > h - .75) floor = Math.max(floor, h); else if (!o.hit) { o.hit = 1; stumble(1); } }
      else if (o.kind === 'solid') { if (py >= o.h - .55) floor = Math.max(floor, o.h); else if (safe <= 0) { if (dist - f < speed * dt + .75 && Math.abs(px - o.x) < o.w / 2 - .05) { die(); break; } else if (!o.hit || time - o.hit > .5) { o.hit = time; stumble(1); } } }
      else if (o.kind === 'low') { if (py < o.h - .3 && !o.hit) { o.hit = 1; if (!o.mk.ogir) o.uch = { vs: v * (.75 + Math.random() * .4), vx: (px - o.x) * -2 + (Math.random() - .5) * 5, vy: 3.4 + Math.random() * 2, y: 0, r: 0, w: 5 + Math.random() * 6, q: 0, qw: (Math.random() - .5) * 7 }; stumble(); } }
      else if (o.kind === 'high') { if (slide <= 0 && py < o.h && py + 1.65 > o.lo && !o.hit) { o.hit = 1; die(); break; } }
    }
    if (mode === 'run' && air) { const FLY2 = Math.max(FLY, ez ? ez[0] + 1.6 : 0); py += (FLY2 + Math.sin(time * 3) * .12 - py) * Math.min(1, dt * 5); vy = 0; grounded = false; }
    else if (mode === 'run') {
      vy -= (vy > 0 ? GR : GT) * dt; py += vy * dt; yer = floor; if (py <= floor + .001 || (grounded && vy <= 0 && py - floor < .35)) {
        if (!grounded) { const I = Math.min(1, -vy / 19); if (I > .25) { sq = I; burst(px, floor + .06, '#a89c86', Math.round(3 + I * 6), .32); sfx('land'); } }
        py = floor; vy = 0; grounded = true; coy = .1; if (kut && kutT > 0) { if (kut === 'up') sakra(); else { slide = .72; kut = null; } } } else grounded = false;
      if (grounded && floor > 2) { roofM += dist - d0; if (roofM >= 1) { track('roof', Math.floor(roofM)); roofM %= 1; } }
    }
    iz.push([dist, px, py]); if (iz.length > 260) iz.splice(0, 60); sq += (0 - sq) * Math.min(1, dt * 10);
    for (const o of obs) if (o.uch) { const u = o.uch; u.vy -= 26 * dt; u.y += u.vy * dt; if (u.y < 0) { u.y = 0; u.vy = u.vy < -2 ? u.vy * -.38 : 0; u.vs *= .62; u.vx *= .6; u.w *= .55; u.qw *= .55; } o.s += u.vs * dt; o.x += u.vx * dt; u.r += u.w * dt; u.q += u.qw * dt; }
    // Yig'ish
    const mag = power.magnit;
    coins = coins.filter(c => { const ds = c.s - dist; if (mag && ds < 9 && ds > -1) { const k = Math.min(1, dt * 13); c.x += (px - c.x) * k; c.y += (py + .9 - c.y) * k; c.s += (dist + .3 - c.s) * k * .7; }
      if (Math.abs(c.s - dist) < .75 && Math.abs(c.x - px) < .85 && Math.abs(c.y - py - .8) < 1.05) { earn(1); sfx('coin'); burst(c.x, c.y, '#ffd95a', 3); return false; } return ds > -5; });
    items = items.filter(i => { const ds = i.s - dist; if (Math.abs(ds) < .9 && Math.abs(i.x - px) < 1.05 && Math.abs(i.y - py - .8) < 1.5) { city.remove(i.m); take(i); return false; } if (ds < -8) { city.remove(i.m); return false; } return true; });
    track('dist', Math.floor(dist), 1);
    if (!beaten && S.best > 300 && score() > S.best) { beaten = true; toast('Yangi rekord!'); sfx('win'); }
    gz += ((danger > 0 ? 1.55 : 9.5) - gz) * Math.min(1, dt * (danger > 0 ? 6 : 1.4));
  } else if (mode === 'dying') {
    dieT += dt; gz += (.85 - gz) * Math.min(1, dt * 5); dist -= kb * dt; kb *= Math.exp(-dt * 5.5); vy -= GT * dt; py += vy * dt; const y0 = Math.max(0, Math.min(yer, py + 1)); if (py < y0) { py = y0; if (vy < -4) { sq = .7; burst(px, py + .06, '#a89c86', 7, .35); } vy = vy < -4 ? vy * -.22 : 0; } if (dieT > 1.25) over();
  }
  VAQT.value = time % 1000; sparkStep(dt);
  stream(S0 + dist); const zn = inMall(S0 + dist + 4) ? { id: 'mall', name: 'City Mall', env: MALLENV } : zoneOf(S0 + dist), nm = RT.sec(S0 + dist + 10)[1];
  if (zn.id !== zoneNow.id) { zoneNow = zn; if (mode === 'run') toast(zn.name); } if (zn.id === 'mall') { if (street !== zn.name) $('st').textContent = street = zn.name; } else if (nm && nm !== street) { street = nm; $('st').textContent = /Mall/.test(nm) ? '' : nm.replace(/'/g, '‘'); } light(zn, Math.min(1, dt * (zn.id === 'mall' ? 5 : 1.9)));
  obs = obs.filter(o => o.s + o.len / 2 > dist - 12 || (city.remove(o.m), false));
}
// Tanga yig'ilgan sari gilam o'lchagichi to'ladi, to'lsa qahramon uchib ketadi
function earn(k) { const n = k * (power.ikki ? 2 : 1); got += n; S.coins += n; track('coins', n); if (!power.gilam) { meter += k; if (meter >= FULL) fly(); } }
function fly() {
  meter = 0; const T = dur('gilam'); power.gilam = T; slide = 0; danger = 0; trip = 0; toast('Uchar gilam!'); sfx('win'); sfx('jump'); burst(px, py + .5, '#ff5d7a', 24);
  const L = speed * 1.35 * T - 6; let l = lane; for (let d = 14, i = 0; d < L; d += 1.5, i++) { if (i % 8 === 7) l = Math.max(0, Math.min(2, l + (Math.random() < .5 ? -1 : 1))); coins.push({ x: LX(l), y: FLY + .8, s: dist + d }); }
}
function take(i) {
  if (i.k === 'muhr') { const p = i.z.pl[i.pi]; S.stamps[i.z.id + i.pi] = 1; newStamps.push(p.n); toast(`Muhr: ${p.n}`); sfx('win'); burst(i.x, py + 1, '#ffe08a', 20);
    if (cnt(i.z) === 3) { S.coins += 300; setTimeout(() => toast(`${i.z.name} sahifasi to‘ldi! Ochko x${1 + pages()}`), 1600); } if (pages() === ZONES.length && !S.own.includes('oltin')) S.own.push('oltin'); save();
  } else if (i.k === 'zumrad') { earn(10); toast('Zumrad: +10 tanga'); sfx('win'); burst(i.x, py + 1, '#4dffb0', 14);
  } else { power[i.k] = dur(i.k); burst(i.x, py + 1, '#ffe08a', 12); track('power', 1); toast(PW[i.k][0]); sfx('win'); }
}

// ---------- Chizish ----------
const F0 = {}, F1 = {}; let hd = 0, street = '';
const D = new THREE.Object3D(), look = new THREE.Vector3(); let camX = 0, camY = 0;
function draw(dt) {
  life(dt, S0 + dist, mode === 'menu' || mode === 'shop' ? 0 : speed); mallHayot(dt, S0 + dist);
  frameDt = dt; WIND.value = time; { const f = RT.at(S0 + dist, F0), a0 = RT.at(S0 + dist + 5, F1).h, a = a0 + Math.round((f.h - a0) / 6.283185) * 6.283185; hd += ((mode === 'menu' || mode === 'shop' ? f.h : (f.h + a) / 2) - hd) * 1; const c = Math.cos(hd), n = Math.sin(hd); city.rotation.y = hd; city.position.set(-(f.x * c + f.z * n), 0, f.x * n - f.z * c); const u = 1.08 + hd; sun.position.set(sun.target.position.x + Math.sin(u) * -16, 18.5, sun.target.position.z + Math.cos(u) * 16); sky.rotation.y = hd; }
  for (const o of obs) if (o.v) place(o.m, S0 + o.s, o.x); else if (o.uch) { place(o.m, S0 + o.s, o.x, o.uch.y + Math.abs(Math.sin(o.uch.r)) * .3); o.m.rotateY(o.uch.q); o.m.rotateX(-o.uch.r); }
  for (const i of items) { place(i.m, S0 + i.s, i.x, i.y + Math.sin(time * 4) * .1); i.m.rotation.y = time * 2.6; }
  let n = 0; for (const c of coins) { if (n >= NC || c.s > dist + 120) continue; place(D, S0 + c.s, c.x, c.y); D.rotation.y = time * 3.4 + c.s * .25; D.updateMatrix(); coinMesh.setMatrixAt(n, D.matrix); coinIn.setMatrixAt(n++, D.matrix); }
  coinMesh.count = coinIn.count = n; coinMesh.instanceMatrix.needsUpdate = coinIn.instanceMatrix.needsUpdate = true;
  const g = hero.g, run = mode === 'run' || mode === 'pause'; g.position.set(px, py, 0); g.rotation.z = 0; g.scale.set(1, 1, 1);
  if (mode === 'menu' || mode === 'shop') {
    if (cam.fov !== fov0) { cam.fov = fov0; cam.updateProjectionMatrix(); }
    g.position.set(0, 0, -1); g.rotation.y = Math.PI + Math.sin(time * .5) * .22; hero.pose('idle', time); guard.g.visible = mode === 'menu'; guard.g.position.set(1.15, 0, -4.4); guard.g.rotation.y = Math.PI + .35; guard.pose('grab', time);
    const port = cam.aspect < 1; cam.position.set(port ? .2 : 0, 1.55, port ? 2.9 : 3.4); cam.lookAt(look.set(port ? .08 : 0, port ? .98 : .9, -1)); camX = 0; camY = 0;
    if (mode === 'shop') { cam.position.set(0, 1.35, port ? 4.1 : 3.8); cam.lookAt(look.set(0, port ? -.02 : .1, -1)); g.rotation.y = Math.PI + time * .7; hero.pose('idle', time); }
  } else {
    const yon = Math.max(-1, Math.min(1, vx / 17)); g.rotation.y = yon * -.42; g.rotation.z = yon * -.20; g.scale.set(1 + sq * .05, 1 - sq * .11, 1 + sq * .05);
    hero.pose(mode === 'dying' ? 'fall' : power.gilam ? 'surf' : trip > 0 ? 'trip' : slide > 0 ? 'slide' : !grounded ? 'jump' : 'run', !grounded && mode === 'run' ? vy : phase);
    g.visible = !(safe > .1 && run && Math.floor(time * 14) % 2 && !power.choy);
    const gE = inMall(S0 + dist) && (py > .3 || eskU) ? eskH(RT.loc(Math.max(0, S0 + dist - gz * .97))[1], px) : 0, zE = gE && py > gE[0] - 2.4; esX += ((zE ? 1 : 0) - esX) * Math.min(1, dt * 6);
    guard.g.visible = gz < 8.5; const iq = izda(dist - gz * .97), gx = guard.g.position.x + (iq[1] + (zE ? .1 : mode === 'dying' ? .25 : px > 1 ? -.95 : .95) - guard.g.position.x) * Math.min(1, dt * 7); guard.g.position.set(mode === 'dying' ? gx : gx, zE ? gE[0] : mode === 'dying' ? 0 : gz < 4 ? iq[2] : 0, gz); guard.g.rotation.y = 0; guard.pose(mode === 'dying' && gz < 1.3 ? 'grab' : 'run', phase + 1);
    { const F = fov0 + (run ? Math.max(0, Math.min(1, (speed - 11) / 15)) * 7 + (power.gilam ? 5 : 0) : 0); if (Math.abs(cam.fov - F) > .02) { cam.fov += (F - cam.fov) * Math.min(1, dt * 3); cam.updateProjectionMatrix(); } }
    camX += (px * (.72 + .24 * esX) - camX) * Math.min(1, dt * 9); camY += (py * .72 - camY) * Math.min(1, dt * 6);
    const port = cam.aspect < 1; cam.position.set(camX, camY + (port ? 3.75 : 3.2) - Math.max(0, sq) * .13, port ? 5.7 : 5.4); cam.lookAt(look.set(camX * .9, camY + (port ? 2.05 : 1.75), -6)); cam.rotateZ(yon * -.022);
    if (trip > 0) cam.position.x += Math.sin(time * 60) * .07 * trip;
  }
  let q = 0; for (const p of sparks) { D.position.set(p.x, p.y, dist - p.s); D.rotation.y = 0; D.scale.setScalar(Math.min(1, p.t * 3.2)); D.updateMatrix(); spark.setMatrixAt(q, D.matrix); spark.setColorAt(q++, p.c); } D.scale.setScalar(1); spark.count = q; spark.instanceMatrix.needsUpdate = true; spark.instanceColor.needsUpdate = true;
  rug.visible = !!power.gilam && run; if (rug.visible) { rug.position.set(px, py - .03, 0); rug.rotation.z = vx * -.022; const a = rug.geometry.attributes.position; for (let i = 0; i < a.count; i++) a.array[i * 3 + 1] = Math.sin(rugBase[i * 3 + 2] * 3 + time * 9) * .07 + Math.abs(rugBase[i * 3]) * .08; a.needsUpdate = true; rug.geometry.computeVertexNormals(); }
  shield.visible = !!power.choy && run; shield.position.set(px, py + .9, 0);
  ENVR[0] = Math.cos(hd); ENVR[1] = Math.sin(hd); SHAHAR[0] = city.position.x; SHAHAR[1] = city.position.z; SHAHAR[2] = scene.environment === ENVS[1] ? 0 : S.kech ? .4 : 1; const on = kengSoya(S0 + dist); renderer.render(scene, cam); if (on) for (const e of on) e.castShadow = false;
}

// ---------- Ekranlar ----------
function hud() {
  $('score').textContent = fmt(score()); $('hCoin').textContent = fmt(got); $('mult').textContent = 'x' + (1 + pages()) * (power.ikki ? 2 : 1);
  $('mt').firstElementChild.style.width = (power.gilam ? power.gilam / dur('gilam') : meter / FULL) * 100 + '%'; $('mt').lastElementChild.textContent = power.gilam ? 'Uchyapsiz!' : `Gilam ${Math.min(meter, FULL)}/${FULL}`; $('mt').className = power.gilam ? 'on' : '';
  const h = Object.keys(power).filter(k => k !== 'gilam').map(k => `<div>${PW[k][0]}<i style="width:${Math.max(0, power[k] / dur(k) * 100).toFixed(0)}%"></i></div>`).join(''); if ($('pw').innerHTML !== h) $('pw').innerHTML = h;
}
function ui() {
  $('menu').hidden = mode !== 'menu'; $('hud').hidden = mode !== 'run'; $('ov').hidden = !['pause', 'over', 'shop', 'pass', 'task'].includes(mode); if (mode !== 'run') $('hint').hidden = true;
  $('mBest').textContent = fmt(S.best); $('bFrom').firstElementChild.textContent = ZONES[S.from || 0].name; $('bVaqt').textContent = S.kech ? 'Kechqurun' : 'Kunduz'; $('mCoin').textContent = fmt(S.coins); $('bTask').className = S.paid.every(Boolean) ? '' : 'dot';
}
const card = (h, m) => { mode = m; $('ov').style.background = ''; $('ov').style.justifyContent = ''; $('card').style.maxHeight = ''; $('card').innerHTML = h; ui(); };
const close = t => `<div class="hd"><h2>${t}</h2><button data-a="menu" aria-label="Yopish">✕</button></div>`;
const taskRows = () => tasks.map((t, i) => `<div class="task ${S.paid[i] ? 'ok' : ''}"><p><span>${t.text}</span><span class="${S.paid[i] ? '' : 'coin'}">${S.paid[i] ? 'Bajarildi' : t.pay}</span></p><div class="bar"><i style="width:${Math.min(100, S.prog[i] / t.n * 100)}%"></i></div></div>`).join('');
const upg = () => Object.keys(PW).find(k => LV[lvl(k)] && S.coins >= LV[lvl(k)]);
function goal() { // Keyingi yaqin maqsad: qayta kirish uchun sabab
  const z = ZONES.find(z => cnt(z) > 0 && cnt(z) < 3) || ZONES.find(z => cnt(z) < 3), o = OUTFITS.find(o => o.price > 0 && !S.own.includes(o.id)), r = [];
  if (z) r.push(`<b>${z.name}</b> sahifasiga ${3 - cnt(z)} ta muhr qoldi`); if (o) r.push(S.coins >= o.price ? `<b>${o.name}</b>ga tangangiz yetadi` : `<b>${o.name}</b>ga ${fmt(o.price - S.coins)} tanga qoldi`);
  const u = upg(); if (u) r.push(`Tangangiz <b>${PW[u][0]}</b>ni kuchaytirishga yetadi`);
  return r.map(x => `<p class="note">${x}</p>`).join('');
}
function over() {
  const sc = score(), rec = sc > S.best; if (rec) S.best = sc; save();
  card(`<h2>${rec ? 'Yangi rekord!' : 'Tutildingiz!'}</h2><div class="big">${fmt(sc)}</div><div class="st"><span>${fmt(dist)} metr</span><span class="coin">+${got}</span>${newStamps.map(n => `<span>Muhr: ${n}</span>`).join('')}</div>${goal()}<div class="list">${taskRows()}</div>
  ${revived ? '' : `<button class="teal" data-a="revive" ${S.coins < 150 ? 'disabled' : ''}>Qochib ketish: 150 tanga</button>`}<div class="two"><button data-a="menu" style="background:var(--line)">Menyu</button><button class="go" style="min-height:52px;font-size:20px" data-a="again">Yana!</button></div>`, 'over');
}
function pass() { card(`${close('Tashkent City pasporti')}<p class="note">Muhr haqiqiy joyning o‘zida turadi: o‘sha yerdan yugurib o‘ting. To‘lgan sahifa ochkoni doimiy oshiradi: hozir <b>x${1 + pages()}</b>. Hammasi to‘lsa, oltin zar kamzul ochiladi.</p><div class="list">${ZONES.map(z => `<div class="pg"><p><span>${z.name}</span><span>${cnt(z)}/3</span></p><div class="sts">${z.pl.map((p, i) => { const g = S.stamps[z.id + i]; return `<div class="${g ? 'got' : ''}"><u>${g ? 'T' : '?'}</u>${p.n}</div>`; }).join('')}</div></div>`).join('')}</div><p class="note">Xarita: © OpenStreetMap contributors</p>`, 'pass'); }
function pickStart() { card(`${close('Qayerdan boshlaymiz?')}<div class="list">${ZONES.map((z, i) => `<button class="${(S.from || 0) === i ? 'teal' : 'ln'}" data-f="${i}"><b>${z.name}</b><small>${z.pl.map(p => p.n).join(', ')}</small></button>`).join('')}</div>`, 'pass'); }
function task() { daily(); card(`${close('Bugungi vazifalar')}<div class="list">${taskRows()}</div><b>Ketma-ket kunlar: ${S.streak}</b><div class="days">${[1, 2, 3, 4, 5, 6, 7].map(i => `<span class="${i <= Math.min(7, S.streak) ? 'on' : ''}">${i}</span>`).join('')}</div><p class="note">Uchala vazifa bajarilsa, qo‘shimcha tanga beriladi va u har kuni oshadi. Bir kun o‘tkazib yuborilsa, hisob boshidan boshlanadi.</p>`, 'task'); }
let tab = 'fit';
const tabs = () => `<div class="two"><button data-t="fit" class="${tab === 'fit' ? 'teal' : ''}">Kiyimlar</button><button data-t="up" class="${tab === 'up' ? 'teal' : ''}">Kuchlar</button></div>`;
function shopUI(keep) {
  const y = keep && document.querySelector('.list') ? document.querySelector('.list').scrollTop : 0;
  if (tab === 'up') card(`${close('Do‘kon')}${tabs()}<span class="coin">${fmt(S.coins)}</span><div class="list">${Object.keys(PW).map(k => { const n = lvl(k), c = LV[n]; return `<div class="up"><div><b>${PW[k][0]}</b><small>${PW[k][3]}. Hozir ${String(dur(k)).replace('.', ',')} soniya</small><span class="lv">${[0, 1, 2, 3, 4].map(i => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span></div><button data-u="${k}" ${!c || S.coins < c ? 'disabled' : ''}>${c ? fmt(c) : 'To‘liq'}</button></div>`; }).join('')}</div>`, 'shop');
  else card(`${close('Do‘kon')}${tabs()}<div class="hd"><span class="coin">${fmt(S.coins)}</span><div class="two"><button data-w="yigit" class="${S.who === 'yigit' ? 'teal' : ''}">Yigit</button><button data-w="qiz" class="${S.who === 'qiz' ? 'teal' : ''}">Qiz</button></div></div><div class="list shop">${OUTFITS.map(o => { const own = S.own.includes(o.id), sel = S.fit === o.id; return `<div class="it ${own ? 'own' : ''} ${sel ? 'sel' : ''}"><div class="sw" data-k="m/k_${S.who}_${o.id}.webp"></div><b>${o.name}</b><button data-o="${o.id}" ${!own && (o.price < 0 || S.coins < o.price) ? 'disabled' : ''}>${sel ? 'Kiyilgan' : own ? 'Kiyish' : o.price < 0 ? 'Pasport kerak' : fmt(o.price) + ' tanga'}</button></div>`; }).join('')}<div class="it brand"><b>Brend joyi</b>Bu yerda hamkor do‘kon kiyimi turadi</div></div>`, 'shop');
  for (const e of document.querySelectorAll('[data-k]')) src(e.dataset.k, 'k').then(u => { e.style.backgroundImage = `url(${u})`; });
  $('ov').style.background = 'none'; $('ov').style.justifyContent = 'flex-end'; $('card').style.maxHeight = '58%'; document.querySelector('.list').scrollTop = y;
}
$('bPlay').onclick = start; $('bShop').onclick = () => { audio(); shopUI(); }; $('bPass').onclick = pass; $('bTask').onclick = task; $('bFrom').onclick = pickStart; $('bVaqt').onclick = () => { audio(); vaqt(!S.kech); light(zoneNow, 1); save(); ui(); };
const pause = () => { if (mode === 'run') card(`<h2>Pauza</h2><button class="go" data-a="resume">Davom etish</button><button data-a="mute" style="background:var(--line)">${S.mute ? 'Ovozni yoqish' : 'Ovozni o‘chirish'}</button><button data-a="soft" style="background:var(--line)">Tiniqlik: ${S.soft ? 'tejamkor' : 'eng yuqori'}</button><button data-a="menu" style="background:var(--line)">Menyuga chiqish</button>`, 'pause'); };
$('bPause').onclick = pause; document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); pause(); if (AC) AC.suspend(); } else if (AC) AC.resume(); });
$('card').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
  if (b.dataset.f) { S.from = +b.dataset.f; save(); toMenu(); return; }
  if (b.dataset.w) { S.who = b.dataset.w; save(); dress(); shopUI(1); }
  if (b.dataset.o) { const o = OUTFITS.find(q => q.id === b.dataset.o); if (!S.own.includes(o.id)) { S.coins -= o.price; S.own.push(o.id); sfx('win'); } S.fit = o.id; save(); dress(); shopUI(1); }
  if (a === 'menu') { if (dist > 1) { S.best = Math.max(S.best, score()); save(); toMenu(); } else { mode = 'menu'; ui(); } } if (a === 'again') start(); if (a === 'resume') { mode = 'run'; safe = Math.max(safe, .8); ui(); }
  if (a === 'mute') { S.mute = !S.mute; save(); if (!S.mute) audio(); mode = 'run'; pause(); }
  if (a === 'soft') { S.soft = !S.soft; save(); ratio = top(); sunF.castShadow = !S.soft; fs = -1e9; lag = 0; renderer.setPixelRatio(ratio); size(); mode = 'run'; pause(); }
  if (b.dataset.t) { tab = b.dataset.t; shopUI(); }
  if (b.dataset.u) { const k = b.dataset.u, c = LV[lvl(k)]; if (c && S.coins >= c) { S.coins -= c; S.up[k] = lvl(k) + 1; save(); sfx('win'); shopUI(1); } }
  if (a === 'revive' && S.coins >= 150) { S.coins -= 150; save(); revived = true; mode = 'run'; clearAhead(26); safe = 2; danger = 0; gz = 6; vy = vx = kb = 0; slide = 0; px = LX(lane); ui(); }
};
// Boshqaruv
let tp = null; canvas.addEventListener('pointerdown', e => { tp = [e.clientX, e.clientY]; });
addEventListener('pointermove', e => { if (!tp) return; const dx = e.clientX - tp[0], dy = e.clientY - tp[1]; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; const a = Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 'right' : 'left' : dy > 0 ? 'down' : 'up', b = tp[2]; tp = [e.clientX, e.clientY, a]; if (a !== b) act(a); }); // barmoqni uzmasdan ketma-ket bir necha harakat qilsa bo'ladi
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => tp = null);
const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', Space: 'up', ArrowDown: 'down', KeyS: 'down' };
addEventListener('keydown', e => { if (e.repeat) return; if (e.code === 'Escape') { pause(); return; } if (mode === 'run' && KEYS[e.code]) { e.preventDefault(); act(KEYS[e.code]); } });

// ---------- Asosiy sikl ----------
let last = 0, slow = 0, frames = 0, lag = 0;
function loop(t) {
  if (!window.__stop) requestAnimationFrame(loop); const raw = (t - last) / 1000; last = t; let dt = Math.min(.05, raw || .016);
  if (mode !== 'pause') { const n = Math.ceil(dt / .0085); for (let i = 0; i < n; i++) step(dt / n); }
  draw(dt); music(); if (mode === 'run' && ++hudN % 4 === 0) hud();
  // Sekin telefonda sifatni pasaytiradi
  if (mode === 'run' && raw < .2) { slow += raw; if (++frames === 90) { const a = slow / 90; if (a > .0235 && ++lag > 1) { lag = 0; if (sun.shadow.mapSize.x > 2048) { for (const l of [sun, sunF]) { l.shadow.mapSize.set(2048, 2048); l.shadow.map?.dispose(); l.shadow.map = null; } fs = -1e9; } else if (ratio > Math.min(DPR, 2.4)) set(Math.min(DPR, 2.4)); else if (a > .03 && ratio > Math.min(DPR, 2)) set(Math.min(DPR, 2)); else if (a > .04) sunF.castShadow = false; } else if (a <= .0235) lag = 0; slow = frames = 0; } }
}
let hudN = 0; const set = r => { ratio = r; renderer.setPixelRatio(r); size(); };
// Hamma rasm va shader yuklash ekranida tayyorlanadi: yugurish boshlanganda tutilish bo'lmaydi
const issit = async (o, k = 3) => { const L = new Set(); o.traverse(e => { for (const m of [].concat(e.material || [])) for (const n of ['map', 'normalMap', 'roughnessMap', 'emissiveMap', 'alphaMap']) if (m[n] && m[n].image && m[n].version) L.add(m[n]); }); let i = 0; for (const t of L) { renderer.initTexture(t); if (++i % k === 0) await new Promise(r => setTimeout(r, 0)); } try { await renderer.compileAsync(o, cam, scene); } catch (e) {} };
vaqt(!!S.kech); light(ZONES[0], 1); await issit(scene); toMenu(); $('load').remove(); lifeStart(issit, () => mode); requestAnimationFrame(loop);
window.__game = { vaqt, forest: (x, z) => forest.fill(treesAll(), x, z), shadow(P) { const o = sunF.target.position.clone(), r = kengSoya; fs = -1e9; const on = kengSoya(1); for (const e of on) e.castShadow = true; requestAnimationFrame(() => 0); return on.length; }, stream, part, parts, fly, dress, scene, cam, renderer, heroes, guard, step, draw, act, start, hud, S, info: renderer.info, get st() { return { mode, dist, lane, px, py, vx, vy, sq, speed, obs, busy, danger, slide, grounded, coins, items, got }; }, go(s) { S0 = s - dist; for (const o of [...obs, ...items]) city.remove(o.m); obs = []; items = []; coins = []; busy = [0, 0, 0]; nextRow = dist + 30; stream(s, 1); fs = -1e9; zoneNow = zoneOf(s); light(inMall(s) ? { id: 'mall', env: MALLENV } : zoneNow, 1); }, RT, city, safe(v) { safe = v; }, set(m) { mode = m; ui(); } };
})();
