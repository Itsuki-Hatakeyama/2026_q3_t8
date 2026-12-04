import { describe, expect, it } from "vitest";
import {
  gameWeekOfGameDay,
  gameWeekStartsAt,
  nextGameWeek,
  toGameDay,
  toGameWeek,
} from "./gameTime";

// 2026-12-07 は月曜日
const jst = (iso: string) => new Date(`${iso}+09:00`);

describe("toGameDay", () => {
  it("4:00 より前は前日のゲーム日になる", () => {
    expect(toGameDay(jst("2026-12-08T03:59:59"))).toBe("2026-12-07");
  });

  it("4:00 ちょうどから新しいゲーム日になる", () => {
    expect(toGameDay(jst("2026-12-08T04:00:00"))).toBe("2026-12-08");
  });
});

describe("toGameWeek", () => {
  it("月曜 4:00 から新しい週になる", () => {
    expect(toGameWeek(jst("2026-12-07T03:59:59"))).toBe("2026-11-30");
    expect(toGameWeek(jst("2026-12-07T04:00:00"))).toBe("2026-12-07");
  });

  it("日曜 27:59（月曜 3:59）までは同じ週", () => {
    expect(toGameWeek(jst("2026-12-13T23:00:00"))).toBe("2026-12-07");
    expect(toGameWeek(jst("2026-12-14T03:59:59"))).toBe("2026-12-07");
  });
});

describe("gameWeekOfGameDay / nextGameWeek / gameWeekStartsAt", () => {
  it("ゲーム日からその週の月曜を求める", () => {
    expect(gameWeekOfGameDay("2026-12-13")).toBe("2026-12-07");
    expect(gameWeekOfGameDay("2026-12-07")).toBe("2026-12-07");
  });

  it("年をまたいで次の週を求める", () => {
    expect(nextGameWeek("2026-12-28")).toBe("2027-01-04");
  });

  it("週の開始は月曜 4:00 JST", () => {
    expect(gameWeekStartsAt("2026-12-07").toISOString()).toBe(
      jst("2026-12-07T04:00:00").toISOString(),
    );
  });
});
