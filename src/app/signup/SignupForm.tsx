
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function SignupForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const formData = new FormData(e.currentTarget);

    const data = {
      username: String(formData.get("username") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
      password: String(formData.get("password") ?? ""),
      targetStartTime: String(formData.get("targetStartTime") ?? ""),
      targetEndTime: String(formData.get("targetEndTime") ?? ""),
    };

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error ?? "新規登録に失敗しました。");
        return;
      }

      router.push("/home");
      router.refresh();
    } catch {
      setError("通信に失敗しました。もう一度お試しください。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="auth-fields">
        <label className="auth-field">
          <span>ニックネーム</span>
          <input
            name="username"
            type="text"
            required
            maxLength={30}
            placeholder="ニックネームを入力"
          />
        </label>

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
          <span>パスワード（8文字以上）</span>
          <input
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            placeholder="パスワードを入力"
          />
        </label>

        <label className="auth-field">
          <span>就寝時刻</span>
          <input
            name="targetStartTime"
            type="time"
            defaultValue="22:00"
            required
          />
        </label>

        <label className="auth-field">
          <span>起床時刻</span>
          <input
            name="targetEndTime"
            type="time"
            defaultValue="07:00"
            required
          />
        </label>
      </div>

      {error && (
        <p className="auth-status" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="title-button title-button--primary auth-submit"
      >
        {loading ? "登録中..." : "登録する"}
      </button>

      <p className="auth-status">
        すでにアカウントをお持ちの方は
        <Link href="/signin">ログイン</Link>
      </p>
    </form>
  );
}
