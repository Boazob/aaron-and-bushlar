import bpy,numpy as np,math,warnings; warnings.filterwarnings('ignore')
from mathutils import Vector
from PIL import Image,ImageDraw,ImageFont
from scipy.ndimage import gaussian_filter as gf,distance_transform_edt as edt
def lin(h): return np.array([((int(h[i:i+2],16)/255)**2.2) for i in(0,2,4)])
CH,CO,MO,CP,IV,GO=[lin(x) for x in('2c1710','4a2a1c','86604a','e4c9a2','f6ecdc','c8984a')]
def start(w,h,samples=40,clear=True,view='AgX'):
    bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.samples=samples; S.cycles.use_denoising=True; S.render.resolution_x=w; S.render.resolution_y=h; S.render.film_transparent=clear; S.view_settings.view_transform=view
    W=bpy.data.worlds.new('w'); S.world=W; W.use_nodes=True; n=W.node_tree; bg=n.nodes['Background']; tc=n.nodes.new('ShaderNodeTexCoord'); sp=n.nodes.new('ShaderNodeSeparateXYZ'); r=n.nodes.new('ShaderNodeValToRGB'); n.links.new(tc.outputs['Generated'],sp.inputs[0]); n.links.new(sp.outputs['Y'],r.inputs[0]); n.links.new(r.outputs[0],bg.inputs[0])
    e=r.color_ramp.elements; e[0].position=0; e[0].color=(.05,.028,.016,1); e[1].position=1; e[1].color=(.9,.66,.42,1); x=e.new(.45); x.color=(.10,.055,.03,1); x=e.new(.62); x.color=(.75,.52,.32,1); bg.inputs[1].default_value=.55; return S
def cam(w,loc=(0,0,10),to=(0,0,0),ortho=True,lens=60):
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=loc
    if ortho: c.type='ORTHO'; c.ortho_scale=w
    else: c.lens=lens
    d=Vector(to)-Vector(loc); o.rotation_euler=(0,0,0) if ortho else d.to_track_quat('-Z','Y').to_euler(); bpy.context.scene.camera=o
def area(p,e,s,c=(1,.82,.6),to=(0,0,0)):
    d=bpy.data.lights.new('l','AREA'); d.energy=e; d.size=s; d.color=c; o=bpy.data.objects.new('l',d); o.location=p; o.rotation_euler=(Vector(to)-Vector(p)).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(o)
def mat(name,col=None,rough=.4,metal=0,attr=False,**k):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree; b=n.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if attr:
        a=n.nodes.new('ShaderNodeAttribute'); a.attribute_name='col'; n.links.new(a.outputs['Color'],b.inputs['Base Color'])
        q=n.nodes.new('ShaderNodeAttribute'); q.attribute_name='pbr'; s=n.nodes.new('ShaderNodeSeparateColor'); n.links.new(q.outputs['Color'],s.inputs[0]); n.links.new(s.outputs[0],b.inputs['Roughness']); n.links.new(s.outputs[1],b.inputs['Metallic'])
    else: b.inputs['Base Color'].default_value=(*col,1)
    for kk,v in k.items(): b.inputs[kk.replace('_',' ')].default_value=v
    return m
def grid(X,Y,Z,m,col=None,pbr=None,mask=None,name='g'):
    h,w=Z.shape; v=np.stack([X,Y,Z],-1).reshape(-1,3).astype(np.float32); i=np.arange(h*w).reshape(h,w); q=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1)
    if mask is not None: q=q[mask[:-1,:-1]&mask[1:,:-1]&mask[1:,1:]&mask[:-1,1:]]
    q=q.reshape(-1,4); me=bpy.data.meshes.new(name); me.vertices.add(len(v)); me.vertices.foreach_set('co',v.ravel()); me.loops.add(q.size); me.loops.foreach_set('vertex_index',q.ravel()); me.polygons.add(len(q)); me.polygons.foreach_set('loop_start',np.arange(0,q.size,4)); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth',np.ones(len(q),bool))
    for nm,a in(('col',col),('pbr',pbr)):
        if a is not None: at=me.attributes.new(nm,'FLOAT_COLOR','POINT'); at.data.foreach_set('color',np.concatenate([a.reshape(-1,3),np.ones((h*w,1))],1).astype(np.float32).ravel())
    me.materials.append(m); o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); return o
def xy(w,h,n):  # world w x h, n samples across; row 0 at the top reversed so normals face +Z
    nx=n; ny=int(n*h/w); x=np.linspace(-w/2,w/2,nx); y=np.linspace(h/2,-h/2,ny); return np.meshgrid(x,y)
def relief(w,h,n,Z,col,rough,metal,mask=None):
    X,Y=xy(w,h,n); return grid(X,Y,Z,mat('r',attr=True),col,np.stack([rough,metal,0*rough],-1),mask)
def out(f): bpy.context.scene.render.filepath=f; bpy.ops.render.render(write_still=True)
def noise(shape,s,seed): r=np.random.default_rng(seed); z=gf(r.standard_normal(shape),s,mode='wrap'); return z/z.std()
