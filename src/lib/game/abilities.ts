
import type { CharacterId } from "./characters";

export const ABILITY_DESCRIPTIONS: Record<CharacterId, string> = {
  cat: "干支の力を宿した技を使う",
  dragon: "高火力だが、強攻撃時に反動を受ける",
  tiger: "攻撃・防御が高い",
  boar: "HPが少ないほど攻撃力が上がる",
  horse: "素早さが高く先手を取りやすい",
  ox: "高いHPで粘り強く戦う",
  rooster: "飛行で一定確率の攻撃を回避",
  dog: "防御カード後に反撃",
  monkey: "一定確率で攻撃を回避",
  snake: "毒で継続ダメージ",
  rat: "猫に対して有利な奇襲を行う",
  rabbit: "一定確率で追加攻撃",
  sheep: "高いHPと防御力で耐える",
};
