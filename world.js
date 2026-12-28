// Shahar: teksturalar, daraxtlar, binolar, mashinalar, to'siqlar, odamlar.
// Odamlar: Microsoft Rocketbox (MIT). Aks rasmlari: pmndrs/assets (CC0). Daraxtlar: Toza ferma. Qolgani shu o'yin uchun yasalgan.
const LANE = 2.3, CHUNK = 30;

// Dunyoni ufqqa qarab egish (soya hisobiga tegmaydi)
THREE.ShaderChunk.project_vertex = THREE.ShaderChunk.project_vertex.replace('gl_Position = projectionMatrix * mvPosition;', `#ifndef DEPTH_PACKING
  mvPosition.y -= mvPosition.z * mvPosition.z * 0.00004;
  #endif
  gl_Position = projectionMatrix * mvPosition;`);

// Rang egri chizig'i: Tashkent City suratlarining yorug'-soya taqsimotidan o'lchab olingan (qora - chuqur, oq - yorug')
{ const c = THREE.ShaderChunk, k = 'tonemapping_pars_fragment', a = 'color = ACESOutputMat * color;'; if (!c[k].includes(a)) throw Error('rang'); c[k] = c[k].replace(a, a + `
	color = clamp( color, 0.0, 1.0 ); { float L = dot( color, vec3( 0.2126, 0.7152, 0.0722 ) ), g = pow( L, 0.4545 ); float x = clamp( ( g - 0.042 ) / 0.903, 0.0, 1.0 ); x = mix( x, x * x * ( 3.0 - 2.0 * x ), 0.35 ); float L2 = pow( x, 2.2 ); color = mix( vec3( L2 ), color * ( L2 / max( L, 1e-4 ) ), 0.90 ); }`); }
// Bo'rtma xaritalar ikki kanalda saqlanadi (xotira ikki barobar kam), uchinchisi hisoblanadi
{ const c = THREE.ShaderChunk, k = 'normal_fragment_maps', a = 'mapN.xy *= normalScale;'; if (!c[k].includes(a)) throw Error('normal'); c[k] = c[k].replace(a, 'mapN.z = sqrt( max( 0.0, 1.0 - dot( mapN.xy, mapN.xy ) ) );\n\t' + a); }
// Yerga yaqin joylar to'qroq: devor, ustun va odam oyog'i yerga "o'tiradi"
{ const c = THREE.ShaderChunk; c.aomap_fragment += `
#if defined( STANDARD ) || defined( LAMBERT )
{ vec3 nw = inverseTransformDirection( normal, viewMatrix ); float wy = cameraPosition.y - inverseTransformDirection( vViewPosition, viewMatrix ).y * length( vViewPosition ); float ao = mix( 1.0, mix( 0.55, 1.0, smoothstep( 0.0, 2.4, wy ) ), 1.0 - smoothstep( 0.35, 0.7, abs( nw.y ) ) ); reflectedLight.indirectDiffuse *= ao; reflectedLight.directDiffuse *= mix( 1.0, ao, 0.3 ); }
#endif
`; }
// Oynadagi aks shahar bilan birga aylanadi (r160 da tayyor yo'q)
const ENVR = new Float32Array([1, 0]); THREE.ShaderLib.standard.uniforms.uEnvR = THREE.ShaderLib.physical.uniforms.uEnvR = { value: ENVR };
const SHAHAR = new Float32Array([0, 0, 1]); THREE.ShaderLib.standard.uniforms.uShahar = THREE.ShaderLib.physical.uniforms.uShahar = { value: SHAHAR }; // shaharning o'rni; 3-son: 1 - ko'cha, 0 - zal ichi
{ const k = 'envmap_physical_pars_fragment', c = THREE.ShaderChunk; c[k] = '#if defined( USE_ENVMAP ) && defined( STANDARD )\nuniform vec2 uEnvR; uniform vec3 uShahar; vec3 envB(vec3 v){return vec3(uEnvR.x*v.x-uEnvR.y*v.z,v.y,uEnvR.y*v.x+uEnvR.x*v.z);}\nfloat xsh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\nvec3 aksSh(vec3 c, vec3 rd, vec3 nv, float rg){ if(uShahar.z>.5) c=mix(c,vec3(dot(c,vec3(.24,.62,.14))),.55)*vec3(1.03,1.03,1.); if(rg>.3||uShahar.z<.5) return c; vec3 wn=inverseTransformDirection(nv,viewMatrix); if(abs(wn.y)>.35) return c;\n vec3 wp=cameraPosition-inverseTransformDirection(vViewPosition,viewMatrix)*length(vViewPosition); float l=max(length(rd.xz),.05); vec2 d=rd.xz/l; float hy=wp.y+rd.y/l*52.; if(hy>62.) return c;\n vec2 q=envB(vec3(wp.x-uShahar.x+d.x*52.,0.,wp.z-uShahar.y+d.y*52.)).xz; vec2 g=floor(q/vec2(23.,19.)); float h=xsh(g), H=7.+30.*h*h*step(.3,h); float t=q.x*.45+q.y*.37; float T=8.+2.2*sin(t)+1.3*sin(t*2.7+1.)+.7*sin(t*6.1);\n float aa=max(fwidth(hy),.12); float b=1.-smoothstep(H-aa,H+aa,hy), dr=1.-smoothstep(T-aa,T+aa,hy); vec2 o=fract(vec2(t*1.6,hy/3.4)); float ok=step(.3,o.x)*step(.35,o.y)*(1.-smoothstep(.6,2.,aa));\n vec3 L=vec3(dot(c,vec3(.33))); c=mix(c,mix(L*vec3(.36,.40,.44),L*vec3(.18,.21,.25),ok*.8),b*.9); return mix(c,L*vec3(.14,.18,.13),dr*.92); }\n#endif\n' + c[k].replace('textureCubeUV( envMap, worldNormal, 1.0 )', 'textureCubeUV( envMap, envB( worldNormal ), 1.0 )').replace('textureCubeUV( envMap, reflectVec, roughness )', 'textureCubeUV( envMap, envB( reflectVec ), roughness ); envMapColor.rgb = aksSh( envMapColor.rgb, reflectVec, normal, roughness )'); }
// Ikki bosqichli quyosh soyasi: 0 - yaqin va aniq (har kadr), 1 - keng, binolar va daraxtlar uchun (faqat joy o'zgarganda)
{ const k = 'lights_fragment_begin', c = THREE.ShaderChunk, a = 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]', i = c[k].indexOf(a), e = c[k].indexOf('RE_Direct( directLight', i); if (i < 0) throw Error('soya');
  c[k] = c[k].slice(0, i) + `#if NUM_DIR_LIGHT_SHADOWS > 1 && UNROLLED_LOOP_INDEX == 0
		if ( receiveShadow ) { DirectionalLightShadow q = directionalLightShadows[ 1 ]; float kf = getShadow( directionalShadowMap[ 1 ], q.shadowMapSize, q.shadowBias, q.shadowRadius, vDirectionalShadowCoord[ 1 ] ); directLight.color *= mix( kf, 1.0, smoothstep( 120.0, 165.0, vViewPosition.z ) ); }
		#endif
		` + c[k].slice(i, e) + '#if NUM_DIR_LIGHT_SHADOWS < 2 || UNROLLED_LOOP_INDEX != 1\n\t\t' + c[k].slice(e).replace('reflectedLight );', 'reflectedLight );\n\t\t#endif'); }

// ---------- Fayllar ----------
const waits = [];
let loaded = 0;
const track0 = p => { waits.push(p); p.then(() => { loaded++; const e = document.getElementById('lb'); if (e) e.style.width = loaded / waits.length * 100 + '%'; }); return p; };
// Tarqatish nusxasida (window.PAKET) fayllar paketlarga yig'ilgan bo'ladi: paket.py
const PACK = {}, asked = {}, src = (u, f) => window.PAKET ? (asked[f] ||= fetch(`p/${f}.json`).then(r => r.json()).then(j => { Object.assign(PACK, j); })).then(() => PACK[u]) : Promise.resolve(u);
const picture = (u, f) => src(u, f).then(q => new Promise((ok, no) => { const i = new Image(); i.onload = () => { if (window.PAKET && f === 't') delete PACK[u]; ok(i); }; i.onerror = no; i.src = q; }));
// Yengil rejim: o'tgan safar telefon xotirasi yetmay sahifa yopilib qolgan bo'lsa, katta rasmlar kichraytirib yuklanadi
const XOT = { o: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, y: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
if (XOT.o('tutol-ochiq') === '1') XOT.y('tutol-yengil', '1'); const YENGIL = XOT.o('tutol-yengil') === '1'; XOT.y('tutol-ochiq', '1');
addEventListener('pagehide', () => XOT.y('tutol-ochiq', '0')); document.addEventListener('visibilitychange', () => XOT.y('tutol-ochiq', document.hidden ? '0' : '1'));
const kichray = i => { if (!YENGIL || i.width * i.height < 5e5) return i; const c = document.createElement('canvas'); c.width = Math.round(i.width * .6); c.height = Math.round(i.height * .6); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); return c; };
function tex(url, srgb = true, rep = true) {
  const t = new THREE.Texture(); if (/_n\.webp$/.test(url)) t.format = THREE.RGFormat; track0(picture(url, 't').then(i => { t.image = kichray(i); t.needsUpdate = true; boshat(t); }, () => {}));
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 12; return t;
}
const boshat = t => { t.onUpdate = () => { const i = t.image; if (!i || !i.width) return; if (i.getContext) { t.image = { width: i.width, height: i.height }; i.width = i.height = 1; } else t.image = { width: i.width, height: i.height }; t.onUpdate = null; }; return t; };
const TC = {}, T = (n, s = true) => TC[n + s] ||= tex(`t/${n}.webp`, s); // bir rasm - bir marta yuklanadi

// Yozuvlar uchun umumiy tekstura
const atlas = (() => {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024;
  const x = c.getContext('2d'), map = {}, list = [], t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 12;
  const paint = ([text, bg, fg], i) => {
    const px = (i % 4) * 512, py = (i >> 2) * 128, g = x.createLinearGradient(0, py, 0, py + 128); x.fillStyle = bg; x.fillRect(px, py, 512, 128);
    g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(1, 'rgba(0,0,0,.16)'); x.fillStyle = g; x.fillRect(px, py, 512, 128);
    x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
    let s = 76; do { x.font = `700 ${s}px Rubik, Arial, sans-serif`; s -= 3; } while (x.measureText(text).width > 446);
    x.fillText(text, px + 256, py + 69);
  };
  if (document.fonts) document.fonts.load('700 80px Rubik').then(() => { list.forEach(paint); t.needsUpdate = true; }).catch(() => {});
  return { list, tex: t, uv(text, bg, fg) {
    const k = text + bg + fg;
    if (!map[k]) { const i = list.length % 32, px = (i % 4) * 512, py = (i >> 2) * 128; list.push([text, bg, fg]); paint(list[i], i); t.needsUpdate = true; map[k] = [(px + 2) / 2048, 1 - (py + 126) / 1024, (px + 510) / 2048, 1 - (py + 2) / 1024]; }
    return map[k];
  } };
})();

// Taxtachasiz harflar: niqob 1024x256, rang uchdan olinadi
const HARF = window.HARF_ = (() => { const c = document.createElement('canvas'); c.width = 2048; c.height = 4096; const x = c.getContext('2d'), map = {}, list = [], t = new THREE.CanvasTexture(c); t.anisotropy = 16; t.format = THREE.RGFormat; x.fillStyle = '#000'; x.fillRect(0, 0, 2048, 4096);
  const paint = ([s, font, sp], i) => { const X = (i % 2) * 1024, Y = (i >> 1) * 256; x.fillStyle = '#000'; x.fillRect(X, Y, 1024, 256); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; const L = s.split('|'); let z = L.length > 1 ? 104 : 190; if ('letterSpacing' in x) x.letterSpacing = sp + 'px'; do { x.font = font.replace('$', z); z -= 3; } while (Math.max(...L.map(q => x.measureText(q).width)) > 1000); L.forEach((q, k) => x.fillText(q, X + 512, Y + 134 + (k - (L.length - 1) / 2) * z * 1.05)); };
  if (document.fonts) document.fonts.load('700 80px Rubik').then(() => { list.forEach(paint); t.needsUpdate = true; }).catch(() => {});
  return { list, tex: t, uv(s, font, sp) { const k = s + font + sp; if (!map[k]) { const i = list.length; list.push([s, font, sp]); paint(list[i], i); t.needsUpdate = true; const X = (i % 2) * 1024, Y = (i >> 1) * 256; const L = s.split('|'), q = Math.min(1016, Math.max(...L.map(v => x.measureText(v).width)) * 1.06 + 8); map[k] = [(X + 512 - q / 2) / 2048, 1 - (Y + 254) / 4096, (X + 512 + q / 2) / 2048, 1 - (Y + 2) / 4096, q / 252]; } return map[k]; } }; })();

