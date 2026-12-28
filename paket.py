# Tarqatish nusxasi: rasm va modellarni paketlarga yig'ib, dist/ papkasiga yozadi.  python3 paket.py
import base64,glob,json,os,shutil
os.chdir(os.path.dirname(os.path.abspath(__file__)));shutil.rmtree('dist',ignore_errors=True);os.makedirs('dist/p')
u=lambda f:'data:image/webp;base64,'+base64.b64encode(open(f,'rb').read()).decode()
P={'t':{f:u(f) for f in glob.glob('t/*.webp')},'k':{f:u(f) for f in glob.glob('m/k_*.webp')}}
for f in glob.glob('m/*.json'):
    i=os.path.basename(f)[:-5]
    if i=='anim': continue
    P[i]={f:json.load(open(f)),**{q:u(q) for q in glob.glob(f'm/{i}_*.webp')}}
for k,v in P.items(): json.dump(v,open(f'dist/p/{k}.json','w'),separators=(',',':'))
os.makedirs('dist/m');shutil.copy('m/anim.json','dist/m/')
for f in ['eskalator.js','avto.js','daraxt.js','world.js','tosiq.js','city.js','hayot.js','game.js','vendor.js','markaz.js','nest.js','park.js','city.json','salon.json','LITSENZIYA.txt']: shutil.copy(f,'dist/')
h=open('index.html').read();h=h.replace('<script src="vendor.js">','<script>window.PAKET = 1;</script>\n<script src="vendor.js">');open('dist/index.html','w').write(h)
print({f:round(os.path.getsize(f)/1e6,2) for f in glob.glob('dist/**',recursive=True) if os.path.isfile(f)})
