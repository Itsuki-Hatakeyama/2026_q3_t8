import { hashPassword } from "@/lib/auth";
import {
  validateSignup,
  type ApiError,
  type SignupField,
  type SignupInput,
} from "@/lib/authValidation";
import { prisma } from "@/lib/db";
import { INITIAL_RANK, RANK_LABELS } from "@/lib/game/rank";

/**
 * POST /api/auth/signup — 新規登録
 *
 * 受け取る JSON:
 *   { email, username, password, targetStartTime: "HH:MM", targetEndTime: "HH:MM" }
 * 成功したら 201。ログイン状態にはしない（画面はこのあとログイン画面へ移る）
 * 失敗したら { error, fields? }（fields は入力欄ごとのメッセージ）
 */

function errorResponse(body: ApiError<SignupField>, status: number): Response {
  return Response.json(body, { status });
}

function readString(input: Record<string, unknown>, key: string): string {
  const value = input[key];
  return typeof value === "string" ? value : "";
}

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  if (typeof body !== "object" || body === null) {
    return errorResponse({ error: "入力が正しくありません" }, 400);
  }
  const raw = body as Record<string, unknown>;
  const input: SignupInput = {
    email: readString(raw, "email").trim(),
    username: readString(raw, "username").trim(),
    password: readString(raw, "password"),
    targetStartTime: readString(raw, "targetStartTime"),
    targetEndTime: readString(raw, "targetEndTime"),
  };

  const fields = validateSignup(input);
  if (Object.keys(fields).length > 0) {
    return errorResponse({ error: "入力内容を確認してください", fields }, 400);
  }

  const existing = await prisma.user.findUnique({
    where: { email: input.email },
  });
  if (existing) {
    return errorResponse(
      {
        error: "このメールアドレスは登録済みです",
        fields: {
          email:
            "このメールアドレスは登録済みです。ログイン画面からログインしてください",
        },
      },
      409,
    );
  }

  await prisma.user.create({
    data: {
      email: input.email,
      username: input.username,
      passwordHash: await hashPassword(input.password),
      currentRank: RANK_LABELS[INITIAL_RANK],
      rankWins: 0,
      targetStartTime: input.targetStartTime,
      targetEndTime: input.targetEndTime,
    },
  });

  return Response.json({ ok: true }, { status: 201 });
}
