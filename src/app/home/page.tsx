import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/ScreenPlaceholder";

// ロジック: @/lib/game/rank, measurement（countAchievedDays）, gacha（getGachaRates）, battle（totalPoint）
export const metadata: Metadata = { title: "ホーム" };

export default function HomePage() {
  return (
    <ScreenPlaceholder
      title="ホーム"
      items={[
        "現在のランクと次のランクまでの勝利数",
        "今週の達成日数",
        "現在の排出率",
        "所持キャラと合計ポイント",
      ]}
      links={[
        { href: "/measure", label: "計測" },
        { href: "/gacha", label: "ガチャ" },
        { href: "/profile", label: "プロフィール" },
      ]}
    />
  );
}
