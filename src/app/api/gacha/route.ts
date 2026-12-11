/**
 * /api/gacha — ガチャ（要件 3.3）
 *
 * GET  今週の状態（達成日数・排出率・引けるか・今週引いたキャラ）
 * POST ガチャを引く（週1回・達成1日以上）。結果を GachaDraw に保存する
 */
import { getCurrentUserId } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { BASE_POINT_BY_TIER } from "@/lib/game/balance";
import {
  TIERS,
  getCharacter,
  getCharactersByTier,
  type Character,
  type CharacterId,
  type Tier,
} from "@/lib/game/characters";
import {
  canDrawGacha,
  drawCharacter,
  getGachaRates,
  rateToPercent,
} from "@/lib/game/gacha";
import {
  gameWeekStartsAt,
  nextGameWeek,
  toGameWeek,
} from "@/lib/game/gameTime";
import { countAchievedDays } from "@/lib/game/measurement";
// ---- DEBUG ここから（確認用・後で削除） ----
import { getDebugInfo, readDebugDays } from "./_debug";
// ---- DEBUG ここまで ----
import type {
  GachaDrawResult,
  GachaDrawView,
  GachaRateView,
  GachaStatus,
} from "./types";

export async function GET(request: Request) {
  const gameWeek = toGameWeek(new Date());
  const userId = await getCurrentUserId();

  let status: GachaStatus;
  if (userId) {
    const { achievedDays, draw } = await loadWeekState(userId, gameWeek);
    status = buildStatus("db", gameWeek, achievedDays, draw);
  } else {
    status = buildStatus("no-login", gameWeek, 0, null);
  }

  // ---- DEBUG ここから（確認用・後で削除） ----
  // ?debugDays=N なら DB の代わりに仮の達成日数を使い、DB の状態も返す
  const debugDays = readDebugDays(request);
  if (debugDays !== null) {
    status = buildStatus("debug", gameWeek, debugDays, null);
  }
  return Response.json({ ...status, debug: await getDebugInfo(userId) });
  // ---- DEBUG ここまで ----

  // DEBUG を消したら、上の return の代わりにこちらを使う
  // return Response.json(status);
}

export async function POST(request: Request) {
  const gameWeek = toGameWeek(new Date());

  // ---- DEBUG ここから（確認用・後で削除） ----
  // ?debugDays=N なら仮の達成日数で引く。DB には保存しない
  const debugDays = readDebugDays(request);
  if (debugDays !== null) {
    if (debugDays < 1) {
      return errorResponse(409, "今週の達成日数が0日なので引けません");
    }
    const result: GachaDrawResult = {
      source: "debug",
      saved: false,
      draw: toDrawView(drawCharacter(debugDays), debugDays),
    };
    return Response.json(result);
  }
  // ---- DEBUG ここまで ----

  const userId = await getCurrentUserId();
  if (!userId) return errorResponse(401, "ログインしてください");

  const { achievedDays, draw } = await loadWeekState(userId, gameWeek);
  const reason = cannotDrawReason(achievedDays, draw !== null);
  if (reason) return errorResponse(409, reason);

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { rank: true },
  });
  if (!user) return errorResponse(404, "ユーザーが見つかりません");

  const character = drawCharacter(achievedDays);
  try {
    await prisma.gachaDraw.create({
      data: {
        userId,
        gameWeek,
        achievedDays,
        rankAtDraw: user.rank,
        tier: character.tier,
        characterId: character.id,
        basePoint: BASE_POINT_BY_TIER[character.tier],
      },
    });
  } catch (error) {
    // 同時に2回押したなど、今週の分がすでに保存されていた
    if ((error as { code?: string }).code === "P2002") {
      return errorResponse(409, "今週はもう引きました");
    }
    throw error;
  }

  const result: GachaDrawResult = {
    source: "db",
    saved: true,
    draw: toDrawView(character, achievedDays),
  };
  return Response.json(result);
}

/** DB から、今週の達成日数と今週引いたキャラを取る */
async function loadWeekState(userId: string, gameWeek: string) {
  const [measurements, draw] = await Promise.all([
    prisma.measurement.findMany({
      where: {
        userId,
        status: "ACHIEVED",
        gameDay: { gte: gameWeek, lt: nextGameWeek(gameWeek) },
      },
      select: { gameDay: true },
    }),
    prisma.gachaDraw.findUnique({
      where: { userId_gameWeek: { userId, gameWeek } },
      select: { characterId: true, achievedDays: true },
    }),
  ]);

  const achievedDays = countAchievedDays(
    measurements.map((m) => m.gameDay),
    gameWeek,
  );
  const drawView = draw
    ? toDrawView(
        getCharacter(draw.characterId as CharacterId),
        draw.achievedDays,
      )
    : null;
  return { achievedDays, draw: drawView };
}

function buildStatus(
  source: GachaStatus["source"],
  gameWeek: string,
  achievedDays: number,
  draw: GachaDrawView | null,
): GachaStatus {
  const reason =
    source === "no-login"
      ? "ログインしていません"
      : cannotDrawReason(achievedDays, draw !== null);
  // 7日が上限なので、7日のときは「次」がない
  const nextAchievedDays = achievedDays < 7 ? achievedDays + 1 : null;
  return {
    source,
    gameWeek,
    resetsAt: gameWeekStartsAt(nextGameWeek(gameWeek)).toISOString(),
    achievedDays,
    rates: toRateViews(achievedDays),
    nextAchievedDays,
    nextRates: nextAchievedDays === null ? null : toRateViews(nextAchievedDays),
    canDraw: reason === null,
    reason,
    draw,
  };
}

/** 引けないときの理由。引けるなら null */
function cannotDrawReason(
  achievedDays: number,
  hasDrawnThisWeek: boolean,
): string | null {
  if (canDrawGacha({ achievedDays, hasDrawnThisWeek })) return null;
  if (hasDrawnThisWeek) return "今週はもう引きました";
  return "今週の達成日数が0日なので引けません";
}

/** 排出率の表で隠すティア（G の猫はシークレット。要件 3.3 表3-1） */
const SECRET_TIERS: readonly Tier[] = ["G"];
const SECRET_TEXT = "？？？";

/**
 * 達成日数に応じた排出率（表示用）。0日なら null
 * 0% のティアは含めない。シークレットはティア名・排出率・キャラ名を隠し、
 * 0% でも常に出す（何日なら出るかが分からないように）
 */
function toRateViews(achievedDays: number): GachaRateView[] | null {
  const rates = getGachaRates(achievedDays);
  if (!rates) return null;
  const visibleTiers = TIERS.filter(
    (tier) => rates[tier] > 0 || SECRET_TIERS.includes(tier),
  );
  return visibleTiers.map((tier) =>
    SECRET_TIERS.includes(tier)
      ? {
          id: "secret",
          label: SECRET_TEXT,
          percent: null,
          characters: [SECRET_TEXT],
        }
      : {
          id: tier,
          label: tier,
          percent: rateToPercent(rates[tier]),
          characters: getCharactersByTier(tier).map((c) => c.name),
        },
  );
}

function toDrawView(character: Character, achievedDays: number): GachaDrawView {
  return {
    characterId: character.id,
    name: character.name,
    tier: character.tier,
    achievedDays,
  };
}

function errorResponse(status: number, message: string): Response {
  return Response.json({ error: message }, { status });
}
