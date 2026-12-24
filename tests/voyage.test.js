import { test } from "node:test";
import assert from "node:assert/strict";
import { upgrades } from "../src/upgrades.js";
import { recipes, comboFor, hasCombo, newVoyage, jobs } from "../src/voyage.js";

test("每局四个不同委托，进度与货架不会跨局沿用", () => {
  const a = newVoyage();
  assert.deepEqual(a.queue.slice().sort(), Object.keys(jobs).sort());
  a.stock.push({ sold: true });
  a.queue.pop();
  a.completed++;
  const b = newVoyage();
  assert.equal(b.queue.length, 4);
  assert.equal(b.completed, 0);
  assert.equal(b.stock.length, 0);
});
test("图鉴内的每个联动都有两张不同的卡，按任一顺序选择都能激活", () => {
  const cards = new Set(upgrades.map((c) => c.id));
  for (const r of recipes) {
    assert.equal(new Set(r.needs).size, 2);
    for (const k of r.needs) {
      assert.ok(cards.has(k));
      const other = r.needs.find((id) => id !== k);
      const mods = { [k]: 1 };
      assert.equal(hasCombo(mods, r.id), false);
      assert.equal(comboFor(mods, other), r);
      mods[other] = 1;
      assert.equal(hasCombo(mods, r.id), true);
    }
  }
});
