/**
 * 新規登録・ログインの入力チェック
 * 画面（送信前のチェック）と API（サーバー側のチェック）で同じルールを使う
 */
import { timeToMinute, validateTargetWindow } from "@/lib/game/measurement";

export const MIN_PASSWORD_LENGTH = 8;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TIME_PATTERN = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

export type SignupField =
  "email" | "username" | "password" | "targetStartTime" | "targetEndTime";

export type SignupInput = Record<SignupField, string>;

/** 項目ごとのエラーメッセージ（問題のない項目は入らない） */
export type FieldErrors<F extends string> = Partial<Record<F, string>>;

export function validateSignup(input: SignupInput): FieldErrors<SignupField> {
  const errors: FieldErrors<SignupField> = {};

  if (!input.email) {
    errors.email = "メールアドレスを入力してください";
  } else if (!EMAIL_PATTERN.test(input.email)) {
    errors.email =
      "メールアドレスの形が正しくありません（例: name@example.com）";
  }

  if (!input.username) {
    errors.username = "ニックネームを入力してください";
  }

  if (!input.password) {
    errors.password = "パスワードを入力してください";
  } else if (input.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `パスワードは${MIN_PASSWORD_LENGTH}文字以上にしてください（いま${input.password.length}文字）`;
  }

  const startOk = TIME_PATTERN.test(input.targetStartTime);
  const endOk = TIME_PATTERN.test(input.targetEndTime);
  if (!startOk) errors.targetStartTime = "開始時刻を選んでください";
  if (!endOk) errors.targetEndTime = "終了時刻を選んでください";
  if (startOk && endOk) {
    const result = validateTargetWindow({
      startMinute: timeToMinute(input.targetStartTime),
      endMinute: timeToMinute(input.targetEndTime),
    });
    if (!result.ok) errors.targetEndTime = result.message;
  }

  return errors;
}

export type SigninField = "email" | "password";

export function validateSignin(
  input: Record<SigninField, string>,
): FieldErrors<SigninField> {
  const errors: FieldErrors<SigninField> = {};
  if (!input.email) errors.email = "メールアドレスを入力してください";
  if (!input.password) errors.password = "パスワードを入力してください";
  return errors;
}

/** API が返すエラーの形 */
export type ApiError<F extends string> = {
  error: string;
  /** 入力欄ごとのエラー。特定の欄に結びつかないエラーなら無い */
  fields?: FieldErrors<F>;
};

export type ProfileField = "username" | "targetStartTime" | "targetEndTime";

/** プロフィール（ニックネーム・目標時間帯）の入力チェック */
export function validateProfile(
  input: Record<ProfileField, string>,
): FieldErrors<ProfileField> {
  const all = validateSignup({
    ...input,
    email: "a@a.aa",
    password: "x".repeat(MIN_PASSWORD_LENGTH),
  });
  const errors: FieldErrors<ProfileField> = {};
  if (all.username) errors.username = all.username;
  if (all.targetStartTime) errors.targetStartTime = all.targetStartTime;
  if (all.targetEndTime) errors.targetEndTime = all.targetEndTime;
  return errors;
}
