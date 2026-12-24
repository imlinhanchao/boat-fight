import { state } from "./state.js";
import { makeEnemy } from "./world.js";
import { cos, sin, near, tau, rand } from "./math.js";
import { jobs, unlockAt, saveLog } from "./voyage.js";
import { heal, effect, say } from "./combat.js";
import { sound } from "./audio.js";

// Try alternate bearings so an objective is never inside an island.
function destination(origin, bearing, radius) {
  for (let i = 0; i < 32; i++) {
    const a = bearing + i * 2.4;
    const point = {
      x: origin.x + cos(a) * radius,
      y: origin.y + sin(a) * radius,
    };
    if (!state.isles.some((s) => near(s, point, s.r + 35))) return point;
  }
  return { x: origin.x, y: origin.y };
}
function start() {
  const v = state.voyage;
  v.started = state.wave;
  const kind = v.queue.shift();
  const task = (v.task = { kind, progress: 0, left: 27, ...jobs[kind] });
  const point = destination(state.player, rand(0, tau), 140);
  if (kind === "hunt") {
    task.target = makeEnemy(6, point.x, point.y);
  } else task.target = point;
  say("限时委托 · " + task.bonus);
}
function reward(task, upgrade) {
  const v = state.voyage,
    p = state.player;
  v.task = null;
  v.completed++;
  state.log.missions++;
  saveLog(state.log);
  p.coins += 30;
  if (task.kind === "rescue") {
    if ((p.mods.fleet || 0) < 3) p.mods.fleet = (p.mods.fleet || 0) + 1;
    else {
      p.coins += 50;
      task.bonus = "满编补偿 +50 金币";
    }
  }
  if (task.kind === "pearls") p.xp += 10;
  if (task.kind === "beacon") {
    p.max += 20;
    heal(40);
  }
  sound(2);
  effect(p.x, p.y, "#ffdc65", 32, 90, 0.8);
  say(
    state.log.missions === unlockAt
      ? "锦鲤号已解锁 · 下局可选"
      : task.bonus + " · +30 金币",
  );
  if (task.kind === "hunt") upgrade(true);
}
export function missionStep(dt, upgrade) {
  const v = state.voyage;
  if (state.wave <= 4 && v.started < state.wave && state.clock <= 36) start();
  const task = v.task;
  if (!task) return;
  task.left -= dt;
  const target = task.target;
  if (task.kind === "hunt") {
    if (target.hp <= 0) task.progress = 1;
  } else if (task.kind === "beacon") {
    if (near(target, state.player, 55)) task.progress += dt;
  } else if (near(target, state.player, 28)) {
    task.progress++;
    sound(2);
    effect(target.x, target.y, "#80ffe5");
    if (task.progress < task.goal)
      task.target = destination(target, rand(0, tau), 150);
  }
  if (task.progress >= task.goal) reward(task, upgrade);
  else if (task.left <= 0) {
    if (task.kind === "hunt")
      state.enemies = state.enemies.filter((e) => e !== target);
    v.task = null;
    say("委托到期 · 下片海域再会");
  }
}
