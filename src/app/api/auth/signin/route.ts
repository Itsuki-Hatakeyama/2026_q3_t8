import { startSession, verifyPassword } from "@/lib/auth";
import {
  validateSignin,
  type ApiError,
  type SigninField,
} from "@/lib/authValidation";
import { prisma } from "@/lib/db";

/**
 * POST /api/auth/signin — ログイン
 *
 * 受け取る JSON: { email, password }
 * 成功したら cookie にログイン状態を保存して 200
 * 失敗したら { error, fields? }
 */

function errorResponse(body: ApiError<SigninField>, status: number): Response {
  return Response.json(body, { status });
}

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const raw = (typeof body === "object" && body !== null ? body : {}) as Record<
    string,
    unknown
  >;
  const email = typeof raw.email === "string" ? raw.email.trim() : "";
  const password = typeof raw.password === "string" ? raw.password : "";

  const fields = validateSignin({ email, password });
  if (Object.keys(fields).length > 0) {
    return errorResponse({ error: "入力内容を確認してください", fields }, 400);
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    // どちらが違うかは教えない（登録済みのメールアドレスを探られないように）
    return errorResponse(
      {
        error: "メールアドレスかパスワードが違います。もう一度確かめてください",
      },
      401,
    );
  }

  await startSession(user.id);
  return Response.json({ ok: true });
}
