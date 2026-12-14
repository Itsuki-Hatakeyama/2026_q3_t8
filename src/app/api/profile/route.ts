import { notImplemented } from "@/lib/api";

/**
 * PUT /api/profile — 目標時間帯の設定（要件 3.2）
 *
 * TODO:
 * 1. ログインユーザーを取得（getCurrentUserId）
 * 2. 入力をチェック（validateTargetWindow：最低5時間）
 * 3. User の nextStartTime / nextEndTime に保存（変更は翌週から反映）
 *    ※ 週が変わったときに next_* を target_* へ移す処理は未定
 */
export async function PUT() {
  return notImplemented("目標時間帯の設定");
}
