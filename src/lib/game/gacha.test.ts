import { describe, expect, it } from "vitest";
import { CHARACTERS, TIERS } from "./characters";
import {
  GACHA_RATES,
  RATE_SCALE,
  canDrawGacha,
  drawCharacter,
  drawTier,
  getGachaRates,
  rateToPercent,
} from "./gacha";

describe("キャラ", () => {
  it("十二支＋猫の13体", () => {
    expect(CHARACTERS).toHaveLength(13);
  });
});

describe("排出率", () => {
  it.each(Object.entries(GACHA_RATES))(
    "%s日の排出率の合計は100%%",
    (_, rates) => {
      const sum = TIERS.reduce((acc, tier) => acc + rates[tier], 0);
      expect(sum).toBe(RATE_SCALE);
    },
  );

  it("G（猫）は7日達成時のみ出る", () => {
    for (let days = 1; days <= 6; days++) {
      expect(getGachaRates(days)!.G).toBe(0);
    }
    expect(getGachaRates(7)!.G).toBeGreaterThan(0);
  });

  it("0日は排出率なし", () => {
    expect(getGachaRates(0)).toBeNull();
  });

  it("表示用に%へ変換できる", () => {
    expect(rateToPercent(GACHA_RATES[2].S)).toBe(1.5);
  });
});

describe("canDrawGacha", () => {
  it("達成1日以上・今週まだ引いていなければ引ける", () => {
    expect(canDrawGacha({ achievedDays: 1, hasDrawnThisWeek: false })).toBe(
      true,
    );
    expect(canDrawGacha({ achievedDays: 0, hasDrawnThisWeek: false })).toBe(
      false,
    );
    expect(canDrawGacha({ achievedDays: 7, hasDrawnThisWeek: true })).toBe(
      false,
    );
  });
});

describe("抽選", () => {
  it("乱数の端で最高・最低ティアが出る", () => {
    expect(drawTier(7, () => 0)).toBe("G");
    expect(drawTier(1, () => 0)).toBe("S"); // 1日は G が 0%
    expect(drawTier(1, () => 0.9999)).toBe("D");
  });

  it("引いたティアの中からキャラが選ばれる", () => {
    const rolls = [0.9999, 0]; // 1回目: ティア抽選（D）、2回目: キャラ抽選
    const character = drawCharacter(1, () => rolls.shift()!);
    expect(character.tier).toBe("D");
    expect(character.id).toBe("rat");
  });

  it("0日では引けない", () => {
    expect(() => drawTier(0)).toThrow();
  });
});
