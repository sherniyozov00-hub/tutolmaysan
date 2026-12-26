import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {weld,simplify,prune,quantize,dedup} from '@gltf-transform/functions';import {MeshoptSimplifier} from 'meshoptimizer';import fs from 'fs';
const N={Male_Adult_06:'m06',Male_Adult_07:'m07',Male_Adult_10:'m10',Male_Adult_20:'m20',Sports_Male_04:'s04',Female_Adult_07:'f07',Female_Adult_05:'f05',Female_Adult_01:'f01',Female_Adult_04:'f04',Sports_Female_02:'s02',Security_Male_01:'guard'};
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);await MeshoptSimplifier.ready;
for(const [d,k] of process.env.ONLYANIM?[]:Object.entries(N)){const doc=await io.read(`../a/${d}/m.glb`),r=doc.getRoot();
 for(const n of r.listNodes()) if(n.getMesh()&&!/hipoly/.test(n.getMesh().getName())) n.setMesh(null);
 for(const m of r.listMeshes()) for(const p of m.listPrimitives()) p.setAttribute('COLOR_0',null);
 for(const m of r.listMaterials()){m.setName(m.getName().split('_').pop());for(const s of ['BaseColor','Normal','MetallicRoughness','Emissive','Occlusion']) m[`set${s}Texture`](null)}
 await doc.transform(prune({keepLeaves:true,keepAttributes:true}),weld(),simplify({simplifier:MeshoptSimplifier,ratio:.92,error:.0004}),prune({keepLeaves:true,keepAttributes:true}),quantize());
 await io.write(`/home/claude/runner/m/${k}.glb`,doc);let t=0;for(const m of r.listMeshes())for(const p of m.listPrimitives())t+=p.getIndices().getCount()/3;console.log(k,t,fs.statSync(`/home/claude/runner/m/${k}.glb`).size,r.listMeshes().length)}
// harakatlar
const A={run:['m_run_fast_01',0,99],runF:['f_run_fast_01',0,99],runG:['m_run_neutral_01',0,99],idle:['m_idle_neutral_01',0,8],idleF:['f_idle_neutral_01',0,8],sit:['m_sit_chair_breathe_01',0,.05],crouch:['m_crouch_idle',0,.05],angry:['m_idle_angry_01',2,5],walk:['m_walk_neutral',0,99],walkF:['f_walk_neutral',0,99]};const out={};
for(const [k,[f,t0,t1]] of Object.entries(A)){const doc=await io.read(`../an/${f}.glb`),an=doc.getRoot().listAnimations()[0];let T=0;for(const s of an.listSamplers())T=Math.max(T,s.getInput().getMax([])[0]);T=Math.min(T,t1);const L=T-t0,fps=L>1?10:30,n=Math.max(1,Math.round(L*fps));const c={d:+L.toFixed(4),n:n+1,q:{},p:null};
 for(const ch of an.listChannels()){const name=ch.getTargetNode()?.getName();if(!name||/Nub|Eye|Lip|Mouth|Jaw|Tongue|Masse|Canin|Cheek|brow|Nose|Footsteps/i.test(name))continue;const path=ch.getTargetPath();if(path!=='rotation'&&!(path==='translation'&&name==='Bip01'))continue;
  const I=ch.getSampler().getInput().getArray(),O=ch.getSampler().getOutput().getArray(),w=path==='rotation'?4:3,v=[];let last=null;for(let i=0;i<=n;i++){const t=t0+L*i/n;let j=0;while(j<I.length-1&&I[j+1]<=t+1e-5)j++;const j2=Math.min(j+1,I.length-1),u=j2>j?Math.max(0,Math.min(1,(t-I[j])/(I[j2]-I[j]))):0;let a=[...O.slice(j*w,j*w+w)],b=[...O.slice(j2*w,j2*w+w)];if(w===4&&a.reduce((s,x,z)=>s+x*b[z],0)<0)b=b.map(x=>-x);let r=a.map((x,z)=>x+(b[z]-x)*u);if(w===4){if(last&&last.reduce((s,x,z)=>s+x*r[z],0)<0)r=r.map(x=>-x);const l=Math.hypot(...r);r=r.map(x=>x/l);last=r}v.push(...r.map(x=>+x.toFixed(4)))}
  const st=v.every((x,i)=>Math.abs(x-v[i%w])<.002)?v.slice(0,w):v;if(w===4)c.q[name.replace(/ /g,'_')]=st;else c.p=v}
 out[k]=c;console.log(k,c.d,c.n,Object.keys(c.q).length,c.p?.slice(0,6))}
fs.writeFileSync('/home/claude/runner/m/anim.json',JSON.stringify(out));console.log(fs.statSync('/home/claude/runner/m/anim.json').size);
