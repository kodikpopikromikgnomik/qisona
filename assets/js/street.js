/* 3D-улица: шесть витрин = шесть проектов. В окнах — снимки настоящих интерфейсов.
   Рендер только по требованию: пока что-то движется или недавно был ввод. */
(function () {
  const QSStreet = {};
  QSStreet.init = function (el, cases, cb) {
    const T = window.THREE;
    if (!T) return null;
    let R;
    try { R = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
    if (!R.getContext()) return null;
    const narrow = () => el.clientWidth < 760;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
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
    const GAP = 2.85, W = 2.55;
    const heights = [3.4, 3.0, 3.8, 3.2, 3.6, 3.1];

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

    cases.forEach((c, i) => {
      const g = new T.Group(); g.position.x = (i - (cases.length - 1) / 2) * GAP; g.userData.i = i;
      const H = heights[i % heights.length];
      const facade = mat(mix(c.color, '#efe9df', i === 3 ? 0.55 : 0.78));
      const body = box(W, H, 2.6, facade, 0, H / 2, -1.3); body.userData.i = i; g.add(body);
      g.add(box(W + 0.12, 0.14, 2.75, mat(mix(c.color, '#1b1b1d', 0.35)), 0, H + 0.07, -1.3));
      // ground-floor storefront
      const frameM = mat('#1c1c1f', { roughness: 0.5, metalness: 0.3 });
      g.add(box(W - 0.24, 2.05, 0.1, frameM, 0, 1.08, 0.02));
      const winAspect = 1.5 / 1.62;
      const wm = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
      const win = new T.Mesh(new T.PlaneGeometry(1.5, 1.62), wm);
      win.position.set(-0.32, 1.06, 0.075); win.userData.i = i; g.add(win); wins.push(wm);
      tl.load(c.win, t => { t.encoding = T.sRGBEncoding; t.anisotropy = maxAniso; fit(t, winAspect); wm.map = t; wm.needsUpdate = true; need(); });
      // glass sheen
      const gl = new T.Mesh(new T.PlaneGeometry(1.5, 1.62), new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.08, roughness: 0.05, metalness: 0.9 }));
      gl.position.set(-0.32, 1.06, 0.085); g.add(gl);
      const door = box(0.56, 1.66, 0.06, mat(mix(c.color, '#111', 0.25), { roughness: 0.6 }), 0.83, 0.89, 0.09); g.add(door);
      g.add(box(0.04, 0.3, 0.05, mat('#d9c9a0', { metalness: 0.8, roughness: 0.3 }), 0.63, 0.95, 0.14, false));
      // awning
      const awM = mat(c.color, { roughness: 0.7 });
      const aw = box(W - 0.14, 0.05, 0.78, awM, 0, 2.27, 0.36); aw.rotation.x = 0.36; g.add(aw);
      g.add(box(W - 0.14, 0.2, 0.03, awM, 0, 2.06, 0.74));
      // sign
      const sm = new T.MeshBasicMaterial({ map: signTex(c.sign, mix(c.color, '#000', 0.08), '#fbf7ef'), toneMapped: false });
      const sign = new T.Mesh(new T.PlaneGeometry(W - 0.36, (W - 0.36) * 200 / 1024), sm);
      sign.position.set(0, 2.72, 0.02); sign.userData.i = i; g.add(sign); signs.push(sm);
      // upper floor windows
      const upM = mat('#2a2a2e', { roughness: 0.3, metalness: 0.2, emissive: new T.Color('#ffcf8a'), emissiveIntensity: 0 });
      uppers.push(upM);
      const rows = H > 3.3 ? 2 : 1;
      for (let r = 0; r < rows; r++) for (let k = 0; k < 3; k++) {
        const y = 3.15 + r * 0.55; if (y + 0.2 > H) continue;
        g.add(box(0.46, 0.36, 0.04, upM, -0.78 + k * 0.78, y, 0.01, false));
      }
      // planter
      const pot = new T.Mesh(new T.CylinderGeometry(0.17, 0.14, 0.32, 20), mat('#e8e1d4'));
      pot.position.set(-1.05, 0.28, 0.55); pot.castShadow = true; g.add(pot);
      const bush = new T.Mesh(new T.IcosahedronGeometry(0.24, 1), mat(i % 2 ? '#5f8a5a' : '#6f9a5e', { flatShading: true }));
      bush.position.set(-1.05, 0.6, 0.55); bush.castShadow = true; g.add(bush);
      // hover glow on the pavement
      const gm = new T.MeshBasicMaterial({ color: new T.Color(c.color), transparent: true, opacity: 0, depthWrite: false });
      const glow = new T.Mesh(new T.PlaneGeometry(W - 0.2, 2.6), gm);
      glow.rotation.x = -Math.PI / 2; glow.position.set(0, 0.13, 1.6); g.add(glow); glows.push(gm);
      scene.add(g); groups.push(g);
      // lamp post between shops
      if (i < cases.length - 1) {
        const lp = new T.Group(); lp.position.set(g.position.x + GAP / 2, 0, 3.22);
        const pole = new T.Mesh(new T.CylinderGeometry(0.035, 0.05, 2.7, 10), mat('#2b2b2e', { metalness: 0.6, roughness: 0.4 }));
        pole.position.y = 1.35; pole.castShadow = true; lp.add(pole);
        const lm = new T.MeshStandardMaterial({ color: 0xfff3d6, emissive: new T.Color('#ffd58a'), emissiveIntensity: 0 });
        const bulb = new T.Mesh(new T.SphereGeometry(0.13, 16, 12), lm); bulb.position.y = 2.75; lp.add(bulb); lamps.push(lm);
        scene.add(lp);
      }
    });

    // theme: day / night
    let night = false;
    function theme() {
      const d = document.documentElement.dataset.theme;
      night = d ? d === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
      const bg = new T.Color(night ? '#14130f' : '#e9e3d9');
      scene.background = bg; scene.fog = new T.Fog(bg, 18, 46);
      groundM.color.set(night ? '#25231f' : '#cfc8bc'); walkM.color.set(night ? '#2f2c27' : '#e2dbcf'); curbM.color.set(night ? '#3a362f' : '#bdb5a8');
      tileM.color.set(night ? '#3a362f' : '#cfc6b8');
      hemi.intensity = night ? 0.22 : 0.7; sun.intensity = night ? 0.18 : 1.15; sun.color.set(night ? '#9fb2ff' : '#fff0da');
      R.toneMappingExposure = night ? 1.25 : 1.0;
      uppers.forEach((m, i) => { m.emissiveIntensity = night ? (i % 3 === 1 ? 0.15 : 0.9) : 0; });
      lamps.forEach(m => { m.emissiveIntensity = night ? 2.2 : 0; });
      wins.forEach(m => m.color.setScalar(night ? 1.0 : 0.94));
      need();
    }
    theme();
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);
    new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if (document.fonts && document.fonts.load) document.fonts.load('700 60px Geologica').then(() => signs.forEach(s => s.map.userData.draw())).catch(() => {});

    // camera rig
    const tgt = new T.Vector3(), pos = new T.Vector3(), curT = new T.Vector3(), curP = new T.Vector3();
    let sel = 0, hover = -1, px = 0, py = 0, zoom = 0, sp = 0;
    function rig() {
      const n = narrow();
      const x = groups[sel].position.x;
      if (n) { tgt.set(x - 0.1 - sp * 1.2, 1.55, 0); pos.set(x + 2.6 - px * 0.6 - sp * 3, 3.1 + py * 0.3 + sp * 3.5, 9.2 - zoom * 4.5 - sp * 1.5); }
      else {
        const k = 0.28;
        tgt.set(x * k + 1.3 - sp * 3.2, 3.05 - sp * 1.6, -0.3);
        pos.set(x * k + 6.2 - px * 1.6 - sp * 7.5, 5.2 + py * 0.9 + sp * 6.5, 21.5 - zoom * 9 - sp * 4);
        if (zoom) { tgt.lerp(new T.Vector3(x, 1.2, 0), zoom); pos.lerp(new T.Vector3(x + 0.6, 1.6, 5.2), zoom * 0.9); }
      }
      if (n && zoom) { tgt.lerp(new T.Vector3(x, 1.1, 0), zoom); }
    }
    rig(); curT.copy(tgt); curP.copy(pos);
    function size() {
      const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
      R.setSize(w, h, false); cam.aspect = w / h;
      cam.fov = w / h < 0.9 ? 40 : 30; cam.updateProjectionMatrix(); rig(); need();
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
      const r = R.domElement.getBoundingClientRect();
      px = (e.clientX - r.left) / r.width - 0.5; py = (e.clientY - r.top) / r.height - 0.5;
      if (e.pointerType === 'mouse') {
        const h = pick(e);
        if (h !== hover) { hover = h; cb.onHover && cb.onHover(h); if (h >= 0) select(h, true); }
      }
      rig(); need();
    });
    R.domElement.addEventListener('pointerleave', () => { px = py = 0; if (hover !== -1) { hover = -1; cb.onHover && cb.onHover(-1); } rig(); need(); });
    R.domElement.addEventListener('pointerdown', e => { downX = e.clientX; downT = performance.now(); });
    R.domElement.addEventListener('pointerup', e => {
      const dx = e.clientX - downX;
      if (Math.abs(dx) > 40 && e.pointerType !== 'mouse') { select(sel + (dx < 0 ? 1 : -1)); return; }
      if (performance.now() - downT > 600) return;
      const h = pick(e);
      if (h >= 0) { if (h !== sel) select(h); open(h); }
    });

    function select(i, quiet) {
      sel = (i + groups.length) % groups.length; rig(); need();
      if (!quiet) cb.onSelect && cb.onSelect(sel);
      else cb.onSelect && cb.onSelect(sel, true);
    }
    let opening = false;
    function open(i) {
      if (opening) return; opening = true;
      const t0 = performance.now(), dur = reduce ? 1 : 620;
      const step = now => {
        const k = Math.min(1, (now - t0) / dur); zoom = k * k * (3 - 2 * k); rig(); need();
        if (k < 1) requestAnimationFrame(step); else { cb.onOpen && cb.onOpen(i); setTimeout(() => { zoom = 0; opening = false; rig(); curT.copy(tgt); curP.copy(pos); need(); }, 900); }
      };
      requestAnimationFrame(step);
    }

    // render on demand
    function need() { last = performance.now(); if (!raf && visible) raf = requestAnimationFrame(frame); }
    function frame(now) {
      raf = 0;
      const a = reduce ? 1 : 0.075;
      curT.lerp(tgt, a); curP.lerp(pos, a);
      cam.position.copy(curP); cam.lookAt(curT);
      glows.forEach((m, i) => { const to = (i === sel || i === hover) ? (night ? 0.38 : 0.22) : 0; m.opacity += (to - m.opacity) * 0.15; });
      signs.forEach((m, i) => { const to = (i === sel || i === hover) ? 1.0 : (night ? 0.9 : 0.86); m.color.setScalar(m.color.r + (to - m.color.r) * 0.2); });
      R.render(scene, cam);
      const moving = curP.distanceTo(pos) > 0.002 || curT.distanceTo(tgt) > 0.002;
      if (visible && (moving || now - last < 700)) raf = requestAnimationFrame(frame);
    }
    new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) need(); }).observe(el);
    size(); need();
    return { select, open, scroll(v) { if (Math.abs(v - sp) < 0.002) return; sp = v; rig(); need(); }, get sel() { return sel; } };
  };
  window.QSStreet = QSStreet;
})();
