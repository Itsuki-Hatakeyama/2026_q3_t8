/**
 * 認証まわり
 *
 * TODO: 認証方式を決めて実装する（例: Auth.js / 自前のセッション Cookie）
 * 決まるまでは「未ログイン」を返す仮の実装にしている
 */

/** ログイン中のユーザーID。未ログインなら null */
export async function getCurrentUserId(): Promise<string | null> {
  return null;
}
