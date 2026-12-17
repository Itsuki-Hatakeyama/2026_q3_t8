
import { prisma } from "@/lib/db";
import { getCurrentUserId } from "@/lib/auth";
import {
  findSessionForStart,
  timeToMinute,
} from "@/lib/game/measurement";

export async function POST() {
  try {
    const userId = await getCurrentUserId();

    if (!userId) {
      return Response.json(
        { error: "ログインしてください" },
        { status: 401 },
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        targetStartTime: true,
        targetEndTime: true,
      },
    });

    if (!user) {
      return Response.json(
        { error: "ユーザーが見つかりません" },
        { status: 404 },
      );
    }

    const now = new Date();

    const session = findSessionForStart(
      {
        startMinute: timeToMinute(user.targetStartTime),
        endMinute: timeToMinute(user.targetEndTime),
      },
      now,
    );

    if (!session) {
      return Response.json(
        { error: "目標開始時刻から15分以内に開始してください" },
        { status: 400 },
      );
    }

    const existing = await prisma.focusLog.findFirst({
      where: {
        userId,
        status: "IN_PROGRESS",
      },
    });

    if (existing) {
      return Response.json(
        { error: "すでに計測中です" },
        { status: 409 },
      );
    }

    const sameDay = await prisma.focusLog.findUnique({
      where: {
        userId_gameDate: {
          userId,
          gameDate: session.gameDay,
        },
      },
    });

    if (sameDay) {
      return Response.json(
        { error: "このゲーム日の計測はすでに登録されています" },
        { status: 409 },
      );
    }

    const focusLog = await prisma.focusLog.create({
      data: {
        userId,
        gameDate: session.gameDay,
        startedAt: now,
        status: "IN_PROGRESS",
      },
    });

    return Response.json({
      success: true,
      message: "計測を開始しました",
      focusLog: {
        id: focusLog.id,
        gameDate: focusLog.gameDate,
        startedAt: focusLog.startedAt,
        scheduledEnd: session.scheduledEnd,
      },
    });
  } catch (error) {
    console.error("計測開始エラー:", error);

    return Response.json(
      { error: "計測の開始に失敗しました" },
      { status: 500 },
    );
  }
}
