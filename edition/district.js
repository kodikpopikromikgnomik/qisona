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
const spindle=new T.CylinderGeometry(.5,.5,1,10);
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
        // A fine dither and a restrained highlight along masonry joints.
        float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
        float edgeLight=1.0-interior;
        vec3 surface=outgoingLight*(.975+.05*grain+.077*edgeLight);
        outgoingLight=mix(plan,surface,reveal);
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
  const disc=(x,y,z,w,h,c,mat=plaster)=>part(x,y,z,w,h,w,c,mat,w<1?spindle:round);
  const place=i=>{ox=sites[i][0];oz=sites[i][2]};
  function tree(x,z,h,y=.12){
    part(x,y+.34*h,z,.045*h,.62*h,.045*h,0x443028);
    for(let i of [-1,1])part(x+i*h*.064,y+.51*h,z,.024*h,.34*h,.024*h,0x49332b,plaster,cube,0,0,-i*.47);
    if(y<1)light(x,.19,z,h,h,0);
    for(let i=0;i<(Math.abs(x+ox)>28||Math.abs(z+oz)>15?8:21);i++){
      const a=i*2.4,r=h*.25*rand(),s=.189*h*(1+rand());
      part(x+cos(a)*r,y+h*(.56+.4*rand()),z+sin(a)*r,s,s*1.24,s,
        [0x829e8a,0x739055,0x405e56,0x9bad6f][i%4],plaster,leaf,a);
    }
  }
  // Peripheral blocks are lower and cooler, keeping the eight venues legible
  // as the camera travels from the axial plan to a street-level perspective.
  part(0,-.11,0,240,.22,240,0x263c51,metal);
  for(let n=-5;n<=5;n++)for(const side of [-1,1]){
    const x=14*n+7,z=side*(21+rand());
    part(x,.06,z,11.8,.12,7.8,0x475971);
    part(x,.14,z,11.4,.11,7.4,0x24343f);
    for(let i=0;i<4;i++)tree(x-4.5+3*i,z-side*(2+rand()),2+rand()*1.8);
    for(let j=0;j<4;j++)part(x-4+j*2.7,.3,z-side*3.46,2.4,.22,.24,steel);
    light(x,.03,side*16.8,8,2.7,0xb78349);
    lamp(x-.12,2.62,side*17.53,.28,.18,.28,snow);
    light(x-.12,2.62,side*17.53,1.9,1.9,0xffbd71,0);
    part(x-.12,1.34,side*17.53,.09,2.63,.09,dark);
    if(Math.abs(x)>28){
      part(x,.09,side*8,11.8,.18,11.8,0x2f4556);
      part(x,.26,side*8,9.3,.24,9.3,0x37484e);
      for(let j=-1;j<2;j++)tree(x+j*3,side*8+rand(),2.9+rand()*2);
    }
  }
  for(const s of [-1,1]){
    for(let x=-78;x<77;x+=2.5){
      part(x,.01,s*15.76,1,.018,.062,stone);
      part(x,.011,s*16.05,1,.018,.042,steel);
    }
    for(let x=-78;x<78;x+=11){
      const z=29+rand()*1.5;
      const h=3+rand()*2.2;
      part(x,h*.5,s*z,9.5,h,7,0x243249);
      part(x,h+.1,s*z,9.6,.25,7.1,0x213651);
      for(let j=0;j<8;j++){
        lamp(x-3.85+j*1.1,h*.7,s*(z-3.52),.64,.72,.035,rand()<.26?0x7d6757:0x263346);
      }
    }
    for(let row=0;row<2;row++){
      for(let i=-9;i<=9;i++){
        const x=i*8.15+rand(),z=37+row*10;
        const h=4+rand()*(7+row*5);
        part(x,h/2,s*z,6.7,h,7,0x293952);
        part(x,h+.75,s*z,3,1.5,4,0x26354b);
        if(s<0)for(let l=1;l<h;l+=1.6)for(let k=-2;k<=2;k++){
          lamp(x+k*1.16,l,s*(z-3.52),.68,.46,.06,rand()<.21?0xae895f:0x354763);
        }
      }
    }
  }
  // Cross streets at the ends of the north–south mobile view.
  for(let n=-2;n<=2;n++)for(const s of [-1,1]){
    const x=45*s,z=n*8.15,h=2.65+Math.abs(n)*1.13;
    if(n===0)continue;
    part(x,h*.5,z,6.8,h,6.92,dark);
    part(x,h+.1,z,6.92,.17,7.04,0x354763);
    for(let i=0;i<5;i++){
      lamp(x-s*3.43,h-.95,z-2.44+i*1.22,.04,.62,.75,i%3===0?0xbd905b:0x435067);
    }
  }
  // Restrained painted markings, curb lighting and crosswalks.
  for(let x of [-27.8,-14,0,14,27.8]){
    for(let z=-68;z<=68;z+=2)if(Math.abs(z)>19)part(x,.014,z,.06,.02,.78,steel);
    for(let s of [-1,1])for(let n=0;n<6;n++){
      part(x+s*1.7,.025,s*(14.54+n*.54),1.2,.018,.23,stone);
    }
  }
  for(let i=0;i<8;i++){
    place(i);
    part(0,.07,0,11.8,.14,11.8,steel);
    part(0,.156,0,11.65,.03,11.65,0x596f86);
    for(let j=-5;j<=5;j++){
      part(j,.179,0,.018,.01,11.64,steel);
      part(0,.179,j,11.64,.01,.018,steel);
    }
    const s=i%2 ? 1 : -1;
    tree(-5.3,4.4,2.4+rand()*1.7);
    tree(5.2,-4.7,2.6+rand()*1.7);
    tree(5.2,-3,2.1+rand());
    light(0,.19,0,17,15,0);
    light(4.5,.20,s*5.45,5.5,5.5,0xffbc6d);
    light(4.5,.038,s*7.65,2.24,4.33,0x78472e);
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
  for(let x=-70;x<=70;x+=2)part(x,.014,0,.8,.02,.065,pearl);
  for(let s of [-1,1]){
    part(0,.012,s*1.93,150,.02,.04,brass);
    part(0,.012,s*14.15,150,.02,.04,brass);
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
          const c=rand()<.52?0xd89855:0x394659;
          lamp(j+.5,y+h*.54,z-.82*s,.96,h*.82,.04,c);
          part(j+.45,y+.42,z-.42*s,.78,.46,.36,ink);
        }
      }
      for(let j=-d/2+.5;j<=d/2-.5;j++){
        part(x,y+h/2,j,.13,h,.085,trim,metal);
        if(j<d/2-.5)lamp(x-.82*s,y+h*.54,j+.5,.04,h*.82,.96,rand()<.36?brass:0x425973);
      }
      for(let j=1;j<5;j++)part(0,y+h-.47-j*.07,z-.155*s,w-.77,.022,.14,dark,metal);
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
  part(0,4.52,0,9.6,3,8.6,stone);
  part(-.7,4.5,4.32,7.2,2.4,.08,dark);
  for(let j=0;j<20;j++)part(-4.28+.3*j,4.5,4.51,.1,2.53,.48,stone,metal,cube,.4);
  part(0,6.07,0,6,.12,5,steel);
  part(0,6.17,0,5.6,.12,4.6,0x35486b,metal);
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
  disc(0,1.87,0,5.62,2.2,0xc98558,lit);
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
  // 07 — a flower conservatory, staggered barrel vaults and glazed gables.
  const clerestory=new T.CircleGeometry(1.47,24,0,PI);
  place(6);
  for(let j=-1;j<=1;j++){
    const x=3*j, h=j===0?5:3.72;
    for(let s of [-1,1]){
      lamp(x,h*.47,s*2.8,2.6,h*.82,.09,j===0?0xc78659:0xa97d59);
      part(x,h,3.088*s,1,1,1,0x9b6848,lit,clerestory,s<0?PI:0);
      lamp(x,h*.932,s*2.8,2.64,.15*h,.09,0x9b6848);
      part(x,h,3.2*s,2.95,.13,.16,dark);
      for(let i=-1;i<=1;i++){
        const a=i*.96;
        const top=h+Math.sqrt(1.47**2-a*a);
        part(x+a,top*.5,s*3.23,.09,top,.1,dark);
      }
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
    disc(0,y+1.14,0,2*r-.75,1.49,i%2?0x91634c:0xd4a379,lit);
    disc(0,y+1.62,0,2*r-.64,.065,ink);
    disc(0,y+.61,0,2*r-.64,.076,ink);
    disc(0,y+2.21,0,2*r+.35,.45,pearl);
    for(let j=0;j<17;j++){
      const a=j*PI/8.5;
      if(rand()<.4)part((r-.31)*sin(a),y+1.15,(r-.31)*cos(a),.5,1.47,.12,dark,metal,cube,a);
    }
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
    light(0,y,[3.95,2.33,3.53,3.71,3.65,3.44,3.51,4.7][i],10,5.6,0xb36531,0);
  }
  // Pedestrians, shop mannequins and station staff share proportions with the cars.
  const bodyMat=0x304057;
  const limb=new T.CylinderGeometry(.42,.52,1,7);
  const ball=new T.IcosahedronGeometry(.5,1);
  function person(x,z,a,c=bodyMat,y=.18){
    const skin=rand()<.5?0xcc986e:0xf3c49d;
    const h=.94+rand()*.16;
    const joint=(px,py,pz,w,t,d,color,shape=limb,rx=0,rz=0)=>
      part(x+(px*cos(a)+pz*sin(a))*h,y+py*h,z+(pz*cos(a)-px*sin(a))*h,w*h,t*h,d*h,color,plaster,shape,a,rx,rz);
    joint(0,.64,0,.316,.428,.21,c,limb,-.11);
    joint(0,.967,.044,.175,.21,.18,skin,ball);
    joint(0,1.025,.021,.187,.134,.188,ink,ball);
    for(const s of [-1,1]){
      joint(.076*s,.257,s*.052,.102,.492,.114,ink,limb,-.24*s);
      joint(.076*s,.039,s*.113+.043,.095,.075,.183,0x151d27);
      joint(.177*s,.618,-s*.032,.079,.394,.087,c,limb,.255*s,-.073*s);
      joint(.191*s,.405,-s*.085,.084,.085,.077,skin,ball);
    }
    light(x,y+.025,z,.92,.66,0);
  }
  // Station gantry, service tools, parking markings and a technician.
  place(0);
  for(const s of [-1,1]){
    part(1.04*s,1.18,1,.17,2.1,.19,steel);
    part(.88*s,.66,1,.58,.12,1.84,brass);
    part(3.21*s,.185,4.6,2.48,.018,.062,pearl);
    part(4.44*s,.185,4.04,.061,.018,1.2,pearl);
    for(let i=0;i<5;i++)part(3.17*s+i*.27-.54,.192,5.08,.14,.015,.42,brass,plaster,cube,-.46);
  }
  lamp(0,2.19,1,2.2,.083,.15,snow);
  part(-.7,1.01,-2.14,1.6,1.94,.37,dark);
  lamp(-.7,1.41,-1.92,1.2,.44,.03,0xabc4de);
  person(-1.85,4.05,.86,0x2a4664);
  person(.45,3.8,-1.4,lime);
  // Field of ribbed aluminium roofs catches the rim light along each ridge.
  place(1);
  for(let j=-1;j<=1;j++){
    for(let i=0;i<13;i++)part(3.24*j,4.78,i*.5-4,3.64,.065,.044,steel,metal,cube,0,0,.47);
    part(3.24*j,3.41,2.51,2.97,.11,.86,steel);
    part(3.24*j,3.24,2.76,.66,.28,.05,dark);
  }
  for(const x of [-3.72,-3,.96]){
    part(x,.51,4.608,.4,.06,.4,steel,metal,round,0,PI/2);
    part(x,.51,4.648,.19,.05,.19,ink,metal,round,0,PI/2);
  }
  for(let j=0;j<4;j++){
    const x=3+(j%2)*.82, z=3.56;
    part(x,.5+.68*Math.floor(j/2),z,.73,.65,.76,0x8c6444);
    part(x,.5+.68*Math.floor(j/2),z+.39,.078,.63,.03,brass);
  }
  person(1.97,4.74,2.57,brass);
  person(2.84,4.87,-1.7,steel);
  // Low wall planters, a bar, menu stand and pinpoints on a catenary.
  place(2);
  part(0,.56,2,7,.21,.6,brass);
  for(const s of [-1,1]){
    part(s*4.68,.46,0,.74,.58,5.97,0x835738);
    for(let i=-3;i<=3;i++)tree(s*4.68,i*.87,.64+rand()*.44,.65);
    part(s*4.04,1.93,5.37,.076,3.5,.076,dark);
    part(s*4.3,.91,4,.65,1.28,.13,dark);
    for(let i=0;i<7;i++)part(s*4.3,1.39-i*.11,4.08,.28+rand()*.22,.025,.02,pearl);
  }
  for(let i=-10;i<=10;i++){
    const x=i*.4,y=3.16+.031*x*x;
    part(x,y,5.37,.42,.025,.023,ink,metal,cube,0,0,.062*x);
    lamp(x,y-.05,5.37,.082,.107,.079,snow);
    light(x,y-.05,5.37,.63,.63,0xe68c47,0);
  }
  person(-4.23,5.62,1,pearl);
  person(3.4,5.54,-1,0x8d3c28);
  person(-3.45,3.54,.4,stone);
  // Editorial showroom. A long display rail under the cantilever and plinths.
  place(3);
  for(let i=0;i<3;i++){
    const x=-2.41+i*1.35;
    part(x,.39,3.48,1.13,.49,.79,stone);
    person(x,3.56,i*.22-.15,[pearl,ink,brass][i],.65);
    lamp(x,2.56,3.74,1.14,.063,.044,snow);
  }
  part(2.84,.23,4.45,3.2,.14,1.9,steel);
  person(.24,4.98,2.6,0xc0ad87);
  person(1.19,5.04,-2.47,ink);
  for(let i=0;i<23;i++){
    part(i*.41-4.5,4.54,4.314,.018,2.87,.024,steel);
  }
  // Office roof garden, planted terraces, recessed desks and seating.
  place(4);
  for(const s of [-1,1]){
    part(s*4.37,12.37,0,.07,.07,6.65,stone);
    part(0,12.37,s*3.3,8.74,.07,.07,stone);
    for(let x=-4;x<=4;x++)part(x,12.04,s*3.3,.04,.62,.04,steel);
    for(let z=-3;z<=3;z++)part(s*4.37,12.04,z,.04,.62,.04,steel);
    part(s*2.7,12.08,-1.03,1.42,.51,2.68,0x5d748b);
    for(let j=0;j<2;j++)disc(s*2.7,12.38,j*1.26-1.6,1.05,.17,dark);
  }
  for(let i=0;i<5;i++){
    const y=.18+2.25*i;
    for(let j=0;j<3;j++){
      const x=2.84*(j-1);
      part(x,y+.73,2.79,1.86,.11,.44,0x675948);
      part(x,y+1.01,2.76,.53,.32,.067,ink);
      lamp(x,y+1.05,2.8,.46,.217,.024,i%2?0x71849a:0xa9d0df);
    }
  }
  person(-2.39,4.41,1.5,pearl);
  person(-1.62,4.41,-1.5,ink);
  // Kiosk bar, cash desk, stools and a canopy oculus.
  place(5);
  for(let i=0;i<12;i++){
    const a=PI*i/6;
    disc(4.4*sin(a),.95,4.4*cos(a),.68,.09,brass);
    part(1.48*sin(a),4.4,1.48*cos(a),.041,.17,.94,steel,metal,cube,a);
  }
  for(const s of [-1,1]){
    part(s*.69,1.41,3.17,.54,.79,.19,ink);
    lamp(s*.69,1.47,3.282,.433,.56,.035,0x9caec2);
  }
  person(.7,3.84,PI,0x6f586a);
  person(1.3,4.87,PI,pearl);
  person(1.74,5.42,2.6,steel);
  // Flower buckets and suspended baskets inside the greenhouse.
  place(6);
  for(let i=0;i<7;i++){
    const x=i*1.32-3.96;
    part(x,1.5,2.99,.58,1.01,.36,dark);
    part(x,1.89,3.01,.67,.21,.46,stone);
    for(let j=0;j<7;j++){
      part(x+rand()*.48-.24,2+rand()*.44,3.11,.2,.24,.21,[0xcc7164,brass,0x426b4c][j%3],plaster,leaf,j);
    }
  }
  person(1.78,4.86,-1,0xb05235);
  person(-1.82,4.79,.15,pearl);
  // Perimeter entrance, awning, display racks and central lantern on the shop.
  place(7);
  part(0,1.12,4.19,1.85,1.98,.28,ink);
  part(0,2.23,4.45,3,.15,1.45,brass);
  lamp(0,2.12,4.94,2.89,.063,.11,snow);
  for(const s of [-1,1]){
    part(s*.44,1.12,4.35,.76,1.68,.089,0x815e47);
    lamp(s*.11,1.12,4.42,.026,.55,.036,amber);
  }
  for(let i=0;i<20;i++){
    const a=i*PI/10;
    part(1.68*sin(a),10.02,1.68*cos(a),.055,.33,.79,stone,metal,cube,a);
  }
  disc(0,10.06,0,2.46,.27,brass,lit);
  disc(0,10.2,0,2.21,.071,dark,metal);
  person(-1.25,4.98,-1,pearl);
  person(-2.08,4.97,1.77,steel);
  // Light-catching curbs, interrupted cycle lane and reflections along the avenue.
  ox=oz=0;
  for(let s of [-1,1]){
    for(let x=-44;x<46;x+=1.2){
      if(Math.abs(x%14)>1&&Math.abs(x%14)<13){
        part(x,.032,14.18*s,1.08,.054,.15,rand()<.67?steel:dark);
      }
    }
    for(let x=-40;x<41;x+=7){
      for(let i=0;i<2;i++)part(x+i*.62,.018,s*16.72,.44,.022,.085,stone);
      const z=15.76*s;
      light(x,.041,z,8,2.1,0x354968);
      for(let k=0;k<14;k++)part(x+rand()*5-2.5,.036,z+rand()*2.2-1.1,.35+rand()*.77,.011,.033,rand()<.7?0x263953:0x444154,lit);
    }
    for(let x=-21;x<=21;x+=14){
      light(x,.044,s*15.3,1.38,4,0x965b40);
      for(let k=0;k<17;k++)
        part(x+rand()*.7-.35,.048,s*(14.3+rand()*2.91),.067+rand()*.36,.012,.014,rand()<.3?0x886553:0x453e43,lit);
      for(let i=0;i<2;i++){
        const px=x+3.46+i*1.1;
        light(px,.041,s*15.7,1.89,3.8,0x2a466b);
        part(px,.296,s*17.27,.125,.64,.125,dark);
        lamp(px,.59,s*17.27,.132,.11,.132,snow);
      }
      tree(x-2.2,s*19.79,3.64+rand()*1.4);
      tree(x+4.4,s*20.55,2.85+rand()*1.54);
    }
  }
  // Wayfinding totems and human-scaled street furniture at each corner.
  for(let i=0;i<8;i++){
    place(i);
    const x=i%2?-4.92:4.92;
    part(x,1.04,3.29,.49,1.8,.17,dark,metal);
    lamp(x,1.28,3.39,.38,.96,.04,0xffdca2);
    for(let j=0;j<4;j++)part(x,1.49-j*.12,3.415,.28,.052,.025,ink);
    light(x,.211,3.41,1.84,2.69,0xb47c48);
    const z=-4.97;
    for(let j=0;j<4;j++)part(-1.85,.56,z+j*.11,2.31,.085,.084,brass);
    for(let k=0;k<7;k++)part(-2.87+k*.33,.56,z-.08,.067,.77,.07,steel);
    part(-1.85,.89,z-.08,2.31,.12,.1,brass);
  }
  // Linear office lamps and outdoor planting boxes break up the glazing.
  place(4);
  for(let y of [2.41,6.91]){
    part(0,y+.11,3.54,8.94,.39,.61,steel);
    lamp(0,y-.09,3.76,8.74,.064,.09,0xffdfa1);
    for(let j=0;j<45;j++){
      part(-4.2+j*.19,y+.44,3.56,.35,rand()*.44+.21,.38,j%2?0x738950:0x4c755a,plaster,leaf,j);
    }
  }
  // A glass and metal ridge breaks the span of the pergola.
  place(2);
  part(0,3.78,0,2.84,.12,6.32,0x594337);
  for(let i=0;i<5;i++){
    const z=i*1.23-2.46;
    part(0,3.86,z,2.62,.11,1.13,0x825c40,metal);
    lamp(0,3.94,z,2.31,.031,.89,rand()<.5?0x94613c:0xbe824d);
  }
  for(const s of [-1,1]){
    part(s*1.34,3.89,0,.1,.17,6.3,brass);
    light(s*3,.22,4.8,3.9,1.84,0xd3874e);
  }
  // Display lighting inside the barrel vaults.
  place(6);
  for(const x of [-3,0,3]){
    for(let k=0;k<12;k++){
      const a=PI*((k+.5)/12-.5);
      const h=x===0?5:3.72;
      part(x+1.39*sin(a),h+1.39*cos(a),3.12,.39,.048,.045,0xffd49a,lit,cube,0,0,-a);
    }
  }
  // Inset roof lights above the boutique.
  place(3);
  for(let i=-1;i<=1;i++)part(0,6.239,i*1.32,5.55,.09,.08,steel,metal);
  for(let i=-2;i<=2;i++){
    for(let j=-1;j<=1;j++){
      part(i,6.237,j*1.36,.836,.035,1.12,[0x304966,0x405e7a,0x67829b][(i+j+3)%3],metal);
    }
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
  for(let i=0;i<4;i++){
    group=new T.Group();
    scene.add(group);
    traffic.push(group);
    const s=i%2?-1:1;
    coupe(0,0,[pearl,lime,0x7c90ab,0x905043][i],s*PI/2);
    light(0,.024,0,4.8,2.22,0);
    light(s*2.7,.029,0,5.95,1.53,0xffd797);
    light(-s*1.58,.024,0,1.91,1.29,0xfe5624);
    for(const z of [-.4,.4]){
      lamp(-s*1.33,.429,z,.08,.113,.23,0xff5d33);
      light(-s*1.42,.451,z,.48,.48,0xe6421e,0);
    }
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
