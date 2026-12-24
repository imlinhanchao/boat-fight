// Ship traits are separate from upgrade levels: they never consume a card slot.
export const ships = [
  {
    name: "黑糖号",
    trait: "焰火齐射",
    desc: "每四轮主炮追加两发穿甲火弹",
    hp: 100,
    speed: 81,
    delay: 0.67,
  },
  {
    name: "薄荷号",
    trait: "飞鱼突袭",
    desc: "冲刺冷却缩短 35%，起点留下水雷",
    hp: 85,
    speed: 105,
    delay: 0.72,
  },
  {
    name: "紫苏号",
    trait: "雷云之心",
    desc: "雷击冷却缩短 35%，每清除一枚敌弹回 3 耐久",
    hp: 110,
    speed: 75,
    delay: 0.73,
  },
  {
    name: "锦鲤号",
    trait: "招财进宝",
    desc: "自带护航船，击沉敌人有 10% 概率掉落木桶",
    hp: 80,
    speed: 90,
    delay: 0.77,
  },
];
export const recipes = [
  {
    id: "chain",
    name: "霜雷",
    needs: ["storm", "frost"],
    desc: "炮弹命中减速目标时，电弧跳向附近另一名敌人",
  },
  {
    id: "nova",
    name: "流星火雨",
    needs: ["pierce", "bomb"],
    desc: "穿透命中时溅射范围翻倍，伤害翻倍",
  },
  {
    id: "tide",
    name: "潮汐回响",
    needs: ["dash", "magnet"],
    desc: "每次冲刺结束时吸取附近蓝晶，震退并伤害周围敌人",
  },
  {
    id: "wing",
    name: "蜂群",
    needs: ["fleet", "rapid"],
    desc: "护航船射速提高 50%，炮弹自动追踪",
  },
  {
    id: "bastion",
    name: "不沉堡垒",
    needs: ["armor", "hull"],
    desc: "每 15 秒生成一层抵挡伤害的护盾",
  },
  {
    id: "orbit",
    name: "星环",
    needs: ["orb", "speed"],
    desc: "锯刃旋转加速，还能拦截敌方炮弹",
  },
];
export function hasCombo(mods, id) {
  return recipes.find((r) => r.id === id).needs.every((k) => mods[k] > 0);
}
export function comboFor(mods, id) {
  return recipes.find(
    (r) => r.needs.includes(id) && r.needs.every((k) => k === id || mods[k]),
  );
}
export const unlockAt = 3;
const key = "starwake.voyages";
export function loadLog() {
  let data;
  try {
    data = JSON.parse(localStorage.getItem(key));
  } catch {
    /* Private browsing. */
  }
  return {
    missions: Number.isSafeInteger(data?.missions) ? data.missions : 0,
    victories: ships.map((_, i) =>
      [1, 2].includes(data?.victories?.[i]) ? data.victories[i] : 0,
    ),
  };
}
export function saveLog(log) {
  try {
    localStorage.setItem(key, JSON.stringify(log));
  } catch {
    /* Keep progress in memory. */
  }
}
export function shuffle(items, random = Math.random) {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
export const jobs = {
  pearls: { title: "拾取月光珍珠", goal: 3, bonus: "蓝晶经验 +10" },
  rescue: { title: "营救落水猫咪", goal: 2, bonus: "护航船 +1" },
  beacon: { title: "留在灯塔光圈内", goal: 6, bonus: "耐久上限 +20" },
  hunt: { title: "击败黄金蟹王", goal: 1, bonus: "开启珍稀宝箱" },
};
export function newVoyage() {
  return {
    surge: 15,
    warned: false,
    queue: shuffle(Object.keys(jobs)),
    started: 0,
    task: null,
    completed: 0,
    stock: [],
    restock: 0,
  };
}
