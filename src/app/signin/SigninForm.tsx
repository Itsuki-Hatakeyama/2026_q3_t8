"use client";

import { useRouter } from "next/navigation";

export function SigninForm() {
  const router = useRouter();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    // TODO: POST /api/auth/signin を呼ぶ。
    // 認証方式が決まるまでは判定せずに home へ移動する。
    router.push("/home");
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

      <button
        type="submit"
        className="title-button title-button--primary auth-submit"
      >
        ログイン
      </button>

    </form>
  );
}
