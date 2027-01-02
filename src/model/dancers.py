# A waltzing couple as a music-box figurine. Z up, groom faces +X, bride faces -X.
import numpy as np, trimesh
from skimage.measure import marching_cubes
import fast_simplification as fs
H=.0065
V=lambda *a: np.array(a,float)
class G:
    def __init__(s,lo,hi,h=H):
        s.lo=np.array(lo,float); s.h=h; n=np.ceil((np.array(hi)-s.lo)/h).astype(int)+1
        ax=[(s.lo[i]+h*np.arange(n[i])).astype(np.float32) for i in range(3)]
        s.X,s.Y,s.Z=np.meshgrid(*ax,indexing='ij',sparse=True); s.n=n
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def cone(g,a,b,ra,rb):
    d=b-a; t=np.clip(((g.X-a[0])*d[0]+(g.Y-a[1])*d[1]+(g.Z-a[2])*d[2])/(d@d),0,1)
    return np.sqrt((g.X-a[0]-d[0]*t)**2+(g.Y-a[1]-d[1]*t)**2+(g.Z-a[2]-d[2]*t)**2)-(ra+(rb-ra)*t)
def path(g,pts,rs,k=.02):
    f=None
    for i in range(len(pts)-1):
        c=cone(g,pts[i],pts[i+1],rs[i],rs[i+1]); f=c if f is None else smin(f,c,k)
    return f
def frame(fwd,up):
    f=np.array(fwd,float); f/=np.linalg.norm(f); u=np.array(up,float); r=np.cross(u,f); r/=np.linalg.norm(r); return np.array([f,r,np.cross(f,r)])
def ell(g,c,r,R=np.eye(3)):
    x,y,z=g.X-c[0],g.Y-c[1],g.Z-c[2]; q=[(R[i,0]*x+R[i,1]*y+R[i,2]*z)/r[i] for i in range(3)]
    k0=np.sqrt(q[0]**2+q[1]**2+q[2]**2); k1=np.sqrt((q[0]/r[0])**2+(q[1]/r[1])**2+(q[2]/r[2])**2)+1e-6; return k0*(k0-1)/k1
def smooth_interp(z,zs,vs):
    from scipy.interpolate import PchipInterpolator
    return PchipInterpolator(zs,vs,extrapolate=False)(np.clip(z,zs[0],zs[-1])).astype(np.float32)
def loft(g,rows,pw=2.2,yaw=0):
    # rows: z,cx,cy,rx(depth),ry(width)
    a=np.array(rows,float); zs=a[:,0]; cx,cy,rx,ry=[smooth_interp(g.Z,zs,a[:,i]) for i in range(1,5)]
    x,y=g.X-cx,g.Y-cy; c,s=np.cos(yaw),np.sin(yaw); x,y=c*x+s*y,-s*x+c*y
    d=((np.abs(x/rx)**pw+np.abs(y/ry)**pw)**(1/pw)-1)*np.minimum(rx,ry)
    return smax(smax(d,zs[0]-g.Z,.01),g.Z-zs[-1],.02)
def mesh(g,f,faces,smooth=True):
    f=np.broadcast_to(f,g.n).astype(np.float32); f=np.pad(f,1,constant_values=.05)
    v,t,_,_=marching_cubes(f,0); v=(v-1)*g.h+g.lo; t=t[:,::-1]
    m=trimesh.Trimesh(v,t,process=True)
    if smooth: trimesh.smoothing.filter_taubin(m,iterations=8)
    if len(m.faces)>faces:
        v,t=fs.simplify(m.vertices.astype(np.float32),m.faces,target_count=faces,agg=5); m=trimesh.Trimesh(v,t,process=True)
    if m.volume<0: m.invert()
    return m
P={}
# ---------------- joints ----------------
Hand=V(.045,.66,1.535)
gSL,gSR=V(-.165,.185,1.49),V(-.165,-.185,1.475); gEL=V(-.135,.455,1.43); gER=V(.02,-.43,1.30); gHR=V(.335,-.06,1.235)
bSR,bSL=V(.235,.15,1.375),V(.235,-.15,1.395); bER=V(.20,.41,1.385); bEL=V(.06,-.375,1.44); bHL=V(-.16,-.225,1.545)
gHead=V(-.125,-.005,1.732); gF=frame((1,-.12,-.16),(0,0,1)); bHead=V(.315,-.03,1.592); bF=frame((-.75,-.62,.20),(.12,-.05,1))
# ---------------- groom ----------------
g=G((-.62,-.55,0),(.48,.78,1.95))
def head(g,c,F,s,man):
    at=lambda f,r,u: c+s*(f*F[0]+r*F[1]+u*F[2])
    h=ell(g,at(-.010,0,.030),s*V(.098,.077,.094),F)
    h=smin(h,ell(g,at(.030,0,-.045),s*V(.062,.056 if man else .050,.072),F),.045*s)
    h=smin(h,ell(g,at(.058,0,-.098),s*V(.026,.027 if man else .020,.020),F),.035*s)      # chin
    h=smin(h,cone(g,at(.088,0,.008),at(.108,0,-.026),.007*s,.0135*s),.022*s)            # nose
    h=smin(h,ell(g,at(.084,0,-.058),s*V(.013,.022,.012),F),.014*s)                      # lips
    for q in(-1,1): h=smin(h,ell(g,at(-.008,q*.077,-.015),s*V(.018,.009,.028),F),.008*s)
    return h,at
