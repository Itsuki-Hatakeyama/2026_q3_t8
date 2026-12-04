import { notImplemented } from "@/lib/api";

/**
 * POST /api/battle — 対戦する（要件 3.5）
 *
 * TODO:
 * 1. ログインユーザーの今週のキャラ（未対戦の GachaDraw）を取得
 * 2. 同じランクで今週ガチャを引いた他ユーザーのキャラから相手を選ぶ（pickOpponent）
 *    見つからなければ NPC（NPC_BY_RANK）
 * 3. 勝敗を判定（judgeBattle）
 * 4. Battle を保存し、ランクを更新（applyBattleResult）
 */
export async function POST() {
  return notImplemented("対戦");
}
