"use client";

import { useId, useState } from "react";
import {
  MIN_TARGET_MINUTES,
  minuteToTime,
  targetWindowMinutes,
  timeToMinute,
} from "@/lib/game/measurement";

/** 選べる長さ（時間）。最低5時間（要件 3.2）なので 5 から */
const HOUR_OPTIONS = [5, 6, 7, 8, 9, 10, 11, 12] as const;

/** 開始時刻の選択肢（30分刻み） */
const START_OPTIONS = Array.from({ length: 48 }, (_, i) =>
  minuteToTime(i * 30),
);

const MINUTES_PER_DAY = 24 * 60;

export type TargetWindowValue = {
  /** 開始時刻 "HH:MM" */
  startTime: string;
  /** 終了時刻 "HH:MM"（開始より前なら翌日） */
  endTime: string;
};

type Props = {
  /**
   * 画面側で値を持つとき（プロフィール画面など）に渡す。
   * 渡さなければ部品の中で値を持つ（新規登録画面）
   */
  value?: TargetWindowValue;
  onChange?: (value: TargetWindowValue) => void;
  /** value を渡さないときの初期値 */
  defaultValue?: TargetWindowValue;
  /** 枠の見出し。null なら枠と見出しを出さない（カードの中に置くとき） */
  legend?: string | null;
  error?: string;
};

/** "6:30" や "翌 6:30" の形にする */
function formatEnd(startTime: string, durationMinutes: number): string {
  const total = timeToMinute(startTime) + durationMinutes;
  const [h, m] = minuteToTime(total % MINUTES_PER_DAY).split(":");
  return `${total >= MINUTES_PER_DAY ? "翌 " : ""}${Number(h)}:${m}`;
}

/** 長さの表示。"8時間" / "8時間30分" */
function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h}時間${m}分` : `${h}時間`;
}

/**
 * 目標時間帯（スマホを触らない時間）の入力
 *
 * 開始時刻と長さを選ぶと終了時刻を自動で計算する。
 * フォームには targetStartTime / targetEndTime（"HH:MM"）としても送られる
 */
export function TargetWindowPicker({
  value,
  onChange,
  defaultValue = { startTime: "23:00", endTime: "06:00" },
  legend = "スマホを触らない時間",
  error,
}: Props) {
  const id = useId();
  const [innerValue, setInnerValue] = useState(defaultValue);
  const current = value ?? innerValue;

  const start = current.startTime;
  const duration = targetWindowMinutes({
    startMinute: timeToMinute(current.startTime),
    endMinute: timeToMinute(current.endTime),
  });

  function update(nextStart: string, nextDuration: number) {
    const next = {
      startTime: nextStart,
      endTime: minuteToTime(
        (timeToMinute(nextStart) + nextDuration) % MINUTES_PER_DAY,
      ),
    };
    if (!value) setInnerValue(next);
    onChange?.(next);
  }

  // 以前に保存した値が選択肢に無い（30分刻みでない・12時間超など）ときは、
  // その値も選べるように選択肢へ足す
  const startOptions = START_OPTIONS.includes(start)
    ? START_OPTIONS
    : [...START_OPTIONS, start].sort();
  const durationOptions: number[] = HOUR_OPTIONS.map((h) => h * 60);
  if (!durationOptions.includes(duration)) {
    durationOptions.push(duration);
    durationOptions.sort((a, b) => a - b);
  }

  const tooShort = duration < MIN_TARGET_MINUTES;

  const body = (
    <>
      <label className="auth-field">
        <span>はじめる時刻</span>
        <select
          name="targetStartTime"
          value={start}
          onChange={(e) => update(e.target.value, duration)}
          className="window-picker-select"
          aria-invalid={error ? true : undefined}
        >
          {startOptions.map((time) => (
            <option key={time} value={time}>
              {time}
            </option>
          ))}
        </select>
      </label>

      <div className="auth-field" role="radiogroup" aria-label="長さ">
        <span aria-hidden="true">長さ</span>
        <div className="window-picker-hours">
          {durationOptions.map((minutes) => (
            <label key={minutes} className="window-picker-chip">
              <input
                type="radio"
                name={`${id}-hours`}
                value={minutes}
                checked={duration === minutes}
                onChange={() => update(start, minutes)}
              />
              <span>{formatDuration(minutes)}</span>
            </label>
          ))}
        </div>
      </div>

      <input type="hidden" name="targetEndTime" value={current.endTime} />

      <p
        id={`${id}-summary`}
        className="window-picker-summary"
        aria-live="polite"
      >
        <span className="window-picker-time">{start}</span>
        <span aria-hidden="true">→</span>
        <span className="window-picker-time">
          {formatEnd(start, duration)}
        </span>
        <span className="window-picker-length">
          （{formatDuration(duration)}）
        </span>
      </p>

      {(error || tooShort) && (
        <span className="auth-field-error">
          <span aria-hidden="true" className="auth-field-error-icon">
            !
          </span>
          {error ?? "5時間以上の長さを選んでください"}
        </span>
      )}
    </>
  );

  if (legend === null) {
    return (
      <div
        className="window-picker window-picker--plain"
        aria-describedby={`${id}-summary`}
      >
        {body}
      </div>
    );
  }

  return (
    <fieldset className="window-picker" aria-describedby={`${id}-summary`}>
      <legend>{legend}</legend>
      {body}
    </fieldset>
  );
}
