import sys
from PIL import Image, ImageDraw
out,cols,cw,ch=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]); ids=sys.argv[5:]; suf='-q' if '--q' in ids else ''; ids=[i for i in ids if i!='--q']
S=Image.new('RGB',(cols*cw,((len(ids)+cols-1)//cols)*ch),(58,42,32)); d=ImageDraw.Draw(S)
for k,i in enumerate(ids):
    try: im=Image.open(f'bt/{i}{suf}.png').convert('RGBA')
    except Exception: continue
    f=min((cw-6)/im.width,(ch-16)/im.height); im=im.resize((int(im.width*f),int(im.height*f)),Image.LANCZOS); x,y=k%cols*cw+(cw-im.width)//2,k//cols*ch+(ch-14-im.height); S.paste(im,(x,y),im); d.text((k%cols*cw+4,k//cols*ch+ch-13),i[:26],fill=(240,220,190))
S.save(out,quality=90)
