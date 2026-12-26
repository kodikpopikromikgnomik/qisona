import * as T from '../assets/scene/three.module.min.js';

// The two rows form one model. Coordinates are also the flight and pin anchors.
export const sites = [
  [-21,4.7,8], [-21,6,-8], [-7,4.5,8], [21,6.8,8],
  [-7,12,-8], [7,5.3,8], [7,7,-8], [21,10,-8],
];
const ink=0x101a2d, dark=0x25354b, steel=0x71849A, stone=0xc5ced8,
  pearl=0xf3f1eb, lime=0xd4ec54, brass=0xd1a878, amber=0xffbd71, snow=0xffecd4;
const cube=new T.BoxGeometry(), round=new T.CylinderGeometry(.5,.5,1,44);
// Include the perimeter of the circular roof in the blueprint.
const uv=round.attributes.uv;
for(let i=90;i<uv.count;i++){
  const p=round.attributes.position;
  uv.setXY(i,.5,Math.hypot(p.getX(i),p.getZ(i))<.01?.5:0);
}
const cone=new T.CylinderGeometry(.05,.5,1,16), leaf=new T.IcosahedronGeometry(.5,0);
const {PI, sin, cos} = Math;

// Reveal the material under a dimension drawing. UV derivatives keep the linework
// one screen pixel wide as the camera tilts. No coincident meshes or material swap.
function reveal(material, exposure) {
  material.onBeforeCompile = shader => {
    shader.uniforms.reveal=exposure;
    shader.vertexShader = 'varying vec2 sheetUV;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nsheetUV = uv;');
    shader.fragmentShader = 'varying vec2 sheetUV; uniform float reveal;\n' + shader.fragmentShader.replace(
      '#include <opaque_fragment>', `
        vec2 coords=sheetUV;
        vec2 edge = min(coords,1.0-coords)/max(fwidth(coords),vec2(0.00001));
        if(length(coords)==0.0)edge=vec2(2.0);
        float interior = smoothstep(0.0,1.05,min(edge.x,edge.y));
        vec3 plan=mix(vec3(.018,.04,.08), vec3(.55,.70,.85),1.0-interior);
        outgoingLight=mix(plan,outgoingLight,reveal);
        #include <opaque_fragment>`);
  };
  return material;
}

