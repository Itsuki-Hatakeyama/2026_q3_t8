import { endSession } from "@/lib/auth";

/**
 * POST /api/auth/signout — ログアウト
 */
export async function POST() {
  await endSession();
  return Response.json({ ok: true });
}
