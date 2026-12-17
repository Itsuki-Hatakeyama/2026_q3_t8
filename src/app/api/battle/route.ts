import { prisma } from "@/lib/db";
import { getCurrentUserId } from "@/lib/auth";
import { gameWeekStartsAt, toGameWeek } from "@/lib/game/gameTime";
import { CHARACTERS, type CharacterId } from "@/lib/game/characters";
import { BASE_STATS, runAutoBattle } from "@/lib/game/battleEngine";
import { NPC_BY_RANK } from "@/lib/game/balance";
import {
  applyBattleResult,
  RANK_LABELS,
  type Rank,
} from "@/lib/game/rank";

const CHARACTER_DB_IDS: Record<CharacterId, number> = {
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

function toRank(value: string): Rank | null {
  const ranks: Record<string, Rank> = {
    ドパガキ: "DOPAGAKI",
    クソガキ: "KUSOGAKI",
    ガキ: "GAKI",
    セロガキ: "SEROGAKI",
    DOPAGAKI: "DOPAGAKI",
    KUSOGAKI: "KUSOGAKI",
    GAKI: "GAKI",
    SEROGAKI: "SEROGAKI",
  };
  return ranks[value] ?? null;
}

function toRankLabel(rank: Rank): string {
  return RANK_LABELS[rank];
}

function toGameCharacterId(dbId: number): CharacterId {
  const entry = Object.entries(CHARACTER_DB_IDS).find(([, id]) => id === dbId);
  if (!entry) {
    throw new Error(`DBのキャラクターIDが不正です: ${dbId}`);
  }
  return entry[0] as CharacterId;
}

function getCharacterName(id: CharacterId): string {
  const character = CHARACTERS.find((item) => item.id === id);
  if (!character) throw new Error(`キャラクターが見つかりません: ${id}`);
  return character.name;
}

function serializeBattle(saved: {
  id: number;
  isWin: boolean;
  turnCount: number;
  attackerFinalHp: number;
  defenderFinalHp: number;
  battleLogJson: string;
  promoted: boolean;
  attackerCharId: number;
  defenderCharId: number;
  defenderUserId: number | null;
  attackerChar: { name: string };
  defenderChar: { name: string };
  attackerUser: { username: string };
  defenderUser: { username: string } | null;
}, userId: number) {
  const isAttacker = saved.defenderUserId !== userId;
  const attackerCharacterId = toGameCharacterId(saved.attackerCharId);
  const defenderCharacterId = toGameCharacterId(saved.defenderCharId);
  const attackerName = `${saved.attackerUser.username}（${saved.attackerChar.name}）`;
  const defenderName = saved.defenderUser
    ? `${saved.defenderUser.username}（${saved.defenderChar.name}）`
    : `NPC ${saved.defenderChar.name}`;
  const won = isAttacker ? saved.isWin : !saved.isWin;
  const winnerCharacterId = saved.isWin
    ? attackerCharacterId
    : defenderCharacterId;
  const loserCharacterId = saved.isWin
    ? defenderCharacterId
    : attackerCharacterId;

  return {
    id: saved.id,
    won,
    isAttacker,
    turnCount: saved.turnCount,
    attackerFinalHp: saved.attackerFinalHp,
    defenderFinalHp: saved.defenderFinalHp,
    attackerCharacterId,
    defenderCharacterId,
    winnerCharacterId,
    loserCharacterId,
    battleLogJson: saved.battleLogJson,
    promoted: saved.promoted,
    attackerName,
    defenderName,
  };
}

export async function GET() {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return Response.json({ error: "ログインしてください" }, { status: 401 });
    }

    const week = toGameWeek(new Date());
    const cycle = await prisma.weeklyCycle.findUnique({
      where: {
        userId_weekStartDate: {
          userId,
          weekStartDate: week,
        },
      },
      include: { character: true },
    });

    const saved = await prisma.battleLog.findFirst({
      where: {
        attackerUserId: userId,
        createdAt: { gte: gameWeekStartsAt(week) },
      },
      orderBy: { createdAt: "desc" },
      include: {
        attackerChar: true,
        defenderChar: true,
        attackerUser: true,
        defenderUser: true,
      },
    });

    const battle = saved ? serializeBattle(saved, userId) : null;

    return Response.json({
      cycle,
      canBattle: Boolean(cycle?.hasDrawnGacha && cycle.characterId && !cycle.hasBattled),
      battle,
    });
  } catch (error) {
    console.error("Battle GET error:", error);
    return Response.json(
      { error: "対戦情報を取得できませんでした" },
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

    const week = toGameWeek(new Date());
    const cycle = await prisma.weeklyCycle.findUnique({
      where: {
        userId_weekStartDate: {
          userId,
          weekStartDate: week,
        },
      },
      include: {
        character: true,
        user: true,
      },
    });

    if (!cycle?.hasDrawnGacha || !cycle.character || !cycle.characterId) {
      return Response.json(
        { error: "先に今週のガチャを引いてください" },
        { status: 400 },
      );
    }

    if (cycle.hasBattled) {
      return Response.json(
        { error: "今週の対戦はすでに終了しています" },
        { status: 409 },
      );
    }

    const rank = toRank(cycle.user.currentRank);
    if (!rank) {
      return Response.json(
        { error: "ユーザーのランク情報が正しくありません" },
        { status: 500 },
      );
    }

    const myCharacterDbId = cycle.characterId;
    const myCharacterId = toGameCharacterId(myCharacterDbId);
    const myCharacter = cycle.character;
    const myStats = BASE_STATS[myCharacterId];
    const myName = `${cycle.user.username}（${myCharacter.name}）`;

    // 同じ週・同じランクで、まだ対戦していないユーザーを優先する
    const candidates = await prisma.weeklyCycle.findMany({
      where: {
        userId: { not: userId },
        weekStartDate: week,
        hasDrawnGacha: true,
        hasBattled: false,
        characterId: { not: null },
        user: { currentRank: cycle.user.currentRank },
      },
      include: {
        character: true,
        user: true,
      },
    });

    const opponentDraw = candidates.length > 0
      ? candidates[Math.floor(Math.random() * candidates.length)]
      : null;

    let opponentCharacterId: CharacterId;
    let opponentName: string;
    let opponentStats: typeof myStats;
    let opponentDbId: number;
    let defenderUserId: number | null = null;
    let opponentPoint: number;

    if (opponentDraw?.character && opponentDraw.characterId !== null) {
      opponentCharacterId = toGameCharacterId(opponentDraw.characterId);
      opponentName = `${opponentDraw.user.username}（${opponentDraw.character.name}）`;
      opponentStats = BASE_STATS[opponentCharacterId];
      opponentDbId = opponentDraw.characterId;
      defenderUserId = opponentDraw.userId;
      opponentPoint =
        opponentDraw.totalPoint ??
        opponentDraw.character.basePoint + opponentDraw.earnedExp;
    } else {
      const npc = NPC_BY_RANK[rank];
      opponentCharacterId = npc.characterId;
      opponentName = `NPC ${getCharacterName(opponentCharacterId)}`;
      opponentStats = BASE_STATS[opponentCharacterId];
      opponentDbId = CHARACTER_DB_IDS[opponentCharacterId];

      const npcRecord = await prisma.character.findUnique({
        where: { id: opponentDbId },
      });
      if (!npcRecord) {
        return Response.json(
          { error: "NPCキャラクターがDBに登録されていません。npm run db:seed を実行してください。" },
          { status: 500 },
        );
      }
      opponentPoint = npc.basePoint;
    }

    const result = runAutoBattle(
      {
        characterId: myCharacterId,
        name: myName,
        stats: myStats,
      },
      {
        characterId: opponentCharacterId,
        name: opponentName,
        stats: opponentStats,
      },
    );

    const won =
      result.myFinalHp <= 0
        ? false
        : result.opponentFinalHp <= 0
          ? true
          : result.myFinalHp / myStats.hp >=
            result.opponentFinalHp / opponentStats.hp;

    const myRankResult = applyBattleResult(
      { rank, winsInRank: cycle.user.rankWins },
      won,
    );

    const myPoint =
      cycle.totalPoint ?? myCharacter.basePoint + cycle.earnedExp;

    const saved = await prisma.$transaction(async (tx) => {
      const myLock = await tx.weeklyCycle.updateMany({
        where: { id: cycle.id, hasBattled: false },
        data: { hasBattled: true },
      });
      if (myLock.count !== 1) {
        throw new Error("今週の対戦はすでに終了しています");
      }

      const battle = await tx.battleLog.create({
        data: {
          attackerUserId: userId,
          defenderUserId,
          attackerCharId: myCharacterDbId,
          defenderCharId: opponentDbId,
          attackerPoint: myPoint,
          defenderPoint: opponentPoint,
          isWin: won,
          turnCount: result.turns,
          attackerFinalHp: result.myFinalHp,
          defenderFinalHp: result.opponentFinalHp,
          battleLogJson: JSON.stringify(result.log),
          promoted: myRankResult.promoted,
        },
      });

      await tx.user.update({
        where: { id: userId },
        data: {
          currentRank: toRankLabel(myRankResult.rank),
          rankWins: myRankResult.winsInRank,
        },
      });

      return battle;
    });

    const battleResponse = {
      id: saved.id,
      won,
      isAttacker: true,
      turnCount: result.turns,
      attackerFinalHp: result.myFinalHp,
      defenderFinalHp: result.opponentFinalHp,
      attackerCharacterId: myCharacterId,
      defenderCharacterId: opponentCharacterId,
      winnerCharacterId: won ? myCharacterId : opponentCharacterId,
      loserCharacterId: won ? opponentCharacterId : myCharacterId,
      battleLogJson: JSON.stringify(result.log),
      promoted: myRankResult.promoted,
      attackerName: myName,
      defenderName: opponentName,
    };

    return Response.json({ success: true, battle: battleResponse });
  } catch (error) {
    console.error("Battle POST error:", error);
    const message =
      error instanceof Error ? error.message : "対戦に失敗しました";
    const status = message.includes("すでに") ? 409 : 500;
    return Response.json({ error: message }, { status });
  }
}
