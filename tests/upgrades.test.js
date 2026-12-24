import { test } from "node:test";
import assert from "node:assert/strict";
import { upgrades, offerUpgrades } from "../src/upgrades.js";
import { seeded } from "../src/math.js";

test("宝箱优先珍稀，刷新排除上轮选项", () => {
  const random = seeded(2026);
  const cards = offerUpgrades({}, true, [], random);
  assert.equal(cards[0].rare, true);
  const ids = cards.map((a) => a.id);
  const reroll = offerUpgrades({}, false, ids, random);
  assert.equal(new Set([...ids, ...reroll.map((a) => a.id)]).size, 6);
});
test("满级强化不再出现，选项不足时仍能继续", () => {
  const levels = Object.fromEntries(
    upgrades
      .filter((a) => Number.isFinite(a.limit))
      .map((a) => [a.id, a.limit]),
  );
  assert.deepEqual(
    offerUpgrades(levels, true, ["hull"]).map((a) => a.id),
    ["hull"],
  );
});
test("强化标识唯一，效果施加给当前船只", () => {
  assert.equal(new Set(upgrades.map((a) => a.id)).size, upgrades.length);
  const player = { damage: 11 };
  upgrades.find((a) => a.id === "gun").apply(player);
  assert.equal(player.damage, 18);
});
