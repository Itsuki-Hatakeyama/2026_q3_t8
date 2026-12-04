import { describe, expect, it } from "vitest";
import {
  countAchievedDays,
  effectiveFromForNewWindow,
  findSessionForStart,
  judgeMeasurement,
  minuteToTime,
  selectEffectiveWindow,
  timeToMinute,
  validateTargetWindow,
} from "./measurement";

const jst = (iso: string) => new Date(`${iso}+09:00`);
const window = (start: string, end: string) => ({
  startMinute: timeToMinute(start),
  endMinute: timeToMinute(end),
});

describe("時刻の変換", () => {
  it("HH:mm と分を相互に変換できる", () => {
    expect(timeToMinute("22:30")).toBe(1350);
    expect(minuteToTime(1350)).toBe("22:30");
    expect(minuteToTime(timeToMinute("07:05"))).toBe("07:05");
  });
});

describe("validateTargetWindow", () => {
  it("5時間ちょうどはOK", () => {
    expect(validateTargetWindow(window("09:00", "14:00")).ok).toBe(true);
  });

  it("日付をまたぐ時間帯も長さを正しく計算する", () => {
    expect(validateTargetWindow(window("22:00", "03:00")).ok).toBe(true);
    expect(validateTargetWindow(window("22:00", "02:59")).ok).toBe(false);
  });

  it("開始と終了が同じ時刻はNG", () => {
    expect(validateTargetWindow(window("09:00", "09:00")).ok).toBe(false);
  });
});

describe("findSessionForStart / judgeMeasurement", () => {
  const w = window("23:00", "07:00");

  it("要件の例: 日曜23:00〜月曜7:00 は月曜の達成として数える", () => {
    const session = findSessionForStart(w, jst("2026-12-13T23:10:00"));
    expect(session).not.toBeNull();
    expect(session!.gameDay).toBe("2026-12-14");
    expect(judgeMeasurement(session!, jst("2026-12-14T07:00:00"))).toBe(
      "ACHIEVED",
    );
  });

  it("開始時刻から15分を過ぎると開始できない", () => {
    expect(findSessionForStart(w, jst("2026-12-13T23:15:00"))).not.toBeNull();
    expect(findSessionForStart(w, jst("2026-12-13T23:15:01"))).toBeNull();
  });

  it("開始時刻より前は開始できない", () => {
    expect(findSessionForStart(w, jst("2026-12-13T22:59:00"))).toBeNull();
  });

  it("終了時刻より前に終了すると失敗", () => {
    const session = findSessionForStart(w, jst("2026-12-13T23:00:00"))!;
    expect(judgeMeasurement(session, jst("2026-12-14T06:59:59"))).toBe(
      "FAILED",
    );
  });
});

describe("countAchievedDays", () => {
  it("同じ週の達成日だけを重複なしで数える", () => {
    const days = ["2026-12-06", "2026-12-07", "2026-12-07", "2026-12-13"];
    expect(countAchievedDays(days, "2026-12-07")).toBe(2);
  });
});

describe("目標時間帯の反映週", () => {
  const now = jst("2026-12-09T12:00:00"); // 水曜

  it("初めての設定は今週から、変更は翌週から反映する", () => {
    expect(effectiveFromForNewWindow(false, now)).toBe("2026-12-07");
    expect(effectiveFromForNewWindow(true, now)).toBe("2026-12-14");
  });

  it("その週に有効な設定を履歴から選ぶ", () => {
    const history = [
      { id: "a", effectiveFrom: "2026-11-30" },
      { id: "b", effectiveFrom: "2026-12-14" },
    ];
    expect(selectEffectiveWindow(history, "2026-12-07")?.id).toBe("a");
    expect(selectEffectiveWindow(history, "2026-12-14")?.id).toBe("b");
    expect(selectEffectiveWindow(history, "2026-11-23")).toBeNull();
  });
});
