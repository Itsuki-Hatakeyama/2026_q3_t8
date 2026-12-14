
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  findSessionForStart,
  judgeMeasurement,
  timeToMinute,
  type ScheduledSession,
} from "@/lib/game/measurement";
import { BottomNav } from "@/components/BottomNav";

import styles from "@/app/measure/measure.module.css";
import sleepStyles from "@/app/measure/sleeping.module.css";
import resultStyles from "@/app/measure/result.module.css";
import failedStyles from "@/app/measure/failed.module.css";

/* =====================================
   定数・テストモード
===================================== */

// ローカル開発専用のテストモード
const TEST_MODE =
  process.env.NODE_ENV === "development" &&
  process.env.NEXT_PUBLIC_MEASURE_TEST_MODE === "true";

type Props = {
  /** 目標時間帯（DB の値） */
  startTime: string;
  endTime: string;
  /** 計測中の記録があれば、その開始時刻（ISO 文字列） */
  inProgressStartedAt: string | null;
};

/* =====================================
   計測コンポーネント
===================================== */

// 計測ページ専用の表示と開始時刻判定を担当する。
// 開始・終了は API（/api/measurements/*）で DB に記録する。
// テストモードでは API を呼ばない（DB に書き込まない）。

export function MeasureSleepToggle({
  startTime,
  endTime,
  inProgressStartedAt,
}: Props) {
  const settings = { startTime, endTime };
  const targetWindow = {
    startMinute: timeToMinute(startTime),
    endMinute: timeToMinute(endTime),
  };
  const error = "";
  const [apiError, setApiError] = useState("");
  const [busy, setBusy] = useState(false);

  const [now, setNow] = useState<Date | null>(null);

  const [sleepStartedAt, setSleepStartedAt] =
    useState<Date | null>(
      inProgressStartedAt ? new Date(inProgressStartedAt) : null,
    );

  const [sleepSession, setSleepSession] =
    useState<ScheduledSession | null>(
      inProgressStartedAt
        ? findSessionForStart(
            targetWindow,
            new Date(inProgressStartedAt),
          )
        : null,
    );

  const [result, setResult] =
    useState<"ACHIEVED" | "FAILED" | null>(null);

  /* =====================================
     現在時刻の更新
  ===================================== */

  useEffect(() => {
    const initialUpdate = window.setTimeout(
      () => setNow(new Date()),
      0,
    );

    const timer = window.setInterval(
      () => setNow(new Date()),
      1000,
    );

    return () => {
      window.clearTimeout(initialUpdate);
      window.clearInterval(timer);
    };
  }, []);

  /* =====================================
     計測開始条件
  ===================================== */

  const session =
    targetWindow && now
      ? findSessionForStart(targetWindow, now)
      : null;

  /* =====================================
     計測開始処理
  ===================================== */

  async function handleSleepStart() {
    if (busy) return;

    const clickedAt = new Date();
    const currentSession = findSessionForStart(
      targetWindow,
      clickedAt,
    );

    // テストモードでは開始時間の制限を無視する
    if (!TEST_MODE && !currentSession) return;

    setApiError("");
    let startedAt = clickedAt;

    if (!TEST_MODE) {
      setBusy(true);
      try {
        const res = await fetch("/api/measurements/start", {
          method: "POST",
        });
        const data = (await res.json().catch(() => null)) as {
          error?: string;
          startedAt?: string;
        } | null;
        if (!res.ok) {
          setApiError(
            data?.error ?? "計測を開始できませんでした。もう一度お試しください",
          );
          return;
        }
        if (data?.startedAt) startedAt = new Date(data.startedAt);
      } catch {
        setApiError("通信に失敗しました。接続を確認してもう一度お試しください");
        return;
      } finally {
        setBusy(false);
      }
    }

    setSleepStartedAt(startedAt);
    setSleepSession(currentSession);
    setResult(null);
  }

  /* =====================================
     計測終了・達成判定（判定と記録はサーバー側）
  ===================================== */

  async function handleWake() {
    if (!sleepStartedAt || busy) return;

    const testResult =
      process.env.NEXT_PUBLIC_MEASURE_TEST_RESULT;

    setApiError("");

    // テストモードで達成・未達成を手動切り替え
    if (TEST_MODE) {
      setResult(
        testResult === "ACHIEVED" || testResult === "FAILED"
          ? testResult
          : sleepSession &&
              judgeMeasurement(sleepSession, new Date()) ===
                "ACHIEVED"
            ? "ACHIEVED"
            : "FAILED",
      );
    } else {
      setBusy(true);
      try {
        const res = await fetch("/api/measurements/end", {
          method: "POST",
        });
        const data = (await res.json().catch(() => null)) as {
          error?: string;
          status?: string;
        } | null;
        if (!res.ok) {
          setApiError(
            data?.error ?? "計測を終了できませんでした。もう一度お試しください",
          );
          return;
        }
        setResult(
          data?.status === "achieved" ? "ACHIEVED" : "FAILED",
        );
      } catch {
        setApiError("通信に失敗しました。接続を確認してもう一度お試しください");
        return;
      } finally {
        setBusy(false);
      }
    }

    setSleepStartedAt(null);
    setSleepSession(null);
  }

  /* =====================================
     画面① おやすみ中
  ===================================== */

  if (sleepStartedAt) {
    const elapsedSeconds = Math.max(
      0,
      Math.floor(
        ((now?.getTime() ?? sleepStartedAt.getTime()) -
          sleepStartedAt.getTime()) /
          1000,
      ),
    );

    const hours = Math.floor(elapsedSeconds / 3600);

    const minutes = Math.floor(
      (elapsedSeconds % 3600) / 60,
    );

    const seconds = elapsedSeconds % 60;

    return (
      <section className={sleepStyles.sleepScreen}>

        {/* 夜空の装飾 */}
        <div
          className={sleepStyles.nightSky}
          aria-hidden="true"
        >
          <div className={sleepStyles.moon} />

          <span className={sleepStyles.star}>✦</span>
          <span className={sleepStyles.star}>✧</span>
          <span className={sleepStyles.star}>✦</span>
          <span className={sleepStyles.star}>✧</span>
          <span className={sleepStyles.star}>✦</span>
          <span className={sleepStyles.star}>✧</span>
          <span className={sleepStyles.star}>✦</span>
          <span className={sleepStyles.star}>✧</span>
        </div>

        {/* ヘッダー */}
        <header className={sleepStyles.header}>
          <p className={sleepStyles.subtitle}>
            GOOD NIGHT
          </p>

          <h1 className={sleepStyles.heading}>
            おやすみ中
          </h1>

          <div className={sleepStyles.recording}>
            <span className={sleepStyles.recordingDot} />
            計測中
          </div>
        </header>

        {/* 眠っているモンスター */}
        <div className={sleepStyles.monsterArea}>

          <div
            className={sleepStyles.zzz}
            aria-hidden="true"
          >
            <span>Z</span>
            <span>z</span>
            <span>z</span>
          </div>

          <div
            className={sleepStyles.monsterGlow}
            aria-hidden="true"
          />

          <Image
            src="/characters/亥_モウシンボア.png"
            alt="眠っているモウシンボア"
            width={320}
            height={320}
            unoptimized
            className={sleepStyles.monsterImage}
          />

          <div
            className={sleepStyles.monsterShadow}
            aria-hidden="true"
          />

          <p className={sleepStyles.monsterName}>
            モウシンボア
          </p>

        </div>

        {/* 継続時間 */}
        <section className={sleepStyles.timerArea}>
          <h2 className={sleepStyles.timerLabel}>
            継続時間
          </h2>

          <p
            className={sleepStyles.timer}
            role="timer"
            aria-live="off"
          >
            {String(hours).padStart(2, "0")}:
            {String(minutes).padStart(2, "0")}:
            {String(seconds).padStart(2, "0")}
          </p>

          <p className={sleepStyles.message}>
            モンスターもぐっすり眠っているよ
          </p>
        </section>

        {/* 起きるボタン */}
        <div className={sleepStyles.actionArea}>

          <button
            type="button"
            onClick={handleWake}
            className={sleepStyles.wakeButton}
          >
            <span
              className={sleepStyles.sunIcon}
              aria-hidden="true"
            >
              ☀
            </span>

            <span>起きる</span>
          </button>

          {apiError && (
            <p role="alert" className={sleepStyles.notice}>
              {apiError}
            </p>
          )}

          <p className={sleepStyles.notice}>
            起きるボタンを押すと計測を終了します
          </p>

        </div>

        {/* 計測中は下部ナビゲーションを表示しない */}

      </section>
    );
  }

  /* =====================================
     画面② 達成
  ===================================== */

  if (result === "ACHIEVED") {
    return (
      <>
        <section
          className={resultStyles.achievementScreen}
          aria-live="polite"
        >

          {/* 紙吹雪 */}
          <div
            className={resultStyles.confettiArea}
            aria-hidden="true"
          >
            {Array.from({ length: 24 }, (_, index) => (
              <span
                key={index}
                className={resultStyles.confetti}
                style={{
                  left: `${(index * 37) % 100}%`,
                  animationDelay:
                    `${(index % 8) * 0.4}s`,
                  animationDuration:
                    `${3 + (index % 4)}s`,
                  backgroundColor: [
                    "#ffd447",
                    "#8dd5b3",
                    "#ef9db6",
                    "#91b9ed",
                    "#f3ad65",
                  ][index % 5],
                }}
              />
            ))}
          </div>

          {/* 達成タイトル */}
          <header className={resultStyles.header}>
            <p className={resultStyles.subtitle}>
              ★ MISSION CLEAR ★
            </p>

            <h1 className={resultStyles.achievementTitle}>
              達成！
            </h1>

            <p className={resultStyles.clearLabel}>
              睡眠目標クリア
            </p>
          </header>

          {/* モンスター */}
          <div className={resultStyles.monsterArea}>

            <div
              className={resultStyles.sunburst}
              aria-hidden="true"
            />

            <span
              className={resultStyles.sparkleLeft}
              aria-hidden="true"
            >
              ✦
            </span>

            <span
              className={resultStyles.sparkleRight}
              aria-hidden="true"
            >
              ✦
            </span>

            <Image
              src="/characters/未_モコネム.png"
              alt="モコネム"
              width={1000}
              height={800}
              unoptimized
              className={resultStyles.monsterImage}
            />

          </div>

          {/* 達成メッセージ */}
          <div className={resultStyles.messageCard}>
            <h2 className={resultStyles.messageTitle}>
              目標クリアおめでとう！
            </h2>

            <p className={resultStyles.message}>
              目標時間を守れたね！
              <br />
              明日もこの調子で頑張ろう！
            </p>
          </div>

          {/* 計測画面へ戻る */}
          <div className={resultStyles.actionArea}>
            <button
              type="button"
              onClick={() => setResult(null)}
              className={resultStyles.returnButton}
            >
              計測画面へ戻る
            </button>
          </div>

        </section>

        <BottomNav />
      </>
    );
  }

  /* =====================================
     画面③ 未達成
  ===================================== */

  if (result === "FAILED") {
    return (
      <>
        <section
          className={failedStyles.failedScreen}
          aria-live="polite"
        >

          {/* 未達成タイトル */}
          <header className={failedStyles.header}>
            <p className={failedStyles.subtitle}>
              TRY AGAIN
            </p>

            <h1 className={failedStyles.failedTitle}>
              未達成
            </h1>

            <p className={failedStyles.failedLabel}>
              睡眠目標 未クリア
            </p>
          </header>

          {/* モンスター */}
          <div className={failedStyles.monsterArea}>

            {/* 背景の光 */}
            <div
              className={failedStyles.monsterGlow}
              aria-hidden="true"
            />

            {/* 雨雲 */}
            <div
              className={failedStyles.cloud}
              aria-hidden="true"
            />

            {/* 雨のアニメーション */}
            <div
              className={failedStyles.rainArea}
              aria-hidden="true"
            >
              {Array.from({ length: 18 }, (_, index) => (
                <span
                  key={index}
                  className={failedStyles.rainDrop}
                  style={{
                    left: `${(index * 29) % 100}%`,
                    animationDelay:
                      `${(index % 9) * 0.25}s`,
                    animationDuration:
                      `${1.5 + (index % 4) * 0.4}s`,
                  }}
                />
              ))}
            </div>

            <Image
              src="/characters/未_モコネム.png"
              alt="モコネム"
              width={1000}
              height={800}
              unoptimized
              className={failedStyles.monsterImage}
            />

          </div>

          {/* 励ましのメッセージ */}
          <div className={failedStyles.messageCard}>
            <h2 className={failedStyles.messageTitle}>
              次、頑張ろう！
            </h2>

            <p className={failedStyles.message}>
              今回は目標に届かなかったね。
              <br />
              また次の目標に挑戦しよう！
            </p>
          </div>

          {/* 計測画面へ戻る */}
          <div className={failedStyles.actionArea}>
            <button
              type="button"
              onClick={() => setResult(null)}
              className={failedStyles.returnButton}
            >
              計測画面へ戻る
            </button>
          </div>

        </section>

        {/* 共通下部ナビゲーション */}
        <BottomNav />
      </>
    );
  }

  /* =====================================
     画面④ 計測開始前
  ===================================== */

  const durationMinutes = settings
    ? (
        timeToMinute(settings.endTime) -
        timeToMinute(settings.startTime) +
        1440
      ) % 1440
    : 0;

  const targetHours = Math.floor(durationMinutes / 60);
  const targetMinutes = durationMinutes % 60;

  const canStart = TEST_MODE || Boolean(session);

  return (
    <>
      <section className={styles.readyScreen}>

        {/* ヘッダー */}
        <header className={styles.header}>
          <Link
            href="/home"
            className={styles.backButton}
            aria-label="ホームへ戻る"
          >
            ‹
          </Link>

          <h1 className={styles.heading}>
            計測
          </h1>
        </header>

        {/* テストモード有効時のみ表示 */}
        {TEST_MODE && (
          <p className={styles.testBadge}>
            テストモード
          </p>
        )}

        {/* 目標時間帯 */}
        <section className={styles.targetCard}>
          <h2 className={styles.targetLabel}>
            目標時間帯
          </h2>

          {error ? (
            <p role="alert" className={styles.error}>
              {error}
            </p>
          ) : settings ? (
            <>
              <p className={styles.targetTime}>
                {settings.startTime}
                <span>〜</span>
                {settings.endTime}
              </p>

              <p className={styles.targetDuration}>
                目標時間：{targetHours}時間
                {targetMinutes > 0
                  ? `${targetMinutes}分`
                  : ""}
              </p>

            </>
          ) : (
            <>
              <p className={styles.targetTime}>
                --:-- 〜 --:--
              </p>

              <p className={styles.targetDuration}>
                目標時間帯が未設定です
              </p>
            </>
          )}

          {!settings && (
            <Link
              href="/profile"
              className={styles.profileLink}
            >
              プロフィールで設定する ›
            </Link>
          )}
        </section>

        {/* 中央のモンスター */}
        <div className={styles.monsterArea}>

          <div
            className={styles.sleepDecoration}
            aria-hidden="true"
          >
            <span>Z</span>
            <span>z</span>
            <span>z</span>
          </div>

          <Image
            src="/characters/未_モコネム.png"
            alt="モコネム"
            width={1000}
            height={800}
            unoptimized
            priority
            className={styles.monsterImage}
          />

          <p className={styles.monsterName}>
            モコネム
          </p>

          {/* 吹き出し */}
          <div className={styles.speechBubble}>
            {canStart
              ? "そろそろおやすみの時間だよ！"
              : !settings
                ? "目標時間帯を設定してね！"
                : "おやすみの時間まで待ってね！"}
          </div>

        </div>

        {/* 眠るボタン */}
        <div className={styles.actionArea}>
          <button
            type="button"
            onClick={handleSleepStart}
            disabled={!canStart || busy}
            className={styles.sleepButton}
          >
            <span
              className={styles.moonIcon}
              aria-hidden="true"
            >
              ☾
            </span>

            <span>眠る</span>
          </button>

          <p className={styles.description}>
            {TEST_MODE
              ? "テストモードで計測できます"
              : error
                ? "プロフィール設定を確認してください"
                : !settings
                  ? "目標時間帯を設定してください"
                  : !session
                    ? "現在は計測開始可能時間外です"
                    : "スマホを置いて、モンスターを育てよう！"}
          </p>

          <p role="alert" className={styles.description}>
            {apiError}
          </p>

        </div>

      </section>

      {/* 共通下部ナビゲーション */}
      <BottomNav />
    </>
  );
}
