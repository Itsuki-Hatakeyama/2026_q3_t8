import Link from "next/link";
import { BottomNav } from "@/components/BottomNav";
import styles from "./monsters.module.css";

type Props = {
  title: string;
  /** どんな機能になる予定か（1行） */
  summary: string;
};

/** MVP 後に実装する画面（要件 6章）に置く表示 */
export function ComingSoon({ title, summary }: Props) {
  return (
    <main className={styles.screen}>
      <div className={styles.content}>
        <h1 className={styles.heading}>{title}</h1>

        <div className={styles.placeholder}>
          <p className={styles.placeholderTitle}>あとで実装予定です</p>
          <p className={styles.placeholderText}>{summary}</p>
        </div>

        <Link href="/monsters" className={styles.backLink}>
          モンスターへ戻る
        </Link>
      </div>

      <BottomNav active="/monsters" />
    </main>
  );
}
