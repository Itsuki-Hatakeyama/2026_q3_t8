import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/ScreenPlaceholder";

// API: PUT /api/profile
// ロジック: @/lib/game/measurement（validateTargetWindow, effectiveFromForNewWindow）
export const metadata: Metadata = { title: "プロフィール" };

export default function ProfilePage() {
  return (
    <ScreenPlaceholder
      title="プロフィール"
      items={[
        "目標時間帯の設定（最低5時間。変更は翌週から反映）",
        "現在のランク",
      ]}
      links={[{ href: "/home", label: "ホームへ" }]}
    />
  );
}
