// Map maths: projection, great circles, distances, and a camera that flies between two views.
const RAD = Math.PI / 180;
const EARTH_MILES = 3958.8;
const ARC_POINTS = 72;

export const project = ([lon, lat]) => [lon * RAD, -Math.log(Math.tan(Math.PI / 4 + (lat * RAD) / 2))];

const toVector = ([lon, lat]) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];
const toLonLat = ([x, y, z]) => [Math.atan2(y, x) / RAD, Math.atan2(z, Math.hypot(x, y)) / RAD];

function angleBetween(a, b) {
  const [u, v] = [toVector(a), toVector(b)];
  return Math.acos(Math.min(1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2]));
}

export const miles = (a, b) => angleBetween(a, b) * EARTH_MILES;

/** The shortest path over the globe, as projected points. */
export function arc(a, b) {
  const angle = angleBetween(a, b);
  const [u, v] = [toVector(a), toVector(b)];
  return Array.from({ length: ARC_POINTS + 1 }, (_, i) => {
    const t = i / ARC_POINTS;
    const [p, q] = [Math.sin((1 - t) * angle) / Math.sin(angle), Math.sin(t * angle) / Math.sin(angle)];
    return project(toLonLat(u.map((value, k) => value * p + v[k] * q)));
  });
}

/**
 * Smooth zooming and panning (van Wijk and Nuij, 2003): the camera pulls back as far as the trip
 * needs, then comes down. A view is [x, y, width].
 */
export function flight([x0, y0, w0], [x1, y1, w1]) {
  const RHO = 1.25;
  const [dx, dy] = [x1 - x0, y1 - y0];
  const d = Math.hypot(dx, dy);
  if (d < 1e-6) {
    const s = Math.log(w1 / w0) / RHO;
    return t => [x0 + t * dx, y0 + t * dy, w0 * Math.exp(RHO * t * s)];
  }
  const b0 = (w1 * w1 - w0 * w0 + RHO ** 4 * d * d) / (2 * w0 * RHO ** 2 * d);
  const b1 = (w1 * w1 - w0 * w0 - RHO ** 4 * d * d) / (2 * w1 * RHO ** 2 * d);
  const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0);
  const r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1);
  const length = (r1 - r0) / RHO;
  return t => {
    const s = t * length;
    const u = (w0 / (RHO ** 2 * d)) * (Math.cosh(r0) * Math.tanh(RHO * s + r0) - Math.sinh(r0));
    return [x0 + u * dx, y0 + u * dy, (w0 * Math.cosh(r0)) / Math.cosh(RHO * s + r0)];
  };
}
