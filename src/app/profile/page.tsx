
import type { Metadata } from "next";
import { ProfileEditor } from "@/components/ProfileEditor";
import { LogoutButton } from "@/components/LogoutButton";

export const metadata: Metadata = {
  title: "プロフィール",
};

export default function ProfilePage() {
  return (
    <>
      <ProfileEditor />

      <div className="mx-auto flex max-w-md justify-center px-6 pb-28">
        <LogoutButton />
      </div>
    </>
  );
}
