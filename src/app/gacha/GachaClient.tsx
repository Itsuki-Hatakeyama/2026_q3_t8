
"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./gacha.module.css";

type Tier = "G" | "S" | "A" | "B" | "C" | "D";

type Character = {
  id: string;
  name: string;
  tier: Tier;
  basePoint?: number;
};

type ApiCharacter = {
  id: number | string;
  name: string;
  tier: string;
  basePoint?: number;
};

type GachaStatus = {
  achievedDays: number;
  rates: Record<string, number> | null;
  hasDrawn: boolean;
  canDraw: boolean;
  character: Character | null;
  totalPoint: number | null;
  hasBattled: boolean;
};

type ApiResponse = {
  error?: string;
  success?: boolean;
  achievedDays?: number;
  hasDrawnGacha?: boolean;
  hasDrawn?: boolean;
  canDraw?: boolean;
  rates?: Record<string, number> | null;
  character?: ApiCharacter | null;
  totalPoint?: number | null;
  hasBattled?: boolean;
  status?: {
    achievedDays?: number;
    hasDrawnGacha?: boolean;
    hasDrawn?: boolean;
    canDraw?: boolean;
    rates?: Record<string, number> | null;
    character?: ApiCharacter | null;
    totalPoint?: number | null;
    hasBattled?: boolean;
  };
};

const TIER_ORDER: Tier[] = ["G", "S", "A", "B", "C", "D"];

const TIER_COLORS: Record<Tier, string> = {
  G: "#f6a6a6",
  S: "#ffd447",
  A: "#d8b4fe",
  B: "#a8d7fa",
  C: "#a7dfb1",
  D: "#cbd5e1",
};

const DB_CHARACTER_IDS: Record<number, string> = {
  1: "cat",
  2: "dragon",
  3: "tiger",
  4: "boar",
  5: "horse",
  6: "ox",
  7: "rooster",
  8: "dog",
  9: "monkey",
  10: "snake",
  11: "rat",
  12: "rabbit",
  13: "sheep",
};

const CHARACTER_IMAGES: Record<string, string> = {
  cat: "/characters/猫_ジュウニャン.png",
  dragon: "/characters/辰_ドラゴーン.png",
  tiger: "/characters/寅_ドッシトラ.png",
  boar: "/characters/亥_モウシンボア.png",
  horse: "/characters/午_ヒヒンダッシュ.png",
  ox: "/characters/丑_モーダイン.png",
  rooster: "/characters/酉_コケコール.png",
  dog: "/characters/戌_ホリワン.png",
  monkey: "/characters/申_イタズラッキー.png",
  snake: "/characters/巳_ドクニョロ.png",
  rat: "/characters/子_チュバヤ.png",
  rabbit: "/characters/卯_ピョンパンチ.png",
  sheep: "/characters/未_モコネム.png",
};

function normalizeCharacter(
  character: ApiCharacter | null | undefined,
): Character | null {
  if (!character) return null;

  const id =
    typeof character.id === "number"
      ? DB_CHARACTER_IDS[character.id]
      : character.id;

  if (!id) return null;

  const validTiers: Tier[] = ["G", "S", "A", "B", "C", "D"];
  const tier = validTiers.includes(character.tier as Tier)
    ? (character.tier as Tier)
    : "D";

  return {
    id,
    name: character.name,
    tier,
    basePoint: character.basePoint,
  };
}

function normalizeStatus(data: ApiResponse): GachaStatus {
  // 現在のAPIはデータを直接返す形式。
  // statusにまとめられた形式にも対応する。
  const source = data.status ?? data;

  const character = normalizeCharacter(source.character);

  return {
    achievedDays: source.achievedDays ?? 0,
    rates: source.rates ?? null,
    hasDrawn:
      source.hasDrawnGacha ??
      source.hasDrawn ??
      Boolean(character),
    canDraw: source.canDraw ?? false,
    character,
    totalPoint: source.totalPoint ?? null,
    hasBattled: source.hasBattled ?? false,
  };
}

