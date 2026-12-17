
import { prisma } from "@/lib/db";
import { getCurrentUserId } from "@/lib/auth";
import {
  countAchievedDays,
  findSessionForStart,
  judgeMeasurement,
  timeToMinute,
} from "@/lib/game/measurement";
import {
  gameWeekOfGameDay,
  nextGameWeek,
} from "@/lib/game/gameTime";

export async function POST() {
  try {
    const userId = await getCurrentUserId();

    if (!userId) {
      return Response.json(
        { error: "ログインしてください" },
        { status: 401 },
      );
    }

    const [user, focusLog] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: {
          targetStartTime: true,
          targetEndTime: true,
        },
      }),
      prisma.focusLog.findFirst({
        where: {
          userId,
          status: "IN_PROGRESS",
        },
        orderBy: {
          startedAt: "desc",
        },
      }),
    ]);

    if (!user) {
      return Response.json(
        { error: "ユーザーが見つかりません" },
        { status: 404 },
      );
    }

    if (!focusLog) {
      return Response.json(
        { error: "計測中の記録がありません" },
        { status: 404 },
      );
    }

    const session = findSessionForStart(
      {
        startMinute: timeToMinute(user.targetStartTime),
        endMinute: timeToMinute(user.targetEndTime),
      },
      focusLog.startedAt,
    );

    if (!session) {
      return Response.json(
        { error: "計測開始時刻を正しく判定できません" },
        { status: 400 },
      );
    }

    const endedAt = new Date();
    const status = judgeMeasurement(session, endedAt);

    const weekStart = gameWeekOfGameDay(focusLog.gameDate);
    const followingWeek = nextGameWeek(weekStart);

    const result = await prisma.$transaction(async (tx) => {
      const updatedLog = await tx.focusLog.update({
        where: { id: focusLog.id },
        data: {
          endedAt,
          status,
        },
      });

      let achievedDays: number | null = null;

      if (status === "ACHIEVED") {
        const achievedLogs = await tx.focusLog.findMany({
          where: {
            userId,
            status: "ACHIEVED",
            gameDate: {
              gte: weekStart,
              lt: followingWeek,
            },
          },
          select: {
            gameDate: true,
          },
        });

        achievedDays = countAchievedDays(
          achievedLogs.map((log) => log.gameDate),
          weekStart,
        );

        await tx.weeklyCycle.upsert({
          where: {
            userId_weekStartDate: {
              userId,
              weekStartDate: weekStart,
            },
          },
          create: {
            userId,
            weekStartDate: weekStart,
            achievedDays,
          },
          update: {
            achievedDays,
          },
        });
      }

      return {
        updatedLog,
        achievedDays,
      };
    });

    return Response.json({
      success: true,
      status,
      message:
        status === "ACHIEVED"
          ? "目標時間を達成しました"
          : "目標終了時刻より前に終了しました",
      focusLog: {
        id: result.updatedLog.id,
        gameDate: result.updatedLog.gameDate,
        startedAt: result.updatedLog.startedAt,
        endedAt: result.updatedLog.endedAt,
        status: result.updatedLog.status,
      },
      achievedDays: result.achievedDays,
    });
  } catch (error) {
    console.error("計測終了エラー:", error);

    return Response.json(
      { error: "計測の終了に失敗しました" },
      { status: 500 },
    );
  }
}
