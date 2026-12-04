import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/ScreenPlaceholder";

// API: POST /api/auth/signin
export const metadata: Metadata = { title: "ログイン" };

export default function SigninPage() {
  return (
    <ScreenPlaceholder
      title="ログイン"
      items={[
        "ログインフォーム",
        "ログイン後はプロフィール（目標時間帯の設定）→ home へ進む",
      ]}
      links={[{ href: "/signup", label: "新規登録はこちら" }]}
    />
  );
}
