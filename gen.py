import cv2,numpy as np,json,random
from PIL import Image,ImageDraw,ImageFont
random.seed(7);np.random.seed(7)
def card():
    im=Image.new('RGB',(856,540),(228,236,225));d=ImageDraw.Draw(im);d.rectangle([0,0,856,90],fill=(30,110,70));d.rectangle([40,130,270,420],fill=(150,120,100))
    f=ImageFont.load_default()
    for r in range(7):d.text((300,140+r*40),'ID %09d NAME SURNAME'%random.randint(10**8,9*10**8),fill=(20,20,20),font=f)
    for x in range(40,800,6):d.line([x,460,x,520],fill=(0,0,0),width=random.choice([1,2,3]))
    m=Image.new('L',im.size,0);ImageDraw.Draw(m).rounded_rectangle([0,0,855,539],radius=28,fill=255);bg=Image.new('RGB',im.size,(0,0,0));bg.paste(im,mask=m);return np.array(bg),np.array(m)
C,Mk=card();out=[]
def bgimg(kind,w=1600,h=1200):
    if kind=='wood':
        b=np.zeros((h,w,3),np.uint8);b[:]=(60,100,150);n=cv2.GaussianBlur(np.random.randint(-25,25,(h,1,3)).astype(np.float32),(0,0),3);b=np.clip(b+n+np.random.randint(-8,8,(h,w,3)),0,255).astype(np.uint8)
    elif kind=='white':b=np.full((h,w,3),(235,235,230),np.uint8);b=np.clip(b+np.random.randint(-4,4,(h,w,3)),0,255).astype(np.uint8)
    elif kind=='dark':b=np.full((h,w,3),(40,40,45),np.uint8)
    else:
        b=np.random.randint(90,170,(h,w,3)).astype(np.uint8);b=cv2.GaussianBlur(b,(0,0),6)
        for _ in range(25):cv2.line(b,(random.randint(0,w),random.randint(0,h)),(random.randint(0,w),random.randint(0,h)),(random.randint(0,255),)*3,random.randint(2,6))
    return b
for n in range(24):
    kind=['wood','white','dark','clutter'][n%4];b=bgimg(kind);s=random.uniform(.4,.62)*1600/856;ang=random.uniform(-25,25) if n%3 else random.choice([0,90,-90])+random.uniform(-5,5)
    src=np.float32([[0,0],[856,0],[856,540],[0,540]]);c=np.float32([800,600]);dst=(src-[428,270])*s;th=np.radians(ang);R=np.array([[np.cos(th),-np.sin(th)],[np.sin(th),np.cos(th)]]);dst=(dst@R.T)
    dst+=np.random.uniform(-.06,.06,(4,2))*[856*s,540*s]*(n%2);dst+=c+np.random.uniform(-80,80,2)
    H=cv2.getPerspectiveTransform(src,dst.astype(np.float32));wc=cv2.warpPerspective(C,H,(1600,1200));wm=cv2.warpPerspective(Mk,H,(1600,1200))
    sh=cv2.GaussianBlur(cv2.warpPerspective(Mk,H+np.array([[0,0,12],[0,0,18],[0,0,0]]),(1600,1200)),(0,0),9)
    b=(b*(1-.35*(sh[...,None]/255.))).astype(np.uint8);m=(wm[...,None]/255.);img=(wc*m+b*(1-m)).astype(np.uint8)
    img=np.clip(img+np.random.randint(-5,5,img.shape),0,255).astype(np.uint8)
    rgba=np.dstack([img,np.full(img.shape[:2],255,np.uint8)]);open(f'img{n}.raw','wb').write(rgba.tobytes());out.append({'f':f'img{n}.raw','k':kind,'w':1600,'h':1200,'gt':dst.tolist()})
    if n==0 or n==1:cv2.imwrite(f'prev{n}.jpg',cv2.cvtColor(img,cv2.COLOR_RGB2BGR))
json.dump(out,open('gt.json','w'))
