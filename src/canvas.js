const $ = (s) => document.getElementById(s),
  canvas = $("ocean"),
  ctx = canvas.getContext("2d", { alpha: false });
let g = ctx;
function setContext(context) {
  g = context;
}
export { g, $, ctx, canvas, setContext };
