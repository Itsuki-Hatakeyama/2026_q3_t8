/**
 * /api/gacha のレスポンスの型（API と画面で共有する）
 */
import type { CharacterId, Tier } from "@/lib/game/characters";

/**
 * ティアごとの排出率（画面表示用）。排出率 0% のティアは含めない（シークレットは除く）
 * シークレット（G の猫）は、ティア名・排出率・キャラ名をすべて隠す
 */
export type GachaRateView = {
  /** 行を見分けるための ID（ティア。シークレットは "secret"） */
  id: string;
  /** ティア名（シークレットは「？？？」） */
  label: string;
  /** 排出率（%）。例: 1.5。シークレットは null（画面では「？？？」） */
  percent: number | null;
  /** このティアのキャラ名（シークレットは「？？？」） */
  characters: string[];
};

/** 引いたキャラ */
export type GachaDrawView = {
  characterId: CharacterId;
  name: string;
  tier: Tier;
  /** 引いた時点の達成日数 */
  achievedDays: number;
};

/**
 * 達成日数などをどこから取ったか
 * - db: ログイン中のユーザーのデータを DB から取った
 * - no-login: 未ログインなので DB を見ていない（達成日数は 0 扱い）
 * - debug: 確認用の仮の達成日数を使った（DB は見ていない）
 */
export type GachaSource = "db" | "no-login" | "debug";

/** GET /api/gacha */
export type GachaStatus = {
  source: GachaSource;
  /** 今のゲーム週（月曜の日付） */
  gameWeek: string;
  /** 次に週がリセットされる日時（ISO 8601。月曜 4:00 JST） */
  resetsAt: string;
  /** 今週の達成日数（0〜7） */
  achievedDays: number;
  /** 今の排出率。達成日数 0 で引けないときは null */
  rates: GachaRateView[] | null;
  /** あと1日達成したときの達成日数。7日（上限）なら null */
  nextAchievedDays: number | null;
  /** あと1日達成したときの排出率。7日（上限）なら null */
  nextRates: GachaRateView[] | null;
  canDraw: boolean;
  /** 引けないときの理由 */
  reason: string | null;
  /** 今週すでに引いたキャラ */
  draw: GachaDrawView | null;
};

/** POST /api/gacha */
export type GachaDrawResult = {
  source: GachaSource;
  /** DB に保存したか（debug のときは保存しない） */
  saved: boolean;
  draw: GachaDrawView;
};
