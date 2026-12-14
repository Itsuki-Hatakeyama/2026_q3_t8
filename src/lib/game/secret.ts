/**
 * シークレット（G ティア）の伏せ字表示
 *
 * ホーム画面・排出率の表示でだけ、G を「？」で伏せる。
 * ガチャの結果や対戦など、それ以外の画面では G もそのまま表示してよい。
 */
import type { Tier } from "./characters";

export const SECRET_TIER: Tier = "G";

/** 伏せ字 */
export const SECRET_MARK = "？";

export function isSecretTier(tier: string): boolean {
  return tier === SECRET_TIER;
}

/** 排出率などでのティア名の表示。G は「？」 */
export function displayTier(tier: string): string {
  return isSecretTier(tier) ? SECRET_MARK : tier;
}
