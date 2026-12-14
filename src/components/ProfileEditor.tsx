"use client";

import { useEffect, useState, type FormEvent } from "react";
import { toGameWeek } from "@/lib/game/gameTime";
import { BottomNav } from "@/components/BottomNav";
import { TargetWindowPicker } from "@/components/TargetWindowPicker";
import { AuthAlert } from "@/components/AuthField";
import {
  validateProfile,
  type ApiError,
  type ProfileField,
} from "@/lib/authValidation";

import styles from "@/app/profile/profile.module.css";

/* =====================================
   計測ボタン（MeasureSleepToggle）がまだ localStorage を読むため、
   DB の値を同じ形で写しておく（手順5で計測を DB に切り替えたら削除）
===================================== */

const MIRROR_KEY = "dopagaki:profile-settings";

function mirrorToLocalStorage(
  username: string,
  startTime: string,
  endTime: string,
) {
  try {
    window.localStorage.setItem(
      MIRROR_KEY,
      JSON.stringify({
        username,
        startTime,
        endTime,
        effectiveFrom: toGameWeek(new Date()),
      }),
    );
  } catch {
    // 保存できなくても DB には保存済みなので無視する
  }
}

type Props = {
  initial: {
    username: string;
    startTime: string;
    endTime: string;
    rankLabel: string;
  };
};

/* =====================================
   プロフィール画面（保存先は DB。変更はすぐ反映される）
===================================== */

export function ProfileEditor({ initial }: Props) {
  const [saved, setSaved] = useState({
    username: initial.username,
    startTime: initial.startTime,
    endTime: initial.endTime,
  });
  const [username, setUsername] = useState(initial.username);
  const [startTime, setStartTime] = useState(initial.startTime);
  const [endTime, setEndTime] = useState(initial.endTime);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    mirrorToLocalStorage(initial.username, initial.startTime, initial.endTime);
  }, [initial.username, initial.startTime, initial.endTime]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");

    const input = {
      username: username.trim(),
      targetStartTime: startTime,
      targetEndTime: endTime,
    };

    const errors = validateProfile(input);
    const first =
      errors.username ?? errors.targetStartTime ?? errors.targetEndTime;
    if (first) {
      setError(first);
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok) {
        const data = (await res
          .json()
          .catch(() => null)) as ApiError<ProfileField> | null;
        const detail = data?.fields
          ? Object.values(data.fields)[0]
          : undefined;
        setError(
          detail ?? data?.error ?? "保存できませんでした。もう一度お試しください",
        );
        return;
      }
      setSaved({ username: input.username, startTime, endTime });
      setUsername(input.username);
      mirrorToLocalStorage(input.username, startTime, endTime);
      setMessage("保存しました。目標時間帯はすぐに反映されます。");
    } catch {
      setError("通信に失敗しました。接続を確認してもう一度お試しください");
    } finally {
      setSaving(false);
    }
  }

  const rankLabel = initial.rankLabel;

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
            {saved.username}
          </h2>

          <p className={styles.rankCaption}>
            現在のランク
          </p>

          <div className={styles.rankBadge}>
            {rankLabel}
          </div>

          <p className={styles.rankNote}>
            現在のランクです。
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
                  setUsername(event.target.value);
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
              はじめる時刻と長さ（5時間以上）を選んでください。
              日付をまたぐ場合は終了時刻に「翌」がつきます。
            </p>

            {/* 開始時刻 + 長さ */}
            <TargetWindowPicker
              legend={null}
              value={{ startTime, endTime }}
              onChange={(next) => {
                setStartTime(next.startTime);
                setEndTime(next.endTime);
                setMessage("");
              }}
            />

            <p className={styles.notice}>
              ※ 変更した目標時間帯は保存するとすぐに適用されます。
            </p>

          </section>

          {/* 保存ボタン */}
          <button
            type="submit"
            className={styles.saveButton}
            disabled={saving}
          >
            {saving ? "保存中…" : "設定を保存する"}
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
          {error && <AuthAlert message={error} />}

        </form>

      </div>

      {/* 共通下部ナビゲーション */}
      <BottomNav active="/profile" />

    </main>
  );
}
