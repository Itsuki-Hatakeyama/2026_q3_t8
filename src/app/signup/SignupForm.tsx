"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AuthAlert, AuthField } from "@/components/AuthField";
import { TargetWindowPicker } from "@/components/TargetWindowPicker";
import {
  MIN_PASSWORD_LENGTH,
  validateSignup,
  type ApiError,
  type FieldErrors,
  type SignupField,
  type SignupInput,
} from "@/lib/authValidation";

const REDIRECT_DELAY_MS = 2000;

/** エラーのとき、最初にカーソルを移す欄の順番 */
const FIELD_ORDER: SignupField[] = [
  "email",
  "username",
  "password",
  "targetStartTime",
  "targetEndTime",
];

function readInput(form: HTMLFormElement): SignupInput {
  const data = new FormData(form);
  const get = (key: string) => String(data.get(key) ?? "");
  return {
    email: get("email").trim(),
    username: get("username").trim(),
    password: get("password"),
    targetStartTime: get("targetStartTime"),
    targetEndTime: get("targetEndTime"),
  };
}

export function SignupForm() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [done, setDone] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<SignupField>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!done) return;

    const timer = setTimeout(
      () => router.push("/signin"),
      REDIRECT_DELAY_MS
    );

    return () => clearTimeout(timer);
  }, [done, router]);

  /** エラーを表示し、最初のエラーの欄にカーソルを移す */
  function showFieldErrors(errors: FieldErrors<SignupField>) {
    setFieldErrors(errors);
    const first = FIELD_ORDER.find((field) => errors[field]);
    if (first) {
      formRef.current
        ?.querySelector<HTMLInputElement>(`[name="${first}"]`)
        ?.focus();
    }
  }

  /** 入力し直したら、その欄のエラーを消す */
  function clearFieldError(e: React.FormEvent<HTMLFormElement>) {
    const name = (e.target as HTMLInputElement).name;
    const fields: SignupField[] =
      name === "targetStartTime" || name.endsWith("-hours")
        ? ["targetStartTime", "targetEndTime"]
        : [name as SignupField];
    if (!fields.some((field) => fieldErrors[field])) return;
    setFieldErrors((prev) => {
      const next = { ...prev };
      for (const field of fields) delete next[field];
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);

    const input = readInput(e.currentTarget);
    const errors = validateSignup(input);
    if (Object.keys(errors).length > 0) {
      showFieldErrors(errors);
      return;
    }
    setFieldErrors({});

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok) {
        const data = (await res
          .json()
          .catch(() => null)) as ApiError<SignupField> | null;
        if (data?.fields && Object.keys(data.fields).length > 0) {
          showFieldErrors(data.fields);
        } else {
          setFormError(
            data?.error ??
              "登録できませんでした。時間をおいてもう一度お試しください",
          );
        }
        return;
      }
      setDone(true);
    } catch {
      setFormError(
        "通信できませんでした。電波の良いところでもう一度お試しください",
      );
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
          label="ニックネーム"
          name="username"
          type="text"
          autoComplete="nickname"
          placeholder="ニックネームを入力"
          error={fieldErrors.username}
        />

        <AuthField
          label="パスワード"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder={`${MIN_PASSWORD_LENGTH}文字以上で入力`}
          hint={`${MIN_PASSWORD_LENGTH}文字以上`}
          error={fieldErrors.password}
        />

        <TargetWindowPicker
          error={fieldErrors.targetStartTime ?? fieldErrors.targetEndTime}
        />

      </div>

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
