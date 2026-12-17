
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BottomNav } from "@/components/BottomNav";
import { BASE_STATS } from "@/lib/game/battleEngine";

type Log = {
  turn: number;
  actor: string;
  target: string;
  card: string;
  damage: number;
  note: string;
  actorHp: number;
  targetHp: number;
};

type Battle = {
  id: number;
  won: boolean;
  isAttacker: boolean;
  turnCount: number;
  attackerFinalHp: number;
  defenderFinalHp: number;
  attackerCharacterId: string;
  defenderCharacterId: string;
  winnerCharacterId: string;
  loserCharacterId: string;
  battleLogJson: string;
  promoted: boolean;
  attackerName: string;
  defenderName: string;
};

const CHARACTER_IMAGES: Record<string, string> = {
  cat: "/characters/猫_ジュウニャン.png",
  dragon: "/characters/辰_ドラゴーン.png",
  tiger: "/characters/寅_ドッシトラ.png",
  boar: "/characters/亥_モウシンボア.png",
  horse: "/characters/午_ヒヒンダッシュ.png",
  ox: "/characters/丑_モーダイン.png",
  rooster: "/characters/酉_コケコール.png",
  dog: "/characters/戌_ホリワン.png",
  monkey: "/characters/申_イタズラッキー.png",
  snake: "/characters/巳_ドクニョロ.png",
  rat: "/characters/子_チュバヤ.png",
  rabbit: "/characters/卯_ピョンパンチ.png",
  sheep: "/characters/未_モコネム.png",
};

function getMaxHp(
  logs: Log[],
  name: string,
  finalHp: number,
  characterId: string
) {
  const values = logs.flatMap((log) => {
    const result: number[] = [];
    if (log.actor === name) result.push(log.actorHp);
    if (log.target === name) result.push(log.targetHp);
    return result;
  });

  const baseHp =
    BASE_STATS[characterId as keyof typeof BASE_STATS]?.hp ?? 1;

  return Math.max(baseHp, finalHp, ...values, 1);
}

function getCurrentHp(
  logs: Log[],
  visible: number,
  name: string,
  maxHp: number
) {
  let currentHp = maxHp;

  for (const log of logs.slice(0, visible)) {
    if (log.actor === name) {
      currentHp = log.actorHp;
    }
    if (log.target === name) {
      currentHp = log.targetHp;
    }
  }

  return Math.max(0, currentHp);
}

