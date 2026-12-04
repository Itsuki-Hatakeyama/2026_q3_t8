import { notImplemented } from "@/lib/api";

/**
 * PUT /api/profile — 目標時間帯の設定（要件 3.2）
 *
 * TODO:
 * 1. ログインユーザーを取得（getCurrentUserId）
 * 2. 入力をチェック（validateTargetWindow：最低5時間）
 * 3. 反映開始週を決める（effectiveFromForNewWindow：変更は翌週から）
 * 4. TargetWindow に保存（同じ反映開始週のものがあれば上書き）
 */
export async function PUT() {
  return notImplemented("目標時間帯の設定");
}
