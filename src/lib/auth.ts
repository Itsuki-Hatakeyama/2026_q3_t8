
import {
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "dopagaki_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error(
      "SESSION_SECRETが設定されていないか、短すぎます。",
    );
  }

  return secret;
}

/**
 * パスワードをハッシュ化する
 */
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");

  return `scrypt$${salt}$${hash}`;
}

/**
 * パスワードを照合する
 */
export function verifyPassword(
  password: string,
  storedHash: string,
): boolean {
  try {
    const [algorithm, salt, expectedHash] = storedHash.split("$");

    if (
      algorithm !== "scrypt" ||
      !salt ||
      !expectedHash
    ) {
      return false;
    }

    const actualHash = scryptSync(
      password,
      salt,
      64,
    );

    const expectedBuffer = Buffer.from(
      expectedHash,
      "hex",
    );

    if (actualHash.length !== expectedBuffer.length) {
      return false;
    }

    return timingSafeEqual(
      actualHash,
      expectedBuffer,
    );
  } catch {
    return false;
  }
}

/**
 * ログインセッションのトークンを作成する
 */
export function createSessionToken(userId: number): string {
  const expiresAt =
    Math.floor(Date.now() / 1000) +
    SESSION_DURATION_SECONDS;

  const payload = `${userId}.${expiresAt}`;

  const signature = createHmac(
    "sha256",
    getSessionSecret(),
  )
    .update(payload)
    .digest("hex");

  return `${payload}.${signature}`;
}

/**
 * セッショントークンを検証する
 */
function verifySessionToken(
  token: string,
): number | null {
  try {
    const parts = token.split(".");

    if (parts.length !== 3) {
      return null;
    }

    const [userIdText, expiresText, signature] = parts;

    const userId = Number(userIdText);
    const expiresAt = Number(expiresText);

    if (
      !Number.isSafeInteger(userId) ||
      userId <= 0 ||
      !Number.isSafeInteger(expiresAt) ||
      expiresAt <= Math.floor(Date.now() / 1000)
    ) {
      return null;
    }

    const payload = `${userId}.${expiresAt}`;

    const expectedSignature = createHmac(
      "sha256",
      getSessionSecret(),
    )
      .update(payload)
      .digest("hex");

    const actual = Buffer.from(signature, "hex");
    const expected = Buffer.from(
      expectedSignature,
      "hex",
    );

    if (
      actual.length !== expected.length ||
      !timingSafeEqual(actual, expected)
    ) {
      return null;
    }

    return userId;
  } catch {
    return null;
  }
}

/**
 * ログイン中のユーザーIDを取得する
 * 未ログインの場合はnull
 */
export async function getCurrentUserId(): Promise<number | null> {
  try {
    const cookieStore = await cookies();

    const token = cookieStore.get(
      SESSION_COOKIE_NAME,
    )?.value;

    if (!token) {
      return null;
    }

    return verifySessionToken(token);
  } catch {
    return null;
  }
}

/**
 * セッションCookieの有効期間
 */
export const SESSION_MAX_AGE =
  SESSION_DURATION_SECONDS;
