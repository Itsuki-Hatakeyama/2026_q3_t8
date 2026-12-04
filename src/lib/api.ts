/**
 * API（src/app/api/**\/route.ts）で使う共通の関数
 */

/** まだ実装していない API が返すレスポンス */
export function notImplemented(feature: string): Response {
  return Response.json({ error: `${feature}は未実装です` }, { status: 501 });
}
