/**
 * ゲーム日・ゲーム週の計算（要件 3.1）
 *
 * - 1日の区切りは JST 4:00、1週の区切りは月曜 4:00
 * - サーバーがどのタイムゾーンで動いていても同じ結果になるよう、
 *   JST（UTC+9・サマータイムなし）への変換は固定オフセットで行う
 * - ゲーム日・ゲーム週は "YYYY-MM-DD" の文字列で表す
 *   （ゲーム週は、その週の月曜のゲーム日）
 */

export const MINUTE_MS = 60 * 1000;
export const HOUR_MS = 60 * MINUTE_MS;
export const DAY_MS = 24 * HOUR_MS;

/** JST は UTC+9 */
export const JST_OFFSET_MS = 9 * HOUR_MS;

/** 1日の区切りの時刻（4:00） */
export const DAY_BOUNDARY_HOUR = 4;

/** "YYYY-MM-DD" 形式の日付 */
export type DateString = string;

/** 日時 → その日時が属するゲーム日 */
export function toGameDay(date: Date): DateString {
  const shifted = date.getTime() + JST_OFFSET_MS - DAY_BOUNDARY_HOUR * HOUR_MS;
  return formatUtcDate(shifted);
}

/** 日時 → その日時が属するゲーム週 */
export function toGameWeek(date: Date): DateString {
  return gameWeekOfGameDay(toGameDay(date));
}

/** ゲーム日 → そのゲーム日が属するゲーム週（月曜の日付） */
export function gameWeekOfGameDay(gameDay: DateString): DateString {
  const ms = parseUtcDate(gameDay);
  const daysSinceMonday = (new Date(ms).getUTCDay() + 6) % 7;
  return formatUtcDate(ms - daysSinceMonday * DAY_MS);
}

/** 次のゲーム週（目標時間帯の変更を「翌週から反映」するときに使う） */
export function nextGameWeek(gameWeek: DateString): DateString {
  return formatUtcDate(parseUtcDate(gameWeek) + 7 * DAY_MS);
}

/** ゲーム週が始まる日時（月曜 4:00 JST） */
export function gameWeekStartsAt(gameWeek: DateString): Date {
  return new Date(
    parseUtcDate(gameWeek) + DAY_BOUNDARY_HOUR * HOUR_MS - JST_OFFSET_MS,
  );
}

function formatUtcDate(ms: number): DateString {
  return new Date(ms).toISOString().slice(0, 10);
}

function parseUtcDate(date: DateString): number {
  const ms = Date.parse(`${date}T00:00:00Z`);
  if (Number.isNaN(ms)) throw new Error(`Invalid date string: ${date}`);
  return ms;
}
