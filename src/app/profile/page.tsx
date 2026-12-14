import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ProfileEditor } from "@/components/ProfileEditor";
import { getCurrentUserId } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "プロフィール" };

export default async function ProfilePage() {
  const userId = await getCurrentUserId();
  if (userId === null) redirect("/signin");

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) redirect("/signin");

  return (
    <ProfileEditor
      initial={{
        username: user.username,
        startTime: user.targetStartTime,
        endTime: user.targetEndTime,
        rankLabel: user.currentRank,
      }}
    />
  );
}
