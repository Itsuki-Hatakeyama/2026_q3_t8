
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export function SigninForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "/api/auth/signin",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.error || "ログインに失敗しました。",
        );
        return;
      }

      router.push("/home");
      router.refresh();
    } catch {
      setError(
        "通信に失敗しました。もう一度お試しください。",
      );
    } finally {
      setLoading(false);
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
            value={email}
            onChange={(event) =>
              setEmail(event.target.value)
            }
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
            value={password}
            onChange={(event) =>
              setPassword(event.target.value)
            }
          />
        </label>
      </div>

      {error && (
        <p
          role="alert"
          className="auth-status"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="title-button title-button--primary auth-submit"
      >
        {loading ? "ログイン中..." : "ログイン"}
      </button>
    </form>
  );
}
