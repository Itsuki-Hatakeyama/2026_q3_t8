import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/ScreenPlaceholder";

// API: POST /api/measurements/start, POST /api/measurements/end
// ロジック: @/lib/game/measurement（findSessionForStart, judgeMeasurement）
export const metadata: Metadata = { title: "計測" };

export default function MeasurePage() {
  return (
    <ScreenPlaceholder
      title="計測"
      items={[
        "開始ボタン（開始時刻から15分以内に押す）",
        "終了ボタン（終了時刻を過ぎてから押す）",
        "残り時間",
        "結果（達成・失敗）",
      ]}
      links={[{ href: "/home", label: "ホームへ" }]}
    />
  );
}
