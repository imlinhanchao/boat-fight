import { ships, newVoyage } from "./voyage.js";
import { missionStep } from "./missions.js";
import { gold } from "./pixels.js";
import { $, canvas, ctx } from "./canvas.js";
import { sound } from "./audio.js";
import { addIsland, addLoot, buildSea, makeEnemy, spawn } from "./world.js";
import {
  F,
  R,
  abs,
  angle,
  cos,
  dist,
  max,
  min,
  near,
  rand,
  sin,
} from "./math.js";
import { effect, heal, hit, label, monsters, player, say } from "./combat.js";
import { state } from "./state.js";
function resize() {
  let w = innerWidth,
    h = innerHeight;
  state.scale = min(w / 320, h / 240, max(1.35, min(w / 515, h / 318)));
  canvas.width = state.width = R(w / state.scale);
  canvas.height = state.height = R(h / state.scale);
  ctx.imageSmoothingEnabled = false;
  if (state.mode === "ready") reset();
}
function reset() {
  const ship = ships[state.ship];
  state.voyage = newVoyage();
  state.mines = [];
  state.arcs = [];
  state.player = {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    dx: 1,
    dy: 0,
    face: 1,
    hp: ship.hp,
    max: ship.hp,
    level: 1,
    xp: 0,
    need: 10,
    coins: 0,
    cost: 25,
    escort: 0,
    cd: 0,
    immune: 0,
    dash: 0,
    boost: 0,
    blast: 0,
    mods: state.ship === 3 ? { fleet: 1 } : {},
    rounds: 0,
    shield: false,
    shieldCD: 0,
    orbAngle: 0,
    damage: 11,
    delay: ship.delay,
    speed: ship.speed,
    range: 200,
    magnet: 48,
    salvo: 1,
  };
  state.enemies = [];
  state.loot = [];
  state.shots = [];
  state.particles = [];
  state.rings = [];
  state.isles = [];
  state.boss = null;
  state.nextSpawn = 1.7;
  state.notice = 0;
  state.shake = 0;
  state.kills = 0;
  state.cells = new Set();
  state.eliteKills = 0;
  state.hazards = [];
  state.clock = 45;
  state.wave = 1;
  state.elapsed = 0;
  state.seed = F(rand(0, 100000));
  let w = min(state.width, 740),
    h = min(state.height, 470);
  addIsland(-w * 0.39, -h * 0.19, 40, 2);
  addIsland(w * 0.405, h * 0.245, 43, 3);
  addIsland(w * 0.31, -h * 0.48, 33, 4);
  addIsland(-w * (state.width < 380 ? 0.36 : 0.21), h * 0.52, 30, 5);
  for (let [x, y, type] of [
    [-0.245, 0.145, 0],
    [0.247, -0.178, 0],
    [0.08, 0.345, 0],
    [-0.118, -0.31, 1],
    [0.344, 0.002, 1],
    [-0.45, 0.26, 1],
  ])
    makeEnemy(type, w * x, h * y);
  for (let [x, y, type] of [
    [0.163, 0.145, "chest"],
    [-0.17, -0.108, "barrel"],
    [-0.2, -0.125, "barrel"],
    [0.42, -0.23, "barrel"],
    [-0.31, 0.36, "barrel"],
    [0.06, -0.28, "barrel"],
  ])
    addLoot(w * x, h * y, type);
  buildSea();
  $("hint").hidden = false;
  $("dock").hidden = false;
  $("mission").hidden = true;
  $("notice").hidden = true;
}
function collect(dt, upgrade) {
  for (let a of state.loot) {
    if (!a.pull && abs(a.x - state.player.x) > max(200, state.player.magnet))
      continue;
    let d = dist(state.player, a);
    if (a.kind === "xp" && d < state.player.magnet) a.pull = true;
    if (a.pull && d > 16) {
      let t = angle(a, state.player);
      a.x += cos(t) * dt * 225;
      a.y += sin(t) * dt * 225;
    }
    if (d < (a.kind === "xp" ? 20 : 28)) {
      a.dead = true;
      effect(a.x, a.y, gold);
      sound(2, 0.25);
      if (a.kind === "xp") {
        state.player.xp += 2;
      }
      if (a.kind === "barrel") {
        heal(12);
        state.player.coins += 5;
        label(a.x, a.y - 12, gold, "+5");
      }
      if (a.kind === "chest") {
        state.player.coins += 12;
        upgrade(true);
        break;
      }
    }
  }
  state.loot = state.loot.filter((a) => !a.dead);
  if (state.mode === "play" && state.player.xp >= state.player.need) {
    state.player.xp -= state.player.need;
    state.player.level++;
    state.player.need += 6;
    upgrade(false);
  }
}
function step(dt, { upgrade, over }) {
  state.elapsed += dt;
  state.clock -= dt;
  if (F(state.elapsed * 2) !== F((state.elapsed - dt) * 2)) buildSea();
  state.notice -= dt;
  state.shake = max(0, state.shake - dt * 13);
  if (state.notice <= 0) $("notice").hidden = true;
  if (state.clock <= 0 && state.wave < 5) {
    state.wave++;
    state.clock = 45;
    heal(18);
    state.shots = [];
    sound(2);
    state.enemies = state.enemies.filter((e) => near(state.player, e, 130));
    state.enemies.forEach((e) => hit(e, 50));
    if (state.wave === 5) {
      state.boss = makeEnemy(3, state.player.x, state.player.y + 114);
      state.boss.cd = 1.25;
      state.boss.shield = 0.8;
      say("终局 · 深渊之王苏醒了");
    } else {
      say(
        "第 " +
          state.wave +
          " 波 · " +
          ["", "", "鲸落浅湾", "暴雨海峡", "幽冥暗潮"][state.wave],
      );
      addLoot(state.player.x + 60, state.player.y + 60, "barrel");
    }
  }
  // Black tide marks a line across the current heading. Move through the gaps before it breaks.
  if (state.hard && state.wave < 5) {
    state.voyage.surge -= dt;
    if (state.voyage.surge <= 0) {
      const p = state.player;
      if (!state.voyage.warned) {
        say("黑潮追击 · 驶离红圈");
        state.voyage.warned = true;
      }
      for (let j = -2; j <= 2; j++)
        state.hazards.push({
          x: p.x - p.dy * j * 65,
          y: p.y + p.dx * j * 65,
          t: 1.32,
        });
      state.voyage.surge = 8 - state.wave;
    }
  }
  state.nextSpawn -= dt;
  if (state.nextSpawn <= 0 && state.enemies.length < 45) {
    spawn();
    state.nextSpawn =
      (state.wave === 5 ? 2 : rand(0.77, 1.26) * (1.56 - state.wave * 0.28)) *
      (state.hard ? 0.76 : 1);
  }
  player(dt);
  monsters(dt);
  if (state.boss && state.boss.hp <= 0) return over(true);
  if (!state.player.hp) return over(false);
  missionStep(dt, upgrade);
  if (state.mode === "play") collect(dt, upgrade);
  for (let q of state.particles) {
    q.life -= dt;
    q.x += dt * q.vx;
    q.y += dt * q.vy;
  }
  state.particles = state.particles.filter((q) => q.life > 0);
  for (let q of state.rings) q.d -= dt;
  state.rings = state.rings.filter((q) => q.d > 0);
}

export { reset, resize, step };
