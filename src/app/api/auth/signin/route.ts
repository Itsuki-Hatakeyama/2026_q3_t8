import { startSession, verifyPassword } from "@/lib/auth";
import { prisma } from "@/lib/db";

/**
 * POST /api/auth/signin — ログイン
 *
 * 受け取る JSON: { email, password }
 * 成功したら cookie にログイン状態を保存して 200
 */
export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const input = (
    typeof body === "object" && body !== null ? body : {}
  ) as Record<string, unknown>;
  const email = typeof input.email === "string" ? input.email.trim() : "";
  const password = typeof input.password === "string" ? input.password : "";

  const user = email
    ? await prisma.user.findUnique({ where: { email } })
    : null;
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return Response.json(
      { error: "メールアドレスかパスワードが違います" },
      { status: 401 },
    );
  }

  await startSession(user.id);
  return Response.json({ ok: true });
}
