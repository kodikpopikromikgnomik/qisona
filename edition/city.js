import * as T from '../assets/scene/three.module.min.js';
import {build, sites} from './district.js';
const V=(...a)=>new T.Vector3(...a);
const {smoothstep,lerp,clamp}=T.MathUtils;
const {sin,cos,abs,PI}=Math;

export function create(box,pins,fail,shell){
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,220);
  const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
  const canvas=renderer.domElement;
  const {exposure,traffic,pool,shade,shutter}=build(scene,shell);
  scene.background=new T.Color(0x101a2d);
  const sky=new T.HemisphereLight(0x9dbcff,0xd1a878,1.35);
  const key=new T.DirectionalLight(0xffeddb,3.8);
  const rim=new T.DirectionalLight(0x84b9ff,1.26);
  key.position.set(-23,32,14);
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
  grid.position.y=-1.52;
  grid.material.transparent=true;
  scene.add(grid);
  const anchors=sites.map(([x,y,z])=>V(x,y+.35,z));
  const bounds=[];
  for(const s of [-1,1])for(const sign of [-1,1])bounds.push(V(29*s,-1.5,16.5*sign));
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
    const yaw=lerp((portrait?-PI/2:0)+k*(portrait?.11:.32)+angle,.38,flight);
    const tilt=lerp(lerp(1.55,portrait?1.06:.57,k),.41,flight);
    const aim=V();
    if(focus>=0){
      const [x,y,z]=sites[focus];
      aim.set(x,y*.46,z).multiplyScalar(flight);
    }
    camera.position.set(sin(yaw)*cos(tilt),sin(tilt),cos(yaw)*cos(tilt)).multiplyScalar(110);
    camera.lookAt(0,0,0);
    camera.updateMatrixWorld();
    // Fit the projected silhouette, including the roofs on both sides of the avenue.
    let low=Infinity,high=-Infinity,half=0;
    const u=V();
    for(const point of bounds){
      u.copy(point).applyMatrix4(camera.matrixWorldInverse);
      low=Math.min(low,u.y);high=Math.max(high,u.y);half=Math.max(half,abs(u.x));
    }
    const offset=(low+high)*.5*(1-flight);
    const base=Math.max((high-low)*.56,half*1.04/a);
    const size=lerp(base,Math.max(7.5,7/a),flight);
    Object.assign(camera,{top:offset+size,bottom:offset-size,left:-size*a,right:size*a});
    camera.position.add(aim);
    camera.updateMatrixWorld();
    camera.updateProjectionMatrix();
    pins.forEach((pin,i)=>{
      u.copy(anchors[i]).project(camera);
      pin.style.left=clamp(w*(.5+.5*u.x),22,w-22)+'px';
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
    pool.opacity=.57*smoothstep(progress,.38,.99);
    grid.material.opacity=.56-.4*exposure.value;
    key.intensity=4.2-2.85*smoothstep(progress,.57,1);
    sky.intensity=1.6-.9*smoothstep(progress,.6,1);
    // Retract the slats into the housing without piercing the skylights.
    shutter.scale.y=1-(bay===3?0:.89)*exposure.value;
    shutter.position.y=2.7*(1-shutter.scale.y);
    traffic.forEach((car,i)=>{
      const s=i?-1:1;
      const x=(clock*(i?2.45:drive?4:2)+i*21+10)%60-30;
      car.position.set(s*x,.025,s*.99);
      car.scale.setScalar(clamp(28-abs(x),.001,1));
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
      if(!active)pins.forEach(el=>{el.style.left='';el.style.top=''});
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
