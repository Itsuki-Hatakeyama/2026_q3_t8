"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export function SigninForm() {
  const router = useRouter();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // TODO: POST /api/auth/signin を呼ぶ。認証方式が決まるまでは判定せずに home へ移動する。
    router.push("/home");
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
      <label className="block">
        <span className="text-sm">ユーザーID</span>
        <input
          name="userId"
          type="text"
          required
          autoComplete="username"
          className="mt-1 w-full rounded-lg border border-foreground/20 bg-transparent px-3 py-2"
        />
      </label>

      <label className="block">
        <span className="text-sm">パスワード</span>
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="mt-1 w-full rounded-lg border border-foreground/20 bg-transparent px-3 py-2"
        />
      </label>

      <button
        type="submit"
        className="w-full rounded-lg border border-foreground/20 px-4 py-2 hover:bg-foreground/5"
      >
        ログイン
      </button>

      <p className="text-sm">
        <Link href="/signup" className="underline">
          新規登録はこちら
        </Link>
      </p>
    </form>
  );
}
