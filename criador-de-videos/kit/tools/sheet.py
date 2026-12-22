import os, sys; sys.path.insert(0, os.path.join(os.getcwd(), "tools")); import compat
import sys,glob
from PIL import Image,ImageDraw
d,out=sys.argv[1],sys.argv[2]; fs=sorted(glob.glob(d+'/f*.jpg')); cols=int(sys.argv[3]) if len(sys.argv)>3 else 6
w,h=270,480; rows=(len(fs)+cols-1)//cols; im=Image.new('RGB',(cols*w,rows*(h+22)),'white'); dr=ImageDraw.Draw(im)
for i,f in enumerate(fs):
    x,y=(i%cols)*w,(i//cols)*(h+22); im.paste(Image.open(f).resize((w,h)),(x,y+22)); dr.text((x+4,y+4),f.split('/')[-1],fill='black')
im.save(out,quality=85)
