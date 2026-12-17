
import type { CharacterId } from "./characters";

export type Card = {
  id: string;
  name: string;
  coefficient: number;
  effect: "none" | "guard" | "weaken" | "poison" | "recoil" | "evade" | "double" | "heal" | "fly" | "counter";
  description: string;
};

const common: Card[] = [
  { id: "strike", name: "通常攻撃", coefficient: 1, effect: "none", description: "標準的な攻撃" },
  { id: "heavy", name: "強攻撃", coefficient: 1.45, effect: "none", description: "威力の高い攻撃" },
  { id: "guard", name: "守りの構え", coefficient: 0.65, effect: "guard", description: "攻撃しながら次の被ダメージを軽減" },
  { id: "break", name: "崩し", coefficient: 0.9, effect: "weaken", description: "相手の防御力を一時的に低下" },
  { id: "special", name: "特殊攻撃", coefficient: 1.2, effect: "none", description: "安定した追加攻撃" },
  { id: "finisher", name: "一撃", coefficient: 1.7, effect: "none", description: "高威力だが隙が大きい" },
];

const names: Record<CharacterId, string[]> = {
  cat: ["十二支・子", "十二支・丑", "十二支・寅", "十二支・卯", "十二支・辰", "十二支・巳"],
  dragon: ["龍爪", "火炎弾", "天翔", "竜巻", "咆哮", "竜の反動撃"],
  tiger: ["猛虎打", "爪撃", "威圧", "虎砲", "鉄壁の構え", "連撃"],
  boar: ["猪突猛進", "牙撃", "突進", "踏ん張り", "怒涛", "体当たり"],
  horse: ["駿足突き", "疾風脚", "駆け抜け", "蹄撃", "加速", "流星蹴り"],
  ox: ["角突き", "大地踏み", "重厚打", "耐える", "猛牛突進", "守護"],
  rooster: ["急降下", "ついばみ", "羽ばたき", "風切り", "飛翔回避", "連続ついばみ"],
  dog: ["かみつき", "守備姿勢", "反撃", "威嚇", "護身", "追撃"],
  monkey: ["猿飛び", "奇襲", "身かわし", "石投げ", "攪乱", "連続技"],
  snake: ["毒牙", "巻き付き", "毒霧", "尾撃", "潜伏", "猛毒"],
  rat: ["奇襲", "すばやい一撃", "すり抜け", "かじる", "猫だまし", "連続かじり"],
  rabbit: ["跳び蹴り", "連続蹴り", "跳躍", "急襲", "月影", "二段跳び"],
  sheep: ["体当たり", "毛皮ガード", "頭突き", "休息", "押し返し", "大地の守り"],
};

export const CHARACTER_CARDS: Record<CharacterId, Card[]> =
  Object.fromEntries(
    Object.entries(names).map(([characterId, cardNames]) => [
      characterId,
      cardNames.map((name, i) => ({
        ...common[i % common.length],
        id: `${characterId}-${common[i % common.length].id}-${i + 1}`,
        name,
      })),
    ]),
  ) as Record<CharacterId, Card[]>;
