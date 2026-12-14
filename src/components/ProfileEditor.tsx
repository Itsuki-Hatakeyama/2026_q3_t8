
"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import { timeToMinute, validateTargetWindow } from "@/lib/game/measurement";
import { nextGameWeek, toGameWeek, type DateString } from "@/lib/game/gameTime";
import { INITIAL_RANK, RANK_LABELS } from "@/lib/game/rank";
import { BottomNav } from "@/components/BottomNav";

import styles from "@/app/profile/profile.module.css";

/* =====================================
   定数・初期設定
===================================== */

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

/* =====================================
   保存済みデータの検証
===================================== */

function isSavedSettings(value: unknown): value is SavedSettings {
  if (typeof value !== "object" || value === null) return false;

  const settings = value as Record<string, unknown>;

  if (
    typeof settings.startTime !== "string" ||
    typeof settings.endTime !== "string" ||
    typeof settings.effectiveFrom !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(settings.effectiveFrom) ||
    (
      settings.username !== undefined &&
      typeof settings.username !== "string"
    )
  ) {
    return false;
  }

  const effectiveDate = new Date(
    `${settings.effectiveFrom}T00:00:00Z`,
  );

  if (
    !Number.isFinite(effectiveDate.getTime()) ||
    effectiveDate.toISOString().slice(0, 10) !==
      settings.effectiveFrom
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

/* =====================================
   設定の読み込み・変更監視
===================================== */

function subscribeToSettings(onChange: () => void) {
  window.addEventListener("storage", onChange);

  window.addEventListener(
    STORAGE_UPDATE_EVENT,
    onChange,
  );

  return () => {
    window.removeEventListener("storage", onChange);

    window.removeEventListener(
      STORAGE_UPDATE_EVENT,
      onChange,
    );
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

  if (!snapshot) {
    return {
      settings: null,
      error: "",
    };
  }

  try {
    const parsed: unknown = JSON.parse(snapshot);

    if (isSavedSettings(parsed)) {
      return {
        settings: parsed,
        error: "",
      };
    }
  } catch {
    // 保存内容が不正な場合はエラーを表示する。
  }

  return {
    settings: null,
    error:
      "保存された設定を読み取れません。正しい設定を保存し直してください。",
  };
}

/* =====================================
   日付の表示形式
===================================== */

function formatGameWeek(week: DateString): string {
  return new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(
    new Date(`${week}T00:00:00+09:00`),
  );
}

/* =====================================
   プロフィール画面
===================================== */

export function ProfileEditor() {
  const savedSnapshot = useSyncExternalStore(
    subscribeToSettings,
    getSettingsSnapshot,
    getServerSettingsSnapshot,
  );

  const {
    settings: savedSettings,
    error: loadError,
  } = readSavedSettings(savedSnapshot);

  const [draft, setDraft] = useState<{
    username: string;
    startTime: string;
    endTime: string;
  } | null>(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const username =
    draft?.username ??
    savedSettings?.username ??
    "";

  const startTime =
    draft?.startTime ??
    savedSettings?.startTime ??
    DEFAULT_START_TIME;

  const endTime =
    draft?.endTime ??
    savedSettings?.endTime ??
    DEFAULT_END_TIME;

  /* =====================================
     目標時間のリアルタイム表示
     表示専用の処理
  ===================================== */

  let durationMinutes: number | null = null;
  let durationWarning = "";

  if (startTime && endTime) {
    try {
      const startMinute = timeToMinute(startTime);
      const endMinute = timeToMinute(endTime);

      durationMinutes =
        (endMinute - startMinute + 1440) % 1440;

      const validation = validateTargetWindow({
        startMinute,
        endMinute,
      });

      if (!validation.ok) {
        durationWarning = validation.message;
      }
    } catch {
      durationMinutes = null;
    }
  }

  const durationHours =
    durationMinutes !== null
      ? Math.floor(durationMinutes / 60)
      : 0;

  const remainingMinutes =
    durationMinutes !== null
      ? durationMinutes % 60
      : 0;

  /* =====================================
     設定の保存
     既存の処理を維持
  ===================================== */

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

    const validation = validateTargetWindow({
      startMinute,
      endMinute,
    });

    if (!validation.ok) {
      setError(validation.message);
      return;
    }

    const settings: SavedSettings = {
      username: trimmedUsername,
      startTime,
      endTime,
      effectiveFrom: nextGameWeek(
        toGameWeek(new Date()),
      ),
    };

    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(settings),
      );

      window.dispatchEvent(
        new Event(STORAGE_UPDATE_EVENT),
      );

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

  /* =====================================
     画面表示
  ===================================== */

  return (
    <main className={styles.screen}>

      <div className={styles.content}>

        {/* ヘッダー */}
        <header className={styles.header}>
          <h1 className={styles.heading}>
            プロフィール
          </h1>
        </header>

        {/* プロフィール概要 */}
        <section className={styles.profileSummary}>

          <div
            className={styles.avatar}
            aria-hidden="true"
          >
            <svg
              className={styles.avatarIcon}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
            </svg>
          </div>

          <h2 className={styles.username}>
            {savedSettings?.username ||
              "ユーザーネーム未設定"}
          </h2>

          <p className={styles.rankCaption}>
            現在のランク
          </p>

          <div className={styles.rankBadge}>
            {rankLabel}
          </div>

          <p className={styles.rankNote}>
            現在は初期ランクを表示しています。
            ゲーム内のランクとは同期されません。
          </p>

        </section>

        {/* プロフィール設定フォーム */}
        <form
          onSubmit={handleSubmit}
          className={styles.form}
        >

          {/* ユーザー情報 */}
          <section className={styles.card}>

            <header className={styles.cardHeader}>
              <span
                className={styles.cardIcon}
                aria-hidden="true"
              >
                👤
              </span>

              <h2 className={styles.cardTitle}>
                ユーザー情報
              </h2>
            </header>

            <label className={styles.field}>

              <span className={styles.fieldLabel}>
                ユーザーネーム
              </span>

              <input
                type="text"
                name="username"
                autoComplete="nickname"
                required
                value={username}
                placeholder="ユーザーネームを入力"
                onChange={(event) => {
                  setDraft({
                    username: event.target.value,
                    startTime,
                    endTime,
                  });

                  setMessage("");
                }}
                className={styles.fieldInput}
              />

            </label>

          </section>

          {/* 目標時間帯の設定 */}
          <section className={styles.card}>

            <header className={styles.cardHeader}>
              <span
                className={styles.cardIcon}
                aria-hidden="true"
              >
                ☾
              </span>

              <h2 className={styles.cardTitle}>
                目標時間帯の設定
              </h2>
            </header>

            <p className={styles.description}>
              1日あたり5時間以上の時間帯を設定してください。
              終了時刻が開始時刻より早い場合は翌日までの設定になります。
            </p>

            {/* 開始・終了時刻 */}
            <div className={styles.timeGrid}>

              <label className={styles.field}>

                <span className={styles.fieldLabel}>
                  開始時刻
                </span>

                <input
                  type="time"
                  name="startTime"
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
                  className={`${styles.fieldInput} ${styles.timeInput}`}
                />

              </label>

              <label className={styles.field}>

                <span className={styles.fieldLabel}>
                  終了時刻
                </span>

                <input
                  type="time"
                  name="endTime"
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
                  className={`${styles.fieldInput} ${styles.timeInput}`}
                />

              </label>

            </div>

            {/* 目標時間のリアルタイム表示 */}
            <div className={styles.durationCard}>

              <span className={styles.durationLabel}>
                目標時間
              </span>

              <span className={styles.durationValue}>
                {durationMinutes === null
                  ? "--"
                  : `${durationHours}時間${
                      remainingMinutes > 0
                        ? `${remainingMinutes}分`
                        : ""
                    }`}
              </span>

            </div>

            {/* 入力内容の確認 */}
            {durationWarning && (
              <p className={styles.durationWarning}>
                {durationWarning}
              </p>
            )}

            <p className={styles.notice}>
              ※ 変更した目標時間帯は翌週から適用されます。
            </p>

            {/* 保存済み設定の反映日 */}
            {savedSettings && (
              <div className={styles.savedInfo}>

                <p className={styles.savedLabel}>
                  保存済み設定の反映開始
                </p>

                <p className={styles.savedDate}>
                  {formatGameWeek(
                    savedSettings.effectiveFrom,
                  )}
                  （月曜4:00）
                </p>

              </div>
            )}

          </section>

          {/* 保存ボタン */}
          <button
            type="submit"
            className={styles.saveButton}
          >
            設定を保存する
          </button>

          {/* 保存成功メッセージ */}
          {message && (
            <p
              role="status"
              className={styles.successMessage}
            >
              ✓ {message}
            </p>
          )}

          {/* エラーメッセージ */}
          {(loadError || error) && (
            <p
              role="alert"
              className={styles.errorMessage}
            >
              {error || loadError}
            </p>
          )}

        </form>

        {/* ブラウザー内保存について */}
        <p className={styles.storageNote}>
          ユーザーネームと目標時間帯はこのブラウザー内に保存されます。
          他の端末とは共有されません。
        </p>

      </div>

      {/* 共通下部ナビゲーション */}
      <BottomNav active="/profile" />

    </main>
  );
}
