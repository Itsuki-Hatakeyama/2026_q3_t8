import type { Metadata } from "next";
import { SigninForm } from "./SigninForm";

// API: POST /api/auth/signin
export const metadata: Metadata = { title: "ログイン" };

export default function SigninPage() {
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 py-10">
      <h1 className="text-2xl font-bold">ログイン</h1>
      <SigninForm />
    </main>
  );
}
