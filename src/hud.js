import { max, min } from "./math.js";
import { mod } from "./combat.js";
import { state } from "./state.js";
import { $ } from "./canvas.js";
function txt(id, v) {
  let el = $(id);
  if (el.textContent !== String(v)) el.textContent = v;
}
function updateHud() {
  txt("lvl", "Lv." + state.player.level);
  txt("health", state.player.hp + " / " + state.player.max);
  txt("money", state.player.coins);
  $("hp").style.width =
    min(100, (state.player.hp / state.player.max) * 100) + "%";
  $("exp").style.width = (state.player.xp / state.player.need) * 100 + "%";
  txt("stage", "第 " + state.wave + " 波");
  txt(
    "timer",
    state.wave === 5
      ? "BOSS"
      : "00:" + String(Math.ceil(state.clock)).padStart(2, "0"),
  );
  $("boss").style.display = state.boss ? "block" : "none";
  if (state.boss) {
    $("boss").querySelector("b").textContent =
      state.boss.shield > 0
        ? "深渊之王 · 护盾"
        : state.boss.rage
          ? "深渊之王 · 狂暴"
          : "深渊之王";
  }
  if (state.boss)
    $("bossHp").style.width =
      max(0, (state.boss.hp / state.boss.max) * 100) + "%";
  txt("gunLevel", "Lv." + (1 + mod("gun") + mod("salvo") + mod("rapid")));
  for (let [id, n] of [
    ["burst", state.player.blast],
    ["speed", state.player.boost],
  ]) {
    let e = $(id).querySelector("em");
    e.style.display = n > 0 ? "flex" : "none";
    if (n > 0) e.textContent = n.toFixed(1);
  }
}

export { updateHud };
