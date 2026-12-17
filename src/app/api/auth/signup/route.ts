
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  createSessionToken,
  hashPassword,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE,
} from "@/lib/auth";
import {
  timeToMinute,
  validateTargetWindow,
} from "@/lib/game/measurement";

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

    const username =
      typeof data.username === "string"
        ? data.username.trim()
        : "";

    const email =
      typeof data.email === "string"
        ? data.email.trim().toLowerCase()
        : "";

    const password =
      typeof data.password === "string"
        ? data.password
        : "";

    const targetStartTime =
      typeof data.targetStartTime === "string"
        ? data.targetStartTime
        : "";

    const targetEndTime =
      typeof data.targetEndTime === "string"
        ? data.targetEndTime
        : "";

    if (
      !username ||
      !email ||
      !password ||
      !targetStartTime ||
      !targetEndTime
    ) {
      return NextResponse.json(
        { error: "すべての項目を入力してください。" },
        { status: 400 },
      );
    }

    if (username.length > 30) {
      return NextResponse.json(
        { error: "ニックネームは30文字以内にしてください。" },
        { status: 400 },
      );
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return NextResponse.json(
        { error: "メールアドレスの形式が正しくありません。" },
        { status: 400 },
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "パスワードは8文字以上にしてください。" },
        { status: 400 },
      );
    }

    if (
      !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(targetStartTime) ||
      !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(targetEndTime)
    ) {
      return NextResponse.json(
        { error: "睡眠目標時間の入力が正しくありません。" },
        { status: 400 },
      );
    }

    const validation = validateTargetWindow({
      startMinute: timeToMinute(targetStartTime),
      endMinute: timeToMinute(targetEndTime),
    });

    if (!validation.ok) {
      return NextResponse.json(
        { error: validation.message },
        { status: 400 },
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "このメールアドレスは既に登録されています。" },
        { status: 409 },
      );
    }

    const user = await prisma.user.create({
      data: {
        username,
        email,
        passwordHash: hashPassword(password),
        currentRank: "ドパガキ",
        rankWins: 0,
        targetStartTime,
        targetEndTime,
      },
    });

    const token = createSessionToken(user.id);

    const response = NextResponse.json({
      success: true,
      message: "新規登録が完了しました。",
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
    console.error("Signup error:", error);

    return NextResponse.json(
      { error: "新規登録に失敗しました。" },
      { status: 500 },
    );
  }
}