h,at=head(g,gHead,gF,1.0,True)
neck=cone(g,V(-.165,0,1.50),gHead+V(-.022,0,-.05),.062,.054); skin=smin(h,neck,.03)
def hand(g,w,tip,r=.027):
    d=tip-w; n=np.linalg.norm(d); return smin(cone(g,w,w+d*.55,r*.8,r),cone(g,w+d*.5,tip,r*.86,r*.5),.02)
skin=np.minimum(skin,hand(g,gHR+V(-.035,-.075,-.004),gHR+V(.03,.05,.02)))
skin=np.minimum(skin,hand(g,Hand+V(-.03,-.035,-.02),Hand+V(.012,.03,.035)))
P['skin_g']=mesh(g,skin,6500)
hair=ell(g,at(-.018,0,.040),V(.102,.083,.098),gF); cut=(g.X-at(.05,0,.045)[0])*gF[0,0]+(g.Y-at(.05,0,.045)[1])*gF[0,1]+(g.Z-at(.05,0,.045)[2])*gF[0,2]
low=(g.Z-(gHead[2]-.012)); hair=smax(smax(hair,cut-.35*np.clip(low,0,1),.012),-low-.25*np.clip(-.06-cut,0,1),.012)
P['hair_g']=mesh(g,hair,2500)
jk=loft(g,[(.80,-.185,0,.128,.190),(.90,-.18,0,.126,.182),(1.02,-.172,0,.112,.160),(1.12,-.165,0,.106,.152),(1.26,-.158,0,.124,.180),(1.38,-.158,0,.130,.196),(1.46,-.165,0,.108,.186),(1.52,-.17,0,.075,.125),(1.565,-.172,0,.058,.072)],2.4)
jk=smin(jk,path(g,[gSL,gEL,Hand+V(-.045,-.055,-.03)],[.066,.052,.036],.03),.045)
jk=smin(jk,path(g,[gSR,gER,gHR+V(-.055,-.10,-.006)],[.066,.052,.036],.03),.045)
vent=np.maximum(np.abs(g.Y)-.018*np.clip((1.12-g.Z)/.25,0,1),g.X+.20); jk=smax(jk,-np.maximum(vent,g.Z-1.05),.008) # tail vent
# V opening for shirt front
vz=np.clip((g.Z-1.13)/.42,0,1.2); op=np.maximum(np.abs(g.Y+.0)-.085*vz,-(g.X+.155)); op=np.maximum(op,1.13-g.Z)
shirt=jk+.008; jk=smax(jk,-np.maximum(op,-(jk+.016)),.006)
P['suit']=mesh(g,jk,8500)
sh=np.maximum(shirt,np.maximum(np.abs(g.Y)-.10*vz-.008,-(g.X+.16))); sh=np.maximum(sh,1.12-g.Z)
col=np.maximum(cone(g,V(-.168,0,1.50),V(-.158,0,1.60),.074,.066),np.maximum(1.52-g.Z,(g.Z-1.595-.12*(-.16-g.X))))
cuffs=np.minimum(cone(g,Hand+V(-.055,-.07,-.036),Hand+V(-.036,-.044,-.025),.041,.039),cone(g,gHR+V(-.06,-.11,-.007),gHR+V(-.042,-.084,-.004),.041,.039))
P['shirt']=mesh(g,np.minimum(smin(sh,col,.01),cuffs),3000)
# lapels: satin bands either side of the V, a touch proud of the jacket
edge=.085*vz; band=np.maximum(np.abs(np.abs(g.Y)-edge-.024*np.clip(np.sin(np.clip((g.Z-1.13)/.40,0,1)*np.pi*.80),.05,1))-.026*np.clip(np.sin(np.clip((g.Z-1.13)/.40,0,1)*np.pi*.80),.05,1),-(g.X+.155))
lap=np.maximum(np.maximum(shirt-.014,-(shirt-.000)),np.maximum(band,np.maximum(1.14-g.Z,g.Z-1.53)))
bow=V(-.093,0,1.575); bw=np.minimum(ell(g,bow,V(.013,.012,.012)),np.minimum(ell(g,bow+V(0,.027,0),V(.011,.024,.018)),ell(g,bow+V(0,-.027,0),V(.011,.024,.018))))
btn=np.minimum.reduce([np.broadcast_to(ell(g,V(-.043,q*.052,z),V(.012,.0095,.0095)),g.n) for q in(-1,1) for z in(.985,1.065)]) if 0 else bw
P['satin']=mesh(g,np.minimum(lap,bw),3000)
# trousers: long step back on his left, weight on the right
tr=path(g,[V(-.18,.075,.93),V(-.27,.10,.50),V(-.43,.12,.085)],[.100,.071,.050],.04)
tr=smin(tr,path(g,[V(-.17,-.075,.93),V(-.085,-.085,.50),V(-.10,-.09,.07)],[.100,.071,.052],.04),.03); tr=smax(tr,.055-g.Z,.006)
P['trousers']=mesh(g,tr,3600)
def shoe(g,heel,toe,lift=0):
    d=toe-heel; s=smin(cone(g,heel,heel+d*.45,.036,.040),cone(g,heel+d*.45,toe,.040,.024),.02); return smax(s,.0-g.Z,.004)
