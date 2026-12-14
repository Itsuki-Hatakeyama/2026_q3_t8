import { getCurrentUserId } from "@/lib/auth";
import {
  validateProfile,
  type ApiError,
  type ProfileField,
} from "@/lib/authValidation";
import { prisma } from "@/lib/db";

/**
 * PUT /api/profile — ニックネームと目標時間帯の設定（要件 3.2）
 *
 * 変更は即時反映する（users.target_start_time / target_end_time を直接更新）
 */
export async function PUT(request: Request) {
  const userId = await getCurrentUserId();
  if (userId === null) {
    return Response.json(
      { error: "ログインが必要です。ログインし直してください" } satisfies ApiError<ProfileField>,
      { status: 401 },
    );
  }

  const body: unknown = await request.json().catch(() => null);
  const raw = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  const input = {
    username: typeof raw.username === "string" ? raw.username.trim() : "",
    targetStartTime: typeof raw.targetStartTime === "string" ? raw.targetStartTime : "",
    targetEndTime: typeof raw.targetEndTime === "string" ? raw.targetEndTime : "",
  };

  const fields = validateProfile(input);
  if (Object.keys(fields).length > 0) {
    return Response.json(
      { error: "入力内容を確認してください", fields } satisfies ApiError<ProfileField>,
      { status: 400 },
    );
  }

  const result = await prisma.user.updateMany({
    where: { id: userId },
    data: input,
  });
  if (result.count === 0) {
    return Response.json(
      { error: "ユーザーが見つかりません。ログインし直してください" } satisfies ApiError<ProfileField>,
      { status: 401 },
    );
  }

  return Response.json({ ok: true, ...input });
}
