import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";

test("离线页面支持开航、暂停、重开和触控", { timeout: 30000 }, async (t) => {
  const file = new URL("../dist/index.html", import.meta.url);
  assert.equal(
    await readFile(file, "utf8"),
    await readFile(new URL("../index.html", import.meta.url), "utf8"),
  );
  const executablePath =
    process.env.CHROME_PATH ||
    (!process.env.CI && existsSync("/usr/bin/google-chrome")
      ? "/usr/bin/google-chrome"
      : undefined);
  const browser = await chromium.launch({ executablePath });
  t.after(() => browser.close());
  const page = await browser.newPage({
    hasTouch: true,
    viewport: { width: 1280, height: 720 },
  });
  page.setDefaultTimeout(4500);
  const errors = [];
  page.on("pageerror", (err) => {
    console.error(err);
    errors.push(err.message);
  });
  page.on("request", (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url());
  });
  await page.goto(file.href);
  await page.waitForFunction(
    () =>
      globalThis.document.querySelector("#captain canvas") &&
      globalThis.document.querySelector("#ocean").width > 300,
  );
  await page.click("#dock");
  assert.equal(await page.locator("#ships button").count(), 4);
  assert.ok(await page.locator("#ships button").last().isDisabled());
  await page.getByText("黑潮", { exact: true }).click();
  await page.click("#ships button:nth-child(2)");
  assert.equal(await page.textContent("#vessel"), "薄荷号");
  assert.equal(await page.textContent("#health"), "85 / 85");
  assert.match(await page.textContent("#stage"), /黑潮/);
  await page.keyboard.press("b");
  assert.equal(await page.locator("#goods button:disabled").count(), 3);
  await page.getByText("联动图鉴", { exact: true }).click();
  assert.equal(await page.locator(".recipe").count(), 6);
  await page.keyboard.press("Escape");
  await page.keyboard.press("d");
  await page.keyboard.press("Space");
  await page.waitForSelector("#speed em:visible");
  await page.keyboard.press("Escape");
  await page.getByText("重新开航", { exact: true }).click();
  await page.getByText("重新开航", { exact: true }).click();
  await page.waitForSelector("#hint:visible");
  await page.setViewportSize({ width: 390, height: 844 });
  const session = await page.context().newCDPSession(page);
  for (const [type, x] of [
    ["touchStart", 70],
    ["touchMove", 135],
    ["touchEnd", 0],
  ]) {
    await session.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: x ? [{ x, y: 420 }] : [],
    });
  }
  await page.waitForSelector("#hint", { state: "hidden" });
  await page.tap("#burst");
  await page.waitForSelector("#burst em:visible");
  // Reload the built game with an existing captain's log, as on a return visit.
  await page.evaluate(() =>
    globalThis.localStorage.setItem(
      "starwake.voyages",
      JSON.stringify({ missions: 3, victories: [0, 2, 0, 0] }),
    ),
  );
  await page.reload();
  await page.tap("#dock");
  assert.match(await page.locator("#ships button").nth(1).textContent(), /★★/);
  await page.locator("#ships button").last().tap();
  assert.equal(await page.textContent("#vessel"), "锦鲤号");
  assert.deepEqual(errors, []);
});
