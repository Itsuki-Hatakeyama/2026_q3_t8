import type { Metadata } from "next";
import { ProfileEditor } from "@/components/ProfileEditor";

export const metadata: Metadata = { title: "プロフィール" };

export default function ProfilePage() {
  return <ProfileEditor />;
}