// ---------- Materiallar ----------
const HNUR = { value: 0 }, NUR = { value: 0 }; // 0 kunduz, 1 kech
const VC = { vertexColors: true }, std = o => new THREE.MeshStandardMaterial({ ...VC, ...o }), lam = o => new THREE.MeshLambertMaterial({ ...VC, ...o });
const nl = (n, k = 1) => ({ map: T(n), normalMap: T(n + '_n', false), normalScale: new THREE.Vector2(k, k) });
const facade = (n, o) => { const m = std({ map: T(n), emissiveMap: T(n + '_e'), emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0, roughness: .8, ...o }); NIGHT.push([m, .85]); return m; }, NIGHT = [];
function rugTex() {
  const c = document.createElement('canvas'); c.width = 768; c.height = 1152; const x = c.getContext('2d'), F = (k, m) => { x.fillStyle = k; x.fillRect(m, m, 768 - m * 2, 1152 - m * 2); };
  F('#cdbb94', 0); F('#5e1722', 26); F('#a5803f', 92); F('#22403f', 108); F('#7c2329', 150);
  const dia = (a, b, r, k) => { x.fillStyle = k; x.beginPath(); for (let i = 0; i < 16; i++) { const q = i / 16 * 6.283, w = 1 / (Math.abs(Math.cos(q)) + Math.abs(Math.sin(q))) * (i % 2 ? .93 : 1); x.lineTo(a + Math.cos(q) * r * w, b + Math.sin(q) * r * w); } x.fill(); };
  for (let i = 0; i < 13; i++) for (const a of [59, 709]) dia(a, 72 + i * 84, 24, i % 2 ? '#cdbb94' : '#a5803f'); for (let i = 1; i < 8; i++) for (const b of [59, 1093]) dia(59 + i * 81.2, b, 24, i % 2 ? '#cdbb94' : '#a5803f');
  for (let i = 0; i < 3; i++) for (const [r, k] of [[140, '#cdbb94'], [122, '#1f2b45'], [84, '#a5803f'], [56, '#7c2329'], [26, '#cdbb94']]) dia(384, 296 + i * 280, r, k);
  const d = x.getImageData(0, 0, 768, 1152), p = d.data; for (let i = 0; i < p.length; i += 4) { const e = (Math.random() - .5) * 26 + ((i / 3072 | 0) % 3 ? 0 : -9); p[i] += e; p[i + 1] += e; p[i + 2] += e; } x.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function bladeTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 90; i++) { const a = r() * 256, h = 34 + r() * 84, w = 2 + r() * 2.4, l = (r() - .5) * 40, g = 70 + r() * 60; x.fillStyle = `rgb(${g * .82 | 0},${g * 1.05 | 0},${g * .42 | 0})`; x.beginPath(); x.moveTo(a - w, 128); x.quadraticCurveTo(a, 128 - h * .6, a + l, 128 - h); x.quadraticCurveTo(a + w, 128 - h * .5, a + w, 128); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function melonTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#6f8a4a'; x.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 12; i++) { x.strokeStyle = '#24391f'; for (let k = 0; k < 5; k++) { x.lineWidth = 3 + Math.random() * 7; x.beginPath(); let a = i * 42.7 + 14; for (let y = 0; y <= 256; y += 12) x.lineTo(a + Math.sin(y * .09 + k * 2 + i) * 5 + (Math.random() - .5) * 9, y); x.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// Gulzor: barg va besh gulbargli gullar (uch rangli ustun)
function gulTex() { const c = document.createElement('canvas'); c.width = 768; c.height = 256; const x = c.getContext('2d'); let s = 9; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let v = 0; v < 3; v++) { x.save(); x.beginPath(); x.rect(v * 256, 0, 256, 256); x.clip(); for (let i = 0; i < 120; i++) { const a = v * 256 + 10 + r() * 236, h = 60 + r() * 150, g = 62 + r() * 62, q = (r() - .5) * 1.4; x.fillStyle = `rgb(${g * .62 | 0},${g * 1.02 | 0},${g * .40 | 0})`; x.save(); x.translate(a, 256 - h * .9 * r()); x.rotate(q); x.beginPath(); x.ellipse(0, 0, 8 + r() * 6, 24 + r() * 14, 0, 0, 7); x.fill(); x.restore(); }
    for (let i = 0; i < 17; i++) { const a = v * 256 + 22 + r() * 212, b = 24 + r() * 130, R = 15 + r() * 8, k = [[[196, 38, 58], [222, 72, 84]], [[238, 178, 52], [248, 214, 120]], [[236, 226, 232], [206, 120, 178]]][v][r() < .6 ? 0 : 1], e = r() * 6; for (let j = 0; j < 5; j++) { const t = e + j * 1.2566; x.fillStyle = `rgb(${k.map(z => Math.min(255, z * (.82 + j * .06)) | 0)})`; x.beginPath(); x.ellipse(a + Math.cos(t) * R * .55, b + Math.sin(t) * R * .5, R * .56, R * .40, t, 0, 7); x.fill(); } x.fillStyle = '#e8c34a'; x.beginPath(); x.arc(a, b, R * .24, 0, 7); x.fill(); } x.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const vit = T('vitrina');
// Do'kon oynasi: har 4 m bo'lak chuqur xona. Rasm oldindan (0, 1.6, 7) nuqtadan olingan, nur xona devorlariga urilgan joyidan qayta proyeksiyalanadi.
function vitMat() { const m = lam({ map: vit, emissiveMap: vit, emissive: '#ffffff', emissiveIntensity: .5 }); m.onBeforeCompile = s => { s.fragmentShader = `vec2 gRoom; float gFr, gFz;
void room(vec2 uv, vec3 vp){ vec3 dx=dFdx(vp),dy=dFdy(vp); vec2 ux=dFdx(uv)*vec2(16.,4.),uy=dFdy(uv)*vec2(16.,4.); float det=ux.x*uy.y-ux.y*uy.x; vec2 q=vec2(uv.x*4.,uv.y); vec2 c=floor(q); vec2 p=(q-c)*4.; gFr=0.; float fw=max(length(vec2(dFdx(q.x),dFdy(q.x))),length(vec2(dFdx(q.y),dFdy(q.y))))*4.; vec2 e=vec2(min(min(p.x,4.-p.x),abs(p.x-2.)+.018),min(p.y-.09,4.-p.y)); gFr=1.-smoothstep(.045-fw*.5,.045+fw*.5,min(e.x,e.y));
 gFz=0.; float row=mod(floor(c.x/4.),2.)*.5; if(abs(det)<1e-12){gRoom=vec2(uv.x,row+p.y/8.);return;} vec3 T=normalize((dx*uy.y-dy*ux.y)/det),B=normalize((dy*ux.x-dx*uy.x)/det); vec3 v=normalize(-vp); vec3 r=vec3(dot(v,T),dot(v,B),0.); r.z=sqrt(max(.0025,1.-dot(r.xy,r.xy))); gFz=.05+.75*pow(1.-r.z,3.2); float tz=min(.95/r.z,4.2); vec2 h=r.xy*tz; gRoom=vec2(uv.x+h.x/16.,row+clamp(p.y+h.y,.03,3.97)/8.); }
` + s.fragmentShader.replace('#include <map_fragment>', `room(vMapUv,-vViewPosition); vec2 gdx=dFdx(vMapUv)*vec2(1.,.5),gdy=dFdy(vMapUv)*vec2(1.,.5); vec4 sampledDiffuseColor=textureGrad(map,gRoom,gdx,gdy); sampledDiffuseColor.rgb=pow(sampledDiffuseColor.rgb,vec3(1.35))*.86; sampledDiffuseColor.rgb=mix(sampledDiffuseColor.rgb,vec3(.30,.33,.36),gFz); diffuseColor*=mix(sampledDiffuseColor,vec4(.035,.033,.031,1.),gFr);`).replace('#include <emissivemap_fragment>', `vec4 emissiveColor=textureGrad(emissiveMap,gRoom,gdx,gdy); totalEmissiveRadiance*=pow(emissiveColor.rgb,vec3(1.35))*(1.-gFr)*(1.-gFz);`); }; m.customProgramCacheKey = () => 'xona'; return m; }
// Suv: mayda to'lqinlar hisoblab chiqiladi, osmon va quyosh shunga qarab jimirlaydi
const VAQT = { value: 0 };
function suvMat() { const m = std({ roughness: .09, metalness: 0, envMapIntensity: .8 }); m.onBeforeCompile = s => { s.uniforms.uNur = NUR; s.uniforms.uVaqt = VAQT; s.vertexShader = 'varying vec2 vSu;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSu = position.xz;'); s.fragmentShader = `varying vec2 vSu; uniform float uNur, uVaqt;
vec2 tolq(vec2 p, vec2 d, float k, float v, float a) { return d * cos(dot(p, d) * k + uVaqt * v) * a; }
` + s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec2 p = vSu + .35 * sin(vSu.yx * .7 + uVaqt * .4); float fd = 1. / (1. + .0016 * dot(vViewPosition, vViewPosition)); vec2 w = tolq(p, vec2(.8, .6), 2.3, 1.3, .022) + tolq(p, vec2(-.5, .866), 4.1, 1.9, .028) + tolq(p, vec2(.2, -.98), 7.3, 2.7, .05 * fd) + tolq(p, vec2(-.94, -.34), 11.7, 3.4, .05 * fd) + tolq(p, vec2(.6, -.8), 19.1, 4.6, .055 * fd) + tolq(p, vec2(.98, .2), 31., 6., .05 * fd * fd); normal = normalize(normal + (viewMatrix * vec4(w.x, 0., w.y, 0.)).xyz); diffuseColor.rgb *= mix(vec3(.22, .36, .40), vec3(.05, .07, .12), uNur) * (1. + .25 * w.x * 10.); }`).replace('uniform vec3 diffuse;', 'uniform vec3 diffuse;'); }; return m; }
// Yer: katta maydonda bir xil ko'rinmasligi uchun sekin o'zgaradigan dog'lar; asfaltda g'ildirak izi va moy dog'i; chiziqlar asfalt donasi ustida yeyilgan
const DOG = `float dg(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1.,0.),vec2(127.1,311.7)),dot(i+vec2(0.,1.),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*437.585);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}\n`;
const yerMat = (n, k, tile, tur, o = {}) => { const m = lam({ ...nl(n, k), ...o }), T1 = tile.toFixed(2); m.onBeforeCompile = s => { s.fragmentShader = DOG + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
{ vec2 q=vMapUv*${T1}; float a=dg(q*vec2(.31,.13))*.6+dg(q*vec2(1.1,.43)+7.)*.4;
${tur === 'asph' ? `float w=abs(fract((q.x+1.15)/2.3*2.)-.5)*2.; float iz=smoothstep(.95,.35,w), o=smoothstep(.75,1.,w)*step(.25,abs(fract((q.x+1.15)/2.3)-.5)*-1.+.5); float kc=smoothstep(.12,.0,abs(fract((q.x+1.15)/2.3)-.5));
diffuseColor.rgb*=(.90+.20*a)*(1.+.055*iz)*(1.-.10*kc*(.35+.65*dg(q*vec2(1.7,.35)+3.)));
float dn=dg(q*vec2(1.3,.9)+19.); diffuseColor.rgb*=1.-.10*smoothstep(.86,.97,dn);` : tur === 'chiziq' ? `float t=dot(sampledDiffuseColor.rgb,vec3(.33))*7.; float y=dg(q*vec2(9.,2.3))*.5+dg(q*vec2(31.,19.)+5.)*.5; float kv=smoothstep(.20,.40,y+.13*clamp(t,0.,2.)-.05*a); diffuseColor.rgb=mix(sampledDiffuseColor.rgb,vec3(.70,.70,.665)*(.86+.13*clamp(t,0.,1.6)),kv);` : `diffuseColor.rgb*=.89+.22*a;`} }`); }; m.customProgramCacheKey = () => 'yer' + tur + T1; return m; };
const MAT = {
  lit: lam({}), glow: new THREE.MeshBasicMaterial(VC), sign: new THREE.MeshLambertMaterial({ map: atlas.tex, emissiveMap: atlas.tex, emissive: '#ffffff', emissiveIntensity: .32 }),
  shine: std({ roughness: .3, metalness: .25 }), oyna: std({ roughness: .06, metalness: .55 }), metal: std({ roughness: .42, metalness: .75 }), suv: suvMat(),
  harf: (() => { const m = new THREE.MeshBasicMaterial({ ...VC, alphaMap: HARF.tex, transparent: true, alphaTest: .05 }); m.onBeforeCompile = s => { s.uniforms.uNur = HNUR; s.vertexShader = 'varying float vHy;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvHy = position.y;'); s.fragmentShader = 'uniform float uNur; varying float vHy;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(1., .90, .74), uNur * smoothstep(12., 15., vHy) * (1. - smoothstep(.06, .16, dot(diffuseColor.rgb, vec3(.33)))));'); }; return m; })(), gul: lam({ map: gulTex(), alphaTest: .4, side: THREE.DoubleSide }),
  shift: lam({ ...nl('suvoq', .4), emissive: '#ffd9a0', emissiveIntensity: .13 }),
  asph: yerMat('asph', .8, 3.75, 'asph'), chiziq: yerMat('asph', .5, 3.75, 'chiziq'), rezina: lam({ ...nl('asph', .55), color: new THREE.Color(5.4, 5.6, 5.8) }), brus: yerMat('brus', 1, 2, 'g', { color: '#e6ebf2' }), brusq: yerMat('brusq', 1, 2, 'g'), gran: yerMat('gran', .8, 2.5, 'g'), gisht: lam(nl('gisht')), suvoq: lam(nl('suvoq', .6)), yog: lam(nl('yog')), mays: yerMat('mays', .8, 3, 'g', { color: '#d6e6c4' }), butad: lam({ ...nl('butad', .7), color: new THREE.Color(1.5, 1.5, 1.2) }), bargcha: (() => { const m = lam({ map: T('dbbuta'), alphaTest: .4, side: THREE.DoubleSide, color: new THREE.Color(1.15, 1.15, 1) }); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz)+normalize(vViewPosition)*.45);vec3 nonPerturbedNormal=normal;'); }; m.customProgramCacheKey = () => 'bargcha'; return m; })(),
  panel: facade('panel'), uy: facade('uy'), tosh: facade('tosh'),
  vitrina: vitMat(),
  lampa: lam({ emissive: '#ffd9a0', emissiveIntensity: .15 }), ot: lam({ map: bladeTex(), alphaTest: .4, side: THREE.DoubleSide }), gilam: lam({ map: rugTex(), side: THREE.DoubleSide }), tarvuz: std({ map: melonTex(), roughness: .45 }),
};
// Kechqurun: umumiy tugma (0 kunduz, 1 kech) va chiroq ostidagi yorug' doira
MAT.nurd = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [p, a] of [[0, .95], [.25, .62], [.55, .22], [.8, .06], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const m = new THREE.MeshBasicMaterial({ vertexColors: true, map: new THREE.CanvasTexture(c), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); m.visible = false; return m; })();
// Kechki fasad chiziqlari (Hilton va Nest One suratidagidek): kunduzi chizilmaydi
MAT.arx = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }); MAT.arx.visible = false;
const nurDoira = (b, x, z, r, k = '#a87a40', y = .03) => b.add(new THREE.PlaneGeometry(r * 2, r * 2).rotateX(-Math.PI / 2), x, y, z, k, { m: 'nurd', own: [1, 1] });
NIGHT.push([MAT.lampa, 2.2], [MAT.vitrina, .55], [MAT.sign, .55]);
const TILE = { butad: [1.25, 1.25], bargcha: 1, asph: [3.75, 3.75], chiziq: [3.75, 3.75], rezina: [2.1, 2.1], brus: [2, 2], brusq: [2, 2], gran: [2.5, 2.5], gisht: [2, 2], suvoq: [6, 6], shift: [6, 6], yog: [2, 2], mays: [3, 3], zal: [5, 5], panel: [12, 12], uy: [12, 12], tosh: [12, 12], shisha: [12, 12], vitrina: [16, 4], ot: 1, gul: 1, harf: 1, gilam: 1, tarvuz: 1 };

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color(), V3 = (x, y, z) => new THREE.Vector3(x, y, z);
// Katta to'plamni 110 m li kataklarga bo'ladi: kamera va soya ko'rmaydigan kataklar chizilmaydi
function bolak(g, S = 110) {
  if (g.userData.bolak) return g.userData.bolak; g.computeBoundingBox(); const B = g.boundingBox, p = g.attributes.position, n = p.count / 3, fin = l => { for (const q of l) q.computeBoundingSphere(); return g.userData.bolak = l; }; if (g.index || Math.max(B.max.x - B.min.x, B.max.z - B.min.z) < S * 1.35 || n < 500) return fin([g]); S = Math.max(S, Math.sqrt((B.max.x - B.min.x) * (B.max.z - B.min.z) * 420 / n));
  const nx = Math.max(1, Math.round((B.max.x - B.min.x) / S)), nz = Math.max(1, Math.round((B.max.z - B.min.z) / S)), sx = (B.max.x - B.min.x) / nx || 1, sz = (B.max.z - B.min.z) / nz || 1, K = new Map(), P = p.array;
  for (let t = 0; t < n; t++) { const i = t * 9, a = Math.min(nx - 1, Math.floor(((P[i] + P[i + 3] + P[i + 6]) / 3 - B.min.x) / sx)), c = Math.min(nz - 1, Math.floor(((P[i + 2] + P[i + 5] + P[i + 8]) / 3 - B.min.z) / sz)), k = a + c * nx; let l = K.get(k); if (!l) K.set(k, l = []); l.push(t); }
  const out = []; for (const l of K.values()) { const o = new THREE.BufferGeometry(); for (const nm in g.attributes) { const A = g.attributes[nm], z = A.itemSize * 3, v = new Float32Array(l.length * z); l.forEach((t, i) => v.set(A.array.subarray(t * z, t * z + z), i * z)); o.setAttribute(nm, new THREE.BufferAttribute(v, A.itemSize)); } out.push(o); } g.dispose(); return fin(out);
}
class Builder {
  constructor() { this.b = {}; this.s = [[], [], []]; this.spots = []; this.M = null; }
  at(x, z, ry, y = 0) { this.M = x === undefined ? null : [x, y, z, Math.cos(ry), Math.sin(ry)]; return this; }
  add(geo, x, y, z, color, o = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo, key = o.glow ? 'glow' : o.m || 'lit', ts = TILE[key], own = ts === 1 || o.own;
    _e.set(o.rx || 0, o.ry || 0, o.rz || 0); _q.setFromEuler(_e);
    _m.compose(V3(x, y, z), _q, V3(o.sx || 1, o.sy || 1, o.sz || 1)); g.applyMatrix4(_m); _c.set(color);
    const [P, N, C, U] = this.b[key] || (this.b[key] = [[], [], [], []]), p = g.attributes.position.array, n = g.attributes.normal.array, uv = g.attributes.uv && g.attributes.uv.array;
    for (let i = 0, k = 0; i < p.length; i += 3, k += 2) {
      const X = p[i], Y = p[i + 1], Z = p[i + 2], ny = n[i + 1], f = key === 'glow' || ny > .5 ? 1 : Math.min(1, .8 + Math.max(0, Y) * .09);
      const M = this.M, nx = n[i], nz = n[i + 2]; if (M) { P.push(M[0] + X * M[3] + Z * M[4], Y + M[1], M[2] - X * M[4] + Z * M[3]); N.push(nx * M[3] + nz * M[4], ny, -nx * M[4] + nz * M[3]); } else { P.push(X, Y, Z); N.push(nx, ny, nz); } C.push(_c.r * f, _c.g * f, _c.b * f);
      if (own) U.push(uv[k] * (o.own ? o.own[0] : 1), uv[k + 1] * (o.own ? o.own[1] : 1));
      else if (ts) { if (Math.abs(ny) > .5) U.push(X / ts[0], Z / ts[1]); else U.push(((Math.abs(n[i]) > .5 ? Z : X) + (o.uo || 0)) / ts[0], (Y - (o.vo || 0)) / ts[1]); }
    }
    return this;
  }
  // y - pastki sath
  box(w, h, d, x, y, z, c, o) { return this.add(new THREE.BoxGeometry(w, h, d), x, y + h / 2, z, c, o); }
  cyl(rt, rb, h, x, y, z, c, seg = 14, o) { return this.add(new THREE.CylinderGeometry(rt, rb, h, seg), x, y + h / 2, z, c, o); }
  ball(r, x, y, z, c, o) { return this.add(new THREE.SphereGeometry(r, r > .25 ? 18 : 10, r > .25 ? 12 : 7), x, y, z, c, o); }
  rbox(w, h, d, x, y, z, c, r = .1, o) {
    const s = new THREE.Shape(), a = w / 2 - r, b = h - r * 2; s.moveTo(-a, 0); s.lineTo(a, 0); s.lineTo(a, b); s.lineTo(-a, b); s.lineTo(-a, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: d - r * 2, bevelThickness: r, bevelSize: r, bevelSegments: 4, curveSegments: 4 }); g.translate(0, r, -d / 2 + r); return this.add(g, x, y, z, c, o);
  }
  poly(pts, c, o) { const a = []; for (let i = 1; i < pts.length - 1; i++) a.push(...pts[0], ...pts[i], ...pts[i + 1]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); g.computeVertexNormals(); return this.add(g, 0, 0, 0, c, o); }
  // Kesimlar bo'ylab tortilgan silliq kuzov: [z, yarim eni, pasti, tepasi, radius]
  loft(cuts, c, o) {
    const ring = ([z, w, y0, y1, r]) => { const p = [[w * .9, y0], [w * .985, y0 + (y1 - y0) * .22], [w, y0 + (y1 - y0) * .55], [w * .985, y1 - r]]; for (let i = 1; i <= 6; i++) { const a = i / 6 * Math.PI / 2; p.push([w * .985 - r + Math.cos(a) * r, y1 - r + Math.sin(a) * r]); } p.push([w * .4, y1 + .012]); return [...p, [0, y1 + .018], ...p.slice().reverse().map(([x, y]) => [-x, y])].map(q => V3(q[0], q[1], z)); };
    const R = cuts.map(ring), n = R[0].length, pos = [], ix = []; R.forEach(r => r.forEach(v => pos.push(v.x, v.y, v.z)));
    for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i, d = a + n; ix.push(a, a + 1, d, a + 1, d + 1, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals();
    const sgn = g.attributes.normal.getX(n * (R.length >> 1) + 2); if (sgn < 0) { g.setIndex(ix.map((v, i) => i % 3 === 1 ? ix[i + 1] : i % 3 === 2 ? ix[i - 1] : v)); g.computeVertexNormals(); }
    this.add(g, 0, 0, 0, c, o); for (const [r, back] of [[R[0], 1], [R[R.length - 1], 0]]) { const flip = (r[0].z > cuts[cuts.length >> 1][0]); this.poly((flip ? r : r.slice().reverse()).map(v => [v.x, v.y, v.z]), c, o); } return this;
  }
  // Rahsiz harf: w - yozuvning haqiqiy eni; orqasida to'q nusxasi qalinlik beradi
  harf(text, w, x, y, z, ry, col, font = '700 $px Rubik, Arial, sans-serif', sp = 0, qal = .22) {
    const [u0, v0, u1, v1, as] = HARF.uv(text, font, sp), mk = (d, k) => { const g = new THREE.PlaneGeometry(w, w / as); const t = g.attributes.uv; for (let i = 0; i < 4; i++) t.setXY(i, u0 + t.getX(i) * (u1 - u0), v0 + t.getY(i) * (v1 - v0)); this.add(g, x + Math.sin(ry) * d, y, z + Math.cos(ry) * d, k, { m: 'harf', ry, own: [1, 1] }); };
    if (qal) for (let i = 0; i < 3; i++) mk(-qal * (3 - i) / 3, '#6b6f72'); mk(0, col); return this; }
  sign(text, w, h, x, y, z, ry, bg, fg) {
    const [u0, v0, u1, v1] = atlas.uv(text, bg, fg), g = new THREE.PlaneGeometry(w, h).toNonIndexed(); g.applyMatrix4(new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z)); if (this.M) { const [a, q, c, k, l] = this.M; g.applyMatrix4(new THREE.Matrix4().makeRotationY(Math.atan2(l, k)).setPosition(a, q, c)); }
    const p = g.attributes.position.array, n = g.attributes.normal.array, t = g.attributes.uv.array;
    for (let i = 0; i < 6; i++) { this.s[0].push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); this.s[1].push(n[i * 3], n[i * 3 + 1], n[i * 3 + 2]); this.s[2].push(u0 + t[i * 2] * (u1 - u0), v0 + t[i * 2 + 1] * (v1 - v0)); }
    return this;
  }
  tree(t, x, z, s = 1) { this.spots.push({ t, x, z, s, y: 0, r: R() * 6.28, v: Math.floor(R() * 9), c: .82 + R() * .3 }); return this; }
  grass(x0, x1, z0, z1, n) { for (let i = 0; i < n; i++) { const x = x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0), h = .2 + R() * .2, a = R() * 3.14; for (const q of [0, 1.57]) this.add(new THREE.PlaneGeometry(.75, h), x, .14 + h / 2, z, ['#ffffff', '#e6e0b8', '#dfeacb'][i % 3], { m: 'ot', ry: a + q }); } return this; }
  done(shadow) { let r; const G = this.doneG(shadow); do r = G.next(); while (!r.done); return r.value; }
  * doneG(shadow) {
    const parts = [], spots = this.spots, mk = (P, N, C, U, m) => { const g = new THREE.BufferGeometry(), A = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); A('position', P, 3); A('normal', N, 3); if (C) A('color', C, 3); if (U && U.length) A('uv', U, 2); parts.push([g, m]); };
    for (const k in this.b) { mk(...this.b[k], MAT[k]); this.b[k] = null; bolak(parts[parts.length - 1][0]); yield; } if (this.s[0].length) mk(this.s[0], this.s[1], null, this.s[2], MAT.sign); this.b = this.s = null;
    return () => {
      const o = new THREE.Group(); o.spots = spots;
      for (const [G, m] of parts) for (const g of bolak(G)) { const e = new THREE.Mesh(g, m); e.castShadow = (shadow && m !== MAT.sign && m !== MAT.harf) || m === MAT.metal || m === MAT.yog; e.receiveShadow = m !== MAT.glow; o.add(e); }
      return o;
    };
  }
}
// Jonli to'siq: qirqilgan buta; usti va yonidan mayda shoxchalar chiqib turadi
function devor(b, w, h, d, x, y, z, s = 1, k = 5) {
  b.rbox(w, h, d, x, y, z, '#ffffff', Math.min(.12, w * .2, d * .2), { m: 'butad' }); const n = Math.round((w + d) * k), q = i => { const v = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
  for (let i = 0; i < n; i++) { const t = q(i * 7 + 1), l = .24 + q(i * 7 + 2) * .16, a = q(i * 7 + 3) * 6.28; let X, Z, Y, rx; if (i % 3) { X = (q(i * 7 + 4) - .5) * w * .94; Z = (t - .5) * d * .94; Y = y + h - .07; rx = (q(i * 7 + 5) - .5) * .9; } else { const e = q(i * 7 + 6) < d / (w + d), g = q(i * 7 + 4) < .5 ? -1 : 1; X = e ? g * (w / 2 - .06) : (t - .5) * w * .94; Z = e ? (t - .5) * d * .94 : g * (d / 2 - .06); Y = y + h * (.35 + .55 * q(i * 7 + 5)); b.add(new THREE.PlaneGeometry(l, l).translate(0, l / 2, 0), x + X, Y, z + Z, '#e9f2dc', { m: 'bargcha', ry: e ? g * 1.5708 : g > 0 ? 0 : 3.1416, rx: .55 }); continue; } b.add(new THREE.PlaneGeometry(l, l).translate(0, l / 2, 0), x + X, Y, z + Z, i % 2 ? '#ffffff' : '#dfe9cc', { m: 'bargcha', ry: a, rx }); } return b; }
let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pick = a => a[Math.floor(R() * a.length)];

// ---------- Daraxtlar (Toza ferma o'rmonidan) ----------
const WIND = { value: 0 };
const CAP = 130, forest = (() => {
  const g = new THREE.Group(), kinds = {}, CH = THREE.ShaderChunk;
  // Barg nuri: yumshoq aylanib tushadi, quyosh orqada bo'lsa barg ichidan sarg'ish o'tadi; chekkasi silliq
  const YOR = CH.lights_lambert_pars_fragment.replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );', 'float nl = dot( geometryNormal, directLight.direction ), dotNL = saturate( ( nl + .38 ) / 1.38 ); dotNL *= dotNL * .35 + .65; vec3 otar = vec3( 1.05, 1.10, .46 ) * ( .16 * saturate( -nl + .35 ) + .55 * pow( saturate( dot( geometryViewDir, -directLight.direction ) ), 4. ) );').replace('irradiance * BRDF_Lambert( material.diffuseColor );', '( irradiance + otar * directLight.color ) * BRDF_Lambert( material.diffuseColor );');
  if (!YOR.includes('otar *')) throw Error('barg');
  const leafMat = (map, sway, osil = 0) => { const m = new THREE.MeshLambertMaterial({ map, vertexColors: true, side: THREE.DoubleSide, alphaTest: .4, alphaToCoverage: true, color: new THREE.Color(1.12, 1.07, 1.0) }); m.onBeforeCompile = s => { s.uniforms.uT = WIND;
    s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph=instanceMatrix[3].x*.7+instanceMatrix[3].z*.3;float og=${osil ? 'smoothstep(5.5,1.,position.y)*.16' : 'position.y*.012'};transformed.x+=(sin(uT*1.3+ph)*og+sin(uT*3.7+position.x*2.+position.y*1.7+ph)*.03)*${sway.toFixed(1)};transformed.z+=(cos(uT*1.1+ph)*og*.6+cos(uT*3.1+position.z*2.3+ph)*.03)*${sway.toFixed(1)};\n#endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <lights_lambert_pars_fragment>', YOR).replace('#include <alphatest_fragment>', `{vec3 yn=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));diffuseColor.a*=smoothstep(.04,.30,abs(dot(yn,normalize(vViewPosition))));vec2 ts=vec2(textureSize(map,0));vec2 dx=dFdx(vMapUv)*ts,dy=dFdy(vMapUv)*ts;float mp=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))));diffuseColor.a*=1.+mp*.2;diffuseColor.a=clamp((diffuseColor.a-alphaTest)/max(fwidth(diffuseColor.a),.0001)+.5,0.,1.);if(diffuseColor.a<.04)discard;}`).replace('#include <opaque_fragment>', 'gl_FragColor=vec4(outgoingLight,diffuseColor.a);'); }; m.customProgramCacheKey = () => 'barg' + sway + osil; return m; };
  const bark = (n, k = 1) => new THREE.MeshLambertMaterial({ map: T('dp' + n), normalMap: T('dp' + n + '_n', false), normalScale: new THREE.Vector2(k, k), vertexColors: true });
  const skin = { chinor: ['chinor', bark('chinor', .8), 1, [3, 4, 5]], terak: ['terak', bark('terak', .7), .8, [1, 2]], archa: ['archa', bark('archa'), .4, [10, 11]], tol: ['tol', bark('tol'), 1.5, [6, 7], 1], orik: ['orik', bark('jigar'), .8, [8, 9]], buta: ['buta', null, .5, [13, 14]] };
  for (const t in skin) { const [l, bm, w, seeds, os] = skin[t], lt = T('db' + l); lt.wrapS = lt.wrapT = THREE.ClampToEdgeWrapping; const lm = leafMat(lt, w, os);
    kinds[t] = seeds.map(q => { const { bark, leaf, uzoq, tana } = OSIM[t](q), mk = (l, near) => l.map(([a, m]) => { const e = new THREE.InstancedMesh(a, m, CAP); e.count = 0; e.frustumCulled = false; e.castShadow = near; e.receiveShadow = near; e.setColorAt(0, _c.set('#fff')); e.userData.tana = m === bm; g.add(e); return e; });
      return [mk([...(bark ? [[bark, bm]] : []), [leaf, lm]], true), mk([...(bark ? [[tana || bark, bm]] : []), [uzoq, lm]], false)]; }); }
  const each = f => { for (const t in kinds) for (const v of kinds[t]) for (const l of v) for (const e of l) f(e); };
    // Uzoqdagi daraxtlar: modelning o'zidan olingan surat, kameraga qarab turadi
  const NI = 3200, cells = {}, list = []; for (const t in kinds) kinds[t].forEach((v, i) => { cells[t + i] = list.length; list.push([t, v[0]]); });
  let far = null; const iu = new Float32Array(NI * 4), ip = new Float32Array(NI * 4);
  function bake(renderer) {
    const N = 4, Z = 416, rt = new THREE.WebGLRenderTarget(N * Z, N * Z, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, samples: 4 }); rt.texture.anisotropy = 4; const sc = new THREE.Scene(), sun = new THREE.DirectionalLight('#fff1dc', 3.2); sun.position.set(-1, 1.7, 1); sc.add(sun, new THREE.HemisphereLight('#c9def2', '#8a8468', 1.5)); const old = renderer.getClearColor(new THREE.Color()).clone(), oa = renderer.getClearAlpha(), tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping; renderer.setRenderTarget(rt); renderer.setClearColor('#2e4020', 0); renderer.clear(); renderer.autoClear = false;
    const sz = list.map(([t, l], k) => { const g = new THREE.Group(); let R = 0, H = 0; for (const e of l) { e.geometry.computeBoundingBox(); const q = e.geometry.boundingBox; R = Math.max(R, -q.min.x, q.max.x, -q.min.z, q.max.z); H = Math.max(H, q.max.y); g.add(new THREE.Mesh(e.geometry, e.material)); } const S = Math.max(R * 2, H) * 1.02, cam = new THREE.OrthographicCamera(-S / 2, S / 2, S, 0, .1, 200); cam.position.set(0, 0, 100); sc.add(g); rt.viewport.set((k % N) * Z, Math.floor(k / N) * Z, Z, Z); rt.scissor.copy(rt.viewport); rt.scissorTest = true; renderer.setRenderTarget(rt); renderer.render(sc, cam); sc.remove(g); return S; });
    renderer.setRenderTarget(null); renderer.setClearColor(old, oa); renderer.autoClear = true; renderer.toneMapping = tm; cells.sz = sz;
    const geo = new THREE.InstancedBufferGeometry(), pl = new THREE.PlaneGeometry(1, 1); pl.translate(0, .5, 0); geo.index = pl.index; geo.setAttribute('position', pl.attributes.position); geo.setAttribute('uv', pl.attributes.uv); geo.setAttribute('iu', new THREE.InstancedBufferAttribute(iu, 4)); geo.setAttribute('ip', new THREE.InstancedBufferAttribute(ip, 4)); geo.instanceCount = 0;
    const mat = new THREE.MeshBasicMaterial({ map: rt.texture, alphaTest: .3 }); mat.onBeforeCompile = s => { s.vertexShader = 'attribute vec4 iu;attribute vec4 ip;varying float vT;\n' + s.vertexShader.replace('#include <uv_vertex>', 'vT=iu.w;vMapUv=(vec2(mod(iu.x,4.),floor(iu.x/4.))+vec2(iu.z>0.?uv.x:1.-uv.x,uv.y)*.996+.002)/4.;').replace('#include <project_vertex>', `vec4 mvPosition=modelViewMatrix*vec4(ip.xyz,1.);vec3 upv=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);mvPosition.xyz+=upv*position.y*iu.y;mvPosition.x+=position.x*iu.y;mvPosition.y-=mvPosition.z*mvPosition.z*0.00004;gl_Position=projectionMatrix*mvPosition;`); s.fragmentShader = 'varying float vT;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb*=(vT<0.?vec3(1.5,.42,.95)*-vT:vec3(vT))/max(.5,sampledDiffuseColor.a);diffuseColor.a=smoothstep(.0,.6,diffuseColor.a);'); };
    this.uzoqM = mat; far = new THREE.Mesh(geo, mat); far.frustumCulled = false; g.add(far);
  }
  return { g, bake, fill(spots, x, z, h) { const hx = h === undefined ? 0 : Math.sin(h), hz = h === undefined ? 0 : -Math.cos(h);
    each(e => { e.count = 0; }); let nf = 0;
    for (const s of spots) { const vi = s.v % kinds[s.t].length, d2 = (s.x - x) ** 2 + (s.z - z) ** 2; if (d2 < 11000 && (s.x - x) * hx + (s.z - z) * hz < -44) continue; if (d2 > 11000 && far) { if (nf < NI) { const c = cells[s.t + vi], S = cells.sz[c] * s.s; iu.set([c, S, s.r % 1 > .5 ? 1 : -1, s.q === 2 ? -s.c : s.c], nf * 4); ip.set([s.x, s.y, s.z, 0], nf * 4); nf++; } continue; } const l = kinds[s.t][vi][d2 < 1200 ? 0 : 1], i = l[0].count; if (i >= CAP) continue; _m.compose(V3(s.x, s.y, s.z), _q.setFromAxisAngle(V3(0, 1, 0), s.r), V3(s.s, s.s, s.s)); for (const e of l) { e.setMatrixAt(i, _m); e.setColorAt(i, e.userData.tana ? _c.setRGB(1, 1, 1) : s.q === 2 ? _c.setRGB(s.c * 1.5, s.c * .42, s.c * .95) : _c.setRGB(s.c, s.c, s.c * .96)); e.count = i + 1; } }
    if (far) { far.geometry.instanceCount = nf; far.geometry.attributes.iu.needsUpdate = far.geometry.attributes.ip.needsUpdate = true; }
    each(e => { e.visible = e.count > 0; if (e.visible) { e.instanceMatrix.needsUpdate = true; e.instanceColor.needsUpdate = true; } });
  } };
})();

