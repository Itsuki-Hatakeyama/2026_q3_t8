import { hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { RANK_LABELS, INITIAL_RANK } from "@/lib/game/rank";
import { timeToMinute, validateTargetWindow } from "@/lib/game/measurement";

/**
 * POST /api/auth/signup — 新規登録
 *
 * 受け取る JSON:
 *   { email, username, password, targetStartTime: "HH:MM", targetEndTime: "HH:MM" }
 * 成功したら 201。ログイン状態にはしない（画面はこのあとログイン画面へ移る）
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TIME_PATTERN = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const MIN_PASSWORD_LENGTH = 8;

function badRequest(message: string): Response {
  return Response.json({ error: message }, { status: 400 });
}

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  if (typeof body !== "object" || body === null) {
    return badRequest("入力が正しくありません");
  }
  const input = body as Record<string, unknown>;
  const email = typeof input.email === "string" ? input.email.trim() : "";
  const username =
    typeof input.username === "string" ? input.username.trim() : "";
  const password = typeof input.password === "string" ? input.password : "";
  const targetStartTime =
    typeof input.targetStartTime === "string" ? input.targetStartTime : "";
  const targetEndTime =
    typeof input.targetEndTime === "string" ? input.targetEndTime : "";

  if (!EMAIL_PATTERN.test(email)) {
    return badRequest("メールアドレスが正しくありません");
  }
  if (!username) return badRequest("ニックネームを入力してください");
  if (password.length < MIN_PASSWORD_LENGTH) {
    return badRequest(
      `パスワードは${MIN_PASSWORD_LENGTH}文字以上にしてください`,
    );
  }
  if (
    !TIME_PATTERN.test(targetStartTime) ||
    !TIME_PATTERN.test(targetEndTime)
  ) {
    return badRequest("目標時間帯の時刻が正しくありません");
  }
  const windowCheck = validateTargetWindow({
    startMinute: timeToMinute(targetStartTime),
    endMinute: timeToMinute(targetEndTime),
  });
  if (!windowCheck.ok) return badRequest(windowCheck.message);

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return Response.json(
      { error: "このメールアドレスは登録済みです" },
      { status: 409 },
    );
  }

  await prisma.user.create({
    data: {
      email,
      username,
      passwordHash: await hashPassword(password),
      currentRank: RANK_LABELS[INITIAL_RANK],
      rankWins: 0,
      targetStartTime,
      targetEndTime,
    },
  });

  return Response.json({ ok: true }, { status: 201 });
}
