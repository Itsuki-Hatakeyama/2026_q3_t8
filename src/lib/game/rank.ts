/**
 * ランク（要件 3.4）
 * 値は prisma/schema.prisma の enum Rank と揃える
 */

/** 下から順に並べる */
export const RANKS = ["DOPAGAKI", "KUSOGAKI", "GAKI", "SEROGAKI"] as const;
export type Rank = (typeof RANKS)[number];

export const INITIAL_RANK: Rank = "DOPAGAKI";

export const RANK_LABELS: Record<Rank, string> = {
  DOPAGAKI: "ドパガキ",
  KUSOGAKI: "クソガキ",
  GAKI: "ガキ",
  SEROGAKI: "セロガキ",
};

/** 次のランクに上がるのに必要な勝利数（表3-3）。最上位は null */
export const WINS_TO_PROMOTE: Record<Rank, number | null> = {
  DOPAGAKI: 3,
  KUSOGAKI: 5,
  GAKI: 10,
  SEROGAKI: null,
};

export type RankState = {
  rank: Rank;
  /** 今のランクでの勝利数 */
  winsInRank: number;
};

/** 次のランクまであと何勝か。最上位なら null */
export function winsUntilNextRank(state: RankState): number | null {
  const required = WINS_TO_PROMOTE[state.rank];
  return required === null ? null : Math.max(required - state.winsInRank, 0);
}

/** 対戦結果をランクに反映する */
export function applyBattleResult(
  state: RankState,
  won: boolean,
): RankState & { promoted: boolean } {
  // 負けても何も起きない（勝利数は減らず、降格もない）
  if (!won) return { ...state, promoted: false };

  const wins = state.winsInRank + 1;
  const required = WINS_TO_PROMOTE[state.rank];
  if (required !== null && wins >= required) {
    const nextRank = RANKS[RANKS.indexOf(state.rank) + 1];
    return { rank: nextRank, winsInRank: 0, promoted: true };
  }
  // セロガキは勝利数を数え続ける（未決事項 U-1 の推奨案）
  return { rank: state.rank, winsInRank: wins, promoted: false };
}
