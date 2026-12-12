import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SignupForm } from "./SignupForm";

// API: POST /api/auth/signup
export const metadata: Metadata = { title: "新規登録" };

export default function SignupPage() {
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
        <h1>新規登録</h1>

        <p className="auth-intro">
          モンスターとの冒険を始めよう！
        </p>

        <SignupForm />
      </section>

      <Link href="/signin" className="auth-switch">
        アカウントをお持ちの方はこちら ›
      </Link>

      <div className="title-footer" />

    </main>
  );
}
