"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const REDIRECT_DELAY_MS = 2000;

export function SignupForm() {
  const router = useRouter();
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!done) return;

    const timer = setTimeout(
      () => router.push("/signin"),
      REDIRECT_DELAY_MS
    );

    return () => clearTimeout(timer);
  }, [done, router]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          username: form.get("name"),
          password: form.get("password"),
          targetStartTime: form.get("targetStartTime"),
          targetEndTime: form.get("targetEndTime"),
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        setError(data?.error ?? "登録できませんでした");
        return;
      }
      setDone(true);
    } catch {
      setError("通信に失敗しました");
    } finally {
      setSubmitting(false);
    }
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
          <span>メールアドレス</span>
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="メールアドレスを入力"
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
            minLength={8}
            placeholder="8文字以上で入力"
          />
        </label>

        <label className="auth-field">
          <span>スマホを触らない時間（開始）</span>
          <input name="targetStartTime" type="time" required />
        </label>

        <label className="auth-field">
          <span>スマホを触らない時間（終了）</span>
          <input name="targetEndTime" type="time" required />
        </label>

      </div>

      {error && (
        <p role="alert" className="auth-status">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="title-button title-button--primary auth-submit"
      >
        {submitting ? "登録中…" : "登録する"}
      </button>

    </form>
  );
}
