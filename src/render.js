import {
  drawBeast,
  drawEquipment,
  drawTarget,
  drawMarker,
} from "./encounters.js";
import { drawWater, sparkle, weather } from "./ocean.js";
import { escort, mod } from "./combat.js";
import {
  barrel,
  bossFrames,
  chest,
  ghostFrames,
  fleets,
  squidFrames,
} from "./art.js";
import { $, ctx, g, setContext } from "./canvas.js";
import {
  bitmap,
  box,
  glow,
  gold,
  ink,
  line,
  oval,
  poly,
  red,
  stamp,
  white,
} from "./pixels.js";
import { state } from "./state.js";
import {
  F,
  PI,
  R,
  abs,
  angle,
  atan2,
  cos,
  dist,
  hypot,
  min,
  near,
  rand,
  sin,
  tau,
} from "./math.js";
function drawMap() {
  setContext($("radar").getContext("2d"));
  g.clearRect(0, 0, 84, 84);
  for (let [r, c] of [
    [39, ink],
    [37, "#ffd979"],
    [36, "#a66132"],
    [35, "#432c32"],
    [33, "#f2bb59"],
    [32, ink],
    [31, "#07304add"],
  ])
    oval(42, 42, r, r, c);
  for (let a = 0; a < tau; a += PI / 12)
    line(
      42 + cos(a) * 34,
      42 + sin(a) * 34,
      42 + cos(a) * 36,
      42 + sin(a) * 36,
      "#815028",
    );
  for (let i = -1; i <= 1; i++) {
    box(42 + i * 14, 16, 1, 53, "#8ce5cc22");
    box(16, 42 + i * 14, 53, 1, "#8ce5cc22");
  }
  for (let items of [state.isles, state.enemies, state.loot])
    for (let e of items) {
      if (abs(e.x - state.player.x) > 245 || !near(e, state.player, 244))
        continue;
      let x = 42 + (e.x - state.player.x) / 8,
        y = 42 + (e.y - state.player.y) / 8;
      if (items === state.isles) {
        oval(x, y, e.r / 8, e.r / 10, "#32b193");
        oval(x, y - 1, e.r / 10, e.r / 14, "#e9db94");
      }
      if (items === state.enemies) {
        oval(x, y, 2, 2, "#8d263e");
        box(x - 1, y - 1, 3, 3, "#ff5561");
      }
      if (e.kind === "chest") sparkle(x, y, 2, gold);
    }
  function arrow(a, r, f, c) {
    let x = 42 + cos(a) * r,
      y = 42 + sin(a) * r;
    poly(
      c,
      R(x + cos(a) * f),
      R(y + sin(a) * f),
      R(x + cos(a + 2.5) * f * 0.86),
      R(y + sin(a + 2.5) * f * 0.86),
      R(x),
      R(y),
      R(x + cos(a - 2.5) * f * 0.86),
      R(y + sin(a - 2.5) * f * 0.86),
    );
  }
  if (state.voyage.task) {
    const point = state.voyage.task.target;
    const a = angle(state.player, point),
      r = min(27, dist(state.player, point) / 8);
    sparkle(42 + cos(a) * r, 42 + sin(a) * r, 3, "#66ffda");
  }
  arrow(atan2(state.player.dy, state.player.dx), 0, 7, white);
  if (state.boss && dist(state.boss, state.player) > 240)
    arrow(angle(state.player, state.boss), 27, 6, red);
  for (let i = 0; i < 4; i++) {
    g.save();
    g.translate(42, 42);
    g.rotate((i * PI) / 2);
    poly(ink, 0, -42, 5, -33, 0, -26, -5, -33);
    poly(i ? gold : "#fb4e42", 0, -40, 3, -33, 0, -29, -3, -33);
    line(0, -39, 0, -32, white);
    g.restore();
  }
  bitmap(40, 16, { a: white }, "a...a", "aa..a", "a.a.a", "a..aa", "a...a");
  setContext(ctx);
}
function foam(x, y, r) {
  oval(x, y + 3, r, 6, "#051d40aa");
  for (let j = 0; j < 39; j++) {
    let a = j * 2.4,
      b = 1 + 0.08 * sin(state.time * 4 + j),
      u = x + cos(a) * r * b,
      v = y + sin(a) * r * 0.27 + sin(j + state.time * 4);
    box(u, v, 2 + (j % 4), 1, j % 3 ? "#60e2eb" : "#d3ffff");
    if (j % 2 === 0) box(x + (u - x) * 1.18, v + 2, 2, 1, "#49c5db");
  }
}
function draw() {
  let l = R(state.player.x - state.width / 2 + rand(-state.shake, state.shake)),
    t = R(state.player.y - state.height / 2 + rand(-state.shake, state.shake)),
    frame = F(state.time * 5) % 4;
  drawWater(l, t);
  weather();
  for (let a of state.isles) {
    let x = a.x - l,
      y = a.y - t,
      q = a.c.width / 2;
    if (x < -q || x > state.width + q || y < -q || y > state.height + q)
      continue;
    stamp(a.c, x - q, y - q);
  }
  for (let a of state.loot) {
    let x = a.x - l,
      y = a.y - t + sin(state.time * 2 + a.phase);
    if (x < -28 || x > state.width + 28 || y < -28 || y > state.height + 28)
      continue;
    if (a.kind === "chest") {
      glow(x, y, 30, "#ffe13a", 0.52);
      foam(x, y + 6, 14);
      stamp(chest, x - 14, y - 18);
      for (let j = 0; j < 4; j++) {
        let k = (state.time * 12 + j * 7) % 28;
        sparkle(x + sin(j * 15) * 12, y - k, R(1.4 + sin(k * 0.4)), white);
      }
    } else if (a.kind === "barrel") {
      stamp(barrel, x - 7, y - 11);
      box(x - 5, y + 5, 7, 1, "#5bdfeb");
    } else {
      glow(x, y, 10, "#08d6ff");
      poly("#b0fcff", x, y - 5, x + 4, y, x, y + 5, x - 4, y);
      poly("#1eb9ff", x, y - 3, x + 3, y, x, y + 4, x - 2, y);
    }
  }
  drawTarget(l, t);
  for (let h of state.hazards) {
    let x = h.x - l,
      y = h.y - t;
    oval(x, y, 36, 36, "#ff343d41");
    g.lineWidth = 1.3;
    g.strokeStyle = "#ff6046";
    g.beginPath();
    g.arc(x, y, 36, 0, tau);
    g.stroke();
    g.strokeStyle = "#ffd590";
    g.beginPath();
    g.arc(x, y, (36 * h.t) / 1.32, 0, tau);
    g.stroke();
    box(x - 1, y - 6, 3, 8, "#ffdd81");
    box(x - 1, y + 4, 3, 3, "#ffdd81");
  }
  function scaled(c, x, y, w, h, flip, flash) {
    g.save();
    g.translate(R(x), R(y));
    if (flip) g.scale(-1, 1);
    if (flash > 0) g.filter = "brightness(180%)";
    g.drawImage(c, -F(w / 2), -F(h * 0.78), w, h);
    g.restore();
  }
  for (let e of state.enemies) {
    let x = e.x - l,
      y = e.y - t + sin(state.time * 3 + e.phase) * 1.45,
      k = e.kind;
    if (x < -60 || x > state.width + 60 || y < -50 || y > state.height + 95)
      continue;
    if (k >= 4) {
      foam(x, y + 4, k === 6 ? 23 : 12);
      drawBeast(e, x, y);
    } else if (k === 1 || k === 3) {
      if (e.shield > 0) {
        glow(x, y - 20, 70, "#a4ffff", 0.74);
        g.strokeStyle = "#a6fffb";
        g.lineWidth = 2;
        g.beginPath();
        g.arc(x, y - 24, 54, 0, tau);
        g.stroke();
      }
      let size = k === 1 ? 28 : 93;
      foam(x, y + 3, size * 0.42);
      scaled(
        (k === 1 ? squidFrames : bossFrames)[F(state.time * 5 + e.phase) % 6],
        x,
        y,
        size,
        size,
        false,
        e.flash,
      );
    } else {
      let w = k === 0 ? 48 : 64;
      foam(x, y + 4, w * 0.43);
      scaled(ghostFrames[frame], x, y, w, w, state.player.x < e.x, e.flash);
    }
    if (k === 2) {
      sparkle(x, y - 54, 3, gold);
      box(x - 4, y - 51, 9, 1, gold);
    }
    if (e.hp < e.max && k !== 3) {
      box(x - 11, y + 11, 22, 4, ink);
      box(x - 10, y + 12, (20 * e.hp) / e.max, 2, red);
    }
  }
  let x = state.player.x - l,
    y = state.player.y - t + 9 + sin(state.time * 2.7) * 1.25;
  glow(x, y, 48, "#16eaf7", 0.23);
  for (let j = 0; j < 25; j++) {
    let a = (j * 1.25 + state.time * 1.7) % 1;
    let w = 29 + a * 4;
    box(
      x + cos(j * 1.58) * w - 1,
      y + sin(j * 1.58) * 7 + 6 + a * 2,
      3,
      1,
      a < 0.4 ? "#b7feff" : "#29accb",
    );
  }
  foam(x, y + 6, 32);
  if (state.player.immune > 0 && F(state.time * 10) % 2) g.globalAlpha = 0.55;
  stamp(fleets[state.ship][frame], x - 37, y - 57, state.player.face < 0);
  g.globalAlpha = 1;
  for (let j = 0; j < mod("fleet"); j++) {
    let f = escort(j);
    foam(f.x - l, f.y - t + 3, 14);
    scaled(
      fleets[state.ship][frame],
      f.x - l,
      f.y - t,
      33,
      32,
      state.player.face < 0,
    );
  }
  drawEquipment(l, t);
  for (let s of state.shots) {
    let x = s.x - l,
      y = s.y - t;
    line(
      x,
      y,
      x - s.vx * 0.06,
      y - s.vy * 0.06,
      s.bad ? "#ff535a" : "#ffdf81",
      2,
    );
    if (s.bad) {
      glow(x, y, 10, "#ff133b");
      oval(x, y, 4, 4, "#901c3f");
      oval(x, y, 3, 3, "#ff3e32");
      oval(x, y, 2, 2, "#ffe399");
    } else {
      oval(x, y, 3, 3, ink);
      oval(x - 1, y - 1, 1, 1, "#becde1");
      if (s.target || s.flame) {
        glow(x, y, 9, s.flame ? "#ff7429" : "#27edff");
        oval(x, y, 2, 2, s.flame ? gold : white);
      }
    }
  }
  for (let q of state.rings) {
    g.globalAlpha = q.d / q.time;
    g.strokeStyle = q.col;
    g.lineWidth = 3;
    g.beginPath();
    g.arc(q.x - l, q.y - t, q.r * (1 - (q.d / q.time) ** 2), 0, tau);
    g.stroke();
  }
  for (let f of state.particles) {
    g.globalAlpha = min(1, f.life * 5);
    if (f.text) {
      g.font = "bold 9px monospace";
      g.lineWidth = 2;
      g.strokeStyle = ink;
      g.strokeText(f.text, f.x - l, f.y - t);
      g.fillStyle = f.col;
      g.fillText(f.text, f.x - l, f.y - t);
    } else box(f.x - l, f.y - t, f.size, f.size, f.col);
  }
  g.globalAlpha = 1;
  if (state.touch) {
    oval(
      state.touch.ox / state.scale,
      state.touch.oy / state.scale,
      21,
      21,
      "#06163766",
    );
    let a = atan2(
        state.touch.y - state.touch.oy,
        state.touch.x - state.touch.ox,
      ),
      d = min(
        19,
        hypot(state.touch.y - state.touch.oy, state.touch.x - state.touch.ox) /
          state.scale,
      );
    oval(
      state.touch.ox / state.scale + cos(a) * d,
      state.touch.oy / state.scale + sin(a) * d,
      8,
      8,
      "#fff5c883",
    );
  }
  drawMarker(l, t);
  drawMap();
}

export { draw };
