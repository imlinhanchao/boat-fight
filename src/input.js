import { soundIcon } from "./ui.js";
import { hypot } from "./math.js";
import { ability, begin } from "./combat.js";
import { $, canvas } from "./canvas.js";
import { pause, dock, shop } from "./menu.js";
import { state } from "./state.js";
import { music, soundtrack, tracks } from "./audio.js";
$("pause").onclick = pause;
$("dock").onclick = dock;
$("trade").onclick = shop;
$("auto").onclick = pause;
// A touch immediately after a drag may not synthesize a click.
for (const [id, skill] of [
  ["speed", 1],
  ["burst", 2],
]) {
  $(id).onpointerdown = (event) => {
    if (event.pointerType === "touch") ability(skill);
  };
  $(id).onclick = (event) => {
    if (event.pointerType !== "touch") ability(skill);
  };
}
$("sound").onclick = () => {
  state.mute = !state.mute;
  if (state.mute) tracks.forEach((a) => a.pause());
  soundIcon();
  soundtrack();
};
addEventListener("keydown", (e) => {
  if (
    ["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(
      e.code,
    )
  )
    e.preventDefault();
  if (e.repeat) return;
  if (e.code === "Escape" || e.code === "KeyP") pause();
  if (e.code === "KeyB") shop();
  if (e.code === "KeyC" && state.mode === "ready") dock();
  if (e.code === "KeyM") $("sound").click();
  if (/^(Key[WASD]|Arrow(Left|Right|Up|Down))$/.test(e.code)) {
    begin();
    state.keys[e.code] = true;
  }
  if (e.code === "Space") ability(1);
  if (e.code === "KeyE") ability(2);
  if (state.mode === "choice" && /^Digit[123]$/.test(e.code))
    $("cards").children[Number(e.key) - 1]?.click();
});
addEventListener("keyup", (e) => {
  state.keys[e.code] = false;
});
canvas.onpointerdown = (e) => {
  if (state.touch || e.button !== 0) return;
  canvas.setPointerCapture(e.pointerId);
  state.touch = {
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    ox: e.clientX,
    oy: e.clientY,
  };
};
canvas.onpointermove = (e) => {
  if (e.pointerId !== state.touch?.id) return;
  state.touch.x = e.clientX;
  state.touch.y = e.clientY;
  let d = hypot(state.touch.x - state.touch.ox, state.touch.y - state.touch.oy);
  if (d > 5) begin();
  if (d > 50) {
    state.touch.ox =
      state.touch.x - ((state.touch.x - state.touch.ox) * 50) / d;
    state.touch.oy =
      state.touch.y - ((state.touch.y - state.touch.oy) * 50) / d;
  }
};
canvas.onpointerup =
  canvas.onpointercancel =
  canvas.onlostpointercapture =
    (e) => {
      if (e.pointerId === state.touch?.id) state.touch = null;
    };
addEventListener("blur", () => {
  state.keys = {};
  state.touch = null;
  if (state.mode === "play") pause();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    if (state.mode === "play") pause();
    music.pause();
  } else if (state.mode === "choice" && !state.mute)
    music.play().catch(() => {});
});
