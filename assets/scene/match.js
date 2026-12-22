// Continue projected contours in screen space until the HTML is in place.
export function match(set, id, project, world) {
  const garage = id === 'autoservice',
    route = id === 'travion',
    end = id === 'q';
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.style.cssText =
    'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible;stroke:none';
  svg.innerHTML =
    '<path fill="none" stroke="#ff542f" stroke-width="4"/><path fill="none" stroke="white" stroke-width="2"/>';
  set.append(svg);
  const [line, extra] = svg.children;
  const dest = document.querySelector(
    garage ? '.schedule' : route ? '.map svg' : end ? '#end img' : '.console iframe',
  );
  return (p) => {
    let t = Math.max(0, Math.min(1, (p - 0.58) / 0.36));
    svg.style.opacity = Math.min(1, t * 5, (1 - p) * 14);
    if (!t || !dest) return;
    const b = dest.getBoundingClientRect(),
      outer = set.getBoundingClientRect();
    const x = b.left - outer.left,
      y = b.top - outer.top,
      w = b.width,
      h = b.height;
    function point(v, X, Y) {
      let [a, b] = project(v);
      return [a + (X - a) * t, b + (Y - b) * t].join(' ');
    }
    if (route) {
      const path = dest.querySelector('path');
      const len = path.getTotalLength();
      line.setAttribute(
        'd',
        Array.from({ length: 42 }, (_, i) => {
          const a = 4 + i / 22,
            q = path.getPointAtLength((len * i) / 41);
          return (
            (i ? 'L' : 'M') +
            point(
              world(-1, 9.3 * Math.sin(a), 0.04, 9.3 * Math.cos(a)),
              x + (q.x * w) / 300,
              y + (q.y * h) / 70,
            )
          );
        }).join(' '),
      );
      line.setAttribute('stroke', t < 0.2 ? 'white' : '#ff542f');
    } else {
      const corner = (u, v) =>
        point(
          garage
            ? world(0, 1 + u * 4, 0.14, 0.5 + v * 2.96)
            : world(3, (u - 0.5) * 0.46, (0.5 - v) * 0.66, 0.018),
          x + w * u,
          y + h * v,
        );
      line.setAttribute(
        'd',
        'M' + corner(0, 0) + 'L' + corner(1, 0) + 'L' + corner(1, 1) + 'L' + corner(0, 1) + 'Z',
      );
      line.setAttribute('stroke', garage ? '#def6ff' : '#ffe3bd');
      line.setAttribute('fill', garage ? '#202936' : '#fff4df');
      line.setAttribute('fill-opacity', t * 0.81);
      if (garage) extra.setAttribute('d', 'M' + corner(0.5, 0) + 'L' + corner(0.5, 1));
    }
  };
}
