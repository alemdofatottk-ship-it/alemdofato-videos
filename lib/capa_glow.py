import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
W,H=1080,1920
A='/home/claude/alemdofato-videos/assets/fonts/Anton-Regular.ttf'
def make(bg,pos_y,tag,l1,l2,col,out):
    im=Image.open(bg).convert('RGB')
    s=max(W/im.width,H/im.height); im=im.resize((int(im.width*s)+1,int(im.height*s)+1),Image.LANCZOS)
    x=(im.width-W)//2; y=int((im.height-H)*pos_y); im=im.crop((x,y,x+W,y+H))
    im=ImageEnhance.Brightness(im).enhance(0.55)
    d=ImageDraw.Draw(im,'RGBA')
    # oval
    ov=Image.new('L',(W,H),0); ImageDraw.Draw(ov).ellipse((40,620,1040,1300),fill=255)
    plate=Image.new('RGBA',(W,H),(8,10,16,230)); im.paste(plate,(0,0),ov)
    d=ImageDraw.Draw(im)
    d.ellipse((40,620,1040,1300),outline=col,width=10)
    def fit(t,maxw,start):
        sz=start
        while True:
            f=ImageFont.truetype(A,sz)
            if d.textlength(t,font=f)<=maxw or sz<60: return f
            sz-=4
    ft=ImageFont.truetype('/home/claude/relvideo/node_modules/@fontsource/inter/files/inter-latin-800-normal.woff2',44) if False else ImageFont.truetype(A,52)
    tw=d.textlength(tag,font=ft); d.rounded_rectangle(((W-tw)/2-28,690,(W+tw)/2+28,770),radius=40,fill=col); d.text((W/2,730),tag,font=ft,fill=(10,10,14),anchor='mm')
    f1=fit(l1,820,170); f2=fit(l2,820,150)
    for t,f,yy,c in ((l1,f1,880,(255,255,255)),(l2,f2,1090,col)):
        d.text((W/2,yy),t,font=f,fill=c,anchor='mm',stroke_width=6,stroke_fill=(0,0,0))
    lg=Image.open('/home/claude/relvideo/public/af/logo.png').convert('RGB').resize((200,200)); im.paste(lg,((W-200)//2,1500))
    im.save(out,quality=93)
make(*sys.argv[1:3]and[sys.argv[1],float(sys.argv[2]),sys.argv[3],sys.argv[4],sys.argv[5],tuple(int(sys.argv[6][i:i+2],16) for i in (0,2,4)),sys.argv[7]])
