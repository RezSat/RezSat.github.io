"""Generate the three prints offline. Requires numpy, Pillow and scipy."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy.interpolate import CubicSpline

out = Path(__file__).resolve().parents[1] / 'print'
rng = np.random.default_rng(41)
paper = (244,244,240)
ink = (9,16,43)
blue = (19,53,221)
red = (255,79,18)
N = 1800
mid = N//2
sin, cos, pi = np.sin, np.cos, np.pi
rand = rng.random

def wing():
    # From the thorax to each scallop, parametrised by polar angle.
    y,x = np.mgrid[-mid:mid,-mid:mid].astype('f')
    x = abs(x)
    theta = np.arctan2(y,x)
    a = np.degrees(theta)
    edge = CubicSpline([-90,-72,-61,-53,-46,-42,-39,-34,-25,-15,-5,4,12,17,22,31,40,50,58,66,74,82,90],
                       [33,112,286,643,820,875,877,835,767,691,578,484,432,501,542,594,611,607,594,580,479,339,60])(a)
    v = (a+46)/6.9 + .43*sin(theta*4)
    r = np.hypot(x,y)/np.maximum(1,edge-11*cos(2*pi*v)*np.clip((a+33)/38,0,1))
    t = v+.42*sin(6*theta+r*4)+.15*r
    t += .008*rng.normal(size=x.shape)
    veins = abs(sin(pi*t))
    cells = .58+.066*sin(theta*7)+.017*sin(23*theta)+.04*veins
    d = r-cells
    grain = rng.normal(size=r.shape)*.105
    shimmer = .13*sin(135*theta+4*sin(17*r))+.08*sin(860*theta+9*r)
    z = .59+.2*sin(8*r+theta*4)+shimmer+grain
    z += .18*cos(17*r+theta*5)+.1*sin(31*r)
    z -= .58*np.exp(-veins*7)+.58*np.exp(-abs(d)*120)
    z -= .73*np.clip((r-.72-.10*veins)/.09,0,1)
    z -= .6*np.exp(-r*7)
    z -= .45*(a<-31)*np.clip((-a-31)/7,0,1)
    z += .43*np.exp(-abs(r-.962)*90)
    spots = ((r-.887-.025*sin(7*theta))**2*1300+(1-veins)*6<1)
    z[spots] += .94
    z += (np.square((r-.724)/.085)+np.square((a+28)/13)+2*(1-veins)<1)*.82
    palette = np.array([[5,8,18],[8,13,33],[8,20,84],[8,30,167],[12,51,240],[37,98,255],[102,186,255],[216,235,255],[250,250,246]])
    rgb = np.stack([np.interp(z, np.linspace(-.22,1.31,len(palette)),c) for c in palette.T],2)
    rgb[r>1]=paper
    body = Image.fromarray(rgb.astype('uint8'))
    draw = ImageDraw.Draw(body)
    for side in [-1,1]:
        for i in range(6):
            pts=[(mid+side*(16+235*u**1.46)+i,mid-70-390*u+92*u**4) for u in np.linspace(0,1,100)]
            draw.line(pts,ink,2)
            draw.ellipse((*pts[-1],pts[-1][0]+9,pts[-1][1]+19),ink)
    for j in range(36,0,-1):
        draw.ellipse((mid-j,mid-88,mid+j,mid+330-j*3),(8,12,18+j))
    for j in range(12000):
        p,q=rng.normal(0,21),rng.normal(-28,54)
        draw.point((mid+p,mid+q),ink if j%4 else blue)
    draw.ellipse((mid-25,mid-109,mid+25,mid-62),ink)
    return body.rotate(-22,Image.Resampling.BICUBIC,fillcolor=paper)

def surface(flower):
    im=Image.new('RGB',(N,N),paper)
    pen=ImageDraw.Draw(im)
    for t in np.linspace(0,2*pi,610):
        u=np.linspace(0,2*pi,960)
        if flower:
            r=(420+325*cos(u))*(.8+.18*cos(7*t+.6*sin(u))+.04*sin(21*t+u))
            x=r*cos(t)
            y=r*sin(t)*.78+175*sin(u)+100*sin(7*t+u)
        else:
            r=390+196*cos(u)+104*sin(3*t+u)
            x=r*cos(t)
            y=r*sin(t)*.62+245*sin(3*t)+173*sin(u)
        points=np.stack([mid+.89*x-.45*y,mid+.45*x+.89*y],1).astype(int).tolist()
        pen.line([tuple(p) for p in points],ink if sin(9*t)>.92 else blue,1)
    return im

def fragment(im):
    base=im.copy()
    draw=ImageDraw.Draw(im)
    for i in range(3800):
        x,y=rng.integers(100,N-100,2)
        col=base.getpixel((x,y))
        if col==paper or (x<mid and rand()<.86): continue
        s=int(rng.exponential(9))+1
        dx=int(rng.normal(0,123))
        if i%6:
            h=int(rng.exponential(4))+1
            im.paste(base.crop((x,y,x+s*6,y+h)),(x+dx,y))
        else:
            draw.rectangle((x+dx,y,x+dx+s,y+s),[col,blue,paper,red,ink][i%5])
    for i in range(18500):
        x,y=rng.integers(0,N,2)
        col=base.getpixel((x,y))
        if col==paper: continue
        dx,dy=rng.normal(0,98 if x>mid else 58,2)
        s=rng.exponential(2)
        draw.rectangle((x+dx,y+dy,x+dx+s,y+dy+s),col if i%4 else paper)
    return im

if __name__=='__main__':
    for name,fn in [('imago',wing),('echo',lambda:surface(False)),('bloom',lambda:surface(True))]:
        img=fragment(fn())
        for w in [720,1440]:
            img.resize((w,w),Image.Resampling.LANCZOS).save(out/f'{name}-{w}.webp',quality=84)
