import { coin } from "./ui.js";
import { heroFrames, sail } from "./art.js";
import { sparkle } from "./ocean.js";
import {
  box,
  cat,
  gold,
  ink,
  line,
  oval,
  poly,
  red,
  sprite,
  white,
} from "./pixels.js";
import { upgrades, offerUpgrades } from "./upgrades.js";
import { heal, mod, say } from "./combat.js";
import { $, g } from "./canvas.js";
import { reset } from "./game.js";
import { music, sound, soundtrack } from "./audio.js";
import { updateHud } from "./hud.js";
import { F, PI, cos, max, sin } from "./math.js";
import { state } from "./state.js";
function upgradeArt(el, k) {
  const base = { gun: "gun", dash: "dash", storm: "blast" };
  if (base[k]) {
    el.prepend($(base[k]).firstChild.cloneNode(true));
    let c = el.firstChild;
    c.getContext("2d").drawImage($(base[k]).firstChild, 0, 0);
    return;
  }
  let c = sprite(32, 32, () => {
    if (k === "fleet") {
      g.drawImage(heroFrames[0], 0, 0, 32, 32);
      return;
    }
    if (k === "heal") {
      oval(16, 16, 14, 14, ink);
      oval(16, 16, 12, 12, "#dd5442");
      box(6, 13, 21, 6, white);
      box(13, 6, 6, 21, white);
      return;
    }
    if (k === "bounty") {
      coin(10, 17);
      coin(21, 19);
      coin(17, 10);
      return;
    }
    if (k === "speed") {
      sail(6, 6, 19, 21, false, true, 1);
      return;
    }
    if (k === "armor" || k === "hull") {
      poly(ink, 3, 6, 16, 1, 29, 6, 26, 22, 16, 31, 6, 22);
      let c = k === "armor" ? "#85ccfc" : gold;
      poly(c, 5, 7, 16, 3, 27, 7, 24, 21, 16, 28, 8, 21);
      poly("#435270", 8, 9, 16, 6, 24, 9, 22, 20, 16, 25, 10, 20);
      cat(12, 12, c, ink);
      return;
    }
    if (k === "magnet") {
      oval(16, 16, 13, 13, gold);
      oval(16, 16, 11, 11, ink);
      poly(red, 22, 6, 19, 19, 13, 13);
      poly(white, 13, 13, 19, 19, 10, 26);
      return;
    }
    if (k === "frost") {
      for (let i = 0; i < 6; i++)
        line(
          15,
          15,
          15 + cos((i * PI) / 3) * 12,
          15 + sin((i * PI) / 3) * 12,
          "#8dfafa",
          3,
        );
      sparkle(16, 16, 5, white);
      return;
    }
    if (k === "rapid") {
      for (let i = 0; i < 3; i++) {
        line(3, 7 + 7 * i, 16, 7 + 7 * i, gold, 3);
        line(12, 5 + 7 * i, 18, 5 + 7 * i, white, 2);
        oval(22, 7 + 7 * i, 4, 4, ink);
        box(20, 5 + 7 * i, 3, 2, "#acaacd");
      }
      return;
    }
    if (k === "bomb") {
      for (let i = 0; i < 5; i++)
        poly(
          i % 2 ? gold : red,
          4 + i * 4,
          20,
          7 + i * 4,
          4 + (i % 2) * 5,
          13 + i * 4,
          20,
        );
    }
    if (k === "pierce") {
      line(4, 28, 26, 4, gold, 4);
      poly(white, 17, 5, 29, 2, 26, 14);
    }
    for (let [x, y] of k === "salvo"
      ? [
          [16, 10],
          [9, 22],
          [23, 22],
        ]
      : [[16, 18]]) {
      oval(x, y, 7, 7, ink);
      oval(x - 1, y - 1, 5, 5, "#536288");
      oval(x - 2, y - 3, 2, 2, "#e2fafa");
    }
  });
  el.prepend(c);
}
function panel(title, html) {
  state.touch = null;
  state.keys = {};
  $("veil").hidden = false;
  $("modal").innerHTML = "<h1>" + title + "</h1>" + html;
}
function button(text, fn, primary = false, parent = $("actions")) {
  let b = document.createElement("button");
  b.className = "action" + (primary ? " primary" : "");
  b.textContent = text;
  b.onclick = fn;
  parent.append(b);
  return b;
}
const actions = '<div id="actions" class="row"></div>';
function resume() {
  $("veil").hidden = true;
  state.mode = state.previous || "play";
  state.previous = null;
  soundtrack();
  state.lastFrame = performance.now();
}
function upgrade(treasure) {
  state.mode = "choice";
  let options = [],
    rerolls = 0;
  function offer() {
    const cards = offerUpgrades(state.player.mods, treasure, options);
    options = cards.map((card) => card.id);
    panel(
      treasure ? "发现海盗秘宝" : "升至 Lv." + state.player.level,
      "<p>选择一项强化　·　持有 <b>" +
        state.player.coins +
        ' 金币</b></p><div class="row" id="cards"></div>' +
        actions,
    );
    for (const { id: k, name, desc, apply: act, rare: special } of cards) {
      let b = button(
        "",
        () => {
          state.player.mods[k] = mod(k) + 1;
          act?.(state.player, heal);
          sound(2, 0.42);
          resume();
          say(name + "  Lv." + mod(k));
        },
        false,
        $("cards"),
      );
      b.className = special ? "choice rare" : "choice";
      b.innerHTML =
        "<b>" +
        name +
        "</b><span>" +
        desc +
        "</span><small>" +
        (special ? "珍稀 · " : "") +
        "Lv." +
        (mod(k) + 1) +
        "</small>";
      upgradeArt(b, k);
    }
    let cost = 10 + rerolls * 5;
    button("刷新 · " + cost + " 金币", () => {
      state.player.coins -= cost;
      rerolls++;
      offer();
      updateHud();
    }).disabled = state.player.coins < cost;
  }
  offer();
}
function pause() {
  if (state.mode === "pause") return resume();
  if (!["play", "ready"].includes(state.mode)) return;
  state.previous = state.mode;
  state.mode = "pause";
  soundtrack();
  let mods = upgrades
    .filter((a) => mod(a.id))
    .map((a) => a.name + " ×" + mod(a.id))
    .join("　");
  panel(
    "喵勒比海 · 黑糖号",
    "<p>撑过四波围攻，在第五波击败深渊之王。</p><p><b>WASD / 方向键 / 拖动</b>　掌舵，舰炮自动射击<br><b>空格</b>　无敌冲刺，撞穿敌船<br><b>E</b>　雷击周围敌人，清除附近炮弹</p><p>拾取蓝晶升级，木桶修船，宝箱优先出现珍稀强化。<br>金币可用于刷新强化或在这里修船。</p><p><b>伤害 " +
      state.player.damage +
      " × " +
      state.player.salvo +
      "　射击间隔 " +
      state.player.delay.toFixed(2) +
      " 秒　击沉 " +
      state.kills +
      "</b></p>" +
      (mods ? "<p>" + mods + "</p>" : "") +
      actions,
  );
  button("修复 30 · " + state.player.cost + " 金币", () => {
    state.player.coins -= state.player.cost;
    state.player.cost += 15;
    heal(30);
    updateHud();
    resume();
  }).disabled =
    state.player.hp === state.player.max ||
    state.player.coins < state.player.cost;
  button("返回海面", resume, true);
  if (state.previous === "play")
    button("重新开航", () => {
      panel("放弃本次航行？", "<p>本局强化和金币将清空。</p>" + actions);
      button("继续航行", resume, true);
      button("重新开航", restart);
    });
}
function restart() {
  state.previous = null;
  state.mode = "ready";
  $("veil").hidden = true;
  state.keys = {};
  state.touch = null;
  reset();
  soundtrack();
  music.currentTime = 0;
}
function over(won) {
  state.mode = "over";
  soundtrack();
  updateHud();
  let score = state.kills * 10 + state.player.coins + (won ? 1000 : 0);
  try {
    state.record = max(
      score,
      Number(localStorage.getItem("starwake.highscore")) || 0,
    );
    localStorage.setItem("starwake.highscore", state.record);
  } catch {
    state.record = max(score, state.record);
  }
  panel(
    won ? "黑糖号，称霸七海！" : "黑糖号沉没了",
    "<p>" +
      (won
        ? "深渊之王交出了王冠。船长用它装了满满一碗小鱼干。"
        : "船员们抱着木桶漂回了港口。") +
      "</p><p>第 " +
      state.wave +
      " 波　·　航行 " +
      F(state.elapsed) +
      " 秒　·　击沉 " +
      state.kills +
      " 个敌人</p><p><b>得分 " +
      score +
      "　最高 " +
      state.record +
      "</b></p>" +
      actions,
  );
  button("再来一局", restart, true);
}

export { pause, over, upgrade };
