# Yer teksturalari Blender'da: haqiqiy geometriya (maysa tolasi, qirrasi yumaloq g'isht), tepadan bir tekis yorug'likda olinadi. Chetlari ulanadi.
import bpy,sys,numpy as np,math,cv2,os
sys.path.insert(0,'/usr/lib/python3/dist-packages')
OUT='/home/claude/bl/out/';os.makedirs(OUT,exist_ok=True)
R=np.random.default_rng(5)
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in(1,3,5)];return [(x/12.92 if x<.04045 else ((x+.055)/1.055)**2.4) for x in c]
def fresh(S,px,smp=48):
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=smp;s.cycles.use_denoising=False;s.cycles.max_bounces=4
    s.render.resolution_x=s.render.resolution_y=px;s.view_settings.view_transform='Standard';s.render.film_transparent=False
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=1
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=S;o=bpy.data.objects.new('c',c);o.location=(S/2,S/2,5);s.collection.objects.link(o);s.camera=o
    v=s.view_layers[0];v.use_pass_normal=True;v.use_pass_z=True;return s
def mat():
    m=bpy.data.materials.new('m');m.use_nodes=True;n=m.node_tree.nodes;n.clear();d=n.new('ShaderNodeBsdfDiffuse');a=n.new('ShaderNodeVertexColor');a.layer_name='C';o=n.new('ShaderNodeOutputMaterial');m.node_tree.links.new(a.outputs[0],d.inputs[0]);m.node_tree.links.new(d.outputs[0],o.inputs[0]);return m
