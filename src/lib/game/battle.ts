/**
 * 対戦（要件 3.5）
 */
import type { CharacterId } from "./characters";

export type Fighter = {
  characterId: CharacterId;
  basePoint: number;
  exp: number;
};

/** 合計ポイント = 基礎ポイント + EXP */
export function totalPoint(fighter: Fighter): number {
  return fighter.basePoint + fighter.exp;
}

export type BattleOutcome = {
  myTotal: number;
  opponentTotal: number;
  won: boolean;
};

/** 合計ポイントが高い方が勝ち */
export function judgeBattle(me: Fighter, opponent: Fighter): BattleOutcome {
  // TODO: 相性の反映方法が決まったらここに入れる（未決事項 U-7）
  const myTotal = totalPoint(me);
  const opponentTotal = totalPoint(opponent);
  // 同点は勝ち扱い（未決事項 U-5 の推奨案）
  return { myTotal, opponentTotal, won: myTotal >= opponentTotal };
}

/**
 * 対戦相手を候補からランダムに1人選ぶ。候補がいなければ null（→ NPC と対戦する）
 * 候補の条件（同じランク・今週ガチャを引いた人など）は呼び出し側で絞り込む
 */
export function pickOpponent<T>(
  candidates: readonly T[],
  rng: () => number = Math.random,
): T | null {
  if (candidates.length === 0) return null;
  return candidates[Math.floor(rng() * candidates.length)];
}
