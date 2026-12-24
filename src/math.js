const PI = Math.PI,
  tau = 2 * PI,
  { sin, cos, round: R, floor: F, sqrt, abs, min, max, hypot, atan2 } = Math;
const rand = (a, b) => a + (b - a) * Math.random(),
  clamp = (x, a, b) => max(a, min(x, b));
function seeded(s) {
  return (a = 0, b = 1) => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return a + ((b - a) * s) / 4294967296;
  };
}
const dist = (a, b) => hypot(a.x - b.x, a.y - b.y),
  angle = (a, b) => atan2(b.y - a.y, b.x - a.x),
  near = (a, b, r) =>
    abs(a.x - b.x) < r && abs(a.y - b.y) < r && dist(a, b) < r;

export {
  R,
  min,
  max,
  abs,
  sqrt,
  F,
  sin,
  cos,
  tau,
  seeded,
  PI,
  rand,
  clamp,
  near,
  angle,
  dist,
  atan2,
  hypot,
};
