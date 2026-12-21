/* 3D-улица: витрины проектов. В окнах — снимки настоящих интерфейсов.
   Рендер только по требованию: пока что-то движется или недавно был ввод. */
(function () {
  const QSStreet = {};
  QSStreet.init = function (el, cases, cb) {
    const T = window.THREE;
    if (!T) return null;
    let R;
    try { R = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
    if (!R.getContext()) return null;
    const narrow = () => el.clientWidth <= 760;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let reduce = motion.matches;
    motion.addEventListener('change',e=>{reduce=e.matches;need()});
    R.setPixelRatio(Math.min(window.devicePixelRatio || 1, narrow() ? 1.5 : 1.75));
    R.outputEncoding = T.sRGBEncoding;
    R.toneMapping = T.ACESFilmicToneMapping;
    R.shadowMap.enabled = true;
    R.shadowMap.type = T.PCFSoftShadowMap;
    el.appendChild(R.domElement);

    let raf = 0, visible = true, last = performance.now();
    const scene = new T.Scene();
    const cam = new T.PerspectiveCamera(30, 1, 0.1, 200);
    const hemi = new T.HemisphereLight(0xfff6e8, 0xb9b0a2, 0.7);
    scene.add(hemi);
    const sun = new T.DirectionalLight(0xfff0da, 1.15);
    sun.position.set(-9, 13, 11);
    sun.castShadow = true;
    sun.shadow.mapSize.set(narrow() ? 1024 : 2048, narrow() ? 1024 : 2048);
    const sc = sun.shadow.camera; sc.left = -12; sc.right = 12; sc.top = 9; sc.bottom = -6; sc.near = 1; sc.far = 40;
    sun.shadow.bias = -0.0006; sun.shadow.radius = 4;
    scene.add(sun);

    const mat = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.82, metalness: 0 }, o));
    const box = (w, h, d, m, x, y, z, shadow = true) => {
      const g = new T.Mesh(new T.BoxGeometry(w, h, d), m);
      g.position.set(x, y, z); g.castShadow = shadow; g.receiveShadow = true; return g;
    };

    // ground, sidewalk, curb
    const groundM = mat('#cfc8bc', { roughness: 1 });
    const ground = new T.Mesh(new T.PlaneGeometry(120, 60), groundM);
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
    const walkM = mat('#e2dbcf', { roughness: 0.95 });
    scene.add(box(60, 0.12, 3.4, walkM, 0, 0.06, 1.7, false));
    const curbM = mat('#bdb5a8');
    scene.add(box(60, 0.16, 0.18, curbM, 0, 0.08, 3.45, false));
    // tiles on sidewalk
    const tileM = new T.LineBasicMaterial({ color: 0xcfc6b8 });
    const pts = [];
    for (let x = -30; x <= 30; x += 1.2) { pts.push(new T.Vector3(x, 0.125, 0.05), new T.Vector3(x, 0.125, 3.35)); }
    const tiles = new T.LineSegments(new T.BufferGeometry().setFromPoints(pts), tileM); scene.add(tiles);

    const tl = new T.TextureLoader();
    const maxAniso = R.capabilities.getMaxAnisotropy();
    const signs = [], wins = [], uppers = [], lamps = [], groups = [], glows = [];
    const nightE = [], nightB = [], spin = [], redraws = [];
    const GAP = 2.85, W = 2.55, SW = 0.12; // SW — верх тротуара

    function signTex(text, bg, fg) {
      const c = document.createElement('canvas'); c.width = 1024; c.height = 200;
      const x = c.getContext('2d');
      const draw = () => {
        x.fillStyle = bg; x.fillRect(0, 0, 1024, 200);
        x.fillStyle = fg; let size = 116;
        do { x.font = `700 ${size}px Geologica, Onest, sans-serif`; size -= 4; } while (x.measureText(text).width > 900 && size > 40);
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 512, 108);
        t.needsUpdate = true; need();
      };
      const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = maxAniso;
      t.userData = { draw }; draw();
      return t;
    }
    function fit(tex, aspect) {
      const im = tex.image; if (!im) return;
      const ia = im.width / im.height;
      if (ia > aspect) { tex.repeat.set(aspect / ia, 1); tex.offset.set((1 - aspect / ia) / 2, 0); }
      else { tex.repeat.set(1, ia / aspect); tex.offset.set(0, 1 - ia / aspect); }
    }
    const mix = (a, b, k) => '#' + new T.Color(a).lerp(new T.Color(b), k).getHexString();

    // ---------- примитивы ----------
    function ctex(w, h, draw, rx = 1, ry = 1) {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const x = c.getContext('2d');
      const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = maxAniso;
      t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry);
      t.userData = t.userData || {};
      t.userData.redraw = () => { x.clearRect(0, 0, w, h); draw(x, w, h); t.needsUpdate = true; };
      t.userData.redraw();
      return t;
    }
    function textTex(txt, bg, fg, w = 1024, h = 128, weight = 700) {
      const t = ctex(w, h, (x) => {
        if (bg) { x.fillStyle = bg; x.fillRect(0, 0, w, h); }
        x.fillStyle = fg; let s = h * 0.6;
        do { x.font = `${weight} ${s}px Geologica, Onest, sans-serif`; s -= 2; } while (x.measureText(txt).width > w * 0.88 && s > 10);
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, w / 2, h * 0.54);
      });
      redraws.push(t); return t;
    }
    const brick = (base, mortar, rx, ry) => ctex(256, 256, (x, w, h) => {
      x.fillStyle = mortar; x.fillRect(0, 0, w, h);
      const bh = 32, bw = 64;
      for (let r = 0; r < h / bh; r++) for (let k = -1; k <= w / bw; k++) {
        const v = ((r * 31 + k * 17) % 7 + 7) % 7;
        x.fillStyle = mix(base, v % 2 ? '#000000' : '#ffffff', v / 45);
        x.fillRect(k * bw + (r % 2 ? bw / 2 : 0) + 3, r * bh + 3, bw - 6, bh - 6);
      }
    }, rx, ry);
    const stripes = (a, b, n) => ctex(256, 64, (x, w, h) => { for (let k = 0; k < n; k++) { x.fillStyle = k % 2 ? b : a; x.fillRect(k * w / n, 0, w / n + 1, h); } });
    const scallop = (a, b, n) => ctex(512, 96, (x, w, h) => {
      const s = w / n;
      for (let k = 0; k < n; k++) {
        x.fillStyle = (b && k % 2) ? b : a;
        x.fillRect(k * s, 0, s + 0.5, h * 0.45);
        x.beginPath(); x.arc(k * s + s / 2, h * 0.45 - 1, s / 2, 0, Math.PI); x.fill();
      }
    });
    const emi = (c, day, nightI, o = {}) => { const m = mat(c, Object.assign({ emissive: new T.Color(c), emissiveIntensity: day }, o)); nightE.push([m, day, nightI]); return m; };
    const plane = (w, h, m, x, y, z, ry = 0) => { const p = new T.Mesh(new T.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.y = ry; return p; };
    const cyl = (rt, rb, h, m, x, y, z, seg = 16) => { const c = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), m); c.position.set(x, y, z); c.castShadow = true; c.receiveShadow = true; return c; };
    const ball = (r, m, x, y, z, d = 1) => { const s = new T.Mesh(new T.IcosahedronGeometry(r, d), m); s.position.set(x, y, z); s.castShadow = true; return s; };
    const metal = (c = '#2b2b2e') => mat(c, { metalness: 0.65, roughness: 0.35 });

    function addBody(g, i, H, facadeM, capC, d = 2.6, bw = W) {
      const body = box(bw, H, d, facadeM, 0, H / 2, -d / 2); body.userData.i = i; g.add(body);
      g.add(box(bw + 0.12, 0.14, d + 0.15, mat(capC), 0, H + 0.07, -d / 2));
    }
    // витрина с настоящим интерфейсом + дверь
    function shopfront(g, i, c, o = {}) {
      const ww = o.ww || 1.5, wh = o.wh || 1.62, wx = o.wx ?? -0.32, wy = o.wy || 1.06;
      const frameM = mat(o.frame || '#1c1c1f', { roughness: 0.5, metalness: 0.3 });
      if (o.frameBox !== false) g.add(box(W - 0.24, 2.05, 0.1, frameM, 0, 1.08, 0.02));
      const wm = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
      const win = plane(ww, wh, wm, wx, wy, 0.075); win.userData.i = i; g.add(win); wins[i]=wm;
      tl.load(c.win, t => { t.encoding = T.sRGBEncoding; t.anisotropy = maxAniso; fit(t, ww / wh); wm.map = t; wm.needsUpdate = true; need(); });
      g.add(plane(ww, wh, new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.08, roughness: 0.05, metalness: 0.9 }), wx, wy, 0.085));
      const dx = o.dx ?? 0.83, dw = o.dw || 0.56, dh = o.dh || 1.66;
      g.add(box(dw, dh, 0.06, mat(o.doorC || mix(c.color, '#111', 0.25), { roughness: 0.6 }), dx, dh / 2 + 0.06, 0.09));
      g.add(box(0.04, 0.3, 0.05, mat(o.handle || '#d9c9a0', { metalness: 0.8, roughness: 0.3 }), dx - dw / 2 + 0.08, 0.95, 0.14, false));
    }
    function signAt(g, i, c, o = {}) {
      const w = o.w || W - 0.36;
      const sm = new T.MeshBasicMaterial({ map: signTex(c.sign, o.bg || mix(c.color, '#000', 0.08), o.fg || '#fbf7ef'), toneMapped: false });
      const s = plane(w, w * 200 / 1024, sm, o.x || 0, o.y || 2.72, o.z ?? 0.02); s.userData.i = i; g.add(s); signs.push(sm);
    }
    function upperWins(g, o = {}) {
      const m = mat(o.c || '#2a2a2e', { roughness: 0.3, metalness: 0.2, emissive: new T.Color(o.glow || '#ffcf8a'), emissiveIntensity: 0 });
      uppers.push(m);
      const n = o.n || 3, w = o.w || 0.46, h = o.h || 0.36, step = o.step || 0.78;
      const fm = o.frame ? mat(o.frame) : null, sm = o.sill ? mat(o.sill) : null;
      for (let r = 0; r < (o.rows || 1); r++) for (let k = 0; k < n; k++) {
        const x = (k - (n - 1) / 2) * step, y = o.y + r * (h + 0.22);
        g.add(box(w, h, 0.04, m, x, y, 0.025, false));
        if (fm) g.add(box(w + 0.07, h + 0.07, 0.02, fm, x, y, 0.012, false));
        if (sm) g.add(box(w + 0.1, 0.04, 0.1, sm, x, y - h / 2 - 0.03, 0.05, false));
      }
      return { n, step };
    }
    function planter(g, x, z, pot = '#e8e1d4', leaf = '#6f9a5e') {
      g.add(cyl(0.17, 0.14, 0.32, mat(pot), x, SW + 0.16, z, 20));
      g.add(ball(0.24, mat(leaf, { flatShading: true }), x, SW + 0.48, z));
    }
    function chair(g, x, z, ry, m) {
      const c = new T.Group(); c.position.set(x, SW, z); c.rotation.y = ry;
      c.add(box(0.3, 0.035, 0.3, m, 0, 0.42, 0));
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) c.add(box(0.025, 0.42, 0.025, m, a * 0.13, 0.21, b * 0.13));
      c.add(box(0.3, 0.36, 0.03, m, 0, 0.62, -0.14));
      g.add(c);
    }
    function awning(g, m, valance, y = 2.27) {
      const aw = box(W - 0.14, 0.05, 0.8, m, 0, y, 0.36); aw.rotation.x = 0.36; g.add(aw);
      if (valance) g.add(plane(W - 0.14, 0.2, new T.MeshStandardMaterial({ map: valance, alphaTest: 0.5, side: T.DoubleSide, roughness: 0.75 }), 0, y - 0.21, 0.755));
    }

    // ---------- шесть заведений ----------
    const STYLES = {
      travion(g,i,c) {
        const wall=mat('#536073'), steel=metal('#485465'), black=mat('#141c2b');
        const orange=emi('#ff591b',.18,.54), light=emi('#fff2ce',1,3);
        addBody(g,i,3.16,wall,'#303949',3.3);
        const arch=new T.Shape();
        arch.moveTo(-1.33,0);arch.bezierCurveTo(-1.33,1.05,1.33,1.05,1.33,0);
        profile(g,arch,steel,3.29,3.53,.18);
        for(const z of [.21,-.97,-2.14,-3.35]){
          const rail=new T.Mesh(new T.TubeGeometry(new T.CubicBezierCurve3(
            new T.Vector3(-1.33,3.29,z),new T.Vector3(-1.33,4.34,z),
            new T.Vector3(1.33,4.34,z),new T.Vector3(1.33,3.29,z)),24,.038,6),z>0?orange:steel);
          g.add(rail);
        }
        for(let x=-1.2;x<=1.21;x+=.15)g.add(box(.032,3.15,.06,steel,x,1.58,.015));
        g.add(box(2.36,2.38,.1,black,0,1.31,.1),box(2.42,.09,.43,orange,0,2.55,.19));
        for(let j=0;j<4;j++)g.add(box(2.2,.105,.08,wall,0,2.4-j*.12,.17));
        signAt(g,i,c,{y:2.94,z:.13,w:2.36,bg:'#111824',fg:'#ffffff'});
        const truck=new T.Group();g.add(truck);truck.rotation.y=-.31;truck.position.set(.32,SW,.18);
        const part=(w,h,d,m,x,y,z)=>truck.add(box(w,h,d,m,x,y,z));
        part(1,.16,2.93,black,0,.37,1.45);
        part(1.21,1.31,1.85,paint,0,1.13,.91);
        part(1.22,.13,1.85,orange,0,.57,.91);
        part(1.18,1.36,.91,orange,0,.99,2.41);
        part(1.1,.19,.77,orange,0,1.72,2.38);
        part(1.1,.55,.05,black,0,1.25,2.87);
        part(1.19,.13,.09,steel,0,.35,2.89);
        for(let j=0;j<4;j++)part(.71,.062,.07,black,0,.51+j*.1,2.87);
        for(const s of [-1,1]){
          g.add(box(.09,2.32,.11,orange,s*1.14,1.31,.17),box(.11,.07,.08,light,s*.92,2.48,.24));
          part(.04,.53,.58,black,s*.59,1.25,2.53);
          part(.11,.27,.12,steel,s*.68,1.25,2.77);
          part(.19,.11,.08,light,s*.47,.52,2.88);
          const logo=plane(1.55,.32,new T.MeshBasicMaterial({map:textTex('TRAVION','#182031','#ffffff',512,106)}),s*.61,1.17,.92,s*Math.PI/2);
          truck.add(logo);
          for(const z of [.36,.86,1.68,2.53]){
            for(const [r,x,m] of [[.228,.55,black],[.115,.65,paint]]){
              const wheel=cyl(r,r,.16,m,s*x,.23,z);wheel.rotation.z=Math.PI/2;truck.add(wheel);
            }
          }
        }
      },

      // Хинкальная — грузинский ресторан: штукатурка, каменный цоколь, резной тбилисский балкон, терраса
      salamuri(g, i, c) {
        const H = 4.2;
        addBody(g, i, H, mat('#ecdcc4', { roughness: 0.92 }), '#4a2a1e');
        g.add(box(W + 0.04, 0.42, 0.06, mat('#b8a88f', { roughness: 0.95 }), 0, 0.21, 0.03));
        shopfront(g, i, c, { frame: '#3b2417', doorC: '#5a3320', handle: '#c9a25a' });
        awning(g, mat(mix(c.color, '#000000', 0.15), { roughness: 0.75 }), scallop(mix(c.color, '#000000', 0.15), null, 12));
        signAt(g, i, c, { bg: '#3b1a14', fg: '#f1dfb8' });
        // гирлянда под маркизой
        const bulbM = emi('#ffd08a', 0.25, 2.6);
        for (let k = 0; k < 11; k++) { const t = k / 10; g.add(ball(0.026, bulbM, -1.12 + t * 2.24, 1.9 - Math.sin(Math.PI * t) * 0.07, 0.8, 1)); }
        // фонари по краям
        const lanM = emi('#ffcf85', 0.15, 2.4);
        for (const x of [-1.19, 1.19]) { g.add(box(0.1, 0.17, 0.1, lanM, x, 1.62, 0.1, false)); g.add(box(0.13, 0.03, 0.13, metal(), x, 1.72, 0.1, false)); }
        // резной балкон
        upperWins(g, { n: 3, y: 3.62, w: 0.4, h: 0.55, step: 0.62, frame: '#5b3420' });
        const wood = mat('#6e4128', { roughness: 0.7 }), woodL = mat('#8a5a38', { roughness: 0.7 });
        g.add(box(2.12, 0.07, 0.58, wood, 0, 3.13, 0.29));
        for (const x of [-0.9, 0, 0.9]) g.add(box(0.06, 0.12, 0.4, wood, x, 3.04, 0.2));
        g.add(box(2.12, 0.3, 0.04, woodL, 0, 3.32, 0.56));
        for (let k = 0; k <= 14; k++) g.add(box(0.03, 0.42, 0.03, wood, -1.03 + k * (2.06 / 14), 3.68, 0.56, false));
        g.add(box(2.16, 0.05, 0.07, wood, 0, 3.91, 0.56));
        for (const x of [-1.06, 1.06]) g.add(box(0.06, 0.85, 0.06, wood, x, 3.52, 0.56));
        const roof = box(2.3, 0.05, 0.74, mat('#5a2a20', { roughness: 0.8 }), 0, 4.04, 0.32); roof.rotation.x = 0.22; g.add(roof);
        // терраса: столик, два стула, вино, свеча
        const tx = -0.5, tz = 1.75, dark = mat('#3a2a20', { roughness: 0.6 });
        g.add(cyl(0.3, 0.3, 0.035, mat('#f3ece0'), tx, SW + 0.64, tz, 24));
        g.add(cyl(0.03, 0.03, 0.62, dark, tx, SW + 0.32, tz, 8));
        g.add(cyl(0.16, 0.18, 0.03, dark, tx, SW + 0.015, tz));
        chair(g, tx - 0.44, tz, Math.PI / 2, dark); chair(g, tx + 0.44, tz, -Math.PI / 2, dark);
        g.add(cyl(0.028, 0.034, 0.2, mat('#2d4a2a', { roughness: 0.2, metalness: 0.1 }), tx + 0.08, SW + 0.76, tz - 0.04, 10));
        g.add(ball(0.028, emi('#ffb85c', 0.3, 3), tx - 0.09, SW + 0.69, tz + 0.04));
        planter(g, 1.12, 1.1, '#b8a88f', '#5f8a5a');
        return H;
      },
      // Шаурмичная — ларёк: низкий, белый с оранжевым, окно выдачи, стойка, световой короб
      chuburu(g, i, c) {
        const H = 2.5, KW = W - 0.25;
        const body = box(KW, H, 2.1, mat('#f4efe6', { roughness: 0.6 }), 0, H / 2, -1.05); body.userData.i = i; g.add(body);
        g.add(box(KW + 0.08, 0.06, 2.2, mat('#d9d3c9'), 0, H + 0.03, -1.05));
        const rib = ctex(256, 64, (x, w, h) => { x.fillStyle = c.color; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(0,0,0,.16)'; for (let k = 0; k < 16; k++) x.fillRect(k * 16 + 11, 0, 4, h); }, 2, 1);
        g.add(box(KW + 0.02, 0.86, 0.04, mat('#ffffff', { map: rib, roughness: 0.55 }), 0, 0.43, 0.02));
        g.add(box(KW + 0.04, 0.09, 0.05, mat(c.color, { roughness: 0.6 }), 0, 2.41, 0.03));
        g.add(box(1.34, 1.42, 0.06, mat('#222225', { metalness: 0.4, roughness: 0.4 }), -0.28, 1.6, 0.04));
        shopfront(g, i, c, { frameBox: false, ww: 1.2, wh: 1.3, wx: -0.28, wy: 1.6, dx: 0.8, dw: 0.48, dh: 1.98, doorC: '#d8d2c8', handle: '#8a8a8a' });
        g.add(box(1.5, 0.05, 0.36, metal('#c9c3b8'), -0.28, 0.93, 0.19));
        for (const x of [-0.9, 0.34]) g.add(box(0.04, 0.16, 0.3, metal('#9c978d'), x, 0.84, 0.15, false));
        const roll = cyl(0.07, 0.07, 1.42, metal('#a19c93'), -0.28, 2.34, 0.1, 12); roll.rotation.z = Math.PI / 2; g.add(roll);
        g.add(box(KW + 0.1, 0.52, 0.3, mat('#1d1d1f', { roughness: 0.5 }), 0, 2.84, -0.04));
        signAt(g, i, c, { y: 2.84, z: 0.115, w: KW - 0.02, bg: c.color, fg: '#ffffff' });
        // меню-лайтбокс сбоку окна
        g.add(plane(0.36, 0.5, new T.MeshBasicMaterial({ map: textTex(window.QS_LANG === 'en' ? 'MENU' : 'МЕНЮ', '#1d1d1f', '#ffb066', 256, 128), toneMapped: false }), 0.8, 2.24, 0.13));
        // высокий столик и урна
        const st = metal('#3a3a3d');
        g.add(cyl(0.24, 0.24, 0.035, mat('#e9e3d8'), -0.55, SW + 1.02, 1.85, 24));
        g.add(cyl(0.03, 0.03, 1.0, st, -0.55, SW + 0.51, 1.85, 8));
        g.add(cyl(0.2, 0.22, 0.03, st, -0.55, SW + 0.015, 1.85));
        g.add(cyl(0.035, 0.03, 0.11, mat('#c0392b'), -0.48, SW + 1.09, 1.82, 10));
        g.add(cyl(0.14, 0.12, 0.5, metal('#3d3f3a'), 1.15, SW + 0.25, 0.5, 16));
        return H;
      },
      // Мята — барбершоп: тёмно-зелёный фасад, чёрный козырёк, барберский столб, лампы-гусаки, кронштейн с ножницами
      myata(g, i, c) {
        const H = 3.75;
        addBody(g, i, H, mat('#1f3a32', { roughness: 0.85 }), '#0f1d19');
        g.add(box(W + 0.04, 0.32, 0.06, mat('#121614', { roughness: 0.7 }), 0, 0.16, 0.03));
        shopfront(g, i, c, { frame: '#0d0d0f', doorC: '#121514', handle: '#c8a96a', dx: 0.78 });
        g.add(box(W - 0.1, 0.08, 0.62, mat('#111214', { roughness: 0.5 }), 0, 2.2, 0.31));
        g.add(plane(W - 0.1, 0.08, new T.MeshBasicMaterial({ map: textTex('BARBERSHOP', '#111214', '#e9e4da', 1024, 64), toneMapped: false }), 0, 2.2, 0.623));
        signAt(g, i, c, { y: 2.68, bg: '#101b17', fg: '#d9c08a' });
        const brass = metal('#b89456');
        const shadeM = emi('#ffe1a8', 0.1, 2.2);
        for (const x of [-0.8, 0, 0.8]) { g.add(box(0.02, 0.02, 0.22, brass, x, 3.04, 0.11, false)); g.add(cyl(0.03, 0.07, 0.07, shadeM, x, 3.0, 0.22, 12)); }
        upperWins(g, { n: 3, y: 3.38, w: 0.46, h: 0.34, frame: '#0b0f0d' });
        // барберский столб
        const poleTex = ctex(128, 256, (x, w, h) => {
          const cols = ['#c8102e', '#ffffff', '#1d3f8f', '#ffffff'];
          for (let k = -4; k < 12; k++) { x.fillStyle = cols[(k + 400) % 4]; x.beginPath(); x.moveTo(0, k * 32); x.lineTo(w, k * 32 - 64); x.lineTo(w, k * 32 - 32); x.lineTo(0, k * 32 + 32); x.fill(); }
        }, 1, 1);
        const pm = new T.MeshStandardMaterial({ map: poleTex, roughness: 0.25, emissive: new T.Color('#ffffff'), emissiveMap: poleTex, emissiveIntensity: 0 });
        nightE.push([pm, 0, 0.7]);
        const pole = cyl(0.07, 0.07, 0.72, pm, 1.17, 1.48, 0.16, 24); g.add(pole); spin.push(pole);
        g.add(cyl(0.09, 0.09, 0.74, new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0.5 }), 1.17, 1.48, 0.16, 24));
        const chrome = metal('#d6d6d6');
        g.add(ball(0.095, chrome, 1.17, 1.9, 0.16, 2)); g.add(cyl(0.095, 0.08, 0.06, chrome, 1.17, 1.08, 0.16, 20));
        g.add(box(0.04, 0.04, 0.14, chrome, 1.17, 1.66, 0.07, false));
        // кронштейн с ножницами
        const sc = ctex(256, 256, (x, w, h) => {
          x.fillStyle = c.color; x.fillRect(0, 0, w, h);
          x.strokeStyle = '#ffffff'; x.lineWidth = 14; x.lineCap = 'round';
          x.beginPath(); x.moveTo(98, 170); x.lineTo(186, 40); x.stroke();
          x.beginPath(); x.moveTo(158, 170); x.lineTo(70, 40); x.stroke();
          for (const cx of [88, 168]) { x.beginPath(); x.arc(cx, 194, 28, 0, Math.PI * 2); x.stroke(); }
        });
        const scM = new T.MeshBasicMaterial({ map: sc, toneMapped: false }), edge = mat('#0d0d0f');
        g.add(new T.Mesh(new T.BoxGeometry(0.03, 0.42, 0.42), [scM, scM, edge, edge, edge, edge]).translateX(-1.2).translateY(2.98).translateZ(0.3));
        g.add(box(0.03, 0.03, 0.5, brass, -1.2, 3.21, 0.25, false));
        planter(g, -1.06, 0.55, '#151515', '#4f7a4a');
        return H;
      },
      // GRATUITO — премиальный шоурум: светлый камень, пилястры, бронза, ковровая дорожка, стойки с канатом, топиарии
      gratuito(g, i, c) {
        const H = 3.75;
        addBody(g, i, H, mat('#ebe5da', { roughness: 0.6 }), '#2a2624');
        for (const x of [-1.2, 1.2]) g.add(box(0.14, H - 0.1, 0.08, mat('#ded5c7', { roughness: 0.55 }), x, (H - 0.1) / 2, 0.04));
        shopfront(g, i, c, { frame: '#3a2a1c', doorC: '#141414', handle: '#d4b06a' });
        const gold = metal('#cfa95e');
        g.add(box(W - 0.3, 0.06, 0.56, mat('#111111', { roughness: 0.45 }), 0, 2.2, 0.28));
        g.add(box(W - 0.3, 0.025, 0.025, gold, 0, 2.17, 0.56, false));
        signAt(g, i, c, { y: 2.6, w: W - 0.6, bg: '#131111', fg: '#d8b878' });
        upperWins(g, { n: 3, y: 3.17, w: 0.42, h: 0.55, frame: '#2b2420' });
        for (const x of [-0.78, 0, 0.78]) {
          g.add(box(0.54, 0.03, 0.15, metal('#1a1a1a'), x, 2.89, 0.075, false));
          g.add(box(0.54, 0.025, 0.025, metal('#1a1a1a'), x, 3.12, 0.15, false));
          for (let k = 0; k < 6; k++) g.add(box(0.012, 0.22, 0.012, metal('#1a1a1a'), x - 0.25 + k * 0.1, 3.0, 0.15, false));
        }
        // ковровая дорожка и стойки
        const carpet = plane(0.5, 1.4, mat(c.color, { roughness: 1 }), 0.83, SW + 0.004, 0.75); carpet.rotation.x = -Math.PI / 2; carpet.receiveShadow = true; g.add(carpet);
        const rope = mat(c.color, { roughness: 0.9 });
        for (const x of [0.48, 1.18]) {
          for (const z of [0.75, 1.4]) { g.add(cyl(0.02, 0.02, 0.62, gold, x, SW + 0.31, z, 10)); g.add(ball(0.035, gold, x, SW + 0.64, z, 2)); g.add(cyl(0.09, 0.09, 0.025, gold, x, SW + 0.012, z, 16)); }
          const r = cyl(0.014, 0.014, 0.65, rope, x, SW + 0.55, 1.075, 8); r.rotation.x = Math.PI / 2; g.add(r);
        }
        // топиарий
        const pot = mat('#151515', { roughness: 0.4 }), leaf = mat('#3f6b3a', { flatShading: true });
        g.add(box(0.32, 0.36, 0.32, pot, -1.02, SW + 0.18, 0.5));
        g.add(cyl(0.02, 0.02, 0.32, mat('#5a4030'), -1.02, SW + 0.5, 0.5, 6));
        g.add(ball(0.21, leaf, -1.02, SW + 0.8, 0.5, 2));
        return H;
      },
      // Vardis Guli — бутик: пудровый фасад, полосатая маркиза с фестонами, ящики с цветами, манекен и штендер
      vardis(g, i, c) {
        const H = 3.65;
        addBody(g, i, H, mat('#f2d9dc', { roughness: 0.85 }), mix(c.color, '#1b1b1d', 0.35));
        shopfront(g, i, c, { frame: '#f7f2ee', doorC: c.color, handle: '#d9c9a0' });
        awning(g, mat('#ffffff', { map: stripes(c.color, '#fbf5f2', 12), roughness: 0.75 }), scallop(c.color, '#fbf5f2', 12));
        signAt(g, i, c, { bg: '#fbf5f2', fg: c.color });
        const u = upperWins(g, { n: 3, y: 3.3, w: 0.44, h: 0.36, frame: '#fbf5f2' });
        const flowers = ['#e86a8a', '#f4b6c2', '#ffffff', '#d94f70'].map(f => mat(f, { flatShading: true })), green = mat('#6f9a5e', { flatShading: true });
        for (let k = 0; k < u.n; k++) {
          const x = (k - (u.n - 1) / 2) * u.step;
          g.add(box(0.52, 0.1, 0.14, mat('#fbf5f2'), x, 3.06, 0.08, false));
          for (let f = 0; f < 5; f++) g.add(ball(0.045, f % 2 ? green : flowers[(f + k) % 4], x - 0.2 + f * 0.1, 3.15, 0.09, 0));
        }
        // манекен в платье
        const mx = -0.92, mz = 1.25, dress = mat(c.color, { roughness: 0.8 }), wood = mat('#8a6a4a', { roughness: 0.6 });
        g.add(cyl(0.015, 0.015, 0.5, wood, mx, SW + 0.25, mz, 8));
        for (let k = 0; k < 3; k++) { const a = k * Math.PI * 2 / 3; const leg = box(0.02, 0.02, 0.26, wood, mx + Math.sin(a) * 0.11, SW + 0.03, mz + Math.cos(a) * 0.11); leg.rotation.y = a; g.add(leg); }
        g.add(cyl(0.12, 0.3, 0.56, dress, mx, SW + 0.78, mz, 24));
        const torso = new T.Mesh(new T.LatheGeometry([[0, 0], [0.12, 0], [0.1, 0.1], [0.14, 0.26], [0.15, 0.34], [0.09, 0.4], [0.035, 0.43], [0.035, 0.5], [0, 0.52]].map(p => new T.Vector2(p[0], p[1])), 24), mat('#f1e7dc', { roughness: 0.7 }));
        torso.position.set(mx, SW + 1.06, mz); torso.castShadow = true; g.add(torso);
        g.add(cyl(0.122, 0.122, 0.2, dress, mx, SW + 1.14, mz, 24));
        // штендер
        const boardT = textTex('NEW', '#2b2b2b', '#f4efe8', 256, 256, 600);
        const bm = mat('#ffffff', { map: boardT, roughness: 0.9 });
        for (const s of [-1, 1]) { const b = box(0.4, 0.62, 0.025, bm, 0.2, SW + 0.31, 1.45 + s * 0.08); b.rotation.x = s * 0.16; g.add(b); }
        return H;
      },
      // VES SHOP — винтажный магазин: кирпич, выгоревшая маркиза, неон в окне, вешалка с одеждой на улице
      ves(g, i, c) {
        const H = 3.45;
        addBody(g, i, H, mat('#ffffff', { map: brick('#8a4a36', '#cdbfae', 2.4, 3.4), roughness: 0.95 }), '#2a2522');
        shopfront(g, i, c, { frame: '#262a2e', doorC: '#2f3b46', handle: '#b9a27a' });
        awning(g, mat(mix(c.color, '#efe9df', 0.2), { roughness: 0.85 }));
        g.add(plane(W - 0.14, 0.2, new T.MeshStandardMaterial({ map: textTex('VINTAGE · SECOND HAND', mix(c.color, '#efe9df', 0.2), '#f4efe6', 1024, 80), roughness: 0.85 }), 0, 2.06, 0.755));
        signAt(g, i, c, { bg: '#1d2228', fg: '#e8e0cf' });
        upperWins(g, { n: 2, y: 3.12, w: 0.8, h: 0.38, step: 1.1, frame: '#1d2228', glow: '#ffd9a0' });
        const neon = new T.MeshBasicMaterial({ map: textTex('vintage', null, '#ff5fa8', 512, 128, 500), transparent: true, opacity: 0.6, toneMapped: false, depthWrite: false });
        nightB.push([neon, 0.6, 1]);
        g.add(plane(0.66, 0.17, neon, -0.55, 3.12, 0.05));
        // вешалка с одеждой — боком к фасаду, чтобы не закрывать витрину
        const rx = -0.98, rz = 1.55, st = metal('#2b2b2e');
        for (const s of [-1, 1]) { g.add(cyl(0.016, 0.016, 1.38, st, rx, SW + 0.69, rz + s * 0.6, 8)); g.add(box(0.44, 0.03, 0.04, st, rx, SW + 0.015, rz + s * 0.6)); }
        const bar = cyl(0.016, 0.016, 1.24, st, rx, SW + 1.38, rz, 8); bar.rotation.x = Math.PI / 2; g.add(bar);
        const cols = ['#c9b48a', '#6c8ba8', '#8b3a3a', '#2f3b46', '#d9cbb0', '#5d6b4a', '#b07a4f'];
        cols.forEach((col, k) => {
          const z = rz - 0.48 + k * 0.16;
          g.add(box(0.26, 0.05, 0.012, metal('#9a8f80'), rx, SW + 1.33, z, false));
          const len = k % 3 === 1 ? 0.78 : 0.62;
          const gm = box(0.38, len, 0.035, mat(col, { roughness: 0.95 }), rx, SW + 1.3 - len / 2, z); gm.rotation.y = (k % 2 ? 1 : -1) * 0.22; g.add(gm);
        });
        planter(g, 1.12, 1.15, '#3a3a3a', '#5f8a5a');
        return H;
      }
    };
    // запасной вариант для новых кейсов
    function generic(g, i, c) {
      const H = 3.3;
      addBody(g, i, H, mat(mix(c.color, '#efe9df', 0.78)), mix(c.color, '#1b1b1d', 0.35));
      shopfront(g, i, c);
      awning(g, mat(c.color, { roughness: 0.7 }));
      g.add(box(W - 0.14, 0.2, 0.03, mat(c.color, { roughness: 0.7 }), 0, 2.06, 0.74));
      signAt(g, i, c);
      upperWins(g, { y: 3.1 });
      planter(g, -1.05, 0.55);
      return H;
    }

    // Distant city painted once per aspect ratio. Windows and rooflines are deterministic.
    function randomStream(seed) {
      return () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
    }
    function skyline(ratio) {
      const w = Math.round(Math.min(2560, 1152*ratio)), h=1152;
      const rnd = randomStream(21);
      const sky=ctex(w,h,(x)=>{
        const grad=x.createLinearGradient(0,0,0,h);
        [[0,'#111923'],[.18,'#25364a'],[.33,'#45586b'],[.46,'#876f67'],[.56,'#da9e70'],[.71,'#3a4551'],[1,'#192334']].forEach(([a,b])=>grad.addColorStop(a,b));
        x.fillStyle=grad;x.fillRect(0,0,w,h);
        const mx=w*.81,my=h*(ratio<1?.184:.225);
        let bloom=x.createRadialGradient(mx,my,12,mx,my,220);
        bloom.addColorStop(0,'#fff0c650');bloom.addColorStop(1,'#ffdbb600');
        x.fillStyle=bloom;x.fillRect(0,0,w,h);
        x.fillStyle='#ffefd6';x.beginPath();x.arc(mx,my,ratio<1?29:34,0,Math.PI*2);x.fill();
        for(let i=0;i<155;i++){
          x.fillStyle='rgba(255,244,218,'+(.18+rnd()*.55)+')';
          x.fillRect(w*rnd(),h*.37*rnd(),rnd()*2+.6,1.8);
        }
        for(let i=0;i<44;i++){
          const a=rnd()*w,y=h*(.26+rnd()*.18),d=40+280*rnd();
          const g=x.createLinearGradient(a-d,y,a+d,y);
          g.addColorStop(0,'#ffeed000');g.addColorStop(.58,'#ffcfba28');g.addColorStop(1,'#ffdfc000');
          x.fillStyle=g;x.beginPath();x.ellipse(a,y,d,1+rnd()*5,-.025,0,Math.PI*2);x.fill();
        }
        for(let k=0;k<3;k++){
          let left=-20;
          while(left<w) {
            const width=22+Math.floor(rnd()*74),base=h*(.51+.048*k);
            const top=base-(rnd()**2)*h*.16-18;
            x.fillStyle=['#425261ac','#283745e6','#232c36'][k];
            x.fillRect(left,top,width,h-top);
            if(rnd()<.56)x.fillRect(left+width*.22,top-12,width*.48,15);
            if(rnd()<.2)x.fillRect(left+width*.55,top-42,2,43);
            x.fillStyle='#10193633';x.fillRect(left,top,width*.19,h-top);
            for(let u=left+5;u<left+width-4;u+=10)for(let y=top+10;y<Math.min(base+130,h);y+=12){
              if(rnd()<.34){x.fillStyle=rnd()>.3?'#ffc7848c':'#b4d7f44d';x.fillRect(u,y,5,5)}
            }
            left+=width+rnd()*6;
          }
        }
      });
      sky.wrapS=sky.wrapT=T.ClampToEdgeWrapping;sky.anisotropy=1;
      if(scene.background)scene.background.dispose();
      scene.background=sky;
    }
    const haloTex=ctex(128,128,(x)=>{
      const gr=x.createRadialGradient(64,64,0,64,64,63);
      [[0,1],[.12,.84],[.32,.42],[.66,.1],[1,0]].forEach(([r,v])=>gr.addColorStop(r,'rgba(255,255,255,'+v+')'));
      x.fillStyle=gr;x.fillRect(0,0,128,128);
    });
    function pool(parent,x,y,z,w,h,color,opacity) {
      const m=new T.MeshBasicMaterial({map:haloTex,color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
      const p=plane(w,h,m,x,y,z);p.rotation.x=-Math.PI/2;parent.add(p);return m;
    }
    function lantern(parent,x,y,z,sz) {
      const m=new T.SpriteMaterial({map:haloTex,color:0xffae51,opacity:.57,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
      const p=new T.Sprite(m);p.position.set(x,y,z);p.scale.setScalar(sz);parent.add(p);
    }
    const slate=mat('#394464',{metalness:.24}), trim=mat('#ceb496'), bronze=mat('#714433');
    const warm=new T.MeshBasicMaterial({color:0xffce88,toneMapped:false});
    const iron=mat('#23263a',{metalness:.42});
    function profile(g,shape,m,y,depth,z=.06) {
      const mesh=new T.Mesh(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSize:.018,bevelThickness:.018,bevelSegments:2}),m);
      mesh.position.set(0,y,z-depth);mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);return mesh;
    }
    function roof(g,i){
      const h=[4.34,3.105,3.89,3.89,3.79,3.59][i];
      const s=new T.Shape();
      if(i===1){
        // Low curved enamel canopy, with two steel bands.
        s.moveTo(-1.19,0);s.quadraticCurveTo(-1.19,.46,-.72,.46);s.lineTo(.72,.46);s.quadraticCurveTo(1.19,.46,1.19,0);
        profile(g,s,mat('#ce5220'),h,2.25,.1);
        for(const y of [.09,.19])g.add(box(2.26,.035,.038,trim,0,h+y,.13,false));
      }else if(i===4){
        s.moveTo(-1.32,0);s.bezierCurveTo(-.89,.04,-.83,1.02,0,1.02);s.bezierCurveTo(.83,1.02,.89,.04,1.32,0);
        profile(g,s,mat('#c27982'),h,2.7);
        g.add(ball(.13,trim,0,h+1.12,-.16));
      }else if(i===2||i===3){
        const rise=i===2?.75:1.04;
        s.moveTo(-1.32,0);s.lineTo(-1.06,rise);s.lineTo(1.06,rise);s.lineTo(1.32,0);
        profile(g,s,i===2?mat('#21554d'):slate,h,2.72);
        g.add(box(2.2,.065,2.76,iron,0,h+rise,-1.27));
        for(const x of [-.65,0,.65]){
          g.add(box(.43,.48,.21,trim,x,h+.27,.11));
          g.add(box(.34,.38,.04,iron,x,h+.27,.23));
          g.add(box(.27,.29,.02,warm,x,h+.27,.26,false));
          g.add(box(.028,.3,.025,iron,x,h+.27,.28,false));
          g.add(box(.5,.07,.35,iron,x,h+.52,.1));
        }
      }else{
        const rise=i===0?1.12:.84;
        s.moveTo(-1.33,0);s.lineTo(0,rise);s.lineTo(1.33,0);
        profile(g,s,i===0?mat('#c08a64'):bronze,h,2.7);
        for(const side of [-1,1]){
          const cap=box(Math.hypot(1.33,rise)+.12,.105,2.95,i===0?bronze:slate,side*.67,h+rise/2,-1.27);
          cap.rotation.z=-side*Math.atan(rise/1.33);g.add(cap);
        }
      }
      if([0,4,5].includes(i)){
        for(const [r,m,z] of [[.23,trim,.1],[.185,iron,.14],[.145,warm,.16]]){
          const ring=cyl(r,r,.06,m,0,h+.36,z,28);ring.rotation.x=Math.PI/2;g.add(ring);
        }
        g.add(box(.035,.31,.05,iron,0,h+.36,.21,false),box(.31,.035,.05,iron,0,h+.36,.21,false));
      }
      if([0,3,5].includes(i))g.add(box(.31,1.08,.41,bronze,.83,h+.59,-1.8),box(.4,.1,.5,iron,.83,h+1.12,-1.8));
      if(i!==1)g.add(box(2.61,.035,.07,warm,0,h-.14,.09,false));
    }
    // Asphalt, curb paint, crosswalk and pools of reflected shop light.
    const rng=randomStream(31);
    const asphalt=ctex(512,512,(ctx,w,h)=>{
      ctx.fillStyle='#2f3640';ctx.fillRect(0,0,w,h);
      for(let i=0;i<31000;i++){
        ctx.fillStyle=rng()>.5?'#b4c6f02a':'#0b0c1a55';
        ctx.fillRect(rng()*w,rng()*h,1+rng()*4,1);
      }
    },16,8);
    groundM.map=asphalt;groundM.roughness=.65;
    const paint=mat('#ebdfc6'),goldLine=mat('#ffbd56');
    for(let i=-9;i<=9;i++)if(i!==-3&&i!==2)scene.add(box(1.13,.008,.072,paint,i*2.15,.011,5.51,false));
    scene.add(box(52,.008,.06,goldLine,0,.01,3.84,false));
    for(const x of [-7.11,4.27])for(let i=0;i<9;i++)scene.add(box(1.46,.01,.23,paint,x,.016,4.14+i*.43,false));
    // Batch the repeated trees so their leaves and trunks cost only three draws.
    const treeParts = [[],[],[]];
    function tree(x,z,h){
      const shape = new T.Matrix4().makeScale(1,h*.65,1);
      treeParts[0].push(shape.setPosition(x,h*.325,z));
      for(let i=0;i<8;i++){
        const a=i*2.4,r=i===7?0:h*.155,size=h*(i===7?.24:.17);
        const leaf=new T.Matrix4().makeScale(size,size*1.27,size);
        treeParts[i%3?1:2].push(leaf.setPosition(x+Math.cos(a)*r,h*(i===7?.89:.59+i*.036),z+Math.sin(a)*r));
      }
    }
    [-15,-13.3,-11.9,11.95,13.3,15].forEach((x,i)=>tree(x,.5,3.4+(i%3)*.65));
    for(let i=-5;i<=5;i++)tree(i*2.7,-4.7,2.65+rng()*1.75);
    const leaves = new T.IcosahedronGeometry(1,1);
    treeParts.forEach((parts,i)=>{
      const geo=i?leaves:new T.CylinderGeometry(.06,.13,1,8);
      const instances=new T.InstancedMesh(geo,mat(['#553337','#143d37','#264737'][i],{flatShading:i>0}),parts.length);
      parts.forEach((matrix,j)=>instances.setMatrixAt(j,matrix));
      instances.castShadow=true;instances.frustumCulled=false;scene.add(instances);
    });
    // Ground floor shadows keep the façades connected to the paving.
    cases.forEach((c,i)=>{
      const g=new T.Group();g.position.x=(i-(cases.length-1)/2)*GAP;g.userData.i=i;
      (STYLES[c.id]||generic)(g,i,c);if(c.id!=='travion')roof(g,i);
      const shade=plane(3.7,1.65,new T.MeshBasicMaterial({map:haloTex,color:0x101020,opacity:.83,transparent:true,depthWrite:false}),0,.134,.21);
      shade.rotation.x=-Math.PI/2;g.add(shade);
      glows.push(pool(g,0,.143,1.01,3.65,3.5,0xffac55,.28));
      pool(g,0,.022,4.04,2.3,4.1,i%2?0xff9061:0x8db3ff,.12);
      g.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.userData.i=i;});
      scene.add(g);groups.push(g);
    });
    for(let i=0;i<=cases.length;i++){
      const x=(i-cases.length/2)*GAP,z=2.58;
      const post=new T.Group();post.position.set(x,0,z);scene.add(post);
      post.add(cyl(.026,.05,2.05,iron,0,1.13,0,10),cyl(.075,.105,.3,iron,0,.27,0,10));
      post.add(cyl(.15,.09,.075,iron,0,2.16,0,8),cyl(.13,.095,.285,warm,0,2.335,0,8),cyl(.035,.19,.12,iron,0,2.53,0,8),ball(.044,trim,0,2.62,0));
      lantern(post,0,2.32,.15,1.12);
      pool(post,0,.145,0,2.4,2.4,0xffb873,.31);
      pool(post,0,.023,2.17,.71,3.8,0xffb869,.24);
    }
    // Warm shopfronts against the blue-hour skyline.
    const night=true;
    scene.fog=new T.FogExp2(0x273646,.006);
    hemi.color.set(0xc2d7ee);hemi.groundColor.set(0xcfbfa9);hemi.intensity=.17;
    sun.color.set(0xb7d2ef);sun.intensity=.2;
    const rim=new T.DirectionalLight(0xa9c8ea,.16);rim.position.set(6,7,-4);scene.add(rim);
    groundM.color.set(0xffffff);walkM.color.set('#727983');curbM.color.set('#a7aaaf');tileM.color.set('#4d5663');
    uppers.forEach((m,i)=>{m.emissiveIntensity=i===1?.36:.86});
    nightE.forEach(([m,d,n])=>m.emissiveIntensity=n);
    nightB.forEach(([m,d,n])=>m.opacity=n);
    wins.forEach(m=>m.color.setScalar(.85));
    R.toneMappingExposure=.66;R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=true;
    if (document.fonts && document.fonts.load) document.fonts.load('700 60px Geologica').then(() => { signs.forEach(s => s.map.userData.draw()); redraws.forEach(t => t.userData.redraw()); need(); }).catch(() => {});

    // camera rig
    const tgt = new T.Vector3(), pos = new T.Vector3(), curT = new T.Vector3(), curP = new T.Vector3();
    let sel = 0, hover = -1, zoom = 0, travel = null;
    const accent = new T.PointLight(0xffcb8b, 1.15, 4.1, 2);
    scene.add(accent);
    function rig() {
      const n = narrow();
      const x = groups[sel].position.x;
      const offset = n ? 0 : T.MathUtils.clamp(x * .33,-2.5,2.5);
      tgt.set(x-offset, n ? 2.55 : 2.65, 0);
      pos.set(x-offset+(n ? 1.15 : 2.5), n ? 4.6 : 5.25, n ? 8.3 : 15.1);
      if (zoom) {
        tgt.lerp(new T.Vector3(x-.24,1.35,0),zoom);
        pos.lerp(new T.Vector3(x+.22,1.72,4.6),zoom);
      }
    }
    rig(); curT.copy(tgt); curP.copy(pos);
    let firstSize=true;
    function size() {
      const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
      R.setSize(w, h, false); if(!scene.background || Math.abs(cam.aspect-w/h)>.015) skyline(w/h); cam.aspect = w / h;
      cam.fov = narrow() ? 51 : 30; cam.updateProjectionMatrix(); rig(); if(firstSize){curT.copy(tgt);curP.copy(pos);firstSize=false;} need();
    }
    new ResizeObserver(size).observe(el);

    // interaction
    const ray = new T.Raycaster(), ndc = new T.Vector2();
    const pickables = []; groups.forEach(g => g.traverse(o => { if (o.isMesh && o.userData.i !== undefined) pickables.push(o); }));
    function pick(e) {
      const r = R.domElement.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, cam);
      const hit = ray.intersectObjects(pickables, false)[0];
      return hit ? hit.object.userData.i : -1;
    }
    let downX = 0, downT = 0;
    R.domElement.addEventListener('pointermove', e => {

      if (e.pointerType === 'mouse') {
        const h = pick(e);
        if (h !== hover) { hover = h; cb.onHover && cb.onHover(h); }
      }
      rig(); need();
    });
    R.domElement.addEventListener('pointerleave', () => { if (hover !== -1) { hover = -1; cb.onHover && cb.onHover(-1); } rig(); need(); });
    R.domElement.addEventListener('pointerdown', e => { downX = e.clientX; downT = performance.now(); });
    R.domElement.addEventListener('pointerup', e => {
      const dx = e.clientX - downX;
      if (Math.abs(dx) > 40 && e.pointerType !== 'mouse') { select(sel + (dx < 0 ? 1 : -1)); return; }
      if (performance.now() - downT > 600) return;
      const h = pick(e);
      if (h >= 0) { if (h !== sel) select(h); else open(h); }
    });

    function select(i, quiet) {
      if (opening) return;
      travel = quiet || reduce ? null : { start: performance.now(), fromP: curP.clone(), fromT: curT.clone() };
      sel = (i + groups.length) % groups.length; rig(); need();
      if (!quiet) cb.onSelect && cb.onSelect(sel);
      else cb.onSelect && cb.onSelect(sel, true);
    }
    let opening = false;
    function open(i) {
      if (opening) return;
      if (reduce || narrow()) { cb.onOpen(i); return; }
      opening = true; travel=null;
      const t0 = performance.now(), dur = 430;
      const step = now => {
        const k = Math.min(1, (now - t0) / dur); zoom = k * k * (3 - 2 * k); rig(); need();
        if (k < 1) requestAnimationFrame(step); else { cb.onOpen && cb.onOpen(i); zoom = 0; opening = false; rig(); curT.copy(tgt); curP.copy(pos); need(); }
      };
      requestAnimationFrame(step);
    }

    // render on demand
    function need() { last = performance.now(); if (!raf && visible) raf = requestAnimationFrame(frame); }
    function frame(now) {
      raf = 0;
      if (travel && !reduce) {
        const k = T.MathUtils.clamp((now - travel.start) / 460, 0, 1);
        const a = k*k*(3-2*k);
        curT.lerpVectors(travel.fromT,tgt,a);
        curP.lerpVectors(travel.fromP,pos,a);
        if(k===1) travel=null;
      } else {
        curT.copy(tgt); curP.copy(pos);
      }
      accent.position.set(groups[sel].position.x,2.1,1.45);
      wins.forEach((m,i)=>m.color.setScalar(i===sel ? 1 : .53));
      cam.position.copy(curP); cam.lookAt(curT);
      glows.forEach((m, i) => { const to = (i === sel) ? (night ? 0.59 : 0.22) : 0.18; m.opacity += (to - m.opacity) * (reduce ? 1 : .15); });
      signs.forEach((m, i) => { const to = (i === sel) ? 1.0 : (night ? 0.7 : 0.66); m.color.setScalar(m.color.r + (to - m.color.r) * (reduce ? 1 : .2)); });
      spin.forEach(p => { p.rotation.y += reduce ? 0 : 0.03; });
      R.render(scene, cam);
      const moving = !!travel || curP.distanceTo(pos) > 0.002 || curT.distanceTo(tgt) > 0.002;
      if (visible && (moving || (!reduce && now - last < 500))) raf = requestAnimationFrame(frame);
    }
    new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) need(); }).observe(el);
    size(); need();
    return { select, open, get sel() { return sel; } };
  };
  window.QSStreet = QSStreet;
})();

