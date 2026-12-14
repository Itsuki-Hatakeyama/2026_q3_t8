"use client";

import { useId, type InputHTMLAttributes } from "react";

type Props = {
  label: string;
  /** その欄のエラーメッセージ。無ければ通常の表示 */
  error?: string;
  /** エラーが無いときに出す補足 */
  hint?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "aria-invalid">;

/** 新規登録・ログイン画面の入力欄（ラベル・入力・エラー表示） */
export function AuthField({ label, error, hint, ...inputProps }: Props) {
  const messageId = useId();
  const message = error ?? hint;

  return (
    <label className="auth-field">
      <span>{label}</span>
      <input
        {...inputProps}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
      />
      {error ? (
        <span id={messageId} className="auth-field-error">
          <span aria-hidden="true" className="auth-field-error-icon">
            !
          </span>
          {error}
        </span>
      ) : (
        hint && (
          <span id={messageId} className="auth-field-hint">
            {hint}
          </span>
        )
      )}
    </label>
  );
}

/** フォーム全体のエラー（通信エラー、ログイン失敗など） */
export function AuthAlert({ message }: { message: string }) {
  return (
    <div role="alert" className="auth-alert">
      <span aria-hidden="true" className="auth-alert-icon">
        !
      </span>
      <p>{message}</p>
    </div>
  );
}
