
"use client";

import Image from "next/image";
import { useState } from "react";
import { BottomNav } from "@/components/BottomNav";

import {
  MONSTERS,
  RARITY_COLORS,
  type Monster,
  type Rarity,
} from "./monsterData";

import styles from "./collection.module.css";

type Filter = "ALL" | Rarity;

const FILTERS: Filter[] = [
  "ALL",
  "G",
  "S",
  "A",
  "B",
  "C",
];

export function CollectionView() {
  const [filter, setFilter] = useState<Filter>("ALL");

  const [selectedMonster, setSelectedMonster] =
    useState<Monster | null>(null);

  const filteredMonsters = MONSTERS.filter(
    (monster) =>
      filter === "ALL" ||
      monster.rarity === filter,
  );

  /* =====================================
     画面切り替え
  ===================================== */

  function openDetail(monster: Monster) {
    setSelectedMonster(monster);
    window.scrollTo(0, 0);
  }

  function closeDetail() {
    setSelectedMonster(null);
    window.scrollTo(0, 0);
  }

  /* =====================================
     モンスター詳細画面
  ===================================== */

  if (selectedMonster) {
    const monster = selectedMonster;
    const rarityColor = RARITY_COLORS[monster.rarity];

    return (
      <main className={styles.screen}>

        <div className={styles.content}>

          {/* ヘッダー */}
          <header className={styles.header}>
            <button
              type="button"
              onClick={closeDetail}
              className={styles.backButton}
              aria-label="図鑑へ戻る"
            >
              ‹
            </button>

            <h1 className={styles.heading}>
              モンスター詳細
            </h1>
          </header>

          {/* モンスター画像 */}
          <section
            className={styles.detailHero}
            style={{
              backgroundColor: `${rarityColor}55`,
            }}
          >
            <div className={styles.detailHeroTop}>

              <span className={styles.monsterNumber}>
                No.
                {String(monster.id).padStart(2, "0")}
              </span>

              <span
                className={styles.rarityBadge}
                style={{
                  backgroundColor: rarityColor,
                }}
              >
                {monster.rarity}
              </span>

            </div>

            <Image
              src={monster.image}
              alt={monster.name}
              width={1000}
              height={1000}
              unoptimized
              className={styles.detailImage}
            />

            <h2 className={styles.detailName}>
              {monster.name}
            </h2>

            <span className={styles.detailZodiac}>
              {monster.zodiac}
            </span>

          </section>

          {/* 基本ステータス */}
          <section className={styles.detailCard}>

            <h2 className={styles.sectionTitle}>
              基本ステータス
            </h2>

            {[
              {
                label: "HP",
                value: monster.hp,
                max: 360,
                color: "#86cfa8",
              },
              {
                label: "素早さ",
                value: monster.speed,
                max: 120,
                color: "#8bb9ed",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className={styles.stat}
              >
                <div className={styles.statRow}>

                  <span className={styles.statLabel}>
                    {stat.label}
                  </span>

                  <span className={styles.statValue}>
                    {stat.value}
                  </span>

                </div>

                <div
                  className={styles.statTrack}
                  role="progressbar"
                  aria-label={stat.label}
                  aria-valuemin={0}
                  aria-valuemax={stat.max}
                  aria-valuenow={Math.min(
                    stat.value,
                    stat.max,
                  )}
                >
                  <div
                    className={styles.statFill}
                    style={{
                      width: `${Math.min(
                        100,
                        (stat.value / stat.max) * 100,
                      )}%`,
                      backgroundColor: stat.color,
                    }}
                  />
                </div>
              </div>
            ))}

            <div className={styles.statRow}>
              <span className={styles.statLabel}>
                参考勝率
              </span>

              <span className={styles.statValue}>
                {monster.winRate}%
              </span>
            </div>

            <p className={styles.note}>
              ※ 勝率は資料に記載された
              シミュレーション結果です。
              ステータスは仮の設定値です。
            </p>

          </section>

          {/* モンスターの特徴 */}
          <section className={styles.detailCard}>

            <h2 className={styles.sectionTitle}>
              モンスターの特徴
            </h2>

            <p className={styles.description}>
              {monster.description}
            </p>

          </section>

          {/* 固有カード */}
          <section className={styles.detailCard}>

            <div className={styles.sectionHeader}>

              <h2 className={styles.sectionTitle}>
                固有カード
              </h2>

              <span className={styles.cardCount}>
                {monster.cards.length}枚
              </span>

            </div>

            <p className={styles.description}>
              毎ターン、固有カードから
              ランダムに1枚を使用します。
            </p>

            <div className={styles.moveList}>

              {monster.cards.map((card, index) => {
                const cardStyle =
                  card.effect.includes("毒") ||
                  card.effect.includes("速") ||
                  card.effect.includes("反動")
                    ? styles.specialCard
                    : card.effect.includes("回復")
                      ? styles.healCard
                      : styles.attackCard;

                return (
                  <article
                    key={`${monster.id}-${index}`}
                    className={`${styles.moveCard} ${cardStyle}`}
                  >

                    <span className={styles.moveNumber}>
                      {String(index + 1).padStart(
                        2,
                        "0",
                      )}
                    </span>

                    <div className={styles.moveInfo}>

                      <p className={styles.moveName}>
                        {card.name}
                      </p>

                      <p className={styles.moveEffect}>
                        {card.effect}
                      </p>

                    </div>

                  </article>
                );
              })}

            </div>

          </section>

          {/* 相性 */}
          <section className={styles.detailCard}>

            <h2 className={styles.sectionTitle}>
              モンスター相性
            </h2>

            {monster.affinity?.length ? (
              monster.affinity.map((item) => (
                <p
                  key={item}
                  className={styles.affinityItem}
                >
                  {item}
                </p>
              ))
            ) : (
              <p className={styles.description}>
                特殊な相性はありません。
              </p>
            )}

            <p className={styles.note}>
              ※ 特殊な相性がない組み合わせは1.0倍です。
            </p>

          </section>

          {/* 図鑑へ戻る */}
          <button
            type="button"
            onClick={closeDetail}
            className={styles.returnButton}
          >
            図鑑へ戻る
          </button>

        </div>

        <BottomNav active="/monster" />

      </main>
    );
  }

  /* =====================================
     モンスター一覧画面
  ===================================== */

  return (
    <main className={styles.screen}>

      <div className={styles.content}>

        {/* ヘッダー */}
        <header className={styles.header}>

          <h1 className={styles.heading}>
            モンスター図鑑
          </h1>

        </header>

        {/* 図鑑掲載数 */}
        <section className={styles.countCard}>

          <div className={styles.countRow}>

            <span className={styles.countLabel}>
              図鑑掲載モンスター
            </span>

            <span className={styles.countValue}>
              {MONSTERS.length} / 13
            </span>

          </div>

          <div className={styles.countTrack}>
            <div className={styles.countFill} />
          </div>

        </section>

        {/* レアリティ絞り込み */}
        <nav
          className={styles.filters}
          aria-label="レアリティの絞り込み"
        >
          {FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              aria-pressed={filter === item}
              className={`${styles.filterButton} ${
                filter === item
                  ? styles.filterActive
                  : ""
              }`}
              style={
                filter === item && item !== "ALL"
                  ? {
                      backgroundColor:
                        RARITY_COLORS[item],
                    }
                  : undefined
              }
            >
              {item}
            </button>
          ))}
        </nav>

        {/* モンスターカード一覧 */}
        <section
          className={styles.monsterGrid}
          aria-label="モンスター一覧"
        >

          {filteredMonsters.map((monster) => (
            <button
              key={monster.id}
              type="button"
              onClick={() => openDetail(monster)}
              className={styles.monsterCard}
            >

              <div className={styles.cardHeader}>

                <span className={styles.monsterNumber}>
                  No.
                  {String(monster.id).padStart(2, "0")}
                </span>

                <span
                  className={styles.rarityBadge}
                  style={{
                    backgroundColor:
                      RARITY_COLORS[monster.rarity],
                  }}
                >
                  {monster.rarity}
                </span>

              </div>

              <div
                className={styles.imageFrame}
                style={{
                  backgroundColor:
                    `${RARITY_COLORS[monster.rarity]}55`,
                }}
              >

                <Image
                  src={monster.image}
                  alt={monster.name}
                  width={240}
                  height={240}
                  unoptimized
                  className={styles.monsterImage}
                />

              </div>

              <p className={styles.monsterName}>
                {monster.name}
              </p>

              <span className={styles.zodiacLabel}>
                {monster.zodiac}
              </span>

            </button>
          ))}

        </section>

        <p className={styles.note}>
          モンスターをタップすると、
          ステータスや固有カードを確認できます。
        </p>

      </div>

      {/* 共通下部ナビゲーション */}
      <BottomNav active="/monster" />

    </main>
  );
}
