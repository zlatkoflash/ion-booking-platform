/* Walks in Town — schematic route maps. Plain script (no React): window.WIT_MAP.
   svg(stops, opts) -> self-contained SVG string. stops = a data.js route array
   ({ n, name, d, top, geo: [lat, lon] }); stop 1 renders as the WIT footprint
   (where the walk begins), later stops as numbered dots, top:true gets a yellow
   ring. Real coordinates, schematic on purpose — production swaps in a real map
   provider. v44 (owner feedback Aug 19): a deterministic 2.5D city fabric —
   extruded building blocks aligned to the route's dominant street angle, streets
   carved along and across the route, piazza clearings at top stops — so the map
   reads as a city rather than points in empty space; and opts.photo pins the
   meeting-point photo in a bubble beside stop 1. Colors resolve from CSS tokens
   at call time so the same string also works in the voucher-PDF popup. */
const v = (n: any, fb: any) => { const x = getComputedStyle(document.documentElement).getPropertyValue(n).trim(); return x || fb; };
const ARNO = [[11.2360, 43.7726], [11.2430, 43.7706], [11.2480, 43.7692], [11.2531, 43.7679], [11.2575, 43.7668], [11.2620, 43.7660], [11.2690, 43.7659], [11.2760, 43.7670]];
/* The WIT logo mark: a footprint whose heel is the location pin (yellow in
   the brand lockup) — 4 toes + pin heel with a punched hole, fill-rule evenodd. */