export function GachaClient() {
  const [status, setStatus] = useState<GachaStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [drawing, setDrawing] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Character | null>(null);

  const loadStatus = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/gacha", {
        cache: "no-store",
      });

      const data = (await response.json()) as ApiResponse;

      if (!response.ok) {
        throw new Error(
          data.error ?? "ガチャ情報を取得できませんでした",
        );
      }

      const normalized = normalizeStatus(data);
      setStatus(normalized);

      if (normalized.character) {
        setResult(normalized.character);
      }
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "通信に失敗しました",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  async function drawGacha() {
    if (drawing || !status?.canDraw) return;

    setDrawing(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("/api/gacha", {
        method: "POST",
        cache: "no-store",
      });

      const data = (await response.json()) as ApiResponse;

      if (!response.ok) {
        throw new Error(
          data.error ?? "ガチャに失敗しました",
        );
      }

      const character = normalizeCharacter(data.character);

      if (!character) {
        throw new Error(
          "抽選結果を取得できませんでした。ガチャAPIの返却内容を確認してください。",
        );
      }

      setResult(character);

      await loadStatus();
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "通信に失敗しました",
      );
    } finally {
      setDrawing(false);
    }
  }

  const shownCharacter = result ?? status?.character ?? null;
  const isNewResult = result !== null;

  if (loading) {
    return (
      <main className={styles.screen}>
        <p className={styles.message}>
          ガチャ情報を読み込んでいます…
        </p>
      </main>
    );
  }

  return (
    <main className={styles.screen}>
      <header className={styles.header}>
        <Link href="/home" className={styles.backLink}>
          ‹ ホーム
        </Link>
        <p className={styles.eyebrow}>WEEKLY GACHA</p>
        <h1>キャラクターガチャ</h1>
        <p className={styles.lead}>
          今週のがんばりで、仲間になるキャラクターが変わる！
        </p>
      </header>

      {error && !status ? (
        <section className={styles.panel}>
          <p className={styles.error}>{error}</p>

          {error.includes("ログイン") && (
            <Link
              href="/signin"
              className={styles.secondaryButton}
            >
              ログインする
            </Link>
          )}

          <button
            type="button"
            onClick={() => void loadStatus()}
            className={styles.secondaryButton}
          >
            再読み込み
          </button>
        </section>
      ) : status ? (
        <>
          <section className={styles.progressPanel}>
            <div className={styles.progressHeading}>
              <span>今週の達成日数</span>
              <strong>
                {status.achievedDays}
                <small> / 7日</small>
              </strong>
            </div>

            <div
              className={styles.dayTrack}
              aria-label={`今週の達成日数 ${status.achievedDays}日`}
            >
              {Array.from({ length: 7 }, (_, i) => (
                <span
                  key={i}
                  className={
                    i < status.achievedDays
                      ? styles.dayDone
                      : styles.day
                  }
                />
              ))}
            </div>

            <p className={styles.hint}>
              達成日数が多いほど、高レアリティの排出率がアップ！
            </p>
          </section>

          <section className={styles.ratePanel}>
            <h2>現在の排出率</h2>

            {status.rates ? (
              <div className={styles.rateGrid}>
                {TIER_ORDER.map((tier) => (
                  <div
                    className={styles.rateItem}
                    key={tier}
                  >
                    <span
                      className={styles.rateTier}
                      style={{
                        backgroundColor: TIER_COLORS[tier],
                      }}
                    >
                      {tier}
                    </span>

                    <strong>
                      {status.rates?.[tier] ?? 0}%
                    </strong>
                  </div>
                ))}
              </div>
            ) : (
              <p className={styles.hint}>
                達成日数が1日以上になると排出率が表示されます。
              </p>
            )}

            <p className={styles.rateNote}>
              ガチャは週1回、達成日数1日以上で引くことができます。
            </p>
          </section>

          {shownCharacter ? (
            <section
              className={styles.resultPanel}
              aria-live="polite"
            >
              <p className={styles.resultCaption}>
                {isNewResult
                  ? "GACHA RESULT"
                  : "THIS WEEK'S CHARACTER"}
              </p>

              <h2>
                {isNewResult
                  ? "キャラクターを獲得！"
                  : "今週の対戦キャラクター"}
              </h2>

              <div className={styles.characterFrame}>
                <Image
                  src={
                    CHARACTER_IMAGES[shownCharacter.id] ??
                    CHARACTER_IMAGES.sheep
                  }
                  alt={shownCharacter.name}
                  width={260}
                  height={260}
                  unoptimized
                  className={styles.characterImage}
                />
              </div>

              <p className={styles.characterName}>
                {shownCharacter.name}
              </p>

              <span
                className={styles.tierBadge}
                style={{
                  backgroundColor:
                    TIER_COLORS[shownCharacter.tier],
                }}
              >
                {shownCharacter.tier}ランク
              </span>

              {isNewResult ? (
                <p className={styles.resultNote}>
                  このキャラクターが今週の対戦キャラクターに設定されました。
                </p>
              ) : (
                <p className={styles.resultNote}>
                  今週のガチャは引き終わっています。
                </p>
              )}

              {status.hasBattled ? (
                <p className={styles.hint}>
                  今週の対戦は完了しています。
                </p>
              ) : (
                <Link
                  href="/battle"
                  className={styles.primaryButton}
                >
                  {isNewResult
                    ? "このキャラクターで対戦する"
                    : "対戦画面へ"}
                </Link>
              )}
            </section>
          ) : (
            <section className={styles.drawPanel}>
              <div className={styles.giftIcon} aria-hidden="true">
                🎁
              </div>

              <h2>今週の仲間を召喚しよう！</h2>

              {status.canDraw ? (
                <>
                  <p>
                    準備ができたら、下のボタンからガチャを引こう。
                  </p>

                  <button
                    type="button"
                    onClick={() => void drawGacha()}
                    disabled={drawing}
                    className={styles.primaryButton}
                  >
                    {drawing ? "抽選中…" : "ガチャを引く"}
                  </button>
                </>
              ) : (
                <>
                  <p>
                    {status.achievedDays < 1
                      ? "ガチャを引くには、今週1日以上の達成が必要です。"
                      : "今週のガチャは引き終わっています。"}
                  </p>

                  <button
                    type="button"
                    disabled
                    className={styles.disabledButton}
                  >
                    ガチャを引く
                  </button>
                </>
              )}
            </section>
          )}

          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
        </>
      ) : (
        <section className={styles.panel}>
          <p className={styles.error}>
            ガチャ情報を取得できませんでした。
          </p>
          <button
            type="button"
            onClick={() => void loadStatus()}
            className={styles.secondaryButton}
          >
            再読み込み
          </button>
        </section>
      )}

      <nav
        className={styles.bottomNav}
        aria-label="メインメニュー"
      >
        <Link href="/home">
          ⌂<span>ホーム</span>
        </Link>
        <Link href="/battle">
          ⚔<span>バトル</span>
        </Link>
        <Link
          href="/gacha"
          aria-current="page"
          className={styles.navActive}
        >
          🎁<span>ガチャ</span>
        </Link>
        <Link href="/monsters">
          🐉<span>モンスター</span>
        </Link>
        <Link href="/profile">
          👤<span>プロフィール</span>
        </Link>
      </nav>
    </main>
  );
}
