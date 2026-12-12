import type { Metadata } from "next";
import Link from "next/link";
import { BottomNav } from "@/components/BottomNav";
import styles from "../monsters.module.css";

export const metadata: Metadata = {
  title: "図鑑",
};

export default function CollectionPage() {
  return (
    <main className={styles.screen}>
      <div className={styles.content}>
        <h1 className={styles.heading}>図鑑</h1>

        <p className={styles.placeholder}>
          図鑑画面は準備中です。
        </p>

        <Link
          href="/monsters"
          className={styles.backLink}
        >
          モンスターへ戻る
        </Link>
      </div>

      <BottomNav active="/monsters" />
    </main>
  );
}
