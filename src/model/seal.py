from kit import *
S=start(700,700,48); n=800; X,Y=xy(1,1,n); R=np.hypot(X,Y); A=np.arctan2(Y,X)
ed=.418+.020*np.sin(3*A+.6)+.012*np.sin(5*A+2)+.008*np.sin(9*A)+.006*np.sin(14*A+1); d=ed-R
Z=.060*np.sqrt(np.clip(1-(1-np.clip(d/.085,0,1))**2,0,1)); inn=.315; Z-=.030*np.clip((inn-R)/.014,0,1)
Z+=.012*np.sqrt(np.clip(1-((R-.285)/.007)**2,0,1)); 
b=.006*np.clip(1-((R-.262)/.010)**2,0,1)*(.5+.5*np.cos(A*64)); Z+=b
im=Image.new('L',(n*2,n*2)); D=ImageDraw.Draw(im); F=ImageFont.truetype('i.ttf',430)
def put(t,cx,cy,f): bb=D.textbbox((0,0),t,font=f); D.text((cx*2*n-(bb[0]+bb[2])/2,cy*2*n-(bb[1]+bb[3])/2),t,font=f,fill=255,stroke_width=7,stroke_fill=255)
put('A',.400,.50,F); put('B',.632,.50,F)
T=np.asarray(im.resize((n,n),3))/255.; T=T*(R<.25); dd=edt(T>.5); Z+=.020*np.sqrt(np.clip(1-(1-np.clip(dd/5.5,0,1))**2,0,1)); Z=gf(Z,1.1)+.0012*noise(X.shape,40,3)*(d>.02)+0*noise(X.shape,6,5)
col=np.broadcast_to(lin('d8a658'),(*X.shape,3)).copy(); pit=np.clip((inn-R)/.02,0,1)*(1-np.clip(dd/3,0,1)); col*=(1-.38*pit)[...,None]
relief(1,1,n,Z,col,.30+.10*pit,0*Z+.82,d>.003)
cam(1); area((-1,1.4,1.3),32,.5); area((1.3,-.7,.9),7,.4); area((.2,.3,2),8,.8); out('/home/claude/r/seal.png')
