import { describe, expect, it } from "vitest";
import { judgeBattle, pickOpponent } from "./battle";

describe("judgeBattle", () => {
  it("合計ポイント（基礎ポイント＋EXP）が高い方が勝つ", () => {
    const result = judgeBattle(
      { characterId: "dragon", basePoint: 80, exp: 10 },
      { characterId: "tiger", basePoint: 60, exp: 20 },
    );
    expect(result).toEqual({ myTotal: 90, opponentTotal: 80, won: true });
  });

  it("同点は勝ち扱い", () => {
    const result = judgeBattle(
      { characterId: "rat", basePoint: 20, exp: 0 },
      { characterId: "rabbit", basePoint: 20, exp: 0 },
    );
    expect(result.won).toBe(true);
  });
});

describe("pickOpponent", () => {
  it("候補がいなければ null（NPC と対戦）", () => {
    expect(pickOpponent([])).toBeNull();
  });

  it("候補からランダムに選ぶ", () => {
    expect(pickOpponent(["a", "b", "c"], () => 0.5)).toBe("b");
  });
});
