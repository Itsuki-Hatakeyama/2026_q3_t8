/**
 * バランス調整の値（★すべて仮の値★）
 *
 * バランス調整の担当者が値を決めたら、このファイルを差し替える。
 * まだ決まっていないこと:
 * - 基礎ポイント（キャラごと / ティアごと）
 * - U-7 相性を勝敗にどう反映するか → battle.ts の judgeBattle
 * - U-8 EXP の付き方（達成1日あたり固定か、時間帯の長さに比例か）
 * - U-9 EXP の対象（ガチャを引く前の達成も含むか）
 */
import type { Fighter } from "./battle";
import type { Tier } from "./characters";
import type { Rank } from "./rank";

/** 基礎ポイント（仮） */
export const BASE_POINT_BY_TIER: Record<Tier, number> = {
  G: 100,
  S: 80,
  A: 60,
  B: 40,
  C: 30,
  D: 20,
};

/** 対戦相手が見つからないときの NPC（仮）。要件 3.5 */
export const NPC_BY_RANK: Record<Rank, Fighter> = {
  DOPAGAKI: { characterId: "rat", basePoint: 20, exp: 0 },
  KUSOGAKI: { characterId: "rooster", basePoint: 30, exp: 0 },
  GAKI: { characterId: "boar", basePoint: 40, exp: 0 },
  SEROGAKI: { characterId: "tiger", basePoint: 60, exp: 0 },
};
