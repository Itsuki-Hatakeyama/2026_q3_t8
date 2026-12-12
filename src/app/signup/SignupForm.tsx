"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const REDIRECT_DELAY_MS = 2000;

export function SignupForm() {
  const router = useRouter();
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!done) return;

    const timer = setTimeout(
      () => router.push("/signin"),
      REDIRECT_DELAY_MS
    );

    return () => clearTimeout(timer);
  }, [done, router]);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    // TODO: POST /api/auth/signup を呼ぶ。
    // 認証方式が決まるまでは何も保存しない。
    setDone(true);
  }

  if (done) {
    return (
      <div role="status" className="mt-6 text-center">

        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full border-[3px] border-[#10283f] bg-[#c8edda] text-4xl font-black">
          ✓
        </div>

        <p className="text-xl font-black">
          登録が完了しました！
        </p>

        <p className="auth-status">
          まもなくログイン画面へ移動します。
        </p>

        <Link
          href="/signin"
          className="title-button title-button--primary auth-submit"
        >
          今すぐログインへ
        </Link>

      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>

      <div className="auth-fields">

        <label className="auth-field">
          <span>ユーザーID</span>
          <input
            name="userId"
            type="text"
            required
            autoComplete="username"
            placeholder="ユーザーIDを入力"
          />
        </label>

        <label className="auth-field">
          <span>ニックネーム</span>
          <input
            name="name"
            type="text"
            required
            placeholder="ニックネームを入力"
          />
        </label>

        <label className="auth-field">
          <span>パスワード</span>
          <input
            name="password"
            type="password"
            required
            autoComplete="new-password"
            placeholder="パスワードを入力"
          />
        </label>

      </div>

      <button
        type="submit"
        className="title-button title-button--primary auth-submit"
      >
        登録する
      </button>

    </form>
  );
}
