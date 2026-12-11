import type { Metadata } from "next";

// ロジック: @/lib/game/rank, measurement（countAchievedDays）, gacha（getGachaRates）, battle（totalPoint）
export const metadata: Metadata = { title: "ホーム" };

// 仮データである。DBとつなぐときは、この定数を実際の値に差し替える。
// 排出率は、達成日数 3 日の値（要件定義書の表3-2）である。
const DUMMY = {
  nickname: "テスト太郎",
  rankLabel: "ドパガキ",
  nextRankLabel: "クソガキ",
  winsToNextRank: 2,
  achievedDays: 3,
  rates: [
    { tier: "G", percent: 0 },
    { tier: "S", percent: 2 },
    { tier: "A", percent: 8 },
    { tier: "B", percent: 20 },
    { tier: "C", percent: 30 },
    { tier: "D", percent: 40 },
  ],
};

// 他の画面への導線である。リンク先は、画面がそろってから埋め込む。
const MENU = ["計測", "ガチャ", "対戦", "プロフィール"];

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 py-10">
      <h1 className="text-2xl font-bold">ホーム</h1>
      <p className="mt-2">{DUMMY.nickname}さん</p>

      <section className="mt-6 rounded-lg border border-foreground/20 p-4">
        <h2 className="text-sm text-foreground/60">現在のランク</h2>
        <p className="mt-1 text-xl font-bold">{DUMMY.rankLabel}</p>
        <p className="mt-1 text-sm">
          {DUMMY.nextRankLabel}まであと{DUMMY.winsToNextRank}勝
        </p>
      </section>

      <section className="mt-4 rounded-lg border border-foreground/20 p-4">
        <h2 className="text-sm text-foreground/60">今週の達成日数</h2>
        <p className="mt-1 text-xl font-bold">{DUMMY.achievedDays} / 7日</p>
      </section>

      <section className="mt-4 rounded-lg border border-foreground/20 p-4">
        <h2 className="text-sm text-foreground/60">
          現在のガチャ排出率（グレード別）
        </h2>
        <ul className="mt-2 space-y-1">
          {DUMMY.rates.map((rate) => (
            <li key={rate.tier} className="flex justify-between">
              <span>{rate.tier}</span>
              <span>{rate.percent}%</span>
            </li>
          ))}
        </ul>
      </section>

      <nav className="mt-8 flex flex-wrap gap-3">
        {MENU.map((label) => (
          <button
            key={label}
            type="button"
            className="rounded-lg border border-foreground/20 px-4 py-2 hover:bg-foreground/5"
          >
            {label}
          </button>
        ))}
      </nav>
    </main>
  );
}
