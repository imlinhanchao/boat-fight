import voyage from "../sound/voyage.mp3";
import cannon from "../sound/cannon.mp3";
import coin from "../sound/coin.mp3";
import dash from "../sound/dash.mp3";
import crash from "../sound/crash.mp3";
const audioData = [voyage, cannon, coin, dash, crash];
import { state } from "./state.js";
const tracks = audioData.map((src) => new Audio(src)),
  music = tracks[0];
music.loop = true;
music.volume = 0.24;
function sound(i, v = 0.35) {
  if (state.mute) return;
  let a = tracks[i];
  a.volume = v;
  a.currentTime = 0;
  a.play().catch(() => {});
}
function soundtrack() {
  if (!state.mute && state.mode === "play") music.play().catch(() => {});
  else music.pause();
}

export { sound, soundtrack, music, tracks };
