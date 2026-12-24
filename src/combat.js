import { hasCombo } from "./voyage.js";
import { $ } from "./canvas.js";
import { red } from "./pixels.js";
import { addLoot, makeEnemy } from "./world.js";
import { sound, soundtrack } from "./audio.js";
import { state } from "./state.js";
import {
  R,
  abs,
  angle,
  atan2,
  cos,
  dist,
  hypot,
  max,
  min,
  near,
  rand,
  sin,
  tau,
} from "./math.js";
function say(s) {
  $("notice").textContent = s;
  $("notice").hidden = false;
  state.notice = 2;
}
function begin() {
  if (state.mode !== "ready") return;
  state.mode = "play";
  $("hint").hidden = true;
  $("dock").hidden = true;
  soundtrack();
  say("收集蓝晶升级 · 点击金币逛商船");
}
function mod(k) {
  return state.player.mods[k] || 0;
}
function effect(x, y, col, count = 8, speed = 40, life = 0.44) {
  for (let i = 0; i < count; i++) {
    let a = rand(0, tau),
      v = rand(5, speed);
    state.particles.push({
      x,
      y,
      vx: cos(a) * v,
      vy: sin(a) * v,
      col,
      life: rand(life * 0.5, life),
      size: rand(0.8, 2.6),
    });
  }
}
function label(x, y, col, text) {
  state.particles.push({ x, y, vx: 0, vy: -22, col, life: 0.86, text });
}
function ripple(x, y, r, col, time = 0.4) {
  state.rings.push({ x, y, r, col, time, d: time });
}
function hit(e, d) {
  if (e.hp <= 0 || e.shield > 0) return;
  if (e === state.boss && !e.rage && e.hp - d <= e.max / 2) {
    e.rage = true;
    e.shield = 2.8;
    e.hp = e.max / 2 + d;
    e.cd = 1.1;
    state.shake = 4;
    say("深渊之王狂暴了！避开红圈");
    for (let j = 0; j < 6; j++)
      makeEnemy(
        1,
        e.x + cos((tau * j) / 6) * 81,
        e.y + sin((tau * j) / 6) * 81,
      );
  }
  e.hp -= d;
  e.flash = 0.1;
  e.slow = mod("frost") ? 0.95 : 0;
  effect(e.x, e.y, "#ffb952", 5);
  label(e.x, e.y - e.r, "#ffed9c", R(d));
  if (e.hp <= 0) {
    state.kills++;
    if (state.ship === 3 && Math.random() < 0.1)
      addLoot(e.x + 12, e.y, "barrel");
    if (e.kind === 5) {
      for (let i = 0; i < 6; i++) fire(e, (i * tau) / 6, true, 42);
      ripple(e.x, e.y, 30, "#ff759c");
    }
    sound(4, 0.24);
    effect(e.x, e.y, "#ff7f32", 20, 60, 0.65);
    effect(e.x, e.y, "#fff4c0", 14, 57);
    ripple(e.x, e.y, e.r * 1.8, "#8ffffa");
    addLoot(e.x, e.y, "xp");
    if (e.kind === 2 && ++state.eliteKills % (state.hard ? 14 : 10) === 0)
      addLoot(e.x + 11, e.y, "chest");
    state.player.coins += (e.kind === 2 ? 10 : 2) + mod("bounty") * 2;
    if (mod("heal") && state.kills % 4 === 0) heal(mod("heal") * 2);
  }
}
function heal(n) {
  if (state.player.hp > 0 && state.player.hp < state.player.max) {
    label(
      state.player.x,
      state.player.y - 42,
      "#9bffaf",
      "+" + min(n, state.player.max - state.player.hp),
    );
    state.player.hp = min(state.player.max, state.player.hp + n);
  }
}
function hurt(n) {
  if (state.player.immune > 0 || state.player.dash > 0 || state.player.hp <= 0)
    return;
  if (state.player.shield) {
    state.player.shield = false;
    state.player.shieldCD = 15;
    state.player.immune = 0.8;
    ripple(state.player.x, state.player.y, 42, "#88edff");
    return;
  }
  n = max(1, n + (state.hard ? 4 : 0) - mod("armor") * 2);
  state.player.hp = max(0, state.player.hp - n);
  state.player.immune = 1.05;
  state.shake = 5;
  effect(state.player.x, state.player.y, red);
  sound(4, 0.6);
  label(state.player.x, state.player.y - 50, "#ff7b76", "−" + n);
}
function ability(id) {
  if (state.mode !== "play") return;
  if (id === 1 && state.player.boost <= 0) {
    let x =
        +!!(state.keys.KeyD || state.keys.ArrowRight) -
        !!(state.keys.KeyA || state.keys.ArrowLeft),
      y =
        +!!(state.keys.KeyS || state.keys.ArrowDown) -
        !!(state.keys.KeyW || state.keys.ArrowUp);
    if (state.touch) {
      x = state.touch.x - state.touch.ox;
      y = state.touch.y - state.touch.oy;
    }
    if (x || y) {
      state.player.dx = x / hypot(x, y);
      state.player.dy = y / hypot(x, y);
    }
    state.player.dash = 0.29;
    state.player.boost =
      (3.4 - mod("dash") * 0.55) * (state.ship === 1 ? 0.65 : 1);
    if (state.ship === 1) dropMine();
    state.player.immune = 0.55;
    sound(3, 0.6);
    ripple(state.player.x, state.player.y, 32, "#76faff");
  } else if (id === 2 && state.player.blast <= 0) {
    state.player.blast =
      (10 - mod("storm") * 1.6) * (state.ship === 2 ? 0.65 : 1);
    state.shake = 4;
    sound(2);
    sound(3);
    ripple(state.player.x, state.player.y, 133, "#ffe677", 0.52);
    ripple(state.player.x, state.player.y, 128, "#affaff", 0.7);
    for (let e of state.enemies)
      if (near(e, state.player, 133 + e.r)) {
        hit(e, 35 + mod("storm") * 18);
        lightning(e);
      }
    const before = state.shots.length;
    state.shots = state.shots.filter(
      (s) => !s.bad || !near(s, state.player, 140),
    );
    if (state.ship === 2 && before > state.shots.length)
      heal(3 * (before - state.shots.length));
  }
}
function lightning(e) {
  for (let j = 0; j < 24; j++)
    effect(e.x + sin(j * 0.6) * 3, e.y - j * 3, "#fdffbd", 2, 13, 0.31);
}
function fire(e, a, bad = false, v = 215) {
  state.shots.push({
    x: e.x,
    y: e.y - 4,
    vx: cos(a) * v,
    vy: sin(a) * v,
    bad,
    life: bad ? 4 : 1.5,
    pierce: mod("pierce"),
    hit: [],
  });
}
function cannon() {
  let targets = state.enemies
    .filter((e) => e.hp > 0 && near(state.player, e, state.player.range))
    .sort((a, b) => dist(a, state.player) - dist(b, state.player));
  if (!targets.length) return;
  state.player.cd = state.player.delay;
  if (state.ship === 0 && ++state.player.rounds % 4 === 0) {
    for (let j of [-1, 1]) {
      fire(
        state.player,
        angle(state.player, targets[0]) + j * 0.085,
        false,
        260,
      );
      Object.assign(state.shots.at(-1), { flame: true, pierce: 4 });
    }
  }
  sound(1, 0.27);
  effect(state.player.x, state.player.y - 5, "#ffefaa", 7, 48, 0.2);
  for (let i = 0; i < state.player.salvo; i++) {
    let e = targets[i % targets.length];
    fire(state.player, angle(state.player, e));
    state.shots.at(-1).life += 0.01 * i;
    state.shots.at(-1).y += i * 2;
  }
}
function combo(id) {
  return hasCombo(state.player.mods, id);
}
function dropMine() {
  const p = state.player;
  state.mines.push({ x: p.x, y: p.y, life: 4, damage: 38 + 20 * mod("mine") });
}
export function orbAt(i) {
  const a = state.player.orbAngle + (tau * i) / mod("orb");
  return { x: state.player.x + cos(a) * 49, y: state.player.y + sin(a) * 49 };
}
function equipment(dt) {
  const p = state.player;
  if (combo("bastion") && (p.shieldCD -= dt) <= 0) p.shield = true;
  if (mod("orb")) {
    const enhanced = combo("orbit");
    p.orbAngle += dt * (enhanced ? 4.5 : 3);
    for (let i = 0; i < mod("orb"); i++) {
      const point = orbAt(i);
      if (enhanced)
        state.shots = state.shots.filter((s) => !s.bad || !near(point, s, 12));
      for (const e of state.enemies)
        if ((e.sawUntil || 0) <= state.elapsed && near(point, e, e.r + 9)) {
          hit(e, 16 + mod("gun") * 3);
          e.sawUntil = state.elapsed + 0.26;
        }
    }
  }
  for (let m of state.mines) {
    m.life -= dt;
    if (m.life > 0 && !state.enemies.some((e) => near(e, m, 27))) continue;
    m.life = 0;
    ripple(m.x, m.y, 58, "#ffba5d");
    effect(m.x, m.y, "#ff8d35", 22, 80);
    sound(4);
    for (const e of state.enemies) if (near(m, e, 58 + e.r)) hit(e, m.damage);
  }
  state.mines = state.mines.filter((m) => m.life > 0);
  state.arcs = state.arcs.filter((a) => (a.life -= dt) > 0);
}
function afterDash() {
  const p = state.player;
  if (mod("mine")) dropMine();
  if (!combo("tide")) return;
  ripple(p.x, p.y, 102, "#61ffff");
  for (let item of state.loot)
    if (item.kind === "xp" && near(p, item, 330)) item.pull = true;
  for (let e of state.enemies)
    if (near(p, e, 102 + e.r)) {
      hit(e, 30);
      if (e.kind !== 3 && e.kind !== 6) {
        const a = angle(p, e);
        e.x += cos(a) * 35;
        e.y += sin(a) * 35;
      }
    }
}
function player(dt) {
  let dx =
      +!!(state.keys.KeyD || state.keys.ArrowRight) -
      !!(state.keys.KeyA || state.keys.ArrowLeft),
    dy =
      +!!(state.keys.KeyS || state.keys.ArrowDown) -
      !!(state.keys.KeyW || state.keys.ArrowUp);
  if (state.touch) {
    dx = state.touch.x - state.touch.ox;
    dy = state.touch.y - state.touch.oy;
    if (hypot(dx, dy) < 5) dx = dy = 0;
  }
  let len = hypot(dx, dy);
  if (len && state.player.dash <= 0) {
    state.player.dx = dx / len;
    state.player.dy = dy / len;
    if (dx) state.player.face = Math.sign(dx);
  }
  const ending = state.player.dash > 0 && state.player.dash <= dt;
  let v = state.player.dash > 0 ? 315 : len ? state.player.speed : 0;
  for (let key of ["boost", "blast", "dash", "immune", "cd"])
    state.player[key] = max(0, state.player[key] - dt);
  state.player.vx += (state.player.dx * v - state.player.vx) * min(1, dt * 17);
  state.player.vy += (state.player.dy * v - state.player.vy) * min(1, dt * 17);
  state.player.x += state.player.vx * dt;
  state.player.y += state.player.vy * dt;
  for (let i of state.isles)
    if (
      abs(state.player.y - i.y) < i.r + 22 &&
      abs(state.player.x - i.x) < i.r + 22
    ) {
      let a = atan2((state.player.y - i.y) * 1.45, state.player.x - i.x),
        r = hypot(state.player.x - i.x, (state.player.y - i.y) * 1.45);
      if (r < i.r + 14) {
        state.player.x = i.x + cos(a) * (i.r + 14);
        state.player.y = i.y + (sin(a) * (i.r + 14)) / 1.45;
      }
    }
  if (v > 0)
    effect(
      state.player.x - state.player.dx * 21,
      state.player.y + 8 - state.player.dy * 13,
      state.player.dash ? "#edffff" : "#64e1ef",
      state.player.dash ? 4 : 1,
      16,
      0.65,
    );
  if (ending) afterDash();
  equipment(dt);
  if (state.player.cd <= 0) cannon();
  state.player.escort -= dt;
  if (state.player.escort <= 0 && mod("fleet")) {
    state.player.escort = combo("wing") ? 0.82 / 1.5 : 0.82;
    for (let j = 0; j < mod("fleet"); j++) {
      let f = escort(j),
        e = state.enemies
          .filter((e) => near(e, f, 200))
          .sort((a, b) => dist(a, f) - dist(b, f))[0];
      if (e) {
        fire(f, angle(f, e));
        if (combo("wing")) state.shots.at(-1).target = e;
      }
    }
  }
}
function monsters(dt) {
  for (let e of state.enemies) {
    if (e.hp <= 0) continue;
    let d = dist(e, state.player),
      a = angle(e, state.player),
      k = e.kind;
    if (d > max(480, state.width + state.height) && k !== 3 && k !== 6) {
      e.hp = 0;
      continue;
    }
    e.flash -= dt;
    e.hit -= dt;
    e.slow -= dt;
    e.cd -= dt;
    if (e === state.boss) {
      e.shield = (e.shield || 0) - dt;
      if (d > 245) {
        e.x = state.player.x - cos(a) * 184;
        e.y = state.player.y - sin(a) * 184;
        e.cd = 1.25;
      }
    }
    let speed = [16, 29, 13, 17, 36, 23, 28][k] + state.wave * 3;
    if (k !== 1 && d < 104) speed = k === 3 ? -9 : 6;
    if (k === 1) a += 0.29 * sin(state.elapsed * 3 + e.phase);
    if (k === 4) {
      // Sharks commit to a heading before lunging.
      if (e.wind > 0) {
        e.wind -= dt;
        speed = 0;
        if (e.wind <= 0) e.lunge = 0.66;
      } else if (e.lunge > 0) {
        e.lunge -= dt;
        a = e.heading;
        speed = 245;
      } else if (e.cd <= 0 && d < 140) {
        e.wind = 0.84;
        e.heading = a;
        e.cd = 3.1;
        speed = 0;
      } else speed = 38;
    }
    if (k === 5) speed = 33;
    if (k === 6) {
      speed = 37;
      a += d < 120 ? 1.87 : 0.4;
      if (d > 340) speed = 60;
    }
    if (state.hard) speed *= 1.13;
    if (e.slow > 0) speed *= 0.48;
    e.x += cos(a) * speed * dt;
    e.y += sin(a) * speed * dt;
    for (let other of state.enemies)
      if (other !== e && k !== 3 && near(other, e, e.r + other.r + 3)) {
        let t = angle(other, e);
        e.x += cos(t) * dt * 16;
        e.y += sin(t) * dt * 16;
      }
    if (d < e.r + 15) {
      if (state.player.dash > 0 && e.hit <= 0) {
        hit(e, 42 + 15 * mod("dash"));
        e.hit = 0.6;
      } else hurt(k === 3 ? 25 : k === 4 ? 18 : 13);
    }
    if (e.cd <= 0 && [0, 2, 3, 6].includes(k) && d < 198 && e.hp > 0) {
      e.cd =
        k === 3 ? (e.rage ? 1.42 : 2.12) : rand(2.8, 4.8) - state.wave * 0.21;
      if (k === 3) {
        for (let j = 0; j < 16; j++)
          fire(e, a + (tau * j) / 16, true, e.rage ? 70 : 54);
        state.hazards.push({ x: state.player.x, y: state.player.y, t: 1.32 });
        if (e.rage)
          for (let s of [-1, 1])
            state.hazards.push({
              x: state.player.x + cos(a) * 64 * s,
              y: state.player.y + sin(a) * 64 * s,
              t: 1.32,
            });
        if (Math.random() < 0.5) makeEnemy(e.rage ? 4 : 1, e.x + 30, e.y + 24);
        if (state.hard && e.rage) {
          for (const side of [-1, 1])
            state.hazards.push({
              x: state.player.x - sin(a) * 64 * side,
              y: state.player.y + cos(a) * 64 * side,
              t: 1.32,
            });
        }
      } else if (k === 6) {
        e.cd = 1.95;
        for (let j = 0; j < 10; j++) fire(e, a + (tau * j) / 10, true, 56);
      } else if (k === 2) {
        for (let j = -1; j <= 1; j++) fire(e, a + j * 0.24, true, 63);
      } else fire(e, a, true, 55);
      effect(e.x, e.y, "#ff844b", 4);
    }
  }
  for (let h of state.hazards) {
    h.t -= dt;
    if (h.t <= 0) {
      if (near(h, state.player, 39)) hurt(26);
      effect(h.x, h.y, "#fc5635", 42, 115, 0.49);
      ripple(h.x, h.y, 36, "#ff6347");
      sound(4, 0.32);
    }
  }
  state.hazards = state.hazards.filter((h) => h.t > 0);
  for (let s of state.shots) {
    if (s.target?.hp > 0) {
      const aim = angle(s, s.target);
      s.vx = cos(aim) * 215;
      s.vy = sin(aim) * 215;
    }
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.life -= dt;
    if (s.bad) {
      if (near(state.player, s, 15)) {
        s.life = 0;
        hurt(10);
      }
    } else
      for (let e of state.enemies) {
        if (e.hp <= 0 || s.hit.includes(e) || !near(e, s, e.r + 3)) continue;
        const damage =
          state.player.damage * (Math.random() < mod("crit") * 0.15 ? 2 : 1);
        if (e.slow > 0 && combo("chain")) {
          const other = state.enemies.find(
            (o) => o !== e && o.hp > 0 && near(e, o, 100),
          );
          if (other) {
            hit(other, damage);
            state.arcs.push({ from: e, to: other, life: 0.24 });
          }
        }
        hit(e, damage);
        s.hit.push(e);
        const nova = combo("nova") && s.hit.length > 1;
        if (nova) ripple(e.x, e.y, 76, "#ffac62", 0.28);
        if (mod("bomb"))
          for (let b of state.enemies)
            if (b !== e && near(e, b, nova ? 76 : 38))
              hit(b, R(damage * mod("bomb") * (nova ? 0.72 : 0.36)));
        if (s.pierce-- <= 0) {
          s.life = 0;
          break;
        }
      }
  }
  state.shots = state.shots.filter((s) => s.life > 0);
  state.enemies = state.enemies.filter((e) => e.hp > 0);
}
function escort(j) {
  let t = state.time * 0.88 + (j * tau) / mod("fleet");
  return { x: state.player.x + cos(t) * 51, y: state.player.y + sin(t) * 38 };
}

export {
  monsters,
  player,
  say,
  hit,
  heal,
  label,
  effect,
  mod,
  begin,
  ability,
  escort,
};
