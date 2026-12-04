import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/ScreenPlaceholder";

// API: POST /api/battle
export const metadata: Metadata = { title: "対戦" };

export default function BattlePage() {
  return (
    <ScreenPlaceholder
      title="対戦"
      items={[
        "相手の決定（同じランクの他ユーザー。いなければNPC）",
        "結果（両者の合計ポイント、勝敗、勝利数、昇格）",
      ]}
      links={[{ href: "/home", label: "ホームへ" }]}
    />
  );
}
