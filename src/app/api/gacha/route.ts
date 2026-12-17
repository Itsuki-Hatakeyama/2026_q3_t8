
import { prisma } from "@/lib/db";
import { getCurrentUserId } from "@/lib/auth";
import { toGameWeek, nextGameWeek } from "@/lib/game/gameTime";
import {
  canDrawGacha,
  drawCharacter,
  getGachaRates,
  rateToPercent,
} from "@/lib/game/gacha";
import { CHARACTERS } from "@/lib/game/characters";

const CHARACTER_DB_IDS: Record<string, number> = {
  cat: 1,
  dragon: 2,
  tiger: 3,
  boar: 4,
  horse: 5,
  ox: 6,
  rooster: 7,
  dog: 8,
  monkey: 9,
  snake: 10,
  rat: 11,
  rabbit: 12,
  sheep: 13,
};

export async function GET() {
  try {
    const userId = await getCurrentUserId();

    if (!userId) {
      return Response.json({ error: "ログインしてください" }, { status: 401 });
    }

    const now = new Date();
    const weekStart = toGameWeek(now);
    const followingWeek = nextGameWeek(weekStart);

    const achievedLogs = await prisma.focusLog.findMany({
      where: {
        userId,
        status: "ACHIEVED",
        gameDate: {
          gte: weekStart,
          lt: followingWeek,
        },
      },
      select: { gameDate: true },
    });

    const achievedDays = new Set(
      achievedLogs.map((log) => log.gameDate),
    ).size;

    const cycle = await prisma.weeklyCycle.findUnique({
      where: {
        userId_weekStartDate: {
          userId,
          weekStartDate: weekStart,
        },
      },
      include: { character: true },
    });

    const rates = getGachaRates(achievedDays);

    return Response.json({
      achievedDays,
      hasDrawnGacha: cycle?.hasDrawnGacha ?? false,
      canDraw: canDrawGacha({
        achievedDays,
        hasDrawnThisWeek: cycle?.hasDrawnGacha ?? false,
      }),
      rates: rates
        ? Object.fromEntries(
            Object.entries(rates).map(([tier, rate]) => [
              tier,
              rateToPercent(rate),
            ]),
          )
        : null,
      character: cycle?.character
        ? {
            id: cycle.character.id,
            name: cycle.character.name,
            tier: cycle.character.tier,
            basePoint: cycle.character.basePoint,
          }
        : null,
    });
  } catch (error) {
    console.error("ガチャ情報取得エラー:", error);
    return Response.json(
      { error: "ガチャ情報の取得に失敗しました" },
      { status: 500 },
    );
  }
}

export async function POST() {
  try {
    const userId = await getCurrentUserId();

    if (!userId) {
      return Response.json({ error: "ログインしてください" }, { status: 401 });
    }

    const now = new Date();
    const weekStart = toGameWeek(now);
    const followingWeek = nextGameWeek(weekStart);

    const achievedLogs = await prisma.focusLog.findMany({
      where: {
        userId,
        status: "ACHIEVED",
        gameDate: {
          gte: weekStart,
          lt: followingWeek,
        },
      },
      select: { gameDate: true },
    });

    const achievedDays = new Set(
      achievedLogs.map((log) => log.gameDate),
    ).size;

    const currentCycle = await prisma.weeklyCycle.findUnique({
      where: {
        userId_weekStartDate: {
          userId,
          weekStartDate: weekStart,
        },
      },
    });

    if (
      !canDrawGacha({
        achievedDays,
        hasDrawnThisWeek: currentCycle?.hasDrawnGacha ?? false,
      })
    ) {
      return Response.json(
        {
          error:
            achievedDays < 1
              ? "今週1日以上達成するとガチャを引けます"
              : "今週のガチャはすでに引いています",
        },
        { status: 400 },
      );
    }

    const drawnCharacter = drawCharacter(achievedDays);
    const dbCharacterId = CHARACTER_DB_IDS[drawnCharacter.id];

    if (!dbCharacterId) {
      return Response.json(
        { error: "キャラクター情報が正しくありません" },
        { status: 500 },
      );
    }

    const dbCharacter = await prisma.character.findUnique({
      where: { id: dbCharacterId },
    });

    if (!dbCharacter) {
      return Response.json(
        { error: "キャラクターデータがありません。DBのseedを実行してください" },
        { status: 500 },
      );
    }

    const savedCycle = await prisma.weeklyCycle.upsert({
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
        hasDrawnGacha: true,
        characterId: dbCharacterId,
        drawnRank: dbCharacter.tier,
        totalPoint: dbCharacter.basePoint,
      },
      update: {
        achievedDays,
        hasDrawnGacha: true,
        characterId: dbCharacterId,
        drawnRank: dbCharacter.tier,
        totalPoint: dbCharacter.basePoint,
      },
      include: { character: true },
    });

    return Response.json({
      success: true,
      message: "ガチャを引きました！",
      character: savedCycle.character,
      achievedDays,
      rates: getGachaRates(achievedDays),
    });
  } catch (error) {
    console.error("ガチャ実行エラー:", error);
    return Response.json(
      { error: "ガチャに失敗しました" },
      { status: 500 },
    );
  }
}
