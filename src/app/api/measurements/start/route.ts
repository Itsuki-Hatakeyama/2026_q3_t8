import { notImplemented } from "@/lib/api";

/**
 * POST /api/measurements/start — 計測の「開始」ボタン（要件 3.2）
 *
 * TODO:
 * 1. ログインユーザーを取得（getCurrentUserId）
 * 2. 目標時間帯を取得（User の targetStartTime / targetEndTime）
 * 3. 開始時刻から15分以内か判定（findSessionForStart。null なら開始できない）
 * 4. FocusLog（focus_logs）を status "in_progress" で作成
 */
export async function POST() {
  return notImplemented("計測の開始");
}
