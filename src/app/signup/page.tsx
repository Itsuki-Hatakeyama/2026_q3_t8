import type { Metadata } from "next";
import { SignupForm } from "./SignupForm";

// API: POST /api/auth/signup
export const metadata: Metadata = { title: "新規登録" };

export default function SignupPage() {
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 py-10">
      <h1 className="text-2xl font-bold">新規登録</h1>
      <SignupForm />
    </main>
  );
}
