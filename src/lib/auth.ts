/**
 * 認証まわり（簡易版）
 *
 * - パスワードは scrypt でハッシュ化して users.password_hash に保存する
 * - ログイン状態は「ユーザーID + 署名」を入れた cookie で持つ
 *   （DB にセッションのテーブルは作らない。署名で改ざんを防ぐ）
 * - 署名の鍵は環境変数 AUTH_SECRET。開発中は未設定でも仮の鍵で動く
 *
 * サーバー側のコード（API・サーバーコンポーネント）からだけ import すること
 */
import {
  createHmac,
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";

const scrypt = promisify(scryptCallback) as (
  password: string,
  salt: Buffer,
  keylen: number,
) => Promise<Buffer>;

const SESSION_COOKIE = "session";
const SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60; // 30日
const KEY_LENGTH = 64;

function getSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET が設定されていません");
  }
  return "dev-only-insecure-secret";
}

// ===== パスワード =====

/** パスワード → "salt:hash"（どちらも16進数） */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, KEY_LENGTH);
  return `${salt.toString("hex")}:${hash.toString("hex")}`;
}

export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  const [saltHex, hashHex] = stored.split(":");
  if (!saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = await scrypt(
    password,
    Buffer.from(saltHex, "hex"),
    KEY_LENGTH,
  );
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

// ===== ログイン状態（cookie） =====

function sign(value: string): string {
  return createHmac("sha256", getSecret()).update(value).digest("base64url");
}

/** ログイン状態にする（Route Handler / Server Function からだけ呼べる） */
export async function startSession(userId: number): Promise<void> {
  const value = String(userId);
  (await cookies()).set(SESSION_COOKIE, `${value}.${sign(value)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

/** ログアウトする（Route Handler / Server Function からだけ呼べる） */
export async function endSession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}

/** ログイン中のユーザーID。未ログイン・cookie が改ざんされていたら null */
export async function getCurrentUserId(): Promise<number | null> {
  const raw = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!raw) return null;

  const [value, signature] = raw.split(".");
  if (!value || !signature) return null;

  const expected = Buffer.from(sign(value));
  const actual = Buffer.from(signature);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return null;
  }

  const userId = Number(value);
  return Number.isInteger(userId) && userId > 0 ? userId : null;
}