const FOOT = 'M1.5,-2.9 a5.9,5.9 0 0 1 5.9,5.9 c0,3.4 -2.7,6 -5.9,9.5 c-3.2,-3.5 -5.9,-6.1 -5.9,-9.5 a5.9,5.9 0 0 1 5.9,-5.9 Z M1.5,0.6 a2.4,2.4 0 1 0 0,4.8 a2.4,2.4 0 1 0 0,-4.8 Z M3.5,-8 a2.75,3.45 0 1 0 5.5,0 a2.75,3.45 0 1 0 -5.5,0 Z M-0.3,-9.9 a1.85,2.3 0 1 0 3.7,0 a1.85,2.3 0 1 0 -3.7,0 Z M-4.1,-9 a1.55,1.95 0 1 0 3.1,0 a1.55,1.95 0 1 0 -3.1,0 Z M-7.3,-6.9 a1.35,1.7 0 1 0 2.7,0 a1.35,1.7 0 1 0 -2.7,0 Z';
const esc = (t: any) => String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
let UID = 0;
function footprint(size: any, fg: any, bg: any) {
  const solid = bg && bg !== 'none' && bg !== 'transparent';
  return '<svg width="' + size + '" height="' + size + '" viewBox="-13 -13.5 26 26.5">' + (solid ? '<circle r="12.9" fill="' + bg + '"></circle>' : '') + '<g transform="scale(' + (solid ? 0.78 : 0.95) + ')"><path d="' + FOOT + '" fill="' + fg + '" fill-rule="evenodd"></path></g></svg>';
}
function svg(stops: any, o: any) {
  o = o || {};
  const pts = (stops || []).filter((s: any) => s.geo && s.geo.length === 2);
  if (pts.length < 2) return '';
  const W = o.w || 640, H = o.h || 300, pad = o.pad || 48;
  const navy = v('--wit-navy-800', '#14304f'), yellow = v('--wit-yellow-500', '#ffc73d'), deep = v('--wit-yellow-700', '#a06e00');
  const GROUND = '#f5f1e8', TOP = '#eae1cc', SIDE = '#d6cab0';
  const k = Math.cos(pts[0].geo[0] * Math.PI / 180);
  const X = (g: any) => g[1] * k, Y = (g: any) => g[0];
  const xs = pts.map((p: any) => X(p.geo)), ys = pts.map((p: any) => Y(p.geo));
  const minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs), minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
  const dx = Math.max(maxX - minX, 0.0004), dy = Math.max(maxY - minY, 0.0004);
  const s = Math.min((W - pad * 2) / dx, (H - pad * 2) / dy);
  const px = (g: any) => (X(g) - minX) * s + (W - dx * s) / 2;
  const py = (g: any) => (maxY - Y(g)) * s + (H - dy * s) / 2;
  const P = pts.map((p: any) => [px(p.geo), py(p.geo)]);
  const RIV = ARNO.map((a: any) => [px([a[1], a[0]]), py([a[1], a[0]])]);
  const pt = (q: any) => q[0].toFixed(1) + ',' + q[1].toFixed(1);
  const riverPts = RIV.map(pt).join(' ');
  const routePts = P.map(pt).join(' ');

  /* meeting-photo bubble geometry first, so the city fabric clears around it */
  let ph = null;
  if (o.photo) {
    const cx = Math.round(Math.max(42, Math.min(W - 42, P[0][0] + (P[0][0] < W * 0.55 ? 62 : -62))));
    const cy = Math.round(Math.max(44, Math.min(H - 58, P[0][1] + (P[0][1] < H * 0.5 ? 46 : -52))));
    ph = { cx, cy, r: 27 };
  }

  /* deterministic 2.5D city fabric — seeded by the route so it never flickers */
  let seed = (W * 7 + H) >>> 0;
  pts.forEach((p: any) => { seed = (seed * 31 + Math.round(p.geo[0] * 1e4) + Math.round(p.geo[1] * 1e4)) >>> 0; });
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const d2s = (x: any, y: any, a: any, b: any) => { const ux = b[0] - a[0], uy = b[1] - a[1]; const L = ux * ux + uy * uy || 1; let t = ((x - a[0]) * ux + ((y - a[1]) * uy)) / L; t = t < 0 ? 0 : t > 1 ? 1 : t; const qx = a[0] + t * ux - x, qy = a[1] + t * uy - y; return qx * qx + qy * qy; };
  const near = (x: any, y: any, poly: any, r: any) => { const r2 = r * r; for (let i = 0; i < poly.length - 1; i++) if (d2s(x, y, poly[i], poly[i + 1]) < r2) return true; return false; };
  let ang = 0, best = -1;
  for (let i = 0; i < P.length - 1; i++) { const ux = P[i + 1][0] - P[i][0], uy = P[i + 1][1] - P[i][1], L = ux * ux + uy * uy; if (L > best) { best = L; ang = Math.atan2(uy, ux); } }
  const ca = Math.cos(ang), sa = Math.sin(ang), deg = (ang * 180 / Math.PI).toFixed(1);
  const diag = Math.sqrt(W * W + H * H) / 2;
  let blocks = '';
  for (let u = -diag; u <= diag; u += 29) {
    for (let w2 = -diag; w2 <= diag; w2 += 23) {
      if (rnd() < 0.15) continue; /* piazza gaps in the fabric */
      const x = W / 2 + (u + (rnd() - 0.5) * 8) * ca - (w2 + (rnd() - 0.5) * 7) * sa;
      const y = H / 2 + (u + (rnd() - 0.5) * 8) * sa + (w2 + (rnd() - 0.5) * 7) * ca;
      const bw = 11 + rnd() * 10, bh = 8 + rnd() * 7;
      if (x < 8 || x > W - 8 || y < 8 || y > H - 16) continue;
      if (near(x, y, RIV, 25) || near(x, y, P, 15)) continue;
      let clear = true;
      for (let i = 0; i < P.length; i++) { const qx = P[i][0] - x, qy = P[i][1] - y; if (qx * qx + qy * qy < 900) { clear = false; break; } }
      if (clear && ph) { const qx = ph.cx - x, qy = ph.cy - y; if (qx * qx + qy * qy < 2116) clear = false; }
      if (!clear) continue;
      const hw = (bw / 2).toFixed(1), hh = (bh / 2).toFixed(1);
      blocks += '<g transform="translate(' + x.toFixed(0) + ',' + y.toFixed(0) + ') rotate(' + deg + ')"><rect x="-' + hw + '" y="-' + hh + '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1) + '" fill="' + SIDE + '" transform="translate(2.2,3)"></rect><rect x="-' + hw + '" y="-' + hh + '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1) + '" fill="' + TOP + '"></rect></g>';
    }
  }
  /* streets carved through the fabric: along each route leg (extended past both
     ends) plus a cross street at every other stop */
  let streets = '';
  const lerp = (a: any, b: any, f: any) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  for (let i = 0; i < P.length - 1; i++) {
    const A = lerp(P[i], P[i + 1], -1.5), B = lerp(P[i], P[i + 1], 2.5);
    streets += '<line x1="' + A[0].toFixed(0) + '" y1="' + A[1].toFixed(0) + '" x2="' + B[0].toFixed(0) + '" y2="' + B[1].toFixed(0) + '" stroke="' + GROUND + '" stroke-width="12" stroke-linecap="round"></line>';
  }
  for (let i = 0; i < P.length; i += 2) {
    const j = Math.min(Math.max(i, 1), P.length - 1);
    const ux = P[j][0] - P[j - 1][0], uy = P[j][1] - P[j - 1][1], L = Math.sqrt(ux * ux + uy * uy) || 1;
    const nx = -uy / L, ny = ux / L;
    streets += '<line x1="' + (P[i][0] - nx * 170).toFixed(0) + '" y1="' + (P[i][1] - ny * 170).toFixed(0) + '" x2="' + (P[i][0] + nx * 170).toFixed(0) + '" y2="' + (P[i][1] + ny * 170).toFixed(0) + '" stroke="' + GROUND + '" stroke-width="8" stroke-linecap="round"></line>';
  }
  /* piazza clearings under the don't-miss stops */
  let plazas = '';
  pts.forEach((p: any, i: any) => { if (p.top) plazas += '<circle cx="' + P[i][0].toFixed(0) + '" cy="' + P[i][1].toFixed(0) + '" r="22" fill="' + GROUND + '"></circle>'; });

  const label = (p: any, x: any, y: any, i: any) => {
    const name = esc(String(p.name || '').replace(/\s*\(.*?\)\s*/, '').slice(0, 26));
    const flip = x > W - 150;
    const ly = i === 0 ? y + 4 : (i % 2 ? y - 11 : y + 15);
    return '<text x="' + (flip ? x - 18 : x + 18).toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="' + (flip ? 'end' : 'start') + '" font-size="11" font-weight="700" fill="' + navy + '" stroke="#fff" stroke-width="3.5" paint-order="stroke" font-family="inherit">' + name + '</text>';
  };
  let marks = '';
  pts.forEach((p: any, i: any) => {
    const x = P[i][0], y = P[i][1];
    if (i === 0) {
      marks += '<circle cx="' + x + '" cy="' + y + '" r="13.5" fill="' + yellow + '" stroke="#fff" stroke-width="2.5"></circle><g transform="translate(' + x + ',' + y + ') scale(0.8)"><path d="' + FOOT + '" fill="' + navy + '" fill-rule="evenodd"></path></g>' + label(p, x, y, i);
    } else {
      marks += (p.top ? '<circle cx="' + x + '" cy="' + y + '" r="14.5" fill="none" stroke="' + yellow + '" stroke-width="2.5"></circle>' : '') +
        '<circle cx="' + x + '" cy="' + y + '" r="10.5" fill="' + navy + '" stroke="#fff" stroke-width="2"></circle><text x="' + x + '" y="' + (y + 3.8) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#fff" font-family="inherit">' + (p.n != null ? p.n : i + 1) + '</text>' + label(p, x, y, i);
    }
  });

  /* meeting-point photo bubble tethered to stop 1 */
  let photoEl = '';
  if (ph) {
    const id = 'witmp' + (++UID);
    const ux = ph.cx - P[0][0], uy = ph.cy - P[0][1], L = Math.sqrt(ux * ux + uy * uy) || 1;
    photoEl = '<line x1="' + (P[0][0] + ux / L * 16).toFixed(1) + '" y1="' + (P[0][1] + uy / L * 16).toFixed(1) + '" x2="' + (ph.cx - ux / L * (ph.r + 4)).toFixed(1) + '" y2="' + (ph.cy - uy / L * (ph.r + 4)).toFixed(1) + '" stroke="' + navy + '" stroke-width="1.5" stroke-dasharray="1 4" stroke-linecap="round" opacity="0.65"></line>' +
      '<circle cx="' + ph.cx + '" cy="' + ph.cy + '" r="' + (ph.r + 3) + '" fill="#fff" stroke="' + yellow + '" stroke-width="2.5"></circle>' +
      '<clipPath id="' + id + '"><circle cx="' + ph.cx + '" cy="' + ph.cy + '" r="' + ph.r + '"></circle></clipPath>' +
      '<image href="' + esc(o.photo) + '" x="' + (ph.cx - ph.r) + '" y="' + (ph.cy - ph.r) + '" width="' + (ph.r * 2) + '" height="' + (ph.r * 2) + '" preserveAspectRatio="xMidYMid slice" clip-path="url(#' + id + ')"></image>' +
      '<text x="' + ph.cx + '" y="' + (ph.cy + ph.r + 15) + '" text-anchor="middle" font-size="9.5" font-weight="800" fill="' + navy + '" stroke="#fff" stroke-width="3.5" paint-order="stroke" font-family="inherit">Meeting point</text>';
  }

  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="display:block;background:' + GROUND + '" role="img" aria-label="Schematic route map">' +
    blocks + streets + plazas +
    '<polyline points="' + riverPts + '" fill="none" stroke="#cadded" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"></polyline>' +
    '<polyline points="' + routePts + '" fill="none" stroke="' + navy + '" stroke-width="3" stroke-dasharray="1 8" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"></polyline>' +
    marks + photoEl +
    '<text x="' + (W - 12) + '" y="' + (H - 10) + '" text-anchor="end" font-size="9.5" font-weight="600" fill="' + deep + '" stroke="' + GROUND + '" stroke-width="3" paint-order="stroke" font-family="inherit">Schematic — not to scale</text></svg>';
}
export const WIT_MAP = { svg, footprint };