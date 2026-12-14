"use client";

import { useId, useState } from "react";
import { minuteToTime, timeToMinute } from "@/lib/game/measurement";

/** 選べる長さ（時間）。最低5時間（要件 3.2）なので 5 から */
const HOUR_OPTIONS = [5, 6, 7, 8, 9, 10, 11, 12] as const;

/** 開始時刻の選択肢（30分刻み） */
const START_OPTIONS = Array.from({ length: 48 }, (_, i) =>
  minuteToTime(i * 30),
);

const MINUTES_PER_DAY = 24 * 60;

type Props = {
  /** 初期値の開始時刻 "HH:MM"（30分刻み） */
  defaultStart?: string;
  /** 初期値の長さ（時間） */
  defaultHours?: (typeof HOUR_OPTIONS)[number];
  error?: string;
};

/**
 * 目標時間帯（スマホを触らない時間）の入力
 *
 * 開始時刻と長さを選ぶと終了時刻を自動で計算する。
 * フォームには targetStartTime / targetEndTime（"HH:MM"）として送られる
 */
export function TargetWindowPicker({
  defaultStart = "23:00",
  defaultHours = 7,
  error,
}: Props) {
  const id = useId();
  const [start, setStart] = useState(defaultStart);
  const [hours, setHours] = useState<number>(defaultHours);

  const endTotal = timeToMinute(start) + hours * 60;
  const end = minuteToTime(endTotal % MINUTES_PER_DAY);
  const nextDay = endTotal >= MINUTES_PER_DAY;
  const [endHour, endMinute] = end.split(":");
  const endLabel = `${nextDay ? "翌 " : ""}${Number(endHour)}:${endMinute}`;

  return (
    <fieldset className="window-picker" aria-describedby={`${id}-summary`}>
      <legend>スマホを触らない時間</legend>

      <label className="auth-field">
        <span>はじめる時刻</span>
        <select
          name="targetStartTime"
          value={start}
          onChange={(e) => setStart(e.target.value)}
          className="window-picker-select"
          aria-invalid={error ? true : undefined}
        >
          {START_OPTIONS.map((time) => (
            <option key={time} value={time}>
              {time}
            </option>
          ))}
        </select>
      </label>

      <div className="auth-field" role="radiogroup" aria-label="長さ">
        <span aria-hidden="true">長さ</span>
        <div className="window-picker-hours">
          {HOUR_OPTIONS.map((h) => (
            <label key={h} className="window-picker-chip">
              <input
                type="radio"
                name={`${id}-hours`}
                value={h}
                checked={hours === h}
                onChange={() => setHours(h)}
              />
              <span>{h}時間</span>
            </label>
          ))}
        </div>
      </div>

      <input type="hidden" name="targetEndTime" value={end} />

      <p
        id={`${id}-summary`}
        className="window-picker-summary"
        aria-live="polite"
      >
        <span className="window-picker-time">{start}</span>
        <span aria-hidden="true">→</span>
        <span className="window-picker-time">{endLabel}</span>
        <span className="window-picker-length">（{hours}時間）</span>
      </p>

      {error && (
        <span className="auth-field-error">
          <span aria-hidden="true" className="auth-field-error-icon">
            !
          </span>
          {error}
        </span>
      )}
    </fieldset>
  );
}
