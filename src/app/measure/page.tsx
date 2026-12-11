import type { Metadata } from "next";
import Link from "next/link";
import { MeasureSleepToggle } from "@/components/MeasureSleepToggle";

// API: POST /api/measurements/start, POST /api/measurements/end
// ロジック: @/lib/game/measurement（findSessionForStart, judgeMeasurement）
// 睡眠状態の画面切替は専用コンポーネントに分離し、このページのメタデータを維持する。
export const metadata: Metadata = { title: "計測" };

export default function MeasurePage() {
  return (
    <main>
      <MeasureSleepToggle />
      <Link href="/home">ホームへ</Link>
    </main>
  );
}
