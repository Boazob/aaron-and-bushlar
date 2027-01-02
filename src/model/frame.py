from kit import *
W,H=1.,1.36; S=start(1000,1360,40); n=950; X,Y=xy(W,H,n); r=.5-.035; yc=H/2-.035-r; y0=-H/2+.035
d=np.where(Y>yc,np.hypot(X,Y-yc)-r,np.maximum(np.abs(X)-r,y0-Y)); u=-d; b=lambda c,w,h: h*np.sqrt(np.clip(1-((u-c)/w)**2,0,1))
s=np.where(Y>yc,np.arctan2(Y-yc,X)*(r-.03),np.where((u+0>0)&(Y-y0<r-np.abs(X)),X,Y))
Z=b(.012,.014,.022)+b(.036,.013,.012)*(1+.55*np.cos(2*np.pi*s/.026))+b(.058,.008,.014)+.006; cut=(u>0)&(u<.064)
col=np.broadcast_to(lin('bd8c43'),(*X.shape,3)); relief(W,H,n,Z,col,.26+0*Z,0*Z+1,cut)
cam(H); area((-1,1.5,1.4),45,.5); area((1.2,-.8,1),14,.5); out('/home/claude/r/frame.png')
