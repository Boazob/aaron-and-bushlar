import bpy
import trimesh,numpy as np,json,math,struct
from multiprocessing import Pool
from mathutils.bvhtree import BVHTree
from mathutils import Vector
N=['skin_g','hair_g','suit','shirt','satin','trousers','shoes','skin_b','hair_b','bodice','pearls','skirt','sash','veil']
M={k:trimesh.load(f'p_{k}.ply',process=False) for k in N}
V=[];F=[];o=0
for k in N:
    if k=='veil': continue
    V+=M[k].vertices.tolist(); F+=(M[k].faces+o).tolist(); o=len(V)
V+=[[-3,-3,0],[3,-3,0],[3,3,0],[-3,3,0]]; F.append([o,o+1,o+2]); F.append([o,o+2,o+3])
T=BVHTree.FromPolygons(V,F); rng=np.random.default_rng(1); D=rng.standard_normal((40,3)); D/=np.linalg.norm(D,axis=1)[:,None]
def ao(a):
    P,Q=a; r=[]
    for p,n in zip(P,Q):
        d=D*np.sign(D@n)[:,None]; w=d@n; b=Vector(p+n*.006); h=0
        for e,c in zip(d,w):
            x=T.ray_cast(b,Vector(e),.55)
            if x[0] is None: h+=c
            else: h+=c*min(1,(x[3]/.55))**1.0*.6
        r.append(h/w.sum())
    return r
if __name__=='__main__':
    lo=np.array([-.6,-.8,-.05]); span=2.0; blob=b''; meta=[]
    with Pool(4) as pool:
        for k in N:
            m=M[k]; p=np.asarray(m.vertices); n=np.asarray(m.vertex_normals); f=np.asarray(m.faces)
            j=[(p[i:i+600],n[i:i+600]) for i in range(0,len(p),600)]; a=np.concatenate(pool.map(ao,j)) if k!='veil' else np.ones(len(p))
            q=np.round((p-lo)/span*65535).clip(0,65535).astype('<u2'); nn=np.round(n*127).astype('i1'); aa=np.round(np.clip(a,0,1)*255).astype('u1')
            x=np.zeros((len(p),10),'u1'); x[:,:6]=q.view('u1').reshape(-1,6); x[:,6:9]=nn.view('u1'); x[:,9]=aa
            meta.append([k,len(p),len(f)]); blob+=x.tobytes()+f.astype('<u2').tobytes(); print(k,len(p),round(float(a.mean()),2))
    h=json.dumps(meta).encode(); h+=b' '*(-len(h)%4); blob=struct.pack('<I',len(h))+h+blob; open('dancers.bin','wb').write(blob); print(len(blob))
