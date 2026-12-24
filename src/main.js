import "./input.js";
import { state } from "./state.js";
import { min } from "./math.js";
import { over, upgrade } from "./menu.js";
import { draw } from "./render.js";
import { updateHud } from "./hud.js";
import { soundIcon } from "./ui.js";
import { resize, step } from "./game.js";

function loop(now) {
  let d = min(0.066, (now - state.lastFrame) / 1000);
  state.lastFrame = now;
  if (state.mode === "play" || state.mode === "ready") {
    state.time += d;
    while (d > 0 && state.mode === "play") {
      let dt = min(d, 1 / 60);
      step(dt, { upgrade, over });
      d -= dt;
    }
    draw();
    updateHud();
  }
  requestAnimationFrame(loop);
}
soundIcon();
resize();
addEventListener("resize", resize);
requestAnimationFrame(loop);
