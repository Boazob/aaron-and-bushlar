from kit import *; import sys
ph=sys.argv[1]=='p'; W,H=(.62,2.2) if ph else (1.5,1.9); n=560 if ph else 900
S=start(620 if ph else 1200,2200 if ph else 1520,36,False); X,Y=xy(W,H,n); Z=0*X; gold=0*X
def panel(x0,x1,y0,y1,arch=False):
    global Z,gold
    cx,hx=(x0+x1)/2,(x1-x0)/2
    if arch:
        r=hx; yc=y1-r; d=np.where(Y>yc,np.hypot(X-cx,Y-yc)-r,np.maximum(np.abs(X-cx)-hx,y0-Y)); 
    else: d=np.maximum(np.abs(X-cx)-hx,np.abs(Y-(y0+y1)/2)-(y1-y0)/2)
    u=-d # inside depth
    b=lambda c,w,h: h*np.sqrt(np.clip(1-((u-c)/w)**2,0,1))
    Z=Z+b(.000,.012,.012)+np.where(u>.0,-.014,0)+b(.030,.010,.013)+b(.052,.006,.008)
    Z=Z+.020*np.clip((u-.075)/.05,0,1)**1.0*(u>.075)
    s=np.where(np.abs(X-cx)>hx-.06,Y,X) if not arch else np.where(Y>yc,np.arctan2(Y-yc,X-cx)*(r-.03),np.where(np.abs(X-cx)>hx-.06,Y,X))
    Z+= .007*np.clip(1-((u-.030)/.010)**2,0,1)*np.cos(2*np.pi*s/.0225)
    gold=np.maximum(gold,((u>.0195)&(u<.0405)).astype(float)); gold=np.maximum(gold,(np.abs(u-.134)<.0022).astype(float))
m=.075
if ph: panel(-W/2+m,W/2-m,.18,H/2-.10,True); panel(-W/2+m,W/2-m,-.12,.10); panel(-W/2+m,W/2-m,-H/2+.16,-.20)
else: panel(-W/2+.11,W/2-.11,-.10,H/2-.09); panel(-W/2+.11,W/2-.11,-H/2+.13,-.20)
# stile edge at the seam (right side) and skirting
e=W/2-X; Z+=np.where(e<.022,-.006,0)+.006*np.sqrt(np.clip(1-((e-.034)/.010)**2,0,1)); gold=np.maximum(gold,(np.abs(e-.034)<.0085).astype(float))
sk=Y+H/2; Z+=np.where(sk<.085,.008,0)
g=gf(gold,.7)[...,None]; gr=noise(X.shape,(26,1.1),1); wood=lin('f1e4cd')[None,None]*(1+.008*gr[...,None]); col=wood*(1-g)+GO*g
bpy.data.worlds['w'].node_tree.nodes['Background'].inputs[1].default_value=.95
relief(W,H,n,Z,col,.34*(1-g[...,0])+.24*g[...,0]+.02*gr*(1-g[...,0]),g[...,0]*1.0)
cam(max(W,H)); area((-.5,1.6,2.2),34,.8,to=(0,.3,0)); area((1.6,-.6,1.3),10,.8); area((W/2,.1,.9),7,.25,(1,.72,.42),to=(W/2-.1,0,0))
out(f'/home/claude/r/door-{sys.argv[1]}.png')
