import Link from "next/link";
import styles from "./BottomNav.module.css";

const MENU = [
  { label: "ホーム", icon: "⌂", href: "/home" },
  { label: "バトル", icon: "⚔", href: "/battle" },
  { label: "ガチャ", icon: "🎁", href: "/gacha" },
  { label: "モンスター", icon: "🐉", href: "/monsters" },
  { label: "プロフィール", icon: "👤", href: "/profile" },
];

type BottomNavProps = {
  active?: string;
};

export function BottomNav({ active }: BottomNavProps) {
  return (
    <nav
      className={styles.bottomNav}
      aria-label="メインメニュー"
    >
      {MENU.map((item) => {
        const isActive = item.href === active;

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
              aria-current={isActive ? "page" : undefined}
              className={`${styles.navItem} ${
                isActive ? styles.navActive : ""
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
  );
}
