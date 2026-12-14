import { getCurrentUserId } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { findSessionForStart, timeToMinute } from "@/lib/game/measurement";

/**
 * POST /api/measurements/start — 計測の「開始」ボタン（要件 3.2）
 *
 * 目標時間帯の開始から15分以内なら FocusLog を status "in_progress" で作る。
 * gameDate は「達成として数えるゲーム日」（終了時刻が属する日）
 */
export async function POST() {
  const userId = await getCurrentUserId();
  if (userId === null) {
    return Response.json(
      { error: "ログインが必要です。ログインし直してください" },
      { status: 401 },
    );
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    return Response.json(
      { error: "ユーザーが見つかりません。ログインし直してください" },
      { status: 401 },
    );
  }

  const startedAt = new Date();
  const session = findSessionForStart(
    {
      startMinute: timeToMinute(user.targetStartTime),
      endMinute: timeToMinute(user.targetEndTime),
    },
    startedAt,
  );
  if (!session) {
    return Response.json(
      {
        error: `開始できるのは目標時間帯の開始時刻（${user.targetStartTime}）から15分以内です`,
      },
      { status: 400 },
    );
  }

  const existing = await prisma.focusLog.findUnique({
    where: { userId_gameDate: { userId, gameDate: session.gameDay } },
  });
  if (existing) {
    if (existing.status === "in_progress") {
      // 二重クリックや再読み込み。いまの計測をそのまま続ける
      return Response.json({
        ok: true,
        startedAt: existing.startedAt.toISOString(),
      });
    }
    return Response.json(
      { error: "この日の計測はもう終わっています" },
      { status: 409 },
    );
  }

  // 終わらせずに放置された前の計測は、失敗として閉じる
  await prisma.focusLog.updateMany({
    where: { userId, status: "in_progress" },
    data: { status: "failed", endedAt: startedAt },
  });

  const log = await prisma.focusLog.create({
    data: {
      userId,
      gameDate: session.gameDay,
      startedAt,
      status: "in_progress",
    },
  });

  return Response.json({ ok: true, startedAt: log.startedAt.toISOString() }, { status: 201 });
}
