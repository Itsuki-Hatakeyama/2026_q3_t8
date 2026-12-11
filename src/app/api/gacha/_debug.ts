/**
 * 【確認用・後で削除】ガチャのデバッグ用コード
 *
 * 削除するとき:
 * 1. このファイルと src/app/gacha/_debug/ フォルダを消す
 * 2. src/app/api/gacha/route.ts と src/app/gacha/GachaClient.tsx の
 *    「DEBUG ここから」〜「DEBUG ここまで」を消す
 *
 * 本番（NODE_ENV=production）では何もしない。
 * DB は読み取り（件数を数える）だけで、書き込みはしない。
 */
import { prisma } from "@/lib/db";

const DEBUG_ENABLED = process.env.NODE_ENV !== "production";

/**
 * クエリの ?debugDays=N（0〜7）を読む。
 * 指定があると、DB の代わりにこの達成日数を使う。指定なし・本番では null
 */
export function readDebugDays(request: Request): number | null {
  if (!DEBUG_ENABLED) return null;
  const value = new URL(request.url).searchParams.get("debugDays");
  if (value === null || value === "") return null;
  const days = Number(value);
  return Number.isInteger(days) && days >= 0 && days <= 7 ? days : null;
}

export type GachaDebugInfo =
  | {
      dbConnected: true;
      /** ログイン中のユーザーID（未ログインなら null） */
      userId: string | null;
      /** DB の各テーブルの件数（全ユーザー分） */
      counts: {
        users: number;
        measurements: number;
        achievedMeasurements: number;
        gachaDraws: number;
      };
      /** すべて 0 件なら true */
      dbIsEmpty: boolean;
    }
  | { dbConnected: false; userId: string | null; error: string };

/** DB の状態を調べる（読み取りのみ） */
export async function getDebugInfo(
  userId: string | null,
): Promise<GachaDebugInfo | null> {
  if (!DEBUG_ENABLED) return null;
  try {
    const [users, measurements, achievedMeasurements, gachaDraws] =
      await Promise.all([
        prisma.user.count(),
        prisma.measurement.count(),
        prisma.measurement.count({ where: { status: "ACHIEVED" } }),
        prisma.gachaDraw.count(),
      ]);
    return {
      dbConnected: true,
      userId,
      counts: { users, measurements, achievedMeasurements, gachaDraws },
      dbIsEmpty: users + measurements + achievedMeasurements + gachaDraws === 0,
    };
  } catch (error) {
    return { dbConnected: false, userId, error: String(error) };
  }
}
