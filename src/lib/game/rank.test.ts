import { describe, expect, it } from "vitest";
import {
  RANKS,
  WINS_TO_PROMOTE,
  applyBattleResult,
  winsUntilNextRank,
} from "./rank";

describe("applyBattleResult", () => {
  it("ドパガキで3勝するとクソガキに上がり、勝利数は0に戻る", () => {
    expect(
      applyBattleResult({ rank: "DOPAGAKI", winsInRank: 2 }, true),
    ).toEqual({
      rank: "KUSOGAKI",
      winsInRank: 0,
      promoted: true,
    });
  });

  it("負けても何も起きない", () => {
    expect(applyBattleResult({ rank: "GAKI", winsInRank: 4 }, false)).toEqual({
      rank: "GAKI",
      winsInRank: 4,
      promoted: false,
    });
  });

  it("セロガキは勝利数を数え続ける", () => {
    expect(
      applyBattleResult({ rank: "SEROGAKI", winsInRank: 12 }, true),
    ).toEqual({
      rank: "SEROGAKI",
      winsInRank: 13,
      promoted: false,
    });
  });
});

describe("winsUntilNextRank", () => {
  it("次のランクまでの残り勝利数を返す", () => {
    expect(winsUntilNextRank({ rank: "KUSOGAKI", winsInRank: 1 })).toBe(4);
    expect(winsUntilNextRank({ rank: "SEROGAKI", winsInRank: 0 })).toBeNull();
  });
});

it("セロガキまでは最短18勝（18週）", () => {
  const total = RANKS.reduce((acc, r) => acc + (WINS_TO_PROMOTE[r] ?? 0), 0);
  expect(total).toBe(18);
});
