import { notImplemented } from "@/lib/api";

/**
 * POST /api/gacha — ガチャを引く（要件 3.3）
 *
 * TODO:
 * 1. ログインユーザーを取得（getCurrentUserId）
 * 2. 今週の達成日数を数える（countAchievedDays）
 * 3. 引けるか判定（canDrawGacha：週1回・達成1日以上）
 * 4. キャラを抽選（drawCharacter）して GachaDraw に保存
 */
export async function POST() {
  return notImplemented("ガチャ");
}