function HpBar({
  current,
  max,
}: {
  current: number;
  max: number;
}) {
  const safeMax = Math.max(1, max);
  const safeCurrent = Math.max(0, Math.min(current, safeMax));
  const percent = Math.max(
    0,
    Math.min(100, (safeCurrent / safeMax) * 100)
  );

  const color =
    percent > 50
      ? "bg-emerald-500"
      : percent > 25
        ? "bg-yellow-400"
        : "bg-red-500";

  return (
    <div className="w-full">
      <div className="mb-1 flex justify-between text-xs font-bold">
        <span>HP</span>
        <span>
          {safeCurrent} / {safeMax}
        </span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-slate-200">
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${color}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

function Fighter({
  name,
  characterId,
  currentHp,
  maxHp,
  attacking,
  damaged,
  damageAmount,
  side,
  sideLabel,
}: {
  name: string;
  characterId: string;
  currentHp: number;
  maxHp: number;
  attacking: boolean;
  damaged: boolean;
  damageAmount: number;
  side: "left" | "right";
  sideLabel: string;
}) {
  const image = CHARACTER_IMAGES[characterId];
  const isDead = currentHp <= 0;

  return (
    <div
      className={`flex min-w-0 flex-1 flex-col items-center gap-2 rounded-2xl border p-3 shadow-sm transition-all ${
        isDead
          ? "border-red-300 bg-slate-100"
          : "border-slate-200 bg-white"
      }`}
    >
      <p className="w-full truncate text-center text-xs font-bold text-slate-500">
        {sideLabel}
      </p>

      <div
        className={`relative flex aspect-square w-full max-w-44 items-center justify-center overflow-hidden rounded-2xl bg-amber-50 ${
          attacking
            ? side === "left"
              ? "animate-battle-left"
              : "animate-battle-right"
            : ""
        } ${damaged ? "animate-battle-hit" : ""} ${
          isDead ? "grayscale opacity-50" : ""
        }`}
      >
        {image ? (
          <img
            src={image}
            alt={name}
            className="h-full w-full object-contain p-2"
          />
        ) : (
          <span className="text-5xl">🐾</span>
        )}

        {damaged && damageAmount > 0 && !isDead && (
          <span
            key={`${name}-${damageAmount}-${Date.now()}`}
            className="absolute top-2 text-2xl font-black text-red-600 drop-shadow-md animate-battle-damage"
          >
            −{damageAmount}
          </span>
        )}

        {isDead && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <span className="rounded-xl bg-red-600 px-5 py-2 text-3xl font-black text-white shadow-lg">
              KO
            </span>
          </div>
        )}
      </div>

      <p className="w-full truncate text-center text-lg font-black">
        {name}
      </p>

      <HpBar current={currentHp} max={maxHp} />
    </div>
  );
}

export default function BattlePage() {
  const [battle, setBattle] = useState<Battle | null>(null);
  const [logs, setLogs] = useState<Log[]>([]);
  const [visible, setVisible] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [canBattle, setCanBattle] = useState(false);

  useEffect(() => {
    fetch("/api/battle", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        setCanBattle(Boolean(d.canBattle));
        if (d.battle) {
          setBattle(d.battle);
          setLogs(JSON.parse(d.battle.battleLogJson || "[]"));
          setVisible(0);
        } else if (d.error) {
          setError(d.error);
        }
      })
      .catch(() => setError("対戦情報を取得できませんでした"))
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (!battle || visible >= logs.length) return;

    const timer = setTimeout(() => {
      setVisible((v) => v + 1);
    }, 1500);

    return () => clearTimeout(timer);
  }, [battle, visible, logs.length]);

  async function startBattle() {
    setBusy(true);
    setError("");

    try {
      const r = await fetch("/api/battle", {
        method: "POST",
      });

      const d = await r.json();

      if (!r.ok) {
        throw new Error(d.error || "対戦に失敗しました");
      }

      setBattle(d.battle);
      setLogs(JSON.parse(d.battle.battleLogJson || "[]"));
      setVisible(0);
      setCanBattle(false);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "対戦に失敗しました"
      );
    } finally {
      setBusy(false);
    }
  }

  const activeLog = visible > 0 ? logs[visible - 1] : null;
  const finished = !!battle && visible >= logs.length;

  const attackerMaxHp = battle
    ? getMaxHp(
        logs,
        battle.attackerName,
        battle.attackerFinalHp,
        battle.attackerCharacterId
      )
    : 1;

  const defenderMaxHp = battle
    ? getMaxHp(
        logs,
        battle.defenderName,
        battle.defenderFinalHp,
        battle.defenderCharacterId
      )
    : 1;

  const attackerHp = battle
    ? getCurrentHp(logs, visible, battle.attackerName, attackerMaxHp)
    : 1;

  const defenderHp = battle
    ? getCurrentHp(logs, visible, battle.defenderName, defenderMaxHp)
    : 1;

  const attackingAttacker =
    !!activeLog && activeLog.actor === battle?.attackerName;

  const attackingDefender =
    !!activeLog && activeLog.actor === battle?.defenderName;

  return (
    <main className="min-h-screen bg-[#fffdf7] px-4 py-8 pb-28">
      <style jsx global>{`
        @keyframes battleLeft {
          0%, 100% { transform: translateX(0) scale(1); }
          40% { transform: translateX(18px) scale(1.08); }
          70% { transform: translateX(8px) scale(1.03); }
        }

        @keyframes battleRight {
          0%, 100% { transform: translateX(0) scale(1); }
          40% { transform: translateX(-18px) scale(1.08); }
          70% { transform: translateX(-8px) scale(1.03); }
        }

        @keyframes battleHit {
          0%, 100% { filter: brightness(1); }
          25% { filter: brightness(1.8); }
          50% { filter: brightness(.7); }
          75% { filter: brightness(1.4); }
        }

        @keyframes battleDamage {
          0% { opacity: 0; transform: translateY(12px) scale(.6); }
          30% { opacity: 1; transform: translateY(-8px) scale(1.2); }
          100% { opacity: 0; transform: translateY(-35px) scale(1); }
        }

        .animate-battle-left {
          animation: battleLeft .5s ease-in-out;
        }

        .animate-battle-right {
          animation: battleRight .5s ease-in-out;
        }

        .animate-battle-hit {
          animation: battleHit .45s ease-in-out;
        }

        .animate-battle-damage {
          animation: battleDamage .9s ease-out;
        }
      `}</style>

      <div className="mx-auto max-w-2xl">
        <header className="mb-6">
          <p className="text-sm font-bold tracking-widest text-amber-600">
            DOPAGAKI BATTLE
          </p>
          <h1 className="text-3xl font-black text-slate-900">
            対戦
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            今週のガチャキャラクターで1回対戦できます。最大20ターン。
          </p>
        </header>

        {error && (
          <p
            role="alert"
            className="my-4 rounded-lg bg-red-100 p-3 text-red-800"
          >
            {error}
          </p>
        )}

        {!loaded ? (
          <p className="my-6 text-center">読み込み中...</p>
        ) : !battle ? (
          <section className="my-6 rounded-2xl border bg-white p-6 text-center shadow-sm">
            <div className="mb-4 text-6xl">⚔️</div>
            <h2 className="text-xl font-black">今週の対戦</h2>
            <p className="my-4 text-sm text-slate-600">
              ガチャで獲得したキャラクターでバトルに挑戦しよう！
            </p>
            <button
              onClick={startBattle}
              disabled={busy || !canBattle}
              className="rounded-xl bg-slate-900 px-8 py-3 font-bold text-white transition hover:bg-slate-700 disabled:opacity-50"
            >
              {busy ? "対戦準備中..." : "対戦する"}
            </button>
            {!canBattle && (
              <p className="mt-3 text-sm text-slate-600">
                今週のガチャを引くと対戦できます。
                <Link href="/gacha" className="ml-1 font-bold underline">ガチャへ</Link>
              </p>
            )}
          </section>
        ) : (
          <>
            <section className="rounded-2xl border border-amber-200 bg-white p-4 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm font-black tracking-wider text-amber-600">
                  BATTLE
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold">
                  {finished
                    ? "FINISH"
                    : `TURN ${activeLog?.turn ?? 0} / 20`}
                </span>
              </div>

              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                <Fighter
                  name={battle.attackerName}
                  characterId={battle.attackerCharacterId}
                  currentHp={finished ? battle.attackerFinalHp : attackerHp}
                  maxHp={attackerMaxHp}
                  attacking={attackingAttacker && !finished}
                  damaged={attackingDefender && !finished}
                  damageAmount={
                    attackingDefender ? activeLog?.damage ?? 0 : 0
                  }
                  side="left"
                  sideLabel={battle.isAttacker ? "あなた" : "対戦相手"}
                />

                <div className="text-xl font-black italic text-amber-500">
                  VS
                </div>

                <Fighter
                  name={battle.defenderName}
                  characterId={battle.defenderCharacterId}
                  currentHp={
                    finished ? battle.defenderFinalHp : defenderHp
                  }
                  maxHp={defenderMaxHp}
                  attacking={attackingDefender && !finished}
                  damaged={attackingAttacker && !finished}
                  damageAmount={
                    attackingAttacker ? activeLog?.damage ?? 0 : 0
                  }
                  side="right"
                  sideLabel={battle.isAttacker ? "対戦相手" : "あなた"}
                />
              </div>

              <div className="mt-5 rounded-xl bg-slate-900 px-4 py-4 text-center text-white">
                {finished ? (
                  <>
                    <p className="text-sm font-bold tracking-widest text-amber-300">
                      BATTLE RESULT
                    </p>

                    <h2 className="my-2 text-3xl font-black">
                      {battle.won ? "勝利！" : "敗北..."}
                    </h2>

                    <p className="text-sm">
                      最終HP：{battle.attackerFinalHp} / {battle.defenderFinalHp}
                    </p>

                    {battle.promoted && (
                      <div className="mt-3 rounded-lg bg-amber-400 p-3 font-black text-slate-900">
                        🎉 ランク昇格！
                      </div>
                    )}
                  </>
                ) : activeLog ? (
                  <>
                    <p className="text-xs font-bold text-amber-300">
                      {activeLog.turn}ターン目
                    </p>

                    <h2 className="mt-1 text-xl font-black">
                      {activeLog.actor}の攻撃！
                    </h2>

                    <p className="mt-2 text-sm">
                      {activeLog.card}
                    </p>

                    <p className="mt-2 text-2xl font-black text-amber-300">
                      {activeLog.damage === 0
                        ? "回避！"
                        : `−${activeLog.damage} HP`}
                    </p>

                    <p className="mt-2 text-xs text-slate-300">
                      {activeLog.note}
                    </p>
                  </>
                ) : (
                  <p className="font-bold">バトル開始！</p>
                )}
              </div>

              {!finished && (
                <div className="mt-3 text-center text-xs text-slate-500">
                  バトル進行中　{visible} / {logs.length}
                </div>
              )}
            </section>

            <section className="mt-5">
              <h2 className="mb-3 font-black text-slate-800">
                BATTLE LOG
              </h2>

              <div className="space-y-2">
                {logs.slice(0, visible).map((log, i) => (
                  <article
                    key={i}
                    className={`rounded-xl border p-3 transition-all ${
                      i === visible - 1
                        ? "border-amber-400 bg-amber-50 shadow-sm"
                        : "border-slate-200 bg-white opacity-70"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black text-slate-500">
                        {log.turn}ターン目
                      </span>
                      <span className="text-xs font-bold">
                        {log.actor}
                      </span>
                    </div>

                    <p className="mt-1 text-sm font-bold">
                      {log.card} → {log.target}
                    </p>

                    <div className="mt-1 flex items-center justify-between gap-2">
                      <p className="text-xs text-slate-500">
                        {log.note}
                      </p>
                      <span className="shrink-0 font-black text-red-600">
                        {log.damage === 0
                          ? "回避"
                          : `−${log.damage}`}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {finished && (
              <button
                onClick={() => {
                  setBattle(null);
                  setLogs([]);
                  setVisible(0);
                  setLoaded(true);
                }}
                className="mt-5 w-full rounded-xl border border-slate-300 bg-white px-5 py-3 font-bold transition hover:bg-slate-50"
              >
                結果を閉じる
              </button>
            )}
          </>
        )}

        <Link
          href="/home"
          className="mt-6 block text-center text-sm font-bold underline"
        >
          ホームへ戻る
        </Link>
      </div>

      <BottomNav active="/battle" />
    </main>
  );
}
