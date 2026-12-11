/**
 * 【確認用・後で削除】ガチャ画面のデバッグ表示
 * 削除方法は src/app/api/gacha/_debug.ts の先頭を参照
 */
import type { GachaDebugInfo } from "@/app/api/gacha/_debug";
import type { GachaSource } from "@/app/api/gacha/types";

const SOURCE_LABEL: Record<GachaSource, string> = {
  db: "DB（ログイン中のユーザーの実データ）",
  "no-login": "DB を見ていない（未ログインのため。達成日数は 0 扱い）",
  debug: "仮の達成日数（下で選んだ値。DB は見ていない）",
};

type Props = {
  source: GachaSource | null;
  debug: GachaDebugInfo | null | undefined;
  debugDays: string;
  onChangeDebugDays: (value: string) => void;
};

export function DebugPanel({
  source,
  debug,
  debugDays,
  onChangeDebugDays,
}: Props) {
  return (
    <section style={{ border: "1px dashed", padding: 8, marginTop: 24 }}>
      <h2>【確認用】デバッグ</h2>

      <p>達成日数の出どころ: {source ? SOURCE_LABEL[source] : "読み込み中"}</p>

      {debug == null ? (
        <p>DB の状態: 取得していない（本番では表示しない）</p>
      ) : debug.dbConnected ? (
        <>
          <p>
            DB の状態: 接続 OK
            {debug.dbIsEmpty ? "（DB は空です）" : "（DB にデータがあります）"}
          </p>
          <ul>
            <li>
              ログイン中のユーザーID: {debug.userId ?? "なし（未ログイン）"}
            </li>
            <li>User: {debug.counts.users} 件</li>
            <li>Measurement: {debug.counts.measurements} 件</li>
            <li>Measurement（達成）: {debug.counts.achievedMeasurements} 件</li>
            <li>GachaDraw: {debug.counts.gachaDraws} 件</li>
          </ul>
        </>
      ) : (
        <p>DB の状態: 接続できません（{debug.error}）</p>
      )}

      <label>
        仮の達成日数で試す:{" "}
        <select
          value={debugDays}
          onChange={(e) => onChangeDebugDays(e.target.value)}
        >
          <option value="">使わない（DB の値）</option>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((d) => (
            <option key={d} value={d}>
              {d}日
            </option>
          ))}
        </select>
      </label>
      <p>※ 仮の達成日数で引いた結果は DB に保存しません（何回でも引けます）</p>
    </section>
  );
}
