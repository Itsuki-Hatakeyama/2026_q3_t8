"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function SigninForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          password: form.get("password"),
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        setError(data?.error ?? "ログインできませんでした");
        return;
      }
      router.push("/home");
    } catch {
      setError("通信に失敗しました");
    } finally {
      setSubmitting(false);
    }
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
          <span>パスワード</span>
          <input
            name="password"
            type="password"
            required
            autoComplete="current-password"
            placeholder="パスワードを入力"
          />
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
        {submitting ? "ログイン中…" : "ログイン"}
      </button>

    </form>
  );
}
