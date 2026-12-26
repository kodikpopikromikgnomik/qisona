import * as T from '../assets/scene/three.module.min.js';
import {build} from '../assets/scene/model.js';
const V=(...a)=>new T.Vector3(...a);
const smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b);
export function create(box,pins,fail,shell){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.12,215);
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
 const canvas=renderer.domElement;
 const m=build(scene,shell), sky=scene.background, ink=new T.Color(0xf6efde);
 const grid=new T.GridHelper(100,50,0x9d674f,0x9c9b8e);
 grid.position.y=-.018;scene.add(grid);
 const model=new T.Group();
 for(const child of [...scene.children])if(!child.isLight&&child!==m.wet&&child!==grid)model.add(child);
 scene.add(model);
 const graphite=new T.MeshBasicMaterial({color:0x353d37,wireframe:true});
 const surfaces=[],lights=[];
 scene.traverse(o=>{
   if(o.isInstancedMesh)surfaces.push([o,o.material]);
   if(o.isPointLight)lights.push([o,o.intensity]);
 });
 const origin=m.truck.position.clone(), targets=[m.garage,m.truck,m.cafe];
 const anchors=[V(0,5.8,3),V(0,4,0),V(0,4.7,3)];
 let active=false,visible=false,raf=0,frameTime=0,quality=1,slow=0,loaded=false;
 let progress=0,focus=-1,flight=0,bay=0,drive=0,gate=0,alive=true,hold=0;
 const schedule=()=>{if(active&&visible&&alive&&!document.hidden&&!raf)raf=requestAnimationFrame(draw)};
 const resize=()=>{
   const w=box.clientWidth,h=box.clientHeight;
   if(!w||!h)return;
   camera.aspect=w/h;
   renderer.setPixelRatio(Math.min(1.45,devicePixelRatio,1100/w)*quality);
   renderer.setSize(w,h,false);camera.updateProjectionMatrix();schedule();
 };
 function draw(now){
   raf=0;if(!active||!visible||document.hidden||!alive)return;
   const dt=now-frameTime;frameTime=now;
   if(dt>70&&dt<12000&&++slow>=3){
     slow=0;if(quality>.62){quality*=.74;resize()}else hold=1;
   }
   const t=now*.001,p=progress,dusk=smooth(.19,.76,p),plan=p<.185;
   model.scale.y=.035+.965*smooth(.01,.65,p);
   grid.visible=p<.5;m.wet.visible=!plan;
   scene.background=plan?ink:sky;
   scene.fog.color.copy(ink).lerp(new T.Color(0x223b42),dusk);
   scene.fog.near=42+20*(1-dusk);scene.fog.far=91;
   for(const [o,mat] of surfaces){
     o.material=plan?graphite:mat;
     if(!plan&&mat.emissive)mat.emissive.copy(ink).multiplyScalar(.62*(1-dusk));
   }
   for(const [o,v] of lights)o.intensity=v*(.08+.92*dusk);
   for(const lamp of scene.children.filter(o=>o.isHemisphereLight))lamp.intensity=3.1-dusk*1.72;
   const x=(1-p)*11, z=Math.max(42,78/camera.aspect);
   const from=V(x,61-44*smooth(.02,1,p),z*(.52+.48*smooth(0,.95,p)));
   const look=V(0,1.4,-2);
   if(focus>=0){
     let dest=[V(-8,5.6,15),V(-8,7.5,7),V(8,4,15)][focus];
     from.lerp(dest,flight);look.lerp([V(-14,2.6,5),V(0,2,-10),V(13,2.2,5)][focus],flight);
   }
   camera.position.copy(from);camera.lookAt(look);camera.updateMatrixWorld();
   const travel=drive?3.4:1.55+1.5*Math.sin(t*.48);
   m.truck.position.copy(origin).add(V(-.867,0,.497).multiplyScalar(travel*dusk));
   m.wheels.forEach(({rim})=>rim.rotation.x=travel/.55);
   m.car.position.x=bay===3?3:-3;
   m.gates.forEach((g,i)=>g.position.y=(i===1&&bay!==3?-.63:0)+.72*(focus===0?flight:smooth(.35,.91,p)));
   m.pendant.intensity*=1+.04*Math.sin(t*.7);m.shade.position.x=Math.sin(t*.44)*2.5;
   m.steam.visible=false;m.sweep.visible=false;
   renderer.render(scene,camera);
   pins.forEach((el,i)=>{
     let v=targets[i].localToWorld(anchors[i].clone()).project(camera);
     el.style.left=Math.min(92,Math.max(8,50+50*v.x))+'%';
     el.style.top=Math.min(87,Math.max(12,48-50*v.y))+'%';
   });
   if(!loaded){box.append(canvas);loaded=true}
   box.classList.add('ready');
   if(p>.6&&!hold&&focus<0)schedule();
 }
 const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()});
 io.observe(box);
 new ResizeObserver(resize).observe(box);
 document.addEventListener('visibilitychange',schedule);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();alive=false;fail()});
 resize();
 return {
  update(p,on){progress=p;active=on&&p>.005;box.classList.toggle('ready',active&&loaded);if(!active)pins.forEach(el=>{el.style.left='';el.style.top=''});schedule()},
  focus(id,k){focus=id;flight=k;schedule()},
  state(n,route){bay=n;drive=route;schedule()}
 }
}
// Fixed glTF 2.0 layout of the two Blender shell primitives exported for Atlas.
export async function coupe(){
  const response=await fetch('edition/coupe.glb');
  if(!response.ok)throw Error('coupe.glb');
  const bytes=await response.arrayBuffer(), view=new DataView(bytes);
  const uint=offset=>view.getUint32(offset,true);
  if(uint(0)!==0x46546c67||uint(4)!==2||uint(8)!==bytes.byteLength||uint(16)!==0x4e4f534a)throw Error('GLB header');
  const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,uint(12))));
  const offset=28+uint(12);
  if(uint(offset-4)!==0x004e4942)throw Error('GLB binary');
  function array(id){
    const a=doc.accessors[id],v=doc.bufferViews[a.bufferView],at=offset+v.byteOffset;
    if(a.type==='VEC3'&&a.componentType===5126)return new Float32Array(bytes,at,a.count*3);
    if(a.type==='SCALAR'&&a.componentType===5123)return new Uint16Array(bytes,at,a.count);
    throw Error('GLB accessor');
  }
  const parts=doc.meshes[0].primitives;
  return [array(parts[0].attributes.POSITION),...parts.map(p=>Array.from(array(p.indices)))];
}
