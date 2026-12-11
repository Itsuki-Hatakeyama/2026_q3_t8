"use client";

/**
 * ガチャ画面の中身（要件 4.2: 現在の排出率、ガチャを引く、結果）
 * 見た目は後で整える。今は素の HTML
 */
import { useEffect, useState } from "react";
import type {
  GachaDrawResult,
  GachaDrawView,
  GachaRateView,
  GachaStatus,
} from "@/app/api/gacha/types";
// ---- DEBUG ここから（確認用・後で削除） ----
import type { GachaDebugInfo } from "@/app/api/gacha/_debug";
import { DebugPanel } from "./_debug/DebugPanel";
// ---- DEBUG ここまで ----

type StatusResponse = GachaStatus & {
  debug?: GachaDebugInfo | null; // DEBUG（後で削除）
};

export function GachaClient() {
  const [status, setStatus] = useState<StatusResponse | null>(null);
  const [result, setResult] = useState<GachaDrawResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [drawing, setDrawing] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  // ---- DEBUG ここから（確認用・後で削除） ----
  const [debugDays, setDebugDays] = useState("");
  const query = debugDays === "" ? "" : `?debugDays=${debugDays}`;
  // ---- DEBUG ここまで ----
  // DEBUG を消したら: const query = "";

  useEffect(() => {
    let ignore = false;
    fetch(`/api/gacha${query}`)
      .then((res) => res.json())
      .then((data: StatusResponse) => {
        if (!ignore) setStatus(data);
      })
      .catch(() => {
        if (!ignore) setError("状態を読み込めませんでした");
      });
    return () => {
      ignore = true;
    };
  }, [query, reloadKey]);

  async function handleDraw() {
    setDrawing(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch(`/api/gacha${query}`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "ガチャを引けませんでした");
        return;
      }
      setResult(data as GachaDrawResult);
      setReloadKey((k) => k + 1);
    } catch {
      setError("ガチャを引けませんでした");
    } finally {
      setDrawing(false);
    }
  }

  return (
    <div>
      {status === null ? (
        <p>読み込み中…</p>
      ) : (
        <>
          <p>ゲーム週: {status.gameWeek} の週</p>
          <ResetCountdown
            resetsAt={status.resetsAt}
            ticketWillExpire={status.canDraw}
          />
          <p>今週の達成日数: {status.achievedDays}日</p>

          <h2>現在の排出率</h2>
          <RateTable status={status} />

          <h2>ガチャを引く</h2>
          <button
            type="button"
            onClick={handleDraw}
            disabled={!status.canDraw || drawing}
          >
            {drawing ? "引いています…" : "ガチャを引く"}
          </button>
          {status.reason && <p>引けません: {status.reason}</p>}

          {status.draw && (
            <>
              <h2>今週のキャラ</h2>
              <DrawView draw={status.draw} />
            </>
          )}
        </>
      )}

      {error && <p>エラー: {error}</p>}

      {result && (
        <>
          <h2>結果</h2>
          <DrawView draw={result.draw} />
          {!result.saved && <p>（仮の達成日数で引いたので保存していません）</p>}
        </>
      )}

      {/* ---- DEBUG ここから（確認用・後で削除） ---- */}
      <DebugPanel
        source={status?.source ?? null}
        debug={status?.debug}
        debugDays={debugDays}
        onChangeDebugDays={(value) => {
          setDebugDays(value);
          setResult(null);
          setError(null);
        }}
      />
      {/* ---- DEBUG ここまで ---- */}
    </div>
  );
}

/**
 * 排出率の表。今の排出率と「あと1日達成したとき」を並べる
 * （0% のティアは API が返さないので、今か次のどちらかにある行だけ出す。
 *   シークレットの「？？？」は 0〜7日のどれでも出る）
 */
function RateTable({ status }: { status: GachaStatus }) {
  const { rates, nextRates, achievedDays, nextAchievedDays } = status;
  // 今と次の行を、ID で突き合わせて1つの表にする（次は今より行が多いことがある）
  const rows: GachaRateView[] = [...(nextRates ?? []), ...(rates ?? [])].filter(
    (row, i, all) => all.findIndex((r) => r.id === row.id) === i,
  );
  if (rows.length === 0) return null;

  return (
    <>
      {rates === null && (
        <p>
          達成日数が0日なので、まだ引けません。1日達成すると下の排出率で引けます。
        </p>
      )}
      {nextRates === null && <p>7日達成！いちばん良い排出率です。</p>}
      <table border={1}>
        <thead>
          <tr>
            <th>ティア</th>
            <th>今（{achievedDays}日）</th>
            {nextRates && <th>あと1日達成すると（{nextAchievedDays}日）</th>}
            <th>キャラ</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const now = rates?.find((r) => r.id === row.id);
            const next = nextRates?.find((r) => r.id === row.id);
            return (
              <tr key={row.id}>
                <td>{row.label}</td>
                <td>{rates ? formatPercent(now) : "—"}</td>
                {nextRates && (
                  <td>
                    {formatPercent(next)}
                    {changeMark(now?.percent ?? 0, next?.percent ?? 0)}
                  </td>
                )}
                <td>{row.characters.join("・")}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}

/** 排出率の表示。表にない（0%）なら "0%"、シークレット（null）なら「？？？」 */
function formatPercent(row: GachaRateView | undefined): string {
  if (!row) return "0%";
  return row.percent === null ? "？？？" : `${row.percent}%`;
}

/** 上がったら（↑）、下がったら（↓）。シークレットは比べられないので出さない */
function changeMark(now: number | null, next: number | null): string {
  if (now === null || next === null) return "";
  if (next > now) return "（↑）";
  if (next < now) return "（↓）";
  return "";
}

/** 週のリセット（月曜 4:00）までの残り時間。1分ごとに更新する */
function ResetCountdown({
  resetsAt,
  ticketWillExpire,
}: {
  resetsAt: string;
  ticketWillExpire: boolean;
}) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60 * 1000);
    return () => clearInterval(timer);
  }, []);

  const totalMinutes = Math.max(
    0,
    Math.floor((new Date(resetsAt).getTime() - now) / (60 * 1000)),
  );
  const days = Math.floor(totalMinutes / (24 * 60));
  const hours = Math.floor((totalMinutes % (24 * 60)) / 60);
  const minutes = totalMinutes % 60;

  return (
    <p>
      週のリセット（月曜 4:00）まで: あと {days}日 {hours}時間 {minutes}分
      {ticketWillExpire &&
        "（引かずにリセットされると、今週のチケットは消えます）"}
    </p>
  );
}

function DrawView({ draw }: { draw: GachaDrawView }) {
  return (
    <p>
      {draw.name}（ティア {draw.tier}）／ 引いたときの達成日数:{" "}
      {draw.achievedDays}日
    </p>
  );
}
