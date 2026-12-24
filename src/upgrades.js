export const upgrades = [
  {
    id: "orb",
    name: "环轨锯刃",
    desc: "增加一枚绕船旋转的锯刃，接触时反复造成伤害",
    limit: 3,
  },
  {
    id: "mine",
    name: "深水炸弹",
    desc: "每次冲刺结束后布雷，升级增加爆炸伤害",
    limit: 3,
  },
  {
    id: "crit",
    name: "鹰眼瞭望",
    desc: "炮弹造成双倍伤害的概率 +15%",
    limit: 4,
  },

  {
    id: "gun",
    name: "重型炮弹",
    desc: "每发伤害 +7",
    limit: 6,
    apply: (p) => (p.damage += 7),
  },
  {
    id: "rapid",
    name: "快装火药",
    desc: "射击间隔缩短 20%",
    limit: 5,
    apply: (p) => (p.delay *= 0.8),
  },
  {
    id: "salvo",
    name: "双舷齐射",
    desc: "每轮额外发射 1 枚炮弹",
    limit: 3,
    apply: (p) => p.salvo++,
    rare: true,
  },
  {
    id: "speed",
    name: "季风之帆",
    desc: "航速 +18，射程 +25",
    limit: 3,
    apply: (p) => {
      p.speed += 18;
      p.range += 25;
    },
  },
  { id: "armor", name: "铁甲龙骨", desc: "受到的伤害减少 2 点", limit: 3 },
  {
    id: "magnet",
    name: "潮汐罗盘",
    desc: "蓝晶拾取范围 +65",
    limit: 3,
    apply: (p) => (p.magnet += 65),
  },
  {
    id: "heal",
    name: "九命船医",
    desc: "每击沉 4 个敌人，修复 2 点耐久",
    limit: 4,
  },
  {
    id: "dash",
    name: "破浪撞角",
    desc: "冲刺冷却 −0.55 秒，撞击伤害 +15",
    limit: 4,
  },
  {
    id: "storm",
    name: "雷神之怒",
    desc: "雷击冷却 −1.6 秒，伤害 +18",
    limit: 4,
  },
  {
    id: "bomb",
    name: "烈焰弹",
    desc: "命中时对附近敌人造成 36% 溅射伤害",
    limit: 3,
    rare: true,
  },
  {
    id: "frost",
    name: "寒冰弹",
    desc: "命中后敌人减速 52%",
    limit: 1,
    rare: true,
  },
  { id: "pierce", name: "穿甲弹", desc: "炮弹可以多穿透 1 个敌人", limit: 2 },
  {
    id: "fleet",
    name: "小猫舰队",
    desc: "召来一艘护航船，跟随你自动开炮",
    limit: 3,
    rare: true,
  },
  {
    id: "hull",
    name: "黄金船体",
    desc: "耐久上限 +25，立刻修复 40 点",
    limit: Infinity,
    apply: (p, heal) => {
      p.max += 25;
      heal(40);
    },
  },
  {
    id: "bounty",
    name: "赏金猎手",
    desc: "每击沉一个敌人，额外获得 2 金币",
    limit: 2,
  },
];
export function offerUpgrades(
  levels,
  treasure,
  previous = [],
  random = Math.random,
) {
  const available = upgrades.filter(
    ({ id, limit }) => (levels[id] ?? 0) < limit,
  );
  let pool = available.filter(({ id }) => !previous.includes(id));
  if (pool.length < 3) pool = available;
  const cards = [];
  while (cards.length < 3 && pool.length) {
    const rare = pool.filter((a) => a.rare),
      normal = pool.filter((a) => !a.rare);
    const choices =
      !normal.length ||
      (rare.length && ((treasure && !cards.length) || random() < 0.17))
        ? rare
        : normal;
    const card = choices[Math.floor(random() * choices.length)];
    cards.push(card);
    pool.splice(pool.indexOf(card), 1);
  }
  return cards;
}
