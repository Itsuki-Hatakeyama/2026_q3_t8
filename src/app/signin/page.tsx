import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SigninForm } from "./SigninForm";

// API: POST /api/auth/signin
export const metadata: Metadata = { title: "ログイン" };

export default function SigninPage() {
  return (
    <main className="auth-screen">

      <div className="title-cloud title-cloud--left" />
      <div className="title-cloud title-cloud--right" />

      <header className="auth-header">
        <Link
          href="/"
          className="auth-back"
          aria-label="タイトル画面に戻る"
        >
          ‹
        </Link>

        <span className="auth-brand">
          ドパッとモンスター
        </span>
      </header>

      <div className="auth-mascot">
        <span className="auth-star">✦</span>

        <Image
          src="/characters/未_モコネム.png"
          alt="モコネム"
          width={1000}
          height={800}
          unoptimized
          className="auth-monster-image"
        />

        <span className="auth-star">✦</span>
      </div>

      <section className="auth-card">
        <h1>ログイン</h1>

        <p className="auth-intro">
          おかえり！ 冒険を続けよう。
        </p>

        <SigninForm />
      </section>

      <Link href="/signup" className="auth-switch">
        はじめての方は新規登録 ›
      </Link>

      <div className="title-footer" />

    </main>
  );
}
