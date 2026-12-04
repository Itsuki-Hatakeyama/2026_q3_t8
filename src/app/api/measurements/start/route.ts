import { notImplemented } from "@/lib/api";

/**
 * POST /api/measurements/start — 計測の「開始」ボタン（要件 3.2）
 *
 * TODO:
 * 1. ログインユーザーを取得（getCurrentUserId）
 * 2. 今週有効な目標時間帯を取得（selectEffectiveWindow）
 * 3. 開始時刻から15分以内か判定（findSessionForStart。null なら開始できない）
 * 4. Measurement を IN_PROGRESS で作成
 */
export async function POST() {
  return notImplemented("計測の開始");
}
