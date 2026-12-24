import { cos, sin, tau } from "./math.js";
import { state } from "./state.js";
import { $ } from "./canvas.js";
import {
  bitmap,
  box,
  dot,
  gold,
  ink,
  line,
  oval,
  poly,
  red,
  rust,
  skull,
  sprite,
  white,
} from "./pixels.js";
function icon(el, size, draw) {
  const c = sprite(size, size, draw);
  el.replaceChildren(c);
}
icon($("captain"), 40, () => {
  box(0, 0, 40, 40, "#1a4762");
  oval(20, 27, 20, 22, "#277489");
  // coat
  oval(20, 42, 17, 10, ink);
  oval(20, 42, 14, 9, "#3c3c61");
  box(14, 34, 12, 6, red);
  poly(gold, 5, 39, 6, 34, 13, 34, 15, 40);
  poly(gold, 27, 40, 29, 34, 35, 34, 37, 39);
  // ears and cheeks
  for (let [o, c] of [
    [2, ink],
    [0, "#ed792b"],
  ]) {
    poly(
      c,
      6 - o,
      26,
      5 - o,
      10 - o,
      15,
      17 - o,
      28,
      16 - o,
      35 + o,
      10 - o,
      34 + o,
      26,
    );
    oval(20, 26, 14 + o, 10 + o, c);
  }
  poly("#ffb44c", 6, 23, 8, 15, 17, 19, 30, 18, 33, 24, 31, 30, 8, 30);
  oval(20, 31, 11, 5, white);
  oval(12, 30, 6, 3, white);
  oval(29, 30, 6, 3, white);
  for (let x of [6, 31]) {
    box(x, 25, 4, 1, "#b44425");
    box(x, 27, 3, 1, "#b44425");
  }
  oval(26, 25, 2, 3, ink);
  box(26, 23, 2, 2, white);
  line(9, 18, 19, 26, ink, 2);
  oval(15, 25, 5, 4, ink);
  box(12, 23, 4, 1, "#45506b");
  bitmap(17, 28, { a: ink }, "..aaa..", "...a...", "...a...", ".aa.aa.");
  for (let i of [-1, 1]) {
    line(20 + i * 11, 30, 20 + i * 18, 29, ink);
    line(20 + i * 11, 31, 20 + i * 17, 33, ink);
  }
  // hat
  poly(
    ink,
    1,
    7,
    8,
    10,
    14,
    2,
    18,
    0,
    25,
    0,
    30,
    4,
    33,
    10,
    39,
    7,
    37,
    17,
    33,
    21,
    7,
    21,
    3,
    17,
  );
  poly(
    "#28304a",
    3,
    10,
    10,
    12,
    15,
    4,
    20,
    2,
    25,
    3,
    31,
    12,
    37,
    10,
    34,
    17,
    6,
    17,
  );
  line(4, 11, 10, 13, gold, 2);
  line(10, 13, 16, 5, gold);
  line(16, 5, 21, 3, gold);
  line(22, 3, 26, 5, gold);
  line(26, 5, 31, 13, gold);
  line(31, 13, 36, 11, gold, 2);
  skull(17, 7);
  box(7, 17, 27, 3, "#a71332");
  box(8, 17, 22, 2, red);
  box(10, 17, 8, 1, "#ff8758");
  poly(ink, 6, 17, 11, 20, 4, 27, 1, 26, 2, 21);
  poly(red, 6, 18, 9, 20, 4, 25, 2, 25, 3, 22);
  box(3, 17, 5, 4, red);
});
function coin(x, y) {
  oval(x, y, 6, 6, "#471f22");
  oval(x, y, 5, 5, "#f39322");
  oval(x, y - 1, 5, 4, gold);
  oval(x, y, 3, 3, "#b05819");
  box(x - 1, y - 2, 3, 5, "#ffac18");
  box(x - 3, y - 4, 4, 1, white);
  box(x - 4, y - 3, 1, 2, white);
  dot(x + 3, y + 3, white);
}
icon($("coin"), 14, () => coin(7, 7));
icon($("heart"), 12, () =>
  bitmap(
    0,
    1,
    { r: "#ff4452", s: "#bd183c", w: "#ffad8f", k: ink },
    ".kkk..kkk..",
    "krrrkkrrrk.",
    "krwwrrrrrsk",
    "krwrrrrrrsk",
    "krrrrrrrrsk",
    ".krrrrrrsk.",
    "..krrrrsk..",
    "...krrsk...",
    "....ksk....",
    ".....k.....",
  ),
);
icon($("gem"), 12, () => {
  poly("#134885", 5, 0, 11, 6, 5, 12, 0, 6);
  poly("#48deff", 5, 1, 10, 6, 5, 11, 1, 6);
  poly("#168dff", 5, 4, 10, 6, 5, 11);
  line(5, 2, 2, 6, white, 2);
});
icon($("gun"), 28, () => {
  for (let [u, c] of [
    [6, ink],
    [5, "#52618c"],
    [3, "#8da6c8"],
  ])
    for (let j = 0; j <= 10; j++) oval(8 + j, 18 - j, u, u, c);
  line(6, 15, 16, 5, "#e3f4f6", 2);
  line(11, 20, 21, 10, "#2f3457", 3);
  oval(19, 8, 7, 7, ink);
  oval(19, 8, 6, 6, "#abbadb");
  oval(20, 7, 4, 4, ink);
  line(15, 4, 17, 2, white, 2);
  box(3, 19, 19, 6, ink);
  box(4, 20, 17, 3, rust);
  box(4, 20, 16, 1, gold);
  oval(13, 21, 5, 5, ink);
  oval(13, 21, 4, 4, "#db6c23");
  oval(13, 21, 2, 2, ink);
  dot(13, 21, gold);
});
icon($("dash"), 28, () => {
  for (let [y, c] of [
    [3, "#185fec"],
    [0, "#1ecff7"],
  ]) {
    poly(
      c,
      0,
      19 + y,
      6,
      17 + y,
      14,
      6 + y,
      19,
      4 + y,
      24,
      6 + y,
      26,
      12 + y,
      21,
      10 + y,
      18,
      13 + y,
      18,
      17 + y,
      21,
      20 + y,
      27,
      20 + y,
      22,
      23 + y,
      6,
      23 + y,
    );
  }
  line(2, 19, 9, 14, white, 2);
  line(9, 14, 14, 7, white, 2);
  line(14, 7, 19, 5, white, 2);
  line(20, 5, 24, 7, white, 2);
  line(24, 7, 25, 10, white, 2);
  line(18, 17, 22, 20, white, 2);
  line(22, 20, 26, 19, white, 2);
  line(6, 21, 14, 14, "#94ffff", 2);
  box(6, 8, 2, 2, white);
  box(2, 13, 2, 2, "#56eafa");
  box(17, 2, 2, 1, white);
});
icon($("blast"), 28, () => {
  for (let j = 0; j < 9; j++) {
    let t = (tau * j) / 9;
    line(
      13 + cos(t) * 9,
      13 + sin(t) * 9,
      13 + cos(t) * 12,
      13 + sin(t) * 12,
      "#ff7130",
      2,
    );
  }
  oval(13, 14, 10, 10, "#a63226");
  oval(13, 14, 8, 8, "#fe6f1e");
  oval(13, 14, 6, 6, gold);
  poly(ink, 15, 2, 22, 2, 16, 11, 22, 11, 7, 27, 11, 17, 5, 17);
  poly("#fff78f", 16, 3, 20, 3, 14, 12, 19, 12, 10, 22, 13, 16, 7, 16);
  line(16, 4, 9, 14, white, 2);
});
function soundIcon() {
  icon($("sound"), 16, () => {
    box(1, 6, 4, 5, white);
    poly(white, 3, 7, 8, 3, 8, 14, 3, 10);
    if (state.mute) {
      line(10, 6, 14, 10, red, 2);
      line(10, 10, 14, 6, red, 2);
    } else {
      box(10, 6, 1, 5, white);
      box(13, 6, 1, 5, white);
      box(12, 4, 1, 2, white);
      box(12, 11, 1, 2, white);
    }
  });
}
icon($("pause"), 16, () => {
  box(3, 3, 4, 11, white);
  box(10, 3, 4, 11, white);
});
icon($("mark"), 22, () => {
  line(2, 6, 18, 17, gold, 2);
  line(2, 17, 18, 6, gold, 2);
  oval(10, 10, 7, 6, ink);
  skull(6, 6);
});

export { coin, soundIcon };
