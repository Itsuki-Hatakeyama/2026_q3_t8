
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import styles from "./home.module.css";

// ロジック: @/lib/game/rank,
// measurement（countAchievedDays）,
// gacha（getGachaRates）, battle（totalPoint）

export const metadata: Metadata = { title: "ホーム" };

// 既存の仮データ
const DUMMY = {
  nickname: "テスト太郎",
  rankLabel: "ドパガキ",
  nextRankLabel: "クソガキ",
  winsToNextRank: 2,
  achievedDays: 3,
  rates: [
    { tier: "G", percent: 0 },
    { tier: "S", percent: 2 },
    { tier: "A", percent: 8 },
    { tier: "B", percent: 20 },
    { tier: "C", percent: 30 },
    { tier: "D", percent: 40 },
  ],
};

// 排出率の表示順
const TIER_ORDER = ["D", "C", "B", "A", "S", "G"];

// グレード別の色
const TIER_COLORS: Record<string, string> = {
  D: "#cbd5e1",
  C: "#a7dfb1",
  B: "#a8d7fa",
  A: "#d8b4fe",
  S: "#ffd447",
  G: "#f6a6a6",
};

// 下部ナビゲーション
const MENU = [
  { label: "ホーム", icon: "⌂", href: "/home" },
  { label: "バトル", icon: "⚔", href: "/battle"},
  { label: "ガチャ", icon: "🎁", href: "/gacha" },
  { label: "モンスター", icon: "🐉", href: "/monsters" },
  { label: "プロフィール", icon: "👤", href: "/profile" },
];

export default function HomePage() {
  const rates = TIER_ORDER.map((tier) =>
    DUMMY.rates.find((rate) => rate.tier === tier)
  ).filter((rate) => rate !== undefined);

  return (
    <main className={styles.screen}>

      {/* ユーザー名 */}
      <header className={styles.header}>
        <h1>
          ようこそ！
          <span>{DUMMY.nickname}さん</span>
        </h1>
      </header>

      {/* ランク・達成日数 */}
      <section className={styles.statusCard}>

        <div className={styles.statusRow}>
          <h2>現在のランク</h2>

          <span className={styles.rankBadge}>
            {DUMMY.rankLabel}
          </span>
        </div>

        <p className={styles.nextRank}>
          {DUMMY.nextRankLabel}まであと
          {DUMMY.winsToNextRank}勝
        </p>

        <div className={styles.statusDivider} />

        <div className={styles.statusRow}>
          <h2>今週の達成日数</h2>

          <p className={styles.achievedDays}>
            {DUMMY.achievedDays}
            <span> / 7</span>
          </p>
        </div>

        {/* 達成日数バー */}
        <div
          className={styles.weekProgress}
          role="progressbar"
          aria-label="今週の達成日数"
          aria-valuemin={0}
          aria-valuemax={7}
          aria-valuenow={DUMMY.achievedDays}
        >
          {Array.from({ length: 7 }, (_, index) => (
            <div
              key={index}
              className={`${styles.day} ${
                index < DUMMY.achievedDays
                  ? styles.dayAchieved
                  : ""
              }`}
            />
          ))}
        </div>

      </section>

      {/* ガチャ排出率 */}
      <section className={styles.rateSection}>
        <h2 className={styles.sectionTitle}>
          現在の排出率
        </h2>

        <div className={styles.rateGrid}>
          {rates.map((rate) => (
            <div
              key={rate.tier}
              className={styles.rateItem}
            >
              <div
                className={styles.rateValue}
                style={{
                  backgroundColor: TIER_COLORS[rate.tier],
                }}
              >
                {rate.percent}%
              </div>

              <p className={styles.rateLabel}>
                {rate.tier}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 中央のモンスター */}
      <section className={styles.monsterSection}>
        <Image
          src="/characters/未_モコネム.png"
          alt="モコネム"
          width={1000}
          height={800}
          priority
          unoptimized
          className={styles.monsterImage}
        />

        <p className={styles.monsterName}>
          モコネム
        </p>
      </section>

      {/* 計測ボタン */}
      <section className={styles.measureSection}>
        <Link
          href="/measure"
          className={styles.measureButton}
        >
          計測
        </Link>
      </section>

      {/* 下部ナビゲーション */}
      <nav
        className={styles.bottomNav}
        aria-label="メインメニュー"
      >
        {MENU.map((item) => {
          const content = (
            <>
              <span
                className={styles.navIcon}
                aria-hidden="true"
              >
                {item.icon}
              </span>

              <span className={styles.navLabel}>
                {item.label}
              </span>
            </>
          );

          if (item.href) {
            return (
              <Link
                key={item.label}
                href={item.href}
                aria-current={
                  item.href === "/home" ? "page" : undefined
                }
                className={`${styles.navItem} ${
                  item.href === "/home"
                    ? styles.navActive
                    : ""
                }`}
              >
                {content}
              </Link>
            );
          }

          return (
            <button
              key={item.label}
              type="button"
              className={styles.navItem}
              disabled
            >
              {content}
            </button>
          );
        })}
      </nav>

    </main>
  );
}