// ---------- Ko'cha jihozlari va binolar ----------
function lamp(b, x, z, dir) { const M = { m: 'metal' }; b.cyl(.045, .075, 5.4, x, 0, z, '#50555a', 12, M).cyl(.13, .16, .5, x, 0, z, '#50555a', 12, M).box(1.3, .06, .08, x + dir * .6, 5.35, z, '#50555a', M).rbox(.7, .1, .24, x + dir * 1.05, 5.27, z, '#5b6167', .04, M).box(.56, .03, .17, x + dir * 1.05, 5.25, z, '#fff3dc', { m: 'lampa' }); nurDoira(b, x + dir * 1.6, z, 6.6); }
// Boulevard chirog'i: quyma temir ustun, jingalak yelka va osma fonus (suratdagidek)
function fonus(b, x, z, dir) { const M = { m: 'metal' }, K = '#1d2022'; b.cyl(.05, .07, 4.7, x, 0, z, K, 12, M).cyl(.1, .17, .75, x, 0, z, K, 12, M).cyl(.12, .12, .08, x, .78, z, K, 12, M).cyl(.09, .09, .08, x, 2.6, z, K, 12, M).ball(.08, x, 4.78, z, K, M);
  b.add(new THREE.TorusGeometry(.42, .028, 8, 24, Math.PI), x + dir * .42, 4.15, z, K, M).add(new THREE.TorusGeometry(.2, .02, 8, 22, 5), x + dir * .3, 3.95, z, K, M).add(new THREE.TorusGeometry(.13, .016, 8, 20, 5), x + dir * .58, 4.12, z, K, M).cyl(.015, .015, .22, x + dir * .84, 3.94, z, K, 8, M);
  b.cyl(.04, .17, .14, x + dir * .84, 3.82, z, K, 6, M).cyl(.15, .09, .36, x + dir * .84, 3.45, z, '#fff1d2', 6, { m: 'lampa' }).cyl(.095, .05, .07, x + dir * .84, 3.38, z, K, 6, M); for (let k = 0; k < 6; k++) { const a = k * 1.0472 + .52; b.box(.014, .37, .014, x + dir * .84 + Math.cos(a) * .125, 3.45, z + Math.sin(a) * .125, K, M); } nurDoira(b, x + dir * .84, z, 5, '#b07c3c'); }
