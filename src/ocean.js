import { g } from "./canvas.js";
import { F, R, clamp, rand, seeded, sin, tau } from "./math.js";
import { box, line, oval, poly, sprite, stamp } from "./pixels.js";
import { state } from "./state.js";
function sea() {
  let c = sprite(512, 512, () => {
    const z = seeded(3192),
      arr = Array.from({ length: 4096 }, () => z(-1, 1)),
      at = (x, y) => arr[(x & 63) + (y & 63) * 64];
    function noise(x, y, n) {
      x *= n / 512;
      y *= n / 512;
      let i = F(x),
        j = F(y),
        u = x - i,
        v = y - j;
      u = u * u * (3 - 2 * u);
      v = v * v * (3 - 2 * v);
      let p = (x, y) => at(x % n, y % n);
      return (
        (p(i, j) * (1 - u) + p(i + 1, j) * u) * (1 - v) +
        (p(i, j + 1) * (1 - u) + p(i + 1, j + 1) * u) * v
      );
    }
    let cols = [
      "#092753",
      "#092e5c",
      "#083664",
      "#073d70",
      "#074576",
      "#074f81",
      "#065887",
      "#05618f",
      "#056d98",
      "#047ba0",
      "#0283a0",
      "#058da6",
      "#0d9ba7",
    ];
    for (let y = 0; y < 512; y++)
      for (let x = 0; x < 512; x++) {
        let a =
          6 +
          noise(x, y, 4) * 4 +
          noise(x, y, 8) * 2 +
          noise(x, y * 2, 16) * 1.15 +
          noise(x, y * 2, 64) * 0.55;
        box(x, y, 1, 1, cols[clamp(F(a), 0, 12)]);
      }
    for (let i = 0; i < 5000; i++) {
      let x = z(0, 512),
        y = z(0, 512),
        w = z(2, 14),
        c = i % 3 ? "#03183924" : "#50e0ef24";
      box(x, y, w, 1, c);
      if (i % 4 === 0) {
        box(x + w, y - 1, w * 0.6, 1, c);
        box(x - 3, y + 1, 4, 1, c);
      }
    }
  });
  return c;
}
const water = sea(),
  sparkles = Array.from({ length: 430 }, () => [
    rand(0, 512),
    rand(0, 512),
    rand(0, tau),
    rand(1, 7),
  ]);
function sparkle(x, y, r, c) {
  box(x - r, y, 2 * r + 1, 1, c);
  box(x, y - r, 1, 2 * r + 1, c);
  if (r > 2) box(x - 1, y - 1, 3, 3, c);
}
function drawWater(l, t) {
  for (let j = F(t / 512) * 512; j < t + state.height; j += 512)
    for (let i = F(l / 512) * 512; i < l + state.width; i += 512) {
      stamp(water, i - l, j - t);
      for (let [x, y, k, w] of sparkles) {
        let u = x + i - l,
          v = y + j - t,
          a = sin(k * 21 + state.time * 2.3);
        if (
          u < -8 ||
          u > state.width + 8 ||
          v < -8 ||
          v > state.height + 8 ||
          a < -0.43
        )
          continue;
        let px = u + sin(state.time + k) * 3,
          py = v + sin(state.time * 1.6 + k);
        box(px, py, w, 1, a > 0.9 ? "#74ebf4" : "#21b2ce91");
        if (w > 4) {
          box(px - 4, py + 1, 3, 1, "#50e0ed99");
          box(px + w + 1, py - 1, 2, 1, "#60deef77");
        }
        if (w < 2.4 && a > 0.83) sparkle(px, py, R((a - 0.83) * 15), "#cefaff");
      }
    }
}
const whale = sprite(170, 80, () => {
  const c = "#061938";
  poly(c, 1, 7, 21, 13, 36, 33, 36, 46, 21, 67, 0, 75, 13, 52, 23, 40, 13, 27);
  poly(c, 26, 37, 58, 33, 113, 13, 116, 66, 58, 47, 26, 43);
  oval(121, 40, 46, 27, c);
  poly(c, 92, 24, 73, 2, 92, 7, 115, 23);
  poly(c, 97, 56, 76, 79, 100, 73, 123, 54);
  for (let i = 0; i < 6; i++) line(135 + i * 3, 32, 148 + i * 2, 41, "#0a4564");
  box(148, 50, 3, 2, "#71ebe8");
});
function weather() {
  if (state.wave === 1) return;
  box(
    0,
    0,
    state.width,
    state.height,
    ["", "", "#03584855", "#19094580", "#0905279a", "#40032975"][state.wave],
  );
  if (state.wave === 2 || state.wave === 5) {
    let t = (state.elapsed % 15) / 15;
    g.globalAlpha = 0.5;
    stamp(
      whale,
      t * (state.width + 215) - 180,
      state.height * 0.49 - 40 + sin(state.time) * 7,
    );
    g.globalAlpha = 1;
  }
  for (let i = 0; i < 135; i++) {
    let x =
        (i * 1031.37 +
          state.time * (state.wave === 3 ? -58 : 9) +
          state.width * 1000) %
        (state.width + 15),
      y =
        (i * 511.34 +
          state.time * (state.wave === 3 ? 145 : -16) +
          state.height * 1000) %
        (state.height + 12);
    if (state.wave === 3) line(x, y, x - 2, y + 6, "#a9eaff40");
    else if (i < 68 && sin(i + state.time) > 0)
      box(
        x,
        y,
        2,
        1,
        state.wave === 2
          ? "#8dffbeaa"
          : state.wave === 4
            ? "#ee99ff99"
            : "#ff804cbb",
      );
  }
}

export { sparkle, weather, drawWater };
