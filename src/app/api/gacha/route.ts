import { notImplemented } from "@/lib/api";

/**
 * POST /api/gacha — ガチャを引く（要件 3.3）
 *
 * TODO:
 * 1. ログインユーザーを取得（getCurrentUserId）
 * 2. 今週の WeeklyCycle（weekly_cycles）を取得し、達成日数を確認する
 *    （achievedDays。focus_logs から数え直すなら countAchievedDays）
 * 3. 引けるか判定（canDrawGacha：週1回 = hasDrawnGacha が false・達成1日以上）
 * 4. キャラを抽選（drawCharacter）して WeeklyCycle を更新
 *    （hasDrawnGacha / characterId / drawnRank / totalPoint）
 */
export async function POST() {
  return notImplemented("ガチャ");
}
