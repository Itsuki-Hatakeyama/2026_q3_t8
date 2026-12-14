import { notImplemented } from "@/lib/api";

/**
 * POST /api/auth/signup — 新規登録
 *
 * TODO（認証方式が決まったら実装）:
 * 1. 入力をチェックして User（users）を作成（currentRank はドパガキ、rankWins は 0）
 *    ※ targetStartTime / targetEndTime が必須なので、登録時に目標時間帯も受け取る
 * 2. ログイン状態にする
 */
export async function POST() {
  return notImplemented("新規登録");
}
