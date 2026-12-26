import shell from './car.js';
import { match } from './match.js';
import * as T from './three.module.min.js';
import { build } from './model.js';
const V = (...a) => new T.Vector3(...a);
const clamp = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
export function create(set, links, state, context) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(34, 1, 0.36, 180);
  const canvas = context.canvas;
  const renderer = new T.WebGLRenderer({ canvas, context, antialias: true });
  const {
    steam,
    shade,
    sweep,
    cab,
    trailer,
    wheels,
    beams,
    pendant,
    card,
    lamp,
    garage,
    cafe,
    truck,
    wet,
    lights,
    gates,
  } = build(scene,shell);
  const loc = [garage, truck, cafe];
  const world = (i, ...a) => (i < 0 ? V(...a) : [...loc, card][i].localToWorld(V(...a)));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let expensive = 0,
    lightweight = false,
    overhead = false,
    timer,
    drive = state.route ? 1 : 0,
    runAt = 0,
    slow = 0,
    w,
    h,
    visible = true,
    frame,
    last = 0,
    flight,
    hover = -1,
    focus = [0, 0, 0],
    quality = 1,
    lost = false;
  const enabled = () => !lost && !state.paused && !reduced.matches;
  const size = () => {
    let W = set.clientWidth,
      H = set.clientHeight;
    if (!W || !H) return;
    w = W;
    h = H;
    camera.aspect = w / h;
    renderer.setPixelRatio(
      Math.min(1.5, devicePixelRatio) * (flight ? quality : Math.max(0.84, quality)),
    );
    renderer.setSize(w, flight && flight.id !== 'q' ? innerHeight : h, false);
  };
  const request = () => {
    if (!frame && enabled() && (visible || flight) && !document.hidden)
      frame = requestAnimationFrame(draw);
  };
  const screen = (v) => {
    v.project(camera);
    return [((1 + v.x) * w) / 2, ((1 - v.y) * h) / 2];
  };
  const shot = (id, p) => {
    let mobile = innerWidth <= 850 || innerWidth <= innerHeight;
    let dist = Math.max(43, 70 / (flight ? flight.rect.width / flight.rect.height : camera.aspect));
    scene.fog.near = dist + 3;
    scene.fog.far = dist + 65;
    let from = V(0, mobile ? dist * 0.42 : 12, dist),
      aim = V(0, mobile ? 3 : 5.1, 0);
    let dest = world(0, 3, 2.7, 3.55),
      mid = world(0, 3, 3, 12),
      target = world(0, 3, 0.12, 2);
    if (id === 'travion' || id === 'q') {
      let top = id === 'q';
      dest = V(0, Math.max(top ? 49 : 38, (top ? 46 : 33) / camera.aspect), 0.01);
      mid = V(top ? -8 : 13, 41, 27);
      target = V(0, 0, top ? 0 : -5);
    } else if (id === 'salamuri') {
      mid = world(2, -5.7, 2.25, 8);
      dest = world(2, -3.6, 1.52, 3.75);
      target = world(2, -3.6, 1.44, 2.72);
    }
    camera.near = id === 'salamuri' ? 0.05 : 0.3;
    card.rotation.y = -0.92 * (1 - smooth((p - 0.52) * 2.4));
    camera.position.copy(from).lerp(mid, p).lerp(mid.clone().lerp(dest, p), p);
    camera.lookAt(aim.lerp(target, smooth(p * (mobile ? 1.86 : 1.55))));
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };
  function draw(now) {
    frame = 0;
    let interval = now - last,
      dt = Math.min(0.1, interval / 1000);
    last = now;
    if (flight?.drawn && interval > 145 && ++expensive >= 3) lightweight = true;
    if (!w || !h || !enabled() || document.hidden || (!visible && !flight)) return;
    if (flight && flight.drawn && dt > 0.043 && ++slow >= 2 && quality > 0.48) {
      quality *= 0.7;
      size();
      wet.getRenderTarget().setSize(320, 180);
    }
    if (flight) flight.drawn = true;
    let t = flight && lightweight ? 1 : flight ? clamp((now - flight.start) / flight.duration) : 0;
    let p = flight?.reverse ? 1 - smooth(t) : flight ? smooth(t) : Number(overhead),
      id = flight?.id || (overhead ? 'q' : null);
    if (flight && id !== 'q') {
      let r = flight.rect,
        k = smooth(p * 2.7);
      set.style.top = r.top * (1 - k) + 'px';
      set.style.height = r.height + (innerHeight - r.height) * k + 'px';
      if (h !== set.clientHeight) {
        h = set.clientHeight;
        camera.aspect = w / h;
      }
    }
    shot(id, p);
    lamp.visible = !!state.menu && (!flight || flight.reverse || flight.id !== 'salamuri');
    pendant.intensity = 92 + focus[2] * 110;
    beams.forEach((b) => (b.material.opacity = 0.67 + focus[1] * 1.3));
    if (runAt && now > runAt) drive = smooth((now - runAt) / 3400);
    const d = drive * 3.1,
      a = d * 0.124;
    truck.position.set(1 - d * Math.sin(1.05 - a * 0.5), 0, -10 + d * Math.cos(1.05 - a * 0.5));
    truck.rotation.y = -1.05 + a * 0.43;
    cab.rotation.y = a * 0.53;
    trailer.rotation.y = -a * 0.25;
    wheels.forEach(({ rim, axle, steer }) => {
      rim.rotation.x = d / 0.55;
      axle.rotation.y = steer ? 0.32 * Math.sin(Math.PI * drive) : 0;
    });
    const time = now / 1000;
    const phase = time % 18;
    let steamAge = clamp((phase - 6) / 2);
    steam.visible = steamAge > 0 && steamAge < 1;
    steam.position.y = 0.23 + steamAge * 1.7;
    steam.material.opacity = 0.23 * Math.sin(steamAge * Math.PI);
    shade.visible = phase > 11 && phase < 15;
    shade.position.x = (phase - 13) * 2.65;
    sweep.visible = !id && (phase < 2 || time < 1.2);
    sweep.position.x = phase * 14 - 13;
    sweep.position.z = 10 - Math.abs(sweep.position.x) * 0.31;
    sweep.material.opacity = 0.38 * Math.sin((phase * Math.PI) / 2);
    if (!id && time < 1.2) {
      camera.position.z += 0.88 * (1 - smooth(time / 1.2));
      camera.updateMatrixWorld();
    }
    if (id === 'q') paintQ(p);
    focus.forEach(
      (v, i) => (focus[i] = T.MathUtils.lerp(v, Number(i === hover), Math.min(1, dt * 12))),
    );
    gates.forEach((g, i) => {
      let on = state.bay === (i ? '03' : '01');
      g.position.y = Math.max(
        focus[0] * 0.32,
        on ? 0.6 : 0,
        id === 'autoservice' ? smooth(p * 3) * 1.12 : 0,
      );
      lights[i].intensity = (on ? 118 : state.bay ? 4 : 26) + focus[0] * 20;
    });
    if (!flight && !overhead) {
      [world(0, 0, 1.6, 4), world(1, 0, 1, 4), world(2, 0, 1.5, 4)].forEach((v, i) => {
        let [x, y] = screen(v),
          l = links[i];
        let pad = l.offsetWidth / 2 + 15;
        x = Math.min(((i + 1) * w) / 3 - pad, Math.max((i * w) / 3 + pad, x));
        l.style.setProperty('--x', Math.max(pad, Math.min(w - pad, x)) + 'px');
        l.style.setProperty(
          '--lineH',
          Math.max(15, l.parentElement.offsetTop + l.offsetTop - y - 10) + 'px',
        );
      });
    }
    renderer.render(scene, camera);
    canvas.style.visibility = '';
    if (flight) {
      if (id !== 'q') {
        flight.trace?.(p);
        canvas.style.opacity = 1 - smooth((p - 0.76) / 0.24);
      }
      if (t >= 1) {
        let reverse = flight.reverse;
        if (id === 'q') {
          overhead = !reverse;
          cancel();
          size();
          request();
          return;
        }
        cancel();
        if (!reverse) document.querySelector('#case h1')?.focus({ preventScroll: true });
        else {
          size();
          request();
        }
        return;
      }
    }
    clearTimeout(timer);
    if (!flight && !overhead && !lightweight)
      timer = setTimeout(request, ((phase < 6 ? 6 : phase < 11 ? 11 : 18) - phase) * 1000 + 25);
    if (
      flight ||
      (!overhead &&
        !lightweight &&
        (phase < 2 || steam.visible || shade.visible || (runAt && drive < 1))) ||
      focus.some((v, i) => Math.abs(v - Number(i === hover)) > 0.01)
    )
      request();
  }
  function cancel() {
    const interrupted = !!flight;
    if (!set.closest('.final')) overhead = false;
    flight = null;
    set.classList.remove('flight');
    set.style.cssText = '';
    canvas.style.opacity = '';
    set.querySelectorAll('svg:not(.ring,.echo)').forEach((s) => s.remove());
    ring.style.display = overhead ? 'block' : 'none';
    if (set.parentElement === document.body) document.querySelector('#street').prepend(set);
    document.querySelector('#case').inert = false;
    return interrupted;
  }
  function play(id, reverse, repeat) {
    if (!enabled()) return;
    if (lightweight && id !== 'q') {
      if (reverse) {
        drive = state.route ? 1 : 0;
        runAt = 0;
        request();
      }
      return;
    }
    let rect = set.getBoundingClientRect();
    if (id !== 'q') {
      if (!reverse) rect = previousRect || rect;
      document.body.append(set);
      set.classList.add('flight');
      if (!reverse) document.querySelector('#case').inert = true;
      canvas.style.opacity = reverse ? 0 : 1;
      set.style.top = reverse ? '0px' : rect.top + 'px';
      set.style.height = reverse ? innerHeight + 'px' : rect.height + 'px';
    }
    flight = {
      id,
      rect,
      trace: id === 'q' || reverse ? null : match(set, id, screen, world),
      reverse,
      start: performance.now(),
      duration: id === 'q' ? 1750 : reverse ? 760 : repeat ? 650 : 1130,
    };
    size();
    request();
  }
  function sync() {
    canvas.hidden = !enabled();
    if (!enabled()) {
      overhead = false;
      cancel();
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      frame = 0;
      return;
    }
    size();
    request();
  }
  links.forEach((l, i) => {
    for (let ev of ['pointerenter', 'focus'])
      l.addEventListener(ev, () => {
        hover = i;
        if (!lightweight) request();
      });
    for (let ev of ['pointerleave', 'blur'])
      l.addEventListener(ev, () => {
        hover = -1;
        if (!lightweight) request();
      });
  });
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    lost = true;
    sync();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false;
    sync();
  });
  document.addEventListener('visibilitychange', request);
  new ResizeObserver(() => {
    if (!flight || w !== set.clientWidth) sync();
  }).observe(set);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    request();
  }).observe(set);
  let previousRect;
  const ring = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  ring.classList.add('ring');
  ring.innerHTML = '<path fill="none" stroke="#ff542f" stroke-linecap="round" stroke-width="6"/>';
  function paintQ(p) {
    ring.style.display = 'block';
    let t = clamp((p - 0.27) / 0.65);
    const points = Array.from({ length: 128 }, (_, i) => {
      const a = 3.45 - (i / 127) * 5.58;
      return screen(V(-9.3 * Math.sin(a), 0.12, -9.3 * Math.cos(a)));
    });
    const path = ring.firstChild;
    path.setAttribute(
      'd',
      points.map((q, i) => (i ? 'L' : 'M') + q.join(' ')).join(' ') +
        ' M' +
        screen(V(2, 0.1, 2)).join(' ') +
        ' L' +
        screen(V(11, 0.1, 11)).join(' '),
    );
    path.setAttribute('pathLength', '1');
    path.style.strokeDasharray = t + ' 1';
    ring.style.opacity = t;
    // A short second trace brings the road outline onto the contact mark.
    if (t === 1 && !flight?.reverse && flight && !flight.traced && !reduced.matches && !lightweight) {
      const icon = document.querySelector('#end img').getBoundingClientRect();
      const rect = set.getBoundingClientRect();
      const trace = ring.cloneNode(true);
      trace.classList.replace('ring', 'echo');
      trace.style.cssText =
        'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none';
      set.append(trace);
      trace.animate(
        [
          { opacity: 0.95, transform: 'none' },
          {
            opacity: 0,
            transform:
              'translate(' +
              (icon.left + icon.width / 2 - rect.left - w / 2) +
              'px,' +
              (icon.top + icon.height / 2 - rect.top - h / 2) +
              'px) scale(.08)',
          },
        ],
        { duration: 540, easing: 'ease-in-out' },
      ).onfinish = () => trace.remove();
      flight.traced = true;
    }
  }
  const ray = new T.Raycaster();
  const hits = loc.map((g, i) => {
    let box = new T.Mesh(
      new T.BoxGeometry(
        ...[
          [12, 5, 8],
          [3, 4, 15],
          [10, 5, 8],
        ][i],
      ),
    );
    box.position.y = 2;
    g.add(box);
    box.visible = false;
    return box;
  });
  function pick(e) {
    if (flight || overhead) return -1;
    let r = canvas.getBoundingClientRect();
    ray.setFromCamera(
      { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: 1 - ((e.clientY - r.top) / r.height) * 2 },
      camera,
    );
    return hits.indexOf(ray.intersectObjects(hits, false)[0]?.object);
  }
  function highlight(i) {
    if (hover === i) return;
    hover = i;
    canvas.style.cursor = i < 0 ? '' : 'pointer';
    links.forEach((l, j) => l.classList.toggle('active', i === j));
    request();
  }
  canvas.onpointermove = (e) => highlight(pick(e));
  canvas.onpointerleave = () => highlight(-1);
  canvas.onclick = (e) => links[pick(e)]?.click();
  canvas.style.visibility = 'hidden';
  set.append(canvas, ring);
  return {
    cancel,
    sync,
    finale(show) {
      if (enabled()) {
        cancel();
        play('q', !show);
      }
    },
    prepare(id) {
      previousRect = set.getBoundingClientRect();
      let repeat = state['seen_' + id];
      return () => play(id, false, repeat);
    },
    back(id) {
      if (state.route && drive === 0) runAt = performance.now() + 850;
      play(id, true);
    },
  };
}
