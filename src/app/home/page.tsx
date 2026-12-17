
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import styles from "./home.module.css";
import { redirect } from "next/navigation";
import { getCurrentUserId } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
  RANKS,
  RANK_LABELS,
  winsUntilNextRank,
  type Rank,
} from "@/lib/game/rank";
import {
  countAchievedDays,
} from "@/lib/game/measurement";
import {
  getGachaRates,
  rateToPercent,
} from "@/lib/game/gacha";
import {
  toGameWeek,
  nextGameWeek,
} from "@/lib/game/gameTime";

export const metadata: Metadata = { title: "ホーム" };

// 排出率の表示順
const TIER_ORDER = ["D", "C", "B", "A", "S", "G"] as const;

// グレード別の色
const TIER_COLORS: Record<string, string> = {
  D: "#cbd5e1",
  C: "#a7dfb1",
  B: "#a8d7fa",
  A: "#d8b4fe",
  S: "#ffd447",
  G: "#f6a6a6",
};

// DBに保存されているランクをゲーム内のランクコードに変換
function toRank(value: string): Rank {
  const rankMap: Record<string, Rank> = {
    DOPAGAKI: "DOPAGAKI",
    KUSOGAKI: "KUSOGAKI",
    GAKI: "GAKI",
    SEROGAKI: "SEROGAKI",
    ドパガキ: "DOPAGAKI",
    クソガキ: "KUSOGAKI",
    ガキ: "GAKI",
    セロガキ: "SEROGAKI",
  };

  return rankMap[value] ?? "DOPAGAKI";
}

// 下部ナビゲーション
const MENU = [
  { label: "ホーム", icon: "⌂", href: "/home" },
  { label: "バトル", icon: "⚔", href: "/battle" },
  { label: "ガチャ", icon: "🎁", href: "/gacha" },
  { label: "モンスター", icon: "🐉", href: "/monsters" },
  { label: "プロフィール", icon: "👤", href: "/profile" },
];

export default async function HomePage() {
  const userId = await getCurrentUserId();

  if (!userId) {
    redirect("/signin");
  }

  // 現在のゲーム週を取得（月曜日4:00 JSTに切り替わる）
  const now = new Date();
  const currentWeek = toGameWeek(now);
  const followingWeek = nextGameWeek(currentWeek);

  // ログイン中のユーザー情報と今週の達成記録を取得
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      username: true,
      currentRank: true,
      rankWins: true,
      focusLogs: {
        where: {
          gameDate: {
            gte: currentWeek,
            lt: followingWeek,
          },
          status: "ACHIEVED",
        },
        select: {
          gameDate: true,
        },
      },
    },
  });

  if (!user) {
    redirect("/signin");
  }

  // ランク情報
  const currentRank = toRank(user.currentRank);
  const rankLabel = RANK_LABELS[currentRank];

  const rankIndex = RANKS.indexOf(currentRank);
  const nextRank = RANKS[rankIndex + 1];
  const nextRankLabel = nextRank
    ? RANK_LABELS[nextRank]
    : null;

  const winsToNextRank = winsUntilNextRank({
    rank: currentRank,
    winsInRank: user.rankWins,
  });

  // 今週の達成日数を計算
  const achievedGameDays = user.focusLogs.map(
    (log) => log.gameDate
  );

  const achievedDays = countAchievedDays(
    achievedGameDays,
    currentWeek
  );

  // 達成日数に応じた実際のガチャ排出率
  const gachaRates = getGachaRates(achievedDays);
    const rates = TIER_ORDER.map((tier) => {
    const percent = gachaRates
      ? rateToPercent(gachaRates[tier as keyof typeof gachaRates])
      : 0;

    return {
      tier,
      percent,
    };
  });

  return (
    <main className={styles.screen}>
      {/* ユーザー名 */}
      <header className={styles.header}>
        <h1>
          ようこそ！
          <span>{user.username}さん</span>
        </h1>
      </header>

      {/* ランク・達成日数 */}
      <section className={styles.statusCard}>
        <div className={styles.statusRow}>
          <h2>現在のランク</h2>

          <span className={styles.rankBadge}>
            {rankLabel}
          </span>
        </div>

        <p className={styles.nextRank}>
          {nextRankLabel
            ? `${nextRankLabel}まであと${winsToNextRank}勝`
            : "最高ランク到達！"}
        </p>

        <div className={styles.statusDivider} />

        <div className={styles.statusRow}>
          <h2>今週の達成日数</h2>

          <p className={styles.achievedDays}>
            {achievedDays}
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
          aria-valuenow={achievedDays}
        >
          {Array.from({ length: 7 }, (_, index) => (
            <div
              key={index}
              className={`${styles.day} ${
                index < achievedDays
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
        })}
      </nav>
    </main>
  );
}