export function build(scene, shell) {
  const exposure={value:0};
  const plaster=reveal(new T.MeshStandardMaterial({roughness:.72}),exposure);
  const metal=reveal(new T.MeshStandardMaterial({metalness:.43,roughness:.32}),exposure);
  const lit=reveal(new T.MeshBasicMaterial(),exposure);
  const batches=new Map(),tmp=new T.Object3D();
  // Light pools and contact shadows share one falloff map and two instanced batches.
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=96;
  const g=canvas.getContext('2d'),gradient=g.createRadialGradient(48,48,0,48,48,48);
  for(const [x,a] of [[0,1],[.14,.79],[.37,.39],[.7,.08],[1,0]])gradient.addColorStop(x,'rgba(255,255,255,'+a+')');
  g.fillStyle=gradient;
  g.fillRect(0,0,96,96);
  const map=new T.CanvasTexture(canvas),plane=new T.PlaneGeometry();
  const pool=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  const shade=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false});
  function light(x,y,z,w,h,color,angle=-PI/2){
    part(x,y,z,w,h,1,color,color?pool:shade,plane,0,angle);
  }
  let seed=456, ox=0,oz=0,group=scene;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  function part(x,y,z,w,h,d,c,mat=plaster,geom=cube,ry=0,rx=0,rz=0){
    const key=[geom.id,mat.id,group.id].join();
    if(!batches.has(key))batches.set(key,{geom,mat,group,list:[]});
    tmp.position.set(ox+x,y,oz+z);
    tmp.rotation.set(rx,ry,rz,'YXZ');
    tmp.scale.set(w,h,d);
    tmp.updateMatrix();
    batches.get(key).list.push([tmp.matrix.clone(),new T.Color(c)]);
  }
  const lamp=(x,y,z,w,h,d,c=amber)=>part(x,y,z,w,h,d,c,lit);
  const disc=(x,y,z,w,h,c,mat=plaster)=>part(x,y,z,w,h,w,c,mat,round);
  const place=i=>{ox=sites[i][0];oz=sites[i][2]};
  function tree(x,z,h,y=.12){
    part(x,y+.34*h,z,.045*h,.62*h,.045*h,0x443028);
    if(y<1)light(x,.19,z,h,h,0);
    for(let i=0;i<18;i++){
      const a=i*2.4,r=h*.25*rand(),s=.155*h*(1+rand());
      part(x+cos(a)*r,y+h*(.56+.4*rand()),z+sin(a)*r,s,s*1.25,s,
        [0x80966e,0x889c4e,0x475f49,0xa8ba73][i%4],plaster,leaf,a);
    }
  }
  // Seamless black plinth, measured setbacks, longitudinal boulevard and side roads.
  part(0,-.8,0,57.94,1.25,32.94,ink,metal);
  lamp(0,-.35,0,58,.045,33,0x677e91);
  part(0,-.11,0,58,.22,33,0x334354);
  for(let i=0;i<8;i++){
    place(i);
    part(0,.07,0,11.8,.14,11.8,steel);
    part(0,.156,0,11.65,.03,11.65,0x6a8299);
    for(let j=-5;j<=5;j++){
      part(j,.179,0,.018,.01,11.64,steel);
      part(0,.179,j,11.64,.01,.018,steel);
    }
    const s=i%2 ? 1 : -1;
    tree(-5.3,4.4,2.4+rand()*1.7);
    tree(5.2,-4.7,2.6+rand()*1.7);
    tree(5.2,-3,2.1+rand());
    light(0,.19,0,17,15,0);
    light(4.5,.20,s*5.45,4.7,4.7,0xffae59);
    light(4.5,3.29,s*6,1.17,1.17,0xffbc62,0);
    light(0,.2,3.3,12,4.55,0xee8f43);
    part(4.5,1.77,s*5.45,.072,3.2,.072,dark,metal);
    part(4.5,3.36,s*5.78,.09,.09,.8,dark,metal);
    lamp(4.5,3.29,s*6,.15,.08,.56,snow);
    for(const x of [-4.6,4.6])for(const z of [-5,5]){
      disc(x,.43,z,.14,.56,ink);
      disc(x,.64,z,.15,.08,amber,lit);
    }
  }
  ox=oz=0;
  for(let x=-28;x<=28;x+=2)part(x,.014,0,.8,.02,.065,pearl);
  for(let s of [-1,1]){
    part(0,.012,s*1.93,57,.02,.04,brass);
    part(0,.012,s*14.15,57,.02,.04,brass);
    for(let x of [-5,5])for(let n=0;n<6;n++){
      part(x,.02,s*(.36+n*.27),1,.02,.12,pearl);
    }
    for(let x=-14;x<=14;x+=14)for(let z=3;z<16;z++)part(x,.012,s*z,.04,.02,.45,pearl);
  }
  // Recessed windows with mullions, floor slabs, suspended strips and interior partitions.
  function floor(y,w,d,h,trim=stone){
    part(0,y+.12,0,w,.24,d,trim);
    part(0,y+h/2,0,w-2.6,h,d-2.6,dark,metal);
    for(let s of [-1,1]){
      const z=s*(d/2-.35), x=s*(w/2-.35);
      for(let j=-w/2+.5;j<=w/2-.5;j++){
        part(j,y+h/2,z,.085,h,.13,trim,metal);
        if(j<w/2-.5){
          const c=rand()<.52?0xd6985b:0x35495d;
          lamp(j+.5,y+h*.54,z-.82*s,.96,h*.82,.04,c);
          part(j+.45,y+.42,z-.42*s,.78,.46,.36,ink);
        }
      }
      for(let j=-d/2+.5;j<=d/2-.5;j++){
        part(x,y+h/2,j,.13,h,.085,trim,metal);
        if(j<d/2-.5)lamp(x-.82*s,y+h*.54,j+.5,.04,h*.82,.96,rand()<.36?brass:0x425973);
      }
      part(0,y+h-.28,z,w-.55,.09,.13,trim);
      lamp(0,y+h-.25,z-.47*s,w-1,.06,.12,snow);
      lamp(x-.47*s,y+h-.25,0,.12,.06,d-1,amber);
    }
  }
  function carShape(index){
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.BufferAttribute(shell[0],3));
    geometry.setIndex(shell[index]);
    geometry.computeVertexNormals();
    return geometry;
  }
  const body=carShape(1), windows=carShape(2);
  function coupe(x,z,paint,ry=0){
    const s=.62;
    part(x,0,z,s,s,s,paint,metal,body,ry);
    part(x,0,z,s,s,s,ink,metal,windows,ry);
    for(let side of [-1,1]){
      for(let a of [-.9,.9]){
        const b=side*.51;
        part(x+b*cos(ry)+a*sin(ry),.23,z+a*cos(ry)-b*sin(ry),.43,.2,.43,ink,plaster,round,ry,0,PI/2);
      }
      lamp(x+.4*side*cos(ry)+1.35*sin(ry),.42,z+1.35*cos(ry)-.4*side*sin(ry),.15,.1,.15,snow);
    }
  }
  // Ribbon glazing on the returns is most visible from the portrait viewpoint.
  function returns(x,y,z,height,count){
    for(const s of [-1,1]){
      const side=s*x;
      part(side,y,z,.11,height+.21,count+.3,ink);
      for(let i=0;i<count;i++){
        lamp(side+s*.065,y,z+i-(count-1)*.5,.04,height,.9,i%3===0?0x405272:0xd9a574);
        part(side+s*.16,y,z+i-(count-1)*.5+.47,.34,height+.26,.12,stone);
      }
      part(side+s*.21,y+height*.5,z,.45,.12,count+.4,pearl);
    }
  }
  // 01 — three-bay service hall with an asymmetric clerestory.
  place(0);
  part(0,2,-3.3,9.7,3.8,.3,steel);
  part(0,2.05,-2.97,9.4,2.9,.2,ink);
  for(let x of [-4.8,-1.6,1.6,4.8]){
    part(x,2,0,.26,3.8,7,stone);
    lamp(x,1.7,3.51,.1,2.7,.04,snow);
  }
  for(let x of [-3.2,0,3.2]){
    lamp(x,3.55,0,.17,.1,5.6,snow);
    part(x,3.2,3.2,2.95,.93,.12,steel);
    for(let i=0;i<5;i++)part(x,2.8+.18*i,3.29,2.95,.06,.1,dark);
    part(x,1,-1,.19,1.7,.32,lime);
  }
  part(0,3.88,0,10.3,.44,7.8,pearl);
  lamp(0,3.72,3.91,10,.08,.06,lime);
  for(let x of [-3,0,3]){
    part(x,4.22,0,1.96,.29,5.46,dark,metal);
    for(let j=-2;j<=2;j++)part(x,4.38,j,2,.07,.07,stone);
  }
  returns(4.95,2.24,0,1.52,6);
  coupe(-3.2,1.3,pearl);
  coupe(3.2,1,brass);
  // 02 — sawtooth terminal and loading dock.
  place(1);
  part(0,2,-1,9.7,3.9,5.8,steel);
  for(let j=-1;j<=1;j++){
    const x=3.24*j;
    part(x,4.66,-1,3.7,.22,6.34,pearl,plaster,cube,0,0,.47);
    lamp(x+1.51,4.64,-1,.12,1.7,5.96,amber);
    for(let i=-4;i<=2;i++)part(x+1.6,4.58,i,.09,1.8,.08,dark);
    part(x,2,1.98,2.8,3.6,.33,ink);
    for(let z=0;z<9;z++)part(x,.47+.35*z,2.2,2.6,.29,.12,dark);
    lamp(x,3.6,2.3,2.34,.09,.13,lime);
  }
  returns(4.88,2.59,-1,1.39,5);
  part(-2.2,1.22,3.7,4.2,1.54,1.67,stone);
  for(let x=-4;x<0;x+=.27)part(x,1.22,4.53,.1,1.49,.08,pearl);
  part(.97,1,3.7,1.64,1.48,1.6,lime);
  part(1.17,1.28,3.7,1.29,.62,1.65,dark);
  for(let x of [-3.72,-3,.96])part(x,.5,3.7,.7,1.78,.7,ink,plaster,round,0,PI/2);
  // 03 — lantern restaurant with timber canopy and planted terrace.
  place(2);
  floor(.2,8,6,3,brass);
  part(0,3.2,0,9,.25,7,0x673e2a);
  lamp(0,3.38,0,7.5,.27,5.5,amber);
  for(let j=-20;j<=20;j++)part(j*.24,3.65,0,.13,.24,7.78,brass);
  for(let x of [-3,-1,1,3]){
    disc(x,.7,4.6,1,.08,pearl);
    disc(x,.45,4.6,.12,.56,dark);
    disc(x,1.52,4.6,.045,1.69,steel);
    part(x,2.42,4.6,1.82,.38,1.82,snow,plaster,cone);
    for(let s of [-1,1])disc(x+.66*s,.42,4.6,.38,.49,brass);
  }
  for(let i=-3;i<=3;i++)disc(i,2.7,3.23,.32,.6,amber,lit);
  tree(-4.75,-.3,4.3);
  // 04 — cantilevered fashion gallery with a sculpture court.
  place(3);
  floor(.2,8,7,2.9);
  part(0,4.52,0,9.6,3,8.6,pearl);
  part(-.7,4.5,4.32,7.2,2.4,.08,dark);
  for(let j=0;j<20;j++)part(-4.28+.3*j,4.5,4.51,.1,2.53,.48,stone,metal,cube,.4);
  part(0,6.07,0,6,.12,5,steel);
  part(0,6.17,0,5.6,.12,4.6,dark,metal);
  for(let i=-2;i<=2;i++)part(i,6.23,0,.08,.06,4.6,pearl);
  returns(4.83,4.52,0,2.17,7);
  part(2.84,1.67,4.45,1,1,1,brass,metal,new T.TorusGeometry(1.4,.14,10,42),.52);
  // 05 — stacked garden offices with diagonal perimeter bracing.
  place(4);
  for(let j=0;j<5;j++){
    const y=.18+2.25*j;
    floor(y,9,7,2.25);
    for(let s of [-1,1])for(let x of [-3,0,3]){
      part(x,y+1.1,s*3.48,.14,3.65,.16,pearl,plaster,cube,0,0,(j%2?1:-1)*.92);
    }
  }
  part(0,11.5,0,9.4,.4,7.4,pearl);
  part(0,11.78,0,8.88,.18,6.88,0x607a56);
  part(0,12,-1,3.5,.89,2,dark,metal);
  for(let i=-3;i<=3;i++)tree(i,2.48,1+rand(),11.83);
  // 06 — circular counter and lenticular roof.
  place(5);
  disc(0,1.8,0,5.55,3.4,dark,metal);
  disc(0,1.87,0,5.62,2.2,amber,lit);
  for(let j=0;j<36;j++){
    const a=PI*j/18;
    part(3.24*sin(a),1.82,3.24*cos(a),.12,3.4,.27,brass,metal,cube,a);
  }
  disc(0,.57,0,7,.64,stone);
  disc(0,3.42,0,8,.29,pearl);
  disc(0,3.62,0,7.7,.14,lime,lit);
  disc(0,3.8,0,8,.27,steel);
  disc(0,4.06,0,5.74,.34,pearl);
  disc(0,4.28,0,4,.2,dark,metal);
  for(let j=0;j<12;j++){
    const a=PI*j/6;
    disc(4.4*sin(a),.53,4.4*cos(a),.64,.76,dark);
  }
  // 07 — a flower conservatory, staggered barrel vaults and palms.
  place(6);
  for(let j=-1;j<=1;j++){
    const x=3*j, h=j===0?5:3.72;
    for(let s of [-1,1]){
      lamp(x,h*.47,s*2.8,2.6,h*.82,.09,j===0?0xc78659:0xbb9c77);
      for(let i=-1;i<=1;i++)part(x+i*.96,h/2,s*3.23,.09,h,.1,dark);
    }
    for(let k=0;k<12;k++){
      const a=PI*((k+.5)/12-.5);
      part(x+1.5*sin(a),h+1.5*cos(a),0,.41,.13,6.64,k%3?steel:stone,metal,cube,0,0,-a);
      for(let z=-3;z<=3;z++)part(x+1.56*sin(a),h+1.56*cos(a),z,.43,.09,.09,pearl,plaster,cube,0,0,-a);
    }
    for(let i=-1;i<=1;i++)tree(x+i*.94,4.24,1.1+rand());
  }
  for(let s of [-1,1])for(let z=-3;z<=3;z++)part(s*4.5,1.9,z,.14,3.8,.15,dark);
  for(let s of [-1,1]){
    part(s*4.29,1.9,0,.06,3.4,6,0x555f4a,metal);
    lamp(s*4.34,2,0,.04,1.9,5.78,brass);
    for(let i=0;i<3;i++)part(0,1.2*i+.6,s*3.26,9.15,.095,.15,dark);
    for(let x of [-3,0,3])part(x,2.1,s*3.31,.16,4.16,.19,pearl);
  }
  for(let j=0;j<20;j++)tree(-4.2+j*.43,3.88,.5+.51*rand());
  // 08 — stepped, curved department store.
  place(7);
  for(let i=0;i<4;i++){
    const r=4.5-.42*i,y=.2+i*2.34;
    disc(0,y+1.1,0,2*r-.8,2.2,dark,metal);
    disc(0,y+1.14,0,2*r-.75,1.49,i%2?0xb68457:0xd9ae85,lit);
    disc(0,y+2.21,0,2*r+.35,.45,pearl);
    for(let j=0;j<34;j++){
      const a=j*PI/17;
      part(r*sin(a),y+1,r*cos(a),.17,2.1,.4,stone,plaster,cube,a);
    }
  }
  disc(0,9.69,0,4,.24,steel);
  disc(0,9.89,0,3,.18,ink);
  for(let i=0;i<8;i++){
    place(i);
    const y=[2.5,3.8,2.6,1.7,2.2,1.9,2.1,1.7][i];
    light(0,y,[3.95,2.33,3.53,3.71,3.65,3.44,3.51,4.7][i],10,5.6,0x894720,0);
  }
  // Sliding garage shutter follows the selected booking bay.
  const shutter=new T.Group();
  scene.add(shutter);
  group=shutter;
  place(0);
  part(0,1.47,3.2,2.93,2.46,.08,dark);
  for(let i=0;i<10;i++)part(0,.35+i*.24,3.27,2.91,.175,.1,steel);
  lamp(0,.24,3.28,2.82,.05,.09,amber);
  const traffic=[];
  ox=oz=0;
  for(let i=0;i<2;i++){
    group=new T.Group();
    scene.add(group);
    traffic.push(group);
    coupe(0,0,i?lime:pearl,i?-PI/2:PI/2);
  }
  for(const {geom,mat,group,list} of batches.values()){
    const mesh=new T.InstancedMesh(geom,mat,list.length);
    list.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)});
    mesh.castShadow=mat!==lit && group===scene && !mat.transparent;
    mesh.receiveShadow=mat!==lit;
    group.add(mesh);
  }
  return {exposure,traffic,pool,shade,shutter};
}
