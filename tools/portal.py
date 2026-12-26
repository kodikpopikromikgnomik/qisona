"""Rebuild the architectural monogram with Blender 4.3 in background mode."""
import bpy as b, sys, random
from math import sin,cos,pi,radians
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
random.seed(14)
def paint(name,c,metal=0,rough=.32,emit=0):
 m=b.data.materials.new(name);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF').inputs
 p['Base Color'].default_value=(*c,1);p['Roughness'].default_value=rough;p['Metallic'].default_value=metal
 if emit:p['Emission Color'].default_value=(*c,1);p['Emission Strength'].default_value=emit
 return m
cer=paint('Porcelain',(.78,.8,.81),.28)
ti=paint('Anodised',(.37,.45,.53),.8,.24)
dark=paint('Midnight',(.015,.028,.052),.52,.19)
pane=paint('Glazing',(.042,.083,.125),.77,.12)
citrus=paint('Signal',(.53,.86,.009),.12,.28,.16)
light=paint('Track',(.99,.68,.37),0,.3,3)
g=b.data.objects.new('Q',None);s.collection.objects.link(g)
g.rotation_euler=(radians(-6),radians(-25),radians(11))
def mesh(v,f,m,d=0):
 geo=b.data.meshes.new(m.name);geo.from_pydata(v,[],f);geo.update()
 ob=b.data.objects.new(m.name,geo);s.collection.objects.link(ob);ob.parent=g;geo.materials.append(m)
 if d:
  bevel=ob.modifiers.new('Edges','BEVEL');bevel.width=d;bevel.segments=3;bevel.harden_normals=True
 return ob
def band(a,z,r,R,h,m,start=0,end=2*pi,n=256,d=.008):
 v=[];f=[]
 for i in range(n+1):
  t=start+i*(end-start)/n
  for x,y in [(r,z),(R,z),(R,z+h),(r,z+h)]:v.append((x*cos(t),x*sin(t),y))
  if i:
   for j in range(4):
    k=i*4+j;l=i*4+(j+1)%4;f.append((k-4,k,l,l-4))
 f.extend([(0,1,2,3),tuple(range(n*4+3,n*4-1,-1))])
 return mesh(v,f,m,d)
def box(x,y,z,w,l,h,t,m,d=.004):
 v=[((x+i*w/2)*cos(t)-(y+j*l/2)*sin(t),(x+i*w/2)*sin(t)+(y+j*l/2)*cos(t),z+k*h/2) for k in (-1,1) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 return mesh(v,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m,d)
for i in range(3):
 z=-1.38+i*.57
 band(0,z,1.58,3.35,.105,ti)
 band(0,z+.1,1.8,3.12,.47,pane)
 band(0,z+.43,1.71,3.19,.04,light)
 for j in range(112):
  t=2*pi*j/112
  box(2.46,0,z+.33,1.65,.041,.49,t,ti if j%4 else cer)
  if random.random()<.14:box(3.13,0,z+.31,.014,.15,.29,t,light,0)
band(0,.33,1.58,3.36,.14,cer)
band(0,.47,1.63,3.28,.19,dark)
band(0,.65,1.55,3.4,.15,ti)
band(0,.8,1.6,3.36,.1,dark)
band(0,.9,1.6,3.35,.04,citrus)
band(0,.94,1.59,3.36,.15,dark)
# Outer crown of folded titanium blades around a recessed inner drum
for j in range(184):
 t=2*pi*j/184
 box(2.995,0,1.25,.84,.042,.65,t,cer if j%46 else citrus,.009)
for i in range(12):
 t=2*pi*i/12
 band(0,1.07,1.54,2.52,.44,cer,t,t+pi/6-.005,32,.026)
 for r in [1.65,2.42]:
  box(r,0,1.51,.032,.032,.009,t+.052,ti)
band(0,1.08,2.53,2.556,.44,dark)
band(0,1.14,1.51,1.55,.09,light)
for j in range(144):box(1.63,0,.4,.19,.04,1.52,j*pi/72,ti)
t=-.97
box(3.48,0,1.62,4.06,1.07,.42,t,dark,.045)
box(3.48,0,1.97,4.1,1.08,.38,t,citrus,.045)
for j in range(10):box(4.8+.045*j,0,2.16,.012,.79,.005,t,dark,0)
for i in [-1,1]:box(3.43,.54*i,1.54,3.9,.03,.044,t,light)
def point(o,p):
 o.location=p;o.rotation_euler=(-Vector(p)).to_track_quat('-Z','Y').to_euler()
b.ops.object.camera_add();s.camera=b.context.object;point(s.camera,(0,-10,17));s.camera.data.type='ORTHO';s.camera.data.ortho_scale=9.4
for p,e,size,c in [((-6,1,8),870,5,(1,.96,.89)),((3,4,2),1050,4,(.68,.8,1)),((4,-6,1),210,4,(.84,.9,1))]:
 b.ops.object.light_add(type='AREA');o=b.context.object;point(o,p);o.data.energy=e;o.data.size=size;o.data.color=c
s.world=b.data.worlds.new('Studio');s.world.color=(.23,.26,.33)
s.render.engine='CYCLES';s.cycles.use_denoising=False;s.cycles.samples=38;s.cycles.max_bounces=4
s.render.film_transparent=True;s.render.resolution_x=s.render.resolution_y=int(sys.argv[-1]);s.render.resolution_percentage=100
s.render.filepath='/tmp/portal.png';s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
b.ops.render.render(write_still=True)
