import type { Metadata } from "next";
import Link from "next/link";
import { BottomNav } from "@/components/BottomNav";
import styles from "../monsters.module.css";

export const metadata: Metadata = {
  title: "育成",
};

export default function TrainingPage() {
  return (
    <main className={styles.screen}>
      <div className={styles.content}>
        <h1 className={styles.heading}>育成</h1>

        <p className={styles.placeholder}>
          育成画面は準備中です。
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
