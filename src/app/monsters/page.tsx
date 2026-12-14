
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BottomNav } from "@/components/BottomNav";

import styles from "./monsters.module.css";

export const metadata: Metadata = {
  title: "モンスター",
};

export default function MonstersPage() {
  return (
    <main className={styles.screen}>

      <div className={styles.content}>

        {/* ヘッダー */}
        <header className={styles.header}>
          <h1 className={styles.heading}>
            モンスター
          </h1>
        </header>

        {/* キャラクター */}
        <section className={styles.monsterArea}>

          <span
            className={`${styles.sparkle} ${styles.sparkleLeft}`}
            aria-hidden="true"
          >
            ✦
          </span>

          <span
            className={`${styles.sparkle} ${styles.sparkleRight}`}
            aria-hidden="true"
          >
            ✦
          </span>

          <div className={styles.monsterGroup}>

            {/* ドクニョロ */}
            <Image
              src="/characters/巳_ドクニョロ.png"
              alt="ドクニョロ"
              width={1000}
              height={800}
              unoptimized
              className={`${styles.sideMonster} ${styles.leftMonster}`}
            />

            {/* モコネム */}
            <Image
              src="/characters/未_モコネム.png"
              alt="モコネム"
              width={1000}
              height={800}
              unoptimized
              priority
              className={styles.mainMonster}
            />

            {/* モウシンボア */}
            <Image
              src="/characters/亥_モウシンボア.png"
              alt="モウシンボア"
              width={1000}
              height={800}
              unoptimized
              className={`${styles.sideMonster} ${styles.rightMonster}`}
            />

          </div>

          <p className={styles.message}>
            モンスターと一緒に成長しよう！
          </p>

        </section>

        {/* 育成・図鑑メニュー */}
        <nav
          className={styles.menu}
          aria-label="モンスターメニュー"
        >

          {/* 育成ボタン */}
          <Link
            href="/monsters/training"
            className={`${styles.menuButton} ${styles.trainingButton}`}
          >

            <span
              className={styles.menuIcon}
              aria-hidden="true"
            >
              🌱
            </span>

            <div className={styles.menuText}>
              <p className={styles.menuTitle}>
                育成
              </p>

              <p className={styles.menuDescription}>
                モンスターを強くしよう！
              </p>
            </div>

            <span
              className={styles.arrow}
              aria-hidden="true"
            >
              ›
            </span>

          </Link>

          {/* 図鑑ボタン */}
          <Link
            href="/monsters/collection"
            className={`${styles.menuButton} ${styles.collectionButton}`}
          >

            <span
              className={styles.menuIcon}
              aria-hidden="true"
            >
              📖
            </span>

            <div className={styles.menuText}>
              <p className={styles.menuTitle}>
                図鑑
              </p>

              <p className={styles.menuDescription}>
                モンスターをコレクション！
              </p>
            </div>

            <span
              className={styles.arrow}
              aria-hidden="true"
            >
              ›
            </span>

          </Link>

        </nav>

      </div>

      {/* 共通下部ナビゲーション */}
      <BottomNav active="/monsters" />

    </main>
  );
}
