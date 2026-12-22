"""Rebuild the workshop car surface with Blender 4.3: blender -b -t 2 -P tools/body.py"""
import bpy,json
from pathlib import Path
# Section heights at stations along the car, in metres (forward, half-width, bonnet, roof)
sections=[(-2.27,.72,.84,.96),(-2.15,.88,1.05,1.09),(-1.69,.99,1.08,1.13),(-.97,.99,1.05,1.57),(-.7,.98,1.05,1.64),(.18,.98,1.04,1.63),(.43,.98,1.03,1.56),(1.2,1.01,1.01,1.07),(1.92,.98,.93,.97),(2.24,.85,.82,.86),(2.29,.74,.72,.73)]
points=[]
faces=[]
for n,(z,w,h,r) in enumerate(sections):
    profile=[(0,r),(.69*w,r-.015),(.79*w,r-.06),(.92*w,h),(.99*w,h-.04),(w,h-.2),(.94*w,.34),(0,.31)]
    profile+=[(-x,y) for x,y in profile[-2:0:-1]]
    for j,(x,y) in enumerate(profile):
        points.append((x,y,z))
        if n:
            i=14*n+j
            k=14*n+(j+1)%14
            faces.append((i-14,i,k,k-14))
faces.extend((tuple(range(14)),tuple(reversed(range(len(points)-14,len(points))))))
mesh=bpy.data.meshes.new('Octavia study')
mesh.from_pydata(points,[],faces)
obj=bpy.data.objects.new('Shell',mesh)
bpy.context.scene.collection.objects.link(obj)
for i,f in enumerate(mesh.polygons):
    if i//14 in range(2,7) and (i%14 in [2,11] or (i//14 in [2,6] and i%14 in [0,1,12,13])):
        f.material_index=1
sub=obj.modifiers.new('Stamped edges','SUBSURF')
sub.levels=1
mesh=obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
mesh.calc_loop_triangles()
data=[[round(x,4) for v in mesh.vertices for x in v.co]]+[[v for tri in mesh.loop_triangles if tri.material_index==material for v in tri.vertices] for material in range(2)]
(Path(__file__).resolve().parents[1]/'assets/scene/car.js').write_text('export default '+json.dumps(data,separators=(',',':'))+';\n')