function bench(b, x, z, s) { for (let k = 0; k < 4; k++) b.box(.1, .045, 1.9, x + s * (k * .13), .45, z, '#c9a37c', { m: 'yog' }); for (let k = 0; k < 3; k++) b.box(.045, .1, 1.9, x + s * .5, .58 + k * .14, z, '#c9a37c', { m: 'yog' }); for (const q of [-.75, .75]) b.box(.5, .06, .06, x + s * .22, .39, z + q, '#3c4043', { m: 'metal' }).box(.05, .4, .06, x, 0, z + q, '#3c4043', { m: 'metal' }).box(.05, .98, .06, x + s * .47, 0, z + q, '#3c4043', { m: 'metal' }); }
const urn = (b, x, z) => b.cyl(.2, .17, .7, x, 0, z, '#5a5f60', 14, { m: 'metal' }).cyl(.22, .22, .04, x, .7, z, '#3c4043', 14, { m: 'metal' });
// Ko'chaga qaragan bino. o.shops - pastki qavatda do'konlar
function bld(b, kind, side, z, w, d, n, o = {}) {
  const f = o.face || 10.2, x = side * (f + d / 2), base = o.shops ? 3.5 : .5, H = base + n * 3, X = side * f, S = -side, m = { m: kind, vo: base, uo: o.uo || Math.floor(R() * 4) * 3 };
  b.box(d, n * 3, w, x, base, z, o.tint || '#ffffff', m).box(d + .5, .45, w + .5, x, H, z, '#b9b2a5', { m: 'suvoq' }).box(d * .4, 2, w * .3, x + side, H, z, '#a9a294', { m: 'suvoq' });
  if (kind !== 'shisha') for (let k = 0; k < 3; k++) b.cyl(.02, .02, 2.6, x + side * k, H, z - w * .3 + k, '#55585a', 6, { m: 'metal' });
  if (!o.shops) b.box(d + .16, .7, w + .16, x, 0, z, '#8d8980', { m: 'gran' });
  else {
    b.box(d, 3.5, w, x, 0, z, '#cfc7b8', { m: 'gran' }).box(.12, 2.8, w - .8, X + S * .02, .18, z, '#ffffff', { m: 'vitrina', vo: .15, uo: Math.floor(R() * 4) * 3 }).box(.5, .18, w + .2, X + S * .18, 3.35, z, '#8f8a80', { m: 'suvoq' });
    for (let i = 0; i <= Math.round((w - .8) / 3); i++) b.box(.26, 3.1, .22, X + S * .1, 0, z - (w - .8) / 2 + i * (w - .8) / Math.round((w - .8) / 3), '#a59d8f', { m: 'gran' });
    const q = Math.max(1, Math.floor(w / 6)); for (let i = 0; i < q; i++) { const [t, bg, fg] = o.shops[i % o.shops.length], zz = z + (i - (q - 1) / 2) * 6; b.box(.16, .78, 4.6, X + S * .2, 2.62, zz, '#3a3c3e').sign(t, 4.4, .7, X + S * .29, 3.01, zz, side > 0 ? -Math.PI / 2 : Math.PI / 2, bg, fg); }
  }
  if (kind === 'panel') for (let j = 1; j < n; j++) for (let i = 0; i < Math.floor(w / 6); i++) { const zz = z - w / 2 + 4.5 + i * 6 - .02, y = base + j * 3, gl = R() < .55, c = pick(['#cfc8ba', '#b7bdb9', '#c9b79c', '#d8d3c7']);
    b.box(1.15, .14, 2.7, X + S * .57, y + .1, zz, '#b5ae9f', { m: 'suvoq' }).box(.07, .95, 2.7, X + S * 1.12, y + .2, zz, c, { m: 'suvoq' }).box(1.1, .95, .07, X + S * .57, y + .2, zz - 1.32, c, { m: 'suvoq' }).box(1.1, .95, .07, X + S * .57, y + .2, zz + 1.32, c, { m: 'suvoq' });
    if (gl) { b.box(.04, 1.5, 2.66, X + S * 1.1, y + 1.15, zz, '#5e6d74', { m: 'oyna' }); for (let k = -2; k <= 2; k++) b.box(.07, 1.5, .06, X + S * 1.13, y + 1.15, zz + k * .66, '#e4e1da'); b.box(1.2, .1, 2.75, X + S * .57, y + 2.65, zz, '#aaa598', { m: 'suvoq' }); }
    else if (R() < .6) for (let k = 0; k < 5; k++) b.box(.03, .6 + R() * .3, .3, X + S * 1.18, y + .75, zz - .9 + k * .45, pick(['#d8d5cd', '#8c3b3b', '#48607c', '#b79c63', '#e6e2d8'])); }
}
function road(b, o) {
  b.box(7.8, .2, CHUNK, 0, -.2, -15, o.rc || '#ffffff', { m: o.r });
  for (const s of [-1, 1]) { b.box(.18, .32, CHUNK, s * 3.99, -.14, -15, '#c4c1ba', { m: 'gran' }).box(62, .3, CHUNK, s * 35.08, -.14, -15, o.wc || '#ffffff', { m: o.w }); }
}
const dash = b => { for (let i = 0; i < 5; i++) for (const x of [-LANE / 2, LANE / 2]) b.box(.13, .012, 3, x, 0, -3 - i * 6, '#d9d7cf', { m: 'suvoq' }); };
function ariq(b, x) { b.box(.9, .06, CHUNK, x, .12, -15, '#4c5146').box(.5, .03, CHUNK, x, .165, -15, '#5e6f6a', { m: 'suv' }).box(.14, .22, CHUNK, x - .45, .1, -15, '#b4afa4', { m: 'suvoq' }).box(.14, .22, CHUNK, x + .45, .1, -15, '#b4afa4', { m: 'suvoq' }); }
const LOT = [['KIYIMLAR', '#26364a', '#f0ece2'], ['NONVOYXONA', '#7a4a24', '#f4e6c8'], ['CHOYXONA', '#1f4a42', '#ecdfc0'], ['KITOBLAR', '#5e2028', '#efe6d6'], ['DORIXONA', '#1e5a3c', '#ffffff'], ['OSH MARKAZI', '#6b2a1c', '#f2dfba'], ['OPTIKA', '#2b2e33', '#dfe3e6'], ['GULLAR', '#3d5a36', '#f3efe2']];

