import { build } from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createServer } from "node:http";

async function page(dev = false) {
  const [template, style, bundle] = await Promise.all([
    readFile("src/page.html", "utf8"),
    readFile("src/style.css", "utf8"),
    build({
      entryPoints: ["src/main.js"],
      bundle: true,
      write: false,
      loader: { ".mp3": "dataurl" },
      target: "es2022",
      minify: !dev,
      sourcemap: dev ? "inline" : false,
    }),
  ]);
  for (const marker of ["/*STYLE*/", "/*SCRIPT*/"])
    if (!template.includes(marker))
      throw Error("Missing template marker " + marker);
  return template
    .replace("/*STYLE*/", () => style)
    .replace("/*SCRIPT*/", () => bundle.outputFiles[0].text);
}
if (process.argv.includes("--serve")) {
  const port = Number(process.env.PORT || 5173);
  createServer(async (req, res) => {
    if (!["/", "/index.html"].includes(req.url.split("?")[0]))
      return res.writeHead(404).end();
    try {
      const html = await page(true);
      res
        .writeHead(200, {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
        })
        .end(html);
    } catch (err) {
      console.error(err);
      res.writeHead(500).end("Build failed");
    }
  }).listen(port, "127.0.0.1", () => console.log("http://127.0.0.1:" + port));
} else {
  const html = await page();
  await mkdir("dist", { recursive: true });
  await Promise.all(
    ["dist/index.html", "index.html"].map((file) => writeFile(file, html)),
  );
}
