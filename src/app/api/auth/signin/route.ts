
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE,
  verifyPassword,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();

    if (
      typeof body !== "object" ||
      body === null
    ) {
      return NextResponse.json(
        { error: "入力内容が正しくありません。" },
        { status: 400 },
      );
    }

    const data = body as Record<string, unknown>;

    const email =
      typeof data.email === "string"
        ? data.email.trim().toLowerCase()
        : "";

    const password =
      typeof data.password === "string"
        ? data.password
        : "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "メールアドレスとパスワードを入力してください。" },
        { status: 400 },
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (
      !user ||
      !verifyPassword(password, user.passwordHash)
    ) {
      return NextResponse.json(
        { error: "メールアドレスまたはパスワードが違います。" },
        { status: 401 },
      );
    }

    const token = createSessionToken(user.id);

    const response = NextResponse.json({
      success: true,
      message: "ログインしました。",
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
    });

    response.cookies.set(
      SESSION_COOKIE_NAME,
      token,
      {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: SESSION_MAX_AGE,
      },
    );

    return response;
  } catch (error) {
    console.error("Signin error:", error);

    return NextResponse.json(
      { error: "ログイン処理に失敗しました。" },
      { status: 500 },
    );
  }
}
