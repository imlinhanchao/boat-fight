import { state } from "./state.js";
import { g } from "./canvas.js";
import {
  box,
  line,
  poly,
  gold,
  white,
  oval,
  cat,
  sprite,
  red,
  ink,
  glow,
  stamp,
} from "./pixels.js";
import { R, cos, sin, angle, tau, min, max, abs } from "./math.js";
import { sparkle } from "./ocean.js";
import { orbAt, mod } from "./combat.js";

const shark = sprite(48, 28, () => {
  poly(
    ink,
    0,
    5,
    12,
    11,
    21,
    8,
    18,
    0,
    28,
    5,
    30,
    9,
    40,
    11,
    47,
    16,
    41,
    21,
    30,
    23,
    15,
    21,
    10,
    18,
    0,
    24,
    4,
    14,
  );
  poly(
    "#4671a3",
    3,
    8,
    12,
    13,
    24,
    9,
    20,
    2,
    27,
    6,
    29,
    10,
    40,
    12,
    45,
    16,
    39,
    20,
    19,
    20,
    10,
    16,
    3,
    21,
    6,
    14,
  );
  poly("#7edcfc", 13, 13, 26, 10, 37, 12, 44, 15, 29, 14);
  poly("#c8eef2", 12, 17, 40, 17, 35, 22, 21, 21);
  box(32, 13, 5, 3, ink);
  box(34, 14, 2, 1, red);
  box(32, 17, 10, 3, ink);
  for (let j = 0; j < 4; j++) box(33 + 2 * j, 17, 1, 2, white);
  poly(ink, 27, 17, 18, 26, 20, 17);
  poly("#5e87bf", 25, 17, 20, 23, 21, 17);
});
const crab = sprite(62, 42, () => {
  for (let d of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      let x = 29 + d * 12,
        y = 24 + j * 4;
      line(x, y, x + 9 * d, y + 2, ink, 4);
      line(x + 9 * d, y + 2, x + 11 * d, y + 6, ink, 4);
      line(x + 1, y + 1, x + 1 + 9 * d, y + 3, gold, 2);
    }
    let x = 31 + d * 21;
    line(31 + d * 14, 24, x, 16, ink, 6);
    oval(x, 13, 10, 9, ink);
    oval(x, 12, 9, 8, "#fa8022");
    oval(x, 10, 8, 6, gold);
    poly(ink, x - 5, 2, x + 6, 2, x, 13);
    box(x - 6, 8, 3, 3, white);
    oval(31 + d * 7, 11, 5, 6, ink);
    oval(31 + d * 7, 10, 3, 4, white);
    box(30 + d * 7, 9, 3, 4, ink);
  }
  oval(31, 25, 18, 12, ink);
  oval(31, 24, 16, 11, "#f48018");
  oval(31, 21, 15, 8, gold);
  box(20, 18, 20, 2, white);
  poly(ink, 24, 24, 31, 20, 38, 24, 31, 32);
  poly("#f52a51", 26, 24, 31, 22, 36, 24, 31, 30);
  box(29, 23, 3, 2, white);
});
const tower = sprite(32, 51, () => {
  oval(16, 45, 15, 5, ink);
  oval(16, 44, 14, 4, "#516586");
  poly(ink, 6, 44, 10, 13, 21, 13, 26, 44);
  poly(white, 8, 43, 11, 14, 20, 14, 24, 43);
  for (let i of [22, 34]) poly(red, 10, i, 21, i - 4, 22, i + 2, 9, i + 6);
  box(13, 37, 6, 7, ink);
  box(7, 6, 17, 11, ink);
  box(9, 8, 13, 7, gold);
  box(13, 8, 5, 7, white);
  poly(ink, 4, 8, 16, 0, 27, 8);
  poly(red, 7, 7, 16, 2, 24, 7);
  box(5, 15, 21, 3, ink);
});
export function drawBeast(e, x, y) {
  let t = state.time * 6;
  if (e.kind === 4) {
    const a = e.wind > 0 || e.lunge > 0 ? e.heading : angle(e, state.player);
    if (e.wind > 0) {
      for (let j = 0; j < 160; j += 9)
        line(
          x + cos(a) * j,
          y + sin(a) * j,
          x + cos(a) * (j + 5),
          y + sin(a) * (j + 5),
          red,
          2,
        );
      glow(x, y, 25, red, 0.65);
    }
    g.save();
    g.translate(R(x), R(y));
    g.rotate(a);
    if (cos(a) < 0) g.scale(1, -1);
    stamp(shark, -24, -17);
    g.restore();
  } else if (e.kind === 6) {
    glow(x, y, 42, gold, 0.36);
    stamp(crab, x - 31, y - 29);
    sparkle(x + 12, y - 18, 3, white);
  } else {
    glow(x, y, 20, "#ff4283", 0.63);
    for (let i = -2; i <= 2; i++) {
      for (let j = 0; j < 11; j++)
        box(
          x + i * 4 + sin(t + i + j * 0.6) * 2,
          y - 2 + j,
          2,
          2,
          j % 2 ? "#ff5981" : "#ffb7cb",
        );
    }
    oval(x, y - 5, 12, 10, ink);
    oval(x, y - 6, 11, 8, "#ed335d");
    oval(x, y - 9, 8, 5, "#ff7b99");
    box(x - 5, y - 12, 5, 2, white);
    box(x - 10, y - 3, 21, 2, "#ffbc9d");
    for (let d of [-1, 1]) {
      box(x + d * 5 - 2, y - 8, 5, 5, ink);
      box(x + d * 5 - 1, y - 7, 3, 2, gold);
    }
  }
  if (e.flash > 0) glow(x, y, 20, white, 0.8);
}
function circle(x, y, r, color, start = 0, arc = tau, width = 1) {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.beginPath();
  g.arc(x, y, r, start, start + arc);
  g.stroke();
}
export function drawTarget(l, t) {
  const task = state.voyage.task;
  if (!task) return;
  const x = task.target.x - l,
    y = task.target.y - t;
  if (task.kind === "beacon") {
    oval(x, y, 55, 55, "#56ffd32b");
    circle(x, y, 55, "#73fdea");
    circle(x, y, 54, gold, -tau / 4, (tau * task.progress) / task.goal, 3);
    stamp(tower, x - 16, y - 45);
    glow(x, y - 34, 30, "#ffe287", 0.8);
  } else if (task.kind !== "hunt") {
    glow(x, y, 29, "#4cffed", 0.68);
    oval(x, y + 6, 13, 4, ink);
    oval(x, y + 5, 12, 3, white);
    if (task.kind === "rescue") {
      oval(x, y + 4, 11, 3, red);
      g.save();
      g.translate(R(x - 9), R(y - 10));
      g.scale(2, 2);
      cat(0, 0, "#ffb654", ink);
      g.restore();
    } else {
      oval(x, y - 2, 9, 9, ink);
      oval(x, y - 3, 8, 8, "#bd8af6");
      oval(x - 1, y - 5, 7, 6, "#ffdafb");
      oval(x - 4, y - 7, 2, 2, white);
    }
  }
}
export function drawMarker(l, t) {
  const task = state.voyage.task;
  if (!task) return;
  const { width: w, height: h } = state;
  const p = task.target;
  const dx = p.x - l - w / 2,
    dy = p.y - t - h / 2;
  const a = Math.atan2(dy, dx);
  const yPad = min(
    h * 0.32,
    max(48, (innerWidth <= 760 ? 155 : 125) / state.scale),
  );
  const factor = min(
    1,
    (w / 2 - 24) / max(1, abs(dx)),
    (h / 2 - yPad) / max(1, abs(dy)),
  );
  const offset = task.kind === "beacon" ? 59 : task.kind === "hunt" ? 38 : 25;
  const x = w / 2 + dx * factor,
    y =
      h / 2 +
      dy * factor -
      (factor === 1 ? offset : 0) +
      sin(state.time * 5) * 1.6;
  g.save();
  g.translate(R(x), R(y));
  g.rotate(factor < 1 ? a : tau / 4);
  poly(ink, -7, -8, 10, 0, -7, 8, -3, 0);
  poly("#63ffe0", -4, -5, 7, 0, -4, 5, -1, 0);
  g.restore();
}
export function blade(x, y, a) {
  for (let j = 0; j < 6; j++) {
    const b = a + (j * tau) / 6;
    line(
      x + cos(b) * 5,
      y + sin(b) * 5,
      x + cos(b + 0.3) * 9,
      y + sin(b + 0.3) * 9,
      white,
      2,
    );
  }
  oval(x, y, 7, 7, ink);
  oval(x, y, 6, 6, "#78d8f9");
  oval(x, y, 4, 4, "#225083");
  oval(x, y, 2, 2, gold);
}
export function mine(x, y) {
  for (let i = 0; i < 4; i++)
    line(
      x - 1,
      y - 1,
      x + cos((i * tau) / 4) * 9 - 1,
      y + sin((i * tau) / 4) * 9 - 1,
      ink,
      3,
    );
  oval(x, y, 8, 8, ink);
  oval(x, y - 1, 6, 6, "#5e5575");
  oval(x, y, 4, 4, red);
  oval(x - 1, y - 1, 2, 2, gold);
}
export function drawEquipment(l, t) {
  for (const m of state.mines) mine(m.x - l, m.y - t);
  const p = state.player,
    x = p.x - l,
    y = p.y - t;
  if (p.shield) {
    circle(x, y - 8, 40, "#a6faff");
    glow(x, y - 8, 44, "#40deff", 0.27);
  }
  for (let i = 0; i < mod("orb"); i++) {
    const point = orbAt(i);
    blade(point.x - l, point.y - t, state.time * 10);
  }
  for (const { from, to } of state.arcs) {
    const x0 = from.x - l,
      x1 = to.x - l,
      y0 = from.y - t,
      y1 = to.y - t;
    for (let i = 0; i < 6; i++) {
      const at = (j) => y0 + ((y1 - y0) * j) / 6 + (j % 2 ? 6 : 0);
      line(
        x0 + ((x1 - x0) * i) / 6,
        at(i),
        x0 + ((x1 - x0) * (i + 1)) / 6,
        at(i + 1),
        "#82ffff",
        2,
      );
    }
  }
}