s1=shoe(g,V(-.47,.12,.075),V(-.335,.135,.028)); s2=shoe(g,V(-.125,-.09,.036),V(.06,-.10,.028)); P['shoes']=mesh(g,np.minimum(s1,s2),1600)
# ---------------- bride ----------------
b=G((-.28,-.50,.85),(.60,.80,1.95))
h,at=head(b,bHead,bF,.93,False)
sk=smin(h,cone(b,V(.245,0,1.43),bHead+V(.012,.01,-.045),.045,.041),.03)
sk=smin(sk,loft(b,[(1.20,.20,0,.085,.108),(1.29,.212,0,.092,.125),(1.36,.232,0,.076,.140),(1.41,.243,0,.055,.115),(1.44,.248,0,.045,.06)],2.1),.02)
sk=smin(sk,path(b,[bSR,bER,Hand+V(.028,-.012,-.03)],[.047,.036,.023],.02),.035); sk=smin(sk,path(b,[bSL,bEL,bHL+V(.05,-.02,-.006)],[.047,.036,.023],.02),.035)
sk=np.minimum(sk,hand(b,Hand+V(.03,-.005,-.028),Hand+V(-.012,.035,.03),.022)); sk=np.minimum(sk,hand(b,bHL+V(.045,-.018,-.004),bHL+V(-.055,.035,.02),.022))
P['skin_b']=mesh(b,sk,7500)
hr=ell(b,at(-.022,0,.034),V(.098,.076,.090),bF); p0=at(.046,0,.038); cut=(b.X-p0[0])*bF[0,0]+(b.Y-p0[1])*bF[0,1]+(b.Z-p0[2])*bF[0,2]; p1=at(0,0,-.03); low=(b.X-p1[0])*bF[2,0]+(b.Y-p1[1])*bF[2,1]+(b.Z-p1[2])*bF[2,2]
hr=smax(smax(hr,cut-.45*np.clip(low,0,1),.012),-low-.5*np.clip(-.05-cut,0,1),.012); hr=smin(hr,ell(b,at(-.118,0,.012),V(.048,.056,.052),bF),.018); P['hair_b']=mesh(b,hr,3000)
bo=loft(b,[(.98,.175,0,.125,.150),(1.06,.172,0,.095,.118),(1.12,.175,0,.085,.106),(1.20,.190,0,.093,.116),(1.285,.204,0,.108,.134),(1.345,.222,0,.096,.146),(1.375,.232,0,.088,.150)],2.1)
for q in(-1,1): bo=smin(bo,ell(b,V(.125,q*.055,1.278),V(.046,.050,.050)),.04)
top=b.Z-(1.325+.035*np.cos((b.Y)/.15*np.pi)*-1*(b.X<.24)+.0*b.X); bo=smax(bo,b.Z-(1.33+.05*np.clip(np.abs(b.Y)/.13,0,1)**2),.008)
# off-the-shoulder drape
for S,E,q in((bSR,bER,1),(bSL,bEL,-1)):
    d=(E-S)/np.linalg.norm(E-S); bo=smin(bo,np.maximum(cone(b,S+d*.035,S+d*.115,.060,.055),0*b.X-1),.03)
