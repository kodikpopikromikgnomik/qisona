
import * as T from './three.module.min.js';
import { RoundedBoxGeometry } from './RoundedBoxGeometry.js';
import { Reflector } from './Reflector.js';
const pi = Math.PI;
export function build(scene,shell) {
  let seed = 938;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const cube = new T.BoxGeometry(),
    cylinder = new T.CylinderGeometry(0.5, 0.5, 1, 24);
  const dark = 0x141923,
    steel = 0x465263,
    black = 0x080a10,
    red = 0xe42912,
    ice = 0xd6f3ff,
    warm = 0xffbc69;
  function put(parent, obj, x, y, z, a = 0) {
    parent.add(obj);
    obj.position.set(x, y, z);
    obj.rotation.y = a;
    return obj;
  }
  function group(...args) {
    return put(args.shift(), new T.Group(), ...args);
  }
  const batches = new Map(),
    tmp = new T.Object3D();
  function part(g, x, y, z, w, h, d, c, a = 0, kind = 'solid', geom = cube, rx = 0, rz = 0) {
    if (!batches.has(g)) batches.set(g, new Map());
    let items = batches.get(g),
      key = geom.id + kind;
    if (!items.has(key)) items.set(key, { geom, kind, list: [] });
    tmp.position.set(x, y, z);
    tmp.rotation.set(rx, a, rz, 'YXZ');
    tmp.scale.set(w, h, d);
    tmp.updateMatrix();
    items.get(key).list.push([tmp.matrix.clone(), new T.Color(c)]);
  }
  const lit = (g, x, y, z, w, h, d, c, a = 0) => part(g, x, y, z, w, h, d, c, a, 'lit');
  const round = (g, x, y, z, w, h, d, c, r = 0.1) =>
    part(g, x, y, z, 1, 1, 1, c, 0, 'metal', new RoundedBoxGeometry(w, h, d, 2, r));
  const cyl = (g, x, y, z, r, h, c, ax = 0) =>
    part(g, x, y, z, r, h, r, c, 0, 'solid', cylinder, 0, ax);
  function texture(w, h, draw) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    draw(canvas.getContext('2d'), w, h);
    const t = new T.CanvasTexture(canvas);
    t.colorSpace = T.SRGBColorSpace;
    return t;
  }
  function sign(g, x, y, z, w, h, title, color = '#fff', font = 'bold') {
    let map = texture(768, 128, (ctx, W, H) => {
      ctx.font = font + ' 106px Arial';
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.translate(W / 2, 104);
      ctx.scale(720 / ctx.measureText(title).width, 1);
      ctx.fillText(title, 0, 0);
    });
    map.anisotropy = 8;
    return put(
      g,
      new T.Mesh(
        new T.PlaneGeometry(w, h),
        new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
      ),
      x,
      y,
      z,
    );
  }
  let flare = texture(128, 128, (c) => {
    let grad = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    [1, 0.52, 0.21, 0.08, 0.03, 0].forEach((a, i) =>
      grad.addColorStop([0, 0.045, 0.15, 0.33, 0.6, 1][i], 'rgba(255,255,255,' + a + ')'),
    );
    c.fillStyle = grad;
    c.fillRect(0, 0, 128, 128);
  });
  function glow(g, x, y, z, w, h, c, o = 0.7, floor = false) {
    let props = {
      map: flare,
      color: c,
      depthWrite: false,
      transparent: true,
      opacity: o,
      blending: c ? T.AdditiveBlending : T.NormalBlending,
    };
    let m = put(
      g,
      floor
        ? new T.Mesh(new T.PlaneGeometry(), new T.MeshBasicMaterial(props))
        : new T.Sprite(new T.SpriteMaterial(props)),
      x,
      y,
      z,
    );
    if (floor) m.rotation.x = -pi / 2;
    m.scale.set(w, h, 1);
    return m;
  }
  const pool = (g, x, z, w, h, c = 0, o = 1) => glow(g, x, 0.033, z, w, h, c, o, true);
  scene.background = texture(8, 512, (c, w, h) => {
    let l = c.createLinearGradient(0, 0, 0, h);
    l.addColorStop(0, '#0c1421');
    l.addColorStop(0.38, '#486580');
    l.addColorStop(1, '#101215');
    c.fillStyle = l;
    c.fillRect(0, 0, w, h);
  });
  scene.fog = new T.Fog(0x244043, 45, 106);
  scene.add(new T.HemisphereLight(0xc3deff, 0x64473b, 1.35));
  put(scene, new T.DirectionalLight(0xbcdcff, 2.1), -10, 18, -9);
  let noise = texture(512, 512, (c) => {
    for (let i = 0; i < 512 * 512; i++) {
      let a = rand() * 255;
      c.fillStyle = 'rgb(' + a + ',' + a + ',' + a + ')';
      c.fillRect(i % 512, i >> 9, 1, 1);
    }
  });
  noise.wrapS = noise.wrapT = T.RepeatWrapping;
  noise.colorSpace = T.NoColorSpace;
  let shader = Reflector.ReflectorShader;
  let wet = new Reflector(new T.PlaneGeometry(200, 200), {
    textureWidth: 480,
    textureHeight: 270,
    multisample: 0,
    shader: {
      ...shader,
      uniforms: { ...shader.uniforms, grain: { value: null } },
      vertexShader:
        'varying vec2 road;\n' + shader.vertexShader.replace('vUv =', 'road=position.xy;vUv ='),
      fragmentShader:
        'uniform sampler2D grain; varying vec2 road;\n' +
        shader.fragmentShader.replace(
          /vec4 base =[^]*?#include <tonemapping_fragment>/,
          `
float n=texture2D(grain,road*.13).r;
float wetness=texture2D(grain,road*vec2(.006,.015)).r;
vec2 offset=vec2(.017,.195)*(n-.5)*(.95-wetness*.76);
vec3 reflected=texture2D(tDiffuse,vUv.xy/vUv.w+offset).rgb;
gl_FragColor=vec4((vec3(.012,.017,.024)+reflected*(.19+.55*wetness))*(.28+n*.96),1.);
#include <tonemapping_fragment>`,
        ),
    },
  });
  wet.material.uniforms.grain.value = noise;
  wet.rotation.x = -pi / 2;
  scene.add(wet);
  for (let i = 0; i < 40; i++) {
    let x = rand() * 146 - 73,
      z = -44 - rand() * 54,
      h = 5 + rand() ** 2 * 16,
      w = 3 + rand() * 6;
    part(scene, x, h / 2, z, w, h, 7, dark);
    part(scene, x, h + 0.4, z, w * 0.6, 0.8, 4, steel);
    if (i % 4 === 0) lit(scene, x, h + 1, z, 0.16, 0.2, 0.16, red);
    for (let j = 1; j < h - 1; j += 1.24)
      for (let k = 1; k < w - 0.5; k += 0.83)
        if (rand() < 0.32)
          lit(scene, x + k - w / 2, j, z + 3.51, 0.42, 0.29, 0.04, rand() < 0.42 ? 0xc0946a : 0x7696b6);
  }
  for (let i = 0; i < 140; i++) {
    let a = (i / 140) * 2 * pi;
    for (let r of [6.8, 9.3, 12]) {
      if ((r === 9.3 && i % 5 > 1) || (a > 0.63 && a < 1.09 && r >= 9.3)) continue;
      part(
        scene,
        Math.sin(a) * r,
        0.014,
        Math.cos(a) * r,
        r * 0.045,
        0.015,
        r === 9.3 ? 0.14 : 0.085,
        0xc0c6c1,
        a,
      );
    }
  }
  for (let x of [-1, 1])
    part(scene, 12 + x * 1.9, 0.015, 12 - x * 1.9, 0.1, 0.015, 14, 0xb9bfc4, pi / 4);
  for (let [x, z] of [
    [-10, -14],
    [12, -13],
    [-7.44, 4],
    [6.4, 4],
    [-20, -12],
    [20, -11],
    [-3, -22],
  ]) {
    let p = group(scene, x, 0, z, x > 0 ? pi : 0);
    cyl(p, 0, 3.45, 0, 0.105, 6.9, dark);
    cyl(p, 0, 0.48, 0, 0.21, 0.96, black);
    part(p, 0.78, 6.9, 0, 1.7, 0.1, 0.1, steel);
    part(p, 1.64, 6.86, 0, 0.85, 0.14, 0.42, dark);
    lit(p, 1.64, 6.77, 0, 0.74, 0.06, 0.36, 0xffefd7);
    glow(p, 1.64, 6.68, 0.22, 6, 5, warm, 1.3);
    pool(p, 1.6, 0, 10, 12, warm, 0.36);
  }
  const garage = group(scene, -14, 0, 4, 0.48);
  const gates = [],
    lights = [];
  part(garage, 0, 0.06, 0, 12, 0.12, 8, 0x495668);
  part(garage, 0, 2.5, -4, 12, 5, 0.2, steel);
  for (let x of [-5.95, 5.95]) part(garage, x, 2.5, 0, 0.16, 5, 8, steel);
  part(garage, 0, 4.92, 0, 12.4, 0.32, 8.35, steel);
  part(garage, 0, 4.48, 4, 12.25, 1.17, 0.3, dark);
  for (let i = -6; i <= 6; i += 0.17) part(garage, i, 4.48, 4.16, 0.045, 1.14, 0.045, steel);
  for (let x of [-5.85, 0, 5.85]) part(garage, x, 2, 4, 0.33, 4, 0.42, dark);
  for (let x of [-3, 3]) {
    let g = group(garage, x, 0, 0);
    let gate = group(g, 0, 0, 0);
    gates.push(gate);
    for (let i = 0; i < 4; i++) part(gate, 0, 3.08 + i * 0.246, 3.87, 5.54, 0.233, 0.11, 0x697684);
    sign(g, 0, 4.5, 4.23, 1.27, 1.08, x < 0 ? '01' : '03');
    lit(g, 0, 3.91, 4.17, 5.45, 0.055, 0.05, ice);
    let light = put(g, new T.PointLight(ice, 25, 7), 0, 3, 1);
    lights.push(light);
    for (let z of [-3, -1, 1, 2.7]) lit(g, 0, 3.8, z, 4.6, 0.08, 0.18, ice);
    for (let k of [-1, 1]) {
      part(g, k * 2, 0.128, 0, 0.09, 0.01, 7, 0xffffff);
      part(g, k * 2, 0.018, 6, 0.1, 0.01, 3.96, 0xffffff);
      part(g, k * 1.6, 1.66, -0.76, 0.25, 3, 0.32, 0x365583);
      part(g, k * 1.35, 0.27, -0.76, 0.89, 0.24, 2.8, 0xffac20);
      part(g, k * 2.7, 2, 3.74, 0.07, 4, 0.08, steel);
    }
    part(g, 0, 0.13, 3.46, 4, 0.01, 0.09, 0xffffff);
    part(g, 0, 0.02, 8, 4, 0.01, 0.1, 0xffffff);
    for (let j = 0; j < 7; j++) part(g, 0, 0.98 + j * 0.4, -3.84, 5, 0.025, 0.02, dark);
    part(g, 2.24, 0.7, 1.6, 0.77, 1.04, 0.66, red);
    for (let i = 0; i < 5; i++) part(g, 2.24, 0.43 + 0.17 * i, 1.95, 0.68, 0.038, 0.05, steel);
    pool(g, 0, 4.5, 8, 9, ice, 0.36);
  }
  function wheel(g, x, y, z, r) {
    cyl(g, x, y, z, r * 2, 0.34, black, pi / 2);
    cyl(g, x, y, z, r * 1.32, 0.37, 0x97a1ab, pi / 2);
    cyl(g, x, y, z, r * 0.9, 0.39, steel, pi / 2);
    cyl(g, x, y, z, r * 0.4, 0.41, dark, pi / 2);
  }
  let car = group(garage, -3, 0.12, 0.38);
  for (const [i, tint] of [0xe52412, 0x18202d].entries()) {
    let geom = new T.BufferGeometry();
    geom.setAttribute('position', new T.Float32BufferAttribute(shell[0], 3));
    geom.setIndex(shell[i + 1]);
    geom.computeVertexNormals();
    part(car, 0, 0, 0, 1, 1, 1, tint, 0, i ? 'lit' : 'solid', geom);
  }
  round(car, 0, 0.54, 2.13, 1.87, 0.36, 0.33, red, 0.1);
  part(car, 0, 0.44, 2.31, 1.55, 0.14, 0.03, black);
  part(car, 0, 0.62, 2.35, 0.61, 0.16, 0.03, 0xffffff);
  for (let k of [-1, 1]) {
    round(car, k * 1.04, 1.07, 0.87, 0.27, 0.12, 0.17, red, 0.045);
    part(car, k * 0.87, 1.26, -0.17, 0.063, 0.49, 0.089, black);
  }
  part(car, 0, 0.72, 2.301, 1.13, 0.18, 0.05, black);
  for (let x of [-1, 1]) {
    for (let z of [-1.4, 1.4]) wheel(car, x * 0.92, 0.39, z, 0.39);
    lit(car, x * 0.735, 0.79, 2.205, 0.39, 0.097, 0.14, ice);
  }
  const cafe = group(scene, 14, 0, 3, -0.52),
    truck = group(scene, 1, 0, -10, -1.05);
  const wood = 0x8e4822;
  part(cafe, 0, 0.13, 0, 10.6, 0.26, 8.5, steel);
  part(cafe, 0, 2, -4, 10, 4, 0.21, wood);
  part(cafe, 4.92, 2, 0, 0.16, 4, 8, wood);
  part(cafe, 0, 4.26, 0, 10.42, 0.84, 8.46, dark);
  part(cafe, 0, 4.74, 0, 10.55, 0.14, 8.6, steel);
  for (let i = -5; i < 5.1; i += 0.15) part(cafe, i, 4.27, 4.24, 0.03, 0.81, 0.04, steel);
  sign(cafe, 0, 4.32, 4.29, 4.8, 0.74, 'S A L A M U R I', '#ffe0ac');
  lit(cafe, 0, 3.83, 4.07, 10, 0.041, 0.08, warm);
  for (let i = -5; i <= 5; i += 2) part(cafe, i, 2, 4, 0.095, 3.85, 0.13, black);
  for (let z = -4; z < 4; z += 2) part(cafe, -5, 2, z, 0.11, 3.85, 0.11, black);
  for (let y of [0.35, 3.2]) {
    part(cafe, 0, y, 4, 10, 0.09, 0.11, black);
    part(cafe, -5, y, 0, 0.11, 0.09, 8, black);
  }
  const glass = new T.MeshPhongMaterial({
    transparent: true,
    opacity: 0.12,
    color: 0xffbc8d,
    specular: 0xffffff,
    depthWrite: false,
  });
  put(cafe, new T.Mesh(new T.PlaneGeometry(10, 3.48), glass), 0, 2, 4.02);
  put(cafe, new T.Mesh(new T.PlaneGeometry(8, 3.48), glass), -5, 2, 0, -pi / 2);
  part(cafe, 0, 0.87, -2.16, 9, 1.22, 1, wood);
  part(cafe, 0, 1.48, -2.16, 9.1, 0.09, 1.05, dark);
  for (let y of [1.73, 2.4, 3.07]) {
    part(cafe, 0, y, -3.56, 9, 0.08, 0.51, black);
    lit(cafe, 0, y + 0.04, -3.78, 9, 0.05, 0.05, warm);
    for (let i = 0; i < 42; i++) {
      let h = 0.17 + rand() * 0.32;
      cyl(cafe, i * 0.21 - 4.3, y + h / 2 + 0.05, -3.51, 0.13, h, rand() > 0.5 ? 0x442619 : 0xbc8553);
    }
  }
  for (let x of [-3.6, -1.2, 1.2, 3.6]) {
    for (let z of [0, 2.7]) {
      part(cafe, x, 1.05, z, 1.3, 0.092, 1.02, wood);
      cyl(cafe, x, 0.65, z, 0.12, 0.8, black);
      for (let k of [-1, 1]) {
        let a = x + k * 0.85;
        part(cafe, a, 0.72, z, 0.46, 0.12, 0.53, wood);
        part(cafe, a + k * 0.23, 1, z, 0.05, 0.64, 0.53, wood);
        for (let s of [-1, 1]) part(cafe, a, 0.5, z + s * 0.21, 0.38, 0.48, 0.05, dark);
        cyl(cafe, x + k * 0.39, 1.12, z, 0.36, 0.04, 0xffffde);
        cyl(cafe, x + k * 0.26, 1.22, z - 0.32, 0.11, 0.23, 0xffddb4);
      }
    }
    cyl(cafe, x, 3.38, 2.7, 0.025, 1.32, black);
    part(
      cafe,
      x,
      2.72,
      2.7,
      0.68,
      0.38,
      0.68,
      wood,
      0,
      'solid',
      new T.CylinderGeometry(0.21, 0.5, 1, 20),
    );
    lit(cafe, x, 2.53, 2.7, 0.59, 0.085, 0.59, 0xffdf8d);
    glow(cafe, x, 2.42, 2.7, 3.6, 3, warm, 1.3);
    glow(cafe, x, 1.84, 3.8, 5, 5, 0xff832e, 0.38);
  }
  const pendant = put(cafe, new T.PointLight(0xff9a41, 92, 10), 0, 2.6, 0.85);
  const lamp = group(cafe, -3.6, 1.1, 2.99);
  cyl(lamp, 0, 0.17, 0, 0.046, 0.34, black);
  lit(lamp, 0, 0.39, 0, 0.32, 0.27, 0.32, 0xffffaf);
  glow(lamp, 0, 0.38, 0.21, 3.3, 3.3, warm, 2);
  const card = group(cafe, -3.6, 1.44, 2.72);
  part(card, 0, 0, 0, 0.46, 0.66, 0.023, 0xffebc8);
  sign(card, 0, 0.14, 0.015, 0.39, 0.09, 'MENU', '#682411');
  for (let i = 0; i < 6; i++) part(card, 0, 0.035 - i * 0.043, 0.014, 0.29, 0.008, 0.003, wood);
  pool(cafe, 0, 4.38, 17, 13, 0xff943b, 0.69);
  for (let g of [cafe, garage]) {
    let width = g === garage ? 12 : 10;
    for (let x of [-3.5, 3.5]) {
      part(g, x, 5.21, -1.6, 2.7, 0.82, 1.68, steel);
      for (let i = 0; i < 8; i++) part(g, x, 4.91 + i * 0.087, -0.75, 2.52, 0.045, 0.02, dark);
    }
    for (let x of [-1, 1]) {
      part(g, x * (width / 2 - 0.15), 5, 0, 0.13, 0.48, 8, steel);
      for (let j = 0; j < 20; j++) part(g, (x * width) / 2, 2, -4 + j * 0.4, 0.09, 4, 0.06, dark);
    }
    part(g, 0, 5, -4, width, 0.44, 0.1, dark);
    for (let j = 0; j < 24; j++) part(g, -4.8 + 0.4 * j, 5.09, 0, 0.027, 0.02, 8, dark);
    for (let x of [-1, 1]) {
      let k = x * (width / 2 - 0.33);
      cyl(g, k, 0.49, 4.67, 0.17, 0.98, black);
      lit(g, k, 0.82, 4.67, 0.18, 0.1, 0.18, warm);
      glow(g, k, 0.82, 4.78, 1.55, 1.6, warm);
    }
  }
  const cab = group(truck, 0, 0, 5),
    trailer = group(truck, 0, 0, 3.4);
  part(cab, 0, 0.86, -0.42, 2.47, 0.38, 5.21, black);
  round(cab, 0, 2.33, 0.81, 2.72, 3.21, 2.72, 0xffffff, 0.26);
  round(cab, 0, 2.76, 0.92, 2.78, 1.24, 2.71, 0x18283a, 0.21);
  round(cab, 0, 3.95, 0.36, 2.6, 0.38, 2.48, 0xb7c6d6, 0.18);
  round(cab, 0, 0.68, 1.96, 2.77, 0.57, 0.65, 0xacbacc, 0.1);
  part(cab, 0, 1.42, 2.18, 1.79, 1.25, 0.12, black);
  for (let i = 0; i < 8; i++) part(cab, 0, 0.91 + i * 0.146, 2.25, 1.73, 0.037, 0.05, steel);
  part(cab, 0, 3.41, 2.19, 2.57, 0.12, 0.2, dark);
  const wheels = [],
    beams = [];
  for (let k of [-1, 1]) {
    part(cab, k * 1.325, 2.65, 1.98, 0.12, 1.54, 0.18, 0xc3ced3);
    part(cab, k * 1.358, 2.62, 0.13, 0.1, 1.77, 0.49, 0xc3ced3);
    part(cab, k * 1.47, 2.9, 1.97, 0.41, 0.068, 0.12, dark);
    round(cab, k * 1.63, 2.58, 2, 0.19, 0.68, 0.22, dark);
    lit(cab, k * 1.08, 0.91, 2.29, 0.49, 0.21, 0.08, 0xfff9df);
    lit(cab, k * 1.06, 3.64, 2.14, 0.28, 0.078, 0.09, warm);
    beams.push(
      glow(cab, k * 1.08, 0.91, 2.4, 3, 2, 0xffecd3),
      pool(cab, k * 1.08, 4.6, 3.5, 11, ice, 0.65),
    );
    for (let [g, z] of [
      [cab, 1],
      [cab, -1.26],
      [cab, -2.56],
      [trailer, -7.3],
      [trailer, -8.5],
      [trailer, -9.7],
    ]) {
      let axle = group(g, k * 1.25, 0.55, z),
        rim = group(axle, 0, 0, 0);
      wheel(rim, 0, 0, 0, 0.55);
      for (let i = 0; i < 8; i++)
        cyl(
          rim,
          k * 0.201,
          0.29 * Math.cos((i * pi) / 4),
          0.29 * Math.sin((i * pi) / 4),
          0.053,
          0.03,
          black,
          pi / 2,
        );
      wheels.push({ axle, rim, steer: z === 1 });
    }
  }
  part(trailer, 0, 1.11, -5.08, 2.56, 0.36, 11.44, dark);
  round(trailer, 0, 2.78, -5.08, 2.88, 3.14, 11.44, 0xc3cedc, 0.055);
  for (let k of [-1, 1]) {
    let wall = group(trailer, k * 1.451, 2.9, -5.1, (k * pi) / 2);
    sign(wall, 0, 0.12, 0.04, 6.6, 1.21, 'TRAVION', '#283648', 'italic bold');
    for (let j = -5.6; j < 5.7; j += 0.31) part(wall, j, 0, 0, 0.024, 2.79, 0.02, 0x9aaabe);
    for (let j = -5.5; j < 5.7; j += 1.38) {
      lit(wall, j, -1.59, 0.04, 0.16, 0.09, 0.09, warm);
      glow(wall, j, -1.59, 0.16, 0.96, 0.96, 0xff8629);
    }
    for (let y of [1.35, -1.47]) part(wall, 0, y, 0, 11.44, 0.09, 0.06, steel);
  }
  for (let j = -6; j <= 6; j += 1.7) pool(truck, 0, j, 7, 9, 0, 1.8);
  let dock = group(scene, 8.6, 0, -14.35, -1.05);
  part(dock, 0, 0.55, -2, 7, 1.1, 4, steel);
  part(dock, 0, 3, -5, 11, 6, 2, dark);
  for (let j = 0; j < 14; j++) part(dock, 0, 1.25 + j * 0.28, -3.95, 4, 0.26, 0.1, steel);
  lit(dock, 0, 5.34, -3.91, 5, 0.1, 0.11, ice);
  for (let k of [-1, 1])
    for (let i = 0; i < 6; i++)
      part(dock, k * 3, 0.11 + i * 0.17, 0.01, 0.46, 0.17, 0.08, i % 2 ? black : warm);
  const bush = new T.IcosahedronGeometry(0.5);
  // Low curbs, planting beds and their recessed marker lights
  for (let [x, z, a, len] of [
    [-6.46, 2, 0.48, 5],
    [6.3, 1, -0.52, 5],
    [-5, 13, -1, 6],
    [9, 14, 1, 7],
    [-13, -11, 0, 9],
    [15, -8, 0, 7],
  ]) {
    let bed = group(scene, x, 0, z, a);
    part(bed, 0, 0.26, 0, 1.26, 0.52, len, steel);
    part(bed, 0, 0.54, 0, 1.33, 0.06, len + 0.08, 0x93989b);
    pool(bed, 0, 0, 4, len * 2);
    for (let j = 0; j < len; j++) {
      let z = j - len / 2 + 0.5;
      for (let k = 0; k < 14; k++)
        part(
          bed,
          rand() - 0.5,
          0.69 + rand() * 0.28,
          z + rand() - 0.5,
          0.27,
          0.25 + rand() * 0.42,
          0.23,
          rand() > 0.5 ? 0x243633 : 0x314837,
          rand() * 3,
          'solid',
          bush,
          rand(),
          rand(),
        );
      if (j % 3 === 0) {
        lit(bed, 0, 0.37, z, 1.28, 0.07, 0.29, warm);
        glow(bed, 0, 0.89, z, 2.4, 2.6, warm);
        pool(bed, 0, z, 5, 4, warm, 0.45);
      }
    }
  }
  for (let x of [-3, 3]) {
    let g = group(garage, x, 0, 0);
    for (let j = 0; j < 4; j++) part(g, 0, 0.125, j * 1.8 - 3, 5.92, 0.004, 0.018, steel);
    for (let k = 0; k < 5; k++) cyl(g, -2.14, 0.28 + k * 0.34, -2, 0.94, 0.33, black);
    for (let k = 0; k < 3; k++) {
      part(g, -1.23 + k * 1.3, 1, -3.48, 1.22, 1.76, 0.65, dark);
      part(g, -1.23 + k * 1.3, 1, -3.14, 1.09, 1.57, 0.05, steel);
    }
    glow(g, 0, 3.83, 4.23, 7, 1.34, ice, 0.61);
  }
  for (let z of [-1, 0, 1]) glow(garage, -3, 0.15, z, 7, 8, 0, 2, true);
  for (let i = 0; i < 32; i++) {
    let x = rand() * 88 - 44,
      z = -23 - rand() * 12,
      h = 2 + rand() * 3;
    part(scene, x, h / 2, z, 7, h, 4, dark);
    for (let j = 0; j < 7; j++)
      lit(scene, x + j - 3, h - 0.79, z + 2.03, 0.82, 0.39, 0.05, rand() > 0.7 ? 0xdf9861 : 0x465564);
    if (i % 4 === 0) {
      cyl(scene, x, h + 3, z, 0.43, 6, steel);
      lit(scene, x, h + 6, z, 0.41, 0.13, 0.4, red);
      glow(scene, x, h + 6, z, 2, 2, red);
    }
  }
  for (let i = 0; i < 12; i++) {
    let x = rand() * 68 - 34,
      z = -20 - rand() * 8;
    glow(scene, x, 2, z, 4, 3, warm, 0.62);
    lit(scene, x, 2, z, 0.24, 0.14, 0.12, warm);
  }
  let steam = glow(scene, -5, 0.56, 6, 2.5, 1.6, ice, 0.18);
  for (let j = 0; j < 16; j++) part(scene, -5, 0.021, 5.25 + j * 0.09, 0.69, 0.02, 0.061, black);
  const shade = group(cafe, -3, 0, -1.14);
  part(shade, 0, 1.08, 0, 0.49, 1.16, 0.33, 0x351e17);
  cyl(shade, 0, 1.84, 0, 0.36, 0.43, 0x351e17);
  let sweep = pool(scene, 0, 10, 7, 5, ice, 0.55);
  // Freight hall with northlights, external trusses and loading yard.
  const hall=group(scene,1,0,-21,-.19);
  round(hall,0,3.8,0,23,7.6,7,0x394342,.12);
  for(let j=-10;j<=10;j+=4){
    part(hall,j,8.48,0,4.52,.23,7.45,0x6a7574,0,'metal',cube,0,.39);
    part(hall,j+1.94,8.43,0,.12,1.82,7,steel);
    for(let k=0;k<8;k++){
      lit(hall,j-1.6+k*.46,6.43,3.53,.39,1.23,.04,k%3?0xffbe72:0x9a7046);
      if(k>0)lit(hall,j+1.96,8.35,k*.83-3.5,.04,1.34,.73,0xc19156);
    }
    for(let k=0;k<13;k++)part(hall,j-1.95+k*.31,2.77,3.52,.065,5.48,.13,steel);
    part(hall,j-1.92,4,3.65,.21,8.1,.19,0xc75b2f);
  }
  for(const x of [-9,-7.7]){
    cyl(hall,x,7,-1,.88,14,steel);
    for(let i=8;i<14;i++)cyl(hall,x,i,-1,.95,.1,black);
    lit(hall,x,14.1,-1,.23,.22,red);
  }
  for(let n=0;n<3;n++)for(const side of [-1,1]){
    let rib=group(garage,(n-1)*3.95+side*.99,5.61,0);
    part(rib,0,0,0,2.32,.14,8.65,0xa6a59d,0,'metal',cube,0,-side*.44);
    part(rib,0,-.02,4.34,2.34,.14,.12,0xd46632,0,'solid',cube,0,-side*.44);
    for(let k=0;k<4;k++)part(rib,(k-1.5)*.49,-side*(k-1.5)*.23-.29,4.23,.05,.57,.07,steel);
  }
  for(let j=0;j<20;j++)part(cafe,5.12,2.29,-3.85+j*.4,.26,4.48,.08,wood);
  for(let x=-3;x<=3;x+=3){
    let table=group(cafe,x,.025,5.57);
    cyl(table,0,.54,0,.1,1,black);cyl(table,0,1.04,0,1.08,.085,wood);
    for(let k of [-1,1]){part(table,k*.82,.55,0,.44,.15,.45,wood);part(table,k*.82,.27,0,.1,.54,.11,black)}
    lit(table,0,1.21,0,.13,.26,.13,warm);glow(table,0,1.26,0,1.5,1.5,warm,.53);
  }
  for(let i=0;i<9;i++)part(scene,-4+i,0.026,9.3,.51,.018,3,0x9d9f9e);
  // Contact patches keep the blocks grounded without a second shadow pass.
  for(const [g,w] of [[hall,30],[garage,17],[cafe,15]])pool(g,0,0,w,14,0,1.6);
  for (const [g, items] of batches)
    for (const { geom, kind, list } of items.values()) {
      let mat =
        kind === 'lit'
          ? new T.MeshBasicMaterial()
          : new T.MeshPhongMaterial({
              shininess: kind === 'metal' ? 45 : 12,
              specular: kind === 'metal' ? 0x999999 : 0x151515,
            });
      let mesh = new T.InstancedMesh(geom, mat, list.length);
      list.forEach(([m, c], i) => {
        mesh.setMatrixAt(i, m);
        mesh.setColorAt(i, c);
      });
      g.add(mesh);
    }
  scene.updateMatrixWorld();
  return {
    hall, dock, car, steam,
    shade,
    sweep,
    cab,
    trailer,
    wheels,
    beams,
    pendant,
    lamp,
    card,
    garage,
    cafe,
    truck,
    wet,
    lights,
    gates,
  };
}
