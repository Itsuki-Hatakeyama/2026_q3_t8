/**
 * 計測（スマホを触らない時間）の判定（要件 3.2）
 */
import {
  DAY_MS,
  JST_OFFSET_MS,
  MINUTE_MS,
  gameWeekOfGameDay,
  nextGameWeek,
  toGameDay,
  toGameWeek,
  type DateString,
} from "./gameTime";

/** 目標時間帯の最低の長さ（5時間） */
export const MIN_TARGET_MINUTES = 5 * 60;

/** 開始時刻から何分以内に「開始」を押せばよいか */
export const START_GRACE_MINUTES = 15;

const MINUTES_PER_DAY = 24 * 60;

/**
 * 目標時間帯。時刻は JST 0:00 からの分（0〜1439）で表す
 * 例: 22:30〜5:00 → { startMinute: 1350, endMinute: 300 }
 */
export type TargetWindow = {
  startMinute: number;
  endMinute: number;
};

/** "22:30" → 1350 */
export function timeToMinute(time: string): number {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time);
  if (!match) throw new Error(`Invalid time: ${time}`);
  return Number(match[1]) * 60 + Number(match[2]);
}

/** 1350 → "22:30" */
export function minuteToTime(minute: number): string {
  const h = Math.floor(minute / 60);
  const m = minute % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** 目標時間帯の長さ（分）。終了が開始より前なら日付をまたぐとみなす */
export function targetWindowMinutes(window: TargetWindow): number {
  return (
    (window.endMinute - window.startMinute + MINUTES_PER_DAY) % MINUTES_PER_DAY
  );
}

export type ValidationResult = { ok: true } | { ok: false; message: string };

export function validateTargetWindow(window: TargetWindow): ValidationResult {
  for (const minute of [window.startMinute, window.endMinute]) {
    if (!Number.isInteger(minute) || minute < 0 || minute >= MINUTES_PER_DAY) {
      return { ok: false, message: "時刻が正しくありません" };
    }
  }
  if (targetWindowMinutes(window) < MIN_TARGET_MINUTES) {
    return { ok: false, message: "目標時間帯は5時間以上にしてください" };
  }
  return { ok: true };
}

/**
 * 目標時間帯を保存するとき、どのゲーム週から反映するか
 * - 変更は翌週から反映（週の途中で短くするズルを防ぐ）
 * - 初めての設定は今週から反映する（※要件に明記はないので解釈）
 */
export function effectiveFromForNewWindow(
  hasExistingWindow: boolean,
  now: Date,
): DateString {
  const thisWeek = toGameWeek(now);
  return hasExistingWindow ? nextGameWeek(thisWeek) : thisWeek;
}

/**
 * 履歴の中から、指定したゲーム週に有効な目標時間帯を選ぶ
 * （反映開始週がその週以前のもののうち、いちばん新しいもの）
 */
export function selectEffectiveWindow<T extends { effectiveFrom: DateString }>(
  windows: readonly T[],
  gameWeek: DateString,
): T | null {
  let selected: T | null = null;
  for (const w of windows) {
    if (w.effectiveFrom > gameWeek) continue;
    if (!selected || w.effectiveFrom > selected.effectiveFrom) selected = w;
  }
  return selected;
}

/** 実際の日時に当てはめた、1回分の目標時間帯 */
export type ScheduledSession = {
  scheduledStart: Date;
  scheduledEnd: Date;
  /** 達成として数えるゲーム日（終了時刻が属する日。未決事項 U-6 の暫定案） */
  gameDay: DateString;
};

/**
 * 「開始」を押した日時から、対応する目標時間帯を求める。
 * 開始時刻〜開始時刻+15分 の間に押していなければ null（開始できない）
 */
export function findSessionForStart(
  window: TargetWindow,
  startedAt: Date,
): ScheduledSession | null {
  const nowJst = startedAt.getTime() + JST_OFFSET_MS;
  const midnightJst = Math.floor(nowJst / DAY_MS) * DAY_MS;

  // 押した時点から見て直近（過去側）の開始時刻
  let startJst = midnightJst + window.startMinute * MINUTE_MS;
  if (startJst > nowJst) startJst -= DAY_MS;

  if (nowJst - startJst > START_GRACE_MINUTES * MINUTE_MS) return null;

  const scheduledStart = new Date(startJst - JST_OFFSET_MS);
  const scheduledEnd = new Date(
    scheduledStart.getTime() + targetWindowMinutes(window) * MINUTE_MS,
  );
  return { scheduledStart, scheduledEnd, gameDay: toGameDay(scheduledEnd) };
}

/** 「終了」を押したときの判定。終了時刻を過ぎていれば達成、前なら失敗 */
export function judgeMeasurement(
  session: ScheduledSession,
  endedAt: Date,
): "ACHIEVED" | "FAILED" {
  return endedAt.getTime() >= session.scheduledEnd.getTime()
    ? "ACHIEVED"
    : "FAILED";
}

/** 達成したゲーム日の一覧から、指定したゲーム週の達成日数（0〜7）を数える */
export function countAchievedDays(
  achievedGameDays: readonly DateString[],
  gameWeek: DateString,
): number {
  const days = new Set(
    achievedGameDays.filter((day) => gameWeekOfGameDay(day) === gameWeek),
  );
  return days.size;
}