// Mashina: umumiy shakl, hech qaysi ishlab chiqaruvchining nusxasi emas
const RIM = { m: 'metal' };
function wheel(b, x, z, r, w = .2) { const s = Math.sign(x), a = { rz: Math.PI / 2 }; b.cyl(r, r, w, x, r - w / 2, z, '#1b1c1e', 26, a).cyl(r * .68, r * .68, w + .015, x, r - w / 2 - .007, z, '#8f959b', 22, { ...a, m: 'metal' }).cyl(r * .6, r * .6, w + .02, x, r - w / 2 - .01, z, '#33363a', 22, a); for (let k = 0; k < 5; k++) b.box(.02, r * .58, .06, x + s * (w / 2 + .012), r - r * .29 + Math.cos(k * 1.2566) * r * .32, z + Math.sin(k * 1.2566) * r * .32, '#aab0b5', { m: 'metal', rx: k * 1.2566 }); b.cyl(r * .13, r * .13, w + .05, x, r - w / 2 - .025, z, '#8f959b', 10, { ...a, m: 'metal' }); }
function plate(b, z, y, ry) { b.box(.54, .13, .02, 0, y - .065, z, '#1c1e20').sign('01 A 234 BC', .52, .115, 0, y, z + Math.sign(z) * .015, ry, '#f1f1ee', '#17191b'); }
// Kuzov: rejada yumaloq (superellips) kontur, balandlik bo'yicha profil, g'ildirak ustida haqiqiy yoy o'yilgan
const mixf = (a, b, t) => a + (b - a) * t, lut = (p, x) => { if (x <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (x <= p[i][0]) { let t = (x - p[i - 1][0]) / (p[i][0] - p[i - 1][0]); t = t * t * (3 - 2 * t); return mixf(p[i - 1][1], p[i][1], t); } return p[p.length - 1][1]; };
function sheet(b, f, us, vs, c, o) { // f(u,v) -> [x,y,z]; ikki tomonga (ko'zgu) chizadi
  for (const s of [-1, 1]) { const pos = [], ix = [], n = vs.length; for (const u of us) for (const v of vs) { const p = f(u, v); pos.push(p[0] * s, p[1], p[2]); }
    for (let i = 0; i < us.length - 1; i++) for (let j = 0; j < n - 1; j++) { const q = i * n + j, r = q + n; s > 0 ? ix.push(q, q + 1, r, q + 1, r + 1, r) : ix.push(q, r, q + 1, q + 1, r, r + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); 
    const N = g.attributes.normal; for (let i = 0; i < us.length; i++) for (let j = 0; j < n; j++) if (Math.abs(pos[(i * n + j) * 3]) < 1e-4) { const k = i * n + j, l = Math.hypot(N.getY(k), N.getZ(k)) || 1; N.setXYZ(k, 0, N.getY(k) / l, N.getZ(k) / l); }
    b.add(g, 0, 0, 0, c, o); } }
const span = (a, c, n) => Array.from({ length: n + 1 }, (_, i) => a + (c - a) * i / n);
function shell(b, S, color) {
  const P = { m: S.lak ? 'lak' : 'shine' }, G = { m: 'oyna' }, GL = '#1b2226', K = '#15171a', n = S.n || 6;
  const plan = [], M = 600; for (let i = 0; i <= M; i++) { const a = i / M * Math.PI, c = Math.cos(a), s = Math.sin(a); plan.push([S.W * Math.pow(Math.abs(s), 2 / n), -S.L * Math.sign(c) * Math.pow(Math.abs(c), 2 / n)]); } plan[M][0] = 0;
  const len = [0]; for (let i = 1; i <= M; i++) len.push(len[i - 1] + Math.hypot(plan[i][0] - plan[i - 1][0], plan[i][1] - plan[i - 1][1]));
  const T = len[M], find = (f, k, g) => { for (let i = 0; i <= M; i++) if (f(plan[i])) { if (!i) return 0; const a = plan[i - 1][k], c = plan[i][k]; return mixf(len[i - 1], len[i], Math.abs(c - a) < 1e-6 ? 1 : Math.max(0, Math.min(1, (g - a) / (c - a)))); } return T; }, zAt = z => find(p => p[1] >= z, 1, z), fx = x => find(p => p[0] >= x, 0, x), rx = x => find(p => p[1] > 0 && p[0] <= x, 0, x);
  const base = s => { let i = 1; while (i < M && len[i] < s) i++; const t = Math.max(0, Math.min(1, (s - len[i - 1]) / (len[i] - len[i - 1] || 1))), p = plan[i - 1], q = plan[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [mixf(p[0], q[0], t), mixf(p[1], q[1], t), (q[1] - p[1]) / l, -(q[0] - p[0]) / l]; };
  const inset = (y, nx, nz) => nx * nx * lut(S.side, y) + nz * nz * lut(nz < 0 ? S.front : S.rear, y), r = S.r || .06;
  const at = (s, y, off = 0, more = 0) => { const [x, z, nx, nz] = base(s), d = off - inset(y, nx, nz) - more + (S.bul ? S.bul * Math.abs(nx) * S.wz.reduce((a, c) => a + Math.exp(-(((z - c) / .5) ** 2)), 0) * Math.exp(-(((y - S.wr * 1.75) / .26) ** 2)) : 0); return [Math.max(0, x + nx * d), y, z + nz * d]; };
  const low = s => { const [x, z, nx] = base(s); let y = S.y0; if (nx > .8) for (const c of S.wz) { const d = S.ra * S.ra - (z - c) ** 2; if (d > 0) y = Math.max(y, S.wr + Math.sqrt(d)); } return y; };
  const edge = s => lut(S.top, base(s)[1]);
  const body = (s, v) => { const y1 = edge(s), y0 = low(s); if (v <= 1) return at(s, mixf(y0, y1 - r, v)); if (v <= 2) { const a = (v - 1) * Math.PI / 2; const p = at(s, y1 - r, 0, r * (1 - Math.cos(a))); p[1] = y1 - r + Math.sin(a) * r; return p; } const p = at(s, y1 - r, 0, r), t = v - 2; return [p[0] * (1 - t), y1 + S.crown * (1 - (1 - t) ** 2) * Math.max(0, Math.min(1, (S.L - Math.abs(p[2]) - .02) / .35)), p[2]]; };
  const side = []; for (const c of S.wz) for (let i = -6; i <= 6; i++) side.push(c + S.ra * Math.sin(i / 6 * Math.PI / 2) * .999); for (const z of [-.3, .3, S.L * .93, -S.L * .93]) side.push(z);
  const us = [...span(0, fx(S.W * .93), 7), ...side.map(zAt), ...span(rx(S.W * .93), T, 7)].sort((a, c) => a - c).filter((v, i, q) => !i || v - q[i - 1] > .004);
  sheet(b, body, us, [0, .12, .3, .5, .7, .88, 1, 1.33, 1.66, 2, 2.25, 2.6, 3], color, P);
  // sirtga yopishgan bo'laklar: s oralig'i va balandlik funksiyalari
  const patch = (s0, s1, y0, y1, c, o, off = .006, k = 6) => sheet(b, (s, v) => { const t = (s - s0) / (s1 - s0), a = typeof y0 === 'function' ? y0(t) : y0, e = typeof y1 === 'function' ? y1(t) : y1; return at(s, mixf(a, e, v), off); }, span(s0, s1, k), S.lak && Math.abs((typeof y1 === 'function' ? y1(.5) : y1) - (typeof y0 === 'function' ? y0(.5) : y0)) < .12 ? [0, 1] : [0, .33, .66, 1], c, o);
  // salon
  const C = S.cab, cab = (a, v, off = 0) => { const t = Math.min(1, v), k = v > 1 ? (v - 1) : 0, w = mixf(C.w0, C.w1, t) + .022 * Math.sin(Math.PI * t) + off, zf = mixf(C.f0, C.f1, t) - off, zr = mixf(C.r0, C.r1, t) + off, m = C.n || 5, zc = (zf + zr) / 2, L = (zr - zf) / 2, c = Math.cos(a), s = a > 3.14159 || a < 1e-6 ? 0 : Math.sin(a), q = k <= 1 ? 1 - .07 * (1 - Math.cos(k * Math.PI / 2)) : .93 * (2 - k);
    return [w * Math.pow(Math.abs(s), 2 / m) * q, k <= 1 ? mixf(C.y0, C.y1 - .05, t) + Math.sin(k * Math.PI / 2) * .05 : C.y1 + .025 * (1 - (2 - k) ** 2), zc - L * Math.sign(c) * Math.pow(Math.abs(c), 2 / m) * q]; };
  const cm = C.n || 5, cc = (C.f0 + C.r0) / 2, cl = (C.r0 - C.f0) / 2, aw = x => Math.asin(Math.pow(x, cm / 2)), ar = x => Math.PI - aw(x), az = z => { const t = Math.max(-1, Math.min(1, (cc - z) / cl)); return Math.acos(Math.sign(t) * Math.pow(Math.abs(t), cm / 2)); };
  const F = aw(.9), Q = ar(.9), as = [0, F * .4, F * .75, F, ...[...S.win.flat(), C.f0 + .16, C.r0 - .16].map(az), Q, Math.PI - (Math.PI - Q) * .75, Math.PI - (Math.PI - Q) * .4, Math.PI].sort((a, c) => a - c).filter((v, i, q) => { if (!i) return true; const p = cab(v, 0), o = cab(q[i - 1], 0); return Math.hypot(p[0] - o[0], p[2] - o[2]) > .006; }); as[as.length - 1] = Math.PI;
  sheet(b, (a, v) => cab(a === Math.PI ? Math.PI : a, v), as, [0, .3, .6, 1, 1.35, 1.7, 2, 2.5, 3], color, P);
  const glass = (a0, a1, v0, v1, k = 5) => sheet(b, (a, v) => cab(a, v, .006), span(a0, a1, k), [v0, mixf(v0, v1, .33), mixf(v0, v1, .66), v1], GL, G);
  glass(0, F, .1, .97, 6); glass(Q, Math.PI, .16, .95, 6); for (const [p, q] of S.win) glass(az(p), az(q), .2, .93);
  if (!S.big) { const p0 = az(S.win[0][0]), p1 = az(S.win[S.win.length - 1][1]); sheet(b, (a, v) => cab(a, v, .012), span(p0, p1, 8), [.165, .195], '#a7abad', { m: 'metal' }); }
  // g'ildirak bo'shlig'i va g'ildiraklar
  for (const s of [-1, 1]) for (const z of S.wz) { S.gild ? b.add(new THREE.CylinderGeometry(S.ra + .004, S.ra + .004, .34, 18, 1, false, 0, Math.PI), s * (S.W - .22), S.wr, z, '#08090a', { rz: Math.PI / 2 }) : b.cyl(S.ra + .004, S.ra + .004, .3, s * (S.W - .2), S.wr - .15, z, '#0b0c0d', 22, { rz: Math.PI / 2 }); S.gild ? S.gild(b, s * (S.W - S.tw / 2 + .012), z, S.wr, S.tw, { yengil: S.yengil, disk: S.disk, sup: S.sup, juft: S.juft, n: S.gn }) : wheel(b, s * (S.W - .115), z, S.wr, S.tw || .19); }
  b.box(S.W * 1.6, .1, S.L * 1.75, 0, S.y0 - .015, 0, '#101113');
  // eshik choklari
  for (const z of S.seams) patch(zAt(z), zAt(z + .011), S.y0 + .1, y => edge(zAt(z)) - .035, '#22262a', undefined, .002, 1);
  if (S.wz.length > 1) patch(zAt(S.wz[0] + S.ra + .02), zAt(S.wz[1] - S.ra - .02), S.y0, S.y0 + .085, '#1d2023', undefined, .006, 4);
  return { at, patch, zAt, fx, rx, T, edge, G, P, K };
}
function handles(b, S, h, zs, y, color) { for (const z of zs) { const p = h.at(h.zAt(z), y, .014); for (const s of [-1, 1]) b.rbox(.026, .03, .17, s * p[0], y - .015, z, color, .011, h.P); } }
function car(color, taxi, hatch) {
  const b = new Builder(), S = { L: hatch ? 1.98 : 2.14, W: .855, n: 5.4, y0: .2, r: .055, wz: hatch ? [-1.24, 1.2] : [-1.32, 1.28], wr: .315, ra: .372, crown: .035,
    top: hatch ? [[-1.98, .72], [-1.75, .8], [-.95, .925], [.4, .95], [1.4, .985], [1.98, .97]] : [[-2.14, .7], [-1.85, .785], [-1, .915], [.4, .94], [1.5, .975], [2.14, .955]],
    side: [[.2, .055], [.36, .02], [.6, 0], [.68, .006], [.95, .03]], front: [[.2, .1], [.34, .012], [.5, 0], [.56, .03], [.75, .12]], rear: [[.2, .1], [.36, .012], [.55, 0], [.6, .03], [.97, .05]],
    cab: hatch ? { w0: .76, w1: .565, f0: -1.02, f1: -.2, r0: 1.8, r1: 1.4, y0: .9, y1: 1.49 } : { w0: .76, w1: .56, f0: -1.12, f1: -.22, r0: 1.66, r1: .92, y0: .89, y1: 1.44 },
    win: hatch ? [[-.62, .16], [.24, .92], [1, 1.42]] : [[-.68, .14], [.22, .98]], seams: hatch ? [-.72, .2, 1] : [-.76, .18, 1.02] };
  const h = shell(b, S, color), { patch, fx, rx, zAt, T, G, K } = h, L = S.L, M = { m: 'metal' };
  // faralar: qora korpus, ichida linza, burchakdan yonboshga o'tadi
  const f0 = fx(.4), f1 = zAt(-L + .42); patch(f0, f1, t => .575 + t * .035, t => .665 + t * .05, '#23282c', G, .007, 8); patch(mixf(f0, f1, .1), mixf(f0, f1, .42), t => .593 + t * .01, t => .652 + t * .018, '#b9c2c8', { m: 'lampa' }, .012, 4); patch(mixf(f0, f1, .5), mixf(f0, f1, .72), t => .61, t => .68, '#c5cdd2', M, .011, 3); patch(mixf(f0, f1, .8), mixf(f0, f1, .95), .625, .69, '#c9742a', G, .011, 2);
  patch(0, fx(.36), .585, .655, K, undefined, .006, 4); for (const y of [.6, .62, .64]) patch(0, fx(.355), y, y + .006, '#5c6165', M, .012, 4); patch(0, fx(.37), .655, .664, '#a9adb0', M, .014, 4);
  patch(0, fx(.5), t => .27, t => .37 - t * .015, K, undefined, .006, 5); for (const y of [.3, .335]) patch(0, fx(.49), y, y + .008, '#34383b', undefined, .012, 4); patch(fx(.57), fx(.72), .3, .36, '#d5dbde', M, .008, 3); patch(0, zAt(-L + .3), .2, .24, '#1d2023', undefined, .008, 8);
  // orqa: chiroqlar, bamper, yukxona choki
  const r1 = rx(.44), r0 = zAt(L - .34); patch(r0, r1, t => .75 - t * .02, t => .885, '#7c100e', G, .008, 8); patch(mixf(r0, r1, .5), mixf(r0, r1, .92), .755, .795, '#e4ded6', G, .013, 4); patch(mixf(r0, r1, .3), mixf(r0, r1, .92), .815, .86, '#c22218', { m: 'lampa' }, .012, 5);
  patch(rx(.6), T, .574, .584, '#2a2e31', undefined, .003, 5); patch(rx(.62), T, .2, .285, '#1d2023', undefined, .009, 6); patch(rx(.33), T, .845, .865, '#a9adb0', M, .01, 4);
  plate(b, h.at(T, .69, .018)[2], .7, 0); plate(b, h.at(0, .43, .02)[2], .44, Math.PI); b.cyl(.026, .026, .12, .46, .2, L - .02, '#777c80', 10, { rx: 1.57, m: 'metal' });
  handles(b, S, h, hatch ? [.06, .86] : [.04, .88], .8, color);
  for (const s of [-1, 1]) { b.add(new THREE.SphereGeometry(.1, 12, 8), s * .93, .985, -.72, color, { m: 'shine', sx: .95, sy: .62, sz: .6 }).box(.12, .03, .05, s * .84, .945, -.72, K).rbox(.15, .09, .012, s * .93, .94, -.655, '#4d5a62', .004, G); b.box(.02, .012, .5, s * .3, .965, -1.13, K, { ry: s * 1.2 }); }
  if (taxi) { b.rbox(.6, .17, .18, 0, 1.465, .2, '#e0b13a', .04, { m: 'lampa' }).sign('TAKSI', .5, .13, 0, 1.55, .296, 0, '#e0b13a', '#1c1c1e'); for (let k = 0; k < 13; k++) for (const j of [0, 1]) if ((k + j) % 2) patch(zAt(-.62 + k * .11), zAt(-.51 + k * .11), .62 + j * .05, .67 + j * .05, '#1c1c1e', undefined, .012, 2); }
  return b.done(1);
}
// Kichik mikrofurgon
function van(color) {
  const b = new Builder(), S = { L: 1.8, W: .745, n: 8, y0: .24, r: .03, wz: [-1.1, 1.14], wr: .275, ra: .33, tw: .16, crown: .02, top: [[-1.8, .9], [-1.4, .98], [1.8, .98]], side: [[.24, .04], [.4, .01], [.7, 0], [1, .012]], front: [[.24, .06], [.36, .0], [.46, 0], [.52, .035], [1, .13]], rear: [[.24, .06], [.36, 0], [.46, 0], [.52, .03], [1, .045]],
    cab: { w0: .728, w1: .64, f0: -1.66, f1: -1.05, r0: 1.75, r1: 1.68, y0: .93, y1: 1.8, n: 7 }, win: [[-1.3, -.36], [-.27, .6], [.69, 1.5]], seams: [-1.02, -.3, .66] };
  const h = shell(b, S, color), { patch, fx, rx, zAt, T, G, K } = h, M = { m: 'metal' };
  patch(fx(.36), zAt(-1.62), .6, .76, '#23282c', G, .007, 6); patch(fx(.4), fx(.6), .625, .735, '#dfe6ea', { m: 'lampa' }, .012, 4); patch(zAt(-1.72), zAt(-1.63), .63, .73, '#c9742a', G, .011, 2); patch(0, fx(.33), .64, .72, K, undefined, .006, 4); patch(0, fx(.32), .675, .685, '#8d9296', M, .012, 4);
  patch(0, zAt(-1.5), .24, .47, '#2a2d30', undefined, .012, 8); patch(zAt(1.5), T, .24, .47, '#2a2d30', undefined, .012, 8); patch(zAt(1.66), rx(.5), .66, .95, '#7c100e', G, .008, 5); patch(zAt(1.7), rx(.53), .68, .74, '#e4ded6', G, .013, 3); patch(zAt(1.7), rx(.53), .82, .92, '#c22218', { m: 'lampa' }, .012, 3); patch(rx(.6), T, .545, .553, '#2a2e31', undefined, .003, 4);
  patch(zAt(-.25), zAt(1.55), .86, .875, '#3a3d40', undefined, .006, 4); handles(b, S, h, [-.42, .52], .8, K);
  plate(b, h.at(T, .66, .016)[2], .66, 0); plate(b, h.at(0, .4, .026)[2], .38, Math.PI);
  for (const s of [-1, 1]) b.rbox(.13, .19, .07, s * .85, 1.02, -1.18, K, .03).box(.12, .025, .04, s * .77, 1.08, -1.17, K); return b.done(1);
}
function bus(c1, c2, num) {
  const b = new Builder(), wn = []; for (let i = 0; i < 7; i++) wn.push([-4.55 + i * 1.32, -3.3 + i * 1.32]);
  const S = { big: 1, L: 5.5, W: 1.01, n: 16, y0: .3, r: .03, wz: [-3.5, 3.3], wr: .47, ra: .56, tw: .26, crown: .01, top: [[-5.5, 1.2], [5.5, 1.2]], side: [[.3, .03], [.5, .005], [1.2, .004]], front: [[.3, .1], [.45, .01], [.7, 0], [1.2, .04]], rear: [[.3, .08], [.45, .01], [.7, 0], [1.2, .02]],
    cab: { w0: .996, w1: .93, f0: -5.45, f1: -5.22, r0: 5.47, r1: 5.38, y0: 1.17, y1: 2.84, n: 14 }, win: wn, seams: [] };
  const h = shell(b, S, c1), { patch, fx, rx, zAt, T, G, K } = h, M = { m: 'metal' };
  { const e = [0, fx(.8), zAt(-5.1), zAt(5.1), rx(.8), T]; for (const s of [-1, 1]) b.box(.016, .09, 10.4, s * 1.008, 1.03, 0, c2, { m: 'shine' }); [2, 12, 0, 12, 2].forEach((k, i) => k && patch(e[i], e[i + 1], 1.03, 1.12, c2, { m: 'shine' }, .007, k)); } patch(0, fx(.7), .3, .42, '#24272a', undefined, .008, 5); patch(rx(.8), T, .3, .42, '#24272a', undefined, .008, 5);
  patch(fx(.56), zAt(-5.36), .6, .82, '#23282c', G, .007, 6); patch(fx(.6), fx(.76), .63, .79, '#cfd7db', { m: 'lampa' }, .012, 3); patch(fx(.8), fx(.9), .63, .79, '#c9742a', G, .012, 3); patch(0, fx(.34), .62, .78, K, undefined, .006, 3); for (const y of [.66, .7, .74]) patch(0, fx(.33), y, y + .012, '#5c6165', M, .012, 3);
  patch(zAt(5.36), rx(.76), .62, 1.0, '#7c100e', G, .008, 5); patch(zAt(5.42), rx(.79), .66, .74, '#e4ded6', G, .013, 3); patch(zAt(5.42), rx(.79), .84, .96, '#c22218', { m: 'lampa' }, .012, 3);
  patch(rx(.6), T, .5, .92, new THREE.Color(c1).multiplyScalar(.75).getStyle(), { m: 'shine' }, .005, 3); for (let i = 0; i < 6; i++) patch(rx(.55), T, .56 + i * .055, .575 + i * .055, '#16181a', undefined, .009, 2);
  for (const z of [-4.62, -.2]) for (const d of [0, .62]) { b.box(.02, 1.85, .57, 1.008, .42, z + d + .32, '#1b2226', G).box(.03, 1.95, .03, 1.008, .4, z + d + .02, '#33383b'); } b.box(.03, 1.95, .03, 1.008, .4, -3.36, '#33383b').box(.03, 1.95, .03, 1.008, .4, 1.06, '#33383b');
  for (const s of [-1, 1]) b.rbox(.1, .36, .16, s * 1.14, 1.75, -5.42, K, .04).box(.2, .03, .03, s * 1.05, 2.12, -5.4, K);
  b.rbox(1.5, .2, 2.3, 0, 2.83, 1.9, '#d2d1cb', .06).rbox(1.2, .12, 1.2, 0, 2.83, -2.6, '#c9c8c2', .05).box(1.5, .3, .05, 0, 2.44, 5.42, '#101214').sign(num, 1.44, .27, 0, 2.59, 5.455, 0, '#101214', '#e9a83c').box(1.5, .28, .05, 0, 2.46, -5.33, '#101214').sign(num, 1.44, .25, 0, 2.6, -5.365, Math.PI, '#101214', '#e9a83c'); plate(b, h.at(T, .46, .02)[2], .47, 0); plate(b, h.at(0, .48, .02)[2], .5, Math.PI); return b.done(1);
}
function cargo(tarp, cab) { // usti brezentli yuk mashinasi
  const b = new Builder(), Q = { m: 'metal' }, dk = new THREE.Color(tarp).multiplyScalar(.82).getStyle();
  b.at(0, -4.55, 0); const S = { big: 1, L: .98, W: 1.0, n: 9, y0: .45, r: .03, wz: [.06], wr: .5, ra: .6, tw: .28, crown: .01, top: [[-1, 1.42], [1, 1.42]], side: [[.45, .03], [.8, 0], [1.42, .006]], front: [[.45, .08], [.6, 0], [.85, 0], [1.42, .05]], rear: [[.45, .02], [1.42, .02]], cab: { w0: .985, w1: .9, f0: -.93, f1: -.68, r0: .95, r1: .9, y0: 1.39, y1: 2.55, n: 9 }, win: [[-.6, .2]], seams: [] };
  const h = shell(b, S, cab), { patch, fx, zAt, G, K } = h; patch(0, zAt(-.55), .45, .8, '#2b2e31', undefined, .012, 8); patch(fx(.55), fx(.86), .56, .72, '#cfd7db', { m: 'lampa' }, .018, 4); patch(fx(.88), zAt(-.72), .56, .72, '#c9742a', G, .018, 3); patch(0, fx(.72), .92, 1.26, K, undefined, .006, 5); for (const y of [.98, 1.06, 1.14, 1.2]) patch(0, fx(.7), y, y + .018, '#7a8084', Q, .012, 5); plate(b, h.at(0, .6, .03)[2], .6, Math.PI);
  for (const s of [-1, 1]) b.rbox(.1, .42, .18, s * 1.13, 1.6, -.72, K, .04).box(.2, .03, .03, s * 1.04, 1.96, -.7, K); b.at();
  b.box(.9, .28, 9.6, 0, .55, .6, '#2a2c2e').box(2.0, .16, 9, 0, .84, 1, '#3c4043', Q); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) b.box(.03, .44, 2.2, s * 1.0, .98, -2.35 + i * 2.24, '#6b7073', Q).box(.05, .5, .05, s * 1.005, .96, -3.45 + i * 2.24, '#4a4f52', Q);
  // brezent: tomi yumaloq, qovurg'alar orasida biroz osilgan
  const N = 48, ring = [[1.0, 1.4], [1.005, 1.8], [1, 2.3], [.97, 2.62], [.86, 2.78], [.55, 2.86], [0, 2.9]]; sheet(b, (u, v) => { const [x, y] = ring[v], t = (u / N * 8) % 1, d = .035 * Math.sin(Math.PI * t) ** .7 * (v > 0 && v < 6 ? 1 : v ? .8 : .4); return [Math.max(0, x - (v < 5 ? d : 0)), y - (v > 3 ? d : 0), -3.5 + u * 9 / N]; }, span(0, N, N), [0, 1, 2, 3, 4, 5, 6], tarp, {});
  for (const z of [-3.5, 5.5]) b.poly((z > 0 ? q => q : q => q.reverse())([...ring.map(([x, y]) => [x, y, z]), ...ring.slice(0, -1).reverse().map(([x, y]) => [-x, y, z])]), dk); b.box(1.98, .44, .04, 0, .98, 5.5, '#6b7073', Q); for (const x of [-.5, 0, .5]) b.box(.03, 1.36, .02, x, 1.42, 5.51, '#2a2c2e');
  for (const s of [-1, 1]) { for (const z of [2.7, 3.95]) wheel(b, s * .84, z, .5, .28); b.box(.3, .5, .03, s * .84, .3, 4.6, '#1b1d1f').rbox(.3, .14, .05, s * .74, .7, 5.52, '#8e1512', .02, { m: 'oyna' }).rbox(.1, .3, .9, s * .9, .5, -1.5, '#5d6366', .04, Q); } b.box(2, .1, .08, 0, .62, 5.48, '#2a2c2e'); plate(b, 5.53, .56, 0); return b.done(1);
}
function stall(name, bg) {
  const b = new Builder(), W = { m: 'yog' }; b.box(2, .9, 11, 0, 0, 0, '#cdb08c', W).box(2.06, .06, 11.06, 0, .9, 0, '#d9d2c4', { m: 'gran' }).rbox(2.1, .32, 11.1, 0, 2.58, 0, bg, .05);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) b.box(.08, 1.7, .08, s * .94, .92, -5.35 + i * 2.14, '#4b4238', W); b.box(1.6, 1.62, .04, 0, .96, 0, '#8b7a60', W);
  for (let i = 0; i < 20; i++) for (const s of [-1, 1]) b.cyl(.1, .08, .3 + R() * .25, s * .6, .96, -4.9 + i * .52, pick(['#8e4a26', '#b98a3e', '#49603a', '#7a2f2c', '#c9c0ac']), 10); b.box(1.8, 1.6, .05, 0, .95, 5.4, '#6d5a42', W).sign(name, 1.9, .3, 0, 2.74, 5.57, 0, bg, '#f1e7d2').box(1.5, .1, 10.4, 0, 2.5, 0, '#fff0d2', { m: 'lampa' }); return b.done(1);
}
// ---------- Savdo markazi ichi ----------
function mall(v) {
  const b = new Builder(); b.box(16.6, .2, CHUNK, 0, -.2, -15, '#ffffff', { m: 'zal' }); for (const x of [-LANE / 2, LANE / 2]) b.box(.07, .01, CHUNK, x, 0, -15, '#8a7a62', { m: 'metal' });
  for (const s of [-1, 1]) {
    b.box(.4, 8.6, CHUNK, s * 8.4, 0, -15, '#f0ece4', { m: 'suvoq' }).box(.1, 2.9, 28.8, s * 8.14, .12, -15, '#ffffff', { m: 'vitrina', vo: .1, uo: v * 3 }).box(.08, 2.5, 28.8, s * 8.14, 5, -15, '#d8d3cb', { m: 'vitrina', vo: 5, uo: v * 3 + 6 });
    for (let i = 0; i < 3; i++) { const [t, bg, fg] = LOT[(i * 2 + v * 3 + (s > 0 ? 1 : 0)) % 8], z = -5 - i * 10; b.box(.14, .72, 5, s * 8.06, 3.2, z, '#2f3133').sign(t, 4.8, .64, s * 7.98, 3.56, z, s > 0 ? -Math.PI / 2 : Math.PI / 2, bg, fg).rbox(.7, 8.4, .7, s * 7.6, 0, -i * 10, '#e6e1d8', .08, { m: 'suvoq' }); }
    b.box(1.9, .34, CHUNK, s * 7.35, 4.2, -15, '#eeeae2', { m: 'suvoq' }).box(.03, .95, CHUNK, s * 6.42, 4.55, -15, '#9fb0b2', { m: 'oyna' }).box(.07, .05, CHUNK, s * 6.42, 5.5, -15, '#a5a9ab', { m: 'metal' });
    for (let i = 0; i < 2; i++) { b.cyl(.34, .28, .62, s * 6.3, 0, -9 - i * 14, '#6d6a64', 20, { m: 'suvoq' }); b.spots.push({ t: 'buta', x: s * 6.3, y: .45, z: -9 - i * 14, s: .55, r: i, v: i, c: .75 }); }
  }
  b.box(16.6, .3, CHUNK, 0, 8.6, -15, '#f4f1ea', { m: 'suvoq' }); for (let i = 0; i < 5; i++) { b.box(11, .1, .28, 0, 8.5, -3 - i * 6, '#fffaf0', { m: 'lampa' }).box(16.4, .3, .35, 0, 8.3, -6 - i * 6, '#cfc8ba', { m: 'suvoq' }); for (const x of [-4.6, 4.6]) b.box(.28, .1, 5.4, x, 8.5, -3 - i * 6, '#fffaf0', { m: 'lampa' }); }
  if (v === 1) for (let i = 0; i < 9; i++) b.cyl(.012, .012, .9, -4 + i, 7.7 - (i % 3) * .2, -15, '#8a7a62', 6, { m: 'metal' }).ball(.16, -4 + i, 7.6 - (i % 3) * .2, -15, '#fff0d0', { m: 'lampa' });
  if (v === 2) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = -5 - i * 6.5; b.cyl(.42, .42, .04, s * 5.6, .74, z, '#c9ad86', 20, { m: 'yog' }).cyl(.03, .05, .74, s * 5.6, 0, z, '#55595c', 10, { m: 'metal' }); for (const q of [-.7, .7]) b.box(.4, .05, .4, s * 5.6, .45, z + q, '#7d6347', { m: 'yog' }).box(.4, .42, .04, s * 5.6, .5, z + q * 1.28, '#7d6347', { m: 'yog' }).cyl(.02, .02, .45, s * 5.6, 0, z + q, '#55595c', 8, { m: 'metal' }); }
  return b.done();
}

