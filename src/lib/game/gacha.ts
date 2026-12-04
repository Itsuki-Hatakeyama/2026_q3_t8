/**
 * ガチャ（要件 3.3）
 */
import {
  TIERS,
  getCharactersByTier,
  type Character,
  type Tier,
} from "./characters";

/** 排出率の単位。‰（パーミル）で持ち、1000 = 100% とする（小数の誤差を避けるため） */
export const RATE_SCALE = 1000;

type DrawableDays = 1 | 2 | 3 | 4 | 5 | 6 | 7;

/** 達成日数ごとの排出率（要件 3.3 表3-2。単位は ‰） */
export const GACHA_RATES: Record<DrawableDays, Record<Tier, number>> = {
  1: { G: 0, S: 10, A: 40, B: 150, C: 300, D: 500 },
  2: { G: 0, S: 15, A: 60, B: 175, C: 300, D: 450 },
  3: { G: 0, S: 20, A: 80, B: 200, C: 300, D: 400 },
  4: { G: 0, S: 30, A: 100, B: 220, C: 300, D: 350 },
  5: { G: 0, S: 45, A: 135, B: 250, C: 270, D: 300 },
  6: { G: 0, S: 60, A: 180, B: 260, C: 250, D: 250 },
  7: { G: 10, S: 90, A: 250, B: 300, C: 200, D: 150 },
};

/** 達成日数に応じた排出率。0日（引けない）や範囲外は null */
export function getGachaRates(
  achievedDays: number,
): Record<Tier, number> | null {
  return GACHA_RATES[achievedDays as DrawableDays] ?? null;
}

/** ‰ → %（画面表示用）。例: 15 → 1.5 */
export function rateToPercent(rate: number): number {
  return rate / (RATE_SCALE / 100);
}

/** ガチャを引けるか（週1回・達成日数1日以上） */
export function canDrawGacha(params: {
  achievedDays: number;
  hasDrawnThisWeek: boolean;
}): boolean {
  return params.achievedDays >= 1 && !params.hasDrawnThisWeek;
}

/**
 * ティアを抽選する
 * @param rng 0以上1未満の乱数を返す関数（テストで差し替えられるよう引数にしている）
 */
export function drawTier(
  achievedDays: number,
  rng: () => number = Math.random,
): Tier {
  const rates = getGachaRates(achievedDays);
  if (!rates) throw new Error(`ガチャを引けない達成日数です: ${achievedDays}`);

  const roll = Math.floor(rng() * RATE_SCALE);
  let cumulative = 0;
  for (const tier of TIERS) {
    cumulative += rates[tier];
    if (roll < cumulative) return tier;
  }
  throw new Error("排出率の合計が100%になっていません");
}

/** キャラを抽選する（ティアを決めてから、同じティアの中で均等に選ぶ） */
export function drawCharacter(
  achievedDays: number,
  rng: () => number = Math.random,
): Character {
  const tier = drawTier(achievedDays, rng);
  const candidates = getCharactersByTier(tier);
  return candidates[Math.floor(rng() * candidates.length)];
}
