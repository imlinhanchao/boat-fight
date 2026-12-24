import { g } from "./canvas.js";
import {
  bitmap,
  box,
  cat,
  dot,
  glow,
  gold,
  ink,
  line,
  oval,
  poly,
  red,
  rust,
  sprite,
  white,
} from "./pixels.js";
import { F, PI, R, cos, min, seeded, sin, sqrt, tau } from "./math.js";
function flag(x, y, c, shade, n) {
  poly(
    ink,
    x,
    y,
    x - 7,
    y - 1,
    x - 17,
    y + n,
    x - 13,
    y + 3 + n,
    x - 17,
    y + 7 + n,
    x - 6,
    y + 6,
    x,
    y + 7,
  );
  poly(
    shade,
    x - 1,
    y + 1,
    x - 7,
    y,
    x - 15,
    y + n + 1,
    x - 12,
    y + 3 + n,
    x - 15,
    y + 6 + n,
    x - 6,
    y + 5,
    x - 1,
    y + 6,
  );
  poly(
    c,
    x - 1,
    y + 1,
    x - 7,
    y,
    x - 15,
    y + n + 1,
    x - 11,
    y + 3 + n,
    x - 6,
    y + 3,
    x - 1,
    y + 5,
  );
  line(x - 6, y, x - 2, y + 1, "#ff9255");
}
function sail(x, y, w, h, enemy, mark, n, style = 0) {
  const colors = enemy
    ? ["#402263", "#673595", "#9850bc", "#cd78ee"]
    : [
        ["#b05230", "#dc8744", "#ffcc74", "#fff2b8"],
        ["#116987", "#099388", "#47e8b2", "#baffdc"],
        ["#522581", "#783bd1", "#b489fa", "#f4cdff"],
        ["#b52b32", "#e74736", "#ff7953", "#ffec9f"],
      ][style];
  for (let j = 0; j < h; j++) {
    let t = j / h,
      b = sin(t * PI),
      left = R(x - t * 4 + b * (3 + n * 0.4)),
      right = R(x + w + b * 3 - t);
    box(left - 1, y + j, right - left + 3, 1, ink);
    box(left, y + j, right - left + 1, 1, colors[0]);
    box(left + 1, y + j, right - left - 1, 1, colors[1]);
    if (j < h - 2) box(left + 2, y + j, right - left - 3, 1, colors[2]);
    if (j > 0 && j < h - 4)
      box(left + 4, y + j, right - left - 6, 1, colors[3]);
    if (j === 2 || j === h - 3)
      box(
        left,
        y + j,
        right - left + 1,
        1,
        enemy ? "#ac69e5" : ["#ed6041", "#178fb5", "#783bd1", "#f03533"][style],
      );
  }
  line(x - 3, y - 1, x + w + 2, y - 1, ink, 2);
  line(x - 2, y - 1, x + w + 1, y - 1, "#985330");
  box(x - 3, y - 1, 2, 1, gold);
  box(x + w + 1, y - 1, 2, 1, gold);
  line(x - 5, y + h, x + w - 1, y + h, ink);
  if (mark) {
    if (enemy)
      bitmap(
        x + F(w / 2) - 5,
        y + F(h / 2) - 5,
        { a: white, o: "#34143f" },
        "...aaaaaaa...",
        ".aaaaaaaaaaa.",
        "aaaaaaaaaaaaa",
        "aaaaaaaaaaaaa",
        "aaoooaaaoooaa",
        "aaoooaaaoooaa",
        "aaoooaaaoooaa",
        ".aaaaaoaaaaa.",
        "...aaaaaaa...",
        "...aa.a.aa...",
      );
    else cat(x + F(w / 2) - 3, y + F(h / 2) - 3, "#432439", "#ffce65");
  }
}
function ship(enemy, n, style = 0) {
  return sprite(74, 72, () => {
    let wood = enemy ? "#41254e" : "#843521",
      trim = enemy ? "#ca70ed" : gold,
      hi = enemy ? "#673579" : "#c26526",
      light = enemy ? "#77fff6" : white;
    // Rigging, bowsprit and masts
    line(51, 53, 70, 42, ink, 3);
    line(52, 53, 70, 42, hi);
    line(53, 53, 71, 42, trim);
    for (let [x, y] of [
      [16, 23],
      [34, 5],
      [53, 22],
    ]) {
      line(x, y, 3 + x - 16, 49, ink);
      line(x, y + 2, x + 17, 45, ink);
      box(x - 1, y, 4, 49 - y, ink);
      box(x, y, 2, 49 - y, hi);
      box(x, y, 1, 49 - y, trim);
      box(x - 1, y, 3, 2, trim);
    }
    flag(
      34,
      5,
      enemy ? "#ae4fdd" : [red, "#4affdc", "#cb76ff", "#ffda30"][style],
      enemy ? "#581e7b" : "#a51436",
      n,
    );
    line(6, 37, 64, 51, ink);
    line(8, 42, 65, 49, ink);
    // Raised stern
    poly(
      ink,
      4,
      40,
      19,
      42,
      24,
      48,
      48,
      48,
      52,
      45,
      67,
      44,
      63,
      55,
      55,
      63,
      47,
      66,
      15,
      66,
      8,
      61,
      6,
      53,
    );
    poly(
      wood,
      6,
      42,
      18,
      44,
      23,
      50,
      50,
      50,
      53,
      47,
      64,
      46,
      60,
      55,
      53,
      62,
      46,
      64,
      16,
      64,
      10,
      59,
    );
    poly(
      hi,
      8,
      43,
      18,
      44,
      24,
      49,
      48,
      49,
      54,
      46,
      64,
      46,
      60,
      52,
      53,
      54,
      20,
      55,
      9,
      52,
    );
    for (let j = 0; j < 3; j++) {
      line(11 + j, 55 + j * 3, 51 - j, 55 + j * 3, "#421f29");
      line(51 - j, 55 + j * 3, 59 - j, 52 + j * 3, "#411d28");
    }
    poly(
      ink,
      5,
      46,
      17,
      47,
      20,
      52,
      52,
      52,
      65,
      48,
      62,
      53,
      52,
      56,
      19,
      56,
      14,
      51,
      5,
      50,
    );
    line(6, 47, 16, 48, trim, 2);
    line(16, 48, 20, 53, trim, 2);
    line(20, 53, 51, 53, trim, 2);
    line(51, 53, 63, 49, trim, 2);
    line(15, 61, 49, 61, hi);
    line(50, 61, 56, 58, hi);
    for (let x of [10, 14]) {
      box(x - 1, 51, 4, 6, ink);
      box(x, 52, 2, 3, trim);
      box(x, 52, 1, 2, light);
    }
    for (let x of [24, 34, 44]) {
      box(x - 2, 54, 7, 6, ink);
      box(x - 1, 55, 5, 4, "#505068");
      box(x, 55, 3, 1, "#a8afba");
      box(x, 57, 3, 2, ink);
      box(x - 1, 60, 5, 1, rust);
    }
    for (let x of [5, 58]) {
      box(x - 1, 40, 5, 7, ink);
      box(x, 41, 3, 4, trim);
      box(x + 1, 41, 2, 3, light);
    }
    sail(10, 28, 12, 13, enemy, false, n, style);
    sail(49, 26, 11, 16, enemy, false, n, style);
    sail(26, 15, 17, 10, enemy, false, n, style);
    sail(23, 27, 22, 18, enemy, true, n, style);
    box(31, 11, 8, 3, ink);
    box(32, 11, 6, 1, trim);
    box(34, 9, 2, 2, gold);
    for (let x of [8, 20, 47, 61]) {
      box(x, 47, 2, 3, ink);
      dot(x, 47, trim);
    }
    line(20, 49, 51, 49, trim);
    if (enemy) {
      glow(7, 42, 9, "#3bffe9", 0.65);
      glow(59, 42, 9, "#3bffe9", 0.65);
    }
  });
}
function squid(n, boss = false) {
  return sprite(40, 42, () => {
    let a = boss ? "#bf2146" : "#8134b4",
      b = boss ? "#ff5840" : "#cc58ea",
      c = boss ? "#ffb754" : "#ff9cfa";
    for (let i = -2; i <= 2; i++) {
      let x = 18 + i * 4,
        y = 30 + F(3 * sin(i + n)),
        u = x + i * 5;
      for (let [k, col] of [
        [7, ink],
        [5, a],
        [2, b],
      ]) {
        let q = F((7 - k) / 2);
        line(x + q, 20 + q, x + i * 2 + q, y + q, col, k);
        line(x + i * 2 + q, y + q, u + q, y - 2 + q, col, k);
        line(u + q, y - 2 + q, u + q, y - 6 + q, col, k);
      }
      box(u + 2, y - 5, 3, 2, c);
    }
    oval(20, 17, 14, 14, ink);
    oval(20, 16, 12, 12, a);
    oval(20, 14, 11, 9, b);
    oval(16, 10, 5, 3, c);
    box(14, 8, 4, 2, white);
    for (let i of [-1, 1]) {
      oval(20 + i * 6, 20, 5, 5, ink);
      oval(20 + i * 6, 21, 3, 3, "#ffac2c");
      box(19 + i * 6, 20, 3, 2, white);
      line(19 + i * 10, 15, 19 + i * 2, 18, ink, 3);
    }
    if (boss) {
      poly(ink, 8, 0, 15, 5, 20, 0, 25, 5, 32, 0, 29, 10, 11, 10);
      poly(gold, 10, 2, 15, 7, 20, 2, 25, 7, 30, 2, 28, 9, 12, 9);
      box(19, 5, 3, 3, red);
    }
  });
}
export const fleets = [0, 1, 2, 3].map((s) =>
  [-1, 0, 1, 0].map((n) => ship(false, n, s)),
);
const heroFrames = fleets[0],
  ghostFrames = [-1, 0, 1, 0].map((n) => ship(true, n)),
  squidFrames = [0, 1, 2, 3, 4, 5].map((n) => squid(n)),
  bossFrames = [0, 1, 2, 3, 4, 5].map((n) => squid(n, true));
