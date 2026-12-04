import { notImplemented } from "@/lib/api";

/**
 * POST /api/measurements/end — 計測の「終了」ボタン（要件 3.2）
 *
 * TODO:
 * 1. ログインユーザーの計測中の Measurement を取得
 * 2. 終了時刻を過ぎているか判定（judgeMeasurement）
 * 3. Measurement を ACHIEVED / FAILED に更新
 */
export async function POST() {
  return notImplemented("計測の終了");
}
