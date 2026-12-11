import type { Metadata } from "next";
import Link from "next/link";
import { GachaClient } from "./GachaClient";

// API: GET / POST /api/gacha
// ロジック: @/lib/game/gacha（getGachaRates, canDrawGacha, drawCharacter）
export const metadata: Metadata = { title: "ガチャ" };

export default function GachaPage() {
  return (
    <main>
      <h1>ガチャ</h1>
      <GachaClient />
      <nav>
        <Link href="/battle">対戦へ</Link> ／ <Link href="/home">ホームへ</Link>
      </nav>
    </main>
  );
}