const chest = sprite(28, 26, () => {
  oval(13, 22, 13, 3, "#06304b");
  box(2, 9, 23, 14, ink);
  box(4, 6, 19, 4, ink);
  box(5, 7, 17, 14, rust);
  box(3, 10, 21, 11, "#843420");
  box(5, 8, 17, 3, "#e86d22");
  box(4, 14, 19, 2, ink);
  for (let x of [4, 20]) {
    box(x, 9, 3, 12, gold);
    box(x, 10, 1, 10, white);
  }
  box(4, 13, 19, 1, gold);
  box(4, 20, 19, 1, gold);
  box(10, 12, 7, 6, ink);
  box(11, 12, 5, 5, gold);
  box(12, 12, 3, 1, white);
  box(13, 14, 1, 2, ink);
  box(5, 7, 16, 1, gold);
});
const barrel = sprite(14, 17, () => {
  oval(7, 14, 6, 2, "#003050");
  oval(7, 8, 6, 7, ink);
  box(2, 3, 11, 11, ink);
  box(3, 3, 9, 10, "#9e4820");
  box(4, 3, 4, 10, "#ee9234");
  box(7, 4, 1, 9, "#702825");
  oval(7, 3, 4, 1, gold);
  box(5, 3, 5, 1, rust);
  for (let y of [5, 10]) {
    box(2, y, 11, 2, ink);
    box(3, y, 6, 1, "#a69777");
  }
});
function rock(x, y, r) {
  oval(x, y, r + 3, r * 0.47, "#117593");
  oval(x, y - 1, r + 2, r * 0.43, "#a2fcf4");
  for (let [q, col] of [
    [2, "#0a2740"],
    [0, "#283454"],
  ])
    poly(
      col,
      x - r - q,
      y,
      x - r + 2 - q,
      y - r * 0.7,
      x + 1,
      y - r - q,
      x + r * 0.7 + q,
      y - r * 0.7,
      x + r + q,
      y,
      x + r * 0.6,
      y + 2,
      x - r * 0.7,
      y + 2,
    );
  poly(
    "#4c5b78",
    x - r,
    y - 1,
    x - r + 2,
    y - r * 0.7,
    x + 1,
    y - r,
    x + r * 0.6,
    y - r * 0.7,
    x + 1,
    y - 2,
  );
  poly(
    "#839799",
    x - r + 1,
    y - r * 0.55,
    x + 1,
    y - r,
    x + r * 0.5,
    y - r * 0.73,
    x - 2,
    y - r * 0.44,
  );
  line(x - r + 3, y - r * 0.7, x, y - r, "#bed1af");
}
function palm(x, y, h, s) {
  let a = x + s * R(h * 0.39),
    b = y - h;
  oval(x, y, 8, 2, "#ac6830");
  for (let i = 0; i < h; i++) {
    let k = R(s * h * ((0.6 * i) / h - 0.21 * (i / h) ** 2));
    box(x + k - 3, y - i, 6, 1, ink);
    box(x + k - 2, y - i, 4, 1, i % 5 ? "#ab4c26" : "#58252a");
    if (i % 5) dot(x + k - 2, y - i, "#ffc255");
  }
  for (let i = 0; i < 8; i++) {
    let d = i % 2 ? 1 : -1,
      w = ([16, 19, 24, 22, 20, 18, 8, 7][i] * h) / 34,
      v = ([-10, -9, 0, -1, 10, 11, 17, 14][i] * h) / 34;
    for (let [off, col] of [
      [2, "#082b36"],
      [0, "#087050"],
      [-2, i < 4 ? "#81d83e" : "#39b639"],
    ]) {
      for (let j = 0; j <= w; j++) {
        let t = j / w,
          k = R(2 + sin(PI * t) * 4) * (off < 0 ? 0.5 : 1);
        let yy = b + R(v * t - 8 * sin(t * PI * 0.94)) + off;
        box(a + j * d, yy, 1, k + (j % 5 == 0 ? 0 : 2), col);
        if (off < 0 && j < w * 0.8)
          dot(a + j * d, yy, i < 4 ? "#daf054" : "#ace744");
      }
    }
  }
  oval(a, b + 2, 3, 3, ink);
  oval(a - 1, b + 1, 2, 2, rust);
  dot(a - 1, b, gold);
}
function island(seed, r) {
  let z = seeded(seed),
    q = R(r) + 48;
  return sprite(q * 2, q * 2, () => {
    let rip = [
      [-1, 0, "#005e7a"],
      [30, 0, "#078797"],
      [22, 0, "#0da5a8"],
      [15, 0, "#16c3b5"],
      [10, 0, "#60e5ce"],
      [6, 0, "#cdfde0"],
      [3, 0, "#069397"],
      [1, 0, "#633437"],
      [0, -2, "#be6434"],
      [-2, -5, "#fca74b"],
      [-4, -7, "#ffe084"],
      [-9, -7, "#fff1ae"],
    ];
    for (let [n, dy, col] of rip) {
      if (n < 0 && dy === 0) continue;
      let a = r + n;
      for (let j = -F(a * 0.56); j <= a * 0.56; j++) {
        let w = R(a * sqrt(1 - (j / (a * 0.56)) ** 2)),
          edge = R(2 * cos(j * 0.39 + seed) + 3 * sin(j * 0.2)),
          l = q - w + edge + R(z(-1, 1)),
          u = q + w + R(3 * sin(j * 0.33)) + R(z(-2, 2));
        g.globalAlpha = n === 30 ? 0.32 : n === 22 ? 0.55 : n === 15 ? 0.82 : 1;
        box(l, q + j + dy, u - l, 1, col);
        if (n > 4) {
          box(l - z(2, 10), q + j, z(1, 6), 1, col);
          box(u + z(1, 6), q + j, z(1, 6), 1, col);
        }
      }
    }
    g.globalAlpha = 1;
    for (let i = 0; i < r * 3; i++) {
      let d = z(0, tau),
        k = z(0, r * 0.86);
      box(
        q + cos(d) * k,
        q - 7 + sin(d) * k * 0.48,
        z(1, 4),
        1,
        i % 2 ? "#fac767" : "#fffaef",
      );
    }
    for (let i = 0; i < 8; i++)
      rock(q + z(-r * 0.84, r * 0.8), q + z(-r * 0.49, -r * 0.21), z(4, 10));
    for (let i = 0; i < 22; i++) {
      let x = q + z(-r * 0.8, r * 0.7),
        y = q + z(-r * 0.27, 0),
        k = z(3, 7);
      oval(x, y, k, k * 0.7, "#074a39");
      oval(x, y - 2, k - 1, k * 0.7, "#36973e");
      oval(x - 1, y - 3, k * 0.8, k * 0.37, "#87cd37");
      box(x - 3, y - 5, 3, 1, "#ebed60");
    }
    palm(q - R(r * 0.28), q - 3, min(37, r * 0.93), -1);
    palm(q + R(r * 0.28), q - 4, min(28, r * 0.71), 1);
    if (r > 37) {
      if (seed % 2) palm(q - 1, q + 3, 22, 1);
      else {
        line(q - 3, q + 7, q - 3, q - 18, ink, 2);
        flag(q - 3, q - 18, red, "#a8203d", 1);
        box(q - 4, q - 19, 3, 2, gold);
      }
      rock(q - r * 0.72, q + 5, 7);
    }
    rock(q + r * 0.7, q + 1, 6);
    rock(q + r * 0.94, q + R(r * 0.21), 4);
  });
}

export {
  island,
  sail,
  heroFrames,
  ghostFrames,
  bossFrames,
  squidFrames,
  barrel,
  chest,
};
