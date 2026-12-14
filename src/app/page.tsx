import Image from "next/image";
import Link from "next/link";

export default function IndexPage() {
  return (
    <main className="title-screen sketch-title-screen">

      <header className="sketch-header">
        <h1 className="sketch-logo">
          <span>ドパッと</span>
          <span>モンスター</span>
        </h1>
      </header>

      <section className="monster-main-card">
        <div className="monster-card-inner">
          <div className="monster-image-frame">
            <Image
              src="/characters/未_モコネム.png"
              alt="モコネム"
              width={1000}
              height={800}
              priority
              unoptimized
              className="monster-main-image"
            />
          </div>

          <p className="monster-name">モコネム</p>
        </div>
      </section>

      <nav className="title-bottom-links">
        <Link
          href="/signin"
          className="bottom-auth-link bottom-auth-link--primary"
        >
          ログイン
        </Link>

        <Link
          href="/signup"
          className="bottom-auth-link"
        >
          新規登録
        </Link>
      </nav>

      <div className="bottom-shortcuts">
        <div className="shortcut-character shortcut-character--left">
          <Image
            src="/characters/巳_ドクニョロ.png"
            alt="ドクニョロ"
            width={1000}
            height={800}
            unoptimized
            className="shortcut-character-image"
          />
        </div>

        <div className="shortcut-character shortcut-character--right">
          <Image
            src="/characters/亥_モウシンボア.png"
            alt="モウシンボア"
            width={1000}
            height={800}
            unoptimized
            className="shortcut-character-image"
          />
        </div>
      </div>

    </main>
  );
}
