"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { AuthAlert, AuthField } from "@/components/AuthField";
import {
  validateSignin,
  type ApiError,
  type FieldErrors,
  type SigninField,
} from "@/lib/authValidation";

export function SigninForm() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<SigninField>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  /** エラーを表示し、最初のエラーの欄にカーソルを移す */
  function showFieldErrors(errors: FieldErrors<SigninField>) {
    setFieldErrors(errors);
    const first = (["email", "password"] as const).find((f) => errors[f]);
    if (first) {
      formRef.current
        ?.querySelector<HTMLInputElement>(`[name="${first}"]`)
        ?.focus();
    }
  }

  /** 入力し直したら、その欄のエラーを消す */
  function clearFieldError(e: React.FormEvent<HTMLFormElement>) {
    const name = (e.target as HTMLInputElement).name as SigninField;
    if (!fieldErrors[name]) return;
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);

    const data = new FormData(e.currentTarget);
    const input = {
      email: String(data.get("email") ?? "").trim(),
      password: String(data.get("password") ?? ""),
    };
    const errors = validateSignin(input);
    if (Object.keys(errors).length > 0) {
      showFieldErrors(errors);
      return;
    }
    setFieldErrors({});

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok) {
        const body = (await res
          .json()
          .catch(() => null)) as ApiError<SigninField> | null;
        if (body?.fields && Object.keys(body.fields).length > 0) {
          showFieldErrors(body.fields);
        } else {
          setFormError(
            body?.error ??
              "ログインできませんでした。時間をおいてもう一度お試しください",
          );
        }
        return;
      }
      router.push("/home");
    } catch {
      setFormError(
        "通信できませんでした。電波の良いところでもう一度お試しください",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={handleSubmit}
      onInput={clearFieldError}
    >

      {formError && <AuthAlert message={formError} />}

      <div className="auth-fields">

        <AuthField
          label="メールアドレス"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="メールアドレスを入力"
          error={fieldErrors.email}
        />

        <AuthField
          label="パスワード"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="パスワードを入力"
          error={fieldErrors.password}
        />

      </div>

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