def mesh(V,F,C,m,smooth=False):
    me=bpy.data.meshes.new('q');V=np.asarray(V,np.float32);F=np.asarray(F,np.int32);k=F.shape[1]
    me.vertices.add(len(V));me.vertices.foreach_set('co',V.ravel());me.loops.add(F.size);me.loops.foreach_set('vertex_index',F.ravel());me.polygons.add(len(F));me.polygons.foreach_set('loop_start',np.arange(0,F.size,k,dtype=np.int32))
    me.update();a=me.color_attributes.new('C','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.concatenate([np.asarray(C,np.float32),np.ones((len(V),1),np.float32)],1).ravel())
    if smooth: me.polygons.foreach_set('use_smooth',np.ones(len(F),bool))
    me.materials.append(m);me.update();me.validate();o=bpy.data.objects.new('q',me);bpy.context.scene.collection.objects.link(o);return o

def shot(s,name,objs):
    r=s.render;r.image_settings.file_format='PNG';r.image_settings.color_mode='RGB';r.image_settings.color_depth='16'
    r.filepath=OUT+name+'_c.png';bpy.ops.render.render(write_still=True)
    m=bpy.data.materials.new('n');m.use_nodes=True;n=m.node_tree.nodes;n.clear();g=n.new('ShaderNodeNewGeometry');v=n.new('ShaderNodeVectorMath');v.operation='MULTIPLY_ADD';v.inputs[1].default_value=(.5,.5,.5);v.inputs[2].default_value=(.5,.5,.5);e=n.new('ShaderNodeEmission');o=n.new('ShaderNodeOutputMaterial');L=m.node_tree.links;L.new(g.outputs['Normal'],v.inputs[0]);L.new(v.outputs[0],e.inputs[0]);L.new(e.outputs[0],o.inputs[0])
    for q in objs: q.data.materials.clear();q.data.materials.append(m)
    s.view_settings.view_transform='Raw';sm=s.cycles.samples;s.cycles.samples=16;r.filepath=OUT+name+'_n.png';bpy.ops.render.render(write_still=True);s.cycles.samples=sm
def wrap(P,S,pad):
    # chetdagi narsalar qarama-qarshi tomonda takrorlanadi
    I=np.arange(len(P));out=[(I,np.zeros(2))]
    for dx in(-S,0,S):
        for dy in(-S,0,S):
            if dx or dy:
                q=P+[dx,dy];k=(q>-pad).all(1)&(q<S+pad).all(1);out.append((I[k],np.array([dx,dy])))
    return np.concatenate([a for a,_ in out]),np.concatenate([np.tile(d,(len(a),1)) for a,d in out])
def maysa():
    S=3.;s=fresh(S,2048,32);m=mat();N=95000;P=R.random((N,2))*S
    # o'sish zichligi va rangi sekin o'zgaradi (davriy to'lqinlar)
    def f(P,k): return sum(np.sin(2*np.pi/S*(P@np.array(w))+p) for w,p in k)/len(k)
    K1=[((a,b),R.random()*6.28) for a,b in[(1,2),(2,-1),(3,1),(-2,3),(4,-3),(5,2)]];K2=[((a,b),R.random()*6.28) for a,b in[(1,-1),(2,2),(-3,1),(4,3),(6,-5)]]
    t=f(P,K1);h=(.045+.03*R.random(N))*(1+.35*t);ang=R.random(N)*6.28;lean=.25+.75*R.random(N)**1.3;w=.0022+.0016*R.random(N);u=f(P,K2)
    I,D=wrap(P,S,.12);n=len(I);p=P[I]+D;h=h[I];a=ang[I];l=lean[I];w=w[I];d=np.stack([np.cos(a),np.sin(a)],1);q=np.stack([-d[:,1],d[:,0]],1)
    V=np.zeros((n,7,3),np.float32)
    for j,(k,ww) in enumerate([(0,1),(.4,.95),(.75,.65)]):
        c=p+d*(h*l*k*k)[:,None];z=h*k*(1-.35*l*k)
        for e,sg in((0,-1),(1,1)): V[:,j*2+e,:2]=c+q*(w*ww*sg)[:,None];V[:,j*2+e,2]=z
    V[:,6,:2]=p+d*(h*l)[:,None];V[:,6,2]=h*(1-.35*l)
    b=np.array([lin('#33401c'),lin('#5f7f33'),lin('#86a04a'),lin('#a89d5c')]);mix=(.5+.5*u[I]*1.4+.35*(R.random(N)[I]-.5)).clip(0,1);dry=(R.random(N)[I]<.045)
    T=b[1]*(1-mix)[:,None]+b[2]*mix[:,None];T[dry]=b[3];C=np.zeros((n,7,3))
    for j,k in enumerate([0,0,.5,.5,.85,.85,1.]): C[:,j]=b[0]*(1-k)+T*k
    C*=(.85+.3*R.random(N)[I])[:,None,None]
    o=np.arange(n)[:,None,None]*7;F=(o+np.array([[0,1,3],[0,3,2],[2,3,5],[2,5,4],[4,5,6]])).reshape(-1,3)
    A=mesh(V.reshape(-1,3),F,C.reshape(-1,3),m);G=mesh([[-1,-1,0],[S+1,-1,0],[S+1,S+1,0],[-1,S+1,0]],[[0,1,2,3]],[lin('#3a3320')]*4,m);shot(s,'mays',[A,G])
def blok(w,l,h,bev,seg=3):
    bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=(w,l,h);bpy.ops.object.transform_apply(scale=True);b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg;b.limit_method='NONE';dg=bpy.context.evaluated_depsgraph_get();e=o.evaluated_get(dg).to_mesh();e.calc_loop_triangles();V=np.array([v.co[:] for v in e.vertices]);F=np.array([t.vertices[:] for t in e.loop_triangles]);bpy.data.objects.remove(o);return V,F
def gisht(name,S,nx,ny,gap,bev,pal,joint,seed,tilt=.006,hv=.0012,jit=.0012,sm=40):
    R=np.random.default_rng(seed);s=fresh(S,2048,sm);m=mat();w=S/nx;l=S/ny;V,F=blok(w-gap,l-gap,.05,bev);P=np.array([[(i+.5*(j%2)+.5)*w%S,(j+.5)*l] for j in range(ny) for i in range(nx)]);n=len(P)
    tx=R.normal(0,tilt,n);ty=R.normal(0,tilt,n);rz=R.normal(0,.004,n);dz=R.normal(0,hv,n);J=R.normal(0,jit,(n,2));pk=np.array([lin(c) for c,_ in pal]);pr=np.array([p for _,p in pal],float);col=pk[R.choice(len(pal),n,p=pr/pr.sum())]*(1+R.normal(0,.07,n))[:,None]
    I,D=wrap(P,S,w);VV=np.tile(V,(len(I),1,1)).astype(np.float64);c,q=np.cos(rz[I])[:,None],np.sin(rz[I])[:,None];x=VV[...,0]*c-VV[...,1]*q;y=VV[...,0]*q+VV[...,1]*c;z=VV[...,2]+dz[I][:,None]+x*tx[I][:,None]+y*ty[I][:,None];o=P[I]+D+J[I]
    W=np.stack([x+o[:,:1],y+o[:,1:],z],-1);FF=(np.arange(len(I))[:,None,None]*len(V)+F).reshape(-1,3);C=np.repeat(col[I][:,None],len(V),1)
    # chok qumi: mayda notekis
    g=161;X,Y=np.meshgrid(np.linspace(0,S,g),np.linspace(0,S,g));Z=.0135+R.normal(0,.0012,(g,g));Z[-1]=Z[0];Z[:,-1]=Z[:,0];G=np.stack([X,Y,Z],-1).reshape(-1,3);k=np.arange(g*g).reshape(g,g);GF=np.stack([k[:-1,:-1],k[:-1,1:],k[1:,1:],k[1:,:-1]],-1).reshape(-1,4)
    shot(s,name,[mesh(W.reshape(-1,3),FF,C.reshape(-1,3),m,True),mesh(G,GF,np.tile(lin(joint),(len(G),1))*(1+R.normal(0,.12,(len(G),1))),m,True)])
import time
for k in sys.argv[1:]:
    t=time.time()
    if k=='mays': maysa()
    if k=='brus': gisht('brus',2.,10,20,.006,.006,[('#a39f94',4),('#b5b0a4',3),('#8f8b84',3),('#7f7d7a',1.4),('#a98f82',1.6),('#c2bdb0',1)],'#7d735f',3)
    if k=='brusq': gisht('brusq',2.,10,20,.006,.006,[('#8f4a38',4),('#9d5641',3),('#7a3f33',2.4),('#a7664f',1.6),('#8a5a4c',2),('#97908a',1.1)],'#6f6353',4)
    if k=='gran': gisht('gran',2.5,4,8,.004,.0028,[('#b2b0ac',5),('#bdbbb6',3),('#a4a29f',3),('#c5c1ba',1.2),('#96959 3'.replace(' ',''),1)],'#6e6a62',6,tilt=.0016,hv=.0005,jit=.0004)
    print(k,round(time.time()-t),flush=True)
