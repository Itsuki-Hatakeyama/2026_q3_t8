import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/ScreenPlaceholder";

// API: POST /api/gacha
// ロジック: @/lib/game/gacha（getGachaRates, canDrawGacha）
export const metadata: Metadata = { title: "ガチャ" };

export default function GachaPage() {
  return (
    <ScreenPlaceholder
      title="ガチャ"
      items={[
        "現在の排出率",
        "ガチャを引く（週1回・達成1日以上）",
        "結果（獲得キャラ）",
      ]}
      links={[
        { href: "/battle", label: "対戦へ" },
        { href: "/home", label: "ホームへ" },
      ]}
    />
  );
}
