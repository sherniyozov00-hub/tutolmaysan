python3 r4.py 34 2>&1 | grep -E "ERR|rror|LOG" | head -5; python3 hist.py | grep foiz; python3 yon.py 3.jpg c_cam3.png a3.png 0,0,1280,960; python3 yon.py 2.jpg c_cam4.png a4.png 120,400,1080,560; python3 -c "
from PIL import Image
a=Image.open('a3.png');b=Image.open('a4.png');R=Image.new('RGB',(1812,a.height+b.height));R.paste(a,(0,0));R.paste(b,(0,a.height));R.save('nm.png')"
