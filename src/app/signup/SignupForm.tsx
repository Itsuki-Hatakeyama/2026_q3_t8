"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

// 完了メッセージを見せてからログイン画面へ移動するまでの時間（ミリ秒）である。
const REDIRECT_DELAY_MS = 2000;

export function SignupForm() {
  const router = useRouter();
  const [done, setDone] = useState(false);

  // 登録完了になったら、少し待ってからログイン画面へ移動する。
  useEffect(() => {
    if (!done) return;
    const timer = setTimeout(() => router.push("/signin"), REDIRECT_DELAY_MS);
    return () => clearTimeout(timer);
  }, [done, router]);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // TODO: POST /api/auth/signup を呼ぶ。認証方式が決まるまでは何も保存しない。
    setDone(true);
  }

  if (done) {
    return (
      <div
        role="status"
        className="mt-6 rounded-lg border border-foreground/20 p-4"
      >
        <p className="font-bold">登録が完了しました。</p>
        <p className="mt-1 text-sm text-foreground/60">
          まもなくログイン画面へ移動します。
        </p>
        <Link href="/signin" className="mt-3 inline-block underline">
          今すぐログインへ
        </Link>
      </div>
    );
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
        <span className="text-sm">ニックネーム</span>
        <input
          name="name"
          type="text"
          required
          className="mt-1 w-full rounded-lg border border-foreground/20 bg-transparent px-3 py-2"
        />
      </label>

      <label className="block">
        <span className="text-sm">パスワード</span>
        <input
          name="password"
          type="password"
          required
          autoComplete="new-password"
          className="mt-1 w-full rounded-lg border border-foreground/20 bg-transparent px-3 py-2"
        />
      </label>

      <button
        type="submit"
        className="w-full rounded-lg border border-foreground/20 px-4 py-2 hover:bg-foreground/5"
      >
        登録する
      </button>

      <p className="text-sm">
        <Link href="/signin" className="underline">
          ログインはこちら
        </Link>
      </p>
    </form>
  );
}
