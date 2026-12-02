# builds art/ui/map_second.jpg: frame of map11.jpg + one cloud vignette per stage (10-13, 16-18) from the stage paintings
from PIL import Image, ImageDraw, ImageFilter
import math
W,H=1920,1080
base=Image.open('art/ui/map11.jpg').convert('RGB').resize((W,H))
cream=Image.new('RGB',(W,H),base.getpixel((960,455)))
# soft vertical blend from sky/hills into a plain meadow, keeping the flower and branch borders
grad=Image.new('RGB',(1,H))
stops=[(0,(214,196,240)),(130,(238,205,232)),(260,(250,232,205)),(540,(238,238,180)),(830,(250,232,190)),(1080,(240,200,225))]
for y in range(H):
    for (a,ca),(b,cb) in zip(stops,stops[1:]):
        if a<=y<=b: grad.putpixel((0,y),tuple(int(ca[i]+(cb[i]-ca[i])*(y-a)/(b-a)) for i in range(3)))
grad=grad.resize((W,H))
m=Image.new('L',(W,H),0); ImageDraw.Draw(m).rounded_rectangle((-70,150,1990,940),90,fill=255)
m=m.filter(ImageFilter.GaussianBlur(28))
im=Image.composite(grad,base,m)
P=[(270,320),(730,350),(1190,320),(1650,350),(1450,755),(980,785),(510,755)]
N=['moon','castle','bouncy','candy','cloudboat','watergates','mirrorgarden']
d=ImageDraw.Draw(im)
path=[P[0],P[1],P[2],P[3],(1815,555),P[4],P[5],P[6]]
def spline(p):
    q=[p[0]]+p+[p[-1]]; out=[]
    for i in range(1,len(q)-2):
        for k in range(40):
            t=k/40
            out.append(tuple(0.5*(2*q[i][j]+(q[i+1][j]-q[i-1][j])*t+(2*q[i-1][j]-5*q[i][j]+4*q[i+1][j]-q[i+2][j])*t*t+(3*q[i][j]-q[i-1][j]-3*q[i+1][j]+q[i+2][j])*t**3) for j in (0,1)))
    return out+[p[-1]]
s=spline(path)
for r,c in ((34,(176,130,150)),(29,(253,240,196))):
    for x,y in s: d.ellipse((x-r,y-r,x+r,y+r),fill=c)
def cloud(w,h,grow):
    S=2; mk=Image.new('L',((w+80)*S,(h+80)*S),0); g=ImageDraw.Draw(mk); cx,cy=(w+80)/2,(h+80)/2
    def el(x,y,rx,ry): g.ellipse(((x-rx)*S,(y-ry)*S,(x+rx)*S,(y+ry)*S),fill=255)
    el(cx,cy,w*.42+grow,h*.42+grow)
    for k in range(14):
        a=k/14*2*math.pi; el(cx+math.cos(a)*w*.38,cy+math.sin(a)*h*.38,w*.12+grow,h*.13+grow)
    return mk.resize((w+80,h+80),Image.LANCZOS)
for (x,y),n in zip(P,N):
    w,h=390,350
    art=Image.open(f'art/bg/bg_{n}.jpg').convert('RGB')
    sc=max((w+80)/art.width,(h+80)/art.height)*1.0
    art=art.resize((math.ceil(art.width*sc),math.ceil(art.height*sc)),Image.LANCZOS)
    l=(art.width-w-80)//2; t=(art.height-h-80)//2
    art=art.crop((l,t,l+w+80,t+h+80))
    at=(x-(w+80)//2,y-(h+80)//2)
    for grow,col in ((15,(150,95,140)),(11,(255,244,222)),(3,(150,95,140))):
        im.paste(Image.new('RGB',art.size,col),at,cloud(w,h,grow))
    im.paste(art,at,cloud(w,h,0))
im.save('art/ui/map_second.jpg',quality=88)
