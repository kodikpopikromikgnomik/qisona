import * as T from '../assets/scene/three.module.min.js';
import {build, sites} from './district.js';
const V=(...a)=>new T.Vector3(...a);
const {smoothstep,lerp,clamp}=T.MathUtils;
const {sin,cos,abs,PI}=Math;

export function create(box,pins,fail,shell){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(26,1,.25,480);
  const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
  const canvas=renderer.domElement;
  const {exposure,traffic,pool,shade,shutter}=build(scene,shell);
  scene.background=new T.Color(0x101a2d);
  scene.fog=new T.Fog(0x1a2c46,80,150);
  const sky=new T.HemisphereLight(0xaccdff,0xbca88e,1.35);
  const key=new T.DirectionalLight(0xf5f8ff,3.8);
  const rim=new T.DirectionalLight(0x84adff,.92);
  key.position.set(-25,22,18);
  rim.position.set(6,9,-18);
  key.castShadow=true;
  Object.assign(key.shadow.camera,{left:-36,right:36,top:36,bottom:-36,near:.5,far:90});
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.mapSize.setScalar(2048);
  key.shadow.normalBias=.028;
  key.shadow.bias=-.00015;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.needsUpdate=true;
  scene.add(sky,key,rim);
  const grid=new T.GridHelper(180,90,0x557191,0x354862);
  grid.position.y=.018;
  grid.material.transparent=true;
  scene.add(grid);
  const anchors=sites.map(([x,y,z])=>V(x,y+.35,z));
  const bounds=[];
  for(const s of [-1,1])for(const sign of [-1,1])bounds.push(V(26*s,0,13*sign));
  for(const [x,y,z] of sites)for(const s of [-1,1])for(const sign of [-1,1])bounds.push(V(x+s*4,y+1,z+4*sign));

  let active=false,visible=false,raf=0,loaded=false,alive=true;
  let progress=0,focus=-1,flight=0,drive=0,bay=0,angle=0,drag=null;
  let w=1,h=1,last=0,clock=0,slow=0,idle=false;
  const schedule=()=>{if(active&&visible&&alive&&!document.hidden&&!raf)raf=requestAnimationFrame(draw)};
  function resize(){
    if(!box.clientWidth||!box.clientHeight)return;
    w=box.clientWidth;h=box.clientHeight;
    // Maintain at least CSS resolution. Slow GPUs reduce idle animation, not sharpness.
    renderer.setPixelRatio(Math.max(1,Math.min(devicePixelRatio,2.5,Math.sqrt(4e6/(w*h)))));
    renderer.setSize(w,h,false);
    schedule();
  }
  function frame(){
    const a=w/h,portrait=a<.93;
    const k=smoothstep(progress,0,.98);
    const yaw=lerp((portrait?-PI/2:0)+k*(portrait?.138:.205)+angle,.27,flight);
    const tilt=lerp(lerp(1.55,portrait?.806:.47,k),.31,flight);
    const aim=V();
    if(focus>=0){
      const [x,y,z]=sites[focus];
      aim.set(x,y*.42,z).multiplyScalar(flight);
    }
    const distance=lerp(lerp(185,portrait?119:91,k),25,flight);
    camera.position.set(sin(yaw)*cos(tilt),sin(tilt),cos(yaw)*cos(tilt)).multiplyScalar(distance);
    camera.lookAt(0,0,0);
    camera.updateMatrixWorld();
    // Fit the silhouette on a unit-distance projection plane. Close views travel
    // towards the shopfront, so the adjacent facades move in parallax.
    let low=Infinity,high=-Infinity,left=Infinity,right=-Infinity;
    const u=V();
    for(const point of bounds){
      u.copy(point).applyMatrix4(camera.matrixWorldInverse);
      u.multiplyScalar(-1/u.z);
      low=Math.min(low,u.y);high=Math.max(high,u.y);
      left=Math.min(left,u.x);right=Math.max(right,u.x);
    }
    const centerY=(low+high)*.5*(1-flight),centerX=(left+right)*.5*(1-flight);
    const base=Math.max((high-low)*.545,(right-left)*.534/a);
    const size=lerp(base,Math.max(6.7,6.6/a)/distance,flight);
    camera.position.add(aim);
    camera.updateMatrixWorld();
    camera.fov=Math.atan(size)*360/PI;
    camera.aspect=a;
    camera.setViewOffset(w,h,centerX*w/(size*2*a),-centerY*h/(size*2),w,h);
    scene.fog.near=distance-6;
    scene.fog.far=distance+44;
    pins.forEach((pin,i)=>{
      u.copy(anchors[i]).project(camera);
      const x=clamp(w*(.5+.5*u.x),22,w-22);
      pin.style.left=x+'px';
      pin.style.setProperty('--shift',clamp(x,65,w-65)-x+'px');
      pin.style.top=clamp(h*(.5-.5*u.y)-14,23,h-23)+'px';
    });
  }
  function draw(now){
    raf=0;
    if(!active||!visible||document.hidden||!alive)return;
    const dt=now-last;
    if(idle&&dt>88)slow++;
    else if(dt<50&&slow)slow--;
    last=now;
    clock+=Math.min(dt,100)*.001;
    exposure.value=smoothstep(progress,.025,.78);
    shade.opacity=.87*exposure.value;
    pool.opacity=.79*smoothstep(progress,.38,.99);
    grid.material.opacity=.56*(1-exposure.value);
    grid.visible=grid.material.opacity>0;
    key.intensity=2.96-2.26*smoothstep(progress,.57,1);
    sky.intensity=1.38-.92*smoothstep(progress,.6,1);
    // Retract the slats into the housing without piercing the skylights.
    shutter.scale.y=1-(bay===3?0:.89)*exposure.value;
    shutter.position.y=2.7*(1-shutter.scale.y);
    traffic.forEach((car,i)=>{
      const s=i%2?-1:1;
      const x=(clock*[drive?4:2,2.45,3.55,3.12][i]+[59,72,86,60][i])%152-76;
      car.position.set(s*x,.025,s*(i>1?15.06:.99));
      car.scale.setScalar(clamp(76-abs(x),.001,1));
    });
    frame();
    renderer.render(scene,camera);
    if(!loaded){
      loaded=true;
      box.append(canvas);
      box.classList.add('ready');
    }
    idle=progress>.6&&slow<4&&focus<0;
    if(idle)schedule();
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,angle};
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag||!e.isPrimary)return;
    angle=clamp(drag.angle+(drag.x-e.clientX)/w,-.78,.53);
    schedule();
  });
  canvas.addEventListener('lostpointercapture',()=>drag=null);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();alive=false;fail()});
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()}).observe(box);
  new ResizeObserver(resize).observe(box);
  document.addEventListener('visibilitychange',schedule);
  resize();
  return {
    update(p,on){
      if(progress===p&&active===on)return;
      progress=p;
      active=on;
      box.classList.toggle('ready',active&&loaded);
      if(!active)pins.forEach(el=>{el.style.left='';el.style.top='';el.style.removeProperty('--shift')});
      schedule();
    },
    focus(id,k){focus=id;flight=k;schedule()},
    state(n,route){bay=n;drive=route;schedule()}
  };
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
