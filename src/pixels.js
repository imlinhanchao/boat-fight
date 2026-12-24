import { F, R, abs, max, min, sqrt } from "./math.js";
import { g, setContext } from "./canvas.js";
const ink = "#0c1227",
  white = "#fff6cf",
  gold = "#ffcd51",
  rust = "#ad5326",
  red = "#ea3542";
function sprite(w, h, fn) {
  let prev = g,
    c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  setContext(c.getContext("2d"));
  g.imageSmoothingEnabled = false;
  try {
    fn();
  } finally {
    setContext(prev);
  }
  return c;
}
function box(x, y, w, h, c) {
  g.fillStyle = c;
  g.fillRect(R(x), R(y), R(w), R(h));
}
function dot(x, y, c) {
  box(x, y, 1, 1, c);
}
function oval(x, y, w, h, c) {
  for (let j = -F(h); j <= h; j++) {
    let a = R(w * sqrt(1 - (j * j) / (h + 0.35) ** 2));
    box(x - a, y + j, 2 * a + 1, 1, c);
  }
}
function line(x, y, u, v, c, t = 1) {
  let n = max(1, abs(u - x), abs(v - y));
  for (let i = 0; i <= n; i++)
    box(x + ((u - x) * i) / n, y + ((v - y) * i) / n, t, t, c);
}
function poly(c, ...p) {
  let ys = p.filter((_, i) => i % 2),
    bottom = max(...ys);
  for (let y = min(...ys); y < bottom; y++) {
    let xs = [];
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if (p[i + 1] > y != p[j + 1] > y)
        xs.push(
          R(p[i] + ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1])),
        );
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k < xs.length; k += 2)
      box(xs[k], y, xs[k + 1] - xs[k] + 1, 1, c);
  }
}
function stamp(c, x, y, flip = false) {
  x = R(x);
  y = R(y);
  if (flip) {
    g.save();
    g.translate(x + c.width, y);
    g.scale(-1, 1);
    g.drawImage(c, 0, 0);
    g.restore();
  } else g.drawImage(c, x, y);
}
function glow(x, y, r, c, amount = 1) {
  g.save();
  g.globalAlpha *= amount;
  let grad = g.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, c);
  grad.addColorStop(1, c + "00");
  g.fillStyle = grad;
  g.fillRect(x - r, y - r, 2 * r, 2 * r);
  g.restore();
}
function bitmap(x, y, palette, ...rows) {
  rows.forEach((s, j) =>
    [...s].forEach((k, i) => {
      if (palette[k]) dot(x + i, y + j, palette[k]);
    }),
  );
}
function skull(x, y, c = white, d = ink) {
  bitmap(
    x,
    y,
    { a: c, o: d },
    "..aaaaa..",
    ".aaaaaaa.",
    "aaaaaaaaa",
    "aooaaaooa",
    "aooaaaooa",
    ".aaaoaaa.",
    "..aaaaa..",
    "..a.a.a..",
  );
}
function cat(x, y, c, d) {
  bitmap(
    x,
    y,
    { a: c, o: d },
    "a.......a",
    "aa.....aa",
    "aaaaaaaaa",
    "aaaaaaaaa",
    "aooaaaooa",
    "aaaaaaaaa",
    "..aaaaa..",
  );
}

export {
  gold,
  box,
  red,
  ink,
  line,
  oval,
  sprite,
  dot,
  rust,
  poly,
  white,
  glow,
  cat,
  bitmap,
  stamp,
  skull,
};
