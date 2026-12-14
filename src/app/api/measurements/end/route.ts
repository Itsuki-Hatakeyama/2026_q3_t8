import { getCurrentUserId } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { gameWeekOfGameDay } from "@/lib/game/gameTime";
import {
  findSessionForStart,
  judgeMeasurement,
  timeToMinute,
} from "@/lib/game/measurement";

/**
 * POST /api/measurements/end — 計測の「終了」ボタン（要件 3.2）
 *
 * 計測中の FocusLog を終了時刻で判定し、status を achieved / failed にする。
 * 達成なら、そのゲーム週の WeeklyCycle.achievedDays を 1 増やす
 */
export async function POST() {
  const userId = await getCurrentUserId();
  if (userId === null) {
    return Response.json(
      { error: "ログインが必要です。ログインし直してください" },
      { status: 401 },
    );
  }

  const [user, log] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.focusLog.findFirst({
      where: { userId, status: "in_progress" },
      orderBy: { startedAt: "desc" },
    }),
  ]);
  if (!user) {
    return Response.json(
      { error: "ユーザーが見つかりません。ログインし直してください" },
      { status: 401 },
    );
  }
  if (!log) {
    return Response.json(
      { error: "計測中の記録がありません" },
      { status: 404 },
    );
  }

  const endedAt = new Date();
  // 開始時の目標時間帯から、終了予定時刻を求め直す
  // （計測中に目標時間帯を変えて求まらなくなった場合は失敗とする）
  const session = findSessionForStart(
    {
      startMinute: timeToMinute(user.targetStartTime),
      endMinute: timeToMinute(user.targetEndTime),
    },
    log.startedAt,
  );
  const achieved =
    session !== null && judgeMeasurement(session, endedAt) === "ACHIEVED";
  const status = achieved ? "achieved" : "failed";

  await prisma.$transaction(async (tx) => {
    // 条件つきで更新し、二重に押されても達成日数を二重に増やさない
    const updated = await tx.focusLog.updateMany({
      where: { id: log.id, status: "in_progress" },
      data: { status, endedAt },
    });
    if (updated.count === 0 || !achieved) return;

    const weekStartDate = gameWeekOfGameDay(log.gameDate);
    await tx.weeklyCycle.upsert({
      where: { userId_weekStartDate: { userId, weekStartDate } },
      create: { userId, weekStartDate, achievedDays: 1 },
      update: { achievedDays: { increment: 1 } },
    });
  });

  return Response.json({ ok: true, status });
}
