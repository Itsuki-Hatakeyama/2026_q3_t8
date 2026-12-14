import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { MeasureSleepToggle } from "@/components/MeasureSleepToggle";
import { getCurrentUserId } from "@/lib/auth";
import { prisma } from "@/lib/db";
import styles from "./measure.module.css";

// API: POST /api/measurements/start, POST /api/measurements/end
// ロジック: @/lib/game/measurement（findSessionForStart, judgeMeasurement）
// 睡眠状態の画面切替は専用コンポーネントに分離し、このページのメタデータを維持する。
export const metadata: Metadata = { title: "計測" };

export default async function MeasurePage() {
  const userId = await getCurrentUserId();
  if (userId === null) redirect("/signin");

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) redirect("/signin");

  // 計測中に再読み込みしても、計測を続けられるようにする
  const inProgress = await prisma.focusLog.findFirst({
    where: { userId, status: "in_progress" },
    orderBy: { startedAt: "desc" },
  });

  return (
    <main className={styles.page}>
      <MeasureSleepToggle
        startTime={user.targetStartTime}
        endTime={user.targetEndTime}
        inProgressStartedAt={inProgress?.startedAt.toISOString() ?? null}
      />
    </main>
  );
}