P['bodice']=mesh(b,bo,5000)
# veil: a sheer sheet from the bun, lifted a little by the turn
nu,nv=40,60; u=np.linspace(-1,1,nu)[:,None]; w=np.linspace(0,1,nv)[None]; c0=at(-.128,0,.040)
wd=.040+.27*w**.85; ang=u*(.95-.25*w)
vx=c0[0]+.03*w**.5+.40*w**1.35+ wd*(np.cos(ang)-1)*.5+.016*w*np.sin(9*u+3*w); vy=c0[1]+wd*np.sin(ang)*1.15+.10*w**2; vz=c0[2]-.93*w**1.05-.03*u**2+.05*w**3*u
vv=np.stack([vx+np.zeros_like(u),vy+np.zeros_like(u*w),vz+np.zeros_like(u*w)],-1).reshape(-1,3); q=np.arange(nu*nv).reshape(nu,nv); a_,b_,c_,d_=q[:-1,:-1],q[1:,:-1],q[:-1,1:],q[1:,1:]
P['veil']=trimesh.Trimesh(vv,np.concatenate([np.stack([a_,b_,d_],-1).reshape(-1,3),np.stack([a_,d_,c_],-1).reshape(-1,3)]),process=False)
# necklace, earrings, hair pin: small pearls
pe=[]
for a in np.linspace(-1.15,1.15,19): pe.append(V(.243-.083*np.cos(a)*1.0,.088*np.sin(a),1.435-.050*np.cos(a)))
for q in(-1,1): pe.append(at(-.004,q*.084,-.062))
for a in np.linspace(-1.3,1.3,9): pe.append(at(-.075,.056*np.sin(a),.045+.030*np.cos(a)))
ps=[trimesh.creation.icosphere(1,.0068 if i<19 else .0095) for i in range(len(pe))]
for m,p in zip(ps,pe): m.apply_translation(p)
P['pearls']=trimesh.util.concatenate(ps)
# ---------------- skirt: a turning ball gown, folds wind round as it swings ----------------
nz,na=120,360; t=np.linspace(0,1,nz)[:,None]; a=np.linspace(0,2*np.pi,na,endpoint=False)[None]
z=1.085-(1.085-.028)*t**1.0; cx=.172+.175*t**1.5; cy=-.03*t**2
r=.098+.055*np.clip(t/.10,0,1)**.8*(1)+.47*t**1.15
ca=np.cos(a-.22); sh=1+t**1.2*(.26*np.clip(ca,0,1)**2-.30*np.clip(-ca,0,1)**1.5)      # train behind, flattened against him
sw=a+1.15*t**1.3
am=np.clip((t-.02)/.98,0,1)**1.15
fold=.5*np.abs(np.sin(6.5*sw+.6*np.sin(2*a+1)))**.8+.30*np.sin(9*sw+1.3*np.sin(3*a))+.16*np.sin(23*sw+t*3)+.10*np.sin(38*sw)
gather=.005*np.sin(44*a)*np.exp(-((t-.03)/.05)**2)
R=r*sh*(1+am*.135*(fold-.25))+gather
hem=.05*t**6*np.sin(5*a+.8)*(ca>-2)+.055*t**4*np.clip(np.cos(a+1.2),0,1)   # the hem lifts on the turning side
v=np.stack([cx+R*np.cos(a),cy+R*.95*np.sin(a),np.broadcast_to(z,R.shape)+hem],-1).reshape(-1,3)
v[:,2]=np.maximum(v[:,2],.006)
i=np.arange((nz-1)*na).reshape(nz-1,na); j=np.roll(i,-1,1); k=i+na; l=j+na
f=np.concatenate([np.stack([i,k,l],-1).reshape(-1,3),np.stack([i,l,j],-1).reshape(-1,3)])
m=trimesh.Trimesh(v,f,process=False); 
v2,f2=fs.simplify(m.vertices.astype(np.float32),m.faces,target_count=24000,agg=3); P['skirt']=trimesh.Trimesh(v2,f2)
# sash
a1=np.linspace(0,2*np.pi,96,endpoint=False); 
s=G((.02,-.2,1.03),(.34,.2,1.15),.004); w=loft(s,[(1.035,.173,0,.112,.136),(1.085,.172,0,.099,.121),(1.145,.177,0,.094,.114)],2.1); w=w-.003*np.sin((s.Z+.15*(s.Y))*330); P['sash']=mesh(s,w,2200,False)
tot=0
for k,m in P.items(): m.export(f'p_{k}.ply'); tot+=len(m.faces); print(k,len(m.faces),m.bounds.round(2).tolist())
print(tot)
