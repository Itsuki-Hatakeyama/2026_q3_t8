import { notImplemented } from "@/lib/api";

/**
 * POST /api/battle — 対戦する（要件 3.5）
 *
 * TODO:
 * 1. ログインユーザーの今週の WeeklyCycle（ガチャ済み・hasBattled が false）を取得
 * 2. 同じランク（drawnRank）で今週ガチャを引いた他ユーザーの WeeklyCycle から
 *    相手を選ぶ（pickOpponent）。見つからなければ NPC（NPC_BY_RANK）
 * 3. 勝敗を判定（judgeBattle）
 * 4. BattleLog（battle_logs）を保存し、WeeklyCycle の hasBattled を true にする
 * 5. User の currentRank / rankWins を更新（applyBattleResult）
 */
export async function POST() {
  return notImplemented("対戦");
}
