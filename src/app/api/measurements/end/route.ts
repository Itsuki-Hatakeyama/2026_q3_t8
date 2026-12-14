import { notImplemented } from "@/lib/api";

/**
 * POST /api/measurements/end — 計測の「終了」ボタン（要件 3.2）
 *
 * TODO:
 * 1. ログインユーザーの計測中の FocusLog（status "in_progress"）を取得
 * 2. 終了時刻を過ぎているか判定（judgeMeasurement）
 * 3. FocusLog の endedAt と status を更新（達成・失敗の値の書き方は未定）
 * 4. 達成なら今週の WeeklyCycle の achievedDays を 1 増やす（なければ作成）
 */
export async function POST() {
  return notImplemented("計測の終了");
}