// ---------- Odamlar ----------
const OUTFITS = [
  { id: 'jaket', name: 'Oddiy kiyim', price: 0, yigit: ['m06'], qiz: ['f07'] }, { id: 'sport', name: 'Sport kostyum', price: 400, yigit: ['m10'], qiz: ['s02'] },
  { id: 'futbol', name: 'Yozgi kiyim', price: 700, yigit: ['s04'], qiz: ['f01'] }, { id: 'hudi', name: 'Hudi va charm kurtka', price: 1000, yigit: ['m20'], qiz: ['f04'] },
  { id: 'puffer', name: 'Kamzul', price: 1400, yigit: ['m07'], qiz: ['f05'] }, { id: 'atlas', name: 'Adras ko‘ylak', price: 2000, yigit: ['m06', 'adras'], qiz: ['f01', 'adras'] },
  { id: 'chopon', name: 'Beqasam kamzul', price: 3000, yigit: ['m07', 'beqasam', 1], qiz: ['f05', 'beqasam', 1] }, { id: 'oltin', name: 'Oltin zar kamzul', price: -1, yigit: ['m07', 'zar', 1], qiz: ['f05', 'zar', 1] },
];
let ANIM = {}; track0(fetch('m/anim.json').then(r => r.json()).then(j => { ANIM = j; }));
// Yo'lovchilar uchun rasm kichraytiriladi; videoxotiraga chiqqan rasmning nusxasi bo'shatiladi
const kichik = (i, s) => { const c = document.createElement('canvas'); c.width = c.height = s; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, s, s); return c; };
const GL = new THREE.GLTFLoader(), bodies = {};
const skin = o => { const m = new THREE.MeshStandardMaterial(o); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
 float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.2);reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.34,.13,.07)*(.18+rim*.75)*step(.25,diffuseColor.r);`); }; return m; };
// Soch: chekkasi silliq (alphaToCoverage), tolalari ko'rinadigan to'q jigarrang
const sochMat = map => { const m = new THREE.MeshStandardMaterial({ map, alphaTest: .34, alphaToCoverage: true, roughness: .62, side: THREE.DoubleSide, color: new THREE.Color(1.9, 1.75, 1.65) }); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <alphatest_fragment>', 'diffuseColor.a=clamp((diffuseColor.a-alphaTest)/max(fwidth(diffuseColor.a),.0001)+.5,0.,1.);if(diffuseColor.a<.04)discard;').replace('#include <opaque_fragment>', 'gl_FragColor=vec4(outgoingLight,diffuseColor.a);'); }; m.customProgramCacheKey = () => 'soch'; return m; };
function body(id, own) {
  if (own && own !== 2) return body(id, 2).then(b => nusxa(b, own)); const yen = own === 2, key = yen ? id + '_y' : id; return bodies[key] || (bodies[key] = src(`m/${id}.json`, id).then(q => typeof q === 'string' ? fetch(q).then(r => r.json()) : q).then(j => GL.parseAsync(Uint8Array.from(atob(j.glb), c => c.charCodeAt(0)).buffer, '')).then(async ({ scene }) => {
    const got = [], t = (n, s = true) => { const q = new THREE.Texture(); got.push(picture(`m/${id}_${n}.webp`, id).then(i => { q.image = yen ? kichik(i, n === 'b' ? 768 : n === 'h' ? 640 : 256) : i; q.needsUpdate = true; boshat(q); }, () => {})); q.flipY = false; q.wrapS = q.wrapT = THREE.RepeatWrapping; q.anisotropy = 8; if (s) q.colorSpace = THREE.SRGBColorSpace; return q; }, NM = { normalScale: new THREE.Vector2(.9, .9) };
    const bones = {}, mats = {}; scene.traverse(o => { if (o.name.startsWith('Bip01')) { bones[o.name] = o; o.rest = o.quaternion.clone(); o.p0 = o.position.clone(); } if (!o.isMesh) return; o.frustumCulled = false; o.castShadow = o.receiveShadow = true; const k = o.material.name;
      o.material = mats[k] = mats[k] || (yen ? (k === 'head' ? skin({ map: t('h'), roughness: .58 }) : new THREE.MeshStandardMaterial(k === 'opacity' ? { map: t('o'), alphaTest: .38, roughness: .7, side: THREE.DoubleSide } : { map: t('b'), roughness: .86 })) : k === 'head' ? skin({ map: t('h'), normalMap: t('hn', false), roughness: .56, ...NM }) : k === 'opacity' ? sochMat(t('o')) : k === 'equipment' ? new THREE.MeshStandardMaterial({ map: t('e'), roughness: .6 }) : new THREE.MeshStandardMaterial({ map: t('b'), normalMap: t('bn', false), roughness: .86, ...NM })); });
    scene.rotation.y = Math.PI; await Promise.all(got); return { id, scene, bones, mats, base: mats.body.map, skins: {} };
  }));
}
// Yo'lovchi: tana va rasm umumiy, suyaklari alohida
function nusxa(b, tus) {
  const S = b.scene, C = S.clone(true), M = new Map(), pair = (x, y) => { M.set(x, y); x.children.forEach((c, i) => pair(c, y.children[i])); }; pair(S, C); C.rotation.set(0, Math.PI, 0); C.position.set(0, 0, 0);
  const bones = {}, mats = {}; S.traverse(o => { const c = M.get(o); if (o.name.startsWith('Bip01')) { bones[o.name] = c; c.rest = o.rest; c.p0 = o.p0; } if (o.isSkinnedMesh) { const k = o.skeleton.clone(); k.bones = k.bones.map(q => M.get(q)); c.bind(k, o.bindMatrix); } if (o.isMesh) for (const k in b.mats) if (b.mats[k] === o.material) { if (k === 'body') { mats[k] = mats[k] || (() => { const m = o.material.clone(); m.map = b.base; if (typeof tus === 'string') m.color.set(tus); return m; })(); c.material = mats[k]; } else mats[k] = o.material; } });
  return { id: b.id, scene: C, bones, mats, base: b.base, skins: {} };
}
// Do'ppi
function doppi() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#15161b'; x.fillRect(0, 0, 512, 128); x.strokeStyle = '#d8d3c6'; x.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const a = i * 128 + 64; x.lineWidth = 5; x.beginPath(); x.moveTo(a - 24, 96); x.bezierCurveTo(a - 40, 40, a + 10, 14, a + 26, 34); x.bezierCurveTo(a + 34, 60, a - 2, 60, a + 2, 42); x.stroke(); x.lineWidth = 2.5; for (let k = 0; k < 5; k++) { x.beginPath(); x.moveTo(a - 20 + k * 6, 92 - k * 9); x.lineTo(a - 8 + k * 6, 84 - k * 7); x.stroke(); } } x.lineWidth = 3; for (let i = 0; i < 32; i++) { x.beginPath(); x.arc(i * 16 + 8, 120, 7, Math.PI, 0); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ map: t, roughness: .95 });
  const s = new THREE.Mesh(new THREE.CylinderGeometry(.088, .102, .075, 28, 1, true), m), e = new THREE.Mesh(new THREE.CylinderGeometry(.004, .088, .022, 4, 1), new THREE.MeshStandardMaterial({ color: '#15161b', roughness: .95 })); s.castShadow = e.castShadow = true; e.scale.set(1, 1, 1); e.geometry = new THREE.CylinderGeometry(.01, .088, .02, 28); e.position.y = .047; g.add(s, e); return g;
}
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), ax = V3(0, 0, 1);
let frameDt = .016;
function person(type) {
  const g = new THREE.Group(), guard = type === 'guard'; let cur = null, want = 0, cap = null;
  const show = async (id, skin, hat, own) => {
    const n = ++want, b = await body(id, own); const sk = skin ? b.skins[skin] || (b.skins[skin] = await picture(`m/${id}_${skin}.webp`, id).then(i => { const q = new THREE.Texture(i); q.needsUpdate = true; q.flipY = false; q.wrapS = q.wrapT = THREE.RepeatWrapping; q.anisotropy = 8; q.colorSpace = THREE.SRGBColorSpace; return q; })) : b.base; if (n !== want) return; if (cur && cur !== b) g.remove(cur.scene); cur = b; g.add(b.scene); b.fresh = 1;
    b.mats.body.map = sk;
    if (cap && cap.parent) cap.parent.remove(cap); if (hat) { cap = cap || doppi(); const h = b.bones.Bip01_Head; h.add(cap); cap.rotation.set(0, 0, -Math.PI / 2 + .1); cap.position.set(id[0] === 'f' ? .178 : .172, id[0] === 'f' ? -.012 : -.006, 0); }
  };
  if (guard) track0(show('guard'));
  // Harakatni kadrlar orasidan olib, oldingi holatdan silliq o'tkazadi
  const play = (clip, u, k, over) => {
    const c = ANIM[clip]; if (!c || !cur) return; const f = ((u % 1) + 1) % 1 * (c.n - 1), i = Math.floor(f), t = f - i, B = cur.bones;
    for (const n in c.q) { const b = B[n], q = c.q[n]; if (!b) continue; if (over && over[n]) { b.quaternion.slerp(over[n](b), k); continue; } if (q.length === 4) qa.fromArray(q); else { qa.fromArray(q, i * 4); qb.fromArray(q, Math.min(i + 1, c.n - 1) * 4); qa.slerp(qb, t); } b.quaternion.slerp(qa, k); }
    if (over) for (const n in over) if (!c.q[n] && B[n]) B[n].quaternion.slerp(over[n](B[n]), k);
    const p = B.Bip01.position, a = i * 3, z = Math.min(i + 1, c.n - 1) * 3, Y = c.p[a + 1] + (c.p[z + 1] - c.p[a + 1]) * t; p.x += (0 - p.x) * k; p.y += (Y - p.y) * k; p.z += (0 - p.z) * k;
  };
  const rest = b => b.rest, REST = { Bip01_L_Calf: rest, Bip01_R_Calf: rest }, ARMS = { Bip01_L_UpperArm: rest, Bip01_R_UpperArm: rest, Bip01_L_Forearm: rest, Bip01_R_Forearm: rest, Bip01_L_Clavicle: rest, Bip01_R_Clavicle: rest };
  const F = type === 'qiz';
  return { g, show, wear(o) { const [id, skin, hat] = o[type]; return show(id, skin, hat); },
    pose(mode, t) {
      if (!cur) return; const k = cur.fresh ? 1 : 1 - Math.exp(-frameDt * 16), s = cur.scene, u = t / 6.2832; cur.fresh = 0; let rx = 0, y = 0, ry = 0, z = 0;
      if (mode === 'run') play(guard ? 'runG' : F ? 'runF' : 'run', u, Math.max(k, .5)); else if (mode === 'jump') { const f = Math.max(0, Math.min(1, .5 - t / 23)); play(F ? 'runF' : 'run', .3 + f * .17, k * (f > .5 ? .6 : 1), null); rx = .10 - f * .16; } // t - tik tezlik: ko'tarilishda oyoq yig'ilgan, tushishda yoziladi
      else if (mode === 'slide') { play('sit', 0, k * 1.3 > 1 ? 1 : k * 1.3, REST); rx = -.62; y = -.36; z = -.1; } else if (mode === 'surf') { play(F ? 'idleF' : 'idle', t * .04, k, ARMS); ry = -.8; rx = 0; y = Math.sin(t * .4) * .02; }
      else if (mode === 'walk') play(F ? 'walkF' : 'walk', u, Math.max(k, .5)); else if (mode === 'trip') { play(F ? 'runF' : 'run', u, .6); rx = .3; } else if (mode === 'fall') { play('crouch', 0, k); } else if (mode === 'grab') play('angry', t * .02, k); else play(F ? 'idleF' : 'idle', t / 8, k);
      if (!guard || mode === 'grab') { // mimika
        const B = cur.bones, T = performance.now() / 1000 + (guard ? 1.7 : 0), bl = Math.max(0, 1 - Math.abs((T % 3.7) - .12) / .11), sm = mode === 'idle' && !guard ? .75 + .25 * Math.sin(T * .6) : 0;
        for (const q of ['R', 'L']) { const a = B[`Bip01_${q}EyeBlinkTop`], z = B[`Bip01_${q}EyeBlinkBottom`], m = B[`Bip01_${q}MouthCorner`], c = B[`Bip01_${q}Cheek`]; if (a && z) a.position.lerpVectors(a.p0, z.p0, bl * .92); if (m) { m.position.copy(m.p0); m.position.x += sm * .0042; m.position.y -= sm * .0022; m.position.z += (q === 'L' ? 1 : -1) * sm * .0034; } if (c) { c.position.copy(c.p0); c.position.x += sm * .0018; } }
      }
      s.rotation.x += (-rx * -1 * 1 - s.rotation.x) * k; s.position.y += (y - s.position.y) * k; s.position.z += (z - s.position.z) * k; s.rotation.y += (Math.PI + ry - s.rotation.y) * k;
    } };
}
