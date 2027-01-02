from kit import *
S=start(1300,1300,32,False)
for e in bpy.data.worlds['w'].node_tree.nodes: 
    if e.type=='VALTORGB': e.color_ramp.elements[1].color=(.42,.27,.15,1); n=700
# cloth: champagne satin, pressed flat with a few soft folds
X,Y=xy(3.2,3.2,n); c=.012*noise(X.shape,60,2)+.010*np.sin((X*.9+Y*.35)*4+noise(X.shape,120,4)*.8)
grid(X,Y,c-.03,mat('cloth',lin('dcc19a'),.42,0,Sheen_Weight=.3))
def lathe(R,Zr,m,bump=None,N=420):
    a=np.linspace(0,2*np.pi,N+1); A,RR=np.meshgrid(a,R); ZZ=np.repeat(np.array(Zr)[:,None],N+1,1)
    if bump is not None: ZZ=ZZ+bump(RR,A)
    return grid(RR*np.cos(A),RR*np.sin(A),ZZ,m)
gold=mat('gold',lin('cf9d4c'),.24,1); iv=mat('china',lin('f4ead9'),.14,0,Coat_Weight=.6); 
r=np.linspace(0,1.16,300); p=.02+.05*np.clip((r-.80)/.3,0,1)**1.5-.06*np.clip((r-1.14)/.02,0,1)
lathe(r[::-1],p[::-1],gold,lambda R,A:.022*np.sqrt(np.clip(1-((R-1.115)/.024)**2,0,1))*(.25+.75*np.abs(np.cos(A*72)))+.010*np.sqrt(np.clip(1-((R-1.06)/.010)**2,0,1)))
r=np.linspace(0,.90,260); p=.060+.07*np.clip((r-.60)/.12,0,1)**2*(3-2*np.clip((r-.60)/.12,0,1))/1+.03*np.clip((r-.72)/.18,0,1)-.05*np.clip((r-.89)/.01,0,1)
lathe(r[::-1],p[::-1],iv); q=np.linspace(.872,.886,8); lathe(q[::-1],.060+.07+.03*np.clip((q[::-1]-.72)/.18,0,1)+.0015,gold)
# chocolate satin napkin, folded long, falling over both edges of the plate
w,h=.66,2.7; X,Y=xy(w,h,420); base=gf(np.interp(np.abs(Y),[0,.55,.72,.90,1.02,1.2,1.4],[.090,.090,.165,.185,.14,.06,.0]),26)
t=np.clip(np.abs(Y)/1.35,0,1); u=X/(w/2); fo=np.sin(u*5.2+.5*np.sin(Y*1.4)+.6)+.55*np.sin(u*9.4-Y*.7+1)
Z=base+.014+(.012+.030*t**1.3)*(fo*.5+.5); k=.78+.34*t**1.1; cx=.03*np.sin(Y*1.3+.5)
Yh=Y+.018*np.sin(u*3+1)*t**4*np.sign(Y); grid(X*k+cx,Yh,gf(Z,2),mat('nap',lin('5a3122'),.34,0,Sheen_Weight=.35))
# cutlery from flat outlines given a rounded back
def flat(pts_fn,wd,ht,cx,cy,rot=0,lift=.02,k=900):
    im=Image.new('L',(int(k*wd),int(k*ht))); D=ImageDraw.Draw(im); pts_fn(D,lambda x,y:((x+wd/2)*k,(ht/2-y)*k),k); M=gf(np.asarray(im)/255.,1.4); d=edt(M>.5)/k; Z=.022*np.sqrt(np.clip(1-(1-np.clip(d/.026,0,1))**2,0,1))+lift
    x=np.linspace(-wd/2,wd/2,im.width); y=np.linspace(ht/2,-ht/2,im.height); X,Y=np.meshgrid(x,y); Z+=.03*np.clip((Y-ht*.18)/(ht*.3),0,1)**2; s=slice(None,None,3); grid((X+cx)[s,s],(Y+cy)[s,s],Z[s,s],gold,mask=(M>.5)[s,s])
def handle(D,T,y0,y1,a=.018,b=.040):
    ys=np.linspace(y0,y1,40); t=(ys-y0)/(y1-y0); wv=b*(1-t)**.6*(np.minimum(1,np.sqrt(t*9)+.12))+a*t**.5; L=[T(-v,y) for v,y in zip(wv,ys)]+[T(v,y) for v,y in zip(wv[::-1],ys[::-1])]; D.polygon(L,fill=255)
def fork(D,T,k):
    handle(D,T,-.86,.30); D.polygon([T(*p) for p in[(-.016,.28),(-.066,.44),(-.070,.60),(.070,.60),(.066,.44),(.016,.28)]],fill=255)
    for i in(-3,-1,1,3): x=i*.0195; D.polygon([T(*p) for p in[(x-.0115,.58),(x-.007,.87),(x+.007,.87),(x+.0115,.58)]],fill=255)
def knife(D,T,k):
    handle(D,T,-.86,.14,.020,.030); ys=np.linspace(.12,.90,40); t=(ys-.12)/.78; L=[T(-.020,y) for y in ys[:-3]]+[T(-.020+(.066*(1-t[i]**5)),ys[i]) for i in range(39,-1,-1)]; D.polygon(L,fill=255)
flat(fork,.18,1.8,-1.34,0); flat(knife,.18,1.8,1.34,0)
# the place card: a stiff chocolate card with a bevelled gilt edge, left blank for the name
cw,chh=.98,.66; X,Y=xy(cw,chh,500); d=np.minimum(cw/2-np.abs(X),chh/2-np.abs(Y)); g=(d<.007)|(np.abs(d-.040)<.0028); gg=gf(g.astype(float),.6)[...,None]; col=lin('3a2016')*(1-gg)+GO*gg
Z=.232+.0*X+.004*np.clip(d/.01,0,1); grid(X,Y,Z,mat('card',attr=True),col,np.stack([.62*(1-gg[...,0])+.25*gg[...,0],gg[...,0],0*X],-1))
m=mat('edge',lin('2a150e'),.5); bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,.222)); o=bpy.context.object; o.scale=(cw,chh,.018); o.data.materials.append(m)
cam(3.05); area((-2.4,2.6,2.6),150,.7); area((2.2,1.8,1.3),30,.25,(1,.7,.4)); area((0,-2.5,2.2),22,1.2); out('/home/claude/r/table.png')
