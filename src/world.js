import { island } from "./art.js";
import {
  F,
  R,
  abs,
  atan2,
  cos,
  hypot,
  min,
  rand,
  seeded,
  sin,
  tau,
} from "./math.js";
import { state } from "./state.js";
function makeEnemy(kind, x, y) {
  let hp = [
    8 + state.wave * 7,
    5 + state.wave * 3,
    36 + state.wave * 24,
    4600,
    19 + state.wave * 8,
    9 + state.wave * 4,
    200 + state.wave * 120,
  ][kind];
  if (state.hard) hp = Math.ceil(hp * (1.3 + state.wave * 0.11));
  let e = {
    x,
    y,
    kind,
    hp,
    max: hp,
    r: [15, 10, 21, 37, 14, 10, 23][kind],
    cd: rand(1, 3),
    phase: rand(0, 6),
    flash: 0,
    slow: 0,
    hit: 0,
  };
  state.enemies.push(e);
  return e;
}
const isleCache = [];
function addIsland(x, y, r, index) {
  const key = r * 100 + index;
  isleCache[key] ??= island(349 + index, r);
  state.isles.push({ x: R(x), y: R(y), r, c: isleCache[key] });
}
function addLoot(x, y, kind) {
  for (let i of state.isles) {
    if (abs(x - i.x) > i.r + 25 || abs(y - i.y) > i.r + 25) continue;
    let a = atan2((y - i.y) * 1.45, x - i.x);
    if (hypot(x - i.x, (y - i.y) * 1.45) < i.r + 21) {
      x = i.x + cos(a) * (i.r + 21);
      y = i.y + (sin(a) * (i.r + 21)) / 1.45;
    }
  }
  state.loot.push({ x, y, kind, phase: rand(0, 6) });
}
function buildSea() {
  // Scatter navigable clusters beyond the start bay.
  let col = R(state.player.x / 250),
    row = R(state.player.y / 224);
  let rx = Math.ceil(state.width / 500) + 1,
    ry = Math.ceil(state.height / 448) + 1;
  for (let y = row - ry; y <= row + ry; y++)
    for (let x = col - rx; x <= col + rx; x++) {
      let id = x + "," + y;
      if (state.cells.has(id)) continue;
      state.cells.add(id);
      let z = seeded(
        state.seed ^ Math.imul(x, 7919193) ^ Math.imul(y, 31415927),
      );
      let a = x * 250 + z(-50, 50),
        b = y * 224 + z(-45, 45);
      if (abs(a) < state.width * 0.5 + 60 && abs(b) < state.height * 0.5 + 60)
        continue;
      if (z() < 0.72) addIsland(a, b, [26, 34, 43][F(z(0, 3))], F(z(0, 7)));
      addLoot(a + z(68, 104), b + z(-80, 80), z() < 0.09 ? "chest" : "barrel");
    }
}
function spawn() {
  let a = rand(0, tau),
    r = min(state.width, state.height) * 0.61 + 24,
    x = state.player.x + cos(a) * r,
    y = state.player.y + sin(a) * r;
  if (Math.random() < 0.38 && hypot(state.player.vx, state.player.vy) > 40) {
    a = atan2(state.player.vy, state.player.vx) + rand(-0.63, 0.63);
    x = state.player.x + cos(a) * r;
    y = state.player.y + sin(a) * r;
  }
  let type =
    state.wave >= 2 && Math.random() < 0.07 * state.wave
      ? 2
      : Math.random() < 0.46
        ? 0
        : 1;
  if (state.wave >= 2 && Math.random() < 0.24)
    type = Math.random() < 0.5 ? 4 : 5;
  makeEnemy(type, x, y);
}

export { spawn, addLoot, makeEnemy, buildSea, addIsland };
