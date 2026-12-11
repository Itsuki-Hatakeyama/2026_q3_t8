"use client";

import Link from "next/link";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import { timeToMinute, validateTargetWindow } from "@/lib/game/measurement";
import { nextGameWeek, toGameWeek, type DateString } from "@/lib/game/gameTime";
import { INITIAL_RANK, RANK_LABELS } from "@/lib/game/rank";

const STORAGE_KEY = "dopagaki:profile-settings";
const STORAGE_UPDATE_EVENT = "dopagaki:profile-settings-update";
const STORAGE_READ_ERROR = "!storage-read-error!";
const DEFAULT_START_TIME = "22:00";
const DEFAULT_END_TIME = "03:00";

type SavedSettings = {
  username?: string;
  startTime: string;
  endTime: string;
  effectiveFrom: DateString;
};

function isSavedSettings(value: unknown): value is SavedSettings {
  if (typeof value !== "object" || value === null) return false;
  const settings = value as Record<string, unknown>;
  if (
    typeof settings.startTime !== "string" ||
    typeof settings.endTime !== "string" ||
    typeof settings.effectiveFrom !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(settings.effectiveFrom) ||
    (settings.username !== undefined && typeof settings.username !== "string")
  ) {
    return false;
  }
  const effectiveDate = new Date(`${settings.effectiveFrom}T00:00:00Z`);
  if (
    !Number.isFinite(effectiveDate.getTime()) ||
    effectiveDate.toISOString().slice(0, 10) !== settings.effectiveFrom
  ) {
    return false;
  }
  if (
    !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(settings.startTime) ||
    !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(settings.endTime)
  ) {
    return false;
  }

  return validateTargetWindow({
    startMinute: timeToMinute(settings.startTime),
    endMinute: timeToMinute(settings.endTime),
  }).ok;
}

function subscribeToSettings(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(STORAGE_UPDATE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(STORAGE_UPDATE_EVENT, onChange);
  };
}

function getSettingsSnapshot(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    return STORAGE_READ_ERROR;
  }
}

function getServerSettingsSnapshot(): string {
  return "";
}

function readSavedSettings(snapshot: string): {
  settings: SavedSettings | null;
  error: string;
} {
  if (snapshot === STORAGE_READ_ERROR) {
    return {
      settings: null,
      error:
        "ブラウザーの設定を読み込めません。保存領域の利用を確認してください。",
    };
  }
  if (!snapshot) return { settings: null, error: "" };

  try {
    const parsed: unknown = JSON.parse(snapshot);
    if (isSavedSettings(parsed)) return { settings: parsed, error: "" };
  } catch {
    // Report invalid saved content below.
  }
  return {
    settings: null,
    error: "保存された設定を読み取れません。正しい設定を保存し直してください。",
  };
}

function formatGameWeek(week: DateString): string {
  return new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(`${week}T00:00:00+09:00`));
}

export function ProfileEditor() {
  const savedSnapshot = useSyncExternalStore(
    subscribeToSettings,
    getSettingsSnapshot,
    getServerSettingsSnapshot,
  );
  const { settings: savedSettings, error: loadError } =
    readSavedSettings(savedSnapshot);
  const [draft, setDraft] = useState<{
    username: string;
    startTime: string;
    endTime: string;
  } | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const username = draft?.username ?? savedSettings?.username ?? "";
  const startTime =
    draft?.startTime ?? savedSettings?.startTime ?? DEFAULT_START_TIME;
  const endTime = draft?.endTime ?? savedSettings?.endTime ?? DEFAULT_END_TIME;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");

    const trimmedUsername = username.trim();
    if (!trimmedUsername) {
      setError("ユーザーネームを入力してください");
      return;
    }

    let startMinute: number;
    let endMinute: number;
    try {
      startMinute = timeToMinute(startTime);
      endMinute = timeToMinute(endTime);
    } catch {
      setError("開始時刻と終了時刻を入力してください");
      return;
    }

    const validation = validateTargetWindow({ startMinute, endMinute });
    if (!validation.ok) {
      setError(validation.message);
      return;
    }

    const settings: SavedSettings = {
      username: trimmedUsername,
      startTime,
      endTime,
      effectiveFrom: nextGameWeek(toGameWeek(new Date())),
    };

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      window.dispatchEvent(new Event(STORAGE_UPDATE_EVENT));
      setDraft(null);
      setMessage(
        "ユーザーネームを保存しました。目標時間帯は翌週から反映されます。",
      );
    } catch {
      setError(
        "設定を保存できませんでした。ブラウザーの保存容量を確認してください。",
      );
    }
  }

  const rankLabel = RANK_LABELS[INITIAL_RANK];

  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 py-10">
      <h1 className="text-2xl font-bold">プロフィール</h1>

      <section className="mt-6 rounded-xl border border-foreground/15 p-5">
        <h2 className="text-lg font-semibold">現在のランク</h2>
        <p className="mt-2 text-xl font-bold">{rankLabel}</p>
        <p className="mt-2 text-sm text-foreground/60">
          DBを使用しないため、初期ランクを表示しています。ゲーム内のランクとは同期されません。
        </p>
      </section>

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-5 rounded-xl border border-foreground/15 p-5"
      >
        <h2 className="text-lg font-semibold">プロフィール設定</h2>
        <label className="block text-sm font-medium">
          ユーザーネーム
          <input
            type="text"
            name="username"
            autoComplete="nickname"
            required
            value={username}
            onChange={(event) => {
              setDraft({ username: event.target.value, startTime, endTime });
              setMessage("");
            }}
            className="mt-1 block w-full rounded-lg border border-foreground/20 bg-background px-3 py-2"
          />
        </label>

        <h3 className="text-base font-semibold">目標時間帯</h3>
        <p className="text-sm text-foreground/70">
          1日あたり5時間以上の時間帯を設定してください。終了時刻が開始時刻より早い場合は翌日までの設定になります。
        </p>

        <label className="block text-sm font-medium">
          開始時刻
          <input
            type="time"
            required
            value={startTime}
            onChange={(event) => {
              setDraft({
                username,
                startTime: event.target.value,
                endTime,
              });
              setMessage("");
            }}
            className="mt-1 block w-full rounded-lg border border-foreground/20 bg-background px-3 py-2"
          />
        </label>

        <label className="block text-sm font-medium">
          終了時刻
          <input
            type="time"
            required
            value={endTime}
            onChange={(event) => {
              setDraft({
                username,
                startTime,
                endTime: event.target.value,
              });
              setMessage("");
            }}
            className="mt-1 block w-full rounded-lg border border-foreground/20 bg-background px-3 py-2"
          />
        </label>

        <button
          type="submit"
          className="w-full rounded-lg bg-foreground px-4 py-2 font-semibold text-background"
        >
          設定を保存
        </button>

        {savedSettings && (
          <p className="text-sm text-foreground/70">
            保存済み設定の反映開始:{" "}
            {formatGameWeek(savedSettings.effectiveFrom)}（月曜4:00）
          </p>
        )}
        {message && (
          <p role="status" className="text-sm text-green-700">
            {message}
          </p>
        )}
        {(loadError || error) && (
          <p role="alert" className="text-sm text-red-700">
            {error || loadError}
          </p>
        )}
      </form>

      <Link
        href="/home"
        className="mt-8 inline-block rounded-lg border border-foreground/20 px-4 py-2 hover:bg-foreground/5"
      >
        ホームへ
      </Link>
      <p className="mt-4 text-xs text-foreground/50">
        ユーザーネームと目標時間帯はこのブラウザー内に保存されます。他の端末とは共有されません。
      </p>
    </main>
  );
}
