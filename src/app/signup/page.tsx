import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/ScreenPlaceholder";

// API: POST /api/auth/signup
export const metadata: Metadata = { title: "新規登録" };

export default function SignupPage() {
  return (
    <ScreenPlaceholder
      title="新規登録"
      items={[
        "新規登録フォーム",
        "登録後はプロフィール（目標時間帯の設定）へ進む",
      ]}
      links={[{ href: "/signin", label: "ログインはこちら" }]}
    />
  );
}
